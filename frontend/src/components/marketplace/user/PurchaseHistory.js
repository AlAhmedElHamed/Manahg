import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Alert, Spinner, Badge, Form, InputGroup } from 'react-bootstrap';
import { FaHistory, FaDownload, FaEye, FaSearch, FaFilter, FaCalendarAlt, FaReceipt } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../../contexts/AuthContext';
import './PurchaseHistory.css';

/**
 * Purchase History Component
 * 
 * Displays user's marketplace purchase history with features:
 * - View all purchased items
 * - Download purchased content
 * - Filter by date, category, vendor
 * - Search through purchases
 * - View order details and receipts
 * - Re-download items
 */
const PurchaseHistory = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [purchases, setPurchases] = useState([]);
  const [filteredPurchases, setFilteredPurchases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [sortBy, setSortBy] = useState('newest');
  const [downloadingItems, setDownloadingItems] = useState(new Set());

  // Fetch purchase history
  useEffect(() => {
    fetchPurchaseHistory();
  }, [user]);

  // Filter and search purchases
  useEffect(() => {
    let filtered = [...purchases];

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(purchase =>
        purchase.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        purchase.vendor.name.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Category filter
    if (filterCategory !== 'all') {
      filtered = filtered.filter(purchase => purchase.category === filterCategory);
    }

    // Status filter
    if (filterStatus !== 'all') {
      filtered = filtered.filter(purchase => purchase.status === filterStatus);
    }

    // Sort
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'newest':
          return new Date(b.purchaseDate) - new Date(a.purchaseDate);
        case 'oldest':
          return new Date(a.purchaseDate) - new Date(b.purchaseDate);
        case 'title':
          return a.title.localeCompare(b.title);
        case 'price':
          return b.price - a.price;
        default:
          return 0;
      }
    });

    setFilteredPurchases(filtered);
  }, [purchases, searchTerm, filterCategory, filterStatus, sortBy]);

  const fetchPurchaseHistory = async () => {
    try {
      setLoading(true);
      setError('');
      
      // Mock data for development - replace with actual API call
      const mockPurchases = [
        {
          id: 1,
          orderId: 'ORD-2024-001',
          itemId: 101,
          title: 'Advanced React Development Course',
          description: 'Master React with hooks, context, and advanced patterns',
          price: 99.99,
          originalPrice: 149.99,
          image: '/api/placeholder/150/100',
          vendor: {
            name: 'Tech Academy',
            id: 'tech-academy'
          },
          category: 'Programming',
          purchaseDate: '2024-01-15T10:30:00Z',
          status: 'completed',
          downloadUrl: '/downloads/react-course.zip',
          downloadCount: 3,
          maxDownloads: 5,
          expiryDate: '2025-01-15T10:30:00Z'
        },
        {
          id: 2,
          orderId: 'ORD-2024-002',
          itemId: 102,
          title: 'Digital Marketing Masterclass',
          description: 'Complete guide to modern digital marketing strategies',
          price: 79.99,
          originalPrice: 119.99,
          image: '/api/placeholder/150/100',
          vendor: {
            name: 'Marketing Pro',
            id: 'marketing-pro'
          },
          category: 'Marketing',
          purchaseDate: '2024-01-10T15:45:00Z',
          status: 'completed',
          downloadUrl: '/downloads/marketing-course.zip',
          downloadCount: 1,
          maxDownloads: 3,
          expiryDate: '2025-01-10T15:45:00Z'
        },
        {
          id: 3,
          orderId: 'ORD-2024-003',
          itemId: 103,
          title: 'UI/UX Design Fundamentals',
          description: 'Learn the principles of user interface and experience design',
          price: 89.99,
          originalPrice: 129.99,
          image: '/api/placeholder/150/100',
          vendor: {
            name: 'Design Studio',
            id: 'design-studio'
          },
          category: 'Design',
          purchaseDate: '2024-01-05T09:20:00Z',
          status: 'processing',
          downloadUrl: null,
          downloadCount: 0,
          maxDownloads: 5,
          expiryDate: '2025-01-05T09:20:00Z'
        }
      ];
      
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      setPurchases(mockPurchases);
    } catch (err) {
      setError('Failed to load purchase history. Please try again.');
      console.error('Error fetching purchase history:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = async (purchase) => {
    if (!purchase.downloadUrl || purchase.status !== 'completed') return;
    
    try {
      setDownloadingItems(prev => new Set([...prev, purchase.id]));
      
      // TODO: Replace with actual download API call
      // const response = await api.post(`/marketplace/purchases/${purchase.id}/download`);
      
      // Simulate download delay
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Update download count
      setPurchases(prev => 
        prev.map(p => 
          p.id === purchase.id 
            ? { ...p, downloadCount: p.downloadCount + 1 }
            : p
        )
      );
      
      // Simulate file download
      const link = document.createElement('a');
      link.href = purchase.downloadUrl;
      link.download = `${purchase.title.replace(/[^a-z0-9]/gi, '_').toLowerCase()}.zip`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
    } catch (err) {
      setError('Failed to download item. Please try again.');
      console.error('Error downloading item:', err);
    } finally {
      setDownloadingItems(prev => {
        const newSet = new Set(prev);
        newSet.delete(purchase.id);
        return newSet;
      });
    }
  };

  const handleViewItem = (itemId) => {
    navigate(`/marketplace/items/${itemId}`);
  };

  const handleViewReceipt = (orderId) => {
    // TODO: Implement receipt viewing
    navigate(`/marketplace/orders/${orderId}/receipt`);
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      completed: { variant: 'success', text: 'Completed' },
      processing: { variant: 'warning', text: 'Processing' },
      failed: { variant: 'danger', text: 'Failed' },
      refunded: { variant: 'secondary', text: 'Refunded' }
    };
    
    const config = statusConfig[status] || { variant: 'secondary', text: 'Unknown' };
    return <Badge bg={config.variant}>{config.text}</Badge>;
  };

  const categories = [...new Set(purchases.map(p => p.category))];

  if (loading) {
    return (
      <Container className="purchase-history-container py-4">
        <div className="text-center">
          <Spinner animation="border" variant="primary" />
          <p className="mt-2">Loading your purchase history...</p>
        </div>
      </Container>
    );
  }

  return (
    <Container className="purchase-history-container py-4">
      <Row>
        <Col>
          <div className="purchase-history-header mb-4">
            <h2 className="purchase-history-title">
              <FaHistory className="me-2" />
              Purchase History
            </h2>
            <p className="purchase-history-subtitle text-muted">
              {purchases.length} purchase{purchases.length !== 1 ? 's' : ''} • 
              {filteredPurchases.length} showing
            </p>
          </div>

          {error && (
            <Alert variant="danger" dismissible onClose={() => setError('')}>
              {error}
            </Alert>
          )}

          {/* Filters and Search */}
          <Card className="filters-card mb-4">
            <Card.Body>
              <Row className="align-items-end">
                <Col md={4}>
                  <Form.Group>
                    <Form.Label className="small fw-bold">Search</Form.Label>
                    <InputGroup>
                      <InputGroup.Text>
                        <FaSearch />
                      </InputGroup.Text>
                      <Form.Control
                        type="text"
                        placeholder="Search purchases..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                      />
                    </InputGroup>
                  </Form.Group>
                </Col>
                
                <Col md={2}>
                  <Form.Group>
                    <Form.Label className="small fw-bold">Category</Form.Label>
                    <Form.Select
                      value={filterCategory}
                      onChange={(e) => setFilterCategory(e.target.value)}
                    >
                      <option value="all">All Categories</option>
                      {categories.map(category => (
                        <option key={category} value={category}>{category}</option>
                      ))}
                    </Form.Select>
                  </Form.Group>
                </Col>
                
                <Col md={2}>
                  <Form.Group>
                    <Form.Label className="small fw-bold">Status</Form.Label>
                    <Form.Select
                      value={filterStatus}
                      onChange={(e) => setFilterStatus(e.target.value)}
                    >
                      <option value="all">All Status</option>
                      <option value="completed">Completed</option>
                      <option value="processing">Processing</option>
                      <option value="failed">Failed</option>
                      <option value="refunded">Refunded</option>
                    </Form.Select>
                  </Form.Group>
                </Col>
                
                <Col md={2}>
                  <Form.Group>
                    <Form.Label className="small fw-bold">Sort By</Form.Label>
                    <Form.Select
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value)}
                    >
                      <option value="newest">Newest First</option>
                      <option value="oldest">Oldest First</option>
                      <option value="title">Title A-Z</option>
                      <option value="price">Price High-Low</option>
                    </Form.Select>
                  </Form.Group>
                </Col>
                
                <Col md={2}>
                  <Button
                    variant="outline-secondary"
                    onClick={() => {
                      setSearchTerm('');
                      setFilterCategory('all');
                      setFilterStatus('all');
                      setSortBy('newest');
                    }}
                  >
                    <FaFilter className="me-1" />
                    Clear
                  </Button>
                </Col>
              </Row>
            </Card.Body>
          </Card>

          {filteredPurchases.length === 0 ? (
            <Card className="empty-history-card text-center py-5">
              <Card.Body>
                <FaHistory size={64} className="text-muted mb-3" />
                <h4>No purchases found</h4>
                <p className="text-muted mb-4">
                  {purchases.length === 0 
                    ? "You haven't made any purchases yet. Start exploring our marketplace!"
                    : "No purchases match your current filters."
                  }
                </p>
                {purchases.length === 0 && (
                  <Button 
                    variant="primary" 
                    onClick={() => navigate('/marketplace')}
                  >
                    Browse Marketplace
                  </Button>
                )}
              </Card.Body>
            </Card>
          ) : (
            <div className="purchase-items">
              {filteredPurchases.map((purchase) => (
                <Card key={purchase.id} className="purchase-item-card mb-3">
                  <Card.Body>
                    <Row className="align-items-center">
                      <Col md={2}>
                        <img 
                          src={purchase.image} 
                          alt={purchase.title}
                          className="purchase-item-image"
                        />
                      </Col>
                      
                      <Col md={4}>
                        <h6 className="purchase-item-title">{purchase.title}</h6>
                        <p className="purchase-item-vendor text-muted small">
                          by {purchase.vendor.name}
                        </p>
                        <div className="purchase-item-meta">
                          <Badge bg="secondary" className="me-2">{purchase.category}</Badge>
                          {getStatusBadge(purchase.status)}
                        </div>
                      </Col>
                      
                      <Col md={2}>
                        <div className="purchase-date">
                          <FaCalendarAlt className="me-1 text-muted" />
                          <small className="text-muted">
                            {new Date(purchase.purchaseDate).toLocaleDateString()}
                          </small>
                        </div>
                        <div className="order-id small text-muted">
                          Order: {purchase.orderId}
                        </div>
                      </Col>
                      
                      <Col md={2}>
                        <div className="purchase-price">
                          <div className="current-price fw-bold">
                            ${purchase.price.toFixed(2)}
                          </div>
                          {purchase.originalPrice && purchase.originalPrice > purchase.price && (
                            <div className="original-price text-muted small">
                              <del>${purchase.originalPrice.toFixed(2)}</del>
                            </div>
                          )}
                        </div>
                      </Col>
                      
                      <Col md={2}>
                        <div className="purchase-actions">
                          <Button
                            variant="outline-primary"
                            size="sm"
                            onClick={() => handleViewItem(purchase.itemId)}
                            className="me-1 mb-1"
                          >
                            <FaEye />
                          </Button>
                          
                          <Button
                            variant="outline-secondary"
                            size="sm"
                            onClick={() => handleViewReceipt(purchase.orderId)}
                            className="me-1 mb-1"
                          >
                            <FaReceipt />
                          </Button>
                          
                          {purchase.status === 'completed' && purchase.downloadUrl && (
                            <Button
                              variant="success"
                              size="sm"
                              onClick={() => handleDownload(purchase)}
                              disabled={downloadingItems.has(purchase.id) || 
                                       purchase.downloadCount >= purchase.maxDownloads}
                              className="mb-1"
                            >
                              {downloadingItems.has(purchase.id) ? (
                                <Spinner size="sm" animation="border" />
                              ) : (
                                <FaDownload />
                              )}
                            </Button>
                          )}
                        </div>
                        
                        {purchase.downloadUrl && (
                          <div className="download-info small text-muted">
                            Downloads: {purchase.downloadCount}/{purchase.maxDownloads}
                          </div>
                        )}
                      </Col>
                    </Row>
                  </Card.Body>
                </Card>
              ))}
            </div>
          )}
        </Col>
      </Row>
    </Container>
  );
};

export default PurchaseHistory;