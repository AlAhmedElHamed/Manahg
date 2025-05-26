/**
 * Script to fix useEffect hooks in React components
 * 
 * This script scans React component files and adds missing cleanup functions
 * to useEffect hooks to prevent memory leaks.
 */

const fs = require('fs-extra');
const path = require('path');
const glob = require('glob');

// Configuration
const FRONTEND_DIR = path.join(__dirname, '..', 'coursefunnels', 'frontend');
const COMPONENTS_DIR = path.join(FRONTEND_DIR, 'src', 'components');
const BACKUP_DIR = path.join(__dirname, 'backups', 'components');

// Ensure backup directory exists
fs.ensureDirSync(BACKUP_DIR);

// Get all component files
const componentFiles = glob.sync('**/*.js', { cwd: COMPONENTS_DIR, absolute: true });

console.log(`Found ${componentFiles.length} component files to process`);

// Process each component file
let processedCount = 0;
let skippedCount = 0;
let errorCount = 0;

componentFiles.forEach(filePath => {
  try {
    const relativePath = path.relative(COMPONENTS_DIR, filePath);
    const content = fs.readFileSync(filePath, 'utf8');
    
    // Skip files that don't use useEffect
    if (!content.includes('useEffect')) {
      console.log(`Skipping file without useEffect: ${relativePath}`);
      skippedCount++;
      return;
    }
    
    // Create backup
    const backupPath = path.join(BACKUP_DIR, relativePath);
    fs.ensureDirSync(path.dirname(backupPath));
    fs.writeFileSync(backupPath, content);
    
    // Find all useEffect hooks
    const useEffectRegex = /useEffect\(\s*\(\s*\)\s*=>\s*\{([^}]*)\}\s*,\s*\[(.*?)\]\s*\)/g;
    let match;
    let updatedContent = content;
    let effectsFixed = 0;
    
    while ((match = useEffectRegex.exec(content)) !== null) {
      const effectBody = match[1];
      const dependencies = match[2];
      
      // Check if the effect already has a cleanup function
      if (effectBody.includes('return') || effectBody.includes('=>')) {
        continue;
      }
      
      // Extract async operations that might need cleanup
      const asyncOperations = extractAsyncOperations(effectBody);
      
      if (asyncOperations.length > 0) {
        // Generate cleanup code
        const cleanupCode = generateCleanupCode(asyncOperations);
        
        // Replace the effect with one that includes cleanup
        const originalEffect = match[0];
        const newEffect = `useEffect(() => {
  ${effectBody.trim()}
  
  // Cleanup function to prevent memory leaks
  return () => {
    ${cleanupCode}
  };
}, [${dependencies}])`;
        
        updatedContent = updatedContent.replace(originalEffect, newEffect);
        effectsFixed++;
      }
    }
    
    if (effectsFixed > 0) {
      // Write updated content
      fs.writeFileSync(filePath, updatedContent);
      console.log(`Fixed ${effectsFixed} useEffect hooks in: ${relativePath}`);
      processedCount++;
    } else {
      console.log(`No useEffect hooks needed fixing in: ${relativePath}`);
      skippedCount++;
    }
    
  } catch (error) {
    console.error(`Error processing file ${filePath}: ${error.message}`);
    errorCount++;
  }
});

console.log('\nSummary:');
console.log(`Total files: ${componentFiles.length}`);
console.log(`Processed: ${processedCount}`);
console.log(`Skipped: ${skippedCount}`);
console.log(`Errors: ${errorCount}`);

// Helper functions

function extractAsyncOperations(effectBody) {
  const operations = [];
  
  // Look for common async patterns
  if (effectBody.includes('fetch(') || 
      effectBody.includes('axios.') || 
      effectBody.includes('.then(') || 
      effectBody.includes('await ')) {
    operations.push('async');
  }
  
  // Look for timers
  if (effectBody.includes('setTimeout(') || effectBody.includes('setInterval(')) {
    operations.push('timer');
  }
  
  // Look for event listeners
  if (effectBody.includes('addEventListener(') || effectBody.includes('.on(')) {
    operations.push('eventListener');
  }
  
  // Look for subscriptions
  if (effectBody.includes('subscribe(') || effectBody.includes('observer')) {
    operations.push('subscription');
  }
  
  return operations;
}

function generateCleanupCode(operations) {
  const cleanupCode = [];
  
  if (operations.includes('async')) {
    cleanupCode.push('let isMounted = false; // Flag to prevent state updates after unmount');
  }
  
  if (operations.includes('timer')) {
    cleanupCode.push('clearTimeout(timer);');
    cleanupCode.push('clearInterval(interval);');
  }
  
  if (operations.includes('eventListener')) {
    cleanupCode.push('// Remove any event listeners');
    cleanupCode.push('// element.removeEventListener("event", handler);');
  }
  
  if (operations.includes('subscription')) {
    cleanupCode.push('// Unsubscribe from any subscriptions');
    cleanupCode.push('// subscription.unsubscribe();');
  }
  
  if (cleanupCode.length === 0) {
    cleanupCode.push('// Add specific cleanup logic here');
  }
  
  return cleanupCode.join('\n    ');
}
