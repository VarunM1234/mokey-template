const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const Budget = require('../models/Budget');
const Transaction = require('../models/Transaction');
const auth = require('../middleware/auth');

// @route   GET /api/budgets
// @desc    Get all budgets for user
// @access  Private
router.get('/', auth, async (req, res) => {
  try {
    const { period, isActive } = req.query;

    const query = { userId: req.userId };

    if (period) query.period = period;
    if (isActive !== undefined) query.isActive = isActive === 'true';

    const budgets = await Budget.find(query).sort({ category: 1 });

    // Add percentage and status for each budget
    const budgetsWithStatus = budgets.map(budget => ({
      ...budget.toObject(),
      percentageSpent: budget.getPercentageSpent(),
      isExceeded: budget.isExceeded(),
      remaining: budget.limit - budget.spent
    }));

    res.json({
      success: true,
      budgets: budgetsWithStatus
    });
  } catch (error) {
    console.error('Get budgets error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   POST /api/budgets
// @desc    Create new budget
// @access  Private
router.post('/', auth, [
  body('category').notEmpty().withMessage('Category is required'),
  body('limit').isFloat({ min: 0 }).withMessage('Limit must be a positive number'),
  body('period').isIn(['daily', 'weekly', 'monthly', 'yearly']).withMessage('Invalid period')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array()
      });
    }

    const { category, limit, period, alertThreshold } = req.body;

    // Calculate start and end dates based on period
    const now = new Date();
    let startDate, endDate;

    switch (period) {
      case 'daily':
        startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        endDate = new Date(startDate);
        endDate.setDate(endDate.getDate() + 1);
        break;
      case 'weekly':
        const dayOfWeek = now.getDay();
        startDate = new Date(now);
        startDate.setDate(now.getDate() - dayOfWeek);
        startDate.setHours(0, 0, 0, 0);
        endDate = new Date(startDate);
        endDate.setDate(endDate.getDate() + 7);
        break;
      case 'monthly':
        startDate = new Date(now.getFullYear(), now.getMonth(), 1);
        endDate = new Date(now.getFullYear(), now.getMonth() + 1, 0);
        break;
      case 'yearly':
        startDate = new Date(now.getFullYear(), 0, 1);
        endDate = new Date(now.getFullYear(), 11, 31);
        break;
    }

    // Calculate current spending for this category in the period
    const spent = await Transaction.aggregate([
      {
        $match: {
          userId: req.userId,
          category,
          type: 'expense',
          date: { $gte: startDate, $lte: endDate }
        }
      },
      {
        $group: {
          _id: null,
          total: { $sum: '$amount' }
        }
      }
    ]);

    const budget = new Budget({
      userId: req.userId,
      category,
      limit,
      spent: spent.length > 0 ? spent[0].total : 0,
      period,
      startDate,
      endDate,
      alertThreshold: alertThreshold || 80
    });

    await budget.save();

    res.status(201).json({
      success: true,
      message: 'Budget created successfully',
      budget: {
        ...budget.toObject(),
        percentageSpent: budget.getPercentageSpent(),
        isExceeded: budget.isExceeded(),
        remaining: budget.limit - budget.spent
      }
    });
  } catch (error) {
    console.error('Create budget error:', error);
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: 'Budget already exists for this category and period'
      });
    }
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   PUT /api/budgets/:id
// @desc    Update budget
// @access  Private
router.put('/:id', auth, async (req, res) => {
  try {
    const budget = await Budget.findOne({
      _id: req.params.id,
      userId: req.userId
    });

    if (!budget) {
      return res.status(404).json({
        success: false,
        message: 'Budget not found'
      });
    }

    const { limit, alertThreshold, isActive } = req.body;

    if (limit !== undefined) budget.limit = limit;
    if (alertThreshold !== undefined) budget.alertThreshold = alertThreshold;
    if (isActive !== undefined) budget.isActive = isActive;

    budget.updatedAt = Date.now();
    await budget.save();

    res.json({
      success: true,
      message: 'Budget updated successfully',
      budget: {
        ...budget.toObject(),
        percentageSpent: budget.getPercentageSpent(),
        isExceeded: budget.isExceeded(),
        remaining: budget.limit - budget.spent
      }
    });
  } catch (error) {
    console.error('Update budget error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   DELETE /api/budgets/:id
// @desc    Delete budget
// @access  Private
router.delete('/:id', auth, async (req, res) => {
  try {
    const budget = await Budget.findOne({
      _id: req.params.id,
      userId: req.userId
    });

    if (!budget) {
      return res.status(404).json({
        success: false,
        message: 'Budget not found'
      });
    }

    await Budget.deleteOne({ _id: req.params.id });

    res.json({
      success: true,
      message: 'Budget deleted successfully'
    });
  } catch (error) {
    console.error('Delete budget error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   GET /api/budgets/alerts
// @desc    Get budget alerts
// @access  Private
router.get('/alerts', auth, async (req, res) => {
  try {
    const budgets = await Budget.find({
      userId: req.userId,
      isActive: true
    });

    const alerts = budgets
      .filter(budget => {
        const percentage = budget.getPercentageSpent();
        return percentage >= budget.alertThreshold;
      })
      .map(budget => ({
        budgetId: budget._id,
        category: budget.category,
        limit: budget.limit,
        spent: budget.spent,
        percentageSpent: budget.getPercentageSpent(),
        isExceeded: budget.isExceeded(),
        remaining: budget.limit - budget.spent,
        period: budget.period
      }));

    res.json({
      success: true,
      alerts
    });
  } catch (error) {
    console.error('Get budget alerts error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

module.exports = router;
