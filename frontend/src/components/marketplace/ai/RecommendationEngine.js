import React, { useState, useEffect } from 'react';
import './RecommendationEngine.css';

const RecommendationEngine = ({ userId, currentItem, userHistory = [], preferences = {} }) => {
  const [recommendations, setRecommendations] = useState({
    collaborative: [],
    contentBased: [],
    trending: [],
    personalized: []
  });
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('personalized');

  // Mock recommendation data - replace with actual API calls
  const mockRecommendations = {
    collaborative: [
      {
        id: 'rec-1',
        title: 'Advanced React Development',
        vendor: 'TechMaster Pro',
        price: 89.99,
        rating: 4.8,
        image: '/api/placeholder/200/150',
        reason: 'Users who viewed this also liked',
        confidence: 0.92
      },
      {
        id: 'rec-2',
        title: 'JavaScript Design Patterns',
        vendor: 'CodeCraft Academy',
        price: 69.99,
        rating: 4.7,
        image: '/api/placeholder/200/150',
        reason: 'Similar to your recent purchases',
        confidence: 0.88
      }
    ],
    contentBased: [
      {
        id: 'rec-3',
        title: 'Node.js Backend Development',
        vendor: 'ServerSide Solutions',
        price: 79.99,
        rating: 4.6,
        image: '/api/placeholder/200/150',
        reason: 'Matches your interests in web development',
        confidence: 0.85
      },
      {
        id: 'rec-4',
        title: 'Database Design Fundamentals',
        vendor: 'DataPro Institute',
        price: 59.99,
        rating: 4.5,
        image: '/api/placeholder/200/150',
        reason: 'Complements your current learning path',
        confidence: 0.82
      }
    ],
    trending: [
      {
        id: 'rec-5',
        title: 'AI & Machine Learning Basics',
        vendor: 'FutureTech Learning',
        price: 99.99,
        rating: 4.9,
        image: '/api/placeholder/200/150',
        reason: 'Trending in your category',
        confidence: 0.95,
        trendScore: 98
      },
      {
        id: 'rec-6',
        title: 'Cloud Computing Essentials',
        vendor: 'CloudMaster Academy',
        price: 74.99,
        rating: 4.7,
        image: '/api/placeholder/200/150',
        reason: 'Hot topic this week',
        confidence: 0.90,
        trendScore: 94
      }
    ],
    personalized: [
      {
        id: 'rec-7',
        title: 'Full-Stack Development Bootcamp',
        vendor: 'DevMaster Pro',
        price: 149.99,
        rating: 4.8,
        image: '/api/placeholder/200/150',
        reason: 'Perfect for your skill level and goals',
        confidence: 0.96,
        personalizedScore: 97
      },
      {
        id: 'rec-8',
        title: 'API Development & Testing',
        vendor: 'APIExpert Solutions',
        price: 64.99,
        rating: 4.6,
        image: '/api/placeholder/200/150',
        reason: 'Based on your learning history',
        confidence: 0.89,
        personalizedScore: 91
      }
    ]
  };

  useEffect(() => {
    const fetchRecommendations = async () => {
      setLoading(true);
      try {
        // Simulate API call delay
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        // In real implementation, call recommendation API
        // const response = await fetch('/api/marketplace/recommendations', {
        //   method: 'POST',
        //   headers: { 'Content-Type': 'application/json' },
        //   body: JSON.stringify({ userId, currentItem, userHistory, preferences })
        // });
        // const data = await response.json();
        
        setRecommendations(mockRecommendations);
      } catch (error) {
        console.error('Error fetching recommendations:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchRecommendations();
  }, [userId, currentItem]);

  const handleItemClick = (item) => {
    // Track recommendation click for analytics
    console.log('Recommendation clicked:', item);
    // Navigate to item detail page
    window.location.href = `/marketplace/item/${item.id}`;
  };

  const renderRecommendationCard = (item) => (
    <div key={item.id} className="recommendation-card" onClick={() => handleItemClick(item)}>
      <div className="recommendation-image">
        <img src={item.image} alt={item.title} />
        <div className="confidence-badge">
          {Math.round(item.confidence * 100)}% match
        </div>
        {item.trendScore && (
          <div className="trend-badge">
            🔥 {item.trendScore}% trending
          </div>
        )}
        {item.personalizedScore && (
          <div className="personalized-badge">
            ⭐ {item.personalizedScore}% for you
          </div>
        )}
      </div>
      <div className="recommendation-content">
        <h4 className="recommendation-title">{item.title}</h4>
        <p className="recommendation-vendor">{item.vendor}</p>
        <div className="recommendation-rating">
          <span className="stars">{'★'.repeat(Math.floor(item.rating))}</span>
          <span className="rating-value">{item.rating}</span>
        </div>
        <div className="recommendation-price">${item.price}</div>
        <p className="recommendation-reason">{item.reason}</p>
      </div>
    </div>
  );

  const renderTabContent = () => {
    if (loading) {
      return (
        <div className="recommendations-loading">
          <div className="loading-spinner"></div>
          <p>Generating personalized recommendations...</p>
        </div>
      );
    }

    const currentRecommendations = recommendations[activeTab] || [];

    if (currentRecommendations.length === 0) {
      return (
        <div className="recommendations-empty">
          <div className="empty-icon">🤖</div>
          <h3>No recommendations available</h3>
          <p>We're still learning about your preferences. Browse more items to get better recommendations!</p>
        </div>
      );
    }

    return (
      <div className="recommendations-grid">
        {currentRecommendations.map(renderRecommendationCard)}
      </div>
    );
  };

  return (
    <div className="recommendation-engine">
      <div className="recommendation-header">
        <h2>Recommended for You</h2>
        <p>AI-powered suggestions based on your interests and behavior</p>
      </div>

      <div className="recommendation-tabs">
        <button 
          className={`tab-button ${activeTab === 'personalized' ? 'active' : ''}`}
          onClick={() => setActiveTab('personalized')}
        >
          <span className="tab-icon">🎯</span>
          For You
        </button>
        <button 
          className={`tab-button ${activeTab === 'collaborative' ? 'active' : ''}`}
          onClick={() => setActiveTab('collaborative')}
        >
          <span className="tab-icon">👥</span>
          Others Also Viewed
        </button>
        <button 
          className={`tab-button ${activeTab === 'contentBased' ? 'active' : ''}`}
          onClick={() => setActiveTab('contentBased')}
        >
          <span className="tab-icon">🔗</span>
          Similar Items
        </button>
        <button 
          className={`tab-button ${activeTab === 'trending' ? 'active' : ''}`}
          onClick={() => setActiveTab('trending')}
        >
          <span className="tab-icon">🔥</span>
          Trending
        </button>
      </div>

      <div className="recommendation-content">
        {renderTabContent()}
      </div>

      <div className="recommendation-footer">
        <div className="ai-info">
          <span className="ai-icon">🤖</span>
          <span>Powered by AI recommendation engine</span>
        </div>
        <button className="refresh-recommendations">
          🔄 Refresh Recommendations
        </button>
      </div>
    </div>
  );
};

export default RecommendationEngine;