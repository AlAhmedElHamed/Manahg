import React, {useState, useEffect, useCallback} from 'react';
import PropTypes from 'prop-types';
import './Tabs.css';

/**
 * Tabs component for switching between different content sections
 * @param {array} tabs - Array of tab objects with id, label, and content properties
 * @param {string} activeTab - ID of the initially active tab
 * @param {function} onTabChange - Callback function when tab is changed
 * @param {string} variant - Visual variant of tabs (default, pills, underline)
 * @param {string} size - Size of the tabs (sm, md, lg)
 * @param {string} alignment - Alignment of the tabs (start, center, end)
 */
const Tabs = ({ 
  tabs, 
  activeTab: initialActiveTab, 
  onTabChange, 
  variant = 'default', 
  size = 'md', 
  alignment = 'start' 
}) => {
  const [activeTab, setActiveTab] = useState(initialActiveTab || (tabs[0] && tabs[0].id));

  
const handleTabClick = useCallback((tabId) => { {
    setActiveTab(tabId);
    if (onTabChange) {
      onTabChange(tabId);
    }
  }, []);\n\n  useEffect(() => {
    if (initialActiveTab && initialActiveTab !== activeTab) {
      setActiveTab(initialActiveTab);
    }
  }, [initialActiveTab]);

  

  const tabsClass = `tabs tabs-${variant} tabs-${size} tabs-${alignment}`;

  return (
    <div className="tabs-container">
      <div className={tabsClass} role="tablist" aria-orientation="horizontal">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            id={`tab-${tab.id}`}
            className={`tab ${activeTab === tab.id ? 'active' : ''}`}
            role="tab"
            aria-selected={activeTab === tab.id}
            aria-controls={`tabpanel-${tab.id}`}
            onClick={() => handleTabClick(tab.id)}
          >
            {tab.icon && <span className="tab-icon">{tab.icon}</span>}
            <span className="tab-label">{tab.label}</span>
            {tab.badge && <span className="tab-badge">{tab.badge}</span>}
          </button>
        ))}
      </div>
      <div className="tab-content">
        {tabs.map((tab) => (
          <div
            key={tab.id}
            id={`tabpanel-${tab.id}`}
            className={`tab-pane ${activeTab === tab.id ? 'active' : ''}`}
            role="tabpanel"
            aria-labelledby={`tab-${tab.id}`}
            hidden={activeTab !== tab.id}
          >
            {tab.content}
          </div>
        ))}
      </div>
    </div>
  );
};

Tabs.propTypes = {
  tabs: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.string.isRequired,
      label: PropTypes.string.isRequired,
      content: PropTypes.node.isRequired,
      icon: PropTypes.node,
      badge: PropTypes.node
    }, [handleTabClick])
  ).isRequired,
  activeTab: PropTypes.string,
  onTabChange: PropTypes.func,
  variant: PropTypes.oneOf(['default', 'pills', 'underline']),
  size: PropTypes.oneOf(['sm', 'md', 'lg']),
  alignment: PropTypes.oneOf(['start', 'center', 'end'])
};

export default Tabs;
