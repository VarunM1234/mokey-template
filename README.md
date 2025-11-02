# Finance Tracker - Daily Expense Analytics

A comprehensive financial analytics platform for tracking daily expenses, managing budgets, monitoring investments, and analyzing spending patterns with live market data integration.

## Features

### 🔐 Security & Authentication
- JWT-based authentication with bcrypt password hashing
- **Two-Factor Authentication (2FA)** using TOTP (Google Authenticator)
- Account lockout after failed login attempts
- Rate limiting on authentication endpoints
- Helmet.js for security headers
- Input validation and sanitization

### 💰 Financial Management
- **Transaction Tracking**: Track income and expenses with detailed categorization
- **Budget Management**: Set budgets with alerts and limits
- **Payment Methods**: Track payments via PhonePe, Paytm, UPI, and other platforms
- **Personal Transactions**: Track money sent to friends, family, and merchants
- **Currency**: All amounts displayed in INR (₹)

### 📊 Analytics & Reports
- Real-time financial dashboard
- Monthly spending trends with charts
- Category-wise expense breakdown (groceries, food, transport, etc.)
- Payment method analysis
- Top expenses tracking
- Spending patterns by day of week
- Detailed financial reports
- **Export**: CSV and PDF export functionality

### 📈 Investment Tracking
- **SIP Tracking**: Track systematic investment plans
- **Portfolio Management**: Track stocks, mutual funds, bonds, gold, crypto
- **Live Market Data**: Integration with Alpha Vantage API for real-time stock prices (NSE/BSE)
- **Investment Comparison**: Compare investments across platforms (Zerodha, Groww, Upstox, etc.)
- Returns calculation and portfolio analysis

### 🎨 User Interface
- Modern purple-themed responsive design
- Beautiful charts and visualizations (Chart.js)
- Mobile-friendly interface
- Real-time updates
- Budget alerts and notifications

## Tech Stack

### Backend
- **Node.js** with Express.js
- **MongoDB** with Mongoose
- **JWT** for authentication
- **bcryptjs** for password hashing
- **speakeasy** for 2FA
- **helmet** for security
- **express-rate-limit** for rate limiting
- **axios** for external API calls
- **pdfkit** and **json2csv** for exports

### Frontend
- **React** 18
- **styled-components** for styling
- **Chart.js** & **react-chartjs-2** for charts
- **react-router-dom** for routing
- **axios** for API calls
- **react-toastify** for notifications
- **react-icons** for icons

## Installation & Setup

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (local or Atlas)
- npm or yarn

### Backend Setup

1. Navigate to backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Create `.env` file:
```bash
cp .env.example .env
```

4. Configure environment variables in `.env`:
```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/finance-tracker
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
ALPHA_VANTAGE_API_KEY=your-alpha-vantage-api-key
FRONTEND_URL=http://localhost:3000
```

5. Start MongoDB (if running locally):
```bash
mongod
```

6. Start the backend server:
```bash
npm start
# or for development with nodemon
npm run dev
```

The backend will run on `http://localhost:5000`

### Frontend Setup

1. Navigate to frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Create `.env` file:
```bash
cp .env.example .env
```

4. Configure environment variables in `.env`:
```env
REACT_APP_API_URL=http://localhost:5000/api
```

5. Start the frontend:
```bash
npm start
```

The frontend will run on `http://localhost:3000`

## Quick Start Guide

### 1. Get Alpha Vantage API Key (Free)
Visit https://www.alphavantage.co/support/#api-key to get your free API key for stock market data.

### 2. Setup MongoDB
Either install MongoDB locally or use MongoDB Atlas (cloud).

### 3. Run the Application
```bash
# Terminal 1 - Backend
cd backend
npm install
cp .env.example .env
# Edit .env with your settings
npm start

# Terminal 2 - Frontend
cd frontend
npm install
cp .env.example .env
npm start
```

### 4. Register & Start Tracking
1. Open http://localhost:3000
2. Register a new account
3. Enable 2FA for security (recommended)
4. Start adding transactions and tracking expenses!

## Key Features Walkthrough

### Dashboard
- View income, expenses, balance, and savings in INR
- See monthly trends with interactive charts
- Category-wise spending breakdown
- Budget alerts and warnings
- Investment portfolio summary

### Transactions
- Add income/expense transactions
- Categorize (groceries, food, transport, etc.)
- Track payment methods (PhonePe, Paytm, UPI)
- Add merchant and location details
- Tag transactions for personal/friends/family

### Budgets
- Set monthly/weekly/daily budgets per category
- Get alerts at 80% threshold (customizable)
- Track spending against budget
- Visual progress bars

### Investments
- Track stocks, mutual funds, SIP, gold, crypto
- Live market prices from Alpha Vantage API
- Calculate returns automatically
- Compare across platforms (Zerodha, Groww, etc.)
- Portfolio diversification view

### Analytics
- Detailed spending reports
- Monthly trends
- Payment method analysis
- Top expenses
- Export to CSV/PDF

## Security Features

1. **Password Protection**: bcrypt hashing with salt rounds
2. **2FA**: TOTP-based (works with Google Authenticator)
3. **Account Lockout**: 5 failed attempts = 2-hour lock
4. **Rate Limiting**: 100 requests per 15 minutes
5. **JWT Tokens**: 7-day expiry
6. **Helmet.js**: Security headers
7. **Input Validation**: All inputs sanitized
8. **CORS**: Restricted to frontend URL

## API Endpoints Summary

### Auth
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login
- `GET /api/auth/me` - Get current user
- `POST /api/auth/2fa/setup` - Setup 2FA
- `POST /api/auth/2fa/verify` - Verify 2FA

### Transactions
- `GET /api/transactions` - Get all transactions
- `POST /api/transactions` - Create transaction
- `PUT /api/transactions/:id` - Update transaction
- `DELETE /api/transactions/:id` - Delete transaction

### Analytics
- `GET /api/analytics/summary` - Financial summary
- `GET /api/analytics/category-breakdown` - Category breakdown
- `GET /api/analytics/monthly-trends` - Monthly trends
- `GET /api/analytics/detailed-report` - Detailed report

### Budgets
- `GET /api/budgets` - Get all budgets
- `POST /api/budgets` - Create budget
- `GET /api/budgets/alerts` - Get budget alerts

### Investments
- `GET /api/investments` - Get all investments
- `POST /api/investments` - Create investment
- `GET /api/investments/portfolio` - Portfolio summary
- `GET /api/investments/market/stocks/:symbol` - Live stock price
- `GET /api/investments/comparison` - Platform comparison

### Export
- `GET /api/export/transactions/csv` - Export to CSV
- `GET /api/export/transactions/pdf` - Export to PDF
- `GET /api/export/report/pdf` - Detailed report PDF

## Troubleshooting

### MongoDB Connection Error
Ensure MongoDB is running or check your connection string in `.env`

### CORS Error
Verify `FRONTEND_URL` in backend `.env` matches your frontend URL

### 2FA Issues
Sync your device time - 2FA uses time-based codes

### API Rate Limits
Free Alpha Vantage tier: 5 calls/minute, 500/day

## Project Structure

```
finance-tracker/
├── backend/
│   ├── models/          # MongoDB schemas
│   ├── routes/          # API endpoints
│   ├── middleware/      # Auth middleware
│   ├── server.js        # Express server
│   └── package.json
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/  # React components
│   │   ├── pages/       # Pages
│   │   ├── context/     # Auth context
│   │   ├── services/    # API service
│   │   ├── styles/      # Global styles
│   │   └── App.js
│   └── package.json
└── README.md
```

## Future Enhancements

- Email notifications
- Recurring transactions
- Bill reminders
- Multi-currency support
- Dark mode
- Mobile app
- AI insights
- Bank integration

## License

MIT License

## Support

For issues:
1. Check troubleshooting section
2. Review API documentation
3. Verify environment variables
4. Check browser console

---

**Built with ❤️ for better financial management**