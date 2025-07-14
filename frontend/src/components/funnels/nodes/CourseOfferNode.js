import React, { useState, useEffect } from 'react';
import { Handle, Position } from 'reactflow';
import { 
  FaGraduationCap, FaEdit, FaEye, FaTrash, FaChevronDown, 
  FaChartLine, FaCog, FaExternalLinkAlt, FaTag,
  FaClock, FaUsers, FaDollarSign, FaBook, FaStar,
  FaCheckCircle, FaTimesCircle, FaRobot, FaLightbulb,
  FaChartBar, FaBookOpen, FaGift
} from 'react-icons/fa';
import { useTranslation } from 'react-i18next';
import { useLanguage } from '../../../contexts/LanguageContext';
import SmartRecommendationEngine from '../ai/SmartRecommendationEngine';
import CourseIntegrationPanel from '../courses/CourseIntegrationPanel';
import BundleRecommendationEngine from '../courses/BundleRecommendationEngine';
import OfferPerformanceTracker from '../analytics/OfferPerformanceTracker';
import courseFunnelsService from '../../../services/courseFunnels.service';
import './NodeStyles.css';

const CourseOfferNode = ({ data, isConnectable, selected }) => {
  const { t } = useTranslation('courses');
  const { direction } = useLanguage();
  const [showDetails, setShowDetails] = useState(false);
  const [showCourseSelector, setShowCourseSelector] = useState(false);
  const [availableCourses, setAvailableCourses] = useState([]);
  const [aiRecommendations, setAiRecommendations] = useState([]);
  const [showCourseIntegration, setShowCourseIntegration] = useState(false);
  const [showBundleRecommendations, setShowBundleRecommendations] = useState(false);
  const [showPerformanceTracker, setShowPerformanceTracker] = useState(false);
  const [selectedCourses, setSelectedCourses] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [userEnrollments] = useState(['javascript-fundamentals', 'html-css-basics']);
  const [userProgress] = useState({
    'javascript-fundamentals': { completed: 8, total: 10, percentage: 80 },
    'html-css-basics': { completed: 12, total: 12, percentage: 100 }
  });
  
  // Load courses and AI recommendations from API
  useEffect(() => {
    loadCoursesAndRecommendations();
  }, []);
  
  const loadCoursesAndRecommendations = async () => {
    setLoading(true);
    setError(null);
    
    try {
      // Load available courses
      const coursesResponse = await courseFunnelsService.getCourses({
        includeStats: true,
        status: 'published'
      });
      
      if (coursesResponse.success) {
        // Transform API data to match component expectations
        const transformedCourses = coursesResponse.data.map(course => ({
          id: course._id || course.id,
          title: course.title,
          category: course.category || 'General',
          price: course.price || 0,
          rating: course.rating || 4.5,
          students: course.enrollmentCount || 0,
          duration: course.duration || 'N/A',
          level: course.level || 'Beginner',
          instructor: course.instructor?.name || 'Unknown',
          thumbnail: course.thumbnail || '/api/placeholder/300/200'
        }));
        
        setAvailableCourses(transformedCourses);
      }
      
      // Load AI recommendations
      const recommendationsResponse = await courseFunnelsService.getCourseRecommendations({
        context: 'offer_node',
        includeMetrics: true
      });
      
      if (recommendationsResponse.success) {
        const transformedRecommendations = recommendationsResponse.data.map(rec => ({
          courseId: rec.courseId,
          reason: rec.reason || 'AI-powered recommendation',
          confidence: rec.confidence || 0.5,
          expectedConversion: rec.expectedConversion || 0.1
        }));
        
        setAiRecommendations(transformedRecommendations);
      }
      
    } catch (error) {
      console.error('Error loading courses and recommendations:', error);
      setError(error.message);
      
      // Fallback to mock data on error
      const mockCourses = [
        {
          id: 1,
          title: 'Advanced React Development',
          category: 'Programming',
          price: 199,
          rating: 4.8,
          students: 1250,
          duration: '12 hours',
          level: 'Advanced',
          instructor: 'John Smith',
          thumbnail: '/api/placeholder/300/200'
        }
      ];
      setAvailableCourses(mockCourses);
      
      const mockRecommendations = [
        {
          courseId: 1,
          reason: 'High conversion rate for similar users',
          confidence: 0.85,
          expectedConversion: 0.12
        }
      ];
      setAiRecommendations(mockRecommendations);
    } finally {
      setLoading(false);
    }
  };
  
  const getOfferTypeIcon = (type) => {
    switch (type) {
      case 'course_main':
        return <FaGraduationCap />;
      case 'course_upsell':
        return <FaGift />;
      case 'course_bundle':
        return <FaBook />;
      case 'course_upgrade':
        return <FaStar />;
      default:
        return <FaGraduationCap />;
    }
  };
  
  const getOfferTypeText = (type) => {
    switch (type) {
      case 'course_main':
        return t('funnels.courseOffer', 'Course Offer');
      case 'course_upsell':
        return t('funnels.courseUpsell', 'Course Upsell');
      case 'course_bundle':
        return t('funnels.courseBundle', 'Course Bundle');
      case 'course_upgrade':
        return t('funnels.courseUpgrade', 'Course Upgrade');
      default:
        return t('funnels.courseOffer', 'Course Offer');
    }
  };
  
  const getOfferStatusColor = (status) => {
    switch (status) {
      case 'active':
        return '#28a745';
      case 'paused':
        return '#ffc107';
      case 'draft':
        return '#6c757d';
      case 'expired':
        return '#dc3545';
      default:
        return '#6c757d';
    }
  };
  
  const formatCurrency = (amount, currency = 'USD') => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency
    }).format(amount || 0);
  };
  
  const formatPercentage = (value) => {
    return `${(value || 0).toFixed(1)}%`;
  };
  
  const getSelectedCourse = () => {
    return availableCourses.find(course => course.id === data.selectedCourseId);
  };
  
  const getAiRecommendation = (courseId) => {
    return aiRecommendations.find(rec => rec.courseId === courseId);
  };
  
  const handleCourseSelect = (courseId) => {
    if (data.onCourseSelect) {
      data.onCourseSelect(courseId);
    }
    setShowCourseSelector(false);
  };
  
  const selectedCourse = getSelectedCourse();
  const dynamicPrice = data.dynamicPricing ? 
    calculateDynamicPrice(selectedCourse?.price, data.pricingRules) : 
    selectedCourse?.price;
  
  function calculateDynamicPrice(basePrice, rules) {
    if (!basePrice || !rules) return basePrice;
    
    let finalPrice = basePrice;
    
    // Apply time-based discounts
    if (rules.timeBasedDiscount) {
      const now = new Date();
      const hour = now.getHours();
      if (hour >= rules.timeBasedDiscount.startHour && hour <= rules.timeBasedDiscount.endHour) {
        finalPrice *= (1 - rules.timeBasedDiscount.percentage / 100);
      }
    }
    
    // Apply user behavior-based pricing
    if (rules.behaviorBasedPricing && data.userBehavior) {
      if (data.userBehavior.isReturningCustomer) {
        finalPrice *= (1 - rules.behaviorBasedPricing.returningCustomerDiscount / 100);
      }
      if (data.userBehavior.cartAbandonmentCount > 2) {
        finalPrice *= (1 - rules.behaviorBasedPricing.cartAbandonmentDiscount / 100);
      }
    }
    
    return Math.round(finalPrice * 100) / 100;
  }

  return (
    <div className={`course-offer-node ${selected ? 'selected' : ''} ${data.offerType || 'course_main'}`}>
      {/* Target handle (input) */}
      <Handle
        type="target"
        position={Position.Top}
        id="target"
        isConnectable={isConnectable}
        className="course-offer-handle"
      />
      
      <div className="node-header">
        <div className="node-icon course-offer">
          {getOfferTypeIcon(data.offerType)}
        </div>
        <div className="course-offer-header-content">
          <h4>{data.label || getOfferTypeText(data.offerType)}</h4>
          {selectedCourse && (
            <div className="course-title">{selectedCourse.title}</div>
          )}
          <div className="offer-price">
            {dynamicPrice && formatCurrency(dynamicPrice, data.currency)}
            {data.originalPrice && data.originalPrice > dynamicPrice && (
              <span className="original-price">{formatCurrency(data.originalPrice, data.currency)}</span>
            )}
            {data.dynamicPricing && (
              <span className="dynamic-pricing-badge">
                <FaRobot /> {t('funnels.dynamicPricing', 'Smart Pricing')}
              </span>
            )}
          </div>
        </div>
        <div 
          className="offer-status-indicator"
          style={{ backgroundColor: getOfferStatusColor(data.status) }}
          title={data.status}
        />
      </div>
      
      <div className="node-content">
        {loading && (
          <div className="loading-state">
            <div className="loading-spinner"></div>
            <span>{t('common.loading')}</span>
          </div>
        )}
        
        {error && (
          <div className="error-state">
            <FaTimesCircle className="error-icon" />
            <span>{t('common.error')}: {error}</span>
            <button 
              className="retry-btn"
              onClick={loadCoursesAndRecommendations}
            >
              {t('common.retry')}
            </button>
          </div>
        )}
        
        {selectedCourse ? (
          <div className="course-offer-details">
            <div className="course-thumbnail">
              <img src={selectedCourse.thumbnail} alt={selectedCourse.title} />
              <div className="course-level-badge">{selectedCourse.level}</div>
            </div>
            
            <div className="course-info">
              <div className="course-meta">
                <span className="course-category">{selectedCourse.category}</span>
                <div className="course-rating">
                  <FaStar className="star-icon" />
                  <span>{selectedCourse.rating}</span>
                  <span className="students-count">({selectedCourse.students} students)</span>
                </div>
              </div>
              
              <div className="course-details">
                <div className="detail-item">
                  <FaClock className="detail-icon" />
                  <span>{selectedCourse.duration}</span>
                </div>
                <div className="detail-item">
                  <FaUsers className="detail-icon" />
                  <span>{selectedCourse.instructor}</span>
                </div>
              </div>
              
              {/* AI Recommendation Badge */}
              {getAiRecommendation(selectedCourse.id) && (
                <div className="ai-recommendation">
                  <FaLightbulb className="ai-icon" />
                  <span className="ai-text">
                    {t('funnels.aiRecommended', 'AI Recommended')} 
                    ({formatPercentage(getAiRecommendation(selectedCourse.id).confidence * 100)} confidence)
                  </span>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="course-selector-placeholder">
            <FaGraduationCap className="placeholder-icon" />
            <p>{t('funnels.selectCourse', 'Select a course for this offer')}</p>
            <button 
              className="select-course-btn"
              onClick={() => setShowCourseSelector(true)}
            >
              {t('funnels.chooseCourse', 'Choose Course')}
            </button>
          </div>
        )}
        
        {selectedCourse && (
          <div className="offer-stats">
            <div className="stat-item">
              <FaUsers className="stat-icon" />
              <span className="stat-label">{t('funnels.conversions', 'Conversions')}:</span>
              <span className="stat-value">{data.stats?.conversions || 0}</span>
            </div>
            <div className="stat-item">
              <FaChartLine className="stat-icon" />
              <span className="stat-label">{t('funnels.conversionRate', 'Rate')}:</span>
              <span className="stat-value">{formatPercentage(data.stats?.conversionRate)}</span>
            </div>
            <div className="stat-item">
              <FaDollarSign className="stat-icon" />
              <span className="stat-label">{t('funnels.revenue', 'Revenue')}:</span>
              <span className="stat-value">{formatCurrency(data.stats?.revenue, data.currency)}</span>
            </div>
          </div>
        )}
      </div>
      
      {/* Course Selector Modal */}
      {showCourseSelector && (
        <div className="course-selector-modal">
          <div className="modal-header">
            <h5>{t('funnels.selectCourse', 'Select Course')}</h5>
            <button 
              className="close-btn"
              onClick={() => setShowCourseSelector(false)}
            >
              <FaTimesCircle />
            </button>
          </div>
          <div className="course-list">
            {availableCourses.map(course => {
              const recommendation = getAiRecommendation(course.id);
              return (
                <div 
                  key={course.id} 
                  className={`course-item ${recommendation ? 'ai-recommended' : ''}`}
                  onClick={() => handleCourseSelect(course.id)}
                >
                  <img src={course.thumbnail} alt={course.title} className="course-thumb" />
                  <div className="course-item-info">
                    <h6>{course.title}</h6>
                    <div className="course-item-meta">
                      <span className="price">{formatCurrency(course.price)}</span>
                      <span className="rating">
                        <FaStar /> {course.rating}
                      </span>
                    </div>
                    {recommendation && (
                      <div className="ai-recommendation-badge">
                        <FaRobot /> {recommendation.reason}
                      </div>
                    )}
                  </div>
                  {recommendation && (
                    <div className="confidence-score">
                      {formatPercentage(recommendation.confidence * 100)}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
      
      <div className="node-actions">
        <button 
          className="node-action-btn course-select"
          onClick={() => setShowCourseSelector(true)}
          title={t('funnels.selectCourse', 'Select Course')}
        >
          <FaGraduationCap />
        </button>
        <button 
          className="node-action-btn course-integration"
          onClick={() => setShowCourseIntegration(true)}
          title={t('offers.selectCourses', 'Select Courses')}
        >
          <FaBookOpen />
        </button>
        <button 
          className="node-action-btn bundle-recommendations"
          onClick={() => setShowBundleRecommendations(true)}
          title={t('offers.viewBundles', 'View Bundles')}
        >
          <FaGift />
        </button>
        <button 
          className="node-action-btn performance-tracker"
          onClick={() => setShowPerformanceTracker(true)}
          title={t('offers.viewAnalytics', 'View Analytics')}
        >
          <FaChartBar />
        </button>
        <button 
          className="node-action-btn details"
          onClick={() => setShowDetails(!showDetails)}
          title={t('funnels.viewDetails', 'View Details')}
        >
          <FaEye />
        </button>
        <button 
          className="node-action-btn edit"
          onClick={data.onEdit}
          title={t('common.edit')}
        >
          <FaEdit />
        </button>
        <button 
          className="node-action-btn preview"
          onClick={data.onPreview}
          title={t('common.preview')}
        >
          <FaExternalLinkAlt />
        </button>
        <button 
          className="node-action-btn delete"
          onClick={data.onDelete}
          title={t('common.delete')}
        >
          <FaTrash />
        </button>
      </div>
      
      {showDetails && selectedCourse && (
        <div className="course-offer-details-panel">
          <div className="details-section">
            <h5>{t('funnels.courseDetails', 'Course Details')}</h5>
            <div className="setting-item">
              <span className="setting-label">{t('funnels.prerequisites', 'Prerequisites')}:</span>
              <span className="setting-value">{data.prerequisites || t('funnels.none', 'None')}</span>
            </div>
            <div className="setting-item">
              <span className="setting-label">{t('funnels.bundleOptions', 'Bundle Options')}:</span>
              <span className="setting-value">{data.bundleOptions?.length || 0}</span>
            </div>
            {data.dynamicPricing && (
              <div className="setting-item">
                <span className="setting-label">{t('funnels.pricingStrategy', 'Pricing Strategy')}:</span>
                <span className="setting-value">{t('funnels.aiOptimized', 'AI Optimized')}</span>
              </div>
            )}
          </div>
          
          <div className="details-section">
            <h5>{t('funnels.offerRules', 'Offer Rules')}</h5>
            <div className="rule-item">
              <FaCheckCircle className="rule-icon success" />
              <span>{t('funnels.skipRecurring', 'Skip for returning customers')}</span>
            </div>
            <div className="rule-item">
              <FaCheckCircle className="rule-icon success" />
              <span>{t('funnels.timeBasedTrigger', 'Time-based triggers enabled')}</span>
            </div>
            <div className="rule-item">
              <FaCheckCircle className="rule-icon success" />
              <span>{t('funnels.cartAbandonment', 'Cart abandonment recovery')}</span>
            </div>
          </div>
        </div>
      )}
      
      {/* Source handles for different outcomes */}
      <Handle
        type="source"
        position={Position.Bottom}
        id="enrolled"
        className="course-offer-handle enrolled"
        isConnectable={isConnectable}
      />
      <div className="handle-label enrolled-label">{t('funnels.enrolled', 'Enrolled')}</div>
      
      <Handle
        type="source"
        position={direction === 'rtl' ? Position.Left : Position.Right}
        id="declined"
        className="course-offer-handle declined"
        isConnectable={isConnectable}
      />
      <div className="handle-label declined-label">{t('funnels.declined', 'Declined')}</div>
      
      {/* Course Integration Panel */}
      {showCourseIntegration && (
        <div className="modal-overlay">
          <div className="modal-content course-integration-modal">
            <CourseIntegrationPanel
              onCourseSelect={(course) => {
                setSelectedCourses(prev => {
                  const isSelected = prev.find(c => c.id === course.id);
                  if (isSelected) {
                    return prev.filter(c => c.id !== course.id);
                  } else {
                    return [...prev, course];
                  }
                });
              }}
              selectedCourses={selectedCourses.map(c => c.id)}
              userProgress={userProgress}
              userEnrollments={userEnrollments}
              onClose={() => setShowCourseIntegration(false)}
            />
          </div>
        </div>
      )}
      
      {/* Bundle Recommendations Modal */}
      {showBundleRecommendations && (
        <div className="modal-overlay">
          <div className="modal-content bundle-recommendations-modal">
            <BundleRecommendationEngine
              userProfile={{
                interests: ['frontend', 'react'],
                level: 'intermediate',
                goals: ['career-change']
              }}
              userEnrollments={userEnrollments}
              userProgress={userProgress}
              onBundleSelect={(bundle) => {
                console.log('Selected bundle:', bundle);
                setShowBundleRecommendations(false);
              }}
              onClose={() => setShowBundleRecommendations(false)}
            />
          </div>
        </div>
      )}
      
      {/* Performance Tracker Modal */}
      {showPerformanceTracker && (
        <div className="modal-overlay">
          <div className="modal-content performance-tracker-modal">
            <OfferPerformanceTracker
              offerId={data.id}
              dateRange="7d"
              onDateRangeChange={(range) => console.log('Date range changed:', range)}
              onExportData={(data, range, mode) => console.log('Export data:', { data, range, mode })}
            />
            <button 
              className="modal-close-btn"
              onClick={() => setShowPerformanceTracker(false)}
            >
              <FaTimesCircle />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default CourseOfferNode;