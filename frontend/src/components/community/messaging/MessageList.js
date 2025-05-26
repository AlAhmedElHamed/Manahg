import React, {useState, useEffect, useCallback} from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ListGroup, Badge, Form, InputGroup, Button } from 'react-bootstrap';
import { FaSearch, FaCircle, FaRegClock, FaTrash, FaArchive } from 'react-icons/fa';
import './MessageList.css';

// Mock data for conversations - in a real app, this would come from an API
const mockConversations = [
  {
    id: 1,
    participants: [
      {
        id: 102,
        name: 'Sarah Johnson',
        avatar: 'https://picsum.photos/40',
        isOnline: true
      }
    ],
    lastMessage: {
      content: 'Thanks for your help with the project!',
      timestamp: '2025-05-11T14:30:00',
      isRead: false,
      senderId: 102
    },
    unreadCount: 1,
    isStarred: true,
    isArchived: false
  },
  {
    id: 2,
    participants: [
      {
        id: 103,
        name: 'Michael Brown',
        avatar: 'https://picsum.photos/40',
        isOnline: false
      }
    ],
    lastMessage: {
      content: 'When is the next study group meeting?',
      timestamp: '2025-05-10T09:15:00',
      isRead: true,
      senderId: 101 // Current user
    },
    unreadCount: 0,
    isStarred: false,
    isArchived: false
  },
  {
    id: 3,
    participants: [
      {
        id: 104,
        name: 'David Wilson',
        avatar: 'https://picsum.photos/40',
        isOnline: true
      }
    ],
    lastMessage: {
      content: 'I\'ve shared the resources you asked for.',
      timestamp: '2025-05-09T16:45:00',
      isRead: true,
      senderId: 104
    },
    unreadCount: 0,
    isStarred: true,
    isArchived: false
  },
  {
    id: 4,
    participants: [
      {
        id: 105,
        name: 'Emily Davis',
        avatar: 'https://picsum.photos/40',
        isOnline: false
      }
    ],
    lastMessage: {
      content: 'Let me know if you have any questions about the assignment.',
      timestamp: '2025-05-08T11:20:00',
      isRead: true,
      senderId: 105
    },
    unreadCount: 0,
    isStarred: false,
    isArchived: true
  },
  {
    id: 5,
    isGroup: true,
    name: 'Project Team Alpha',
    participants: [
      {
        id: 102,
        name: 'Sarah Johnson',
        avatar: 'https://picsum.photos/40',
        isOnline: true
      },
      {
        id: 103,
        name: 'Michael Brown',
        avatar: 'https://picsum.photos/40',
        isOnline: false
      },
      {
        id: 104,
        name: 'David Wilson',
        avatar: 'https://picsum.photos/40',
        isOnline: true
      }
    ],
    lastMessage: {
      content: 'Let\'s meet tomorrow to discuss the project timeline.',
      timestamp: '2025-05-11T10:30:00',
      isRead: false,
      senderId: 103
    },
    unreadCount: 2,
    isStarred: false,
    isArchived: false
  }
];

const MessageList = () => {
  const { t } = useTranslation();
  const [conversations, setConversations] = useState([]);
  const [filteredConversations, setFilteredConversations] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filter, setFilter] = useState('all'); // all, unread, starred, archived
  
  // Simulate API call to fetch conversations
  useEffect(() => {
    // In a real app, this would be an API call
    setConversations(mockConversations);
    setFilteredConversations(mockConversations.filter(conv => !conv.isArchived));
  }, []);
  
  // Filter conversations based on search term and filter
  useEffect(() => {
    let filtered = [...conversations];
    
    // Apply filter
    switch (filter) {
      case 'unread':
        filtered = filtered.filter(conv => conv.unreadCount > 0);
        break;
      case 'starred':
        filtered = filtered.filter(conv => conv.isStarred);
        break;
      case 'archived':
        filtered = filtered.filter(conv => conv.isArchived);
        break;
      default:
        filtered = filtered.filter(conv => !conv.isArchived);
        break;
    }
    
    // Apply search
    if (searchTerm) {
      filtered = filtered.filter(conv => {
        // For individual conversations, search in participant name
        if (!conv.isGroup) {
          return conv.participants[0].name.toLowerCase().includes(searchTerm.toLowerCase());
        }
        // For group conversations, search in group name
        return conv.name.toLowerCase().includes(searchTerm.toLowerCase());
      });
    }
    
    setFilteredConversations(filtered);
  }, [searchTerm, filter, conversations]);
  
  // Format date to relative time
  const formatRelativeTime = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInSeconds = Math.floor((now - date) / 1000);
    
    if (diffInSeconds < 60) {
      return t('community.justNow');
    } else if (diffInSeconds < 3600) {
      const minutes = Math.floor(diffInSeconds / 60);
      return t('community.minutesAgo', { count: minutes });
    } else if (diffInSeconds < 86400) {
      const hours = Math.floor(diffInSeconds / 3600);
      return t('community.hoursAgo', { count: hours });
    } else {
      const days = Math.floor(diffInSeconds / 86400);
      return t('community.daysAgo', { count: days });
    }
  };
  
  // Handle conversation actions
  const handleConversationAction = (action, conversationId) => {
    // In a real app, these would be API calls
    switch (action) {
      case 'star':
        setConversations(prev => 
          prev.map(conv => 
            conv.id === conversationId 
              ? { ...conv, isStarred: !conv.isStarred }
              : conv
          )
        );
        break;
      case 'archive':
        setConversations(prev => 
          prev.map(conv => 
            conv.id === conversationId 
              ? { ...conv, isArchived: true }
              : conv
          )
        );
        break;
      case 'unarchive':
        setConversations(prev => 
          prev.map(conv => 
            conv.id === conversationId 
              ? { ...conv, isArchived: false }
              : conv
          )
        );
        break;
      case 'delete':
        if (window.confirm(t('community.confirmDeleteConversation'))) {
          setConversations(prev => 
            prev.filter(conv => conv.id !== conversationId)
          );
        }
        break;
      default:
        break;
    }
  };
  
  return (
    <div className="message-list-container">
      <div className="message-list-header">
        <h2>{t('community.messages')}</h2>
        <Button variant="primary" as={Link} to="/community/messages/new">
          {t('community.newMessage')}
        </Button>
      </div>
      
      <div className="message-filters">
        <div className="search-box">
          <InputGroup>
            <InputGroup.Text>
              <FaSearch />
            </InputGroup.Text>
            <Form.Control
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
            {conversations.filter(conv => conv.unreadCount > 0).length > 0 && (
              <Badge bg="danger" className="ms-2">
                {conversations.reduce((total, conv) => total + conv.unreadCount, 0)}
              </Badge>
            )}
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
        {filteredConversations.length > 0 ? (
          filteredConversations.map(conversation => (
            <ListGroup.Item 
              key={conversation.id} 
              action 
              as={Link} 
              to={`/community/messages/${conversation.id}`}
              className={`conversation-item ${conversation.unreadCount > 0 ? 'unread' : ''} ${conversation.isStarred ? 'starred' : ''}`}
            >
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
                    <img src={conversation.participants[0].avatar} alt={conversation.participants[0].name} />
                    {conversation.participants[0].isOnline && (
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
                    {conversation.isGroup 
                      ? conversation.name 
                      : conversation.participants[0].name}
                  </h5>
                  <span className="conversation-time">
                    <FaRegClock className="time-icon" />
                    {formatRelativeTime(conversation.lastMessage.timestamp)}
                  </span>
                </div>
                
                <div className="conversation-message">
                  {conversation.lastMessage.senderId === 101 ? (
                    <span className="message-prefix">{t('community.you')}: </span>
                  ) : null}
                  {conversation.lastMessage.content}
                </div>
                
                <div className="conversation-footer">
                  {conversation.unreadCount > 0 && (
                    <Badge bg="primary" pill className="unread-badge">
                      {conversation.unreadCount}
                    </Badge>
                  )}
                  
                  <div className="conversation-actions" onClick={(e) => e.preventDefault()}>
                    <Button 
                      variant="link" 
                      size="sm" 
                      className="action-btn star-btn"
                      onClick={() => handleConversationAction('star', conversation.id)}
                      title={conversation.isStarred ? t('community.unstar') : t('community.star')}
                    >
                      {conversation.isStarred ? '★' : '☆'}
                    </Button>
                    
                    {conversation.isArchived ? (
                      <Button 
                        variant="link" 
                        size="sm" 
                        className="action-btn unarchive-btn"
                        onClick={() => handleConversationAction('unarchive', conversation.id)}
                        title={t('community.unarchive')}
                      >
                        <FaArchive />
                      </Button>
                    ) : (
                      <Button 
                        variant="link" 
                        size="sm" 
                        className="action-btn archive-btn"
                        onClick={() => handleConversationAction('archive', conversation.id)}
                        title={t('community.archive')}
                      >
                        <FaArchive />
                      </Button>
                    )}
                    
                    <Button 
                      variant="link" 
                      size="sm" 
                      className="action-btn delete-btn"
                      onClick={() => handleConversationAction('delete', conversation.id)}
                      title={t('community.delete')}
                    >
                      <FaTrash />
                    </Button>
                  </div>
                </div>
              </div>
            </ListGroup.Item>
          ))
        ) : (
          <div className="no-conversations">
            {filter === 'all' && searchTerm === '' ? (
              <p>{t('community.noConversations')}</p>
            ) : (
              <p>{t('community.noConversationsMatch')}</p>
            )}
          </div>
        )}
      </ListGroup>
    </div>
  );
};

export default MessageList;
