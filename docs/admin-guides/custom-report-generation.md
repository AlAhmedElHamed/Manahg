# Custom Report Generation API

## Overview

The Custom Report Generation API allows schools to create, save, and schedule customized analytics reports tailored to their specific needs. This powerful feature enables administrators to gain deeper insights into their data by defining exactly what metrics they want to track and how they want to visualize them.

## Key Features

### Flexible Report Configuration

The API provides extensive customization options:

- Select from a wide range of available metrics
- Apply multiple filters to narrow down data
- Group data by various dimensions (event type, user role, course, date, device)
- Choose visualization types (tables, charts, graphs)
- Set custom date ranges for time-based analysis

### Report Templates

Save report configurations as templates for future use:

- Create named templates for commonly used reports
- Share templates with other administrators
- Clone and modify existing templates
- Organize templates by categories
- Set default templates for quick access

### Report Scheduling

Automate report generation and distribution:

- Schedule reports to run at specified intervals (daily, weekly, monthly)
- Set delivery methods (email, dashboard notification)
- Define recipient lists for automated distribution
- Configure report formats (PDF, Excel, JSON)
- Set conditional triggers for report generation

### Multiple Output Formats

Export reports in various formats:

- JSON for programmatic access
- Excel for offline analysis and manipulation
- PDF for presentation and sharing
- CSV for data portability
- HTML for web viewing

## Technical Implementation

### Backend Components

The custom report generation system is built on a robust backend architecture:

- **Custom Reports Controller**: Handles API endpoints for report configuration and generation
- **Report Template Manager**: Manages saving and retrieving report templates
- **Report Scheduler**: Handles automated report generation and distribution
- **Data Processing Pipeline**: Prepares and formats data according to report specifications
- **Export Engine**: Converts report data to various output formats

### Security Measures

The system implements several security measures:

- **Role-Based Access Controls**: Restricts report creation and access based on user roles
- **School-Specific Data Isolation**: Ensures schools can only access their own data
- **User-Specific Template Ownership**: Protects report templates from unauthorized access
- **Audit Logging**: Tracks all report generation and access activities

## User Guide

### Creating a Custom Report

1. Log in to your CourseFunnels school administrator account
2. Navigate to "Analytics" in the main navigation
3. Select "Custom Reports" from the dropdown menu
4. Click "Create New Report"
5. Configure report settings:
   - Select metrics to include
   - Apply filters as needed
   - Choose grouping dimensions
   - Set date range
   - Select visualization type
6. Click "Generate Report" to view results
7. Save the configuration as a template (optional)

### Managing Report Templates

1. Navigate to the "Report Templates" section
2. View list of saved templates
3. Select a template to:
   - Edit configuration
   - Generate report
   - Share with other administrators
   - Delete template
4. Organize templates using categories and tags

### Scheduling Reports

1. Select a report template or create a new report
2. Click "Schedule Report"
3. Configure schedule settings:
   - Frequency (daily, weekly, monthly)
   - Time of generation
   - Delivery method
   - Recipients
   - Output format
4. Enable or disable the schedule
5. View and manage all scheduled reports in the "Scheduled Reports" section

## API Reference

The custom report generation system exposes several RESTful API endpoints:

- `POST /api/analytics/reports/generate` - Generate a custom report based on provided configuration
- `GET /api/analytics/reports/templates` - List available report templates
- `POST /api/analytics/reports/templates` - Create a new report template
- `GET /api/analytics/reports/templates/:id` - Get a specific report template
- `PUT /api/analytics/reports/templates/:id` - Update a report template
- `DELETE /api/analytics/reports/templates/:id` - Delete a report template
- `POST /api/analytics/reports/schedule` - Create a scheduled report
- `GET /api/analytics/reports/schedule` - List scheduled reports
- `PUT /api/analytics/reports/schedule/:id` - Update a scheduled report
- `DELETE /api/analytics/reports/schedule/:id` - Delete a scheduled report

### Example Request

```json
{
  "metrics": ["userActivity", "courseEnrollment", "completionRate"],
  "filters": {
    "userRole": ["student", "instructor"],
    "courseId": "60a2b3c4d5e6f7g8h9i0j1k2",
    "deviceType": ["desktop", "mobile"]
  },
  "groupBy": ["date", "userRole"],
  "dateRange": {
    "start": "2023-01-01",
    "end": "2023-03-31"
  },
  "visualization": "lineChart",
  "format": "excel"
}
```

### Example Response

```json
{
  "reportId": "r123456789",
  "generatedAt": "2023-04-15T10:30:45Z",
  "metadata": {
    "metrics": ["userActivity", "courseEnrollment", "completionRate"],
    "filters": {
      "userRole": ["student", "instructor"],
      "courseId": "60a2b3c4d5e6f7g8h9i0j1k2",
      "deviceType": ["desktop", "mobile"]
    },
    "groupBy": ["date", "userRole"],
    "dateRange": {
      "start": "2023-01-01",
      "end": "2023-03-31"
    }
  },
  "data": [
    {
      "date": "2023-01-01",
      "userRole": "student",
      "userActivity": 1250,
      "courseEnrollment": 85,
      "completionRate": 0.68
    },
    // Additional data points...
  ],
  "downloadUrl": "https://api.coursefunnels.com/reports/download/r123456789"
}
```

## Best Practices

### For Report Creation

- Start with clear objectives for what insights you want to gain
- Use filters to focus on specific segments of your data
- Choose appropriate visualizations for different types of metrics
- Save commonly used configurations as templates
- Use date comparisons to identify trends over time

### For Report Scheduling

- Schedule reports to run during off-peak hours
- Set appropriate frequencies to avoid information overload
- Target recipients carefully to ensure relevance
- Include summary notes when distributing reports
- Review and update scheduled reports periodically

## Integration with Other Features

The Custom Report Generation API integrates with several other CourseFunnels features:

- **School Analytics**: Pulls data from the core analytics system
- **User Management**: Uses role-based permissions for report access
- **Notification System**: Delivers scheduled reports to users
- **Dashboard**: Displays report summaries and quick access to templates
- **Export System**: Handles conversion to various output formats

## Future Enhancements

Planned enhancements for the custom report generation system include:

- Advanced visualization options (heat maps, funnel charts)
- AI-powered insights and recommendations
- Collaborative report editing
- Report annotations and comments
- Custom calculation formulas for derived metrics
- Integration with external business intelligence tools
