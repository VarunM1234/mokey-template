const mongoose = require('mongoose');

const transactionSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  type: {
    type: String,
    enum: ['income', 'expense'],
    required: true
  },
  amount: {
    type: Number,
    required: true,
    min: 0
  },
  category: {
    type: String,
    required: true,
    enum: [
      // Expense categories
      'groceries', 'food', 'transport', 'entertainment', 'utilities',
      'healthcare', 'education', 'shopping', 'rent', 'insurance',
      'investments', 'loans', 'subscriptions', 'gifts', 'travel',
      'personal-care', 'electronics', 'clothing', 'home-maintenance', 'other',
      // Income categories
      'salary', 'freelance', 'business', 'interest', 'dividends',
      'rental-income', 'refund', 'gift-received', 'bonus', 'other-income'
    ]
  },
  subcategory: {
    type: String,
    default: ''
  },
  description: {
    type: String,
    required: true,
    trim: true
  },
  date: {
    type: Date,
    required: true,
    default: Date.now
  },
  // Payment platform tracking
  paymentMethod: {
    type: String,
    enum: ['cash', 'credit-card', 'debit-card', 'upi', 'phonepe', 'paytm',
           'googlepay', 'bank-transfer', 'netbanking', 'wallet', 'other'],
    default: 'cash'
  },
  // For personal transactions (to/from friends/family)
  transactionWith: {
    name: {
      type: String,
      default: ''
    },
    relation: {
      type: String,
      enum: ['', 'friend', 'family', 'colleague', 'merchant', 'other'],
      default: ''
    },
    phoneNumber: {
      type: String,
      default: ''
    }
  },
  // Location/merchant info
  merchant: {
    type: String,
    default: ''
  },
  location: {
    type: String,
    default: ''
  },
  // Additional metadata
  tags: [{
    type: String,
    trim: true
  }],
  notes: {
    type: String,
    default: ''
  },
  // For recurring transactions
  isRecurring: {
    type: Boolean,
    default: false
  },
  recurringFrequency: {
    type: String,
    enum: ['', 'daily', 'weekly', 'monthly', 'yearly'],
    default: ''
  },
  // Attachments (receipts, bills)
  attachments: [{
    filename: String,
    url: String,
    uploadDate: {
      type: Date,
      default: Date.now
    }
  }],
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Indexes for better query performance
transactionSchema.index({ userId: 1, date: -1 });
transactionSchema.index({ userId: 1, category: 1 });
transactionSchema.index({ userId: 1, type: 1 });

// Update timestamp on save
transactionSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

module.exports = mongoose.model('Transaction', transactionSchema);
