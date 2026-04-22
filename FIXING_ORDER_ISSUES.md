# Fixing "Failed to Process Order" Issues

## Quick Start - Run Diagnostics

First, identify what's causing the order failures:

```bash
cd backend
python diagnose_orders.py
```

This will check:
- ✅ Backend server status
- ✅ Database integrity
- ✅ Email configuration
- ✅ Email verifications
- ✅ Recent orders
- ✅ Cart status

## Quick Fixes

### Option 1: Automated Fix (Recommended)

Run the fix script to apply common solutions:

```bash
cd backend
python fix_orders.py fix-all
```

This will:
- Add a verified test email (test@example.com)
- Create sample .env configuration file

### Option 2: Interactive Fix Menu

```bash
cd backend
python fix_orders.py
```

Choose from menu:
1. Add test email verification
2. Verify all pending emails
3. Clear cart
4. Create sample .env file
5. Run all fixes

### Option 3: Command Line Fixes

```bash
# Add verified email for testing
python fix_orders.py verify-email test@example.com

# Verify all pending emails (testing only)
python fix_orders.py verify-all

# Clear cart
python fix_orders.py clear-cart

# Create sample .env
python fix_orders.py create-env
```

## Common Issues & Solutions

### 1. Email Verification Required (Most Common)

**Problem:** Users must verify email before placing orders

**Quick Fix:**
```bash
cd backend
python fix_orders.py verify-email your@email.com
```

**Proper Solution:**
1. Configure SMTP in backend/.env
2. Users receive verification email
3. Click link to verify
4. Place order

### 2. SMTP Not Configured

**Problem:** Can't send verification emails

**Fix:**
```bash
cd backend
python fix_orders.py create-env
# Edit .env with your SMTP credentials
```

**For Gmail:**
1. Enable 2-factor authentication
2. Generate App Password: https://myaccount.google.com/apppasswords
3. Add to .env:
```env
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your@gmail.com
SMTP_PASSWORD=your-app-password
```

### 3. Cart is Empty

**Problem:** No items in cart when checking out

**Fix:**
1. Add products to cart first
2. Or clear stuck cart:
```bash
cd backend
python fix_orders.py clear-cart
```

### 4. Backend Not Running

**Problem:** Server not accessible

**Fix:**
```bash
cd backend
python app.py
```

Should see:
```
Backend URL: http://localhost:5001
Admin Panel: http://localhost:5001/admin
```

## Testing Orders Without Email Verification

### Method 1: Use Pre-Verified Test Email

```bash
cd backend
python fix_orders.py verify-email test@example.com
```

Now you can place orders with test@example.com (any password for new users)

### Method 2: Use Admin Account

The admin account is pre-verified:
- Email: admin@electronoid.com
- Password: admin123

### Method 3: Disable Verification (Development Only)

Edit `backend/app.py` and comment out verification checks:

```python
# In checkout() and enhanced_order() functions:
# if not _is_email_verified(email):
#     ok, msg = _send_verification_link_if_needed(email)
#     if ok:
#         return jsonify({...}), 400
```

**⚠️ Not recommended for production!**

## Monitoring Orders

### Check Recent Orders

```bash
cd backend
sqlite3 electronoid.db "SELECT id, user_email, total_amount, status, created_at FROM simple_orders ORDER BY created_at DESC LIMIT 10;"
```

### Check Cart Items

```bash
sqlite3 electronoid.db "SELECT * FROM cart_items;"
```

### Check Email Verifications

```bash
sqlite3 electronoid.db "SELECT email, verified_at FROM email_verifications WHERE verified_at IS NOT NULL;"
```

### Watch Backend Logs

When running `python app.py`, watch for:

**Success:**
```
🔔 Checkout endpoint called
📦 Checkout data received: {...}
🛒 Cart items found: 2
💰 Calculated totals - Subtotal: $50, Total: $75
✅ Order created successfully - ID: 1
📧 Order confirmation email sent to user@example.com
```

**Errors:**
```
❌ No email provided
❌ Cart is empty
❌ Checkout error: [details]
⚠️ Email send failed: [reason]
```

## Complete Setup Checklist

For a fully working order system:

- [ ] Backend running: `cd backend && python app.py`
- [ ] Database initialized (happens automatically)
- [ ] SMTP configured in backend/.env
- [ ] Test email verified: `python fix_orders.py verify-email test@example.com`
- [ ] Products in database (seed data loads automatically)
- [ ] Cart has items (add via products page)
- [ ] All required fields filled in checkout form

## Troubleshooting Resources

1. **Diagnostic Tool:** `python diagnose_orders.py`
2. **Fix Tool:** `python fix_orders.py`
3. **Detailed Guide:** See `ORDER_TROUBLESHOOTING.md`
4. **Backend Logs:** Watch console output when running `python app.py`
5. **Browser Console:** Press F12 → Console tab for frontend errors

## Getting Help

If issues persist:

1. Run diagnostics: `python diagnose_orders.py`
2. Check backend console for error messages
3. Check browser console (F12) for JavaScript errors
4. Review `ORDER_TROUBLESHOOTING.md` for detailed solutions
5. Verify all environment variables are set correctly

## Production Deployment

For production environments:

1. **Always use real SMTP credentials**
2. **Never disable email verification**
3. **Use strong SECRET_KEY in .env**
4. **Enable HTTPS (SESSION_COOKIE_SECURE=True)**
5. **Use production database (PostgreSQL/MySQL)**
6. **Set up proper error monitoring**
7. **Configure rate limiting**
8. **Add payment gateway integration**

## Quick Reference Commands

```bash
# Diagnose issues
cd backend && python diagnose_orders.py

# Fix common issues
cd backend && python fix_orders.py fix-all

# Start backend
cd backend && python app.py

# Add verified test email
cd backend && python fix_orders.py verify-email test@example.com

# Check database
cd backend && sqlite3 electronoid.db

# View recent orders
sqlite3 electronoid.db "SELECT * FROM simple_orders ORDER BY created_at DESC LIMIT 5;"

# Clear cart
cd backend && python fix_orders.py clear-cart
```
