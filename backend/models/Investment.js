const mongoose = require('mongoose');

const investmentSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  type: {
    type: String,
    enum: ['stocks', 'mutual-funds', 'sip', 'fixed-deposit', 'gold', 'crypto', 'bonds', 'real-estate', 'other'],
    required: true
  },
  name: {
    type: String,
    required: true,
    trim: true
  },
  // For stocks and mutual funds
  symbol: {
    type: String,
    default: '',
    uppercase: true
  },
  // Investment details
  investmentAmount: {
    type: Number,
    required: true,
    min: 0
  },
  currentValue: {
    type: Number,
    default: 0
  },
  units: {
    type: Number,
    default: 0
  },
  purchasePrice: {
    type: Number,
    default: 0
  },
  currentPrice: {
    type: Number,
    default: 0
  },
  // SIP specific
  isSIP: {
    type: Boolean,
    default: false
  },
  sipAmount: {
    type: Number,
    default: 0
  },
  sipFrequency: {
    type: String,
    enum: ['', 'monthly', 'quarterly', 'yearly'],
    default: ''
  },
  sipStartDate: {
    type: Date
  },
  sipEndDate: {
    type: Date
  },
  // Platform information
  platform: {
    type: String,
    default: '',
    enum: ['', 'zerodha', 'groww', 'upstox', 'angelone', 'icici-direct', 'hdfc-securities', 'paytm-money', 'other']
  },
  // Dates
  purchaseDate: {
    type: Date,
    required: true
  },
  maturityDate: {
    type: Date
  },
  // Returns calculation
  returns: {
    absolute: {
      type: Number,
      default: 0
    },
    percentage: {
      type: Number,
      default: 0
    }
  },
  // Risk profile
  riskLevel: {
    type: String,
    enum: ['low', 'medium', 'high'],
    default: 'medium'
  },
  // Additional info
  notes: {
    type: String,
    default: ''
  },
  isActive: {
    type: Boolean,
    default: true
  },
  lastUpdated: {
    type: Date,
    default: Date.now
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Calculate returns
investmentSchema.methods.calculateReturns = function() {
  if (this.investmentAmount > 0) {
    this.returns.absolute = this.currentValue - this.investmentAmount;
    this.returns.percentage = ((this.currentValue - this.investmentAmount) / this.investmentAmount) * 100;
  }
};

// Update current value
investmentSchema.methods.updateCurrentValue = function(currentPrice) {
  this.currentPrice = currentPrice;
  this.currentValue = this.units * currentPrice;
  this.calculateReturns();
  this.lastUpdated = Date.now();
};

module.exports = mongoose.model('Investment', investmentSchema);
