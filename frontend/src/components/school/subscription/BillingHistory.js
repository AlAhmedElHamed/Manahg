import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { FaDownload, FaSearch, FaFileInvoiceDollar, FaSpinner } from 'react-icons/fa';
import { getBillingHistory, downloadInvoice } from '../../../services/schoolService';

const BillingHistory = () => {
  const { t } = useTranslation('courses');
  const [billingHistory, setBillingHistory] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [isDownloading, setIsDownloading] = useState(false);
  const [downloadError, setDownloadError] = useState(null);
  
  useEffect(() => {
    const fetchBillingHistory = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const data = await getBillingHistory();
        setBillingHistory(data || []);
      } catch (err) {
        console.error('Error fetching billing history:', err);
        setError(t('school.billingHistoryError', 'Failed to load billing history'));
      } finally {
        setIsLoading(false);
      }
    };
    
    fetchBillingHistory();
  }, [t]);

  // Filter billing history based on search term and status filter
  const filteredHistory = billingHistory.filter(invoice => {
    const matchesSearch = 
      invoice.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      invoice.description.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = filterStatus === 'all' || invoice.status === filterStatus;
    
    return matchesSearch && matchesStatus;
  });

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    }).format(date);
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2
    }).format(amount);
  };

  const getStatusBadgeClass = (status) => {
    switch (status) {
      case 'paid':
        return 'status-paid';
      case 'pending':
        return 'status-pending';
      case 'failed':
        return 'status-failed';
      default:
        return '';
    }
  };
  
  const handleDownload = async (invoiceId, fileName) => {
    setIsDownloading(true);
    setDownloadError(null);
    
    try {
      const blob = await downloadInvoice(invoiceId);
      
      // Create a URL for the blob
      const url = window.URL.createObjectURL(blob);
      
      // Create a temporary link element
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', fileName || `invoice-${invoiceId}.pdf`);
      
      // Append to the document, click it, and remove it
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      // Clean up the URL object
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Error downloading invoice:', err);
      setDownloadError(t('school.downloadError', 'Failed to download invoice'));
      // Show error message to user
      alert(t('school.downloadError', 'Failed to download invoice'));
    } finally {
      setIsDownloading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="loading-container">
        <FaSpinner className="loading-spinner" />
        <p>{t('school.loadingBillingHistory', 'Loading billing history...')}</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="error-container">
        <div className="error-message">
          <p>{error}</p>
          <button 
            className="retry-button"
            onClick={() => window.location.reload()}
          >
            {t('school.retry', 'Retry')}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="billing-history">
      <div className="billing-header">
        <h2>{t('school.billingHistory', 'Billing History')}</h2>
        <div className="billing-actions">
          <div className="search-container">
            <FaSearch className="search-icon" />
            <input
              type="text"
              placeholder={t('school.searchInvoices', 'Search invoices...')}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="search-input"
            />
          </div>
          <div className="filter-container">
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="status-filter"
            >
              <option value="all">{t('school.allStatuses', 'All Statuses')}</option>
              <option value="paid">{t('school.paid', 'Paid')}</option>
              <option value="pending">{t('school.pending', 'Pending')}</option>
              <option value="failed">{t('school.failed', 'Failed')}</option>
            </select>
          </div>
        </div>
      </div>

      {filteredHistory.length === 0 ? (
        <div className="no-invoices">
          <FaFileInvoiceDollar className="no-invoices-icon" />
          <p>{t('school.noInvoices', 'No invoices found matching your search criteria.')}</p>
        </div>
      ) : (
        <div className="invoices-table-container">
          <table className="invoices-table">
            <thead>
              <tr>
                <th>{t('school.invoiceId', 'Invoice ID')}</th>
                <th>{t('school.date', 'Date')}</th>
                <th>{t('school.description', 'Description')}</th>
                <th>{t('school.amount', 'Amount')}</th>
                <th>{t('school.status', 'Status')}</th>
                <th>{t('school.actions', 'Actions')}</th>
              </tr>
            </thead>
            <tbody>
              {filteredHistory.map((invoice) => (
                <tr key={invoice.id}>
                  <td className="invoice-id">{invoice.id}</td>
                  <td>{formatDate(invoice.date)}</td>
                  <td>{invoice.description}</td>
                  <td className="invoice-amount">{formatCurrency(invoice.amount)}</td>
                  <td>
                    <span className={`status-badge ${getStatusBadgeClass(invoice.status)}`}>
                      {t(`school.${invoice.status}`, invoice.status)}
                    </span>
                  </td>
                  <td>
                    <button 
                      className="download-button"
                      title={t('school.downloadInvoice', 'Download Invoice')}
                      onClick={() => handleDownload(invoice.id, `invoice-${invoice.id}.pdf`)}
                      disabled={isDownloading}
                    >
                      {isDownloading ? <FaSpinner className="spinner" /> : <FaDownload />}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="billing-info">
        <div className="info-card">
          <h3>{t('school.billingQuestions', 'Billing Questions?')}</h3>
          <p>
            {t('school.billingQuestionsText', 'If you have any questions about your billing or need assistance with your subscription, please contact our support team.')}
          </p>
          <div className="billing-actions-container">
            <button 
              className="contact-support-button"
              onClick={() => window.location.href = '/support'}
            >
              {t('school.contactSupport', 'Contact Support')}
            </button>
            <button 
              className="refresh-button"
              onClick={() => {
                setIsLoading(true);
                setError(null);
                getBillingHistory()
                  .then(data => {
                    setBillingHistory(data || []);
                    setIsLoading(false);
                  })
                  .catch(err => {
                    console.error('Error refreshing billing history:', err);
                    setError(t('school.billingHistoryError', 'Failed to load billing history'));
                    setIsLoading(false);
                  });
              }}
              disabled={isLoading}
            >
              {isLoading ? (
                <FaSpinner className="spinner" />
              ) : (
                t('school.refresh', 'Refresh')
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BillingHistory;

