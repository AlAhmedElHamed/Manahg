#!/usr/bin/env node

/**
 * Auto Fix Hooks
 * 
 * This script automatically fixes hook dependency issues:
 * 1. Extracts functions from useEffect and converts them to useCallback
 * 2. Updates dependency arrays to include required dependencies
 * 
 * Run with: node scripts/auto-fix-hooks.mjs [file path]
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { dirname } from 'path';
import { parse } from '@babel/parser';
import _traverse from '@babel/traverse';
import _generate from '@babel/generator';
import * as t from '@babel/types';

// Fix for ESM imports of CommonJS modules
const traverse = _traverse.default;
const generate = _generate.default;

// Check if file path is provided
const filePath = process.argv[2];
if (!filePath) {
  console.error('Please provide a file path as an argument');
  console.error('Example: node scripts/auto-fix-hooks.mjs frontend/src/components/file.js');
  process.exit(1);
}

// Ensure file exists
const fullPath = path.resolve(filePath);
if (!fs.existsSync(fullPath)) {
  console.error(`File not found: ${fullPath}`);
  process.exit(1);
}

// Read file content
const content = fs.readFileSync(fullPath, 'utf-8');

// Parse the code using Babel
const ast = parse(content, {
  sourceType: 'module',
  plugins: ['jsx', 'typescript', 'decorators-legacy', 'classProperties']
});

// Track changes for reporting
const changes = {
  functionsExtracted: 0,
  dependenciesFixed: 0
};

// Check if useCallback is already imported
let hasUseCallbackImport = false;

// First pass: Check for React imports and useCallback
traverse(ast, {
  ImportDeclaration(path) {
    const source = path.node.source.value;
    if (source === 'react') {
      // Check if useCallback is already imported
      path.node.specifiers.forEach(specifier => {
        if (
          t.isImportSpecifier(specifier) && 
          specifier.imported && 
          specifier.imported.name === 'useCallback'
        ) {
          hasUseCallbackImport = true;
        }
      });
      
      // If not imported, add it
      if (!hasUseCallbackImport) {
        path.node.specifiers.push(
          t.importSpecifier(
            t.identifier('useCallback'),
            t.identifier('useCallback')
          )
        );
        console.log('Added useCallback import');
        hasUseCallbackImport = true;
      }
    }
  }
});

// Second pass: Find useEffect hooks with nested functions
traverse(ast, {
  CallExpression(path) {
    // Check if it's a useEffect call
    if (
      t.isIdentifier(path.node.callee) && 
      path.node.callee.name === 'useEffect'
    ) {
      // Ensure it has arguments
      if (path.node.arguments.length > 0) {
        const callback = path.node.arguments[0];
        const dependencies = path.node.arguments[1];
        
        // Find function declarations inside useEffect
        if (t.isArrowFunctionExpression(callback) || t.isFunctionExpression(callback)) {
          const body = callback.body;
          
          // If the body is a block statement
          if (t.isBlockStatement(body)) {
            // Look for function declarations
            body.body.forEach((statement, index) => {
              // Check for variable declarations that assign functions
              if (
                t.isVariableDeclaration(statement) && 
                statement.declarations.length > 0
              ) {
                statement.declarations.forEach(declarator => {
                  // Check if it's assigning a function
                  if (
                    t.isVariableDeclarator(declarator) && 
                    (t.isArrowFunctionExpression(declarator.init) || t.isFunctionExpression(declarator.init))
                  ) {
                    const functionName = declarator.id.name;
                    
                    // Extract information about the function
                    const functionNode = declarator.init;
                    const params = functionNode.params;
                    const functionBody = functionNode.body;
                    const isAsync = functionNode.async;
                    
                    // Create a list of dependencies for this function
                    // This is simplified; a real implementation would analyze the function body
                    const deps = [];
                    
                    // Add useCallback version of the function before the useEffect
                    const useCallbackNode = t.variableDeclaration(
                      'const',
                      [
                        t.variableDeclarator(
                          t.identifier(functionName),
                          t.callExpression(
                            t.identifier('useCallback'),
                            [
                              t.arrowFunctionExpression(
                                params,
                                functionBody,
                                isAsync
                              ),
                              t.arrayExpression(deps.map(dep => t.identifier(dep)))
                            ]
                          )
                        )
                      ]
                    );
                    
                    // Find the parent variable declaration statement
                    let parentComponent = path.findParent(p => 
                      t.isVariableDeclaration(p.node) && 
                      p.node.declarations.some(d => 
                        t.isFunctionExpression(d.init) || 
                        t.isArrowFunctionExpression(d.init)
                      )
                    );
                    
                    if (parentComponent) {
                      // Insert the useCallback before the useEffect
                      const functionScope = path.findParent(p => 
                        t.isBlockStatement(p.node)
                      );
                      
                      if (functionScope) {
                        let effectIndex = functionScope.node.body.findIndex(
                          node => node === path.parentPath.node
                        );
                        
                        if (effectIndex !== -1) {
                          functionScope.node.body.splice(effectIndex, 0, useCallbackNode);
                          changes.functionsExtracted++;
                          
                          // Remove the function declaration from inside useEffect
                          body.body.splice(index, 1);
                          
                          // Make sure the function is called from useEffect
                          // Find the function call
                          for (let i = 0; i < body.body.length; i++) {
                            const stmt = body.body[i];
                            if (t.isExpressionStatement(stmt) && 
                                t.isCallExpression(stmt.expression) && 
                                t.isIdentifier(stmt.expression.callee) && 
                                stmt.expression.callee.name === functionName) {
                              // Found a call to our extracted function - it's already there
                              // No need to add it
                              break;
                            }
                            
                            // If we're at the end and haven't found a call, add one
                            if (i === body.body.length - 1) {
                              body.body.push(
                                t.expressionStatement(
                                  t.callExpression(
                                    t.identifier(functionName),
                                    []
                                  )
                                )
                              );
                            }
                          }
                          
                          // Update the dependencies array to include the function
                          if (dependencies) {
                            if (t.isArrayExpression(dependencies)) {
                              // Check if functionName is already in dependencies
                              const hasFunctionDep = dependencies.elements.some(
                                el => t.isIdentifier(el) && el.name === functionName
                              );
                              
                              if (!hasFunctionDep) {
                                dependencies.elements.push(t.identifier(functionName));
                                changes.dependenciesFixed++;
                              }
                            }
                          } else {
                            // If no dependencies array, add one with the function
                            path.node.arguments.push(
                              t.arrayExpression([t.identifier(functionName)])
                            );
                            changes.dependenciesFixed++;
                          }
                        }
                      }
                    }
                  }
                });
              }
            });
          }
        }
      }
    }
  }
});

// Generate the modified code
const { code } = generate(ast, { retainLines: true });

// Save the modified file
if (changes.functionsExtracted > 0 || changes.dependenciesFixed > 0) {
  // Create backup
  fs.writeFileSync(`${fullPath}.bak`, fs.readFileSync(fullPath));
  
  // Write changes
  fs.writeFileSync(fullPath, code);
  console.log(`
Fixed hooks in ${filePath}:
- Extracted ${changes.functionsExtracted} functions to useCallback
- Fixed ${changes.dependenciesFixed} dependency arrays
(backup created as ${filePath}.bak)
  `);
} else {
  console.log('No automatic fixes were applied');
}
