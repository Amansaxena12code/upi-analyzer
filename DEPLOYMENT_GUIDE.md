# 🚀 DEPLOYMENT GUIDE - UPI ANALYZER

## Phase 1: Pre-Deployment Setup

### Step 1: Update Database Configuration

**Create `.env` file in project root:**

```bash
# Database Configuration
DB_URL=jdbc:mysql://your-server.com:3306/upi_analyzer
DB_USERNAME=upi_analyzer_user
DB_PASSWORD=your_secure_password_here
DB_MAX_CONNECTIONS=20

# Frontend Configuration  
CORS_ORIGINS=https://yourdomain.com,https://www.yourdomain.com
FRONTEND_URL=https://yourdomain.com

# JWT Security (MUST be strong & random!)
JWT_SECRET=your_super_secret_key_minimum_32_characters_long_random_string_here
JWT_EXPIRATION=86400000
JWT_REFRESH_EXPIRATION=604800000

# Server Configuration
SERVER_PORT=8080
LOG_LEVEL=INFO

# Optional: SSL/HTTPS
SSL_ENABLED=true
SSL_KEYSTORE_PATH=/path/to/keystore.p12
SSL_KEYSTORE_PASSWORD=your_keystore_password
```

### Step 2: Create Production MySQl Database

```sql
-- On your production MySQL server, run:
CREATE DATABASE upi_analyzer CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE USER 'upi_analyzer_user'@'%' IDENTIFIED BY 'your_secure_password_here';

GRANT ALL PRIVILEGES ON upi_analyzer.* TO 'upi_analyzer_user'@'%';

FLUSH PRIVILEGES;

-- Then run setup-database.sql
source setup-database.sql;

-- And create-alerts-table.sql
source create-alerts-table.sql;
```

---

## Phase 2: Build for Production

### Backend Build:

```bash
# In upi-analyzer-backend directory

# Clean build
mvn clean package -P prod

# Or build executable JAR
mvn clean spring-boot:repackage

# JAR will be created at:
# target/upi-analyzer-1.0.0.jar
```

### Frontend Build:

```bash
# In upi-analyzer-frontend directory

# Build production bundle
npm run build

# Creates optimized build at: build/
# Contents: index.html, static/js/*, static/css/*
```

---

## Phase 3: Deployment Options

### **Option A: Docker Deployment (RECOMMENDED)**

**1. Create Backend Dockerfile:**

```dockerfile
FROM openjdk:17-jdk-slim
WORKDIR /app
COPY target/upi-analyzer-1.0.0.jar app.jar
EXPOSE 8080
CMD ["java", "-jar", "app.jar", "--spring.profiles.active=prod"]
```

**2. Create Docker Compose:**

```yaml
version: '3.8'
services:
  mysql:
    image: mysql:8.0
    environment:
      MYSQL_DATABASE: upi_analyzer
      MYSQL_ROOT_PASSWORD: your_root_password
      MYSQL_USER: upi_analyzer_user
      MYSQL_PASSWORD: your_secure_password
    ports:
      - "3306:3306"
    volumes:
      - mysql_data:/var/lib/mysql

  backend:
    build: ./upi-analyzer-backend
    ports:
      - "8080:8080"
    environment:
      DB_URL: jdbc:mysql://mysql:3306/upi_analyzer
      DB_USERNAME: upi_analyzer_user
      DB_PASSWORD: your_secure_password
      CORS_ORIGINS: https://yourdomain.com
      JWT_SECRET: your_super_secret_key_minimum_32_characters_long
    depends_on:
      - mysql
    networks:
      - upi-network

  frontend:
    image: nginx:alpine
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./upi-analyzer-frontend/build:/usr/share/nginx/html
      - ./nginx.conf:/etc/nginx/nginx.conf
    depends_on:
      - backend
    networks:
      - upi-network

volumes:
  mysql_data:

networks:
  upi-network:
```

**3. Deploy:**

```bash
docker-compose -f docker-compose.yml up -d
```

---

### **Option B: Cloud Deployment (AWS/Azure/GCP)**

#### AWS ECS + RDS:

```bash
# 1. Build & Push Docker image to ECR
aws ecr create-repository --repository-name upi-analyzer

docker tag upi-analyzer:latest your-account-id.dkr.ecr.us-east-1.amazonaws.com/upi-analyzer:latest

docker push your-account-id.dkr.ecr.us-east-1.amazonaws.com/upi-analyzer:latest

# 2. Create RDS MySQL database
aws rds create-db-instance \
  --db-instance-identifier upi-analyzer-db \
  --db-instance-class db.t3.micro \
  --engine mysql \
  --master-username admin \
  --master-user-password your_secure_password

# 3. Update .env with RDS endpoint
DB_URL=jdbc:mysql://upi-analyzer-db.xxxxx.us-east-1.rds.amazonaws.com:3306/upi_analyzer

# 4. Deploy via ECS Task Definition
```

#### Azure App Service:

```bash
# 1. Create App Service Plan
az appservice plan create \
  --name upi-analyzer-plan \
  --resource-group myResourceGroup \
  --sku B1

# 2. Create Web App
az webapp create \
  --resource-group myResourceGroup \
  --plan upi-analyzer-plan \
  --name upi-analyzer-app \
  --runtime "JAVA|17"

# 3. Deploy JAR
az webapp up --name upi-analyzer-app --runtime "JAVA|17" --jar-path target/upi-analyzer-1.0.0.jar

# 4. Set Environment Variables in Azure Portal
```

---

## Phase 4: Post-Deployment Checklist

### Backend Verification:

```bash
# Check if backend is running
curl -X GET http://your-domain.com/api/health

# Check logs
tail -f logs/upi-analyzer.log

# Verify database connection
curl -X GET http://your-domain.com/api/transactions \
  -H "Authorization: Bearer your_jwt_token"
```

### Frontend Verification:

```bash
# Check if frontend loads
curl http://your-domain.com/

# Check browser console for errors
# Should see frontend loaded from build/
```

### Security Checks:

- [ ] JWT secret is not in code/logs ✅
- [ ] Database password is not in code ✅
- [ ] CORS restricted to your domain ✅
- [ ] SSL/HTTPS enabled ✅
- [ ] Database backups configured ✅
- [ ] Logging configured ✅
- [ ] Error monitoring setup (Sentry/DataDog) ✅

---

## Phase 5: Production Considerations

### 1. **Database**
- ✅ Use managed MySQL (AWS RDS, Azure Database, etc.)
- ✅ Enable automated backups
- ✅ Configure read replicas for scaling
- ✅ Use strong passwords

### 2. **API Security**
- ✅ Enable rate limiting
- ✅ Use API gateway (Kong, AWS API Gateway)
- ✅ Implement request validation
- ✅ Log all API calls

### 3. **Monitoring**
- ✅ Setup error tracking (Sentry, Rollbar)
- ✅ Enable performance monitoring (New Relic, DataDog)
- ✅ Setup alerts for high error rates
- ✅ Monitor database performance

### 4. **Scaling**
- ✅ Use load balancer (Nginx, HAProxy)
- ✅ Run multiple backend instances
- ✅ Use CDN for frontend (CloudFlare, AWS CloudFront)
- ✅ Database connection pooling configured

### 5. **Frontend**
- ✅ Build optimization (code splitting, lazy loading)
- ✅ Gzip compression enabled
- ✅ Cache busting for new versions
- ✅ Service workers for offline capability

---

## Current Status Summary

| Item | Status | Issue |
|------|--------|-------|
| pom.xml | ✅ Fixed | Vulnerabilities updated to safe versions |
| Backend Code | ✅ Ready | Needs production configuration |
| Database Setup | ✅ Done | Need to migrate to production server |
| Frontend Build | ✅ Ready | Can be built anytime |
| Configuration | ⚠️ Partial | Need environment variables setup |
| SSL/HTTPS | ❌ Not Set | Must be enabled for production |
| Production DB | ❌ Not Set | Must create remote MySQL database |

---

## Quick Deployment Checklist

```bash
# 1. Create production database
mysql -u root -p
CREATE DATABASE upi_analyzer;
...

# 2. Build backend
cd upi-analyzer-backend
mvn clean package -P prod

# 3. Build frontend
cd upi-analyzer-frontend
npm run build

# 4. Set environment variables
export JWT_SECRET="your_super_secret..."
export DB_URL="jdbc:mysql://your-server:3306/upi_analyzer"
# ... other vars

# 5. Run backend
java -jar upi-analyzer-backend/target/upi-analyzer-1.0.0.jar \
  --spring.profiles.active=prod

# 6. Serve frontend (via Nginx/Apache)
# Copy build/ contents to web server root
```

---

**Need help with specific cloud platform? Let me know!** ☁️
