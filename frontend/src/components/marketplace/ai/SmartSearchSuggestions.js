import React, { useState, useEffect, useRef } from 'react';
import './SmartSearchSuggestions.css';

const SmartSearchSuggestions = ({ 
  searchQuery, 
  onSuggestionSelect, 
  onSearchSubmit,
  userHistory = [],
  popularSearches = [],
  isVisible = false,
  onClose
}) => {
  const [suggestions, setSuggestions] = useState({
    aiSuggestions: [],
    autoComplete: [],
    trending: [],
    categories: [],
    recent: []
  });
  const [loading, setLoading] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const suggestionsRef = useRef(null);

  // Mock AI-powered suggestions - replace with actual API calls
  const mockSuggestions = {
    aiSuggestions: [
      {
        id: 'ai-1',
        text: 'React Advanced Patterns and Best Practices',
        type: 'ai-suggestion',
        confidence: 0.95,
        reason: 'Based on your learning history',
        icon: '🤖'
      },
      {
        id: 'ai-2',
        text: 'Full-Stack JavaScript Development',
        type: 'ai-suggestion',
        confidence: 0.89,
        reason: 'Popular among similar users',
        icon: '🤖'
      },
      {
        id: 'ai-3',
        text: 'Node.js Backend Development with Express',
        type: 'ai-suggestion',
        confidence: 0.84,
        reason: 'Complements your current skills',
        icon: '🤖'
      }
    ],
    autoComplete: [
      {
        id: 'auto-1',
        text: 'React Native Mobile Development',
        type: 'autocomplete',
        matches: 156,
        icon: '📱'
      },
      {
        id: 'auto-2',
        text: 'React Testing with Jest and Enzyme',
        type: 'autocomplete',
        matches: 89,
        icon: '🧪'
      },
      {
        id: 'auto-3',
        text: 'React Performance Optimization',
        type: 'autocomplete',
        matches: 67,
        icon: '⚡'
      }
    ],
    trending: [
      {
        id: 'trend-1',
        text: 'AI and Machine Learning Fundamentals',
        type: 'trending',
        trendScore: 98,
        growth: '+25%',
        icon: '🔥'
      },
      {
        id: 'trend-2',
        text: 'Cloud Computing with AWS',
        type: 'trending',
        trendScore: 94,
        growth: '+18%',
        icon: '🔥'
      },
      {
        id: 'trend-3',
        text: 'Cybersecurity Essentials',
        type: 'trending',
        trendScore: 91,
        growth: '+22%',
        icon: '🔥'
      }
    ],
    categories: [
      {
        id: 'cat-1',
        text: 'Web Development',
        type: 'category',
        count: 245,
        icon: '💻'
      },
      {
        id: 'cat-2',
        text: 'Data Science',
        type: 'category',
        count: 189,
        icon: '📊'
      },
      {
        id: 'cat-3',
        text: 'Mobile Development',
        type: 'category',
        count: 156,
        icon: '📱'
      }
    ],
    recent: [
      {
        id: 'recent-1',
        text: 'JavaScript ES6 Features',
        type: 'recent',
        searchedAt: '2 hours ago',
        icon: '🕒'
      },
      {
        id: 'recent-2',
        text: 'Python for Beginners',
        type: 'recent',
        searchedAt: '1 day ago',
        icon: '🕒'
      },
      {
        id: 'recent-3',
        text: 'Database Design Principles',
        type: 'recent',
        searchedAt: '3 days ago',
        icon: '🕒'
      }
    ]
  };

  useEffect(() => {
    if (searchQuery && searchQuery.length > 2) {
      fetchSuggestions(searchQuery);
    } else if (searchQuery === '') {
      // Show default suggestions when search is empty
      setSuggestions({
        aiSuggestions: [],
        autoComplete: [],
        trending: mockSuggestions.trending,
        categories: mockSuggestions.categories,
        recent: mockSuggestions.recent
      });
    } else {
      setSuggestions({
        aiSuggestions: [],
        autoComplete: [],
        trending: [],
        categories: [],
        recent: []
      });
    }
  }, [searchQuery]);

  const fetchSuggestions = async (query) => {
    setLoading(true);
    try {
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 300));
      
      // In real implementation, call AI suggestions API
      // const response = await fetch('/api/marketplace/search-suggestions', {
      //   method: 'POST',
      //   headers: { 'Content-Type': 'application/json' },
      //   body: JSON.stringify({ query, userHistory, popularSearches })
      // });
      // const data = await response.json();
      
      // Filter suggestions based on query
      const filteredSuggestions = {
        aiSuggestions: mockSuggestions.aiSuggestions.filter(s => 
          s.text.toLowerCase().includes(query.toLowerCase())
        ),
        autoComplete: mockSuggestions.autoComplete.filter(s => 
          s.text.toLowerCase().includes(query.toLowerCase())
        ),
        trending: mockSuggestions.trending.filter(s => 
          s.text.toLowerCase().includes(query.toLowerCase())
        ),
        categories: mockSuggestions.categories.filter(s => 
          s.text.toLowerCase().includes(query.toLowerCase())
        ),
        recent: mockSuggestions.recent.filter(s => 
          s.text.toLowerCase().includes(query.toLowerCase())
        )
      };
      
      setSuggestions(filteredSuggestions);
    } catch (error) {
      console.error('Error fetching suggestions:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSuggestionClick = (suggestion) => {
    onSuggestionSelect(suggestion.text);
    onClose();
  };

  const handleKeyDown = (e) => {
    const allSuggestions = [
      ...suggestions.aiSuggestions,
      ...suggestions.autoComplete,
      ...suggestions.trending,
      ...suggestions.categories,
      ...suggestions.recent
    ];

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex(prev => 
        prev < allSuggestions.length - 1 ? prev + 1 : prev
      );
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex(prev => prev > 0 ? prev - 1 : -1);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (selectedIndex >= 0 && allSuggestions[selectedIndex]) {
        handleSuggestionClick(allSuggestions[selectedIndex]);
      } else {
        onSearchSubmit(searchQuery);
        onClose();
      }
    } else if (e.key === 'Escape') {
      onClose();
    }
  };

  useEffect(() => {
    if (isVisible) {
      document.addEventListener('keydown', handleKeyDown);
      return () => document.removeEventListener('keydown', handleKeyDown);
    }
  }, [isVisible, selectedIndex, suggestions]);

  const renderSuggestionGroup = (title, items, showIcon = true) => {
    if (!items || items.length === 0) return null;

    return (
      <div className="suggestion-group">
        <div className="suggestion-group-title">{title}</div>
        {items.map((item, index) => {
          const globalIndex = getGlobalIndex(item.id);
          return (
            <div
              key={item.id}
              className={`suggestion-item ${selectedIndex === globalIndex ? 'selected' : ''}`}
              onClick={() => handleSuggestionClick(item)}
            >
              {showIcon && (
                <span className="suggestion-icon">{item.icon}</span>
              )}
              <div className="suggestion-content">
                <span className="suggestion-text">{item.text}</span>
                {item.reason && (
                  <span className="suggestion-reason">{item.reason}</span>
                )}
                {item.confidence && (
                  <span className="suggestion-confidence">
                    {Math.round(item.confidence * 100)}% match
                  </span>
                )}
                {item.matches && (
                  <span className="suggestion-matches">
                    {item.matches} results
                  </span>
                )}
                {item.trendScore && (
                  <span className="suggestion-trend">
                    {item.growth} trending
                  </span>
                )}
                {item.count && (
                  <span className="suggestion-count">
                    {item.count} courses
                  </span>
                )}
                {item.searchedAt && (
                  <span className="suggestion-time">
                    {item.searchedAt}
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    );
  };

  const getGlobalIndex = (itemId) => {
    const allSuggestions = [
      ...suggestions.aiSuggestions,
      ...suggestions.autoComplete,
      ...suggestions.trending,
      ...suggestions.categories,
      ...suggestions.recent
    ];
    return allSuggestions.findIndex(item => item.id === itemId);
  };

  if (!isVisible) return null;

  const hasAnySuggestions = Object.values(suggestions).some(arr => arr.length > 0);

  return (
    <div className="smart-search-suggestions" ref={suggestionsRef}>
      {loading && (
        <div className="suggestions-loading">
          <div className="loading-spinner"></div>
          <span>Finding smart suggestions...</span>
        </div>
      )}

      {!loading && !hasAnySuggestions && searchQuery && (
        <div className="suggestions-empty">
          <div className="empty-icon">🔍</div>
          <div className="empty-text">
            <h4>No suggestions found</h4>
            <p>Try a different search term or browse our categories</p>
          </div>
        </div>
      )}

      {!loading && hasAnySuggestions && (
        <div className="suggestions-content">
          {renderSuggestionGroup('🤖 AI Recommendations', suggestions.aiSuggestions)}
          {renderSuggestionGroup('💡 Auto Complete', suggestions.autoComplete)}
          {renderSuggestionGroup('🔥 Trending Searches', suggestions.trending)}
          {renderSuggestionGroup('📂 Categories', suggestions.categories)}
          {renderSuggestionGroup('🕒 Recent Searches', suggestions.recent)}
        </div>
      )}

      {!loading && !searchQuery && (
        <div className="suggestions-content">
          {renderSuggestionGroup('🔥 Trending Now', suggestions.trending)}
          {renderSuggestionGroup('📂 Browse Categories', suggestions.categories)}
          {renderSuggestionGroup('🕒 Your Recent Searches', suggestions.recent)}
        </div>
      )}

      <div className="suggestions-footer">
        <div className="search-tips">
          <span className="tip-icon">💡</span>
          <span>Tip: Use keywords like "beginner", "advanced", or "certification"</span>
        </div>
        <div className="keyboard-shortcuts">
          <span className="shortcut">↑↓</span> Navigate
          <span className="shortcut">Enter</span> Select
          <span className="shortcut">Esc</span> Close
        </div>
      </div>
    </div>
  );
};

export default SmartSearchSuggestions;