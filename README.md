# UPI Transaction Analyzer - Complete Setup Guide

A full-stack web application that analyzes UPI transactions to detect failed, delayed, and potentially fraudulent activities with real-time analytics and risk detection.

## 🏗️ Project Architecture

### Tech Stack

**Backend:**
- Spring Boot 3.1.5
- MySQL Database
- Spring Security with JWT Authentication
- WebSocket for Real-Time Updates
- Maven

**Frontend:**
- React 18.2
- Redux Toolkit for State Management
- Tailwind CSS for Styling
- Recharts for Data Visualization
- Socket.io for Real-Time Communication
- Axios for API Calls

## 📋 Prerequisites

- Java 17 or higher
- Node.js 16+ and npm
- MySQL 8.0+
- Git

## 🚀 Installation & Setup

### 1. Database Setup

```sql
-- Create database
CREATE DATABASE upi_analyzer;

-- Create user (optional)
CREATE USER 'upi_user'@'localhost' IDENTIFIED BY 'password123';
GRANT ALL PRIVILEGES ON upi_analyzer.* TO 'upi_user'@'localhost';
FLUSH PRIVILEGES;
```

### 2. Backend Setup

Navigate to backend directory:
```bash
cd upi-analyzer-backend
```

**Update database configuration** in `src/main/resources/application.yml`:
```yaml
spring:
  datasource:
    url: jdbc:mysql://localhost:3306/upi_analyzer
    username: root  # or your MySQL username
    password: root  # or your MySQL password
```

**Update JWT secret** in `application.yml`:
```yaml
app:
  jwt:
    secret: your_very_long_and_secure_secret_key_that_you_should_change_in_production
```

**Build and run backend:**
```bash
# Build with Maven
mvn clean package

# Run the application
mvn spring-boot:run

# Or run the JAR file
java -jar target/upi-analyzer-1.0.0.jar
```

The backend will start on `http://localhost:8080`

### 3. Frontend Setup

Navigate to frontend directory:
```bash
cd upi-analyzer-frontend
```

**Install dependencies:**
```bash
npm install
```

**Start development server:**
```bash
npm start
```

The frontend will open on `http://localhost:3000`

## 📁 Project Structure

### Backend
```
upi-analyzer-backend/
├── src/main/java/com/upianalyzer/
│   ├── config/           # Security & WebSocket config
│   ├── controller/       # REST API endpoints
│   ├── dto/             # Data Transfer Objects
│   ├── entity/          # JPA Entities
│   ├── exception/       # Exception handling
│   ├── repository/      # Data Access Layer
│   ├── security/        # JWT & Security
│   ├── service/         # Business Logic
│   ├── websocket/       # WebSocket handlers
│   └── UpiAnalyzerApplication.java
├── src/main/resources/
│   └── application.yml  # Configuration
└── pom.xml             # Maven dependencies
```

### Frontend
```
upi-analyzer-frontend/
├── src/
│   ├── components/      # Reusable React components
│   ├── pages/          # Page components
│   ├── services/       # API & WebSocket services
│   ├── store/          # Redux store & slices
│   ├── hooks/          # Custom React hooks
│   ├── utils/          # Utility functions
│   ├── App.js          # Main App component
│   └── index.js        # Entry point
├── public/             # Static assets
├── package.json        # npm dependencies
└── tailwind.config.js  # Tailwind configuration
```

## 🔐 API Endpoints

### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/register` - User registration
- `POST /api/auth/refresh` - Refresh JWT token
- `GET /api/auth/me` - Get current user

### Users
- `GET /api/users/profile` - Get user profile
- `PUT /api/users/profile` - Update user profile

### Transactions
- `POST /api/transactions` - Create transaction
- `GET /api/transactions` - Get user transactions
- `GET /api/transactions/{id}` - Get transaction details
- `GET /api/transactions/flagged/list` - Get flagged transactions
- `PUT /api/transactions/{id}/status` - Update transaction status
- `GET /api/transactions/analytics/summary` - Get analytics

### Alerts
- `GET /api/alerts` - Get all alerts
- `GET /api/alerts/unread` - Get unread alerts
- `PUT /api/alerts/{id}/read` - Mark alert as read
- `PUT /api/alerts/mark-all-read` - Mark all alerts as read

### WebSocket
- `WS /api/ws/transactions` - Real-time transaction updates

## 🎯 Key Features

### 1. User Authentication
- JWT-based authentication
- User registration and login
- Secure password encryption with BCrypt
- Token refresh mechanism

### 2. Transaction Management
- Create and track UPI transactions
- Transaction status management (SUCCESS, FAILED, PENDING, DELAYED)
- Transaction history and filtering
- Real-time transaction updates via WebSocket

### 3. Fraud Detection & Risk Analysis
**Scoring Algorithm (Multi-factor):**
- **Frequency Anomaly (30%):** Detects unusual transaction frequency
- **Amount Anomaly (25%):** Identifies unusual transaction amounts
- **Failure Rate (20%):** Analyzes transaction failure patterns
- **Time Patterns (15%):** Detects suspicious transaction timings
- **UPI Reputation (10%):** Checks receiver UPI ID reputation

**Risk Levels:**
- LOW: Fraud score < 0.2
- MEDIUM: Fraud score 0.2 - 0.4
- HIGH: Fraud score 0.4 - 0.7
- CRITICAL: Fraud score > 0.7

### 4. Real-Time Analytics
- Transaction statistics dashboard
- Fraud score distribution
- Risk level breakdown
- Success rate analysis
- Transaction amount analytics

### 5. Alert System
- Automated alerts for fraudulent activities
- Failed and delayed transaction notifications
- Suspicious pattern detection
- Alert severity levels (LOW, MEDIUM, HIGH, CRITICAL)
- Alert read/unread management

### 6. User Dashboard
- Overview of all transactions
- Real-time fraud metrics
- Risk level distribution chart
- Success rate percentage
- High-risk transaction alerts

## 🗄️ Database Schema

### Users Table
```sql
CREATE TABLE users (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  username VARCHAR(255) UNIQUE NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  first_name VARCHAR(255),
  last_name VARCHAR(255),
  phone_number VARCHAR(20),
  upi_id VARCHAR(255) UNIQUE NOT NULL,
  role ENUM('USER', 'ADMIN', 'ANALYST'),
  active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

### Transactions Table
```sql
CREATE TABLE transactions (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  user_id BIGINT NOT NULL,
  transaction_id VARCHAR(255) UNIQUE NOT NULL,
  sender_upi VARCHAR(255) NOT NULL,
  receiver_upi VARCHAR(255) NOT NULL,
  amount DECIMAL(15, 2) NOT NULL,
  status ENUM('SUCCESS', 'FAILED', 'PENDING', 'DELAYED', 'CANCELLED'),
  type ENUM('TRANSFER', 'PAYMENT', 'REQUEST', 'WITHDRAWAL', 'DEPOSIT'),
  description TEXT,
  transaction_datetime TIMESTAMP NOT NULL,
  fraud_score DOUBLE DEFAULT 0.0,
  risk_level ENUM('LOW', 'MEDIUM', 'HIGH', 'CRITICAL'),
  flagged BOOLEAN DEFAULT FALSE,
  flag_reason VARCHAR(500),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id)
);
```

### Alerts Table
```sql
CREATE TABLE alerts (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  user_id BIGINT NOT NULL,
  transaction_id BIGINT,
  alert_type ENUM('SUSPICIOUS_ACTIVITY', 'FRAUD_DETECTED', 'FAILED_TRANSACTION', 'DELAYED_TRANSACTION', 'UNUSUAL_PATTERN', 'HIGH_FREQUENCY', 'HIGH_AMOUNT', 'NEW_DEVICE', 'LOCATION_MISMATCH'),
  severity ENUM('LOW', 'MEDIUM', 'HIGH', 'CRITICAL'),
  message VARCHAR(500) NOT NULL,
  description VARCHAR(1000),
  read BOOLEAN DEFAULT FALSE,
  notification_sent BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id),
  FOREIGN KEY (transaction_id) REFERENCES transactions(id)
);
```

### Device Fingerprints Table
```sql
CREATE TABLE device_fingerprints (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  user_id BIGINT NOT NULL,
  device_id VARCHAR(255) UNIQUE NOT NULL,
  device_name VARCHAR(255),
  device_type VARCHAR(100),
  ip_address VARCHAR(50),
  user_agent TEXT,
  trusted BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  last_used_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id)
);
```

## 🧪 Testing the Application

### Sample Test Data - Login
```
Username: testuser
Password: password123
```

To create test users, register through the frontend.

### Create a Test Transaction
1. Login to the application
2. Go to Transactions page
3. Click "New Transaction" (if available)
4. Fill in transaction details:
   - Sender UPI: sender@bank
   - Receiver UPI: receiver@bank
   - Amount: 5000
   - Type: TRANSFER

The system will automatically:
- Calculate fraud score
- Determine risk level
- Create alerts if necessary
- Update analytics

## 🔧 Configuration

### Backend Configuration (application.yml)
```yaml
# Server
server:
  port: 8080

# Database
spring:
  datasource:
    url: jdbc:mysql://localhost:3306/upi_analyzer
    username: root
    password: root

# JWT
app:
  jwt:
    secret: your-secret-key
    expiration: 86400000  # 24 hours
    refresh-expiration: 604800000  # 7 days

# Fraud Detection Thresholds
app:
  fraud:
    high-risk-threshold: 0.7
    medium-risk-threshold: 0.4
```

### Frontend Configuration
- API URL: `http://localhost:8080/api`
- WebSocket URL: `http://localhost:8080`
- Update URLs in `src/services/api.js` if backend runs on different port

## 📊 Fraud Detection Examples

### Example 1: High Transaction Frequency
- User makes 50+ transactions in 24 hours
- Frequency anomaly score: 1.0
- Likely fraudulent activity detected

### Example 2: Unusual Amount
- User's average transaction: ₹5,000
- New transaction: ₹50,000 (10x average)
- Amount anomaly score: 0.7

### Example 3: High Failure Rate
- 60% transaction failure rate in last 7 days
- Failure rate score: 0.85
- Alert: High failure rate

### Example 4: Odd Hour Transactions
- Transaction at 2:00 AM (unusual for user)
- User rarely transacts at odd hours
- Time pattern score: 0.6
- Alert: Unusual transaction timing

## 🚀 Production Deployment

### Backend
1. Update JWT secret to a strong value
2. Set database credentials securely
3. Enable HTTPS
4. Configure CORS for production domain
5. Deploy to cloud platform (AWS, GCP, Azure, etc.)

```bash
mvn clean package -DskipTests
java -jar target/upi-analyzer-1.0.0.jar --spring.config.location=file:./application-prod.yml
```

### Frontend
```bash
npm run build
# Serve build/index.html with a web server (Nginx, Apache, etc.)
```

## 📝 Environment Variables

### Backend (.env)
```
DB_URL=jdbc:mysql://localhost:3306/upi_analyzer
DB_USERNAME=root
DB_PASSWORD=root
JWT_SECRET=your-very-long-secret-key
JWT_EXPIRATION=86400000
```

### Frontend (.env)
```
REACT_APP_API_URL=http://localhost:8080/api
REACT_APP_WS_URL=http://localhost:8080
```

## 🐛 Troubleshooting

### Backend won't start
- Check MySQL is running
- Verify database credentials
- Check port 8080 is not in use
- Review application.yml configuration

### Frontend can't connect to backend
- Make sure backend is running on port 8080
- Check CORS configuration in SecurityConfig
- Verify API URL in services/api.js

### WebSocket connection failing
- Enable WebSocket in your firewall
- Check WebSocketConfig is correct
- Verify CORS allows your frontend origin

### Fraud detection not working
- Check FraudDetectionService implementation
- Verify transaction data is being saved
- Review fraud score calculation logic

## 📚 Additional Resources

- [Spring Boot Documentation](https://spring.io/projects/spring-boot)
- [React Documentation](https://react.dev)
- [JWT Reference](https://jwt.io)
- [MySQL Documentation](https://dev.mysql.com/doc/)
- [Tailwind CSS](https://tailwindcss.com)

## 📄 License

This project is open source and available under the MIT License.

## 👥 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📧 Support

For issues and questions, please create an issue in the repository or contact the development team.

---

**Last Updated:** 2024
**Version:** 1.0.0
