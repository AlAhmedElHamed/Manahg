/**
 * A/B Testing Routes - Stub Implementation
 * 
 * This is a stub implementation to bypass the middleware error during backend testing.
 * The original implementation can be restored after the rebranding QA is complete.
 */

const express = require('express');
const router = express.Router();

// Stub response for all routes
router.all('*', (req, res) => {
  res.status(200).json({
    message: 'A/B Testing module temporarily disabled during Manahg rebranding QA.',
    status: 'maintenance'
  });
});

module.exports = router;
