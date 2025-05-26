import React, {useState, useCallback} from 'react';
import { Table, DataGrid, DataCard, CardGrid } from './index';
import { Tabs } from '../navigation/Tabs';
import './TablesDemo.css';

const TablesDemo = () => {
  // Sample data for tables and cards
  const tableData = [
    { id: 1, name: 'John Doe', email: 'john@example.com', role: 'Admin', status: 'Active' },
    { id: 2, name: 'Jane Smith', email: 'jane@example.com', role: 'Editor', status: 'Active' },
    { id: 3, name: 'Bob Johnson', email: 'bob@example.com', role: 'Viewer', status: 'Inactive' },
    { id: 4, name: 'Alice Brown', email: 'alice@example.com', role: 'Editor', status: 'Active' },
    { id: 5, name: 'Charlie Davis', email: 'charlie@example.com', role: 'Admin', status: 'Active' },
    { id: 6, name: 'Eva Wilson', email: 'eva@example.com', role: 'Viewer', status: 'Inactive' },
    { id: 7, name: 'Frank Miller', email: 'frank@example.com', role: 'Editor', status: 'Active' },
    { id: 8, name: 'Grace Taylor', email: 'grace@example.com', role: 'Viewer', status: 'Active' },
    { id: 9, name: 'Henry Clark', email: 'henry@example.com', role: 'Admin', status: 'Inactive' },
    { id: 10, name: 'Ivy Martin', email: 'ivy@example.com', role: 'Editor', status: 'Active' },
  ];

  const courseData = [
    { id: 1, title: 'Introduction to React', instructor: 'John Doe', students: 120, rating: 4.8, price: 49.99, category: 'Web Development' },
    { id: 2, title: 'Advanced JavaScript', instructor: 'Jane Smith', students: 85, rating: 4.6, price: 59.99, category: 'Web Development' },
    { id: 3, title: 'Python for Beginners', instructor: 'Bob Johnson', students: 200, rating: 4.9, price: 39.99, category: 'Programming' },
    { id: 4, title: 'Data Science Fundamentals', instructor: 'Alice Brown', students: 150, rating: 4.7, price: 69.99, category: 'Data Science' },
    { id: 5, title: 'UI/UX Design Principles', instructor: 'Charlie Davis', students: 90, rating: 4.5, price: 54.99, category: 'Design' },
    { id: 6, title: 'Mobile App Development', instructor: 'Eva Wilson', students: 110, rating: 4.4, price: 64.99, category: 'Mobile Development' },
    { id: 7, title: 'Machine Learning Basics', instructor: 'Frank Miller', students: 75, rating: 4.8, price: 79.99, category: 'Data Science' },
    { id: 8, title: 'Digital Marketing Strategy', instructor: 'Grace Taylor', students: 180, rating: 4.6, price: 49.99, category: 'Marketing' },
    { id: 9, title: 'Graphic Design Masterclass', instructor: 'Henry Clark', students: 95, rating: 4.7, price: 59.99, category: 'Design' },
    { id: 10, title: 'SEO Optimization', instructor: 'Ivy Martin', students: 130, rating: 4.5, price: 44.99, category: 'Marketing' },
    { id: 11, title: 'Node.js Backend Development', instructor: 'John Doe', students: 100, rating: 4.6, price: 69.99, category: 'Web Development' },
    { id: 12, title: 'Blockchain Fundamentals', instructor: 'Jane Smith', students: 70, rating: 4.4, price: 89.99, category: 'Blockchain' },
  ];

  // Table columns definition
  const userColumns = [
    { key: 'id', title: 'ID', sortable: true },
    { key: 'name', title: 'Name', sortable: true },
    { key: 'email', title: 'Email', sortable: true },
    { key: 'role', title: 'Role', sortable: true },
    { 
      key: 'status', 
      title: 'Status', 
      sortable: true,
      render: (value) => (
        <span className={`status-badge ${value.toLowerCase()}`}>
          {value}
        </span>
      )
    },
  ];

  // DataGrid columns definition
  const courseColumns = [
    { key: 'id', title: 'ID', sortable: true },
    { key: 'title', title: 'Course Title', sortable: true },
    { key: 'instructor', title: 'Instructor', sortable: true },
    { key: 'category', title: 'Category', sortable: true },
    { key: 'students', title: 'Students', sortable: true },
    { 
      key: 'rating', 
      title: 'Rating', 
      sortable: true,
      render: (value) => (
        <div className="rating">
          {value} ★
        </div>
      )
    },
    { 
      key: 'price', 
      title: 'Price', 
      sortable: true,
      render: (value) => (
        <div className="price">
          ${value}
        </div>
      )
    },
  ];

  // Card fields definition
  const courseCardFields = [
    { key: 'title', label: 'Course' },
    { key: 'instructor', label: 'Instructor' },
    { key: 'category', label: 'Category' },
    { key: 'students', label: 'Enrolled Students' },
    { 
      key: 'rating', 
      label: 'Rating',
      render: (value) => (
        <div className="rating">
          {value} ★
        </div>
      )
    },
    { 
      key: 'price', 
      label: 'Price',
      render: (value) => (
        <div className="price">
          ${value}
        </div>
      )
    },
  ];

  // State for active tab
  const [activeTab, setActiveTab] = useState('basic-table');

  // Define tabs
  const tabs = [
    { id: 'basic-table', label: 'Basic Table' },
    { id: 'data-grid', label: 'Data Grid' },
    { id: 'data-card', label: 'Data Card' },
    { id: 'card-grid', label: 'Card Grid' },
  ];

  // Render card header
  const renderCardHeader = (course) => (
    <div className="course-card-header">
      <h3>{course.title}</h3>
      <span className="category-badge">{course.category}</span>
    </div>
  );

  // Render card footer
  const renderCardFooter = (course) => (
    <div className="course-card-footer">
      <button className="btn-view">View Details</button>
      <button className="btn-enroll">Enroll Now</button>
    </div>
  );

  // Handle tab change
  const handleTabChange = (tabId) => {
    setActiveTab(tabId);
  };

  return (
    <div className="tables-demo">
      <h1>Data Display Components</h1>
      <p className="description">
        This demo showcases various data display components available in the CourseFunnels application.
        Each component is designed to be reusable, accessible, and consistent with the application's design system.
      </p>

      <Tabs 
        tabs={tabs} 
        activeTab={activeTab} 
        onTabChange={handleTabChange} 
      />

      <div className="demo-content">
        {activeTab === 'basic-table' && (
          <div className="demo-section">
            <h2>Basic Table</h2>
            <p>A simple table component for displaying structured data.</p>
            <div className="demo-example">
              <Table 
                columns={userColumns} 
                data={tableData} 
                variant="striped"
                sortable={true}
              />
            </div>
            <div className="demo-code">
              <h3>Usage Example</h3>
              <pre>
{`import { Table } from '../common/tables';

const userColumns = [
  { key: 'id', title: 'ID', sortable: true },
  { key: 'name', title: 'Name', sortable: true },
  // ... other columns
];

const tableData = [
  { id: 1, name: 'John Doe', email: 'john@example.com', role: 'Admin', status: 'Active' },
  // ... other data
];

<Table 
  columns={userColumns} 
  data={tableData} 
  variant="striped"
  sortable={true}
/>`}
              </pre>
            </div>
          </div>
        )}

        {activeTab === 'data-grid' && (
          <div className="demo-section">
            <h2>Data Grid</h2>
            <p>An enhanced table component with pagination, search, and more features.</p>
            <div className="demo-example">
              <DataGrid 
                columns={courseColumns} 
                data={courseData} 
                pagination={true}
                pageSize={5}
                search={true}
                sortable={true}
                variant="bordered"
              />
            </div>
            <div className="demo-code">
              <h3>Usage Example</h3>
              <pre>
{`import { DataGrid } from '../common/tables';

const courseColumns = [
  { key: 'id', title: 'ID', sortable: true },
  { key: 'title', title: 'Course Title', sortable: true },
  // ... other columns
];

const courseData = [
  { id: 1, title: 'Introduction to React', instructor: 'John Doe', students: 120, rating: 4.8, price: 49.99 },
  // ... other data
];

<DataGrid 
  columns={courseColumns} 
  data={courseData} 
  pagination={true}
  pageSize={5}
  search={true}
  sortable={true}
  variant="bordered"
/>`}
              </pre>
            </div>
          </div>
        )}

        {activeTab === 'data-card' && (
          <div className="demo-section">
            <h2>Data Card</h2>
            <p>A card component for displaying individual data items.</p>
            <div className="demo-example">
              <div className="card-example">
                <DataCard 
                  data={courseData[0]} 
                  fields={courseCardFields}
                  header={renderCardHeader(courseData[0])}
                  footer={renderCardFooter(courseData[0])}
                  hoverable={true}
                />
              </div>
            </div>
            <div className="demo-code">
              <h3>Usage Example</h3>
              <pre>
{`import { DataCard } from '../common/tables';

const courseCardFields = [
  { key: 'title', label: 'Course' },
  { key: 'instructor', label: 'Instructor' },
  // ... other fields
];

const renderCardHeader = (course) => (
  <div className="course-card-header">
    <h3>{course.title}</h3>
    <span className="category-badge">{course.category}</span>
  </div>
);

const renderCardFooter = (course) => (
  <div className="course-card-footer">
    <button className="btn-view">View Details</button>
    <button className="btn-enroll">Enroll Now</button>
  </div>
);

<DataCard 
  data={courseData[0]} 
  fields={courseCardFields}
  header={renderCardHeader(courseData[0])}
  footer={renderCardFooter(courseData[0])}
  hoverable={true}
/>`}
              </pre>
            </div>
          </div>
        )}

        {activeTab === 'card-grid' && (
          <div className="demo-section">
            <h2>Card Grid</h2>
            <p>A grid of cards for displaying multiple data items in a card format.</p>
            <div className="demo-example">
              <CardGrid 
                data={courseData} 
                fields={courseCardFields}
                renderHeader={renderCardHeader}
                renderFooter={renderCardFooter}
                pagination={true}
                pageSize={6}
                search={true}
              />
            </div>
            <div className="demo-code">
              <h3>Usage Example</h3>
              <pre>
{`import { CardGrid } from '../common/tables';

const courseCardFields = [
  { key: 'title', label: 'Course' },
  { key: 'instructor', label: 'Instructor' },
  // ... other fields
];

const renderCardHeader = (course) => (
  <div className="course-card-header">
    <h3>{course.title}</h3>
    <span className="category-badge">{course.category}</span>
  </div>
);

const renderCardFooter = (course) => (
  <div className="course-card-footer">
    <button className="btn-view">View Details</button>
    <button className="btn-enroll">Enroll Now</button>
  </div>
);

<CardGrid 
  data={courseData} 
  fields={courseCardFields}
  renderHeader={renderCardHeader}
  renderFooter={renderCardFooter}
  pagination={true}
  pageSize={6}
  search={true}
/>`}
              </pre>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default TablesDemo;
