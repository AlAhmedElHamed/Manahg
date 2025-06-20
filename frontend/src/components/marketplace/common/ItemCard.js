import React, { useState } from 'react';
import { Card, Badge, Button, OverlayTrigger, Tooltip } from 'react-bootstrap';
import { FaStar, FaHeart, FaRegHeart, FaDownload, FaEye, FaShoppingCart, FaCrown, FaFire, FaArrowUp, FaGraduationCap, FaCertificate, FaPuzzlePiece, FaPalette, FaCogs } from 'react-icons/fa';
import { useAuth } from '../../../contexts/AuthContext';
import './ItemCard.css';

/**
 * Marketplace Item Card Component
 * 
 * Features:
 * - Responsive card layout
 * - Item type indicators
 * - Rating display
 * - Favorite functionality
 * - Price display
 * - Action buttons
 * - Badges for featured/trending items
 */
const ItemCard = ({ 
  item, 
  onClick, 
  onFavorite,
  onAddToCart,
  showBadge = null, // 'featured', 'trending', 'new', 'bestseller'
  size = 'md', // 'sm', 'md', 'lg'
  showActions = true,
  className = ''
}) => {
  const { user, isAuthenticated } = useAuth();
  const [isFavorited, setIsFavorited] = useState(item.isFavorited || false);
  const [isLoading, setIsLoading] = useState(false);
  
  // Item type icons
  const typeIcons = {
    course: FaGraduationCap,
    certificate: FaCertificate,
    integration: FaPuzzlePiece,
    template: FaPalette,
    service: FaCogs
  };
  
  // Badge configurations
  const badgeConfigs = {
    featured: { icon: FaCrown, color: 'warning', text: 'Featured' },
    trending: { icon: FaArrowUp, color: 'success', text: 'Trending' },
    new: { icon: FaFire, color: 'danger', text: 'New' },
    bestseller: { icon: FaStar, color: 'primary', text: 'Bestseller' }
  };
  
  // Handle favorite toggle
  const handleFavoriteToggle = async (e) => {
    e.stopPropagation();
    
    if (!isAuthenticated) {
      // Redirect to login or show login modal
      return;
    }
    
    setIsLoading(true);
    try {
      const newFavoriteState = !isFavorited;
      setIsFavorited(newFavoriteState);
      await onFavorite?.(item._id, newFavoriteState);
    } catch (error) {
      // Revert on error
      setIsFavorited(!isFavorited);
      console.error('Error toggling favorite:', error);
    } finally {
      setIsLoading(false);
    }
  };
  
  // Handle add to cart
  const handleAddToCart = async (e) => {
    e.stopPropagation();
    
    if (!isAuthenticated) {
      // Redirect to login or show login modal
      return;
    }
    
    setIsLoading(true);
    try {
      await onAddToCart?.(item._id);
    } catch (error) {
      console.error('Error adding to cart:', error);
    } finally {
      setIsLoading(false);
    }
  };
  
  // Format price
  const formatPrice = (price) => {
    if (price === 0) return 'Free';
    return `$${price.toFixed(2)}`;
  };
  
  // Format rating
  const formatRating = (rating) => {
    return rating ? rating.toFixed(1) : '0.0';
  };
  
  // Get type icon
  const TypeIcon = typeIcons[item.type] || typeIcons.course;
  
  // Get badge configuration
  const badgeConfig = showBadge ? badgeConfigs[showBadge] : null;
  
  return (
    <Card 
      className={`marketplace-item-card ${size} ${className} ${onClick ? 'cursor-pointer' : ''}`}
      onClick={onClick}
    >
      {/* Item Image */}
      <div className="item-image-container">
        <Card.Img 
          variant="top" 
          src={item.images?.[0] || '/images/placeholder-item.svg'} 
          alt={item.title}
          className="item-image"
        />
        
        {/* Badge Overlay */}
        {badgeConfig && (
          <Badge 
            bg={badgeConfig.color} 
            className="item-badge"
          >
            <badgeConfig.icon className="me-1" />
            {badgeConfig.text}
          </Badge>
        )}
        
        {/* Favorite Button */}
        {showActions && (
          <OverlayTrigger
            placement="top"
            overlay={<Tooltip>{isFavorited ? 'Remove from favorites' : 'Add to favorites'}</Tooltip>}
          >
            <Button
              variant="link"
              className="favorite-button"
              onClick={handleFavoriteToggle}
              disabled={isLoading}
            >
              {isFavorited ? (
                <FaHeart className="text-danger" />
              ) : (
                <FaRegHeart className="text-white" />
              )}
            </Button>
          </OverlayTrigger>
        )}
        
        {/* Type Indicator */}
        <div className="item-type-indicator">
          <TypeIcon className="type-icon" />
        </div>
      </div>
      
      <Card.Body className="item-body">
        {/* Item Title */}
        <Card.Title className="item-title">
          {item.title}
        </Card.Title>
        
        {/* Vendor Info */}
        <div className="vendor-info mb-2">
          <small className="text-muted">
            by <span className="vendor-name">{item.vendor?.name || 'Unknown Vendor'}</span>
          </small>
        </div>
        
        {/* Item Description */}
        <Card.Text className="item-description">
          {item.shortDescription || item.description}
        </Card.Text>
        
        {/* Rating and Stats */}
        <div className="item-stats mb-3">
          <div className="rating-section">
            <div className="rating-stars">
              {[...Array(5)].map((_, index) => (
                <FaStar
                  key={index}
                  className={index < Math.floor(item.averageRating || 0) ? 'star-filled' : 'star-empty'}
                />
              ))}
            </div>
            <span className="rating-value">{formatRating(item.averageRating)}</span>
            <span className="rating-count">({item.reviewCount || 0})</span>
          </div>
          
          <div className="item-metrics">
            <span className="metric">
              <FaDownload className="me-1" />
              {item.downloadCount || 0}
            </span>
            <span className="metric">
              <FaEye className="me-1" />
              {item.viewCount || 0}
            </span>
          </div>
        </div>
        
        {/* Tags */}
        {item.tags && item.tags.length > 0 && (
          <div className="item-tags mb-3">
            {item.tags.slice(0, 3).map((tag, index) => (
              <Badge key={index} bg="light" text="dark" className="tag-badge">
                {tag}
              </Badge>
            ))}
            {item.tags.length > 3 && (
              <Badge bg="light" text="dark" className="tag-badge">
                +{item.tags.length - 3}
              </Badge>
            )}
          </div>
        )}
        
        {/* Price and Actions */}
        <div className="item-footer">
          <div className="price-section">
            <span className="current-price">
              {formatPrice(item.pricing?.currentPrice || item.price || 0)}
            </span>
            {item.pricing?.originalPrice && item.pricing.originalPrice > item.pricing.currentPrice && (
              <span className="original-price">
                {formatPrice(item.pricing.originalPrice)}
              </span>
            )}
          </div>
          
          {showActions && (
            <div className="action-buttons">
              {item.pricing?.currentPrice > 0 ? (
                <Button
                  variant="primary"
                  size="sm"
                  onClick={handleAddToCart}
                  disabled={isLoading}
                >
                  <FaShoppingCart className="me-1" />
                  Add to Cart
                </Button>
              ) : (
                <Button
                  variant="success"
                  size="sm"
                  onClick={handleAddToCart}
                  disabled={isLoading}
                >
                  <FaDownload className="me-1" />
                  Get Free
                </Button>
              )}
            </div>
          )}
        </div>
      </Card.Body>
    </Card>
  );
};

export default ItemCard;