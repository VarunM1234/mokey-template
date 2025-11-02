# Finance Tracker - Quick Setup Guide

This guide will help you get the Finance Tracker application up and running quickly.

## What You've Built

A comprehensive daily expense analytics website with:
- ✅ User authentication with **Two-Factor Authentication (2FA)**
- ✅ Transaction tracking with **INR currency**
- ✅ **Budget management** with alerts
- ✅ **Investment tracking** (SIP, stocks, mutual funds)
- ✅ **Live stock market data** (Alpha Vantage API)
- ✅ Detailed **analytics and graphs** (spending by category, monthly trends)
- ✅ **Payment platform tracking** (PhonePe, Paytm, UPI)
- ✅ **Export to CSV/PDF**
- ✅ Purple-themed modern UI
- ✅ **Security features** (rate limiting, account lockout, encryption)

## Prerequisites

Before starting, make sure you have:

1. **Node.js** (v14 or higher) - [Download](https://nodejs.org/)
2. **MongoDB** - Choose one:
   - [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) (Free cloud database - Recommended for beginners)
   - [MongoDB Community](https://www.mongodb.com/try/download/community) (Local installation)
3. **Alpha Vantage API Key** (Free) - [Get it here](https://www.alphavantage.co/support/#api-key)

## Step-by-Step Setup

### Step 1: Get Alpha Vantage API Key

1. Visit https://www.alphavantage.co/support/#api-key
2. Enter your email
3. You'll receive an API key instantly (e.g., `ABC123XYZ`)
4. Keep this key handy - you'll need it in Step 4

### Step 2: Setup MongoDB

**Option A: MongoDB Atlas (Cloud - Recommended)**

1. Go to https://www.mongodb.com/cloud/atlas
2. Sign up for free account
3. Create a new cluster (Free tier M0)
4. Click "Connect" → "Connect your application"
5. Copy the connection string (looks like: `mongodb+srv://username:password@cluster.mongodb.net/`)
6. Replace `<password>` with your database password
7. Add `/finance-tracker` at the end: `mongodb+srv://username:password@cluster.mongodb.net/finance-tracker`

**Option B: Local MongoDB**

1. Download and install MongoDB Community
2. Start MongoDB: `mongod`
3. Your connection string will be: `mongodb://localhost:27017/finance-tracker`

### Step 3: Setup Backend

Open a terminal and run:

```bash
# Navigate to backend folder
cd backend

# Install dependencies
npm install

# Create environment file
cp .env.example .env
```

### Step 4: Configure Backend Environment

Edit `backend/.env` file:

```env
PORT=5000
NODE_ENV=development

# Use your MongoDB connection string from Step 2
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/finance-tracker

# Generate a random secret (or use any long random string)
JWT_SECRET=your-super-secret-jwt-key-min-32-characters-long

# Your Alpha Vantage API key from Step 1
ALPHA_VANTAGE_API_KEY=ABC123XYZ

# Frontend URL (keep this as is for local development)
FRONTEND_URL=http://localhost:3000
```

**Important:** Replace the placeholder values with your actual:
- MongoDB connection string
- Alpha Vantage API key
- A strong JWT secret (at least 32 characters)

### Step 5: Start Backend Server

```bash
# In the backend folder
npm start
```

You should see:
```
MongoDB connected successfully
Server running on port 5000
Environment: development
```

**Keep this terminal open!**

### Step 6: Setup Frontend

Open a **NEW terminal** (keep backend running) and run:

```bash
# Navigate to frontend folder
cd frontend

# Install dependencies
npm install

# Create environment file
cp .env.example .env
```

### Step 7: Configure Frontend Environment

Edit `frontend/.env` file:

```env
REACT_APP_API_URL=http://localhost:5000/api
```

(This should already be correct for local development)

### Step 8: Start Frontend

```bash
# In the frontend folder
npm start
```

The application will automatically open in your browser at `http://localhost:3000`

## First Time Usage

### 1. Register Your Account

1. Click "Sign Up"
2. Enter:
   - Username (min 3 characters)
   - Email address
   - Password (min 6 characters)
   - Full Name (optional)
3. Click "Sign Up"
4. You'll be automatically logged in

### 2. Enable Two-Factor Authentication (Recommended)

1. Go to Settings → Security
2. Click "Enable 2FA"
3. Download Google Authenticator app on your phone:
   - [iOS](https://apps.apple.com/app/google-authenticator/id388497605)
   - [Android](https://play.google.com/store/apps/details?id=com.google.android.apps.authenticator2)
4. Scan the QR code with the app
5. Enter the 6-digit code to verify
6. Save your backup codes!

### 3. Add Your First Transaction

1. Navigate to "Transactions"
2. Click "Add Transaction"
3. Fill in:
   - Type: Income or Expense
   - Amount: e.g., 500
   - Category: e.g., "groceries"
   - Description: e.g., "Weekly shopping"
   - Date: Select date
   - Payment Method: e.g., "phonepe"
   - Merchant: e.g., "BigBazaar" (optional)
4. Click "Save"

### 4. Set Up Budgets

1. Go to "Budgets"
2. Click "Create Budget"
3. Select:
   - Category: e.g., "groceries"
   - Limit: e.g., ₹10,000
   - Period: "monthly"
   - Alert Threshold: 80%
4. Click "Save"

You'll now get alerts when you reach 80% of your budget!

### 5. Track Investments

1. Navigate to "Investments"
2. Click "Add Investment"
3. Fill in:
   - Type: e.g., "stocks"
   - Name: e.g., "Reliance Industries"
   - Symbol: e.g., "RELIANCE.BSE" (for Indian stocks)
   - Investment Amount: e.g., ₹50,000
   - Units: e.g., 20
   - Purchase Price: e.g., ₹2,500
   - Purchase Date: Select date
   - Platform: e.g., "zerodha"
4. Click "Save"

The app will automatically fetch live prices from the stock market!

### 6. View Analytics

Go to the Dashboard to see:
- Total Income, Expenses, Balance, Savings
- Monthly Trends (Line Chart)
- Category Breakdown (Pie Chart)
- Top Spending Categories
- Budget Alerts
- Investment Portfolio Summary

### 7. Export Reports

1. Go to "Reports"
2. Select date range
3. Click "Export to CSV" or "Export to PDF"
4. Your report will download automatically

## Features Overview

### Transaction Categories

**Expense Categories:**
- groceries, food, transport, entertainment
- utilities, healthcare, education, shopping
- rent, insurance, investments, loans
- subscriptions, gifts, travel, personal-care
- electronics, clothing, home-maintenance, other

**Income Categories:**
- salary, freelance, business, interest
- dividends, rental-income, refund
- gift-received, bonus, other-income

### Payment Methods
- cash, credit-card, debit-card
- **upi, phonepe, paytm, googlepay**
- bank-transfer, netbanking, wallet, other

### Investment Types
- stocks, mutual-funds, sip
- fixed-deposit, gold, crypto
- bonds, real-estate, other

### Supported Investment Platforms
- **Zerodha, Groww, Upstox**
- Angel One, ICICI Direct
- HDFC Securities, Paytm Money
- Other

## Testing the Application

### Test Live Stock Prices

1. Go to Investments
2. Add a stock (e.g., symbol: "RELIANCE.BSE")
3. Click "Update Price" to fetch live data
4. The app will show current price, change, volume, etc.

Note: Free Alpha Vantage tier limits:
- 5 API calls per minute
- 500 API calls per day

### Test Budget Alerts

1. Create a budget for "food" with ₹1,000 limit
2. Add expenses in "food" category totaling ₹850+
3. You'll see a warning alert on the dashboard (80% threshold)
4. Add more to exceed ₹1,000
5. Alert will turn red showing "Budget Exceeded"

### Test 2FA Login

1. Enable 2FA as described above
2. Logout
3. Try to login
4. You'll be prompted for 6-digit code
5. Open Google Authenticator app
6. Enter the code
7. You'll be logged in

## Troubleshooting

### Backend won't start

**Error:** `MongoDB connection error`
- Check your `MONGODB_URI` in backend/.env
- Make sure MongoDB is running (if local)
- Verify MongoDB Atlas connection string is correct

**Error:** `Port 5000 already in use`
- Change `PORT=5001` in backend/.env
- Update frontend/.env to `REACT_APP_API_URL=http://localhost:5001/api`

### Frontend won't load

**Error:** `Cannot connect to backend`
- Make sure backend is running on port 5000
- Check `REACT_APP_API_URL` in frontend/.env
- Open http://localhost:5000/api/health in browser to verify backend is up

### Stock prices not loading

**Error:** `API key not configured` or `Stock symbol not found`
- Verify `ALPHA_VANTAGE_API_KEY` in backend/.env
- Check you're using correct stock symbol (e.g., RELIANCE.BSE for Indian stocks)
- You might have hit API rate limits (5 calls/minute on free tier)
- Wait a minute and try again

### 2FA code not working

**Error:** `Invalid verification code`
- Make sure your phone/computer time is synchronized
- 2FA uses time-based codes - time must be accurate
- Try generating a new code (refreshes every 30 seconds)

### Can't see charts

**Error:** Charts not displaying
- Clear browser cache
- Check browser console for errors (F12)
- Make sure Chart.js is installed: `cd frontend && npm install chart.js react-chartjs-2`

## Security Recommendations

1. ✅ **Enable 2FA** - Adds extra security layer
2. ✅ **Use Strong Password** - Min 12 characters, mix of letters, numbers, symbols
3. ✅ **Keep JWT_SECRET Private** - Never share or commit to Git
4. ✅ **Regular Backups** - Export your data regularly
5. ✅ **HTTPS in Production** - Use SSL certificates when deploying
6. ✅ **Update Dependencies** - Run `npm update` periodically

## Next Steps

Now that your app is running:

1. **Add historical transactions** to see meaningful analytics
2. **Set up budgets** for all categories you spend on
3. **Track investments** to monitor your portfolio
4. **Check analytics** daily to understand spending patterns
5. **Export reports** monthly for record-keeping

## Advanced Configuration

### Change Currency from INR

Edit `backend/models/User.js`, line 33:
```javascript
currency: {
  type: String,
  default: 'USD'  // Change 'INR' to any currency code
},
```

### Customize Budget Alert Threshold

Default is 80%. Edit `backend/models/Budget.js`, line 40:
```javascript
alertThreshold: {
  type: Number,
  default: 90,  // Change from 80 to any percentage
  min: 0,
  max: 100
},
```

### Add More Transaction Categories

Edit `backend/models/Transaction.js`, lines 24-36 to add your custom categories.

## Getting Help

If you encounter issues:

1. Check this guide's troubleshooting section
2. Review the main README.md
3. Check browser console (F12) for errors
4. Check backend terminal for errors
5. Verify all environment variables are set correctly

## Production Deployment

For deploying to production:

1. Use strong, unique JWT_SECRET
2. Enable HTTPS
3. Use production MongoDB (Atlas recommended)
4. Set NODE_ENV=production
5. Build frontend: `npm run build`
6. Consider using services like:
   - Backend: Heroku, Railway, DigitalOcean
   - Frontend: Vercel, Netlify
   - Database: MongoDB Atlas

## Enjoy Your Finance Tracker!

You now have a fully functional, secure, feature-rich finance tracking application with:
- ✅ Real-time expense tracking
- ✅ Budget management
- ✅ Investment portfolio tracking
- ✅ Live market data
- ✅ Beautiful analytics
- ✅ Export capabilities
- ✅ Bank-grade security

Happy tracking! 📊💰🚀
