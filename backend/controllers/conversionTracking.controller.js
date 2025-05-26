const { Funnel, FunnelEvent, UserJourney, ROICalculation } = require('../models/conversionTracking.model');
const mongoose = require('mongoose');
const { v4: uuidv4 } = require('uuid');

// FUNNEL CONTROLLERS
exports.createFunnel = async (req, res) => {
  try {
    const { userId, name, description, steps } = req.body;

    // Validate required fields
    if (!userId || !name || !steps || !Array.isArray(steps) || steps.length === 0) {
      return res.status(400).json({ 
        success: false, 
        message: 'Please provide all required fields: userId, name, and at least one step' 
      });
    }

    // Ensure steps have required fields and correct order
    const processedSteps = steps.map((step, index) => ({
      ...step,
      order: step.order || index + 1
    }));

    // Sort steps by order
    processedSteps.sort((a, b) => a.order - b.order);

    // Create new funnel
    const funnel = new Funnel({
      userId,
      name,
      description: description || '',
      steps: processedSteps,
      isActive: true
    });

    await funnel.save();

    res.status(201).json({
      success: true,
      message: 'Funnel created successfully',
      funnel
    });
  } catch (error) {
    console.error('Error creating funnel:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create funnel',
      error: error.message
    });
  }
};

exports.getFunnels = async (req, res) => {
  try {
    const { userId } = req.query;

    if (!userId) {
      return res.status(400).json({
        success: false,
        message: 'User ID is required'
      });
    }

    const funnels = await Funnel.find({ userId });

    res.status(200).json({
      success: true,
      count: funnels.length,
      funnels
    });
  } catch (error) {
    console.error('Error fetching funnels:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch funnels',
      error: error.message
    });
  }
};

exports.getFunnelById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid funnel ID'
      });
    }

    const funnel = await Funnel.findById(id);

    if (!funnel) {
      return res.status(404).json({
        success: false,
        message: 'Funnel not found'
      });
    }

    res.status(200).json({
      success: true,
      funnel
    });
  } catch (error) {
    console.error('Error fetching funnel:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch funnel',
      error: error.message
    });
  }
};

exports.updateFunnel = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, steps, isActive } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid funnel ID'
      });
    }

    const funnel = await Funnel.findById(id);

    if (!funnel) {
      return res.status(404).json({
        success: false,
        message: 'Funnel not found'
      });
    }

    // Update fields if provided
    if (name) funnel.name = name;
    if (description !== undefined) funnel.description = description;
    if (isActive !== undefined) funnel.isActive = isActive;

    // Update steps if provided
    if (steps && Array.isArray(steps) && steps.length > 0) {
      // Ensure steps have required fields and correct order
      const processedSteps = steps.map((step, index) => ({
        ...step,
        order: step.order || index + 1
      }));

      // Sort steps by order
      processedSteps.sort((a, b) => a.order - b.order);
      
      funnel.steps = processedSteps;
    }

    funnel.updatedAt = Date.now();
    await funnel.save();

    res.status(200).json({
      success: true,
      message: 'Funnel updated successfully',
      funnel
    });
  } catch (error) {
    console.error('Error updating funnel:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update funnel',
      error: error.message
    });
  }
};

exports.deleteFunnel = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid funnel ID'
      });
    }

    const funnel = await Funnel.findById(id);

    if (!funnel) {
      return res.status(404).json({
        success: false,
        message: 'Funnel not found'
      });
    }

    // Delete associated events and journeys
    await FunnelEvent.deleteMany({ funnelId: id });
    await UserJourney.deleteMany({ funnelId: id });

    // Delete the funnel
    await Funnel.findByIdAndDelete(id);

    res.status(200).json({
      success: true,
      message: 'Funnel and associated data deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting funnel:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete funnel',
      error: error.message
    });
  }
};

// FUNNEL EVENT CONTROLLERS
exports.trackEvent = async (req, res) => {
  try {
    const { 
      funnelId, 
      stepId, 
      visitorId, 
      userId, 
      sessionId, 
      eventType, 
      referrer, 
      userAgent, 
      ipAddress,
      metadata 
    } = req.body;

    // Validate required fields
    if (!funnelId || !stepId || !eventType) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required fields: funnelId, stepId, and eventType'
      });
    }

    // Validate funnel and step existence
    if (!mongoose.Types.ObjectId.isValid(funnelId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid funnel ID'
      });
    }

    const funnel = await Funnel.findById(funnelId);
    if (!funnel) {
      return res.status(404).json({
        success: false,
        message: 'Funnel not found'
      });
    }

    // Check if step exists in the funnel
    const stepExists = funnel.steps.some(step => step._id.toString() === stepId);
    if (!stepExists) {
      return res.status(404).json({
        success: false,
        message: 'Step not found in the specified funnel'
      });
    }

    // Generate visitor ID and session ID if not provided
    const finalVisitorId = visitorId || uuidv4();
    const finalSessionId = sessionId || uuidv4();

    // Create funnel event
    const funnelEvent = new FunnelEvent({
      funnelId,
      stepId,
      visitorId: finalVisitorId,
      userId: userId || null,
      sessionId: finalSessionId,
      eventType,
      referrer: referrer || '',
      userAgent: userAgent || '',
      ipAddress: ipAddress || '',
      metadata: metadata || {}
    });

    await funnelEvent.save();

    // Update or create user journey
    let userJourney = await UserJourney.findOne({
      funnelId,
      visitorId: finalVisitorId,
      sessionId: finalSessionId
    });

    if (!userJourney) {
      // Create new journey
      userJourney = new UserJourney({
        funnelId,
        visitorId: finalVisitorId,
        userId: userId || null,
        sessionId: finalSessionId,
        startTime: new Date(),
        referrer: referrer || '',
        userAgent: userAgent || '',
        ipAddress: ipAddress || '',
        steps: [{
          stepId,
          timestamp: new Date(),
          timeSpent: 0
        }]
      });

      // Extract UTM parameters from metadata if available
      if (metadata && metadata.utm) {
        userJourney.utmSource = metadata.utm.source || '';
        userJourney.utmMedium = metadata.utm.medium || '';
        userJourney.utmCampaign = metadata.utm.campaign || '';
        userJourney.utmTerm = metadata.utm.term || '';
        userJourney.utmContent = metadata.utm.content || '';
      }
    } else {
      // Update existing journey
      const stepIndex = userJourney.steps.findIndex(s => s.stepId.toString() === stepId);
      
      if (stepIndex === -1) {
        // Add new step to journey
        userJourney.steps.push({
          stepId,
          timestamp: new Date(),
          timeSpent: 0
        });
      } else {
        // Update existing step
        const now = new Date();
        const prevTimestamp = new Date(userJourney.steps[stepIndex].timestamp);
        const timeSpent = Math.floor((now - prevTimestamp) / 1000); // Time spent in seconds
        
        userJourney.steps[stepIndex].timestamp = now;
        userJourney.steps[stepIndex].timeSpent += timeSpent;
      }

      // Update journey status based on event type
      if (eventType === 'conversion') {
        const step = funnel.steps.find(s => s._id.toString() === stepId);
        
        if (step && step.isConversion) {
          userJourney.completed = true;
          userJourney.conversionStep = stepId;
          userJourney.conversionTime = new Date();
          userJourney.endTime = new Date();
        }
      } else if (eventType === 'abandonment') {
        userJourney.abandoned = true;
        userJourney.abandonmentStep = stepId;
        userJourney.endTime = new Date();
      }
    }

    await userJourney.save();

    res.status(201).json({
      success: true,
      message: 'Event tracked successfully',
      event: funnelEvent,
      visitorId: finalVisitorId,
      sessionId: finalSessionId
    });
  } catch (error) {
    console.error('Error tracking event:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to track event',
      error: error.message
    });
  }
};

exports.getEvents = async (req, res) => {
  try {
    const { funnelId, visitorId, sessionId, eventType, startDate, endDate, limit, skip } = req.query;

    // Build query
    const query = {};
    if (funnelId) query.funnelId = funnelId;
    if (visitorId) query.visitorId = visitorId;
    if (sessionId) query.sessionId = sessionId;
    if (eventType) query.eventType = eventType;

    // Date range filter
    if (startDate || endDate) {
      query.timestamp = {};
      if (startDate) query.timestamp.$gte = new Date(startDate);
      if (endDate) query.timestamp.$lte = new Date(endDate);
    }

    // Pagination
    const pageLimit = limit ? parseInt(limit) : 50;
    const pageSkip = skip ? parseInt(skip) : 0;

    // Get events
    const events = await FunnelEvent.find(query)
      .sort({ timestamp: -1 })
      .limit(pageLimit)
      .skip(pageSkip);

    // Get total count
    const total = await FunnelEvent.countDocuments(query);

    res.status(200).json({
      success: true,
      count: events.length,
      total,
      events
    });
  } catch (error) {
    console.error('Error fetching events:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch events',
      error: error.message
    });
  }
};

// USER JOURNEY CONTROLLERS
exports.getUserJourneys = async (req, res) => {
  try {
    const { funnelId, visitorId, userId, completed, abandoned, startDate, endDate, limit, skip } = req.query;

    // Build query
    const query = {};
    if (funnelId) query.funnelId = funnelId;
    if (visitorId) query.visitorId = visitorId;
    if (userId) query.userId = userId;
    if (completed !== undefined) query.completed = completed === 'true';
    if (abandoned !== undefined) query.abandoned = abandoned === 'true';

    // Date range filter
    if (startDate || endDate) {
      query.startTime = {};
      if (startDate) query.startTime.$gte = new Date(startDate);
      if (endDate) query.startTime.$lte = new Date(endDate);
    }

    // Pagination
    const pageLimit = limit ? parseInt(limit) : 50;
    const pageSkip = skip ? parseInt(skip) : 0;

    // Get journeys
    const journeys = await UserJourney.find(query)
      .sort({ startTime: -1 })
      .limit(pageLimit)
      .skip(pageSkip);

    // Get total count
    const total = await UserJourney.countDocuments(query);

    res.status(200).json({
      success: true,
      count: journeys.length,
      total,
      journeys
    });
  } catch (error) {
    console.error('Error fetching user journeys:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch user journeys',
      error: error.message
    });
  }
};

exports.getUserJourneyById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid journey ID'
      });
    }

    const journey = await UserJourney.findById(id);

    if (!journey) {
      return res.status(404).json({
        success: false,
        message: 'User journey not found'
      });
    }

    res.status(200).json({
      success: true,
      journey
    });
  } catch (error) {
    console.error('Error fetching user journey:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch user journey',
      error: error.message
    });
  }
};

// ANALYTICS CONTROLLERS
exports.getFunnelAnalytics = async (req, res) => {
  try {
    const { funnelId, startDate, endDate } = req.query;

    if (!funnelId || !mongoose.Types.ObjectId.isValid(funnelId)) {
      return res.status(400).json({
        success: false,
        message: 'Valid funnel ID is required'
      });
    }

    // Get funnel details
    const funnel = await Funnel.findById(funnelId);
    if (!funnel) {
      return res.status(404).json({
        success: false,
        message: 'Funnel not found'
      });
    }

    // Build date range query
    const dateQuery = {};
    if (startDate || endDate) {
      dateQuery.timestamp = {};
      if (startDate) dateQuery.timestamp.$gte = new Date(startDate);
      if (endDate) dateQuery.timestamp.$lte = new Date(endDate);
    }

    // Get step analytics
    const stepAnalytics = await Promise.all(funnel.steps.map(async (step) => {
      // Views for this step
      const viewsQuery = { 
        funnelId, 
        stepId: step._id, 
        eventType: 'pageView',
        ...dateQuery
      };
      const views = await FunnelEvent.countDocuments(viewsQuery);

      // Conversions for this step (if it's a conversion step)
      let conversions = 0;
      if (step.isConversion) {
        const conversionsQuery = {
          funnelId,
          stepId: step._id,
          eventType: 'conversion',
          ...dateQuery
        };
        conversions = await FunnelEvent.countDocuments(conversionsQuery);
      }

      // Abandonments for this step
      const abandonmentsQuery = {
        funnelId,
        stepId: step._id,
        eventType: 'abandonment',
        ...dateQuery
      };
      const abandonments = await FunnelEvent.countDocuments(abandonmentsQuery);

      // Calculate conversion rate
      const conversionRate = views > 0 ? (conversions / views) * 100 : 0;
      
      // Calculate abandonment rate
      const abandonmentRate = views > 0 ? (abandonments / views) * 100 : 0;

      return {
        stepId: step._id,
        name: step.name,
        url: step.url,
        order: step.order,
        isConversion: step.isConversion,
        views,
        conversions,
        abandonments,
        conversionRate,
        abandonmentRate
      };
    }));

    // Overall funnel metrics
    const totalJourneys = await UserJourney.countDocuments({
      funnelId,
      ...(startDate || endDate ? { startTime: dateQuery.timestamp } : {})
    });

    const completedJourneys = await UserJourney.countDocuments({
      funnelId,
      completed: true,
      ...(startDate || endDate ? { startTime: dateQuery.timestamp } : {})
    });

    const abandonedJourneys = await UserJourney.countDocuments({
      funnelId,
      abandoned: true,
      ...(startDate || endDate ? { startTime: dateQuery.timestamp } : {})
    });

    // Calculate overall conversion rate
    const overallConversionRate = totalJourneys > 0 ? (completedJourneys / totalJourneys) * 100 : 0;
    
    // Calculate overall abandonment rate
    const overallAbandonmentRate = totalJourneys > 0 ? (abandonedJourneys / totalJourneys) * 100 : 0;

    // Get average time spent in funnel
    const journeys = await UserJourney.find({
      funnelId,
      ...(startDate || endDate ? { startTime: dateQuery.timestamp } : {})
    });

    let totalTimeSpent = 0;
    let journeysWithTime = 0;

    journeys.forEach(journey => {
      if (journey.startTime && journey.endTime) {
        const timeSpent = (new Date(journey.endTime) - new Date(journey.startTime)) / 1000; // in seconds
        if (timeSpent > 0) {
          totalTimeSpent += timeSpent;
          journeysWithTime++;
        }
      }
    });

    const averageTimeSpent = journeysWithTime > 0 ? totalTimeSpent / journeysWithTime : 0;

    // Top referrers
    const referrers = await FunnelEvent.aggregate([
      { 
        $match: { 
          funnelId: mongoose.Types.ObjectId(funnelId),
          referrer: { $ne: '' },
          ...(dateQuery.timestamp ? { timestamp: dateQuery.timestamp } : {})
        } 
      },
      { $group: { _id: '$referrer', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 10 }
    ]);

    // UTM source analysis
    const utmSources = await UserJourney.aggregate([
      { 
        $match: { 
          funnelId: mongoose.Types.ObjectId(funnelId),
          utmSource: { $ne: '' },
          ...(dateQuery.timestamp ? { startTime: dateQuery.timestamp } : {})
        } 
      },
      { $group: { _id: '$utmSource', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 10 }
    ]);

    res.status(200).json({
      success: true,
      funnel: {
        id: funnel._id,
        name: funnel.name,
        description: funnel.description,
        isActive: funnel.isActive
      },
      analytics: {
        totalJourneys,
        completedJourneys,
        abandonedJourneys,
        overallConversionRate,
        overallAbandonmentRate,
        averageTimeSpent,
        steps: stepAnalytics,
        referrers,
        utmSources
      }
    });
  } catch (error) {
    console.error('Error fetching funnel analytics:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch funnel analytics',
      error: error.message
    });
  }
};

// ROI CALCULATION CONTROLLERS
exports.createROICalculation = async (req, res) => {
  try {
    const { 
      userId, 
      name, 
      description, 
      funnelId, 
      startDate, 
      endDate, 
      costs, 
      revenue,
      conversionValue
    } = req.body;

    // Validate required fields
    if (!userId || !name || !funnelId || !startDate || !endDate) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required fields: userId, name, funnelId, startDate, and endDate'
      });
    }

    // Validate funnel existence
    if (!mongoose.Types.ObjectId.isValid(funnelId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid funnel ID'
      });
    }

    const funnel = await Funnel.findById(funnelId);
    if (!funnel) {
      return res.status(404).json({
        success: false,
        message: 'Funnel not found'
      });
    }

    // Create ROI calculation
    const roiCalculation = new ROICalculation({
      userId,
      name,
      description: description || '',
      funnelId,
      startDate: new Date(startDate),
      endDate: new Date(endDate),
      costs: costs || [],
      revenue: revenue || [],
      conversionValue: conversionValue || 0
    });

    await roiCalculation.save();

    res.status(201).json({
      success: true,
      message: 'ROI calculation created successfully',
      roiCalculation
    });
  } catch (error) {
    console.error('Error creating ROI calculation:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create ROI calculation',
      error: error.message
    });
  }
};

exports.getROICalculations = async (req, res) => {
  try {
    const { userId, funnelId } = req.query;

    // Build query
    const query = {};
    if (userId) query.userId = userId;
    if (funnelId) query.funnelId = funnelId;

    const roiCalculations = await ROICalculation.find(query).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: roiCalculations.length,
      roiCalculations
    });
  } catch (error) {
    console.error('Error fetching ROI calculations:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch ROI calculations',
      error: error.message
    });
  }
};

exports.getROICalculationById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid ROI calculation ID'
      });
    }

    const roiCalculation = await ROICalculation.findById(id);

    if (!roiCalculation) {
      return res.status(404).json({
        success: false,
        message: 'ROI calculation not found'
      });
    }

    res.status(200).json({
      success: true,
      roiCalculation
    });
  } catch (error) {
    console.error('Error fetching ROI calculation:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch ROI calculation',
      error: error.message
    });
  }
};

exports.updateROICalculation = async (req, res) => {
  try {
    const { id } = req.params;
    const { 
      name, 
      description, 
      startDate, 
      endDate, 
      costs, 
      revenue,
      conversionValue
    } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid ROI calculation ID'
      });
    }

    const roiCalculation = await ROICalculation.findById(id);

    if (!roiCalculation) {
      return res.status(404).json({
        success: false,
        message: 'ROI calculation not found'
      });
    }

    // Update fields if provided
    if (name) roiCalculation.name = name;
    if (description !== undefined) roiCalculation.description = description;
    if (startDate) roiCalculation.startDate = new Date(startDate);
    if (endDate) roiCalculation.endDate = new Date(endDate);
    if (costs) roiCalculation.costs = costs;
    if (revenue) roiCalculation.revenue = revenue;
    if (conversionValue !== undefined) roiCalculation.conversionValue = conversionValue;

    roiCalculation.updatedAt = Date.now();
    await roiCalculation.save();

    res.status(200).json({
      success: true,
      message: 'ROI calculation updated successfully',
      roiCalculation
    });
  } catch (error) {
    console.error('Error updating ROI calculation:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update ROI calculation',
      error: error.message
    });
  }
};

exports.deleteROICalculation = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid ROI calculation ID'
      });
    }

    const roiCalculation = await ROICalculation.findById(id);

    if (!roiCalculation) {
      return res.status(404).json({
        success: false,
        message: 'ROI calculation not found'
      });
    }

    await ROICalculation.findByIdAndDelete(id);

    res.status(200).json({
      success: true,
      message: 'ROI calculation deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting ROI calculation:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete ROI calculation',
      error: error.message
    });
  }
};
