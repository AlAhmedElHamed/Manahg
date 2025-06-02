const CustomEndpoint = require('../models/customEndpoint.model');
const AuditLog = require('../models/audit.model');
const mongoose = require('mongoose');
const vm = require('vm');

/**
 * Controller for custom API endpoints
 */
const customEndpointController = {
  /**
   * Get all custom endpoints for a user
   */
  async getCustomEndpoints(req, res) {
    try {
      const userId = req.user._id;
      const { organizationId } = req.query;
      
      // Build query
      const query = { owner: userId };
      
      // Add organization filter if provided
      if (organizationId) {
        if (!mongoose.Types.ObjectId.isValid(organizationId)) {
          return res.status(400).json({ message: 'Invalid organization ID' });
        }
        query.organization = organizationId;
      }
      
      // Get custom endpoints
      const customEndpoints = await CustomEndpoint.find(query)
        .sort({ createdAt: -1 });
      
      res.status(200).json(customEndpoints);
    } catch (error) {
      console.error('Error fetching custom endpoints:', error);
      res.status(500).json({ message: 'Error fetching custom endpoints', error: error.message });
    }
  },

  /**
   * Get a custom endpoint by ID
   */
  async getCustomEndpoint(req, res) {
    try {
      const { id } = req.params;
      const userId = req.user._id;
      
      if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({ message: 'Invalid custom endpoint ID' });
      }
      
      // Find the custom endpoint
      const customEndpoint = await CustomEndpoint.findById(id);
      
      if (!customEndpoint) {
        return res.status(404).json({ message: 'Custom endpoint not found' });
      }
      
      // Check if the user owns this custom endpoint
      if (customEndpoint.owner.toString() !== userId.toString()) {
        return res.status(403).json({ message: 'Not authorized to access this custom endpoint' });
      }
      
      res.status(200).json(customEndpoint);
    } catch (error) {
      console.error('Error fetching custom endpoint:', error);
      res.status(500).json({ message: 'Error fetching custom endpoint', error: error.message });
    }
  },

  /**
   * Create a new custom endpoint
   */
  async createCustomEndpoint(req, res) {
    try {
      const userId = req.user._id;
      const {
        name,
        description,
        method,
        path,
        isPublic,
        requiredPermissions,
        dataSources,
        transformations,
        responseTemplate,
        cache,
        rateLimit,
        organizationId
      } = req.body;
      
      // Validate required fields
      if (!name) {
        return res.status(400).json({ message: 'Endpoint name is required' });
      }
      
      if (!method) {
        return res.status(400).json({ message: 'HTTP method is required' });
      }
      
      if (!path) {
        return res.status(400).json({ message: 'Endpoint path is required' });
      }
      
      if (!dataSources || !Array.isArray(dataSources) || dataSources.length === 0) {
        return res.status(400).json({ message: 'At least one data source is required' });
      }
      
      if (!responseTemplate) {
        return res.status(400).json({ message: 'Response template is required' });
      }
      
      // Validate organization ID if provided
      if (organizationId && !mongoose.Types.ObjectId.isValid(organizationId)) {
        return res.status(400).json({ message: 'Invalid organization ID' });
      }
      
      // Check if path already exists
      const existingEndpoint = await CustomEndpoint.findOne({ path, method });
      if (existingEndpoint) {
        return res.status(400).json({ message: `A ${method} endpoint with path ${path} already exists` });
      }
      
      // Validate custom function code if provided
      for (const dataSource of dataSources) {
        if (dataSource.type === 'custom' && dataSource.functionCode) {
          try {
            // Validate the function code by compiling it
            new Function('req', 'res', 'next', dataSource.functionCode);
          } catch (error) {
            return res.status(400).json({ 
              message: `Invalid function code in data source ${dataSource.resultVariable}`,
              error: error.message
            });
          }
        }
      }
      
      // Validate transformations if provided
      if (transformations && transformations.length > 0) {
        for (const transformation of transformations) {
          try {
            // Validate the function code by compiling it
            new Function('data', transformation.functionCode);
          } catch (error) {
            return res.status(400).json({ 
              message: `Invalid function code in transformation ${transformation.outputVariable}`,
              error: error.message
            });
          }
        }
      }
      
      // Create the custom endpoint
      const customEndpoint = new CustomEndpoint({
        name,
        description: description || '',
        method,
        path: path.startsWith('/') ? path : `/${path}`,
        owner: userId,
        organization: organizationId || null,
        isPublic: isPublic || false,
        requiredPermissions: requiredPermissions || [],
        dataSources,
        transformations: transformations || [],
        responseTemplate,
        cache: cache || { enabled: false, ttl: 60 },
        rateLimit: rateLimit || { requestsPerMinute: 60, burstLimit: 100 },
        active: true,
        createdAt: new Date(),
        updatedAt: new Date()
      });
      
      await customEndpoint.save();
      
      // Log the action
      const auditLog = new AuditLog({
        user: userId,
        action: 'create',
        resourceType: 'customEndpoint',
        resourceId: customEndpoint._id,
        description: `Created new custom endpoint: ${name} (${method} ${path})`,
        metadata: {
          endpointId: customEndpoint._id,
          endpointName: name,
          method,
          path
        },
        ipAddress: req.ip,
        userAgent: req.headers['user-agent'],
        status: 'success',
        createdAt: new Date()
      });
      
      await auditLog.save();
      
      res.status(201).json({
        endpoint: customEndpoint,
        message: 'Custom endpoint created successfully'
      });
    } catch (error) {
      console.error('Error creating custom endpoint:', error);
      res.status(500).json({ message: 'Error creating custom endpoint', error: error.message });
    }
  },

  /**
   * Update a custom endpoint
   */
  async updateCustomEndpoint(req, res) {
    try {
      const { id } = req.params;
      const userId = req.user._id;
      const {
        name,
        description,
        method,
        path,
        isPublic,
        requiredPermissions,
        dataSources,
        transformations,
        responseTemplate,
        cache,
        rateLimit,
        active
      } = req.body;
      
      if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({ message: 'Invalid custom endpoint ID' });
      }
      
      // Find the custom endpoint
      const customEndpoint = await CustomEndpoint.findById(id);
      
      if (!customEndpoint) {
        return res.status(404).json({ message: 'Custom endpoint not found' });
      }
      
      // Check if the user owns this custom endpoint
      if (customEndpoint.owner.toString() !== userId.toString()) {
        return res.status(403).json({ message: 'Not authorized to update this custom endpoint' });
      }
      
      // Store previous state for audit log
      const previousState = { ...customEndpoint.toObject() };
      
      // Check if path and method are being changed and if they already exist
      if ((path && path !== customEndpoint.path) || (method && method !== customEndpoint.method)) {
        const newPath = path || customEndpoint.path;
        const newMethod = method || customEndpoint.method;
        
        const existingEndpoint = await CustomEndpoint.findOne({
          path: newPath,
          method: newMethod,
          _id: { $ne: id }
        });
        
        if (existingEndpoint) {
          return res.status(400).json({ message: `A ${newMethod} endpoint with path ${newPath} already exists` });
        }
      }
      
      // Validate custom function code if provided
      if (dataSources && dataSources.length > 0) {
        for (const dataSource of dataSources) {
          if (dataSource.type === 'custom' && dataSource.functionCode) {
            try {
              // Validate the function code by compiling it
              new Function('req', 'res', 'next', dataSource.functionCode);
            } catch (error) {
              return res.status(400).json({ 
                message: `Invalid function code in data source ${dataSource.resultVariable}`,
                error: error.message
              });
            }
          }
        }
      }
      
      // Validate transformations if provided
      if (transformations && transformations.length > 0) {
        for (const transformation of transformations) {
          try {
            // Validate the function code by compiling it
            new Function('data', transformation.functionCode);
          } catch (error) {
            return res.status(400).json({ 
              message: `Invalid function code in transformation ${transformation.outputVariable}`,
              error: error.message
            });
          }
        }
      }
      
      // Update fields
      if (name) customEndpoint.name = name;
      if (description !== undefined) customEndpoint.description = description;
      if (method) customEndpoint.method = method;
      if (path) customEndpoint.path = path.startsWith('/') ? path : `/${path}`;
      if (isPublic !== undefined) customEndpoint.isPublic = isPublic;
      if (requiredPermissions) customEndpoint.requiredPermissions = requiredPermissions;
      if (dataSources) customEndpoint.dataSources = dataSources;
      if (transformations) customEndpoint.transformations = transformations;
      if (responseTemplate) customEndpoint.responseTemplate = responseTemplate;
      if (cache) customEndpoint.cache = cache;
      if (rateLimit) customEndpoint.rateLimit = rateLimit;
      if (active !== undefined) customEndpoint.active = active;
      
      customEndpoint.updatedAt = new Date();
      
      await customEndpoint.save();
      
      // Log the action
      const auditLog = new AuditLog({
        user: userId,
        action: 'update',
        resourceType: 'customEndpoint',
        resourceId: customEndpoint._id,
        description: `Updated custom endpoint: ${customEndpoint.name} (${customEndpoint.method} ${customEndpoint.path})`,
        previousState,
        newState: customEndpoint.toObject(),
        ipAddress: req.ip,
        userAgent: req.headers['user-agent'],
        status: 'success',
        createdAt: new Date()
      });
      
      await auditLog.save();
      
      res.status(200).json({
        endpoint: customEndpoint,
        message: 'Custom endpoint updated successfully'
      });
    } catch (error) {
      console.error('Error updating custom endpoint:', error);
      res.status(500).json({ message: 'Error updating custom endpoint', error: error.message });
    }
  },

  /**
   * Delete a custom endpoint
   */
  async deleteCustomEndpoint(req, res) {
    try {
      const { id } = req.params;
      const userId = req.user._id;
      
      if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({ message: 'Invalid custom endpoint ID' });
      }
      
      // Find the custom endpoint
      const customEndpoint = await CustomEndpoint.findById(id);
      
      if (!customEndpoint) {
        return res.status(404).json({ message: 'Custom endpoint not found' });
      }
      
      // Check if the user owns this custom endpoint
      if (customEndpoint.owner.toString() !== userId.toString()) {
        return res.status(403).json({ message: 'Not authorized to delete this custom endpoint' });
      }
      
      // Store endpoint details for audit log
      const endpointDetails = { ...customEndpoint.toObject() };
      
      // Delete the custom endpoint
      await customEndpoint.remove();
      
      // Log the action
      const auditLog = new AuditLog({
        user: userId,
        action: 'delete',
        resourceType: 'customEndpoint',
        resourceId: endpointDetails._id,
        description: `Deleted custom endpoint: ${endpointDetails.name} (${endpointDetails.method} ${endpointDetails.path})`,
        previousState: endpointDetails,
        ipAddress: req.ip,
        userAgent: req.headers['user-agent'],
        status: 'success',
        createdAt: new Date()
      });
      
      await auditLog.save();
      
      res.status(200).json({ message: 'Custom endpoint deleted successfully' });
    } catch (error) {
      console.error('Error deleting custom endpoint:', error);
      res.status(500).json({ message: 'Error deleting custom endpoint', error: error.message });
    }
  },

  /**
   * Execute a custom endpoint
   */
  async executeCustomEndpoint(req, res) {
    const startTime = Date.now();
    
    try {
      const { path } = req.params;
      const method = req.method;
      
      // Find the custom endpoint
      const customEndpoint = await CustomEndpoint.findOne({
        path: `/${path}`,
        method,
        active: true
      });
      
      if (!customEndpoint) {
        return res.status(404).json({ message: 'Custom endpoint not found' });
      }
      
      // Check if the endpoint is public or if the user has the required permissions
      if (!customEndpoint.isPublic) {
        // Check if user is authenticated
        if (!req.user) {
          return res.status(401).json({ message: 'Authentication required' });
        }
        
        // Check if user has required permissions
        if (customEndpoint.requiredPermissions && customEndpoint.requiredPermissions.length > 0) {
          // Implement permission checking logic here
          // This would typically check if the user has the required permissions
          // For simplicity, we'll skip this for now
        }
      }
      
      // Execute the endpoint
      const context = {
        req,
        res,
        mongoose,
        results: {},
        errors: {}
      };
      
      // Execute data sources
      for (const dataSource of customEndpoint.dataSources) {
        try {
          if (dataSource.type === 'collection') {
            // Query a collection
            const collection = mongoose.model(dataSource.collection);
            let query = collection.find(dataSource.query || {});
            
            if (dataSource.projection) {
              query = query.select(dataSource.projection);
            }
            
            if (dataSource.sort) {
              query = query.sort(dataSource.sort);
            }
            
            if (dataSource.limit) {
              query = query.limit(dataSource.limit);
            }
            
            if (dataSource.skip) {
              query = query.skip(dataSource.skip);
            }
            
            context.results[dataSource.resultVariable] = await query.exec();
          } else if (dataSource.type === 'aggregate') {
            // Execute an aggregation pipeline
            const collection = mongoose.model(dataSource.collection);
            context.results[dataSource.resultVariable] = await collection.aggregate(dataSource.pipeline).exec();
          } else if (dataSource.type === 'custom') {
            // Execute custom function code
            const sandbox = {
              req,
              res,
              mongoose,
              results: context.results,
              console: {
                log: console.log,
                error: console.error
              }
            };
            
            const script = new vm.Script(`
              (async function() {
                ${dataSource.functionCode}
              })();
            `);
            
            const vmContext = vm.createContext(sandbox);
            const result = await script.runInContext(vmContext);
            
            context.results[dataSource.resultVariable] = result;
          }
        } catch (error) {
          console.error(`Error executing data source ${dataSource.resultVariable}:`, error);
          context.errors[dataSource.resultVariable] = error.message;
        }
      }
      
      // Execute transformations
      for (const transformation of customEndpoint.transformations || []) {
        try {
          const inputData = context.results[transformation.inputVariable];
          
          if (inputData === undefined) {
            throw new Error(`Input variable ${transformation.inputVariable} not found`);
          }
          
          const sandbox = {
            data: inputData,
            results: context.results,
            console: {
              log: console.log,
              error: console.error
            }
          };
          
          const script = new vm.Script(`
            (function() {
              ${transformation.functionCode}
            })();
          `);
          
          const vmContext = vm.createContext(sandbox);
          const result = script.runInContext(vmContext);
          
          context.results[transformation.outputVariable] = result;
        } catch (error) {
          console.error(`Error executing transformation ${transformation.outputVariable}:`, error);
          context.errors[transformation.outputVariable] = error.message;
        }
      }
      
      // Generate response using template
      let response;
      
      if (typeof customEndpoint.responseTemplate === 'object') {
        // Deep clone the template to avoid modifying the original
        response = JSON.parse(JSON.stringify(customEndpoint.responseTemplate));
        
        // Replace template variables with actual values
        const replaceVariables = (obj) => {
          for (const key in obj) {
            if (typeof obj[key] === 'string' && obj[key].startsWith('{{') && obj[key].endsWith('}}')) {
              const variableName = obj[key].slice(2, -2).trim();
              obj[key] = context.results[variableName];
            } else if (typeof obj[key] === 'object' && obj[key] !== null) {
              replaceVariables(obj[key]);
            }
          }
        };
        
        replaceVariables(response);
      } else if (typeof customEndpoint.responseTemplate === 'string') {
        // Evaluate the template as a JavaScript expression
        const sandbox = {
          results: context.results,
          errors: context.errors
        };
        
        const script = new vm.Script(`
          (function() {
            return ${customEndpoint.responseTemplate};
          })();
        `);
        
        const vmContext = vm.createContext(sandbox);
        response = script.runInContext(vmContext);
      }
      
      // Update usage statistics
      const endTime = Date.now();
      const responseTime = endTime - startTime;
      
      customEndpoint.stats.totalRequests += 1;
      customEndpoint.stats.avgResponseTime = (
        (customEndpoint.stats.avgResponseTime * (customEndpoint.stats.totalRequests - 1)) + responseTime
      ) / customEndpoint.stats.totalRequests;
      customEndpoint.stats.lastRequestAt = new Date();
      
      // Save statistics asynchronously (don't wait for it to complete)
      customEndpoint.save().catch(error => {
        console.error('Error updating custom endpoint statistics:', error);
      });
      
      // Send the response
      res.status(200).json(response);
    } catch (error) {
      console.error('Error executing custom endpoint:', error);
      
      // Update error statistics if we have a valid endpoint
      if (req.customEndpoint) {
        req.customEndpoint.stats.errorCount += 1;
        req.customEndpoint.save().catch(err => {
          console.error('Error updating custom endpoint error statistics:', err);
        });
      }
      
      res.status(500).json({ message: 'Error executing custom endpoint', error: error.message });
    }
  },

  /**
   * Test a custom endpoint
   */
  async testCustomEndpoint(req, res) {
    try {
      const { id } = req.params;
      const { testData } = req.body;
      const userId = req.user._id;
      
      if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({ message: 'Invalid custom endpoint ID' });
      }
      
      // Find the custom endpoint
      const customEndpoint = await CustomEndpoint.findById(id);
      
      if (!customEndpoint) {
        return res.status(404).json({ message: 'Custom endpoint not found' });
      }
      
      // Check if the user owns this custom endpoint
      if (customEndpoint.owner.toString() !== userId.toString()) {
        return res.status(403).json({ message: 'Not authorized to test this custom endpoint' });
      }
      
      // Create a mock request and response
      const mockReq = {
        method: customEndpoint.method,
        query: testData?.query || {},
        body: testData?.body || {},
        params: testData?.params || {},
        headers: testData?.headers || {},
        user: req.user
      };
      
      const mockRes = {
        status: function(statusCode) {
          this.statusCode = statusCode;
          return this;
        },
        json: function(data) {
          this.data = data;
          return this;
        },
        send: function(data) {
          this.data = data;
          return this;
        }
      };
      
      // Execute the endpoint with mock request/response
      const context = {
        req: mockReq,
        res: mockRes,
        mongoose,
        results: {},
        errors: {}
      };
      
      // Execute data sources
      for (const dataSource of customEndpoint.dataSources) {
        try {
          if (dataSource.type === 'collection') {
            // Query a collection
            const collection = mongoose.model(dataSource.collection);
            let query = collection.find(dataSource.query || {});
            
            if (dataSource.projection) {
              query = query.select(dataSource.projection);
            }
            
            if (dataSource.sort) {
              query = query.sort(dataSource.sort);
            }
            
            if (dataSource.limit) {
              query = query.limit(dataSource.limit);
            }
            
            if (dataSource.skip) {
              query = query.skip(dataSource.skip);
            }
            
            context.results[dataSource.resultVariable] = await query.exec();
          } else if (dataSource.type === 'aggregate') {
            // Execute an aggregation pipeline
            const collection = mongoose.model(dataSource.collection);
            context.results[dataSource.resultVariable] = await collection.aggregate(dataSource.pipeline).exec();
          } else if (dataSource.type === 'custom') {
            // Execute custom function code
            const sandbox = {
              req: mockReq,
              res: mockRes,
              mongoose,
              results: context.results,
              console: {
                log: console.log,
                error: console.error
              }
            };
            
            const script = new vm.Script(`
              (async function() {
                ${dataSource.functionCode}
              })();
            `);
            
            const vmContext = vm.createContext(sandbox);
            const result = await script.runInContext(vmContext);
            
            context.results[dataSource.resultVariable] = result;
          }
        } catch (error) {
          console.error(`Error executing data source ${dataSource.resultVariable}:`, error);
          context.errors[dataSource.resultVariable] = error.message;
        }
      }
      
      // Execute transformations
      for (const transformation of customEndpoint.transformations || []) {
        try {
          const inputData = context.results[transformation.inputVariable];
          
          if (inputData === undefined) {
            throw new Error(`Input variable ${transformation.inputVariable} not found`);
          }
          
          const sandbox = {
            data: inputData,
            results: context.results,
            console: {
              log: console.log,
              error: console.error
            }
          };
          
          const script = new vm.Script(`
            (function() {
              ${transformation.functionCode}
            })();
          `);
          
          const vmContext = vm.createContext(sandbox);
          const result = script.runInContext(vmContext);
          
          context.results[transformation.outputVariable] = result;
        } catch (error) {
          console.error(`Error executing transformation ${transformation.outputVariable}:`, error);
          context.errors[transformation.outputVariable] = error.message;
        }
      }
      
      // Generate response using template
      let response;
      
      if (typeof customEndpoint.responseTemplate === 'object') {
        // Deep clone the template to avoid modifying the original
        response = JSON.parse(JSON.stringify(customEndpoint.responseTemplate));
        
        // Replace template variables with actual values
        const replaceVariables = (obj) => {
          for (const key in obj) {
            if (typeof obj[key] === 'string' && obj[key].startsWith('{{') && obj[key].endsWith('}}')) {
              const variableName = obj[key].slice(2, -2).trim();
              obj[key] = context.results[variableName];
            } else if (typeof obj[key] === 'object' && obj[key] !== null) {
              replaceVariables(obj[key]);
            }
          }
        };
        
        replaceVariables(response);
      } else if (typeof customEndpoint.responseTemplate === 'string') {
        // Evaluate the template as a JavaScript expression
        const sandbox = {
          results: context.results,
          errors: context.errors
        };
        
        const script = new vm.Script(`
          (function() {
            return ${customEndpoint.responseTemplate};
          })();
        `);
        
        const vmContext = vm.createContext(sandbox);
        response = script.runInContext(vmContext);
      }
      
      // Return the test results
      res.status(200).json({
        statusCode: mockRes.statusCode || 200,
        response,
        intermediateResults: context.results,
        errors: context.errors
      });
    } catch (error) {
      console.error('Error testing custom endpoint:', error);
      res.status(500).json({ message: 'Error testing custom endpoint', error: error.message });
    }
  },

  /**
   * Get custom endpoint usage statistics
   */
  async getCustomEndpointStats(req, res) {
    try {
      const { id } = req.params;
      const userId = req.user._id;
      
      if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({ message: 'Invalid custom endpoint ID' });
      }
      
      // Find the custom endpoint
      const customEndpoint = await CustomEndpoint.findById(id);
      
      if (!customEndpoint) {
        return res.status(404).json({ message: 'Custom endpoint not found' });
      }
      
      // Check if the user owns this custom endpoint
      if (customEndpoint.owner.toString() !== userId.toString()) {
        return res.status(403).json({ message: 'Not authorized to access this custom endpoint' });
      }
      
      // Return the statistics
      res.status(200).json({
        totalRequests: customEndpoint.stats.totalRequests,
        avgResponseTime: customEndpoint.stats.avgResponseTime,
        errorCount: customEndpoint.stats.errorCount,
        lastRequestAt: customEndpoint.stats.lastRequestAt
      });
    } catch (error) {
      console.error('Error fetching custom endpoint statistics:', error);
      res.status(500).json({ message: 'Error fetching custom endpoint statistics', error: error.message });
    }
  }
};

module.exports = customEndpointController;
