/**
 * API Documentation Controller
 * Handles requests for API documentation and OpenAPI specification
 */

const { generateOpenApiSpec } = require('../utils/openApiGenerator');
const path = require('path');
const fs = require('fs');
 


/**
 * Get the OpenAPI specification
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
exports.getOpenApiSpec = async (req, res) => {
  try {
    // Check if we have a cached spec file
    const specPath = path.join(__dirname, '..', 'public', 'openapi.json');
    
    if (fs.existsSync(specPath)) {
      // If the file exists and is less than 1 hour old, serve it
      const stats = fs.statSync(specPath);
      const fileAge = (Date.now() - stats.mtime) / 1000 / 60; // Age in minutes
      
      if (fileAge < 60) {
        const spec = JSON.parse(fs.readFileSync(specPath, 'utf8'));
        return res.json(spec);
      }
    }
    
    // Otherwise, generate a new spec
    const spec = generateOpenApiSpec();
    
    // Cache the spec for future requests
    fs.writeFileSync(specPath, JSON.stringify(spec, null, 2));
    
    res.json(spec);
  } catch (error) {
    console.error('Error generating OpenAPI spec:', error);
    res.status(500).json({ message: 'Error generating API documentation' });
  }
};

/**
 * Get information about available API endpoints
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
exports.getApiEndpoints = async (req, res) => {
  try {
    // Get the OpenAPI spec
    const spec = generateOpenApiSpec();
    
    // Extract endpoint information
    const endpoints = [];
    
    Object.keys(spec.paths).forEach(path => {
      Object.keys(spec.paths[path]).forEach(method => {
        const endpoint = spec.paths[path][method];
        
        endpoints.push({
          path,
          method: method.toUpperCase(),
          summary: endpoint.summary,
          description: endpoint.description,
          tags: endpoint.tags,
          requiresAuth: endpoint.security && endpoint.security.length > 0
        });
      });
    });
    
    // Group endpoints by tag
    const groupedEndpoints = {};
    
    endpoints.forEach(endpoint => {
      const tag = endpoint.tags && endpoint.tags.length > 0 ? endpoint.tags[0] : 'Other';
      
      if (!groupedEndpoints[tag]) {
        groupedEndpoints[tag] = [];
      }
      
      groupedEndpoints[tag].push(endpoint);
    });
    
    res.json(groupedEndpoints);
  } catch (error) {
    console.error('Error getting API endpoints:', error);
    res.status(500).json({ message: 'Error getting API endpoints' });
  }
};

/**
 * Get usage statistics for API endpoints
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
exports.getApiUsageStats = async (req, res) => {
  try {
    // This would typically come from a database or anaconst stats = mockData.docs_controller_stats; },
        { date: '2025-05-27', requests: 2200 }
      ]
    };
    
    res.json(stats);
  } catch (error) {
    console.error('Error getting API usage stats:', error);
    res.status(500).json({ message: 'Error getting API usage statistics' });
  }
};
