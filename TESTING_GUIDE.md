# Testing & Verification Guide

## 🧪 Testing Scenarios

### Scenario 1: Successful Transaction Creation

**Prerequisites:**
- User logged in
- Valid UPI IDs available

**Steps:**
1. Click "Add Transaction" button on Dashboard
2. Fill form:
   - Sender UPI: `user123@upi`
   - Receiver UPI: `merchant@google`
   - Amount: `500`
   - Type: `Transfer`
   - Description: `Test payment`
3. Click "Create Transaction"

**Expected Result:**
```
✓ Success message shown
✓ Form clears automatically
✓ Dashboard updates instantly
✓ Transaction appears in Recent list
✓ Analytics refresh automatically
✓ Risk level calculated and displayed
```

**Database Check:**
```sql
SELECT * FROM transactions 
WHERE sender_upi = 'user123@upi' 
AND receiver_upi = 'merchant@google'
ORDER BY created_at DESC LIMIT 1;
```

---

### Scenario 2: Invalid UPI Format

**Test Case:** User enters invalid UPI

**Input:**
- Sender UPI: `invalid_upi` (missing @)
- Receiver UPI: `receiver@valid`
- Amount: `1000`

**Expected Validation:**
```
❌ "Invalid UPI format (e.g., user@upi)"
↓
Sender field highlighted in RED
Cannot submit form
```

**User Action:** Correct the UPI to `user@bank`

**Result:** ✓ Form validates and accepts

---

### Scenario 3: Amount Out of Range

**Test Case 1: Amount = 0**
```
Input: 0
Error: "Amount must be greater than 0"
Field Highlighted: RED
```

**Test Case 2: Amount = 150,000**
```
Input: 150000
Error: "Amount cannot exceed 100,000"
Field Highlighted: RED
```

**Test Case 3: Amount = -500**
```
Input: -500
Error: "Amount must be greater than 0"
Field Highlighted: RED
```

**Test Case 4: Amount = 50,000 (Valid)**
```
Input: 50000
Result: ✓ Passes validation
Can proceed to submit
```

---

### Scenario 4: Sender Same as Receiver

**Input:**
- Sender UPI: `user@bank`
- Receiver UPI: `user@bank`
- Amount: `1000`

**Expected Validation:**
```
❌ "Sender and receiver cannot be same"
↓
Receiver field highlighted in RED
Cannot submit
```

---

### Scenario 5: High Fraud Score Transaction

**Condition:** User makes 51 transactions in 24 hours

**Automatic Database Actions:**
```sql
-- Query checks
1. COUNT transactions in 24h → 51 ✓ > 50
2. fraud_score += 0.30 (frequency anomaly)
3. risk_level set to HIGH or CRITICAL
4. IF fraud_score > 0.7 THEN flagged = TRUE

-- Result
Transaction marked as FAILED
Alert created with CRITICAL severity
Dashboard shows in Recent Transactions
Risk level displayed as RED
```

**Frontend Display:**
```
• Status: FAILED (red badge)
• Risk: CRITICAL (red text)
• Alert generated automatically
• User notified
```

---

### Scenario 6: Recent Transactions Display

**Expected Display Format:**

```
Recent Transactions
─────────────────────────────────────────────────

1. merchant@google          SUCCESS
   ID: TXN_abc12345        ₹500.00
                           LOW RISK

2. vendor@bank             SUCCESS
   ID: TXN_def67890        ₹1,250.50
                           MEDIUM RISK

3. support@upi             FAILED  ← Red badge
   ID: TXN_ghi11111        ₹200.00
                           HIGH RISK

4. service@pay             PENDING ← Yellow badge
   ID: TXN_jkl22222        ₹750.00
                           CRITICAL RISK

5. store@cashless          DELAYED ← Orange badge
   ID: TXN_mno33333        ₹100.00
                           LOW RISK
```

---

### Scenario 7: Analytics Updates

**Before Creating Transaction:**
```
Total Transactions: 45
Failed: 3
Fraudulent: 2
Total Amount: ₹45,250
Success Rate: 93.3%
```

**Create Transaction: ₹500 (SUCCESS)**

**After Update (Automatic):**
```
Total Transactions: 46 ← +1
Failed: 3
Fraudulent: 2
Total Amount: ₹45,750 ← +₹500
Success Rate: 93.5%
Average Amount: ₹994.57 ← Recalculated
```

---

## ✅ Form Validation Checklist

### Field Validation Tests

| Field | Valid Input | Invalid Input | Error Message |
|-------|-------------|---------------|---------------|
| Sender UPI | `user@bank` | `user123` | Invalid UPI format |
| Sender UPI | `john@upi` | `@bank` | Invalid UPI format |
| Receiver UPI | `merchant@google` | `merchant` | Invalid UPI format |
| Amount | `500.50` | `0` | Must be > 0 |
| Amount | `99999` | `150000` | Cannot exceed 100,000 |
| Amount | `1.5` | `-100` | Must be > 0 |
| Type | Any option | - | Always valid |
| Description | Any text | - | Always valid |

---

## 🔄 Database Operations Verification

### Test 1: Transaction Creation
```sql
-- Should insert record with all required fields
SELECT COUNT(*) FROM transactions 
WHERE created_at >= DATE_SUB(NOW(), INTERVAL 1 MINUTE);

-- Should show 1 (or more if multiple created)
```

### Test 2: Fraud Score Calculation
```sql
-- Should have fraud_score between 0 and 1
SELECT id, fraud_score, risk_level 
FROM transactions 
WHERE fraud_score IS NOT NULL
LIMIT 5;

-- All should have valid values
```

### Test 3: Risk Level Assignment
```sql
-- Risk levels should be one of: LOW, MEDIUM, HIGH, CRITICAL
SELECT DISTINCT risk_level FROM transactions;

-- Should show exactly 4 values
```

### Test 4: User Isolation
```sql
-- User 1 can only see own transactions
SELECT COUNT(*) FROM transactions 
WHERE user_id = 1;

-- Should NOT include transactions for user_id = 2
SELECT COUNT(*) FROM transactions 
WHERE user_id = 2;
```

### Test 5: Timestamp Accuracy
```sql
-- Created_at should be recent
SELECT id, created_at, updated_at 
FROM transactions 
ORDER BY created_at DESC 
LIMIT 1;

-- created_at should be current timestamp
-- updated_at should equal created_at (for new transactions)
```

---

## 🚀 Performance Benchmarks

### Expected Response Times

| Operation | Expected Time | Acceptable Range |
|-----------|---------------|--------------------|
| Create Transaction | 500-800ms | < 2s |
| Fetch Analytics | 200-400ms | < 1s |
| List Transactions | 300-600ms | < 2s |
| Dashboard Load | 1-2s | < 3s |
| Form Validation | < 100ms | < 500ms |

---

## 🎯 Endpoint Testing

### 1. POST `/api/transactions` - Create

**Request:**
```json
{
  "senderUpi": "user123@upi",
  "receiverUpi": "merchant@google",
  "amount": 500,
  "type": "TRANSFER",
  "description": "Payment"
}
```

**Response (201 Created):**
```json
{
  "id": 1,
  "transactionId": "TXN_abc123def456",
  "senderUpi": "user123@upi",
  "receiverUpi": "merchant@google",
  "amount": 500,
  "status": "PENDING",
  "type": "TRANSFER",
  "fraudScore": 0.25,
  "riskLevel": "LOW",
  "createdAt": "2024-04-12T10:30:45Z"
}
```

### 2. GET `/api/transactions` - List All

**Response (200 OK):**
```json
[
  {
    "id": 1,
    "transactionId": "TXN_abc123",
    "amount": 500,
    "status": "SUCCESS",
    "fraudScore": 0.15,
    "riskLevel": "LOW"
  },
  {
    "id": 2,
    "transactionId": "TXN_def456",
    "amount": 1200,
    "status": "FAILED",
    "fraudScore": 0.75,
    "riskLevel": "CRITICAL"
  }
]
```

### 3. GET `/api/transactions/analytics/summary` - Analytics

**Response (200 OK):**
```json
{
  "totalTransactions": 50,
  "totalAmount": 45250.50,
  "averageAmount": 905.01,
  "failedTransactions": 3,
  "successfulTransactions": 47,
  "fraudulentTransactions": 2,
  "lowRiskTransactions": 40,
  "mediumRiskTransactions": 6,
  "highRiskTransactions": 3,
  "delayedTransactions": 1,
  "averageFraudScore": 0.18
}
```

### 4. PUT `/api/transactions/{id}/status` - Update Status

**Request:**
```json
{
  "status": "FAILED"
}
```

**Response (200 OK):**
```
Transaction status updated successfully
```

---

## 🐛 Debugging Tips

### Issue: Form Not Validating

**Check:**
```javascript
// In browser console
console.log(validationErrors);
// Should show validation error keys
```

**Solution:**
- Verify input values match regex pattern
- Check browser console for JS errors
- Ensure form fields have proper `name` attributes

### Issue: Analytics Not Updating

**Check:**
```javascript
// Redux DevTools
// Should see action: FETCH_ANALYTICS_SUCCESS
```

**Solution:**
- Check network tab for API response
- Verify token in Authorization header
- Clear Redux cache manually

### Issue: Database Not Saving

**Check:**
```sql
SELECT * FROM transactions 
WHERE created_at >= DATE_SUB(NOW(), INTERVAL 5 MINUTE);
```

**Solution:**
- Check MySQL connection
- Verify user_id foreign key exists
- Review server logs for errors

---

## 📋 Pre-Deployment Checklist

- [ ] Form validation working correctly
- [ ] Error messages display properly
- [ ] Success messages show after creation
- [ ] Analytics update automatically
- [ ] Recent transactions list refreshes
- [ ] All validations pass (frontend & backend)
- [ ] Database records created correctly
- [ ] Fraud score calculated accurately
- [ ] Risk levels assigned properly
- [ ] No console errors
- [ ] Responsive on all screen sizes
- [ ] Performance within benchmarks
- [ ] All API endpoints responding
- [ ] Proper error handling
- [ ] User feedback messages clear

---

**Last Updated:** 2024  
**Version:** 1.0  
**Status:** Ready for Testing ✅
