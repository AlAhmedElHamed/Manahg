import React, { useState, useEffect } from 'react';
import { 
  FaGift, FaChartLine, FaStar, FaClock, FaUsers, FaTag,
  FaArrowRight, FaCheck, FaTimes, FaLightbulb, FaRocket,
  FaGraduationCap, FaBookmark, FaHeart, FaShoppingCart
} from 'react-icons/fa';
import { useTranslation } from 'react-i18next';
import courseFunnelsService from '../../../services/courseFunnels.service';
import './BundleRecommendationEngine.css';

const BundleRecommendationEngine = ({ 
  userProfile = {},
  userEnrollments = [],
  userProgress = {},
  onBundleSelect,
  onClose 
}) => {
  const { t } = useTranslation('bundles');
  const [selectedBundle, setSelectedBundle] = useState(null);
  const [showDetails, setShowDetails] = useState(false);
  const [recommendationStrategy, setRecommendationStrategy] = useState('ai-powered');
  
  // State for bundles from API
  const [bundles, setBundles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Mock bundle data with AI-powered recommendations (fallback)
  const [mockBundles] = useState([
    {
      id: 'frontend-mastery',
      title: 'Frontend Development Mastery',
      description: 'Complete frontend development journey from beginner to advanced',
      type: 'learning-path',
      category: 'frontend',
      level: 'beginner-to-advanced',
      originalPrice: 497,
      bundlePrice: 297,
      savings: 200,
      savingsPercentage: 40,
      courses: [
        {
          id: 'html-css-fundamentals',
          title: 'HTML & CSS Fundamentals',
          duration: 90,
          level: 'beginner',
          price: 79,
          completed: false
        },
        {
          id: 'javascript-essentials',
          title: 'JavaScript Essentials',
          duration: 120,
          level: 'beginner',
          price: 99,
          completed: false
        },
        {
          id: 'react-fundamentals',
          title: 'React Fundamentals',
          duration: 150,
          level: 'intermediate',
          price: 129,
          completed: false
        },
        {
          id: 'advanced-react',
          title: 'Advanced React Patterns',
          duration: 180,
          level: 'advanced',
          price: 149,
          completed: false
        },
        {
          id: 'frontend-testing',
          title: 'Frontend Testing & Deployment',
          duration: 100,
          level: 'intermediate',
          price: 89,
          completed: false
        }
      ],
      totalDuration: 640,
      estimatedCompletion: '3-4 months',
      rating: 4.9,
      enrollments: 12450,
      completionRate: 0.87,
      certificateIncluded: true,
      mentorshipIncluded: true,
      projectsIncluded: 8,
      tags: ['frontend', 'react', 'javascript', 'career-path'],
      aiRecommendationScore: 0.95,
      recommendationReasons: [
        'Matches your interest in frontend development',
        'Progressive difficulty suitable for your level',
        'High completion rate among similar users',
        'Includes hands-on projects'
      ],
      learningOutcomes: [
        'Build responsive web applications',
        'Master modern React development',
        'Implement testing strategies',
        'Deploy production applications'
      ],
      careerOpportunities: [
        'Frontend Developer',
        'React Developer',
        'UI/UX Developer',
        'Full-Stack Developer'
      ]
    },
    {
      id: 'fullstack-developer',
      title: 'Full-Stack Developer Bundle',
      description: 'Complete full-stack development with modern technologies',
      type: 'career-bundle',
      category: 'fullstack',
      level: 'intermediate-to-advanced',
      originalPrice: 697,
      bundlePrice: 397,
      savings: 300,
      savingsPercentage: 43,
      courses: [
        {
          id: 'react-fundamentals',
          title: 'React Fundamentals',
          duration: 150,
          level: 'intermediate',
          price: 129,
          completed: false
        },
        {
          id: 'node-backend',
          title: 'Node.js Backend Development',
          duration: 240,
          level: 'intermediate',
          price: 149,
          completed: false
        },
        {
          id: 'database-design',
          title: 'Database Design & Management',
          duration: 180,
          level: 'intermediate',
          price: 119,
          completed: false
        },
        {
          id: 'api-development',
          title: 'RESTful API Development',
          duration: 120,
          level: 'intermediate',
          price: 99,
          completed: false
        },
        {
          id: 'deployment-devops',
          title: 'Deployment & DevOps Basics',
          duration: 160,
          level: 'advanced',
          price: 139,
          completed: false
        },
        {
          id: 'fullstack-project',
          title: 'Full-Stack Capstone Project',
          duration: 200,
          level: 'advanced',
          price: 179,
          completed: false
        }
      ],
      totalDuration: 1050,
      estimatedCompletion: '5-6 months',
      rating: 4.8,
      enrollments: 8750,
      completionRate: 0.82,
      certificateIncluded: true,
      mentorshipIncluded: true,
      projectsIncluded: 12,
      tags: ['fullstack', 'nodejs', 'react', 'career-ready'],
      aiRecommendationScore: 0.88,
      recommendationReasons: [
        'Natural progression from frontend skills',
        'High demand in job market',
        'Comprehensive skill coverage',
        'Includes real-world projects'
      ],
      learningOutcomes: [
        'Build complete web applications',
        'Design and implement APIs',
        'Manage databases effectively',
        'Deploy scalable applications'
      ],
      careerOpportunities: [
        'Full-Stack Developer',
        'Software Engineer',
        'Technical Lead',
        'Startup CTO'
      ]
    },
    {
      id: 'data-science-track',
      title: 'Data Science Career Track',
      description: 'From Python basics to machine learning and data visualization',
      type: 'career-bundle',
      category: 'data-science',
      level: 'beginner-to-advanced',
      originalPrice: 797,
      bundlePrice: 447,
      savings: 350,
      savingsPercentage: 44,
      courses: [
        {
          id: 'python-fundamentals',
          title: 'Python Programming Fundamentals',
          duration: 120,
          level: 'beginner',
          price: 99,
          completed: false
        },
        {
          id: 'data-analysis-pandas',
          title: 'Data Analysis with Pandas',
          duration: 150,
          level: 'intermediate',
          price: 129,
          completed: false
        },
        {
          id: 'data-visualization',
          title: 'Data Visualization Mastery',
          duration: 100,
          level: 'intermediate',
          price: 109,
          completed: false
        },
        {
          id: 'machine-learning',
          title: 'Machine Learning Fundamentals',
          duration: 200,
          level: 'advanced',
          price: 179,
          completed: false
        },
        {
          id: 'deep-learning',
          title: 'Deep Learning with TensorFlow',
          duration: 180,
          level: 'advanced',
          price: 169,
          completed: false
        },
        {
          id: 'data-science-projects',
          title: 'Data Science Portfolio Projects',
          duration: 160,
          level: 'advanced',
          price: 149,
          completed: false
        }
      ],
      totalDuration: 910,
      estimatedCompletion: '4-5 months',
      rating: 4.7,
      enrollments: 6890,
      completionRate: 0.79,
      certificateIncluded: true,
      mentorshipIncluded: true,
      projectsIncluded: 15,
      tags: ['data-science', 'python', 'machine-learning', 'analytics'],
      aiRecommendationScore: 0.72,
      recommendationReasons: [
        'Growing field with high demand',
        'Excellent career transition opportunity',
        'Strong mathematical foundation',
        'Portfolio-focused approach'
      ],
      learningOutcomes: [
        'Analyze complex datasets',
        'Build predictive models',
        'Create compelling visualizations',
        'Deploy ML solutions'
      ],
      careerOpportunities: [
        'Data Scientist',
        'Machine Learning Engineer',
        'Data Analyst',
        'AI Researcher'
      ]
    },
    {
      id: 'mobile-development',
      title: 'Mobile App Development Bundle',
      description: 'Cross-platform mobile development with React Native and Flutter',
      type: 'skill-bundle',
      category: 'mobile',
      level: 'intermediate',
      originalPrice: 547,
      bundlePrice: 327,
      savings: 220,
      savingsPercentage: 40,
      courses: [
        {
          id: 'react-native-fundamentals',
          title: 'React Native Fundamentals',
          duration: 160,
          level: 'intermediate',
          price: 139,
          completed: false
        },
        {
          id: 'flutter-development',
          title: 'Flutter App Development',
          duration: 180,
          level: 'intermediate',
          price: 149,
          completed: false
        },
        {
          id: 'mobile-ui-design',
          title: 'Mobile UI/UX Design',
          duration: 100,
          level: 'beginner',
          price: 89,
          completed: false
        },
        {
          id: 'app-store-deployment',
          title: 'App Store Deployment & Marketing',
          duration: 80,
          level: 'intermediate',
          price: 79,
          completed: false
        },
        {
          id: 'mobile-testing',
          title: 'Mobile App Testing Strategies',
          duration: 90,
          level: 'intermediate',
          price: 99,
          completed: false
        }
      ],
      totalDuration: 610,
      estimatedCompletion: '3-4 months',
      rating: 4.6,
      enrollments: 5420,
      completionRate: 0.84,
      certificateIncluded: true,
      mentorshipIncluded: false,
      projectsIncluded: 6,
      tags: ['mobile', 'react-native', 'flutter', 'cross-platform'],
      aiRecommendationScore: 0.68,
      recommendationReasons: [
        'Leverages existing React knowledge',
        'High-growth mobile market',
        'Cross-platform efficiency',
        'Portfolio diversification'
      ],
      learningOutcomes: [
        'Build native mobile apps',
        'Design intuitive interfaces',
        'Deploy to app stores',
        'Implement testing strategies'
      ],
      careerOpportunities: [
        'Mobile App Developer',
        'React Native Developer',
        'Flutter Developer',
        'Mobile UI/UX Designer'
      ]
    }
  ]);
  
  // Load bundles on component mount
  useEffect(() => {
    loadBundles();
  }, []);
  
  // Load bundles from API
  const loadBundles = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await courseFunnelsService.getBundles({
        featured: true,
        includeStats: true
      });
      
      if (response.success) {
        // Transform API data to match component expectations
        const transformedBundles = response.data.map(bundle => ({
          id: bundle._id || bundle.id,
          title: bundle.title,
          description: bundle.description,
          type: bundle.type || 'learning-path',
          category: bundle.category || 'general',
          level: bundle.level || 'beginner-to-advanced',
          originalPrice: bundle.originalPrice || 0,
          bundlePrice: bundle.price || 0,
          savings: (bundle.originalPrice || 0) - (bundle.price || 0),
          savingsPercentage: bundle.originalPrice ? Math.round(((bundle.originalPrice - bundle.price) / bundle.originalPrice) * 100) : 0,
          courses: bundle.courses || [],
          totalDuration: bundle.totalDuration || 0,
          estimatedCompletion: bundle.estimatedCompletion || '3-4 months',
          rating: bundle.rating || 0,
          enrollments: bundle.enrollmentCount || 0,
          completionRate: bundle.completionRate || 0.8,
          certificateIncluded: bundle.certificateIncluded || true,
          mentorshipIncluded: bundle.mentorshipIncluded || false,
          projectsIncluded: bundle.projectsIncluded || 0,
          tags: bundle.tags || [],
          aiRecommendationScore: bundle.aiRecommendationScore || Math.random(),
          recommendationReasons: bundle.recommendationReasons || [],
          learningOutcomes: bundle.learningOutcomes || [],
          careerOpportunities: bundle.careerOpportunities || []
        }));
        
        setBundles(transformedBundles);
        
        // Load AI recommendations if user profile is available
        if (userProfile && Object.keys(userProfile).length > 0) {
          loadAIRecommendations();
        }
      } else {
        setError(response.error);
        // Use mock data as fallback
        setBundles(mockBundles);
      }
    } catch (err) {
      setError('Failed to load bundles. Please try again.');
      console.error('Error loading bundles:', err);
      // Use mock data as fallback
      setBundles(mockBundles);
    } finally {
      setLoading(false);
    }
  };
  
  // Load AI-powered recommendations
  const loadAIRecommendations = async () => {
    try {
      const response = await courseFunnelsService.getBundleRecommendations(userProfile);
      
      if (response.success && response.data) {
        // Update bundles with AI recommendations
        setBundles(prev => prev.map(bundle => {
          const aiRec = response.data.find(rec => rec.bundleId === bundle.id);
          if (aiRec) {
            return {
              ...bundle,
              aiRecommendationScore: aiRec.score || bundle.aiRecommendationScore,
              recommendationReasons: aiRec.reasons || bundle.recommendationReasons
            };
          }
          return bundle;
        }));
      }
    } catch (err) {
      console.error('Error loading AI recommendations:', err);
    }
  };
  
  const strategies = [
    { id: 'ai-powered', label: t('bundles.aiPowered', 'AI-Powered'), icon: FaRocket },
    { id: 'popular', label: t('bundles.popular', 'Most Popular'), icon: FaUsers },
    { id: 'career-focused', label: t('bundles.careerFocused', 'Career-Focused'), icon: FaGraduationCap },
    { id: 'savings', label: t('bundles.bestSavings', 'Best Savings'), icon: FaTag }
  ];
  
  const getRecommendedBundles = () => {
    let sortedBundles = [...bundles];
    
    switch (recommendationStrategy) {
      case 'ai-powered':
        sortedBundles.sort((a, b) => b.aiRecommendationScore - a.aiRecommendationScore);
        break;
      case 'popular':
        sortedBundles.sort((a, b) => b.enrollments - a.enrollments);
        break;
      case 'career-focused':
        sortedBundles = sortedBundles.filter(bundle => bundle.type === 'career-bundle');
        sortedBundles.sort((a, b) => b.rating - a.rating);
        break;
      case 'savings':
        sortedBundles.sort((a, b) => b.savingsPercentage - a.savingsPercentage);
        break;
      default:
        break;
    }
    
    return sortedBundles;
  };
  
  const formatDuration = (minutes) => {
    const hours = Math.floor(minutes / 60);
    return `${hours}h`;
  };
  
  const formatPrice = (price) => {
    return `$${price}`;
  };
  
  const getBundleTypeIcon = (type) => {
    switch (type) {
      case 'learning-path': return FaArrowRight;
      case 'career-bundle': return FaGraduationCap;
      case 'skill-bundle': return FaBookmark;
      default: return FaGift;
    }
  };
  
  const getBundleTypeColor = (type) => {
    switch (type) {
      case 'learning-path': return '#3b82f6';
      case 'career-bundle': return '#10b981';
      case 'skill-bundle': return '#f59e0b';
      default: return '#6b7280';
    }
  };
  
  const handleBundleSelect = (bundle) => {
    if (onBundleSelect) {
      onBundleSelect(bundle);
    }
  };
  
  const recommendedBundles = getRecommendedBundles();

  return (
    <div className="bundle-recommendation-engine">
      <div className="engine-header">
        <div className="header-content">
          <FaGift className="header-icon" />
          <div>
            <h3>{t('bundles.recommendedBundles', 'Recommended Course Bundles')}</h3>
            <p>{t('bundles.saveMoreLearnMore', 'Save more and learn more with curated bundles')}</p>
          </div>
        </div>
        
        <button className="close-btn" onClick={onClose}>
          <FaTimes />
        </button>
      </div>
      
      <div className="strategy-selector">
        <div className="strategy-label">
          <FaLightbulb className="strategy-icon" />
          <span>{t('bundles.recommendationStrategy', 'Recommendation Strategy')}</span>
        </div>
        
        <div className="strategy-options">
          {strategies.map(strategy => {
            const IconComponent = strategy.icon;
            return (
              <button
                key={strategy.id}
                className={`strategy-btn ${recommendationStrategy === strategy.id ? 'active' : ''}`}
                onClick={() => setRecommendationStrategy(strategy.id)}
              >
                <IconComponent className="strategy-btn-icon" />
                <span>{strategy.label}</span>
              </button>
            );
          })}
        </div>
      </div>
      
      <div className="bundles-container">
        {loading ? (
          <div className="loading-state">
            <div className="loading-spinner"></div>
            <p>{t('bundles.loading', 'Loading bundle recommendations...')}</p>
          </div>
        ) : error ? (
          <div className="error-state">
            <p className="error-message">{error}</p>
            <button className="btn-retry" onClick={loadBundles}>
              {t('bundles.retry', 'Retry')}
            </button>
          </div>
        ) : recommendedBundles.length === 0 ? (
          <div className="empty-state">
            <FaGift className="empty-icon" />
            <h3>{t('bundles.noBundles', 'No bundles found')}</h3>
            <p>{t('bundles.tryDifferentStrategy', 'Try selecting a different recommendation strategy.')}</p>
          </div>
        ) : (
          recommendedBundles.map((bundle, index) => {
          const TypeIcon = getBundleTypeIcon(bundle.type);
          const typeColor = getBundleTypeColor(bundle.type);
          
          return (
            <div key={bundle.id} className="bundle-card">
              {index === 0 && recommendationStrategy === 'ai-powered' && (
                <div className="ai-recommended-badge">
                  <FaRocket className="badge-icon" />
                  <span>{t('bundles.aiRecommended', 'AI Recommended')}</span>
                </div>
              )}
              
              <div className="bundle-header">
                <div className="bundle-type" style={{ color: typeColor }}>
                  <TypeIcon className="type-icon" />
                  <span>{bundle.type.replace('-', ' ')}</span>
                </div>
                
                <div className="bundle-rating">
                  <FaStar className="star-icon" />
                  <span>{bundle.rating}</span>
                  <span className="rating-count">({bundle.enrollments.toLocaleString()})</span>
                </div>
              </div>
              
              <div className="bundle-content">
                <h4>{bundle.title}</h4>
                <p className="bundle-description">{bundle.description}</p>
                
                <div className="bundle-stats">
                  <div className="stat-item">
                    <FaGraduationCap className="stat-icon" />
                    <span>{bundle.courses.length} {t('bundles.courses', 'courses')}</span>
                  </div>
                  
                  <div className="stat-item">
                    <FaClock className="stat-icon" />
                    <span>{formatDuration(bundle.totalDuration)}</span>
                  </div>
                  
                  <div className="stat-item">
                    <FaChartLine className="stat-icon" />
                    <span>{Math.round(bundle.completionRate * 100)}% {t('bundles.completion', 'completion')}</span>
                  </div>
                </div>
                
                {recommendationStrategy === 'ai-powered' && bundle.recommendationReasons && (
                  <div className="ai-reasons">
                    <div className="reasons-header">
                      <FaLightbulb className="reasons-icon" />
                      <span>{t('bundles.whyRecommended', 'Why recommended for you')}</span>
                    </div>
                    <ul className="reasons-list">
                      {bundle.recommendationReasons.slice(0, 2).map((reason, idx) => (
                        <li key={idx}>{reason}</li>
                      ))}
                    </ul>
                  </div>
                )}
                
                <div className="bundle-features">
                  {bundle.certificateIncluded && (
                    <div className="feature-item">
                      <FaCheck className="feature-icon" />
                      <span>{t('bundles.certificate', 'Certificate included')}</span>
                    </div>
                  )}
                  
                  {bundle.mentorshipIncluded && (
                    <div className="feature-item">
                      <FaCheck className="feature-icon" />
                      <span>{t('bundles.mentorship', 'Mentorship included')}</span>
                    </div>
                  )}
                  
                  <div className="feature-item">
                    <FaCheck className="feature-icon" />
                    <span>{bundle.projectsIncluded} {t('bundles.projects', 'hands-on projects')}</span>
                  </div>
                </div>
                
                <div className="bundle-pricing">
                  <div className="pricing-main">
                    <span className="bundle-price">{formatPrice(bundle.bundlePrice)}</span>
                    <span className="original-price">{formatPrice(bundle.originalPrice)}</span>
                  </div>
                  
                  <div className="savings-info">
                    <span className="savings-amount">{t('bundles.save', 'Save')} {formatPrice(bundle.savings)}</span>
                    <span className="savings-percentage">({bundle.savingsPercentage}% {t('bundles.off', 'off')})</span>
                  </div>
                </div>
              </div>
              
              <div className="bundle-actions">
                <button 
                  className="details-btn"
                  onClick={() => {
                    setSelectedBundle(bundle);
                    setShowDetails(true);
                  }}
                >
                  {t('bundles.viewDetails', 'View Details')}
                </button>
                
                <button 
                  className="select-bundle-btn"
                  onClick={() => handleBundleSelect(bundle)}
                >
                  <FaShoppingCart className="btn-icon" />
                  {t('bundles.selectBundle', 'Select Bundle')}
                </button>
              </div>
            </div>
          ))
        )}
      </div>
      
      {/* Bundle Details Modal */}
      {showDetails && selectedBundle && (
        <div className="bundle-details-modal">
          <div className="modal-content">
            <div className="modal-header">
              <h4>{selectedBundle.title}</h4>
              <button 
                className="modal-close"
                onClick={() => {
                  setShowDetails(false);
                  setSelectedBundle(null);
                }}
              >
                <FaTimes />
              </button>
            </div>
            
            <div className="modal-body">
              <div className="bundle-overview">
                <p>{selectedBundle.description}</p>
                
                <div className="overview-stats">
                  <div className="overview-stat">
                    <strong>{selectedBundle.courses.length}</strong>
                    <span>{t('bundles.courses', 'Courses')}</span>
                  </div>
                  
                  <div className="overview-stat">
                    <strong>{formatDuration(selectedBundle.totalDuration)}</strong>
                    <span>{t('bundles.totalContent', 'Total Content')}</span>
                  </div>
                  
                  <div className="overview-stat">
                    <strong>{selectedBundle.estimatedCompletion}</strong>
                    <span>{t('bundles.estimatedTime', 'Estimated Time')}</span>
                  </div>
                  
                  <div className="overview-stat">
                    <strong>{selectedBundle.projectsIncluded}</strong>
                    <span>{t('bundles.projects', 'Projects')}</span>
                  </div>
                </div>
              </div>
              
              <div className="courses-list">
                <h5>{t('bundles.includedCourses', 'Included Courses')}</h5>
                {selectedBundle.courses.map((course, index) => (
                  <div key={course.id} className="course-item">
                    <div className="course-number">{index + 1}</div>
                    <div className="course-info">
                      <h6>{course.title}</h6>
                      <div className="course-meta">
                        <span className="course-duration">{formatDuration(course.duration)}</span>
                        <span className="course-level">{course.level}</span>
                        <span className="course-price">{formatPrice(course.price)}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              
              <div className="learning-outcomes">
                <h5>{t('bundles.learningOutcomes', 'Learning Outcomes')}</h5>
                <ul>
                  {selectedBundle.learningOutcomes.map((outcome, index) => (
                    <li key={index}>
                      <FaCheck className="outcome-icon" />
                      {outcome}
                    </li>
                  ))}
                </ul>
              </div>
              
              <div className="career-opportunities">
                <h5>{t('bundles.careerOpportunities', 'Career Opportunities')}</h5>
                <div className="career-tags">
                  {selectedBundle.careerOpportunities.map((career, index) => (
                    <span key={index} className="career-tag">
                      {career}
                    </span>
                  ))}
                </div>
              </div>
            </div>
            
            <div className="modal-footer">
              <div className="modal-pricing">
                <div className="pricing-details">
                  <span className="modal-bundle-price">{formatPrice(selectedBundle.bundlePrice)}</span>
                  <span className="modal-original-price">{formatPrice(selectedBundle.originalPrice)}</span>
                </div>
                <div className="modal-savings">
                  {t('bundles.save', 'Save')} {formatPrice(selectedBundle.savings)} ({selectedBundle.savingsPercentage}% {t('bundles.off', 'off')})
                </div>
              </div>
              
              <button 
                className="modal-select-btn"
                onClick={() => {
                  handleBundleSelect(selectedBundle);
                  setShowDetails(false);
                }}
              >
                <FaShoppingCart className="btn-icon" />
                {t('bundles.selectBundle', 'Select Bundle')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default BundleRecommendationEngine;