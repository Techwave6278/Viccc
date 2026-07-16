# Security Implementation Guide

## Overview

This document outlines the comprehensive security measures implemented in the CAM Investment Management System to protect user data and prevent security breaches.

## 🔒 Security Features Implemented

### 1. **Secure Cookie-Based Session Management**

**What Changed:**
- Replaced localStorage token storage with httpOnly cookies
- Tokens are no longer accessible via JavaScript (XSS protection)
- Cookies are marked as `Secure` in production (HTTPS only)
- Cookies use `SameSite=Strict` to prevent CSRF attacks

**Benefits:**
- Prevents XSS attacks from stealing tokens
- Automatic cookie management by browser
- More secure than localStorage

### 2. **Rate Limiting**

**Implementation:**
- **Login:** 5 attempts per 15 minutes per IP
- **Signup:** 3 attempts per hour per IP
- **General API:** 100 requests per 15 minutes per IP

**Benefits:**
- Prevents brute force attacks
- Reduces server load
- Protects against DDoS

### 3. **Password Strength Validation**

**Requirements:**
- Minimum 8 characters
- At least one uppercase letter
- At least one lowercase letter
- At least one number
- At least one special character

**Benefits:**
- Prevents weak passwords
- Reduces risk of password cracking
- Meets industry standards

### 4. **Account Lockout**

**Implementation:**
- Account locked after 5 failed login attempts
- Lock duration: 30 minutes
- Automatic unlock after lock period expires
- Failed attempts tracked per email address

**Benefits:**
- Prevents brute force attacks
- Protects user accounts
- Automatic recovery

### 5. **Input Sanitization & Validation**

**Implemented:**
- Email validation and normalization
- Phone number validation (Kenyan format)
- String sanitization (XSS prevention)
- SQL injection prevention (parameterized queries)

**Benefits:**
- Prevents XSS attacks
- Prevents SQL injection
- Ensures data integrity

### 6. **JWT Token Management**

**Features:**
- Access tokens: 15 minutes expiry
- Refresh tokens: 7 days expiry
- Token rotation on refresh
- Session tracking in database
- Token revocation support

**Benefits:**
- Short-lived access tokens reduce risk
- Automatic token refresh
- Ability to revoke sessions

### 7. **Session Management**

**Features:**
- All sessions stored in database
- Track IP address and user agent
- Last activity tracking
- Automatic cleanup of expired sessions
- Maximum 5 active sessions per user

**Benefits:**
- Full session visibility
- Ability to revoke sessions
- Security monitoring

### 8. **Security Headers**

**Implemented via Helmet.js:**
- Content Security Policy (CSP)
- HTTP Strict Transport Security (HSTS)
- X-Content-Type-Options: nosniff
- X-Frame-Options: DENY
- X-XSS-Protection

**Benefits:**
- Prevents clickjacking
- Prevents MIME type sniffing
- Enforces HTTPS
- XSS protection

### 9. **CORS Configuration**

**Settings:**
- Credentials allowed
- Specific origin whitelist
- Limited HTTP methods
- Limited headers

**Benefits:**
- Prevents unauthorized cross-origin requests
- Maintains security while allowing frontend access

### 10. **Password Hashing**

**Implementation:**
- bcrypt with cost factor 12
- Salt automatically generated
- One-way hashing

**Benefits:**
- Passwords cannot be reversed
- Resistant to rainbow table attacks
- Industry standard

## 📋 Setup Instructions

### 1. Install Security Dependencies

```bash
cd backend
npm install
```

This will install:
- `express-rate-limit` - Rate limiting
- `helmet` - Security headers
- `cookie-parser` - Cookie handling
- `validator` - Input validation
- `express-session` - Session management

### 2. Run Security Database Migration

```bash
cd backend
node run-security-migration.js
```

This creates:
- `sessions` table
- `login_attempts` table
- `failed_login_attempts` table
- Security functions

### 3. Update Environment Variables

Add to `backend/.env`:

```env
JWT_SECRET=your-very-secure-secret-key-change-this
JWT_REFRESH_SECRET=your-very-secure-refresh-secret-key-change-this
NODE_ENV=production  # or development
FRONTEND_URL=https://yourdomain.com  # for CORS
```

**⚠️ IMPORTANT:** 
- Use strong, random secrets in production
- Never commit `.env` file to version control
- Use different secrets for production and development

### 4. Restart Backend Server

```bash
cd backend
npm start
```

## 🔐 Security Best Practices

### For Developers

1. **Never log sensitive data:**
   - Passwords
   - Tokens
   - Credit card numbers

2. **Always validate input:**
   - Use the provided validation functions
   - Sanitize all user input
   - Validate on both client and server

3. **Use parameterized queries:**
   - Never concatenate SQL strings
   - Always use placeholders ($1, $2, etc.)

4. **Keep dependencies updated:**
   ```bash
   npm audit
   npm audit fix
   ```

### For Production Deployment

1. **Use HTTPS:**
   - SSL/TLS certificate required
   - Enables secure cookies
   - Required for HSTS

2. **Set strong secrets:**
   ```bash
   # Generate secure random secrets
   node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
   ```

3. **Enable rate limiting:**
   - Already configured
   - Adjust limits based on traffic

4. **Monitor security:**
   - Check `login_attempts` table regularly
   - Monitor failed login patterns
   - Review session activity

5. **Regular backups:**
   - Backup database regularly
   - Test restore procedures

## 🚨 Security Incident Response

### If a breach is suspected:

1. **Immediately:**
   - Revoke all active sessions
   ```sql
   UPDATE sessions SET is_revoked = TRUE;
   ```

2. **Investigate:**
   - Check `login_attempts` table
   - Review session activity
   - Check for unusual patterns

3. **Notify users:**
   - Force password reset
   - Inform affected users

4. **Prevent further access:**
   - Lock affected accounts
   - Review access logs

## 📊 Security Monitoring

### Check Failed Login Attempts

```sql
SELECT email, COUNT(*) as attempts, MAX(attempted_at) as last_attempt
FROM login_attempts
WHERE success = FALSE
AND attempted_at > NOW() - INTERVAL '24 hours'
GROUP BY email
ORDER BY attempts DESC;
```

### Check Locked Accounts

```sql
SELECT email, locked_until, attempts
FROM failed_login_attempts
WHERE locked_until > NOW();
```

### Check Active Sessions

```sql
SELECT i.email, s.ip_address, s.last_activity, s.created_at
FROM sessions s
JOIN investors i ON s.investor_id = i.id
WHERE s.is_revoked = FALSE
AND s.expires_at > NOW()
ORDER BY s.last_activity DESC;
```

## 🔄 Token Refresh Flow

1. User makes API request
2. Access token expires (15 minutes)
3. Frontend automatically calls `/auth/refresh`
4. Backend validates refresh token
5. New access token issued
6. Request retried with new token

## 🛡️ Protection Against Common Attacks

### XSS (Cross-Site Scripting)
- ✅ Input sanitization
- ✅ httpOnly cookies
- ✅ Content Security Policy
- ✅ XSS filter header

### CSRF (Cross-Site Request Forgery)
- ✅ SameSite cookie attribute
- ✅ CORS configuration
- ✅ Origin validation

### SQL Injection
- ✅ Parameterized queries
- ✅ Input validation
- ✅ No string concatenation

### Brute Force
- ✅ Rate limiting
- ✅ Account lockout
- ✅ Failed attempt tracking

### Session Hijacking
- ✅ httpOnly cookies
- ✅ Secure cookies (HTTPS)
- ✅ Session tracking
- ✅ IP/User-Agent validation

### Man-in-the-Middle
- ✅ HTTPS enforcement (production)
- ✅ HSTS header
- ✅ Secure cookies

## 📝 Testing Security

### Test Rate Limiting

```bash
# Try multiple login attempts quickly
for i in {1..6}; do
  curl -X POST http://localhost:3000/api/auth/login \
    -H "Content-Type: application/json" \
    -d '{"email":"test@example.com","password":"wrong"}'
done
```

### Test Password Validation

Try registering with weak passwords to verify validation.

### Test Account Lockout

Make 5 failed login attempts to trigger lockout.

## 🔗 Additional Resources

- [OWASP Top 10](https://owasp.org/www-project-top-ten/)
- [Express Security Best Practices](https://expressjs.com/en/advanced/best-practice-security.html)
- [JWT Best Practices](https://tools.ietf.org/html/rfc8725)

## 📞 Support

For security concerns or questions:
1. Review this documentation
2. Check backend logs
3. Review database security tables
4. Contact system administrator

---

**Last Updated:** 2025-12-25
**Version:** 1.0

