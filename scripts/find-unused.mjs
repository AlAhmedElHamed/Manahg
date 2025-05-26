#!/usr/bin/env node

/**
 * Simple unused imports and variables finder for CourseFunnels
 * 
 * This script scans JS/JSX files to find potential lint issues:
 * - Unused imports
 * - Unused variables
 * - Hook dependency issues
 * 
 * Run with: node scripts/find-unused.mjs
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

// ES Module equivalents for __dirname
const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Configuration
const SOURCE_DIR = path.join(path.resolve(), 'frontend/src');
const REPORT_FILE = path.join(path.resolve(), 'lint-issues.md');
const FILE_EXTENSIONS = ['.js', '.jsx', '.ts', '.tsx'];

// Issue tracking
const issues = {
  files: 0,
  filesWithIssues: 0,
  totalIssues: 0,
  unusedImports: 0,
  unusedVariables: 0,
  hookIssues: 0,
  fileIssues: {}
};

// Regex patterns for finding issues
const PATTERNS = {
  // For imports in format: import { X, Y } from 'package';
  IMPORT_NAMED: /import\s+\{\s*([^}]+)\s*\}\s+from\s+['"][^'"]+['"];?/g,
  // For imports in format: import X from 'package';
  IMPORT_DEFAULT: /import\s+([A-Za-z0-9_$]+)\s+from\s+['"][^'"]+['"];?/g,
  // For destructured variables: const { a, b, c } = something;
  DESTRUCTURED_VARS: /(?:const|let|var)\s+\{\s*([^}]+)\s*\}\s*=\s*[^;]+;?/g,
  // For regular variables: const x = something;
  REGULAR_VARS: /(?:const|let|var)\s+([A-Za-z0-9_$]+)\s*=\s*[^;]+;?/g,
  // For useEffect: useEffect(() => { ... }, [dependencies]);
  USE_EFFECT: /useEffect\(\s*\(\)\s*=>\s*\{[\s\S]*?\},\s*\[(.*?)\]\s*\);?/g
};

/**
 * Walks through directory and collects all files with specified extensions
 */
function collectFiles(dir, fileList = []) {
  const files = fs.readdirSync(dir);
  
  files.forEach(file => {
    const filePath = path.join(dir, file);
    const stat = fs.statSync(filePath);
    
    if (stat.isDirectory()) {
      collectFiles(filePath, fileList);
    } else {
      const ext = path.extname(filePath);
      if (FILE_EXTENSIONS.includes(ext)) {
        fileList.push(filePath);
      }
    }
  });
  
  return fileList;
}

/**
 * Analyze a file for potential lint issues
 */
function analyzeFile(filePath) {
  const relativePath = path.relative(path.resolve(), filePath);
  console.log(`Analyzing ${relativePath}...`);
  
  try {
    const content = fs.readFileSync(filePath, 'utf-8');
    const fileIssues = {
      unusedImports: [],
      unusedVariables: [],
      hookIssues: []
    };
    
    // Extract all imports and variables
    const imports = extractImports(content);
    const variables = extractVariables(content);
    const hookIssues = findHookIssues(content);
    
    // Find potentially unused imports
    for (const imp of imports) {
      // Basic check: if the import name doesn't appear elsewhere in the file (except in the import statement)
      const importRegex = new RegExp(`\\b${imp}\\b`, 'g');
      const matches = content.match(importRegex) || [];
      
      // Count occurrences and check if it's likely unused
      // This is a simple heuristic - we subtract 1 for the import statement itself
      if (matches.length <= 1) {
        fileIssues.unusedImports.push({
          name: imp,
          message: `'${imp}' is imported but appears to be unused`
        });
        issues.unusedImports++;
      }
    }
    
    // Find potentially unused variables
    for (const variable of variables) {
      // Skip short variable names (likely to be false positives)
      if (variable.length <= 1) continue;
      
      const variableRegex = new RegExp(`\\b${variable}\\b`, 'g');
      const matches = content.match(variableRegex) || [];
      
      // Count occurrences and check if it's likely unused
      // We subtract 1 for the declaration itself
      if (matches.length <= 1) {
        fileIssues.unusedVariables.push({
          name: variable,
          message: `'${variable}' is declared but appears to be unused`
        });
        issues.unusedVariables++;
      }
    }
    
    // Add hook issues
    fileIssues.hookIssues = hookIssues;
    issues.hookIssues += hookIssues.length;
    
    // Calculate total issues for this file
    const totalIssuesInFile = 
      fileIssues.unusedImports.length + 
      fileIssues.unusedVariables.length +
      fileIssues.hookIssues.length;
    
    if (totalIssuesInFile > 0) {
      issues.fileIssues[relativePath] = fileIssues;
      issues.filesWithIssues++;
      issues.totalIssues += totalIssuesInFile;
    }
    
  } catch (error) {
    console.error(`Error analyzing ${filePath}: ${error.message}`);
  }
}

/**
 * Extract imports from file content
 */
function extractImports(content) {
  const imports = [];
  
  // Extract named imports
  let match;
  while ((match = PATTERNS.IMPORT_NAMED.exec(content)) !== null) {
    if (match[1]) {
      const namedImports = match[1].split(',').map(imp => imp.trim().split(' as ')[0].trim());
      imports.push(...namedImports);
    }
  }
  
  // Extract default imports
  PATTERNS.IMPORT_DEFAULT.lastIndex = 0;
  while ((match = PATTERNS.IMPORT_DEFAULT.exec(content)) !== null) {
    if (match[1]) {
      imports.push(match[1].trim());
    }
  }
  
  return imports;
}

/**
 * Extract variables from file content
 */
function extractVariables(content) {
  const variables = [];
  
  // Extract destructured variables
  let match;
  while ((match = PATTERNS.DESTRUCTURED_VARS.exec(content)) !== null) {
    if (match[1]) {
      const destructuredVars = match[1].split(',').map(v => v.trim().split(':')[0].trim());
      variables.push(...destructuredVars);
    }
  }
  
  // Extract regular variables
  PATTERNS.REGULAR_VARS.lastIndex = 0;
  while ((match = PATTERNS.REGULAR_VARS.exec(content)) !== null) {
    if (match[1]) {
      variables.push(match[1].trim());
    }
  }
  
  return variables;
}

/**
 * Find potential useEffect hook issues
 */
function findHookIssues(content) {
  const issues = [];
  
  // Look for useEffect hooks
  let match;
  while ((match = PATTERNS.USE_EFFECT.exec(content)) !== null) {
    const dependencies = match[1].trim();
    const effectBody = match[0];
    
    // Empty dependency array - might be intentional but flag it
    if (dependencies === '') {
      issues.push({
        message: 'useEffect has empty dependency array but might use variables from outer scope'
      });
      continue;
    }
    
    // Simple check: look for variables in the effect body that aren't in the dependency array
    const dependencyList = dependencies.split(',').map(d => d.trim());
    
    // Extract all identifiers that look like variables (crude approximation)
    const usedIdentifiers = extractIdentifiersFromCode(effectBody);
    
    // Check for potentially missing dependencies
    for (const id of usedIdentifiers) {
      // Skip if it's in the dependencies array or is a common global
      if (dependencyList.includes(id) || isLikelyGlobal(id)) continue;
      
      // Skip state setters (they don't need to be dependencies)
      if (id.startsWith('set') && id.length > 3 && id[3] === id[3].toUpperCase()) continue;
      
      issues.push({
        message: `useEffect might be missing dependency: ${id}`
      });
    }
  }
  
  return issues;
}

/**
 * Extract potential variable identifiers from code
 */
function extractIdentifiersFromCode(code) {
  // This is a very simplified approach - not as accurate as a proper parser
  // Extract anything that looks like a variable reference
  const identifierMatches = code.match(/\b[A-Za-z_$][A-Za-z0-9_$]*\b/g) || [];
  
  // Filter out keywords, built-ins, etc.
  return [...new Set(identifierMatches)].filter(id => !isKeyword(id));
}

/**
 * Check if identifier is a JavaScript keyword or common built-in
 */
function isKeyword(id) {
  const keywords = [
    'if', 'else', 'for', 'while', 'do', 'switch', 'case', 'default',
    'try', 'catch', 'finally', 'throw', 'return', 'break', 'continue',
    'function', 'class', 'const', 'let', 'var', 'new', 'this', 'super',
    'import', 'export', 'from', 'async', 'await', 'true', 'false', 'null',
    'undefined', 'typeof', 'instanceof', 'in', 'of', 'useEffect', 'useState',
    'useRef', 'useCallback', 'useMemo', 'useContext'
  ];
  
  return keywords.includes(id);
}

/**
 * Check if identifier is likely a global (built-in or DOM)
 */
function isLikelyGlobal(id) {
  const globals = [
    'window', 'document', 'console', 'localStorage', 'sessionStorage',
    'setTimeout', 'setInterval', 'clearTimeout', 'clearInterval',
    'fetch', 'alert', 'confirm', 'prompt', 'Math', 'Date', 'JSON',
    'Object', 'Array', 'String', 'Number', 'Boolean', 'RegExp', 'Map', 'Set'
  ];
  
  return globals.includes(id);
}

/**
 * Generate a report of issues found
 */
function generateReport() {
  let report = `# Lint Issues Report\n\n`;
  report += `Generated on: ${new Date().toLocaleString()}\n\n`;
  
  report += `## Summary\n\n`;
  report += `- Files scanned: ${issues.files}\n`;
  report += `- Files with issues: ${issues.filesWithIssues}\n`;
  report += `- Total issues: ${issues.totalIssues}\n`;
  report += `  - Unused imports: ${issues.unusedImports}\n`;
  report += `  - Unused variables: ${issues.unusedVariables}\n`;
  report += `  - Hook dependency issues: ${issues.hookIssues}\n\n`;
  
  report += `## Issues by File\n\n`;
  
  // Sort files by number of issues (descending)
  const sortedFiles = Object.entries(issues.fileIssues)
    .sort((a, b) => {
      const countA = Object.values(a[1]).reduce((sum, arr) => sum + arr.length, 0);
      const countB = Object.values(b[1]).reduce((sum, arr) => sum + arr.length, 0);
      return countB - countA;
    });
  
  sortedFiles.forEach(([filePath, fileIssue]) => {
    const totalIssuesInFile = 
      fileIssue.unusedImports.length + 
      fileIssue.unusedVariables.length +
      fileIssue.hookIssues.length;
    
    report += `### ${filePath} (${totalIssuesInFile} issues)\n\n`;
    
    if (fileIssue.unusedImports.length > 0) {
      report += `#### Unused Imports (${fileIssue.unusedImports.length})\n\n`;
      fileIssue.unusedImports.forEach(issue => {
        report += `- ${issue.message}\n`;
      });
      report += '\n';
    }
    
    if (fileIssue.unusedVariables.length > 0) {
      report += `#### Unused Variables (${fileIssue.unusedVariables.length})\n\n`;
      fileIssue.unusedVariables.forEach(issue => {
        report += `- ${issue.message}\n`;
      });
      report += '\n';
    }
    
    if (fileIssue.hookIssues.length > 0) {
      report += `#### Hook Issues (${fileIssue.hookIssues.length})\n\n`;
      fileIssue.hookIssues.forEach(issue => {
        report += `- ${issue.message}\n`;
      });
      report += '\n';
    }
  });
  
  report += `\n## How to Fix Common Issues\n\n`;
  report += `### Unused Imports\n\n`;
  report += `- Remove the import if it's not needed\n`;
  report += `- Comment it out if you plan to use it in the future\n\n`;
  
  report += `### Unused Variables\n\n`;
  report += `- Remove the variable if it's not needed\n`;
  report += `- Prefix with underscore (_variableName) to indicate it's intentionally unused\n`;
  report += `- Use destructuring to only extract what you need\n\n`;
  
  report += `### Hook Dependency Issues\n\n`;
  report += `- Add missing dependencies to the dependency array\n`;
  report += `- If you intentionally want to exclude a dependency, move it outside the effect or use useCallback/useMemo\n`;
  report += `- Consider using the eslint-plugin-react-hooks package for more accurate detection\n\n`;
  
  return report;
}

// Main function
function main() {
  console.log('Starting analysis...');
  
  // Collect all source files
  const files = collectFiles(SOURCE_DIR);
  issues.files = files.length;
  
  console.log(`Found ${files.length} files to analyze`);
  
  // Analyze each file
  files.forEach(file => {
    analyzeFile(file);
  });
  
  // Generate and save report
  const report = generateReport();
  fs.writeFileSync(REPORT_FILE, report);
  
  console.log(`\nAnalysis complete!`);
  console.log(`Found ${issues.totalIssues} issues in ${issues.filesWithIssues} files`);
  console.log(`- Unused imports: ${issues.unusedImports}`);
  console.log(`- Unused variables: ${issues.unusedVariables}`);
  console.log(`- Hook dependency issues: ${issues.hookIssues}`);
  console.log(`Report saved to ${REPORT_FILE}`);
}

// Run the script
main();
