# Healthcare Management System - Azure Deployment Guide

## Overview
This guide provides step-by-step instructions to deploy your Healthcare Management System to Microsoft Azure. The system consists of:
- **Frontend**: React + Vite application
- **Backend**: Django REST API with SQLite database
- **Architecture**: Container-based deployment using Azure Container Apps

## Prerequisites

### Required Tools
1. **Azure CLI** - [Install Azure CLI](https://docs.microsoft.com/en-us/cli/azure/install-azure-cli)
2. **Docker Desktop** - [Install Docker](https://www.docker.com/products/docker-desktop)
3. **Azure account** with active subscription
4. **Git** (for code management)

### Azure Services Used
- **Azure Container Registry (ACR)** - For storing Docker images
- **Azure Container Apps** - For hosting both frontend and backend
- **Azure Container Apps Environment** - Shared environment for both apps
- **Azure Storage Account** - For serving static files and media (optional)
- **Azure Application Insights** - For monitoring and logging

---

## Step 1: Prepare Your Application for Deployment

### 1.1 Create Dockerfiles

#### Backend Dockerfile
Create `Backend/Dockerfile`:
```dockerfile
FROM python:3.11-slim

WORKDIR /app

# Install system dependencies
RUN apt-get update && apt-get install -y \
    gcc \
    && rm -rf /var/lib/apt/lists/*

# Copy requirements and install Python dependencies
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy application code
COPY . .

# Create directories for SQLite and static files
RUN mkdir -p /app/static /app/media

# Collect static files
RUN python manage.py collectstatic --noinput

# Expose port
EXPOSE 8000

# Run the application
CMD ["gunicorn", "--bind", "0.0.0.0:8000", "amc_cmc_backend.wsgi:application"]
```

#### Frontend Dockerfile
Create `Frontend/Dockerfile`:
```dockerfile
# Build stage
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

# Copy built app to nginx
COPY --from=build /app/dist /usr/share/nginx/html

# Copy nginx configuration
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
```

### 1.2 Create Nginx Configuration
Create `Frontend/nginx.conf`:
```nginx
server {
    listen 80;
    server_name localhost;
    root /usr/share/nginx/html;
    index index.html;

    # Handle React Router
    location / {
        try_files $uri $uri/ /index.html;
    }

    # API proxy to backend
    location /api/ {
        proxy_pass http://healthcare-backend:8000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    # Static files
    location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }
}
```

### 1.3 Update Backend Settings
Update `Backend/amc_cmc_backend/settings.py`:
```python
import os

# Add these settings for production
ALLOWED_HOSTS = ['*']  # Configure specific domains in production

# CORS settings for Azure
CORS_ALLOWED_ORIGINS = [
    "https://your-frontend-app.azurecontainerapps.io",  # Update with actual URL
]

CORS_ALLOW_ALL_ORIGINS = True  # Only for development - set to False in production

# Static files configuration
STATIC_URL = '/static/'
STATIC_ROOT = os.path.join(BASE_DIR, 'static')

# Database - SQLite for simplicity (consider Azure Database for PostgreSQL for production)
DATABASES = {
    'default': {
        'ENGINE': 'django.db.backends.sqlite3',
        'NAME': BASE_DIR / 'db.sqlite3',
    }
}

# Add gunicorn to requirements.txt
```

### 1.4 Update Frontend API Configuration
Update `Frontend/src/services/api.js`:
```javascript
import axios from 'axios';

const api = axios.create({
  baseURL: process.env.NODE_ENV === 'production' 
    ? '/api'  // Use nginx proxy in production
    : 'http://localhost:8000/api'  // Local development
});

export default api;
```

---

## Step 2: Azure Setup and Login

### 2.1 Login to Azure
```bash
# Login to Azure CLI
az login

# Set your subscription (if you have multiple)
az account set --subscription "your-subscription-id"

# Verify login
az account show
```

### 2.2 Create Resource Group
```bash
# Create a resource group
az group create \
  --name healthcare-rg \
  --location eastus
```

---

## Step 3: Azure Container Registry Setup

### 3.1 Create Container Registry
```bash
# Create Azure Container Registry
az acr create \
  --resource-group healthcare-rg \
  --name healthcareregistry \
  --sku Basic \
  --admin-enabled true

# Get login server
az acr show --name healthcareregistry --query loginServer --output table
```

### 3.2 Login to Container Registry
```bash
# Login to ACR
az acr login --name healthcareregistry
```

---

## Step 4: Build and Push Docker Images

### 4.1 Build Backend Image
```bash
# Navigate to backend directory
cd Backend

# Build Docker image
docker build -t healthcareregistry.azurecr.io/healthcare-backend:latest .

# Push to ACR
docker push healthcareregistry.azurecr.io/healthcare-backend:latest
```

### 4.2 Build Frontend Image
```bash
# Navigate to frontend directory
cd ../Frontend

# Build Docker image
docker build -t healthcareregistry.azurecr.io/healthcare-frontend:latest .

# Push to ACR
docker push healthcareregistry.azurecr.io/healthcare-frontend:latest
```

### 4.3 Verify Images
```bash
# List images in registry
az acr repository list --name healthcareregistry --output table
```

---

## Step 5: Create Container Apps Environment

### 5.1 Install Container Apps Extension
```bash
# Install the Container Apps extension
az extension add --name containerapp --upgrade
```

### 5.2 Create Container Apps Environment
```bash
# Create Container Apps environment
az containerapp env create \
  --name healthcare-env \
  --resource-group healthcare-rg \
  --location eastus
```

---

## Step 6: Deploy Backend Container App

### 6.1 Get ACR Credentials
```bash
# Get ACR credentials
az acr credential show --name healthcareregistry
```

### 6.2 Deploy Backend App
```bash
az containerapp create \
  --name healthcare-backend \
  --resource-group healthcare-rg \
  --environment healthcare-env \
  --image healthcareregistry.azurecr.io/healthcare-backend:latest \
  --target-port 8000 \
  --ingress external \
  --registry-server healthcareregistry.azurecr.io \
  --registry-username healthcareregistry \
  --registry-password <password-from-acr-credentials> \
  --env-vars DJANGO_SETTINGS_MODULE=amc_cmc_backend.settings \
  --cpu 0.5 \
  --memory 1Gi \
  --min-replicas 1 \
  --max-replicas 3
```

### 6.3 Get Backend URL
```bash
# Get backend URL
az containerapp show \
  --name healthcare-backend \
  --resource-group healthcare-rg \
  --query properties.configuration.ingress.fqdn \
  --output tsv
```

---

## Step 7: Deploy Frontend Container App

### 7.1 Update Frontend Environment Variables
Before deploying frontend, update the nginx.conf or create environment-specific config:

```bash
# Deploy frontend with backend URL
az containerapp create \
  --name healthcare-frontend \
  --resource-group healthcare-rg \
  --environment healthcare-env \
  --image healthcareregistry.azurecr.io/healthcare-frontend:latest \
  --target-port 80 \
  --ingress external \
  --registry-server healthcareregistry.azurecr.io \
  --registry-username healthcareregistry \
  --registry-password <password-from-acr-credentials> \
  --cpu 0.25 \
  --memory 0.5Gi \
  --min-replicas 1 \
  --max-replicas 2
```

---

## Step 8: Configure Environment Variables and Secrets

### 8.1 Update Backend Environment
```bash
# Add environment variables to backend
az containerapp update \
  --name healthcare-backend \
  --resource-group healthcare-rg \
  --set-env-vars \
    DJANGO_SETTINGS_MODULE=amc_cmc_backend.settings \
    ALLOWED_HOSTS=healthcare-backend.azurecontainerapps.io \
    CORS_ALLOWED_ORIGINS=https://healthcare-frontend.azurecontainerapps.io
```

### 8.2 Update CORS Settings
Update your backend CORS settings with the actual frontend URL from Azure.

---

## Step 9: Database Migration and Setup

### 9.1 Run Database Migrations
```bash
# Execute migration in the running container
az containerapp exec \
  --name healthcare-backend \
  --resource-group healthcare-rg \
  --command "python manage.py migrate"

# Create superuser (interactive)
az containerapp exec \
  --name healthcare-backend \
  --resource-group healthcare-rg \
  --command "python manage.py createsuperuser"

# Load sample data (if you have fixtures)
az containerapp exec \
  --name healthcare-backend \
  --resource-group healthcare-rg \
  --command "python manage.py loaddata sample_data.json"
```

---

## Step 10: Configure Custom Domain (Optional)

### 10.1 Add Custom Domain
```bash
# Add custom domain to frontend
az containerapp hostname add \
  --hostname your-domain.com \
  --name healthcare-frontend \
  --resource-group healthcare-rg

# Add custom domain to backend API
az containerapp hostname add \
  --hostname api.your-domain.com \
  --name healthcare-backend \
  --resource-group healthcare-rg
```

### 10.2 Configure SSL Certificate
Follow Azure Container Apps documentation for SSL certificate configuration.

---

## Step 11: Monitoring and Logging

### 11.1 Enable Application Insights
```bash
# Create Application Insights
az monitor app-insights component create \
  --app healthcare-insights \
  --location eastus \
  --resource-group healthcare-rg \
  --kind web

# Get instrumentation key
az monitor app-insights component show \
  --app healthcare-insights \
  --resource-group healthcare-rg \
  --query instrumentationKey \
  --output tsv
```

### 11.2 Configure Log Analytics
```bash
# View logs
az containerapp logs show \
  --name healthcare-backend \
  --resource-group healthcare-rg \
  --follow

az containerapp logs show \
  --name healthcare-frontend \
  --resource-group healthcare-rg \
  --follow
```

---

## Step 12: Scaling and Performance

### 12.1 Configure Auto-scaling
```bash
# Update scaling rules for backend
az containerapp update \
  --name healthcare-backend \
  --resource-group healthcare-rg \
  --min-replicas 1 \
  --max-replicas 5 \
  --scale-rule-name http-requests \
  --scale-rule-type http \
  --scale-rule-http-concurrency 50
```

### 12.2 Performance Optimization
- Enable CDN for static assets
- Configure Azure Front Door for global distribution
- Optimize Docker images for smaller size
- Use multi-stage builds

---

## Step 13: Security Configuration

### 13.1 Network Security
```bash
# Configure network restrictions (if needed)
az containerapp ingress access-restriction set \
  --name healthcare-backend \
  --resource-group healthcare-rg \
  --action Allow \
  --rule-name allow-frontend \
  --ip-address-range 0.0.0.0/0
```

### 13.2 Environment Variables Security
- Use Azure Key Vault for sensitive data
- Configure managed identity for secure access
- Rotate ACR credentials regularly

---

## Step 14: Backup and Disaster Recovery

### 14.1 Database Backup Strategy
```bash
# For SQLite (basic backup)
az containerapp exec \
  --name healthcare-backend \
  --resource-group healthcare-rg \
  --command "cp /app/db.sqlite3 /app/backup_$(date +%Y%m%d).sqlite3"
```

### 14.2 Consider Azure Database Services
For production, consider:
- Azure Database for PostgreSQL
- Azure SQL Database
- Regular automated backups

---

## Step 15: Deployment Automation

### 15.1 GitHub Actions Workflow
Create `.github/workflows/azure-deploy.yml`:
```yaml
name: Deploy to Azure Container Apps

on:
  push:
    branches: [ main ]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
    - uses: actions/checkout@v2
    
    - name: Login to Azure
      uses: azure/login@v1
      with:
        creds: ${{ secrets.AZURE_CREDENTIALS }}
    
    - name: Build and push backend
      run: |
        az acr build --registry healthcareregistry --image healthcare-backend:${{ github.sha }} ./Backend
    
    - name: Build and push frontend
      run: |
        az acr build --registry healthcareregistry --image healthcare-frontend:${{ github.sha }} ./Frontend
    
    - name: Deploy to Container Apps
      run: |
        az containerapp update --name healthcare-backend --resource-group healthcare-rg --image healthcareregistry.azurecr.io/healthcare-backend:${{ github.sha }}
        az containerapp update --name healthcare-frontend --resource-group healthcare-rg --image healthcareregistry.azurecr.io/healthcare-frontend:${{ github.sha }}
```

---

## Step 16: Testing and Validation

### 16.1 Health Checks
```bash
# Test backend health
curl https://healthcare-backend.azurecontainerapps.io/api/contracts/

# Test frontend access
curl https://healthcare-frontend.azurecontainerapps.io
```

### 16.2 Performance Testing
- Use Azure Load Testing service
- Monitor response times and throughput
- Test auto-scaling behavior

---

## Step 17: Cost Optimization

### 17.1 Resource Monitoring
```bash
# Check resource usage
az monitor metrics list \
  --resource /subscriptions/{subscription-id}/resourceGroups/healthcare-rg/providers/Microsoft.App/containerApps/healthcare-backend \
  --metric "Requests" \
  --interval PT1M
```

### 17.2 Cost Management
- Set up budget alerts
- Use Azure Cost Management
- Consider reserved instances for production
- Implement auto-shutdown for non-production environments

---

## Troubleshooting Guide

### Common Issues

#### 1. Container Startup Failures
```bash
# Check container logs
az containerapp logs show --name healthcare-backend --resource-group healthcare-rg --tail 50

# Check container status
az containerapp revision list --name healthcare-backend --resource-group healthcare-rg
```

#### 2. Database Connection Issues
- Verify SQLite file permissions
- Check database migrations
- Validate environment variables

#### 3. CORS Errors
- Update CORS_ALLOWED_ORIGINS in Django settings
- Verify frontend and backend URLs
- Check nginx proxy configuration

#### 4. Image Pull Errors
```bash
# Verify ACR credentials
az acr credential show --name healthcareregistry

# Test image pull locally
docker pull healthcareregistry.azurecr.io/healthcare-backend:latest
```

#### 5. Network Connectivity
- Check ingress configuration
- Verify target ports
- Test internal service communication

---

## Production Considerations

### Security Checklist
- [ ] Configure HTTPS/SSL certificates
- [ ] Set up Azure Key Vault for secrets
- [ ] Enable Azure AD authentication
- [ ] Configure network security groups
- [ ] Set up Azure DDoS protection
- [ ] Implement rate limiting
- [ ] Regular security updates

### Performance Checklist
- [ ] Configure CDN for static assets
- [ ] Set up auto-scaling rules
- [ ] Monitor resource utilization
- [ ] Implement caching strategies
- [ ] Optimize database queries
- [ ] Use connection pooling

### Monitoring Checklist
- [ ] Set up Application Insights
- [ ] Configure log aggregation
- [ ] Create custom dashboards
- [ ] Set up alerting rules
- [ ] Monitor SLA compliance
- [ ] Track business metrics

### Backup Checklist
- [ ] Database backup strategy
- [ ] Application configuration backup
- [ ] Disaster recovery plan
- [ ] Test restore procedures
- [ ] Document recovery processes

---

## Estimated Costs

### Monthly Cost Estimates (USD)
- **Container Apps Environment**: ~$0
- **Backend Container App** (0.5 vCPU, 1GB RAM): ~$15-30
- **Frontend Container App** (0.25 vCPU, 0.5GB RAM): ~$8-15
- **Container Registry**: ~$5
- **Application Insights**: ~$5-20
- **Storage (if used)**: ~$1-5
- **Total**: ~$35-75/month

*Costs vary based on usage, region, and scaling requirements.*

---

## Support and Resources

### Azure Documentation
- [Azure Container Apps Documentation](https://docs.microsoft.com/en-us/azure/container-apps/)
- [Azure Container Registry Documentation](https://docs.microsoft.com/en-us/azure/container-registry/)
- [Azure CLI Reference](https://docs.microsoft.com/en-us/cli/azure/)

### Community Resources
- Azure Container Apps GitHub Repository
- Stack Overflow (azure-container-apps tag)
- Azure Community Forums
- Microsoft Q&A Platform

### Professional Support
- Azure Support Plans
- Microsoft Partner Network
- Azure Architecture Center

---

## Conclusion

This deployment guide provides a comprehensive approach to deploying your Healthcare Management System on Azure using Container Apps. The container-based approach offers:

- **Scalability**: Auto-scaling based on demand
- **Reliability**: Built-in load balancing and health checks
- **Cost-effectiveness**: Pay only for what you use
- **Simplicity**: Serverless container hosting
- **Integration**: Native Azure service integration

Follow these steps carefully, and adapt the configuration based on your specific requirements and security policies. Always test thoroughly in a staging environment before deploying to production.
