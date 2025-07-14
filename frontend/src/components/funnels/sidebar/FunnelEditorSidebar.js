import React, { useState } from 'react';
import PropTypes from 'prop-types';
import { useTranslation } from 'react-i18next';
import { FaArrowLeft, FaArrowRight, FaSearch, FaPlus, FaFile, FaCodeBranch, FaBolt, FaFilter, FaGift, FaEnvelope, FaChartLine, FaClock } from 'react-icons/fa';
import './FunnelEditorSidebar.css';

const FunnelEditorSidebar = ({ 
  show, 
  onToggle, 
  availablePages, 
  onCreatePage, 
  onDragStart 
}) => {
  const { t } = useTranslation('courses');
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState('pages');
  
  // Filter pages based on search term
  const filteredPages = availablePages.filter(page => 
    page.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    page.slug.toLowerCase().includes(searchTerm.toLowerCase())
  );
  
  // Node types with descriptions
  const nodeTypes = [
    {
      id: 'landingPage',
      name: t('funnels.landingPageNode', 'Landing Page'),
      description: t('funnels.landingPageNodeDesc', 'Create entry points for your funnel'),
      icon: <FaFile />,
      color: '#28a745'
    },
    {
      id: 'condition',
      name: t('funnels.conditionNode', 'Condition'),
      description: t('funnels.conditionNodeDesc', 'Create branching logic based on user actions'),
      icon: <FaCodeBranch />,
      color: '#f8d775'
    },
    {
      id: 'action',
      name: t('funnels.actionNode', 'Action'),
      description: t('funnels.actionNodeDesc', 'Perform actions like redirects or email sends'),
      icon: <FaBolt />,
      color: '#75c9f8'
    },
    {
      id: 'offer',
      name: t('funnels.offerNode', 'Offer'),
      description: t('funnels.offerNodeDesc', 'Present products, services, or special deals'),
      icon: <FaGift />,
      color: '#dc3545'
    },
    {
      id: 'emailSequence',
      name: t('funnels.emailSequenceNode', 'Email Sequence'),
      description: t('funnels.emailSequenceNodeDesc', 'Automated email campaigns and sequences'),
      icon: <FaEnvelope />,
      color: '#6f42c1'
    },
    {
      id: 'delay',
      name: t('funnels.delayNode', 'Delay'),
      description: t('funnels.delayNodeDesc', 'Add timed delays between funnel steps'),
      icon: <FaClock />,
      color: '#fd7e14'
    },
    {
      id: 'analytics',
      name: t('funnels.analyticsNode', 'Analytics'),
      description: t('funnels.analyticsNodeDesc', 'Track performance and conversion metrics'),
      icon: <FaChartLine />,
      color: '#20c997'
    }
  ];

  return (
    <div className={`funnel-editor-sidebar ${show ? 'open' : 'closed'}`}>
      <div className="sidebar-toggle" onClick={onToggle}>
        {show ? <FaArrowLeft /> : <FaArrowRight />}
      </div>
      
      <div className="sidebar-content">
        <div className="sidebar-tabs">
          <button 
            className={`tab-button ${activeTab === 'pages' ? 'active' : ''}`}
            onClick={() => setActiveTab('pages')}
          >
            {t('funnels.pages')}
          </button>
          <button 
            className={`tab-button ${activeTab === 'nodes' ? 'active' : ''}`}
            onClick={() => setActiveTab('nodes')}
          >
            {t('funnels.nodes')}
          </button>
        </div>
        
        {activeTab === 'pages' && (
          <div className="sidebar-section">
            <div className="sidebar-header">
              <h3>{t('funnels.availablePages')}</h3>
              <button 
                className="btn btn-sm btn-outline-primary"
                onClick={onCreatePage}
                title={t('funnels.createNewPage')}
              >
                <FaPlus />
              </button>
            </div>
            
            <div className="search-box">
              <FaSearch className="search-icon" />
              <input
                type="text"
                placeholder={t('common.search')}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="search-input"
              />
            </div>
            
            <div className="available-pages-list">
              {filteredPages.length === 0 ? (
                <div className="empty-list-message">
                  {searchTerm ? (
                    <p>{t('funnels.noSearchResults')}</p>
                  ) : (
                    <>
                      <p>{t('funnels.noAvailablePages')}</p>
                      <button 
                        className="btn btn-sm btn-outline-primary"
                        onClick={onCreatePage}
                      >
                        {t('funnels.createNewPage')}
                      </button>
                    </>
                  )}
                </div>
              ) : (
                filteredPages.map(page => (
                  <div 
                    key={page._id}
                    className="page-item available-page"
                    draggable
                    onDragStart={(event) => onDragStart(event, 'page', page._id)}
                  >
                    <div className="page-item-content">
                      <div className="page-icon">
                        <FaFile />
                      </div>
                      <div className="page-details">
                        <h4 className="page-title">{page.title}</h4>
                        <p className="page-url">/p/{page.slug}</p>
                        {page.analytics && (
                          <div className="page-stats">
                            <span className="views">{page.analytics.views || 0} views</span>
                            <span className="conversion">{page.analytics.conversionRate || '0%'}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
        
        {activeTab === 'nodes' && (
          <div className="sidebar-section">
            <div className="sidebar-header">
              <h3>{t('funnels.nodeTypes')}</h3>
            </div>
            
            <div className="node-types-list">
              {nodeTypes.map(nodeType => (
                <div 
                  key={nodeType.id}
                  className="node-type-item"
                  draggable
                  onDragStart={(event) => onDragStart(event, 'nodetype', nodeType.id)}
                >
                  <div className="node-type-icon" style={{ backgroundColor: nodeType.color }}>
                    {nodeType.icon}
                  </div>
                  <div className="node-type-info">
                    <div className="node-type-label">{nodeType.name}</div>
                    <div className="node-type-description">{nodeType.description}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

FunnelEditorSidebar.propTypes = {
  show: PropTypes.bool.isRequired,
  onToggle: PropTypes.func.isRequired,
  availablePages: PropTypes.array.isRequired,
  onCreatePage: PropTypes.func.isRequired,
  onDragStart: PropTypes.func.isRequired
};

export default FunnelEditorSidebar;
