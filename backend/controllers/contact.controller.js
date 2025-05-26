const { Contact, ContactTag, ContactSegment, ContactActivity } = require('../models/contact.model');
const mongoose = require('mongoose');

/**
 * Controller for contact management
 */
const contactController = {
  /**
   * Get all contacts with filtering options
   */
  async getContacts(req, res) {
    try {
      const userId = req.user.id;
      const { 
        type, 
        status,
        tags,
        segments,
        search,
        sortBy = 'createdAt', 
        sortOrder = 'desc',
        page = 1, 
        limit = 20 
      } = req.query;
      
      // Build query
      const query = { user: userId };
      
      // Apply type filter
      if (type) {
        query.type = type;
      }
      
      // Apply status filter
      if (status) {
        query.status = status;
      }
      
      // Apply tags filter
      if (tags) {
        const tagIds = tags.split(',').map(id => id.trim());
        query.tags = { $in: tagIds };
      }
      
      // Apply segments filter
      if (segments) {
        const segmentIds = segments.split(',').map(id => id.trim());
        query.segments = { $in: segmentIds };
      }
      
      // Apply search filter
      if (search) {
        query.$or = [
          { firstName: { $regex: search, $options: 'i' } },
          { lastName: { $regex: search, $options: 'i' } },
          { email: { $regex: search, $options: 'i' } },
          { phone: { $regex: search, $options: 'i' } },
          { 'company.name': { $regex: search, $options: 'i' } }
        ];
      }
      
      // Determine sort options
      const sort = {};
      if (sortBy === 'name') {
        sort.firstName = sortOrder === 'asc' ? 1 : -1;
        sort.lastName = sortOrder === 'asc' ? 1 : -1;
      } else if (sortBy === 'email') {
        sort.email = sortOrder === 'asc' ? 1 : -1;
      } else if (sortBy === 'leadScore') {
        sort.leadScore = sortOrder === 'asc' ? 1 : -1;
      } else if (sortBy === 'lastActivity') {
        sort['engagement.lastActivity'] = sortOrder === 'asc' ? 1 : -1;
      } else if (sortBy === 'lifetimeValue') {
        sort['customerValue.lifetimeValue'] = sortOrder === 'asc' ? 1 : -1;
      } else {
        sort[sortBy || 'createdAt'] = sortOrder === 'asc' ? 1 : -1;
      }
      
      // Calculate pagination
      const skip = (parseInt(page) - 1) * parseInt(limit);
      
      // Get total count
      const total = await Contact.countDocuments(query);
      
      // Get contacts
      const contacts = await Contact.find(query)
        .populate('tags', 'name color')
        .sort(sort)
        .skip(skip)
        .limit(parseInt(limit));
      
      res.status(200).json({
        contacts,
        pagination: {
          total,
          page: parseInt(page),
          limit: parseInt(limit),
          pages: Math.ceil(total / parseInt(limit))
        }
      });
    } catch (error) {
      console.error('Error fetching contacts:', error);
      res.status(500).json({ message: 'Error fetching contacts', error: error.message });
    }
  },

  /**
   * Get contact by ID
   */
  async getContact(req, res) {
    try {
      const { id } = req.params;
      const userId = req.user.id;
      
      if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({ message: 'Invalid contact ID' });
      }
      
      const contact = await Contact.findOne({
        _id: id,
        user: userId
      }).populate('tags', 'name color')
        .populate('segments', 'name description');
      
      if (!contact) {
        return res.status(404).json({ message: 'Contact not found' });
      }
      
      // Get recent activities
      const activities = await ContactActivity.find({ contact: id })
        .sort({ timestamp: -1 })
        .limit(10);
      
      res.status(200).json({
        contact,
        activities
      });
    } catch (error) {
      console.error('Error fetching contact:', error);
      res.status(500).json({ message: 'Error fetching contact', error: error.message });
    }
  },

  /**
   * Create a new contact
   */
  async createContact(req, res) {
    try {
      const userId = req.user.id;
      const contactData = req.body;
      
      // Validate required fields
      if (!contactData.email) {
        return res.status(400).json({ message: 'Email is required' });
      }
      
      // Check if contact already exists
      const existingContact = await Contact.findOne({
        user: userId,
        email: contactData.email.toLowerCase()
      });
      
      if (existingContact) {
        return res.status(400).json({ message: 'A contact with this email already exists' });
      }
      
      // Create new contact
      const contact = new Contact({
        ...contactData,
        user: userId,
        email: contactData.email.toLowerCase()
      });
      
      await contact.save();
      
      // Create activity for contact creation
      const activity = new ContactActivity({
        contact: contact._id,
        type: 'custom',
        description: 'Contact created',
        data: {
          source: contactData.source || { type: 'manual' }
        },
        timestamp: new Date()
      });
      
      await activity.save();
      
      res.status(201).json(contact);
    } catch (error) {
      console.error('Error creating contact:', error);
      res.status(500).json({ message: 'Error creating contact', error: error.message });
    }
  },

  /**
   * Update a contact
   */
  async updateContact(req, res) {
    try {
      const { id } = req.params;
      const userId = req.user.id;
      const updates = req.body;
      
      if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({ message: 'Invalid contact ID' });
      }
      
      // Find the contact
      const contact = await Contact.findOne({
        _id: id,
        user: userId
      });
      
      if (!contact) {
        return res.status(404).json({ message: 'Contact not found' });
      }
      
      // Update fields
      Object.keys(updates).forEach(key => {
        if (key !== '_id' && key !== 'user' && key !== 'createdAt') {
          if (key === 'email') {
            contact[key] = updates[key].toLowerCase();
          } else if (key === 'tags' || key === 'segments') {
            contact[key] = updates[key];
          } else if (key === 'subscriptionPreferences' || key === 'customFields' || 
                    key === 'address' || key === 'company' || key === 'socialProfiles' || 
                    key === 'privacyInfo') {
            contact[key] = { ...contact[key], ...updates[key] };
          } else {
            contact[key] = updates[key];
          }
        }
      });
      
      contact.updatedAt = Date.now();
      
      await contact.save();
      
      res.status(200).json(contact);
    } catch (error) {
      console.error('Error updating contact:', error);
      res.status(500).json({ message: 'Error updating contact', error: error.message });
    }
  },

  /**
   * Delete a contact
   */
  async deleteContact(req, res) {
    try {
      const { id } = req.params;
      const userId = req.user.id;
      
      if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({ message: 'Invalid contact ID' });
      }
      
      // Find and delete the contact
      const result = await Contact.findOneAndDelete({
        _id: id,
        user: userId
      });
      
      if (!result) {
        return res.status(404).json({ message: 'Contact not found' });
      }
      
      // Delete related activities
      await ContactActivity.deleteMany({ contact: id });
      
      res.status(200).json({ message: 'Contact deleted successfully' });
    } catch (error) {
      console.error('Error deleting contact:', error);
      res.status(500).json({ message: 'Error deleting contact', error: error.message });
    }
  },

  /**
   * Add a tag to a contact
   */
  async addTag(req, res) {
    try {
      const { id } = req.params;
      const { tagId } = req.body;
      const userId = req.user.id;
      
      if (!mongoose.Types.ObjectId.isValid(id) || !mongoose.Types.ObjectId.isValid(tagId)) {
        return res.status(400).json({ message: 'Invalid ID format' });
      }
      
      // Find the contact
      const contact = await Contact.findOne({
        _id: id,
        user: userId
      });
      
      if (!contact) {
        return res.status(404).json({ message: 'Contact not found' });
      }
      
      // Check if tag exists and belongs to user
      const tag = await ContactTag.findOne({
        _id: tagId,
        user: userId
      });
      
      if (!tag) {
        return res.status(404).json({ message: 'Tag not found' });
      }
      
      // Check if tag is already applied
      if (contact.tags.includes(tagId)) {
        return res.status(400).json({ message: 'Tag already applied to this contact' });
      }
      
      // Add tag to contact
      contact.tags.push(tagId);
      contact.updatedAt = Date.now();
      
      await contact.save();
      
      res.status(200).json({
        message: 'Tag added successfully',
        contact
      });
    } catch (error) {
      console.error('Error adding tag:', error);
      res.status(500).json({ message: 'Error adding tag', error: error.message });
    }
  },

  /**
   * Remove a tag from a contact
   */
  async removeTag(req, res) {
    try {
      const { id, tagId } = req.params;
      const userId = req.user.id;
      
      if (!mongoose.Types.ObjectId.isValid(id) || !mongoose.Types.ObjectId.isValid(tagId)) {
        return res.status(400).json({ message: 'Invalid ID format' });
      }
      
      // Find the contact
      const contact = await Contact.findOne({
        _id: id,
        user: userId
      });
      
      if (!contact) {
        return res.status(404).json({ message: 'Contact not found' });
      }
      
      // Remove tag from contact
      contact.tags = contact.tags.filter(tag => tag.toString() !== tagId);
      contact.updatedAt = Date.now();
      
      await contact.save();
      
      res.status(200).json({
        message: 'Tag removed successfully',
        contact
      });
    } catch (error) {
      console.error('Error removing tag:', error);
      res.status(500).json({ message: 'Error removing tag', error: error.message });
    }
  },

  /**
   * Add a note to a contact
   */
  async addNote(req, res) {
    try {
      const { id } = req.params;
      const { content } = req.body;
      const userId = req.user.id;
      
      if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({ message: 'Invalid contact ID' });
      }
      
      if (!content) {
        return res.status(400).json({ message: 'Note content is required' });
      }
      
      // Find the contact
      const contact = await Contact.findOne({
        _id: id,
        user: userId
      });
      
      if (!contact) {
        return res.status(404).json({ message: 'Contact not found' });
      }
      
      // Add note
      contact.notes.push({
        content,
        createdBy: userId,
        createdAt: new Date()
      });
      
      contact.updatedAt = Date.now();
      
      await contact.save();
      
      res.status(200).json({
        message: 'Note added successfully',
        note: contact.notes[contact.notes.length - 1]
      });
    } catch (error) {
      console.error('Error adding note:', error);
      res.status(500).json({ message: 'Error adding note', error: error.message });
    }
  },

  /**
   * Record an activity for a contact
   */
  async recordActivity(req, res) {
    try {
      const { id } = req.params;
      const { type, description, entityType, entityId, entityName, data } = req.body;
      const userId = req.user.id;
      
      if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({ message: 'Invalid contact ID' });
      }
      
      if (!type) {
        return res.status(400).json({ message: 'Activity type is required' });
      }
      
      // Find the contact
      const contact = await Contact.findOne({
        _id: id,
        user: userId
      });
      
      if (!contact) {
        return res.status(404).json({ message: 'Contact not found' });
      }
      
      // Create activity
      const activity = new ContactActivity({
        contact: id,
        type,
        description,
        entityType,
        entityId,
        entityName,
        data,
        ipAddress: req.ip,
        userAgent: req.headers['user-agent'],
        timestamp: new Date()
      });
      
      await activity.save();
      
      // Update contact's last activity
      contact.engagement = contact.engagement || {};
      contact.engagement.lastActivity = new Date();
      
      await contact.save();
      
      res.status(201).json(activity);
    } catch (error) {
      console.error('Error recording activity:', error);
      res.status(500).json({ message: 'Error recording activity', error: error.message });
    }
  },

  /**
   * Get activities for a contact
   */
  async getActivities(req, res) {
    try {
      const { id } = req.params;
      const { limit = 20, page = 1, type } = req.query;
      const userId = req.user.id;
      
      if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({ message: 'Invalid contact ID' });
      }
      
      // Verify contact belongs to user
      const contact = await Contact.findOne({
        _id: id,
        user: userId
      });
      
      if (!contact) {
        return res.status(404).json({ message: 'Contact not found' });
      }
      
      // Build query
      const query = { contact: id };
      
      if (type) {
        query.type = type;
      }
      
      // Calculate pagination
      const skip = (parseInt(page) - 1) * parseInt(limit);
      
      // Get total count
      const total = await ContactActivity.countDocuments(query);
      
      // Get activities
      const activities = await ContactActivity.find(query)
        .sort({ timestamp: -1 })
        .skip(skip)
        .limit(parseInt(limit));
      
      res.status(200).json({
        activities,
        pagination: {
          total,
          page: parseInt(page),
          limit: parseInt(limit),
          pages: Math.ceil(total / parseInt(limit))
        }
      });
    } catch (error) {
      console.error('Error fetching activities:', error);
      res.status(500).json({ message: 'Error fetching activities', error: error.message });
    }
  },

  /**
   * Get all tags
   */
  async getTags(req, res) {
    try {
      const userId = req.user.id;
      
      const tags = await ContactTag.find({ user: userId })
        .sort({ name: 1 });
      
      res.status(200).json(tags);
    } catch (error) {
      console.error('Error fetching tags:', error);
      res.status(500).json({ message: 'Error fetching tags', error: error.message });
    }
  },

  /**
   * Create a new tag
   */
  async createTag(req, res) {
    try {
      const userId = req.user.id;
      const { name, color } = req.body;
      
      if (!name) {
        return res.status(400).json({ message: 'Tag name is required' });
      }
      
      // Check if tag already exists
      const existingTag = await ContactTag.findOne({
        user: userId,
        name
      });
      
      if (existingTag) {
        return res.status(400).json({ message: 'A tag with this name already exists' });
      }
      
      // Create new tag
      const tag = new ContactTag({
        name,
        color: color || '#6B7280',
        user: userId
      });
      
      await tag.save();
      
      res.status(201).json(tag);
    } catch (error) {
      console.error('Error creating tag:', error);
      res.status(500).json({ message: 'Error creating tag', error: error.message });
    }
  },

  /**
   * Update a tag
   */
  async updateTag(req, res) {
    try {
      const { id } = req.params;
      const userId = req.user.id;
      const { name, color } = req.body;
      
      if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({ message: 'Invalid tag ID' });
      }
      
      // Find the tag
      const tag = await ContactTag.findOne({
        _id: id,
        user: userId
      });
      
      if (!tag) {
        return res.status(404).json({ message: 'Tag not found' });
      }
      
      // Update fields
      if (name) tag.name = name;
      if (color) tag.color = color;
      
      await tag.save();
      
      res.status(200).json(tag);
    } catch (error) {
      console.error('Error updating tag:', error);
      res.status(500).json({ message: 'Error updating tag', error: error.message });
    }
  },

  /**
   * Delete a tag
   */
  async deleteTag(req, res) {
    try {
      const { id } = req.params;
      const userId = req.user.id;
      
      if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({ message: 'Invalid tag ID' });
      }
      
      // Find and delete the tag
      const result = await ContactTag.findOneAndDelete({
        _id: id,
        user: userId
      });
      
      if (!result) {
        return res.status(404).json({ message: 'Tag not found' });
      }
      
      // Remove tag from all contacts
      await Contact.updateMany(
        { user: userId, tags: id },
        { $pull: { tags: id } }
      );
      
      res.status(200).json({ message: 'Tag deleted successfully' });
    } catch (error) {
      console.error('Error deleting tag:', error);
      res.status(500).json({ message: 'Error deleting tag', error: error.message });
    }
  },

  /**
   * Get all segments
   */
  async getSegments(req, res) {
    try {
      const userId = req.user.id;
      
      const segments = await ContactSegment.find({ user: userId })
        .sort({ name: 1 });
      
      res.status(200).json(segments);
    } catch (error) {
      console.error('Error fetching segments:', error);
      res.status(500).json({ message: 'Error fetching segments', error: error.message });
    }
  },

  /**
   * Create a new segment
   */
  async createSegment(req, res) {
    try {
      const userId = req.user.id;
      const { name, description, criteria, isDynamic, includedContacts } = req.body;
      
      if (!name) {
        return res.status(400).json({ message: 'Segment name is required' });
      }
      
      // Check if segment already exists
      const existingSegment = await ContactSegment.findOne({
        user: userId,
        name
      });
      
      if (existingSegment) {
        return res.status(400).json({ message: 'A segment with this name already exists' });
      }
      
      // Create new segment
      const segment = new ContactSegment({
        name,
        description,
        criteria: criteria || [],
        isDynamic: isDynamic !== undefined ? isDynamic : true,
        includedContacts: includedContacts || [],
        user: userId
      });
      
      await segment.save();
      
      res.status(201).json(segment);
    } catch (error) {
      console.error('Error creating segment:', error);
      res.status(500).json({ message: 'Error creating segment', error: error.message });
    }
  }
};

module.exports = contactController;
