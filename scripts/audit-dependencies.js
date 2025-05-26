/**
 * Dependency Audit Script
 * 
 * This script checks for vulnerabilities in project dependencies and
 * generates a report with recommended fixes.
 */

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

// Configuration
const PROJECT_ROOT = path.join(__dirname, '..');
const REPORT_PATH = path.join(__dirname, 'security-audit-report.json');

console.log('Running dependency security audit...');

try {
  // Run npm audit
  const auditOutput = execSync('npm audit --json', { 
    cwd: PROJECT_ROOT,
    encoding: 'utf8',
    stdio: ['pipe', 'pipe', 'pipe']
  });
  
  // Parse audit results
  const auditResults = JSON.parse(auditOutput);
  
  // Save full report
  fs.writeFileSync(REPORT_PATH, JSON.stringify(auditResults, null, 2));
  console.log(`Full audit report saved to: ${REPORT_PATH}`);
  
  // Extract vulnerabilities
  const vulnerabilities = auditResults.vulnerabilities || {};
  const vulnerabilityCount = Object.keys(vulnerabilities).length;
  
  if (vulnerabilityCount > 0) {
    console.log(`Found ${vulnerabilityCount} vulnerable dependencies:`);
    
    // Group by severity
    const bySeverity = {
      critical: [],
      high: [],
      moderate: [],
      low: []
    };
    
    // Process each vulnerability
    Object.entries(vulnerabilities).forEach(([name, details]) => {
      const severity = details.severity;
      bySeverity[severity] = bySeverity[severity] || [];
      bySeverity[severity].push({
        name,
        version: details.version,
        severity,
        recommendation: details.recommendation || 'No specific recommendation available'
      });
    });
    
    // Print vulnerabilities by severity
    ['critical', 'high', 'moderate', 'low'].forEach(severity => {
      const vulns = bySeverity[severity] || [];
      if (vulns.length > 0) {
        console.log(`\n${severity.toUpperCase()} severity vulnerabilities (${vulns.length}):`);
        vulns.forEach(v => {
          console.log(`- ${v.name}@${v.version}`);
          console.log(`  Recommendation: ${v.recommendation}`);
        });
      }
    });
    
    // Try to fix automatically
    console.log('\nAttempting to fix vulnerabilities automatically...');
    try {
      const fixOutput = execSync('npm audit fix --force', { 
        cwd: PROJECT_ROOT,
        encoding: 'utf8',
        stdio: ['pipe', 'pipe', 'pipe']
      });
      console.log('Automatic fixes applied. Some vulnerabilities may still require manual updates.');
    } catch (fixError) {
      console.error('Error applying automatic fixes:', fixError.message);
    }
    
    console.log('\nManual steps that may be required:');
    console.log('1. Update major versions of dependencies (may include breaking changes)');
    console.log('2. Replace vulnerable dependencies with safer alternatives');
    console.log('3. Implement additional security measures to mitigate risks');
  } else {
    console.log('No vulnerabilities found. Dependencies are secure!');
  }
} catch (error) {
  console.error('Error running security audit:', error.message);
  process.exit(1);
}
