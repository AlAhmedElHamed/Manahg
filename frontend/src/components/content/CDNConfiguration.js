import React, {useState, useEffect, useCallback} from 'react';
import PropTypes from 'prop-types';
import { 
  FaGlobe, 
  FaSave, 
  FaRocket, 
  FaCloudUploadAlt, 
  FaClock, 
  FaShieldAlt, 
  FaLock, 
  FaChartLine, 
  FaExclamationTriangle 
} from 'react-icons/fa';
import './CDNConfiguration.css';

const CDNConfiguration = ({ organizationId }) => {
  const [cdnSettings, setCdnSettings] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState('general');
  const [testResults, setTestResults] = useState(null);
  const [testInProgress, setTestInProgress] = useState(false);

  
const fetchCdnSettings = useCallback(async () => { {
      try {
        // Simulate API call
        await new Promise(resolve => setTimeout(resolve, 500));
        
        // Mock data
        const mockSettings = {
          provider: 'CloudFront',
          enabled: true,
          defaultTTL: 86400,
          maxTTL: 31536000,
          minTTL: 0,
          compressionEnabled: true,
          httpVersion: 'http2',
          securityHeaders: {
            contentSecurityPolicy: true,
            strictTransportSecurity: true,
            xContentTypeOptions: true,
            xFrameOptions: true,
            xXssProtection: true
          },
          cacheInvalidationEnabled: true,
          customDomain: 'cdn.coursefunnels.com',
          corsSettings: {
            allowedOrigins: ['https://coursefunnels.com', 'https://*.coursefunnels.com'],
            allowedMethods: ['GET', 'HEAD'],
            allowedHeaders: ['*'],
            maxAgeSeconds: 3600
          },
          georestrictions: {
            enabled: false,
            restrictionType: 'blacklist',
            countries: []
          },
          httpsRedirect: true,
          performanceMetrics: {
            enabled: true,
            sampleRate: 10
          }
        }, []);// Fetch CDN settings
  useEffect(() => {
    let isMounted = true;
    
    
        
        if (isMounted) {
          setCdnSettings(mockSettings);
          setLoading(false);
        }
      } catch (error) {
        console.error('Error fetching CDN settings:', error);
        if (isMounted) {
          setLoading(false);
        }
      }
    };
    
    fetchCdnSettings();
    
    return () => {
      isMounted = false;
    };
  }, [organizationId, fetchCdnSettings]);

  // Save CDN settings
  const handleSaveSettings = async () => {
    setSaving(true);
    
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Success
      alert('CDN settings saved successfully');
    } catch (error) {
      console.error('Error saving CDN settings:', error);
      alert('Error saving CDN settings');
    } finally {
      setSaving(false);
    }
  };

  // Test CDN configuration
  const handleTestCdn = async () => {
    setTestInProgress(true);
    setTestResults(null);
    
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Mock test results
      const mockResults = {
        success: true,
        latency: {
          us: '45ms',
          europe: '120ms',
          asia: '180ms',
          australia: '210ms'
        },
        throughput: '120MB/s',
        cacheHitRatio: '94.5%',
        sslValid: true,
        headerValidation: true,
        corsValidation: true,
        compressionWorking: true
      };
      
      setTestResults(mockResults);
    } catch (error) {
      console.error('Error testing CDN:', error);
      setTestResults({
        success: false,
        error: 'Failed to complete CDN tests'
      });
    } finally {
      setTestInProgress(false);
    }
  };

  // Handle input change
  const handleInputChange = (field, value) => {
    setCdnSettings(prev => ({
      ...prev,
      [field]: value
    }));
  };

  // Handle nested input change
  const handleNestedInputChange = (parent, field, value) => {
    setCdnSettings(prev => ({
      ...prev,
      [parent]: {
        ...prev[parent],
        [field]: value
      }
    }));
  };

  if (loading) {
    return <div className="cdn-loading">Loading CDN configuration...</div>;
  }

  // Render general settings tab
  const renderGeneralTab = () => (
    <div className="cdn-tab-content">
      <div className="settings-section">
        <h3>Provider Settings</h3>
        
        <div className="form-group">
          <label>CDN Provider</label>
          <select 
            value={cdnSettings.provider}
            onChange={(e) => handleInputChange('provider', e.target.value)}
          >
            <option value="CloudFront">AWS CloudFront</option>
            <option value="Cloudflare">Cloudflare</option>
            <option value="Akamai">Akamai</option>
            <option value="Fastly">Fastly</option>
            <option value="KeyCDN">KeyCDN</option>
          </select>
        </div>
        
        <div className="form-group checkbox-group">
          <input 
            type="checkbox" 
            id="cdn-enabled"
            checked={cdnSettings.enabled}
            onChange={(e) => handleInputChange('enabled', e.target.checked)}
          />
          <label htmlFor="cdn-enabled">Enable CDN</label>
        </div>
        
        <div className="form-group">
          <label>Custom Domain</label>
          <input 
            type="text"
            value={cdnSettings.customDomain}
            onChange={(e) => handleInputChange('customDomain', e.target.value)}
            placeholder="cdn.yourdomain.com"
          />
          <div className="field-hint">Custom domain for your CDN (requires DNS configuration)</div>
        </div>
      </div>
      
      <div className="settings-section">
        <h3>Cache Settings</h3>
        
        <div className="form-group">
          <label>Default TTL (seconds)</label>
          <input 
            type="number"
            value={cdnSettings.defaultTTL}
            onChange={(e) => handleInputChange('defaultTTL', parseInt(e.target.value))}
            min="0"
          />
          <div className="field-hint">Default time to live for cached objects</div>
        </div>
        
        <div className="form-group">
          <label>Minimum TTL (seconds)</label>
          <input 
            type="number"
            value={cdnSettings.minTTL}
            onChange={(e) => handleInputChange('minTTL', parseInt(e.target.value))}
            min="0"
          />
          <div className="field-hint">Minimum time to live for cached objects</div>
        </div>
        
        <div className="form-group">
          <label>Maximum TTL (seconds)</label>
          <input 
            type="number"
            value={cdnSettings.maxTTL}
            onChange={(e) => handleInputChange('maxTTL', parseInt(e.target.value))}
            min="0"
          />
          <div className="field-hint">Maximum time to live for cached objects</div>
        </div>
        
        <div className="form-group checkbox-group">
          <input 
            type="checkbox" 
            id="cache-invalidation"
            checked={cdnSettings.cacheInvalidationEnabled}
            onChange={(e) => handleInputChange('cacheInvalidationEnabled', e.target.checked)}
          />
          <label htmlFor="cache-invalidation">Enable automatic cache invalidation</label>
          <div className="field-hint">Automatically invalidate cache when content is updated</div>
        </div>
      </div>
      
      <div className="settings-section">
        <h3>Performance Settings</h3>
        
        <div className="form-group">
          <label>HTTP Version</label>
          <select 
            value={cdnSettings.httpVersion}
            onChange={(e) => handleInputChange('httpVersion', e.target.value)}
          >
            <option value="http1.1">HTTP/1.1</option>
            <option value="http2">HTTP/2</option>
            <option value="http3">HTTP/3 (QUIC)</option>
          </select>
        </div>
        
        <div className="form-group checkbox-group">
          <input 
            type="checkbox" 
            id="compression-enabled"
            checked={cdnSettings.compressionEnabled}
            onChange={(e) => handleInputChange('compressionEnabled', e.target.checked)}
          />
          <label htmlFor="compression-enabled">Enable compression</label>
          <div className="field-hint">Compress content to reduce bandwidth usage</div>
        </div>
        
        <div className="form-group checkbox-group">
          <input 
            type="checkbox" 
            id="https-redirect"
            checked={cdnSettings.httpsRedirect}
            onChange={(e) => handleInputChange('httpsRedirect', e.target.checked)}
          />
          <label htmlFor="https-redirect">Redirect HTTP to HTTPS</label>
        </div>
      </div>
    </div>
  );

  // Render security tab
  const renderSecurityTab = () => (
    <div className="cdn-tab-content">
      <div className="settings-section">
        <h3>Security Headers</h3>
        
        <div className="form-group checkbox-group">
          <input 
            type="checkbox" 
            id="content-security-policy"
            checked={cdnSettings.securityHeaders.contentSecurityPolicy}
            onChange={(e) => handleNestedInputChange('securityHeaders', 'contentSecurityPolicy', e.target.checked)}
          />
          <label htmlFor="content-security-policy">Content-Security-Policy</label>
          <div className="field-hint">Controls resources the user agent is allowed to load</div>
        </div>
        
        <div className="form-group checkbox-group">
          <input 
            type="checkbox" 
            id="strict-transport-security"
            checked={cdnSettings.securityHeaders.strictTransportSecurity}
            onChange={(e) => handleNestedInputChange('securityHeaders', 'strictTransportSecurity', e.target.checked)}
          />
          <label htmlFor="strict-transport-security">Strict-Transport-Security</label>
          <div className="field-hint">Enforces secure (HTTPS) connections to the server</div>
        </div>
        
        <div className="form-group checkbox-group">
          <input 
            type="checkbox" 
            id="x-content-type-options"
            checked={cdnSettings.securityHeaders.xContentTypeOptions}
            onChange={(e) => handleNestedInputChange('securityHeaders', 'xContentTypeOptions', e.target.checked)}
          />
          <label htmlFor="x-content-type-options">X-Content-Type-Options</label>
          <div className="field-hint">Prevents MIME type sniffing</div>
        </div>
        
        <div className="form-group checkbox-group">
          <input 
            type="checkbox" 
            id="x-frame-options"
            checked={cdnSettings.securityHeaders.xFrameOptions}
            onChange={(e) => handleNestedInputChange('securityHeaders', 'xFrameOptions', e.target.checked)}
          />
          <label htmlFor="x-frame-options">X-Frame-Options</label>
          <div className="field-hint">Prevents clickjacking attacks</div>
        </div>
        
        <div className="form-group checkbox-group">
          <input 
            type="checkbox" 
            id="x-xss-protection"
            checked={cdnSettings.securityHeaders.xXssProtection}
            onChange={(e) => handleNestedInputChange('securityHeaders', 'xXssProtection', e.target.checked)}
          />
          <label htmlFor="x-xss-protection">X-XSS-Protection</label>
          <div className="field-hint">Enables cross-site scripting filtering</div>
        </div>
      </div>
      
      <div className="settings-section">
        <h3>CORS Settings</h3>
        
        <div className="form-group">
          <label>Allowed Origins</label>
          <textarea 
            value={cdnSettings.corsSettings.allowedOrigins.join('\n')}
            onChange={(e) => handleNestedInputChange(
              'corsSettings', 
              'allowedOrigins', 
              e.target.value.split('\n').filter(origin => origin.trim() !== '')
            )}
            placeholder="https://example.com"
            rows="3"
          />
          <div className="field-hint">One origin per line. Use * for wildcard.</div>
        </div>
        
        <div className="form-group">
          <label>Allowed Methods</label>
          <div className="checkbox-grid">
            {['GET', 'POST', 'PUT', 'DELETE', 'HEAD', 'OPTIONS', 'PATCH'].map(method => (
              <div key={method} className="checkbox-item">
                <input 
                  type="checkbox" 
                  id={`method-${method}`}
                  checked={cdnSettings.corsSettings.allowedMethods.includes(method)}
                  onChange={(e) => {
                    const methods = e.target.checked
                      ? [...cdnSettings.corsSettings.allowedMethods, method]
                      : cdnSettings.corsSettings.allowedMethods.filter(m => m !== method);
                    handleNestedInputChange('corsSettings', 'allowedMethods', methods);
                  }}
                />
                <label htmlFor={`method-${method}`}>{method}</label>
              </div>
            ))}
          </div>
        </div>
        
        <div className="form-group">
          <label>Max Age (seconds)</label>
          <input 
            type="number"
            value={cdnSettings.corsSettings.maxAgeSeconds}
            onChange={(e) => handleNestedInputChange('corsSettings', 'maxAgeSeconds', parseInt(e.target.value))}
            min="0"
          />
          <div className="field-hint">How long the results of a preflight request can be cached</div>
        </div>
      </div>
      
      <div className="settings-section">
        <h3>Geo Restrictions</h3>
        
        <div className="form-group checkbox-group">
          <input 
            type="checkbox" 
            id="geo-restrictions-enabled"
            checked={cdnSettings.georestrictions.enabled}
            onChange={(e) => handleNestedInputChange('georestrictions', 'enabled', e.target.checked)}
          />
          <label htmlFor="geo-restrictions-enabled">Enable geo restrictions</label>
        </div>
        
        <div className="form-group">
          <label>Restriction Type</label>
          <select 
            value={cdnSettings.georestrictions.restrictionType}
            onChange={(e) => handleNestedInputChange('georestrictions', 'restrictionType', e.target.value)}
            disabled={!cdnSettings.georestrictions.enabled}
          >
            <option value="whitelist">Whitelist (allow only selected countries)</option>
            <option value="blacklist">Blacklist (block selected countries)</option>
          </select>
        </div>
        
        <div className="form-group">
          <label>Countries</label>
          <select 
            multiple
            value={cdnSettings.georestrictions.countries}
            onChange={(e) => {
              const countries = Array.from(e.target.selectedOptions, option => option.value);
              handleNestedInputChange('georestrictions', 'countries', countries);
            }}
            disabled={!cdnSettings.georestrictions.enabled}
            size="5"
          >
            <option value="US">United States</option>
            <option value="CA">Canada</option>
            <option value="GB">United Kingdom</option>
            <option value="AU">Australia</option>
            <option value="DE">Germany</option>
            <option value="FR">France</option>
            <option value="JP">Japan</option>
            <option value="CN">China</option>
            <option value="IN">India</option>
            <option value="BR">Brazil</option>
          </select>
          <div className="field-hint">Hold Ctrl/Cmd to select multiple countries</div>
        </div>
      </div>
    </div>
  );

  // Render analytics tab
  const renderAnalyticsTab = () => (
    <div className="cdn-tab-content">
      <div className="settings-section">
        <h3>Performance Metrics</h3>
        
        <div className="form-group checkbox-group">
          <input 
            type="checkbox" 
            id="metrics-enabled"
            checked={cdnSettings.performanceMetrics.enabled}
            onChange={(e) => handleNestedInputChange('performanceMetrics', 'enabled', e.target.checked)}
          />
          <label htmlFor="metrics-enabled">Enable performance metrics</label>
        </div>
        
        <div className="form-group">
          <label>Sample Rate (%)</label>
          <input 
            type="number"
            value={cdnSettings.performanceMetrics.sampleRate}
            onChange={(e) => handleNestedInputChange('performanceMetrics', 'sampleRate', parseInt(e.target.value))}
            min="1"
            max="100"
            disabled={!cdnSettings.performanceMetrics.enabled}
          />
          <div className="field-hint">Percentage of requests to collect metrics for</div>
        </div>
      </div>
      
      <div className="settings-section">
        <h3>CDN Testing</h3>
        
        <button 
          className="test-button"
          onClick={handleTestCdn}
          disabled={testInProgress}
        >
          {testInProgress ? 'Testing...' : 'Run CDN Tests'}
        </button>
        
        {testResults && (
          <div className={`test-results ${testResults.success ? 'success' : 'error'}`}>
            <h4>Test Results</h4>
            
            {testResults.success ? (
              <>
                <div className="result-item">
                  <span className="result-label">Cache Hit Ratio:</span>
                  <span className="result-value">{testResults.cacheHitRatio}</span>
                </div>
                
                <div className="result-section">
                  <h5>Latency</h5>
                  <div className="result-grid">
                    <div className="result-item">
                      <span className="result-label">North America:</span>
                      <span className="result-value">{testResults.latency.us}</span>
                    </div>
                    <div className="result-item">
                      <span className="result-label">Europe:</span>
                      <span className="result-value">{testResults.latency.europe}</span>
                    </div>
                    <div className="result-item">
                      <span className="result-label">Asia:</span>
                      <span className="result-value">{testResults.latency.asia}</span>
                    </div>
                    <div className="result-item">
                      <span className="result-label">Australia:</span>
                      <span className="result-value">{testResults.latency.australia}</span>
                    </div>
                  </div>
                </div>
                
                <div className="result-item">
                  <span className="result-label">Throughput:</span>
                  <span className="result-value">{testResults.throughput}</span>
                </div>
                
                <div className="result-section">
                  <h5>Validations</h5>
                  <div className="result-grid">
                    <div className="result-item">
                      <span className="result-label">SSL Certificate:</span>
                      <span className="result-value">{testResults.sslValid ? '✅ Valid' : '❌ Invalid'}</span>
                    </div>
                    <div className="result-item">
                      <span className="result-label">Security Headers:</span>
                      <span className="result-value">{testResults.headerValidation ? '✅ Valid' : '❌ Invalid'}</span>
                    </div>
                    <div className="result-item">
                      <span className="result-label">CORS Configuration:</span>
                      <span className="result-value">{testResults.corsValidation ? '✅ Valid' : '❌ Invalid'}</span>
                    </div>
                    <div className="result-item">
                      <span className="result-label">Compression:</span>
                      <span className="result-value">{testResults.compressionWorking ? '✅ Working' : '❌ Not Working'}</span>
                    </div>
                  </div>
                </div>
              </>
            ) : (
              <div className="error-message">
                <FaExclamationTriangle /> {testResults.error}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="cdn-configuration">
      <div className="cdn-header">
        <h2><FaGlobe /> CDN Configuration</h2>
        <button 
          className="save-button"
          onClick={handleSaveSettings}
          disabled={saving}
        >
          <FaSave /> {saving ? 'Saving...' : 'Save Settings'}
        </button>
      </div>
      
      <div className="cdn-tabs">
        <button 
          className={activeTab === 'general' ? 'active' : ''}
          onClick={() => setActiveTab('general')}
        >
          <FaRocket /> General
        </button>
        <button 
          className={activeTab === 'security' ? 'active' : ''}
          onClick={() => setActiveTab('security')}
        >
          <FaShieldAlt /> Security
        </button>
        <button 
          className={activeTab === 'analytics' ? 'active' : ''}
          onClick={() => setActiveTab('analytics')}
        >
          <FaChartLine /> Analytics & Testing
        </button>
      </div>
      
      <div className="cdn-content">
        {activeTab === 'general' && renderGeneralTab()}
        {activeTab === 'security' && renderSecurityTab()}
        {activeTab === 'analytics' && renderAnalyticsTab()}
      </div>
    </div>
  );
};

CDNConfiguration.propTypes = {
  organizationId: PropTypes.string
};

CDNConfiguration.defaultProps = {
  organizationId: null
};

export default CDNConfiguration;
