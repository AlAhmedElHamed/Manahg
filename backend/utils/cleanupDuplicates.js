/**
 * CourseFunnels Backend Cleanup Utility
 * 
 * This script analyzes potentially redundant files in the backend and provides
 * recommendations for cleanup. It examines:
 * 1. Server variants
 * 2. Authentication files
 * 3. Rate limiting implementations
 * 4. Content dripping routes
 * 5. Subscription tier routes
 * 
 * For each category, it:
 * - Examines file content to understand purpose
 * - Checks for actual duplication vs. legitimate separation of concerns
 * - Provides recommendations for consolidation or documentation
 */

const fs = require('fs');
const path = require('path');

// Configuration
const rootDir = path.join(__dirname, '..');
const outputFile = path.join(__dirname, 'cleanup-recommendations.md');

// Categories to analyze
const categories = [
  {
    name: 'Server Variants',
    files: [
      'server.js',
      'server-core.js',
      'server-dev.js',
      'server-auth.js',
      'test-server.js',
      'server-dev-template.js'
    ],
    basePath: rootDir
  },
  {
    name: 'Authentication Files',
    files: [
      'middleware/auth.js',
      'middleware/auth.middleware.js',
      'middleware/authorize.js',
      'controllers/auth.controller.js',
      'controllers/oauth.controller.js',
      'server-auth.js'
    ],
    basePath: rootDir
  },
  {
    name: 'Rate Limiting',
    files: [
      'middleware/rateLimit.js',
      'middleware/rateLimiter.js',
      'controllers/rateLimitMonitoring.controller.js',
      'routes/rateLimitMonitoring.routes.js',
      'rateLimitingExample.js'
    ],
    basePath: rootDir
  },
  {
    name: 'Content Dripping Routes',
    files: [
      'routes/content-dripping.routes.js',
      'routes/content-dripping.routes.fixed.js'
    ],
    basePath: rootDir
  },
  {
    name: 'Subscription Tier Routes',
    files: [
      'routes/subscription-tiers.js',
      'routes/subscription-tiers.simple.js',
      'routes/subscriptionTier.routes.js',
      'routes/subscriptionTier.routes.new.js'
    ],
    basePath: rootDir
  }
];

// Function to read file content safely
function readFileContent(filePath) {
  try {
    return fs.readFileSync(filePath, 'utf8');
  } catch (error) {
    return `ERROR: Could not read file (${error.message})`;
  }
}

// Function to extract file purpose from comments
function extractPurpose(content) {
  // Look for JSDoc or regular comments at the top of the file
  const commentRegex = /\/\*\*[\s\S]*?\*\/|\/\*[\s\S]*?\*\/|\/\/.*$/m;
  const match = content.match(commentRegex);
  
  if (match) {
    // Clean up the comment
    return match[0]
      .replace(/\/\*\*|\*\/|\/\*|\*\/|\/\/|\*/g, '')
      .split('\n')
      .map(line => line.trim())
      .filter(line => line)
      .join('\n');
  }
  
  // If no comment, try to infer purpose from first few lines
  const firstLines = content.split('\n').slice(0, 10).join('\n');
  return `No clear documentation. First lines:\n${firstLines}...`;
}

// Function to check if files have similar content
function calculateSimilarity(content1, content2) {
  if (!content1 || !content2) return 0;
  if (content1 === content2) return 100;
  
  // Simple line-based similarity
  const lines1 = content1.split('\n');
  const lines2 = content2.split('\n');
  
  const totalLines = Math.max(lines1.length, lines2.length);
  let matchingLines = 0;
  
  for (let i = 0; i < Math.min(lines1.length, lines2.length); i++) {
    if (lines1[i].trim() === lines2[i].trim()) {
      matchingLines++;
    }
  }
  
  return Math.floor((matchingLines / totalLines) * 100);
}

// Function to analyze a category
function analyzeCategory(category) {
  console.log(`Analyzing ${category.name}...`);
  
  const results = {
    name: category.name,
    files: [],
    similarities: [],
    recommendations: []
  };
  
  // Analyze each file
  for (const file of category.files) {
    const filePath = path.join(category.basePath, file);
    
    try {
      if (fs.existsSync(filePath)) {
        const content = readFileContent(filePath);
        const purpose = extractPurpose(content);
        
        results.files.push({
          path: file,
          exists: true,
          purpose: purpose,
          content: content
        });
      } else {
        results.files.push({
          path: file,
          exists: false,
          purpose: 'File does not exist',
          content: ''
        });
      }
    } catch (error) {
      results.files.push({
        path: file,
        exists: false,
        purpose: `Error: ${error.message}`,
        content: ''
      });
    }
  }
  
  // Check for similarities between files
  for (let i = 0; i < results.files.length; i++) {
    for (let j = i + 1; j < results.files.length; j++) {
      if (results.files[i].exists && results.files[j].exists) {
        const similarity = calculateSimilarity(
          results.files[i].content,
          results.files[j].content
        );
        
        if (similarity > 30) {
          results.similarities.push({
            file1: results.files[i].path,
            file2: results.files[j].path,
            similarity: similarity
          });
        }
      }
    }
  }
  
  // Generate recommendations based on findings
  if (category.name === 'Server Variants') {
    // Special handling for server files
    const mainServer = results.files.find(f => f.path === 'server.js' && f.exists);
    const coreServer = results.files.find(f => f.path === 'server-core.js' && f.exists);
    
    if (mainServer && coreServer) {
      results.recommendations.push(
        'Consider consolidating server.js and server-core.js if server-core.js was meant as a replacement.'
      );
    }
    
    results.recommendations.push(
      'Add clear documentation to each server file explaining its specific purpose and when it should be used.'
    );
    
    const devFiles = results.files.filter(f => f.path.includes('-dev') && f.exists);
    if (devFiles.length > 1) {
      results.recommendations.push(
        'Multiple development server files exist. Consider consolidating or clearly documenting their differences.'
      );
    }
  } 
  else if (category.name === 'Authentication Files') {
    const authFiles = results.files.filter(f => f.path.includes('auth.') && f.exists);
    if (authFiles.length > 1) {
      results.recommendations.push(
        'Multiple auth files exist. Ensure each has a clearly defined and non-overlapping responsibility.'
      );
    }
    
    results.recommendations.push(
      'Document the authentication flow and which file handles each part of the process.'
    );
  }
  else if (category.name === 'Rate Limiting') {
    const rateLimitFiles = results.files.filter(f => 
      (f.path.includes('rateLimit') || f.path.includes('rateLimiter')) && f.exists
    );
    
    if (rateLimitFiles.length > 1) {
      results.recommendations.push(
        'Multiple rate limiting implementations exist. Consider consolidating into a single approach.'
      );
    }
    
    if (results.files.find(f => f.path === 'rateLimitingExample.js' && f.exists)) {
      results.recommendations.push(
        'Remove example files like rateLimitingExample.js from production code.'
      );
    }
  }
  else if (category.name === 'Content Dripping Routes') {
    const regularFile = results.files.find(f => f.path === 'routes/content-dripping.routes.js' && f.exists);
    const fixedFile = results.files.find(f => f.path === 'routes/content-dripping.routes.fixed.js' && f.exists);
    
    if (regularFile && fixedFile) {
      results.recommendations.push(
        'content-dripping.routes.fixed.js appears to be a fixed version. Verify it works correctly and replace the original file.'
      );
    }
  }
  else if (category.name === 'Subscription Tier Routes') {
    const newFile = results.files.find(f => f.path.includes('.new.') && f.exists);
    const simpleFile = results.files.find(f => f.path.includes('.simple.') && f.exists);
    
    if (newFile) {
      results.recommendations.push(
        'subscriptionTier.routes.new.js appears to be a newer version. Verify it works correctly and replace the original file.'
      );
    }
    
    if (simpleFile) {
      results.recommendations.push(
        'subscription-tiers.simple.js appears to be a simplified version. Determine if it\'s still needed or can be removed.'
      );
    }
    
    results.recommendations.push(
      'Standardize naming convention for subscription tier files (either use hyphens or camelCase consistently).'
    );
  }
  
  // Add general recommendations based on similarities
  const highSimilarities = results.similarities.filter(s => s.similarity > 70);
  if (highSimilarities.length > 0) {
    results.recommendations.push(
      `Files with high similarity (>70%) should be reviewed for potential consolidation: ${
        highSimilarities.map(s => `${s.file1} and ${s.file2} (${s.similarity}%)`).join(', ')
      }`
    );
  }
  
  return results;
}

// Function to generate markdown report
function generateReport(results) {
  let markdown = '# CourseFunnels Backend Cleanup Recommendations\n\n';
  markdown += `Generated on ${new Date().toISOString()}\n\n`;
  
  markdown += '## Summary\n\n';
  markdown += 'This report analyzes potentially redundant files in the CourseFunnels backend and provides recommendations for cleanup.\n\n';
  
  for (const result of results) {
    markdown += `## ${result.name}\n\n`;
    
    markdown += '### Files Analyzed\n\n';
    for (const file of result.files) {
      markdown += `#### ${file.path}\n`;
      markdown += `- **Exists:** ${file.exists ? 'Yes' : 'No'}\n`;
      if (file.exists) {
        markdown += `- **Purpose:** ${file.purpose.split('\n').join('\n  ')}\n`;
      }
      markdown += '\n';
    }
    
    if (result.similarities.length > 0) {
      markdown += '### Similarities\n\n';
      for (const similarity of result.similarities) {
        markdown += `- **${similarity.file1}** and **${similarity.file2}**: ${similarity.similarity}% similar\n`;
      }
      markdown += '\n';
    }
    
    markdown += '### Recommendations\n\n';
    for (const recommendation of result.recommendations) {
      markdown += `- ${recommendation}\n`;
    }
    markdown += '\n';
  }
  
  markdown += '## Next Steps\n\n';
  markdown += '1. Review each recommendation and determine if action is needed\n';
  markdown += '2. Document the purpose of each file at the top with clear comments\n';
  markdown += '3. Consolidate duplicate functionality where appropriate\n';
  markdown += '4. Remove deprecated or unused files\n';
  markdown += '5. Standardize naming conventions\n';
  
  return markdown;
}

// Main execution
async function main() {
  console.log('Starting CourseFunnels Backend Cleanup Analysis...');
  
  const results = [];
  for (const category of categories) {
    const result = analyzeCategory(category);
    results.push(result);
  }
  
  const report = generateReport(results);
  fs.writeFileSync(outputFile, report);
  
  console.log(`Analysis complete! Report saved to ${outputFile}`);
  console.log('Key findings:');
  
  for (const result of results) {
    console.log(`\n${result.name}:`);
    for (const recommendation of result.recommendations) {
      console.log(`- ${recommendation}`);
    }
  }
}

main().catch(error => {
  console.error('Error during analysis:', error);
});
