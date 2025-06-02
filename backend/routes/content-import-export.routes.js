const express = require('express');
const router = express.Router();
const contentImportExportController = require('../controllers/content-import-export.controller');
const auth = require('../middleware/auth.middleware');
const { authorize } = require('../middleware/authorize') // Import as part of an object;

/**
 * Content Import/Export Routes
 * All routes require authentication
 * Most routes require instructor or admin role
 */

// Create import job (upload file)
router.post(
  '/import',
  auth,
  authorize(['instructor', 'admin']),
  contentImportExportController.uploadImportFile
);

// Create export job
router.post(
  '/export',
  auth,
  authorize(['instructor', 'admin']),
  contentImportExportController.createExportJob
);

// Get job status
router.get(
  '/job/:jobId',
  auth,
  contentImportExportController.getJobStatus
);

// Get user's jobs
router.get(
  '/jobs',
  auth,
  contentImportExportController.getUserJobs
);

// Download export file
router.get(
  '/download/:jobId',
  auth,
  contentImportExportController.downloadExportFile
);

// Delete job
router.delete(
  '/job/:jobId',
  auth,
  contentImportExportController.deleteJob
);

module.exports = router;

