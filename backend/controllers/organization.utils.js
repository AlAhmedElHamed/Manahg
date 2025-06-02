/**
 * Organization utility functions
 */
const mongoose = require('mongoose');

/**
 * Helper function to get changes between two objects
 */
const getChanges = (oldObj, newObj) => {
  const changes = new Map();
  
  // Compare the two objects and identify changes
  Object.keys(newObj).forEach(key => {
    // Skip internal MongoDB fields and timestamps
    if (key === '_id' || key === '__v' || key === 'createdAt' || key === 'updatedAt') {
      return;
    }
    
    // Handle arrays specially
    if (Array.isArray(oldObj[key]) && Array.isArray(newObj[key])) {
      // For domains and members arrays, we don't want to track all changes as it's too verbose
      if (key === 'domains' || key === 'members') {
        if (oldObj[key].length !== newObj[key].length) {
          changes.set(key, {
            old: `${oldObj[key].length} items`,
            new: `${newObj[key].length} items`
          });
        }
      } 
      // For other arrays, check if they're different
      else if (JSON.stringify(oldObj[key].sort()) !== JSON.stringify(newObj[key].sort())) {
        changes.set(key, {
          old: oldObj[key],
          new: newObj[key]
        });
      }
    } 
    // Handle objects
    else if (
      typeof oldObj[key] === 'object' && 
      oldObj[key] !== null && 
      typeof newObj[key] === 'object' && 
      newObj[key] !== null
    ) {
      const nestedChanges = getChanges(oldObj[key], newObj[key]);
      if (nestedChanges.size > 0) {
        changes.set(key, Object.fromEntries(nestedChanges));
      }
    } 
    // Handle primitive values
    else if (oldObj[key] !== newObj[key]) {
      changes.set(key, {
        old: oldObj[key],
        new: newObj[key]
      });
    }
  });
  
  return changes;
};

/**
 * Generate a random verification token
 */
const generateVerificationToken = () => {
  return Math.random().toString(36).substring(2, 15) + 
         Math.random().toString(36).substring(2, 15);
};

module.exports = {
  getChanges,
  generateVerificationToken
};
