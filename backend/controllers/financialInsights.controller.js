const mongoose = require('mongoose');
const { validationResult } = require('express-validator');
const FinancialInsights = require('../models/financialInsights.model');
const Order = require('../models/order.model');
const Subscription = require('../models/subscription.model');
const Product = require('../models/product.model');
const Expense = require('../models/expense.model');

// Get financial insights with filtering and pagination
exports.getFinancialInsights = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    // Extract query parameters
    const { 
      schoolId, 
      period, 
      startDate, 
      endDate, 
      page = 1, 
      limit = 10,
      sortBy = 'date',
      sortOrder = 'desc'
    } = req.query;

    // Build filter object
    const filter = {};
    
    // Apply school filter based on user role
    if (req.user.role === 'superadmin' || req.user.role === 'admin') {
      if (schoolId) {
        filter.schoolId = schoolId;
      }
    } else {
      // For schoolAdmin, limit to their school
      filter.schoolId = req.user.schoolId;
    }

    if (period) {
      filter.period = period;
    }
    
    if (startDate || endDate) {
      filter.date = {};
      if (startDate) {
        filter.date.$gte = new Date(startDate);
      }
      if (endDate) {
        filter.date.$lte = new Date(endDate);
      }
    }

    // Set up pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);
    
    // Set up sorting
    const sort = {};
    sort[sortBy] = sortOrder === 'asc' ? 1 : -1;

    // Execute query with pagination
    const insights = await FinancialInsights.find(filter)
      .sort(sort)
      .skip(skip)
      .limit(parseInt(limit))
      .populate('schoolId', 'name')
      .populate('revenueByProduct.productId', 'name');

    // Get total count for pagination
    const totalInsights = await FinancialInsights.countDocuments(filter);

    res.status(200).json({
      insights,
      pagination: {
        total: totalInsights,
        page: parseInt(page),
        limit: parseInt(limit),
        pages: Math.ceil(totalInsights / parseInt(limit))
      }
    });
  } catch (error) {
    console.error('Error fetching financial insights:', error);
    res.status(500).json({ message: 'Error fetching financial insights', error: error.message });
  }
};

// Get financial summary
exports.getFinancialSummary = async (req, res) => {
  try {
    const { schoolId } = req.query;
    
    // Apply school filter based on user role
    let schoolFilter = {};
    if (req.user.role === 'superadmin' || req.user.role === 'admin') {
      if (schoolId) {
        schoolFilter = { schoolId };
      }
    } else {
      // For schoolAdmin, limit to their school
      schoolFilter = { schoolId: req.user.schoolId };
    }

    // Get the most recent monthly, quarterly, and yearly insights
    const [latestMonthly, latestQuarterly, latestYearly] = await Promise.all([
      FinancialInsights.findOne({ ...schoolFilter, period: 'monthly' }).sort({ date: -1 }),
      FinancialInsights.findOne({ ...schoolFilter, period: 'quarterly' }).sort({ date: -1 }),
      FinancialInsights.findOne({ ...schoolFilter, period: 'yearly' }).sort({ date: -1 })
    ]);

    // Get previous period data for comparison
    const previousMonthDate = new Date(latestMonthly?.date);
    previousMonthDate.setMonth(previousMonthDate.getMonth() - 1);
    
    const previousQuarterDate = new Date(latestQuarterly?.date);
    previousQuarterDate.setMonth(previousQuarterDate.getMonth() - 3);
    
    const previousYearDate = new Date(latestYearly?.date);
    previousYearDate.setFullYear(previousYearDate.getFullYear() - 1);

    const [previousMonthly, previousQuarterly, previousYearly] = await Promise.all([
      FinancialInsights.findOne({ 
        ...schoolFilter, 
        period: 'monthly',
        date: { $lt: latestMonthly?.date || new Date() }
      }).sort({ date: -1 }),
      
      FinancialInsights.findOne({ 
        ...schoolFilter, 
        period: 'quarterly',
        date: { $lt: latestQuarterly?.date || new Date() }
      }).sort({ date: -1 }),
      
      FinancialInsights.findOne({ 
        ...schoolFilter, 
        period: 'yearly',
        date: { $lt: latestYearly?.date || new Date() }
      }).sort({ date: -1 })
    ]);

    // Calculate percentage changes
    const calculateChange = (current, previous, field) => {
      if (!current || !previous) return null;
      const currentValue = current.metrics[field] || 0;
      const previousValue = previous.metrics[field] || 0;
      
      if (previousValue === 0) return 0;
      
      return ((currentValue - previousValue) / previousValue) * 100;
    };

    // Compile summary data
    const summary = {
      monthly: latestMonthly ? {
        period: {
          label: 'Monthly',
          date: latestMonthly.date
        },
        revenue: {
          value: latestMonthly.metrics.totalRevenue,
          change: calculateChange(latestMonthly, previousMonthly, 'totalRevenue')
        },
        profit: {
          value: latestMonthly.metrics.netProfit,
          change: calculateChange(latestMonthly, previousMonthly, 'netProfit')
        },
        margin: {
          value: latestMonthly.metrics.grossMargin,
          change: calculateChange(latestMonthly, previousMonthly, 'grossMargin')
        },
        mrr: {
          value: latestMonthly.monthlyRecurringRevenue,
          change: previousMonthly ? 
            ((latestMonthly.monthlyRecurringRevenue - previousMonthly.monthlyRecurringRevenue) / previousMonthly.monthlyRecurringRevenue) * 100 : 0
        },
        expenses: {
          value: latestMonthly.metrics.operatingExpenses,
          change: calculateChange(latestMonthly, previousMonthly, 'operatingExpenses')
        },
        cashFlow: {
          value: latestMonthly.metrics.cashFlow,
          change: calculateChange(latestMonthly, previousMonthly, 'cashFlow')
        }
      } : null,
      
      quarterly: latestQuarterly ? {
        period: {
          label: 'Quarterly',
          date: latestQuarterly.date
        },
        revenue: {
          value: latestQuarterly.metrics.totalRevenue,
          change: calculateChange(latestQuarterly, previousQuarterly, 'totalRevenue')
        },
        profit: {
          value: latestQuarterly.metrics.netProfit,
          change: calculateChange(latestQuarterly, previousQuarterly, 'netProfit')
        },
        margin: {
          value: latestQuarterly.metrics.grossMargin,
          change: calculateChange(latestQuarterly, previousQuarterly, 'grossMargin')
        },
        cac: {
          value: latestQuarterly.metrics.customerAcquisitionCost,
          change: calculateChange(latestQuarterly, previousQuarterly, 'customerAcquisitionCost')
        },
        ltv: {
          value: latestQuarterly.metrics.lifetimeValue,
          change: calculateChange(latestQuarterly, previousQuarterly, 'lifetimeValue')
        },
        ltvCacRatio: {
          value: latestQuarterly.metrics.ltvToCAC,
          change: calculateChange(latestQuarterly, previousQuarterly, 'ltvToCAC')
        }
      } : null,
      
      yearly: latestYearly ? {
        period: {
          label: 'Yearly',
          date: latestYearly.date
        },
        revenue: {
          value: latestYearly.metrics.totalRevenue,
          change: calculateChange(latestYearly, previousYearly, 'totalRevenue')
        },
        profit: {
          value: latestYearly.metrics.netProfit,
          change: calculateChange(latestYearly, previousYearly, 'netProfit')
        },
        arr: {
          value: latestYearly.annualRecurringRevenue,
          change: previousYearly ? 
            ((latestYearly.annualRecurringRevenue - previousYearly.annualRecurringRevenue) / previousYearly.annualRecurringRevenue) * 100 : 0
        },
        revenueGrowth: {
          value: latestYearly.metrics.revenueGrowth,
          change: calculateChange(latestYearly, previousYearly, 'revenueGrowth')
        },
        profitGrowth: {
          value: latestYearly.metrics.profitGrowth,
          change: calculateChange(latestYearly, previousYearly, 'profitGrowth')
        },
        churnRate: {
          value: latestYearly.churnRate,
          change: previousYearly ? 
            ((latestYearly.churnRate - previousYearly.churnRate) / previousYearly.churnRate) * 100 : 0
        }
      } : null
    };

    // Get top revenue sources
    let topRevenueSources = [];
    if (latestMonthly && latestMonthly.revenueByProduct) {
      topRevenueSources = latestMonthly.revenueByProduct
        .sort((a, b) => b.amount - a.amount)
        .slice(0, 5);
    }

    // Get expense breakdown
    let expenseBreakdown = [];
    if (latestMonthly && latestMonthly.expensesByCategory) {
      expenseBreakdown = latestMonthly.expensesByCategory
        .sort((a, b) => b.amount - a.amount);
    }

    // Add additional summary data
    summary.topRevenueSources = topRevenueSources;
    summary.expenseBreakdown = expenseBreakdown;
    
    // Add financial health indicators
    if (latestMonthly) {
      summary.financialHealth = {
        cashReserves: latestMonthly.cashReserves || 0,
        burnRate: latestMonthly.burnRate || 0,
        runway: latestMonthly.runway || 0,
        breakEvenPoint: latestMonthly.metrics.breakEvenPoint || 0
      };
    }

    res.status(200).json(summary);
  } catch (error) {
    console.error('Error fetching financial summary:', error);
    res.status(500).json({ message: 'Error fetching financial summary', error: error.message });
  }
};

// Get financial trends
exports.getFinancialTrends = async (req, res) => {
  try {
    const { schoolId, metric, period = 'monthly', months = 12 } = req.query;
    
    // Apply school filter based on user role
    let schoolFilter = {};
    if (req.user.role === 'superadmin' || req.user.role === 'admin') {
      if (schoolId) {
        schoolFilter = { schoolId };
      }
    } else {
      // For schoolAdmin, limit to their school
      schoolFilter = { schoolId: req.user.schoolId };
    }

    // Calculate start date based on months parameter
    const startDate = new Date();
    startDate.setMonth(startDate.getMonth() - parseInt(months));

    // Get insights for the specified period
    const insights = await FinancialInsights.find({
      ...schoolFilter,
      period,
      date: { $gte: startDate }
    }).sort({ date: 1 });

    // Extract trend data for the specified metric
    const trendData = insights.map(insight => {
      const dataPoint = {
        date: insight.date,
        period: insight.period
      };

      // Handle different metric types
      if (metric === 'revenue') {
        dataPoint.value = insight.metrics.totalRevenue;
      } else if (metric === 'profit') {
        dataPoint.value = insight.metrics.netProfit;
      } else if (metric === 'margin') {
        dataPoint.value = insight.metrics.grossMargin;
      } else if (metric === 'expenses') {
        dataPoint.value = insight.metrics.operatingExpenses;
      } else if (metric === 'cashFlow') {
        dataPoint.value = insight.metrics.cashFlow;
      } else if (metric === 'mrr') {
        dataPoint.value = insight.monthlyRecurringRevenue;
      } else if (metric === 'arr') {
        dataPoint.value = insight.annualRecurringRevenue;
      } else if (metric === 'churn') {
        dataPoint.value = insight.churnRate;
      } else if (metric === 'cac') {
        dataPoint.value = insight.metrics.customerAcquisitionCost;
      } else if (metric === 'ltv') {
        dataPoint.value = insight.metrics.lifetimeValue;
      } else {
        // Default to revenue if metric not specified
        dataPoint.value = insight.metrics.totalRevenue;
      }

      return dataPoint;
    });

    // Calculate trend statistics
    let trendStatistics = {};
    if (trendData.length > 1) {
      const values = trendData.map(item => item.value);
      const average = values.reduce((sum, val) => sum + val, 0) / values.length;
      const min = Math.min(...values);
      const max = Math.max(...values);
      
      // Calculate growth rate (comparing first and last values)
      const firstValue = trendData[0].value;
      const lastValue = trendData[trendData.length - 1].value;
      const growthRate = firstValue !== 0 ? ((lastValue - firstValue) / firstValue) * 100 : 0;
      
      trendStatistics = {
        average,
        min,
        max,
        growthRate,
        dataPoints: trendData.length
      };
    }

    res.status(200).json({
      metric,
      period,
      trendData,
      trendStatistics
    });
  } catch (error) {
    console.error('Error fetching financial trends:', error);
    res.status(500).json({ message: 'Error fetching financial trends', error: error.message });
  }
};

// Create financial insights record
exports.createFinancialInsights = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const insightData = req.body;
    
    // Check if record already exists for this school, date, and period
    const existingInsight = await FinancialInsights.findOne({
      schoolId: insightData.schoolId,
      date: new Date(insightData.date),
      period: insightData.period
    });

    if (existingInsight) {
      return res.status(409).json({ 
        message: 'Financial insights record already exists for this school, date, and period',
        existingId: existingInsight._id
      });
    }

    const newInsight = new FinancialInsights(insightData);
    await newInsight.save();

    res.status(201).json(newInsight);
  } catch (error) {
    console.error('Error creating financial insights:', error);
    res.status(500).json({ message: 'Error creating financial insights', error: error.message });
  }
};

// Update financial insights record
exports.updateFinancialInsights = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { id } = req.params;
    const updateData = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid insight ID' });
    }

    // Find the insight
    const insight = await FinancialInsights.findById(id);
    if (!insight) {
      return res.status(404).json({ message: 'Financial insight not found' });
    }

    // Check if user has permission to update
    if (req.user.role !== 'superadmin' && req.user.role !== 'admin') {
      if (req.user.schoolId.toString() !== insight.schoolId.toString()) {
        return res.status(403).json({ message: 'You do not have permission to update this insight' });
      }
    }

    // Update the insight
    const updatedInsight = await FinancialInsights.findByIdAndUpdate(
      id,
      { $set: updateData },
      { new: true, runValidators: true }
    );

    res.status(200).json(updatedInsight);
  } catch (error) {
    console.error('Error updating financial insights:', error);
    res.status(500).json({ message: 'Error updating financial insights', error: error.message });
  }
};

// Delete financial insights record
exports.deleteFinancialInsights = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: 'Invalid insight ID' });
    }

    // Find the insight
    const insight = await FinancialInsights.findById(id);
    if (!insight) {
      return res.status(404).json({ message: 'Financial insight not found' });
    }

    // Check if user has permission to delete
    if (req.user.role !== 'superadmin' && req.user.role !== 'admin') {
      if (req.user.schoolId.toString() !== insight.schoolId.toString()) {
        return res.status(403).json({ message: 'You do not have permission to delete this insight' });
      }
    }

    await FinancialInsights.findByIdAndDelete(id);
    res.status(200).json({ message: 'Financial insight deleted successfully' });
  } catch (error) {
    console.error('Error deleting financial insights:', error);
    res.status(500).json({ message: 'Error deleting financial insights', error: error.message });
  }
};

// Generate financial projections
exports.generateFinancialProjections = async (req, res) => {
  try {
    const { schoolId } = req.params;
    
    // Apply school filter based on user role
    let schoolFilter = {};
    if (req.user.role === 'superadmin' || req.user.role === 'admin') {
      if (schoolId) {
        schoolFilter = { schoolId };
      }
    } else {
      // For schoolAdmin, limit to their school
      schoolFilter = { schoolId: req.user.schoolId };
    }

    // Get historical data for projections (last 12 months)
    const startDate = new Date();
    startDate.setMonth(startDate.getMonth() - 12);

    const historicalData = await FinancialInsights.find({
      ...schoolFilter,
      period: 'monthly',
      date: { $gte: startDate }
    }).sort({ date: 1 });

    if (historicalData.length < 3) {
      return res.status(400).json({ 
        message: 'Insufficient historical data for projections. Need at least 3 months of data.' 
      });
    }

    // Extract revenue and profit trends
    const revenueTrend = historicalData.map(item => ({
      date: item.date,
      value: item.metrics.totalRevenue
    }));

    const profitTrend = historicalData.map(item => ({
      date: item.date,
      value: item.metrics.netProfit
    }));

    // Simple linear regression for projections
    const calculateProjection = (data, periodsAhead) => {
      // Convert dates to numerical x values (months since start)
      const startTime = new Date(data[0].date).getTime();
      const xValues = data.map((item, index) => index);
      const yValues = data.map(item => item.value);
      
      // Calculate slope and y-intercept for linear regression
      const n = xValues.length;
      const sumX = xValues.reduce((sum, x) => sum + x, 0);
      const sumY = yValues.reduce((sum, y) => sum + y, 0);
      const sumXY = xValues.reduce((sum, x, i) => sum + x * yValues[i], 0);
      const sumXX = xValues.reduce((sum, x) => sum + x * x, 0);
      
      const slope = (n * sumXY - sumX * sumY) / (n * sumXX - sumX * sumX);
      const intercept = (sumY - slope * sumX) / n;
      
      // Generate projections
      const projections = [];
      for (let i = 1; i <= periodsAhead; i++) {
        const projectedValue = slope * (n + i - 1) + intercept;
        
        // Calculate date for this projection
        const lastDate = new Date(data[data.length - 1].date);
        const projectionDate = new Date(lastDate);
        projectionDate.setMonth(lastDate.getMonth() + i);
        
        projections.push({
          date: projectionDate,
          value: Math.max(0, projectedValue) // Ensure no negative projections
        });
      }
      
      return {
        projections,
        trend: {
          slope,
          intercept,
          r2: calculateR2(xValues, yValues, slope, intercept)
        }
      };
    };
    
    // Calculate R-squared for the regression
    const calculateR2 = (x, y, slope, intercept) => {
      const yMean = y.reduce((sum, val) => sum + val, 0) / y.length;
      
      const ssTotal = y.reduce((sum, val) => sum + Math.pow(val - yMean, 2), 0);
      const ssResidual = y.reduce((sum, val, i) => {
        const prediction = slope * x[i] + intercept;
        return sum + Math.pow(val - prediction, 2);
      }, 0);
      
      return 1 - (ssResidual / ssTotal);
    };

    // Generate projections for next 6 months
    const revenueProjection = calculateProjection(revenueTrend, 6);
    const profitProjection = calculateProjection(profitTrend, 6);

    // Calculate quarterly and yearly projections
    const calculateAggregateProjections = (monthlyProjections) => {
      // Next quarter (3 months)
      const quarterlyProjection = monthlyProjections.slice(0, 3)
        .reduce((sum, item) => sum + item.value, 0);
      
      // Next year (12 months, including historical if needed)
      let yearlyProjection = 0;
      if (monthlyProjections.length >= 12) {
        yearlyProjection = monthlyProjections.slice(0, 12)
          .reduce((sum, item) => sum + item.value, 0);
      } else {
        // Use available projections plus most recent historical data
        const projectionSum = monthlyProjections
          .reduce((sum, item) => sum + item.value, 0);
        
        const neededHistorical = 12 - monthlyProjections.length;
        const recentHistorical = historicalData
          .slice(-neededHistorical)
          .reduce((sum, item) => sum + item.metrics.totalRevenue, 0);
        
        yearlyProjection = projectionSum + recentHistorical;
      }
      
      return {
        quarterly: quarterlyProjection,
        yearly: yearlyProjection
      };
    };

    const revenueAggregates = calculateAggregateProjections(revenueProjection.projections);
    const profitAggregates = calculateAggregateProjections(profitProjection.projections);

    // Compile projections response
    const projections = {
      monthly: {
        revenue: revenueProjection.projections,
        profit: profitProjection.projections
      },
      quarterly: {
        revenue: revenueAggregates.quarterly,
        profit: profitAggregates.quarterly
      },
      yearly: {
        revenue: revenueAggregates.yearly,
        profit: profitAggregates.yearly
      },
      confidence: {
        revenue: revenueProjection.trend.r2,
        profit: profitProjection.trend.r2
      },
      historicalDataPoints: historicalData.length
    };

    res.status(200).json(projections);
  } catch (error) {
    console.error('Error generating financial projections:', error);
    res.status(500).json({ message: 'Error generating financial projections', error: error.message });
  }
};
