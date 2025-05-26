const express = require('express');
const router = express.Router();
const emailMarketingController = require('../controllers/emailMarketing.controller');
const { authenticateJWT } = require('../middleware/auth');

/**
 * Email Marketing Routes
 * Handles all API routes related to email marketing
 */

// Apply authentication middleware to all routes
router.use(authenticateJWT);

// Email Provider Routes
router.post('/providers', emailMarketingController.connectProvider);
router.get('/providers', emailMarketingController.getProviders);
router.get('/providers/:providerId', emailMarketingController.getProvider);
router.put('/providers/:providerId', emailMarketingController.updateProvider);
router.delete('/providers/:providerId', emailMarketingController.deleteProvider);
router.post('/providers/:providerId/test', emailMarketingController.testProviderConnection);
router.get('/providers/:providerId/lists', emailMarketingController.getProviderLists);

// Email Template Routes
router.post('/templates', emailMarketingController.createTemplate);
router.get('/templates', emailMarketingController.getTemplates);
router.get('/templates/:templateId', emailMarketingController.getTemplate);
router.put('/templates/:templateId', emailMarketingController.updateTemplate);
router.delete('/templates/:templateId', emailMarketingController.deleteTemplate);
router.post('/templates/:templateId/duplicate', emailMarketingController.duplicateTemplate);

// Email Campaign Routes
router.post('/campaigns', emailMarketingController.createCampaign);
router.get('/campaigns', emailMarketingController.getCampaigns);
router.get('/campaigns/:campaignId', emailMarketingController.getCampaign);
router.put('/campaigns/:campaignId', emailMarketingController.updateCampaign);
router.delete('/campaigns/:campaignId', emailMarketingController.deleteCampaign);
router.post('/campaigns/:campaignId/duplicate', emailMarketingController.duplicateCampaign);
router.post('/campaigns/:campaignId/send', emailMarketingController.sendCampaign);
router.get('/campaigns/:campaignId/stats', emailMarketingController.getCampaignStats);
router.post('/campaigns/test', emailMarketingController.sendTestEmail);

module.exports = router;
