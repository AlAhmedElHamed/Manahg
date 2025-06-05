# CourseFunnels Deployment Guide

This guide provides detailed instructions for deploying the CourseFunnels platform to Digital Ocean and Hostinger for both development and production environments.

## Table of Contents

1. [Deployment Overview](#deployment-overview)
2. [Digital Ocean Deployment](#digital-ocean-deployment)
   - [Development Environment](#digital-ocean-development-environment)
   - [Production Environment](#digital-ocean-production-environment)
3. [Hostinger Deployment](#hostinger-deployment)
   - [Development Environment](#hostinger-development-environment)
   - [Production Environment](#hostinger-production-environment)
4. [Continuous Integration/Deployment](#continuous-integrationdeployment)
5. [Monitoring and Maintenance](#monitoring-and-maintenance)
6. [Backup and Recovery](#backup-and-recovery)
7. [Troubleshooting](#troubleshooting)

## Deployment Overview

CourseFunnels uses a containerized deployment approach with Docker for consistent environments across development and production. The platform consists of:

- Frontend (React)
- Backend API (Node.js/Express)
- Database (MongoDB)
- Redis (for caching and session management)
- Media storage (S3-compatible storage)

## Digital Ocean Deployment

### Digital Ocean Development Environment

#### Prerequisites

- Digital Ocean account
- Droplet SSH access
- Docker and Docker Compose installed
- Domain name (optional for dev environment)

#### Step 1: Create a Droplet

1. Log in to your Digital Ocean account
2. Click "Create" and select "Droplets"
3. Choose the following configuration:
   - Ubuntu 20.04 LTS
   - Basic plan ($20/month, 4GB RAM/2 CPUs) for development
   - Choose a datacenter region close to your team
   - Add your SSH key
   - Choose a hostname (e.g., `coursefunnels-dev`)

#### Step 2: Set Up the Server

SSH into your new droplet:

```bash
ssh root@your-droplet-ip
```

Update the system and install dependencies:

```bash
apt update && apt upgrade -y
apt install -y git curl

# Install Docker
curl -fsSL https://get.docker.com -o get-docker.sh
sh get-docker.sh

# Install Docker Compose
curl -L "https://github.com/docker/compose/releases/download/v2.5.0/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
chmod +x /usr/local/bin/docker-compose

# Verify installations
docker --version
docker-compose --version
```

#### Step 3: Clone the Repository

```bash
mkdir -p /var/www
cd /var/www
git clone https://github.com/your-organization/coursefunnels.git
cd coursefunnels
```

#### Step 4: Configure Environment Variables

```bash
cp .env.example .env
nano .env
```

Update the following variables for development:

```
NODE_ENV=development
API_URL=http://your-droplet-ip:3001
FRONTEND_URL=http://your-droplet-ip:3000
MONGO_URI=mongodb://mongo:27017/coursefunnels_dev
REDIS_URL=redis://redis:6379
```

#### Step 5: Deploy with Docker Compose

Create a development Docker Compose file:

```bash
nano docker-compose.dev.yml
```

Add the following configuration:

```yaml
version: '3'

services:
  frontend:
    build:
      context: ./frontend
      dockerfile: Dockerfile.dev
    ports:
      - "3000:3000"
    volumes:
      - ./frontend:/app
      - /app/node_modules
    environment:
      - NODE_ENV=development
    depends_on:
      - api

  api:
    build:
      context: ./backend
      dockerfile: Dockerfile.dev
    ports:
      - "3001:3001"
    volumes:
      - ./backend:/app
      - /app/node_modules
    environment:
      - NODE_ENV=development
    depends_on:
      - mongo
      - redis

  mongo:
    image: mongo:4.4
    ports:
      - "27017:27017"
    volumes:
      - mongo_data:/data/db

  redis:
    image: redis:6.2
    ports:
      - "6379:6379"
    volumes:
      - redis_data:/data

volumes:
  mongo_data:
  redis_data:
```

Start the development environment:

```bash
docker-compose -f docker-compose.dev.yml up -d
```

#### Step 6: Set Up Domain (Optional)

If you want to use a domain for your development environment:

1. Add an A record in your domain's DNS settings pointing to your droplet's IP
2. Install Nginx:

```bash
apt install -y nginx
```

3. Configure Nginx:

```bash
nano /etc/nginx/sites-available/coursefunnels-dev
```

Add the following configuration:

```nginx
server {
    listen 80;
    server_name dev.coursefunnels.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }

    location /api {
        proxy_pass http://localhost:3001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

4. Enable the site and restart Nginx:

```bash
ln -s /etc/nginx/sites-available/coursefunnels-dev /etc/nginx/sites-enabled/
nginx -t
systemctl restart nginx
```

5. Set up SSL with Certbot:

```bash
apt install -y certbot python3-certbot-nginx
certbot --nginx -d dev.coursefunnels.com
```

### Digital Ocean Production Environment

#### Step 1: Create a Production Droplet

For production, use a more powerful droplet:

- Ubuntu 20.04 LTS
- Premium plan ($40/month, 8GB RAM/4 CPUs) or higher
- Choose a datacenter region close to your users
- Add your SSH key
- Enable backups
- Choose a hostname (e.g., `coursefunnels-prod`)

#### Step 2: Set Up the Server

Follow the same steps as for the development environment to update the system and install Docker and Docker Compose.

#### Step 3: Clone the Repository

```bash
mkdir -p /var/www
cd /var/www
git clone https://github.com/your-organization/coursefunnels.git -b main
cd coursefunnels
```

#### Step 4: Configure Environment Variables

```bash
cp .env.example .env
nano .env
```

Update the following variables for production:

```
NODE_ENV=production
API_URL=https://api.coursefunnels.com
FRONTEND_URL=https://coursefunnels.com
MONGO_URI=mongodb://mongo:27017/coursefunnels_prod
REDIS_URL=redis://redis:6379
JWT_SECRET=your-strong-secret-key
```

#### Step 5: Deploy with Docker Compose

Create a production Docker Compose file:

```bash
nano docker-compose.prod.yml
```

Add the following configuration:

```yaml
version: '3'

services:
  frontend:
    build:
      context: ./frontend
      dockerfile: Dockerfile.prod
    restart: always
    ports:
      - "3000:80"
    environment:
      - NODE_ENV=production
    depends_on:
      - api

  api:
    build:
      context: ./backend
      dockerfile: Dockerfile.prod
    restart: always
    ports:
      - "3001:3001"
    environment:
      - NODE_ENV=production
    depends_on:
      - mongo
      - redis

  mongo:
    image: mongo:4.4
    restart: always
    ports:
      - "27017:27017"
    volumes:
      - mongo_data:/data/db
    command: --auth
    environment:
      MONGO_INITDB_ROOT_USERNAME: ${MONGO_ROOT_USER}
      MONGO_INITDB_ROOT_PASSWORD: ${MONGO_ROOT_PASSWORD}

  redis:
    image: redis:6.2
    restart: always
    ports:
      - "6379:6379"
    volumes:
      - redis_data:/data
    command: redis-server --requirepass ${REDIS_PASSWORD}

  nginx:
    image: nginx:1.21
    restart: always
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./nginx/conf.d:/etc/nginx/conf.d
      - ./nginx/ssl:/etc/nginx/ssl
      - ./nginx/www:/var/www/html
    depends_on:
      - frontend
      - api

volumes:
  mongo_data:
  redis_data:
```

Start the production environment:

```bash
docker-compose -f docker-compose.prod.yml up -d
```

#### Step 6: Set Up Domain and SSL

1. Add A records in your domain's DNS settings:
   - `coursefunnels.com` pointing to your droplet's IP
   - `api.coursefunnels.com` pointing to your droplet's IP

2. Configure Nginx:

```bash
mkdir -p nginx/conf.d
nano nginx/conf.d/default.conf
```

Add the following configuration:

```nginx
server {
    listen 80;
    server_name coursefunnels.com www.coursefunnels.com;
    return 301 https://$host$request_uri;
}

server {
    listen 443 ssl;
    server_name coursefunnels.com www.coursefunnels.com;

    ssl_certificate /etc/nginx/ssl/coursefunnels.com.crt;
    ssl_certificate_key /etc/nginx/ssl/coursefunnels.com.key;
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_prefer_server_ciphers on;

    location / {
        proxy_pass http://frontend;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}

server {
    listen 80;
    server_name api.coursefunnels.com;
    return 301 https://$host$request_uri;
}

server {
    listen 443 ssl;
    server_name api.coursefunnels.com;

    ssl_certificate /etc/nginx/ssl/api.coursefunnels.com.crt;
    ssl_certificate_key /etc/nginx/ssl/api.coursefunnels.com.key;
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_prefer_server_ciphers on;

    location / {
        proxy_pass http://api:3001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

3. Set up SSL certificates:

```bash
mkdir -p nginx/ssl
cd nginx/ssl

# Generate self-signed certificates for initial setup
openssl req -x509 -nodes -days 365 -newkey rsa:2048 -keyout coursefunnels.com.key -out coursefunnels.com.crt
openssl req -x509 -nodes -days 365 -newkey rsa:2048 -keyout api.coursefunnels.com.key -out api.coursefunnels.com.crt

# Restart Nginx container
docker-compose -f docker-compose.prod.yml restart nginx
```

4. Replace with Let's Encrypt certificates:

Install Certbot on the host machine:

```bash
apt install -y certbot
```

Obtain certificates:

```bash
certbot certonly --standalone -d coursefunnels.com -d www.coursefunnels.com
certbot certonly --standalone -d api.coursefunnels.com
```

Copy certificates to Nginx volume:

```bash
cp /etc/letsencrypt/live/coursefunnels.com/fullchain.pem nginx/ssl/coursefunnels.com.crt
cp /etc/letsencrypt/live/coursefunnels.com/privkey.pem nginx/ssl/coursefunnels.com.key
cp /etc/letsencrypt/live/api.coursefunnels.com/fullchain.pem nginx/ssl/api.coursefunnels.com.crt
cp /etc/letsencrypt/live/api.coursefunnels.com/privkey.pem nginx/ssl/api.coursefunnels.com.key

# Restart Nginx container
docker-compose -f docker-compose.prod.yml restart nginx
```

5. Set up automatic certificate renewal:

```bash
crontab -e
```

Add the following line:

```
0 3 * * * certbot renew --quiet && cp /etc/letsencrypt/live/coursefunnels.com/fullchain.pem /var/www/coursefunnels/nginx/ssl/coursefunnels.com.crt && cp /etc/letsencrypt/live/coursefunnels.com/privkey.pem /var/www/coursefunnels/nginx/ssl/coursefunnels.com.key && cp /etc/letsencrypt/live/api.coursefunnels.com/fullchain.pem /var/www/coursefunnels/nginx/ssl/api.coursefunnels.com.crt && cp /etc/letsencrypt/live/api.coursefunnels.com/privkey.pem /var/www/coursefunnels/nginx/ssl/api.coursefunnels.com.key && docker-compose -f /var/www/coursefunnels/docker-compose.prod.yml restart nginx
```

## Hostinger Deployment

### Hostinger Development Environment

#### Prerequisites

- Hostinger VPS account
- SSH access to your VPS
- Docker and Docker Compose installed
- Domain name (optional for dev environment)

#### Step 1: Set Up VPS

1. Log in to your Hostinger account
2. Purchase a VPS plan (at least 2GB RAM/2 CPUs for development)
3. Set up the VPS with Ubuntu 20.04 LTS
4. Note your VPS IP address and root password

#### Step 2: Connect to VPS and Update System

SSH into your VPS:

```bash
ssh root@your-vps-ip
```

Update the system and install dependencies:

```bash
apt update && apt upgrade -y
apt install -y git curl

# Install Docker
curl -fsSL https://get.docker.com -o get-docker.sh
sh get-docker.sh

# Install Docker Compose
curl -L "https://github.com/docker/compose/releases/download/v2.5.0/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
chmod +x /usr/local/bin/docker-compose

# Verify installations
docker --version
docker-compose --version
```

#### Step 3: Clone the Repository

```bash
mkdir -p /var/www
cd /var/www
git clone https://github.com/your-organization/coursefunnels.git
cd coursefunnels
```

#### Step 4: Configure Environment Variables

```bash
cp .env.example .env
nano .env
```

Update the following variables for development:

```
NODE_ENV=development
API_URL=http://your-vps-ip:3001
FRONTEND_URL=http://your-vps-ip:3000
MONGO_URI=mongodb://mongo:27017/coursefunnels_dev
REDIS_URL=redis://redis:6379
```

#### Step 5: Deploy with Docker Compose

Follow the same Docker Compose setup as described in the Digital Ocean development environment section.

#### Step 6: Set Up Domain (Optional)

If you want to use a domain for your development environment:

1. Add an A record in your domain's DNS settings pointing to your VPS IP
2. Follow the same Nginx setup as described in the Digital Ocean development environment section

### Hostinger Production Environment

#### Step 1: Set Up VPS

For production, use a more powerful VPS:

1. Log in to your Hostinger account
2. Purchase a VPS plan (at least 4GB RAM/4 CPUs for production)
3. Set up the VPS with Ubuntu 20.04 LTS
4. Note your VPS IP address and root password

#### Step 2: Connect to VPS and Update System

Follow the same steps as for the development environment to update the system and install Docker and Docker Compose.

#### Step 3: Clone the Repository

```bash
mkdir -p /var/www
cd /var/www
git clone https://github.com/your-organization/coursefunnels.git -b main
cd coursefunnels
```

#### Step 4: Configure Environment Variables

```bash
cp .env.example .env
nano .env
```

Update the following variables for production:

```
NODE_ENV=production
API_URL=https://api.coursefunnels.com
FRONTEND_URL=https://coursefunnels.com
MONGO_URI=mongodb://mongo:27017/coursefunnels_prod
REDIS_URL=redis://redis:6379
JWT_SECRET=your-strong-secret-key
```

#### Step 5: Deploy with Docker Compose

Follow the same Docker Compose setup as described in the Digital Ocean production environment section.

#### Step 6: Set Up Domain and SSL

1. Add A records in your domain's DNS settings:
   - `coursefunnels.com` pointing to your VPS IP
   - `api.coursefunnels.com` pointing to your VPS IP

2. Follow the same Nginx and SSL setup as described in the Digital Ocean production environment section

## Continuous Integration/Deployment

### GitHub Actions Setup

Create a GitHub Actions workflow file:

```bash
mkdir -p .github/workflows
nano .github/workflows/deploy.yml
```

Add the following configuration:

```yaml
name: Deploy

on:
  push:
    branches:
      - main
      - development

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - name: Set up Node.js
        uses: actions/setup-node@v2
        with:
          node-version: '16'
      - name: Install dependencies
        run: |
          cd frontend
          npm ci
          cd ../backend
          npm ci
      - name: Run tests
        run: |
          cd frontend
          npm test
          cd ../backend
          npm test

  deploy:
    needs: test
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - name: Set environment variables
        run: |
          if [ $GITHUB_REF == "refs/heads/main" ]; then
            echo "DEPLOY_ENV=production" >> $GITHUB_ENV
            echo "DEPLOY_HOST=${{ secrets.PROD_HOST }}" >> $GITHUB_ENV
            echo "DEPLOY_USER=${{ secrets.PROD_USER }}" >> $GITHUB_ENV
            echo "DEPLOY_KEY=${{ secrets.PROD_SSH_KEY }}" >> $GITHUB_ENV
            echo "COMPOSE_FILE=docker-compose.prod.yml" >> $GITHUB_ENV
          else
            echo "DEPLOY_ENV=development" >> $GITHUB_ENV
            echo "DEPLOY_HOST=${{ secrets.DEV_HOST }}" >> $GITHUB_ENV
            echo "DEPLOY_USER=${{ secrets.DEV_USER }}" >> $GITHUB_ENV
            echo "DEPLOY_KEY=${{ secrets.DEV_SSH_KEY }}" >> $GITHUB_ENV
            echo "COMPOSE_FILE=docker-compose.dev.yml" >> $GITHUB_ENV
          fi
      - name: Set up SSH
        run: |
          mkdir -p ~/.ssh
          echo "${{ env.DEPLOY_KEY }}" > ~/.ssh/id_rsa
          chmod 600 ~/.ssh/id_rsa
          ssh-keyscan -H ${{ env.DEPLOY_HOST }} >> ~/.ssh/known_hosts
      - name: Deploy to server
        run: |
          ssh ${{ env.DEPLOY_USER }}@${{ env.DEPLOY_HOST }} "cd /var/www/coursefunnels && git pull && docker-compose -f ${{ env.COMPOSE_FILE }} down && docker-compose -f ${{ env.COMPOSE_FILE }} build && docker-compose -f ${{ env.COMPOSE_FILE }} up -d"
```

### Set Up GitHub Secrets

Add the following secrets to your GitHub repository:

- `PROD_HOST`: Production server IP or hostname
- `PROD_USER`: Production server SSH username
- `PROD_SSH_KEY`: Production server SSH private key
- `DEV_HOST`: Development server IP or hostname
- `DEV_USER`: Development server SSH username
- `DEV_SSH_KEY`: Development server SSH private key

## Monitoring and Maintenance

### Server Monitoring

#### Set Up Prometheus and Grafana

1. Create a monitoring directory:

```bash
mkdir -p /var/www/monitoring
cd /var/www/monitoring
```

2. Create a Docker Compose file:

```bash
nano docker-compose.yml
```

Add the following configuration:

```yaml
version: '3'

services:
  prometheus:
    image: prom/prometheus
    volumes:
      - ./prometheus:/etc/prometheus
      - prometheus_data:/prometheus
    command:
      - '--config.file=/etc/prometheus/prometheus.yml'
      - '--storage.tsdb.path=/prometheus'
      - '--web.console.libraries=/usr/share/prometheus/console_libraries'
      - '--web.console.templates=/usr/share/prometheus/consoles'
    ports:
      - "9090:9090"
    restart: always

  node-exporter:
    image: prom/node-exporter
    volumes:
      - /proc:/host/proc:ro
      - /sys:/host/sys:ro
      - /:/rootfs:ro
    command:
      - '--path.procfs=/host/proc'
      - '--path.sysfs=/host/sys'
      - '--collector.filesystem.ignored-mount-points=^/(sys|proc|dev|host|etc)($$|/)'
    ports:
      - "9100:9100"
    restart: always

  cadvisor:
    image: gcr.io/cadvisor/cadvisor
    volumes:
      - /:/rootfs:ro
      - /var/run:/var/run:ro
      - /sys:/sys:ro
      - /var/lib/docker/:/var/lib/docker:ro
    ports:
      - "8080:8080"
    restart: always

  grafana:
    image: grafana/grafana
    volumes:
      - grafana_data:/var/lib/grafana
    environment:
      - GF_SECURITY_ADMIN_PASSWORD=admin
      - GF_USERS_ALLOW_SIGN_UP=false
    ports:
      - "3000:3000"
    restart: always

volumes:
  prometheus_data:
  grafana_data:
```

3. Create Prometheus configuration:

```bash
mkdir -p prometheus
nano prometheus/prometheus.yml
```

Add the following configuration:

```yaml
global:
  scrape_interval: 15s
  evaluation_interval: 15s

scrape_configs:
  - job_name: 'prometheus'
    static_configs:
      - targets: ['localhost:9090']

  - job_name: 'node-exporter'
    static_configs:
      - targets: ['node-exporter:9100']

  - job_name: 'cadvisor'
    static_configs:
      - targets: ['cadvisor:8080']

  - job_name: 'coursefunnels-api'
    static_configs:
      - targets: ['your-server-ip:3001']
```

4. Start the monitoring stack:

```bash
docker-compose up -d
```

5. Access Grafana at `http://your-server-ip:3000` and set up dashboards

### Log Management

#### Set Up ELK Stack

1. Create a logging directory:

```bash
mkdir -p /var/www/logging
cd /var/www/logging
```

2. Create a Docker Compose file:

```bash
nano docker-compose.yml
```

Add the following configuration:

```yaml
version: '3'

services:
  elasticsearch:
    image: docker.elastic.co/elasticsearch/elasticsearch:7.14.0
    environment:
      - discovery.type=single-node
      - "ES_JAVA_OPTS=-Xms512m -Xmx512m"
    volumes:
      - elasticsearch_data:/usr/share/elasticsearch/data
    ports:
      - "9200:9200"
    restart: always

  logstash:
    image: docker.elastic.co/logstash/logstash:7.14.0
    volumes:
      - ./logstash/pipeline:/usr/share/logstash/pipeline
    ports:
      - "5000:5000"
    depends_on:
      - elasticsearch
    restart: always

  kibana:
    image: docker.elastic.co/kibana/kibana:7.14.0
    environment:
      - ELASTICSEARCH_HOSTS=http://elasticsearch:9200
    ports:
      - "5601:5601"
    depends_on:
      - elasticsearch
    restart: always

  filebeat:
    image: docker.elastic.co/beats/filebeat:7.14.0
    user: root
    volumes:
      - ./filebeat/filebeat.yml:/usr/share/filebeat/filebeat.yml:ro
      - /var/lib/docker/containers:/var/lib/docker/containers:ro
      - /var/run/docker.sock:/var/run/docker.sock:ro
    depends_on:
      - elasticsearch
      - logstash
    restart: always

volumes:
  elasticsearch_data:
```

3. Configure Filebeat:

```bash
mkdir -p filebeat
nano filebeat/filebeat.yml
```

Add the following configuration:

```yaml
filebeat.inputs:
- type: container
  paths:
    - '/var/lib/docker/containers/*/*.log'
  json.keys_under_root: true
  json.message_key: log

processors:
- add_docker_metadata:
    host: "unix:///var/run/docker.sock"

output.logstash:
  hosts: ["logstash:5000"]
```

4. Configure Logstash:

```bash
mkdir -p logstash/pipeline
nano logstash/pipeline/logstash.conf
```

Add the following configuration:

```
input {
  beats {
    port => 5000
  }
}

filter {
  if [container][labels][com_docker_compose_service] =~ /coursefunnels/ {
    json {
      source => "message"
      target => "log"
    }
  }
}

output {
  elasticsearch {
    hosts => ["elasticsearch:9200"]
    index => "coursefunnels-%{+YYYY.MM.dd}"
  }
}
```

5. Start the logging stack:

```bash
docker-compose up -d
```

6. Access Kibana at `http://your-server-ip:5601` and set up dashboards

## Backup and Recovery

### Database Backup

Create a backup script:

```bash
mkdir -p /var/www/backups
nano /var/www/backups/backup.sh
```

Add the following script:

```bash
#!/bin/bash

# Configuration
TIMESTAMP=$(date +%Y%m%d_%H%M%S)
BACKUP_DIR="/var/www/backups"
MONGO_CONTAINER="coursefunnels_mongo_1"
S3_BUCKET="coursefunnels-backups"

# Create backup directory
mkdir -p $BACKUP_DIR/mongodb

# Backup MongoDB
docker exec $MONGO_CONTAINER mongodump --out=/dump
docker cp $MONGO_CONTAINER:/dump $BACKUP_DIR/mongodb/$TIMESTAMP
tar -czf $BACKUP_DIR/mongodb_$TIMESTAMP.tar.gz -C $BACKUP_DIR/mongodb $TIMESTAMP
rm -rf $BACKUP_DIR/mongodb/$TIMESTAMP

# Upload to S3 (if aws cli is installed)
if command -v aws &> /dev/null; then
    aws s3 cp $BACKUP_DIR/mongodb_$TIMESTAMP.tar.gz s3://$S3_BUCKET/mongodb/
fi

# Clean up old backups (keep last 7 days)
find $BACKUP_DIR -name "mongodb_*.tar.gz" -type f -mtime +7 -delete
```

Make the script executable:

```bash
chmod +x /var/www/backups/backup.sh
```

Set up a cron job:

```bash
crontab -e
```

Add the following line:

```
0 2 * * * /var/www/backups/backup.sh
```

### Database Recovery

Create a recovery script:

```bash
nano /var/www/backups/restore.sh
```

Add the following script:

```bash
#!/bin/bash

# Check if backup file is provided
if [ -z "$1" ]; then
    echo "Usage: $0 <backup_file>"
    exit 1
fi

BACKUP_FILE=$1
MONGO_CONTAINER="coursefunnels_mongo_1"
TEMP_DIR="/tmp/mongodb_restore"

# Extract backup
mkdir -p $TEMP_DIR
tar -xzf $BACKUP_FILE -C $TEMP_DIR

# Copy to container
docker cp $TEMP_DIR/. $MONGO_CONTAINER:/dump

# Restore
docker exec $MONGO_CONTAINER mongorestore --drop /dump

# Clean up
rm -rf $TEMP_DIR
```

Make the script executable:

```bash
chmod +x /var/www/backups/restore.sh
```

To restore a backup:

```bash
/var/www/backups/restore.sh /var/www/backups/mongodb_20250520_020000.tar.gz
```

## Troubleshooting

### Common Issues and Solutions

#### Docker Container Not Starting

Check the container logs:

```bash
docker logs <container_name>
```

Check container status:

```bash
docker ps -a
```

Restart the container:

```bash
docker restart <container_name>
```

#### Database Connection Issues

Check MongoDB container status:

```bash
docker ps | grep mongo
```

Check MongoDB logs:

```bash
docker logs coursefunnels_mongo_1
```

Verify MongoDB connection string in `.env` file:

```bash
grep MONGO_URI .env
```

#### Nginx Configuration Issues

Check Nginx configuration:

```bash
docker exec coursefunnels_nginx_1 nginx -t
```

Check Nginx logs:

```bash
docker logs coursefunnels_nginx_1
```

#### SSL Certificate Issues

Check certificate expiration:

```bash
openssl x509 -in /var/www/coursefunnels/nginx/ssl/coursefunnels.com.crt -text -noout | grep "Not After"
```

Manually renew certificates:

```bash
certbot renew
```

#### Application Performance Issues

Check server resources:

```bash
htop
```

Check Docker container stats:

```bash
docker stats
```

Increase container resources in Docker Compose file if needed.
