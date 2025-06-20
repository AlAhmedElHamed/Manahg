import React, { useState, useEffect } from 'react';
import './FeaturedTrending.css';

const FeaturedTrending = () => {
  const [activeTab, setActiveTab] = useState('featured');
  const [loading, setLoading] = useState(true);
  const [featuredItems, setFeaturedItems] = useState([]);
  const [trendingItems, setTrendingItems] = useState([]);
  const [newItems, setNewItems] = useState([]);
  const [topRated, setTopRated] = useState([]);
  const [timeRange, setTimeRange] = useState('week');

  // Mock data for demonstration
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      const mockFeatured = [
        {
          id: 1,
          title: 'Advanced React Development Course',
          vendor: 'TechEdu Pro',
          price: 89.99,
          originalPrice: 129.99,
          rating: 4.8,
          reviews: 2341,
          image: '/api/placeholder/300/200',
          badge: 'Editor\'s Choice',
          discount: 31,
          category: 'Programming',
          description: 'Master advanced React concepts with real-world projects'
        },
        {
          id: 2,
          title: 'Digital Marketing Masterclass',
          vendor: 'Marketing Guru',
          price: 67.99,
          originalPrice: 99.99,
          rating: 4.7,
          reviews: 1876,
          image: '/api/placeholder/300/200',
          badge: 'Best Seller',
          discount: 32,
          category: 'Marketing',
          description: 'Complete guide to modern digital marketing strategies'
        },
        {
          id: 3,
          title: 'UI/UX Design Fundamentals',
          vendor: 'Design Studio',
          price: 54.99,
          originalPrice: 79.99,
          rating: 4.9,
          reviews: 3421,
          image: '/api/placeholder/300/200',
          badge: 'Featured',
          discount: 31,
          category: 'Design',
          description: 'Learn design principles that create amazing user experiences'
        },
        {
          id: 4,
          title: 'Data Science with Python',
          vendor: 'DataLearn',
          price: 94.99,
          originalPrice: 149.99,
          rating: 4.6,
          reviews: 1654,
          image: '/api/placeholder/300/200',
          badge: 'Hot',
          discount: 37,
          category: 'Data Science',
          description: 'Complete data science bootcamp with hands-on projects'
        }
      ];

      const mockTrending = [
        {
          id: 5,
          title: 'Machine Learning Basics',
          vendor: 'AI Academy',
          price: 79.99,
          rating: 4.5,
          reviews: 987,
          image: '/api/placeholder/300/200',
          trendScore: 95,
          growth: '+234%',
          category: 'AI/ML',
          enrollments: 5432,
          timeframe: 'This week'
        },
        {
          id: 6,
          title: 'Cryptocurrency Trading',
          vendor: 'CryptoMaster',
          price: 129.99,
          rating: 4.3,
          reviews: 1234,
          image: '/api/placeholder/300/200',
          trendScore: 89,
          growth: '+187%',
          category: 'Finance',
          enrollments: 3876,
          timeframe: 'This week'
        },
        {
          id: 7,
          title: 'Mobile App Development',
          vendor: 'AppDev Pro',
          price: 99.99,
          rating: 4.7,
          reviews: 2156,
          image: '/api/placeholder/300/200',
          trendScore: 87,
          growth: '+156%',
          category: 'Mobile Dev',
          enrollments: 4321,
          timeframe: 'This week'
        }
      ];

      const mockNew = [
        {
          id: 8,
          title: 'Blockchain Development',
          vendor: 'BlockchainEdu',
          price: 149.99,
          rating: 4.4,
          reviews: 234,
          image: '/api/placeholder/300/200',
          releaseDate: '2024-01-15',
          category: 'Blockchain',
          isNew: true,
          earlyBird: true
        },
        {
          id: 9,
          title: 'Cloud Architecture',
          vendor: 'CloudMaster',
          price: 119.99,
          rating: 4.6,
          reviews: 156,
          image: '/api/placeholder/300/200',
          releaseDate: '2024-01-12',
          category: 'Cloud Computing',
          isNew: true,
          earlyBird: false
        }
      ];

      const mockTopRated = [
        {
          id: 10,
          title: 'Photography Masterclass',
          vendor: 'PhotoPro',
          price: 89.99,
          rating: 4.9,
          reviews: 4567,
          image: '/api/placeholder/300/200',
          category: 'Photography',
          completionRate: 94,
          satisfaction: 98
        },
        {
          id: 11,
          title: 'Business Strategy',
          vendor: 'BizLearn',
          price: 199.99,
          rating: 4.8,
          reviews: 3421,
          image: '/api/placeholder/300/200',
          category: 'Business',
          completionRate: 91,
          satisfaction: 96
        }
      ];

      setFeaturedItems(mockFeatured);
      setTrendingItems(mockTrending);
      setNewItems(mockNew);
      setTopRated(mockTopRated);
      setLoading(false);
    };

    fetchData();
  }, [timeRange]);

  const getCurrentItems = () => {
    switch (activeTab) {
      case 'featured': return featuredItems;
      case 'trending': return trendingItems;
      case 'new': return newItems;
      case 'top-rated': return topRated;
      default: return featuredItems;
    }
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(price);
  };

  const renderStars = (rating) => {
    const stars = [];
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 !== 0;

    for (let i = 0; i < fullStars; i++) {
      stars.push(<span key={i} className="star filled">★</span>);
    }

    if (hasHalfStar) {
      stars.push(<span key="half" className="star half">★</span>);
    }

    const emptyStars = 5 - Math.ceil(rating);
    for (let i = 0; i < emptyStars; i++) {
      stars.push(<span key={`empty-${i}`} className="star empty">★</span>);
    }

    return stars;
  };

  const renderItemCard = (item) => {
    return (
      <div key={item.id} className="discovery-card">
        <div className="card-image">
          <img src={item.image} alt={item.title} />
          {item.badge && (
            <div className={`badge ${item.badge.toLowerCase().replace(/[^a-z]/g, '-')}`}>
              {item.badge}
            </div>
          )}
          {item.discount && (
            <div className="discount-badge">
              -{item.discount}%
            </div>
          )}
          {item.isNew && (
            <div className="new-badge">
              NEW
            </div>
          )}
          {item.earlyBird && (
            <div className="early-bird-badge">
              Early Bird
            </div>
          )}
        </div>
        
        <div className="card-content">
          <div className="card-header">
            <h3 className="card-title">{item.title}</h3>
            <p className="card-vendor">by {item.vendor}</p>
          </div>
          
          {item.description && (
            <p className="card-description">{item.description}</p>
          )}
          
          <div className="card-meta">
            <div className="rating">
              <div className="stars">
                {renderStars(item.rating)}
              </div>
              <span className="rating-value">{item.rating}</span>
              <span className="reviews-count">({item.reviews?.toLocaleString()} reviews)</span>
            </div>
            
            {activeTab === 'trending' && (
              <div className="trending-info">
                <div className="trend-score">
                  <span className="trend-icon">📈</span>
                  <span>Trend Score: {item.trendScore}</span>
                </div>
                <div className="growth">
                  <span className="growth-value">{item.growth}</span>
                  <span className="timeframe">{item.timeframe}</span>
                </div>
                <div className="enrollments">
                  {item.enrollments?.toLocaleString()} enrollments
                </div>
              </div>
            )}
            
            {activeTab === 'new' && (
              <div className="new-info">
                <div className="release-date">
                  Released: {new Date(item.releaseDate).toLocaleDateString()}
                </div>
              </div>
            )}
            
            {activeTab === 'top-rated' && (
              <div className="quality-metrics">
                <div className="completion-rate">
                  <span className="metric-label">Completion:</span>
                  <span className="metric-value">{item.completionRate}%</span>
                </div>
                <div className="satisfaction">
                  <span className="metric-label">Satisfaction:</span>
                  <span className="metric-value">{item.satisfaction}%</span>
                </div>
              </div>
            )}
          </div>
          
          <div className="card-footer">
            <div className="pricing">
              {item.originalPrice && (
                <span className="original-price">{formatPrice(item.originalPrice)}</span>
              )}
              <span className="current-price">{formatPrice(item.price)}</span>
            </div>
            
            <div className="card-actions">
              <button className="btn-secondary">
                <span className="icon">👁️</span>
                Preview
              </button>
              <button className="btn-primary">
                <span className="icon">🛒</span>
                Add to Cart
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  };

  if (loading) {
    return (
      <div className="featured-trending">
        <div className="loading-state">
          <div className="loading-spinner"></div>
          <p>Loading featured content...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="featured-trending">
      <div className="section-header">
        <h2>Discover Amazing Content</h2>
        <p>Handpicked courses and trending topics just for you</p>
      </div>
      
      <div className="discovery-controls">
        <div className="tabs">
          <button 
            className={`tab ${activeTab === 'featured' ? 'active' : ''}`}
            onClick={() => setActiveTab('featured')}
          >
            <span className="tab-icon">⭐</span>
            Featured
          </button>
          <button 
            className={`tab ${activeTab === 'trending' ? 'active' : ''}`}
            onClick={() => setActiveTab('trending')}
          >
            <span className="tab-icon">📈</span>
            Trending
          </button>
          <button 
            className={`tab ${activeTab === 'new' ? 'active' : ''}`}
            onClick={() => setActiveTab('new')}
          >
            <span className="tab-icon">🆕</span>
            New Releases
          </button>
          <button 
            className={`tab ${activeTab === 'top-rated' ? 'active' : ''}`}
            onClick={() => setActiveTab('top-rated')}
          >
            <span className="tab-icon">🏆</span>
            Top Rated
          </button>
        </div>
        
        {activeTab === 'trending' && (
          <div className="time-range-selector">
            <label>Time Range:</label>
            <select 
              value={timeRange} 
              onChange={(e) => setTimeRange(e.target.value)}
              className="time-range-select"
            >
              <option value="day">Today</option>
              <option value="week">This Week</option>
              <option value="month">This Month</option>
              <option value="year">This Year</option>
            </select>
          </div>
        )}
      </div>
      
      <div className="discovery-content">
        {getCurrentItems().length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">📚</div>
            <h3>No items found</h3>
            <p>Check back later for new content in this category.</p>
          </div>
        ) : (
          <div className="discovery-grid">
            {getCurrentItems().map(renderItemCard)}
          </div>
        )}
      </div>
      
      <div className="section-footer">
        <button className="btn-outline">
          View All {activeTab.charAt(0).toUpperCase() + activeTab.slice(1)} Items
          <span className="icon">→</span>
        </button>
      </div>
    </div>
  );
};

export default FeaturedTrending;