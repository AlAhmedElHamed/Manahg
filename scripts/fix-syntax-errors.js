/**
 * Script to automatically fix common syntax errors in the frontend codebase
 * 
 * This script fixes:
 * 1. Missing closing braces in React import statements
 * 2. Merged useEffect statements
 * 3. Malformed useCallback functions
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

// Get the directory name of the current module
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Define the directory to scan
const frontendDir = path.join(__dirname, '..', 'frontend', 'src');

// Regular expressions for finding common syntax errors
const patterns = [
  // Fix missing closing braces in React import statements
  {
    find: /import React, \{ ([^}]*) from ['"]react['"];/g,
    replace: 'import React, { $1 } from \'react\';'
  },
  // Fix merged useEffect statements
  {
    find: /}, \[\]\);useEffect\(\(\) => \{/g,
    replace: '}, []);\n\n  useEffect(() => {'
  },
  // Fix malformed useCallback functions with $1}
  {
    find: /useCallback\(\$1\}/g,
    replace: 'useCallback(() => {'
  },
  // Fix other malformed useCallback functions
  {
    find: /const ([a-zA-Z0-9_]+) = useCallback\(\$1\}, \[([^\]]*)\]\);/g,
    replace: 'const $1 = useCallback(() => {\n    // TODO: Implement $1 function\n  }, [$2]);'
  },
  // Fix missing initializer in destructuring declaration
  {
    find: /}, \[\]\);const/g,
    replace: '}, []);\n\nconst'
  },
  // Fix missing semicolons after useEffect
  {
    find: /}, \[\]\)(\s+)const/g,
    replace: '}, []);\n\nconst'
  }
];

// Function to recursively find all JavaScript files
function findJsFiles(dir, fileList = []) {
  const files = fs.readdirSync(dir);
  
  files.forEach(file => {
    const filePath = path.join(dir, file);
    const stat = fs.statSync(filePath);
    
    if (stat.isDirectory()) {
      findJsFiles(filePath, fileList);
    } else if (file.endsWith('.js') || file.endsWith('.jsx')) {
      fileList.push(filePath);
    }
  });
  
  return fileList;
}

// Function to fix syntax errors in a file
function fixSyntaxErrors(filePath) {
  try {
    let content = fs.readFileSync(filePath, 'utf8');
    let originalContent = content;
    let modified = false;
    
    patterns.forEach(pattern => {
      if (pattern.find.test(content)) {
        content = content.replace(pattern.find, pattern.replace);
        modified = true;
      }
    });
    
    if (modified) {
      fs.writeFileSync(filePath, content, 'utf8');
      console.log(`Fixed syntax errors in: ${filePath}`);
    }
  } catch (error) {
    console.error(`Error processing file ${filePath}:`, error);
  }
}

// Main function
function main() {
  console.log('Starting syntax error fix script...');
  
  // Find all JavaScript files
  const jsFiles = findJsFiles(frontendDir);
  console.log(`Found ${jsFiles.length} JavaScript files to process.`);
  
  // Process each file
  jsFiles.forEach(fixSyntaxErrors);
  
  console.log('Completed syntax error fixes.');
}

// Run the script
main();
