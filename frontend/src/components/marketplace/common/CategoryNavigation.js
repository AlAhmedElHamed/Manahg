import React, { useState } from 'react';
import { Row, Col, Card, Badge, Dropdown, Button } from 'react-bootstrap';
import { FaChevronDown, FaChevronRight, FaLayerGroup, FaGraduationCap, FaCertificate, FaPuzzlePiece, FaPalette, FaCogs } from 'react-icons/fa';
import './CategoryNavigation.css';

/**
 * Category Navigation Component
 * 
 * Features:
 * - Hierarchical category display
 * - Expandable subcategories
 * - Category icons and colors
 * - Item counts
 * - Responsive grid layout
 */
const CategoryNavigation = ({ 
  categories = [], 
  onCategorySelect, 
  selectedCategory = null,
  showSubcategories = true,
  layout = 'grid', // 'grid', 'list', 'dropdown'
  maxVisible = 6
}) => {
  const [expandedCategories, setExpandedCategories] = useState(new Set());
  
  // Category icons mapping
  const categoryIcons = {
    'learning-content': FaGraduationCap,
    'certificates': FaCertificate,
    'tools-integrations': FaPuzzlePiece,
    'design-assets': FaPalette,
    'services': FaCogs,
    'default': FaLayerGroup
  };
  
  // Category colors mapping
  const categoryColors = {
    'learning-content': '#007bff',
    'certificates': '#28a745',
    'tools-integrations': '#ffc107',
    'design-assets': '#e83e8c',
    'services': '#6f42c1',
    'default': '#6c757d'
  };
  
  // Toggle category expansion
  const toggleCategory = (categoryId) => {
    const newExpanded = new Set(expandedCategories);
    if (newExpanded.has(categoryId)) {
      newExpanded.delete(categoryId);
    } else {
      newExpanded.add(categoryId);
    }
    setExpandedCategories(newExpanded);
  };
  
  // Handle category click
  const handleCategoryClick = (category) => {
    onCategorySelect?.(category.slug, category);
  };
  
  // Handle subcategory click
  const handleSubcategoryClick = (subcategory, parentCategory) => {
    onCategorySelect?.(subcategory.slug, subcategory, parentCategory);
  };
  
  // Get category icon
  const getCategoryIcon = (category) => {
    const IconComponent = categoryIcons[category.slug] || categoryIcons.default;
    return IconComponent;
  };
  
  // Get category color
  const getCategoryColor = (category) => {
    return categoryColors[category.slug] || categoryColors.default;
  };
  
  // Filter main categories (no parent)
  const mainCategories = categories.filter(cat => !cat.parent);
  
  // Get subcategories for a parent category
  const getSubcategories = (parentId) => {
    return categories.filter(cat => cat.parent === parentId);
  };
  
  // Render dropdown layout
  if (layout === 'dropdown') {
    return (
      <div className="category-navigation-dropdown">
        <Dropdown>
          <Dropdown.Toggle variant="outline-primary" className="w-100">
            <FaLayerGroup className="me-2" />
            {selectedCategory ? selectedCategory.name : 'All Categories'}
          </Dropdown.Toggle>
          
          <Dropdown.Menu className="w-100">
            <Dropdown.Item onClick={() => onCategorySelect?.(null)}>
              All Categories
            </Dropdown.Item>
            <Dropdown.Divider />
            
            {mainCategories.map((category) => {
              const IconComponent = getCategoryIcon(category);
              const subcategories = getSubcategories(category._id);
              
              return (
                <React.Fragment key={category._id}>
                  <Dropdown.Item 
                    onClick={() => handleCategoryClick(category)}
                    className="category-dropdown-item"
                  >
                    <IconComponent 
                      className="me-2" 
                      style={{ color: getCategoryColor(category) }} 
                    />
                    {category.name}
                    <Badge bg="light" text="dark" className="ms-auto">
                      {category.itemCount || 0}
                    </Badge>
                  </Dropdown.Item>
                  
                  {subcategories.map((subcategory) => (
                    <Dropdown.Item 
                      key={subcategory._id}
                      onClick={() => handleSubcategoryClick(subcategory, category)}
                      className="subcategory-dropdown-item"
                    >
                      <span className="ms-3">{subcategory.name}</span>
                      <Badge bg="light" text="dark" className="ms-auto">
                        {subcategory.itemCount || 0}
                      </Badge>
                    </Dropdown.Item>
                  ))}
                  
                  {subcategories.length > 0 && <Dropdown.Divider />}
                </React.Fragment>
              );
            })}
          </Dropdown.Menu>
        </Dropdown>
      </div>
    );
  }
  
  // Render list layout
  if (layout === 'list') {
    return (
      <div className="category-navigation-list">
        <div className="category-list">
          {mainCategories.slice(0, maxVisible).map((category) => {
            const IconComponent = getCategoryIcon(category);
            const subcategories = getSubcategories(category._id);
            const isExpanded = expandedCategories.has(category._id);
            
            return (
              <div key={category._id} className="category-list-item">
                <div 
                  className={`category-header ${
                    selectedCategory?._id === category._id ? 'active' : ''
                  }`}
                  onClick={() => handleCategoryClick(category)}
                >
                  <div className="category-info">
                    <IconComponent 
                      className="category-icon" 
                      style={{ color: getCategoryColor(category) }} 
                    />
                    <span className="category-name">{category.name}</span>
                    <Badge bg="light" text="dark" className="ms-auto">
                      {category.itemCount || 0}
                    </Badge>
                  </div>
                  
                  {showSubcategories && subcategories.length > 0 && (
                    <Button
                      variant="link"
                      size="sm"
                      className="expand-button"
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleCategory(category._id);
                      }}
                    >
                      {isExpanded ? <FaChevronDown /> : <FaChevronRight />}
                    </Button>
                  )}
                </div>
                
                {showSubcategories && isExpanded && subcategories.length > 0 && (
                  <div className="subcategory-list">
                    {subcategories.map((subcategory) => (
                      <div
                        key={subcategory._id}
                        className={`subcategory-item ${
                          selectedCategory?._id === subcategory._id ? 'active' : ''
                        }`}
                        onClick={() => handleSubcategoryClick(subcategory, category)}
                      >
                        <span className="subcategory-name">{subcategory.name}</span>
                        <Badge bg="light" text="dark" className="ms-auto">
                          {subcategory.itemCount || 0}
                        </Badge>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    );
  }
  
  // Render grid layout (default)
  return (
    <div className="category-navigation-grid">
      <Row>
        {mainCategories.slice(0, maxVisible).map((category) => {
          const IconComponent = getCategoryIcon(category);
          const subcategories = getSubcategories(category._id);
          const isExpanded = expandedCategories.has(category._id);
          
          return (
            <Col key={category._id} lg={4} md={6} className="mb-4">
              <Card 
                className={`category-card h-100 ${
                  selectedCategory?._id === category._id ? 'active' : ''
                }`}
              >
                <Card.Body>
                  <div 
                    className="category-header cursor-pointer"
                    onClick={() => handleCategoryClick(category)}
                  >
                    <div className="category-icon-wrapper mb-3">
                      <IconComponent 
                        className="category-icon" 
                        style={{ color: getCategoryColor(category) }}
                        size={32}
                      />
                    </div>
                    
                    <Card.Title className="category-title">
                      {category.name}
                    </Card.Title>
                    
                    <Card.Text className="category-description text-muted">
                      {category.description}
                    </Card.Text>
                    
                    <div className="category-stats">
                      <Badge bg="primary" className="item-count-badge">
                        {category.itemCount || 0} items
                      </Badge>
                    </div>
                  </div>
                  
                  {showSubcategories && subcategories.length > 0 && (
                    <>
                      <hr className="my-3" />
                      
                      <div className="subcategories-section">
                        <div className="subcategories-header">
                          <Button
                            variant="link"
                            size="sm"
                            className="p-0 subcategories-toggle"
                            onClick={() => toggleCategory(category._id)}
                          >
                            <small className="text-muted">
                              {isExpanded ? 'Hide' : 'Show'} subcategories
                            </small>
                            {isExpanded ? <FaChevronDown className="ms-1" /> : <FaChevronRight className="ms-1" />}
                          </Button>
                        </div>
                        
                        {isExpanded && (
                          <div className="subcategories-list mt-2">
                            {subcategories.map((subcategory) => (
                              <div
                                key={subcategory._id}
                                className={`subcategory-item ${
                                  selectedCategory?._id === subcategory._id ? 'active' : ''
                                }`}
                                onClick={() => handleSubcategoryClick(subcategory, category)}
                              >
                                <span className="subcategory-name">{subcategory.name}</span>
                                <Badge bg="light" text="dark" size="sm">
                                  {subcategory.itemCount || 0}
                                </Badge>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </>
                  )}
                </Card.Body>
              </Card>
            </Col>
          );
        })}
      </Row>
      
      {mainCategories.length > maxVisible && (
        <div className="text-center mt-4">
          <Button 
            variant="outline-primary"
            onClick={() => onCategorySelect?.('all')}
          >
            View All {mainCategories.length} Categories
          </Button>
        </div>
      )}
    </div>
  );
};

export default CategoryNavigation;