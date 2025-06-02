import React, { useState, useEffect } from 'react';
import { Card, Alert, Spinner, Tabs, Tab, Button } from 'react-bootstrap';
import SwaggerUI from 'swagger-ui-react';
import 'swagger-ui-react/swagger-ui.css';
import axios from 'axios';
import { FaDownload, FaCode, FaBook, FaCopy } from 'react-icons/fa';
import './APIManagement.css';

const APIDocumentation = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [apiSpec, setApiSpec] = useState(null);
  const [activeTab, setActiveTab] = useState('interactive');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    fetchApiSpec();
  }, []);

  const fetchApiSpec = async () => {
    try {
      setLoading(true);
      const response = await axios.get('/api/docs/spec');
      setApiSpec(response.data);
      setError(null);
    } catch (err) {
      setError('Failed to load API documentation: ' + (err.response?.data?.message || err.message));
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadSpec = () => {
    if (!apiSpec) return;

    const blob = new Blob([JSON.stringify(apiSpec, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'coursefunnels-api-spec.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text).then(
      () => {
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      },
      (err) => {
        console.error('Could not copy text: ', err);
      }
    );
  };

  const renderInteractiveDocumentation = () => {
    if (!apiSpec) return null;

    return (
      <div className="interactive-docs">
        <SwaggerUI spec={apiSpec} docExpansion="list" />
      </div>
    );
  };

  const renderAuthenticationGuide = () => {
    return (
      <div className="auth-guide">
        <h3>Authentication Guide</h3>
        
        <Card className="mb-4">
          <Card.Header>
            <h4>API Key Authentication</h4>
          </Card.Header>
          <Card.Body>
            <p>
              To authenticate with the CourseFunnels API using an API key, include your key in the request header:
            </p>
            
            <div className="code-block mb-3">
              <div className="d-flex justify-content-between align-items-center mb-2">
                <span className="text-muted">HTTP Header</span>
                <Button 
                  variant="outline-secondary" 
                  size="sm"
                  onClick={() => copyToClipboard('X-API-Key: your_api_key_here')}
                >
                  <FaCopy /> {copied ? 'Copied!' : 'Copy'}
                </Button>
              </div>
              <pre className="p-3 bg-light rounded">
                X-API-Key: your_api_key_here
              </pre>
            </div>
            
            <p>
              You can generate API keys in the <a href="/dashboard/settings/api-keys">API Keys</a> section of your account settings.
            </p>
          </Card.Body>
        </Card>
        
        <Card className="mb-4">
          <Card.Header>
            <h4>OAuth 2.0 Authentication</h4>
          </Card.Header>
          <Card.Body>
            <p>
              For third-party applications, we support OAuth 2.0 authentication. The authorization flow works as follows:
            </p>
            
            <h5 className="mt-4">1. Authorization Request</h5>
            <p>
              Redirect the user to our authorization endpoint:
            </p>
            <div className="code-block mb-3">
              <pre className="p-3 bg-light rounded">
                GET /api/oauth/authorize?
                  response_type=code&
                  client_id=YOUR_CLIENT_ID&
                  redirect_uri=YOUR_REDIRECT_URI&
                  scope=read write&
                  state=RANDOM_STATE_STRING
              </pre>
            </div>
            
            <h5 className="mt-4">2. Exchange Code for Token</h5>
            <p>
              After the user approves, they'll be redirected to your redirect URI with an authorization code.
              Exchange this code for an access token:
            </p>
            <div className="code-block mb-3">
              <pre className="p-3 bg-light rounded">
                POST /api/oauth/token
                Content-Type: application/x-www-form-urlencoded
                
                grant_type=authorization_code&
                code=AUTHORIZATION_CODE&
                client_id=YOUR_CLIENT_ID&
                client_secret=YOUR_CLIENT_SECRET&
                redirect_uri=YOUR_REDIRECT_URI
              </pre>
            </div>
            
            <h5 className="mt-4">3. Use the Access Token</h5>
            <p>
              Include the access token in the Authorization header for all API requests:
            </p>
            <div className="code-block mb-3">
              <pre className="p-3 bg-light rounded">
                Authorization: Bearer YOUR_ACCESS_TOKEN
              </pre>
            </div>
            
            <h5 className="mt-4">4. Refresh the Token</h5>
            <p>
              When the access token expires, use the refresh token to get a new one:
            </p>
            <div className="code-block mb-3">
              <pre className="p-3 bg-light rounded">
                POST /api/oauth/token
                Content-Type: application/x-www-form-urlencoded
                
                grant_type=refresh_token&
                refresh_token=YOUR_REFRESH_TOKEN&
                client_id=YOUR_CLIENT_ID&
                client_secret=YOUR_CLIENT_SECRET
              </pre>
            </div>
            
            <p className="mt-4">
              You can register your application for OAuth access in the <a href="/dashboard/settings/oauth-clients">OAuth Clients</a> section.
            </p>
          </Card.Body>
        </Card>
      </div>
    );
  };

  const renderCodeExamples = () => {
    return (
      <div className="code-examples">
        <h3>Code Examples</h3>
        
        <Tabs defaultActiveKey="javascript" id="code-examples-tabs" className="mb-4">
          <Tab eventKey="javascript" title="JavaScript">
            <Card className="mb-4">
              <Card.Header>
                <h5>Authentication with API Key</h5>
              </Card.Header>
              <Card.Body>
                <div className="code-block">
                  <div className="d-flex justify-content-between align-items-center mb-2">
                    <span className="text-muted">JavaScript (Fetch API)</span>
                    <Button 
                      variant="outline-secondary" 
                      size="sm"
                      onClick={() => copyToClipboard(`fetch('https://api.coursefunnels.com/api/courses', {
  method: 'GET',
  headers: {
    'X-API-Key': 'your_api_key_here',
    'Content-Type': 'application/json'
  }
})
.then(response => response.json())
.then(data => console.log(data))
.catch(error => console.error('Error:', error));`)}
                    >
                      <FaCopy /> {copied ? 'Copied!' : 'Copy'}
                    </Button>
                  </div>
                  <pre className="p-3 bg-light rounded">
{`fetch('https://api.coursefunnels.com/api/courses', {
  method: 'GET',
  headers: {
    'X-API-Key': 'your_api_key_here',
    'Content-Type': 'application/json'
  }
})
.then(response => response.json())
.then(data => console.log(data))
.catch(error => console.error('Error:', error));`}
                  </pre>
                </div>
              </Card.Body>
            </Card>
            
            <Card className="mb-4">
              <Card.Header>
                <h5>OAuth 2.0 Authentication</h5>
              </Card.Header>
              <Card.Body>
                <div className="code-block">
                  <div className="d-flex justify-content-between align-items-center mb-2">
                    <span className="text-muted">JavaScript (Axios)</span>
                    <Button 
                      variant="outline-secondary" 
                      size="sm"
                      onClick={() => copyToClipboard(`// Step 1: Redirect user to authorization URL
const authUrl = 'https://api.coursefunnels.com/api/oauth/authorize?response_type=code&client_id=YOUR_CLIENT_ID&redirect_uri=YOUR_REDIRECT_URI&scope=read write&state=RANDOM_STATE';
window.location.href = authUrl;

// Step 2: Exchange code for token (on your redirect page)
const urlParams = new URLSearchParams(window.location.search);
const code = urlParams.get('code');

axios.post('https://api.coursefunnels.com/api/oauth/token', {
  grant_type: 'authorization_code',
  code: code,
  client_id: 'YOUR_CLIENT_ID',
  client_secret: 'YOUR_CLIENT_SECRET',
  redirect_uri: 'YOUR_REDIRECT_URI'
})
.then(response => {
  const { access_token, refresh_token } = response.data;
  // Store tokens securely
  localStorage.setItem('access_token', access_token);
  localStorage.setItem('refresh_token', refresh_token);
})
.catch(error => console.error('Error:', error));

// Step 3: Use the access token
axios.get('https://api.coursefunnels.com/api/courses', {
  headers: {
    'Authorization': \`Bearer \${localStorage.getItem('access_token')}\`,
    'Content-Type': 'application/json'
  }
})
.then(response => console.log(response.data))
.catch(error => console.error('Error:', error));`)}
                    >
                      <FaCopy /> {copied ? 'Copied!' : 'Copy'}
                    </Button>
                  </div>
                  <pre className="p-3 bg-light rounded">
{`// Step 1: Redirect user to authorization URL
const authUrl = 'https://api.coursefunnels.com/api/oauth/authorize?response_type=code&client_id=YOUR_CLIENT_ID&redirect_uri=YOUR_REDIRECT_URI&scope=read write&state=RANDOM_STATE';
window.location.href = authUrl;

// Step 2: Exchange code for token (on your redirect page)
const urlParams = new URLSearchParams(window.location.search);
const code = urlParams.get('code');

axios.post('https://api.coursefunnels.com/api/oauth/token', {
  grant_type: 'authorization_code',
  code: code,
  client_id: 'YOUR_CLIENT_ID',
  client_secret: 'YOUR_CLIENT_SECRET',
  redirect_uri: 'YOUR_REDIRECT_URI'
})
.then(response => {
  const { access_token, refresh_token } = response.data;
  // Store tokens securely
  localStorage.setItem('access_token', access_token);
  localStorage.setItem('refresh_token', refresh_token);
})
.catch(error => console.error('Error:', error));

// Step 3: Use the access token
axios.get('https://api.coursefunnels.com/api/courses', {
  headers: {
    'Authorization': \`Bearer \${localStorage.getItem('access_token')}\`,
    'Content-Type': 'application/json'
  }
})
.then(response => console.log(response.data))
.catch(error => console.error('Error:', error));`}
                  </pre>
                </div>
              </Card.Body>
            </Card>
          </Tab>
          
          <Tab eventKey="python" title="Python">
            <Card className="mb-4">
              <Card.Header>
                <h5>Authentication with API Key</h5>
              </Card.Header>
              <Card.Body>
                <div className="code-block">
                  <div className="d-flex justify-content-between align-items-center mb-2">
                    <span className="text-muted">Python (Requests)</span>
                    <Button 
                      variant="outline-secondary" 
                      size="sm"
                      onClick={() => copyToClipboard(`import requests

api_key = 'your_api_key_here'
headers = {
    'X-API-Key': api_key,
    'Content-Type': 'application/json'
}

response = requests.get('https://api.coursefunnels.com/api/courses', headers=headers)

if response.status_code == 200:
    data = response.json()
    print(data)
else:
    print(f"Error: {response.status_code}")
    print(response.text)`)}
                    >
                      <FaCopy /> {copied ? 'Copied!' : 'Copy'}
                    </Button>
                  </div>
                  <pre className="p-3 bg-light rounded">
{`import requests

api_key = 'your_api_key_here'
headers = {
    'X-API-Key': api_key,
    'Content-Type': 'application/json'
}

response = requests.get('https://api.coursefunnels.com/api/courses', headers=headers)

if response.status_code == 200:
    data = response.json()
    print(data)
else:
    print(f"Error: {response.status_code}")
    print(response.text)`}
                  </pre>
                </div>
              </Card.Body>
            </Card>
            
            <Card className="mb-4">
              <Card.Header>
                <h5>OAuth 2.0 Authentication</h5>
              </Card.Header>
              <Card.Body>
                <div className="code-block">
                  <div className="d-flex justify-content-between align-items-center mb-2">
                    <span className="text-muted">Python (Requests-OAuthlib)</span>
                    <Button 
                      variant="outline-secondary" 
                      size="sm"
                      onClick={() => copyToClipboard(`from requests_oauthlib import OAuth2Session
from oauthlib.oauth2 import BackendApplicationClient

# Client credentials
client_id = 'YOUR_CLIENT_ID'
client_secret = 'YOUR_CLIENT_SECRET'
token_url = 'https://api.coursefunnels.com/api/oauth/token'

# Create a session
client = BackendApplicationClient(client_id=client_id)
oauth = OAuth2Session(client=client)

# Get token
token = oauth.fetch_token(
    token_url=token_url,
    client_id=client_id,
    client_secret=client_secret
)

# Use the token
headers = {
    'Authorization': f"Bearer {token['access_token']}",
    'Content-Type': 'application/json'
}

response = oauth.get('https://api.coursefunnels.com/api/courses', headers=headers)
print(response.json())`)}
                    >
                      <FaCopy /> {copied ? 'Copied!' : 'Copy'}
                    </Button>
                  </div>
                  <pre className="p-3 bg-light rounded">
{`from requests_oauthlib import OAuth2Session
from oauthlib.oauth2 import BackendApplicationClient

# Client credentials
client_id = 'YOUR_CLIENT_ID'
client_secret = 'YOUR_CLIENT_SECRET'
token_url = 'https://api.coursefunnels.com/api/oauth/token'

# Create a session
client = BackendApplicationClient(client_id=client_id)
oauth = OAuth2Session(client=client)

# Get token
token = oauth.fetch_token(
    token_url=token_url,
    client_id=client_id,
    client_secret=client_secret
)

# Use the token
headers = {
    'Authorization': f"Bearer {token['access_token']}",
    'Content-Type': 'application/json'
}

response = oauth.get('https://api.coursefunnels.com/api/courses', headers=headers)
print(response.json())`}
                  </pre>
                </div>
              </Card.Body>
            </Card>
          </Tab>
          
          <Tab eventKey="php" title="PHP">
            <Card className="mb-4">
              <Card.Header>
                <h5>Authentication with API Key</h5>
              </Card.Header>
              <Card.Body>
                <div className="code-block">
                  <div className="d-flex justify-content-between align-items-center mb-2">
                    <span className="text-muted">PHP (cURL)</span>
                    <Button 
                      variant="outline-secondary" 
                      size="sm"
                      onClick={() => copyToClipboard(`<?php
$apiKey = 'your_api_key_here';
$url = 'https://api.coursefunnels.com/api/courses';

$ch = curl_init($url);
curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
curl_setopt($ch, CURLOPT_HTTPHEADER, [
    'X-API-Key: ' . $apiKey,
    'Content-Type: application/json'
]);

$response = curl_exec($ch);
$statusCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
curl_close($ch);

if ($statusCode == 200) {
    $data = json_decode($response, true);
    print_r($data);
} else {
    echo "Error: " . $statusCode . "\\n";
    echo $response;
}
?>`)}
                    >
                      <FaCopy /> {copied ? 'Copied!' : 'Copy'}
                    </Button>
                  </div>
                  <pre className="p-3 bg-light rounded">
{`<?php
$apiKey = 'your_api_key_here';
$url = 'https://api.coursefunnels.com/api/courses';

$ch = curl_init($url);
curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
curl_setopt($ch, CURLOPT_HTTPHEADER, [
    'X-API-Key: ' . $apiKey,
    'Content-Type: application/json'
]);

$response = curl_exec($ch);
$statusCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
curl_close($ch);

if ($statusCode == 200) {
    $data = json_decode($response, true);
    print_r($data);
} else {
    echo "Error: " . $statusCode . "\\n";
    echo $response;
}
?>`}
                  </pre>
                </div>
              </Card.Body>
            </Card>
          </Tab>
        </Tabs>
      </div>
    );
  };

  if (loading) {
    return (
      <div className="text-center my-5">
        <Spinner animation="border" variant="primary" />
        <p className="mt-3">Loading API documentation...</p>
      </div>
    );
  }

  return (
    <div className="api-documentation">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2>API Documentation</h2>
        <Button variant="outline-primary" onClick={handleDownloadSpec}>
          <FaDownload className="me-2" /> Download OpenAPI Spec
        </Button>
      </div>

      {error && (
        <Alert variant="danger" onClose={() => setError(null)} dismissible>
          {error}
        </Alert>
      )}

      <Tabs
        activeKey={activeTab}
        onSelect={(k) => setActiveTab(k)}
        className="mb-4"
      >
        <Tab 
          eventKey="interactive" 
          title={
            <span>
              <FaBook className="me-2" /> Interactive Documentation
            </span>
          }
        >
          {renderInteractiveDocumentation()}
        </Tab>
        <Tab 
          eventKey="authentication" 
          title={
            <span>
              <FaCode className="me-2" /> Authentication Guide
            </span>
          }
        >
          {renderAuthenticationGuide()}
        </Tab>
        <Tab 
          eventKey="examples" 
          title={
            <span>
              <FaCode className="me-2" /> Code Examples
            </span>
          }
        >
          {renderCodeExamples()}
        </Tab>
      </Tabs>
    </div>
  );
};

export default APIDocumentation;
