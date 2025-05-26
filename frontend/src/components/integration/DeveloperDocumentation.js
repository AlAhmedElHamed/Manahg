import React, {useState, useEffect, useCallback} from 'react';
import { FaSearch, FaBook, FaCode, FaExternalLinkAlt, FaClipboard, FaCheck, FaLightbulb, FaQuestionCircle } from 'react-icons/fa';
import './DeveloperDocumentation.css';

const DeveloperDocumentation = () => {
  const [activeSection, setActiveSection] = useState('getting-started');
  const [activeTopic, setActiveTopic] = useState('introduction');
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [showSearchResults, setShowSearchResults] = useState(false);
  const [copiedSnippet, setCopiedSnippet] = useState(null);
  
  // Reset copied snippet after 2 seconds
  useEffect(() => {
    if (copiedSnippet !== null) {
      const timer = setTimeout(() => {
        setCopiedSnippet(null);
      }, 2000);
      
      return () => clearTimeout(timer);
    }
  }, [copiedSnippet]);
  
  // Handle search
  const handleSearch = (e) => {
    e.preventDefault();
    
    if (searchQuery.trim() === '') {
      setSearchResults([]);
      setShowSearchResults(false);
      return;
    }
    
    // Mock search results - would be replaced with actual search functionality
    const mockResults = [
      {
        title: 'Authentication',
        section: 'api-reference',
        topic: 'authentication',
        excerpt: '...API uses OAuth 2.0 for authentication. You need to generate an API key...',
        relevance: 0.95
      },
      {
        title: 'Course API',
        section: 'api-reference',
        topic: 'courses',
        excerpt: '...retrieve course information using the Course API endpoints...',
        relevance: 0.85
      },
      {
        title: 'Webhooks Overview',
        section: 'webhooks',
        topic: 'overview',
        excerpt: '...configure webhooks to receive real-time notifications when events occur...',
        relevance: 0.78
      },
      {
        title: 'Rate Limiting',
        section: 'api-reference',
        topic: 'rate-limits',
        excerpt: '...API requests are limited to 100 requests per minute per API key...',
        relevance: 0.72
      },
      {
        title: 'Getting Started',
        section: 'getting-started',
        topic: 'introduction',
        excerpt: '...guide will help you get started with integrating your application...',
        relevance: 0.65
      }
    ];
    
    setSearchResults(mockResults);
    setShowSearchResults(true);
  };
  
  // Handle search result click
  const handleSearchResultClick = (result) => {
    setActiveSection(result.section);
    setActiveTopic(result.topic);
    setShowSearchResults(false);
  };
  
  // Copy code snippet to clipboard
  const copyToClipboard = (code, id) => {
    navigator.clipboard.writeText(code);
    setCopiedSnippet(id);
  };
  
  // Navigation data
  const navigation = [
    {
      id: 'getting-started',
      title: 'Getting Started',
      icon: <FaBook />,
      topics: [
        { id: 'introduction', title: 'Introduction' },
        { id: 'quick-start', title: 'Quick Start Guide' },
        { id: 'authentication', title: 'Authentication' },
        { id: 'sdks', title: 'SDKs & Libraries' }
      ]
    },
    {
      id: 'api-reference',
      title: 'API Reference',
      icon: <FaCode />,
      topics: [
        { id: 'overview', title: 'API Overview' },
        { id: 'authentication', title: 'Authentication' },
        { id: 'courses', title: 'Courses' },
        { id: 'users', title: 'Users' },
        { id: 'enrollments', title: 'Enrollments' },
        { id: 'transactions', title: 'Transactions' },
        { id: 'content', title: 'Content' },
        { id: 'analytics', title: 'Analytics' },
        { id: 'rate-limits', title: 'Rate Limits' }
      ]
    },
    {
      id: 'webhooks',
      title: 'Webhooks',
      icon: <FaExternalLinkAlt />,
      topics: [
        { id: 'overview', title: 'Webhooks Overview' },
        { id: 'events', title: 'Available Events' },
        { id: 'security', title: 'Security' },
        { id: 'testing', title: 'Testing Webhooks' }
      ]
    },
    {
      id: 'guides',
      title: 'Integration Guides',
      icon: <FaLightbulb />,
      topics: [
        { id: 'sso', title: 'Single Sign-On' },
        { id: 'ecommerce', title: 'E-commerce Integration' },
        { id: 'analytics', title: 'Analytics Integration' },
        { id: 'content-delivery', title: 'Content Delivery' },
        { id: 'mobile', title: 'Mobile Integration' }
      ]
    },
    {
      id: 'faq',
      title: 'FAQ & Troubleshooting',
      icon: <FaQuestionCircle />,
      topics: [
        { id: 'common-issues', title: 'Common Issues' },
        { id: 'best-practices', title: 'Best Practices' },
        { id: 'rate-limiting', title: 'Rate Limiting' },
        { id: 'error-codes', title: 'Error Codes' }
      ]
    }
  ];
  
  // Render documentation content based on active section and topic
  const renderDocContent = () => {
    // This would be replaced with actual documentation content
    // For demonstration, showing content for a few key sections
    
    if (activeSection === 'getting-started' && activeTopic === 'introduction') {
      return (
        <div className="doc-content">
          <h1>Introduction to CourseFunnels API</h1>
          
          <p>
            Welcome to the CourseFunnels Developer Documentation. This guide will help you integrate your application 
            with CourseFunnels, allowing you to extend functionality, automate workflows, and create custom experiences 
            for your users.
          </p>
          
          <div className="info-box">
            <h3>Base URL</h3>
            <p>All API requests should be made to the following base URL:</p>
            <div className="code-block">
              <code>https://api.coursefunnels.com/v1</code>
              <button 
                className="copy-button"
                onClick={() => copyToClipboard('https://api.coursefunnels.com/v1', 'base-url')}
              >
                {copiedSnippet === 'base-url' ? <FaCheck /> : <FaClipboard />}
              </button>
            </div>
          </div>
          
          <h2>What You Can Do With Our API</h2>
          
          <p>
            The CourseFunnels API allows you to:
          </p>
          
          <ul>
            <li>Manage courses, lessons, and content</li>
            <li>Handle user registrations and enrollments</li>
            <li>Process payments and subscriptions</li>
            <li>Access analytics and reporting data</li>
            <li>Integrate with third-party services</li>
            <li>Create custom user experiences</li>
          </ul>
          
          <h2>Getting Access</h2>
          
          <p>
            To use the CourseFunnels API, you'll need an API key. You can generate one in your 
            CourseFunnels dashboard under Settings → API & Integrations.
          </p>
          
          <div className="warning-box">
            <h3>Important</h3>
            <p>
              Keep your API keys secure and never expose them in client-side code. 
              API keys should only be used in server-to-server communications.
            </p>
          </div>
          
          <h2>Next Steps</h2>
          
          <p>
            To get started quickly, check out our <a href="#" onClick={() => { setActiveTopic('quick-start'); }}>Quick Start Guide</a> or 
            explore the <a href="#" onClick={() => { setActiveSection('api-reference'); setActiveTopic('overview'); }}>API Reference</a>.
          </p>
        </div>
      );
    }
    
    if (activeSection === 'api-reference' && activeTopic === 'authentication') {
      return (
        <div className="doc-content">
          <h1>Authentication</h1>
          
          <p>
            The CourseFunnels API uses OAuth 2.0 for authentication. You need to generate an API key 
            from your dashboard and include it in your requests.
          </p>
          
          <h2>API Keys</h2>
          
          <p>
            There are two types of API keys:
          </p>
          
          <ul>
            <li><strong>Private API Keys</strong>: Used for server-to-server communication. These have full access to the API.</li>
            <li><strong>Public API Keys</strong>: Used for client-side applications. These have limited access for security reasons.</li>
          </ul>
          
          <h2>Authentication Methods</h2>
          
          <h3>Bearer Token Authentication</h3>
          
          <p>
            The recommended way to authenticate is using the Authorization header with a Bearer token:
          </p>
          
          <div className="code-block">
            <code>
              Authorization: Bearer YOUR_API_KEY
            </code>
            <button 
              className="copy-button"
              onClick={() => copyToClipboard('Authorization: Bearer YOUR_API_KEY', 'bearer-token')}
            >
              {copiedSnippet === 'bearer-token' ? <FaCheck /> : <FaClipboard />}
            </button>
          </div>
          
          <h3>Query Parameter Authentication</h3>
          
          <p>
            Alternatively, you can pass the API key as a query parameter (not recommended for production):
          </p>
          
          <div className="code-block">
            <code>
              https://api.coursefunnels.com/v1/courses?api_key=YOUR_API_KEY
            </code>
            <button 
              className="copy-button"
              onClick={() => copyToClipboard('https://api.coursefunnels.com/v1/courses?api_key=YOUR_API_KEY', 'query-param')}
            >
              {copiedSnippet === 'query-param' ? <FaCheck /> : <FaClipboard />}
            </button>
          </div>
          
          <h2>Example Request</h2>
          
          <div className="code-block language-bash">
            <pre>
              <code>
{`curl -X GET \\
  https://api.coursefunnels.com/v1/courses \\
  -H "Authorization: Bearer YOUR_API_KEY" \\
  -H "Content-Type: application/json"`}
              </code>
              <button 
                className="copy-button"
                onClick={() => copyToClipboard(`curl -X GET \\
  https://api.coursefunnels.com/v1/courses \\
  -H "Authorization: Bearer YOUR_API_KEY" \\
  -H "Content-Type: application/json"`, 'curl-example')}
              >
                {copiedSnippet === 'curl-example' ? <FaCheck /> : <FaClipboard />}
              </button>
            </pre>
          </div>
          
          <h2>OAuth 2.0 Flow</h2>
          
          <p>
            For applications that need to act on behalf of users, we support the OAuth 2.0 authorization flow. 
            This allows users to grant your application permission to access their data without sharing their credentials.
          </p>
          
          <p>
            For more information on implementing OAuth 2.0, see our <a href="#" onClick={() => { setActiveSection('guides'); setActiveTopic('sso'); }}>Single Sign-On guide</a>.
          </p>
        </div>
      );
    }
    
    if (activeSection === 'webhooks' && activeTopic === 'overview') {
      return (
        <div className="doc-content">
          <h1>Webhooks Overview</h1>
          
          <p>
            Webhooks allow you to receive real-time notifications when certain events occur in your CourseFunnels account. 
            Instead of constantly polling the API for changes, webhooks push data to your application as events happen.
          </p>
          
          <h2>How Webhooks Work</h2>
          
          <ol>
            <li>You register a URL endpoint in your CourseFunnels dashboard</li>
            <li>You select which events you want to be notified about</li>
            <li>When an event occurs, CourseFunnels sends an HTTP POST request to your endpoint</li>
            <li>Your application processes the webhook payload and takes appropriate action</li>
          </ol>
          
          <div className="info-box">
            <h3>Webhook Payload Format</h3>
            <p>All webhook payloads are sent as JSON with the following structure:</p>
            <div className="code-block language-json">
              <pre>
                <code>
{`{
  "event": "course.published",
  "timestamp": "2025-05-23T10:15:30Z",
  "account_id": "acc_12345",
  "data": {
    // Event-specific data
  }
}`}
                </code>
                <button 
                  className="copy-button"
                  onClick={() => copyToClipboard(`{
  "event": "course.published",
  "timestamp": "2025-05-23T10:15:30Z",
  "account_id": "acc_12345",
  "data": {
    // Event-specific data
  }
}`, 'webhook-payload')}
                >
                  {copiedSnippet === 'webhook-payload' ? <FaCheck /> : <FaClipboard />}
                </button>
              </pre>
            </div>
          </div>
          
          <h2>Setting Up Webhooks</h2>
          
          <p>
            To set up webhooks:
          </p>
          
          <ol>
            <li>Go to your CourseFunnels dashboard</li>
            <li>Navigate to Settings → API & Integrations → Webhooks</li>
            <li>Click "Add Webhook"</li>
            <li>Enter your endpoint URL</li>
            <li>Select the events you want to subscribe to</li>
            <li>Save your webhook configuration</li>
          </ol>
          
          <h2>Best Practices</h2>
          
          <ul>
            <li><strong>Verify webhook signatures</strong> to ensure requests are coming from CourseFunnels</li>
            <li><strong>Respond quickly</strong> with a 200 status code to acknowledge receipt</li>
            <li><strong>Process webhooks asynchronously</strong> to avoid timeout issues</li>
            <li><strong>Implement retry logic</strong> in case your endpoint is temporarily unavailable</li>
            <li><strong>Monitor webhook deliveries</strong> in your CourseFunnels dashboard</li>
          </ul>
          
          <p>
            For more information on available events, see <a href="#" onClick={() => { setActiveTopic('events'); }}>Available Events</a>.
          </p>
        </div>
      );
    }
    
    // Default content for sections not specifically defined
    return (
      <div className="doc-content">
        <h1>{getTopicTitle()}</h1>
        <p>This documentation section is currently being developed. Please check back soon for updates.</p>
      </div>
    );
  };
  
  // Get current topic title
  const getTopicTitle = () => {
    const section = navigation.find(section => section.id === activeSection);
    if (!section) return '';
    
    const topic = section.topics.find(topic => topic.id === activeTopic);
    return topic ? topic.title : '';
  };
  
  return (
    <div className="developer-documentation">
      <div className="documentation-header">
        <h2>Developer Documentation</h2>
        
        <form className="doc-search-form" onSubmit={handleSearch}>
          <div className="search-box">
            <FaSearch className="search-icon" />
            <input 
              type="text" 
              placeholder="Search documentation..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <button type="submit" className="search-button">Search</button>
        </form>
      </div>
      
      <div className="documentation-content">
        <div className="documentation-sidebar">
          <div className="sidebar-content">
            {navigation.map(section => (
              <div key={section.id} className="sidebar-section">
                <div 
                  className={`section-title ${activeSection === section.id ? 'active' : ''}`}
                  onClick={() => {
                    setActiveSection(section.id);
                    setActiveTopic(section.topics[0].id);
                  }}
                >
                  <span className="section-icon">{section.icon}</span>
                  {section.title}
                </div>
                
                {activeSection === section.id && (
                  <ul className="section-topics">
                    {section.topics.map(topic => (
                      <li 
                        key={topic.id}
                        className={activeTopic === topic.id ? 'active' : ''}
                        onClick={() => setActiveTopic(topic.id)}
                      >
                        {topic.title}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>
        </div>
        
        <div className="documentation-main">
          {showSearchResults ? (
            <div className="search-results">
              <h2>Search Results for "{searchQuery}"</h2>
              
              {searchResults.length > 0 ? (
                <div className="results-list">
                  {searchResults.map((result, index) => (
                    <div 
                      key={index} 
                      className="result-item"
                      onClick={() => handleSearchResultClick(result)}
                    >
                      <h3>{result.title}</h3>
                      <p className="result-excerpt">{result.excerpt}</p>
                      <p className="result-path">
                        {navigation.find(section => section.id === result.section)?.title} &gt; {result.title}
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="no-results">No results found for "{searchQuery}"</p>
              )}
              
              <button 
                className="back-to-docs"
                onClick={() => setShowSearchResults(false)}
              >
                Back to Documentation
              </button>
            </div>
          ) : (
            renderDocContent()
          )}
        </div>
      </div>
    </div>
  );
};

export default DeveloperDocumentation;
