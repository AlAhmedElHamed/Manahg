import React, { useState, useEffect } from 'react';
import axios from 'axios';
import PropTypes from 'prop-types';
import './VideoProviderSelector.css';

/**
 * Video Provider Selector Component
 * 
 * Allows users to select a video provider based on their subscription tier
 * and provides a comparison of features between providers.
 */
const VideoProviderSelector = ({
  currentProvider = 'youtube',
  onProviderSelect,
  subscriptionTier = 'basic',
  showComparison = true
}) => {
  const [availableProviders, setAvailableProviders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedProvider, setSelectedProvider] = useState(currentProvider);

  // Fetch available providers based on subscription tier
  useEffect(() => {
    const fetchProviders = async () => {
      try {
        setLoading(true);
        setError(null);
        
        // In a real implementation, this would be an API call
        // For now, we'll simulate the response based on subscription tier
        const response = await simulateProviderFetch(subscriptionTier);
        setAvailableProviders(response.providers);
        
        // If current provider is not available for this tier, select the first available
        if (!response.providers.find(p => p.id === currentProvider)) {
          setSelectedProvider(response.providers[0]?.id || 'youtube');
        }
        
        setLoading(false);
      } catch (err) {
        console.error('Error fetching available providers:', err);
        setError('Failed to load video providers');
        setLoading(false);
      }
    };
    
    fetchProviders();
  }, [subscriptionTier, currentProvider]);

  // Simulate API call to fetch providers
  const simulateProviderFetch = async (tier) => {
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 500));
    
    // Define providers based on tier
    const providers = [
      {
        id: 'youtube',
        name: 'YouTube',
        icon: '🎬',
        description: 'Free video hosting with basic analytics',
        availableTiers: ['basic', 'professional', 'enterprise'],
        features: [
          { name: 'Video Embedding', available: true },
          { name: 'Basic Analytics', available: true },
          { name: 'Playlist Support', available: true },
          { name: 'Custom Branding', available: false },
          { name: 'Advanced Privacy', available: false }
        ]
      }
    ];
    
    // Add Vimeo for professional and enterprise tiers
    if (['professional', 'enterprise'].includes(tier)) {
      providers.push({
        id: 'vimeo',
        name: 'Vimeo',
        icon: '🎥',
        description: 'Professional video hosting with advanced privacy controls',
        availableTiers: ['professional', 'enterprise'],
        features: [
          { name: 'Video Embedding', available: true },
          { name: 'Advanced Analytics', available: true },
          { name: 'Domain Restrictions', available: true },
          { name: 'Review Notes', available: true },
          { name: 'Custom Branding', available: true }
        ]
      });
    }
    
    // Add Wistia for enterprise tier
    if (tier === 'enterprise') {
      providers.push({
        id: 'wistia',
        name: 'Wistia',
        icon: '📹',
        description: 'Enterprise video hosting with detailed analytics and lead generation',
        availableTiers: ['enterprise'],
        features: [
          { name: 'Video Embedding', available: true },
          { name: 'Detailed Analytics', available: true },
          { name: 'Heatmaps', available: true },
          { name: 'A/B Testing', available: true },
          { name: 'Lead Generation', available: true }
        ]
      });
    }
    
    // Add Self-hosted for all tiers
    providers.push({
      id: 'self-hosted',
      name: 'Self-Hosted',
      icon: '🖥️',
      description: 'Host videos on your own server with storage limits based on your plan',
      availableTiers: ['basic', 'professional', 'enterprise'],
      features: [
        { name: 'Full Control', available: true },
        { name: 'No Third-Party Dependency', available: true },
        { name: 'CDN Support', available: tier !== 'basic' },
        { name: 'Adaptive Streaming', available: tier !== 'basic' },
        { name: 'Secure Delivery', available: tier !== 'basic' }
      ],
      storageLimits: {
        basic: '1 GB',
        professional: '50 GB',
        enterprise: '500 GB'
      }
    });
    
    return { providers };
  };

  // Handle provider selection
  const handleProviderSelect = (providerId) => {
    setSelectedProvider(providerId);
    
    if (onProviderSelect) {
      onProviderSelect(providerId);
    }
  };

  // Render loading state
  if (loading) {
    return (
      <div className="video-provider-selector loading">
        <div className="spinner"></div>
        <p>Loading available video providers...</p>
      </div>
    );
  }

  // Render error state
  if (error) {
    return (
      <div className="video-provider-selector error">
        <p className="error-message">{error}</p>
        <button onClick={() => window.location.reload()}>Retry</button>
      </div>
    );
  }

  return (
    <div className="video-provider-selector">
      <h3 className="selector-title">Select Video Provider</h3>
      
      <div className="provider-cards">
        {availableProviders.map(provider => (
          <div 
            key={provider.id}
            className={`provider-card ${selectedProvider === provider.id ? 'selected' : ''} ${provider.availableTiers.includes(subscriptionTier) ? '' : 'unavailable'}`}
            onClick={() => provider.availableTiers.includes(subscriptionTier) && handleProviderSelect(provider.id)}
          >
            <div className="provider-icon">{provider.icon}</div>
            <div className="provider-info">
              <h4 className="provider-name">{provider.name}</h4>
              <p className="provider-description">{provider.description}</p>
              
              {provider.id === 'self-hosted' && provider.storageLimits && (
                <p className="storage-limit">
                  Storage: {provider.storageLimits[subscriptionTier]}
                </p>
              )}
              
              {!provider.availableTiers.includes(subscriptionTier) && (
                <div className="upgrade-badge">
                  Requires {provider.availableTiers[0]} plan or higher
                </div>
              )}
            </div>
            
            {selectedProvider === provider.id && (
              <div className="selected-indicator">✓</div>
            )}
          </div>
        ))}
      </div>
      
      {showComparison && (
        <div className="provider-comparison">
          <h3 className="comparison-title">Provider Comparison</h3>
          
          <table className="comparison-table">
            <thead>
              <tr>
                <th>Feature</th>
                {availableProviders.map(provider => (
                  <th key={provider.id}>{provider.name}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {/* Generate rows for all unique features */}
              {Array.from(new Set(availableProviders.flatMap(p => p.features.map(f => f.name)))).map(featureName => (
                <tr key={featureName}>
                  <td>{featureName}</td>
                  {availableProviders.map(provider => {
                    const feature = provider.features.find(f => f.name === featureName);
                    return (
                      <td key={`${provider.id}-${featureName}`}>
                        {feature ? (feature.available ? '✓' : '✗') : '—'}
                      </td>
                    );
                  })}
                </tr>
              ))}
              <tr>
                <td>Available On</td>
                {availableProviders.map(provider => (
                  <td key={`${provider.id}-tiers`}>
                    {provider.availableTiers.map(t => t.charAt(0).toUpperCase() + t.slice(1)).join(', ')}
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      )}
      
      <div className="provider-actions">
        <button 
          className="select-button"
          onClick={() => onProviderSelect(selectedProvider)}
          disabled={selectedProvider === currentProvider}
        >
          {selectedProvider === currentProvider ? 'Current Provider' : 'Select Provider'}
        </button>
      </div>
    </div>
  );
};

VideoProviderSelector.propTypes = {
  currentProvider: PropTypes.string,
  onProviderSelect: PropTypes.func.isRequired,
  subscriptionTier: PropTypes.string,
  showComparison: PropTypes.bool
};

export default VideoProviderSelector;
