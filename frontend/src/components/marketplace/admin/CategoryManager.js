import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Modal, Form, Alert, Spinner, Table, Badge, InputGroup, Dropdown, ButtonGroup } from 'react-bootstrap';
import { FaPlus, FaEdit, FaTrash, FaSearch, FaSort, FaEye, FaCheck, FaTimes, FaFolder, FaFolderOpen, FaTag, FaChartBar, FaExclamationTriangle } from 'react-icons/fa';
import './CategoryManager.css';

/**
 * CategoryManager Component
 * 
 * Provides admin interface for managing marketplace categories
 * Features:
 * - Category CRUD operations
 * - Hierarchical category structure
 * - Category statistics
 * - Bulk operations
 * - Search and filtering
 */
const CategoryManager = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [modalMode, setModalMode] = useState('create'); // 'create', 'edit', 'view'
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('name');
  const [sortOrder, setSortOrder] = useState('asc');
  const [alert, setAlert] = useState({ show: false, type: '', message: '' });
  const [expandedCategories, setExpandedCategories] = useState(new Set());
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    parentId: null,
    isActive: true,
    icon: '',
    color: '#007bff',
    sortOrder: 0,
    metaTitle: '',
    metaDescription: '',
    slug: ''
  });

  // Mock data for demonstration
  useEffect(() => {
    const mockCategories = [
      {
        id: 1,
        name: 'Technology',
        description: 'Technology and programming courses',
        parentId: null,
        isActive: true,
        icon: 'fa-laptop-code',
        color: '#007bff',
        sortOrder: 1,
        slug: 'technology',
        metaTitle: 'Technology Courses',
        metaDescription: 'Learn technology and programming skills',
        createdAt: '2024-01-01T00:00:00Z',
        updatedAt: '2024-01-15T10:30:00Z',
        listingCount: 45,
        children: [
          {
            id: 2,
            name: 'Web Development',
            description: 'Frontend and backend web development',
            parentId: 1,
            isActive: true,
            icon: 'fa-globe',
            color: '#28a745',
            sortOrder: 1,
            slug: 'web-development',
            metaTitle: 'Web Development Courses',
            metaDescription: 'Master web development technologies',
            createdAt: '2024-01-02T00:00:00Z',
            updatedAt: '2024-01-14T15:45:00Z',
            listingCount: 25,
            children: []
          },
          {
            id: 3,
            name: 'Mobile Development',
            description: 'iOS and Android app development',
            parentId: 1,
            isActive: true,
            icon: 'fa-mobile-alt',
            color: '#17a2b8',
            sortOrder: 2,
            slug: 'mobile-development',
            metaTitle: 'Mobile Development Courses',
            metaDescription: 'Build mobile applications',
            createdAt: '2024-01-03T00:00:00Z',
            updatedAt: '2024-01-13T09:15:00Z',
            listingCount: 20,
            children: []
          }
        ]
      },
      {
        id: 4,
        name: 'Business',
        description: 'Business and entrepreneurship courses',
        parentId: null,
        isActive: true,
        icon: 'fa-briefcase',
        color: '#ffc107',
        sortOrder: 2,
        slug: 'business',
        metaTitle: 'Business Courses',
        metaDescription: 'Learn business and entrepreneurship skills',
        createdAt: '2024-01-04T00:00:00Z',
        updatedAt: '2024-01-12T14:20:00Z',
        listingCount: 30,
        children: [
          {
            id: 5,
            name: 'Marketing',
            description: 'Digital and traditional marketing strategies',
            parentId: 4,
            isActive: true,
            icon: 'fa-bullhorn',
            color: '#dc3545',
            sortOrder: 1,
            slug: 'marketing',
            metaTitle: 'Marketing Courses',
            metaDescription: 'Master marketing strategies and techniques',
            createdAt: '2024-01-05T00:00:00Z',
            updatedAt: '2024-01-11T11:30:00Z',
            listingCount: 18,
            children: []
          }
        ]
      },
      {
        id: 6,
        name: 'Design',
        description: 'Graphic design and creative courses',
        parentId: null,
        isActive: false,
        icon: 'fa-palette',
        color: '#6f42c1',
        sortOrder: 3,
        slug: 'design',
        metaTitle: 'Design Courses',
        metaDescription: 'Learn design and creative skills',
        createdAt: '2024-01-06T00:00:00Z',
        updatedAt: '2024-01-10T16:45:00Z',
        listingCount: 12,
        children: []
      }
    ];

    setTimeout(() => {
      setCategories(mockCategories);
      setLoading(false);
    }, 1000);
  }, []);

  const handleCreateCategory = () => {
    setModalMode('create');
    setSelectedCategory(null);
    setFormData({
      name: '',
      description: '',
      parentId: null,
      isActive: true,
      icon: '',
      color: '#007bff',
      sortOrder: 0,
      metaTitle: '',
      metaDescription: '',
      slug: ''
    });
    setShowModal(true);
  };

  const handleEditCategory = (category) => {
    setModalMode('edit');
    setSelectedCategory(category);
    setFormData({
      name: category.name,
      description: category.description,
      parentId: category.parentId,
      isActive: category.isActive,
      icon: category.icon,
      color: category.color,
      sortOrder: category.sortOrder,
      metaTitle: category.metaTitle,
      metaDescription: category.metaDescription,
      slug: category.slug
    });
    setShowModal(true);
  };

  const handleViewCategory = (category) => {
    setModalMode('view');
    setSelectedCategory(category);
    setShowModal(true);
  };

  const handleDeleteCategory = (category) => {
    if (window.confirm(`Are you sure you want to delete "${category.name}"? This action cannot be undone.`)) {
      setLoading(true);
      
      setTimeout(() => {
        const deleteRecursive = (cats, targetId) => {
          return cats.filter(cat => {
            if (cat.id === targetId) return false;
            if (cat.children) {
              cat.children = deleteRecursive(cat.children, targetId);
            }
            return true;
          });
        };
        
        setCategories(prev => deleteRecursive(prev, category.id));
        setLoading(false);
        
        setAlert({
          show: true,
          type: 'success',
          message: `Category "${category.name}" deleted successfully!`
        });
        
        setTimeout(() => setAlert({ show: false, type: '', message: '' }), 3000);
      }, 500);
    }
  };

  const handleSubmitForm = (e) => {
    e.preventDefault();
    setLoading(true);
    
    // Generate slug from name if not provided
    const slug = formData.slug || formData.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    
    setTimeout(() => {
      if (modalMode === 'create') {
        const newCategory = {
          id: Date.now(),
          ...formData,
          slug,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          listingCount: 0,
          children: []
        };
        
        if (formData.parentId) {
          // Add as child category
          const addToParent = (cats) => {
            return cats.map(cat => {
              if (cat.id === formData.parentId) {
                return {
                  ...cat,
                  children: [...cat.children, newCategory]
                };
              }
              if (cat.children) {
                return {
                  ...cat,
                  children: addToParent(cat.children)
                };
              }
              return cat;
            });
          };
          setCategories(prev => addToParent(prev));
        } else {
          // Add as root category
          setCategories(prev => [...prev, newCategory]);
        }
        
        setAlert({
          show: true,
          type: 'success',
          message: 'Category created successfully!'
        });
      } else if (modalMode === 'edit') {
        const updateRecursive = (cats) => {
          return cats.map(cat => {
            if (cat.id === selectedCategory.id) {
              return {
                ...cat,
                ...formData,
                slug,
                updatedAt: new Date().toISOString()
              };
            }
            if (cat.children) {
              return {
                ...cat,
                children: updateRecursive(cat.children)
              };
            }
            return cat;
          });
        };
        
        setCategories(prev => updateRecursive(prev));
        
        setAlert({
          show: true,
          type: 'success',
          message: 'Category updated successfully!'
        });
      }
      
      setShowModal(false);
      setLoading(false);
      setTimeout(() => setAlert({ show: false, type: '', message: '' }), 3000);
    }, 500);
  };

  const toggleCategoryExpansion = (categoryId) => {
    setExpandedCategories(prev => {
      const newSet = new Set(prev);
      if (newSet.has(categoryId)) {
        newSet.delete(categoryId);
      } else {
        newSet.add(categoryId);
      }
      return newSet;
    });
  };

  const flattenCategories = (cats, level = 0) => {
    let result = [];
    cats.forEach(cat => {
      result.push({ ...cat, level });
      if (cat.children && expandedCategories.has(cat.id)) {
        result = result.concat(flattenCategories(cat.children, level + 1));
      }
    });
    return result;
  };

  const getAllCategories = (cats) => {
    let result = [];
    cats.forEach(cat => {
      result.push(cat);
      if (cat.children) {
        result = result.concat(getAllCategories(cat.children));
      }
    });
    return result;
  };

  const filteredCategories = flattenCategories(categories)
    .filter(category => 
      category.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      category.description.toLowerCase().includes(searchTerm.toLowerCase())
    )
    .sort((a, b) => {
      const aValue = a[sortBy];
      const bValue = b[sortBy];
      
      if (sortOrder === 'asc') {
        return aValue > bValue ? 1 : -1;
      } else {
        return aValue < bValue ? 1 : -1;
      }
    });

  const getParentOptions = () => {
    const allCategories = getAllCategories(categories);
    return allCategories.filter(cat => 
      modalMode === 'create' || cat.id !== selectedCategory?.id
    );
  };

  if (loading && categories.length === 0) {
    return (
      <Container className="category-manager-container">
        <div className="loading-spinner">
          <Spinner animation="border" variant="primary" />
          <p className="mt-2">Loading categories...</p>
        </div>
      </Container>
    );
  }

  return (
    <Container fluid className="category-manager-container">
      <Row>
        <Col>
          <div className="category-manager-header">
            <h2 className="category-manager-title">
              <FaFolder className="me-2" />
              Category Manager
            </h2>
            <p className="category-manager-subtitle">
              Manage marketplace categories and subcategories
            </p>
          </div>

          {alert.show && (
            <Alert variant={alert.type} dismissible onClose={() => setAlert({ show: false, type: '', message: '' })}>
              {alert.message}
            </Alert>
          )}

          <Card className="category-manager-card">
            <Card.Header>
              <Row className="align-items-center">
                <Col md={6}>
                  <InputGroup>
                    <InputGroup.Text>
                      <FaSearch />
                    </InputGroup.Text>
                    <Form.Control
                      type="text"
                      placeholder="Search categories..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                    />
                  </InputGroup>
                </Col>
                <Col md={6}>
                  <div className="d-flex justify-content-end gap-2">
                    <Dropdown>
                      <Dropdown.Toggle variant="outline-secondary" size="sm">
                        <FaSort className="me-1" />
                        Sort: {sortBy} ({sortOrder})
                      </Dropdown.Toggle>
                      <Dropdown.Menu>
                        <Dropdown.Item onClick={() => setSortBy('name')}>Name</Dropdown.Item>
                        <Dropdown.Item onClick={() => setSortBy('listingCount')}>Listing Count</Dropdown.Item>
                        <Dropdown.Item onClick={() => setSortBy('createdAt')}>Created Date</Dropdown.Item>
                        <Dropdown.Item onClick={() => setSortBy('updatedAt')}>Updated Date</Dropdown.Item>
                        <Dropdown.Divider />
                        <Dropdown.Item onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}>
                          {sortOrder === 'asc' ? 'Descending' : 'Ascending'}
                        </Dropdown.Item>
                      </Dropdown.Menu>
                    </Dropdown>
                    
                    <Button variant="primary" onClick={handleCreateCategory}>
                      <FaPlus className="me-1" />
                      Add Category
                    </Button>
                  </div>
                </Col>
              </Row>
            </Card.Header>

            <Card.Body className="p-0">
              <Table responsive hover className="category-manager-table">
                <thead>
                  <tr>
                    <th>Category</th>
                    <th>Description</th>
                    <th>Status</th>
                    <th>Listings</th>
                    <th>Last Updated</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredCategories.map(category => (
                    <tr key={category.id}>
                      <td>
                        <div className="category-info" style={{ paddingLeft: `${category.level * 2}rem` }}>
                          {category.children && category.children.length > 0 && (
                            <Button
                              variant="link"
                              size="sm"
                              className="expand-button"
                              onClick={() => toggleCategoryExpansion(category.id)}
                            >
                              {expandedCategories.has(category.id) ? <FaFolderOpen /> : <FaFolder />}
                            </Button>
                          )}
                          <div className="category-details">
                            <div className="category-name">
                              <i className={`fas ${category.icon} me-2`} style={{ color: category.color }}></i>
                              {category.name}
                            </div>
                            <div className="category-slug">
                              <small className="text-muted">/{category.slug}</small>
                            </div>
                          </div>
                        </div>
                      </td>
                      <td>
                        <div className="category-description">
                          {category.description}
                        </div>
                      </td>
                      <td>
                        <Badge bg={category.isActive ? 'success' : 'secondary'}>
                          {category.isActive ? (
                            <><FaCheck className="me-1" />Active</>
                          ) : (
                            <><FaTimes className="me-1" />Inactive</>
                          )}
                        </Badge>
                      </td>
                      <td>
                        <div className="listing-count">
                          <FaChartBar className="me-1" />
                          {category.listingCount}
                        </div>
                      </td>
                      <td>
                        <small className="text-muted">
                          {new Date(category.updatedAt).toLocaleDateString()}
                        </small>
                      </td>
                      <td>
                        <ButtonGroup size="sm">
                          <Button 
                            variant="outline-primary" 
                            onClick={() => handleViewCategory(category)}
                          >
                            <FaEye />
                          </Button>
                          <Button 
                            variant="outline-secondary" 
                            onClick={() => handleEditCategory(category)}
                          >
                            <FaEdit />
                          </Button>
                          <Button 
                            variant="outline-danger" 
                            onClick={() => handleDeleteCategory(category)}
                            disabled={category.listingCount > 0}
                          >
                            <FaTrash />
                          </Button>
                        </ButtonGroup>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>

              {filteredCategories.length === 0 && (
                <div className="empty-state">
                  <FaFolder size={48} className="text-muted mb-3" />
                  <h5>No categories found</h5>
                  <p className="text-muted">
                    {searchTerm ? 'No categories match your search criteria.' : 'Start by creating your first category.'}
                  </p>
                  {!searchTerm && (
                    <Button variant="primary" onClick={handleCreateCategory}>
                      <FaPlus className="me-1" />
                      Create Category
                    </Button>
                  )}
                </div>
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Category Modal */}
      <Modal show={showModal} onHide={() => setShowModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>
            {modalMode === 'create' ? 'Create Category' : 
             modalMode === 'edit' ? 'Edit Category' : 'View Category'}
          </Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleSubmitForm}>
          <Modal.Body>
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Category Name *</Form.Label>
                  <Form.Control
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    required
                    disabled={modalMode === 'view'}
                    placeholder="Enter category name"
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Slug</Form.Label>
                  <Form.Control
                    type="text"
                    value={formData.slug}
                    onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                    disabled={modalMode === 'view'}
                    placeholder="Auto-generated from name"
                  />
                </Form.Group>
              </Col>
            </Row>

            <Form.Group className="mb-3">
              <Form.Label>Description</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                disabled={modalMode === 'view'}
                placeholder="Enter category description"
              />
            </Form.Group>

            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Parent Category</Form.Label>
                  <Form.Select
                    value={formData.parentId || ''}
                    onChange={(e) => setFormData({ ...formData, parentId: e.target.value ? parseInt(e.target.value) : null })}
                    disabled={modalMode === 'view'}
                  >
                    <option value="">None (Root Category)</option>
                    {getParentOptions().map(cat => (
                      <option key={cat.id} value={cat.id}>{cat.name}</option>
                    ))}
                  </Form.Select>
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Sort Order</Form.Label>
                  <Form.Control
                    type="number"
                    value={formData.sortOrder}
                    onChange={(e) => setFormData({ ...formData, sortOrder: parseInt(e.target.value) || 0 })}
                    disabled={modalMode === 'view'}
                    min="0"
                  />
                </Form.Group>
              </Col>
            </Row>

            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Icon Class</Form.Label>
                  <Form.Control
                    type="text"
                    value={formData.icon}
                    onChange={(e) => setFormData({ ...formData, icon: e.target.value })}
                    disabled={modalMode === 'view'}
                    placeholder="e.g., fa-laptop-code"
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Color</Form.Label>
                  <Form.Control
                    type="color"
                    value={formData.color}
                    onChange={(e) => setFormData({ ...formData, color: e.target.value })}
                    disabled={modalMode === 'view'}
                  />
                </Form.Group>
              </Col>
            </Row>

            <Form.Group className="mb-3">
              <Form.Check
                type="checkbox"
                label="Active"
                checked={formData.isActive}
                onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                disabled={modalMode === 'view'}
              />
            </Form.Group>

            <hr />

            <h6>SEO Settings</h6>
            <Form.Group className="mb-3">
              <Form.Label>Meta Title</Form.Label>
              <Form.Control
                type="text"
                value={formData.metaTitle}
                onChange={(e) => setFormData({ ...formData, metaTitle: e.target.value })}
                disabled={modalMode === 'view'}
                placeholder="SEO title for this category"
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Meta Description</Form.Label>
              <Form.Control
                as="textarea"
                rows={2}
                value={formData.metaDescription}
                onChange={(e) => setFormData({ ...formData, metaDescription: e.target.value })}
                disabled={modalMode === 'view'}
                placeholder="SEO description for this category"
              />
            </Form.Group>

            {modalMode === 'view' && selectedCategory && (
              <>
                <hr />
                <h6>Statistics</h6>
                <Row>
                  <Col sm={6}>
                    <strong>Listings:</strong> {selectedCategory.listingCount}
                  </Col>
                  <Col sm={6}>
                    <strong>Created:</strong> {new Date(selectedCategory.createdAt).toLocaleDateString()}
                  </Col>
                </Row>
              </>
            )}
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setShowModal(false)}>
              {modalMode === 'view' ? 'Close' : 'Cancel'}
            </Button>
            {modalMode !== 'view' && (
              <Button type="submit" variant="primary" disabled={loading}>
                {loading ? (
                  <><Spinner animation="border" size="sm" className="me-1" />Saving...</>
                ) : (
                  modalMode === 'create' ? 'Create Category' : 'Update Category'
                )}
              </Button>
            )}
          </Modal.Footer>
        </Form>
      </Modal>
    </Container>
  );
};

export default CategoryManager;