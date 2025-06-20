import React, {useState, useEffect, useCallback} from 'react';
import { useTranslation } from 'react-i18next';
import PropTypes from 'prop-types';
import useTranslationManager from '../../localization/useTranslationManager';
import './TranslationEditor.css';

const TranslationEditor = ({
  selectedLanguage,
  selectedNamespace,
  languages,
  namespaces,
  onLanguageChange,
  onNamespaceChange
}) => {
  const { t } = useTranslation('admin');
  const translationManager = useTranslationManager();
  
  const [translations, setTranslations] = useState({});
  const [referenceTranslations, setReferenceTranslations] = useState({});
  const [editedTranslations, setEditedTranslations] = useState({});
  const [searchQuery, setSearchQuery] = useState('');
  const [filterMissing, setFilterMissing] = useState(false);
  const [expandedKeys, setExpandedKeys] = useState([]);
  const [comparison, setComparison] = useState({ missingKeys: [], extraKeys: [] });
  
  
const handleLanguageSelect = useCallback((e) => {
    onLanguageChange(e.target.value);
  }, [onLanguageChange]);// Get reference language (usually English)
  const referenceLanguage = translationManager.getDefaultLanguage().code;
  
  // Initialize translations when language or namespace changes
  useEffect(() => {
    if (selectedLanguage && selectedNamespace) {
      // Get translations for selected language and namespace
      const allTranslations = translationManager.getTranslations(selectedLanguage);
      const namespaceTranslations = allTranslations[selectedNamespace] || {};
      setTranslations(namespaceTranslations);
      setEditedTranslations({});
      
      // Get reference translations for comparison
      const allReferenceTranslations = translationManager.getTranslations(referenceLanguage);
      const referenceNamespaceTranslations = allReferenceTranslations[selectedNamespace] || {};
      setReferenceTranslations(referenceNamespaceTranslations);
      
      // Compare translations
      const comparisonResult = translationManager.compareTranslations(
        referenceLanguage, 
        selectedLanguage
      );
      
      // Filter missing keys for current namespace only
      const namespaceMissingKeys = comparisonResult.missingKeys.filter(key => 
        key.startsWith(`${selectedNamespace}.`)
      );
      
      // Filter extra keys for current namespace only
      const namespaceExtraKeys = comparisonResult.extraKeys.filter(key => 
        key.startsWith(`${selectedNamespace}.`)
      );
      
      setComparison({
        missingKeys: namespaceMissingKeys,
        extraKeys: namespaceExtraKeys
      });
    }
  }, [selectedLanguage, selectedNamespace, translationManager, referenceLanguage]);
  
  // Handle language selection
  
  
  // Handle namespace selection
  const handleNamespaceSelect = (e) => {
    onNamespaceChange(e.target.value);
  };
  
  // Handle translation edit
  const handleTranslationEdit = (key, value) => {
    setEditedTranslations(prev => ({
      ...prev,
      [key]: value
    }));
  };
  
  // Handle search query change
  const handleSearchChange = (e) => {
    setSearchQuery(e.target.value);
  };
  
  // Handle missing translations filter toggle
  const handleMissingFilterToggle = () => {
    setFilterMissing(!filterMissing);
  };
  
  // Toggle expanded state for a key
  const toggleExpanded = (key) => {
    setExpandedKeys(prev => 
      prev.includes(key) 
        ? prev.filter(k => k !== key) 
        : [...prev, key]
    );
  };
  
  // Check if a key is missing in the target language
  const isMissingKey = (key) => {
    return comparison.missingKeys.includes(`${selectedNamespace}.${key}`);
  };
  
  // Filter and flatten translations for display
  const getFilteredTranslations = () => {
    const result = [];
    
    // Helper function to recursively process translations
    const processTranslations = (obj, parentKey = '') => {
      for (const key in obj) {
        const fullKey = parentKey ? `${parentKey}.${key}` : key;
        
        if (typeof obj[key] === 'object' && obj[key] !== null) {
          // It's a nested object, process recursively
          processTranslations(obj[key], fullKey);
        } else {
          // It's a translation string
          const referenceValue = getNestedValue(referenceTranslations, fullKey);
          const currentValue = editedTranslations[fullKey] !== undefined 
            ? editedTranslations[fullKey] 
            : obj[key];
          
          const missing = isMissingKey(fullKey);
          
          // Apply filters
          if (filterMissing && !missing) {
            continue;
          }
          
          if (searchQuery) {
            const query = searchQuery.toLowerCase();
            const matchesKey = fullKey.toLowerCase().includes(query);
            const matchesValue = currentValue && currentValue.toLowerCase().includes(query);
            const matchesReference = referenceValue && referenceValue.toLowerCase().includes(query);
            
            if (!matchesKey && !matchesValue && !matchesReference) {
              continue;
            }
          }
          
          result.push({
            key: fullKey,
            value: currentValue,
            referenceValue,
            missing
          });
        }
      }
    };
    
    // Process reference translations to ensure we include missing keys
    processTranslations(referenceTranslations);
    
    // Sort by key
    return result.sort((a, b) => a.key.localeCompare(b.key));
  };
  
  // Helper function to get nested value from an object using dot notation
  const getNestedValue = (obj, path) => {
    const keys = path.split('.');
    let current = obj;
    
    for (const key of keys) {
      if (current === undefined || current === null) {
        return undefined;
      }
      current = current[key];
    }
    
    return current;
  };
  
  // Get filtered translations
  const filteredTranslations = getFilteredTranslations();
  
  // Save changes
  const handleSaveChanges = () => {
    // In a real application, this would send the changes to the backend
    // For now, we'll just show an alert
    alert(t('admin.translationChangesSaved'));
    
    // Reset edited translations
    setEditedTranslations({});
  };
  
  // Check if there are unsaved changes
  const hasUnsavedChanges = Object.keys(editedTranslations).length > 0;
  
  return (
    <div className="translation-editor">
      <div className="editor-header">
        <h2>{t('admin.translationEditor')}</h2>
        <p className="editor-description">
          {t('admin.translationEditorDescription')}
        </p>
      </div>
      
      <div className="editor-controls">
        <div className="control-group">
          <label htmlFor="language-select">{t('admin.language')}</label>
          <select 
            id="language-select" 
            value={selectedLanguage}
            onChange={handleLanguageSelect}
            className="form-select"
          >
            {languages.map(language => (
              <option key={language.code} value={language.code}>
                {language.flag} {language.name}
              </option>
            ))}
          </select>
        </div>
        
        <div className="control-group">
          <label htmlFor="namespace-select">{t('admin.namespace')}</label>
          <select 
            id="namespace-select" 
            value={selectedNamespace}
            onChange={handleNamespaceSelect}
            className="form-select"
          >
            {namespaces.map(namespace => (
              <option key={namespace} value={namespace}>
                {namespace}
              </option>
            ))}
          </select>
        </div>
      </div>
      
      <div className="editor-filters">
        <div className="search-box">
          <input
            type="text"
            placeholder={t('admin.searchTranslations')}
            value={searchQuery}
            onChange={handleSearchChange}
            className="form-control"
          />
          <i className="fas fa-search search-icon"></i>
        </div>
        
        <div className="filter-options">
          <label className="filter-checkbox">
            <input
              type="checkbox"
              checked={filterMissing}
              onChange={handleMissingFilterToggle}
            />
            <span>{t('admin.showOnlyMissing')}</span>
          </label>
        </div>
      </div>
      
      {filteredTranslations.length > 0 ? (
        <div className="translations-table">
          <div className="table-header">
            <div className="header-cell key-cell">{t('admin.translationKey')}</div>
            <div className="header-cell reference-cell">{t('admin.referenceText')} ({referenceLanguage})</div>
            <div className="header-cell translation-cell">{t('admin.translation')} ({selectedLanguage})</div>
          </div>
          
          <div className="table-body">
            {filteredTranslations.map(translation => (
              <div 
                key={translation.key} 
                className={`table-row ${translation.missing ? 'missing-row' : ''}`}
              >
                <div className="table-cell key-cell">
                  <div className="key-text">{translation.key}</div>
                  {translation.missing && (
                    <div className="missing-badge">
                      {t('admin.missing')}
                    </div>
                  )}
                </div>
                
                <div className="table-cell reference-cell">
                  <div className="reference-text">{translation.referenceValue}</div>
                </div>
                
                <div className="table-cell translation-cell">
                  <textarea
                    value={translation.value || ''}
                    onChange={(e) => handleTranslationEdit(translation.key, e.target.value)}
                    placeholder={t('admin.enterTranslation')}
                    className={`translation-input ${translation.missing ? 'missing' : ''}`}
                    rows={Math.max(1, (translation.value || '').split('\n').length)}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="empty-state">
          <div className="empty-icon">
            <i className="fas fa-language"></i>
          </div>
          <h3>{t('admin.noTranslationsFound')}</h3>
          <p>{t('admin.noTranslationsFoundDescription')}</p>
        </div>
      )}
      
      {hasUnsavedChanges && (
        <div className="save-bar">
          <div className="save-message">
            {t('admin.unsavedChanges', { count: Object.keys(editedTranslations).length })}
          </div>
          <button 
            className="btn btn-primary"
            onClick={handleSaveChanges}
          >
            {t('admin.saveChanges')}
          </button>
        </div>
      )}
    </div>
  );
};

TranslationEditor.propTypes = {
  selectedLanguage: PropTypes.string.isRequired,
  selectedNamespace: PropTypes.string.isRequired,
  languages: PropTypes.arrayOf(
    PropTypes.shape({
      code: PropTypes.string.isRequired,
      name: PropTypes.string.isRequired,
      flag: PropTypes.string.isRequired
    })
  ).isRequired,
  namespaces: PropTypes.arrayOf(PropTypes.string).isRequired,
  onLanguageChange: PropTypes.func.isRequired,
  onNamespaceChange: PropTypes.func.isRequired
};

export default TranslationEditor;

