import React, {useState, useEffect, useCallback} from 'react';
import { useDashboardState, dashboardActions } from '../../../contexts/DashboardStateContext';
import { 
  FaCog, FaTable, FaChartBar, FaExpand, FaCompress, FaMoon, FaSun, 
  FaBell, FaSave, FaUndo, FaGlobe, FaDesktop, FaColumns,
  FaEye, FaLanguage, FaRegClock, FaRegCalendarAlt, FaThLarge, FaArrowsAlt
} from 'react-icons/fa';
import './UserPreferences.css';

const UserPreferences = () => {
  const { state, dispatch } = useDashboardState();
  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('display');
  const [tempPreferences, setTempPreferences] = useState(state.viewPreferences);
  const [tempLayout, setTempLayout] = useState(state.layout);
  const [tempLocale, setTempLocale] = useState(state.locale || {
    language: 'en',
    timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    dateFormat: 'MM/DD/YYYY',
    timeFormat: '12h',
    firstDayOfWeek: 0 // Sunday
  });
  
  // Handle preference change
  const handlePreferenceChange = (preference, value) => {
    setTempPreferences({
      ...tempPreferences,
      [preference]: value
    });
  };
  
  // Load saved layout on mount
  useEffect(() => {
    if (state.layout && Object.keys(state.layout).length > 0) {
      setTempLayout(state.layout);
    }
    
    if (state.locale && Object.keys(state.locale).length > 0) {
      setTempLocale(state.locale);
    }
  }, [state.layout, state.locale]);
  
  // Save preferences
  const savePreferences = () => {
    // Update each preference in the state
    Object.entries(tempPreferences).forEach(([preference, value]) => {
      dispatch(dashboardActions.setViewPreference(preference, value));
    });
    
    // Update layout settings
    dispatch(dashboardActions.updateLayout(tempLayout));
    
    // Update locale settings
    dispatch(dashboardActions.updateLocale(tempLocale));
    
    // Toggle dark mode if it changed
    if (tempPreferences.darkMode !== state.darkMode) {
      dispatch(dashboardActions.toggleDarkMode());
    }
    
    // Close the panel
    setIsOpen(false);
  };
  
  // Reset preferences to defaults
  const resetPreferences = () => {
    setTempPreferences({
      cardsPerRow: 3,
      tableRowsPerPage: 10,
      chartType: 'bar',
      density: 'comfortable',
      darkMode: state.darkMode,
      defaultView: 'analytics',
      dashboardLayout: 'grid'
    });
    
    setTempLayout({
      widgets: [],
      positions: {},
      gridSize: { columns: 4, rows: 4 },
      compactLayout: false
    });
    
    setTempLocale({
      language: 'en',
      timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      dateFormat: 'MM/DD/YYYY',
      timeFormat: '12h',
      firstDayOfWeek: 0 // Sunday
    });
  };
  
  // Toggle the preferences panel
  const togglePanel = () => {
    if (!isOpen) {
      // Reset temp preferences to current state when opening
      setTempPreferences({
        ...state.viewPreferences,
        darkMode: state.darkMode
      });
      
      // Reset temp layout to current state
      setTempLayout(state.layout);
      
      // Reset temp locale to current state
      setTempLocale(state.locale || {
        language: 'en',
        timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
        dateFormat: 'MM/DD/YYYY',
        timeFormat: '12h',
        firstDayOfWeek: 0 // Sunday
      });
      
      // Reset active tab
      setActiveTab('display');
    }
    setIsOpen(!isOpen);
  };
  
  // Handle layout change
  const handleLayoutChange = (property, value) => {
    setTempLayout(prev => ({
      ...prev,
      [property]: value
    }));
  };
  
  // Handle locale change
  const handleLocaleChange = (property, value) => {
    setTempLocale(prev => ({
      ...prev,
      [property]: value
    }));
  };
  
  return (
    <div className="user-preferences">
      <button 
        className="preferences-toggle"
        onClick={togglePanel}
        title="User Preferences"
      >
        <FaCog />
      </button>
      
      {isOpen && (
        <div className="preferences-panel">
          <div className="preferences-header">
            <h3>Dashboard Preferences</h3>
            <div className="tab-navigation">
              <button 
                className={activeTab === 'display' ? 'active' : ''}
                onClick={() => setActiveTab('display')}
              >
                <FaDesktop /> Display
              </button>
              <button 
                className={activeTab === 'layout' ? 'active' : ''}
                onClick={() => setActiveTab('layout')}
              >
                <FaThLarge /> Layout
              </button>
              <button 
                className={activeTab === 'locale' ? 'active' : ''}
                onClick={() => setActiveTab('locale')}
              >
                <FaGlobe /> Locale
              </button>
            </div>
            <button onClick={togglePanel} className="close-button">×</button>
          </div>
          
          <div className="preferences-content">
            {activeTab === 'display' && (
              <>
                <div className="preference-group">
                  <h4>Layout</h4>
                  
                  <div className="preference-item">
                    <label>Cards per row</label>
                    <div className="preference-controls">
                      <select 
                        value={tempPreferences.cardsPerRow} 
                        onChange={(e) => handlePreferenceChange('cardsPerRow', parseInt(e.target.value))}
                      >
                        <option value={1}>1 (Large)</option>
                        <option value={2}>2 (Medium)</option>
                        <option value={3}>3 (Default)</option>
                        <option value={4}>4 (Small)</option>
                      </select>
                    </div>
                  </div>
                  
                  <div className="preference-item">
                    <label>Display density</label>
                    <div className="preference-controls button-group">
                      <button 
                        className={tempPreferences.density === 'compact' ? 'active' : ''}
                        onClick={() => handlePreferenceChange('density', 'compact')}
                        title="Compact"
                      >
                        <FaCompress /> Compact
                      </button>
                      <button 
                        className={tempPreferences.density === 'comfortable' ? 'active' : ''}
                        onClick={() => handlePreferenceChange('density', 'comfortable')}
                        title="Comfortable"
                      >
                        <FaCog /> Comfortable
                      </button>
                      <button 
                        className={tempPreferences.density === 'spacious' ? 'active' : ''}
                        onClick={() => handlePreferenceChange('density', 'spacious')}
                        title="Spacious"
                      >
                        <FaExpand /> Spacious
                      </button>
                    </div>
                  </div>
                  
                  <div className="preference-item">
                    <label><FaEye /> Default view</label>
                    <div className="preference-controls">
                      <select 
                        value={tempPreferences.defaultView || 'analytics'} 
                        onChange={(e) => handlePreferenceChange('defaultView', e.target.value)}
                      >
                        <option value="analytics">Analytics</option>
                        <option value="users">Users</option>
                        <option value="subscriptions">Subscriptions</option>
                        <option value="revenue">Revenue</option>
                        <option value="system">System</option>
                      </select>
                    </div>
                  </div>
                </div>
                
                <div className="preference-group">
                  <h4>Tables</h4>
                  
                  <div className="preference-item">
                    <label><FaTable /> Rows per page</label>
                    <div className="preference-controls">
                      <select 
                        value={tempPreferences.tableRowsPerPage} 
                        onChange={(e) => handlePreferenceChange('tableRowsPerPage', parseInt(e.target.value))}
                      >
                        <option value={5}>5 rows</option>
                        <option value={10}>10 rows</option>
                        <option value={25}>25 rows</option>
                        <option value={50}>50 rows</option>
                        <option value={100}>100 rows</option>
                      </select>
                    </div>
                  </div>
                </div>
                
                <div className="preference-group">
                  <h4>Charts</h4>
                  
                  <div className="preference-item">
                    <label><FaChartBar /> Default chart type</label>
                    <div className="preference-controls button-group">
                      <button 
                        className={tempPreferences.chartType === 'bar' ? 'active' : ''}
                        onClick={() => handlePreferenceChange('chartType', 'bar')}
                      >
                        Bar
                      </button>
                      <button 
                        className={tempPreferences.chartType === 'line' ? 'active' : ''}
                        onClick={() => handlePreferenceChange('chartType', 'line')}
                      >
                        Line
                      </button>
                      <button 
                        className={tempPreferences.chartType === 'pie' ? 'active' : ''}
                        onClick={() => handlePreferenceChange('chartType', 'pie')}
                      >
                        Pie
                      </button>
                    </div>
                  </div>
                </div>
                
                <div className="preference-group">
                  <h4>Appearance</h4>
                  
                  <div className="preference-item">
                    <label>Theme</label>
                    <div className="preference-controls">
                      <button 
                        className={`theme-toggle ${!tempPreferences.darkMode ? 'active' : ''}`}
                        onClick={() => handlePreferenceChange('darkMode', false)}
                      >
                        <FaSun /> Light
                      </button>
                      <button 
                        className={`theme-toggle ${tempPreferences.darkMode ? 'active' : ''}`}
                        onClick={() => handlePreferenceChange('darkMode', true)}
                      >
                        <FaMoon /> Dark
                      </button>
                    </div>
                  </div>
                  
                  <div className="preference-item">
                    <label><FaBell /> Notifications</label>
                    <div className="preference-controls">
                      <label className="toggle-switch">
                        <input 
                          type="checkbox" 
                          checked={state.notifications.showBadge}
                          onChange={() => dispatch(dashboardActions.toggleNotificationBadge())}
                        />
                        <span className="toggle-slider"></span>
                        Show notification badges
                      </label>
                    </div>
                  </div>
                </div>
              </>
            )}
            
            {activeTab === 'layout' && (
              <>
                <div className="preference-group">
                  <h4>Dashboard Layout</h4>
                  
                  <div className="preference-item">
                    <label><FaThLarge /> Layout type</label>
                    <div className="preference-controls button-group">
                      <button 
                        className={tempPreferences.dashboardLayout === 'grid' ? 'active' : ''}
                        onClick={() => handlePreferenceChange('dashboardLayout', 'grid')}
                      >
                        <FaThLarge /> Grid
                      </button>
                      <button 
                        className={tempPreferences.dashboardLayout === 'list' ? 'active' : ''}
                        onClick={() => handlePreferenceChange('dashboardLayout', 'list')}
                      >
                        <FaColumns /> List
                      </button>
                    </div>
                  </div>
                  
                  <div className="preference-item">
                    <label><FaArrowsAlt /> Grid size</label>
                    <div className="preference-controls">
                      <div className="grid-size-controls">
                        <div>
                          <label>Columns</label>
                          <input 
                            type="number" 
                            min="1" 
                            max="6" 
                            value={tempLayout.gridSize?.columns || 4} 
                            onChange={(e) => handleLayoutChange('gridSize', {
                              ...tempLayout.gridSize,
                              columns: parseInt(e.target.value)
                            })}
                          />
                        </div>
                        <div>
                          <label>Rows</label>
                          <input 
                            type="number" 
                            min="1" 
                            max="6" 
                            value={tempLayout.gridSize?.rows || 4} 
                            onChange={(e) => handleLayoutChange('gridSize', {
                              ...tempLayout.gridSize,
                              rows: parseInt(e.target.value)
                            })}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  <div className="preference-item">
                    <label>Compact layout</label>
                    <div className="preference-controls">
                      <label className="toggle-switch">
                        <input 
                          type="checkbox" 
                          checked={tempLayout.compactLayout || false}
                          onChange={(e) => handleLayoutChange('compactLayout', e.target.checked)}
                        />
                        <span className="toggle-slider"></span>
                        Remove gaps between widgets
                      </label>
                    </div>
                  </div>
                </div>
                
                <div className="preference-group">
                  <h4>Widget Arrangement</h4>
                  <p className="help-text">
                    You can customize widget arrangement directly on the dashboard by dragging widgets to your preferred positions.
                  </p>
                  <div className="preference-item">
                    <label>Save current arrangement</label>
                    <div className="preference-controls">
                      <button 
                        className="action-button"
                        onClick={() => {
                          // This would typically save the current layout
                          // For now, we'll just show a message
                          alert('Current widget arrangement saved!');
                        }}
                      >
                        <FaSave /> Save Current Arrangement
                      </button>
                    </div>
                  </div>
                </div>
              </>
            )}
            
            {activeTab === 'locale' && (
              <>
                <div className="preference-group">
                  <h4>Language & Region</h4>
                  
                  <div className="preference-item">
                    <label><FaLanguage /> Language</label>
                    <div className="preference-controls">
                      <select 
                        value={tempLocale.language} 
                        onChange={(e) => handleLocaleChange('language', e.target.value)}
                      >
                        <option value="en">English</option>
                        <option value="es">Español</option>
                        <option value="fr">Français</option>
                        <option value="de">Deutsch</option>
                        <option value="ar">العربية</option>
                      </select>
                    </div>
                  </div>
                  
                  <div className="preference-item">
                    <label><FaGlobe /> Time zone</label>
                    <div className="preference-controls">
                      <select 
                        value={tempLocale.timeZone} 
                        onChange={(e) => handleLocaleChange('timeZone', e.target.value)}
                      >
                        <option value="America/New_York">Eastern Time (ET)</option>
                        <option value="America/Chicago">Central Time (CT)</option>
                        <option value="America/Denver">Mountain Time (MT)</option>
                        <option value="America/Los_Angeles">Pacific Time (PT)</option>
                        <option value="Europe/London">Greenwich Mean Time (GMT)</option>
                        <option value="Europe/Paris">Central European Time (CET)</option>
                        <option value="Asia/Tokyo">Japan Standard Time (JST)</option>
                        <option value="Australia/Sydney">Australian Eastern Time (AET)</option>
                      </select>
                    </div>
                  </div>
                </div>
                
                <div className="preference-group">
                  <h4>Date & Time Format</h4>
                  
                  <div className="preference-item">
                    <label><FaRegCalendarAlt /> Date format</label>
                    <div className="preference-controls button-group">
                      <button 
                        className={tempLocale.dateFormat === 'MM/DD/YYYY' ? 'active' : ''}
                        onClick={() => handleLocaleChange('dateFormat', 'MM/DD/YYYY')}
                      >
                        MM/DD/YYYY
                      </button>
                      <button 
                        className={tempLocale.dateFormat === 'DD/MM/YYYY' ? 'active' : ''}
                        onClick={() => handleLocaleChange('dateFormat', 'DD/MM/YYYY')}
                      >
                        DD/MM/YYYY
                      </button>
                      <button 
                        className={tempLocale.dateFormat === 'YYYY-MM-DD' ? 'active' : ''}
                        onClick={() => handleLocaleChange('dateFormat', 'YYYY-MM-DD')}
                      >
                        YYYY-MM-DD
                      </button>
                    </div>
                  </div>
                  
                  <div className="preference-item">
                    <label><FaRegClock /> Time format</label>
                    <div className="preference-controls button-group">
                      <button 
                        className={tempLocale.timeFormat === '12h' ? 'active' : ''}
                        onClick={() => handleLocaleChange('timeFormat', '12h')}
                      >
                        12-hour (AM/PM)
                      </button>
                      <button 
                        className={tempLocale.timeFormat === '24h' ? 'active' : ''}
                        onClick={() => handleLocaleChange('timeFormat', '24h')}
                      >
                        24-hour
                      </button>
                    </div>
                  </div>
                  
                  <div className="preference-item">
                    <label><FaRegCalendarAlt /> First day of week</label>
                    <div className="preference-controls button-group">
                      <button 
                        className={tempLocale.firstDayOfWeek === 0 ? 'active' : ''}
                        onClick={() => handleLocaleChange('firstDayOfWeek', 0)}
                      >
                        Sunday
                      </button>
                      <button 
                        className={tempLocale.firstDayOfWeek === 1 ? 'active' : ''}
                        onClick={() => handleLocaleChange('firstDayOfWeek', 1)}
                      >
                        Monday
                      </button>
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>
          
          <div className="preferences-footer">
            <button className="reset-button" onClick={resetPreferences}>
              <FaUndo /> Reset to Defaults
            </button>
            <button className="save-button" onClick={savePreferences}>
              <FaSave /> Save Preferences
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserPreferences;
