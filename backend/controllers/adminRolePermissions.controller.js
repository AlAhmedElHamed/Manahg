const User = require('../models/user.model');
const Role = require('../models/role.model');
const Permission = require('../models/permission.model');
const AuditLog = require('../models/auditLog.model');
const mongoose = require('mongoose');

/**
 * Admin Role & Permissions Controller
 * Implements missing admin APIs for detailed permission management
 */
class AdminRolePermissionsController {

  /**
   * Get detailed permission management
   * @route GET /api/admin/roles/permissions
   */
  async getDetailedPermissions(req, res) {
    try {
      const { roleId, userId, includeInherited = true } = req.query;

      let permissions = [];
      let rolePermissions = [];
      let userPermissions = [];

      // Get all available permissions
      const allPermissions = await Permission.find({})
        .sort({ category: 1, name: 1 })
        .lean();

      // Group permissions by category
      const permissionsByCategory = allPermissions.reduce((acc, permission) => {
        if (!acc[permission.category]) {
          acc[permission.category] = [];
        }
        acc[permission.category].push(permission);
        return acc;
      }, {});

      // If roleId is provided, get role-specific permissions
      if (roleId) {
        const role = await Role.findById(roleId)
          .populate('permissions')
          .lean();
        
        if (role) {
          rolePermissions = role.permissions;
          
          // If includeInherited, also get parent role permissions
          if (includeInherited && role.parentRole) {
            const parentPermissions = await this._getInheritedPermissions(role.parentRole);
            rolePermissions = [...rolePermissions, ...parentPermissions];
          }
        }
      }

      // If userId is provided, get user-specific permissions
      if (userId) {
        const user = await User.findById(userId)
          .populate('role')
          .populate('additionalPermissions')
          .lean();
        
        if (user) {
          userPermissions = user.additionalPermissions || [];
          
          // Include role permissions if user has a role
          if (user.role) {
            const userRolePermissions = await Role.findById(user.role._id)
              .populate('permissions')
              .lean();
            
            if (userRolePermissions) {
              userPermissions = [...userPermissions, ...userRolePermissions.permissions];
            }
          }
        }
      }

      // Build permission matrix
      const permissionMatrix = Object.keys(permissionsByCategory).map(category => ({
        category,
        permissions: permissionsByCategory[category].map(permission => ({
          ...permission,
          hasRolePermission: rolePermissions.some(rp => rp._id.toString() === permission._id.toString()),
          hasUserPermission: userPermissions.some(up => up._id.toString() === permission._id.toString()),
          isInherited: roleId ? this._isInheritedPermission(permission._id, rolePermissions) : false
        }))
      }));

      res.json({
        success: true,
        data: {
          permissionMatrix,
          summary: {
            totalPermissions: allPermissions.length,
            rolePermissions: rolePermissions.length,
            userPermissions: userPermissions.length,
            categories: Object.keys(permissionsByCategory).length
          }
        }
      });
    } catch (error) {
      console.error('Error getting detailed permissions:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to retrieve detailed permissions',
        error: error.message
      });
    }
  }

  /**
   * Update role permissions
   * @route PUT /api/admin/roles/:roleId/permissions
   */
  async updateRolePermissions(req, res) {
    try {
      const { roleId } = req.params;
      const { permissionIds, action = 'replace' } = req.body; // replace, add, remove
      const adminId = req.user._id;

      const role = await Role.findById(roleId);
      if (!role) {
        return res.status(404).json({
          success: false,
          message: 'Role not found'
        });
      }

      let updatedPermissions;
      
      switch (action) {
        case 'replace':
          updatedPermissions = permissionIds;
          break;
        case 'add':
          updatedPermissions = [...new Set([...role.permissions, ...permissionIds])];
          break;
        case 'remove':
          updatedPermissions = role.permissions.filter(
            permId => !permissionIds.includes(permId.toString())
          );
          break;
        default:
          return res.status(400).json({
            success: false,
            message: 'Invalid action. Must be replace, add, or remove'
          });
      }

      // Validate permissions exist
      const validPermissions = await Permission.find({
        _id: { $in: updatedPermissions }
      });

      if (validPermissions.length !== updatedPermissions.length) {
        return res.status(400).json({
          success: false,
          message: 'Some permissions are invalid'
        });
      }

      // Update role
      const updatedRole = await Role.findByIdAndUpdate(
        roleId,
        { 
          permissions: updatedPermissions,
          updatedBy: adminId,
          updatedAt: new Date()
        },
        { new: true }
      ).populate('permissions');

      // Log the action
      await AuditLog.create({
        userId: adminId,
        action: `UPDATE_ROLE_PERMISSIONS_${action.toUpperCase()}`,
        resource: 'Role',
        resourceId: roleId,
        details: {
          permissionIds,
          action,
          previousPermissionCount: role.permissions.length,
          newPermissionCount: updatedPermissions.length
        }
      });

      res.json({
        success: true,
        message: 'Role permissions updated successfully',
        data: updatedRole
      });
    } catch (error) {
      console.error('Error updating role permissions:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to update role permissions',
        error: error.message
      });
    }
  }

  /**
   * Update user permissions
   * @route PUT /api/admin/users/:userId/permissions
   */
  async updateUserPermissions(req, res) {
    try {
      const { userId } = req.params;
      const { permissionIds, action = 'replace' } = req.body;
      const adminId = req.user._id;

      const user = await User.findById(userId);
      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'User not found'
        });
      }

      let updatedPermissions;
      const currentPermissions = user.additionalPermissions || [];
      
      switch (action) {
        case 'replace':
          updatedPermissions = permissionIds;
          break;
        case 'add':
          updatedPermissions = [...new Set([...currentPermissions, ...permissionIds])];
          break;
        case 'remove':
          updatedPermissions = currentPermissions.filter(
            permId => !permissionIds.includes(permId.toString())
          );
          break;
        default:
          return res.status(400).json({
            success: false,
            message: 'Invalid action. Must be replace, add, or remove'
          });
      }

      // Validate permissions exist
      const validPermissions = await Permission.find({
        _id: { $in: updatedPermissions }
      });

      if (validPermissions.length !== updatedPermissions.length) {
        return res.status(400).json({
          success: false,
          message: 'Some permissions are invalid'
        });
      }

      // Update user
      const updatedUser = await User.findByIdAndUpdate(
        userId,
        { 
          additionalPermissions: updatedPermissions,
          updatedBy: adminId,
          updatedAt: new Date()
        },
        { new: true }
      ).populate('additionalPermissions').populate('role');

      // Log the action
      await AuditLog.create({
        userId: adminId,
        action: `UPDATE_USER_PERMISSIONS_${action.toUpperCase()}`,
        resource: 'User',
        resourceId: userId,
        details: {
          permissionIds,
          action,
          previousPermissionCount: currentPermissions.length,
          newPermissionCount: updatedPermissions.length
        }
      });

      res.json({
        success: true,
        message: 'User permissions updated successfully',
        data: {
          user: {
            _id: updatedUser._id,
            name: updatedUser.name,
            email: updatedUser.email,
            role: updatedUser.role,
            additionalPermissions: updatedUser.additionalPermissions
          }
        }
      });
    } catch (error) {
      console.error('Error updating user permissions:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to update user permissions',
        error: error.message
      });
    }
  }

  /**
   * Get permission inheritance tree
   * @route GET /api/admin/roles/:roleId/inheritance
   */
  async getPermissionInheritance(req, res) {
    try {
      const { roleId } = req.params;

      const role = await Role.findById(roleId)
        .populate('permissions')
        .populate('parentRole')
        .lean();

      if (!role) {
        return res.status(404).json({
          success: false,
          message: 'Role not found'
        });
      }

      // Build inheritance tree
      const inheritanceTree = await this._buildInheritanceTree(role);

      res.json({
        success: true,
        data: {
          role: {
            _id: role._id,
            name: role.name,
            description: role.description
          },
          inheritanceTree,
          effectivePermissions: await this._getEffectivePermissions(roleId)
        }
      });
    } catch (error) {
      console.error('Error getting permission inheritance:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to retrieve permission inheritance',
        error: error.message
      });
    }
  }

  /**
   * Create new permission
   * @route POST /api/admin/permissions
   */
  async createPermission(req, res) {
    try {
      const {
        name,
        description,
        category,
        resource,
        action,
        conditions = {}
      } = req.body;
      const adminId = req.user._id;

      // Check if permission already exists
      const existingPermission = await Permission.findOne({ name });
      if (existingPermission) {
        return res.status(400).json({
          success: false,
          message: 'Permission with this name already exists'
        });
      }

      const permission = await Permission.create({
        name,
        description,
        category,
        resource,
        action,
        conditions,
        createdBy: adminId
      });

      // Log the action
      await AuditLog.create({
        userId: adminId,
        action: 'CREATE_PERMISSION',
        resource: 'Permission',
        resourceId: permission._id,
        details: { name, category, resource, action }
      });

      res.status(201).json({
        success: true,
        message: 'Permission created successfully',
        data: permission
      });
    } catch (error) {
      console.error('Error creating permission:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to create permission',
        error: error.message
      });
    }
  }

  /**
   * Bulk permission operations
   * @route POST /api/admin/permissions/bulk
   */
  async bulkPermissionOperations(req, res) {
    try {
      const { action, permissionIds, targetRoleIds = [], targetUserIds = [] } = req.body;
      const adminId = req.user._id;

      const results = {
        success: [],
        failed: [],
        total: (targetRoleIds.length + targetUserIds.length) || permissionIds.length
      };

      switch (action) {
        case 'assign_to_roles':
          for (const roleId of targetRoleIds) {
            try {
              await Role.findByIdAndUpdate(
                roleId,
                { $addToSet: { permissions: { $each: permissionIds } } }
              );
              results.success.push({ type: 'role', id: roleId });
            } catch (error) {
              results.failed.push({ type: 'role', id: roleId, error: error.message });
            }
          }
          break;

        case 'assign_to_users':
          for (const userId of targetUserIds) {
            try {
              await User.findByIdAndUpdate(
                userId,
                { $addToSet: { additionalPermissions: { $each: permissionIds } } }
              );
              results.success.push({ type: 'user', id: userId });
            } catch (error) {
              results.failed.push({ type: 'user', id: userId, error: error.message });
            }
          }
          break;

        case 'delete_permissions':
          for (const permissionId of permissionIds) {
            try {
              // Remove from all roles and users first
              await Promise.all([
                Role.updateMany(
                  { permissions: permissionId },
                  { $pull: { permissions: permissionId } }
                ),
                User.updateMany(
                  { additionalPermissions: permissionId },
                  { $pull: { additionalPermissions: permissionId } }
                )
              ]);
              
              // Delete the permission
              await Permission.findByIdAndDelete(permissionId);
              results.success.push({ type: 'permission', id: permissionId });
            } catch (error) {
              results.failed.push({ type: 'permission', id: permissionId, error: error.message });
            }
          }
          break;

        default:
          return res.status(400).json({
            success: false,
            message: 'Invalid action'
          });
      }

      // Log the bulk action
      await AuditLog.create({
        userId: adminId,
        action: `BULK_PERMISSION_${action.toUpperCase()}`,
        resource: 'Permission',
        details: {
          action,
          permissionIds,
          targetRoleIds,
          targetUserIds,
          results
        }
      });

      res.json({
        success: true,
        message: `Bulk ${action} completed`,
        data: results
      });
    } catch (error) {
      console.error('Error in bulk permission operations:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to perform bulk permission operations',
        error: error.message
      });
    }
  }

  // Helper methods
  async _getInheritedPermissions(parentRoleId) {
    const parentRole = await Role.findById(parentRoleId)
      .populate('permissions')
      .lean();
    
    if (!parentRole) return [];
    
    let permissions = parentRole.permissions;
    
    // Recursively get permissions from parent roles
    if (parentRole.parentRole) {
      const grandParentPermissions = await this._getInheritedPermissions(parentRole.parentRole);
      permissions = [...permissions, ...grandParentPermissions];
    }
    
    return permissions;
  }

  _isInheritedPermission(permissionId, rolePermissions) {
    // This would need more sophisticated logic to determine if a permission is inherited
    // For now, we'll assume all permissions are direct
    return false;
  }

  async _buildInheritanceTree(role, visited = new Set()) {
    if (visited.has(role._id.toString())) {
      return null; // Prevent circular references
    }
    
    visited.add(role._id.toString());
    
    const tree = {
      role: {
        _id: role._id,
        name: role.name,
        permissions: role.permissions
      },
      parent: null
    };
    
    if (role.parentRole) {
      const parentRole = await Role.findById(role.parentRole)
        .populate('permissions')
        .lean();
      
      if (parentRole) {
        tree.parent = await this._buildInheritanceTree(parentRole, visited);
      }
    }
    
    return tree;
  }

  async _getEffectivePermissions(roleId) {
    const role = await Role.findById(roleId).populate('permissions');
    if (!role) return [];
    
    let effectivePermissions = [...role.permissions];
    
    // Add inherited permissions
    if (role.parentRole) {
      const inheritedPermissions = await this._getInheritedPermissions(role.parentRole);
      effectivePermissions = [...effectivePermissions, ...inheritedPermissions];
    }
    
    // Remove duplicates
    const uniquePermissions = effectivePermissions.filter(
      (permission, index, self) => 
        index === self.findIndex(p => p._id.toString() === permission._id.toString())
    );
    
    return uniquePermissions;
  }
}

module.exports = new AdminRolePermissionsController();