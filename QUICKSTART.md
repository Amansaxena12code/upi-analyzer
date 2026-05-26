# Quick Start Guide

## One-Minute Setup

### Prerequisites Check
- [ ] Java 17+ installed: `java -version`
- [ ] Node.js 16+ installed: `node -v`
- [ ] MySQL running locally or accessible
- [ ] Ports 8080 (backend) and 3000 (frontend) available

### Step 1: Database Setup (1 min)
```bash
mysql -u root -p
```
```sql
CREATE DATABASE upi_analyzer;
EXIT;
```

### Step 2: Backend Setup (2 min)
```bash
cd upi-analyzer-backend
mvn clean package
```
Or simply run:
```bash
mvn spring-boot:run
```
✅ Backend ready at `http://localhost:8080`

### Step 3: Frontend Setup (1 min)
```bash
cd upi-analyzer-frontend
npm install
npm start
```
✅ Frontend opens at `http://localhost:3000`

## Default Test Credentials
```
Username: testuser
Email: test@example.com
Password: Test@123
UPI ID: testuser@bank
```

**Register a new account to test the system**

## Quick Features Demo

1. **Login/Register** → Create your account
2. **Dashboard** → View transaction analytics
3. **Transactions** → Create and manage transactions
4. **Alerts** → Monitor fraud alerts
5. **Profile** → Update your information

## Troubleshooting

| Issue | Solution |
|-------|----------|
| Port 8080 in use | Change `server.port` in `application.yml` |
| Database connection failed | Update DB credentials in `application.yml` |
| Frontend can't connect to API | Check backend is running, verify CORS settings |
| npm install fails | Delete `node_modules` and `package-lock.json`, try again |

## Next Steps

- [ ] Configure JWT secret for production
- [ ] Update database credentials
- [ ] Deploy backend to cloud
- [ ] Deploy frontend to hosting service
- [ ] Set up monitoring and logging
- [ ] Configure email notifications for alerts

---
See **README.md** for detailed documentation.
