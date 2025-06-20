import React, { useState, useEffect } from 'react';
import './BundleRecommendations.css';

const BundleRecommendations = () => {
  const [bundles, setBundles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [sortBy, setSortBy] = useState('popularity');

  // Mock data for demonstration
  useEffect(() => {
    const fetchBundles = async () => {
      setLoading(true);
      
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      const mockBundles = [
        {
          id: 1,
          title: 'Complete Web Development Bootcamp',
          description: 'Master full-stack web development with this comprehensive bundle',
          vendor: 'TechEdu Pro',
          category: 'programming',
          bundlePrice: 199.99,
          originalPrice: 399.99,
          savings: 200.00,
          savingsPercentage: 50,
          rating: 4.8,
          reviews: 3421,
          students: 15678,
          image: '/api/placeholder/400/250',
          badge: 'Best Value',
          courses: [
            {
              id: 101,
              title: 'HTML & CSS Fundamentals',
              duration: '8 hours',
              level: 'Beginner',
              price: 79.99
            },
            {
              id: 102,
              title: 'JavaScript Mastery',
              duration: '12 hours',
              level: 'Intermediate',
              price: 99.99
            },
            {
              id: 103,
              title: 'React Development',
              duration: '15 hours',
              level: 'Advanced',
              price: 119.99
            },
            {
              id: 104,
              title: 'Node.js Backend',
              duration: '10 hours',
              level: 'Intermediate',
              price: 99.99
            }
          ],
          features: [
            'Lifetime Access',
            'Certificate of Completion',
            '24/7 Support',
            'Mobile Access',
            'Downloadable Resources'
          ],
          popularity: 95,
          lastUpdated: '2024-01-15'
        },
        {
          id: 2,
          title: 'Digital Marketing Master Bundle',
          description: 'Complete digital marketing education from beginner to expert',
          vendor: 'Marketing Guru',
          category: 'marketing',
          bundlePrice: 149.99,
          originalPrice: 299.99,
          savings: 150.00,
          savingsPercentage: 50,
          rating: 4.7,
          reviews: 2156,
          students: 8934,
          image: '/api/placeholder/400/250',
          badge: 'Popular',
          courses: [
            {
              id: 201,
              title: 'SEO Fundamentals',
              duration: '6 hours',
              level: 'Beginner',
              price: 69.99
            },
            {
              id: 202,
              title: 'Social Media Marketing',
              duration: '8 hours',
              level: 'Intermediate',
              price: 89.99
            },
            {
              id: 203,
              title: 'Google Ads Mastery',
              duration: '10 hours',
              level: 'Advanced',
              price: 109.99
            },
            {
              id: 204,
              title: 'Email Marketing',
              duration: '5 hours',
              level: 'Beginner',
              price: 59.99
            }
          ],
          features: [
            'Lifetime Access',
            'Real Campaign Examples',
            'Templates & Tools',
            'Community Access',
            'Monthly Updates'
          ],
          popularity: 87,
          lastUpdated: '2024-01-12'
        },
        {
          id: 3,
          title: 'Data Science Complete Path',
          description: 'From Python basics to machine learning and AI applications',
          vendor: 'DataLearn Academy',
          category: 'data-science',
          bundlePrice: 249.99,
          originalPrice: 499.99,
          savings: 250.00,
          savingsPercentage: 50,
          rating: 4.9,
          reviews: 1876,
          students: 6543,
          image: '/api/placeholder/400/250',
          badge: 'Premium',
          courses: [
            {
              id: 301,
              title: 'Python for Data Science',
              duration: '12 hours',
              level: 'Beginner',
              price: 99.99
            },
            {
              id: 302,
              title: 'Statistics & Probability',
              duration: '10 hours',
              level: 'Intermediate',
              price: 89.99
            },
            {
              id: 303,
              title: 'Machine Learning',
              duration: '18 hours',
              level: 'Advanced',
              price: 149.99
            },
            {
              id: 304,
              title: 'Deep Learning & AI',
              duration: '15 hours',
              level: 'Expert',
              price: 159.99
            }
          ],
          features: [
            'Jupyter Notebooks',
            'Real Datasets',
            'Project Portfolio',
            'Career Guidance',
            'Industry Mentorship'
          ],
          popularity: 92,
          lastUpdated: '2024-01-10'
        },
        {
          id: 4,
          title: 'Creative Design Suite',
          description: 'Master graphic design, UI/UX, and digital art creation',
          vendor: 'Design Studio Pro',
          category: 'design',
          bundlePrice: 179.99,
          originalPrice: 349.99,
          savings: 170.00,
          savingsPercentage: 49,
          rating: 4.6,
          reviews: 2987,
          students: 11234,
          image: '/api/placeholder/400/250',
          badge: 'Creative',
          courses: [
            {
              id: 401,
              title: 'Adobe Photoshop Mastery',
              duration: '14 hours',
              level: 'Beginner',
              price: 89.99
            },
            {
              id: 402,
              title: 'UI/UX Design Principles',
              duration: '12 hours',
              level: 'Intermediate',
              price: 99.99
            },
            {
              id: 403,
              title: 'Logo & Brand Design',
              duration: '8 hours',
              level: 'Intermediate',
              price: 79.99
            },
            {
              id: 404,
              title: 'Digital Illustration',
              duration: '10 hours',
              level: 'Advanced',
              price: 89.99
            }
          ],
          features: [
            'Design Templates',
            'Software Licenses',
            'Portfolio Review',
            'Client Project Simulation',
            'Industry Connections'
          ],
          popularity: 84,
          lastUpdated: '2024-01-08'
        }
      ];

      setBundles(mockBundles);
      setLoading(false);
    };

    fetchBundles();
  }, [selectedCategory, sortBy]);

  const categories = [
    { value: 'all', label: 'All Categories', icon: '📚' },
    { value: 'programming', label: 'Programming', icon: '💻' },
    { value: 'marketing', label: 'Marketing', icon: '📈' },
    { value: 'data-science', label: 'Data Science', icon: '📊' },
    { value: 'design', label: 'Design', icon: '🎨' },
    { value: 'business', label: 'Business', icon: '💼' }
  ];

  const sortOptions = [
    { value: 'popularity', label: 'Most Popular' },
    { value: 'price-low', label: 'Price: Low to High' },
    { value: 'price-high', label: 'Price: High to Low' },
    { value: 'rating', label: 'Highest Rated' },
    { value: 'newest', label: 'Newest First' },
    { value: 'savings', label: 'Best Savings' }
  ];

  const getFilteredBundles = () => {
    let filtered = bundles;
    
    if (selectedCategory !== 'all') {
      filtered = filtered.filter(bundle => bundle.category === selectedCategory);
    }
    
    // Sort bundles
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'price-low':
          return a.bundlePrice - b.bundlePrice;
        case 'price-high':
          return b.bundlePrice - a.bundlePrice;
        case 'rating':
          return b.rating - a.rating;
        case 'newest':
          return new Date(b.lastUpdated) - new Date(a.lastUpdated);
        case 'savings':
          return b.savingsPercentage - a.savingsPercentage;
        case 'popularity':
        default:
          return b.popularity - a.popularity;
      }
    });
    
    return filtered;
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

  const calculateTotalDuration = (courses) => {
    return courses.reduce((total, course) => {
      const hours = parseInt(course.duration.split(' ')[0]);
      return total + hours;
    }, 0);
  };

  if (loading) {
    return (
      <div className="bundle-recommendations">
        <div className="loading-state">
          <div className="loading-spinner"></div>
          <p>Loading bundle recommendations...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bundle-recommendations">
      <div className="section-header">
        <h2>Course Bundles & Packages</h2>
        <p>Save big with our carefully curated course bundles designed for complete skill mastery</p>
      </div>
      
      <div className="bundle-controls">
        <div className="category-filters">
          {categories.map(category => (
            <button
              key={category.value}
              className={`category-filter ${selectedCategory === category.value ? 'active' : ''}`}
              onClick={() => setSelectedCategory(category.value)}
            >
              <span className="category-icon">{category.icon}</span>
              <span className="category-label">{category.label}</span>
            </button>
          ))}
        </div>
        
        <div className="sort-controls">
          <label htmlFor="sort-select">Sort by:</label>
          <select 
            id="sort-select"
            value={sortBy} 
            onChange={(e) => setSortBy(e.target.value)}
            className="sort-select"
          >
            {sortOptions.map(option => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      </div>
      
      <div className="bundles-grid">
        {getFilteredBundles().map(bundle => (
          <div key={bundle.id} className="bundle-card">
            <div className="bundle-image">
              <img src={bundle.image} alt={bundle.title} />
              <div className={`bundle-badge ${bundle.badge.toLowerCase().replace(/\s+/g, '-')}`}>
                {bundle.badge}
              </div>
              <div className="savings-badge">
                Save {bundle.savingsPercentage}%
              </div>
            </div>
            
            <div className="bundle-content">
              <div className="bundle-header">
                <h3 className="bundle-title">{bundle.title}</h3>
                <p className="bundle-vendor">by {bundle.vendor}</p>
                <p className="bundle-description">{bundle.description}</p>
              </div>
              
              <div className="bundle-stats">
                <div className="rating">
                  <div className="stars">
                    {renderStars(bundle.rating)}
                  </div>
                  <span className="rating-value">{bundle.rating}</span>
                  <span className="reviews-count">({bundle.reviews.toLocaleString()} reviews)</span>
                </div>
                
                <div className="bundle-metrics">
                  <div className="metric">
                    <span className="metric-icon">👥</span>
                    <span className="metric-value">{bundle.students.toLocaleString()}</span>
                    <span className="metric-label">students</span>
                  </div>
                  <div className="metric">
                    <span className="metric-icon">📚</span>
                    <span className="metric-value">{bundle.courses.length}</span>
                    <span className="metric-label">courses</span>
                  </div>
                  <div className="metric">
                    <span className="metric-icon">⏱️</span>
                    <span className="metric-value">{calculateTotalDuration(bundle.courses)}h</span>
                    <span className="metric-label">total</span>
                  </div>
                </div>
              </div>
              
              <div className="courses-preview">
                <h4>Included Courses:</h4>
                <div className="courses-list">
                  {bundle.courses.map(course => (
                    <div key={course.id} className="course-item">
                      <div className="course-info">
                        <span className="course-title">{course.title}</span>
                        <div className="course-meta">
                          <span className="course-duration">{course.duration}</span>
                          <span className="course-level">{course.level}</span>
                          <span className="course-price">{formatPrice(course.price)}</span>
                        </div>
                      </div>
                      <div className="course-check">✓</div>
                    </div>
                  ))}
                </div>
              </div>
              
              <div className="bundle-features">
                <h4>What's Included:</h4>
                <div className="features-list">
                  {bundle.features.map((feature, index) => (
                    <div key={index} className="feature-item">
                      <span className="feature-icon">✓</span>
                      <span className="feature-text">{feature}</span>
                    </div>
                  ))}
                </div>
              </div>
              
              <div className="bundle-footer">
                <div className="pricing">
                  <div className="price-breakdown">
                    <span className="original-price">{formatPrice(bundle.originalPrice)}</span>
                    <span className="bundle-price">{formatPrice(bundle.bundlePrice)}</span>
                  </div>
                  <div className="savings">
                    <span className="savings-text">You save {formatPrice(bundle.savings)}</span>
                  </div>
                </div>
                
                <div className="bundle-actions">
                  <button className="btn-secondary">
                    <span className="icon">👁️</span>
                    Preview Bundle
                  </button>
                  <button className="btn-primary">
                    <span className="icon">🛒</span>
                    Buy Bundle
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
      
      {getFilteredBundles().length === 0 && (
        <div className="empty-state">
          <div className="empty-icon">📦</div>
          <h3>No bundles found</h3>
          <p>Try adjusting your filters or check back later for new bundles.</p>
        </div>
      )}
      
      <div className="section-footer">
        <div className="bundle-benefits">
          <div className="benefit">
            <span className="benefit-icon">💰</span>
            <h4>Save More</h4>
            <p>Get multiple courses at a fraction of individual prices</p>
          </div>
          <div className="benefit">
            <span className="benefit-icon">🎯</span>
            <h4>Structured Learning</h4>
            <p>Carefully curated course sequences for optimal learning</p>
          </div>
          <div className="benefit">
            <span className="benefit-icon">🏆</span>
            <h4>Complete Mastery</h4>
            <p>Comprehensive coverage from beginner to expert level</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BundleRecommendations;