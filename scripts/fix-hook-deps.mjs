#!/usr/bin/env node

/**
 * Fix Hook Dependencies
 * 
 * This script uses regex to find and fix common useEffect patterns with missing dependencies:
 * 1. Moves functions defined inside useEffect to useCallback
 * 2. Updates dependency arrays properly
 * 3. Works on individual files or entire directories
 * 
 * Usage:
 *   node scripts/fix-hook-deps.mjs path/to/file.js
 *   node scripts/fix-hook-deps.mjs path/to/directory
 */

import fs from 'fs';
import path from 'path';
import { execSync } from 'child_process';

// Track total fixes
const totalStats = {
  filesChecked: 0,
  filesModified: 0,
  hookDepsFixed: 0
};

// Get target path from args
const targetPath = process.argv[2];
if (!targetPath) {
  console.error('Please provide a file or directory path');
  process.exit(1);
}

// Check if path exists
if (!fs.existsSync(targetPath)) {
  console.error(`Path not found: ${targetPath}`);
  process.exit(1);
}

// Check if path is a directory
const isDirectory = fs.lstatSync(targetPath).isDirectory();

// Process files
if (isDirectory) {
  // Get all JS files in directory recursively
  const jsFiles = findJsFiles(targetPath);
  console.log(`Found ${jsFiles.length} JS files in ${targetPath}`);
  
  // Process each file
  jsFiles.forEach(file => {
    processFile(file);
  });
} else {
  // Process single file
  processFile(targetPath);
}

// Print summary
console.log(`
===== SUMMARY =====
Files checked: ${totalStats.filesChecked}
Files modified: ${totalStats.filesModified}
Hook dependencies fixed: ${totalStats.hookDepsFixed}
`);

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

// Process a single file
function processFile(filePath) {
  totalStats.filesChecked++;
  
  console.log(`Processing ${filePath}...`);
  
  // Read file content
  let content = fs.readFileSync(filePath, 'utf8');
  let modified = false;
  
  // Stats for this file
  const fileStats = {
    hookDepsFixed: 0
  };
  
  // Check if the file imports React
  if (!content.includes('react')) {
    console.log('  Not a React component, skipping');
    return;
  }
  
  // 1. Add useCallback import if missing
  if (content.includes('import React') && !content.includes('useCallback')) {
    // Different import patterns
    if (content.includes('import React from')) {
      content = content.replace(
        /import React(.*?)from 'react'/,
        "import React, { useCallback$1from 'react'"
      );
      modified = true;
    } else if (content.includes('import React,')) {
      content = content.replace(
        /import React, \{(.*?)\} from 'react'/,
        (match, imports) => {
          if (!imports.includes('useCallback')) {
            return `import React, {${imports.trim()}, useCallback} from 'react'`;
          }
          return match;
        }
      );
      modified = true;
    } else if (content.includes('import { ')) {
      content = content.replace(
        /import \{(.*?)\} from 'react'/,
        (match, imports) => {
          if (!imports.includes('useCallback')) {
            return `import {${imports.trim()}, useCallback} from 'react'`;
          }
          return match;
        }
      );
      modified = true;
    }
  }
  
  // 2. Find useEffect hooks with empty dependency arrays or missing dependencies
  const useEffectPattern = /useEffect\(\s*\(\)\s*=>\s*\{([\s\S]*?)(const|let|var|function|async function)\s+([a-zA-Z0-9_]+)\s*=\s*(async\s*)?((\(\)\s*=>)|(\(\)\s*{)|(\([^)]*\)\s*=>)|(\([^)]*\)\s*{))([\s\S]*?)\}(,\s*\[\s*\]|,\s*\[[^\]]*\]|)\s*\)/g;
  
  // Map to track generated useCallbacks
  const extractedFunctions = new Map();
  
  // First extract all functions from useEffect
  let match;
  while ((match = useEffectPattern.exec(content)) !== null) {
    const [fullMatch, beforeFunc, declarationType, funcName, isAsync, funcStart] = match;
    
    // Only proceed if this is a real function that needs extraction
    if (funcName && (funcStart.includes('=>') || funcStart.includes('{'))) {
      // Extract the function body
      const funcBodyPattern = new RegExp(`(const|let|var|function|async function)\\s+${funcName}\\s*=\\s*(async\\s*)?(\\(\\)\\s*=>|\\(\\)\\s*{|\\([^)]*\\)\\s*=>|\\([^)]*\\)\\s*{)([\\s\\S]*?)\\}\\s*;`, 'g');
      const funcBodyMatch = funcBodyPattern.exec(fullMatch);
      
      if (funcBodyMatch) {
        const [fullFuncMatch, , , , funcBody] = funcBodyMatch;
        
        // Create useCallback version of the function
        let paramPattern = /\(([^)]*)\)/;
        let paramMatch = paramPattern.exec(funcStart);
        let params = paramMatch ? paramMatch[1] : '';
        
        // Determine if the function is async
        const asyncPrefix = funcStart.includes('async') || isAsync ? 'async ' : '';
        
        // Create useCallback with empty deps for now
        const useCallbackFunc = `
const ${funcName} = useCallback(${asyncPrefix}(${params}) => {${funcBody}}, []);`;
        
        extractedFunctions.set(funcName, {
          originalCode: fullFuncMatch,
          newCode: useCallbackFunc,
          callPattern: new RegExp(`${funcName}\\s*\\(`, 'g')
        });
        
        modified = true;
        fileStats.hookDepsFixed++;
      }
    }
  }
  
  // Apply the extracted functions
  if (extractedFunctions.size > 0) {
    // Find the component declaration
    const componentPattern = /(function|const)\s+([A-Z][a-zA-Z0-9_]*)\s*=\s*(\(|\{|props|\(\s*props)/;
    const componentMatch = componentPattern.exec(content);
    
    if (componentMatch) {
      const componentName = componentMatch[2];
      console.log(`  Found component: ${componentName}`);
      
      // Find where to insert the extracted functions (after useState/useEffect declarations)
      const lastHookPattern = /const\s+\[[^\]]+\]\s*=\s*useState\([^;]*;\s*(?=\s*)/g;
      let lastHookMatch;
      let lastHookPos = -1;
      
      while ((lastHookMatch = lastHookPattern.exec(content)) !== null) {
        lastHookPos = lastHookMatch.index + lastHookMatch[0].length;
      }
      
      // If no useState found, try after component declaration
      if (lastHookPos === -1) {
        lastHookPos = componentMatch.index + componentMatch[0].length;
      }
      
      if (lastHookPos !== -1) {
        // Insert all extracted functions
        let insertCode = '';
        extractedFunctions.forEach(func => {
          insertCode += func.newCode;
        });
        
        // Insert at the appropriate position
        content = content.slice(0, lastHookPos) + insertCode + content.slice(lastHookPos);
        
        // Now remove the original functions from useEffect bodies
        extractedFunctions.forEach(func => {
          content = content.replace(func.originalCode, '');
        });
        
        // Update useEffect dependency arrays to include the extracted functions
        extractedFunctions.forEach((func, funcName) => {
          // Find useEffect calls that contain this function call
          const effectCallPattern = new RegExp(`useEffect\\(\\s*\\(\\)\\s*=>\\s*\\{([\\s\\S]*?)${funcName}\\s*\\(([\\s\\S]*?)\\}(,\\s*\\[([^\\]]*)\\]|)\\s*\\)`, 'g');
          content = content.replace(effectCallPattern, (match, before, after, depsArray, deps) => {
            if (!depsArray || depsArray === ',[]') {
              // No deps array or empty array
              return `useEffect(() => {${before}${funcName}(${after}}, [${funcName}])`;
            } else if (deps && !deps.includes(funcName)) {
              // Has deps array but missing this function
              return `useEffect(() => {${before}${funcName}(${after}}, [${deps ? deps + ', ' : ''}${funcName}])`;
            }
            return match; // No change needed
          });
        });
      }
    }
  }
  
  // 3. For useCallback, analyze the code to find used state/props and add to dependencies
  extractedFunctions.forEach((func, funcName) => {
    // Simple regex to find variables used inside the function body
    // This is a simplified approach - a real solution would need more complex analysis
    const usedVarsPattern = /\b([a-zA-Z_][a-zA-Z0-9_]*)\b/g;
    const funcBody = func.newCode;
    const usedVars = new Set();
    
    let varMatch;
    while ((varMatch = usedVarsPattern.exec(funcBody)) !== null) {
      const varName = varMatch[1];
      
      // Skip common keywords, constants, and function name itself
      if (
        varName !== 'const' && 
        varName !== 'let' && 
        varName !== 'var' && 
        varName !== 'function' && 
        varName !== 'return' && 
        varName !== 'if' && 
        varName !== 'else' && 
        varName !== 'for' && 
        varName !== 'while' && 
        varName !== 'switch' && 
        varName !== 'case' && 
        varName !== 'break' && 
        varName !== 'continue' && 
        varName !== 'true' && 
        varName !== 'false' && 
        varName !== 'null' && 
        varName !== 'undefined' && 
        varName !== 'try' && 
        varName !== 'catch' && 
        varName !== 'finally' && 
        varName !== 'async' && 
        varName !== 'await' && 
        varName !== funcName && 
        !varName.startsWith('set') && // Skip setters from useState
        !varName.startsWith('_') && // Skip internal variables
        varName !== 'document' && 
        varName !== 'window'
      ) {
        // Check if this is a state variable or prop in component
        // We're looking for useState declarations and props
        if (
          content.includes(`const [${varName}, set`) || 
          content.includes(`const {`) && 
          content.includes(`${varName}`) && 
          content.includes(`} =`)
        ) {
          usedVars.add(varName);
        }
      }
    }
    
    // Add t, i18n and isEnabled as common dependencies
    if (content.includes('const { t } =') && funcBody.includes('t(')) {
      usedVars.add('t');
    }
    if (content.includes('const { isEnabled } =') && funcBody.includes('isEnabled')) {
      usedVars.add('isEnabled');
    }
    
    // Update the useCallback dependency array
    if (usedVars.size > 0) {
      const deps = Array.from(usedVars).join(', ');
      content = content.replace(
        new RegExp(`const ${funcName} = useCallback\\([^,]*}, \\[\\]\\)`),
        `const ${funcName} = useCallback($1}, [${deps}])`
      );
    }
  });
  
  // Save changes if modified
  if (modified) {
    // Create backup
    fs.writeFileSync(`${filePath}.bak`, fs.readFileSync(filePath));
    
    // Write changes
    fs.writeFileSync(filePath, content);
    
    console.log(`  Fixed ${fileStats.hookDepsFixed} hook dependencies in ${filePath}`);
    console.log(`  Backup created at ${filePath}.bak`);
    
    totalStats.filesModified++;
    totalStats.hookDepsFixed += fileStats.hookDepsFixed;
  } else {
    console.log(`  No hook issues found in ${filePath}`);
  }
}
