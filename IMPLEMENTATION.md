# CAM Investment Management System - Implementation Guide

## Overview

This is a full-stack investment management system built with React (frontend) and PostgreSQL/Supabase (backend). The system allows investors to register, view funds, make investments via M-Pesa, and track their portfolio.

## Project Structure

```
cisl/
├── src/
│   ├── components/
│   │   ├── Dashboard.jsx      # Investor dashboard
│   │   ├── Invest.jsx         # Investment form
│   │   └── AdminPanel.jsx     # Admin management panel
│   ├── assets/
│   │   └── Authpages.jsx      # Login and Register pages
│   ├── services/
│   │   └── api.js             # API service layer
│   ├── config/
│   │   └── supabase.js        # Supabase configuration
│   └── App.jsx                # Main app component
├── database/
│   └── schema.sql             # Database schema
├── backend/
│   └── api-example.js         # Node.js/Express API example
└── README-BACKEND.md          # Backend setup instructions
```

## Features Implemented

### ✅ Frontend Features

1. **Authentication**
   - User registration with validation
   - Login with JWT token storage
   - Logout functionality
   - Protected routes

2. **Investor Dashboard**
   - Portfolio summary (total invested, portfolio value, returns)
   - Fund breakdown by currency
   - Investment history table
   - Navigation to invest page

3. **Investment Management**
   - Fund selection dropdown
   - Investment amount input
   - M-Pesa phone number input
   - Investment submission with payment initiation

4. **Admin Panel**
   - View all investors
   - View all payments with status
   - View funds with total invested
   - Add new funds

5. **Home Page**
   - Marketing content
   - Fund information
   - Navigation to auth pages

### ✅ Backend/Database

1. **Database Schema**
   - Investors table
   - Funds table
   - Investments table
   - Payments table
   - Indexes for performance
   - Triggers for updated_at timestamps

2. **API Endpoints** (Example implementation)
   - Authentication (signup, login)
   - Funds management
   - Investment operations
   - Payment processing
   - Admin operations

## Setup Instructions

### 1. Frontend Setup

```bash
cd cisl
npm install
npm run dev
```

### 2. Backend Setup

Choose one of the following:

#### Option A: Supabase (Recommended for MVP)

1. Create Supabase project at https://supabase.com
2. Run `database/schema.sql` in Supabase SQL Editor
3. Get your project URL and anon key
4. Create `.env` file:
   ```
   VITE_SUPABASE_URL=your_supabase_url
   VITE_SUPABASE_ANON_KEY=your_anon_key
   ```
5. Supabase auto-generates REST APIs - update `src/services/api.js` to use Supabase client if needed

#### Option B: Node.js/Express

1. Install dependencies:
   ```bash
   npm install express pg bcryptjs jsonwebtoken cors dotenv
   ```

2. Set up PostgreSQL database
3. Run `database/schema.sql`
4. Create `.env`:
   ```
   DATABASE_URL=postgresql://user:pass@localhost:5432/cam_db
   JWT_SECRET=your-secret-key
   PORT=3000
   ```

5. Use `backend/api-example.js` as reference
6. Update `VITE_API_BASE_URL` in frontend `.env`

### 3. M-Pesa Integration

1. Register at https://developer.safaricom.co.ke
2. Get Consumer Key, Consumer Secret, Shortcode, Passkey
3. Add to backend `.env`:
   ```
   MPESA_CONSUMER_KEY=your_key
   MPESA_CONSUMER_SECRET=your_secret
   MPESA_SHORTCODE=your_shortcode
   MPESA_PASSKEY=your_passkey
   MPESA_CALLBACK_URL=https://your-domain.com/api/payments/mpesa/callback
   ```

4. Implement STK Push in backend (see `backend/api-example.js`)

## Environment Variables

Create a `.env` file in the `cisl` directory:

```env
# Supabase (if using)
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key

# Backend API (if using custom backend)
VITE_API_BASE_URL=http://localhost:3000/api
```

## Usage Flow

### For Investors

1. **Register/Login**
   - Click "Register" or "Login" on home page
   - Fill in registration form or login credentials
   - Redirected to dashboard after successful auth

2. **View Dashboard**
   - See portfolio summary
   - View fund breakdown
   - Check investment history

3. **Make Investment**
   - Click "Make New Investment" on dashboard
   - Select fund from dropdown
   - Enter investment amount
   - Enter M-Pesa phone number
   - Submit to initiate M-Pesa payment

4. **Complete Payment**
   - Receive M-Pesa STK Push notification
   - Enter M-Pesa PIN
   - Payment confirmed via webhook
   - Investment updated in dashboard

### For Admins

1. **Access Admin Panel**
   - Login as admin user
   - Navigate to admin panel (add route/button)

2. **Manage Funds**
   - View all funds
   - Add new funds with return rates

3. **Monitor System**
   - View all investors
   - View all payments and statuses
   - Track fund performance

## API Integration

The frontend uses the API service layer in `src/services/api.js`. All API calls go through this centralized service.

### Example API Call

```javascript
import { authAPI } from './services/api';

// Login
const response = await authAPI.login(email, password);
// Token automatically stored in localStorage

// Get funds
const funds = await fundsAPI.getAll();

// Create investment
await investmentsAPI.create({
  investorId: user.id,
  fundId: selectedFund.id,
  amount: 10000
});
```

## Testing

### Manual Testing Checklist

- [ ] User registration
- [ ] User login
- [ ] View dashboard (with and without investments)
- [ ] Make investment
- [ ] View investment history
- [ ] Admin: View investors
- [ ] Admin: View payments
- [ ] Admin: Add fund
- [ ] M-Pesa payment flow (requires backend setup)

### API Testing

Use Postman or curl to test endpoints:

```bash
# Signup
curl -X POST http://localhost:3000/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "first_name": "John",
    "last_name": "Doe",
    "email": "john@example.com",
    "phone_number": "254712345678",
    "password": "password123"
  }'

# Login
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "password123"
  }'
```

## Next Steps

1. **Complete M-Pesa Integration**
   - Implement STK Push API calls
   - Set up webhook endpoint
   - Test payment flow

2. **Add Features**
   - Email notifications
   - Investment withdrawal
   - Reports and analytics
   - Multi-currency support

3. **Security Enhancements**
   - Rate limiting
   - Input sanitization
   - CSRF protection
   - Admin role verification

4. **Deployment**
   - Deploy frontend (Vercel, Netlify)
   - Deploy backend (Railway, Render, Heroku)
   - Set up production database
   - Configure production M-Pesa credentials

## Troubleshooting

### Common Issues

1. **API calls failing**
   - Check `VITE_API_BASE_URL` in `.env`
   - Verify backend is running
   - Check CORS configuration

2. **Authentication not working**
   - Verify JWT_SECRET is set
   - Check token storage in localStorage
   - Verify backend auth endpoints

3. **Database connection errors**
   - Verify DATABASE_URL is correct
   - Check PostgreSQL is running
   - Verify database exists

4. **M-Pesa integration issues**
   - Verify credentials are correct
   - Check callback URL is accessible
   - Test with M-Pesa sandbox first

## Support

For issues or questions:
1. Check `README-BACKEND.md` for backend setup
2. Review API example in `backend/api-example.js`
3. Check database schema in `database/schema.sql`

