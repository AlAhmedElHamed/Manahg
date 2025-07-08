# CourseFunnels Component Library

**Current Status: Phase 5/6 Implementation Complete**

This document provides an overview of the reusable components available in the CourseFunnels platform. Each component is designed to be modular, customizable, and follows our design system guidelines. All components listed below have been fully implemented as part of Phase 5 UI Development.

## Table of Contents

1. [Navigation Components](#navigation-components)
2. [Modal and Dialog Components](#modal-and-dialog-components)
3. [Table and Data Display Components](#table-and-data-display-components)
4. [Form Components](#form-components)
5. [Button Components](#button-components)
6. [Card Components](#card-components)
7. [Layout Components](#layout-components)
8. [Typography Components](#typography-components)
9. [Utility Components](#utility-components)
10. [Media Components](#media-components)
11. [Chart Components](#chart-components)
12. [Enterprise Components](#enterprise-components)

## Navigation Components

### Tabs

The `Tabs` component is used for switching between different content sections.

```jsx
import { Tabs, TabPanel } from '../components/navigation/Tabs';

<Tabs>
  <TabPanel title="General">
    <p>General content here</p>
  </TabPanel>
  <TabPanel title="Advanced">
    <p>Advanced content here</p>
  </TabPanel>
</Tabs>
```

**Props:**
- `defaultActiveKey`: String - The key of the tab to be active by default
- `onChange`: Function - Callback fired when the active tab changes
- `tabPosition`: String - Position of tabs (top, bottom, left, right)

### Breadcrumbs

The `Breadcrumbs` component is used for hierarchical navigation.

```jsx
import { Breadcrumbs } from '../components/navigation/Breadcrumbs';

<Breadcrumbs
  items={[
    { label: 'Dashboard', href: '/dashboard' },
    { label: 'Courses', href: '/courses' },
    { label: 'JavaScript Fundamentals' }
  ]}
/>
```

**Props:**
- `items`: Array - Array of breadcrumb items with label and href
- `separator`: String - Custom separator character

### Dropdown

The `Dropdown` component is used for dropdown menus.

```jsx
import { Dropdown, DropdownItem } from '../components/navigation/Dropdown';

<Dropdown label="Options">
  <DropdownItem onClick={() => console.log('Edit')}>Edit</DropdownItem>
  <DropdownItem onClick={() => console.log('Delete')}>Delete</DropdownItem>
</Dropdown>
```

**Props:**
- `label`: String - The dropdown button label
- `icon`: Node - Optional icon to display
- `position`: String - Position of the dropdown menu (bottom, top, left, right)
- `disabled`: Boolean - Whether the dropdown is disabled

### Menu

The `Menu` component is used for navigation menus and sidebars.

```jsx
import { Menu, MenuItem, SubMenu } from '../components/navigation/Menu';

<Menu>
  <MenuItem icon="dashboard" href="/dashboard">Dashboard</MenuItem>
  <SubMenu title="Courses" icon="book">
    <MenuItem href="/courses">All Courses</MenuItem>
    <MenuItem href="/courses/create">Create Course</MenuItem>
  </SubMenu>
</Menu>
```

**Props:**
- `collapsed`: Boolean - Whether the menu is collapsed
- `theme`: String - Menu theme (light, dark)
- `mode`: String - Menu mode (horizontal, vertical, inline)
- `defaultSelectedKeys`: Array - Keys of default selected menu items

## Modal and Dialog Components

### Modal

The `Modal` component is used for displaying content in a layer above the app.

```jsx
import { Modal } from '../components/modal/Modal';

<Modal
  title="Edit Profile"
  visible={isModalVisible}
  onClose={() => setIsModalVisible(false)}
>
  <p>Modal content goes here</p>
</Modal>
```

**Props:**
- `title`: String - Modal title
- `visible`: Boolean - Whether the modal is visible
- `onClose`: Function - Callback when the modal is closed
- `width`: Number/String - Width of the modal
- `footer`: Node - Custom footer content

### Dialog

The `Dialog` component is used for common dialog types.

```jsx
import { useDialog } from '../components/modal/Dialog';

const { showConfirm, showAlert, showPrompt } = useDialog();

// Usage
showConfirm({
  title: 'Delete Course',
  content: 'Are you sure you want to delete this course?',
  onOk: () => deleteCourse(id),
});
```

**Methods:**
- `showConfirm`: Shows a confirmation dialog
- `showAlert`: Shows an alert dialog
- `showPrompt`: Shows a prompt dialog for user input

### Drawer

The `Drawer` component is used for side panel content.

```jsx
import { Drawer } from '../components/modal/Drawer';

<Drawer
  title="Filters"
  visible={isDrawerVisible}
  onClose={() => setIsDrawerVisible(false)}
  placement="right"
>
  <p>Drawer content goes here</p>
</Drawer>
```

**Props:**
- `title`: String - Drawer title
- `visible`: Boolean - Whether the drawer is visible
- `onClose`: Function - Callback when the drawer is closed
- `placement`: String - Placement of the drawer (left, right, top, bottom)
- `width`: Number/String - Width of the drawer

## Table and Data Display Components

### Table

The `Table` component is used for displaying structured data.

```jsx
import { Table } from '../components/table/Table';

<Table
  columns={[
    { title: 'Name', dataIndex: 'name' },
    { title: 'Email', dataIndex: 'email' },
    { title: 'Role', dataIndex: 'role' }
  ]}
  data={users}
  pagination={{ pageSize: 10 }}
/>
```

**Props:**
- `columns`: Array - Table column definitions
- `data`: Array - Data to display in the table
- `pagination`: Object/Boolean - Pagination configuration or false to disable
- `loading`: Boolean - Whether the table is in loading state
- `rowKey`: String/Function - Row key property or function

### DataGrid

The `DataGrid` component is an advanced data grid with pagination, sorting, and filtering.

```jsx
import { DataGrid } from '../components/table/DataGrid';

<DataGrid
  columns={columns}
  data={data}
  filters={filters}
  onFilterChange={handleFilterChange}
  sortable={true}
/>
```

**Props:**
- `columns`: Array - Column definitions
- `data`: Array - Data for the grid
- `filters`: Object - Current filter values
- `onFilterChange`: Function - Callback when filters change
- `sortable`: Boolean - Whether columns are sortable
- `pagination`: Object - Pagination configuration

### DataCard

The `DataCard` component is used for displaying data in card format.

```jsx
import { DataCard } from '../components/table/DataCard';

<DataCard
  title="User Information"
  data={[
    { label: 'Name', value: user.name },
    { label: 'Email', value: user.email },
    { label: 'Role', value: user.role }
  ]}
/>
```

**Props:**
- `title`: String - Card title
- `data`: Array - Array of label-value pairs to display
- `layout`: String - Layout style (horizontal, vertical)

### CardGrid

The `CardGrid` component is used for displaying multiple cards.

```jsx
import { CardGrid } from '../components/table/CardGrid';

<CardGrid
  cards={courses.map(course => ({
    title: course.title,
    content: <p>{course.description}</p>,
    footer: <Button>View Course</Button>
  }))}
  columns={3}
/>
```

**Props:**
- `cards`: Array - Array of card configurations
- `columns`: Number - Number of columns in the grid
- `gap`: Number - Gap between cards

### TreeView

The `TreeView` component is used for hierarchical data.

```jsx
import { TreeView } from '../components/table/TreeView';

<TreeView
  data={treeData}
  defaultExpandedKeys={['1']}
  onSelect={handleSelect}
/>
```

**Props:**
- `data`: Array - Tree structured data
- `defaultExpandedKeys`: Array - Keys of initially expanded nodes
- `onSelect`: Function - Callback when a node is selected
- `selectable`: Boolean - Whether nodes are selectable

## Enterprise Components

### RolePermissions

The `RolePermissions` component is used for managing user roles and permissions.

```jsx
import RolePermissions from '../components/enterprise/RolePermissions';

<RolePermissions
  roles={roles}
  permissions={permissions}
  onRoleCreate={handleRoleCreate}
  onPermissionChange={handlePermissionChange}
/>
```

**Props:**
- `roles`: Array - List of available roles
- `permissions`: Object - Permission configurations
- `onRoleCreate`: Function - Callback when a role is created
- `onPermissionChange`: Function - Callback when permissions are changed
- `customRoleCreation`: Boolean - Whether custom role creation is enabled
- `defaultPermissionTemplates`: Array - Default templates for permissions

### TeamCollaboration

The `TeamCollaboration` component is used for team management and collaboration.

```jsx
import TeamCollaboration from '../components/enterprise/TeamCollaboration';

<TeamCollaboration
  users={users}
  teams={teams}
  onTeamCreate={handleTeamCreate}
  onUserAssign={handleUserAssign}
/>
```

**Props:**
- `users`: Array - List of users
- `teams`: Array - List of teams
- `onTeamCreate`: Function - Callback when a team is created
- `onUserAssign`: Function - Callback when a user is assigned to a team
- `bulkManagement`: Boolean - Whether bulk management is enabled

### UserManagement

The `UserManagement` component is used for managing user accounts.

```jsx
import UserManagement from '../components/enterprise/UserManagement';

<UserManagement
  users={users}
  roles={roles}
  onUserCreate={handleUserCreate}
  onUserUpdate={handleUserUpdate}
/>
```

**Props:**
- `users`: Array - List of users
- `roles`: Array - List of available roles
- `onUserCreate`: Function - Callback when a user is created
- `onUserUpdate`: Function - Callback when a user is updated
- `onUserDelete`: Function - Callback when a user is deleted

### EnterpriseUserManagement

The `EnterpriseUserManagement` component integrates RolePermissions, TeamCollaboration, and UserManagement.

```jsx
import EnterpriseUserManagement from '../components/enterprise/EnterpriseUserManagement';

<EnterpriseUserManagement
  users={users}
  roles={roles}
  teams={teams}
  permissions={permissions}
/>
```

**Props:**
- `users`: Array - List of users
- `roles`: Array - List of roles
- `teams`: Array - List of teams
- `permissions`: Object - Permission configurations
- `onRoleUpdate`: Function - Callback when roles are updated
- `onUserUpdate`: Function - Callback when users are updated

## Usage Guidelines

1. **Consistency**: Use the same component for similar functionality across the application.
2. **Customization**: Customize components using props rather than modifying the component code.
3. **Performance**: For large lists or tables, use virtualization components for better performance.
4. **Accessibility**: All components support keyboard navigation and screen readers.
5. **Responsiveness**: Components adapt to different screen sizes by default.

## Contributing to the Component Library

1. Follow the design system guidelines when creating new components.
2. Write comprehensive unit tests for all components.
3. Document all props and examples in the component file.
4. Create Storybook stories for visual testing and documentation.
5. Submit a pull request for review.
