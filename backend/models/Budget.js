const mongoose = require('mongoose');

const budgetSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  category: {
    type: String,
    required: true
  },
  limit: {
    type: Number,
    required: true,
    min: 0
  },
  spent: {
    type: Number,
    default: 0,
    min: 0
  },
  period: {
    type: String,
    enum: ['daily', 'weekly', 'monthly', 'yearly'],
    default: 'monthly'
  },
  startDate: {
    type: Date,
    required: true
  },
  endDate: {
    type: Date,
    required: true
  },
  alertThreshold: {
    type: Number,
    default: 80,
    min: 0,
    max: 100
  },
  alertSent: {
    type: Boolean,
    default: false
  },
  isActive: {
    type: Boolean,
    default: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Compound index for unique budget per category per period
budgetSchema.index({ userId: 1, category: 1, period: 1, startDate: 1 }, { unique: true });

// Calculate percentage spent
budgetSchema.methods.getPercentageSpent = function() {
  if (this.limit === 0) return 0;
  return (this.spent / this.limit) * 100;
};

// Check if budget exceeded
budgetSchema.methods.isExceeded = function() {
  return this.spent > this.limit;
};

// Check if alert threshold reached
budgetSchema.methods.shouldAlert = function() {
  return !this.alertSent && this.getPercentageSpent() >= this.alertThreshold;
};

module.exports = mongoose.model('Budget', budgetSchema);
