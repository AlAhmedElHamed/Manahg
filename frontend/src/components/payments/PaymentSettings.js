import React, {useState, useEffect, useCallback} from 'react';
import api from '../../utils/api';
import './PaymentSettings.css';

const PaymentSettings = () => {
  const [activeGateway, setActiveGateway] = useState('stripe');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [testingConnection, setTestingConnection] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  
  // Stripe settings
  const [stripeSettings, setStripeSettings] = useState({
    enabled: false,
    liveMode: false,
    publishableKey: '',
    secretKey: '',
    webhookSecret: ''
  });
  
  // PayPal settings
  const [paypalSettings, setPaypalSettings] = useState({
    enabled: false,
    liveMode: false,
    clientId: '',
    clientSecret: '',
    webhookId: ''
  });
  
  // Fawry settings
  const [fawrySettings, setFawrySettings] = useState({
    enabled: false,
    liveMode: false,
    merchantCode: '',
    securityKey: '',
    callbackUrl: ''
  });
  
  // Paymob settings
  const [paymobSettings, setPaymobSettings] = useState({
    enabled: false,
    liveMode: false,
    apiKey: '',
    integrationId: '',
    iframeId: '',
    hmacSecret: ''
  });

  
const fetchSettings = useCallback(async () => {
    try {
      // Use mock data instead of API calls
      console.log('Using mock payment settings data');
      
      // Mock Stripe settings
      setStripeSettings({
        enabled: true,
        liveMode: false,
        publishableKey: 'pk_test_mockStripePublishableKey',
        secretKey: 'sk_test_mockStripeSecretKey',
        webhookSecret: 'whsec_mockStripeWebhookSecret'
      });
      
      // Mock PayPal settings
      setPaypalSettings({
        enabled: true,
        liveMode: false,
        clientId: 'mock_paypal_client_id',
        clientSecret: 'mock_paypal_client_secret',
        webhookId: 'mock_paypal_webhook_id'
      });
      
      // Mock Fawry settings
      setFawrySettings({
        enabled: false,
        liveMode: false,
        merchantCode: 'mock_fawry_merchant_code',
        securityKey: 'mock_fawry_security_key',
        callbackUrl: 'https://example.com/fawry/callback'
      });
      
      // Mock Paymob settings
      setPaymobSettings({
        enabled: false,
        liveMode: false,
        apiKey: 'mock_paymob_api_key',
        integrationId: 'mock_paymob_integration_id',
        iframeId: 'mock_paymob_iframe_id',
        hmacSecret: 'mock_paymob_hmac_secret'
      });
    } catch (err) {
      setError('Failed to load payment settings');
    } finally {
      setLoading(false);
    }
  }, []);
  
  useEffect(() => {
    fetchSettings();
  }, [fetchSettings]);

  const handleStripeChange = (e) => {
    const { name, value, type, checked } = e.target;
    setStripeSettings({
      ...stripeSettings,
      [name]: type === 'checkbox' ? checked : value
    });
  };

  const handlePaypalChange = (e) => {
    const { name, value, type, checked } = e.target;
    setPaypalSettings({
      ...paypalSettings,
      [name]: type === 'checkbox' ? checked : value
    });
  };
  
  const handleFawryChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFawrySettings({
      ...fawrySettings,
      [name]: type === 'checkbox' ? checked : value
    });
  };
  
  const handlePaymobChange = (e) => {
    const { name, value, type, checked } = e.target;
    setPaymobSettings({
      ...paymobSettings,
      [name]: type === 'checkbox' ? checked : value
    });
  };

  const saveSettings = async () => {
    try {
      setSaving(true);
      setError(null);
      setSuccess(null);
      
      // Simulate API call with a timeout
      console.log('Saving mock payment settings');
      
      // Mock saving settings based on active gateway
      await new Promise(resolve => setTimeout(resolve, 800));
      
      // Log the settings that would be saved
      if (activeGateway === 'stripe') {
        console.log('Mock saving Stripe settings:', stripeSettings);
      } else if (activeGateway === 'paypal') {
        console.log('Mock saving PayPal settings:', paypalSettings);
      } else if (activeGateway === 'fawry') {
        console.log('Mock saving Fawry settings:', fawrySettings);
      } else if (activeGateway === 'paymob') {
        console.log('Mock saving Paymob settings:', paymobSettings);
      }
      
      setSuccess('Payment settings saved successfully');
      setSaving(false);
    } catch (err) {
      setError('Failed to save payment settings');
      setSaving(false);
    }
  };

  const testConnection = async () => {
    try {
      setTestingConnection(true);
      setError(null);
      setSuccess(null);
      
      // Simulate API call with a timeout
      console.log('Testing mock payment gateway connection');
      
      // Mock testing connection based on active gateway
      await new Promise(resolve => setTimeout(resolve, 1200));
      
      // Log the test attempt
      if (activeGateway === 'stripe') {
        console.log('Mock testing Stripe connection with:', stripeSettings.publishableKey);
        
        // Simulate success for enabled gateways, failure for disabled ones
        if (!stripeSettings.enabled) {
          throw new Error('Gateway is disabled');
        }
      } else if (activeGateway === 'paypal') {
        console.log('Mock testing PayPal connection with:', paypalSettings.clientId);
        
        if (!paypalSettings.enabled) {
          throw new Error('Gateway is disabled');
        }
      } else if (activeGateway === 'fawry') {
        console.log('Mock testing Fawry connection with:', fawrySettings.merchantCode);
        
        if (!fawrySettings.enabled) {
          throw new Error('Gateway is disabled');
        }
      } else if (activeGateway === 'paymob') {
        console.log('Mock testing Paymob connection with:', paymobSettings.apiKey);
        
        if (!paymobSettings.enabled) {
          throw new Error('Gateway is disabled');
        }
      }
      
      setSuccess('Connection test successful');
      setTestingConnection(false);
    } catch (err) {
      setError(err.message || 'Connection test failed');
      setTestingConnection(false);
    }
  };

  if (loading) {
    return (
      <div className="payment-settings-loading">
        <div className="spinner-border" role="status">
          <span className="sr-only">Loading...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="payment-settings">
      <div className="gateway-tabs">
        <button 
          className={`gateway-tab ${activeGateway === 'stripe' ? 'active' : ''}`}
          onClick={() => setActiveGateway('stripe')}
        >
          <i className="fab fa-stripe-s"></i>
          <span>Stripe</span>
        </button>
        <button 
          className={`gateway-tab ${activeGateway === 'paypal' ? 'active' : ''}`}
          onClick={() => setActiveGateway('paypal')}
        >
          <i className="fab fa-paypal"></i>
          <span>PayPal</span>
        </button>
        <button 
          className={`gateway-tab ${activeGateway === 'fawry' ? 'active' : ''}`}
          onClick={() => setActiveGateway('fawry')}
        >
          <i className="fas fa-money-bill-wave"></i>
          <span>Fawry</span>
        </button>
        <button 
          className={`gateway-tab ${activeGateway === 'paymob' ? 'active' : ''}`}
          onClick={() => setActiveGateway('paymob')}
        >
          <i className="fas fa-credit-card"></i>
          <span>Paymob</span>
        </button>
      </div>
      
      {error && (
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
      )}
      
      {success && (
        <div className="alert alert-success" role="alert">
          {success}
        </div>
      )}
      
      <div className="gateway-settings">
        {activeGateway === 'stripe' && (
          <div className="stripe-settings">
            <div className="form-group form-check">
              <input
                type="checkbox"
                className="form-check-input"
                id="stripeEnabled"
                name="enabled"
                checked={stripeSettings.enabled}
                onChange={handleStripeChange}
              />
              <label className="form-check-label" htmlFor="stripeEnabled">
                Enable Stripe
              </label>
            </div>
            
            <div className="form-group form-check">
              <input
                type="checkbox"
                className="form-check-input"
                id="stripeLiveMode"
                name="liveMode"
                checked={stripeSettings.liveMode}
                onChange={handleStripeChange}
              />
              <label className="form-check-label" htmlFor="stripeLiveMode">
                Live Mode
              </label>
              <small className="form-text text-muted">
                When disabled, transactions will use Stripe's test environment.
              </small>
            </div>
            
            <div className="form-group">
              <label htmlFor="stripePublishableKey">Publishable Key</label>
              <input
                type="text"
                className="form-control"
                id="stripePublishableKey"
                name="publishableKey"
                value={stripeSettings.publishableKey}
                onChange={handleStripeChange}
                placeholder="pk_test_..."
              />
            </div>
            
            <div className="form-group">
              <label htmlFor="stripeSecretKey">Secret Key</label>
              <input
                type="password"
                className="form-control"
                id="stripeSecretKey"
                name="secretKey"
                value={stripeSettings.secretKey}
                onChange={handleStripeChange}
                placeholder="sk_test_..."
              />
            </div>
            
            <div className="form-group">
              <label htmlFor="stripeWebhookSecret">Webhook Secret</label>
              <input
                type="password"
                className="form-control"
                id="stripeWebhookSecret"
                name="webhookSecret"
                value={stripeSettings.webhookSecret}
                onChange={handleStripeChange}
                placeholder="whsec_..."
              />
            </div>
            
            <div className="webhook-url">
              <label>Webhook URL</label>
              <div className="url-display">
                <code>https://yourdomain.com/api/webhooks/stripe</code>
                <button 
                  className="btn btn-sm btn-outline-secondary"
                  onClick={() => navigator.clipboard.writeText('https://yourdomain.com/api/webhooks/stripe')}
                >
                  <i className="fas fa-copy"></i>
                </button>
              </div>
              <small className="form-text text-muted">
                Add this URL to your Stripe dashboard in the Webhooks section.
              </small>
            </div>
          </div>
        )}
        
        {activeGateway === 'paypal' && (
          <div className="paypal-settings">
            <div className="form-group form-check">
              <input
                type="checkbox"
                className="form-check-input"
                id="paypalEnabled"
                name="enabled"
                checked={paypalSettings.enabled}
                onChange={handlePaypalChange}
              />
              <label className="form-check-label" htmlFor="paypalEnabled">
                Enable PayPal
              </label>
            </div>
            
            <div className="form-group form-check">
              <input
                type="checkbox"
                className="form-check-input"
                id="paypalLiveMode"
                name="liveMode"
                checked={paypalSettings.liveMode}
                onChange={handlePaypalChange}
              />
              <label className="form-check-label" htmlFor="paypalLiveMode">
                Live Mode
              </label>
              <small className="form-text text-muted">
                When disabled, transactions will use PayPal's sandbox environment.
              </small>
            </div>
            
            <div className="form-group">
              <label htmlFor="paypalClientId">Client ID</label>
              <input
                type="text"
                className="form-control"
                id="paypalClientId"
                name="clientId"
                value={paypalSettings.clientId}
                onChange={handlePaypalChange}
                placeholder="Client ID from PayPal Developer Dashboard"
              />
            </div>
            
            <div className="form-group">
              <label htmlFor="paypalClientSecret">Client Secret</label>
              <input
                type="password"
                className="form-control"
                id="paypalClientSecret"
                name="clientSecret"
                value={paypalSettings.clientSecret}
                onChange={handlePaypalChange}
                placeholder="Client Secret from PayPal Developer Dashboard"
              />
            </div>
            
            <div className="form-group">
              <label htmlFor="paypalWebhookId">Webhook ID</label>
              <input
                type="text"
                className="form-control"
                id="paypalWebhookId"
                name="webhookId"
                value={paypalSettings.webhookId}
                onChange={handlePaypalChange}
                placeholder="Webhook ID from PayPal Developer Dashboard"
              />
            </div>
            
            <div className="webhook-url">
              <label>Webhook URL</label>
              <div className="url-display">
                <code>https://yourdomain.com/api/webhooks/paypal</code>
                <button 
                  className="btn btn-sm btn-outline-secondary"
                  onClick={() => navigator.clipboard.writeText('https://yourdomain.com/api/webhooks/paypal')}
                >
                  <i className="fas fa-copy"></i>
                </button>
              </div>
              <small className="form-text text-muted">
                Add this URL to your PayPal Developer Dashboard in the Webhooks section.
              </small>
            </div>
          </div>
        )}
        
        {activeGateway === 'fawry' && (
          <div className="fawry-settings">
            <div className="form-group form-check">
              <input
                type="checkbox"
                className="form-check-input"
                id="fawryEnabled"
                name="enabled"
                checked={fawrySettings.enabled}
                onChange={handleFawryChange}
              />
              <label className="form-check-label" htmlFor="fawryEnabled">
                Enable Fawry
              </label>
            </div>
            
            <div className="form-group form-check">
              <input
                type="checkbox"
                className="form-check-input"
                id="fawryLiveMode"
                name="liveMode"
                checked={fawrySettings.liveMode}
                onChange={handleFawryChange}
              />
              <label className="form-check-label" htmlFor="fawryLiveMode">
                Live Mode
              </label>
              <small className="form-text text-muted">
                When disabled, transactions will use Fawry's staging environment.
              </small>
            </div>
            
            <div className="form-group">
              <label htmlFor="fawryMerchantCode">Merchant Code</label>
              <input
                type="text"
                className="form-control"
                id="fawryMerchantCode"
                name="merchantCode"
                value={fawrySettings.merchantCode}
                onChange={handleFawryChange}
                placeholder="Merchant Code from Fawry Business Portal"
              />
            </div>
            
            <div className="form-group">
              <label htmlFor="fawrySecurityKey">Security Key</label>
              <input
                type="password"
                className="form-control"
                id="fawrySecurityKey"
                name="securityKey"
                value={fawrySettings.securityKey}
                onChange={handleFawryChange}
                placeholder="Security Key from Fawry Business Portal"
              />
            </div>
            
            <div className="form-group">
              <label htmlFor="fawryCallbackUrl">Callback URL</label>
              <input
                type="text"
                className="form-control"
                id="fawryCallbackUrl"
                name="callbackUrl"
                value={fawrySettings.callbackUrl}
                onChange={handleFawryChange}
                placeholder="https://yourdomain.com/api/webhooks/fawry"
              />
              <small className="form-text text-muted">
                This URL will receive payment notifications from Fawry.
              </small>
            </div>
          </div>
        )}
        
        {activeGateway === 'paymob' && (
          <div className="paymob-settings">
            <div className="form-group form-check">
              <input
                type="checkbox"
                className="form-check-input"
                id="paymobEnabled"
                name="enabled"
                checked={paymobSettings.enabled}
                onChange={handlePaymobChange}
              />
              <label className="form-check-label" htmlFor="paymobEnabled">
                Enable Paymob
              </label>
            </div>
            
            <div className="form-group form-check">
              <input
                type="checkbox"
                className="form-check-input"
                id="paymobLiveMode"
                name="liveMode"
                checked={paymobSettings.liveMode}
                onChange={handlePaymobChange}
              />
              <label className="form-check-label" htmlFor="paymobLiveMode">
                Live Mode
              </label>
              <small className="form-text text-muted">
                When disabled, transactions will use Paymob's test environment.
              </small>
            </div>
            
            <div className="form-group">
              <label htmlFor="paymobApiKey">API Key</label>
              <input
                type="text"
                className="form-control"
                id="paymobApiKey"
                name="apiKey"
                value={paymobSettings.apiKey}
                onChange={handlePaymobChange}
                placeholder="API Key from Paymob Dashboard"
              />
            </div>
            
            <div className="form-group">
              <label htmlFor="paymobIntegrationId">Integration ID</label>
              <input
                type="text"
                className="form-control"
                id="paymobIntegrationId"
                name="integrationId"
                value={paymobSettings.integrationId}
                onChange={handlePaymobChange}
                placeholder="Integration ID from Paymob Dashboard"
              />
            </div>
            
            <div className="form-group">
              <label htmlFor="paymobIframeId">Iframe ID</label>
              <input
                type="text"
                className="form-control"
                id="paymobIframeId"
                name="iframeId"
                value={paymobSettings.iframeId}
                onChange={handlePaymobChange}
                placeholder="Iframe ID from Paymob Dashboard"
              />
            </div>
            
            <div className="form-group">
              <label htmlFor="paymobHmacSecret">HMAC Secret</label>
              <input
                type="password"
                className="form-control"
                id="paymobHmacSecret"
                name="hmacSecret"
                value={paymobSettings.hmacSecret}
                onChange={handlePaymobChange}
                placeholder="HMAC Secret from Paymob Dashboard"
              />
              <small className="form-text text-muted">
                Used to verify webhook requests from Paymob.
              </small>
            </div>
            
            <div className="webhook-url">
              <label>Transaction Processed Callback URL</label>
              <div className="url-display">
                <code>https://yourdomain.com/api/webhooks/paymob</code>
                <button 
                  className="btn btn-sm btn-outline-secondary"
                  onClick={() => navigator.clipboard.writeText('https://yourdomain.com/api/webhooks/paymob')}
                >
                  <i className="fas fa-copy"></i>
                </button>
              </div>
              <small className="form-text text-muted">
                Add this URL to your Paymob Dashboard in the Integration settings.
              </small>
            </div>
          </div>
        )}
        
        <div className="settings-actions">
          <button 
            className="btn btn-outline-secondary"
            onClick={testConnection}
            disabled={testingConnection || saving}
          >
            {testingConnection ? 'Testing...' : 'Test Connection'}
          </button>
          <button 
            className="btn btn-primary"
            onClick={saveSettings}
            disabled={testingConnection || saving}
          >
            {saving ? 'Saving...' : 'Save Settings'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default PaymentSettings;
