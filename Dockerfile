# Multi-stage Dockerfile for Marketplace Application
# Optimized for production deployment with security and performance

# Stage 1: Frontend Build
FROM node:18-alpine AS frontend-builder

# Set working directory
WORKDIR /app/frontend

# Install dependencies for native modules
RUN apk add --no-cache python3 make g++

# Copy package files
COPY frontend/package*.json ./

# Install dependencies
RUN npm ci --only=production && npm cache clean --force

# Copy source code
COPY frontend/ ./

# Build arguments
ARG VERSION=latest
ARG BUILD_TIME
ARG NODE_ENV=production

# Set environment variables
ENV REACT_APP_VERSION=$VERSION
ENV REACT_APP_BUILD_TIME=$BUILD_TIME
ENV NODE_ENV=$NODE_ENV
ENV GENERATE_SOURCEMAP=false

# Build the application
RUN npm run build

# Stage 2: Backend Build
FROM python:3.9-slim AS backend-builder

# Set working directory
WORKDIR /app/backend

# Install system dependencies
RUN apt-get update && apt-get install -y \
    gcc \
    g++ \
    libpq-dev \
    && rm -rf /var/lib/apt/lists/*

# Copy requirements
COPY backend/requirements*.txt ./

# Install Python dependencies
RUN pip install --no-cache-dir --upgrade pip && \
    pip install --no-cache-dir -r requirements.txt

# Copy source code
COPY backend/ ./

# Collect static files (if using Django)
RUN python manage.py collectstatic --noinput || true

# Stage 3: Production Runtime
FROM nginx:1.24-alpine AS production

# Install runtime dependencies
RUN apk add --no-cache \
    python3 \
    py3-pip \
    postgresql-client \
    redis \
    curl \
    jq \
    && rm -rf /var/cache/apk/*

# Create app user
RUN addgroup -g 1001 -S appgroup && \
    adduser -S appuser -u 1001 -G appgroup

# Set working directory
WORKDIR /app

# Copy built frontend
COPY --from=frontend-builder /app/frontend/build ./frontend/build

# Copy backend application
COPY --from=backend-builder /app/backend ./backend

# Copy Python dependencies
COPY --from=backend-builder /usr/local/lib/python3.9/site-packages /usr/local/lib/python3.9/site-packages
COPY --from=backend-builder /usr/local/bin /usr/local/bin

# Copy configuration files
COPY docker/nginx.conf /etc/nginx/nginx.conf
COPY docker/supervisord.conf /etc/supervisord.conf
COPY docker/entrypoint.sh /entrypoint.sh
COPY docker/healthcheck.sh /healthcheck.sh

# Install supervisor for process management
RUN pip3 install supervisor

# Make scripts executable
RUN chmod +x /entrypoint.sh /healthcheck.sh

# Create necessary directories
RUN mkdir -p /var/log/supervisor /var/log/nginx /var/log/app && \
    chown -R appuser:appgroup /app /var/log/supervisor /var/log/nginx /var/log/app

# Set environment variables
ENV PYTHONPATH=/app/backend
ENV DJANGO_SETTINGS_MODULE=marketplace.settings.production
ENV PORT=8080
ENV WORKERS=4

# Expose port
EXPOSE 8080

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=60s --retries=3 \
    CMD /healthcheck.sh

# Switch to non-root user
USER appuser

# Set entrypoint
ENTRYPOINT ["/entrypoint.sh"]
CMD ["supervisord", "-c", "/etc/supervisord.conf"]

# Stage 4: Development
FROM node:18-alpine AS development

# Install system dependencies
RUN apk add --no-cache \
    python3 \
    py3-pip \
    postgresql-client \
    redis \
    curl \
    git

# Set working directory
WORKDIR /app

# Copy package files
COPY frontend/package*.json ./frontend/
COPY backend/requirements*.txt ./backend/

# Install dependencies
RUN cd frontend && npm install
RUN cd backend && pip3 install -r requirements.txt -r requirements-dev.txt

# Copy source code
COPY . .

# Create development user
RUN addgroup -g 1001 -S devgroup && \
    adduser -S devuser -u 1001 -G devgroup && \
    chown -R devuser:devgroup /app

# Switch to development user
USER devuser

# Expose development ports
EXPOSE 3000 8000

# Development command
CMD ["npm", "run", "dev"]

# Stage 5: Testing
FROM development AS testing

# Switch back to root for installations
USER root

# Install testing dependencies
RUN apk add --no-cache \
    chromium \
    chromium-chromedriver \
    firefox \
    xvfb

# Install global testing tools
RUN npm install -g @playwright/test cypress

# Set up Chrome for Puppeteer
ENV PUPPETEER_SKIP_CHROMIUM_DOWNLOAD=true
ENV PUPPETEER_EXECUTABLE_PATH=/usr/bin/chromium-browser

# Install Python testing dependencies
RUN cd backend && pip3 install pytest pytest-cov pytest-django selenium

# Switch back to dev user
USER devuser

# Testing command
CMD ["npm", "run", "test:all"]

# Labels for metadata
LABEL maintainer="Marketplace Team <team@example.com>"
LABEL version="$VERSION"
LABEL description="Marketplace Application - Production Ready"
LABEL org.opencontainers.image.title="Marketplace App"
LABEL org.opencontainers.image.description="Full-stack marketplace application with React frontend and Python backend"
LABEL org.opencontainers.image.version="$VERSION"
LABEL org.opencontainers.image.created="$BUILD_TIME"
LABEL org.opencontainers.image.source="https://github.com/example/marketplace"
LABEL org.opencontainers.image.licenses="MIT"