import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useLanguage } from '../../contexts/LanguageContext';
 


/**
 * A component to test translations across different namespaces
 */
const TranslationTester = () => {
  const { language, changeLanguage } = useLanguage();
  const [selectedNamespace, setSelectedNamespace] = useState('common');
  
  // Initialize translations for each namespace
  const { t: tCommon } = useTranslation('common');
  const { t: tAuth } = useTranslation('auth');
  const { t: tCourses } = useTranslation('courses');
  const { t: tDashboard } = useTranslation('dashboard');
  const { t: tUsers } = useTranslation('users');
  const { t: tAnalytics } = useTranslation('analytics');

  // Translation samples for testing
  const translationSamples = {
    common: [
      { key: 'welcome', label: 'Welcome Message' },
      { key: 'save', label: 'Save Button' },
      { key: 'cancel', label: 'Cancel Button' }
    ],
    courses: [
      { key: 'courseTitle', label: 'Course Title' },
      { key: 'moduleCount', label: 'Module Count' },
      { key: 'lessonProgress', label: 'Lesson Progress' }
    ],
    users: [
      { key: 'profile', label: 'User Profile' },
      { key: 'settings', label: 'User Settings' },
      { key: 'logout', label: 'Logout Button' }
    ],
    analytics: [
      { key: 'dashboard', label: 'Analytics Dashboard' },
      { key: 'reports', label: 'Reports Section' },
      { key: 'exportData', label: 'Export Data Button' }
    ]
  };

  // Get the appropriate translation function based on namespace
  const getTranslationFunction = (namespace) => {
    switch (namespace) {
      case 'common': return tCommon;
      case 'auth': return tAuth;
      case 'courses': return tCourses;
      case 'dashboard': return tDashboard;
      case 'users': return tUsers;
      case 'analytics': return tAnalytics;
      default: return tCommon;
    }
  };

  return (
    <div className="translation-tester">
      <h2>Translation Namespace Tester</h2>
      
      <div className="language-switcher">
        <h3>Current Language: {language}</h3>
        <button onClick={() => changeLanguage('English')}>English</button>
        <button onClick={() => changeLanguage('Arabic')}>Arabic</button>
      </div>
      
      <div className="namespace-selector">
        <h3>Select Namespace to Test:</h3>
        <div className="namespace-buttons">
          {Object.keys(translationSamples).map(namespace => (
            <button 
              key={namespace}
              onClick={() => setSelectedNamespace(namespace)}
              className={selectedNamespace === namespace ? 'active' : ''}
            >
              {namespace}
            </button>
          ))}
        </div>
      </div>
      
      <div className="translation-samples">
        <h3>Translations from "{selectedNamespace}" namespace:</h3>
        <table className="translation-table">
          <thead>
            <tr>
              <th>Description</th>
              <th>Translation Key</th>
              <th>Translated Text</th>
            </tr>
          </thead>
          <tbody>
            {translationSamples[selectedNamespace].map(item => {
              const t = getTranslationFunction(selectedNamespace);
              return (
                <tr key={item.key}>
                  <td>{item.label}</td>
                  <td><code>{item.key}</code></td>
                  <td className="translation-result">{t(item.key) || <span className="missing">Missing translation</span>}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      
      <style jsx>{`
        .translation-tester {
          padding: 20px;
          max-width: 800px;
          margin: 0 auto;
          font-family: Arial, sans-serif;
        }
        
        .language-switcher {
          margin-bottom: 20px;
          padding: 15px;
          background-color: #f5f5f5;
          border-radius: 5px;
        }
        
        .language-switcher button {
          margin-right: 10px;
          padding: 8px 16px;
          background-color: #4a90e2;
          color: white;
          border: none;
          border-radius: 4px;
          cursor: pointer;
        }
        
        .namespace-selector {
          margin-bottom: 20px;
        }
        
        .namespace-buttons {
          display: flex;
          flex-wrap: wrap;
          gap: 10px;
          margin-bottom: 20px;
        }
        
        .namespace-buttons button {
          padding: 8px 16px;
          background-color: #e0e0e0;
          border: none;
          border-radius: 4px;
          cursor: pointer;
        }
        
        .namespace-buttons button.active {
          background-color: #4a90e2;
          color: white;
        }
        
        .translation-table {
          width: 100%;
          border-collapse: collapse;
        }
        
        .translation-table th, .translation-table td {
          padding: 10px;
          border: 1px solid #ddd;
          text-align: left;
        }
        
        .translation-table th {
          background-color: #f5f5f5;
        }
        
        .translation-result {
          font-weight: bold;
        }
        
        .missing {
          color: red;
          font-style: italic;
        }
      `}</style>
    </div>
  );
};

export default TranslationTester;

