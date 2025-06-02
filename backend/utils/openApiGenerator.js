/**
 * OpenAPI Specification Generator
 * 
 * This utility generates an OpenAPI specification for the CourseFunnels API.
 * It scans route files and JSDoc comments to automatically generate documentation.
 */

const fs = require('fs');
const path = require('path');
const glob = require('glob');

// Base OpenAPI specification
const baseSpec = {
  openapi: '3.0.0',
  info: {
    title: 'CourseFunnels API',
    description: 'API for the CourseFunnels e-learning platform',
    version: '1.0.0',
    contact: {
      name: 'CourseFunnels Support',
      url: 'https://coursefunnels.com/support',
      email: 'support@coursefunnels.com'
    },
    license: {
      name: 'Proprietary',
      url: 'https://coursefunnels.com/terms'
    }
  },
  servers: [
    {
      url: '/api',
      description: 'Production API server'
    }
  ],
  tags: [],
  paths: {},
  components: {
    schemas: {},
    securitySchemes: {
      ApiKeyAuth: {
        type: 'apiKey',
        in: 'header',
        name: 'X-API-Key',
        description: 'API key authentication'
      },
      BearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        description: 'JWT authentication'
      },
      OAuth2: {
        type: 'oauth2',
        flows: {
          authorizationCode: {
            authorizationUrl: '/api/oauth/authorize',
            tokenUrl: '/api/oauth/token',
            scopes: {
              read: 'Read access to your data',
              write: 'Write access to your data',
              admin: 'Administrative access'
            }
          }
        }
      }
    }
  }
};

// Model schemas for the OpenAPI specification
const modelSchemas = {
  User: {
    type: 'object',
    properties: {
      _id: { type: 'string', description: 'Unique identifier' },
      email: { type: 'string', format: 'email', description: 'User email address' },
      firstName: { type: 'string', description: 'User first name' },
      lastName: { type: 'string', description: 'User last name' },
      role: { type: 'string', enum: ['student', 'instructor', 'admin'], description: 'User role' },
      createdAt: { type: 'string', format: 'date-time', description: 'Creation timestamp' },
      updatedAt: { type: 'string', format: 'date-time', description: 'Last update timestamp' }
    }
  },
  Course: {
    type: 'object',
    properties: {
      _id: { type: 'string', description: 'Unique identifier' },
      title: { type: 'string', description: 'Course title' },
      description: { type: 'string', description: 'Course description' },
      price: { type: 'number', description: 'Course price' },
      instructor: { type: 'string', description: 'Course instructor ID' },
      lessons: { 
        type: 'array', 
        items: { type: 'string' }, 
        description: 'Array of lesson IDs' 
      },
      students: { 
        type: 'array', 
        items: { type: 'string' }, 
        description: 'Array of enrolled student IDs' 
      },
      createdAt: { type: 'string', format: 'date-time', description: 'Creation timestamp' },
      updatedAt: { type: 'string', format: 'date-time', description: 'Last update timestamp' }
    }
  },
  Lesson: {
    type: 'object',
    properties: {
      _id: { type: 'string', description: 'Unique identifier' },
      title: { type: 'string', description: 'Lesson title' },
      content: { type: 'string', description: 'Lesson content' },
      courseId: { type: 'string', description: 'Parent course ID' },
      order: { type: 'integer', description: 'Lesson order in the course' },
      createdAt: { type: 'string', format: 'date-time', description: 'Creation timestamp' },
      updatedAt: { type: 'string', format: 'date-time', description: 'Last update timestamp' }
    }
  },
  Quiz: {
    type: 'object',
    properties: {
      _id: { type: 'string', description: 'Unique identifier' },
      title: { type: 'string', description: 'Quiz title' },
      description: { type: 'string', description: 'Quiz description' },
      courseId: { type: 'string', description: 'Parent course ID' },
      questions: { 
        type: 'array', 
        items: { 
          type: 'object',
          properties: {
            question: { type: 'string', description: 'Question text' },
            options: { 
              type: 'array', 
              items: { type: 'string' }, 
              description: 'Answer options' 
            },
            correctAnswer: { type: 'integer', description: 'Index of correct answer' }
          }
        }, 
        description: 'Quiz questions' 
      },
      createdAt: { type: 'string', format: 'date-time', description: 'Creation timestamp' },
      updatedAt: { type: 'string', format: 'date-time', description: 'Last update timestamp' }
    }
  },
  APIKey: {
    type: 'object',
    properties: {
      _id: { type: 'string', description: 'Unique identifier' },
      name: { type: 'string', description: 'API key name' },
      key: { type: 'string', description: 'API key value (only shown once upon creation)' },
      userId: { type: 'string', description: 'User ID of the key owner' },
      permissions: { 
        type: 'array', 
        items: { type: 'string' }, 
        description: 'Array of permissions granted to this key' 
      },
      lastUsed: { type: 'string', format: 'date-time', description: 'Last usage timestamp' },
      createdAt: { type: 'string', format: 'date-time', description: 'Creation timestamp' },
      expiresAt: { type: 'string', format: 'date-time', description: 'Expiration timestamp' }
    }
  },
  OAuthClient: {
    type: 'object',
    properties: {
      _id: { type: 'string', description: 'Unique identifier' },
      name: { type: 'string', description: 'Client application name' },
      clientId: { type: 'string', description: 'OAuth client ID' },
      clientSecret: { type: 'string', description: 'OAuth client secret (only shown once upon creation)' },
      redirectUris: { 
        type: 'array', 
        items: { type: 'string' }, 
        description: 'Array of allowed redirect URIs' 
      },
      userId: { type: 'string', description: 'User ID of the client owner' },
      createdAt: { type: 'string', format: 'date-time', description: 'Creation timestamp' },
      updatedAt: { type: 'string', format: 'date-time', description: 'Last update timestamp' }
    }
  },
  Webhook: {
    type: 'object',
    properties: {
      _id: { type: 'string', description: 'Unique identifier' },
      name: { type: 'string', description: 'Webhook name' },
      url: { type: 'string', description: 'Webhook URL' },
      events: { 
        type: 'array', 
        items: { type: 'string' }, 
        description: 'Array of events to trigger this webhook' 
      },
      userId: { type: 'string', description: 'User ID of the webhook owner' },
      active: { type: 'boolean', description: 'Whether the webhook is active' },
      createdAt: { type: 'string', format: 'date-time', description: 'Creation timestamp' },
      updatedAt: { type: 'string', format: 'date-time', description: 'Last update timestamp' }
    }
  },
  CustomEndpoint: {
    type: 'object',
    properties: {
      _id: { type: 'string', description: 'Unique identifier' },
      name: { type: 'string', description: 'Endpoint name' },
      description: { type: 'string', description: 'Endpoint description' },
      method: { type: 'string', enum: ['GET', 'POST', 'PUT', 'DELETE'], description: 'HTTP method' },
      path: { type: 'string', description: 'Endpoint path' },
      userId: { type: 'string', description: 'User ID of the endpoint owner' },
      dataSources: { 
        type: 'array', 
        items: { 
          type: 'object',
          properties: {
            type: { type: 'string', description: 'Data source type' },
            collection: { type: 'string', description: 'Collection name' },
            query: { type: 'object', description: 'Query parameters' },
            resultVariable: { type: 'string', description: 'Variable name for the result' }
          }
        }, 
        description: 'Data sources for the endpoint' 
      },
      transformations: { 
        type: 'array', 
        items: { 
          type: 'object',
          properties: {
            type: { type: 'string', description: 'Transformation type' },
            inputVariable: { type: 'string', description: 'Input variable name' },
            outputVariable: { type: 'string', description: 'Output variable name' },
            functionCode: { type: 'string', description: 'Transformation function code' }
          }
        }, 
        description: 'Data transformations' 
      },
      responseTemplate: { type: 'object', description: 'Response template' },
      createdAt: { type: 'string', format: 'date-time', description: 'Creation timestamp' },
      updatedAt: { type: 'string', format: 'date-time', description: 'Last update timestamp' }
    }
  }
};

// Add model schemas to the OpenAPI specification
Object.keys(modelSchemas).forEach(modelName => {
  baseSpec.components.schemas[modelName] = modelSchemas[modelName];
});

// Define API tags
const apiTags = [
  { name: 'Authentication', description: 'Authentication endpoints' },
  { name: 'Users', description: 'User management endpoints' },
  { name: 'Courses', description: 'Course management endpoints' },
  { name: 'Lessons', description: 'Lesson management endpoints' },
  { name: 'Quizzes', description: 'Quiz management endpoints' },
  { name: 'Analytics', description: 'Analytics and reporting endpoints' },
  { name: 'API Keys', description: 'API key management endpoints' },
  { name: 'OAuth', description: 'OAuth integration endpoints' },
  { name: 'Webhooks', description: 'Webhook management endpoints' },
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
  const paramRegex = /@param\s+{([^}]*)}\s+([^\s]*)\s+(.*)/g;
  const routeRegexResult = [...content.matchAll(routeRegex)];
  
  routeRegexResult.forEach(match => {
    const [_, jsdoc, method, route] = match;
    
    // Extract route information from JSDoc
    const routeInfo = {
      summary: '',
      description: '',
      parameters: [],
      requestBody: null,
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
        '404': {
          description: 'Not found'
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
        'user': 'Users',
        'course': 'Courses',
        'lesson': 'Lessons',
        'quiz': 'Quizzes',
        'analytics': 'Analytics',
        'apiKey': 'API Keys',
        'oauth': 'OAuth',
        'webhook': 'Webhooks',
        'customEndpoint': 'Custom Endpoints',
        'auth': 'Authentication'
      };
      
      if (tagMap[fileName]) {
        routeInfo.tags = [tagMap[fileName]];
      }
    }
    
    // Extract parameters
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
