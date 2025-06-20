import React, { useState, useEffect } from 'react';
import { FaDollarSign, FaCalendarAlt, FaCheckCircle, FaClock, FaExclamationTriangle } from 'react-icons/fa';
import axios from 'axios';
import { useAuth } from '../../../contexts/AuthContext';
import './PayoutHistory.css';

const PayoutHistory = ({ vendorData }) => {
  const { user } = useAuth();
  const [payouts, setPayouts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('all');
  const [sortBy, setSortBy] = useState('date');

  useEffect(() => {
    fetchPayouts();
  }, []);

  const fetchPayouts = async () => {
    try {
      setLoading(true);
      const response = await axios.get('/api/marketplace/vendor/payouts', {
        headers: { Authorization: `Bearer ${user.token}` }
      });
      setPayouts(response.data.payouts || []);
    } catch (error) {
      console.error('Error fetching payouts:', error);
      setError('Failed to load payout history');
    } finally {
      setLoading(false);
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'completed':
        return <FaCheckCircle className="text-success" />;
      case 'pending':
        return <FaClock className="text-warning" />;
      case 'failed':
        return <FaExclamationTriangle className="text-danger" />;
      default:
        return <FaClock className="text-muted" />;
    }
  };

  const getStatusBadge = (status) => {
    const badgeClass = {
      completed: 'badge bg-success',
      pending: 'badge bg-warning',
      failed: 'badge bg-danger',
      processing: 'badge bg-info'
    }[status] || 'badge bg-secondary';

    return <span className={badgeClass}>{status.charAt(0).toUpperCase() + status.slice(1)}</span>;
  };

  const filteredPayouts = payouts.filter(payout => {
    if (filter === 'all') return true;
    return payout.status === filter;
  });

  const sortedPayouts = [...filteredPayouts].sort((a, b) => {
    switch (sortBy) {
      case 'amount':
        return b.amount - a.amount;
      case 'status':
        return a.status.localeCompare(b.status);
      case 'date':
      default:
        return new Date(b.createdAt) - new Date(a.createdAt);
    }
  });

  if (loading) {
    return (
      <div className="payout-history">
        <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '200px' }}>
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="payout-history">
      {error && (
        <div className="alert alert-danger alert-dismissible" role="alert">
          {error}
          <button type="button" className="btn-close" onClick={() => setError('')} aria-label="Close"></button>
        </div>
      )}

      <div className="row mb-4">
        <div className="col-md-8">
          <h4 className="mb-3">
            <FaDollarSign className="me-2 text-success" />
            Payout History
          </h4>
          <p className="text-muted">
            Track your earnings and payout status. Payouts are processed weekly on Fridays.
          </p>
        </div>
        <div className="col-md-4 text-end">
          <div className="payout-summary">
            <div className="summary-item">
              <small className="text-muted">Total Earnings</small>
              <div className="h5 mb-0 text-success">
                ${payouts.reduce((sum, p) => sum + (p.status === 'completed' ? p.amount : 0), 0).toLocaleString()}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="row mb-3">
        <div className="col-md-6">
          <div className="filter-controls">
            <label className="form-label">Filter by Status:</label>
            <select 
              className="form-select"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
            >
              <option value="all">All Payouts</option>
              <option value="completed">Completed</option>
              <option value="pending">Pending</option>
              <option value="processing">Processing</option>
              <option value="failed">Failed</option>
            </select>
          </div>
        </div>
        <div className="col-md-6">
          <div className="sort-controls">
            <label className="form-label">Sort by:</label>
            <select 
              className="form-select"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
            >
              <option value="date">Date</option>
              <option value="amount">Amount</option>
              <option value="status">Status</option>
            </select>
          </div>
        </div>
      </div>

      {sortedPayouts.length > 0 ? (
        <div className="payouts-list">
          <div className="table-responsive">
            <table className="table table-hover">
              <thead className="table-light">
                <tr>
                  <th>Date</th>
                  <th>Period</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th>Method</th>
                  <th>Reference</th>
                </tr>
              </thead>
              <tbody>
                {sortedPayouts.map((payout) => (
                  <tr key={payout.id}>
                    <td>
                      <div className="d-flex align-items-center">
                        {getStatusIcon(payout.status)}
                        <div className="ms-2">
                          <div className="fw-medium">
                            {new Date(payout.createdAt).toLocaleDateString()}
                          </div>
                          <small className="text-muted">
                            {new Date(payout.createdAt).toLocaleTimeString()}
                          </small>
                        </div>
                      </div>
                    </td>
                    <td>
                      <div className="period-info">
                        <div>{payout.periodStart} - {payout.periodEnd}</div>
                        <small className="text-muted">{payout.salesCount} sales</small>
                      </div>
                    </td>
                    <td>
                      <div className="amount-info">
                        <div className="fw-bold text-success">${payout.amount.toLocaleString()}</div>
                        {payout.fee > 0 && (
                          <small className="text-muted">Fee: ${payout.fee.toFixed(2)}</small>
                        )}
                      </div>
                    </td>
                    <td>{getStatusBadge(payout.status)}</td>
                    <td>
                      <div className="method-info">
                        <div>{payout.paymentMethod}</div>
                        {payout.accountLast4 && (
                          <small className="text-muted">****{payout.accountLast4}</small>
                        )}
                      </div>
                    </td>
                    <td>
                      <code className="small">{payout.reference || 'N/A'}</code>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="empty-state text-center py-5">
          <FaDollarSign className="text-muted mb-3" size={48} />
          <h5 className="text-muted">No Payouts Yet</h5>
          <p className="text-muted">
            {filter === 'all' 
              ? 'You haven\'t received any payouts yet. Start selling to see your earnings here!'
              : `No payouts found with status: ${filter}`
            }
          </p>
          {filter !== 'all' && (
            <button 
              className="btn btn-outline-primary"
              onClick={() => setFilter('all')}
            >
              Show All Payouts
            </button>
          )}
        </div>
      )}

      <div className="payout-info mt-4">
        <div className="card bg-light">
          <div className="card-body">
            <h6 className="card-title">
              <FaCalendarAlt className="me-2" />
              Payout Schedule
            </h6>
            <div className="row">
              <div className="col-md-6">
                <ul className="list-unstyled mb-0">
                  <li><strong>Frequency:</strong> Weekly (Fridays)</li>
                  <li><strong>Minimum:</strong> $50.00</li>
                  <li><strong>Processing:</strong> 2-3 business days</li>
                </ul>
              </div>
              <div className="col-md-6">
                <ul className="list-unstyled mb-0">
                  <li><strong>Fee:</strong> 2.9% + $0.30 per transaction</li>
                  <li><strong>Currency:</strong> USD</li>
                  <li><strong>Tax Forms:</strong> 1099 issued annually</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PayoutHistory;