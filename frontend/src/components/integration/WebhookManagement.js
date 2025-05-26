import React, {useState, useEffect, useCallback} from 'react';
import { FaPlus, FaEdit, FaTrash, FaPlay, FaPause, FaHistory, FaCode, FaExclamationTriangle, FaCheck, FaFilter } from 'react-icons/fa';
import './WebhookManagement.css';

const WebhookManagement = () => {
  const [webhooks, setWebhooks] = useState([]);
  const [webhookEvents, setWebhookEvents] = useState([]);
  const [eventDeliveries, setEventDeliveries] = useState([]);
  const [activeTab, setActiveTab] = useState('webhooks');
  const [editingWebhook, setEditingWebhook] = useState(null);
  const [showWebhookForm, setShowWebhookForm] = useState(false);
  const [showEventDetails, setShowEventDetails] = useState(null);
  const [filterStatus, setFilterStatus] = useState('all');
  
  // Fetch webhooks, events, and deliveries
  useEffect(() => {
    // Mock data - would be replaced with API calls
    const mockWebhooks = [
      {
        id: 1,
        name: 'Course Creation Notification',
        url: 'https://example.com/webhooks/course-created',
        events: ['course.created', 'course.updated'],
        status: 'active',
        created: '2025-01-15T10:30:00',
        lastTriggered: '2025-05-22T14:45:00',
        secretKey: 'whsec_8f7e6d5c4b3a2f1e0d9c8b7a',
        successRate: 98.5
      },
      {
        id: 2,
        name: 'User Enrollment Webhook',
        url: 'https://partner-app.com/api/enrollment-hook',
        events: ['enrollment.created', 'enrollment.cancelled'],
        status: 'active',
        created: '2025-02-10T09:15:00',
        lastTriggered: '2025-05-21T11:20:00',
        secretKey: 'whsec_3a2b1c4d5e6f7g8h9i0j',
        successRate: 100
      },
      {
        id: 3,
        name: 'Payment Processing',
        url: 'https://payment-processor.com/webhook',
        events: ['payment.succeeded', 'payment.failed', 'payment.refunded'],
        status: 'inactive',
        created: '2025-03-05T14:20:00',
        lastTriggered: '2025-04-15T16:30:00',
        secretKey: 'whsec_9i8h7g6f5e4d3c2b1a',
        successRate: 75.2
      }
    ];
    
    const mockWebhookEvents = [
      {
        id: 'course.created',
        name: 'Course Created',
        description: 'Triggered when a new course is created',
        category: 'Course',
        payloadExample: {
          id: 'course_123',
          title: 'Introduction to Web Development',
          instructor: 'user_456',
          created_at: '2025-05-22T14:45:00Z'
        }
      },
      {
        id: 'course.updated',
        name: 'Course Updated',
        description: 'Triggered when a course is updated',
        category: 'Course',
        payloadExample: {
          id: 'course_123',
          title: 'Introduction to Web Development',
          instructor: 'user_456',
          updated_at: '2025-05-22T15:30:00Z',
          changes: ['title', 'description']
        }
      },
      {
        id: 'enrollment.created',
        name: 'Enrollment Created',
        description: 'Triggered when a user enrolls in a course',
        category: 'Enrollment',
        payloadExample: {
          id: 'enrollment_789',
          user_id: 'user_101',
          course_id: 'course_123',
          enrolled_at: '2025-05-21T11:20:00Z',
          payment_id: 'payment_456'
        }
      },
      {
        id: 'enrollment.cancelled',
        name: 'Enrollment Cancelled',
        description: 'Triggered when a user cancels their enrollment',
        category: 'Enrollment',
        payloadExample: {
          id: 'enrollment_789',
          user_id: 'user_101',
          course_id: 'course_123',
          cancelled_at: '2025-05-22T09:15:00Z',
          reason: 'user_requested'
        }
      },
      {
        id: 'payment.succeeded',
        name: 'Payment Succeeded',
        description: 'Triggered when a payment is successfully processed',
        category: 'Payment',
        payloadExample: {
          id: 'payment_456',
          user_id: 'user_101',
          amount: 99.99,
          currency: 'USD',
          status: 'succeeded',
          payment_method: 'card',
          created_at: '2025-05-21T11:18:00Z'
        }
      },
      {
        id: 'payment.failed',
        name: 'Payment Failed',
        description: 'Triggered when a payment fails',
        category: 'Payment',
        payloadExample: {
          id: 'payment_457',
          user_id: 'user_102',
          amount: 149.99,
          currency: 'USD',
          status: 'failed',
          payment_method: 'card',
          error: 'card_declined',
          created_at: '2025-05-21T12:30:00Z'
        }
      },
      {
        id: 'payment.refunded',
        name: 'Payment Refunded',
        description: 'Triggered when a payment is refunded',
        category: 'Payment',
        payloadExample: {
          id: 'payment_458',
          user_id: 'user_103',
          amount: 199.99,
          refund_amount: 199.99,
          currency: 'USD',
          status: 'refunded',
          refund_reason: 'customer_requested',
          refunded_at: '2025-05-22T10:45:00Z'
        }
      }
    ];
    
    const mockEventDeliveries = [
      {
        id: 'evt_del_1',
        webhookId: 1,
        webhookName: 'Course Creation Notification',
        eventType: 'course.created',
        status: 'success',
        timestamp: '2025-05-22T14:45:00',
        responseStatus: 200,
        responseTime: 187, // ms
        requestPayload: {
          id: 'course_456',
          title: 'Advanced JavaScript Techniques',
          instructor: 'user_789',
          created_at: '2025-05-22T14:44:30Z'
        },
        responseBody: '{"status":"received","message":"Webhook processed successfully"}'
      },
      {
        id: 'evt_del_2',
        webhookId: 2,
        webhookName: 'User Enrollment Webhook',
        eventType: 'enrollment.created',
        status: 'success',
        timestamp: '2025-05-21T11:20:00',
        responseStatus: 200,
        responseTime: 156, // ms
        requestPayload: {
          id: 'enrollment_321',
          user_id: 'user_456',
          course_id: 'course_789',
          enrolled_at: '2025-05-21T11:19:30Z',
          payment_id: 'payment_123'
        },
        responseBody: '{"success":true}'
      },
      {
        id: 'evt_del_3',
        webhookId: 3,
        webhookName: 'Payment Processing',
        eventType: 'payment.failed',
        status: 'failed',
        timestamp: '2025-04-15T16:30:00',
        responseStatus: 500,
        responseTime: 2543, // ms
        requestPayload: {
          id: 'payment_789',
          user_id: 'user_321',
          amount: 299.99,
          currency: 'USD',
          status: 'failed',
          payment_method: 'card',
          error: 'insufficient_funds',
          created_at: '2025-04-15T16:29:30Z'
        },
        responseBody: '{"error":"Internal Server Error"}'
      },
      {
        id: 'evt_del_4',
        webhookId: 1,
        webhookName: 'Course Creation Notification',
        eventType: 'course.updated',
        status: 'success',
        timestamp: '2025-05-20T09:15:00',
        responseStatus: 200,
        responseTime: 203, // ms
        requestPayload: {
          id: 'course_456',
          title: 'Advanced JavaScript Techniques and Patterns',
          instructor: 'user_789',
          updated_at: '2025-05-20T09:14:30Z',
          changes: ['title']
        },
        responseBody: '{"status":"received","message":"Update processed"}'
      },
      {
        id: 'evt_del_5',
        webhookId: 2,
        webhookName: 'User Enrollment Webhook',
        eventType: 'enrollment.cancelled',
        status: 'failed',
        timestamp: '2025-05-19T14:30:00',
        responseStatus: 404,
        responseTime: 543, // ms
        requestPayload: {
          id: 'enrollment_322',
          user_id: 'user_457',
          course_id: 'course_790',
          cancelled_at: '2025-05-19T14:29:30Z',
          reason: 'course_full'
        },
        responseBody: '{"error":"Endpoint not found"}'
      }
    ];
    
    setWebhooks(mockWebhooks);
    setWebhookEvents(mockWebhookEvents);
    setEventDeliveries(mockEventDeliveries);
  }, []);
  
  // Format date
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };
  
  // Handle webhook form submission
  const handleWebhookSubmit = (e) => {
    e.preventDefault();
    // Logic to save webhook
    setShowWebhookForm(false);
    setEditingWebhook(null);
  };
  
  // Filter event deliveries based on status
  const filteredDeliveries = eventDeliveries.filter(delivery => {
    if (filterStatus === 'all') return true;
    return delivery.status === filterStatus;
  });
  
  // Get event categories
  const eventCategories = [...new Set(webhookEvents.map(event => event.category))];
  
  // Format JSON for display
  const formatJSON = (json) => {
    return JSON.stringify(json, null, 2);
  };
  
  return (
    <div className="webhook-management">
      <div className="webhook-management-header">
        <h2>Webhook Management</h2>
        <div className="tab-navigation">
          <button 
            className={activeTab === 'webhooks' ? 'active' : ''} 
            onClick={() => setActiveTab('webhooks')}
          >
            <FaCode /> Webhooks
          </button>
          <button 
            className={activeTab === 'events' ? 'active' : ''} 
            onClick={() => setActiveTab('events')}
          >
            <FaFilter /> Event Types
          </button>
          <button 
            className={activeTab === 'deliveries' ? 'active' : ''} 
            onClick={() => setActiveTab('deliveries')}
          >
            <FaHistory /> Event Deliveries
          </button>
        </div>
      </div>
      
      <div className="webhook-management-content">
        {/* Webhooks Tab */}
        {activeTab === 'webhooks' && (
          <div className="webhooks-tab">
            <div className="actions-bar">
              <button className="add-button" onClick={() => {
                setEditingWebhook(null);
                setShowWebhookForm(true);
              }}>
                <FaPlus /> Create Webhook
              </button>
            </div>
            
            {showWebhookForm && (
              <div className="modal-overlay">
                <div className="modal-content">
                  <h3>{editingWebhook ? 'Edit Webhook' : 'Create New Webhook'}</h3>
                  <form onSubmit={handleWebhookSubmit}>
                    <div className="form-group">
                      <label>Webhook Name</label>
                      <input 
                        type="text" 
                        defaultValue={editingWebhook?.name || ''} 
                        placeholder="e.g., Course Creation Notification" 
                        required 
                      />
                    </div>
                    
                    <div className="form-group">
                      <label>Destination URL</label>
                      <input 
                        type="url" 
                        defaultValue={editingWebhook?.url || ''} 
                        placeholder="https://example.com/webhooks/endpoint" 
                        required 
                      />
                      <div className="help-text">
                        The URL that will receive webhook event payloads
                      </div>
                    </div>
                    
                    <div className="form-group">
                      <label>Events to Subscribe</label>
                      {eventCategories.map(category => (
                        <div key={category} className="event-category">
                          <h4>{category} Events</h4>
                          <div className="checkbox-group">
                            {webhookEvents
                              .filter(event => event.category === category)
                              .map(event => (
                                <div key={event.id} className="checkbox">
                                  <input 
                                    type="checkbox"
                                    id={`event-${event.id}`}
                                    defaultChecked={
                                      editingWebhook?.events.includes(event.id) || false
                                    }
                                  />
                                  <label htmlFor={`event-${event.id}`} title={event.description}>
                                    {event.name}
                                  </label>
                                </div>
                              ))}
                          </div>
                        </div>
                      ))}
                    </div>
                    
                    <div className="form-group">
                      <label>Secret Key</label>
                      <div className="secret-key-input">
                        <input 
                          type="text" 
                          defaultValue={editingWebhook?.secretKey || 'whsec_' + Math.random().toString(36).substring(2, 15)} 
                          readOnly 
                        />
                        <button type="button" className="regenerate-button">
                          Regenerate
                        </button>
                      </div>
                      <div className="help-text">
                        Used to verify that requests are coming from our platform
                      </div>
                    </div>
                    
                    <div className="form-group checkbox">
                      <input 
                        type="checkbox"
                        id="active-status"
                        defaultChecked={editingWebhook ? editingWebhook.status === 'active' : true}
                      />
                      <label htmlFor="active-status">Webhook Active</label>
                    </div>
                    
                    <div className="form-actions">
                      <button type="button" onClick={() => setShowWebhookForm(false)}>
                        Cancel
                      </button>
                      <button type="submit" className="primary">
                        {editingWebhook ? 'Update Webhook' : 'Create Webhook'}
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}
            
            <div className="webhooks-list">
              {webhooks.map(webhook => (
                <div key={webhook.id} className={`webhook-card ${webhook.status}`}>
                  <div className="webhook-header">
                    <div className="webhook-name">
                      <h3>{webhook.name}</h3>
                      <span className={`status-badge ${webhook.status}`}>
                        {webhook.status}
                      </span>
                    </div>
                    <div className="webhook-actions">
                      <button 
                        className="icon-button" 
                        title="Edit webhook"
                        onClick={() => {
                          setEditingWebhook(webhook);
                          setShowWebhookForm(true);
                        }}
                      >
                        <FaEdit />
                      </button>
                      <button 
                        className="icon-button" 
                        title={webhook.status === 'active' ? 'Deactivate' : 'Activate'}
                      >
                        {webhook.status === 'active' ? <FaPause /> : <FaPlay />}
                      </button>
                      <button className="icon-button danger" title="Delete webhook">
                        <FaTrash />
                      </button>
                    </div>
                  </div>
                  
                  <div className="webhook-content">
                    <div className="webhook-url">
                      <span className="url-label">URL:</span>
                      <code>{webhook.url}</code>
                      <button className="copy-button">Copy</button>
                    </div>
                    
                    <div className="webhook-details">
                      <div className="detail-item">
                        <span className="detail-label">Created:</span>
                        <span className="detail-value">{formatDate(webhook.created)}</span>
                      </div>
                      <div className="detail-item">
                        <span className="detail-label">Last Triggered:</span>
                        <span className="detail-value">{formatDate(webhook.lastTriggered)}</span>
                      </div>
                      <div className="detail-item">
                        <span className="detail-label">Success Rate:</span>
                        <span className="detail-value">
                          <span className={`success-rate ${webhook.successRate > 90 ? 'good' : webhook.successRate > 75 ? 'warning' : 'bad'}`}>
                            {webhook.successRate}%
                          </span>
                        </span>
                      </div>
                      <div className="detail-item">
                        <span className="detail-label">Secret Key:</span>
                        <span className="detail-value secret-key">
                          {webhook.secretKey.substring(0, 8)}••••••••••••
                          <button className="copy-button small">Copy</button>
                        </span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="webhook-events">
                    <h4>Subscribed Events</h4>
                    <div className="event-tags">
                      {webhook.events.map(eventId => {
                        const event = webhookEvents.find(e => e.id === eventId);
                        return (
                          <span key={eventId} className={`event-tag ${event?.category.toLowerCase()}`}>
                            {event?.name || eventId}
                          </span>
                        );
                      })}
                    </div>
                  </div>
                  
                  <div className="webhook-actions-footer">
                    <button className="test-button">
                      Test Webhook
                    </button>
                    <button className="view-logs-button">
                      View Delivery Logs
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
        
        {/* Event Types Tab */}
        {activeTab === 'events' && (
          <div className="events-tab">
            <div className="events-description">
              <h3>Available Webhook Events</h3>
              <p>
                Subscribe to these events in your webhooks to receive real-time notifications when these actions occur in your account.
                Click on an event to view its payload structure.
              </p>
            </div>
            
            <div className="events-list">
              {eventCategories.map(category => (
                <div key={category} className="event-category-section">
                  <h3>{category} Events</h3>
                  <div className="event-cards">
                    {webhookEvents
                      .filter(event => event.category === category)
                      .map(event => (
                        <div 
                          key={event.id} 
                          className={`event-card ${showEventDetails === event.id ? 'expanded' : ''}`}
                          onClick={() => setShowEventDetails(showEventDetails === event.id ? null : event.id)}
                        >
                          <div className="event-header">
                            <h4>{event.name}</h4>
                            <span className="event-id">{event.id}</span>
                          </div>
                          <p className="event-description">{event.description}</p>
                          
                          {showEventDetails === event.id && (
                            <div className="event-details">
                              <h5>Example Payload</h5>
                              <pre className="json-preview">
                                {formatJSON(event.payloadExample)}
                              </pre>
                            </div>
                          )}
                        </div>
                      ))}
                  </div>
                </div>
              ))}
            </div>
            
            <div className="events-docs">
              <h3>Using Webhook Events</h3>
              <p>
                When an event occurs, we'll send an HTTP POST request to your webhook's URL with a JSON payload.
                The payload will contain information about the event, including the event type and relevant data.
              </p>
              
              <h4>Verifying Webhook Signatures</h4>
              <p>
                To ensure the webhook request came from our platform, you should verify the signature included in each request.
                We include a <code>X-Webhook-Signature</code> header with each request, which is a HMAC SHA-256 signature of the request body using your webhook's secret key.
              </p>
              
              <div className="code-block">
                <h5>Example Verification (Node.js)</h5>
                <pre>
                  <code>
{`const crypto = require('crypto');

function verifyWebhookSignature(payload, signature, secret) {
  const hmac = crypto.createHmac('sha256', secret);
  const calculatedSignature = hmac.update(payload).digest('hex');
  return crypto.timingSafeEqual(
    Buffer.from(calculatedSignature, 'hex'),
    Buffer.from(signature, 'hex')
  );
}`}
                  </code>
                </pre>
              </div>
            </div>
          </div>
        )}
        
        {/* Event Deliveries Tab */}
        {activeTab === 'deliveries' && (
          <div className="deliveries-tab">
            <div className="actions-bar">
              <div className="filter-controls">
                <label>Filter by status:</label>
                <select 
                  value={filterStatus} 
                  onChange={(e) => setFilterStatus(e.target.value)}
                >
                  <option value="all">All Statuses</option>
                  <option value="success">Success</option>
                  <option value="failed">Failed</option>
                </select>
              </div>
            </div>
            
            <div className="deliveries-list">
              <table>
                <thead>
                  <tr>
                    <th>Timestamp</th>
                    <th>Webhook</th>
                    <th>Event Type</th>
                    <th>Status</th>
                    <th>Response</th>
                    <th>Response Time</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredDeliveries.map(delivery => (
                    <tr key={delivery.id}>
                      <td>{formatDate(delivery.timestamp)}</td>
                      <td>{delivery.webhookName}</td>
                      <td>
                        <span className="event-type">
                          {delivery.eventType}
                        </span>
                      </td>
                      <td>
                        <span className={`status-badge ${delivery.status}`}>
                          {delivery.status === 'success' ? (
                            <><FaCheck /> Success</>
                          ) : (
                            <><FaExclamationTriangle /> Failed</>
                          )}
                        </span>
                      </td>
                      <td>
                        <span className={`status-code ${delivery.responseStatus >= 200 && delivery.responseStatus < 300 ? 'success' : 'error'}`}>
                          {delivery.responseStatus}
                        </span>
                      </td>
                      <td>{delivery.responseTime} ms</td>
                      <td className="actions">
                        <button className="icon-button" title="View details">
                          <FaCode />
                        </button>
                        <button className="icon-button" title="Retry delivery">
                          <FaPlay />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            
            <div className="delivery-details-preview">
              <h3>Event Delivery Details</h3>
              <p className="help-text">
                Select an event delivery to view its details, including request payload and response.
              </p>
              
              <div className="details-placeholder">
                <FaCode className="placeholder-icon" />
                <p>No event delivery selected</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default WebhookManagement;
