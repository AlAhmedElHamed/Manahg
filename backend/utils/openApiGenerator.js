/**
 * OpenAPI Specification Generator
 * 
 * This utility generates an OpenAPI specification for the Manahg API.
 * It scans route files and JSDoc comments to automatically generate documentation.
 */

const fs = require('fs');
const path = require('path');
const glob = require('glob');

// Base OpenAPI specification
const baseSpec = {
  openapi: '3.0.0',
  info: {
    title: 'Manahg API',
    version: '1.0.0',
    description: 'API documentation for Manahg platform'
  },
  servers: [
    {
      url: '/api/v1',
      description: 'API v1'
    }
  ],
  paths: {},
  components: {
    schemas: {},
    securitySchemes: {
      BearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        description: 'JWT Authorization header using the Bearer scheme'
      },
      ApiKeyAuth: {
        type: 'apiKey',
        in: 'header',
        name: 'x-api-key',
        description: 'API Key for accessing protected endpoints'
      }
    }
  },
  tags: []
};

// Model schemas for common data types
const modelSchemas = {
  User: {
    type: 'object',
    properties: {
      id: { type: 'string', format: 'uuid', description: 'Unique identifier' },
      email: { type: 'string', format: 'email', description: 'User email' },
      name: { type: 'string', description: 'User full name' },
      role: { type: 'string', enum: ['user', 'admin', 'instructor'], description: 'User role' },
      createdAt: { type: 'string', format: 'date-time', description: 'Creation timestamp' },
      updatedAt: { type: 'string', format: 'date-time', description: 'Last update timestamp' }
    }
  }
};

// Add model schemas to the OpenAPI specification
Object.keys(modelSchemas).forEach(modelName => {
  baseSpec.components.schemas[modelName] = modelSchemas[modelName];
});

// API tags for grouping endpoints
const apiTags = [
  { name: 'Users', description: 'User management operations' },
  { name: 'Courses', description: 'Course management operations' },
  { name: 'Enrollments', description: 'Enrollment management operations' },
  { name: 'Custom Endpoints', description: 'Custom API endpoint management' }
];

// Add tags to the OpenAPI specification
apiTags.forEach(tag => {
  baseSpec.tags.push(tag);
});

/**
 * Parse JSDoc comments from a route file to extract OpenAPI information
 * @param {string} routeFile - Path to the route file
 * @returns {Object} - Object containing paths and operations
 */
function parseRouteFile(routeFile) {
  const content = fs.readFileSync(routeFile, 'utf8');
  const paths = {};
  
  // Regular expression to match JSDoc comments and router definitions
  const routeRegex = /\/\*\*\s*([\s\S]*?)\s*\*\/\s*router\.(get|post|put|delete|patch)\s*\(\s*['"]([^'"]*)['"]/g;
  const routeRegexResult = [...content.matchAll(routeRegex)];
  
  routeRegexResult.forEach(match => {
    const [_, jsdoc, method, route] = match;
    
    // Initialize route info object
    const routeInfo = {
      parameters: [],
      responses: {
        '200': {
          description: 'Successful operation'
        },
        '400': {
          description: 'Bad request'
        },
        '401': {
          description: 'Unauthorized'
        },
        '500': {
          description: 'Internal server error'
        }
      },
      security: []
    };
    
    // Extract summary and description
    const descRegex = /@desc\s+(.*)/;
    const descMatch = jsdoc.match(descRegex);
    if (descMatch) {
      routeInfo.summary = descMatch[1].trim();
      routeInfo.description = descMatch[1].trim();
    }
    
    // Extract access information
    const accessRegex = /@access\s+(.*)/;
    const accessMatch = jsdoc.match(accessRegex);
    if (accessMatch) {
      const access = accessMatch[1].trim().toLowerCase();
      if (access === 'private') {
        routeInfo.security.push({ BearerAuth: [] });
      } else if (access === 'api') {
        routeInfo.security.push({ ApiKeyAuth: [] });
      } else if (access === 'oauth') {
        routeInfo.security.push({ OAuth2: ['read', 'write'] });
      }
    }
    
    // Extract tag information
    const tagRegex = /@tag\s+(.*)/;
    const tagMatch = jsdoc.match(tagRegex);
    if (tagMatch) {
      routeInfo.tags = [tagMatch[1].trim()];
    } else {
      // Try to infer tag from route file name
      const fileName = path.basename(routeFile, '.routes.js');
      const tagMap = {
        'users': 'Users',
        'courses': 'Courses',
        'enrollments': 'Enrollments',
        'custom': 'Custom Endpoints',
        'auth': 'Authentication'
      };
      
      if (tagMap[fileName]) {
        routeInfo.tags = [tagMap[fileName]];
      }
    }
    
    // Extract parameters
    const paramRegex = /@param\s+\{([^}]+)\}\s+([^\s]+)\s+(.*)/g;
    let paramMatch;
    while ((paramMatch = paramRegex.exec(jsdoc)) !== null) {
      const [_, type, name, description] = paramMatch;
      
      // Check if it's a path parameter
      if (route.includes(`:${name}`)) {
        routeInfo.parameters.push({
          name,
          in: 'path',
          required: true,
          description,
          schema: {
            type: type.toLowerCase()
          }
        });
      } 
      // Check if it's a query parameter
      else if (method.toLowerCase() === 'get') {
        routeInfo.parameters.push({
          name,
          in: 'query',
          required: false,
          description,
          schema: {
            type: type.toLowerCase()
          }
        });
      } 
      // Otherwise, it's a body parameter
      else {
        if (!routeInfo.requestBody) {
          routeInfo.requestBody = {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {}
                }
              }
            }
          };
        }
        
        routeInfo.requestBody.content['application/json'].schema.properties[name] = {
          type: type.toLowerCase(),
          description
        };
      }
    }
    
    // Normalize the route for OpenAPI
    // Convert Express route params (:id) to OpenAPI params ({id})
    const normalizedRoute = route.replace(/:([^/]+)/g, '{$1}');
    
    // Add the path and method to the paths object
    if (!paths[normalizedRoute]) {
      paths[normalizedRoute] = {};
    }
    
    paths[normalizedRoute][method.toLowerCase()] = routeInfo;
  });
  
  return paths;
}

/**
 * Generate the OpenAPI specification
 * @returns {Object} - The complete OpenAPI specification
 */
function generateOpenApiSpec() {
  const spec = { ...baseSpec };
  const routesDir = path.join(__dirname, '..', 'routes');
  
  // Get all route files
  const routeFiles = glob.sync(`${routesDir}/**/*.routes.js`);
  
  // Parse each route file and add paths to the specification
  routeFiles.forEach(routeFile => {
    const paths = parseRouteFile(routeFile);
    
    // Merge paths into the specification
    Object.keys(paths).forEach(path => {
      if (!spec.paths[path]) {
        spec.paths[path] = {};
      }
      
      Object.keys(paths[path]).forEach(method => {
        spec.paths[path][method] = paths[path][method];
      });
    });
  });
  
  return spec;
}

/**
 * Write the OpenAPI specification to a file
 * @param {Object} spec - The OpenAPI specification
 * @param {string} outputPath - Path to write the specification to
 */
function writeOpenApiSpec(spec, outputPath) {
  const outputDir = path.dirname(outputPath);
  
  // Create the output directory if it doesn't exist
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }
  
  // Write the specification to the output file
  fs.writeFileSync(outputPath, JSON.stringify(spec, null, 2));
  console.log(`OpenAPI specification written to ${outputPath}`);
}

// Generate and write the OpenAPI specification if this file is run directly
if (require.main === module) {
  const spec = generateOpenApiSpec();
  const outputPath = path.join(__dirname, '..', 'public', 'openapi.json');
  writeOpenApiSpec(spec, outputPath);
}

module.exports = {
  generateOpenApiSpec,
  writeOpenApiSpec
};
