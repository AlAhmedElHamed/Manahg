/**
 * API Utilities for SaaS Dashboard Components
 * 
 * This file contains shared API utilities and standardized approaches for
 * SaaS dashboard components to ensure consistency and avoid duplication.
 */

import { useState, useEffect, useCallback } from 'react';

/**
 * Custom hook for data fetching with loading, error, and retry functionality
 * 
 * @param {Function} fetchFn - Async function to fetch data
 * @param {Array} dependencies - Dependencies array for useEffect
 * @param {boolean} immediate - Whether to fetch immediately on mount
 * @returns {Object} - { data, loading, error, refetch }
 */
export const useDataFetching = (fetchFn, dependencies = [], immediate = true) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(immediate);
  const [error, setError] = useState(null);
  
  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const result = await fetchFn();
      setData(result);
      return result;
    } catch (err) {
      console.error('Error fetching data:', err);
      setError(err.message || 'An error occurred while fetching data');
      return null;
    } finally {
      setLoading(false);
    }
  }, [fetchFn]);
  
  useEffect(() => {
    if (immediate) {
      fetchData();
    }
  }, [...dependencies, fetchFn]);
  
  return { data, loading, error, refetch: fetchData };
};

/**
 * Custom hook for data mutation with loading and error state
 * 
 * @param {Function} mutationFn - Async function to perform mutation
 * @returns {Array} - [mutate, { loading, error, data }]
 */
export const useDataMutation = (mutationFn) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [data, setData] = useState(null);
  
  const mutate = useCallback(async (...args) => {
    try {
      setLoading(true);
      setError(null);
      const result = await mutationFn(...args);
      setData(result);
      return result;
    } catch (err) {
      console.error('Error performing mutation:', err);
      setError(err.message || 'An error occurred during the operation');
      throw err;
    } finally {
      setLoading(false);
    }
  }, [mutationFn]);
  
  return [mutate, { loading, error, data }];
};

/**
 * Creates a standardized API service for SaaS dashboard components
 * 
 * @param {string} baseUrl - Base URL for API endpoints
 * @param {Object} options - Additional options for the API service
 * @returns {Object} - API service object with CRUD methods
 */
export const createApiService = (baseUrl, options = {}) => {
  const { 
    defaultHeaders = {}, 
    errorHandler = (err) => console.error(err),
    transformResponse = (data) => data,
    transformRequest = (data) => data
  } = options;
  
  // Helper function to handle API requests
  const apiRequest = async (endpoint, method = 'GET', data = null) => {
    try {
      const url = `${baseUrl}${endpoint}`;
      const headers = {
        'Content-Type': 'application/json',
        ...defaultHeaders
      };
      
      const config = {
        method,
        headers,
        credentials: 'include'
      };
      
      if (data && ['POST', 'PUT', 'PATCH'].includes(method)) {
        config.body = JSON.stringify(transformRequest(data));
      }
      
      const response = await fetch(url, config);
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || `API request failed with status ${response.status}`);
      }
      
      const responseData = await response.json();
      return transformResponse(responseData);
    } catch (error) {
      errorHandler(error);
      throw error;
    }
  };
  
  return {
    // Get all items with optional query parameters
    getAll: (params = {}) => {
      const queryString = new URLSearchParams(params).toString();
      return apiRequest(queryString ? `?${queryString}` : '');
    },
    
    // Get a single item by ID
    getById: (id) => apiRequest(`/${id}`),
    
    // Create a new item
    create: (data) => apiRequest('', 'POST', data),
    
    // Update an existing item
    update: (id, data) => apiRequest(`/${id}`, 'PUT', data),
    
    // Partially update an existing item
    patch: (id, data) => apiRequest(`/${id}`, 'PATCH', data),
    
    // Delete an item
    delete: (id) => apiRequest(`/${id}`, 'DELETE'),
    
    // Custom API request
    custom: (endpoint, method, data) => apiRequest(endpoint, method, data)
  };
};

/**
 * Creates a standardized SaaS tenant service
 * 
 * @returns {Object} - Tenant service object with CRUD methods
 */
export const createTenantService = () => {
  const baseService = createApiService('/api/tenants');
  
  return {
    ...baseService,
    
    // Get tenant metrics
    getMetrics: (tenantId) => baseService.custom(`/${tenantId}/metrics`, 'GET'),
    
    // Get tenant users
    getUsers: (tenantId, params = {}) => {
      const queryString = new URLSearchParams(params).toString();
      return baseService.custom(`/${tenantId}/users${queryString ? `?${queryString}` : ''}`, 'GET');
    },
    
    // Get tenant subscription
    getSubscription: (tenantId) => baseService.custom(`/${tenantId}/subscription`, 'GET'),
    
    // Update tenant status
    updateStatus: (tenantId, status) => baseService.custom(`/${tenantId}/status`, 'PATCH', { status }),
    
    // Get tenant activity logs
    getActivityLogs: (tenantId, params = {}) => {
      const queryString = new URLSearchParams(params).toString();
      return baseService.custom(`/${tenantId}/activity${queryString ? `?${queryString}` : ''}`, 'GET');
    }
  };
};

/**
 * Creates a standardized SaaS subscription service
 * 
 * @returns {Object} - Subscription service object with CRUD methods
 */
export const createSubscriptionService = () => {
  const baseService = createApiService('/api/subscriptions');
  
  return {
    ...baseService,
    
    // Get subscription plans
    getPlans: () => baseService.custom('/plans', 'GET'),
    
    // Get subscription metrics
    getMetrics: (params = {}) => {
      const queryString = new URLSearchParams(params).toString();
      return baseService.custom(`/metrics${queryString ? `?${queryString}` : ''}`, 'GET');
    },
    
    // Change subscription plan
    changePlan: (subscriptionId, planId) => baseService.custom(`/${subscriptionId}/plan`, 'PATCH', { planId }),
    
    // Cancel subscription
    cancel: (subscriptionId, reason) => baseService.custom(`/${subscriptionId}/cancel`, 'POST', { reason }),
    
    // Reactivate subscription
    reactivate: (subscriptionId) => baseService.custom(`/${subscriptionId}/reactivate`, 'POST')
  };
};

/**
 * Creates a standardized SaaS billing service
 * 
 * @returns {Object} - Billing service object with CRUD methods
 */
export const createBillingService = () => {
  const baseService = createApiService('/api/billing');
  
  return {
    ...baseService,
    
    // Get invoices
    getInvoices: (params = {}) => {
      const queryString = new URLSearchParams(params).toString();
      return baseService.custom(`/invoices${queryString ? `?${queryString}` : ''}`, 'GET');
    },
    
    // Get invoice by ID
    getInvoice: (invoiceId) => baseService.custom(`/invoices/${invoiceId}`, 'GET'),
    
    // Get billing metrics
    getMetrics: (params = {}) => {
      const queryString = new URLSearchParams(params).toString();
      return baseService.custom(`/metrics${queryString ? `?${queryString}` : ''}`, 'GET');
    },
    
    // Process payment
    processPayment: (invoiceId, paymentData) => baseService.custom(`/invoices/${invoiceId}/pay`, 'POST', paymentData),
    
    // Generate invoice
    generateInvoice: (data) => baseService.custom('/invoices/generate', 'POST', data)
  };
};

/**
 * Creates a standardized SaaS system service
 * 
 * @returns {Object} - System service object with methods
 */
export const createSystemService = () => {
  const baseService = createApiService('/api/system');
  
  return {
    ...baseService,
    
    // Get system metrics
    getMetrics: () => baseService.custom('/metrics', 'GET'),
    
    // Get system configuration
    getConfig: () => baseService.custom('/config', 'GET'),
    
    // Update system configuration
    updateConfig: (config) => baseService.custom('/config', 'PUT', config),
    
    // Get system logs
    getLogs: (params = {}) => {
      const queryString = new URLSearchParams(params).toString();
      return baseService.custom(`/logs${queryString ? `?${queryString}` : ''}`, 'GET');
    },
    
    // Get system backups
    getBackups: () => baseService.custom('/backups', 'GET'),
    
    // Create system backup
    createBackup: () => baseService.custom('/backups', 'POST'),
    
    // Restore system from backup
    restoreBackup: (backupId) => baseService.custom(`/backups/${backupId}/restore`, 'POST')
  };
};
