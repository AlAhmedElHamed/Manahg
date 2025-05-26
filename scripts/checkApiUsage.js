#!/usr/bin/env node

/**
 * API Usage Scanner
 * 
 * This script scans the codebase to identify files using real API calls vs. mock data.
 * It helps ensure that all components have proper mock data implementation.
 */

const fs = require('fs');
const path = require('path');
const glob = require('glob');
const chalk = require('chalk');

// Check if glob is installed
try {
  require.resolve('glob');
  require.resolve('chalk');
} catch (e) {
  console.error('Required dependencies not found. Installing...');
  require('child_process').execSync('npm install glob chalk --save-dev', {
    stdio: 'inherit',
    cwd: path.resolve(__dirname, '..')
  });
}

// Patterns to look for
const realApiPatterns = [
  /axios\.(get|post|put|delete|patch)\(/,
  /fetch\(/,
  /\.api\./,
  /new XMLHttpRequest\(/
];

const mockDataPatterns = [
  /mock(Data|Response|Service)/i,
  /faker\./,
  /isMockDataEnabled/,
  /getMock[A-Z]/
];

// Track files and their API usage
const apiUsage = {
  realApiOnly: [],
  mockDataOnly: [],
  both: [],
  neither: []
};

// Directories to scan
const directories = [
  'src/components',
  'src/pages',
  'src/views',
  'src/containers',
  'src/services',
  'src/hooks',
  'src/utils'
];

// File extensions to scan
const extensions = ['js', 'jsx', 'ts', 'tsx'];

// Get all matching files
console.log(chalk.blue('Scanning codebase for API usage...'));

const srcPath = path.resolve(__dirname, '../src');
if (!fs.existsSync(srcPath)) {
  console.error(chalk.red(`Error: Source directory not found at ${srcPath}`));
  process.exit(1);
}

const files = directories.flatMap(dir => {
  const dirPath = path.resolve(__dirname, '..', dir);
  if (!fs.existsSync(dirPath)) {
    console.log(chalk.yellow(`Warning: Directory not found: ${dir}`));
    return [];
  }
  
  return glob.sync(`${dirPath}/**/*.{${extensions.join(',')}}`, { 
    ignore: '**/node_modules/**' 
  });
});

console.log(chalk.green(`Found ${files.length} files to analyze`));

// Analyze each file
files.forEach(file => {
  try {
    const content = fs.readFileSync(file, 'utf8');
    
    const hasRealApi = realApiPatterns.some(pattern => pattern.test(content));
    const hasMockData = mockDataPatterns.some(pattern => pattern.test(content));
    
    const relativePath = path.relative(path.resolve(__dirname, '..'), file);
    
    if (hasRealApi && hasMockData) {
      apiUsage.both.push(relativePath);
    } else if (hasRealApi) {
      apiUsage.realApiOnly.push(relativePath);
    } else if (hasMockData) {
      apiUsage.mockDataOnly.push(relativePath);
    } else {
      apiUsage.neither.push(relativePath);
    }
  } catch (error) {
    console.error(chalk.red(`Error reading file ${file}: ${error.message}`));
  }
});

// Generate report
console.log('\n' + chalk.blue.bold('API Usage Report'));
console.log(chalk.blue('================'));
console.log(`Total files scanned: ${chalk.bold(files.length)}`);
console.log(`Files using ${chalk.red('real API only')}: ${chalk.bold(apiUsage.realApiOnly.length)}`);
console.log(`Files using ${chalk.green('mock data only')}: ${chalk.bold(apiUsage.mockDataOnly.length)}`);
console.log(`Files using ${chalk.yellow('both')}: ${chalk.bold(apiUsage.both.length)}`);
console.log(`Files using ${chalk.gray('neither')}: ${chalk.bold(apiUsage.neither.length)}`);

// Show files using real API only (these need mock data implementation)
if (apiUsage.realApiOnly.length > 0) {
  console.log('\n' + chalk.red.bold('Files using real API only (need mock data implementation):'));
  apiUsage.realApiOnly.forEach(file => console.log(chalk.red(`- ${file}`)));
}

// Write detailed report to file
const report = {
  summary: {
    totalFiles: files.length,
    realApiOnly: apiUsage.realApiOnly.length,
    mockDataOnly: apiUsage.mockDataOnly.length,
    both: apiUsage.both.length,
    neither: apiUsage.neither.length
  },
  details: apiUsage
};

const reportPath = path.resolve(__dirname, '../api-usage-report.json');
fs.writeFileSync(reportPath, JSON.stringify(report, null, 2));
console.log(`\nDetailed report written to ${chalk.bold('api-usage-report.json')}`);

// Calculate coverage
const mockDataCoverage = ((apiUsage.mockDataOnly.length + apiUsage.both.length) / 
  (apiUsage.realApiOnly.length + apiUsage.mockDataOnly.length + apiUsage.both.length) * 100).toFixed(2);

console.log(`\nMock data coverage: ${chalk.bold(mockDataCoverage + '%')}`);

// Exit with error if there are files using real API only
if (apiUsage.realApiOnly.length > 0) {
  console.log(chalk.yellow('\nWarning: Some files are using real API calls without mock data implementation.'));
  console.log(chalk.yellow('Consider adding mock data support to these files.'));
}

// Add a summary of directories
console.log('\n' + chalk.blue.bold('Directory Summary'));
console.log(chalk.blue('================'));

const directorySummary = {};
files.forEach(file => {
  const dir = path.dirname(file).split(path.sep).slice(-2).join(path.sep);
  if (!directorySummary[dir]) {
    directorySummary[dir] = { total: 0, realApiOnly: 0, mockDataOnly: 0, both: 0, neither: 0 };
  }
  
  directorySummary[dir].total++;
  
  const relativePath = path.relative(path.resolve(__dirname, '..'), file);
  if (apiUsage.realApiOnly.includes(relativePath)) {
    directorySummary[dir].realApiOnly++;
  } else if (apiUsage.mockDataOnly.includes(relativePath)) {
    directorySummary[dir].mockDataOnly++;
  } else if (apiUsage.both.includes(relativePath)) {
    directorySummary[dir].both++;
  } else {
    directorySummary[dir].neither++;
  }
});

// Display directory summary
Object.entries(directorySummary)
  .sort((a, b) => b[1].realApiOnly - a[1].realApiOnly)
  .forEach(([dir, stats]) => {
    const coverage = ((stats.mockDataOnly + stats.both) / 
      (stats.realApiOnly + stats.mockDataOnly + stats.both) * 100 || 0).toFixed(2);
    
    console.log(`${dir}: ${chalk.bold(stats.total)} files, ${chalk.red(stats.realApiOnly)} real API only, ${chalk.green(stats.mockDataOnly)} mock data only, ${chalk.yellow(stats.both)} both, ${chalk.gray(stats.neither)} neither, ${chalk.bold(coverage + '%')} coverage`);
  });

console.log('\nDone!');
