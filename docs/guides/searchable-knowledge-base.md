# CourseFunnels Searchable Knowledge Base

## Overview

The CourseFunnels Searchable Knowledge Base provides a comprehensive system for storing, organizing, and retrieving help content and documentation. This document outlines the implementation, architecture, and usage of the knowledge base system.

## Architecture

The knowledge base is built on a modern search architecture with the following components:

```
┌─────────────────────┐      ┌─────────────────────┐      ┌─────────────────────┐
│                     │      │                     │      │                     │
│  Content Repository │◄────►│  Search Engine      │◄────►│  API Layer          │
│                     │      │                     │      │                     │
└─────────────────────┘      └─────────────────────┘      └─────────────────────┘
                                                                    ▲
                                                                    │
                                                                    ▼
┌─────────────────────┐      ┌─────────────────────┐      ┌─────────────────────┐
│                     │      │                     │      │                     │
│  Admin Interface    │◄────►│  Analytics Engine   │◄────►│  Frontend Components│
│                     │      │                     │      │                     │
└─────────────────────┘      └─────────────────────┘      └─────────────────────┘
```

## Content Structure

The knowledge base content is organized hierarchically:

1. **Categories**: Top-level groupings (e.g., Getting Started, Courses, Billing)
2. **Topics**: Sub-groupings within categories (e.g., Course Creation, Course Settings)
3. **Articles**: Individual help documents (e.g., "How to Create a Course")
4. **Sections**: Divisions within articles for better organization

## Content Format

Articles are stored in Markdown format with additional metadata:

```yaml
---
title: How to Create a Course
slug: how-to-create-course
category: courses
topic: course-creation
tags: [course, create, new, setup]
author: coursefunnels
createdAt: 2025-01-15
updatedAt: 2025-05-10
relatedArticles: [course-settings, course-modules, course-pricing]
---

# How to Create a Course

This guide walks you through the process of creating a new course on the CourseFunnels platform.

## Prerequisites

Before creating a course, make sure you have:

- An instructor account
- Course title and description ready
- Course thumbnail image (recommended size: 1280x720px)

## Step 1: Navigate to the Courses Section

From your dashboard, click on "Courses" in the left sidebar, then click the "Create Course" button.

...
```

## Search Implementation

The search functionality is implemented using Elasticsearch with the following features:

1. **Full-text search**: Finds matches across all content
2. **Faceted search**: Filters by category, topic, tags, etc.
3. **Fuzzy matching**: Handles typos and misspellings
4. **Relevance ranking**: Prioritizes results based on multiple factors
5. **Autocomplete**: Suggests search terms as users type

### Search API

```javascript
// Example search API endpoint
app.get('/api/knowledge/search', async (req, res) => {
  try {
    const { query, category, topic, tags, page = 1, limit = 10 } = req.query;
    
    // Build Elasticsearch query
    const searchQuery = {
      bool: {
        must: [
          {
            multi_match: {
              query,
              fields: ['title^3', 'content', 'tags^2'],
              fuzziness: 'AUTO'
            }
          }
        ],
        filter: []
      }
    };
    
    // Add filters if provided
    if (category) {
      searchQuery.bool.filter.push({ term: { category } });
    }
    
    if (topic) {
      searchQuery.bool.filter.push({ term: { topic } });
    }
    
    if (tags && tags.length) {
      searchQuery.bool.filter.push({ terms: { tags } });
    }
    
    // Execute search
    const results = await elasticClient.search({
      index: 'knowledge_base',
      body: {
        query: searchQuery,
        highlight: {
          fields: {
            content: { number_of_fragments: 3 },
            title: {}
          }
        },
        from: (page - 1) * limit,
        size: limit
      }
    });
    
    // Track search query for analytics
    await trackSearchQuery(req.user?.id, query, results.hits.total.value);
    
    // Return formatted results
    res.json({
      total: results.hits.total.value,
      page,
      limit,
      results: results.hits.hits.map(hit => ({
        id: hit._id,
        title: hit._source.title,
        slug: hit._source.slug,
        category: hit._source.category,
        topic: hit._source.topic,
        excerpt: hit.highlight?.content?.[0] || hit._source.content.substring(0, 160),
        score: hit._score
      }))
    });
  } catch (error) {
    console.error('Search error:', error);
    res.status(500).json({ error: 'Search failed' });
  }
});
```

## Frontend Components

### Search Box Component

```jsx
// src/components/knowledge/SearchBox.js
import React, { useState, useEffect } from 'react';
import { useDebounce } from '../../hooks/useDebounce';
import { searchKnowledge } from '../../services/knowledgeService';

export const SearchBox = ({ onResultsChange }) => {
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  
  const debouncedQuery = useDebounce(query, 300);
  
  useEffect(() => {
    const fetchSuggestions = async () => {
      if (debouncedQuery.length < 2) {
        setSuggestions([]);
        return;
      }
      
      setIsLoading(true);
      try {
        const response = await searchKnowledge({
          query: debouncedQuery,
          limit: 5
        });
        setSuggestions(response.results);
        onResultsChange(response);
      } catch (error) {
        console.error('Error fetching suggestions:', error);
      } finally {
        setIsLoading(false);
      }
    };
    
    fetchSuggestions();
  }, [debouncedQuery, onResultsChange]);
  
  return (
    <div className="knowledge-search">
      <div className="search-input-container">
        <input
          type="text"
          className="search-input"
          placeholder="Search the knowledge base..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        {isLoading && <div className="search-spinner" />}
      </div>
      
      {suggestions.length > 0 && (
        <div className="search-suggestions">
          {suggestions.map(suggestion => (
            <a 
              key={suggestion.id}
              href={`/knowledge/${suggestion.category}/${suggestion.slug}`}
              className="suggestion-item"
            >
              <span className="suggestion-title">{suggestion.title}</span>
              <span className="suggestion-category">{suggestion.category}</span>
            </a>
          ))}
        </div>
      )}
    </div>
  );
};
```

### Search Results Component

```jsx
// src/components/knowledge/SearchResults.js
import React from 'react';
import { Link } from 'react-router-dom';
import { Pagination } from '../ui/Pagination';
import { NoResults } from './NoResults';

export const SearchResults = ({ 
  results, 
  total, 
  page, 
  limit,
  query,
  onPageChange 
}) => {
  if (total === 0) {
    return <NoResults query={query} />;
  }
  
  return (
    <div className="search-results">
      <div className="results-header">
        <h2>Search Results</h2>
        <p>{total} results found for "{query}"</p>
      </div>
      
      <div className="results-list">
        {results.map(result => (
          <div key={result.id} className="result-item">
            <h3>
              <Link to={`/knowledge/${result.category}/${result.slug}`}>
                {result.title}
              </Link>
            </h3>
            <div className="result-meta">
              <span className="result-category">{result.category}</span>
              {result.topic && (
                <span className="result-topic">{result.topic}</span>
              )}
            </div>
            <p 
              className="result-excerpt" 
              dangerouslySetInnerHTML={{ __html: result.excerpt }}
            />
          </div>
        ))}
      </div>
      
      <Pagination
        currentPage={page}
        totalItems={total}
        itemsPerPage={limit}
        onPageChange={onPageChange}
      />
    </div>
  );
};
```

## Admin Interface

The knowledge base includes an admin interface for content management:

1. **Article Editor**: WYSIWYG editor with Markdown support
2. **Category Management**: Create and organize categories and topics
3. **Content Review**: Workflow for reviewing and approving content
4. **Analytics Dashboard**: View search analytics and content performance

## Analytics Integration

The knowledge base tracks user interactions to improve content:

1. **Search queries**: Track what users are searching for
2. **Search success rate**: Monitor if users find what they need
3. **Popular articles**: Identify most-viewed content
4. **Content gaps**: Identify searches with no results
5. **Feedback tracking**: Collect user feedback on articles

```javascript
// Example analytics tracking
export const trackArticleView = async (articleId, userId) => {
  await analyticsClient.track({
    event: 'knowledge_article_viewed',
    properties: {
      articleId,
      userId,
      timestamp: new Date().toISOString()
    }
  });
};

export const trackArticleFeedback = async (articleId, userId, helpful, comments) => {
  await analyticsClient.track({
    event: 'knowledge_article_feedback',
    properties: {
      articleId,
      userId,
      helpful,
      comments,
      timestamp: new Date().toISOString()
    }
  });
};

export const trackSearchQuery = async (userId, query, resultCount) => {
  await analyticsClient.track({
    event: 'knowledge_search',
    properties: {
      userId,
      query,
      resultCount,
      timestamp: new Date().toISOString()
    }
  });
};
```

## Content Recommendations

The knowledge base provides intelligent content recommendations:

1. **Related articles**: Suggests content based on current article
2. **Personalized recommendations**: Based on user history and profile
3. **Popular content**: Highlights frequently accessed articles
4. **Contextual suggestions**: Recommends content based on user's location in the app

## Multilingual Support

The knowledge base supports multiple languages:

1. **Content translation**: Articles available in multiple languages
2. **Language detection**: Automatically detects user's preferred language
3. **Translation management**: Interface for managing translations

## Integration with Help System

The knowledge base integrates with other help systems:

1. **Contextual help**: Links from in-app help to knowledge base articles
2. **Support ticket integration**: Suggests articles when users create support tickets
3. **Chatbot integration**: Provides article suggestions in chat conversations

## Performance Optimization

The knowledge base is optimized for performance:

1. **Content caching**: Frequently accessed content is cached
2. **Search optimization**: Indexes are optimized for fast retrieval
3. **Content delivery network**: Articles served from CDN
4. **Lazy loading**: Images and heavy content loaded on demand

## Implementation Guidelines

When implementing or extending the knowledge base:

1. **Content structure**: Follow the established category/topic hierarchy
2. **Metadata standards**: Include all required metadata for each article
3. **Writing style**: Use clear, concise language with proper formatting
4. **SEO optimization**: Include relevant keywords and descriptive titles
5. **Accessibility**: Ensure all content meets accessibility standards

## API Reference

The knowledge base exposes the following API endpoints:

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/knowledge/search` | GET | Search articles |
| `/api/knowledge/articles` | GET | List articles |
| `/api/knowledge/articles/:id` | GET | Get article by ID |
| `/api/knowledge/categories` | GET | List categories |
| `/api/knowledge/topics` | GET | List topics |
| `/api/knowledge/articles/:id/feedback` | POST | Submit article feedback |

## Conclusion

The searchable knowledge base provides a powerful system for organizing and retrieving help content. By following the implementation guidelines and leveraging the provided components, developers can ensure users have access to the information they need, when they need it.
