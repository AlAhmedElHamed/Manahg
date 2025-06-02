/**
 * Data Import/Export Routes
 * Provides endpoints for data import/export operations
 */

const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const dataImportExportController = require('../controllers/dataImportExport.controller');
const { authJwt, multiLevelAccess, schoolAdminPermissions } = require('../middleware');

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, path.join(process.cwd(), 'uploads'));
  },
  filename: function (req, file, cb) {
    cb(null, `${file.fieldname}-${Date.now()}${path.extname(file.originalname)}`);
  }
});

const upload = multer({ storage });

// Helper function to extract school ID from request
const getSchoolIdFromParams = (req) => {
  return req.params.schoolId;
};

// Export data to CSV
router.post(
  '/export-csv',
  [
    authJwt.verifyToken,
    multiLevelAccess.requirePermissionLevel(multiLevelAccess.PERMISSION_LEVELS.admin)
  ],
  dataImportExportController.exportDataToCsv
);

// Export data to JSON
router.post(
  '/export-json',
  [
    authJwt.verifyToken,
    multiLevelAccess.requirePermissionLevel(multiLevelAccess.PERMISSION_LEVELS.admin)
  ],
  dataImportExportController.exportDataToJson
);

// Import data from CSV
router.post(
  '/import-csv',
  [
    authJwt.verifyToken,
    multiLevelAccess.requirePermissionLevel(multiLevelAccess.PERMISSION_LEVELS.admin),
    upload.single('file')
  ],
  dataImportExportController.importDataFromCsv
);

// Import data from JSON
router.post(
  '/import-json',
  [
    authJwt.verifyToken,
    multiLevelAccess.requirePermissionLevel(multiLevelAccess.PERMISSION_LEVELS.admin),
    upload.single('file')
  ],
  dataImportExportController.importDataFromJson
);

// Generate school data export
router.post(
  '/school-export/:schoolId',
  [
    authJwt.verifyToken,
    multiLevelAccess.requireSameSchool(getSchoolIdFromParams),
    schoolAdminPermissions.isInAdminsArray(getSchoolIdFromParams)
  ],
  dataImportExportController.generateSchoolDataExport
);

// Import school data from export
router.post(
  '/school-import',
  [
    authJwt.verifyToken,
    multiLevelAccess.requirePermissionLevel(multiLevelAccess.PERMISSION_LEVELS.admin),
    upload.single('file')
  ],
  dataImportExportController.importSchoolDataFromExport
);

// Download exported file
router.get(
  '/download/:filename',
  [
    authJwt.verifyToken,
    multiLevelAccess.requirePermissionLevel(multiLevelAccess.PERMISSION_LEVELS.admin)
  ],
  dataImportExportController.downloadExportedFile
);

// List available exports
router.get(
  '/list-exports',
  [
    authJwt.verifyToken,
    multiLevelAccess.requirePermissionLevel(multiLevelAccess.PERMISSION_LEVELS.admin)
  ],
  dataImportExportController.listExports
);

module.exports = router;
