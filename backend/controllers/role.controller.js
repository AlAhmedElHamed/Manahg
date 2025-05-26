const Role = require('../models/role.model');
const mongoose = require('mongoose');
const AuditLog = require('../models/audit.model');

/**
 * Controller for role management
 */
const roleController = {
  /**
   * Get all roles
   */
  async getRoles(req, res) {
    try {
      const userId = req.user.id;
      
      // Get roles owned by this user
      const roles = await Role.find({ owner: userId })
        .sort({ level: -1, name: 1 });
      
      // Get system roles as well
      const systemRoles = await Role.find({ isSystem: true });
      
      // Combine and return
      const allRoles = [...roles, ...systemRoles];
      
      res.status(200).json(allRoles);
    } catch (error) {
      console.error('Error fetching roles:', error);
      res.status(500).json({ message: 'Error fetching roles', error: error.message });
    }
  },

  /**
   * Get a role by ID
   */
  async getRole(req, res) {
    try {
      const { id } = req.params;
      const userId = req.user.id;
      
      if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({ message: 'Invalid role ID' });
      }
      
      // Find the role
      const role = await Role.findById(id);
      
      if (!role) {
        return res.status(404).json({ message: 'Role not found' });
      }
      
      // Check if user owns the role or if it's a system role
      if (!role.isSystem && role.owner.toString() !== userId) {
        return res.status(403).json({ message: 'Not authorized to view this role' });
      }
      
      res.status(200).json(role);
    } catch (error) {
      console.error('Error fetching role:', error);
      res.status(500).json({ message: 'Error fetching role', error: error.message });
    }
  },

  /**
   * Create a new role
   */
  async createRole(req, res) {
    try {
      const userId = req.user.id;
      const { name, description, permissions, level, canManageRoles, scope } = req.body;
      
      // Validate required fields
      if (!name) {
        return res.status(400).json({ message: 'Role name is required' });
      }
      
      // Check if role with this name already exists for this user
      const existingRole = await Role.findOne({
        owner: userId,
        name
      });
      
      if (existingRole) {
        return res.status(400).json({ message: 'A role with this name already exists' });
      }
      
      // Create new role
      const role = new Role({
        name,
        description,
        owner: userId,
        permissions: permissions || [],
        level: level || 1,
        canManageRoles: canManageRoles || false,
        scope: scope || 'organization',
        isSystem: false,
        createdAt: new Date(),
        updatedAt: new Date()
      });
      
      await role.save();
      
      // Log the action
      const auditLog = new AuditLog({
        user: userId,
        action: 'create',
        resourceType: 'role',
        resourceId: role._id,
        description: `Created new role: ${name}`,
        newState: role,
        ipAddress: req.ip,
        userAgent: req.headers['user-agent'],
        status: 'success',
        createdAt: new Date()
      });
      
      await auditLog.save();
      
      res.status(201).json(role);
    } catch (error) {
      console.error('Error creating role:', error);
      res.status(500).json({ message: 'Error creating role', error: error.message });
    }
  },

  /**
   * Update a role
   */
  async updateRole(req, res) {
    try {
      const { id } = req.params;
      const userId = req.user.id;
      const updates = req.body;
      
      if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({ message: 'Invalid role ID' });
      }
      
      // Find the role
      const role = await Role.findById(id);
      
      if (!role) {
        return res.status(404).json({ message: 'Role not found' });
      }
      
      // Check if user owns the role
      if (role.owner.toString() !== userId) {
        return res.status(403).json({ message: 'Not authorized to update this role' });
      }
      
      // Check if it's a system role
      if (role.isSystem) {
        return res.status(403).json({ message: 'System roles cannot be modified' });
      }
      
      // Store previous state for audit log
      const previousState = { ...role.toObject() };
      
      // Update fields
      if (updates.name) role.name = updates.name;
      if (updates.description !== undefined) role.description = updates.description;
      if (updates.permissions) role.permissions = updates.permissions;
      if (updates.level) role.level = updates.level;
      if (updates.canManageRoles !== undefined) role.canManageRoles = updates.canManageRoles;
      if (updates.scope) role.scope = updates.scope;
      if (updates.metadata) role.metadata = updates.metadata;
      
      role.updatedAt = new Date();
      
      await role.save();
      
      // Log the action
      const auditLog = new AuditLog({
        user: userId,
        action: 'update',
        resourceType: 'role',
        resourceId: role._id,
        description: `Updated role: ${role.name}`,
        previousState,
        newState: role.toObject(),
        changes: getChanges(previousState, role.toObject()),
        ipAddress: req.ip,
        userAgent: req.headers['user-agent'],
        status: 'success',
        createdAt: new Date()
      });
      
      await auditLog.save();
      
      res.status(200).json(role);
    } catch (error) {
      console.error('Error updating role:', error);
      res.status(500).json({ message: 'Error updating role', error: error.message });
    }
  },

  /**
   * Delete a role
   */
  async deleteRole(req, res) {
    try {
      const { id } = req.params;
      const userId = req.user.id;
      
      if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({ message: 'Invalid role ID' });
      }
      
      // Find the role
      const role = await Role.findById(id);
      
      if (!role) {
        return res.status(404).json({ message: 'Role not found' });
      }
      
      // Check if user owns the role
      if (role.owner.toString() !== userId) {
        return res.status(403).json({ message: 'Not authorized to delete this role' });
      }
      
      // Check if it's a system role
      if (role.isSystem) {
        return res.status(403).json({ message: 'System roles cannot be deleted' });
      }
      
      // Store role data for audit log
      const roleData = { ...role.toObject() };
      
      // Delete the role
      await Role.findByIdAndDelete(id);
      
      // Log the action
      const auditLog = new AuditLog({
        user: userId,
        action: 'delete',
        resourceType: 'role',
        resourceId: id,
        description: `Deleted role: ${role.name}`,
        previousState: roleData,
        ipAddress: req.ip,
        userAgent: req.headers['user-agent'],
        status: 'success',
        createdAt: new Date()
      });
      
      await auditLog.save();
      
      res.status(200).json({ message: 'Role deleted successfully' });
    } catch (error) {
      console.error('Error deleting role:', error);
      res.status(500).json({ message: 'Error deleting role', error: error.message });
    }
  }
};

/**
 * Helper function to get changes between two objects
 */
function getChanges(oldObj, newObj) {
  const changes = new Map();
  
  // Compare the two objects and identify changes
  Object.keys(newObj).forEach(key => {
    // Skip internal MongoDB fields and timestamps
    if (key === '_id' || key === '__v' || key === 'createdAt' || key === 'updatedAt') {
      return;
    }
    
    // Handle arrays (like permissions) specially
    if (Array.isArray(oldObj[key]) && Array.isArray(newObj[key])) {
      // Check if arrays are different
      if (JSON.stringify(oldObj[key].sort()) !== JSON.stringify(newObj[key].sort())) {
        changes.set(key, {
          old: oldObj[key],
          new: newObj[key]
        });
      }
    } 
    // Handle objects
    else if (
      typeof oldObj[key] === 'object' && 
      oldObj[key] !== null && 
      typeof newObj[key] === 'object' && 
      newObj[key] !== null
    ) {
      const nestedChanges = getChanges(oldObj[key], newObj[key]);
      if (nestedChanges.size > 0) {
        changes.set(key, Object.fromEntries(nestedChanges));
      }
    } 
    // Handle primitive values
    else if (oldObj[key] !== newObj[key]) {
      changes.set(key, {
        old: oldObj[key],
        new: newObj[key]
      });
    }
  });
  
  return changes;
}

module.exports = roleController;
