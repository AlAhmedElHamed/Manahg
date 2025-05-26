#!/usr/bin/env node

/**
 * Lint Analyzer for CourseFunnels
 * 
 * This script scans the codebase for common linting issues:
 * - Unused imports
 * - Unused variables
 * - Missing dependencies in useEffect
 * - And other ESLint warnings
 * 
 * Run with: node scripts/lint-analyzer.js
 */

// Use CommonJS for Node.js built-ins
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

// Use basic color functions instead of chalk since we're in a CommonJS module
const colors = {
  red: (text) => `\x1b[31m${text}\x1b[0m`,
  green: (text) => `\x1b[32m${text}\x1b[0m`,
  yellow: (text) => `\x1b[33m${text}\x1b[0m`,
  blue: (text) => `\x1b[34m${text}\x1b[0m`
};

// Configuration
const SOURCE_DIR = path.join(process.cwd(), 'frontend/src');
const REPORT_FILE = path.join(process.cwd(), 'lint-issues.md');
const FILE_EXTENSIONS = ['.js', '.jsx', '.ts', '.tsx'];

// Issue categories
const ISSUE_TYPES = {
  UNUSED_IMPORT: 'Unused Import',
  UNUSED_VARIABLE: 'Unused Variable',
  MISSING_DEPENDENCY: 'Missing Dependency in useEffect',
  UNUSED_COMPONENT: 'Component Defined but Never Used',
  OTHER: 'Other ESLint Warning'
};

// Main data structure to store issues
const issues = {
  summary: {
    totalFiles: 0,
    filesWithIssues: 0,
    totalIssues: 0,
    issuesByType: {}
  },
  fileIssues: {}
};

// Initialize issue type counters
Object.values(ISSUE_TYPES).forEach(type => {
  issues.summary.issuesByType[type] = 0;
});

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
 * Runs ESLint on a file and parses the output
 */
function lintFile(filePath) {
  try {
    const relativePath = path.relative(process.cwd(), filePath);
    console.log(colors.blue(`Analyzing ${relativePath}...`));
    
    // Run ESLint with JSON output format
    const result = execSync(`npx eslint "${filePath}" --format json`, { 
      encoding: 'utf-8',
      stdio: ['pipe', 'pipe', 'ignore'] // Ignore stderr to prevent error messages in console
    });
    
    const lintResults = JSON.parse(result);
    if (!lintResults || !lintResults.length || !lintResults[0].messages.length) {
      return null; // No issues found
    }
    
    return parseESLintMessages(lintResults[0].messages, relativePath);
  } catch (error) {
    // If eslint command fails, it might be due to syntax error or eslint not being installed
    if (error.stdout) {
      try {
        const lintResults = JSON.parse(error.stdout);
        return parseESLintMessages(lintResults[0].messages, path.relative(process.cwd(), filePath));
      } catch (e) {
        console.error(colors.red(`Error parsing ESLint output for ${filePath}: ${e.message}`));
      }
    } else {
      console.error(colors.red(`Error running ESLint on ${filePath}: ${error.message}`));
    }
    return null;
  }
}

/**
 * Parses ESLint messages and categorizes them
 */
function parseESLintMessages(messages, filePath) {
  const fileIssues = {
    unusedImports: [],
    unusedVariables: [],
    missingDependencies: [],
    unusedComponents: [],
    other: []
  };
  
  messages.forEach(message => {
    // Skip errors, only process warnings
    if (message.severity !== 1) return;
    
    const issue = {
      line: message.line,
      column: message.column,
      message: message.message,
      ruleId: message.ruleId
    };
    
    // Categorize issue based on message content or rule ID
    if (message.message.includes('is defined but never used') && 
        message.message.includes('import')) {
      fileIssues.unusedImports.push(issue);
      issues.summary.issuesByType[ISSUE_TYPES.UNUSED_IMPORT]++;
    } else if (message.message.includes('is assigned a value but never used') ||
              (message.message.includes('is defined but never used') && 
               !message.message.includes('import'))) {
      if (message.message.includes('Component') || 
          message.message.includes('function') && 
          message.message.includes('Component')) {
        fileIssues.unusedComponents.push(issue);
        issues.summary.issuesByType[ISSUE_TYPES.UNUSED_COMPONENT]++;
      } else {
        fileIssues.unusedVariables.push(issue);
        issues.summary.issuesByType[ISSUE_TYPES.UNUSED_VARIABLE]++;
      }
    } else if (message.ruleId === 'react-hooks/exhaustive-deps' || 
              message.message.includes('dependency') && 
              message.message.includes('useEffect')) {
      fileIssues.missingDependencies.push(issue);
      issues.summary.issuesByType[ISSUE_TYPES.MISSING_DEPENDENCY]++;
    } else {
      fileIssues.other.push(issue);
      issues.summary.issuesByType[ISSUE_TYPES.OTHER]++;
    }
  });
  
  // Count total issues for this file
  const totalIssuesInFile = Object.values(fileIssues).reduce((sum, issues) => sum + issues.length, 0);
  
  if (totalIssuesInFile > 0) {
    issues.fileIssues[filePath] = fileIssues;
    issues.summary.filesWithIssues++;
    issues.summary.totalIssues += totalIssuesInFile;
    return fileIssues;
  }
  
  return null;
}

/**
 * Generates a Markdown report of issues
 */
function generateReport() {
  const { summary, fileIssues } = issues;
  
  let report = `# Lint Analysis Report\n\n`;
  report += `Generated on: ${new Date().toLocaleString()}\n\n`;
  
  report += `## Summary\n\n`;
  report += `- Total files scanned: ${summary.totalFiles}\n`;
  report += `- Files with issues: ${summary.filesWithIssues}\n`;
  report += `- Total issues: ${summary.totalIssues}\n\n`;
  
  report += `### Issues by Type\n\n`;
  Object.entries(summary.issuesByType).forEach(([type, count]) => {
    report += `- ${type}: ${count}\n`;
  });
  
  report += `\n## Issues by File\n\n`;
  
  // Sort files by number of issues (descending)
  const sortedFiles = Object.entries(fileIssues)
    .sort((a, b) => {
      const countA = Object.values(a[1]).reduce((sum, issues) => sum + issues.length, 0);
      const countB = Object.values(b[1]).reduce((sum, issues) => sum + issues.length, 0);
      return countB - countA;
    });
  
  sortedFiles.forEach(([filePath, fileIssue]) => {
    const totalIssuesInFile = Object.values(fileIssue).reduce((sum, issues) => sum + issues.length, 0);
    report += `### ${filePath} (${totalIssuesInFile} issues)\n\n`;
    
    if (fileIssue.unusedImports.length > 0) {
      report += `#### Unused Imports (${fileIssue.unusedImports.length})\n\n`;
      fileIssue.unusedImports.forEach(issue => {
        report += `- Line ${issue.line}: ${issue.message}\n`;
      });
      report += '\n';
    }
    
    if (fileIssue.unusedVariables.length > 0) {
      report += `#### Unused Variables (${fileIssue.unusedVariables.length})\n\n`;
      fileIssue.unusedVariables.forEach(issue => {
        report += `- Line ${issue.line}: ${issue.message}\n`;
      });
      report += '\n';
    }
    
    if (fileIssue.unusedComponents.length > 0) {
      report += `#### Unused Components (${fileIssue.unusedComponents.length})\n\n`;
      fileIssue.unusedComponents.forEach(issue => {
        report += `- Line ${issue.line}: ${issue.message}\n`;
      });
      report += '\n';
    }
    
    if (fileIssue.missingDependencies.length > 0) {
      report += `#### Missing Dependencies in useEffect (${fileIssue.missingDependencies.length})\n\n`;
      fileIssue.missingDependencies.forEach(issue => {
        report += `- Line ${issue.line}: ${issue.message}\n`;
      });
      report += '\n';
    }
    
    if (fileIssue.other.length > 0) {
      report += `#### Other Issues (${fileIssue.other.length})\n\n`;
      fileIssue.other.forEach(issue => {
        report += `- Line ${issue.line}: ${issue.message} (${issue.ruleId})\n`;
      });
      report += '\n';
    }
  });
  
  report += `\n## Fixing Common Issues\n\n`;
  report += `### Unused Imports\n\n`;
  report += `Remove the import statement, or comment it out if you plan to use it in the future.\n\n`;
  
  report += `### Unused Variables\n\n`;
  report += `- Remove the variable if it's not needed\n`;
  report += `- Prefix with underscore (_variableName) to indicate it's intentionally unused\n`;
  report += `- Use destructuring to only extract what you need\n\n`;
  
  report += `### Missing Dependencies in useEffect\n\n`;
  report += `Add the missing variables to the dependency array:\n\n`;
  report += "```javascript\n";
  report += "useEffect(() => {\n";
  report += "  // Effect code that uses variables\n";
  report += "}, [variable1, variable2]); // Add all variables used inside\n";
  report += "```\n\n";
  
  report += `### Unused Components\n\n`;
  report += `- Export the component if it might be used elsewhere: \`export const MyComponent = () => {...}\`\n`;
  report += `- Remove it if it's not needed\n`;
  report += `- Comment it out if you plan to use it in the future\n\n`;
  
  return report;
}

/**
 * Main function to run the analysis
 */
async function main() {
  console.log(colors.green('Starting lint analysis...'));
  
  // Collect all source files
  const files = collectFiles(SOURCE_DIR);
  issues.summary.totalFiles = files.length;
  
  console.log(colors.green(`Found ${files.length} files to analyze.`));
  
  // Analyze each file
  for (const file of files) {
    lintFile(file);
  }
  
  // Generate and save report
  const report = generateReport();
  fs.writeFileSync(REPORT_FILE, report);
  
  console.log(colors.green(`\nAnalysis complete!`));
  console.log(colors.green(`Found ${issues.summary.totalIssues} issues in ${issues.summary.filesWithIssues} files.`));
  console.log(colors.green(`Report saved to ${REPORT_FILE}`));
  
  // Print summary to console
  console.log(colors.yellow('\nIssue Summary:'));
  Object.entries(issues.summary.issuesByType).forEach(([type, count]) => {
    console.log(`${type}: ${count}`);
  });
  
  // List top 5 files with most issues
  const topFiles = Object.entries(issues.fileIssues)
    .sort((a, b) => {
      const countA = Object.values(a[1]).reduce((sum, issues) => sum + issues.length, 0);
      const countB = Object.values(b[1]).reduce((sum, issues) => sum + issues.length, 0);
      return countB - countA;
    })
    .slice(0, 5);
  
  if (topFiles.length > 0) {
    console.log(colors.yellow('\nTop 5 files with most issues:'));
    topFiles.forEach(([filePath, fileIssue]) => {
      const totalIssuesInFile = Object.values(fileIssue).reduce((sum, issues) => sum + issues.length, 0);
      console.log(`${filePath}: ${totalIssuesInFile} issues`);
    });
  }
}

// Run the script
main().catch(error => {
  console.error(colors.red(`Error: ${error.message}`));
  process.exit(1);
});
