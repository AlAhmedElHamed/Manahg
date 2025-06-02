/**
 * LTI Content Controller
 * Provides endpoints for managing LTI content items and collections
 */

const { LtiContentItem, LtiContentCollection } = require('../models/ltiContent.model');
const Course = require('../models/course.model');
const School = require('../models/school.model');
const LtiProvider = require('../models/ltiProvider.model');
const { errorHandler } = require('../utils/errorHandler');
const logger = require('../utils/logger');
const { createContentItem } = require('../utils/ltiDeepLinking');

/**
 * Create a new LTI content item
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
exports.createLtiContentItem = async (req, res) => {
  try {
    const { 
      title, 
      description, 
      contentType, 
      url, 
      html, 
      fileUrl, 
      iconUrl, 
      thumbnailUrl,
      width,
      height,
      custom,
      available,
      lineItem,
      courseId,
      schoolId
    } = req.body;

    // Validate required fields
    if (!title || !contentType || !courseId || !schoolId) {
      return res.status(400).json({
        success: false,
        message: 'Missing required fields'
      });
    }

    // Validate that the course exists and belongs to the school
    const course = await Course.findOne({ _id: courseId, schoolId });
    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'Course not found or does not belong to the specified school'
      });
    }

    // Create the LTI content item
    const contentItem = new LtiContentItem({
      title,
      description,
      contentType,
      url,
      html,
      fileUrl,
      iconUrl,
      thumbnailUrl,
      width,
      height,
      custom,
      available,
      lineItem,
      courseId,
      schoolId,
      createdBy: req.userId
    });

    await contentItem.save();

    logger.info('LTI content item created', {
      module: 'ltiContent',
      function: 'createLtiContentItem',
      userId: req.userId,
      contentItemId: contentItem._id
    });

    return res.status(201).json({
      success: true,
      message: 'LTI content item created successfully',
      contentItem
    });
  } catch (error) {
    logger.error('Error creating LTI content item', {
      error: error.message,
      stack: error.stack,
      module: 'ltiContent',
      function: 'createLtiContentItem',
      userId: req.userId
    });
    return errorHandler(error, res);
  }
};

/**
 * Get all LTI content items for a course
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
exports.getLtiContentItemsForCourse = async (req, res) => {
  try {
    const { courseId } = req.params;

    // Validate that the course exists
    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'Course not found'
      });
    }

    // Get all content items for the course
    const contentItems = await LtiContentItem.find({ courseId })
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: contentItems.length,
      contentItems
    });
  } catch (error) {
    logger.error('Error getting LTI content items for course', {
      error: error.message,
      stack: error.stack,
      module: 'ltiContent',
      function: 'getLtiContentItemsForCourse',
      courseId: req.params.courseId
    });
    return errorHandler(error, res);
  }
};

/**
 * Get all LTI content items for a school
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
exports.getLtiContentItemsForSchool = async (req, res) => {
  try {
    const { schoolId } = req.params;

    // Validate that the school exists
    const school = await School.findById(schoolId);
    if (!school) {
      return res.status(404).json({
        success: false,
        message: 'School not found'
      });
    }

    // Get all content items for the school
    const contentItems = await LtiContentItem.find({ schoolId })
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: contentItems.length,
      contentItems
    });
  } catch (error) {
    logger.error('Error getting LTI content items for school', {
      error: error.message,
      stack: error.stack,
      module: 'ltiContent',
      function: 'getLtiContentItemsForSchool',
      schoolId: req.params.schoolId
    });
    return errorHandler(error, res);
  }
};

/**
 * Get an LTI content item by ID
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
exports.getLtiContentItemById = async (req, res) => {
  try {
    const { id } = req.params;

    // Get the content item
    const contentItem = await LtiContentItem.findById(id);
    if (!contentItem) {
      return res.status(404).json({
        success: false,
        message: 'LTI content item not found'
      });
    }

    return res.status(200).json({
      success: true,
      contentItem
    });
  } catch (error) {
    logger.error('Error getting LTI content item by ID', {
      error: error.message,
      stack: error.stack,
      module: 'ltiContent',
      function: 'getLtiContentItemById',
      contentItemId: req.params.id
    });
    return errorHandler(error, res);
  }
};

/**
 * Update an LTI content item
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
exports.updateLtiContentItem = async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    // Get the content item
    const contentItem = await LtiContentItem.findById(id);
    if (!contentItem) {
      return res.status(404).json({
        success: false,
        message: 'LTI content item not found'
      });
    }

    // Update the content item
    const updatedContentItem = await LtiContentItem.findByIdAndUpdate(
      id,
      updateData,
      { new: true, runValidators: true }
    );

    logger.info('LTI content item updated', {
      module: 'ltiContent',
      function: 'updateLtiContentItem',
      userId: req.userId,
      contentItemId: id
    });

    return res.status(200).json({
      success: true,
      message: 'LTI content item updated successfully',
      contentItem: updatedContentItem
    });
  } catch (error) {
    logger.error('Error updating LTI content item', {
      error: error.message,
      stack: error.stack,
      module: 'ltiContent',
      function: 'updateLtiContentItem',
      contentItemId: req.params.id
    });
    return errorHandler(error, res);
  }
};

/**
 * Delete an LTI content item
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
exports.deleteLtiContentItem = async (req, res) => {
  try {
    const { id } = req.params;

    // Get the content item
    const contentItem = await LtiContentItem.findById(id);
    if (!contentItem) {
      return res.status(404).json({
        success: false,
        message: 'LTI content item not found'
      });
    }

    // Delete the content item
    await LtiContentItem.findByIdAndDelete(id);

    // Remove the content item from any collections
    await LtiContentCollection.updateMany(
      { contentItems: id },
      { $pull: { contentItems: id } }
    );

    logger.info('LTI content item deleted', {
      module: 'ltiContent',
      function: 'deleteLtiContentItem',
      userId: req.userId,
      contentItemId: id
    });

    return res.status(200).json({
      success: true,
      message: 'LTI content item deleted successfully'
    });
  } catch (error) {
    logger.error('Error deleting LTI content item', {
      error: error.message,
      stack: error.stack,
      module: 'ltiContent',
      function: 'deleteLtiContentItem',
      contentItemId: req.params.id
    });
    return errorHandler(error, res);
  }
};

/**
 * Create a new LTI content collection
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
exports.createLtiContentCollection = async (req, res) => {
  try {
    const { 
      title, 
      description, 
      schoolId,
      courseId,
      contentItems
    } = req.body;

    // Validate required fields
    if (!title || !schoolId) {
      return res.status(400).json({
        success: false,
        message: 'Missing required fields'
      });
    }

    // Validate that the school exists
    const school = await School.findById(schoolId);
    if (!school) {
      return res.status(404).json({
        success: false,
        message: 'School not found'
      });
    }

    // Validate course if provided
    if (courseId) {
      const course = await Course.findOne({ _id: courseId, schoolId });
      if (!course) {
        return res.status(404).json({
          success: false,
          message: 'Course not found or does not belong to the specified school'
        });
      }
    }

    // Create the LTI content collection
    const collection = new LtiContentCollection({
      title,
      description,
      schoolId,
      courseId,
      contentItems: contentItems || [],
      createdBy: req.userId
    });

    await collection.save();

    logger.info('LTI content collection created', {
      module: 'ltiContent',
      function: 'createLtiContentCollection',
      userId: req.userId,
      collectionId: collection._id
    });

    return res.status(201).json({
      success: true,
      message: 'LTI content collection created successfully',
      collection
    });
  } catch (error) {
    logger.error('Error creating LTI content collection', {
      error: error.message,
      stack: error.stack,
      module: 'ltiContent',
      function: 'createLtiContentCollection',
      userId: req.userId
    });
    return errorHandler(error, res);
  }
};

/**
 * Get all LTI content collections for a school
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
exports.getLtiContentCollectionsForSchool = async (req, res) => {
  try {
    const { schoolId } = req.params;

    // Validate that the school exists
    const school = await School.findById(schoolId);
    if (!school) {
      return res.status(404).json({
        success: false,
        message: 'School not found'
      });
    }

    // Get all collections for the school
    const collections = await LtiContentCollection.find({ schoolId })
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: collections.length,
      collections
    });
  } catch (error) {
    logger.error('Error getting LTI content collections for school', {
      error: error.message,
      stack: error.stack,
      module: 'ltiContent',
      function: 'getLtiContentCollectionsForSchool',
      schoolId: req.params.schoolId
    });
    return errorHandler(error, res);
  }
};

/**
 * Get an LTI content collection by ID
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
exports.getLtiContentCollectionById = async (req, res) => {
  try {
    const { id } = req.params;

    // Get the collection with populated content items
    const collection = await LtiContentCollection.findById(id)
      .populate('contentItems');
      
    if (!collection) {
      return res.status(404).json({
        success: false,
        message: 'LTI content collection not found'
      });
    }

    return res.status(200).json({
      success: true,
      collection
    });
  } catch (error) {
    logger.error('Error getting LTI content collection by ID', {
      error: error.message,
      stack: error.stack,
      module: 'ltiContent',
      function: 'getLtiContentCollectionById',
      collectionId: req.params.id
    });
    return errorHandler(error, res);
  }
};

/**
 * Update an LTI content collection
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
exports.updateLtiContentCollection = async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    // Get the collection
    const collection = await LtiContentCollection.findById(id);
    if (!collection) {
      return res.status(404).json({
        success: false,
        message: 'LTI content collection not found'
      });
    }

    // Update the collection
    const updatedCollection = await LtiContentCollection.findByIdAndUpdate(
      id,
      updateData,
      { new: true, runValidators: true }
    );

    logger.info('LTI content collection updated', {
      module: 'ltiContent',
      function: 'updateLtiContentCollection',
      userId: req.userId,
      collectionId: id
    });

    return res.status(200).json({
      success: true,
      message: 'LTI content collection updated successfully',
      collection: updatedCollection
    });
  } catch (error) {
    logger.error('Error updating LTI content collection', {
      error: error.message,
      stack: error.stack,
      module: 'ltiContent',
      function: 'updateLtiContentCollection',
      collectionId: req.params.id
    });
    return errorHandler(error, res);
  }
};

/**
 * Delete an LTI content collection
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
exports.deleteLtiContentCollection = async (req, res) => {
  try {
    const { id } = req.params;

    // Get the collection
    const collection = await LtiContentCollection.findById(id);
    if (!collection) {
      return res.status(404).json({
        success: false,
        message: 'LTI content collection not found'
      });
    }

    // Delete the collection
    await LtiContentCollection.findByIdAndDelete(id);

    logger.info('LTI content collection deleted', {
      module: 'ltiContent',
      function: 'deleteLtiContentCollection',
      userId: req.userId,
      collectionId: id
    });

    return res.status(200).json({
      success: true,
      message: 'LTI content collection deleted successfully'
    });
  } catch (error) {
    logger.error('Error deleting LTI content collection', {
      error: error.message,
      stack: error.stack,
      module: 'ltiContent',
      function: 'deleteLtiContentCollection',
      collectionId: req.params.id
    });
    return errorHandler(error, res);
  }
};

/**
 * Add content items to a collection
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
exports.addContentItemsToCollection = async (req, res) => {
  try {
    const { id } = req.params;
    const { contentItems } = req.body;

    // Validate required fields
    if (!contentItems || !Array.isArray(contentItems) || contentItems.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Content items array is required'
      });
    }

    // Get the collection
    const collection = await LtiContentCollection.findById(id);
    if (!collection) {
      return res.status(404).json({
        success: false,
        message: 'LTI content collection not found'
      });
    }

    // Add content items to the collection
    const updatedCollection = await LtiContentCollection.findByIdAndUpdate(
      id,
      { $addToSet: { contentItems: { $each: contentItems } } },
      { new: true }
    );

    logger.info('Content items added to collection', {
      module: 'ltiContent',
      function: 'addContentItemsToCollection',
      userId: req.userId,
      collectionId: id,
      contentItemsAdded: contentItems.length
    });

    return res.status(200).json({
      success: true,
      message: 'Content items added to collection successfully',
      collection: updatedCollection
    });
  } catch (error) {
    logger.error('Error adding content items to collection', {
      error: error.message,
      stack: error.stack,
      module: 'ltiContent',
      function: 'addContentItemsToCollection',
      collectionId: req.params.id
    });
    return errorHandler(error, res);
  }
};

/**
 * Remove content items from a collection
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
exports.removeContentItemsFromCollection = async (req, res) => {
  try {
    const { id } = req.params;
    const { contentItems } = req.body;

    // Validate required fields
    if (!contentItems || !Array.isArray(contentItems) || contentItems.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Content items array is required'
      });
    }

    // Get the collection
    const collection = await LtiContentCollection.findById(id);
    if (!collection) {
      return res.status(404).json({
        success: false,
        message: 'LTI content collection not found'
      });
    }

    // Remove content items from the collection
    const updatedCollection = await LtiContentCollection.findByIdAndUpdate(
      id,
      { $pull: { contentItems: { $in: contentItems } } },
      { new: true }
    );

    logger.info('Content items removed from collection', {
      module: 'ltiContent',
      function: 'removeContentItemsFromCollection',
      userId: req.userId,
      collectionId: id,
      contentItemsRemoved: contentItems.length
    });

    return res.status(200).json({
      success: true,
      message: 'Content items removed from collection successfully',
      collection: updatedCollection
    });
  } catch (error) {
    logger.error('Error removing content items from collection', {
      error: error.message,
      stack: error.stack,
      module: 'ltiContent',
      function: 'removeContentItemsFromCollection',
      collectionId: req.params.id
    });
    return errorHandler(error, res);
  }
};

/**
 * Generate deep linking content items for LTI
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
exports.generateDeepLinkingItems = async (req, res) => {
  try {
    const { contentItemIds, collectionId, providerId } = req.body;

    // Validate that we have either content items or a collection
    if ((!contentItemIds || contentItemIds.length === 0) && !collectionId) {
      return res.status(400).json({
        success: false,
        message: 'Either content item IDs or a collection ID is required'
      });
    }

    // Validate that the provider exists
    const provider = await LtiProvider.findById(providerId);
    if (!provider) {
      return res.status(404).json({
        success: false,
        message: 'LTI provider not found'
      });
    }

    let items = [];

    // If a collection is specified, get its content items
    if (collectionId) {
      const collection = await LtiContentCollection.findById(collectionId)
        .populate('contentItems');
        
      if (!collection) {
        return res.status(404).json({
          success: false,
          message: 'LTI content collection not found'
        });
      }
      
      items = collection.contentItems;
      
      // Update the collection's usage statistics
      await LtiContentCollection.findByIdAndUpdate(collectionId, {
        $inc: { timesShared: 1 },
        lastSharedAt: new Date()
      });
    } 
    // Otherwise, get the specified content items
    else {
      items = await LtiContentItem.find({ _id: { $in: contentItemIds } });
      
      // Update each content item's usage statistics
      await LtiContentItem.updateMany(
        { _id: { $in: contentItemIds } },
        { 
          $inc: { timesShared: 1 },
          lastSharedAt: new Date()
        }
      );
    }

    // Convert the items to LTI content items format
    const ltiContentItems = items.map(item => {
      const data = {
        title: item.title,
        text: item.description,
        url: item.url || `${provider.toolUrl}/lti/content/${item._id}`,
        custom: item.custom ? Object.fromEntries(item.custom) : undefined
      };
      
      // Add optional properties
      if (item.iconUrl) {
        data.icon = item.iconUrl;
      }
      
      if (item.thumbnailUrl) {
        data.thumbnail = item.thumbnailUrl;
      }
      
      if (item.lineItem) {
        data.lineItem = item.lineItem;
      }
      
      if (item.available) {
        data.available = item.available;
      }
      
      // Create the appropriate content item type
      return createContentItem(item.contentType, data);
    });

    logger.info('Generated deep linking items', {
      module: 'ltiContent',
      function: 'generateDeepLinkingItems',
      userId: req.userId,
      itemCount: ltiContentItems.length
    });

    return res.status(200).json({
      success: true,
      contentItems: ltiContentItems
    });
  } catch (error) {
    logger.error('Error generating deep linking items', {
      error: error.message,
      stack: error.stack,
      module: 'ltiContent',
      function: 'generateDeepLinkingItems',
      userId: req.userId
    });
    return errorHandler(error, res);
  }
};

module.exports = exports;
