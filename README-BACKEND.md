# CAM Investment Management System - Backend Setup

This document provides instructions for setting up the backend API for the CAM Investment Management System.

## Database Setup

### Option 1: Using Supabase (Recommended for MVP)

1. **Create a Supabase Project**
   - Go to https://supabase.com
   - Create a new project
   - Note your project URL and anon key

2. **Run the Database Schema**
   - Go to SQL Editor in Supabase dashboard
   - Copy and paste the contents of `database/schema.sql`
   - Execute the SQL script

3. **Configure Environment Variables**
   - Create a `.env` file in the root directory:
   ```
   VITE_SUPABASE_URL=your_supabase_project_url
   VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
   ```

4. **Supabase Auto-APIs**
   - Supabase automatically generates REST APIs for your tables
   - You can use these directly or create Edge Functions for custom logic
   - Update `src/services/api.js` to use Supabase client if needed

### Option 2: Using Node.js/Express + PostgreSQL

1. **Install Dependencies**
   ```bash
   npm install express pg bcryptjs jsonwebtoken dotenv
   npm install -D nodemon
   ```

2. **Set Up PostgreSQL Database**
   - Install PostgreSQL locally or use a cloud service
   - Create a new database
   - Run the SQL script from `database/schema.sql`

3. **Configure Environment Variables**
   - Create a `.env` file:
   ```
   DATABASE_URL=postgresql://user:password@localhost:5432/cam_db
   JWT_SECRET=your-secret-key-here
   PORT=3000

   # Optional: M-Pesa Daraja STK Push / Till fallback
   MPESA_ENVIRONMENT=sandbox
   MPESA_CONSUMER_KEY=your-daraja-consumer-key
   MPESA_CONSUMER_SECRET=your-daraja-consumer-secret
   MPESA_BUSINESS_SHORTCODE=your-lipa-na-mpesa-online-business-shortcode
   MPESA_SHORTCODE=your-lipa-na-mpesa-online-business-shortcode
   MPESA_TILL_NUMBER=your-paybill-or-buy-goods-number
   MPESA_PASSKEY=your-lipa-na-mpesa-online-passkey
   MPESA_CALLBACK_URL=https://your-domain.com/api/payments/mpesa/callback
   MPESA_TRANSACTION_TYPE=CustomerPayBillOnline
   MPESA_ACCOUNT_REFERENCE=name
   ```

   Run the M-Pesa payment tracking migration after the base migrations:
   ```bash
   node backend/run-mpesa-migration.js
   ```

   If Daraja STK values are not configured, the website still creates a CISL payment reference and shows manual PayBill/Till payment instructions for admin review. Admins can refresh STK status from Payment Management, approve verified M-Pesa references, or reject failed/unverified payments.

4. **Set Up Express Server**
   - Use `backend/api-example.js` as a reference
   - Create a `server.js` file:
   ```javascript
   const express = require('express');
   const cors = require('cors');
   const apiRoutes = require('./backend/api-example');
   
   const app = express();
   app.use(cors());
   app.use(express.json());
   app.use('/api', apiRoutes);
   
   const PORT = process.env.PORT || 3000;
   app.listen(PORT, () => {
     console.log(`Server running on port ${PORT}`);
   });
   ```

5. **Update Frontend API Base URL**
   - In `src/services/api.js`, set:
   ```javascript
   const API_BASE_URL = 'http://localhost:3000/api';
   ```

## M-Pesa Integration

### Setting Up M-Pesa API

1. **Register for M-Pesa Developer Account**
   - Go to https://developer.safaricom.co.ke
   - Create an account and app
   - Get your Consumer Key and Consumer Secret

2. **Configure M-Pesa Credentials**
   - Add to your `.env`:
   ```
   MPESA_CONSUMER_KEY=your_consumer_key
   MPESA_CONSUMER_SECRET=your_consumer_secret
   MPESA_SHORTCODE=your_shortcode
   MPESA_PASSKEY=your_passkey
   MPESA_CALLBACK_URL=https://your-domain.com/api/payments/mpesa/callback
   ```

3. **Implement STK Push**
   - Use the M-Pesa Daraja API for STK Push
   - Update the `/payments/mpesa` endpoint in `backend/api-example.js`
   - Handle the callback webhook at `/payments/mpesa/callback`

### M-Pesa Integration Libraries

For Node.js, you can use:
- `mpesa-node` package
- Or implement directly using the M-Pesa Daraja API

Example:
```javascript
const axios = require('axios');

async function initiateSTKPush(phoneNumber, amount, callbackUrl) {
  // Get access token
  const tokenResponse = await axios.get('https://sandbox.safaricom.co.ke/oauth/v1/generate?grant_type=client_credentials', {
    auth: {
      username: process.env.MPESA_CONSUMER_KEY,
      password: process.env.MPESA_CONSUMER_SECRET
    }
  });
  
  const accessToken = tokenResponse.data.access_token;
  
  // Initiate STK Push
  const stkResponse = await axios.post(
    'https://sandbox.safaricom.co.ke/mpesa/stkpush/v1/processrequest',
    {
      BusinessShortCode: process.env.MPESA_SHORTCODE,
      Password: generatePassword(),
      Timestamp: generateTimestamp(),
      TransactionType: 'CustomerPayBillOnline',
      Amount: amount,
      PartyA: phoneNumber,
      PartyB: process.env.MPESA_SHORTCODE,
      PhoneNumber: phoneNumber,
      CallBackURL: callbackUrl,
      AccountReference: 'CAM Investment',
      TransactionDesc: 'Investment Payment'
    },
    {
      headers: {
        Authorization: `Bearer ${accessToken}`
      }
    }
  );
  
  return stkResponse.data;
}
```

## Authentication

The system uses JWT (JSON Web Tokens) for authentication:

1. **Sign Up**: Creates investor account, returns JWT token
2. **Login**: Validates credentials, returns JWT token
3. **Protected Routes**: Require valid JWT token in Authorization header

## API Endpoints Summary

### Auth
- `POST /api/auth/signup` - Register new investor
- `POST /api/auth/login` - Login investor
- `POST /api/auth/logout` - Logout (client-side token removal)

### Funds
- `GET /api/funds` - Get all funds
- `GET /api/funds/:id` - Get fund by ID

### Investments
- `GET /api/investor/:id/summary` - Get investor portfolio summary
- `GET /api/investor/:id/investments` - Get all investments for investor
- `POST /api/investments` - Create new investment

### Payments
- `POST /api/payments/mpesa` - Initiate M-Pesa payment
- `POST /api/payments/mpesa/callback` - M-Pesa webhook callback
- `GET /api/payments/:id` - Get payment status

### Admin
- `GET /api/admin/investors` - List all investors
- `GET /api/admin/payments` - List all payments
- `GET /api/admin/funds` - List funds with totals
- `POST /api/admin/funds` - Add new fund

## Testing

1. **Test Database Connection**
   ```sql
   SELECT * FROM funds;
   ```

2. **Test API Endpoints**
   - Use Postman or curl to test endpoints
   - Example:
   ```bash
   curl -X POST http://localhost:3000/api/auth/signup \
     -H "Content-Type: application/json" \
     -d '{"first_name":"John","last_name":"Doe","email":"john@example.com","phone_number":"254712345678","password":"password123"}'
   ```

## Deployment

### Supabase
- Already hosted, just configure environment variables

### Node.js/Express
- Deploy to services like:
  - Heroku
  - Railway
  - Render
  - AWS EC2
  - DigitalOcean

- Update `VITE_API_BASE_URL` in frontend to point to your deployed backend

## Security Considerations

1. **Password Hashing**: Always use bcrypt (already implemented)
2. **JWT Secret**: Use a strong, random secret key
3. **HTTPS**: Always use HTTPS in production
4. **CORS**: Configure CORS properly for your frontend domain
5. **Input Validation**: Validate all user inputs
6. **SQL Injection**: Use parameterized queries (already done with $1, $2, etc.)
7. **Rate Limiting**: Implement rate limiting for auth endpoints

## Next Steps

1. Set up your database (Supabase or PostgreSQL)
2. Configure environment variables
3. Implement M-Pesa integration
4. Test all endpoints
5. Deploy backend
6. Update frontend API URLs
7. Test end-to-end flow

