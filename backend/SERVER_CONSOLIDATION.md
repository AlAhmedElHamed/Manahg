# CourseFunnels Server Consolidation

## Overview

This document explains the server consolidation performed on the CourseFunnels backend. We've combined multiple server variants into a single, robust implementation with enhanced logging and monitoring capabilities.

## Changes Made

1. **Consolidated Server Files**
   - Combined functionality from:
     - `server.js` - Main production server
     - `server-core.js` - Core implementation with enhanced error handling
     - `server-dev.js` - Development server with additional logging
     - `server-auth.js` - Authentication-specific server
     - `test-server.js` - Simplified server for testing

2. **Enhanced Logging**
   - Implemented Winston for structured logging
   - Added Morgan for HTTP request logging
   - Created log files in the `logs/` directory:
     - `combined.log` - All logs
     - `error.log` - Error logs only

3. **Performance Monitoring**
   - Added request ID tracking for each request
   - Implemented performance monitoring for slow requests
   - Enhanced error handling with unique error IDs

4. **Environment-Specific Configuration**
   - Development: Verbose logging, detailed error messages
   - Production: Security headers, response compression, error logging
   - Test: Minimal logging, optimized for test runs

5. **Dynamic Route Loading**
   - Automatically loads all routes from the `routes/` directory
   - Handles different route naming conventions
   - Provides fallback for failed route loading

## Usage

```bash
# Development mode
NODE_ENV=development node server.js

# Production mode
NODE_ENV=production node server.js

# Test mode
NODE_ENV=test node server.js
```

## Monitoring

The consolidated server provides several monitoring features:

1. **Request Tracking**
   - Each request has a unique ID (X-Request-ID header)
   - Slow requests (>1000ms) are automatically logged with warnings

2. **Error Tracking**
   - Each error has a unique ID returned to the client
   - Detailed error information is logged (including stack traces)
   - In production, clients only see generic error messages

3. **Log Files**
   - Check `logs/combined.log` for all application logs
   - Check `logs/error.log` for error-specific logs

## Backup

All original server files were backed up to:
`backend/backups/cleanup-1748711079620/`

## Next Steps

1. **Monitor Performance**: Watch for slow requests in the logs
2. **Review Error Patterns**: Check error.log regularly for patterns
3. **Consider Additional Monitoring**: Add APM tools if needed
