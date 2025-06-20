import React, {useState, useEffect, useCallback} from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ListGroup, Badge, Form, InputGroup, Button } from 'react-bootstrap';
import { FaSearch, FaCircle, FaRegClock, FaTrash, FaArchive } from 'react-icons/fa';
import axios from 'axios';
import './MessageList.css';

const MessageList = () => {
  const { t } = useTranslation('courses');
  const [conversations, setConversations] = useState([]);
  const [filteredConversations, setFilteredConversations] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filter, setFilter] = useState('all'); // all, unread, starred, archived
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Fetch conversations from API
  useEffect(() => {
    const fetchConversations = async () => {
      setLoading(true);
      try {
        const response = await axios.get('/api/community/messages/conversations');
        setConversations(response.data);
        setLoading(false);
      } catch (err) {
        console.error('Error fetching conversations:', err);
        setError(err.message || 'Failed to load conversations');
        setLoading(false);
      }
    };
    
    fetchConversations();
  }, []);
  
  // Filter conversations based on search term and filter
  useEffect(() => {
    let filtered = [...conversations];
    
    // Apply filter
    switch (filter) {
      case 'unread':
        filtered = filtered.filter(conv => !conv.lastMessage.isRead);
        break;
      case 'starred':
        filtered = filtered.filter(conv => conv.isStarred);
        break;
      case 'archived':
        filtered = filtered.filter(conv => conv.isArchived);
        break;
      default:
        filtered = filtered.filter(conv => !conv.isArchived);
    }
    
    // Apply search
    if (searchTerm) {
      filtered = filtered.filter(conv => {
        const searchLower = searchTerm.toLowerCase();
        
        // Search in participant names
        const participantMatch = conv.participants.some(p => 
          p.name.toLowerCase().includes(searchLower)
        );
        
        // Search in last message
        const messageMatch = conv.lastMessage.content.toLowerCase().includes(searchLower);
        
        // Search in conversation name (for group conversations)
        const nameMatch = conv.isGroup && conv.name.toLowerCase().includes(searchLower);
        
        return participantMatch || messageMatch || nameMatch;
      });
    }
    
    setFilteredConversations(filtered);
  }, [conversations, searchTerm, filter]);
  
  // Format date to relative time
  const formatRelativeTime = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now - date);
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
    const diffHours = Math.floor(diffTime / (1000 * 60 * 60));
    const diffMinutes = Math.floor(diffTime / (1000 * 60));
    
    if (diffMinutes < 1) {
      return t('community.justNow');
    } else if (diffMinutes < 60) {
      return t('community.minutesAgo', { count: diffMinutes });
    } else if (diffHours < 24) {
      return t('community.hoursAgo', { count: diffHours });
    } else if (diffDays === 1) {
      return t('community.yesterday');
    } else if (diffDays < 7) {
      return t('community.daysAgo', { count: diffDays });
    } else {
      return date.toLocaleDateString();
    }
  };
  
  // Handle archiving conversation
  const handleArchive = async (id) => {
    const conversation = conversations.find(conv => conv.id === id);
    if (!conversation) return;
    
    try {
      const action = conversation.archived ? 'unarchive' : 'archive';
      await axios.put(`/api/community/messages/conversations/${id}/${action}`);
      
      setConversations(conversations.map(conv => 
        conv.id === id ? {...conv, archived: !conv.archived} : conv
      ));
    } catch (err) {
      console.error(`Error ${conversation.archived ? 'unarchiving' : 'archiving'} conversation:`, err);
      setError(err.message || `Failed to ${conversation.archived ? 'unarchive' : 'archive'} conversation`);
    }
  };

  // Handle starring conversation
  const handleStar = async (id) => {
    const conversation = conversations.find(conv => conv.id === id);
    if (!conversation) return;
    
    try {
      const action = conversation.starred ? 'unstar' : 'star';
      await axios.put(`/api/community/messages/conversations/${id}/${action}`);
      
      setConversations(conversations.map(conv => 
        conv.id === id ? {...conv, starred: !conv.starred} : conv
      ));
    } catch (err) {
      console.error(`Error ${conversation.starred ? 'unstarring' : 'starring'} conversation:`, err);
      setError(err.message || `Failed to ${conversation.starred ? 'unstar' : 'star'} conversation`);
    }
  };

  // Handle conversation deletion
  const handleDelete = async (conversationId) => {
    try {
      await axios.delete(`/api/community/messages/conversations/${conversationId}`);
      setConversations(prev => prev.filter(conv => conv.id !== conversationId));
      setFilteredConversations(prev => prev.filter(conv => conv.id !== conversationId));
    } catch (err) {
      console.error('Error deleting conversation:', err);
      setError(err.message || 'Failed to delete conversation');
    }
  };

  // Handle conversation read status
  const handleReadStatus = async (conversationId, isRead) => {
    try {
      await axios.put(`/api/community/messages/conversations/${conversationId}/read-status`, { isRead });
      setConversations(conversations.map(conv => 
        conv.id === conversationId ? {...conv, lastMessage: {...conv.lastMessage, isRead}} : conv
      ));
    } catch (err) {
      console.error('Error updating conversation read status:', err);
      setError(err.message || 'Failed to update conversation read status');
    }
  };

  // Handle conversation actions
  const handleConversationAction = (action, conversationId) => {
    // In a real app, these would be API calls
    switch (action) {
      case 'delete':
        if (window.confirm(t('community.confirmDeleteConversation'))) {
          handleDelete(conversationId);
        }
        break;
      case 'archive':
        handleArchive(conversationId);
        break;
      case 'unarchive':
        handleArchive(conversationId);
        break;
      case 'star':
        handleStar(conversationId);
        break;
      default:
        break;
    }
  };
  
  if (loading) {
    return (
      <div className="message-list-container loading-state">
        <div className="loading-spinner">Loading...</div>
      </div>
    );
  }
  
  if (error) {
    return (
      <div className="message-list-container error-state">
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
    <div className="message-list-container">
      <div className="message-list-header">
        <h1>{t('community.messages')}</h1>
        <p>{t('community.messagesDescription')}</p>
      </div>
      
      <div className="message-list-filters">
        <div className="search-box">
          <InputGroup>
            <InputGroup.Text>
              <FaSearch />
            </InputGroup.Text>
            <Form.Control
              type="text"
              placeholder={t('community.searchMessages')}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </InputGroup>
        </div>
        
        <div className="filter-tabs">
          <Button 
            variant={filter === 'all' ? 'primary' : 'outline-primary'}
            onClick={() => setFilter('all')}
          >
            {t('community.all')}
          </Button>
          <Button 
            variant={filter === 'unread' ? 'primary' : 'outline-primary'}
            onClick={() => setFilter('unread')}
          >
            {t('community.unread')}
          </Button>
          <Button 
            variant={filter === 'starred' ? 'primary' : 'outline-primary'}
            onClick={() => setFilter('starred')}
          >
            {t('community.starred')}
          </Button>
          <Button 
            variant={filter === 'archived' ? 'primary' : 'outline-primary'}
            onClick={() => setFilter('archived')}
          >
            {t('community.archived')}
          </Button>
        </div>
      </div>
      
      <ListGroup className="conversation-list">
        {filteredConversations.length === 0 ? (
          <div className="no-conversations">
            <p>{t('community.noConversations')}</p>
          </div>
        ) : (
          filteredConversations.map(conversation => {
            const otherParticipant = conversation.isGroup ? null : conversation.participants[0];
            
            return (
              <ListGroup.Item 
                key={conversation.id} 
                className={`conversation-item ${!conversation.lastMessage.isRead ? 'unread' : ''}`}
                action
              >
                <Link to={`/community/messages/${conversation.id}`} className="conversation-link">
                  <div className="conversation-avatar">
                    {conversation.isGroup ? (
                      <div className="group-avatar">
                        {conversation.participants.slice(0, 3).map((participant, index) => (
                          <img 
                            key={participant.id}
                            src={participant.avatar} 
                            alt={participant.name}
                            className="group-avatar-img"
                            style={{ zIndex: 3 - index }}
                          />
                        ))}
                      </div>
                    ) : (
                      <div className="user-avatar">
                        <img src={otherParticipant.avatar} alt={otherParticipant.name} />
                        {otherParticipant.isOnline && (
                          <span className="online-indicator">
                            <FaCircle />
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                  
                  <div className="conversation-content">
                    <div className="conversation-header">
                      <h5 className="conversation-title">
                        {conversation.isGroup ? conversation.name : otherParticipant.name}
                        {conversation.isStarred && (
                          <span className="star-indicator">★</span>
                        )}
                      </h5>
                      <span className="conversation-time">
                        {formatRelativeTime(conversation.lastMessage.timestamp)}
                      </span>
                    </div>
                    
                    <div className="conversation-preview">
                      <p className="message-preview">
                        {conversation.lastMessage.senderId === 'current-user' && (
                          <span className="you-prefix">{t('community.you')}: </span>
                        )}
                        {conversation.lastMessage.content}
                      </p>
                      
                      <div className="conversation-indicators">
                        {!conversation.lastMessage.isRead && (
                          <Badge bg="primary" pill>
                            {t('community.new')}
                          </Badge>
                        )}
                        {conversation.lastMessage.attachments > 0 && (
                          <span className="attachment-indicator">
                            📎
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </Link>
                
                <div className="conversation-actions">
                  {conversation.isArchived ? (
                    <Button 
                      variant="outline-secondary" 
                      size="sm"
                      onClick={() => handleConversationAction('unarchive', conversation.id)}
                      title={t('community.unarchive')}
                    >
                      <FaArchive />
                    </Button>
                  ) : (
                    <>
                      <Button 
                        variant="outline-secondary" 
                        size="sm"
                        onClick={() => handleConversationAction('archive', conversation.id)}
                        title={t('community.archive')}
                      >
                        <FaArchive />
                      </Button>
                      <Button 
                        variant="outline-danger" 
                        size="sm"
                        onClick={() => handleConversationAction('delete', conversation.id)}
                        title={t('community.delete')}
                      >
                        <FaTrash />
                      </Button>
                    </>
                  )}
                </div>
              </ListGroup.Item>
            );
          })
        )}
      </ListGroup>
    </div>
  );
};

export default MessageList;
