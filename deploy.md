# Manahg Platform Deployment Guide

## Google Cloud VM Deployment for manahg.com

This guide provides step-by-step instructions for deploying the Manahg platform on Google Cloud Platform (GCP) VM connected to the manahg.com domain.

## Project Overview

**Manahg (مناهج)** is a comprehensive SaaS platform for educators and course creators featuring:
- **Frontend**: React.js application with Material-UI components
- **Backend**: Node.js/Express API server
- **Databases**: MongoDB (primary) + PostgreSQL (relational data)
- **Additional Services**: Redis (caching), Nginx (reverse proxy)
- **Features**: Course management, sales funnels, payment processing, mobile apps, AI integration

## Prerequisites

- Google Cloud Platform account
- Domain: manahg.com (with DNS management access)
- SSH key pair for secure access
- Basic knowledge of Linux commands

## Step 1: Create Google Cloud VM Instance

### 1.1 Create VM Instance

1. Go to Google Cloud Console → Compute Engine → VM instances
2. Click "Create Instance"
3. Configure the instance:
   ```
   Name: manahg-production
   Region: us-central1 (or closest to your users)
   Zone: us-central1-a
   Machine type: e2-standard-4 (4 vCPU, 16 GB memory)
   Boot disk: Ubuntu 22.04 LTS, 50 GB SSD
   Firewall: Allow HTTP and HTTPS traffic
   ```
4. Click "Create"

### 1.2 Configure Firewall Rules

```bash
# Create firewall rules for required ports
gcloud compute firewall-rules create manahg-backend \
  --allow tcp:5000 \
  --source-ranges 0.0.0.0/0 \
  --description "Manahg Backend API"

gcloud compute firewall-rules create manahg-frontend \
  --allow tcp:3000 \
  --source-ranges 0.0.0.0/0 \
  --description "Manahg Frontend"

gcloud compute firewall-rules create manahg-mongodb \
  --allow tcp:27017 \
  --source-ranges 10.0.0.0/8 \
  --description "MongoDB Internal"

gcloud compute firewall-rules create manahg-redis \
  --allow tcp:6379 \
  --source-ranges 10.0.0.0/8 \
  --description "Redis Internal"
```

### 1.3 Reserve Static IP

```bash
# Reserve a static external IP
gcloud compute addresses create manahg-static-ip --region=us-central1

# Get the IP address
gcloud compute addresses describe manahg-static-ip --region=us-central1
```

## Step 2: Configure Domain DNS

### 2.1 DNS Records Setup

Add the following DNS records for manahg.com:

```
Type    Name              Value                TTL
A       @                 [STATIC_IP]          300
A       www               [STATIC_IP]          300
A       api               [STATIC_IP]          300
CNAME   admin             manahg.com           300
CNAME   app               manahg.com           300
```

## Step 3: Server Setup and Dependencies

### 3.1 Connect to VM

```bash
# SSH into the VM
gcloud compute ssh manahg-production --zone=us-central1-a
```

### 3.2 Update System

```bash
# Update package lists and upgrade system
sudo apt update && sudo apt upgrade -y

# Install essential packages
sudo apt install -y curl wget git unzip software-properties-common
```

### 3.3 Install Node.js

```bash
# Install Node.js 18.x
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# Verify installation
node --version
npm --version
```

### 3.4 Install Docker and Docker Compose

```bash
# Install Docker
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh
sudo usermod -aG docker $USER

# Install Docker Compose
sudo curl -L "https://github.com/docker/compose/releases/download/v2.21.0/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
sudo chmod +x /usr/local/bin/docker-compose

# Verify installations
docker --version
docker-compose --version
```

### 3.5 Install Nginx

```bash
# Install Nginx
sudo apt install -y nginx

# Start and enable Nginx
sudo systemctl start nginx
sudo systemctl enable nginx
```

## Step 4: Clone and Setup Project

### 4.1 Clone Repository

```bash
# Create project directory
sudo mkdir -p /var/www
sudo chown $USER:$USER /var/www
cd /var/www

# Clone the repository (replace with your actual repo URL)
git clone https://github.com/your-username/manahg.git
cd manahg
```

### 4.2 Setup Environment Variables

#### Backend Environment

```bash
# Create backend environment file
cd /var/www/manahg/backend
cp .env-setup .env

# Edit environment variables
nano .env
```

Update the `.env` file with production values:

```bash
# Server Configuration
PORT=5000
NODE_ENV=production

# Database Configuration
MONGO_URI=mongodb://localhost:27017/manahg_production
PG_USER=manahg_user
PG_HOST=localhost
PG_DATABASE=manahg_production
PG_PASSWORD=your_secure_password
PG_PORT=5432

# JWT Configuration
JWT_SECRET=your_super_secure_jwt_secret_key_here

# Domain Configuration
FRONTEND_URL=https://manahg.com
API_URL=https://api.manahg.com

# Email Configuration
EMAIL_FROM=noreply@manahg.com
SENDGRID_API_KEY=your_sendgrid_api_key

# AWS Configuration
AWS_ACCESS_KEY_ID=your_aws_access_key
AWS_SECRET_ACCESS_KEY=your_aws_secret_key
AWS_REGION=us-east-1
AWS_S3_BUCKET=manahg-uploads

# OAuth Providers
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
GOOGLE_CALLBACK_URL=https://api.manahg.com/api/auth/google/callback

FACEBOOK_APP_ID=your_facebook_app_id
FACEBOOK_APP_SECRET=your_facebook_app_secret
FACEBOOK_CALLBACK_URL=https://api.manahg.com/api/auth/facebook/callback

# Payment Gateways
STRIPE_SECRET_KEY=your_stripe_secret_key
STRIPE_PUBLISHABLE_KEY=your_stripe_publishable_key
STRIPE_WEBHOOK_SECRET=your_stripe_webhook_secret

PAYPAL_CLIENT_ID=your_paypal_client_id
PAYPAL_CLIENT_SECRET=your_paypal_client_secret
PAYPAL_ENVIRONMENT=live

# AI Services
OPENAI_API_KEY=your_openai_api_key

# Redis Configuration
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=your_redis_password

# Session Secret
SESSION_SECRET=your_session_secret_key
```

#### Frontend Environment

```bash
# Create frontend environment file
cd /var/www/manahg/frontend
echo "REACT_APP_API_URL=https://api.manahg.com" > .env
echo "REACT_APP_FRONTEND_URL=https://manahg.com" >> .env
echo "GENERATE_SOURCEMAP=false" >> .env
```

## Step 5: Database Setup

### 5.1 Install and Configure MongoDB

```bash
# Import MongoDB public key
wget -qO - https://www.mongodb.org/static/pgp/server-6.0.asc | sudo apt-key add -

# Add MongoDB repository
echo "deb [ arch=amd64,arm64 ] https://repo.mongodb.org/apt/ubuntu jammy/mongodb-org/6.0 multiverse" | sudo tee /etc/apt/sources.list.d/mongodb-org-6.0.list

# Update package list and install MongoDB
sudo apt update
sudo apt install -y mongodb-org

# Start and enable MongoDB
sudo systemctl start mongod
sudo systemctl enable mongod

# Verify MongoDB is running
sudo systemctl status mongod
```

### 5.2 Install and Configure PostgreSQL

```bash
# Install PostgreSQL
sudo apt install -y postgresql postgresql-contrib

# Start and enable PostgreSQL
sudo systemctl start postgresql
sudo systemctl enable postgresql

# Create database and user
sudo -u postgres psql << EOF
CREATE DATABASE manahg_production;
CREATE USER manahg_user WITH ENCRYPTED PASSWORD 'your_secure_password';
GRANT ALL PRIVILEGES ON DATABASE manahg_production TO manahg_user;
\q
EOF
```

### 5.3 Install and Configure Redis

```bash
# Install Redis
sudo apt install -y redis-server

# Configure Redis
sudo nano /etc/redis/redis.conf

# Update the following settings:
# requirepass your_redis_password
# bind 127.0.0.1

# Restart Redis
sudo systemctl restart redis-server
sudo systemctl enable redis-server
```

## Step 6: Build and Deploy Applications

### 6.1 Install Dependencies and Build

```bash
# Install backend dependencies
cd /var/www/manahg/backend
npm install --production

# Install frontend dependencies and build
cd /var/www/manahg/frontend
npm install
npm run build
```

### 6.2 Create Production Docker Compose

```bash
# Create production docker-compose file
cd /var/www/manahg
nano docker-compose.prod.yml
```

Add the following configuration:

```yaml
version: '3.8'

services:
  frontend:
    build:
      context: ./frontend
      dockerfile: Dockerfile
    restart: always
    ports:
      - "3000:3000"
    environment:
      - NODE_ENV=production
      - REACT_APP_API_URL=https://api.manahg.com
    depends_on:
      - backend
    networks:
      - manahg-network

  backend:
    build:
      context: ./backend
      dockerfile: Dockerfile
    restart: always
    ports:
      - "5000:5000"
    environment:
      - NODE_ENV=production
    env_file:
      - ./backend/.env
    depends_on:
      - mongodb
      - redis
    networks:
      - manahg-network
    volumes:
      - ./backend/uploads:/app/uploads
      - ./backend/logs:/app/logs

  mongodb:
    image: mongo:6.0
    restart: always
    ports:
      - "27017:27017"
    environment:
      - MONGO_INITDB_ROOT_USERNAME=admin
      - MONGO_INITDB_ROOT_PASSWORD=your_mongo_admin_password
      - MONGO_INITDB_DATABASE=manahg_production
    volumes:
      - mongodb_data:/data/db
      - ./mongodb/init:/docker-entrypoint-initdb.d
    networks:
      - manahg-network

  redis:
    image: redis:7-alpine
    restart: always
    ports:
      - "6379:6379"
    command: redis-server --requirepass your_redis_password
    volumes:
      - redis_data:/data
    networks:
      - manahg-network

volumes:
  mongodb_data:
  redis_data:

networks:
  manahg-network:
    driver: bridge
```

### 6.3 Create Production Dockerfiles

#### Frontend Production Dockerfile

```bash
# Create optimized frontend Dockerfile
cd /var/www/manahg/frontend
nano Dockerfile.prod
```

```dockerfile
# Multi-stage build for production
FROM node:18-alpine as build

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm ci --only=production

# Copy source code
COPY . .

# Build the application
RUN npm run build

# Production stage
FROM nginx:alpine

# Copy built assets from build stage
COPY --from=build /app/build /usr/share/nginx/html

# Copy nginx configuration
COPY nginx.conf /etc/nginx/nginx.conf

# Expose port
EXPOSE 80

# Start nginx
CMD ["nginx", "-g", "daemon off;"]
```

#### Backend Production Dockerfile

```bash
# Update backend Dockerfile for production
cd /var/www/manahg/backend
nano Dockerfile.prod
```

```dockerfile
FROM node:18-alpine

# Create app directory
WORKDIR /app

# Create non-root user
RUN addgroup -g 1001 -S nodejs
RUN adduser -S manahg -u 1001

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm ci --only=production && npm cache clean --force

# Copy source code
COPY . .

# Create necessary directories
RUN mkdir -p uploads logs
RUN chown -R manahg:nodejs /app

# Switch to non-root user
USER manahg

# Expose port
EXPOSE 5000

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD node healthcheck.js

# Start the application
CMD ["npm", "start"]
```

## Step 7: Configure Nginx Reverse Proxy

### 7.1 Create Nginx Configuration

```bash
# Remove default configuration
sudo rm /etc/nginx/sites-enabled/default

# Create Manahg configuration
sudo nano /etc/nginx/sites-available/manahg
```

Add the following configuration:

```nginx
# Rate limiting
limit_req_zone $binary_remote_addr zone=api:10m rate=10r/s;
limit_req_zone $binary_remote_addr zone=login:10m rate=5r/m;

# Upstream servers
upstream frontend {
    server 127.0.0.1:3000;
}

upstream backend {
    server 127.0.0.1:5000;
}

# Redirect HTTP to HTTPS
server {
    listen 80;
    server_name manahg.com www.manahg.com api.manahg.com;
    return 301 https://$server_name$request_uri;
}

# Main website (Frontend)
server {
    listen 443 ssl http2;
    server_name manahg.com www.manahg.com;

    # SSL Configuration
    ssl_certificate /etc/letsencrypt/live/manahg.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/manahg.com/privkey.pem;
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers ECDHE-RSA-AES256-GCM-SHA512:DHE-RSA-AES256-GCM-SHA512:ECDHE-RSA-AES256-GCM-SHA384:DHE-RSA-AES256-GCM-SHA384;
    ssl_prefer_server_ciphers off;
    ssl_session_cache shared:SSL:10m;
    ssl_session_timeout 10m;

    # Security headers
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-XSS-Protection "1; mode=block" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header Referrer-Policy "no-referrer-when-downgrade" always;
    add_header Content-Security-Policy "default-src 'self' http: https: data: blob: 'unsafe-inline'" always;

    # Gzip compression
    gzip on;
    gzip_vary on;
    gzip_min_length 1024;
    gzip_proxied expired no-cache no-store private must-revalidate auth;
    gzip_types text/plain text/css text/xml text/javascript application/javascript application/xml+rss application/json;

    # Frontend proxy
    location / {
        proxy_pass http://frontend;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
        proxy_read_timeout 86400;
    }

    # Static files caching
    location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2|ttf|eot)$ {
        proxy_pass http://frontend;
        expires 1y;
        add_header Cache-Control "public, immutable";
    }
}

# API server (Backend)
server {
    listen 443 ssl http2;
    server_name api.manahg.com;

    # SSL Configuration
    ssl_certificate /etc/letsencrypt/live/manahg.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/manahg.com/privkey.pem;
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers ECDHE-RSA-AES256-GCM-SHA512:DHE-RSA-AES256-GCM-SHA512:ECDHE-RSA-AES256-GCM-SHA384:DHE-RSA-AES256-GCM-SHA384;
    ssl_prefer_server_ciphers off;
    ssl_session_cache shared:SSL:10m;
    ssl_session_timeout 10m;

    # Security headers
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-XSS-Protection "1; mode=block" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header Referrer-Policy "no-referrer-when-downgrade" always;

    # API endpoints
    location /api/ {
        limit_req zone=api burst=20 nodelay;
        
        proxy_pass http://backend;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
        proxy_read_timeout 300;
        proxy_connect_timeout 300;
        proxy_send_timeout 300;
    }

    # Auth endpoints with stricter rate limiting
    location ~* /api/auth/(login|register) {
        limit_req zone=login burst=5 nodelay;
        
        proxy_pass http://backend;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    # File uploads
    location /api/upload {
        client_max_body_size 100M;
        proxy_pass http://backend;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_read_timeout 600;
        proxy_connect_timeout 600;
        proxy_send_timeout 600;
    }
}
```

### 7.2 Enable Nginx Configuration

```bash
# Enable the site
sudo ln -s /etc/nginx/sites-available/manahg /etc/nginx/sites-enabled/

# Test configuration
sudo nginx -t

# Restart Nginx
sudo systemctl restart nginx
```

## Step 8: SSL Certificate Setup

### 8.1 Install Certbot

```bash
# Install Certbot
sudo apt install -y certbot python3-certbot-nginx
```

### 8.2 Obtain SSL Certificates

```bash
# Stop Nginx temporarily
sudo systemctl stop nginx

# Obtain certificates for all domains
sudo certbot certonly --standalone -d manahg.com -d www.manahg.com -d api.manahg.com

# Start Nginx
sudo systemctl start nginx
```

### 8.3 Setup Auto-renewal

```bash
# Test renewal
sudo certbot renew --dry-run

# Add cron job for auto-renewal
sudo crontab -e

# Add this line:
0 12 * * * /usr/bin/certbot renew --quiet && systemctl reload nginx
```

## Step 9: Deploy Application

### 9.1 Build and Start Services

```bash
# Navigate to project directory
cd /var/www/manahg

# Build and start services
docker-compose -f docker-compose.prod.yml build
docker-compose -f docker-compose.prod.yml up -d

# Check service status
docker-compose -f docker-compose.prod.yml ps
```

### 9.2 Initialize Database

```bash
# Run database migrations (if any)
cd /var/www/manahg/backend
npm run migrate

# Seed initial data (if needed)
npm run seed
```

## Step 10: Monitoring and Maintenance

### 10.1 Setup Log Rotation

```bash
# Create logrotate configuration
sudo nano /etc/logrotate.d/manahg
```

Add the following:

```
/var/www/manahg/backend/logs/*.log {
    daily
    missingok
    rotate 52
    compress
    delaycompress
    notifempty
    create 644 $USER $USER
    postrotate
        docker-compose -f /var/www/manahg/docker-compose.prod.yml restart backend
    endscript
}
```

### 10.2 Setup Backup Script

```bash
# Create backup directory
sudo mkdir -p /var/backups/manahg

# Create backup script
sudo nano /usr/local/bin/manahg-backup.sh
```

Add the following script:

```bash
#!/bin/bash

# Configuration
BACKUP_DIR="/var/backups/manahg"
TIMESTAMP=$(date +%Y%m%d_%H%M%S)
PROJECT_DIR="/var/www/manahg"

# Create backup directory
mkdir -p $BACKUP_DIR

# Backup MongoDB
docker exec manahg_mongodb_1 mongodump --out=/tmp/mongodump
docker cp manahg_mongodb_1:/tmp/mongodump $BACKUP_DIR/mongodb_$TIMESTAMP
tar -czf $BACKUP_DIR/mongodb_$TIMESTAMP.tar.gz -C $BACKUP_DIR mongodb_$TIMESTAMP
rm -rf $BACKUP_DIR/mongodb_$TIMESTAMP

# Backup PostgreSQL
docker exec manahg_postgres_1 pg_dump -U manahg_user manahg_production > $BACKUP_DIR/postgres_$TIMESTAMP.sql
gzip $BACKUP_DIR/postgres_$TIMESTAMP.sql

# Backup application files
tar -czf $BACKUP_DIR/app_$TIMESTAMP.tar.gz -C /var/www manahg --exclude=node_modules --exclude=.git

# Clean old backups (keep last 7 days)
find $BACKUP_DIR -name "*.tar.gz" -type f -mtime +7 -delete
find $BACKUP_DIR -name "*.sql.gz" -type f -mtime +7 -delete

echo "Backup completed: $TIMESTAMP"
```

```bash
# Make script executable
sudo chmod +x /usr/local/bin/manahg-backup.sh

# Add to crontab
sudo crontab -e

# Add this line for daily backups at 2 AM:
0 2 * * * /usr/local/bin/manahg-backup.sh
```

### 10.3 Setup Health Monitoring

```bash
# Create health check script
nano /var/www/manahg/health-check.sh
```

Add the following:

```bash
#!/bin/bash

# Check if services are running
echo "Checking Manahg services..."

# Check frontend
if curl -f -s http://localhost:3000 > /dev/null; then
    echo "✓ Frontend is running"
else
    echo "✗ Frontend is down"
    docker-compose -f /var/www/manahg/docker-compose.prod.yml restart frontend
fi

# Check backend
if curl -f -s http://localhost:5000/api/health > /dev/null; then
    echo "✓ Backend is running"
else
    echo "✗ Backend is down"
    docker-compose -f /var/www/manahg/docker-compose.prod.yml restart backend
fi

# Check MongoDB
if docker exec manahg_mongodb_1 mongosh --eval "db.adminCommand('ping')" > /dev/null 2>&1; then
    echo "✓ MongoDB is running"
else
    echo "✗ MongoDB is down"
    docker-compose -f /var/www/manahg/docker-compose.prod.yml restart mongodb
fi

# Check Redis
if docker exec manahg_redis_1 redis-cli ping > /dev/null 2>&1; then
    echo "✓ Redis is running"
else
    echo "✗ Redis is down"
    docker-compose -f /var/www/manahg/docker-compose.prod.yml restart redis
fi
```

```bash
# Make executable
chmod +x /var/www/manahg/health-check.sh

# Add to crontab for every 5 minutes
crontab -e

# Add this line:
*/5 * * * * /var/www/manahg/health-check.sh >> /var/log/manahg-health.log 2>&1
```

## Step 11: Security Hardening

### 11.1 Configure Firewall

```bash
# Install and configure UFW
sudo ufw enable
sudo ufw default deny incoming
sudo ufw default allow outgoing

# Allow SSH
sudo ufw allow ssh

# Allow HTTP and HTTPS
sudo ufw allow 80
sudo ufw allow 443

# Allow specific ports for development (optional)
# sudo ufw allow 3000
# sudo ufw allow 5000

# Check status
sudo ufw status
```

### 11.2 Setup Fail2Ban

```bash
# Install Fail2Ban
sudo apt install -y fail2ban

# Create custom configuration
sudo nano /etc/fail2ban/jail.local
```

Add the following:

```ini
[DEFAULT]
bantime = 3600
findtime = 600
maxretry = 5

[sshd]
enabled = true
port = ssh
logpath = /var/log/auth.log
maxretry = 3

[nginx-http-auth]
enabled = true
filter = nginx-http-auth
logpath = /var/log/nginx/error.log
maxretry = 3

[nginx-limit-req]
enabled = true
filter = nginx-limit-req
logpath = /var/log/nginx/error.log
maxretry = 10
```

```bash
# Start and enable Fail2Ban
sudo systemctl start fail2ban
sudo systemctl enable fail2ban
```

## Step 12: Performance Optimization

### 12.1 Configure System Limits

```bash
# Increase file descriptor limits
sudo nano /etc/security/limits.conf

# Add these lines:
* soft nofile 65536
* hard nofile 65536
```

### 12.2 Optimize MongoDB

```bash
# Create MongoDB configuration
sudo nano /etc/mongod.conf
```

Add optimizations:

```yaml
storage:
  dbPath: /var/lib/mongodb
  journal:
    enabled: true
  wiredTiger:
    engineConfig:
      cacheSizeGB: 4

net:
  port: 27017
  bindIp: 127.0.0.1

operationProfiling:
  slowOpThresholdMs: 100
  mode: slowOp
```

### 12.3 Setup Redis Optimization

```bash
# Optimize Redis configuration
sudo nano /etc/redis/redis.conf

# Add/modify these settings:
maxmemory 2gb
maxmemory-policy allkeys-lru
save 900 1
save 300 10
save 60 10000
```

## Step 13: Final Testing and Verification

### 13.1 Test All Services

```bash
# Test frontend
curl -I https://manahg.com

# Test backend API
curl -I https://api.manahg.com/api/health

# Test SSL certificates
ssl-cert-check -c /etc/letsencrypt/live/manahg.com/fullchain.pem

# Check all Docker containers
docker-compose -f /var/www/manahg/docker-compose.prod.yml ps

# Check logs
docker-compose -f /var/www/manahg/docker-compose.prod.yml logs
```

### 13.2 Performance Testing

```bash
# Install Apache Bench for testing
sudo apt install -y apache2-utils

# Test frontend performance
ab -n 100 -c 10 https://manahg.com/

# Test API performance
ab -n 100 -c 10 https://api.manahg.com/api/health
```

## Troubleshooting

### Common Issues and Solutions

#### 1. Docker Container Won't Start
```bash
# Check container logs
docker-compose -f docker-compose.prod.yml logs [service_name]

# Restart specific service
docker-compose -f docker-compose.prod.yml restart [service_name]

# Rebuild and restart
docker-compose -f docker-compose.prod.yml down
docker-compose -f docker-compose.prod.yml build --no-cache
docker-compose -f docker-compose.prod.yml up -d
```

#### 2. Database Connection Issues
```bash
# Check MongoDB status
docker exec manahg_mongodb_1 mongosh --eval "db.adminCommand('ping')"

# Check PostgreSQL status
docker exec manahg_postgres_1 pg_isready

# Restart database services
docker-compose -f docker-compose.prod.yml restart mongodb redis
```

#### 3. SSL Certificate Issues
```bash
# Check certificate status
sudo certbot certificates

# Renew certificates manually
sudo certbot renew

# Test Nginx configuration
sudo nginx -t
```

#### 4. High Memory Usage
```bash
# Check system resources
htop
free -h
df -h

# Check Docker container stats
docker stats

# Restart services to free memory
docker-compose -f docker-compose.prod.yml restart
```

## Maintenance Commands

### Daily Operations

```bash
# Check service status
sudo systemctl status nginx mongodb redis-server
docker-compose -f /var/www/manahg/docker-compose.prod.yml ps

# Check logs
tail -f /var/log/nginx/access.log
tail -f /var/log/nginx/error.log
docker-compose -f /var/www/manahg/docker-compose.prod.yml logs --tail=50

# Check disk space
df -h
du -sh /var/www/manahg

# Check system resources
free -h
top
```

### Update Deployment

```bash
# Pull latest code
cd /var/www/manahg
git pull origin main

# Rebuild and restart services
docker-compose -f docker-compose.prod.yml down
docker-compose -f docker-compose.prod.yml build
docker-compose -f docker-compose.prod.yml up -d

# Check deployment
curl -I https://manahg.com
curl -I https://api.manahg.com/api/health
```

## Conclusion

Your Manahg platform is now successfully deployed on Google Cloud VM with:

✅ **Frontend**: React.js application served via Nginx  
✅ **Backend**: Node.js API server with Express  
✅ **Databases**: MongoDB and PostgreSQL  
✅ **Caching**: Redis for session management  
✅ **Security**: SSL certificates, firewall, fail2ban  
✅ **Monitoring**: Health checks and automated backups  
✅ **Performance**: Optimized configurations  

**Access URLs:**
- Main Website: https://manahg.com
- API Endpoint: https://api.manahg.com
- Admin Panel: https://manahg.com/admin

**Next Steps:**
1. Configure your payment gateways (Stripe, PayPal)
2. Set up email service (SendGrid)
3. Configure AWS S3 for file uploads
4. Set up monitoring dashboards
5. Configure backup to cloud storage
6. Set up CI/CD pipeline for automated deployments

For support and updates, refer to the project documentation and maintain regular backups of your data.