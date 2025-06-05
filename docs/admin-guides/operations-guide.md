# CourseFunnels Operations Guide

## Introduction

This operations guide provides detailed instructions for deploying, maintaining, and monitoring the CourseFunnels platform. It's intended for system administrators, DevOps engineers, and technical operations staff.

## System Requirements

### Production Environment

| Component | Minimum Requirements | Recommended |
|-----------|----------------------|------------|
| **CPU** | 4 cores | 8+ cores |
| **RAM** | 8 GB | 16+ GB |
| **Storage** | 100 GB SSD | 500+ GB SSD |
| **Database** | MongoDB 4.4+ | MongoDB 5.0+ with replica set |
| **Node.js** | v14.x LTS | v16.x LTS or newer |
| **Redis** | 6.0+ | 6.2+ |
| **Network** | 100 Mbps | 1 Gbps |

### Scalability Considerations

For systems serving more than 10,000 active users:
- Implement load balancing across multiple application servers
- Set up database sharding
- Use distributed Redis clusters
- Implement CDN for static assets and media files

## Deployment

### Docker Deployment

1. **Prerequisites**:
   - Docker v20.10+ and Docker Compose v2.0+
   - Access to container registry
   - SSL certificates

2. **Configuration**:
   ```bash
   # Clone the repository
   git clone https://github.com/AlAhmedElHamed/coursefunnels.git
   cd platform
   
   # Copy and edit environment files
   cp .env.example .env
   nano .env  # Edit environment variables
   
   # Copy and edit Docker Compose production config
   cp docker-compose.prod.yml docker-compose.yml
   ```

3. **Deployment Steps**:
   ```bash
   # Build and start containers
   docker-compose build
   docker-compose up -d
   
   # Verify deployment
   docker-compose ps
   
   # Run database migrations
   docker-compose exec api npm run migrate
   
   # Seed initial data (first deployment only)
   docker-compose exec api npm run seed
   ```

### Kubernetes Deployment

1. **Prerequisites**:
   - Kubernetes cluster v1.20+
   - kubectl configured
   - Helm v3.0+

2. **Installation**:
   ```bash
   # Add CourseFunnels Helm repository
   helm repo add coursefunnels https://charts.coursefunnels.com
   helm repo update
   
   # Create configuration values file
   cp helm-values.example.yaml helm-values.yaml
   nano helm-values.yaml  # Edit configuration values
   
   # Install using Helm
   helm install coursefunnels coursefunnels/platform -f helm-values.yaml
   
   # Verify deployment
   kubectl get pods
   ```

3. **Scaling**:
   ```bash
   # Scale frontend deployment
   kubectl scale deployment coursefunnels-frontend --replicas=3
   
   # Scale backend API
   kubectl scale deployment coursefunnels-api --replicas=5
   ```

### Manual Deployment

1. **Frontend Deployment**:
   ```bash
   cd frontend
   npm install
   npm run build
   
   # Deploy to web server (example using nginx)
   cp -r build/* /var/www/coursefunnels/
   ```

2. **Backend Deployment**:
   ```bash
   cd backend
   npm install
   npm run build
   
   # Set up PM2 process manager
   npm install -g pm2
   pm2 start ecosystem.config.js --env production
   pm2 save
   ```

## Configuration

### Environment Variables

Key environment variables that must be configured:

#### Database Configuration
```
MONGO_URI=mongodb://username:password@host:port/database
MONGO_DATABASE=coursefunnels
REDIS_URL=redis://host:port
```

#### API Configuration
```
NODE_ENV=production
API_PORT=3001
API_URL=https://api.yourdomain.com
CORS_ORIGIN=https://yourdomain.com
JWT_SECRET=your-strong-secret-key
JWT_EXPIRY=24h
```

#### Service Integrations
```
STRIPE_SECRET_KEY=sk_live_...
STRIPE_WEBHOOK_SECRET=whsec_...
PAYPAL_CLIENT_ID=...
PAYPAL_CLIENT_SECRET=...
AWS_ACCESS_KEY_ID=...
AWS_SECRET_ACCESS_KEY=...
AWS_REGION=us-east-1
AWS_S3_BUCKET=your-media-bucket
```

#### Email Configuration
```
SMTP_HOST=smtp.provider.com
SMTP_PORT=587
SMTP_USER=your-smtp-username
SMTP_PASS=your-smtp-password
EMAIL_FROM=noreply@yourdomain.com
```

### Configuration Files

1. **nginx.conf** (for frontend proxy):
   ```nginx
   server {
       listen 80;
       server_name yourdomain.com;
       return 301 https://$host$request_uri;
   }
   
   server {
       listen 443 ssl;
       server_name yourdomain.com;
       
       ssl_certificate /path/to/cert.pem;
       ssl_certificate_key /path/to/key.pem;
       
       # Frontend static files
       location / {
           root /var/www/coursefunnels;
           try_files $uri $uri/ /index.html;
           expires 7d;
       }
       
       # API proxy
       location /api {
           proxy_pass http://localhost:3001;
           proxy_http_version 1.1;
           proxy_set_header Upgrade $http_upgrade;
           proxy_set_header Connection 'upgrade';
           proxy_set_header Host $host;
           proxy_cache_bypass $http_upgrade;
       }
       
       # Media files proxy (if not using S3/CDN)
       location /media {
           alias /var/www/coursefunnels-media;
           expires 30d;
       }
   }
   ```

2. **MongoDB Configuration**:
   ```js
   // Set up MongoDB replica set
   rs.initiate({
     _id: "coursefunnels_rs",
     members: [
       { _id: 0, host: "mongo1:27017" },
       { _id: 1, host: "mongo2:27017" },
       { _id: 2, host: "mongo3:27017" }
     ]
   });
   
   // Create indexes
   db.users.createIndex({ "email": 1 }, { unique: true });
   db.courses.createIndex({ "slug": 1 }, { unique: true });
   db.courses.createIndex({ "title": "text", "description": "text" });
   ```

## Backup and Recovery

### Database Backup

1. **Daily Automated Backups**:
   ```bash
   # Create backup script
   cat > /usr/local/bin/mongodb-backup.sh << 'EOF'
   #!/bin/bash
   TIMESTAMP=$(date +%Y%m%d_%H%M%S)
   BACKUP_DIR="/backups/mongodb"
   mkdir -p $BACKUP_DIR
   
   # Backup MongoDB
   mongodump --uri="mongodb://username:password@host:port/database" --out="$BACKUP_DIR/$TIMESTAMP"
   
   # Compress backup
   tar -czf "$BACKUP_DIR/$TIMESTAMP.tar.gz" -C "$BACKUP_DIR" "$TIMESTAMP"
   rm -rf "$BACKUP_DIR/$TIMESTAMP"
   
   # Clean up old backups (keep last 30 days)
   find $BACKUP_DIR -name "*.tar.gz" -type f -mtime +30 -delete
   EOF
   
   # Make executable
   chmod +x /usr/local/bin/mongodb-backup.sh
   
   # Add to crontab
   echo "0 1 * * * /usr/local/bin/mongodb-backup.sh" | crontab -
   ```

2. **Database Restore**:
   ```bash
   # Extract backup
   tar -xzf /backups/mongodb/20250520_010000.tar.gz -C /tmp/
   
   # Restore database
   mongorestore --uri="mongodb://username:password@host:port/database" --drop /tmp/20250520_010000/
   ```

### File Backup

1. **Media Files Backup**:
   ```bash
   # If using S3, backup is managed by AWS
   
   # For local storage
   rsync -av --delete /var/www/coursefunnels-media/ /backups/media/
   ```

2. **Configuration Backup**:
   ```bash
   # Backup environment files and configs
   cp /path/to/.env /backups/config/env.$(date +%Y%m%d)
   cp /etc/nginx/sites-available/coursefunnels /backups/config/nginx.$(date +%Y%m%d)
   ```

## Monitoring

### System Monitoring

1. **Server Resources**:
   ```bash
   # Install Prometheus Node Exporter
   apt-get install prometheus-node-exporter
   
   # Configure Prometheus to scrape metrics
   cat > /etc/prometheus/prometheus.yml << EOF
   global:
     scrape_interval: 15s
   
   scrape_configs:
     - job_name: 'node'
       static_configs:
         - targets: ['localhost:9100']
     
     - job_name: 'api'
       static_configs:
         - targets: ['api:3001']
   EOF
   ```

2. **Application Monitoring**:
   ```js
   // in app.js or similar
   const prometheus = require('prom-client');
   const register = new prometheus.Registry();
   
   // Add default metrics
   prometheus.collectDefaultMetrics({ register });
   
   // Custom metrics
   const httpRequestDurationMicroseconds = new prometheus.Histogram({
     name: 'http_request_duration_ms',
     help: 'Duration of HTTP requests in ms',
     labelNames: ['method', 'route', 'status'],
     buckets: [0.1, 5, 15, 50, 100, 500]
   });
   register.registerMetric(httpRequestDurationMicroseconds);
   
   // Expose metrics endpoint
   app.get('/metrics', async (req, res) => {
     res.set('Content-Type', register.contentType);
     res.end(await register.metrics());
   });
   ```

### Log Management

1. **Centralized Logging**:
   ```bash
   # Install Filebeat
   curl -L -O https://artifacts.elastic.co/downloads/beats/filebeat/filebeat-8.1.0-amd64.deb
   sudo dpkg -i filebeat-8.1.0-amd64.deb
   
   # Configure Filebeat
   cat > /etc/filebeat/filebeat.yml << EOF
   filebeat.inputs:
   - type: log
     enabled: true
     paths:
       - /var/log/coursefunnels/api/*.log
       - /var/log/coursefunnels/frontend/*.log
       - /var/log/nginx/access.log
       - /var/log/nginx/error.log
   
   output.elasticsearch:
     hosts: ["elasticsearch:9200"]
   EOF
   
   # Start Filebeat
   systemctl enable filebeat
   systemctl start filebeat
   ```

2. **Log Rotation**:
   ```bash
   # Configure logrotate
   cat > /etc/logrotate.d/coursefunnels << EOF
   /var/log/coursefunnels/*.log {
     daily
     missingok
     rotate 14
     compress
     delaycompress
     notifempty
     create 0640 www-data www-data
     sharedscripts
     postrotate
       systemctl reload nginx
     endscript
   }
   EOF
   ```

### Alerting

1. **Setting Up Alerts**:
   ```yaml
   # Alertmanager configuration
   global:
     smtp_smarthost: 'smtp.example.org:587'
     smtp_from: 'alertmanager@coursefunnels.com'
     smtp_auth_username: 'alertmanager'
     smtp_auth_password: 'password'
   
   route:
     group_by: ['alertname']
     receiver: 'team-email'
   
   receivers:
   - name: 'team-email'
     email_configs:
     - to: 'ops@coursefunnels.com'
   ```

2. **Alert Rules**:
   ```yaml
   groups:
   - name: coursefunnels
     rules:
     - alert: HighCPULoad
       expr: avg(node_load1) > 0.8
       for: 5m
       labels:
         severity: warning
       annotations:
         summary: "High CPU load (instance {{ $labels.instance }})"
         description: "CPU load is above 80% for 5 minutes"
     
     - alert: APIHighResponseTime
       expr: http_request_duration_ms_sum / http_request_duration_ms_count > 500
       for: 5m
       labels:
         severity: warning
       annotations:
         summary: "API response time is high"
         description: "Average API response time is above 500ms for 5 minutes"
   ```

## Scaling

### Horizontal Scaling

1. **Load Balancer Configuration**:
   ```nginx
   # HAProxy configuration
   frontend http_front
     bind *:80
     stats uri /haproxy?stats
     default_backend http_back
   
   backend http_back
     balance roundrobin
     option httpchk GET /health
     server app1 10.0.0.1:3001 check
     server app2 10.0.0.2:3001 check
     server app3 10.0.0.3:3001 check
   ```

2. **Session Management**:
   ```js
   // Use Redis for session storage
   const session = require('express-session');
   const RedisStore = require('connect-redis')(session);
   const redis = require('redis');
   const client = redis.createClient(process.env.REDIS_URL);
   
   app.use(session({
     store: new RedisStore({ client }),
     secret: process.env.SESSION_SECRET,
     resave: false,
     saveUninitialized: false,
     cookie: { secure: true }
   }));
   ```

### Database Scaling

1. **Read Replicas**:
   ```js
   // MongoDB connection with read preference
   const mongoose = require('mongoose');
   
   // For read-heavy operations
   const readConnection = mongoose.createConnection(process.env.MONGO_URI, {
     readPreference: 'secondaryPreferred'
   });
   
   // For write operations
   const writeConnection = mongoose.createConnection(process.env.MONGO_URI, {
     readPreference: 'primary'
   });
   ```

2. **Sharding Setup**:
   ```js
   // Enable sharding for database
   sh.enableSharding("coursefunnels")
   
   // Shard collection by user ID for even distribution
   sh.shardCollection("coursefunnels.users", { "_id": "hashed" })
   
   // Shard courses by instructor for data locality
   sh.shardCollection("coursefunnels.courses", { "instructorId": 1 })
   ```

## Security

### SSL Configuration

1. **Generate SSL Certificate with Let's Encrypt**:
   ```bash
   # Install certbot
   apt-get install certbot python3-certbot-nginx
   
   # Obtain certificate
   certbot --nginx -d yourdomain.com -d www.yourdomain.com
   
   # Auto-renewal
   echo "0 0,12 * * * root python -c 'import random; import time; time.sleep(random.random() * 3600)' && certbot renew -q" | sudo tee -a /etc/crontab
   ```

2. **SSL Parameters**:
   ```nginx
   # /etc/nginx/ssl-params.conf
   ssl_protocols TLSv1.2 TLSv1.3;
   ssl_prefer_server_ciphers on;
   ssl_ciphers ECDHE-ECDSA-AES128-GCM-SHA256:ECDHE-RSA-AES128-GCM-SHA256:ECDHE-ECDSA-AES256-GCM-SHA384:ECDHE-RSA-AES256-GCM-SHA384:ECDHE-ECDSA-CHACHA20-POLY1305:ECDHE-RSA-CHACHA20-POLY1305:DHE-RSA-AES128-GCM-SHA256:DHE-RSA-AES256-GCM-SHA384;
   ssl_session_timeout 1d;
   ssl_session_cache shared:SSL:10m;
   ssl_session_tickets off;
   ssl_stapling on;
   ssl_stapling_verify on;
   resolver 8.8.8.8 8.8.4.4 valid=300s;
   resolver_timeout 5s;
   add_header Strict-Transport-Security "max-age=63072000; includeSubdomains; preload";
   add_header X-Frame-Options DENY;
   add_header X-Content-Type-Options nosniff;
   add_header X-XSS-Protection "1; mode=block";
   ```

### Firewall Configuration

1. **UFW Firewall**:
   ```bash
   # Install UFW
   apt-get install ufw
   
   # Configure UFW
   ufw default deny incoming
   ufw default allow outgoing
   ufw allow ssh
   ufw allow http
   ufw allow https
   
   # Allow specific services
   ufw allow 27017/tcp comment 'MongoDB'
   ufw allow 6379/tcp comment 'Redis'
   
   # Enable firewall
   ufw enable
   ```

2. **fail2ban Configuration**:
   ```bash
   # Install fail2ban
   apt-get install fail2ban
   
   # Configure fail2ban
   cat > /etc/fail2ban/jail.local << EOF
   [DEFAULT]
   bantime = 3600
   findtime = 600
   maxretry = 5
   
   [sshd]
   enabled = true
   
   [nginx-http-auth]
   enabled = true
   
   [nginx-login]
   enabled = true
   port = http,https
   filter = nginx-login
   logpath = /var/log/nginx/access.log
   maxretry = 10
   bantime = 7200
   EOF
   
   # Create custom filter for API login attempts
   cat > /etc/fail2ban/filter.d/nginx-login.conf << EOF
   [Definition]
   failregex = ^<HOST> - .* "POST /api/auth/login
   ignoreregex =
   EOF
   
   # Restart fail2ban
   systemctl restart fail2ban
   ```

## Troubleshooting

### Common Issues

1. **MongoDB Connection Issues**:
   ```bash
   # Check MongoDB status
   systemctl status mongodb
   
   # Test connection
   mongo --host localhost --port 27017 -u username -p password --authenticationDatabase admin
   
   # Check logs
   tail -f /var/log/mongodb/mongod.log
   ```

2. **Node.js Application Not Starting**:
   ```bash
   # Check for errors in PM2 logs
   pm2 logs
   
   # Check environment variables
   cat .env
   
   # Verify port availability
   netstat -tulpn | grep 3001
   ```

3. **Nginx 502 Bad Gateway**:
   ```bash
   # Check if backend is running
   curl http://localhost:3001/health
   
   # Check Nginx error logs
   tail -f /var/log/nginx/error.log
   
   # Test Nginx configuration
   nginx -t
   ```

### Diagnostic Tools

1. **API Health Check**:
   ```bash
   curl -v https://api.yourdomain.com/health
   ```

2. **Performance Testing**:
   ```bash
   # Install ab (Apache Bench)
   apt-get install apache2-utils
   
   # Test API performance
   ab -n 1000 -c 100 https://api.yourdomain.com/courses
   ```

3. **Database Query Performance**:
   ```js
   // Enable profiling
   db.setProfilingLevel(2, { slowms: 100 })
   
   // Check slow queries
   db.system.profile.find().sort({ ts: -1 }).limit(10).pretty()
   ```

## Maintenance Procedures

### Scheduled Maintenance

1. **Backend Updates**:
   ```bash
   # Pull latest changes
   cd /path/to/backend
   git pull origin main
   
   # Install dependencies
   npm ci
   
   # Run migrations
   npm run migrate
   
   # Restart services
   pm2 restart all
   ```

2. **Frontend Updates**:
   ```bash
   # Pull latest changes
   cd /path/to/frontend
   git pull origin main
   
   # Install dependencies
   npm ci
   
   # Build production assets
   npm run build
   
   # Deploy to web server
   cp -r build/* /var/www/coursefunnels/
   ```

3. **Database Maintenance**:
   ```js
   // Compact database
   db.runCommand({ compact: 'users' })
   
   // Repair database (offline operation)
   mongod --repair --dbpath /var/lib/mongodb
   ```

### Emergency Procedures

1. **Rollback Deployment**:
   ```bash
   # Rollback to previous version
   cd /path/to/backend
   git reset --hard HEAD~1
   npm ci
   pm2 restart all
   
   # Rollback frontend
   cd /path/to/frontend
   git reset --hard HEAD~1
   npm ci
   npm run build
   cp -r build/* /var/www/coursefunnels/
   ```

2. **Database Recovery**:
   ```bash
   # Restore from latest backup
   LATEST_BACKUP=$(ls -t /backups/mongodb/*.tar.gz | head -1)
   tar -xzf $LATEST_BACKUP -C /tmp/
   BACKUP_DIR=$(basename $LATEST_BACKUP .tar.gz)
   mongorestore --uri="mongodb://username:password@host:port/database" --drop /tmp/$BACKUP_DIR/
   ```

## Capacity Planning

### Resource Estimation

| Users | Recommended Resources |
|-------|----------------------|
| 1-1,000 | 2 CPU cores, 4GB RAM, 50GB storage |
| 1,000-10,000 | 4 CPU cores, 8GB RAM, 100GB storage |
| 10,000-50,000 | 8 CPU cores, 16GB RAM, 250GB storage |
| 50,000-100,000 | 16 CPU cores, 32GB RAM, 500GB storage |
| 100,000+ | Distributed deployment with multiple servers |

### Growth Planning

1. **Vertical Scaling Limits**:
   - Max 64 CPU cores per server
   - Max 512GB RAM per server
   - Storage expandable via attached volumes

2. **Horizontal Scaling Path**:
   - Start with single server
   - Add database replica set
   - Separate API and frontend servers
   - Implement load balancing
   - Add specialized servers (media processing, background jobs)
   - Implement database sharding

## Compliance Documentation

### Data Retention Policy

1. **User Data**:
   - Account information: Retained while account is active
   - Payment information: Retained for 7 years for tax purposes
   - Usage logs: Anonymized after 90 days

2. **Course Content**:
   - Retained indefinitely or until deleted by instructor
   - Archived courses retained for 1 year after deletion

### Disaster Recovery Plan

1. **Recovery Time Objectives**:
   - Critical systems: 4 hours
   - Non-critical systems: 24 hours

2. **Recovery Procedures**:
   ```bash
   # 1. Restore infrastructure (if needed)
   terraform apply
   
   # 2. Restore database from latest backup
   # See Database Recovery section
   
   # 3. Deploy application code
   git clone https://github.com/AlAhmedElHamed/coursefunnels.git
   cd platform
   # Continue with deployment steps
   
   # 4. Verify functionality
   curl https://api.yourdomain.com/health
   ```

## Appendix

### Useful Commands

```bash
# Check system resources
htop

# Check disk usage
df -h

# Check running services
systemctl list-units --type=service --state=running

# Monitor logs in real-time
tail -f /var/log/coursefunnels/api/app.log

# Database backup
mongodump --uri="mongodb://username:password@host:port/database" --out="/backups/mongodb/$(date +%Y%m%d)"

# Test email configuration
echo "Test email" | mail -s "Test" admin@example.com
```

### Contact Information

- **Development Team**: dev@coursefunnels.com
- **Operations Team**: ops@coursefunnels.com
- **Emergency Contact**: emergency@coursefunnels.com, +1-555-123-4567
- **Hosting Provider Support**: support@hostingprovider.com, +1-555-987-6543
