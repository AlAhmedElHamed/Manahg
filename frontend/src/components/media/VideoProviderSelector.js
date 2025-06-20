import React, { useState, useEffect } from 'react';
import PropTypes from 'prop-types';
import { Spinner, Alert } from 'react-bootstrap';
import MediaService from '../../services/media.service';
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
        
        // Fetch providers from the API based on subscription tier
        const response = await MediaService.getVideoProviders(subscriptionTier);
        setAvailableProviders(response.providers || []);
        
        // If current provider is not available for this tier, select the first available
        if (!response.providers?.find(p => p.id === currentProvider)) {
          setSelectedProvider(response.providers?.[0]?.id || 'youtube');
        }
      } catch (err) {
        console.error('Error fetching available providers:', err);
        setError('Failed to load video providers. Please try again.');
        // Use default providers as fallback
        setAvailableProviders(getDefaultProviders(subscriptionTier));
      } finally {
        setLoading(false);
      }
    };
    
    fetchProviders();
  }, [subscriptionTier, currentProvider]);

  // Default providers in case API fails
  const getDefaultProviders = (tier) => {
    // Default providers for basic tier
    const providers = [
      {
        name: 'Free',
        providers: [
          { id: 'youtube', name: 'YouTube', available: true },
          { id: 'dailymotion', name: 'Dailymotion', available: true },
          { id: 'vimeo', name: 'Vimeo Basic', available: false }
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
  const handleProviderSelect = async (providerId) => {
    setSelectedProvider(providerId);
    
    try {
      // Update the provider selection via API
      await MediaService.updateVideoProvider(providerId);
      onProviderSelect(providerId);
    } catch (err) {
      console.error('Error updating video provider:', err);
      // Still update the UI even if the API call fails
      onProviderSelect(providerId);
    }
  };

  // Show loading spinner while fetching data
  if (loading) {
    return (
      <div className="video-provider-selector d-flex justify-content-center align-items-center p-4">
        <Spinner animation="border" role="status">
          <span className="visually-hidden">Loading video providers...</span>
        </Spinner>
      </div>
    );
  }

  // Show error message if there was an error
  if (error && !availableProviders.length) {
    return (
      <div className="video-provider-selector">
        <Alert variant="danger" className="m-3">
          {error}
          <div className="mt-2">
            <button 
              className="btn btn-sm btn-outline-danger"
              onClick={() => window.location.reload()}
            >
              Retry
            </button>
          </div>
        </Alert>
      </div>
    );
  }

  return (
    <div className="video-provider-selector">
      <h3>Select Video Provider</h3>
      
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
