const express = require('express');
const router = express.Router();
const billingController = require('../controllers/billing.controller');
const authenticate = require('../middleware/auth') // Import directly, not destructured;
const { authorize } = require('../middleware/authorize');
const { PERMISSIONS } = require('../models/user.model');

/**
 * @route   GET /api/billing
 * @desc    Get billing overview and summary
 * @access  Private
 */
router.get('/', authenticate, (req, res) => {
  res.json({
    status: 'success',
    message: 'Manahg Billing API',
    endpoints: [
      '/invoices',
      '/invoices/:id',
      '/receipts',
      '/statistics'
    ],
    billingEnabled: true,
    version: '1.0.0'
  });
});

/**
 * @route   GET /api/billing/invoices
 * @desc    Get all invoices for the current user
 * @access  Private
 */
router.get('/invoices', authenticate, billingController.getInvoices);

/**
 * @route   GET /api/billing/invoices/:id
 * @desc    Get a specific invoice
 * @access  Private
 */
router.get('/invoices/:id', authenticate, billingController.getInvoice);

/**
 * @route   POST /api/billing/invoices
 * @desc    Create a new invoice
 * @access  Private
 */
router.post('/invoices', authenticate, billingController.createInvoice);

/**
 * @route   PUT /api/billing/invoices/:id
 * @desc    Update an invoice
 * @access  Private
 */
router.put('/invoices/:id', authenticate, billingController.updateInvoice);

/**
 * @route   DELETE /api/billing/invoices/:id
 * @desc    Delete an invoice (only drafts can be deleted)
 * @access  Private
 */
router.delete('/invoices/:id', authenticate, billingController.deleteInvoice);

/**
 * @route   PUT /api/billing/invoices/:id/send
 * @desc    Mark invoice as sent to customer
 * @access  Private
 */
router.put('/invoices/:id/send', authenticate, billingController.markInvoiceAsSent);

/**
 * @route   POST /api/billing/invoices/:id/remind
 * @desc    Send invoice reminder
 * @access  Private
 */
router.post('/invoices/:id/remind', authenticate, billingController.sendInvoiceReminder);

/**
 * @route   POST /api/billing/invoices/:id/pay
 * @desc    Pay an invoice
 * @access  Private
 */
router.post('/invoices/:id/pay', authenticate, billingController.payInvoice);

/**
 * @route   GET /api/billing/receipts
 * @desc    Get all receipts for the current user
 * @access  Private
 */
router.get('/receipts', authenticate, billingController.getReceipts);

/**
 * @route   GET /api/billing/receipts/:id
 * @desc    Get a specific receipt
 * @access  Private
 */
router.get('/receipts/:id', authenticate, billingController.getReceipt);

/**
 * @route   GET /api/billing/statistics
 * @desc    Get invoice statistics for dashboard
 * @access  Private
 */
router.get('/statistics', authenticate, billingController.getInvoiceStatistics);

module.exports = router;

