import React, {useState, useCallback} from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import './GroupList.css';

const GroupList = () => {
  const { t } = useTranslation();
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [sortBy, setSortBy] = useState('popular');

  // Mock data for groups
  const mockGroups = [
    {
      id: 1,
      name: 'JavaScript Enthusiasts',
      description: 'A group for JavaScript developers to share knowledge and best practices',
      memberCount: 128,
      category: 'programming',
      tags: ['javascript', 'web development', 'frontend'],
      lastActivity: '2025-05-10T14:30:00',
      coverImage: 'https://picsum.photos/800/200',
      isPopular: true
    },
    {
      id: 2,
      name: 'UI/UX Design Group',
      description: 'Discuss UI/UX design principles, share work, and get feedback',
      memberCount: 95,
      category: 'design',
      tags: ['ui', 'ux', 'design', 'user experience'],
      lastActivity: '2025-05-09T10:15:00',
      coverImage: 'https://picsum.photos/800/200',
      isPopular: true
    },
    {
      id: 3,
      name: 'Data Science Study Group',
      description: 'Collaborate on data science projects and share learning resources',
      memberCount: 76,
      category: 'data',
      tags: ['data science', 'machine learning', 'python'],
      lastActivity: '2025-05-08T16:45:00',
      coverImage: 'https://picsum.photos/800/200',
      isPopular: false
    },
    {
      id: 4,
      name: 'Mobile App Development',
      description: 'For mobile developers to discuss cross-platform and native app development',
      memberCount: 112,
      category: 'programming',
      tags: ['mobile', 'android', 'ios', 'react native'],
      lastActivity: '2025-05-07T09:30:00',
      coverImage: 'https://picsum.photos/800/200',
      isPopular: true
    },
    {
      id: 5,
      name: 'Cloud Computing Experts',
      description: 'Discussion about cloud platforms, serverless architecture, and DevOps',
      memberCount: 84,
      category: 'devops',
      tags: ['aws', 'azure', 'cloud', 'devops'],
      lastActivity: '2025-05-06T13:20:00',
      coverImage: 'https://picsum.photos/800/200',
      isPopular: false
    }
  ];

  // Filter groups based on search query and category
  const filteredGroups = mockGroups.filter(group => {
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
