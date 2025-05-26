import React, {useState, useEffect, useCallback} from 'react';
import { FaDownload, FaSearch, FaFilter, FaEnvelope, FaFileInvoiceDollar, FaCreditCard, FaExclamationTriangle, FaCheck, FaEye, FaReceipt } from 'react-icons/fa';
import './BillingInvoiceManagement.css';

const BillingInvoiceManagement = () => {
  const [invoices, setInvoices] = useState([]);
  const [filteredInvoices, setFilteredInvoices] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [billingStats, setBillingStats] = useState({});
  const [activeTab, setActiveTab] = useState('invoices');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [selectedInvoice, setSelectedInvoice] = useState(null);
  const [showInvoiceModal, setShowInvoiceModal] = useState(false);
  
  // Fetch invoices, customers, and billing stats
  useEffect(() => {
    // Mock data - would be replaced with API calls
    const mockInvoices = [
      {
        id: 'INV-2025-0001',
        customerId: 1,
        amount: 149.99,
        status: 'paid',
        paymentMethod: 'credit_card',
        issueDate: '2025-05-01',
        dueDate: '2025-05-15',
        paidDate: '2025-05-03',
        items: [
          { id: 1, name: 'Advanced Web Development Course', quantity: 1, unitPrice: 149.99, total: 149.99 }
        ],
        notes: '',
        sentToCustomer: true
      },
      {
        id: 'INV-2025-0002',
        customerId: 2,
        amount: 229.98,
        status: 'paid',
        paymentMethod: 'paypal',
        issueDate: '2025-05-02',
        dueDate: '2025-05-16',
        paidDate: '2025-05-02',
        items: [
          { id: 1, name: 'Advanced Web Development Course', quantity: 1, unitPrice: 149.99, total: 149.99 },
          { id: 2, name: 'Web Development Toolkit', quantity: 1, unitPrice: 79.99, total: 79.99 }
        ],
        notes: '',
        sentToCustomer: true
      },
      {
        id: 'INV-2025-0003',
        customerId: 3,
        amount: 99.99,
        status: 'pending',
        paymentMethod: null,
        issueDate: '2025-05-05',
        dueDate: '2025-05-19',
        paidDate: null,
        items: [
          { id: 3, name: 'UI/UX Design Principles', quantity: 1, unitPrice: 99.99, total: 99.99 }
        ],
        notes: '',
        sentToCustomer: true
      },
      {
        id: 'INV-2025-0004',
        customerId: 4,
        amount: 349.97,
        status: 'overdue',
        paymentMethod: null,
        issueDate: '2025-04-15',
        dueDate: '2025-04-29',
        paidDate: null,
        items: [
          { id: 1, name: 'Advanced Web Development Course', quantity: 1, unitPrice: 149.99, total: 149.99 },
          { id: 4, name: 'Data Science Fundamentals', quantity: 1, unitPrice: 199.98, total: 199.98 }
        ],
        notes: 'Second reminder sent on 2025-05-10',
        sentToCustomer: true
      },
      {
        id: 'INV-2025-0005',
        customerId: 5,
        amount: 89.99,
        status: 'draft',
        paymentMethod: null,
        issueDate: '2025-05-10',
        dueDate: '2025-05-24',
        paidDate: null,
        items: [
          { id: 5, name: 'Mobile App Development', quantity: 1, unitPrice: 89.99, total: 89.99 }
        ],
        notes: '',
        sentToCustomer: false
      }
    ];
    
    const mockCustomers = [
      { id: 1, name: 'John Smith', email: 'john.smith@example.com', company: 'Acme Inc.', phone: '555-123-4567' },
      { id: 2, name: 'Sarah Johnson', email: 'sarah.j@example.com', company: '', phone: '555-234-5678' },
      { id: 3, name: 'Michael Brown', email: 'michael.b@example.com', company: 'Tech Solutions', phone: '555-345-6789' },
      { id: 4, name: 'Emily Davis', email: 'emily.d@example.com', company: '', phone: '555-456-7890' },
      { id: 5, name: 'Robert Wilson', email: 'robert.w@example.com', company: 'Wilson Enterprises', phone: '555-567-8901' }
    ];
    
    const mockBillingStats = {
      totalInvoiced: 919.92,
      totalPaid: 379.97,
      totalOverdue: 349.97,
      totalPending: 99.99,
      averageDaysToPayment: 1.5,
      paymentMethods: {
        creditCard: 149.99,
        paypal: 229.98,
        bankTransfer: 0,
        other: 0
      },
      invoicesByStatus: {
        paid: 2,
        pending: 1,
        overdue: 1,
        draft: 1
      },
      recentActivity: [
        { date: '2025-05-05', action: 'Invoice created', id: 'INV-2025-0003', amount: 99.99 },
        { date: '2025-05-03', action: 'Payment received', id: 'INV-2025-0001', amount: 149.99 },
        { date: '2025-05-02', action: 'Payment received', id: 'INV-2025-0002', amount: 229.98 },
        { date: '2025-05-02', action: 'Invoice created', id: 'INV-2025-0002', amount: 229.98 },
        { date: '2025-05-01', action: 'Invoice created', id: 'INV-2025-0001', amount: 149.99 }
      ]
    };
    
    setInvoices(mockInvoices);
    setFilteredInvoices(mockInvoices);
    setCustomers(mockCustomers);
    setBillingStats(mockBillingStats);
  }, []);
  
  // Filter invoices based on search term and status
  useEffect(() => {
    let filtered = [...invoices];
    
    if (searchTerm) {
      filtered = filtered.filter(invoice => 
        invoice.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
        getCustomerById(invoice.customerId)?.name.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    
    if (filterStatus !== 'all') {
      filtered = filtered.filter(invoice => invoice.status === filterStatus);
    }
    
    setFilteredInvoices(filtered);
  }, [searchTerm, filterStatus, invoices]);
  
  // Format currency
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2
    }).format(amount);
  };
  
  // Format date
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };
  
  // Get customer by ID
  const getCustomerById = (customerId) => {
    return customers.find(customer => customer.id === customerId);
  };
  
  // Get status badge class
  const getStatusBadgeClass = (status) => {
    switch (status) {
      case 'paid':
        return 'status-badge paid';
      case 'pending':
        return 'status-badge pending';
      case 'overdue':
        return 'status-badge overdue';
      case 'draft':
        return 'status-badge draft';
      default:
        return 'status-badge';
    }
  };
  
  // Get status icon
  const getStatusIcon = (status) => {
    switch (status) {
      case 'paid':
        return <FaCheck />;
      case 'pending':
        return <FaCreditCard />;
      case 'overdue':
        return <FaExclamationTriangle />;
      case 'draft':
        return <FaFileInvoiceDollar />;
      default:
        return null;
    }
  };
  
  // View invoice details
  const viewInvoiceDetails = (invoice) => {
    setSelectedInvoice(invoice);
    setShowInvoiceModal(true);
  };
  
  // Send invoice to customer
  const sendInvoice = (invoiceId) => {
    setInvoices(prevInvoices => 
      prevInvoices.map(invoice => 
        invoice.id === invoiceId 
          ? { ...invoice, sentToCustomer: true }
          : invoice
      )
    );
    // In a real app, this would make an API call to send the invoice
  };
  
  // Mark invoice as paid
  const markAsPaid = (invoiceId) => {
    setInvoices(prevInvoices => 
      prevInvoices.map(invoice => 
        invoice.id === invoiceId 
          ? { 
              ...invoice, 
              status: 'paid', 
              paidDate: new Date().toISOString().split('T')[0],
              paymentMethod: 'manual'
            }
          : invoice
      )
    );
    // In a real app, this would make an API call to update the invoice
  };
  
  // Invoices tab content
  const renderInvoicesTab = () => (
    <>
      <div className="filters-bar">
        <div className="search-box">
          <FaSearch />
          <input 
            type="text" 
            placeholder="Search invoices..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        
        <div className="filter-options">
          <div className="filter-select">
            <FaFilter />
            <select 
              value={filterStatus} 
              onChange={(e) => setFilterStatus(e.target.value)}
            >
              <option value="all">All Statuses</option>
              <option value="paid">Paid</option>
              <option value="pending">Pending</option>
              <option value="overdue">Overdue</option>
              <option value="draft">Draft</option>
            </select>
          </div>
        </div>
      </div>
      
      <div className="invoices-table-container">
        <table className="invoices-table">
          <thead>
            <tr>
              <th>Invoice #</th>
              <th>Customer</th>
              <th>Amount</th>
              <th>Issue Date</th>
              <th>Due Date</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredInvoices.map(invoice => {
              const customer = getCustomerById(invoice.customerId);
              return (
                <tr key={invoice.id}>
                  <td>{invoice.id}</td>
                  <td>{customer ? customer.name : 'Unknown'}</td>
                  <td>{formatCurrency(invoice.amount)}</td>
                  <td>{formatDate(invoice.issueDate)}</td>
                  <td>{formatDate(invoice.dueDate)}</td>
                  <td>
                    <span className={getStatusBadgeClass(invoice.status)}>
                      {getStatusIcon(invoice.status)} {invoice.status}
                    </span>
                  </td>
                  <td>
                    <div className="table-actions">
                      <button 
                        className="icon-button" 
                        title="View Invoice"
                        onClick={() => viewInvoiceDetails(invoice)}
                      >
                        <FaEye />
                      </button>
                      <button 
                        className="icon-button" 
                        title="Download Invoice"
                      >
                        <FaDownload />
                      </button>
                      {invoice.status === 'draft' && (
                        <button 
                          className="icon-button" 
                          title="Send to Customer"
                          onClick={() => sendInvoice(invoice.id)}
                        >
                          <FaEnvelope />
                        </button>
                      )}
                      {(invoice.status === 'pending' || invoice.status === 'overdue') && (
                        <button 
                          className="icon-button" 
                          title="Mark as Paid"
                          onClick={() => markAsPaid(invoice.id)}
                        >
                          <FaCheck />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        
        {filteredInvoices.length === 0 && (
          <div className="no-results">
            <p>No invoices found matching your criteria.</p>
          </div>
        )}
      </div>
    </>
  );
  
  // Analytics tab content
  const renderAnalyticsTab = () => (
    <div className="analytics-container">
      <div className="metrics-summary">
        <div className="metrics-cards">
          <div className="metric-card">
            <div className="metric-icon">
              <FaFileInvoiceDollar />
            </div>
            <div className="metric-value">{formatCurrency(billingStats.totalInvoiced)}</div>
            <div className="metric-label">Total Invoiced</div>
          </div>
          
          <div className="metric-card">
            <div className="metric-icon">
              <FaCheck />
            </div>
            <div className="metric-value">{formatCurrency(billingStats.totalPaid)}</div>
            <div className="metric-label">Total Paid</div>
          </div>
          
          <div className="metric-card">
            <div className="metric-icon">
              <FaExclamationTriangle />
            </div>
            <div className="metric-value">{formatCurrency(billingStats.totalOverdue)}</div>
            <div className="metric-label">Total Overdue</div>
          </div>
          
          <div className="metric-card">
            <div className="metric-icon">
              <FaCreditCard />
            </div>
            <div className="metric-value">{billingStats.averageDaysToPayment} days</div>
            <div className="metric-label">Avg. Days to Payment</div>
          </div>
        </div>
        
        <div className="metrics-charts">
          <div className="chart-card">
            <h4>Invoices by Status</h4>
            <div className="status-distribution">
              {billingStats.invoicesByStatus && Object.entries(billingStats.invoicesByStatus).map(([status, count]) => (
                <div key={status} className="status-item">
                  <div className="status-label">{status}</div>
                  <div className="status-bar-container">
                    <div 
                      className={`status-bar ${status}`} 
                      style={{ 
                        width: `${(count / invoices.length) * 100}%` 
                      }}
                    >
                      {count}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
          
          <div className="chart-card">
            <h4>Payment Methods</h4>
            <div className="payment-methods">
              {billingStats.paymentMethods && Object.entries(billingStats.paymentMethods).map(([method, amount]) => {
                if (amount === 0) return null;
                
                const methodName = method === 'creditCard' ? 'Credit Card' : 
                                  method === 'paypal' ? 'PayPal' : 
                                  method === 'bankTransfer' ? 'Bank Transfer' : 'Other';
                
                return (
                  <div key={method} className="payment-method-item">
                    <div className="method-info">
                      <div className="method-name">{methodName}</div>
                      <div className="method-amount">{formatCurrency(amount)}</div>
                    </div>
                    <div className="method-bar-container">
                      <div 
                        className={`method-bar ${method}`} 
                        style={{ 
                          width: `${(amount / billingStats.totalPaid) * 100}%` 
                        }}
                      ></div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
        
        <div className="chart-card">
          <h4>Recent Activity</h4>
          <div className="activity-list">
            {billingStats.recentActivity?.map((activity, index) => (
              <div key={index} className="activity-item">
                <div className="activity-date">{formatDate(activity.date)}</div>
                <div className="activity-details">
                  <div className="activity-action">{activity.action}</div>
                  <div className="activity-info">
                    <span className="activity-id">{activity.id}</span>
                    <span className="activity-amount">{formatCurrency(activity.amount)}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
  
  // Invoice modal content
  const renderInvoiceModal = () => {
    if (!selectedInvoice) return null;
    
    const customer = getCustomerById(selectedInvoice.customerId);
    
    return (
      <div className="modal-overlay">
        <div className="modal-content invoice-modal">
          <div className="modal-header">
            <h3>Invoice Details</h3>
            <button className="close-button" onClick={() => setShowInvoiceModal(false)}>×</button>
          </div>
          
          <div className="modal-body">
            <div className="invoice-details">
              <div className="invoice-header">
                <div className="company-info">
                  <h4>CourseFunnels</h4>
                  <p>123 E-Learning Street</p>
                  <p>San Francisco, CA 94103</p>
                  <p>support@coursefunnels.com</p>
                </div>
                
                <div className="invoice-info">
                  <div className="invoice-number">{selectedInvoice.id}</div>
                  <div className="invoice-status">
                    <span className={getStatusBadgeClass(selectedInvoice.status)}>
                      {getStatusIcon(selectedInvoice.status)} {selectedInvoice.status}
                    </span>
                  </div>
                  <div className="invoice-dates">
                    <div><strong>Issue Date:</strong> {formatDate(selectedInvoice.issueDate)}</div>
                    <div><strong>Due Date:</strong> {formatDate(selectedInvoice.dueDate)}</div>
                    {selectedInvoice.paidDate && (
                      <div><strong>Paid Date:</strong> {formatDate(selectedInvoice.paidDate)}</div>
                    )}
                  </div>
                </div>
              </div>
              
              <div className="customer-info">
                <h5>Bill To:</h5>
                {customer && (
                  <>
                    <div className="customer-name">{customer.name}</div>
                    {customer.company && <div className="customer-company">{customer.company}</div>}
                    <div className="customer-email">{customer.email}</div>
                    <div className="customer-phone">{customer.phone}</div>
                  </>
                )}
              </div>
              
              <div className="invoice-items">
                <table>
                  <thead>
                    <tr>
                      <th>Item</th>
                      <th>Quantity</th>
                      <th>Unit Price</th>
                      <th>Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {selectedInvoice.items.map(item => (
                      <tr key={item.id}>
                        <td>{item.name}</td>
                        <td>{item.quantity}</td>
                        <td>{formatCurrency(item.unitPrice)}</td>
                        <td>{formatCurrency(item.total)}</td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr>
                      <td colSpan="3" className="total-label">Total</td>
                      <td className="total-amount">{formatCurrency(selectedInvoice.amount)}</td>
                    </tr>
                  </tfoot>
                </table>
              </div>
              
              {selectedInvoice.notes && (
                <div className="invoice-notes">
                  <h5>Notes:</h5>
                  <p>{selectedInvoice.notes}</p>
                </div>
              )}
              
              <div className="invoice-payment">
                <h5>Payment Information:</h5>
                {selectedInvoice.status === 'paid' ? (
                  <div className="payment-info">
                    <p>
                      <strong>Payment Method:</strong> {
                        selectedInvoice.paymentMethod === 'credit_card' ? 'Credit Card' :
                        selectedInvoice.paymentMethod === 'paypal' ? 'PayPal' :
                        selectedInvoice.paymentMethod === 'bank_transfer' ? 'Bank Transfer' :
                        selectedInvoice.paymentMethod === 'manual' ? 'Manually Recorded' : 'Unknown'
                      }
                    </p>
                    <p><strong>Paid On:</strong> {formatDate(selectedInvoice.paidDate)}</p>
                  </div>
                ) : (
                  <div className="payment-instructions">
                    <p>Please make payment by the due date.</p>
                    <p>Payment methods accepted: Credit Card, PayPal, Bank Transfer</p>
                  </div>
                )}
              </div>
            </div>
          </div>
          
          <div className="modal-footer">
            <button 
              type="button" 
              className="cancel-button"
              onClick={() => setShowInvoiceModal(false)}
            >
              Close
            </button>
            <button 
              type="button" 
              className="action-button"
            >
              <FaDownload /> Download PDF
            </button>
            {selectedInvoice.status === 'draft' && !selectedInvoice.sentToCustomer && (
              <button 
                type="button" 
                className="action-button"
                onClick={() => {
                  sendInvoice(selectedInvoice.id);
                  setSelectedInvoice({...selectedInvoice, sentToCustomer: true});
                }}
              >
                <FaEnvelope /> Send to Customer
              </button>
            )}
            {(selectedInvoice.status === 'pending' || selectedInvoice.status === 'overdue') && (
              <button 
                type="button" 
                className="action-button"
                onClick={() => {
                  markAsPaid(selectedInvoice.id);
                  setSelectedInvoice({
                    ...selectedInvoice, 
                    status: 'paid', 
                    paidDate: new Date().toISOString().split('T')[0],
                    paymentMethod: 'manual'
                  });
                }}
              >
                <FaCheck /> Mark as Paid
              </button>
            )}
          </div>
        </div>
      </div>
    );
  };
  
  return (
    <div className="billing-invoice">
      <div className="billing-header">
        <h2>Billing & Invoice Management</h2>
        <div className="tab-navigation">
          <button 
            className={activeTab === 'invoices' ? 'active' : ''} 
            onClick={() => setActiveTab('invoices')}
          >
            <FaReceipt /> Invoices
          </button>
          <button 
            className={activeTab === 'analytics' ? 'active' : ''} 
            onClick={() => setActiveTab('analytics')}
          >
            <FaChartLine /> Analytics
          </button>
        </div>
      </div>
      
      <div className="billing-content">
        {activeTab === 'invoices' ? renderInvoicesTab() : renderAnalyticsTab()}
      </div>
      
      {showInvoiceModal && renderInvoiceModal()}
    </div>
  );
};

export default BillingInvoiceManagement;
