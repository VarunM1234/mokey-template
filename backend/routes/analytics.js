const express = require('express');
const router = express.Router();
const Transaction = require('../models/Transaction');
const auth = require('../middleware/auth');

// @route   GET /api/analytics/summary
// @desc    Get financial summary
// @access  Private
router.get('/summary', auth, async (req, res) => {
  try {
    const { startDate, endDate } = req.query;

    // Default to current month if no dates provided
    const start = startDate ? new Date(startDate) : new Date(new Date().getFullYear(), new Date().getMonth(), 1);
    const end = endDate ? new Date(endDate) : new Date();

    // Get all transactions in date range
    const transactions = await Transaction.find({
      userId: req.userId,
      date: { $gte: start, $lte: end }
    });

    // Calculate totals
    let totalIncome = 0;
    let totalExpenses = 0;

    transactions.forEach(transaction => {
      if (transaction.type === 'income') {
        totalIncome += transaction.amount;
      } else {
        totalExpenses += transaction.amount;
      }
    });

    const balance = totalIncome - totalExpenses;
    const savings = balance > 0 ? balance : 0;

    res.json({
      success: true,
      summary: {
        income: totalIncome,
        expenses: totalExpenses,
        balance,
        savings,
        transactionCount: transactions.length
      },
      period: {
        start,
        end
      }
    });
  } catch (error) {
    console.error('Get summary error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   GET /api/analytics/category-breakdown
// @desc    Get spending by category
// @access  Private
router.get('/category-breakdown', auth, async (req, res) => {
  try {
    const { startDate, endDate, type = 'expense' } = req.query;

    const start = startDate ? new Date(startDate) : new Date(new Date().getFullYear(), new Date().getMonth(), 1);
    const end = endDate ? new Date(endDate) : new Date();

    const breakdown = await Transaction.aggregate([
      {
        $match: {
          userId: req.userId,
          type,
          date: { $gte: start, $lte: end }
        }
      },
      {
        $group: {
          _id: '$category',
          total: { $sum: '$amount' },
          count: { $sum: 1 },
          avgAmount: { $avg: '$amount' }
        }
      },
      {
        $sort: { total: -1 }
      }
    ]);

    // Calculate total for percentages
    const total = breakdown.reduce((sum, item) => sum + item.total, 0);

    const result = breakdown.map(item => ({
      category: item._id,
      amount: item.total,
      count: item.count,
      avgAmount: item.avgAmount,
      percentage: total > 0 ? (item.total / total) * 100 : 0
    }));

    res.json({
      success: true,
      breakdown: result,
      total,
      period: { start, end }
    });
  } catch (error) {
    console.error('Category breakdown error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   GET /api/analytics/monthly-trends
// @desc    Get monthly spending trends
// @access  Private
router.get('/monthly-trends', auth, async (req, res) => {
  try {
    const { months = 12 } = req.query;

    const startDate = new Date();
    startDate.setMonth(startDate.getMonth() - parseInt(months));

    const trends = await Transaction.aggregate([
      {
        $match: {
          userId: req.userId,
          date: { $gte: startDate }
        }
      },
      {
        $group: {
          _id: {
            year: { $year: '$date' },
            month: { $month: '$date' },
            type: '$type'
          },
          total: { $sum: '$amount' },
          count: { $sum: 1 }
        }
      },
      {
        $sort: { '_id.year': 1, '_id.month': 1 }
      }
    ]);

    // Format results
    const monthlyData = {};

    trends.forEach(item => {
      const key = `${item._id.year}-${String(item._id.month).padStart(2, '0')}`;

      if (!monthlyData[key]) {
        monthlyData[key] = {
          year: item._id.year,
          month: item._id.month,
          income: 0,
          expenses: 0,
          balance: 0
        };
      }

      if (item._id.type === 'income') {
        monthlyData[key].income = item.total;
      } else {
        monthlyData[key].expenses = item.total;
      }
    });

    // Calculate balance for each month
    Object.keys(monthlyData).forEach(key => {
      monthlyData[key].balance = monthlyData[key].income - monthlyData[key].expenses;
    });

    res.json({
      success: true,
      trends: Object.values(monthlyData).sort((a, b) => {
        if (a.year !== b.year) return a.year - b.year;
        return a.month - b.month;
      })
    });
  } catch (error) {
    console.error('Monthly trends error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   GET /api/analytics/payment-methods
// @desc    Get spending by payment method
// @access  Private
router.get('/payment-methods', auth, async (req, res) => {
  try {
    const { startDate, endDate } = req.query;

    const start = startDate ? new Date(startDate) : new Date(new Date().getFullYear(), new Date().getMonth(), 1);
    const end = endDate ? new Date(endDate) : new Date();

    const breakdown = await Transaction.aggregate([
      {
        $match: {
          userId: req.userId,
          type: 'expense',
          date: { $gte: start, $lte: end }
        }
      },
      {
        $group: {
          _id: '$paymentMethod',
          total: { $sum: '$amount' },
          count: { $sum: 1 }
        }
      },
      {
        $sort: { total: -1 }
      }
    ]);

    const total = breakdown.reduce((sum, item) => sum + item.total, 0);

    const result = breakdown.map(item => ({
      paymentMethod: item._id,
      amount: item.total,
      count: item.count,
      percentage: total > 0 ? (item.total / total) * 100 : 0
    }));

    res.json({
      success: true,
      breakdown: result,
      total,
      period: { start, end }
    });
  } catch (error) {
    console.error('Payment methods error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   GET /api/analytics/top-expenses
// @desc    Get top expenses
// @access  Private
router.get('/top-expenses', auth, async (req, res) => {
  try {
    const { limit = 10, startDate, endDate } = req.query;

    const start = startDate ? new Date(startDate) : new Date(new Date().getFullYear(), new Date().getMonth(), 1);
    const end = endDate ? new Date(endDate) : new Date();

    const topExpenses = await Transaction.find({
      userId: req.userId,
      type: 'expense',
      date: { $gte: start, $lte: end }
    })
      .sort({ amount: -1 })
      .limit(parseInt(limit));

    res.json({
      success: true,
      expenses: topExpenses
    });
  } catch (error) {
    console.error('Top expenses error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   GET /api/analytics/spending-patterns
// @desc    Get spending patterns (day of week, time of day)
// @access  Private
router.get('/spending-patterns', auth, async (req, res) => {
  try {
    const { startDate, endDate } = req.query;

    const start = startDate ? new Date(startDate) : new Date(new Date().getFullYear(), new Date().getMonth(), 1);
    const end = endDate ? new Date(endDate) : new Date();

    // By day of week
    const dayOfWeek = await Transaction.aggregate([
      {
        $match: {
          userId: req.userId,
          type: 'expense',
          date: { $gte: start, $lte: end }
        }
      },
      {
        $group: {
          _id: { $dayOfWeek: '$date' },
          total: { $sum: '$amount' },
          count: { $sum: 1 },
          avgAmount: { $avg: '$amount' }
        }
      },
      {
        $sort: { _id: 1 }
      }
    ]);

    const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

    const dayPattern = dayOfWeek.map(item => ({
      day: dayNames[item._id - 1],
      total: item.total,
      count: item.count,
      avgAmount: item.avgAmount
    }));

    res.json({
      success: true,
      patterns: {
        byDayOfWeek: dayPattern
      }
    });
  } catch (error) {
    console.error('Spending patterns error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   GET /api/analytics/detailed-report
// @desc    Get detailed spending report with all analytics
// @access  Private
router.get('/detailed-report', auth, async (req, res) => {
  try {
    const { startDate, endDate } = req.query;

    const start = startDate ? new Date(startDate) : new Date(new Date().getFullYear(), new Date().getMonth(), 1);
    const end = endDate ? new Date(endDate) : new Date();

    // Get all transactions
    const transactions = await Transaction.find({
      userId: req.userId,
      date: { $gte: start, $lte: end }
    }).sort({ date: -1 });

    // Calculate summary
    let totalIncome = 0;
    let totalExpenses = 0;
    const categoryBreakdown = {};
    const paymentMethodBreakdown = {};
    const dailySpending = {};

    transactions.forEach(transaction => {
      if (transaction.type === 'income') {
        totalIncome += transaction.amount;
      } else {
        totalExpenses += transaction.amount;

        // Category breakdown
        if (!categoryBreakdown[transaction.category]) {
          categoryBreakdown[transaction.category] = 0;
        }
        categoryBreakdown[transaction.category] += transaction.amount;

        // Payment method breakdown
        if (!paymentMethodBreakdown[transaction.paymentMethod]) {
          paymentMethodBreakdown[transaction.paymentMethod] = 0;
        }
        paymentMethodBreakdown[transaction.paymentMethod] += transaction.amount;

        // Daily spending
        const dateKey = transaction.date.toISOString().split('T')[0];
        if (!dailySpending[dateKey]) {
          dailySpending[dateKey] = 0;
        }
        dailySpending[dateKey] += transaction.amount;
      }
    });

    // Find highest spending category
    let highestCategory = null;
    let highestAmount = 0;
    Object.entries(categoryBreakdown).forEach(([category, amount]) => {
      if (amount > highestAmount) {
        highestAmount = amount;
        highestCategory = category;
      }
    });

    // Find highest spending day
    let highestDay = null;
    let highestDayAmount = 0;
    Object.entries(dailySpending).forEach(([day, amount]) => {
      if (amount > highestDayAmount) {
        highestDayAmount = amount;
        highestDay = day;
      }
    });

    res.json({
      success: true,
      report: {
        summary: {
          income: totalIncome,
          expenses: totalExpenses,
          balance: totalIncome - totalExpenses,
          savings: Math.max(0, totalIncome - totalExpenses)
        },
        categoryBreakdown,
        paymentMethodBreakdown,
        insights: {
          highestSpendingCategory: highestCategory,
          highestSpendingCategoryAmount: highestAmount,
          highestSpendingDay: highestDay,
          highestSpendingDayAmount: highestDayAmount,
          avgDailySpending: Object.values(dailySpending).length > 0
            ? totalExpenses / Object.values(dailySpending).length
            : 0
        },
        transactions: transactions.slice(0, 50) // Latest 50 transactions
      },
      period: { start, end }
    });
  } catch (error) {
    console.error('Detailed report error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

module.exports = router;
