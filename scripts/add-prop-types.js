/**
 * Script to add PropTypes and defaultProps to React components
 * 
 * This script scans React component files and adds missing PropTypes and defaultProps
 * where they are missing.
 */

const fs = require('fs-extra');
const path = require('path');
const glob = require('glob');

// Configuration
const FRONTEND_DIR = path.join(__dirname, '..', 'coursefunnels', 'frontend');
const COMPONENTS_DIR = path.join(FRONTEND_DIR, 'src', 'components');
const BACKUP_DIR = path.join(__dirname, 'backups', 'components');

// Ensure backup directory exists
fs.ensureDirSync(BACKUP_DIR);

// Get all component files
const componentFiles = glob.sync('**/*.js', { cwd: COMPONENTS_DIR, absolute: true });

console.log(`Found ${componentFiles.length} component files to process`);

// Process each component file
let processedCount = 0;
let skippedCount = 0;
let errorCount = 0;

componentFiles.forEach(filePath => {
  try {
    const relativePath = path.relative(COMPONENTS_DIR, filePath);
    const content = fs.readFileSync(filePath, 'utf8');
    
    // Skip files that are not React components
    if (!isReactComponent(content)) {
      console.log(`Skipping non-component file: ${relativePath}`);
      skippedCount++;
      return;
    }
    
    // Create backup
    const backupPath = path.join(BACKUP_DIR, relativePath);
    fs.ensureDirSync(path.dirname(backupPath));
    fs.writeFileSync(backupPath, content);
    
    // Check if PropTypes and defaultProps are already present
    const hasPropTypes = content.includes('propTypes') || content.includes('PropTypes');
    const hasDefaultProps = content.includes('defaultProps');
    
    if (hasPropTypes && hasDefaultProps) {
      console.log(`Component already has PropTypes and defaultProps: ${relativePath}`);
      skippedCount++;
      return;
    }
    
    // Extract component name and props
    const { componentName, props } = extractComponentInfo(content);
    
    if (!componentName) {
      console.log(`Could not determine component name for: ${relativePath}`);
      skippedCount++;
      return;
    }
    
    // Generate PropTypes and defaultProps
    let updatedContent = content;
    
    // Add PropTypes import if needed
    if (!hasPropTypes && !content.includes('import PropTypes from')) {
      const importStatement = "import PropTypes from 'prop-types';\n";
      
      // Find a good place to insert the import
      const importIndex = content.lastIndexOf('import');
      if (importIndex !== -1) {
        const importEndIndex = content.indexOf('\n', importIndex) + 1;
        updatedContent = content.slice(0, importEndIndex) + importStatement + content.slice(importEndIndex);
      } else {
        updatedContent = importStatement + updatedContent;
      }
    }
    
    // Add PropTypes if needed
    if (!hasPropTypes) {
      const propTypesCode = generatePropTypes(componentName, props);
      
      // Find a good place to insert the PropTypes
      const componentEndIndex = findComponentEndIndex(updatedContent, componentName);
      if (componentEndIndex !== -1) {
        updatedContent = updatedContent.slice(0, componentEndIndex) + propTypesCode + updatedContent.slice(componentEndIndex);
      } else {
        // Try to insert before export
        const exportIndex = updatedContent.lastIndexOf('export default');
        if (exportIndex !== -1) {
          updatedContent = updatedContent.slice(0, exportIndex) + propTypesCode + '\n\n' + updatedContent.slice(exportIndex);
        } else {
          updatedContent = updatedContent + '\n\n' + propTypesCode;
        }
      }
    }
    
    // Add defaultProps if needed
    if (!hasDefaultProps) {
      const defaultPropsCode = generateDefaultProps(componentName, props);
      
      // Find a good place to insert the defaultProps
      const propTypesIndex = updatedContent.indexOf(`${componentName}.propTypes`);
      if (propTypesIndex !== -1) {
        const propTypesEndIndex = updatedContent.indexOf(';', propTypesIndex) + 1;
        updatedContent = updatedContent.slice(0, propTypesEndIndex) + '\n\n' + defaultPropsCode + updatedContent.slice(propTypesEndIndex);
      } else {
        // Try to insert before export
        const exportIndex = updatedContent.lastIndexOf('export default');
        if (exportIndex !== -1) {
          updatedContent = updatedContent.slice(0, exportIndex) + defaultPropsCode + '\n\n' + updatedContent.slice(exportIndex);
        } else {
          updatedContent = updatedContent + '\n\n' + defaultPropsCode;
        }
      }
    }
    
    // Write updated content
    fs.writeFileSync(filePath, updatedContent);
    
    console.log(`Updated component: ${relativePath}`);
    processedCount++;
    
  } catch (error) {
    console.error(`Error processing file ${filePath}: ${error.message}`);
    errorCount++;
  }
});

console.log('\nSummary:');
console.log(`Total files: ${componentFiles.length}`);
console.log(`Processed: ${processedCount}`);
console.log(`Skipped: ${skippedCount}`);
console.log(`Errors: ${errorCount}`);

// Helper functions

function isReactComponent(content) {
  // Check if the file contains React component indicators
  return (
    (content.includes('import React') || content.includes('from "react"')) &&
    (content.includes('function') || content.includes('class') || content.includes('=>')) &&
    (content.includes('return (') || content.includes('render()'))
  );
}

function extractComponentInfo(content) {
  let componentName = null;
  const props = new Set();
  
  // Try to extract component name
  const functionComponentMatch = content.match(/function\s+([A-Z][A-Za-z0-9_]*)\s*\(\s*(\{[^}]*\}|\w+)/);
  const arrowComponentMatch = content.match(/const\s+([A-Z][A-Za-z0-9_]*)\s*=\s*\(\s*(\{[^}]*\}|\w+)/);
  const classComponentMatch = content.match(/class\s+([A-Z][A-Za-z0-9_]*)\s+extends\s+React\.Component/);
  
  if (functionComponentMatch) {
    componentName = functionComponentMatch[1];
    const propsText = functionComponentMatch[2];
    extractPropsFromText(propsText, props);
  } else if (arrowComponentMatch) {
    componentName = arrowComponentMatch[1];
    const propsText = arrowComponentMatch[2];
    extractPropsFromText(propsText, props);
  } else if (classComponentMatch) {
    componentName = classComponentMatch[1];
    // For class components, try to find props in this.props
    const propsMatches = content.match(/this\.props\.(\w+)/g);
    if (propsMatches) {
      propsMatches.forEach(match => {
        const prop = match.replace('this.props.', '');
        props.add(prop);
      });
    }
  }
  
  return { componentName, props: Array.from(props) };
}

function extractPropsFromText(propsText, propsSet) {
  if (propsText.startsWith('{')) {
    // Destructured props
    const propsContent = propsText.slice(1, -1).trim();
    const propMatches = propsContent.match(/\b\w+\b/g);
    if (propMatches) {
      propMatches.forEach(prop => {
        if (prop !== 'props' && !prop.startsWith('...')) {
          propsSet.add(prop);
        }
      });
    }
  } else if (propsText !== 'props') {
    // Named props parameter
    const propMatches = propsText.match(/props\.(\w+)/g);
    if (propMatches) {
      propMatches.forEach(match => {
        const prop = match.replace('props.', '');
        propsSet.add(prop);
      });
    }
  }
}

function findComponentEndIndex(content, componentName) {
  // Try to find the end of the component function or class
  const functionEndRegex = new RegExp(`function\\s+${componentName}[\\s\\S]*?return[\\s\\S]*?;\\s*\\n\\s*\\}`);
  const arrowEndRegex = new RegExp(`const\\s+${componentName}[\\s\\S]*?return[\\s\\S]*?;\\s*\\n\\s*\\}`);
  const classEndRegex = new RegExp(`class\\s+${componentName}[\\s\\S]*?\\n\\s*\\}`);
  
  let match = functionEndRegex.exec(content) || arrowEndRegex.exec(content) || classEndRegex.exec(content);
  
  if (match) {
    return match.index + match[0].length;
  }
  
  return -1;
}

function generatePropTypes(componentName, props) {
  if (props.length === 0) {
    return `\n${componentName}.propTypes = {};\n`;
  }
  
  const propTypesLines = props.map(prop => `  ${prop}: PropTypes.any`);
  
  return `\n${componentName}.propTypes = {
${propTypesLines.join(',\n')}
};\n`;
}

function generateDefaultProps(componentName, props) {
  if (props.length === 0) {
    return `${componentName}.defaultProps = {};\n`;
  }
  
  const defaultPropsLines = props.map(prop => `  ${prop}: null`);
  
  return `${componentName}.defaultProps = {
${defaultPropsLines.join(',\n')}
};\n`;
}
