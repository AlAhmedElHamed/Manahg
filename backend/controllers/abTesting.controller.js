const { ABTest, ABTestEvent } = require('../models/abTesting.model');
const mongoose = require('mongoose');

/**
 * Create a new A/B test
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
const createTest = async (req, res) => {
  try {
    const { 
      name, description, pageUrl, targetUrl, conversionGoal, 
      conversionUrl, conversionSelector, variants 
    } = req.body;
    const userId = req.user.id;

    // Validate required fields
    if (!name || !pageUrl || !conversionGoal || !variants || variants.length < 2) {
      return res.status(400).json({ 
        message: 'Name, page URL, conversion goal, and at least two variants are required' 
      });
    }

    // Validate traffic percentage total
    const totalPercentage = variants.reduce((sum, variant) => sum + variant.trafficPercentage, 0);
    if (totalPercentage !== 100) {
      return res.status(400).json({ 
        message: 'Traffic percentage across all variants must sum to 100%' 
      });
    }

    // Create new A/B test
    const abTest = new ABTest({
      userId,
      name,
      description: description || '',
      status: 'draft',
      pageUrl,
      targetUrl: targetUrl || '',
      conversionGoal,
      conversionUrl: conversionUrl || '',
      conversionSelector: conversionSelector || '',
      variants: variants.map(variant => ({
        name: variant.name,
        content: variant.content,
        isControl: variant.isControl || false,
        trafficPercentage: variant.trafficPercentage,
        visits: 0,
        conversions: 0
      }))
    });

    await abTest.save();

    res.status(201).json(abTest);
  } catch (error) {
    console.error('Error creating A/B test:', error);
    res.status(500).json({ message: 'Failed to create A/B test' });
  }
};

/**
 * Get all A/B tests for a user
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
const getTests = async (req, res) => {
  try {
    const userId = req.user.id;
    const tests = await ABTest.find({ userId });
    res.status(200).json(tests);
  } catch (error) {
    console.error('Error retrieving A/B tests:', error);
    res.status(500).json({ message: 'Failed to retrieve A/B tests' });
  }
};

/**
 * Get a specific A/B test
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
const getTest = async (req, res) => {
  try {
    const { testId } = req.params;
    const userId = req.user.id;

    const test = await ABTest.findOne({
      _id: testId,
      userId
    });

    if (!test) {
      return res.status(404).json({ message: 'A/B test not found' });
    }

    res.status(200).json(test);
  } catch (error) {
    console.error('Error retrieving A/B test:', error);
    res.status(500).json({ message: 'Failed to retrieve A/B test' });
  }
};

/**
 * Update an A/B test
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
const updateTest = async (req, res) => {
  try {
    const { testId } = req.params;
    const userId = req.user.id;
    const updates = req.body;

    // Ensure user can't update userId
    delete updates.userId;

    const test = await ABTest.findOne({
      _id: testId,
      userId
    });

    if (!test) {
      return res.status(404).json({ message: 'A/B test not found' });
    }

    // Don't allow updating tests that are running or completed
    if (test.status === 'running' || test.status === 'completed') {
      return res.status(400).json({ 
        message: 'Cannot update a test that is currently running or has been completed' 
      });
    }

    // If updating variants, validate traffic percentage
    if (updates.variants && updates.variants.length >= 2) {
      const totalPercentage = updates.variants.reduce((sum, variant) => sum + variant.trafficPercentage, 0);
      if (totalPercentage !== 100) {
        return res.status(400).json({ 
          message: 'Traffic percentage across all variants must sum to 100%' 
        });
      }
    }

    // Update test fields
    Object.keys(updates).forEach(key => {
      test[key] = updates[key];
    });

    await test.save();

    res.status(200).json(test);
  } catch (error) {
    console.error('Error updating A/B test:', error);
    res.status(500).json({ message: 'Failed to update A/B test' });
  }
};

/**
 * Delete an A/B test
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
const deleteTest = async (req, res) => {
  try {
    const { testId } = req.params;
    const userId = req.user.id;

    const test = await ABTest.findOne({
      _id: testId,
      userId
    });

    if (!test) {
      return res.status(404).json({ message: 'A/B test not found' });
    }

    // Don't allow deleting tests that are running
    if (test.status === 'running') {
      return res.status(400).json({ 
        message: 'Cannot delete a test that is currently running. Please pause it first.' 
      });
    }

    // Delete the test and all associated events
    await Promise.all([
      ABTest.deleteOne({ _id: testId }),
      ABTestEvent.deleteMany({ testId })
    ]);

    res.status(200).json({ message: 'A/B test deleted successfully' });
  } catch (error) {
    console.error('Error deleting A/B test:', error);
    res.status(500).json({ message: 'Failed to delete A/B test' });
  }
};

/**
 * Start an A/B test
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
const startTest = async (req, res) => {
  try {
    const { testId } = req.params;
    const userId = req.user.id;

    const test = await ABTest.findOne({
      _id: testId,
      userId
    });

    if (!test) {
      return res.status(404).json({ message: 'A/B test not found' });
    }

    // Don't allow starting tests that are already running or completed
    if (test.status === 'running') {
      return res.status(400).json({ message: 'Test is already running' });
    }
    
    if (test.status === 'completed') {
      return res.status(400).json({ message: 'Cannot restart a completed test' });
    }

    // Update test status and start date
    test.status = 'running';
    test.startDate = new Date();
    test.endDate = null;
    test.winner = null;
    test.confidenceLevel = null;

    await test.save();

    res.status(200).json({
      message: 'A/B test started successfully',
      test
    });
  } catch (error) {
    console.error('Error starting A/B test:', error);
    res.status(500).json({ message: 'Failed to start A/B test' });
  }
};

/**
 * Pause an A/B test
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
const pauseTest = async (req, res) => {
  try {
    const { testId } = req.params;
    const userId = req.user.id;

    const test = await ABTest.findOne({
      _id: testId,
      userId
    });

    if (!test) {
      return res.status(404).json({ message: 'A/B test not found' });
    }

    // Only running tests can be paused
    if (test.status !== 'running') {
      return res.status(400).json({ message: `Cannot pause a test that is in '${test.status}' status` });
    }

    // Update test status
    test.status = 'paused';
    await test.save();

    res.status(200).json({
      message: 'A/B test paused successfully',
      test
    });
  } catch (error) {
    console.error('Error pausing A/B test:', error);
    res.status(500).json({ message: 'Failed to pause A/B test' });
  }
};

/**
 * Complete an A/B test
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
const completeTest = async (req, res) => {
  try {
    const { testId } = req.params;
    const userId = req.user.id;
    const { winnerId } = req.body;

    const test = await ABTest.findOne({
      _id: testId,
      userId
    });

    if (!test) {
      return res.status(404).json({ message: 'A/B test not found' });
    }

    // Only running or paused tests can be completed
    if (test.status !== 'running' && test.status !== 'paused') {
      return res.status(400).json({ 
        message: `Cannot complete a test that is in '${test.status}' status` 
      });
    }

    // Update test status and end date
    test.status = 'completed';
    test.endDate = new Date();

    // Set winner if provided
    if (winnerId) {
      const variantExists = test.variants.some(variant => 
        variant._id.toString() === winnerId
      );
      
      if (!variantExists) {
        return res.status(400).json({ message: 'Invalid variant ID provided as winner' });
      }
      
      test.winner = winnerId;
      
      // Calculate confidence level (simplified version)
      // In a real implementation, you would use statistical methods
      const winnerVariant = test.variants.find(v => v._id.toString() === winnerId);
      const winnerConversionRate = winnerVariant.visits > 0 ? 
        (winnerVariant.conversions / winnerVariant.visits) * 100 : 0;
      
      const otherVariants = test.variants.filter(v => v._id.toString() !== winnerId);
      const otherConversionRates = otherVariants.map(v => 
        v.visits > 0 ? (v.conversions / v.visits) * 100 : 0
      );
      
      const avgOtherRate = otherConversionRates.length > 0 ? 
        otherConversionRates.reduce((sum, rate) => sum + rate, 0) / otherConversionRates.length : 0;
      
      // Simple confidence calculation (not statistically accurate)
      if (winnerConversionRate > avgOtherRate) {
        const improvement = avgOtherRate > 0 ? 
          ((winnerConversionRate - avgOtherRate) / avgOtherRate) * 100 : 100;
        
        // Map improvement to confidence (simplified)
        test.confidenceLevel = Math.min(Math.round(improvement * 0.8), 99);
      } else {
        test.confidenceLevel = 0;
      }
    }

    await test.save();

    res.status(200).json({
      message: 'A/B test completed successfully',
      test
    });
  } catch (error) {
    console.error('Error completing A/B test:', error);
    res.status(500).json({ message: 'Failed to complete A/B test' });
  }
};

/**
 * Record a variant visit
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
const recordVisit = async (req, res) => {
  try {
    const { testId, variantId, visitorId } = req.body;

    // Validate required fields
    if (!testId || !variantId || !visitorId) {
      return res.status(400).json({ 
        message: 'Test ID, variant ID, and visitor ID are required' 
      });
    }

    // Check if test exists and is running
    const test = await ABTest.findOne({ _id: testId });
    
    if (!test) {
      return res.status(404).json({ message: 'A/B test not found' });
    }
    
    if (test.status !== 'running') {
      return res.status(400).json({ message: 'Cannot record visit for a test that is not running' });
    }

    // Check if variant exists
    const variantExists = test.variants.some(variant => 
      variant._id.toString() === variantId
    );
    
    if (!variantExists) {
      return res.status(400).json({ message: 'Invalid variant ID' });
    }

    // Create visit event
    const visitEvent = new ABTestEvent({
      testId,
      variantId,
      visitorId,
      eventType: 'visit',
      timestamp: new Date(),
      metadata: req.body.metadata || {}
    });

    await visitEvent.save();

    // Increment variant visit count
    await ABTest.updateOne(
      { _id: testId, 'variants._id': variantId },
      { $inc: { 'variants.$.visits': 1 } }
    );

    res.status(200).json({ message: 'Visit recorded successfully' });
  } catch (error) {
    console.error('Error recording visit:', error);
    res.status(500).json({ message: 'Failed to record visit' });
  }
};

/**
 * Record a conversion
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
const recordConversion = async (req, res) => {
  try {
    const { testId, variantId, visitorId } = req.body;

    // Validate required fields
    if (!testId || !variantId || !visitorId) {
      return res.status(400).json({ 
        message: 'Test ID, variant ID, and visitor ID are required' 
      });
    }

    // Check if test exists and is running
    const test = await ABTest.findOne({ _id: testId });
    
    if (!test) {
      return res.status(404).json({ message: 'A/B test not found' });
    }
    
    if (test.status !== 'running') {
      return res.status(400).json({ message: 'Cannot record conversion for a test that is not running' });
    }

    // Check if variant exists
    const variantExists = test.variants.some(variant => 
      variant._id.toString() === variantId
    );
    
    if (!variantExists) {
      return res.status(400).json({ message: 'Invalid variant ID' });
    }

    // Check if visitor has visited this variant
    const visitExists = await ABTestEvent.findOne({
      testId,
      variantId,
      visitorId,
      eventType: 'visit'
    });
    
    if (!visitExists) {
      return res.status(400).json({ message: 'Visitor has not been recorded for this variant' });
    }

    // Check if visitor has already converted for this test
    const conversionExists = await ABTestEvent.findOne({
      testId,
      visitorId,
      eventType: 'conversion'
    });
    
    if (conversionExists) {
      return res.status(400).json({ message: 'Visitor has already converted for this test' });
    }

    // Create conversion event
    const conversionEvent = new ABTestEvent({
      testId,
      variantId,
      visitorId,
      eventType: 'conversion',
      timestamp: new Date(),
      metadata: req.body.metadata || {}
    });

    await conversionEvent.save();

    // Increment variant conversion count
    await ABTest.updateOne(
      { _id: testId, 'variants._id': variantId },
      { $inc: { 'variants.$.conversions': 1 } }
    );

    res.status(200).json({ message: 'Conversion recorded successfully' });
  } catch (error) {
    console.error('Error recording conversion:', error);
    res.status(500).json({ message: 'Failed to record conversion' });
  }
};

/**
 * Get test results
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
const getTestResults = async (req, res) => {
  try {
    const { testId } = req.params;
    const userId = req.user.id;

    const test = await ABTest.findOne({
      _id: testId,
      userId
    });

    if (!test) {
      return res.status(404).json({ message: 'A/B test not found' });
    }

    // Calculate results for each variant
    const results = test.variants.map(variant => {
      const visits = variant.visits;
      const conversions = variant.conversions;
      const conversionRate = visits > 0 ? (conversions / visits) * 100 : 0;
      
      return {
        variantId: variant._id,
        name: variant.name,
        isControl: variant.isControl,
        trafficPercentage: variant.trafficPercentage,
        visits,
        conversions,
        conversionRate: parseFloat(conversionRate.toFixed(2))
      };
    });

    // Find the best performing variant
    let bestVariant = null;
    let bestConversionRate = -1;
    
    for (const result of results) {
      if (result.conversionRate > bestConversionRate && result.visits > 0) {
        bestConversionRate = result.conversionRate;
        bestVariant = result;
      }
    }

    // Calculate improvement over control
    const controlVariant = results.find(r => r.isControl);
    const controlRate = controlVariant ? controlVariant.conversionRate : 0;
    
    for (const result of results) {
      if (controlRate > 0) {
        result.improvement = parseFloat(((result.conversionRate - controlRate) / controlRate * 100).toFixed(2));
      } else {
        result.improvement = result.conversionRate > 0 ? 100 : 0;
      }
    }

    // Return test details and results
    res.status(200).json({
      test: {
        id: test._id,
        name: test.name,
        status: test.status,
        startDate: test.startDate,
        endDate: test.endDate,
        pageUrl: test.pageUrl,
        conversionGoal: test.conversionGoal,
        winner: test.winner,
        confidenceLevel: test.confidenceLevel
      },
      results,
      bestVariant: bestVariant ? bestVariant.variantId : null,
      totalVisits: results.reduce((sum, r) => sum + r.visits, 0),
      totalConversions: results.reduce((sum, r) => sum + r.conversions, 0),
      overallConversionRate: parseFloat((results.reduce((sum, r) => sum + r.conversions, 0) / 
        Math.max(results.reduce((sum, r) => sum + r.visits, 0), 1) * 100).toFixed(2))
    });
  } catch (error) {
    console.error('Error retrieving test results:', error);
    res.status(500).json({ message: 'Failed to retrieve test results' });
  }
};

/**
 * Get variant content for a visitor
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
const getVariantContent = async (req, res) => {
  try {
    const { testId, visitorId } = req.params;

    // Check if test exists and is running
    const test = await ABTest.findOne({ _id: testId });
    
    if (!test) {
      return res.status(404).json({ message: 'A/B test not found' });
    }
    
    if (test.status !== 'running') {
      return res.status(400).json({ message: 'Test is not currently running' });
    }

    // Check if visitor has already been assigned a variant
    const existingEvent = await ABTestEvent.findOne({
      testId,
      visitorId,
      eventType: 'visit'
    });
    
    if (existingEvent) {
      // Return the previously assigned variant
      const variant = test.variants.find(v => 
        v._id.toString() === existingEvent.variantId.toString()
      );
      
      if (!variant) {
        return res.status(404).json({ message: 'Assigned variant not found' });
      }
      
      return res.status(200).json({
        variantId: variant._id,
        name: variant.name,
        content: variant.content
      });
    }

    // Assign a new variant based on traffic distribution
    const variants = test.variants;
    const randomValue = Math.random() * 100;
    let cumulativePercentage = 0;
    let selectedVariant = null;
    
    for (const variant of variants) {
      cumulativePercentage += variant.trafficPercentage;
      
      if (randomValue <= cumulativePercentage) {
        selectedVariant = variant;
        break;
      }
    }
    
    // If no variant was selected (shouldn't happen if percentages sum to 100),
    // select the first variant as a fallback
    if (!selectedVariant && variants.length > 0) {
      selectedVariant = variants[0];
    }
    
    if (!selectedVariant) {
      return res.status(500).json({ message: 'Failed to select a variant' });
    }

    // Record the visit (but don't wait for it to complete)
    recordVisit({
      body: {
        testId,
        variantId: selectedVariant._id,
        visitorId
      }
    }, {
      status: () => ({
        json: () => {}
      })
    }).catch(error => {
      console.error('Error recording visit in getVariantContent:', error);
    });

    // Return the selected variant
    res.status(200).json({
      variantId: selectedVariant._id,
      name: selectedVariant.name,
      content: selectedVariant.content
    });
  } catch (error) {
    console.error('Error getting variant content:', error);
    res.status(500).json({ message: 'Failed to get variant content' });
  }
};

module.exports = {
  createTest,
  getTests,
  getTest,
  updateTest,
  deleteTest,
  startTest,
  pauseTest,
  completeTest,
  recordVisit,
  recordConversion,
  getTestResults,
  getVariantContent
};
