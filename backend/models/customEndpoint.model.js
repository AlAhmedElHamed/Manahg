const mongoose = require('mongoose');
const Schema = mongoose.Schema;

/**
 * Schema for custom API endpoints
 */
const customEndpointSchema = new Schema({
  // Name of the endpoint
  name: {
    type: String,
    required: true,
    trim: true
  },
  
  // Description of what the endpoint does
  description: {
    type: String,
    trim: true
  },
  
  // HTTP method
  method: {
    type: String,
    enum: ['GET', 'POST', 'PUT', 'DELETE'],
    required: true
  },
  
  // Path for the endpoint (relative to /api/custom)
  path: {
    type: String,
    required: true,
    trim: true
  },
  
  // User who created this endpoint
  owner: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  
  // Organization this endpoint belongs to (if applicable)
  organization: {
    type: Schema.Types.ObjectId,
    ref: 'Organization'
  },
  
  // Is this endpoint public or private?
  isPublic: {
    type: Boolean,
    default: false
  },
  
  // Required API key permissions to access this endpoint
  requiredPermissions: [{
    resource: {
      type: String,
      required: true
    },
    actions: [{
      type: String,
      enum: ['read', 'create', 'update', 'delete', 'all'],
      required: true
    }]
  }],
  
  // Data sources to query
  dataSources: [{
    // Type of data source
    type: {
      type: String,
      enum: ['collection', 'aggregate', 'custom'],
      required: true
    },
    
    // Collection name (if type is 'collection' or 'aggregate')
    collection: {
      type: String
    },
    
    // Query to execute
    query: {
      type: Schema.Types.Mixed
    },
    
    // Projection (fields to include/exclude)
    projection: {
      type: Schema.Types.Mixed
    },
    
    // Sort order
    sort: {
      type: Schema.Types.Mixed
    },
    
    // Limit results
    limit: {
      type: Number
    },
    
    // Skip results
    skip: {
      type: Number
    },
    
    // Pipeline for aggregation (if type is 'aggregate')
    pipeline: [{
      type: Schema.Types.Mixed
    }],
    
    // Custom function code (if type is 'custom')
    functionCode: {
      type: String
    },
    
    // Variable name to store results
    resultVariable: {
      type: String,
      required: true
    }
  }],
  
  // Transformations to apply to the results
  transformations: [{
    // Type of transformation
    type: {
      type: String,
      enum: ['map', 'filter', 'reduce', 'sort', 'limit', 'custom'],
      required: true
    },
    
    // Input variable name
    inputVariable: {
      type: String,
      required: true
    },
    
    // Output variable name
    outputVariable: {
      type: String,
      required: true
    },
    
    // Function code for the transformation
    functionCode: {
      type: String,
      required: true
    }
  }],
  
  // Response template
  responseTemplate: {
    type: Schema.Types.Mixed,
    required: true
  },
  
  // Cache settings
  cache: {
    // Enable caching?
    enabled: {
      type: Boolean,
      default: false
    },
    
    // Time to live (in seconds)
    ttl: {
      type: Number,
      default: 60
    }
  },
  
  // Rate limit settings
  rateLimit: {
    // Requests per minute
    requestsPerMinute: {
      type: Number,
      default: 60
    },
    
    // Burst limit
    burstLimit: {
      type: Number,
      default: 100
    }
  },
  
  // Is this endpoint active?
  active: {
    type: Boolean,
    default: true
  },
  
  // Usage statistics
  stats: {
    // Total number of requests
    totalRequests: {
      type: Number,
      default: 0
    },
    
    // Average response time (in milliseconds)
    avgResponseTime: {
      type: Number,
      default: 0
    },
    
    // Error count
    errorCount: {
      type: Number,
      default: 0
    },
    
    // Last request timestamp
    lastRequestAt: {
      type: Date
    }
  },
  
  // Created at
  createdAt: {
    type: Date,
    default: Date.now
  },
  
  // Updated at
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Create indexes
customEndpointSchema.index({ owner: 1 });
customEndpointSchema.index({ organization: 1 });
customEndpointSchema.index({ path: 1, method: 1 }, { unique: true });
customEndpointSchema.index({ active: 1 });

// Pre-save hook to update timestamps
customEndpointSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

// Validate path format
customEndpointSchema.path('path').validate(function(value) {
  // Path must start with a slash
  if (!value.startsWith('/')) {
    return false;
  }
  
  // Path must not contain spaces
  if (value.includes(' ')) {
    return false;
  }
  
  return true;
}, 'Path must start with a slash and must not contain spaces');

const CustomEndpoint = mongoose.model('CustomEndpoint', customEndpointSchema);

module.exports = CustomEndpoint;
