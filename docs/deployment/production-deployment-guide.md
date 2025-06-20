# Marketplace Production Deployment Guide

This guide provides comprehensive instructions for deploying the marketplace application to production environments using Kubernetes, Docker, and modern DevOps practices.

## Table of Contents

1. [Prerequisites](#prerequisites)
2. [Infrastructure Setup](#infrastructure-setup)
3. [Security Configuration](#security-configuration)
4. [Application Deployment](#application-deployment)
5. [Monitoring and Observability](#monitoring-and-observability)
6. [Backup and Disaster Recovery](#backup-and-disaster-recovery)
7. [Scaling and Performance](#scaling-and-performance)
8. [Troubleshooting](#troubleshooting)
9. [Maintenance Procedures](#maintenance-procedures)

## Prerequisites

### Required Tools

- **Kubernetes Cluster**: v1.25+ (EKS, GKE, or AKS recommended)
- **kubectl**: v1.25+
- **Helm**: v3.10+
- **Docker**: v20.10+
- **AWS CLI**: v2.0+ (if using AWS)
- **Terraform**: v1.0+ (for infrastructure as code)

### Required Services

- **Container Registry**: AWS ECR, Google Container Registry, or Azure Container Registry
- **Database**: PostgreSQL 14+ (managed service recommended)
- **Cache**: Redis 6+ (managed service recommended)
- **Storage**: S3-compatible object storage
- **CDN**: CloudFront, CloudFlare, or similar
- **DNS**: Route53, CloudFlare DNS, or similar
- **SSL Certificates**: Let's Encrypt or managed certificates

### Access Requirements

- Kubernetes cluster admin access
- Container registry push/pull permissions
- Database admin access
- DNS management access
- SSL certificate management access

## Infrastructure Setup

### 1. Kubernetes Cluster Setup

#### AWS EKS Example

```bash
# Create EKS cluster using eksctl
eksctl create cluster \
  --name marketplace-production \
  --version 1.25 \
  --region us-west-2 \
  --nodegroup-name standard-workers \
  --node-type m5.large \
  --nodes 3 \
  --nodes-min 1 \
  --nodes-max 10 \
  --managed

# Configure kubectl
aws eks update-kubeconfig --region us-west-2 --name marketplace-production
```

#### Google GKE Example

```bash
# Create GKE cluster
gcloud container clusters create marketplace-production \
  --zone us-central1-a \
  --machine-type n1-standard-2 \
  --num-nodes 3 \
  --enable-autoscaling \
  --min-nodes 1 \
  --max-nodes 10 \
  --enable-autorepair \
  --enable-autoupgrade

# Get credentials
gcloud container clusters get-credentials marketplace-production --zone us-central1-a
```

### 2. Install Required Kubernetes Components

#### Install Ingress Controller

```bash
# Install NGINX Ingress Controller
helm repo add ingress-nginx https://kubernetes.github.io/ingress-nginx
helm repo update

helm install ingress-nginx ingress-nginx/ingress-nginx \
  --namespace ingress-nginx \
  --create-namespace \
  --set controller.service.type=LoadBalancer
```

#### Install Cert-Manager for SSL

```bash
# Install cert-manager
helm repo add jetstack https://charts.jetstack.io
helm repo update

helm install cert-manager jetstack/cert-manager \
  --namespace cert-manager \
  --create-namespace \
  --version v1.12.0 \
  --set installCRDs=true
```

#### Install External DNS (Optional)

```bash
# Install external-dns for automatic DNS management
helm repo add external-dns https://kubernetes-sigs.github.io/external-dns/
helm install external-dns external-dns/external-dns \
  --namespace external-dns \
  --create-namespace \
  --set provider=aws \
  --set aws.zoneType=public \
  --set txtOwnerId=marketplace-production
```

### 3. Storage Classes

```yaml
# Create storage class for high-performance workloads
apiVersion: storage.k8s.io/v1
kind: StorageClass
metadata:
  name: gp3-high-iops
provisioner: ebs.csi.aws.com
parameters:
  type: gp3
  iops: "3000"
  throughput: "125"
allowVolumeExpansion: true
volumeBindingMode: WaitForFirstConsumer
```

## Security Configuration

### 1. Create Secrets

```bash
# Database credentials
kubectl create secret generic marketplace-db-secret \
  --from-literal=username=marketplace_user \
  --from-literal=password=your-secure-password \
  --from-literal=host=your-db-host \
  --from-literal=port=5432 \
  --from-literal=database=marketplace_prod \
  --namespace marketplace-production

# Redis credentials
kubectl create secret generic marketplace-redis-secret \
  --from-literal=host=your-redis-host \
  --from-literal=port=6379 \
  --from-literal=password=your-redis-password \
  --namespace marketplace-production

# Application secrets
kubectl create secret generic marketplace-app-secret \
  --from-literal=secret-key=your-django-secret-key \
  --from-literal=jwt-secret=your-jwt-secret \
  --from-literal=encryption-key=your-encryption-key \
  --namespace marketplace-production

# External service API keys
kubectl create secret generic marketplace-external-apis \
  --from-literal=stripe-secret-key=sk_live_... \
  --from-literal=sendgrid-api-key=SG.... \
  --from-literal=aws-access-key-id=AKIA... \
  --from-literal=aws-secret-access-key=... \
  --namespace marketplace-production

# Monitoring secrets
kubectl create secret generic grafana-secrets \
  --from-literal=admin-password=your-grafana-password \
  --from-literal=github-client-id=your-github-client-id \
  --from-literal=github-client-secret=your-github-client-secret \
  --namespace marketplace-monitoring

kubectl create secret generic alertmanager-secrets \
  --from-literal=smtp-password=your-smtp-password \
  --from-literal=slack-webhook-url=https://hooks.slack.com/... \
  --namespace marketplace-monitoring
```

### 2. Network Policies

```yaml
# Apply network policies for security
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: marketplace-network-policy
  namespace: marketplace-production
spec:
  podSelector:
    matchLabels:
      app: marketplace-backend
  policyTypes:
  - Ingress
  - Egress
  ingress:
  - from:
    - podSelector:
        matchLabels:
          app: marketplace-frontend
    - namespaceSelector:
        matchLabels:
          name: ingress-nginx
    ports:
    - protocol: TCP
      port: 8000
  egress:
  - to: []
    ports:
    - protocol: TCP
      port: 5432  # PostgreSQL
    - protocol: TCP
      port: 6379  # Redis
    - protocol: TCP
      port: 443   # HTTPS
    - protocol: TCP
      port: 53    # DNS
    - protocol: UDP
      port: 53    # DNS
```

### 3. Pod Security Standards

```yaml
apiVersion: v1
kind: Namespace
metadata:
  name: marketplace-production
  labels:
    pod-security.kubernetes.io/enforce: restricted
    pod-security.kubernetes.io/audit: restricted
    pod-security.kubernetes.io/warn: restricted
```

## Application Deployment

### 1. Build and Push Images

```bash
# Build frontend image
docker build -t your-registry/marketplace-frontend:v1.0.0 \
  --target production \
  -f Dockerfile .

# Build backend image
docker build -t your-registry/marketplace-backend:v1.0.0 \
  --target production \
  -f Dockerfile .

# Push images
docker push your-registry/marketplace-frontend:v1.0.0
docker push your-registry/marketplace-backend:v1.0.0
```

### 2. Database Migration

```bash
# Run database migrations
kubectl apply -f - <<EOF
apiVersion: batch/v1
kind: Job
metadata:
  name: marketplace-migrate
  namespace: marketplace-production
spec:
  template:
    spec:
      containers:
      - name: migrate
        image: your-registry/marketplace-backend:v1.0.0
        command: ["python", "manage.py", "migrate"]
        env:
        - name: DATABASE_URL
          valueFrom:
            secretKeyRef:
              name: marketplace-db-secret
              key: url
      restartPolicy: Never
  backoffLimit: 3
EOF

# Wait for migration to complete
kubectl wait --for=condition=complete job/marketplace-migrate -n marketplace-production --timeout=300s
```

### 3. Deploy Application

```bash
# Apply namespace
kubectl apply -f k8s/production/namespace.yaml

# Apply secrets (if not created manually)
kubectl apply -f k8s/production/secrets.yaml

# Apply configmaps
kubectl apply -f k8s/production/configmaps.yaml

# Apply deployments
kubectl apply -f k8s/production/marketplace-deployment.yaml

# Apply services
kubectl apply -f k8s/production/services.yaml

# Apply ingress
kubectl apply -f k8s/production/ingress.yaml

# Apply HPA
kubectl apply -f k8s/production/hpa.yaml
```

### 4. Verify Deployment

```bash
# Check pod status
kubectl get pods -n marketplace-production

# Check services
kubectl get svc -n marketplace-production

# Check ingress
kubectl get ingress -n marketplace-production

# Check logs
kubectl logs -f deployment/marketplace-frontend -n marketplace-production
kubectl logs -f deployment/marketplace-backend -n marketplace-production

# Test application health
kubectl port-forward svc/marketplace-frontend-service 8080:80 -n marketplace-production
curl http://localhost:8080/health
```

## Monitoring and Observability

### 1. Deploy Monitoring Stack

```bash
# Deploy Prometheus, Grafana, and AlertManager
kubectl apply -f k8s/monitoring/monitoring-stack.yaml

# Deploy Grafana dashboards
kubectl apply -f k8s/monitoring/grafana-dashboards.yaml

# Deploy logging stack
kubectl apply -f k8s/monitoring/logging-stack.yaml

# Wait for monitoring components to be ready
kubectl wait --for=condition=available deployment/prometheus -n marketplace-monitoring --timeout=300s
kubectl wait --for=condition=available deployment/grafana -n marketplace-monitoring --timeout=300s
```

### 2. Configure Ingress for Monitoring

```yaml
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: monitoring-ingress
  namespace: marketplace-monitoring
  annotations:
    kubernetes.io/ingress.class: nginx
    cert-manager.io/cluster-issuer: letsencrypt-prod
    nginx.ingress.kubernetes.io/auth-type: basic
    nginx.ingress.kubernetes.io/auth-secret: monitoring-auth
spec:
  tls:
  - hosts:
    - grafana.marketplace.example.com
    - prometheus.marketplace.example.com
    secretName: monitoring-tls
  rules:
  - host: grafana.marketplace.example.com
    http:
      paths:
      - path: /
        pathType: Prefix
        backend:
          service:
            name: grafana
            port:
              number: 3000
  - host: prometheus.marketplace.example.com
    http:
      paths:
      - path: /
        pathType: Prefix
        backend:
          service:
            name: prometheus
            port:
              number: 9090
```

### 3. Set Up Alerts

```bash
# Create basic auth for monitoring access
htpasswd -c auth admin
kubectl create secret generic monitoring-auth \
  --from-file=auth \
  --namespace marketplace-monitoring

# Test alert manager
kubectl port-forward svc/alertmanager 9093:9093 -n marketplace-monitoring
# Visit http://localhost:9093
```

## Backup and Disaster Recovery

### 1. Database Backups

```yaml
# Automated database backup job
apiVersion: batch/v1
kind: CronJob
metadata:
  name: marketplace-db-backup
  namespace: marketplace-production
spec:
  schedule: "0 2 * * *"  # Daily at 2 AM
  jobTemplate:
    spec:
      template:
        spec:
          containers:
          - name: backup
            image: postgres:14
            command:
            - /bin/bash
            - -c
            - |
              BACKUP_FILE="marketplace-backup-$(date +%Y%m%d-%H%M%S).sql"
              pg_dump $DATABASE_URL > /tmp/$BACKUP_FILE
              aws s3 cp /tmp/$BACKUP_FILE s3://your-backup-bucket/database/
              # Keep only last 30 days of backups
              aws s3 ls s3://your-backup-bucket/database/ | \
                awk '{print $4}' | \
                sort | \
                head -n -30 | \
                xargs -I {} aws s3 rm s3://your-backup-bucket/database/{}
            env:
            - name: DATABASE_URL
              valueFrom:
                secretKeyRef:
                  name: marketplace-db-secret
                  key: url
            - name: AWS_ACCESS_KEY_ID
              valueFrom:
                secretKeyRef:
                  name: marketplace-external-apis
                  key: aws-access-key-id
            - name: AWS_SECRET_ACCESS_KEY
              valueFrom:
                secretKeyRef:
                  name: marketplace-external-apis
                  key: aws-secret-access-key
          restartPolicy: OnFailure
```

### 2. Application State Backup

```bash
# Backup Kubernetes resources
kubectl get all,configmap,secret,pvc,ingress -n marketplace-production -o yaml > marketplace-backup-$(date +%Y%m%d).yaml

# Upload to S3
aws s3 cp marketplace-backup-$(date +%Y%m%d).yaml s3://your-backup-bucket/k8s/
```

### 3. Disaster Recovery Plan

1. **Database Recovery**:
   ```bash
   # Restore from backup
   aws s3 cp s3://your-backup-bucket/database/marketplace-backup-YYYYMMDD-HHMMSS.sql /tmp/
   psql $DATABASE_URL < /tmp/marketplace-backup-YYYYMMDD-HHMMSS.sql
   ```

2. **Application Recovery**:
   ```bash
   # Restore Kubernetes resources
   kubectl apply -f marketplace-backup-YYYYMMDD.yaml
   ```

3. **DNS Failover**: Configure DNS to point to backup region

## Scaling and Performance

### 1. Horizontal Pod Autoscaling

```yaml
# HPA is already configured in marketplace-deployment.yaml
# Monitor scaling events
kubectl get hpa -n marketplace-production -w

# Check metrics
kubectl top pods -n marketplace-production
kubectl top nodes
```

### 2. Cluster Autoscaling

```bash
# For AWS EKS
kubectl apply -f https://raw.githubusercontent.com/kubernetes/autoscaler/master/cluster-autoscaler/cloudprovider/aws/examples/cluster-autoscaler-autodiscover.yaml

# Configure cluster autoscaler
kubectl -n kube-system annotate deployment.apps/cluster-autoscaler cluster-autoscaler.kubernetes.io/safe-to-evict="false"
kubectl -n kube-system edit deployment.apps/cluster-autoscaler
```

### 3. Performance Optimization

```bash
# Enable resource quotas
kubectl apply -f - <<EOF
apiVersion: v1
kind: ResourceQuota
metadata:
  name: marketplace-quota
  namespace: marketplace-production
spec:
  hard:
    requests.cpu: "10"
    requests.memory: 20Gi
    limits.cpu: "20"
    limits.memory: 40Gi
    persistentvolumeclaims: "10"
EOF

# Monitor resource usage
kubectl describe resourcequota marketplace-quota -n marketplace-production
```

## Troubleshooting

### Common Issues

1. **Pod Startup Issues**:
   ```bash
   kubectl describe pod <pod-name> -n marketplace-production
   kubectl logs <pod-name> -n marketplace-production --previous
   ```

2. **Database Connection Issues**:
   ```bash
   # Test database connectivity
   kubectl run -it --rm debug --image=postgres:14 --restart=Never -- psql $DATABASE_URL
   ```

3. **Performance Issues**:
   ```bash
   # Check resource usage
   kubectl top pods -n marketplace-production
   kubectl describe hpa -n marketplace-production
   
   # Check application metrics in Grafana
   kubectl port-forward svc/grafana 3000:3000 -n marketplace-monitoring
   ```

4. **SSL Certificate Issues**:
   ```bash
   kubectl describe certificate -n marketplace-production
   kubectl describe certificaterequest -n marketplace-production
   kubectl logs -n cert-manager deployment/cert-manager
   ```

### Debug Commands

```bash
# Get all resources in namespace
kubectl get all -n marketplace-production

# Check events
kubectl get events -n marketplace-production --sort-by='.lastTimestamp'

# Debug networking
kubectl run -it --rm debug --image=nicolaka/netshoot --restart=Never

# Check ingress controller logs
kubectl logs -n ingress-nginx deployment/ingress-nginx-controller
```

## Maintenance Procedures

### 1. Rolling Updates

```bash
# Update application image
kubectl set image deployment/marketplace-frontend \
  marketplace-frontend=your-registry/marketplace-frontend:v1.1.0 \
  -n marketplace-production

kubectl set image deployment/marketplace-backend \
  marketplace-backend=your-registry/marketplace-backend:v1.1.0 \
  -n marketplace-production

# Monitor rollout
kubectl rollout status deployment/marketplace-frontend -n marketplace-production
kubectl rollout status deployment/marketplace-backend -n marketplace-production

# Rollback if needed
kubectl rollout undo deployment/marketplace-frontend -n marketplace-production
```

### 2. Database Maintenance

```bash
# Run database maintenance tasks
kubectl apply -f - <<EOF
apiVersion: batch/v1
kind: Job
metadata:
  name: marketplace-db-maintenance
  namespace: marketplace-production
spec:
  template:
    spec:
      containers:
      - name: maintenance
        image: your-registry/marketplace-backend:v1.0.0
        command: ["python", "manage.py", "maintenance"]
        env:
        - name: DATABASE_URL
          valueFrom:
            secretKeyRef:
              name: marketplace-db-secret
              key: url
      restartPolicy: Never
EOF
```

### 3. Certificate Renewal

```bash
# Check certificate status
kubectl get certificate -n marketplace-production

# Force renewal if needed
kubectl delete certificaterequest -n marketplace-production --all
kubectl delete certificate marketplace-tls -n marketplace-production
kubectl apply -f k8s/production/ingress.yaml
```

### 4. Monitoring Maintenance

```bash
# Clean up old metrics data
kubectl exec -it deployment/prometheus -n marketplace-monitoring -- \
  promtool tsdb create-blocks-from openmetrics /prometheus/data

# Restart monitoring components
kubectl rollout restart deployment/prometheus -n marketplace-monitoring
kubectl rollout restart deployment/grafana -n marketplace-monitoring
```

## Security Best Practices

1. **Regular Security Updates**:
   - Keep Kubernetes cluster updated
   - Update base images regularly
   - Scan images for vulnerabilities

2. **Access Control**:
   - Use RBAC for fine-grained permissions
   - Implement network policies
   - Use service accounts with minimal permissions

3. **Secrets Management**:
   - Use external secret management (AWS Secrets Manager, HashiCorp Vault)
   - Rotate secrets regularly
   - Never commit secrets to version control

4. **Monitoring and Auditing**:
   - Enable audit logging
   - Monitor for suspicious activities
   - Set up security alerts

## Performance Monitoring

1. **Key Metrics to Monitor**:
   - Response time (95th percentile < 2s)
   - Error rate (< 1%)
   - Throughput (requests per second)
   - Resource utilization (CPU < 80%, Memory < 85%)
   - Database performance
   - Cache hit rate (> 90%)

2. **Alerting Thresholds**:
   - Critical: Error rate > 5%, Response time > 5s
   - Warning: Error rate > 1%, Response time > 2s
   - Info: Unusual traffic patterns

3. **Performance Optimization**:
   - Enable CDN for static assets
   - Implement database query optimization
   - Use connection pooling
   - Enable compression
   - Implement caching strategies

This deployment guide provides a comprehensive foundation for running the marketplace application in production. Regular monitoring, maintenance, and security updates are essential for optimal performance and security.