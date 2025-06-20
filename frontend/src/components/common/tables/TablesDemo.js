import React, {useState, useCallback} from 'react';
import { Table, DataGrid, DataCard, CardGrid } from './index';
import { Tabs } from '../navigation/Tabs';
import './TablesDemo.css';

const TablesDemo = () => {
  // Sample data for tables and cards
  const tableData = mockData.TablesDemo_tableData;

  const courseData = mockData.TablesDemo_courseData;

  // Table columns definition
  const userColumns = mockData.TablesDemo_userColumns;

  // DataGrid columns definition
  const courseColumns = mockData.TablesDemo_courseColumns;

  // Card fields definition
  const courseCardFields = mockData.TablesDemo_courseCardFields;

  // State for active tab
  const [activeTab, setActiveTab] = useState('basic-table');

  // Define tabs
  const tabs = mockData.TablesDemo_tabs;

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

const userColumns = mockData.TablesDemo_userColumns;

const tableData = mockData.TablesDemo_tableData;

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

const courseColumns = mockData.TablesDemo_courseColumns;

const courseData = mockData.TablesDemo_courseData;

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

const courseCardFields = mockData.TablesDemo_courseCardFields;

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
imconst courseCardFields = mockData.TablesDemo_courseCardFields;bel: 'Instructor' },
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
