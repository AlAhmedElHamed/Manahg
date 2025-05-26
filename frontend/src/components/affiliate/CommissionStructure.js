import React, {useState, useEffect, useCallback, useRef} from 'react';
import { useTranslation } from 'react-i18next';
import './CommissionStructure.css';

// Mock commission data for development
const mockCommissionData = {
  baseRate: 10,
  tieredCommissions: [
    { id: 1, name: 'Bronze', minSales: 1, rate: 10, description: 'Starting tier' },
    { id: 2, name: 'Silver', minSales: 5, rate: 15, description: 'Intermediate tier' },
    { id: 3, name: 'Gold', minSales: 10, rate: 20, description: 'Advanced tier' },
    { id: 4, name: 'Platinum', minSales: 25, rate: 25, description: 'Premium tier' }
  ],
  productRules: [
    { id: 1, name: 'Standard Courses', productCategory: 'courses', rate: 10, description: 'Regular courses' },
    { id: 2, name: 'Premium Courses', productCategory: 'premium', rate: 15, description: 'Premium content' },
    { id: 3, name: 'Membership', productCategory: 'membership', rate: 20, description: 'Recurring memberships' }
  ]
};

/**
 * Component for configuring and managing affiliate commission structures
 */
const CommissionStructure = ({ isAdmin = false }) => {
  const { t } = useTranslation();
  const [isLoading, setIsLoading] = useState(true);
  const [commissionData, setCommissionData] = useState(null);
  const [editMode, setEditMode] = useState(false);
  const [editedTiers, setEditedTiers] = useState([]);
  const [editedRules, setEditedRules] = useState([]);
  const [showAddTier, setShowAddTier] = useState(false);
  const [showAddRule, setShowAddRule] = useState(false);
  const [tieredCommissions, setTieredCommissions] = useState([]);
  const [productRules, setProductRules] = useState([]);
  const [newTier, setNewTier] = useState({
    name: '',
    minSales: 0,
    rate: 0,
    description: ''
  });
  const [newRule, setNewRule] = useState({
    name: '',
    productCategory: 'all',
    rate: 0,
    description: ''
  });
  
  // Store original data for reset functionality
  const originalCommissionData = useRef(null);
  

const handleEditToggle = useCallback(() => {
    setEditMode(!editMode);
    if (editMode) {
      // Reset edited data to original when canceling
      setCommissionData(originalCommissionData.current);
      setTieredCommissions(originalCommissionData.current.tieredCommissions);
      setProductRules(originalCommissionData.current.productRules);
    }
  }, [editMode, originalCommissionData]);

const fetchCommissionData = useCallback(async () => {
      setIsLoading(true);
      try {
        // In a real application, this would be an API call to fetch commission data
        // For now, we'll use mock data
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        const mockCommissionData = {
          baseRate: 20,
          tieredCommissions: [
            {
              id: 'tier1',
              name: 'Standard',
              minSales: 0,
              rate: 20,
              description: 'Default commission rate for all affiliates'
            },
            {
              id: 'tier2',
              name: 'Silver',
              minSales: 5,
              rate: 25,
              description: 'Increased rate for affiliates with 5+ sales per month'
            },
            {
              id: 'tier3',
              name: 'Gold',
              minSales: 15,
              rate: 30,
              description: 'Premium rate for top-performing affiliates'
            }
          ],
          productRules: [
            {
              id: 'rule1',
              name: 'Premium Courses',
              productCategory: 'premium',
              rate: 25,
              description: 'Higher commission for premium course sales'
            },
            {
              id: 'rule2',
              name: 'Bundle Deals',
              productCategory: 'bundles',
              rate: 15,
              description: 'Special rate for course bundle sales'
            }
          ],
          specialRules: [
            {
              id: 'rule1',
              name: 'First-time customers',
              condition: 'new_customer',
              bonusAmount: 5,
              description: 'Extra 5% for first-time customer referrals'
            },
            {
              id: 'rule2',
              name: 'Bundle Deals',
              productCategory: 'bundles',
              rate: 15,
              description: 'Special rate for course bundle sales'
            }
          ],
          currentTier: 'tier1',
          nextTierProgress: 2,
          nextTierTarget: 5
        };
        
        setCommissionData(mockCommissionData);
      } catch (error) {
        console.error('Error fetching mock data:', error);
      } finally {
        setIsLoading(false);
      }
  }, []);

  // Fetch commission structure data
  useEffect(() => {
    const fetchCommissionData = async () => {
      try {
        setIsLoading(true);
        // In a real app, this would be an API call
        // For demo purposes, we'll use the mock data
        
        // Store the original data for reset functionality
        originalCommissionData.current = {...mockCommissionData};
        
        setCommissionData(mockCommissionData);
        setTieredCommissions(mockCommissionData.tieredCommissions);
        setProductRules(mockCommissionData.productRules);
        setEditedTiers(mockCommissionData.tieredCommissions);
        setEditedRules(mockCommissionData.productRules);
      } catch (error) {
        console.error('Error fetching commission data:', error);
      } finally {
        setIsLoading(false);
      }
    };
    
    fetchCommissionData();
  }, []);
  
  // Handle edit mode toggle
  
  
  // Handle saving changes
  const handleSaveChanges = async () => {
    setIsLoading(true);
    try {
      // In a real application, this would be an API call to save the changes
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Update the local state with the edited data
      setCommissionData({
        ...commissionData,
        tieredCommissions: editedTiers,
        productRules: editedRules
      });
      
      setEditMode(false);
      setShowAddTier(false);
      setShowAddRule(false);
      
      // Show success message
      alert(t('affiliate.changesSaved'));
    } catch (error) {
      console.error('Error saving commission changes:', error);
      alert(t('affiliate.errorSavingChanges'));
    } finally {
      setIsLoading(false);
    }
  };
  
  // Handle tier edit
  const handleTierEdit = (id, field, value) => {
    setEditedTiers(prevTiers =>
      prevTiers.map(tier =>
        tier.id === id ? { ...tier, [field]: value } : tier
      )
    );
  };
  
  // Handle rule edit
  const handleRuleEdit = (id, field, value) => {
    setEditedRules(prevRules =>
      prevRules.map(rule =>
        rule.id === id ? { ...rule, [field]: value } : rule
      )
    );
  };
  
  // Handle tier deletion
  const handleDeleteTier = (id) => {
    if (window.confirm(t('affiliate.confirmDeleteTier'))) {
      setEditedTiers(prevTiers => prevTiers.filter(tier => tier.id !== id));
    }
  };
  
  // Handle rule deletion
  const handleDeleteRule = (id) => {
    if (window.confirm(t('affiliate.confirmDeleteRule'))) {
      setEditedRules(prevRules => prevRules.filter(rule => rule.id !== id));
    }
  };
  
  // Handle new tier form change
  const handleNewTierChange = (field, value) => {
    setNewTier(prev => ({
      ...prev,
      [field]: value
    }));
  };
  
  // Handle new rule form change
  const handleNewRuleChange = (field, value) => {
    setNewRule(prev => ({
      ...prev,
      [field]: value
    }));
  };
  
  // Handle adding new tier
  const handleAddTier = () => {
    // Validate inputs
    if (!newTier.name || newTier.rate <= 0) {
      alert(t('affiliate.invalidTierData'));
      return;
    }
    
    const newTierObj = {
      id: `tier${Date.now()}`, // Generate a unique ID
      ...newTier
    };
    
    setEditedTiers(prev => [...prev, newTierObj]);
    setNewTier({
      name: '',
      minSales: 0,
      rate: 0,
      description: ''
    });
    setShowAddTier(false);
  };
  
  // Handle adding new rule
  const handleAddRule = () => {
    // Validate inputs
    if (!newRule.name || !newRule.productCategory || newRule.rate <= 0) {
      alert(t('affiliate.invalidRuleData'));
      return;
    }
    
    const newRuleObj = {
      id: `rule${Date.now()}`, // Generate a unique ID
      ...newRule
    };
    
    setEditedRules(prev => [...prev, newRuleObj]);
    setNewRule({
      name: '',
      productCategory: 'all',
      rate: 0,
      description: ''
    });
    setShowAddRule(false);
  };
  
  // Render loading state
  if (isLoading) {
    return (
      <div className="commission-structure loading">
        <div className="loading-spinner">
          <i className="fas fa-spinner fa-spin"></i>
          <span>{t('common.loading')}</span>
        </div>
      </div>
    );
  }
  
  // Determine current tier
  const currentTier = commissionData?.tieredCommissions.find(
    tier => tier.id === commissionData.currentTier
  );
  
  // Determine next tier
  const nextTier = commissionData?.tieredCommissions.find(
    tier => tier.minSales > (currentTier?.minSales || 0)
  );
  
  // Calculate progress percentage
  const progressPercentage = commissionData?.nextTierTarget 
    ? (commissionData.nextTierProgress / commissionData.nextTierTarget) * 100
    : 0;
  
  return (
    <div className="commission-structure">
      <div className="structure-header">
        <h1>{t('affiliate.commissionStructure')}</h1>
        
        {isAdmin && (
          <div className="header-actions">
            <button 
              className={`btn ${editMode ? 'btn-secondary' : 'btn-primary'}`}
              onClick={handleEditToggle}
            >
              {editMode ? t('common.cancel') : t('common.edit')}
            </button>
            
            {editMode && (
              <button 
                className="btn btn-success"
                onClick={handleSaveChanges}
              >
                {t('common.save')}
              </button>
            )}
          </div>
        )}
      </div>
      
      {!isAdmin && (
        <div className="affiliate-tier-status">
          <div className="current-tier">
            <h3>{t('affiliate.yourCurrentTier')}</h3>
            <div className="tier-badge">
              {currentTier?.name || t('affiliate.standard')}
            </div>
            <div className="tier-rate">
              {t('affiliate.commissionRate')}: {currentTier?.rate || 20}%
            </div>
          </div>
          
          {nextTier && (
            <div className="next-tier">
              <h3>{t('affiliate.nextTier')}</h3>
              <div className="tier-name">{nextTier.name}</div>
              <div className="tier-requirement">
                {t('affiliate.requiresSales', { count: nextTier.minSales })}
              </div>
              <div className="tier-progress">
                <div className="progress-label">
                  {commissionData.nextTierProgress} / {commissionData.nextTierTarget} {t('affiliate.sales')}
                </div>
                <div className="progress-bar-container">
                  <div 
                    className="progress-bar" 
                    style={{ width: `${Math.min(progressPercentage, 100)}%` }}
                  ></div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
      
      <div className="commission-sections">
        <div className="commission-section">
          <div className="section-header">
            <h2>{t('affiliate.tieredCommissions')}</h2>
            <p className="section-description">
              {t('affiliate.tieredCommissionsDescription')}
            </p>
            
            {isAdmin && editMode && (
              <button 
                className="btn btn-sm btn-primary add-button"
                onClick={() => setShowAddTier(!showAddTier)}
              >
                <i className="fas fa-plus"></i>
                {t('affiliate.addTier')}
              </button>
            )}
          </div>
          
          {showAddTier && (
            <div className="add-form tier-form">
              <h3>{t('affiliate.addNewTier')}</h3>
              
              <div className="form-group">
                <label>{t('affiliate.tierName')}</label>
                <input 
                  type="text" 
                  value={newTier.name}
                  onChange={(e) => handleNewTierChange('name', e.target.value)}
                  placeholder={t('affiliate.tierNamePlaceholder')}
                />
              </div>
              
              <div className="form-group">
                <label>{t('affiliate.minimumSales')}</label>
                <input 
                  type="number" 
                  value={newTier.minSales}
                  onChange={(e) => handleNewTierChange('minSales', parseInt(e.target.value, 10))}
                  min="0"
                />
              </div>
              
              <div className="form-group">
                <label>{t('affiliate.commissionRate')} (%)</label>
                <input 
                  type="number" 
                  value={newTier.rate}
                  onChange={(e) => handleNewTierChange('rate', parseInt(e.target.value, 10))}
                  min="0"
                  max="100"
                />
              </div>
              
              <div className="form-group">
                <label>{t('affiliate.description')}</label>
                <textarea 
                  value={newTier.description}
                  onChange={(e) => handleNewTierChange('description', e.target.value)}
                  placeholder={t('affiliate.tierDescriptionPlaceholder')}
                  rows={3}
                />
              </div>
              
              <div className="form-actions">
                <button 
                  className="btn btn-secondary"
                  onClick={() => setShowAddTier(false)}
                >
                  {t('common.cancel')}
                </button>
                <button 
                  className="btn btn-primary"
                  onClick={handleAddTier}
                >
                  {t('common.add')}
                </button>
              </div>
            </div>
          )}
          
          <div className="tiers-list">
            {editedTiers.map(tier => (
              <div key={tier.id} className="tier-card">
                {editMode && isAdmin ? (
                  <>
                    <div className="tier-edit-form">
                      <div className="form-group">
                        <label>{t('affiliate.tierName')}</label>
                        <input 
                          type="text" 
                          value={tier.name}
                          onChange={(e) => handleTierEdit(tier.id, 'name', e.target.value)}
                        />
                      </div>
                      
                      <div className="form-group">
                        <label>{t('affiliate.minimumSales')}</label>
                        <input 
                          type="number" 
                          value={tier.minSales}
                          onChange={(e) => handleTierEdit(tier.id, 'minSales', parseInt(e.target.value, 10))}
                          min="0"
                        />
                      </div>
                      
                      <div className="form-group">
                        <label>{t('affiliate.commissionRate')} (%)</label>
                        <input 
                          type="number" 
                          value={tier.rate}
                          onChange={(e) => handleTierEdit(tier.id, 'rate', parseInt(e.target.value, 10))}
                          min="0"
                          max="100"
                        />
                      </div>
                      
                      <div className="form-group">
                        <label>{t('affiliate.description')}</label>
                        <textarea 
                          value={tier.description}
                          onChange={(e) => handleTierEdit(tier.id, 'description', e.target.value)}
                          rows={2}
                        />
                      </div>
                      
                      <button 
                        className="btn btn-danger delete-button"
                        onClick={() => handleDeleteTier(tier.id)}
                      >
                        <i className="fas fa-trash"></i>
                      </button>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="tier-header">
                      <h3 className="tier-name">{tier.name}</h3>
                      <div className="tier-rate">{tier.rate}%</div>
                    </div>
                    
                    <div className="tier-requirement">
                      {tier.minSales === 0 
                        ? t('affiliate.noMinimumSales')
                        : t('affiliate.requiresSales', { count: tier.minSales })}
                    </div>
                    
                    <div className="tier-description">
                      {tier.description}
                    </div>
                    
                    {!isAdmin && commissionData.currentTier === tier.id && (
                      <div className="current-tier-badge">
                        {t('affiliate.currentTier')}
                      </div>
                    )}
                  </>
                )}
              </div>
            ))}
          </div>
        </div>
        
        <div className="commission-section">
          <div className="section-header">
            <h2>{t('affiliate.productSpecificRules')}</h2>
            <p className="section-description">
              {t('affiliate.productRulesDescription')}
            </p>
            
            {isAdmin && editMode && (
              <button 
                className="btn btn-sm btn-primary add-button"
                onClick={() => setShowAddRule(!showAddRule)}
              >
                <i className="fas fa-plus"></i>
                {t('affiliate.addRule')}
              </button>
            )}
          </div>
          
          {showAddRule && (
            <div className="add-form rule-form">
              <h3>{t('affiliate.addNewRule')}</h3>
              
              <div className="form-group">
                <label>{t('affiliate.ruleName')}</label>
                <input 
                  type="text" 
                  value={newRule.name}
                  onChange={(e) => handleNewRuleChange('name', e.target.value)}
                  placeholder={t('affiliate.ruleNamePlaceholder')}
                />
              </div>
              
              <div className="form-group">
                <label>{t('affiliate.productCategory')}</label>
                <select
                  value={newRule.productCategory}
                  onChange={(e) => handleNewRuleChange('productCategory', e.target.value)}
                >
                  <option value="all">{t('affiliate.allProducts')}</option>
                  <option value="premium">{t('affiliate.premiumCourses')}</option>
                  <option value="bundles">{t('affiliate.courseBundles')}</option>
                  <option value="workshops">{t('affiliate.liveWorkshops')}</option>
                  <option value="membership">{t('affiliate.memberships')}</option>
                </select>
              </div>
              
              <div className="form-group">
                <label>{t('affiliate.commissionRate')} (%)</label>
                <input 
                  type="number" 
                  value={newRule.rate}
                  onChange={(e) => handleNewRuleChange('rate', parseInt(e.target.value, 10))}
                  min="0"
                  max="100"
                />
              </div>
              
              <div className="form-group">
                <label>{t('affiliate.description')}</label>
                <textarea 
                  value={newRule.description}
                  onChange={(e) => handleNewRuleChange('description', e.target.value)}
                  placeholder={t('affiliate.ruleDescriptionPlaceholder')}
                  rows={3}
                />
              </div>
              
              <div className="form-actions">
                <button 
                  className="btn btn-secondary"
                  onClick={() => setShowAddRule(false)}
                >
                  {t('common.cancel')}
                </button>
                <button 
                  className="btn btn-primary"
                  onClick={handleAddRule}
                >
                  {t('common.add')}
                </button>
              </div>
            </div>
          )}
          
          <div className="rules-list">
            {editedRules.map(rule => (
              <div key={rule.id} className="rule-card">
                {editMode && isAdmin ? (
                  <>
                    <div className="rule-edit-form">
                      <div className="form-group">
                        <label>{t('affiliate.ruleName')}</label>
                        <input 
                          type="text" 
                          value={rule.name}
                          onChange={(e) => handleRuleEdit(rule.id, 'name', e.target.value)}
                        />
                      </div>
                      
                      <div className="form-group">
                        <label>{t('affiliate.productCategory')}</label>
                        <select
                          value={rule.productCategory}
                          onChange={(e) => handleRuleEdit(rule.id, 'productCategory', e.target.value)}
                        >
                          <option value="all">{t('affiliate.allProducts')}</option>
                          <option value="premium">{t('affiliate.premiumCourses')}</option>
                          <option value="bundles">{t('affiliate.courseBundles')}</option>
                          <option value="workshops">{t('affiliate.liveWorkshops')}</option>
                          <option value="membership">{t('affiliate.memberships')}</option>
                        </select>
                      </div>
                      
                      <div className="form-group">
                        <label>{t('affiliate.commissionRate')} (%)</label>
                        <input 
                          type="number" 
                          value={rule.rate}
                          onChange={(e) => handleRuleEdit(rule.id, 'rate', parseInt(e.target.value, 10))}
                          min="0"
                          max="100"
                        />
                      </div>
                      
                      <div className="form-group">
                        <label>{t('affiliate.description')}</label>
                        <textarea 
                          value={rule.description}
                          onChange={(e) => handleRuleEdit(rule.id, 'description', e.target.value)}
                          rows={2}
                        />
                      </div>
                      
                      <button 
                        className="btn btn-danger delete-button"
                        onClick={() => handleDeleteRule(rule.id)}
                      >
                        <i className="fas fa-trash"></i>
                      </button>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="rule-header">
                      <h3 className="rule-name">{rule.name}</h3>
                      <div className="rule-rate">{rule.rate}%</div>
                    </div>
                    
                    <div className="rule-category">
                      {t(`affiliate.${rule.productCategory}Category`)}
                    </div>
                    
                    <div className="rule-description">
                      {rule.description}
                    </div>
                  </>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
      
      <div className="commission-notes">
        <div className="note-icon">
          <i className="fas fa-info-circle"></i>
        </div>
        <div className="note-content">
          <h3>{t('affiliate.commissionNotes')}</h3>
          <ul>
            <li>{t('affiliate.commissionNote1')}</li>
            <li>{t('affiliate.commissionNote2')}</li>
            <li>{t('affiliate.commissionNote3')}</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default CommissionStructure;
