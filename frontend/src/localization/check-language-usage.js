const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

// Define patterns to search for with more accurate regex patterns
const patterns = [
  {
    name: 'Correct usage of useLanguage hook',
    pattern: /\buseLanguage\b/,
    expected: true
  },
  {
    name: 'Incorrect language property access',
    pattern: /\bcurrentLanguage\b(?!\s*=\s*i18n\.language|\s*:\s*i18n\.language)/,
    expected: false
  },
  {
    name: 'Incorrect language change function',
    pattern: /\bswitchLanguage\b(?!\s*=|\s*:)/,
    expected: false
  },
  {
    name: 'Correct language property access',
    pattern: /\blanguage\b/,
    expected: true
  },
  {
    name: 'Correct language change function',
    pattern: /\bchangeLanguage\b/,
    expected: true
  },
  {
    name: 'Direction property usage',
    pattern: /\bdirection\b/,
    expected: true
  },
  {
    name: 'Incorrect RTL check',
    pattern: /\bisRTL\b(?!\s*=\s*direction\s*===\s*['"]{1}rtl['"]{1}|\s*:\s*direction\s*===\s*['"]{1}rtl['"]{1})/,
    expected: false
  }
];

console.log('Checking language usage in components...');
console.log('=======================================');

// Get all JS files in the src directory
const srcDir = path.join(__dirname, '..');
const results = {};

// Function to search for a pattern in a file
function searchInFile(filePath, pattern) {
  try {
    const content = fs.readFileSync(filePath, 'utf8');
    if (pattern instanceof RegExp) {
      return pattern.test(content);
    } else {
      return content.includes(pattern);
    }
  } catch (error) {
    return false;
  }
}

// Function to find all JS files
function findJsFiles(dir, fileList = []) {
  const files = fs.readdirSync(dir);
  
  files.forEach(file => {
    const filePath = path.join(dir, file);
    const stat = fs.statSync(filePath);
    
    if (stat.isDirectory() && !file.startsWith('node_modules') && !file.startsWith('.')) {
      findJsFiles(filePath, fileList);
    } else if (file.endsWith('.js') || file.endsWith('.jsx')) {
      fileList.push(filePath);
    }
  });
  
  return fileList;
}

// Get all JS files
const jsFiles = findJsFiles(srcDir);
console.log(`Found ${jsFiles.length} JS files to check`);

// Check each pattern in each file
patterns.forEach(({ name, pattern, expected }) => {
  console.log(`\nChecking for: ${name} (${pattern})`);
  console.log('----------------------------------------');
  
  const matchingFiles = jsFiles.filter(file => searchInFile(file, pattern));
  
  if (expected) {
    console.log(`Found ${matchingFiles.length} files using ${pattern}`);
    if (matchingFiles.length > 0) {
      console.log('Sample files:');
      matchingFiles.slice(0, 5).forEach(file => {
        console.log(`- ${path.relative(srcDir, file)}`);
      });
    }
  } else {
    if (matchingFiles.length > 0) {
      console.log(`⚠️ WARNING: Found ${matchingFiles.length} files using deprecated ${pattern}:`);
      matchingFiles.forEach(file => {
        console.log(`- ${path.relative(srcDir, file)}`);
      });
    } else {
      console.log(`✅ Good! No files using deprecated ${pattern}`);
    }
  }
  
  results[pattern] = matchingFiles.map(file => path.relative(srcDir, file));
});

// Save results to file
fs.writeFileSync(
  path.join(__dirname, 'language-usage-check-results.json'),
  JSON.stringify(results, null, 2)
);

console.log('\nResults saved to language-usage-check-results.json');
