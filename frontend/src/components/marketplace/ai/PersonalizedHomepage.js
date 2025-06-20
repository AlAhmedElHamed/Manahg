import React, { useState, useEffect } from 'react';
import RecommendationEngine from './RecommendationEngine';
import './PersonalizedHomepage.css';

const PersonalizedHomepage = ({ user }) => {
  const [personalizedData, setPersonalizedData] = useState({
    welcomeMessage: '',
    featuredItems: [],
    trendingCategories: [],
    recentlyViewed: [],
    continueWhere: [],
    quickActions: []
  });
  const [loading, setLoading] = useState(true);
  const [timeOfDay, setTimeOfDay] = useState('');

  // Mock personalized data - replace with actual API calls
  const mockPersonalizedData = {
    welcomeMessage: `Good ${getTimeOfDay()}, ${user?.name || 'there'}! Ready to discover something amazing?`,
    featuredItems: [
      {
        id: 'featured-1',
        title: 'Complete Web Development Bootcamp',
        vendor: 'TechMaster Academy',
        price: 199.99,
        originalPrice: 299.99,
        rating: 4.9,
        image: '/api/placeholder/300/200',
        badge: 'Editor\'s Choice',
        description: 'Master full-stack development with this comprehensive course',
        students: 15420,
        duration: '40 hours'
      },
      {
        id: 'featured-2',
        title: 'AI & Machine Learning Fundamentals',
        vendor: 'DataScience Pro',
        price: 149.99,
        originalPrice: 199.99,
        rating: 4.8,
        image: '/api/placeholder/300/200',
        badge: 'Trending',
        description: 'Learn the basics of AI and ML with hands-on projects',
        students: 8930,
        duration: '25 hours'
      }
    ],
    trendingCategories: [
      { id: 'cat-1', name: 'Web Development', count: 245, growth: '+15%', icon: '💻' },
      { id: 'cat-2', name: 'Data Science', count: 189, growth: '+22%', icon: '📊' },
      { id: 'cat-3', name: 'Mobile Development', count: 156, growth: '+8%', icon: '📱' },
      { id: 'cat-4', name: 'Cloud Computing', count: 134, growth: '+18%', icon: '☁️' },
      { id: 'cat-5', name: 'Cybersecurity', count: 98, growth: '+25%', icon: '🔒' },
      { id: 'cat-6', name: 'UI/UX Design', count: 87, growth: '+12%', icon: '🎨' }
    ],
    recentlyViewed: [
      {
        id: 'recent-1',
        title: 'React Advanced Patterns',
        vendor: 'Frontend Masters',
        price: 79.99,
        image: '/api/placeholder/150/100',
        viewedAt: '2 hours ago'
      },
      {
        id: 'recent-2',
        title: 'Node.js Backend Development',
        vendor: 'Backend Academy',
        price: 89.99,
        image: '/api/placeholder/150/100',
        viewedAt: '1 day ago'
      },
      {
        id: 'recent-3',
        title: 'Database Design Principles',
        vendor: 'DataPro Institute',
        price: 69.99,
        image: '/api/placeholder/150/100',
        viewedAt: '3 days ago'
      }
    ],
    continueWhere: [
      {
        id: 'continue-1',
        title: 'JavaScript ES6+ Masterclass',
        vendor: 'CodeCraft',
        progress: 65,
        lastAccessed: '2 hours ago',
        nextLesson: 'Async/Await Patterns',
        image: '/api/placeholder/150/100'
      },
      {
        id: 'continue-2',
        title: 'Python for Data Analysis',
        vendor: 'DataScience Hub',
        progress: 40,
        lastAccessed: '1 day ago',
        nextLesson: 'Pandas DataFrames',
        image: '/api/placeholder/150/100'
      }
    ],
    quickActions: [
      { id: 'action-1', title: 'Browse New Arrivals', icon: '🆕', count: 23 },
      { id: 'action-2', title: 'Check Wishlist', icon: '❤️', count: 5 },
      { id: 'action-3', title: 'View Cart', icon: '🛒', count: 2 },
      { id: 'action-4', title: 'My Purchases', icon: '📚', count: 12 }
    ]
  };

  function getTimeOfDay() {
    const hour = new Date().getHours();
    if (hour < 12) return 'morning';
    if (hour < 17) return 'afternoon';
    return 'evening';
  }

  useEffect(() => {
    const fetchPersonalizedData = async () => {
      setLoading(true);
      try {
        // Simulate API call delay
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        // In real implementation, call personalization API
        // const response = await fetch('/api/marketplace/personalized-homepage', {
        //   headers: { 'Authorization': `Bearer ${user.token}` }
        // });
        // const data = await response.json();
        
        setPersonalizedData(mockPersonalizedData);
        setTimeOfDay(getTimeOfDay());
      } catch (error) {
        console.error('Error fetching personalized data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchPersonalizedData();
  }, [user]);

  const handleItemClick = (item) => {
    console.log('Item clicked:', item);
    window.location.href = `/marketplace/item/${item.id}`;
  };

  const handleCategoryClick = (category) => {
    console.log('Category clicked:', category);
    window.location.href = `/marketplace/search?category=${category.name}`;
  };

  const handleQuickAction = (action) => {
    console.log('Quick action:', action);
    const routes = {
      'action-1': '/marketplace/new-arrivals',
      'action-2': '/marketplace/wishlist',
      'action-3': '/marketplace/cart',
      'action-4': '/marketplace/purchases'
    };
    window.location.href = routes[action.id] || '/marketplace';
  };

  if (loading) {
    return (
      <div className="personalized-homepage loading">
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p>Personalizing your marketplace experience...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="personalized-homepage">
      {/* Welcome Section */}
      <section className="welcome-section">
        <div className="welcome-content">
          <h1 className="welcome-message">{personalizedData.welcomeMessage}</h1>
          <p className="welcome-subtitle">
            Discover courses and resources tailored just for you
          </p>
        </div>
        <div className="welcome-stats">
          <div className="stat-item">
            <span className="stat-number">{personalizedData.continueWhere.length}</span>
            <span className="stat-label">In Progress</span>
          </div>
          <div className="stat-item">
            <span className="stat-number">{personalizedData.quickActions.find(a => a.id === 'action-4')?.count || 0}</span>
            <span className="stat-label">Completed</span>
          </div>
          <div className="stat-item">
            <span className="stat-number">{personalizedData.quickActions.find(a => a.id === 'action-2')?.count || 0}</span>
            <span className="stat-label">Wishlist</span>
          </div>
        </div>
      </section>

      {/* Quick Actions */}
      <section className="quick-actions-section">
        <h2>Quick Actions</h2>
        <div className="quick-actions-grid">
          {personalizedData.quickActions.map(action => (
            <div 
              key={action.id} 
              className="quick-action-card"
              onClick={() => handleQuickAction(action)}
            >
              <span className="action-icon">{action.icon}</span>
              <span className="action-title">{action.title}</span>
              {action.count > 0 && (
                <span className="action-count">{action.count}</span>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Continue Where You Left Off */}
      {personalizedData.continueWhere.length > 0 && (
        <section className="continue-section">
          <h2>Continue Where You Left Off</h2>
          <div className="continue-grid">
            {personalizedData.continueWhere.map(item => (
              <div key={item.id} className="continue-card" onClick={() => handleItemClick(item)}>
                <div className="continue-image">
                  <img src={item.image} alt={item.title} />
                  <div className="progress-overlay">
                    <div className="progress-bar">
                      <div 
                        className="progress-fill" 
                        style={{ width: `${item.progress}%` }}
                      ></div>
                    </div>
                    <span className="progress-text">{item.progress}% complete</span>
                  </div>
                </div>
                <div className="continue-content">
                  <h4>{item.title}</h4>
                  <p className="continue-vendor">{item.vendor}</p>
                  <p className="next-lesson">Next: {item.nextLesson}</p>
                  <p className="last-accessed">Last accessed {item.lastAccessed}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Featured Items */}
      <section className="featured-section">
        <h2>Featured for You</h2>
        <div className="featured-grid">
          {personalizedData.featuredItems.map(item => (
            <div key={item.id} className="featured-card" onClick={() => handleItemClick(item)}>
              <div className="featured-image">
                <img src={item.image} alt={item.title} />
                <div className="featured-badge">{item.badge}</div>
                {item.originalPrice > item.price && (
                  <div className="discount-badge">
                    {Math.round((1 - item.price / item.originalPrice) * 100)}% OFF
                  </div>
                )}
              </div>
              <div className="featured-content">
                <h3>{item.title}</h3>
                <p className="featured-vendor">{item.vendor}</p>
                <p className="featured-description">{item.description}</p>
                <div className="featured-meta">
                  <span className="rating">★ {item.rating}</span>
                  <span className="students">{item.students.toLocaleString()} students</span>
                  <span className="duration">{item.duration}</span>
                </div>
                <div className="featured-price">
                  <span className="current-price">${item.price}</span>
                  {item.originalPrice > item.price && (
                    <span className="original-price">${item.originalPrice}</span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Trending Categories */}
      <section className="trending-section">
        <h2>Trending Categories</h2>
        <div className="trending-grid">
          {personalizedData.trendingCategories.map(category => (
            <div 
              key={category.id} 
              className="trending-card"
              onClick={() => handleCategoryClick(category)}
            >
              <span className="category-icon">{category.icon}</span>
              <h4>{category.name}</h4>
              <p className="category-count">{category.count} courses</p>
              <span className="category-growth">{category.growth}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Recently Viewed */}
      {personalizedData.recentlyViewed.length > 0 && (
        <section className="recent-section">
          <h2>Recently Viewed</h2>
          <div className="recent-grid">
            {personalizedData.recentlyViewed.map(item => (
              <div key={item.id} className="recent-card" onClick={() => handleItemClick(item)}>
                <div className="recent-image">
                  <img src={item.image} alt={item.title} />
                </div>
                <div className="recent-content">
                  <h4>{item.title}</h4>
                  <p className="recent-vendor">{item.vendor}</p>
                  <p className="recent-price">${item.price}</p>
                  <p className="recent-time">{item.viewedAt}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* AI Recommendations */}
      <RecommendationEngine 
        userId={user?.id}
        userHistory={personalizedData.recentlyViewed}
        preferences={user?.preferences}
      />
    </div>
  );
};

export default PersonalizedHomepage;