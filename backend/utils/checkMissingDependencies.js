/**
 * Utility script to check for missing npm dependencies in the codebase
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

// Directories to scan for imports
const dirsToScan = [
  'controllers',
  'routes',
  'models',
  'middleware',
  'utils',
  'services',
  'config'
];

// Known internal modules (to avoid false positives)
const internalModules = [
  './config',
  '../config',
  './models',
  '../models',
  './controllers',
  '../controllers',
  './routes',
  '../routes',
  './middleware',
  '../middleware',
  './utils',
  '../utils',
  './services',
  '../services',
  '.',
  '..',
];

// Function to extract require statements from a file
function extractRequires(filePath) {
  try {
    const content = fs.readFileSync(filePath, 'utf8');
    const requireRegex = /(?:const|let|var)\s+(?:{\s*[^}]*\s*}|\S+)\s*=\s*require\(['"]([@\w\/-_.]+)['"]\)/g;
    const importRegex = /import\s+(?:{\s*[^}]*\s*}|\S+)\s+from\s+['"]([@\w\/-_.]+)['"]/g;
    
    const requires = [];
    let match;
    
    // Extract CommonJS requires
    while ((match = requireRegex.exec(content)) !== null) {
      requires.push(match[1]);
    }
    
    // Extract ES6 imports
    while ((match = importRegex.exec(content)) !== null) {
      requires.push(match[1]);
    }
    
    return requires;
  } catch (error) {
    console.error(`Error reading ${filePath}:`, error.message);
    return [];
  }
}

// Function to check if a module is an npm package
function isNpmPackage(modulePath) {
  // If it starts with . or .. or /, it's a local file
  if (modulePath.startsWith('.') || modulePath.startsWith('/')) {
    return false;
  }
  
  // If it's in the list of internal modules, it's not an npm package
  if (internalModules.some(internal => modulePath.startsWith(internal))) {
    return false;
  }
  
  // Otherwise, it's likely an npm package
  return true;
}

// Function to get installed npm packages
function getInstalledPackages() {
  try {
    const packageJson = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'package.json'), 'utf8'));
    return {
      ...packageJson.dependencies,
      ...packageJson.devDependencies
    };
  } catch (error) {
    console.error('Error reading package.json:', error.message);
    return {};
  }
}

// Main function to scan files and check for missing dependencies
function main() {
  console.log('Scanning for missing npm dependencies...');
  
  const baseDir = path.join(__dirname, '..');
  const installedPackages = getInstalledPackages();
  const missingPackages = new Set();
  const filesWithMissingPackages = {};
  
  // Scan each directory
  dirsToScan.forEach(dir => {
    const dirPath = path.join(baseDir, dir);
    
    if (!fs.existsSync(dirPath)) {
      console.log(`Directory ${dir} does not exist, skipping.`);
      return;
    }
    
    // Get all JS files in the directory (recursively)
    const files = [];
    function scanDir(currentDir) {
      const items = fs.readdirSync(currentDir);
      items.forEach(item => {
        const itemPath = path.join(currentDir, item);
        const stats = fs.statSync(itemPath);
        
        if (stats.isDirectory()) {
          scanDir(itemPath);
        } else if (item.endsWith('.js')) {
          files.push(itemPath);
        }
      });
    }
    
    scanDir(dirPath);
    console.log(`Scanning ${files.length} files in ${dir}...`);
    
    // Check each file for requires
    files.forEach(file => {
      const requires = extractRequires(file);
      
      requires.forEach(req => {
        // Get the base package name (e.g., 'express' from 'express/lib/router')
        const packageName = req.split('/')[0];
        
        if (isNpmPackage(req) && !installedPackages[packageName]) {
          missingPackages.add(packageName);
          
          if (!filesWithMissingPackages[packageName]) {
            filesWithMissingPackages[packageName] = [];
          }
          
          filesWithMissingPackages[packageName].push(path.relative(baseDir, file));
        }
      });
    });
  });
  
  // Output results
  if (missingPackages.size === 0) {
    console.log('\nNo missing npm dependencies found!');
  } else {
    console.log(`\nFound ${missingPackages.size} missing npm dependencies:`);
    
    const missingPackagesArray = Array.from(missingPackages);
    missingPackagesArray.sort();
    
    missingPackagesArray.forEach(pkg => {
      console.log(`\n${pkg}:`);
      filesWithMissingPackages[pkg].forEach(file => {
        console.log(`  - ${file}`);
      });
    });
    
    // Generate npm install command
    const installCommand = `npm install ${missingPackagesArray.join(' ')}`;
    console.log(`\nTo install all missing dependencies, run:\n${installCommand}`);
  }
}

// Run the script
main();
