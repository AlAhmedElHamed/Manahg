import React, {useState, useEffect, useCallback} from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import axios from 'axios';
import './GroupList.css';


const GroupList = () => {
  const { t } = useTranslation('courses');
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [sortBy, setSortBy] = useState('popular');
  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Fetch groups data from API
  useEffect(() => {
    const fetchGroups = async () => {
      setLoading(true);
      try {
        const response = await axios.get('/api/community/groups');
        setGroups(response.data);
        setLoading(false);
      } catch (err) {
        console.error('Error fetching groups:', err);
        setError(err.message || 'Failed to load groups');
        setLoading(false);
      }
    };
    
    fetchGroups();
  }, []);

  // Filter groups based on search query and category
  const filteredGroups = groups.filter(group => {
    const matchesSearch = group.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          group.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          group.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()));
    
    const matchesCategory = categoryFilter === 'all' || group.category === categoryFilter;
    
    return matchesSearch && matchesCategory;
  });

  // Sort groups based on selected sort option
  const sortedGroups = [...filteredGroups].sort((a, b) => {
    if (sortBy === 'popular') {
      return b.memberCount - a.memberCount;
    } else if (sortBy === 'recent') {
      return new Date(b.lastActivity) - new Date(a.lastActivity);
    } else if (sortBy === 'alphabetical') {
      return a.name.localeCompare(b.name);
    }
    return 0;
  });

  // Format date for display
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now - date);
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) {
      return t('community.today');
    } else if (diffDays === 1) {
      return t('community.yesterday');
    } else if (diffDays < 7) {
      return t('community.daysAgo', { count: diffDays });
    } else {
      return date.toLocaleDateString();
    }
  };

  if (loading) {
    return (
      <div className="group-list-container loading-state">
        <div className="loading-spinner">Loading...</div>
      </div>
    );
  }
  
  if (error) {
    return (
      <div className="group-list-container error-state">
        <div className="error-message">
          <h2>{t('common:errors.somethingWentWrong')}</h2>
          <p>{error}</p>
          <button onClick={() => window.location.reload()}>
            {t('common:actions.tryAgain')}
          </button>
        </div>
      </div>
    );
  }
  
  return (
    <div className="group-list-container">
      <div className="group-list-header">
        <h1>{t('community.groups')}</h1>
        <p>{t('community.forumsDescription')}</p>
      </div>

      <div className="group-list-actions">
        <div className="search-filter-container">
          <div className="search-box">
            <input
              type="text"
              placeholder={t('community.searchPlaceholder')}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <i className="search-icon">🔍</i>
          </div>

          <div className="filter-options">
            <select 
              value={categoryFilter} 
              onChange={(e) => setCategoryFilter(e.target.value)}
              aria-label={t('community.allCategories')}
            >
              <option value="all">{t('community.allCategories')}</option>
              <option value="programming">{t('community.programming')}</option>
              <option value="design">{t('community.design')}</option>
              <option value="data">{t('community.data')}</option>
              <option value="devops">{t('community.devops')}</option>
            </select>

            <select 
              value={sortBy} 
              onChange={(e) => setSortBy(e.target.value)}
              aria-label={t('community.sortBy')}
            >
              <option value="popular">{t('community.popular')}</option>
              <option value="recent">{t('community.recent')}</option>
              <option value="alphabetical">{t('community.alphabetical')}</option>
            </select>
          </div>
        </div>

        <button className="create-group-btn">
          {t('community.createNewGroup')}
        </button>
      </div>

      {sortedGroups.length === 0 ? (
        <div className="no-groups-message">
          <p>{t('community.noGroupsFound')}</p>
        </div>
      ) : (
        <div className="groups-grid">
          {sortedGroups.map(group => (
            <Link to={`/community/groups/${group.id}`} key={group.id} className="group-card">
              <div className="group-card-cover" style={{ backgroundImage: `url(${group.coverImage})` }}>
                {group.isPopular && <span className="popular-badge">{t('community.popular')}</span>}
              </div>
              <div className="group-card-content">
                <h3>{group.name}</h3>
                <p className="group-description">{group.description}</p>
                <div className="group-meta">
                  <span className="member-count">{t('community.members', { count: group.memberCount })}</span>
                  <span className="activity-time">{t('community.lastActivity')}: {formatDate(group.lastActivity)}</span>
                </div>
                <div className="group-tags">
                  {group.tags.map(tag => (
                    <span key={tag} className="tag">{tag}</span>
                  ))}
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
};

export default GroupList;

