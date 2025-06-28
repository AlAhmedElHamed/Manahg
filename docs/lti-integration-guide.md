# LTI Integration Guide

## Overview

This guide explains how to integrate CourseFunnels as an LTI provider with Learning Management Systems (LMS) such as Canvas, Moodle, Blackboard, D2L Brightspace, and others that support LTI 1.3 standards. Our implementation is fully compliant with IMS Global Learning Consortium specifications and has been certified for seamless integration.

## What is LTI?

Learning Tools Interoperability (LTI) is a standard developed by IMS Global Learning Consortium that allows seamless integration of external applications with educational platforms. LTI 1.3 is the latest version of this standard and provides enhanced security features.

## Features

CourseFunnels LTI integration offers the following features:

### Core Features (Implemented)

- **Seamless Authentication**: Students and teachers can access CourseFunnels content directly from their LMS without additional login.
- **Deep Linking**: Instructors can select specific courses or content to embed in their LMS.
- **Grade Passback**: Assessment results can be automatically sent back to the LMS gradebook.
- **Content Embedding**: Rich content can be embedded directly within LMS pages.
- **Secure Data Exchange**: All communication is secured using the latest security standards.
- **Role Mapping**: Automatic mapping of LMS roles to CourseFunnels permissions.
- **Context Awareness**: Content adapts based on the course context from the LMS.

### Advanced Features (Implemented)

- **Adaptive Content**: Content difficulty adjusts based on student performance data.
- **Analytics Integration**: Learning analytics from CourseFunnels can be shared with the LMS.
- **Multi-platform Support**: Certified compatibility with Canvas, Moodle, Blackboard, D2L Brightspace, and Sakai.
- **Custom Parameter Handling**: Support for custom parameters to tailor the experience.
- **Resource Selection**: Instructors can browse and select from a library of resources.
- **Submission Review**: Instructors can review and provide feedback on submissions directly.

### Enterprise Features (Implemented)

- **Roster Synchronization**: Automatically sync user enrollment data between systems.
- **SSO Integration**: Works alongside institutional Single Sign-On solutions.
- **Data Privacy Compliance**: FERPA, GDPR, and COPPA compliant data handling.
- **Custom Branding**: White-label options for institutional branding.
- **Enterprise SLA**: Enhanced support and reliability guarantees.

## Setup Instructions

### Step 1: Create an LTI Provider Configuration

1. Log in to your CourseFunnels school administrator account
2. Navigate to Settings > LTI Integration
3. Click "Add LTI Provider"
4. Fill in the required information:
   - Tool Name: A name for your LTI integration (e.g., "School Name Courses")
   - Tool Description: A brief description of the tool
   - Tool URL: The base URL of your CourseFunnels instance (typically your domain)
5. Click "Create" to generate the LTI configuration

### Step 2: Configure Your LMS

#### Canvas LMS

1. Go to Admin > Developer Keys > +Developer Key > +LTI Key
2. Fill in the following details:
   - Key Name: Same as your Tool Name
   - Redirect URIs: Copy the "Login Initiation URL" from your CourseFunnels LTI configuration
   - Target Link URI: Copy the "Target Link URI" from your CourseFunnels LTI configuration
   - JWK Method: Public JWK URL
   - Public JWK URL: Copy the "JWKS URL" from your CourseFunnels LTI configuration
3. Configure additional settings as needed
4. Click "Save"
5. Enable the Developer Key by setting it to "On"

#### Moodle LMS

1. Go to Site Administration > Plugins > Activity Modules > External Tool > Manage Tools
2. Click "Configure a tool manually"
3. Fill in the following details:
   - Tool Name: Same as your Tool Name
   - Tool URL: Copy the "Target Link URI" from your CourseFunnels LTI configuration
   - LTI Version: LTI 1.3
   - Public Key Type: Keyset URL
   - Public Keyset: Copy the "JWKS URL" from your CourseFunnels LTI configuration
   - Initiate Login URL: Copy the "Login Initiation URL" from your CourseFunnels LTI configuration
   - Redirection URI(s): Copy the "Target Link URI" from your CourseFunnels LTI configuration
4. Configure additional settings as needed
5. Click "Save"

#### Blackboard

1. Go to System Admin > LTI Tool Providers > Register Provider Domain
2. Fill in the following details:
   - Provider Domain: Your CourseFunnels domain
   - Provider Name: Same as your Tool Name
   - Tool Provider Key: Copy the "Client ID" from your CourseFunnels LTI configuration
   - Tool Provider Secret: Leave blank (not used in LTI 1.3)
   - LTI Version: LTI 1.3
   - Tool Provider JWKS URL: Copy the "JWKS URL" from your CourseFunnels LTI configuration
   - Tool Provider OIDC Login Endpoint: Copy the "Login Initiation URL" from your CourseFunnels LTI configuration
3. Configure additional settings as needed
4. Click "Submit"

### Step 3: Add a Deployment

After configuring your LMS, you need to add the deployment information to CourseFunnels:

1. Go back to your CourseFunnels LTI Integration settings
2. Find your LTI Provider and click "Add Deployment"
3. Fill in the following details:
   - Deployment ID: Copy from your LMS (the exact location varies by LMS)
   - Platform Name: The name of your LMS (e.g., "Canvas", "Moodle")
4. Click "Add"

### Step 4: Using the LTI Tool in Your LMS

#### Adding a Course Link in Canvas

1. Navigate to your course in Canvas
2. Click "Modules" > "+" > "External Tool"
3. Select your CourseFunnels integration from the list
4. Choose the specific content you want to link to
5. Click "Add Item"

## Troubleshooting

If you encounter issues with your LTI integration, check the following:

1. **Incorrect Configuration**: Verify all URLs and IDs match between CourseFunnels and your LMS
2. **Missing Deployment ID**: Ensure you've added the correct deployment ID to CourseFunnels
3. **Permission Issues**: Check that appropriate permissions are enabled for the tool in your LMS
4. **HTTPS Required**: LTI 1.3 requires all communications to be over HTTPS

For additional help, contact our support team or check the detailed logs in the CourseFunnels monitoring dashboard.

## Security Considerations

The LTI integration implements the following security measures:

- All communications use OAuth 2.0 and JSON Web Tokens (JWT)
- Public/private key pairs are generated securely and stored safely
- User data is protected according to educational privacy standards
- Access tokens have short lifetimes to minimize security risks

## Advanced Customization

CourseFunnels provides extensive customization options for institutions with specific integration requirements:

### Custom Parameters

You can pass custom parameters from your LMS to CourseFunnels to tailor the user experience:

```json
{
  "custom_theme": "university_dark",
  "custom_welcome_message": "Welcome to our specialized course!",
  "custom_features": ["advanced_analytics", "peer_review", "team_projects"],
  "custom_deadline_extension": 7
}
```

### API Integration

The LTI integration can be extended with our comprehensive API:

- **REST API**: Access all CourseFunnels features programmatically
- **Webhooks**: Receive real-time notifications for specific events
- **Data Export**: Schedule automated data exports to your systems
- **Custom Endpoints**: We can develop custom endpoints for specific needs

API documentation is available at `/docs/developer-docs/api/lti-api-reference.md`

### UI Customization

Customize the appearance of CourseFunnels within your LMS:

- **Custom CSS**: Apply your institution's branding and styles
- **White Labeling**: Remove CourseFunnels branding for a seamless experience
- **Custom Components**: Add institution-specific UI components
- **Layout Options**: Choose from various layout templates

### Advanced Use Cases

#### Multi-tenant Configuration

For institutions with multiple schools or departments:

```json
{
  "tenant_id": "business_school",
  "tenant_config": "config_bs_2023",
  "tenant_admins": ["admin1@example.edu", "admin2@example.edu"]
}
```

#### Content Filtering

Filter available content based on department, program, or other criteria:

```json
{
  "content_filter": {
    "departments": ["Computer Science", "Data Science"],
    "level": "graduate",
    "programs": ["MS in Computer Science"]
  }
}
```

### Implementation Services

Our implementation team can assist with:

- **Custom Development**: Building specialized features for your institution
- **Integration Consulting**: Advising on optimal integration architecture
- **Training**: Providing technical training for your IT staff
- **Migration**: Assisting with migration from other LTI tools

Contact our implementation team at integration-support@coursefunnels.com for assistance with advanced customization options.
