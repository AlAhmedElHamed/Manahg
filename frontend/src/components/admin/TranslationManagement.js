import React, {useState, useEffect, useCallback} from 'react';
import { useTranslation } from 'react-i18next';
import useTranslationManager from '../../localization/useTranslationManager';
import TranslationStats from './TranslationStats';
import TranslationEditor from './TranslationEditor';
import TranslationImportExport from './TranslationImportExport';
import './TranslationManagement.css';

const TranslationManagement = () => {
  const { t } = useTranslation();
  const translationManager = useTranslationManager();
  
  const [activeTab, setActiveTab] = useState('overview');
  const [selectedLanguage, setSelectedLanguage] = useState('en');
  const [selectedNamespace, setSelectedNamespace] = useState('');
  const [languages, setLanguages] = useState([]);
  const [namespaces, setNamespaces] = useState([]);
  const [stats, setStats] = useState([]);
  
  // Initialize data
  useEffect(() => {
    const availableLanguages = translationManager.getLanguages();
    setLanguages(availableLanguages);
    
    const availableNamespaces = translationManager.getNamespaces();
    setNamespaces(availableNamespaces);
    
    if (availableNamespaces.length > 0) {
      setSelectedNamespace(availableNamespaces[0]);
    }
    
    const translationStats = translationManager.getAllTranslationStats();
    setStats(translationStats);
  }, [translationManager]);
  
  // Tabs configuration
  const tabs = [
    { id: 'overview', label: t('admin.translationOverview') },
    { id: 'editor', label: t('admin.translationEditor') },
    { id: 'import-export', label: t('admin.importExport') }
  ];
  
  // Handle language change
  const handleLanguageChange = (languageCode) => {
    setSelectedLanguage(languageCode);
  };
  
  // Handle namespace change
  const handleNamespaceChange = (namespace) => {
    setSelectedNamespace(namespace);
  };
  
  // Render tab content
  const renderTabContent = () => {
    switch (activeTab) {
      case 'overview':
        return (
          <TranslationStats 
            stats={stats} 
            languages={languages}
            onSelectLanguage={handleLanguageChange}
          />
        );
      case 'editor':
        return (
          <TranslationEditor 
            selectedLanguage={selectedLanguage}
            selectedNamespace={selectedNamespace}
            languages={languages}
            namespaces={namespaces}
            onLanguageChange={handleLanguageChange}
            onNamespaceChange={handleNamespaceChange}
          />
        );
      case 'import-export':
        return (
          <TranslationImportExport 
            languages={languages}
            namespaces={namespaces}
          />
        );
      default:
        return <div className="empty-state">{t('admin.selectTab')}</div>;
    }
  };
  
  return (
    <div className="translation-management">
      <div className="management-header">
        <h1>{t('admin.translationManagement')}</h1>
        <p className="header-description">
          {t('admin.translationManagementDescription')}
        </p>
      </div>
      
      <div className="management-tabs">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            className={`tab-button ${activeTab === tab.id ? 'active' : ''}`}
            onClick={() => setActiveTab(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>
      
      <div className="management-content">
        {renderTabContent()}
      </div>
    </div>
  );
};

export default TranslationManagement;
