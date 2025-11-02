const express = require('express');
const router = express.Router();
const PDFDocument = require('pdfkit');
const { Parser } = require('json2csv');
const Transaction = require('../models/Transaction');
const Investment = require('../models/Investment');
const Budget = require('../models/Budget');
const User = require('../models/User');
const auth = require('../middleware/auth');

// @route   GET /api/export/transactions/csv
// @desc    Export transactions to CSV
// @access  Private
router.get('/transactions/csv', auth, async (req, res) => {
  try {
    const { startDate, endDate } = req.query;

    const query = { userId: req.userId };

    if (startDate || endDate) {
      query.date = {};
      if (startDate) query.date.$gte = new Date(startDate);
      if (endDate) query.date.$lte = new Date(endDate);
    }

    const transactions = await Transaction.find(query).sort({ date: -1 });

    // Prepare data for CSV
    const csvData = transactions.map(t => ({
      Date: t.date.toISOString().split('T')[0],
      Type: t.type,
      Category: t.category,
      Amount: t.amount,
      Description: t.description,
      PaymentMethod: t.paymentMethod,
      Merchant: t.merchant || '',
      TransactionWith: t.transactionWith?.name || '',
      Notes: t.notes || ''
    }));

    const fields = ['Date', 'Type', 'Category', 'Amount', 'Description', 'PaymentMethod', 'Merchant', 'TransactionWith', 'Notes'];
    const parser = new Parser({ fields });
    const csv = parser.parse(csvData);

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename="transactions_${Date.now()}.csv"`);
    res.send(csv);
  } catch (error) {
    console.error('Export CSV error:', error);
    res.status(500).json({
      success: false,
      message: 'Error exporting to CSV'
    });
  }
});

// @route   GET /api/export/transactions/pdf
// @desc    Export transactions to PDF
// @access  Private
router.get('/transactions/pdf', auth, async (req, res) => {
  try {
    const { startDate, endDate } = req.query;

    const query = { userId: req.userId };

    if (startDate || endDate) {
      query.date = {};
      if (startDate) query.date.$gte = new Date(startDate);
      if (endDate) query.date.$lte = new Date(endDate);
    }

    const transactions = await Transaction.find(query).sort({ date: -1 });
    const user = await User.findById(req.userId);

    // Calculate summary
    let totalIncome = 0;
    let totalExpenses = 0;

    transactions.forEach(t => {
      if (t.type === 'income') {
        totalIncome += t.amount;
      } else {
        totalExpenses += t.amount;
      }
    });

    // Create PDF
    const doc = new PDFDocument({ margin: 50 });

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="transactions_report_${Date.now()}.pdf"`);

    doc.pipe(res);

    // Header
    doc.fontSize(20).text('Transaction Report', { align: 'center' });
    doc.moveDown();
    doc.fontSize(12).text(`Generated for: ${user.fullName || user.username}`);
    doc.text(`Date: ${new Date().toLocaleDateString()}`);
    doc.moveDown();

    // Summary
    doc.fontSize(16).text('Summary', { underline: true });
    doc.moveDown(0.5);
    doc.fontSize(12);
    doc.text(`Total Income: ₹${totalIncome.toFixed(2)}`);
    doc.text(`Total Expenses: ₹${totalExpenses.toFixed(2)}`);
    doc.text(`Net Balance: ₹${(totalIncome - totalExpenses).toFixed(2)}`);
    doc.text(`Total Transactions: ${transactions.length}`);
    doc.moveDown();

    // Transactions
    doc.fontSize(16).text('Transactions', { underline: true });
    doc.moveDown(0.5);

    transactions.forEach((t, index) => {
      if (index > 0 && index % 15 === 0) {
        doc.addPage();
      }

      doc.fontSize(10);
      const date = t.date.toLocaleDateString();
      const type = t.type === 'income' ? '+' : '-';
      const amount = `${type}₹${t.amount.toFixed(2)}`;

      doc.text(`${date} | ${t.category} | ${amount}`);
      doc.fontSize(9).fillColor('#666666');
      doc.text(`  ${t.description}`, { indent: 20 });
      doc.fillColor('#000000');
      doc.moveDown(0.5);
    });

    doc.end();
  } catch (error) {
    console.error('Export PDF error:', error);
    res.status(500).json({
      success: false,
      message: 'Error exporting to PDF'
    });
  }
});

// @route   GET /api/export/report/pdf
// @desc    Export detailed financial report to PDF
// @access  Private
router.get('/report/pdf', auth, async (req, res) => {
  try {
    const { startDate, endDate } = req.query;

    const start = startDate ? new Date(startDate) : new Date(new Date().getFullYear(), new Date().getMonth(), 1);
    const end = endDate ? new Date(endDate) : new Date();

    const user = await User.findById(req.userId);
    const transactions = await Transaction.find({
      userId: req.userId,
      date: { $gte: start, $lte: end }
    }).sort({ date: -1 });

    const budgets = await Budget.find({
      userId: req.userId,
      isActive: true
    });

    const investments = await Investment.find({
      userId: req.userId,
      isActive: true
    });

    // Calculate analytics
    let totalIncome = 0;
    let totalExpenses = 0;
    const categoryBreakdown = {};

    transactions.forEach(t => {
      if (t.type === 'income') {
        totalIncome += t.amount;
      } else {
        totalExpenses += t.amount;
        categoryBreakdown[t.category] = (categoryBreakdown[t.category] || 0) + t.amount;
      }
    });

    // Create PDF
    const doc = new PDFDocument({ margin: 50 });

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="financial_report_${Date.now()}.pdf"`);

    doc.pipe(res);

    // Title
    doc.fontSize(24).text('Financial Report', { align: 'center' });
    doc.moveDown();
    doc.fontSize(12).text(`Period: ${start.toLocaleDateString()} - ${end.toLocaleDateString()}`, { align: 'center' });
    doc.text(`Generated for: ${user.fullName || user.username}`, { align: 'center' });
    doc.moveDown(2);

    // Financial Summary
    doc.fontSize(18).text('Financial Summary', { underline: true });
    doc.moveDown();
    doc.fontSize(14);
    doc.text(`Total Income:     ₹${totalIncome.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`);
    doc.text(`Total Expenses:   ₹${totalExpenses.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`);
    doc.text(`Net Balance:      ₹${(totalIncome - totalExpenses).toLocaleString('en-IN', { minimumFractionDigits: 2 })}`);
    doc.text(`Savings:          ₹${Math.max(0, totalIncome - totalExpenses).toLocaleString('en-IN', { minimumFractionDigits: 2 })}`);
    doc.moveDown(2);

    // Category Breakdown
    doc.fontSize(18).text('Expense Breakdown by Category', { underline: true });
    doc.moveDown();
    doc.fontSize(12);

    const sortedCategories = Object.entries(categoryBreakdown)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 10);

    sortedCategories.forEach(([category, amount]) => {
      const percentage = totalExpenses > 0 ? ((amount / totalExpenses) * 100).toFixed(1) : 0;
      doc.text(`${category}: ₹${amount.toLocaleString('en-IN', { minimumFractionDigits: 2 })} (${percentage}%)`);
    });
    doc.moveDown(2);

    // Budgets
    if (budgets.length > 0) {
      doc.fontSize(18).text('Budget Status', { underline: true });
      doc.moveDown();
      doc.fontSize(12);

      budgets.forEach(budget => {
        const percentage = budget.getPercentageSpent().toFixed(1);
        const status = budget.isExceeded() ? 'EXCEEDED' : 'On Track';
        doc.text(`${budget.category}: ₹${budget.spent.toFixed(2)} / ₹${budget.limit.toFixed(2)} (${percentage}%) - ${status}`);
      });
      doc.moveDown(2);
    }

    // Investments
    if (investments.length > 0) {
      doc.addPage();
      doc.fontSize(18).text('Investment Portfolio', { underline: true });
      doc.moveDown();
      doc.fontSize(12);

      let totalInvested = 0;
      let totalCurrentValue = 0;

      investments.forEach(inv => {
        totalInvested += inv.investmentAmount;
        totalCurrentValue += inv.currentValue;

        doc.text(`${inv.name} (${inv.type})`);
        doc.text(`  Invested: ₹${inv.investmentAmount.toLocaleString('en-IN')} | Current: ₹${inv.currentValue.toLocaleString('en-IN')} | Returns: ₹${inv.returns.absolute.toFixed(2)} (${inv.returns.percentage.toFixed(2)}%)`);
        doc.moveDown(0.5);
      });

      doc.moveDown();
      doc.fontSize(14);
      doc.text(`Total Portfolio Value: ₹${totalCurrentValue.toLocaleString('en-IN')}`);
      doc.text(`Total Returns: ₹${(totalCurrentValue - totalInvested).toLocaleString('en-IN')} (${totalInvested > 0 ? (((totalCurrentValue - totalInvested) / totalInvested) * 100).toFixed(2) : 0}%)`);
    }

    // Footer
    doc.fontSize(10).fillColor('#666666');
    doc.text(`Report generated on ${new Date().toLocaleString()}`, 50, doc.page.height - 50, { align: 'center' });

    doc.end();
  } catch (error) {
    console.error('Export detailed report error:', error);
    res.status(500).json({
      success: false,
      message: 'Error generating report'
    });
  }
});

module.exports = router;
