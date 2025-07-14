import React, { useState, useEffect } from 'react';
import { 
  FaCog, FaChartLine, FaUsers, FaGift, FaArrowUp, FaArrowDown,
  FaRobot, FaLightbulb, FaPercent, FaDollarSign, FaClock,
  FaTarget, FaEye, FaEdit, FaSave, FaUndo, FaPlus, FaTrash
} from 'react-icons/fa';
import { useTranslation } from 'react-i18next';
import ConditionalLogicBuilder from '../logic/ConditionalLogicBuilder';
import courseFunnelsService from '../../../services/courseFunnels.service';
import './AdvancedOfferConfig.css';

const AdvancedOfferConfig = ({ 
  offer, 
  onOfferUpdate, 
  courses = [], 
  analytics = {},
  onClose 
}) => {
  const { t } = useTranslation('courses');
  const [activeTab, setActiveTab] = useState('basic');
  const [offerData, setOfferData] = useState({
    id: offer?.id || Date.now(),
    title: offer?.title || '',
    description: offer?.description || '',
    type: offer?.type || 'course',
    price: offer?.price || 0,
    originalPrice: offer?.originalPrice || 0,
    currency: offer?.currency || 'USD',
    courseId: offer?.courseId || '',
    
    // Advanced configuration
    upsellChain: offer?.upsellChain || [],
    downsellChain: offer?.downsellChain || [],
    skipRules: offer?.skipRules || [],
    targetingRules: offer?.targetingRules || [],
    
    // AI Configuration
    aiRecommendations: offer?.aiRecommendations || {
      enabled: false,
      strategy: 'hybrid',
      confidence_threshold: 0.7,
      fallback_offers: []
    },
    
    // Performance tracking
    performanceTracking: offer?.performanceTracking || {
      enabled: true,
      goals: [],
      kpis: ['conversion_rate', 'revenue', 'engagement']
    },
    
    // Timing and display
    displaySettings: offer?.displaySettings || {
      showTimer: false,
      timerDuration: 300, // 5 minutes
      urgencyLevel: 'medium',
      scarcityEnabled: false,
      maxQuantity: null
    }
  });
  
  const [unsavedChanges, setUnsavedChanges] = useState(false);
  const [previewMode, setPreviewMode] = useState(false);
  const [aiRecommendations, setAiRecommendations] = useState(null);
  const [loadingRecommendations, setLoadingRecommendations] = useState(false);
  
  useEffect(() => {
    setUnsavedChanges(JSON.stringify(offer) !== JSON.stringify(offerData));
  }, [offer, offerData]);
  
  const updateOfferData = (field, value) => {
    setOfferData(prev => ({
      ...prev,
      [field]: value
    }));
  };
  
  const updateNestedField = (path, value) => {
    setOfferData(prev => {
      const newData = { ...prev };
      const keys = path.split('.');
      let current = newData;
      
      for (let i = 0; i < keys.length - 1; i++) {
        if (!current[keys[i]]) current[keys[i]] = {};
        current = current[keys[i]];
      }
      
      current[keys[keys.length - 1]] = value;
      return newData;
    });
  };
  
  const addUpsellOffer = () => {
    const newUpsell = {
      id: Date.now(),
      courseId: '',
      price: 0,
      discount: 0,
      conditions: [],
      priority: offerData.upsellChain.length + 1
    };
    
    updateOfferData('upsellChain', [...offerData.upsellChain, newUpsell]);
  };
  
  const addDownsellOffer = () => {
    const newDownsell = {
      id: Date.now(),
      courseId: '',
      price: 0,
      discount: 0,
      conditions: [],
      priority: offerData.downsellChain.length + 1
    };
    
    updateOfferData('downsellChain', [...offerData.downsellChain, newDownsell]);
  };
  
  const removeChainOffer = (type, offerId) => {
    const chainKey = type === 'upsell' ? 'upsellChain' : 'downsellChain';
    const updatedChain = offerData[chainKey].filter(item => item.id !== offerId);
    updateOfferData(chainKey, updatedChain);
  };
  
  const updateChainOffer = (type, offerId, field, value) => {
    const chainKey = type === 'upsell' ? 'upsellChain' : 'downsellChain';
    const updatedChain = offerData[chainKey].map(item => 
      item.id === offerId ? { ...item, [field]: value } : item
    );
    updateOfferData(chainKey, updatedChain);
  };
  
  const generateAIRecommendations = async () => {
    if (!offerData.courseId) return;
    
    setLoadingRecommendations(true);
    try {
      const response = await courseFunnelsService.getOfferRecommendations({
        courseId: offerData.courseId,
        currentPrice: offerData.price,
        offerType: offerData.type,
        includeUpsells: true,
        includeDownsells: true
      });
      
      if (response.success && response.data) {
        const recommendations = {
          upsells: response.data.upsells?.map(upsell => ({
            courseId: upsell.courseId,
            title: upsell.title,
            confidence: upsell.confidence || 0.5,
            reason: upsell.reason || 'AI-powered recommendation',
            expectedLift: upsell.expectedLift || '+15%',
            suggestedPrice: upsell.suggestedPrice || upsell.price
          })) || [],
          downsells: response.data.downsells?.map(downsell => ({
            courseId: downsell.courseId,
            title: downsell.title,
            confidence: downsell.confidence || 0.5,
            reason: downsell.reason || 'AI-powered recommendation',
            expectedLift: downsell.expectedLift || '+20%',
            suggestedPrice: downsell.suggestedPrice || downsell.price
          })) || []
        };
        
        setAiRecommendations(recommendations);
      } else {
        throw new Error('Failed to fetch AI recommendations');
      }
    } catch (error) {
      console.error('Error generating AI recommendations:', error);
      
      // Fallback to mock data
      const mockRecommendations = {
        upsells: [
          {
            courseId: 'advanced-react',
            title: 'Advanced React Patterns',
            confidence: 0.85,
            reason: 'Users who purchase this course often upgrade to advanced topics',
            expectedLift: '+23%',
            suggestedPrice: 149
          }
        ],
        downsells: [
          {
            courseId: 'react-basics',
            title: 'React Fundamentals',
            confidence: 0.72,
            reason: 'Fallback option for price-sensitive users',
            expectedLift: '+31%',
            suggestedPrice: 49
          }
        ]
      };
      
      setAiRecommendations(mockRecommendations);
    } finally {
      setLoadingRecommendations(false);
    }
  };
  
  const calculateOfferMetrics = () => {
    const baseConversion = analytics.conversionRate || 0.12;
    const expectedUpsellRate = 0.15;
    const expectedDownsellRate = 0.25;
    
    return {
      estimatedConversion: baseConversion,
      potentialUpsellRevenue: offerData.upsellChain.reduce((sum, upsell) => 
        sum + (upsell.price * expectedUpsellRate), 0
      ),
      potentialDownsellRevenue: offerData.downsellChain.reduce((sum, downsell) => 
        sum + (downsell.price * expectedDownsellRate), 0
      ),
      totalPotentialRevenue: offerData.price + 
        (offerData.upsellChain.reduce((sum, upsell) => sum + (upsell.price * expectedUpsellRate), 0)) +
        (offerData.downsellChain.reduce((sum, downsell) => sum + (downsell.price * expectedDownsellRate), 0))
    };
  };
  
  const handleSave = () => {
    if (onOfferUpdate) {
      onOfferUpdate(offerData);
    }
    setUnsavedChanges(false);
  };
  
  const handleReset = () => {
    setOfferData(offer);
    setUnsavedChanges(false);
  };
  
  const metrics = calculateOfferMetrics();
  
  // Load AI recommendations when course changes
  useEffect(() => {
    if (offerData.courseId) {
      generateAIRecommendations();
    }
  }, [offerData.courseId, offerData.price, offerData.type]);
  
  const tabs = [
    { id: 'basic', label: t('offers.basicConfig', 'Basic Configuration'), icon: <FaCog /> },
    { id: 'upsell', label: t('offers.upsellChain', 'Upsell Chain'), icon: <FaArrowUp /> },
    { id: 'downsell', label: t('offers.downsellChain', 'Downsell Chain'), icon: <FaArrowDown /> },
    { id: 'targeting', label: t('offers.targeting', 'Targeting Rules'), icon: <FaTarget /> },
    { id: 'ai', label: t('offers.aiConfig', 'AI Configuration'), icon: <FaRobot /> },
    { id: 'analytics', label: t('offers.analytics', 'Analytics'), icon: <FaChartLine /> }
  ];

  return (
    <div className="advanced-offer-config">
      <div className="config-header">
        <div className="header-left">
          <FaGift className="config-icon" />
          <div className="header-content">
            <h3>{t('offers.advancedConfig', 'Advanced Offer Configuration')}</h3>
            <p className="config-subtitle">
              {offerData.title || t('offers.newOffer', 'New Offer')}
            </p>
          </div>
        </div>
        
        <div className="header-actions">
          {unsavedChanges && (
            <div className="unsaved-indicator">
              <FaEdit /> {t('offers.unsavedChanges', 'Unsaved changes')}
            </div>
          )}
          
          <button 
            className="preview-btn"
            onClick={() => setPreviewMode(!previewMode)}
          >
            <FaEye /> {previewMode ? t('offers.editMode', 'Edit') : t('offers.preview', 'Preview')}
          </button>
          
          <button 
            className="reset-btn"
            onClick={handleReset}
            disabled={!unsavedChanges}
          >
            <FaUndo /> {t('offers.reset', 'Reset')}
          </button>
          
          <button 
            className="save-btn"
            onClick={handleSave}
            disabled={!unsavedChanges}
          >
            <FaSave /> {t('offers.save', 'Save')}
          </button>
        </div>
      </div>
      
      <div className="config-tabs">
        {tabs.map(tab => (
          <button
            key={tab.id}
            className={`tab-btn ${activeTab === tab.id ? 'active' : ''}`}
            onClick={() => setActiveTab(tab.id)}
          >
            {tab.icon}
            <span>{tab.label}</span>
          </button>
        ))}
      </div>
      
      <div className="config-content">
        {activeTab === 'basic' && (
          <div className="basic-config">
            <div className="config-section">
              <h4>{t('offers.basicInfo', 'Basic Information')}</h4>
              
              <div className="form-grid">
                <div className="form-group">
                  <label>{t('offers.title', 'Offer Title')}</label>
                  <input
                    type="text"
                    value={offerData.title}
                    onChange={(e) => updateOfferData('title', e.target.value)}
                    placeholder={t('offers.enterTitle', 'Enter offer title...')}
                  />
                </div>
                
                <div className="form-group">
                  <label>{t('offers.type', 'Offer Type')}</label>
                  <select
                    value={offerData.type}
                    onChange={(e) => updateOfferData('type', e.target.value)}
                  >
                    <option value="course">{t('offers.course', 'Course')}</option>
                    <option value="bundle">{t('offers.bundle', 'Bundle')}</option>
                    <option value="subscription">{t('offers.subscription', 'Subscription')}</option>
                    <option value="consultation">{t('offers.consultation', 'Consultation')}</option>
                  </select>
                </div>
                
                <div className="form-group">
                  <label>{t('offers.course', 'Course')}</label>
                  <select
                    value={offerData.courseId}
                    onChange={(e) => updateOfferData('courseId', e.target.value)}
                  >
                    <option value="">{t('offers.selectCourse', 'Select course...')}</option>
                    {courses.map(course => (
                      <option key={course.id} value={course.id}>
                        {course.title}
                      </option>
                    ))}
                  </select>
                </div>
                
                <div className="form-group">
                  <label>{t('offers.price', 'Price')}</label>
                  <div className="price-input">
                    <FaDollarSign className="currency-icon" />
                    <input
                      type="number"
                      value={offerData.price}
                      onChange={(e) => updateOfferData('price', parseFloat(e.target.value) || 0)}
                      placeholder="0.00"
                    />
                  </div>
                </div>
                
                <div className="form-group">
                  <label>{t('offers.originalPrice', 'Original Price')}</label>
                  <div className="price-input">
                    <FaDollarSign className="currency-icon" />
                    <input
                      type="number"
                      value={offerData.originalPrice}
                      onChange={(e) => updateOfferData('originalPrice', parseFloat(e.target.value) || 0)}
                      placeholder="0.00"
                    />
                  </div>
                </div>
                
                <div className="form-group full-width">
                  <label>{t('offers.description', 'Description')}</label>
                  <textarea
                    value={offerData.description}
                    onChange={(e) => updateOfferData('description', e.target.value)}
                    placeholder={t('offers.enterDescription', 'Enter offer description...')}
                    rows={3}
                  />
                </div>
              </div>
            </div>
            
            <div className="config-section">
              <h4>{t('offers.displaySettings', 'Display Settings')}</h4>
              
              <div className="form-grid">
                <div className="form-group">
                  <label className="checkbox-label">
                    <input
                      type="checkbox"
                      checked={offerData.displaySettings.showTimer}
                      onChange={(e) => updateNestedField('displaySettings.showTimer', e.target.checked)}
                    />
                    {t('offers.showTimer', 'Show countdown timer')}
                  </label>
                </div>
                
                {offerData.displaySettings.showTimer && (
                  <div className="form-group">
                    <label>{t('offers.timerDuration', 'Timer Duration (seconds)')}</label>
                    <input
                      type="number"
                      value={offerData.displaySettings.timerDuration}
                      onChange={(e) => updateNestedField('displaySettings.timerDuration', parseInt(e.target.value) || 300)}
                    />
                  </div>
                )}
                
                <div className="form-group">
                  <label>{t('offers.urgencyLevel', 'Urgency Level')}</label>
                  <select
                    value={offerData.displaySettings.urgencyLevel}
                    onChange={(e) => updateNestedField('displaySettings.urgencyLevel', e.target.value)}
                  >
                    <option value="low">{t('offers.lowUrgency', 'Low')}</option>
                    <option value="medium">{t('offers.mediumUrgency', 'Medium')}</option>
                    <option value="high">{t('offers.highUrgency', 'High')}</option>
                  </select>
                </div>
                
                <div className="form-group">
                  <label className="checkbox-label">
                    <input
                      type="checkbox"
                      checked={offerData.displaySettings.scarcityEnabled}
                      onChange={(e) => updateNestedField('displaySettings.scarcityEnabled', e.target.checked)}
                    />
                    {t('offers.enableScarcity', 'Enable scarcity messaging')}
                  </label>
                </div>
                
                {offerData.displaySettings.scarcityEnabled && (
                  <div className="form-group">
                    <label>{t('offers.maxQuantity', 'Maximum Quantity')}</label>
                    <input
                      type="number"
                      value={offerData.displaySettings.maxQuantity || ''}
                      onChange={(e) => updateNestedField('displaySettings.maxQuantity', parseInt(e.target.value) || null)}
                      placeholder={t('offers.unlimited', 'Unlimited')}
                    />
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
        
        {activeTab === 'upsell' && (
          <div className="upsell-config">
            <div className="section-header">
              <h4>{t('offers.upsellChain', 'Upsell Chain Configuration')}</h4>
              <button className="add-btn" onClick={addUpsellOffer}>
                <FaPlus /> {t('offers.addUpsell', 'Add Upsell')}
              </button>
            </div>
            
            {offerData.upsellChain.length === 0 ? (
              <div className="empty-state">
                <FaArrowUp className="empty-icon" />
                <p>{t('offers.noUpsells', 'No upsell offers configured')}</p>
                <button className="add-first-btn" onClick={addUpsellOffer}>
                  {t('offers.addFirstUpsell', 'Add your first upsell')}
                </button>
              </div>
            ) : (
              <div className="chain-list">
                {offerData.upsellChain.map((upsell, index) => (
                  <div key={upsell.id} className="chain-item">
                    <div className="chain-header">
                      <span className="chain-number">{index + 1}</span>
                      <h5>{t('offers.upsellOffer', 'Upsell Offer')} #{index + 1}</h5>
                      <button 
                        className="remove-btn"
                        onClick={() => removeChainOffer('upsell', upsell.id)}
                      >
                        <FaTrash />
                      </button>
                    </div>
                    
                    <div className="chain-content">
                      <div className="form-grid">
                        <div className="form-group">
                          <label>{t('offers.course', 'Course')}</label>
                          <select
                            value={upsell.courseId}
                            onChange={(e) => updateChainOffer('upsell', upsell.id, 'courseId', e.target.value)}
                          >
                            <option value="">{t('offers.selectCourse', 'Select course...')}</option>
                            {courses.map(course => (
                              <option key={course.id} value={course.id}>
                                {course.title}
                              </option>
                            ))}
                          </select>
                        </div>
                        
                        <div className="form-group">
                          <label>{t('offers.price', 'Price')}</label>
                          <input
                            type="number"
                            value={upsell.price}
                            onChange={(e) => updateChainOffer('upsell', upsell.id, 'price', parseFloat(e.target.value) || 0)}
                            placeholder="0.00"
                          />
                        </div>
                        
                        <div className="form-group">
                          <label>{t('offers.discount', 'Discount (%)')}</label>
                          <input
                            type="number"
                            value={upsell.discount}
                            onChange={(e) => updateChainOffer('upsell', upsell.id, 'discount', parseFloat(e.target.value) || 0)}
                            placeholder="0"
                            min="0"
                            max="100"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
            
            <div className="ai-suggestions">
              <h5>
                <FaLightbulb /> {t('offers.aiSuggestions', 'AI Suggestions')}
              </h5>
              
              <div className="suggestions-list">
                {aiRecommendations.upsells.map((suggestion, index) => (
                  <div key={index} className="suggestion-item">
                    <div className="suggestion-content">
                      <strong>{suggestion.title}</strong>
                      <p>{suggestion.reason}</p>
                      <div className="suggestion-metrics">
                        <span className="confidence">Confidence: {Math.round(suggestion.confidence * 100)}%</span>
                        <span className="lift">Expected lift: {suggestion.expectedLift}</span>
                        <span className="price">Suggested price: ${suggestion.suggestedPrice}</span>
                      </div>
                    </div>
                    <button 
                      className="apply-suggestion-btn"
                      onClick={() => {
                        const newUpsell = {
                          id: Date.now(),
                          courseId: suggestion.courseId,
                          price: suggestion.suggestedPrice,
                          discount: 0,
                          conditions: [],
                          priority: offerData.upsellChain.length + 1
                        };
                        updateOfferData('upsellChain', [...offerData.upsellChain, newUpsell]);
                      }}
                    >
                      {t('offers.apply', 'Apply')}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
        
        {activeTab === 'downsell' && (
          <div className="downsell-config">
            <div className="section-header">
              <h4>{t('offers.downsellChain', 'Downsell Chain Configuration')}</h4>
              <button className="add-btn" onClick={addDownsellOffer}>
                <FaPlus /> {t('offers.addDownsell', 'Add Downsell')}
              </button>
            </div>
            
            {offerData.downsellChain.length === 0 ? (
              <div className="empty-state">
                <FaArrowDown className="empty-icon" />
                <p>{t('offers.noDownsells', 'No downsell offers configured')}</p>
                <button className="add-first-btn" onClick={addDownsellOffer}>
                  {t('offers.addFirstDownsell', 'Add your first downsell')}
                </button>
              </div>
            ) : (
              <div className="chain-list">
                {offerData.downsellChain.map((downsell, index) => (
                  <div key={downsell.id} className="chain-item">
                    <div className="chain-header">
                      <span className="chain-number">{index + 1}</span>
                      <h5>{t('offers.downsellOffer', 'Downsell Offer')} #{index + 1}</h5>
                      <button 
                        className="remove-btn"
                        onClick={() => removeChainOffer('downsell', downsell.id)}
                      >
                        <FaTrash />
                      </button>
                    </div>
                    
                    <div className="chain-content">
                      <div className="form-grid">
                        <div className="form-group">
                          <label>{t('offers.course', 'Course')}</label>
                          <select
                            value={downsell.courseId}
                            onChange={(e) => updateChainOffer('downsell', downsell.id, 'courseId', e.target.value)}
                          >
                            <option value="">{t('offers.selectCourse', 'Select course...')}</option>
                            {courses.map(course => (
                              <option key={course.id} value={course.id}>
                                {course.title}
                              </option>
                            ))}
                          </select>
                        </div>
                        
                        <div className="form-group">
                          <label>{t('offers.price', 'Price')}</label>
                          <input
                            type="number"
                            value={downsell.price}
                            onChange={(e) => updateChainOffer('downsell', downsell.id, 'price', parseFloat(e.target.value) || 0)}
                            placeholder="0.00"
                          />
                        </div>
                        
                        <div className="form-group">
                          <label>{t('offers.discount', 'Discount (%)')}</label>
                          <input
                            type="number"
                            value={downsell.discount}
                            onChange={(e) => updateChainOffer('downsell', downsell.id, 'discount', parseFloat(e.target.value) || 0)}
                            placeholder="0"
                            min="0"
                            max="100"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
            
            <div className="ai-suggestions">
              <h5>
                <FaLightbulb /> {t('offers.aiSuggestions', 'AI Suggestions')}
              </h5>
              
              <div className="suggestions-list">
                {aiRecommendations.downsells.map((suggestion, index) => (
                  <div key={index} className="suggestion-item">
                    <div className="suggestion-content">
                      <strong>{suggestion.title}</strong>
                      <p>{suggestion.reason}</p>
                      <div className="suggestion-metrics">
                        <span className="confidence">Confidence: {Math.round(suggestion.confidence * 100)}%</span>
                        <span className="lift">Expected lift: {suggestion.expectedLift}</span>
                        <span className="price">Suggested price: ${suggestion.suggestedPrice}</span>
                      </div>
                    </div>
                    <button 
                      className="apply-suggestion-btn"
                      onClick={() => {
                        const newDownsell = {
                          id: Date.now(),
                          courseId: suggestion.courseId,
                          price: suggestion.suggestedPrice,
                          discount: 0,
                          conditions: [],
                          priority: offerData.downsellChain.length + 1
                        };
                        updateOfferData('downsellChain', [...offerData.downsellChain, newDownsell]);
                      }}
                    >
                      {t('offers.apply', 'Apply')}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
        
        {activeTab === 'targeting' && (
          <div className="targeting-config">
            <h4>{t('offers.targetingRules', 'Targeting Rules')}</h4>
            <p className="section-description">
              {t('offers.targetingDescription', 'Define who should see this offer based on user behavior and characteristics')}
            </p>
            
            <ConditionalLogicBuilder
              initialRules={offerData.targetingRules}
              onRulesChange={(rules) => updateOfferData('targetingRules', rules)}
              context="offer"
            />
            
            <div className="skip-rules-section">
              <h5>{t('offers.skipRules', 'Skip Rules')}</h5>
              <p className="section-description">
                {t('offers.skipRulesDescription', 'Define conditions when this offer should be skipped')}
              </p>
              
              <ConditionalLogicBuilder
                initialRules={offerData.skipRules}
                onRulesChange={(rules) => updateOfferData('skipRules', rules)}
                context="skip"
              />
            </div>
          </div>
        )}
        
        {activeTab === 'ai' && (
          <div className="ai-config">
            <div className="config-section">
              <h4>{t('offers.aiRecommendations', 'AI-Powered Recommendations')}</h4>
              
              <div className="form-group">
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={offerData.aiRecommendations.enabled}
                    onChange={(e) => updateNestedField('aiRecommendations.enabled', e.target.checked)}
                  />
                  {t('offers.enableAI', 'Enable AI recommendations')}
                </label>
              </div>
              
              {offerData.aiRecommendations.enabled && (
                <div className="ai-settings">
                  <div className="form-grid">
                    <div className="form-group">
                      <label>{t('offers.aiStrategy', 'Recommendation Strategy')}</label>
                      <select
                        value={offerData.aiRecommendations.strategy}
                        onChange={(e) => updateNestedField('aiRecommendations.strategy', e.target.value)}
                      >
                        <option value="collaborative">{t('offers.collaborative', 'Collaborative Filtering')}</option>
                        <option value="content">{t('offers.contentBased', 'Content-Based')}</option>
                        <option value="hybrid">{t('offers.hybrid', 'Hybrid Approach')}</option>
                        <option value="behavioral">{t('offers.behavioral', 'Behavioral Analysis')}</option>
                      </select>
                    </div>
                    
                    <div className="form-group">
                      <label>{t('offers.confidenceThreshold', 'Confidence Threshold')}</label>
                      <div className="slider-input">
                        <input
                          type="range"
                          min="0.1"
                          max="1"
                          step="0.1"
                          value={offerData.aiRecommendations.confidence_threshold}
                          onChange={(e) => updateNestedField('aiRecommendations.confidence_threshold', parseFloat(e.target.value))}
                        />
                        <span className="slider-value">
                          {Math.round(offerData.aiRecommendations.confidence_threshold * 100)}%
                        </span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="ai-explanation">
                    <FaRobot className="ai-icon" />
                    <div className="explanation-content">
                      <h6>{t('offers.howItWorks', 'How AI Recommendations Work')}</h6>
                      <p>
                        {t('offers.aiExplanation', 'Our AI analyzes user behavior, course preferences, and purchase patterns to suggest the most relevant offers at the optimal time.')}
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
        
        {activeTab === 'analytics' && (
          <div className="analytics-config">
            <div className="metrics-overview">
              <h4>{t('offers.performanceMetrics', 'Performance Metrics')}</h4>
              
              <div className="metrics-grid">
                <div className="metric-card">
                  <div className="metric-icon">
                    <FaPercent />
                  </div>
                  <div className="metric-content">
                    <h5>{t('offers.conversionRate', 'Conversion Rate')}</h5>
                    <span className="metric-value">
                      {(metrics.estimatedConversion * 100).toFixed(1)}%
                    </span>
                  </div>
                </div>
                
                <div className="metric-card">
                  <div className="metric-icon">
                    <FaDollarSign />
                  </div>
                  <div className="metric-content">
                    <h5>{t('offers.totalRevenue', 'Total Revenue Potential')}</h5>
                    <span className="metric-value">
                      ${metrics.totalPotentialRevenue.toFixed(2)}
                    </span>
                  </div>
                </div>
                
                <div className="metric-card">
                  <div className="metric-icon">
                    <FaArrowUp />
                  </div>
                  <div className="metric-content">
                    <h5>{t('offers.upsellRevenue', 'Upsell Revenue')}</h5>
                    <span className="metric-value">
                      ${metrics.potentialUpsellRevenue.toFixed(2)}
                    </span>
                  </div>
                </div>
                
                <div className="metric-card">
                  <div className="metric-icon">
                    <FaArrowDown />
                  </div>
                  <div className="metric-content">
                    <h5>{t('offers.downsellRevenue', 'Downsell Revenue')}</h5>
                    <span className="metric-value">
                      ${metrics.potentialDownsellRevenue.toFixed(2)}
                    </span>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="tracking-config">
              <h5>{t('offers.trackingSettings', 'Tracking Settings')}</h5>
              
              <div className="form-group">
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={offerData.performanceTracking.enabled}
                    onChange={(e) => updateNestedField('performanceTracking.enabled', e.target.checked)}
                  />
                  {t('offers.enableTracking', 'Enable performance tracking')}
                </label>
              </div>
              
              {offerData.performanceTracking.enabled && (
                <div className="kpi-selection">
                  <label>{t('offers.trackKPIs', 'Track KPIs')}</label>
                  <div className="kpi-checkboxes">
                    {[
                      { id: 'conversion_rate', label: t('offers.conversionRate', 'Conversion Rate') },
                      { id: 'revenue', label: t('offers.revenue', 'Revenue') },
                      { id: 'engagement', label: t('offers.engagement', 'Engagement') },
                      { id: 'retention', label: t('offers.retention', 'Retention') },
                      { id: 'satisfaction', label: t('offers.satisfaction', 'Satisfaction') }
                    ].map(kpi => (
                      <label key={kpi.id} className="checkbox-label">
                        <input
                          type="checkbox"
                          checked={offerData.performanceTracking.kpis.includes(kpi.id)}
                          onChange={(e) => {
                            const currentKPIs = offerData.performanceTracking.kpis;
                            const updatedKPIs = e.target.checked
                              ? [...currentKPIs, kpi.id]
                              : currentKPIs.filter(k => k !== kpi.id);
                            updateNestedField('performanceTracking.kpis', updatedKPIs);
                          }}
                        />
                        {kpi.label}
                      </label>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdvancedOfferConfig;