import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import i18n from './i18n';

/**
 * Custom hook for lazy loading translation namespaces
 * This hook will only load the namespace when the component is mounted
 * and will unload it when the component is unmounted if no other component is using it
 * 
 * @param {string|string[]} namespace - The namespace(s) to load
 * @param {Object} options - Additional options
 * @param {boolean} options.useSuspense - Whether to use suspense (default: false)
 * @param {boolean} options.unloadOnUnmount - Whether to unload the namespace when the component is unmounted (default: true)
 * @returns {Object} The translation function and other i18next utilities
 */
export const useLazyTranslation = (namespace, options = {}) => {
  const { useSuspense = false, unloadOnUnmount = true } = options;
  const [isLoaded, setIsLoaded] = useState(false);
  
  // Track namespace usage count for unloading
  const namespaceArray = Array.isArray(namespace) ? namespace : [namespace];
  
  // Use the i18next hook with the namespace
  const translation = useTranslation(namespace, { useSuspense });
  
  useEffect(() => {
    // Check if namespaces are already loaded
    const notLoadedNamespaces = namespaceArray.filter(ns => !i18n.hasResourceBundle(i18n.language, ns));
    
    // If any namespaces are not loaded, load them
    if (notLoadedNamespaces.length > 0) {
      const loadNamespaces = async () => {
        try {
          await i18n.loadNamespaces(notLoadedNamespaces);
          setIsLoaded(true);
        } catch (error) {
          console.error(`Error loading namespaces: ${notLoadedNamespaces.join(', ')}`, error);
        }
      };
      
      loadNamespaces();
    } else {
      setIsLoaded(true);
    }
    
    // Increment usage count for these namespaces
    namespaceArray.forEach(ns => {
      window._namespaceUsage = window._namespaceUsage || {};
      window._namespaceUsage[ns] = (window._namespaceUsage[ns] || 0) + 1;
    });
    
    // Cleanup function to unload namespaces when component unmounts
    return () => {
      if (unloadOnUnmount) {
        namespaceArray.forEach(ns => {
          if (window._namespaceUsage && window._namespaceUsage[ns]) {
            window._namespaceUsage[ns] -= 1;
            
            // If no components are using this namespace anymore, unload it
            if (window._namespaceUsage[ns] <= 0) {
              // Keep common namespace always loaded
              if (ns !== 'common') {
                i18n.removeResourceBundle(i18n.language, ns);
                delete window._namespaceUsage[ns];
              }
            }
          }
        });
      }
    };
  }, [namespace, useSuspense, unloadOnUnmount]);
  
  return {
    ...translation,
    isLoaded
  };
};

/**
 * Higher-order component for lazy loading translation namespaces
 * 
 * @param {React.Component} Component - The component to wrap
 * @param {string|string[]} namespace - The namespace(s) to load
 * @param {Object} options - Additional options
 * @returns {React.Component} The wrapped component with lazy-loaded translations
 */
export const withLazyTranslation = (Component, namespace, options = {}) => {
  return (props) => {
    const { isLoaded, ...translation } = useLazyTranslation(namespace, options);
    
    // Show loading state if namespaces are not loaded yet
    if (!isLoaded && options.showLoading !== false) {
      return options.loadingComponent || <div>Loading translations...</div>;
    }
    
    return <Component {...props} t={translation.t} i18n={translation.i18n} tReady={isLoaded} />;
  };
};

export default useLazyTranslation;
