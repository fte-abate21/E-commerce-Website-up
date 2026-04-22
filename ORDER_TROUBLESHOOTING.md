# Order Processing Troubleshooting Guide

## Common "Failed to Process Order" Errors and Solutions

### 1. Email Verification Required ⚠️ MOST COMMON

**Error Message:**
```
Please verify your email first. We sent you a verification link—open it, then place the order again.
```

**Cause:** The system requires email verification to prevent fake/disposable emails.

**Solution:**
1. Check your email inbox (and spam folder) for verification email
2. Click the verification link in the email
3. Return to the site and place your order again
4. If you didn't receive the email, try again with a different email address

**For Developers - To Disable Email Verification (Testing Only):**
```python
# In backend/app.py, comment out the email verification check:
# if not _is_email_verified(email):
#     ok, msg = _send_verification_link_if_needed(email)
#     if ok:
#         return jsonify({...}), 400
```

---

### 2. Email Service Not Configured

**Error Message:**
```
Could not send verification email: email_service_not_configured
```

**Cause:** SMTP email settings are missing in backend/.env file.

**Solution:**
Create or update `backend/.env` file with your SMTP credentials:

```env
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASSWORD=your-app-password
MAIL_FROM=your-email@gmail.com
SMTP_USE_TLS=true
```

**For Gmail:**
1. Enable 2-factor authentication
2. Generate an App Password: https://myaccount.google.com/apppasswords
3. Use the app password (not your regular password)

**Restart the backend after adding .env:**
```bash
cd backend
python app.py
```

---

### 3. Fake/Disposable Email Blocked

**Error Message:**
```
Please enter a valid, real email address (fake/sample/disposable emails are not allowed).
```

**Cause:** The system blocks common fake/test/disposable email domains.

**Blocked Domains:**
- example.com, test.com, sample.com
- mailinator.com, guerrillamail.com, 10minutemail.com
- tempmail.com, yopmail.com, etc.

**Solution:**
Use a real email address from a legitimate provider (Gmail, Outlook, Yahoo, etc.)

---

### 4. Cart is Empty

**Error Message:**
```
Cart is empty
```

**Cause:** No items in cart when attempting checkout.

**Solution:**
1. Add products to cart before checking out
2. Check if cart items were accidentally cleared
3. Verify backend database connection

**Debug:**
```bash
# Check cart items in database
sqlite3 backend/electronoid.db "SELECT * FROM cart_items;"
```

---

### 5. Payment Validation Errors

**Error Messages:**
```
Valid card number is required (16 digits)
Valid expiry date is required (MM/YY)
Valid CVV is required (3 digits)
Invalid credit card number format
```

**Cause:** Credit card details don't match required format.

**Solution:**
- Card Number: Must be exactly 16 digits (no spaces)
- Expiry Date: Must be MM/YY format (e.g., 12/25)
- CVV: Must be exactly 3 digits
- Cardholder Name: Required field

**Note:** This is a demo system - no real payment processing occurs.

---

### 6. Missing Shipping Address Fields

**Error Message:**
```
Shipping address [field] is required
```

**Required Fields:**
- First Name
- Last Name
- Address
- City
- State/Region
- Country

**Solution:**
Fill in all required shipping address fields before submitting.

---

### 7. Backend Server Not Running

**Error Message:**
```
Cannot connect to server. Please make sure backend is running
```

**Cause:** Flask backend server is not running or not accessible.

**Solution:**
```bash
# Start the backend server
cd backend
python app.py

# Should see:
# Backend URL: http://localhost:5001
```

**Check if running:**
```bash
# Windows
netstat -an | findstr :5001

# Linux/Mac
lsof -i :5001
```

---

### 8. Database Errors

**Error Message:**
```
Database error. Please try again or contact support.
```

**Cause:** SQLite database corruption or connection issues.

**Solution:**
```bash
# Backup existing database
cd backend
copy electronoid.db electronoid.db.backup

# Reinitialize database
del electronoid.db
python app.py
# Database will be recreated automatically
```

---

### 9. Authentication/Password Errors

**Error Message:**
```
Incorrect password
Email and password required
Password must be at least 6 characters
```

**Cause:** Invalid credentials or password too short.

**Solution:**
- For existing users: Enter correct password
- For new users: Password must be at least 6 characters
- Check for typos in email/password

---

### 10. CORS/Network Errors

**Error Message:**
```
Network error. Please check your internet connection
```

**Cause:** CORS issues or network connectivity problems.

**Solution:**
1. Ensure backend is running on http://localhost:5001
2. Check browser console for CORS errors
3. Verify API_BASE_URL in cart.js matches backend URL
4. Clear browser cache and cookies

---

## Quick Diagnostic Checklist

Run through this checklist to diagnose order processing issues:

- [ ] Backend server is running (http://localhost:5001)
- [ ] Database file exists (backend/electronoid.db)
- [ ] Cart has items (check cart page)
- [ ] Email is real (not fake/disposable)
- [ ] Email is verified (check inbox for verification link)
- [ ] SMTP configured in backend/.env (for email verification)
- [ ] All required fields filled in checkout form
- [ ] Payment details valid (if using credit card)
- [ ] Browser console shows no errors (F12 → Console)
- [ ] Network tab shows successful API calls (F12 → Network)

---

## Backend Logs

Check backend console output for detailed error information:

```
🔔 Checkout endpoint called
📦 Checkout data received: {...}
🛒 Cart items found: X
💰 Calculated totals - Subtotal: $X, Total: $X
✅ Order created successfully - ID: X
📧 Order confirmation email sent to user@example.com
```

**Error indicators:**
```
❌ No email provided
❌ Cart is empty
❌ Checkout error: [error details]
⚠️ Email send failed: [reason]
```

---

## Testing Without Email Verification

For development/testing, you can temporarily disable email verification:

**Option 1: Mock verification in database**
```sql
-- Add verified email to database
INSERT INTO email_verifications (email, token, verified_at, created_at)
VALUES ('test@example.com', 'test-token', datetime('now'), datetime('now'));
```

**Option 2: Use pre-verified admin account**
```
Email: admin@electronoid.com
Password: admin123
```

**Option 3: Comment out verification check (not recommended for production)**
See solution #1 above.

---

## Support

If issues persist after trying these solutions:

1. Check backend console logs for detailed error messages
2. Check browser console (F12) for JavaScript errors
3. Verify all environment variables are set correctly
4. Ensure database has proper permissions
5. Try with a different browser or incognito mode

For additional help, provide:
- Full error message
- Backend console output
- Browser console errors
- Steps to reproduce the issue
