import React, { useState } from 'react';
import { useLazyTranslation, withLazyTranslation } from '../../localization/useLazyTranslation';
 


/**
 * Example component demonstrating lazy loading of translation namespaces
 */
const LazyTranslationExample = () => {
  const [currentNamespace, setCurrentNamespace] = useState('common');
  
  // Use the lazy translation hook with the current namespace
  const { t, i18n, isLoaded } = useLazyTranslation(currentNamespace);
  
  // Liconst namespaces = mockData.LazyTranslationExample_namespaces;,
    'settings',
    'payments',
    'ui'
  ];
  
  // Handle namespace change
  const handleNamespaceChange = (namespace) => {
    setCurrentNamespace(namespace);
  };
  
  return (
    <div className="lazy-translation-example">
      <h2>{t('example.title', 'Lazy Translation Example')}</h2>
      
      <div className="namespace-selector">
        <p>Current namespace: <strong>{currentNamespace}</strong></p>
        <p>Status: {isLoaded ? 'Loaded ✅' : 'Loading...'}</p>
        
        <div className="namespace-buttons">
          {namespaces.map(namespace => (
            <button
              key={namespace}
              onClick={() => handleNamespaceChange(namespace)}
              className={currentNamespace === namespace ? 'active' : ''}
            >
              {namespace}
            </button>
          ))}
        </div>
      </div>
      
      <div className="translation-display">
        <h3>Sample Translations from {currentNamespace}</h3>
        {isLoaded ? (
          <div className="translations">
            <p>{t('example.greeting', 'Hello from the namespace')}</p>
            <p>{t('example.description', 'This text is loaded from the namespace')}</p>
          </div>
        ) : (
          <div className="loading">Loading translations...</div>
        )}
      </div>
      
      <div className="explanation">
        <h3>How It Works</h3>
        <p>
          The <code>useLazyTranslation</code> hook only loads translation namespaces when they are needed,
          and can automatically unload them when they are no longer in use.
        </p>
        <p>
          Benefits:
        </p>
        <ul>
          <li>Reduces initial load time by only loading essential namespaces</li>
          <li>Improves memory usage by unloading unused namespaces</li>
          <li>Simplifies component code with automatic namespace management</li>
        </ul>
      </div>
    </div>
  );
};

/**
 * Example of using the withLazyTranslation HOC
 */
const AnotherExample = ({ t }) => (
  <div>
    <h3>{t('example.hoc_title', 'HOC Example')}</h3>
    <p>{t('example.hoc_description', 'This component uses the withLazyTranslation HOC')}</p>
  </div>
);

// Wrap the component with the withLazyTranslation HOC
export const LazyTranslationHOCExample = withLazyTranslation(AnotherExample, 'ui', {
  showLoading: true
});

export default LazyTranslationExample;
