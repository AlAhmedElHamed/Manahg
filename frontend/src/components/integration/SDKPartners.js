import React, {useState, useEffect, useCallback} from 'react';
import { FaDownload, FaCode, FaGithub, FaJs, FaPython, FaPhp, FaJava, FaRuby, FaGlobe, FaClipboard, FaCheck } from 'react-icons/fa';
import './SDKPartners.css';

const SDKPartners = () => {
  const [activeSDK, setActiveSDK] = useState('javascript');
  const [copiedSnippet, setCopiedSnippet] = useState(null);
  
  
const copyToClipboard = useCallback((code, id) => { {
    navigator.clipboard.writeText(code);
    setCopiedSnippet(id);
  }, []);// Reset copied snippet after 2 seconds
  useEffect(() => {
    if (copiedSnippet !== null) {
      const timer = setTimeout(() => {
        setCopiedSnippet(null);
      }, 2000);
      
      return () => clearTimeout(timer);
    }
  }, [copiedSnippet]);
  
  // Copy code snippet to clipboard
  
  
  // SDK data
  const sdks = [
    {
      id: 'javascript',
      name: 'JavaScript',
      icon: <FaJs />,
      version: '2.3.1',
      lastUpdated: '2025-05-10',
      githubUrl: 'https://github.com/coursefunnels/sdk-js',
      docsUrl: 'https://docs.coursefunnels.com/sdk/javascript',
      installCommand: 'npm install @coursefunnels/sdk',
      description: 'The official JavaScript SDK for CourseFunnels API. Works in both Node.js and browser environments.',
      features: [
        'Complete API coverage',
        'TypeScript support',
        'Promise-based interface',
        'Automatic authentication handling',
        'Rate limiting protection',
        'Webhook signature verification'
      ],
      examples: [
        {
          title: 'Installation',
          code: `# Using npm\nnpm install @coursefunnels/sdk\n\n# Using yarn\nyarn add @coursefunnels/sdk`,
          language: 'bash'
        },
        {
          title: 'Basic Usage',
          code: `import { CourseFunnels } from '@coursefunnels/sdk';\n\nconst cf = new CourseFunnels({\n  apiKey: 'YOUR_API_KEY'\n});\n\n// Get all courses\nasync function getCourses() {\n  try {\n    const courses = await cf.courses.list();\n    console.log(courses);\n  } catch (error) {\n    console.error(error);\n  }\n}`,
          language: 'javascript'
        },
        {
          title: 'Create a Course',
          code: `import { CourseFunnels } from '@coursefunnels/sdk';\n\nconst cf = new CourseFunnels({\n  apiKey: 'YOUR_API_KEY'\n});\n\nasync function createCourse() {\n  try {\n    const course = await cf.courses.create({\n      title: 'My New Course',\n      description: 'This is a course created via the SDK',\n      price: 99.99,\n      published: false\n    });\n    console.log(course);\n  } catch (error) {\n    console.error(error);\n  }\n}`,
          language: 'javascript'
        },
        {
          title: 'Verify Webhook Signature',
          code: `import { CourseFunnels } from '@coursefunnels/sdk';\n\nconst cf = new CourseFunnels({\n  apiKey: 'YOUR_API_KEY',\n  webhookSecret: 'YOUR_WEBHOOK_SECRET'\n});\n\n// In your webhook handler\nfunction handleWebhook(req, res) {\n  const signature = req.headers['x-coursefunnels-signature'];\n  const payload = req.body;\n  \n  if (cf.webhooks.verifySignature(payload, signature)) {\n    // Process the webhook\n    console.log('Webhook verified:', payload);\n    res.status(200).send('Webhook received');\n  } else {\n    console.error('Invalid webhook signature');\n    res.status(401).send('Invalid signature');\n  }\n}`,
          language: 'javascript'
        }
      ]
    },
    {
      id: 'python',
      name: 'Python',
      icon: <FaPython />,
      version: '1.8.2',
      lastUpdated: '2025-04-28',
      githubUrl: 'https://github.com/coursefunnels/sdk-python',
      docsUrl: 'https://docs.coursefunnels.com/sdk/python',
      installCommand: 'pip install coursefunnels',
      description: 'The official Python SDK for CourseFunnels API. Compatible with Python 3.7+.',
      features: [
        'Complete API coverage',
        'Type hints',
        'Async support',
        'Automatic pagination',
        'Robust error handling',
        'Webhook signature verification'
      ],
      examples: [
        {
          title: 'Installation',
          code: `pip install coursefunnels`,
          language: 'bash'
        },
        {
          title: 'Basic Usage',
          code: `import coursefunnels\n\n# Initialize the client\ncf = coursefunnels.Client(api_key='YOUR_API_KEY')\n\n# Get all courses\ncourses = cf.courses.list()\nfor course in courses:\n    print(course.title)`,
          language: 'python'
        },
        {
          title: 'Create a Course',
          code: `import coursefunnels\n\n# Initialize the client\ncf = coursefunnels.Client(api_key='YOUR_API_KEY')\n\n# Create a new course\ncourse = cf.courses.create(\n    title='My New Course',\n    description='This is a course created via the SDK',\n    price=99.99,\n    published=False\n)\n\nprint(f'Created course with ID: {course.id}')`,
          language: 'python'
        },
        {
          title: 'Async Usage',
          code: `import asyncio\nimport coursefunnels\n\nasync def main():\n    # Initialize the async client\n    cf = coursefunnels.AsyncClient(api_key='YOUR_API_KEY')\n    \n    # Get courses and users concurrently\n    courses, users = await asyncio.gather(\n        cf.courses.list(),\n        cf.users.list()\n    )\n    \n    print(f'Found {len(courses)} courses and {len(users)} users')\n    \n    # Don't forget to close the client\n    await cf.close()\n\n# Run the async function\nasyncio.run(main())`,
          language: 'python'
        }
      ]
    },
    {
      id: 'php',
      name: 'PHP',
      icon: <FaPhp />,
      version: '1.5.0',
      lastUpdated: '2025-04-15',
      githubUrl: 'https://github.com/coursefunnels/sdk-php',
      docsUrl: 'https://docs.coursefunnels.com/sdk/php',
      installCommand: 'composer require coursefunnels/sdk',
      description: 'The official PHP SDK for CourseFunnels API. Requires PHP 7.4+.',
      features: [
        'Complete API coverage',
        'PSR-18 HTTP client compatibility',
        'Laravel integration',
        'Detailed error information',
        'Webhook signature verification',
        'Comprehensive logging'
      ],
      examples: [
        {
          title: 'Installation',
          code: `composer require coursefunnels/sdk`,
          language: 'bash'
        },
        {
          title: 'Basic Usage',
          code: `<?php\n\nrequire_once 'vendor/autoload.php';\n\nuse CourseFunnels\\Client;\n\n// Initialize the client\n$cf = new Client('YOUR_API_KEY');\n\n// Get all courses\n$courses = $cf->courses->list();\n\nforeach ($courses as $course) {\n    echo $course->title . \"\\n\";\n}`,
          language: 'php'
        },
        {
          title: 'Create a Course',
          code: `<?php\n\nrequire_once 'vendor/autoload.php';\n\nuse CourseFunnels\\Client;\n\n// Initialize the client\n$cf = new Client('YOUR_API_KEY');\n\n// Create a new course\n$course = $cf->courses->create([\n    'title' => 'My New Course',\n    'description' => 'This is a course created via the SDK',\n    'price' => 99.99,\n    'published' => false\n]);\n\necho \"Created course with ID: {$course->id}\\n\";`,
          language: 'php'
        },
        {
          title: 'Laravel Integration',
          code: `<?php\n\n// In your service provider\npublic function register()\n{\n    $this->app->singleton('coursefunnels', function ($app) {\n        return new \\CourseFunnels\\Client(\n            config('services.coursefunnels.api_key')\n        );\n    });\n}\n\n// In your controller\npublic function getCourses(Request $request)\n{\n    $cf = app('coursefunnels');\n    $courses = $cf->courses->list();\n    \n    return view('courses.index', ['courses' => $courses]);\n}`,
          language: 'php'
        }
      ]
    },
    {
      id: 'java',
      name: 'Java',
      icon: <FaJava />,
      version: '1.2.3',
      lastUpdated: '2025-03-22',
      githubUrl: 'https://github.com/coursefunnels/sdk-java',
      docsUrl: 'https://docs.coursefunnels.com/sdk/java',
      installCommand: 'implementation \'com.coursefunnels:sdk:1.2.3\'',
      description: 'The official Java SDK for CourseFunnels API. Compatible with Java 8+.',
      features: [
        'Complete API coverage',
        'Fluent interface',
        'Thread-safe client',
        'Customizable HTTP client',
        'Comprehensive error handling',
        'Webhook signature verification'
      ],
      examples: [
        {
          title: 'Installation',
          code: `// Gradle\nimplementation 'com.coursefunnels:sdk:1.2.3'\n\n// Maven\n<dependency>\n    <groupId>com.coursefunnels</groupId>\n    <artifactId>sdk</artifactId>\n    <version>1.2.3</version>\n</dependency>`,
          language: 'markup'
        },
        {
          title: 'Basic Usage',
          code: `import com.coursefunnels.CourseFunnelsClient;\nimport com.coursefunnels.model.Course;\n\npublic class Example {\n    public static void main(String[] args) {\n        // Initialize the client\n        CourseFunnelsClient client = new CourseFunnelsClient.Builder()\n            .apiKey("YOUR_API_KEY")\n            .build();\n            \n        // Get all courses\n        List<Course> courses = client.courses().list();\n        \n        for (Course course : courses) {\n            System.out.println(course.getTitle());\n        }\n    }\n}`,
          language: 'java'
        },
        {
          title: 'Create a Course',
          code: `import com.coursefunnels.CourseFunnelsClient;\nimport com.coursefunnels.model.Course;\nimport com.coursefunnels.request.CourseCreateRequest;\n\npublic class Example {\n    public static void main(String[] args) {\n        // Initialize the client\n        CourseFunnelsClient client = new CourseFunnelsClient.Builder()\n            .apiKey("YOUR_API_KEY")\n            .build();\n            \n        // Create a new course\n        CourseCreateRequest request = new CourseCreateRequest.Builder()\n            .title("My New Course")\n            .description("This is a course created via the SDK")\n            .price(99.99)\n            .published(false)\n            .build();\n            \n        Course course = client.courses().create(request);\n        \n        System.out.println("Created course with ID: " + course.getId());\n    }\n}`,
          language: 'java'
        }
      ]
    },
    {
      id: 'ruby',
      name: 'Ruby',
      icon: <FaRuby />,
      version: '0.9.5',
      lastUpdated: '2025-03-10',
      githubUrl: 'https://github.com/coursefunnels/sdk-ruby',
      docsUrl: 'https://docs.coursefunnels.com/sdk/ruby',
      installCommand: 'gem install coursefunnels',
      description: 'The official Ruby SDK for CourseFunnels API. Compatible with Ruby 2.7+.',
      features: [
        'Complete API coverage',
        'Rails integration',
        'Automatic pagination',
        'Detailed error information',
        'Webhook signature verification',
        'Comprehensive logging'
      ],
      examples: [
        {
          title: 'Installation',
          code: `# Gemfile\ngem 'coursefunnels', '~> 0.9.5'\n\n# Or install directly\ngem install coursefunnels`,
          language: 'ruby'
        },
        {
          title: 'Basic Usage',
          code: `require 'coursefunnels'\n\n# Initialize the client\ncf = CourseFunnels::Client.new(api_key: 'YOUR_API_KEY')\n\n# Get all courses\ncourses = cf.courses.list\n\ncourses.each do |course|\n  puts course.title\nend`,
          language: 'ruby'
        },
        {
          title: 'Create a Course',
          code: `require 'coursefunnels'\n\n# Initialize the client\ncf = CourseFunnels::Client.new(api_key: 'YOUR_API_KEY')\n\n# Create a new course\ncourse = cf.courses.create(\n  title: 'My New Course',\n  description: 'This is a course created via the SDK',\n  price: 99.99,\n  published: false\n)\n\nputs "Created course with ID: #{course.id}"`,
          language: 'ruby'
        },
        {
          title: 'Rails Integration',
          code: `# config/initializers/coursefunnels.rb\nCourseFunnels.configure do |config|\n  config.api_key = Rails.application.credentials.coursefunnels_api_key\nend\n\n# In your controller\nclass CoursesController < ApplicationController\n  def index\n    @courses = CourseFunnels::Client.new.courses.list\n  end\nend`,
          language: 'ruby'
        }
      ]
    },
    {
      id: 'rest',
      name: 'REST API',
      icon: <FaGlobe />,
      version: 'v1',
      lastUpdated: '2025-05-15',
      githubUrl: null,
      docsUrl: 'https://docs.coursefunnels.com/api/reference',
      installCommand: null,
      description: 'Direct REST API access for platforms not covered by our official SDKs.',
      features: [
        'Complete API documentation',
        'Interactive API explorer',
        'OpenAPI specification',
        'Comprehensive examples',
        'Detailed error codes',
        'Rate limiting information'
      ],
      examples: [
        {
          title: 'Authentication',
          code: `curl -X GET \\\n  https://api.coursefunnels.com/v1/courses \\\n  -H "Authorization: Bearer YOUR_API_KEY" \\\n  -H "Content-Type: application/json"`,
          language: 'bash'
        },
        {
          title: 'List Courses',
          code: `curl -X GET \\\n  https://api.coursefunnels.com/v1/courses \\\n  -H "Authorization: Bearer YOUR_API_KEY" \\\n  -H "Content-Type: application/json"`,
          language: 'bash'
        },
        {
          title: 'Create a Course',
          code: `curl -X POST \\\n  https://api.coursefunnels.com/v1/courses \\\n  -H "Authorization: Bearer YOUR_API_KEY" \\\n  -H "Content-Type: application/json" \\\n  -d '{\n    "title": "My New Course",\n    "description": "This is a course created via the API",\n    "price": 99.99,\n    "published": false\n  }'`,
          language: 'bash'
        },
        {
          title: 'Get a Course',
          code: `curl -X GET \\\n  https://api.coursefunnels.com/v1/courses/COURSE_ID \\\n  -H "Authorization: Bearer YOUR_API_KEY" \\\n  -H "Content-Type: application/json"`,
          language: 'bash'
        }
      ]
    }
  ];
  
  // Get current SDK
  const currentSDK = sdks.find(sdk => sdk.id === activeSDK) || sdks[0];
  
  // Format date
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };
  
  return (
    <div className="sdk-partners">
      <div className="sdk-header">
        <h2>SDK for Partners</h2>
        <p>Integrate with CourseFunnels using our official SDKs for various programming languages</p>
      </div>
      
      <div className="sdk-tabs">
        {sdks.map(sdk => (
          <button 
            key={sdk.id}
            className={`sdk-tab ${activeSDK === sdk.id ? 'active' : ''}`}
            onClick={() => setActiveSDK(sdk.id)}
          >
            <span className="sdk-icon">{sdk.icon}</span>
            {sdk.name}
          </button>
        ))}
      </div>
      
      <div className="sdk-content">
        <div className="sdk-info">
          <div className="sdk-details">
            <h3>{currentSDK.name} SDK</h3>
            <p className="sdk-description">{currentSDK.description}</p>
            
            <div className="sdk-meta">
              {currentSDK.version && (
                <div className="meta-item">
                  <span className="meta-label">Version:</span>
                  <span className="meta-value">{currentSDK.version}</span>
                </div>
              )}
              
              {currentSDK.lastUpdated && (
                <div className="meta-item">
                  <span className="meta-label">Last Updated:</span>
                  <span className="meta-value">{formatDate(currentSDK.lastUpdated)}</span>
                </div>
              )}
            </div>
            
            <div className="sdk-features">
              <h4>Features</h4>
              <ul>
                {currentSDK.features.map((feature, index) => (
                  <li key={index}>
                    <FaCheck className="check-icon" /> {feature}
                  </li>
                ))}
              </ul>
            </div>
            
            <div className="sdk-actions">
              {currentSDK.installCommand && (
                <div className="install-command">
                  <div className="command-label">Installation:</div>
                  <div className="command-code">
                    <code>{currentSDK.installCommand}</code>
                    <button 
                      className="copy-button"
                      onClick={() => copyToClipboard(currentSDK.installCommand, 'install-command')}
                    >
                      {copiedSnippet === 'install-command' ? <FaCheck /> : <FaClipboard />}
                    </button>
                  </div>
                </div>
              )}
              
              <div className="sdk-links">
                {currentSDK.githubUrl && (
                  <a 
                    href={currentSDK.githubUrl} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="github-link"
                  >
                    <FaGithub /> View on GitHub
                  </a>
                )}
                
                {currentSDK.docsUrl && (
                  <a 
                    href={currentSDK.docsUrl} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="docs-link"
                  >
                    <FaBook /> Documentation
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
        
        <div className="sdk-examples">
          <h3>Code Examples</h3>
          
          <div className="examples-container">
            {currentSDK.examples.map((example, index) => (
              <div key={index} className="example-block">
                <h4>{example.title}</h4>
                <div className={`code-block language-${example.language}`}>
                  <pre>
                    <code>{example.code}</code>
                  </pre>
                  <button 
                    className="copy-button"
                    onClick={() => copyToClipboard(example.code, `example-${index}`)}
                  >
                    {copiedSnippet === `example-${index}` ? <FaCheck /> : <FaClipboard />}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
      
      <div className="sdk-footer">
        <div className="custom-integration">
          <h3>Need a Custom Integration?</h3>
          <p>
            Don't see your preferred language or framework? Our team can help you build a custom integration.
            Contact our partner support team for assistance.
          </p>
          <button className="contact-button">Contact Partner Support</button>
        </div>
      </div>
    </div>
  );
};

export default SDKPartners;
