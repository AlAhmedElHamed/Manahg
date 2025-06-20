import React, {useState, useEffect, useCallback} from 'react';
import { useTranslation } from 'react-i18next';
import useTranslationManager from '../../localization/useTranslationManager';
import TranslationStats from './TranslationStats';
import TranslationEditor from './TranslationEditor';
import TranslationImportExport from './TranslationImportExport';
import AdminService from '../../services/admin.service';
import './TranslationManagement.css';


const TranslationManagement = () => {
  const { t } = useTranslation('admin');
  const translationManager = useTranslationManager();
  
  const [activeTab, setActiveTab] = useState('overview');
  const [selectedLanguage, setSelectedLanguage] = useState('en');
  const [selectedNamespace, setSelectedNamespace] = useState('');
  const [languages, setLanguages] = useState([]);
  const [namespaces, setNamespaces] = useState([]);
  const [stats, setStats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Initialize data
  const fetchTranslationData = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      
      // Fetch translations data from API
      const response = await AdminService.getTranslations();
      
      // Set languages and namespaces
      setLanguages(response.languages || []);
      setNamespaces(response.namespaces || []);
      
      if (response.namespaces && response.namespaces.length > 0) {
        setSelectedNamespace(response.namespaces[0]);
      }
      
      // Set translation stats
      setStats(response.stats || []);
      
      setLoading(false);
    } catch (err) {
      console.error('Error fetching translation data:', err);
      setError('Failed to load translation data. Please try again.');
      setLoading(false);
    }
  }, []);
  
  useEffect(() => {
    fetchTranslationData();
  }, []); // Empty dependency array as we only want this to run once
  
  const tabs = [
    { id: 'overview', label: t('admin.translationManagement.tabs.overview') },
    { id: 'editor', label: t('admin.translationManagement.tabs.editor') },
    { id: 'import-export', label: t('admin.translationManagement.tabs.importExport') }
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
    if (loading) {
      return (
        <div className="d-flex justify-content-center align-items-center p-5">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
        </div>
      );
    }
    
    if (error) {
      return (
        <div className="alert alert-danger" role="alert">
          {error}
          <button 
            className="btn btn-sm btn-outline-danger ms-3" 
            onClick={fetchTranslationData}
          >
            Retry
          </button>
        </div>
      );
    }
    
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
        return <div className="empty-state">{t('admin.translationManagement.selectTab')}</div>;
    }
  };
  
  return (
    <div className="translation-management">
      <div className="management-header">
        <h1>{t('admin.translationManagement.title')}</h1>
        <p className="header-description">
          {t('admin.translationManagement.description')}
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

