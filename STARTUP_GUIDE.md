# 🚀 Startup Guide - UPI Transaction Analyzer

## ⚡ Quick Start (Choose One)

### Option 1: Docker Compose (Easiest - Recommended)
```bash
# Install Docker Desktop from docker.com
# Then run:
docker compose up -d

# Access:
# Frontend: http://localhost:3000
# Backend: http://localhost:8080
# MySQL: localhost:3306 (root/Engineer@#4599)
```

### Option 2: Manual Setup on Windows

#### Step 1: Install MySQL (if not already installed)
**Option A: Using Chocolatey**
```powershell
choco install mysql
```

**Option B: Direct Download**
- Download from: https://dev.mysql.com/downloads/mysql/
- Install MySQL Server 8.0+
- Remember the root password

#### Step 2: Start MySQL Service
```powershell
# Option A: Using MySQL Command Line
mysql -u root -p

# Option B: Using Services
# Type "Services" in Windows Search
# Find "MySQL Server 8.0"
# Right-click → Start
```

#### Step 3: Initialize Database
```powershell
# Login to MySQL
mysql -u root -pEngineer@#4599

# Then run these commands:
SOURCE C:\Users\singh\OneDrive\Desktop\proj\setup-database.sql;
SOURCE C:\Users\singh\OneDrive\Desktop\proj\create-alerts-table.sql;
```

**Or run directly:**
```powershell
mysql -u root -pEngineer@#4599 < "C:\Users\singh\OneDrive\Desktop\proj\setup-database.sql"
```

#### Step 4: Start Backend (Terminal 1)
```powershell
cd C:\Users\singh\OneDrive\Desktop\proj\upi-analyzer-backend
mvn clean install
mvn spring-boot:run
```

Expected output:
```
...
2026-04-12T... INFO 12345 --- [...] Application startup in X seconds
```

#### Step 5: Start Frontend (Terminal 2)
```powershell
cd C:\Users\singh\OneDrive\Desktop\proj\upi-analyzer-frontend
npm install
npm start
```

Expected output:
```
On Your Network: http://192.168.x.x:3000
Local: http://localhost:3000
```

---

## ✅ Verification Checklist

After startup, verify everything is working:

### 1. **Backend Running** ✓
```
URL: http://localhost:8080/api/auth/me
Expected: 401 Unauthorized (no token)
```

### 2. **Database Connected** ✓
```
Check Terminal 1 for messages like:
- "Initialized JPA EntityManagerFactory"
- "Tomcat started on port(s): 8080"
```

### 3. **Frontend Running** ✓
```
URL: http://localhost:3000
Expected: Login page visible in browser
```

### 4. **Database Tables** ✓
```powershell
mysql -u root -pEngineer@#4599

USE upi_analyzer;
SHOW TABLES;

# Should show:
# - users
# - transactions
# - alerts
# - device_fingerprints
```

---

## 🔧 Troubleshooting

### Problem: "MySQL Connection Refused"
**Solution:**
1. Check MySQL is running:
   ```powershell
   Get-Service | Where-Object {$_.Name -like "*MySQL*"}
   ```
2. If not running, start it:
   ```powershell
   Start-Service MySQL80  # Adjust version number if needed
   ```

### Problem: "Port 3306 already in use"
**Solution:**
1. Find process using port:
   ```powershell
   netstat -ano | findstr :3306
   ```
2. Kill the process:
   ```powershell
   taskkill /PID <PID> /F
   ```

### Problem: "Access Denied for user 'root'"
**Solution:**
1. Password might be different
2. Check application.yml for correct password:
   ```yaml
   datasource:
     password: Engineer@#4599  # Change this if needed
   ```
3. Reset MySQL password (if needed):
   ```powershell
   mysqld --skip-grant-tables
   mysql -u root
   FLUSH PRIVILEGES;
   ALTER USER 'root'@'localhost' IDENTIFIED BY 'Engineer@#4599';
   ```

### Problem: "Port 8080 already in use"
**Solution:**
1. Find process using port:
   ```powershell
   netstat -ano | findstr :8080
   ```
2. Kill the process:
   ```powershell
   taskkill /PID <PID> /F
   ```

### Problem: "Port 3000 already in use"
**Solution:**
1. Use different port:
   ```powershell
   set PORT=3001
   npm start
   ```
2. Or kill process:
   ```powershell
   netstat -ano | findstr :3000
   taskkill /PID <PID> /F
   ```

### Problem: "npm install fails"
**Solution:**
1. Clear npm cache:
   ```powershell
   npm cache clean --force
   ```
2. Delete node_modules:
   ```powershell
   rmdir /s node_modules
   rm package-lock.json
   npm install
   ```

### Problem: "Maven build fails"
**Solution:**
1. Clean build:
   ```powershell
   mvn clean
   mvn install -DskipTests
   ```
2. Update Maven:
   ```powershell
   mvn -v
   ```
   (Should be Maven 3.8.1+)

---

## 🌐 Access Points

Once running:

| Service | URL | Purpose |
|---------|-----|---------|
| Frontend | http://localhost:3000 | Web application |
| Backend | http://localhost:8080/api | API endpoints |
| MySQL | localhost:3306 | Database |
| Database Admin | phpMyAdmin (optional) | Database management |

---

## 📝 Database Credentials

```
Host: localhost
Port: 3306
Database: upi_analyzer
Username: root
Password: Engineer@#4599
```

---

## 🛠️ Useful Commands

### Terminal Commands
```powershell
# Check ports in use
netstat -ano | findstr :<PORT>

# Kill process by PID
taskkill /PID <PID> /F

# Check service status
Get-Service MySQL80

# Start/Stop MySQL Service
Start-Service MySQL80
Stop-Service MySQL80

# Check Java version
java -version

# Check Maven version
mvn -v

# Check Node/npm version
node -v
npm -v
```

### MySQL Commands
```sql
-- Connect to MySQL
mysql -u root -p

-- List databases
SHOW DATABASES;

-- Select database
USE upi_analyzer;

-- List tables
SHOW TABLES;

-- Check users
SELECT * FROM users;

-- Check transactions
SELECT * FROM transactions;

-- Check alerts
SELECT * FROM alerts;
```

---

## 🚀 Next Steps After Startup

1. **Register a user:**
   - Go to http://localhost:3000
   - Click "Register"
   - Fill in details (username, email, UPI ID, etc.)
   - Submit

2. **Login:**
   - Use your registered credentials
   - You'll be redirected to Dashboard

3. **Try the enhanced Dashboard:**
   - Click "Add Transaction" button
   - Fill in transaction details
   - Create a transaction
   - See it appear in Recent Transactions

4. **Explore features:**
   - Check Dashboard analytics
   - Visit Transactions page
   - View Alerts
   - Update Profile

---

## ⏱️ Expected Startup Times

| Component | Time | Status |
|-----------|------|--------|
| MySQL Startup | 5-10 seconds | ⚡ Quick |
| Backend Startup | 15-30 seconds | ⏳ Medium |
| Frontend Build | 30-60 seconds | ⏳ Medium |
| **Total** | **1-2 minutes** | ✅ Reasonable |

---

## 📊 System Requirements

- **OS:** Windows 10/11
- **RAM:** 4GB minimum, 8GB recommended
- **Disk:** 500MB free space
- **Java:** 17+ (for backend)
- **Node:** 14+ (for frontend)
- **MySQL:** 8.0+ (for database)

---

## 🔐 Security Notes

Production Settings to Change:

```yaml
# In application.yml
app:
  jwt:
    secret: "Change this to a long random string in production"
  datasource:
    password: "Change this password in production"
```

---

## 📞 Support

If you encounter issues:
1. Check troubleshooting section above
2. Review the logs in each terminal
3. Verify database is initialized
4. Ensure all ports are available
5. Check all services are running

---

**Setup Version:** 1.0  
**Last Updated:** 2024  
**Status:** Ready to Deploy ✅

Happy developing! 🎉
