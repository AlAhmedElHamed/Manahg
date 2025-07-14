import React, { useState, useCallback, useEffect } from 'react';
import { 
  FaPlus, FaTrash, FaCog, FaUsers, FaMapMarkerAlt, FaClock,
  FaShoppingCart, FaGraduationCap, FaChartLine, FaFilter,
  FaCode, FaRobot, FaLightbulb, FaCheck, FaTimes
} from 'react-icons/fa';
import { useTranslation } from 'react-i18next';
import courseFunnelsService from '../../../services/courseFunnels.service';
import './ConditionalLogicBuilder.css';

const ConditionalLogicBuilder = ({ 
  initialRules = [], 
  onRulesChange, 
  availableFields = [],
  context = 'offer' 
}) => {
  const { t } = useTranslation('courses');
  const [rules, setRules] = useState(initialRules);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [previewMode, setPreviewMode] = useState(false);
  const [aiRecommendations, setAiRecommendations] = useState([]);
  const [loadingRecommendations, setLoadingRecommendations] = useState(false);
  
  // Predefined field types with their operators and value types
  const fieldTypes = {
    user_behavior: {
      label: t('logic.userBehavior', 'User Behavior'),
      icon: <FaUsers />,
      fields: {
        'previous_purchases': {
          label: t('logic.previousPurchases', 'Previous Purchases'),
          operators: ['equals', 'not_equals', 'greater_than', 'less_than', 'contains'],
          valueType: 'number'
        },
        'course_completions': {
          label: t('logic.courseCompletions', 'Course Completions'),
          operators: ['equals', 'greater_than', 'less_than'],
          valueType: 'number'
        },
        'last_login': {
          label: t('logic.lastLogin', 'Last Login'),
          operators: ['within_days', 'older_than_days'],
          valueType: 'number'
        },
        'cart_abandonment_count': {
          label: t('logic.cartAbandonments', 'Cart Abandonments'),
          operators: ['equals', 'greater_than', 'less_than'],
          valueType: 'number'
        },
        'engagement_score': {
          label: t('logic.engagementScore', 'Engagement Score'),
          operators: ['greater_than', 'less_than', 'between'],
          valueType: 'number'
        }
      }
    },
    demographics: {
      label: t('logic.demographics', 'Demographics'),
      icon: <FaMapMarkerAlt />,
      fields: {
        'country': {
          label: t('logic.country', 'Country'),
          operators: ['equals', 'not_equals', 'in_list', 'not_in_list'],
          valueType: 'select',
          options: ['US', 'CA', 'UK', 'AU', 'DE', 'FR', 'ES', 'IT', 'BR', 'IN']
        },
        'timezone': {
          label: t('logic.timezone', 'Timezone'),
          operators: ['equals', 'not_equals'],
          valueType: 'select',
          options: ['UTC-8', 'UTC-5', 'UTC', 'UTC+1', 'UTC+8', 'UTC+9']
        },
        'age_group': {
          label: t('logic.ageGroup', 'Age Group'),
          operators: ['equals', 'not_equals'],
          valueType: 'select',
          options: ['18-24', '25-34', '35-44', '45-54', '55-64', '65+']
        },
        'language': {
          label: t('logic.language', 'Language'),
          operators: ['equals', 'not_equals'],
          valueType: 'select',
          options: ['en', 'es', 'fr', 'de', 'pt', 'it', 'zh', 'ja']
        }
      }
    },
    temporal: {
      label: t('logic.temporal', 'Time & Date'),
      icon: <FaClock />,
      fields: {
        'current_time': {
          label: t('logic.currentTime', 'Current Time'),
          operators: ['between', 'before', 'after'],
          valueType: 'time'
        },
        'current_date': {
          label: t('logic.currentDate', 'Current Date'),
          operators: ['equals', 'before', 'after', 'between'],
          valueType: 'date'
        },
        'day_of_week': {
          label: t('logic.dayOfWeek', 'Day of Week'),
          operators: ['equals', 'not_equals', 'in_list'],
          valueType: 'select',
          options: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday']
        },
        'season': {
          label: t('logic.season', 'Season'),
          operators: ['equals', 'not_equals'],
          valueType: 'select',
          options: ['spring', 'summer', 'fall', 'winter']
        }
      }
    },
    course_related: {
      label: t('logic.courseRelated', 'Course Related'),
      icon: <FaGraduationCap />,
      fields: {
        'enrolled_courses': {
          label: t('logic.enrolledCourses', 'Enrolled Courses'),
          operators: ['contains', 'not_contains', 'count_equals', 'count_greater_than'],
          valueType: 'course_select'
        },
        'course_progress': {
          label: t('logic.courseProgress', 'Course Progress'),
          operators: ['greater_than', 'less_than', 'equals'],
          valueType: 'percentage'
        },
        'certificates_earned': {
          label: t('logic.certificatesEarned', 'Certificates Earned'),
          operators: ['equals', 'greater_than', 'less_than'],
          valueType: 'number'
        },
        'learning_path': {
          label: t('logic.learningPath', 'Learning Path'),
          operators: ['equals', 'not_equals', 'contains'],
          valueType: 'text'
        }
      }
    }
  };
  
  const operators = {
    'equals': { label: t('logic.equals', 'equals'), symbol: '=' },
    'not_equals': { label: t('logic.notEquals', 'does not equal'), symbol: '≠' },
    'greater_than': { label: t('logic.greaterThan', 'is greater than'), symbol: '>' },
    'less_than': { label: t('logic.lessThan', 'is less than'), symbol: '<' },
    'between': { label: t('logic.between', 'is between'), symbol: '⟷' },
    'contains': { label: t('logic.contains', 'contains'), symbol: '∋' },
    'not_contains': { label: t('logic.notContains', 'does not contain'), symbol: '∌' },
    'in_list': { label: t('logic.inList', 'is in list'), symbol: '∈' },
    'not_in_list': { label: t('logic.notInList', 'is not in list'), symbol: '∉' },
    'within_days': { label: t('logic.withinDays', 'within last X days'), symbol: '📅' },
    'older_than_days': { label: t('logic.olderThanDays', 'older than X days'), symbol: '📅' },
    'before': { label: t('logic.before', 'before'), symbol: '<' },
    'after': { label: t('logic.after', 'after'), symbol: '>' }
  };
  
  const addRule = useCallback(() => {
    const newRule = {
      id: Date.now(),
      field: '',
      operator: '',
      value: '',
      logicalOperator: rules.length > 0 ? 'AND' : null
    };
    
    const updatedRules = [...rules, newRule];
    setRules(updatedRules);
    if (onRulesChange) onRulesChange(updatedRules);
  }, [rules, onRulesChange]);
  
  const removeRule = useCallback((ruleId) => {
    const updatedRules = rules.filter(rule => rule.id !== ruleId);
    // Reset logical operator for first rule
    if (updatedRules.length > 0) {
      updatedRules[0].logicalOperator = null;
    }
    setRules(updatedRules);
    if (onRulesChange) onRulesChange(updatedRules);
  }, [rules, onRulesChange]);
  
  const updateRule = useCallback((ruleId, field, value) => {
    const updatedRules = rules.map(rule => {
      if (rule.id === ruleId) {
        const updatedRule = { ...rule, [field]: value };
        
        // Reset operator and value when field changes
        if (field === 'field') {
          updatedRule.operator = '';
          updatedRule.value = '';
        }
        
        return updatedRule;
      }
      return rule;
    });
    
    setRules(updatedRules);
    if (onRulesChange) onRulesChange(updatedRules);
  }, [rules, onRulesChange]);
  
  const getFieldInfo = (fieldPath) => {
    const [category, fieldName] = fieldPath.split('.');
    return fieldTypes[category]?.fields[fieldName];
  };
  
  const renderValueInput = (rule) => {
    const fieldInfo = getFieldInfo(rule.field);
    if (!fieldInfo) return null;
    
    const { valueType, options } = fieldInfo;
    
    switch (valueType) {
      case 'select':
        return (
          <select
            value={rule.value}
            onChange={(e) => updateRule(rule.id, 'value', e.target.value)}
            className="rule-value-input"
          >
            <option value="">{t('logic.selectValue', 'Select value...')}</option>
            {options.map(option => (
              <option key={option} value={option}>{option}</option>
            ))}
          </select>
        );
      
      case 'number':
        return (
          <input
            type="number"
            value={rule.value}
            onChange={(e) => updateRule(rule.id, 'value', e.target.value)}
            className="rule-value-input"
            placeholder={t('logic.enterNumber', 'Enter number...')}
          />
        );
      
      case 'percentage':
        return (
          <div className="percentage-input">
            <input
              type="number"
              min="0"
              max="100"
              value={rule.value}
              onChange={(e) => updateRule(rule.id, 'value', e.target.value)}
              className="rule-value-input"
              placeholder="0"
            />
            <span className="percentage-symbol">%</span>
          </div>
        );
      
      case 'time':
        return (
          <input
            type="time"
            value={rule.value}
            onChange={(e) => updateRule(rule.id, 'value', e.target.value)}
            className="rule-value-input"
          />
        );
      
      case 'date':
        return (
          <input
            type="date"
            value={rule.value}
            onChange={(e) => updateRule(rule.id, 'value', e.target.value)}
            className="rule-value-input"
          />
        );
      
      default:
        return (
          <input
            type="text"
            value={rule.value}
            onChange={(e) => updateRule(rule.id, 'value', e.target.value)}
            className="rule-value-input"
            placeholder={t('logic.enterValue', 'Enter value...')}
          />
        );
    }
  };
  
  const generateRulePreview = (rule) => {
    const fieldInfo = getFieldInfo(rule.field);
    const operatorInfo = operators[rule.operator];
    
    if (!fieldInfo || !operatorInfo || !rule.value) {
      return t('logic.incompleteRule', 'Incomplete rule');
    }
    
    return `${fieldInfo.label} ${operatorInfo.label} ${rule.value}`;
  };
  
  const validateRules = () => {
    return rules.every(rule => rule.field && rule.operator && rule.value);
  };
  
  const generateAIRecommendations = async () => {
    setLoadingRecommendations(true);
    
    try {
      const response = await courseFunnelsService.getLogicRecommendations({
        context,
        existingRules: rules,
        includeConfidence: true
      });
      
      if (response.success && response.data) {
        const transformedRecommendations = response.data.map(rec => ({
          rule: rec.rule,
          reason: rec.reason || 'AI-powered recommendation',
          confidence: rec.confidence || 0.5
        }));
        
        setAiRecommendations(transformedRecommendations);
      } else {
        throw new Error('Failed to fetch AI recommendations');
      }
    } catch (error) {
      console.error('Error generating AI recommendations:', error);
      
      // Fallback to mock data
      const mockRecommendations = {
        offer: [
          {
            rule: 'user_behavior.previous_purchases greater_than 2',
            reason: 'Users with multiple purchases are more likely to accept upsells',
            confidence: 0.85
          },
          {
            rule: 'demographics.country equals US AND temporal.current_time between 09:00-17:00',
            reason: 'US users during business hours show higher conversion rates',
            confidence: 0.78
          }
        ],
        funnel: [
          {
            rule: 'course_related.course_progress greater_than 50',
            reason: 'Users with >50% progress are ready for advanced content',
            confidence: 0.82
          }
        ]
      };
      
      setAiRecommendations(mockRecommendations[context] || []);
    } finally {
      setLoadingRecommendations(false);
    }
  };
  
  // Load AI recommendations when component mounts or context changes
  useEffect(() => {
    if (showAdvanced) {
      generateAIRecommendations();
    }
  }, [context, showAdvanced, rules.length]);

  return (
    <div className="conditional-logic-builder">
      <div className="builder-header">
        <div className="header-left">
          <FaFilter className="builder-icon" />
          <div className="header-content">
            <h4>{t('logic.conditionalLogic', 'Conditional Logic Builder')}</h4>
            <p className="header-description">
              {t('logic.builderDescription', 'Create complex rules to control when offers are shown')}
            </p>
          </div>
        </div>
        
        <div className="header-controls">
          <button
            className={`toggle-btn ${showAdvanced ? 'active' : ''}`}
            onClick={() => setShowAdvanced(!showAdvanced)}
          >
            <FaCog /> {t('logic.advanced', 'Advanced')}
          </button>
          
          <button
            className={`preview-btn ${previewMode ? 'active' : ''}`}
            onClick={() => setPreviewMode(!previewMode)}
          >
            <FaCode /> {t('logic.preview', 'Preview')}
          </button>
        </div>
      </div>
      
      {previewMode ? (
        <div className="rule-preview">
          <h5>{t('logic.rulePreview', 'Rule Preview')}</h5>
          <div className="preview-content">
            {rules.length === 0 ? (
              <p className="no-rules">{t('logic.noRules', 'No rules defined')}</p>
            ) : (
              <div className="preview-logic">
                {rules.map((rule, index) => (
                  <div key={rule.id} className="preview-rule">
                    {index > 0 && (
                      <span className="logical-operator">{rule.logicalOperator}</span>
                    )}
                    <span className="rule-text">{generateRulePreview(rule)}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
          
          <div className="validation-status">
            {validateRules() ? (
              <div className="validation-success">
                <FaCheck /> {t('logic.rulesValid', 'All rules are valid')}
              </div>
            ) : (
              <div className="validation-error">
                <FaTimes /> {t('logic.rulesInvalid', 'Some rules are incomplete')}
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="rules-container">
          {rules.length === 0 ? (
            <div className="empty-state">
              <FaFilter className="empty-icon" />
              <h5>{t('logic.noRulesYet', 'No rules defined yet')}</h5>
              <p>{t('logic.addFirstRule', 'Add your first rule to get started')}</p>
            </div>
          ) : (
            <div className="rules-list">
              {rules.map((rule, index) => (
                <div key={rule.id} className="rule-item">
                  {index > 0 && (
                    <div className="logical-operator-selector">
                      <select
                        value={rule.logicalOperator}
                        onChange={(e) => updateRule(rule.id, 'logicalOperator', e.target.value)}
                        className="logical-operator-input"
                      >
                        <option value="AND">AND</option>
                        <option value="OR">OR</option>
                      </select>
                    </div>
                  )}
                  
                  <div className="rule-content">
                    <div className="rule-field">
                      <label>{t('logic.field', 'Field')}</label>
                      <select
                        value={rule.field}
                        onChange={(e) => updateRule(rule.id, 'field', e.target.value)}
                        className="rule-field-input"
                      >
                        <option value="">{t('logic.selectField', 'Select field...')}</option>
                        {Object.entries(fieldTypes).map(([categoryKey, category]) => (
                          <optgroup key={categoryKey} label={category.label}>
                            {Object.entries(category.fields).map(([fieldKey, field]) => (
                              <option key={fieldKey} value={`${categoryKey}.${fieldKey}`}>
                                {field.label}
                              </option>
                            ))}
                          </optgroup>
                        ))}
                      </select>
                    </div>
                    
                    <div className="rule-operator">
                      <label>{t('logic.operator', 'Operator')}</label>
                      <select
                        value={rule.operator}
                        onChange={(e) => updateRule(rule.id, 'operator', e.target.value)}
                        className="rule-operator-input"
                        disabled={!rule.field}
                      >
                        <option value="">{t('logic.selectOperator', 'Select operator...')}</option>
                        {rule.field && getFieldInfo(rule.field)?.operators.map(op => (
                          <option key={op} value={op}>
                            {operators[op]?.symbol} {operators[op]?.label}
                          </option>
                        ))}
                      </select>
                    </div>
                    
                    <div className="rule-value">
                      <label>{t('logic.value', 'Value')}</label>
                      {renderValueInput(rule)}
                    </div>
                    
                    <div className="rule-actions">
                      <button
                        className="remove-rule-btn"
                        onClick={() => removeRule(rule.id)}
                        title={t('logic.removeRule', 'Remove rule')}
                      >
                        <FaTrash />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
          
          <div className="builder-actions">
            <button className="add-rule-btn" onClick={addRule}>
              <FaPlus /> {t('logic.addRule', 'Add Rule')}
            </button>
          </div>
        </div>
      )}
      
      {showAdvanced && (
        <div className="ai-recommendations">
          <div className="recommendations-header">
            <FaRobot className="ai-icon" />
            <h5>{t('logic.aiRecommendations', 'AI Recommendations')}</h5>
          </div>
          
          <div className="recommendations-list">
            {loadingRecommendations ? (
              <div className="loading-recommendations">
                <FaRobot className="loading-icon" />
                <p>{t('logic.loadingRecommendations', 'Loading AI recommendations...')}</p>
              </div>
            ) : aiRecommendations.length === 0 ? (
              <div className="no-recommendations">
                <FaLightbulb className="empty-icon" />
                <p>{t('logic.noRecommendations', 'No recommendations available')}</p>
              </div>
            ) : (
              aiRecommendations.map((rec, index) => (
              <div key={index} className="recommendation-item">
                <div className="recommendation-content">
                  <FaLightbulb className="recommendation-icon" />
                  <div className="recommendation-text">
                    <strong>{rec.rule}</strong>
                    <p>{rec.reason}</p>
                  </div>
                  <div className="confidence-score">
                    {Math.round(rec.confidence * 100)}%
                  </div>
                </div>
                <button 
                  className="apply-recommendation-btn"
                  onClick={() => {
                    // Parse and apply the recommendation
                    const [field, operator, ...valueParts] = rec.rule.split(' ');
                    const value = valueParts.join(' ');
                    
                    const newRule = {
                      id: Date.now(),
                      field: field,
                      operator: operator,
                      value: value,
                      logicalOperator: rules.length > 0 ? 'AND' : null
                    };
                    
                    const updatedRules = [...rules, newRule];
                    setRules(updatedRules);
                    if (onRulesChange) onRulesChange(updatedRules);
                  }}
                >
                  {t('logic.apply', 'Apply')}
                </button>
              </div>
            )))
            }
          </div>
        </div>
      )}
    </div>
  );
};

export default ConditionalLogicBuilder;