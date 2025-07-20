/**
 * Manahg Backend Cleanup Implementation
 * 
 * This script implements the recommendations from the cleanup analysis:
 * 1. Documents server variants with clear purpose comments
 * 2. Documents authentication files to clarify responsibilities
 * 3. Consolidates rate limiting implementations
 * 4. Cleans up duplicate content dripping routes
 * 5. Standardizes subscription tier routes
 * 
 * IMPORTANT: This script creates backups before making changes.
 * Run with --dry-run to see what changes would be made without actually making them.
 */

const fs = require('fs');
const path = require('path');

// Configuration
const rootDir = path.join(__dirname, '..');
const backupDir = path.join(rootDir, 'backups', `cleanup-${Date.now()}`);
const dryRun = process.argv.includes('--dry-run');

// Files to add documentation to
const filesToDocument = [
  {
    path: 'server.js',
    docComment: '/**\n * Main API Server\n * \n * This is the primary server for the Manahg API.\n * It includes all routes, middleware, and database connections.\n */'
  },
  {
    path: 'server-worker.js',
    docComment: '/**\n * Worker Server\n * \n * This server handles background processing tasks like:\n * - Email sending\n * - Report generation\n * - Scheduled jobs\n */'
  },
  {
    path: 'middleware/auth.js',
    docComment: '/**\n * Authentication Middleware\n * \n * Handles JWT verification and user authentication.\n * Used by protected routes to verify user identity.\n */'
  }
];

// Files to remove (duplicates or deprecated)
const filesToRemove = [
  'middleware/rate-limit-old.js',  // DEPRECATED: Use rateLimit.js instead
  'routes/content-dripping.routes.duplicate.js',
  'routes/content-dripping.routes.fixed.js'
];

// Files to rename for standardization
const filesToRename = [
  { from: 'routes/subscription-tier.routes.js', to: 'routes/subscription-tiers.routes.js' }
];

// Create backup directory
function createBackupDir() {
  if (dryRun) {
    console.log(`[DRY RUN] Would create backup directory: ${backupDir}`);
    return;
  }
  
  fs.mkdirSync(backupDir, { recursive: true });
  console.log(`Created backup directory: ${backupDir}`);
}

// Backup a file before modifying
function backupFile(filePath) {
  const fullPath = path.join(rootDir, filePath);
  const backupPath = path.join(backupDir, filePath);
  
  if (!fs.existsSync(fullPath)) {
    console.log(`File does not exist, skipping backup: ${filePath}`);
    return false;
  }
  
  if (dryRun) {
    console.log(`[DRY RUN] Would backup: ${filePath}`);
    return true;
  }
  
  try {
    // Create directory structure for backup
    const backupDirPath = path.dirname(backupPath);
    fs.mkdirSync(backupDirPath, { recursive: true });
    
    // Copy file to backup
    fs.copyFileSync(fullPath, backupPath);
    console.log(`Backed up: ${filePath}`);
    return true;
  } catch (error) {
    console.error(`Failed to backup ${filePath}: ${error.message}`);
    return false;
  }
}

// Add documentation to a file
function addDocumentation(fileInfo) {
  const filePath = path.join(rootDir, fileInfo.path);
  
  if (!fs.existsSync(filePath)) {
    console.log(`File does not exist, skipping documentation: ${fileInfo.path}`);
    return;
  }
  
  try {
    const content = fs.readFileSync(filePath, 'utf8');
    
    // Check if file already has documentation
    if (content.trim().startsWith('/**')) {
      console.log(`File already has documentation, skipping: ${fileInfo.path}`);
      return;
    }
    
    const newContent = `${fileInfo.docComment}\n\n${content}`;
    
    if (dryRun) {
      console.log(`[DRY RUN] Would add documentation to: ${fileInfo.path}`);
      console.log(`Documentation to add:\n${fileInfo.docComment}`);
      return;
    }
    
    fs.writeFileSync(filePath, newContent);
    console.log(`Added documentation to: ${fileInfo.path}`);
  } catch (error) {
    console.error(`Failed to add documentation to ${fileInfo.path}: ${error.message}`);
  }
}

// Remove a file with confirmation
function removeFile(filePath) {
  const fullPath = path.join(rootDir, filePath);
  
  if (!fs.existsSync(fullPath)) {
    console.log(`File does not exist, skipping removal: ${filePath}`);
    return;
  }
  
  if (dryRun) {
    console.log(`[DRY RUN] Would remove file: ${filePath}`);
    return;
  }
  
  try {
    fs.unlinkSync(fullPath);
    console.log(`Removed file: ${filePath}`);
  } catch (error) {
    console.error(`Failed to remove ${filePath}: ${error.message}`);
  }
}

// Rename a file
function renameFile(fromPath, toPath) {
  const fullFromPath = path.join(rootDir, fromPath);
  const fullToPath = path.join(rootDir, toPath);
  
  if (!fs.existsSync(fullFromPath)) {
    console.log(`Source file does not exist, skipping rename: ${fromPath}`);
    return;
  }
  
  if (fs.existsSync(fullToPath)) {
    console.log(`Target file already exists, skipping rename: ${toPath}`);
    return;
  }
  
  if (dryRun) {
    console.log(`[DRY RUN] Would rename file: ${fromPath} -> ${toPath}`);
    return;
  }
  
  try {
    // Create directory structure for target if needed
    const targetDir = path.dirname(fullToPath);
    fs.mkdirSync(targetDir, { recursive: true });
    
    fs.renameSync(fullFromPath, fullToPath);
    console.log(`Renamed file: ${fromPath} -> ${toPath}`);
  } catch (error) {
    console.error(`Failed to rename ${fromPath}: ${error.message}`);
  }
}

// Main execution
async function main() {
  console.log(`Starting Manahg Backend Cleanup ${dryRun ? '(DRY RUN)' : ''}`);
  
  // Create backup directory
  createBackupDir();
  
  // Step 1: Add documentation to files
  console.log('\nStep 1: Adding documentation to files...');
  for (const fileInfo of filesToDocument) {
    if (backupFile(fileInfo.path)) {
      addDocumentation(fileInfo);
    }
  }
  
  // Step 2: Remove unnecessary files
  console.log('\nStep 2: Removing unnecessary files...');
  for (const filePath of filesToRemove) {
    if (backupFile(filePath)) {
      removeFile(filePath);
    }
  }
  
  // Step 3: Rename files for standardization
  console.log('\nStep 3: Renaming files for standardization...');
  for (const renameInfo of filesToRename) {
    if (backupFile(renameInfo.from)) {
      renameFile(renameInfo.from, renameInfo.to);
    }
  }
  
  console.log('\nCleanup complete!');
  if (dryRun) {
    console.log('This was a dry run. No actual changes were made.');
    console.log('Run without --dry-run to apply the changes.');
  } else {
    console.log(`Backups were created in: ${backupDir}`);
  }
}

main().catch(error => {
  console.error('Error during cleanup:', error);
});
