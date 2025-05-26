#!/usr/bin/env node

/**
 * Auto Fix Lints
 * 
 * This script automatically fixes common lint issues:
 * 1. Unused imports - comments them out
 * 2. Unused variables - prefixes with underscore
 * 
 * Run with: node scripts/auto-fix-lints.mjs [file path]
 */

import fs from 'fs';
import path from 'path';
import { execSync } from 'child_process';

// Check if path is provided
const targetPath = process.argv[2];
if (!targetPath) {
  console.error('Please provide a file or directory path as an argument');
  console.error('Example: node scripts/auto-fix-lints.mjs frontend/src/components/file.js');
  console.error('Example: node scripts/auto-fix-lints.mjs frontend/src/components/affiliate');
  process.exit(1);
}

// Ensure path exists
const fullPath = path.resolve(targetPath);
if (!fs.existsSync(fullPath)) {
  console.error(`Path not found: ${fullPath}`);
  process.exit(1);
}

// Process directory or single file
const stats = fs.statSync(fullPath);
if (stats.isDirectory()) {
  // Find all JS files in directory and process them
  const jsFiles = findJsFiles(fullPath);
  console.log(`Found ${jsFiles.length} JS files in ${targetPath}`);
  
  // Process each file
  let fixedFiles = 0;
  let totalIssues = 0;
  
  for (const file of jsFiles) {
    const result = processFile(file);
    if (result.modified) {
      fixedFiles++;
      totalIssues += result.issues;
    }
  }
  
  console.log(`\n===== SUMMARY =====`);
  console.log(`Files processed: ${jsFiles.length}`);
  console.log(`Files fixed: ${fixedFiles}`);
  console.log(`Total issues fixed: ${totalIssues}`);
} else {
  // Process single file
  processFile(fullPath);
}

// Function to find all JS files in a directory recursively
function findJsFiles(dir) {
  const jsFiles = [];
  
  function scanDir(currentDir) {
    const files = fs.readdirSync(currentDir);
    
    files.forEach(file => {
      const filePath = path.join(currentDir, file);
      const stats = fs.statSync(filePath);
      
      if (stats.isDirectory()) {
        // Skip node_modules and other build/test directories
        if (
          !file.startsWith('.') && 
          file !== 'node_modules' && 
          file !== 'build' && 
          file !== 'dist' && 
          file !== 'coverage'
        ) {
          scanDir(filePath);
        }
      } else if (
        stats.isFile() && 
        (file.endsWith('.js') || file.endsWith('.jsx')) && 
        !file.endsWith('.test.js') && 
        !file.endsWith('.spec.js')
      ) {
        jsFiles.push(filePath);
      }
    });
  }
  
  scanDir(dir);
  return jsFiles;
}

// Function to process a single file
function processFile(filePath) {
  console.log(`Processing ${filePath}...`);
  
  // Read file content
  let content = fs.readFileSync(filePath, 'utf-8');
  let modified = false;
  let issuesFixed = 0;

// Function to run ESLint and get warnings
function getLintWarnings() {
  try {
    const result = execSync(`npx eslint "${fullPath}" --format json`, { 
      encoding: 'utf-8',
      stdio: ['pipe', 'pipe', 'ignore']
    });
    
    const lintResults = JSON.parse(result);
    if (!lintResults || !lintResults.length || !lintResults[0].messages.length) {
      return [];
    }
    
    // Filter for warning severity (1) only
    return lintResults[0].messages.filter(msg => msg.severity === 1);
  } catch (error) {
    if (error.stdout) {
      try {
        const lintResults = JSON.parse(error.stdout);
        return lintResults[0].messages.filter(msg => msg.severity === 1);
      } catch (e) {
        console.error(`Error parsing ESLint output: ${e.message}`);
      }
    } else {
      console.error(`Error running ESLint: ${error.message}`);
    }
    return [];
  }
}

// Function to find all unused imports
function findUnusedImports(content, warnings) {
  const unusedImports = [];
  
  // Look for warnings about unused imports
  for (const warning of warnings) {
    if (warning.message.includes('is defined but never used') && 
        warning.message.includes('import')) {
      
      // Extract the unused variable name
      const match = warning.message.match(/'([^']+)'/);
      if (match && match[1]) {
        unusedImports.push({
          name: match[1],
          line: warning.line - 1 // 0-based line index
        });
      }
    }
  }
  
  return unusedImports;
}

// Function to find all unused variables
function findUnusedVariables(content, warnings) {
  const unusedVars = [];
  
  // Look for warnings about unused variables
  for (const warning of warnings) {
    if (warning.message.includes('is assigned a value but never used') ||
        (warning.message.includes('is defined but never used') && 
         !warning.message.includes('import'))) {
      
      // Extract the unused variable name
      const match = warning.message.match(/'([^']+)'/);
      if (match && match[1]) {
        unusedVars.push({
          name: match[1],
          line: warning.line - 1 // 0-based line index
        });
      }
    }
  }
  
  return unusedVars;
}

// Try to get warnings from ESLint
const warnings = getLintWarnings();
if (warnings.length === 0) {
  console.log('No lint warnings found in this file');
  process.exit(0);
}

// Find unused imports and variables
const unusedImports = findUnusedImports(content, warnings);
const unusedVariables = findUnusedVariables(content, warnings);

console.log(`Found ${unusedImports.length} unused imports and ${unusedVariables.length} unused variables`);

// Fix unused imports by commenting them out
if (unusedImports.length > 0) {
  // Split content into lines
  const lines = content.split('\n');
  
  // For each unused import, look for the import statement
  for (const imp of unusedImports) {
    // Find all import statements containing the unused import
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      
      // Skip if line is already commented
      if (line.trim().startsWith('//')) continue;
      
      // Look for different import patterns
      if (line.includes(`import ${imp.name} from`) || 
          line.includes(`import { ${imp.name}`) || 
          line.includes(`, ${imp.name},`) || 
          line.includes(`, ${imp.name} }`) || 
          line.includes(`{ ${imp.name},`)) {
        
        // Specific case: named import in a list
        if (line.includes(`import {`) && line.includes(`} from`)) {
          // If it's a multi-import, only comment out the specific import
          const importPattern = new RegExp(`(\\{|,)\\s*${imp.name}\\s*(,|\\})`, 'g');
          
          if (importPattern.test(line)) {
            const newLine = line.replace(
              importPattern, 
              (match, prefix, suffix) => {
                // If it's the only import, comment out the whole line
                if (match === `{ ${imp.name} }`) {
                  lines[i] = `// ${line}`;
                  return match;
                }
                
                // If it's in the middle of a list, remove it
                if (prefix === ',' && suffix === ',') {
                  return ',';
                }
                
                // If it's at the start of a list
                if (prefix === '{' && suffix === ',') {
                  return '{';
                }
                
                // If it's at the end of a list
                if (prefix === ',' && suffix === '}') {
                  return '}';
                }
                
                return match;
              }
            );
            
            // If newLine is different, update it
            if (newLine !== line) {
              lines[i] = newLine;
              modified = true;
              console.log(`Fixed unused import: ${imp.name}`);
            }
          }
        } else {
          // Comment out the whole line for default imports
          lines[i] = `// ${line}`;
          modified = true;
          console.log(`Commented out unused import: ${imp.name}`);
        }
      }
    }
  }
  
  // Join lines back together
  content = lines.join('\n');
}

// Fix unused variables by prefixing with underscore
if (unusedVariables.length > 0) {
  // Split content into lines
  const lines = content.split('\n');
  
  // For each unused variable, find its declaration and add underscore
  for (const variable of unusedVariables) {
    const varName = variable.name;
    
    // Look for different variable declaration patterns
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      
      // Skip if line is already modified or commented
      if (line.includes(`_${varName}`) || line.trim().startsWith('//')) continue;
      
      // Check for different declaration patterns
      if ((line.includes(`const ${varName} =`) || 
           line.includes(`let ${varName} =`) || 
           line.includes(`var ${varName} =`)) && 
          !line.includes(`const ${varName}Ref`) && // Avoid renaming references
          !line.includes(`function ${varName}`)) {  // Avoid renaming functions
        
        // Replace the variable name with prefixed version
        lines[i] = line.replace(
          new RegExp(`(const|let|var)\\s+${varName}\\b`),
          `$1 _${varName}`
        );
        
        modified = true;
        issuesFixed++;
        console.log(`  Renamed unused variable: ${varName} -> _${varName}`);
      }
      
      // Check for destructuring pattern
      if (line.includes(`{ ${varName}`) || 
          line.includes(`, ${varName},`) || 
          line.includes(`, ${varName} }`)) {
        
        // Replace within destructuring
        lines[i] = line.replace(
          new RegExp(`(\\{|,)\\s*${varName}\\b(?!:)`, 'g'),
          `$1 ${varName}: _${varName}`
        );
        
        modified = true;
        issuesFixed++;
        console.log(`  Renamed destructured variable: ${varName} -> _${varName}`);
      }
    }
  }
  
  // Join lines back together
  content = lines.join('\n');
}

// Save the modified file
if (modified) {
  // Create backup
  fs.writeFileSync(`${filePath}.bak`, fs.readFileSync(filePath));
  
  // Write changes
  fs.writeFileSync(filePath, content);
  console.log(`  Fixed ${issuesFixed} lint issues in ${filePath}`);
  console.log(`  Backup created as ${filePath}.bak`);
} else {
  console.log(`  No automatic fixes were applied to ${filePath}`);
}

// Suggest checking hook dependencies
const hookIssues = warnings.filter(w => 
  w.ruleId === 'react-hooks/exhaustive-deps' || 
  (w.message.includes('dependency') && w.message.includes('useEffect'))
);

if (hookIssues.length > 0) {
  console.log(`\n  Found ${hookIssues.length} hook dependency issues that need manual review in ${filePath}`);
}

return { modified, issues: issuesFixed };
}
