const express = require('express');
const router = express.Router();
const axios = require('axios');
const { body, validationResult } = require('express-validator');
const Investment = require('../models/Investment');
const auth = require('../middleware/auth');

// @route   GET /api/investments
// @desc    Get all investments for user
// @access  Private
router.get('/', auth, async (req, res) => {
  try {
    const { type, isActive } = req.query;

    const query = { userId: req.userId };

    if (type) query.type = type;
    if (isActive !== undefined) query.isActive = isActive === 'true';

    const investments = await Investment.find(query).sort({ purchaseDate: -1 });

    // Calculate totals
    let totalInvested = 0;
    let totalCurrentValue = 0;

    investments.forEach(inv => {
      totalInvested += inv.investmentAmount;
      totalCurrentValue += inv.currentValue;
    });

    const totalReturns = totalCurrentValue - totalInvested;
    const totalReturnsPercentage = totalInvested > 0 ? (totalReturns / totalInvested) * 100 : 0;

    res.json({
      success: true,
      investments,
      summary: {
        totalInvested,
        totalCurrentValue,
        totalReturns,
        totalReturnsPercentage
      }
    });
  } catch (error) {
    console.error('Get investments error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   POST /api/investments
// @desc    Create new investment
// @access  Private
router.post('/', auth, [
  body('type').notEmpty().withMessage('Type is required'),
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('investmentAmount').isFloat({ min: 0 }).withMessage('Investment amount must be positive'),
  body('purchaseDate').isISO8601().withMessage('Invalid purchase date')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array()
      });
    }

    const investmentData = {
      ...req.body,
      userId: req.userId,
      currentValue: req.body.investmentAmount // Initialize with investment amount
    };

    const investment = new Investment(investmentData);
    investment.calculateReturns();
    await investment.save();

    res.status(201).json({
      success: true,
      message: 'Investment added successfully',
      investment
    });
  } catch (error) {
    console.error('Create investment error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   PUT /api/investments/:id
// @desc    Update investment
// @access  Private
router.put('/:id', auth, async (req, res) => {
  try {
    const investment = await Investment.findOne({
      _id: req.params.id,
      userId: req.userId
    });

    if (!investment) {
      return res.status(404).json({
        success: false,
        message: 'Investment not found'
      });
    }

    Object.assign(investment, req.body);
    investment.calculateReturns();
    await investment.save();

    res.json({
      success: true,
      message: 'Investment updated successfully',
      investment
    });
  } catch (error) {
    console.error('Update investment error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   DELETE /api/investments/:id
// @desc    Delete investment
// @access  Private
router.delete('/:id', auth, async (req, res) => {
  try {
    const investment = await Investment.findOne({
      _id: req.params.id,
      userId: req.userId
    });

    if (!investment) {
      return res.status(404).json({
        success: false,
        message: 'Investment not found'
      });
    }

    await Investment.deleteOne({ _id: req.params.id });

    res.json({
      success: true,
      message: 'Investment deleted successfully'
    });
  } catch (error) {
    console.error('Delete investment error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   GET /api/investments/sip
// @desc    Get all SIP investments
// @access  Private
router.get('/sip', auth, async (req, res) => {
  try {
    const sipInvestments = await Investment.find({
      userId: req.userId,
      isSIP: true,
      isActive: true
    }).sort({ sipStartDate: -1 });

    res.json({
      success: true,
      sipInvestments
    });
  } catch (error) {
    console.error('Get SIP investments error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   GET /api/investments/portfolio
// @desc    Get portfolio breakdown
// @access  Private
router.get('/portfolio', auth, async (req, res) => {
  try {
    const investments = await Investment.find({
      userId: req.userId,
      isActive: true
    });

    // Group by type
    const portfolio = {};
    let totalValue = 0;

    investments.forEach(inv => {
      if (!portfolio[inv.type]) {
        portfolio[inv.type] = {
          count: 0,
          invested: 0,
          currentValue: 0,
          returns: 0,
          returnsPercentage: 0
        };
      }

      portfolio[inv.type].count++;
      portfolio[inv.type].invested += inv.investmentAmount;
      portfolio[inv.type].currentValue += inv.currentValue;
      totalValue += inv.currentValue;
    });

    // Calculate returns and percentages
    Object.keys(portfolio).forEach(type => {
      const data = portfolio[type];
      data.returns = data.currentValue - data.invested;
      data.returnsPercentage = data.invested > 0
        ? (data.returns / data.invested) * 100
        : 0;
      data.portfolioPercentage = totalValue > 0
        ? (data.currentValue / totalValue) * 100
        : 0;
    });

    res.json({
      success: true,
      portfolio,
      totalValue
    });
  } catch (error) {
    console.error('Get portfolio error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   POST /api/investments/:id/update-price
// @desc    Update investment price (for stocks/mutual funds)
// @access  Private
router.post('/:id/update-price', auth, async (req, res) => {
  try {
    const { currentPrice } = req.body;

    if (!currentPrice || currentPrice < 0) {
      return res.status(400).json({
        success: false,
        message: 'Valid current price is required'
      });
    }

    const investment = await Investment.findOne({
      _id: req.params.id,
      userId: req.userId
    });

    if (!investment) {
      return res.status(404).json({
        success: false,
        message: 'Investment not found'
      });
    }

    investment.updateCurrentValue(currentPrice);
    await investment.save();

    res.json({
      success: true,
      message: 'Investment price updated successfully',
      investment
    });
  } catch (error) {
    console.error('Update investment price error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   GET /api/investments/market/stocks/:symbol
// @desc    Get live stock price from Alpha Vantage
// @access  Private
router.get('/market/stocks/:symbol', auth, async (req, res) => {
  try {
    const { symbol } = req.params;
    const apiKey = process.env.ALPHA_VANTAGE_API_KEY;

    if (!apiKey) {
      return res.status(500).json({
        success: false,
        message: 'API key not configured. Please add ALPHA_VANTAGE_API_KEY to .env file'
      });
    }

    // Get global quote from Alpha Vantage
    const response = await axios.get('https://www.alphavantage.co/query', {
      params: {
        function: 'GLOBAL_QUOTE',
        symbol: symbol,
        apikey: apiKey
      }
    });

    const quote = response.data['Global Quote'];

    if (!quote || Object.keys(quote).length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Stock symbol not found or API limit reached'
      });
    }

    const stockData = {
      symbol: quote['01. symbol'],
      price: parseFloat(quote['05. price']),
      change: parseFloat(quote['09. change']),
      changePercent: quote['10. change percent'],
      volume: parseInt(quote['06. volume']),
      latestTradingDay: quote['07. latest trading day'],
      previousClose: parseFloat(quote['08. previous close']),
      open: parseFloat(quote['02. open']),
      high: parseFloat(quote['03. high']),
      low: parseFloat(quote['04. low'])
    };

    res.json({
      success: true,
      stock: stockData
    });
  } catch (error) {
    console.error('Get stock price error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching stock data'
    });
  }
});

// @route   GET /api/investments/market/search/:query
// @desc    Search for stocks/securities
// @access  Private
router.get('/market/search/:query', auth, async (req, res) => {
  try {
    const { query } = req.params;
    const apiKey = process.env.ALPHA_VANTAGE_API_KEY;

    if (!apiKey) {
      return res.status(500).json({
        success: false,
        message: 'API key not configured'
      });
    }

    const response = await axios.get('https://www.alphavantage.co/query', {
      params: {
        function: 'SYMBOL_SEARCH',
        keywords: query,
        apikey: apiKey
      }
    });

    const matches = response.data.bestMatches || [];

    const results = matches.map(match => ({
      symbol: match['1. symbol'],
      name: match['2. name'],
      type: match['3. type'],
      region: match['4. region'],
      currency: match['8. currency']
    }));

    res.json({
      success: true,
      results
    });
  } catch (error) {
    console.error('Search stocks error:', error);
    res.status(500).json({
      success: false,
      message: 'Error searching stocks'
    });
  }
});

// @route   GET /api/investments/comparison
// @desc    Get investment comparison across platforms
// @access  Private
router.get('/comparison', auth, async (req, res) => {
  try {
    const { type } = req.query;

    const query = {
      userId: req.userId,
      isActive: true
    };

    if (type) query.type = type;

    const investments = await Investment.find(query);

    // Group by platform
    const platformComparison = {};

    investments.forEach(inv => {
      const platform = inv.platform || 'other';

      if (!platformComparison[platform]) {
        platformComparison[platform] = {
          platform,
          count: 0,
          totalInvested: 0,
          currentValue: 0,
          returns: 0,
          returnsPercentage: 0,
          investments: []
        };
      }

      platformComparison[platform].count++;
      platformComparison[platform].totalInvested += inv.investmentAmount;
      platformComparison[platform].currentValue += inv.currentValue;
      platformComparison[platform].investments.push({
        name: inv.name,
        type: inv.type,
        invested: inv.investmentAmount,
        current: inv.currentValue,
        returns: inv.returns
      });
    });

    // Calculate returns
    Object.keys(platformComparison).forEach(platform => {
      const data = platformComparison[platform];
      data.returns = data.currentValue - data.totalInvested;
      data.returnsPercentage = data.totalInvested > 0
        ? (data.returns / data.totalInvested) * 100
        : 0;
    });

    res.json({
      success: true,
      comparison: Object.values(platformComparison)
    });
  } catch (error) {
    console.error('Get investment comparison error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

module.exports = router;
