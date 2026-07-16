# Security Enhancements - Member Numbers & IDOR Protection

## Overview
This document outlines the security enhancements implemented to add unique member numbers for all users and strengthen protection against Insecure Direct Object Reference (IDOR) vulnerabilities.

## 1. Unique Member Numbers

### Implementation
- **Database Schema**: Added `member_number` column to `investors` table
- **Format**: `CISL-XXXXXXXX` (e.g., `CISL-12345678`)
- **Auto-generation**: Unique member numbers are automatically generated for:
  - New users during signup (via database trigger)
  - Existing users without member numbers (via migration script)

### Database Changes
- Added `member_number VARCHAR(20) UNIQUE` column
- Created `generate_member_number()` function
- Created `set_member_number()` trigger for auto-generation
- Migration script: `database/member_number_schema.sql`
- Migration runner: `backend/run-member-number-migration.js`

### API Changes
- Member numbers are included in:
  - Signup response
  - Login response
  - Profile GET response
- Member numbers are **never** used for authentication or authorization

## 2. IDOR Protection Enhancements

### Security Measures Implemented

#### 1. **User Data Access Control**
All endpoints that access user-specific data verify ownership:

- ✅ `GET /investor/:id/summary` - Verifies `req.user.id === investorId`
- ✅ `GET /investor/:id/investments` - Verifies `req.user.id === investorId`
- ✅ `POST /investments` - Verifies `req.user.id === investor_id`
- ✅ `GET /profile` - Uses `req.user.id` (no ID parameter)
- ✅ `PUT /profile` - Uses `req.user.id` (no ID parameter)
- ✅ `GET /withdrawals` - Filters by `req.user.id`
- ✅ `POST /withdrawals` - Uses `req.user.id` for investor_id
- ✅ `GET /transactions` - Filters by `req.user.id`
- ✅ `GET /goals` - Filters by `req.user.id`
- ✅ `DELETE /goals/:id` - Verifies goal ownership
- ✅ `GET /goals/:id/progress` - Verifies goal ownership
- ✅ `GET /referrals` - Uses `req.user.id`

#### 2. **Admin Endpoints**
Admin endpoints require `requireAdmin` middleware:
- ✅ `GET /admin/users` - Admin only
- ✅ `GET /admin/users/:id` - Admin only
- ✅ `PUT /admin/users/:id/role` - Admin only (with super admin checks)
- ✅ `DELETE /admin/users/:id` - Admin only
- ✅ All withdrawal/referral/payment admin endpoints - Admin only

#### 3. **Investment Ownership Verification**
- Investment creation verifies `req.user.id === investor_id`
- Withdrawal requests verify investment ownership before allowing withdrawal

## 3. Cookie Security Enhancements

### Unique Session IDs
- **Implementation**: Each session now has a unique `session_id` (64-character hex string)
- **Storage**: Stored in database `sessions` table and sent as `httpOnly` cookie
- **Verification**: Authentication middleware verifies session ID matches between cookie and database

### Cookie Configuration
```javascript
{
  httpOnly: true,        // Prevents JavaScript access
  secure: isProduction, // HTTPS only in production
  sameSite: 'strict',   // CSRF protection
  maxAge: 7 days        // Session expiration
}
```

### Session Management
- **Access Token**: 15-minute expiration, stored in `access_token` cookie
- **Refresh Token**: 7-day expiration, stored in `refresh_token` cookie
- **Session ID**: Unique identifier, stored in `session_id` cookie
- **Session Tracking**: All sessions tracked in database with:
  - IP address
  - User agent
  - Expiration time
  - Last activity timestamp
  - Revocation status

### Security Features
1. **Session Validation**: Every authenticated request verifies:
   - Token validity
   - Session exists in database
   - Session not revoked
   - Session not expired
   - Session ID matches (if provided)

2. **Session Limits**: Maximum 5 active sessions per user (older sessions auto-revoked)

3. **Session Revocation**: Sessions can be revoked on:
   - Logout
   - Password change
   - Admin action
   - Suspicious activity

## 4. Database Schema Updates

### Sessions Table
```sql
ALTER TABLE sessions 
ADD COLUMN session_id VARCHAR(64) UNIQUE NOT NULL;
```

### Investors Table
```sql
ALTER TABLE investors 
ADD COLUMN member_number VARCHAR(20) UNIQUE;
```

## 5. Migration Scripts

### Member Number Migration
```bash
node backend/run-member-number-migration.js
```
- Adds `member_number` column
- Generates unique numbers for existing users
- Creates trigger for auto-generation

### Session ID Migration
```bash
node backend/add-session-id-column.js
```
- Adds `session_id` column to sessions table
- Generates unique IDs for existing sessions
- Creates unique index

## 6. Security Best Practices

### ✅ Implemented
1. **Never trust client-provided IDs** - Always use `req.user.id` from JWT
2. **Verify ownership** - Check user owns resource before allowing access
3. **Admin-only endpoints** - Require admin role verification
4. **Unique session tracking** - Each session has unique identifier
5. **Secure cookies** - httpOnly, secure, sameSite protection
6. **Session validation** - Multiple layers of session verification
7. **Member numbers** - Unique identifiers that don't expose internal IDs

### ⚠️ Important Notes
- Member numbers are **display-only** - never used for authentication
- Session IDs are **cryptographically random** - 64-character hex strings
- All user-facing endpoints verify ownership
- Admin endpoints require explicit admin role check
- Session validation happens on every authenticated request

## 7. Testing Recommendations

### IDOR Testing
1. Try accessing another user's data by changing ID in URL
2. Verify all endpoints return 403 Forbidden for unauthorized access
3. Test admin endpoints with non-admin users
4. Verify member numbers don't allow unauthorized access

### Session Security Testing
1. Verify session IDs are unique
2. Test session revocation
3. Verify expired sessions are rejected
4. Test cookie security settings
5. Verify session limits work correctly

## 8. Files Modified

### Database
- `database/member_number_schema.sql` - Member number schema
- `database/security_schema.sql` - Updated sessions table

### Backend
- `backend/api-example.js` - Security enhancements, member number support
- `backend/run-member-number-migration.js` - Migration script
- `backend/add-session-id-column.js` - Session ID migration

### Security
- All endpoints reviewed and secured
- Cookie security enhanced
- Session management improved

## Summary

✅ **Member Numbers**: All users now have unique member numbers (CISL-XXXXXXXX)
✅ **IDOR Protection**: All endpoints verify user ownership before allowing access
✅ **Cookie Security**: Unique session IDs, secure cookie configuration
✅ **Session Management**: Enhanced tracking and validation
✅ **Migration Scripts**: Automated migration for existing data

All security enhancements are backward-compatible and don't break existing functionality.

