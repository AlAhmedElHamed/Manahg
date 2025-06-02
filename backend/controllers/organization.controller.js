/**
 * Organization controller
 * 
 * This file now serves as a compatibility layer that re-exports methods from the split controllers:
 * - organization.core.controller.js: Core CRUD operations
 * - organization.members.controller.js: Member management operations
 * - organization.settings.controller.js: Settings and configuration operations
 * - organization.utils.js: Utility functions
 */

// Import all controllers
const organizationCoreController = require('./organization.core.controller');
const organizationMembersController = require('./organization.members.controller');
const organizationSettingsController = require('./organization.settings.controller');

// Create a combined controller with all methods
const organizationController = {
  // Spread all methods from core controller
  ...organizationCoreController,
  
  // Spread all methods from members controller
  ...organizationMembersController,
  
  // Spread all methods from settings controller
  ...organizationSettingsController
};

// Export the combined controller
module.exports = organizationController;
