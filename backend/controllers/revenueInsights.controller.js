const RevenueInsights = require('../models/revenueInsights.model');
const { validationResult } = require('express-validator');
const mongoose = require('mongoose');

// Get revenue insights with filtering and pagination
exports.getRevenueInsights = async (req, res) => {
  try {
    const { 
      schoolId, 
      startDate, 
      endDate, 
      period = 'monthly', 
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
    const revenueInsights = await RevenueInsights.find(query)
      .sort({ date: -1 })
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum);
    
    // Get total count for pagination
    const totalInsights = await RevenueInsights.countDocuments(query);
    
    res.status(200).json({
      revenueInsights,
      totalPages: Math.ceil(totalInsights / limitNum),
      currentPage: pageNum,
      totalInsights
    });
  } catch (error) {
    console.error('Error fetching revenue insights:', error);
    res.status(500).json({ message: 'Error fetching revenue insights', error: error.message });
  }
};

// Get revenue summary
exports.getRevenueSummary = async (req, res) => {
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
    
    // Get revenue insights for the period
    const revenueInsights = await RevenueInsights.find(query).sort({ date: 1 });
    
    // Calculate summary metrics
    const summary = {
      totalRevenue: 0,
      recurringRevenue: 0,
      oneTimeRevenue: 0,
      averageRevenuePerUser: 0,
      churnRate: 0,
      customerLifetimeValue: 0,
      refundAmount: 0,
      refundRate: 0,
      timeSeriesData: [],
      topProducts: [],
      topSubscriptionTiers: [],
      topRegions: []
    };
    
    // Process revenue insights
    if (revenueInsights.length > 0) {
      // Aggregate metrics
      revenueInsights.forEach(insight => {
        summary.totalRevenue += insight.metrics.totalRevenue;
        summary.recurringRevenue += insight.metrics.recurringRevenue;
        summary.oneTimeRevenue += insight.metrics.oneTimeRevenue;
        summary.refundAmount += insight.metrics.refundAmount;
        
        // Add time series data point
        summary.timeSeriesData.push({
          date: insight.date,
          totalRevenue: insight.metrics.totalRevenue,
          recurringRevenue: insight.metrics.recurringRevenue,
          oneTimeRevenue: insight.metrics.oneTimeRevenue,
          averageRevenuePerUser: insight.metrics.averageRevenuePerUser,
          churnRate: insight.metrics.churnRate
        });
      });
      
      // Calculate derived metrics
      summary.averageRevenuePerUser = revenueInsights.reduce((acc, insight) => acc + insight.metrics.averageRevenuePerUser, 0) / revenueInsights.length;
      summary.churnRate = revenueInsights.reduce((acc, insight) => acc + insight.metrics.churnRate, 0) / revenueInsights.length;
      summary.customerLifetimeValue = revenueInsights.reduce((acc, insight) => acc + insight.metrics.customerLifetimeValue, 0) / revenueInsights.length;
      summary.refundRate = summary.refundAmount / summary.totalRevenue || 0;
      
      // Aggregate product revenue
      const productMap = new Map();
      revenueInsights.forEach(insight => {
        insight.revenueByProduct.forEach(product => {
          if (productMap.has(product.productId.toString())) {
            const existingProduct = productMap.get(product.productId.toString());
            existingProduct.revenue += product.revenue;
            existingProduct.units += product.units;
          } else {
            productMap.set(product.productId.toString(), {
              productId: product.productId,
              productName: product.productName,
              revenue: product.revenue,
              units: product.units,
              averagePrice: product.averagePrice
            });
          }
        });
      });
      
      // Convert map to array and sort by revenue
      summary.topProducts = Array.from(productMap.values())
        .map(product => ({
          ...product,
          averagePrice: product.revenue / product.units || 0
        }))
        .sort((a, b) => b.revenue - a.revenue)
        .slice(0, 10);
      
      // Aggregate subscription tier revenue
      const tierMap = new Map();
      revenueInsights.forEach(insight => {
        insight.revenueBySubscriptionTier.forEach(tier => {
          if (tierMap.has(tier.tierId.toString())) {
            const existingTier = tierMap.get(tier.tierId.toString());
            existingTier.revenue += tier.revenue;
            existingTier.subscribers = Math.max(existingTier.subscribers, tier.subscribers);
            existingTier.churnCount += tier.churnCount;
          } else {
            tierMap.set(tier.tierId.toString(), {
              tierId: tier.tierId,
              tierName: tier.tierName,
              revenue: tier.revenue,
              subscribers: tier.subscribers,
              churnCount: tier.churnCount,
              churnRate: tier.churnRate
            });
          }
        });
      });
      
      // Convert map to array and sort by revenue
      summary.topSubscriptionTiers = Array.from(tierMap.values())
        .map(tier => ({
          ...tier,
          churnRate: tier.churnCount / tier.subscribers || 0
        }))
        .sort((a, b) => b.revenue - a.revenue)
        .slice(0, 10);
      
      // Aggregate geographic revenue
      const regionMap = new Map();
      revenueInsights.forEach(insight => {
        insight.revenueByGeography.forEach(region => {
          const key = `${region.country}-${region.region}`;
          if (regionMap.has(key)) {
            const existingRegion = regionMap.get(key);
            existingRegion.revenue += region.revenue;
            existingRegion.customers = Math.max(existingRegion.customers, region.customers);
          } else {
            regionMap.set(key, {
              country: region.country,
              region: region.region,
              revenue: region.revenue,
              customers: region.customers,
              averageRevenuePerCustomer: region.averageRevenuePerCustomer
            });
          }
        });
      });
      
      // Convert map to array and sort by revenue
      summary.topRegions = Array.from(regionMap.values())
        .map(region => ({
          ...region,
          averageRevenuePerCustomer: region.revenue / region.customers || 0
        }))
        .sort((a, b) => b.revenue - a.revenue)
        .slice(0, 10);
    }
    
    res.status(200).json(summary);
  } catch (error) {
    console.error('Error fetching revenue summary:', error);
    res.status(500).json({ message: 'Error fetching revenue summary', error: error.message });
  }
};

// Create revenue insights record
exports.createRevenueInsights = async (req, res) => {
  try {
    // Validate request
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }
    
    // Create new revenue insights record
    const revenueInsights = new RevenueInsights(req.body);
    await revenueInsights.save();
    
    res.status(201).json(revenueInsights);
  } catch (error) {
    console.error('Error creating revenue insights:', error);
    res.status(500).json({ message: 'Error creating revenue insights', error: error.message });
  }
};

// Update revenue insights record
exports.updateRevenueInsights = async (req, res) => {
  try {
    // Validate request
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }
    
    // Update revenue insights record
    const revenueInsights = await RevenueInsights.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true, runValidators: true }
    );
    
    if (!revenueInsights) {
      return res.status(404).json({ message: 'Revenue insights record not found' });
    }
    
    res.status(200).json(revenueInsights);
  } catch (error) {
    console.error('Error updating revenue insights:', error);
    res.status(500).json({ message: 'Error updating revenue insights', error: error.message });
  }
};

// Delete revenue insights record
exports.deleteRevenueInsights = async (req, res) => {
  try {
    const revenueInsights = await RevenueInsights.findByIdAndDelete(req.params.id);
    
    if (!revenueInsights) {
      return res.status(404).json({ message: 'Revenue insights record not found' });
    }
    
    res.status(200).json({ message: 'Revenue insights record deleted successfully' });
  } catch (error) {
    console.error('Error deleting revenue insights:', error);
    res.status(500).json({ message: 'Error deleting revenue insights', error: error.message });
  }
};

// Get revenue trends
exports.getRevenueTrends = async (req, res) => {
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
    
    // Get revenue insights for the period
    const revenueInsights = await RevenueInsights.find(query).sort({ date: 1 });
    
    // Prepare trends data
    const trends = {
      dates: [],
      totalRevenue: [],
      recurringRevenue: [],
      oneTimeRevenue: [],
      churnRate: [],
      customerLifetimeValue: []
    };
    
    revenueInsights.forEach(insight => {
      trends.dates.push(insight.date);
      trends.totalRevenue.push(insight.metrics.totalRevenue);
      trends.recurringRevenue.push(insight.metrics.recurringRevenue);
      trends.oneTimeRevenue.push(insight.metrics.oneTimeRevenue);
      trends.churnRate.push(insight.metrics.churnRate);
      trends.customerLifetimeValue.push(insight.metrics.customerLifetimeValue);
    });
    
    res.status(200).json(trends);
  } catch (error) {
    console.error('Error fetching revenue trends:', error);
    res.status(500).json({ message: 'Error fetching revenue trends', error: error.message });
  }
};

// Get MRR (Monthly Recurring Revenue) analysis
exports.getMRRAnalysis = async (req, res) => {
  try {
    const { schoolId, startDate, endDate } = req.query;
    
    // School filter is required
    if (!schoolId) {
      return res.status(400).json({ message: 'School ID is required' });
    }
    
    // Date range is required
    if (!startDate || !endDate) {
      return res.status(400).json({ message: 'Start date and end date are required' });
    }
    
    // Build query for monthly data
    const query = {
      schoolId,
      period: 'monthly',
      date: {
        $gte: new Date(startDate),
        $lte: new Date(endDate)
      }
    };
    
    // Get monthly revenue insights
    const monthlyInsights = await RevenueInsights.find(query).sort({ date: 1 });
    
    // Calculate MRR metrics
    const mrrAnalysis = {
      dates: [],
      mrr: [],
      newMrr: [],
      expansionMrr: [],
      contractionMrr: [],
      churnMrr: [],
      netMrr: []
    };
    
    // For this example, we'll use the recurring revenue as MRR
    // In a real implementation, you would calculate these values based on subscription changes
    monthlyInsights.forEach((insight, index) => {
      mrrAnalysis.dates.push(insight.date);
      mrrAnalysis.mrr.push(insight.metrics.recurringRevenue);
      
      // For the first month, all MRR is new
      if (index === 0) {
        mrrAnalysis.newMrr.push(insight.metrics.recurringRevenue);
        mrrAnalysis.expansionMrr.push(0);
        mrrAnalysis.contractionMrr.push(0);
        mrrAnalysis.churnMrr.push(0);
        mrrAnalysis.netMrr.push(insight.metrics.recurringRevenue);
      } else {
        const prevMrr = monthlyInsights[index - 1].metrics.recurringRevenue;
        const currentMrr = insight.metrics.recurringRevenue;
        
        // Simplified calculation - in a real system you would track individual subscriptions
        const mrrDiff = currentMrr - prevMrr;
        
        // Placeholder values - in a real system these would be calculated from subscription changes
        const newMrr = Math.max(0, mrrDiff * 0.6); // Assume 60% of positive change is from new customers
        const expansionMrr = mrrDiff > 0 ? mrrDiff - newMrr : 0; // Remaining positive change is from expansions
        const churnMrr = mrrDiff < 0 ? Math.abs(mrrDiff) * 0.7 : 0; // Assume 70% of negative change is from churns
        const contractionMrr = mrrDiff < 0 ? Math.abs(mrrDiff) - churnMrr : 0; // Remaining negative change is from contractions
        
        mrrAnalysis.newMrr.push(newMrr);
        mrrAnalysis.expansionMrr.push(expansionMrr);
        mrrAnalysis.contractionMrr.push(contractionMrr);
        mrrAnalysis.churnMrr.push(churnMrr);
        mrrAnalysis.netMrr.push(newMrr + expansionMrr - contractionMrr - churnMrr);
      }
    });
    
    res.status(200).json(mrrAnalysis);
  } catch (error) {
    console.error('Error fetching MRR analysis:', error);
    res.status(500).json({ message: 'Error fetching MRR analysis', error: error.message });
  }
};
