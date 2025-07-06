const SalesInsights = require('../models/salesInsights.model');
const { validationResult } = require('express-validator');
const mongoose = require('mongoose');

// Get sales insights with filtering and pagination
exports.getSalesInsights = async (req, res) => {
  try {
    const { 
      schoolId, 
      startDate, 
      endDate, 
      period = 'daily', 
      page = 1, 
      limit = 30 
    } = req.query;
    
    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    
    // Build query based on filters
    const query = {};
    
    // School filter is required
    if (!schoolId) {
      return res.status(400).json({ message: 'School ID is required' });
    }
    query.schoolId = schoolId;
    
    // Date range filter
    if (startDate && endDate) {
      query.date = {
        $gte: new Date(startDate),
        $lte: new Date(endDate)
      };
    } else if (startDate) {
      query.date = { $gte: new Date(startDate) };
    } else if (endDate) {
      query.date = { $lte: new Date(endDate) };
    }
    
    // Period filter
    if (['daily', 'weekly', 'monthly', 'quarterly', 'yearly'].includes(period)) {
      query.period = period;
    }
    
    // Execute query with pagination
    const salesInsights = await SalesInsights.find(query)
      .sort({ date: -1 })
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum);
    
    // Get total count for pagination
    const totalInsights = await SalesInsights.countDocuments(query);
    
    res.status(200).json({
      salesInsights,
      totalPages: Math.ceil(totalInsights / limitNum),
      currentPage: pageNum,
      totalInsights
    });
  } catch (error) {
    console.error('Error fetching sales insights:', error);
    res.status(500).json({ message: 'Error fetching sales insights', error: error.message });
  }
};

// Get sales insights summary
exports.getSalesSummary = async (req, res) => {
  try {
    const { schoolId, startDate, endDate, period = 'monthly' } = req.query;
    
    // School filter is required
    if (!schoolId) {
      return res.status(400).json({ message: 'School ID is required' });
    }
    
    // Date range is required
    if (!startDate || !endDate) {
      return res.status(400).json({ message: 'Start date and end date are required' });
    }
    
    // Build query
    const query = {
      schoolId,
      period,
      date: {
        $gte: new Date(startDate),
        $lte: new Date(endDate)
      }
    };
    
    // Get sales insights for the period
    const salesInsights = await SalesInsights.find(query).sort({ date: 1 });
    
    // Calculate summary metrics
    const summary = {
      totalSales: 0,
      totalRevenue: 0,
      newCustomers: 0,
      returningCustomers: 0,
      averageOrderValue: 0,
      conversionRate: 0,
      abandonedCarts: 0,
      timeSeriesData: [],
      topProducts: [],
      topChannels: [],
      topRegions: []
    };
    
    // Process sales insights
    if (salesInsights.length > 0) {
      // Aggregate metrics
      salesInsights.forEach(insight => {
        summary.totalSales += insight.metrics.totalSales;
        summary.newCustomers += insight.metrics.newCustomers;
        summary.returningCustomers += insight.metrics.returningCustomers;
        summary.abandonedCarts += insight.metrics.abandonedCarts;
        
        // Add time series data point
        summary.timeSeriesData.push({
          date: insight.date,
          sales: insight.metrics.totalSales,
          revenue: insight.metrics.totalSales * insight.metrics.averageOrderValue,
          newCustomers: insight.metrics.newCustomers,
          returningCustomers: insight.metrics.returningCustomers,
          conversionRate: insight.metrics.conversionRate
        });
      });
      
      // Calculate derived metrics
      summary.totalRevenue = summary.totalSales * 
        (salesInsights.reduce((acc, insight) => acc + insight.metrics.averageOrderValue, 0) / salesInsights.length);
      summary.averageOrderValue = summary.totalRevenue / summary.totalSales || 0;
      summary.conversionRate = salesInsights.reduce((acc, insight) => acc + insight.metrics.conversionRate, 0) / salesInsights.length;
      
      // Aggregate product performance
      const productMap = new Map();
      salesInsights.forEach(insight => {
        insight.productPerformance.forEach(product => {
          if (productMap.has(product.productId.toString())) {
            const existingProduct = productMap.get(product.productId.toString());
            existingProduct.salesCount += product.salesCount;
            existingProduct.revenue += product.revenue;
            existingProduct.refundCount += product.refundCount;
          } else {
            productMap.set(product.productId.toString(), {
              productId: product.productId,
              productName: product.productName,
              salesCount: product.salesCount,
              revenue: product.revenue,
              refundCount: product.refundCount,
              refundRate: product.refundRate
            });
          }
        });
      });
      
      // Convert map to array and sort by revenue
      summary.topProducts = Array.from(productMap.values())
        .sort((a, b) => b.revenue - a.revenue)
        .slice(0, 10);
      
      // Aggregate channel performance
      const channelMap = new Map();
      salesInsights.forEach(insight => {
        insight.channelPerformance.forEach(channel => {
          if (channelMap.has(channel.channel)) {
            const existingChannel = channelMap.get(channel.channel);
            existingChannel.visits += channel.visits;
            existingChannel.conversions += channel.conversions;
            existingChannel.revenue += channel.revenue;
          } else {
            channelMap.set(channel.channel, {
              channel: channel.channel,
              visits: channel.visits,
              conversions: channel.conversions,
              revenue: channel.revenue,
              conversionRate: channel.conversionRate
            });
          }
        });
      });
      
      // Convert map to array and sort by revenue
      summary.topChannels = Array.from(channelMap.values())
        .map(channel => ({
          ...channel,
          conversionRate: channel.conversions / channel.visits || 0
        }))
        .sort((a, b) => b.revenue - a.revenue)
        .slice(0, 10);
      
      // Aggregate geographic data
      const regionMap = new Map();
      salesInsights.forEach(insight => {
        insight.geographicData.forEach(region => {
          const key = `${region.country}-${region.region}`;
          if (regionMap.has(key)) {
            const existingRegion = regionMap.get(key);
            existingRegion.salesCount += region.salesCount;
            existingRegion.revenue += region.revenue;
          } else {
            regionMap.set(key, {
              country: region.country,
              region: region.region,
              salesCount: region.salesCount,
              revenue: region.revenue
            });
          }
        });
      });
      
      // Convert map to array and sort by revenue
      summary.topRegions = Array.from(regionMap.values())
        .sort((a, b) => b.revenue - a.revenue)
        .slice(0, 10);
    }
    
    res.status(200).json(summary);
  } catch (error) {
    console.error('Error fetching sales summary:', error);
    res.status(500).json({ message: 'Error fetching sales summary', error: error.message });
  }
};

// Create sales insights record
exports.createSalesInsights = async (req, res) => {
  try {
    // Validate request
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }
    
    // Create new sales insights record
    const salesInsights = new SalesInsights(req.body);
    await salesInsights.save();
    
    res.status(201).json(salesInsights);
  } catch (error) {
    console.error('Error creating sales insights:', error);
    res.status(500).json({ message: 'Error creating sales insights', error: error.message });
  }
};

// Update sales insights record
exports.updateSalesInsights = async (req, res) => {
  try {
    // Validate request
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }
    
    // Update sales insights record
    const salesInsights = await SalesInsights.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true, runValidators: true }
    );
    
    if (!salesInsights) {
      return res.status(404).json({ message: 'Sales insights record not found' });
    }
    
    res.status(200).json(salesInsights);
  } catch (error) {
    console.error('Error updating sales insights:', error);
    res.status(500).json({ message: 'Error updating sales insights', error: error.message });
  }
};

// Delete sales insights record
exports.deleteSalesInsights = async (req, res) => {
  try {
    const salesInsights = await SalesInsights.findByIdAndDelete(req.params.id);
    
    if (!salesInsights) {
      return res.status(404).json({ message: 'Sales insights record not found' });
    }
    
    res.status(200).json({ message: 'Sales insights record deleted successfully' });
  } catch (error) {
    console.error('Error deleting sales insights:', error);
    res.status(500).json({ message: 'Error deleting sales insights', error: error.message });
  }
};

// Get sales trends
exports.getSalesTrends = async (req, res) => {
  try {
    const { schoolId, startDate, endDate, period = 'daily' } = req.query;
    
    // School filter is required
    if (!schoolId) {
      return res.status(400).json({ message: 'School ID is required' });
    }
    
    // Date range is required
    if (!startDate || !endDate) {
      return res.status(400).json({ message: 'Start date and end date are required' });
    }
    
    // Build query
    const query = {
      schoolId,
      period,
      date: {
        $gte: new Date(startDate),
        $lte: new Date(endDate)
      }
    };
    
    // Get sales insights for the period
    const salesInsights = await SalesInsights.find(query).sort({ date: 1 });
    
    // Prepare trends data
    const trends = {
      dates: [],
      sales: [],
      revenue: [],
      newCustomers: [],
      conversionRates: []
    };
    
    salesInsights.forEach(insight => {
      trends.dates.push(insight.date);
      trends.sales.push(insight.metrics.totalSales);
      trends.revenue.push(insight.metrics.totalSales * insight.metrics.averageOrderValue);
      trends.newCustomers.push(insight.metrics.newCustomers);
      trends.conversionRates.push(insight.metrics.conversionRate);
    });
    
    res.status(200).json(trends);
  } catch (error) {
    console.error('Error fetching sales trends:', error);
    res.status(500).json({ message: 'Error fetching sales trends', error: error.message });
  }
};
