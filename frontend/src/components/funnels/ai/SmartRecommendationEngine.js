import React, { useState, useEffect, useCallback } from 'react';
import { 
  FaRobot, FaLightbulb, FaChartLine, FaUsers, FaBrain,
  FaTarget, FaCog, FaSync, FaCheckCircle, FaExclamationTriangle
} from 'react-icons/fa';
import { useTranslation } from 'react-i18next';
import courseFunnelsService from '../../../services/courseFunnels.service';
import './SmartRecommendationEngine.css';

const SmartRecommendationEngine = ({ 
  userId, 
  funnelId, 
  currentStep, 
  userBehavior, 
  onRecommendationSelect,
  onRecommendationDismiss 
}) => {
  const { t } = useTranslation('courses');
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [algorithmType, setAlgorithmType] = useState('collaborative');
  const [confidence, setConfidence] = useState(0);
  const [abTestVariant, setAbTestVariant] = useState('A');
  
  // Mock ML algorithms for demonstration
  const algorithms = {
    collaborative: {
      name: 'Collaborative Filtering',
      description: 'Based on similar users\' preferences',
      icon: <FaUsers />
    },
    contentBased: {
      name: 'Content-Based Filtering',
      description: 'Based on course content similarity',
      icon: <FaBrain />
    },
    hybrid: {
      name: 'Hybrid Approach',
      description: 'Combines multiple algorithms',
      icon: <FaTarget />
    },
    behavioral: {
      name: 'Behavioral Analysis',
      description: 'Based on user interaction patterns',
      icon: <FaChartLine />
    }
  };
  
  // Generate AI-powered recommendations
  const generateRecommendations = useCallback(async () => {
    setLoading(true);
    setError(null);
    
    try {
      // Get AI recommendations from backend
      const response = await courseFunnelsService.getCourseRecommendations({
        userId,
        funnelId,
        currentStep,
        algorithmType,
        userBehavior,
        includeMetrics: true
      });
      
      if (response.success && response.data) {
        // Transform API data to match component expectations
        const transformedRecommendations = response.data.map(rec => ({
          id: rec._id || rec.id,
          type: rec.type || 'course_upsell',
          courseId: rec.courseId,
          title: rec.title,
          description: rec.description,
          price: rec.price || 0,
          originalPrice: rec.originalPrice || rec.price,
          confidence: rec.confidence || 0.5,
          expectedConversion: rec.expectedConversion || 0.1,
          reason: rec.reason || 'AI-powered recommendation',
          algorithm: rec.algorithm || algorithmType,
          tags: rec.tags || [],
          thumbnail: rec.thumbnail || '/api/placeholder/300/200',
          metrics: {
            similarUsers: rec.metrics?.similarUsers || 0,
            avgRating: rec.metrics?.avgRating || 4.5,
            completionRate: rec.metrics?.completionRate || 0.8
          },
          timing: {
            optimal: rec.timing?.optimal || false,
            bestTime: rec.timing?.bestTime || 'Anytime',
            urgency: rec.timing?.urgency || 'medium'
          }
        }));
        
        // Apply algorithm-specific filtering
        const filteredRecommendations = transformedRecommendations.filter(rec => {
          if (algorithmType === 'collaborative') {
            return rec.confidence > 0.7;
          } else if (algorithmType === 'contentBased') {
            return rec.algorithm === 'contentBased' || rec.algorithm === 'hybrid';
          } else if (algorithmType === 'behavioral') {
            return rec.timing.optimal;
          }
          return true;
        });
        
        // Sort by confidence and expected conversion
        filteredRecommendations.sort((a, b) => {
          const scoreA = (a.confidence * 0.6) + (a.expectedConversion * 0.4);
          const scoreB = (b.confidence * 0.6) + (b.expectedConversion * 0.4);
          return scoreB - scoreA;
        });
        
        setRecommendations(filteredRecommendations);
        setConfidence(filteredRecommendations.length > 0 ? filteredRecommendations[0].confidence : 0);
      } else {
        throw new Error(response.message || 'Failed to fetch recommendations');
      }
      
    } catch (error) {
      console.error('Error generating recommendations:', error);
      setError(error.message);
      
      // Fallback to mock data on error
      const mockRecommendations = [
        {
          id: 1,
          type: 'course_upsell',
          courseId: 101,
          title: 'Advanced JavaScript Patterns',
          description: 'Perfect follow-up to your current course',
          price: 149,
          originalPrice: 199,
          confidence: 0.89,
          expectedConversion: 0.15,
          reason: 'High correlation with users who completed similar courses',
          algorithm: 'collaborative',
          tags: ['programming', 'javascript', 'advanced'],
          thumbnail: '/api/placeholder/300/200',
          metrics: {
            similarUsers: 1250,
            avgRating: 4.8,
            completionRate: 0.87
          },
          timing: {
            optimal: true,
            bestTime: '2-3 days after current course completion',
            urgency: 'medium'
          }
        }
      ];
      
      setRecommendations(mockRecommendations);
      setConfidence(0.89);
    } finally {
      setLoading(false);
    }
  }, [algorithmType, userId, funnelId, currentStep, userBehavior]);
  
  useEffect(() => {
    generateRecommendations();
  }, [generateRecommendations, userBehavior, currentStep]);
  
  // A/B Testing for recommendation strategies
  useEffect(() => {
    const variants = ['A', 'B', 'C'];
    const randomVariant = variants[Math.floor(Math.random() * variants.length)];
    setAbTestVariant(randomVariant);
  }, []);
  
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };
  
  const formatPercentage = (value) => {
    return `${(value * 100).toFixed(1)}%`;
  };
  
  const getConfidenceColor = (confidence) => {
    if (confidence >= 0.8) return '#28a745';
    if (confidence >= 0.6) return '#ffc107';
    return '#dc3545';
  };
  
  const getUrgencyColor = (urgency) => {
    switch (urgency) {
      case 'high': return '#dc3545';
      case 'medium': return '#ffc107';
      case 'low': return '#28a745';
      default: return '#6c757d';
    }
  };
  
  const handleRecommendationClick = (recommendation) => {
    if (onRecommendationSelect) {
      onRecommendationSelect(recommendation);
    }
    
    // Track A/B test interaction
    trackABTestInteraction(recommendation, abTestVariant);
  };
  
  const trackABTestInteraction = (recommendation, variant) => {
    // In real implementation, this would send data to analytics service
    console.log('A/B Test Interaction:', {
      recommendationId: recommendation.id,
      variant: variant,
      algorithm: algorithmType,
      confidence: recommendation.confidence,
      timestamp: new Date().toISOString()
    });
  };
  
  if (loading) {
    return (
      <div className="smart-recommendation-engine loading">
        <div className="loading-header">
          <FaRobot className="loading-icon spinning" />
          <h4>{t('ai.generatingRecommendations', 'Generating AI Recommendations...')}</h4>
        </div>
        <div className="loading-progress">
          <div className="progress-bar">
            <div className="progress-fill"></div>
          </div>
          <p>{t('ai.analyzingUserBehavior', 'Analyzing user behavior and preferences')}</p>
        </div>
      </div>
    );
  }
  
  return (
    <div className="smart-recommendation-engine">
      <div className="engine-header">
        <div className="header-left">
          <FaLightbulb className="engine-icon" />
          <div className="header-content">
            <h4>{t('ai.smartRecommendations', 'AI-Powered Smart Recommendations')}</h4>
            <p className="algorithm-info">
              {algorithms[algorithmType].name} • 
              <span 
                className="confidence-score"
                style={{ color: getConfidenceColor(confidence) }}
              >
                {formatPercentage(confidence)} {t('ai.confidence', 'confidence')}
              </span>
            </p>
          </div>
        </div>
        
        <div className="header-controls">
          <select 
            value={algorithmType}
            onChange={(e) => setAlgorithmType(e.target.value)}
            className="algorithm-selector"
          >
            {Object.entries(algorithms).map(([key, algo]) => (
              <option key={key} value={key}>{algo.name}</option>
            ))}
          </select>
          
          <button 
            className="refresh-btn"
            onClick={generateRecommendations}
            title={t('ai.refreshRecommendations', 'Refresh Recommendations')}
          >
            <FaSync />
          </button>
        </div>
      </div>
      
      {recommendations.length === 0 ? (
        <div className="no-recommendations">
          <FaExclamationTriangle className="warning-icon" />
          <h5>{t('ai.noRecommendations', 'No recommendations available')}</h5>
          <p>{t('ai.tryDifferentAlgorithm', 'Try a different algorithm or check back later')}</p>
        </div>
      ) : (
        <div className="recommendations-list">
          {recommendations.map((recommendation, index) => (
            <div 
              key={recommendation.id}
              className={`recommendation-card ${abTestVariant.toLowerCase()}`}
              onClick={() => handleRecommendationClick(recommendation)}
            >
              <div className="recommendation-header">
                <div className="recommendation-badge">
                  <span className="badge-rank">#{index + 1}</span>
                  <span 
                    className="confidence-badge"
                    style={{ backgroundColor: getConfidenceColor(recommendation.confidence) }}
                  >
                    {formatPercentage(recommendation.confidence)}
                  </span>
                </div>
                
                <div className="recommendation-meta">
                  <span className="recommendation-type">{recommendation.type.replace('_', ' ')}</span>
                  <span 
                    className="urgency-indicator"
                    style={{ color: getUrgencyColor(recommendation.timing.urgency) }}
                  >
                    {recommendation.timing.urgency} priority
                  </span>
                </div>
              </div>
              
              <div className="recommendation-content">
                <div className="course-thumbnail">
                  <img src={recommendation.thumbnail} alt={recommendation.title} />
                </div>
                
                <div className="recommendation-details">
                  <h5 className="course-title">{recommendation.title}</h5>
                  <p className="course-description">{recommendation.description}</p>
                  
                  <div className="pricing-info">
                    <span className="current-price">{formatCurrency(recommendation.price)}</span>
                    {recommendation.originalPrice > recommendation.price && (
                      <span className="original-price">{formatCurrency(recommendation.originalPrice)}</span>
                    )}
                    <span className="discount-percentage">
                      {Math.round((1 - recommendation.price / recommendation.originalPrice) * 100)}% OFF
                    </span>
                  </div>
                  
                  <div className="ai-reasoning">
                    <FaBrain className="reasoning-icon" />
                    <span className="reasoning-text">{recommendation.reason}</span>
                  </div>
                  
                  <div className="recommendation-metrics">
                    <div className="metric">
                      <FaUsers className="metric-icon" />
                      <span>{recommendation.metrics.similarUsers} similar users</span>
                    </div>
                    <div className="metric">
                      <FaChartLine className="metric-icon" />
                      <span>{formatPercentage(recommendation.expectedConversion)} expected conversion</span>
                    </div>
                  </div>
                  
                  <div className="timing-info">
                    <FaCog className="timing-icon" />
                    <span className="timing-text">{recommendation.timing.bestTime}</span>
                    {recommendation.timing.optimal && (
                      <FaCheckCircle className="optimal-icon" title="Optimal timing" />
                    )}
                  </div>
                </div>
              </div>
              
              <div className="recommendation-actions">
                <button className="apply-recommendation-btn">
                  {t('ai.applyRecommendation', 'Apply Recommendation')}
                </button>
                <button 
                  className="dismiss-btn"
                  onClick={(e) => {
                    e.stopPropagation();
                    if (onRecommendationDismiss) {
                      onRecommendationDismiss(recommendation.id);
                    }
                  }}
                >
                  {t('common.dismiss', 'Dismiss')}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
      
      <div className="engine-footer">
        <div className="ab-test-info">
          <span className="ab-variant">Variant {abTestVariant}</span>
          <span className="algorithm-used">{algorithms[algorithmType].description}</span>
        </div>
        
        <div className="performance-metrics">
          <span className="metric">
            {t('ai.totalRecommendations', 'Total')}: {recommendations.length}
          </span>
          <span className="metric">
            {t('ai.avgConfidence', 'Avg Confidence')}: 
            {recommendations.length > 0 ? 
              formatPercentage(recommendations.reduce((sum, rec) => sum + rec.confidence, 0) / recommendations.length) : 
              '0%'
            }
          </span>
        </div>
      </div>
    </div>
  );
};

export default SmartRecommendationEngine;