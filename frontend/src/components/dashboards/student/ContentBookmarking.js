import React, {useState, useEffect, useCallback} from 'react';
import { useTranslation } from 'react-i18next';
import './ContentBookmarking.css';

const ContentBookmarking = ({ studentId }) => {
  const [bookmarks, setBookmarks] = useState([]);
  const [notes, setNotes] = useState([]);
  const [favorites, setFavorites] = useState([]);
  const [resources, setResources] = useState([]);
  const [activeTab, setActiveTab] = useState('bookmarks');
  const [loading, setLoading] = useState(true);
  const [selectedBookmark, setSelectedBookmark] = useState(null);
  const [editingNote, setEditingNote] = useState(null);
  const [noteContent, setNoteContent] = useState('');
  
  
const fetchBookmarkData = useCallback(async () => { {
    try {
      setLoading(true);
      
      // In a real implementation, these would be API calls
      // For now, we'll use mock data
      
      // Mock bookmarks data
      const mockBookmarks = [
        {
          id: 1,
          title: 'CSS Grid Layout System',
          type: 'lesson',
          courseId: 1,
          courseName: 'Introduction to Web Development',
          lessonId: 15,
          timestamp: '10:23',
          bookmarkedAt: '2025-05-15T14:23:00',
          tags: ['css', 'layout', 'important']
        },
        {
          id: 2,
          title: 'JavaScript Promises and Async/Await',
          type: 'video',
          courseId: 2,
          courseName: 'Advanced JavaScript Concepts',
          lessonId: 8,
          timestamp: '05:47',
          bookmarkedAt: '2025-05-18T09:47:00',
          tags: ['javascript', 'async']
        },
        {
          id: 3,
          title: 'Responsive Design Principles',
          type: 'lesson',
          courseId: 1,
          courseName: 'Introduction to Web Development',
          lessonId: 22,
          timestamp: '00:00',
          bookmarkedAt: '2025-05-20T11:15:00',
          tags: ['responsive', 'design']
        },
        {
          id: 4,
          title: 'React Component Lifecycle',
          type: 'video',
          courseId: 2,
          courseName: 'Advanced JavaScript Concepts',
          lessonId: 12,
          timestamp: '12:33',
          bookmarkedAt: '2025-05-21T16:33:00',
          tags: ['react', 'components']
        }
      ];
      
      // Mock notes data
      const mockNotes = [
        {
          id: 1,
          title: 'CSS Flexbox vs Grid',
          content: 'Flexbox is better for one-dimensional layouts, while Grid is better for two-dimensional layouts. Use Flexbox for components and Grid for overall page layout.',
          courseId: 1,
          courseName: 'Introduction to Web Development',
          lessonId: 16,
          createdAt: '2025-05-16T15:30:00',
          updatedAt: '2025-05-16T15:45:00',
          color: 'blue'
        },
        {
          id: 2,
          title: 'JavaScript Closure Example',
          content: 'function createCounter() {\n  let count = 0;\n  return function() {\n    return ++count;\n  }, []);\n\nconst { t } = useTranslation();
  
  useEffect(() => {
    fetchBookmarkData();
  }, [studentId, fetchBookmarkData]);
  
  \n}\n\nconst counter = createCounter();\nconsole.log(counter()); // 1\nconsole.log(counter()); // 2',
          courseId: 2,
          courseName: 'Advanced JavaScript Concepts',
          lessonId: 5,
          createdAt: '2025-05-17T10:20:00',
          updatedAt: '2025-05-17T10:20:00',
          color: 'green'
        },
        {
          id: 3,
          title: 'React Hooks Rules',
          content: '1. Only call hooks at the top level\n2. Only call hooks from React functions\n3. Use the eslint-plugin-react-hooks to enforce these rules',
          courseId: 2,
          courseName: 'Advanced JavaScript Concepts',
          lessonId: 14,
          createdAt: '2025-05-19T14:10:00',
          updatedAt: '2025-05-19T14:10:00',
          color: 'purple'
        }
      ];
      
      // Mock favorite courses
      const mockFavorites = [
        {
          id: 1,
          title: 'Introduction to Web Development',
          instructor: 'Sarah Johnson',
          thumbnail: '/assets/images/courses/web-dev.jpg',
          progress: 75,
          addedAt: '2025-04-10T09:15:00'
        },
        {
          id: 2,
          title: 'Advanced JavaScript Concepts',
          instructor: 'Michael Chen',
          thumbnail: '/assets/images/courses/js-advanced.jpg',
          progress: 30,
          addedAt: '2025-04-15T14:30:00'
        },
        {
          id: 3,
          title: 'UI/UX Design Fundamentals',
          instructor: 'Emily Rodriguez',
          thumbnail: '/assets/images/courses/uiux.jpg',
          progress: 90,
          addedAt: '2025-03-22T11:45:00'
        }
      ];
      
      // Mock resources
      const mockResources = [
        {
          id: 1,
          title: 'HTML5 Cheat Sheet',
          type: 'pdf',
          size: '2.4 MB',
          courseId: 1,
          courseName: 'Introduction to Web Development',
          addedAt: '2025-05-05T10:15:00',
          tags: ['html', 'reference']
        },
        {
          id: 2,
          title: 'CSS Grid Template',
          type: 'code',
          size: '4.8 KB',
          courseId: 1,
          courseName: 'Introduction to Web Development',
          addedAt: '2025-05-08T14:30:00',
          tags: ['css', 'grid', 'template']
        },
        {
          id: 3,
          title: 'JavaScript ES6 Reference',
          type: 'pdf',
          size: '3.1 MB',
          courseId: 2,
          courseName: 'Advanced JavaScript Concepts',
          addedAt: '2025-05-12T09:45:00',
          tags: ['javascript', 'es6', 'reference']
        },
        {
          id: 4,
          title: 'React Component Patterns',
          type: 'code',
          size: '7.2 KB',
          courseId: 2,
          courseName: 'Advanced JavaScript Concepts',
          addedAt: '2025-05-15T16:20:00',
          tags: ['react', 'components', 'patterns']
        },
        {
          id: 5,
          title: 'UI Design Components Library',
          type: 'sketch',
          size: '8.7 MB',
          courseId: 3,
          courseName: 'UI/UX Design Fundamentals',
          addedAt: '2025-05-18T11:10:00',
          tags: ['ui', 'design', 'components']
        }
      ];
      
      setBookmarks(mockBookmarks);
      setNotes(mockNotes);
      setFavorites(mockFavorites);
      setResources(mockResources);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching bookmark data:', error);
      setLoading(false);
    }
  };
  
  const handleTabChange = (tab) => {
    setActiveTab(tab);
  };
  
  const handleBookmarkClick = (bookmark) => {
    setSelectedBookmark(bookmark);
  };
  
  const handleRemoveBookmark = (id) => {
    setBookmarks(bookmarks.filter(bookmark => bookmark.id !== id));
    if (selectedBookmark && selectedBookmark.id === id) {
      setSelectedBookmark(null);
    }
  };
  
  const handleEditNote = (note) => {
    setEditingNote(note);
    setNoteContent(note.content);
  };
  
  const handleSaveNote = () => {
    if (!editingNote) return;
    
    const updatedNotes = notes.map(note => 
      note.id === editingNote.id 
        ? { ...note, content: noteContent, updatedAt: new Date().toISOString() } 
        : note
    );
    
    setNotes(updatedNotes);
    setEditingNote(null);
    setNoteContent('');
  };
  
  const handleCancelEditNote = () => {
    setEditingNote(null);
    setNoteContent('');
  };
  
  const handleRemoveFavorite = (id) => {
    setFavorites(favorites.filter(favorite => favorite.id !== id));
  };
  
  const handleRemoveResource = (id) => {
    setResources(resources.filter(resource => resource.id !== id));
  };
  
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString(undefined, { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric' 
    });
  };
  
  const formatTime = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString(undefined, { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };
  
  const renderBookmarks = () => {
    if (bookmarks.length === 0) {
      return (
        <div className="empty-state">
          <div className="empty-icon">🔖</div>
          <h3>{t('student.bookmarks.noBookmarks')}</h3>
          <p>{t('student.bookmarks.noBookmarksDescription')}</p>
        </div>
      );
    }
    
    return (
      <div className="bookmarks-container">
        <div className="bookmarks-list">
          {bookmarks.map(bookmark => (
            <div 
              key={bookmark.id} 
              className={`bookmark-item ${selectedBookmark?.id === bookmark.id ? 'selected' : ''}`}
              onClick={() => handleBookmarkClick(bookmark)}
            >
              <div className="bookmark-type-icon">
                {bookmark.type === 'video' ? (
                  <i className="fas fa-play-circle"></i>
                ) : (
                  <i className="fas fa-book"></i>
                )}
              </div>
              <div className="bookmark-content">
                <div className="bookmark-title">{bookmark.title}</div>
                <div className="bookmark-details">
                  <span className="bookmark-course">{bookmark.courseName}</span>
                  <span className="bookmark-timestamp">{bookmark.timestamp}</span>
                </div>
                <div className="bookmark-tags">
                  {bookmark.tags.map((tag, index) => (
                    <span key={index} className="bookmark-tag">{tag}</span>
                  ))}
                </div>
              </div>
              <div className="bookmark-actions">
                <button 
                  className="bookmark-action-btn remove"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleRemoveBookmark(bookmark.id);
                  }}
                >
                  <i className="fas fa-times"></i>
                </button>
              </div>
            </div>
          ))}
        </div>
        
        <div className="bookmark-details-panel">
          {selectedBookmark ? (
            <div className="bookmark-details-content">
              <div className="bookmark-header">
                <h3>{selectedBookmark.title}</h3>
                <div className="bookmark-meta">
                  <span className="bookmark-type">
                    {selectedBookmark.type === 'video' ? (
                      <><i className="fas fa-play-circle"></i> {t('student.bookmarks.video')}</>
                    ) : (
                      <><i className="fas fa-book"></i> {t('student.bookmarks.lesson')}</>
                    )}
                  </span>
                  <span className="bookmark-date">
                    {t('student.bookmarks.bookmarkedOn')} {formatDate(selectedBookmark.bookmarkedAt)}
                  </span>
                </div>
              </div>
              
              <div className="bookmark-info">
                <div className="info-item">
                  <div className="info-label">{t('student.bookmarks.course')}</div>
                  <div className="info-value">{selectedBookmark.courseName}</div>
                </div>
                <div className="info-item">
                  <div className="info-label">{t('student.bookmarks.timestamp')}</div>
                  <div className="info-value">{selectedBookmark.timestamp}</div>
                </div>
              </div>
              
              <div className="bookmark-tags-section">
                <div className="section-label">{t('student.bookmarks.tags')}</div>
                <div className="tags-list">
                  {selectedBookmark.tags.map((tag, index) => (
                    <span key={index} className="tag">{tag}</span>
                  ))}
                  <button className="add-tag-btn">
                    <i className="fas fa-plus"></i> {t('student.bookmarks.addTag')}
                  </button>
                </div>
              </div>
              
              <div className="bookmark-actions-panel">
                <button className="action-btn primary">
                  <i className="fas fa-play"></i> {t('student.bookmarks.continueFrom')}
                </button>
                <button className="action-btn secondary">
                  <i className="fas fa-sticky-note"></i> {t('student.bookmarks.addNote')}
                </button>
                <button className="action-btn secondary">
                  <i className="fas fa-share"></i> {t('student.bookmarks.share')}
                </button>
              </div>
            </div>
          ) : (
            <div className="no-selection-message">
              <div className="message-icon">👈</div>
              <p>{t('student.bookmarks.selectBookmark')}</p>
            </div>
          )}
        </div>
      </div>
    );
  };
  
  const renderNotes = () => {
    if (notes.length === 0) {
      return (
        <div className="empty-state">
          <div className="empty-icon">📝</div>
          <h3>{t('student.bookmarks.noNotes')}</h3>
          <p>{t('student.bookmarks.noNotesDescription')}</p>
        </div>
      );
    }
    
    return (
      <div className="notes-container">
        {editingNote ? (
          <div className="note-editor">
            <div className="note-editor-header">
              <h3>{t('student.bookmarks.editingNote')}: {editingNote.title}</h3>
              <div className="note-editor-actions">
                <button className="note-action-btn cancel" onClick={handleCancelEditNote}>
                  {t('student.bookmarks.cancel')}
                </button>
                <button className="note-action-btn save" onClick={handleSaveNote}>
                  {t('student.bookmarks.save')}
                </button>
              </div>
            </div>
            <textarea
              className="note-content-editor"
              value={noteContent}
              onChange={(e) => setNoteContent(e.target.value)}
              placeholder={t('student.bookmarks.noteContentPlaceholder')}
            ></textarea>
          </div>
        ) : (
          <div className="notes-grid">
            {notes.map(note => (
              <div key={note.id} className={`note-card ${note.color}`}>
                <div className="note-header">
                  <h4 className="note-title">{note.title}</h4>
                  <div className="note-actions">
                    <button 
                      className="note-action-btn edit"
                      onClick={() => handleEditNote(note)}
                    >
                      <i className="fas fa-edit"></i>
                    </button>
                    <button className="note-action-btn delete">
                      <i className="fas fa-trash"></i>
                    </button>
                  </div>
                </div>
                <div className="note-content">
                  {note.content}
                </div>
                <div className="note-footer">
                  <div className="note-course">{note.courseName}</div>
                  <div className="note-date">{formatDate(note.updatedAt)}</div>
                </div>
              </div>
            ))}
            <div className="add-note-card">
              <div className="add-note-icon">+</div>
              <div className="add-note-text">{t('student.bookmarks.addNewNote')}</div>
            </div>
          </div>
        )}
      </div>
    );
  };
  
  const renderFavorites = () => {
    if (favorites.length === 0) {
      return (
        <div className="empty-state">
          <div className="empty-icon">❤️</div>
          <h3>{t('student.bookmarks.noFavorites')}</h3>
          <p>{t('student.bookmarks.noFavoritesDescription')}</p>
        </div>
      );
    }
    
    return (
      <div className="favorites-container">
        <div className="favorites-grid">
          {favorites.map(favorite => (
            <div key={favorite.id} className="favorite-card">
              <div className="favorite-thumbnail">
                <img src={favorite.thumbnail} alt={favorite.title} />
                <div className="favorite-progress" style={{ width: `${favorite.progress}%` }}></div>
              </div>
              <div className="favorite-content">
                <h4 className="favorite-title">{favorite.title}</h4>
                <div className="favorite-instructor">{favorite.instructor}</div>
                <div className="favorite-progress-text">
                  {favorite.progress}% {t('student.bookmarks.complete')}
                </div>
              </div>
              <div className="favorite-actions">
                <button className="favorite-action-btn continue">
                  {t('student.bookmarks.continue')}
                </button>
                <button 
                  className="favorite-action-btn remove"
                  onClick={() => handleRemoveFavorite(favorite.id)}
                >
                  <i className="fas fa-heart-broken"></i>
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };
  
  const renderResources = () => {
    if (resources.length === 0) {
      return (
        <div className="empty-state">
          <div className="empty-icon">📚</div>
          <h3>{t('student.bookmarks.noResources')}</h3>
          <p>{t('student.bookmarks.noResourcesDescription')}</p>
        </div>
      );
    }
    
    return (
      <div className="resources-container">
        <div className="resources-header">
          <div className="resources-search">
            <input 
              type="text" 
              placeholder={t('student.bookmarks.searchResources')} 
              className="resources-search-input"
            />
            <button className="resources-search-btn">
              <i className="fas fa-search"></i>
            </button>
          </div>
          <div className="resources-filter">
            <select className="resources-filter-select">
              <option value="all">{t('student.bookmarks.allTypes')}</option>
              <option value="pdf">PDF</option>
              <option value="code">Code</option>
              <option value="sketch">Sketch</option>
            </select>
          </div>
        </div>
        
        <div className="resources-list">
          {resources.map(resource => (
            <div key={resource.id} className="resource-item">
              <div className="resource-type-icon">
                {resource.type === 'pdf' && <i className="fas fa-file-pdf"></i>}
                {resource.type === 'code' && <i className="fas fa-file-code"></i>}
                {resource.type === 'sketch' && <i className="fas fa-file-image"></i>}
              </div>
              <div className="resource-content">
                <div className="resource-title">{resource.title}</div>
                <div className="resource-details">
                  <span className="resource-course">{resource.courseName}</span>
                  <span className="resource-size">{resource.size}</span>
                  <span className="resource-date">{formatDate(resource.addedAt)}</span>
                </div>
                <div className="resource-tags">
                  {resource.tags.map((tag, index) => (
                    <span key={index} className="resource-tag">{tag}</span>
                  ))}
                </div>
              </div>
              <div className="resource-actions">
                <button className="resource-action-btn download">
                  <i className="fas fa-download"></i>
                </button>
                <button 
                  className="resource-action-btn remove"
                  onClick={() => handleRemoveResource(resource.id)}
                >
                  <i className="fas fa-trash"></i>
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };
  
  if (loading) {
    return <div className="loading-state">Loading bookmarks data...</div>;
  }
  
  return (
    <div className="content-bookmarking">
      <div className="bookmarking-header">
        <h2>{t('student.bookmarks.title')}</h2>
      </div>
      
      <div className="bookmarking-tabs">
        <button 
          className={`tab-btn ${activeTab === 'bookmarks' ? 'active' : ''}`}
          onClick={() => handleTabChange('bookmarks')}
        >
          <i className="fas fa-bookmark"></i> {t('student.bookmarks.savedBookmarks')}
        </button>
        <button 
          className={`tab-btn ${activeTab === 'notes' ? 'active' : ''}`}
          onClick={() => handleTabChange('notes')}
        >
          <i className="fas fa-sticky-note"></i> {t('student.bookmarks.notes')}
        </button>
        <button 
          className={`tab-btn ${activeTab === 'favorites' ? 'active' : ''}`}
          onClick={() => handleTabChange('favorites')}
        >
          <i className="fas fa-heart"></i> {t('student.bookmarks.favoriteCourses')}
        </button>
        <button 
          className={`tab-btn ${activeTab === 'resources' ? 'active' : ''}`}
          onClick={() => handleTabChange('resources')}
        >
          <i className="fas fa-folder"></i> {t('student.bookmarks.resourceLibrary')}
        </button>
      </div>
      
      <div className="bookmarking-content">
        {activeTab === 'bookmarks' && renderBookmarks()}
        {activeTab === 'notes' && renderNotes()}
        {activeTab === 'favorites' && renderFavorites()}
        {activeTab === 'resources' && renderResources()}
      </div>
    </div>
  );
};

export default ContentBookmarking;
