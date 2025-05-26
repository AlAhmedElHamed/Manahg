import React, {useState, useEffect, useRef, useCallback} from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Card, Button, Form, InputGroup, Dropdown } from 'react-bootstrap';
import { 
  FaArrowLeft, FaPaperPlane, FaPaperclip, FaSmile, FaEllipsisV, 
  FaArchive, FaStar, FaTrash, FaCircle, FaInfoCircle, FaVideo,
  FaPhone, FaImage, FaFile
} from 'react-icons/fa';
import './MessageDetail.css';

// Mock data for current user - in a real app, this would come from auth context
const currentUser = {
  id: 101,
  name: 'John Smith',
  avatar: 'https://picsum.photos/40'
};

// Mock data for conversation - in a real app, this would come from an API
const mockConversation = {
  id: 1,
  participants: [
    {
      id: 102,
      name: 'Sarah Johnson',
      avatar: 'https://picsum.photos/40',
      isOnline: true,
      lastSeen: '2025-05-11T14:30:00',
      role: 'Instructor'
    }
  ],
  messages: [
    {
      id: 1,
      senderId: 101, // Current user
      content: 'Hi Sarah, I had a question about the final project requirements.',
      timestamp: '2025-05-09T10:15:00',
      isRead: true,
      attachments: []
    },
    {
      id: 2,
      senderId: 102,
      content: 'Hi John, sure! What would you like to know?',
      timestamp: '2025-05-09T10:20:00',
      isRead: true,
      attachments: []
    },
    {
      id: 3,
      senderId: 101, // Current user
      content: 'I\'m not sure about the scope of the project. How extensive should it be?',
      timestamp: '2025-05-09T10:25:00',
      isRead: true,
      attachments: []
    },
    {
      id: 4,
      senderId: 102,
      content: 'The project should demonstrate your understanding of the key concepts we\'ve covered in the course. It doesn\'t need to be extremely complex, but it should implement the core features we\'ve discussed.',
      timestamp: '2025-05-09T10:35:00',
      isRead: true,
      attachments: []
    },
    {
      id: 5,
      senderId: 101, // Current user
      content: 'That makes sense. And what about the technologies we can use?',
      timestamp: '2025-05-09T10:40:00',
      isRead: true,
      attachments: []
    },
    {
      id: 6,
      senderId: 102,
      content: 'You can use any of the technologies we\'ve covered in the course. If you want to use something we haven\'t covered, that\'s fine too, but make sure you can explain your choices.',
      timestamp: '2025-05-09T11:00:00',
      isRead: true,
      attachments: []
    },
    {
      id: 7,
      senderId: 102,
      content: 'I\'ve attached the project guidelines document for your reference.',
      timestamp: '2025-05-09T11:05:00',
      isRead: true,
      attachments: [
        {
          id: 1,
          name: 'project_guidelines.pdf',
          size: '1.2 MB',
          url: '#'
        }
      ]
    },
    {
      id: 8,
      senderId: 101, // Current user
      content: 'Thank you! This is very helpful.',
      timestamp: '2025-05-09T11:15:00',
      isRead: true,
      attachments: []
    },
    {
      id: 9,
      senderId: 102,
      content: 'You\'re welcome! Let me know if you have any other questions.',
      timestamp: '2025-05-09T11:20:00',
      isRead: true,
      attachments: []
    },
    {
      id: 10,
      senderId: 101, // Current user
      content: 'Actually, I do have one more question. When is the deadline for the project?',
      timestamp: '2025-05-11T14:15:00',
      isRead: true,
      attachments: []
    },
    {
      id: 11,
      senderId: 102,
      content: 'The deadline is May 30th. You should have plenty of time to complete it.',
      timestamp: '2025-05-11T14:25:00',
      isRead: true,
      attachments: []
    },
    {
      id: 12,
      senderId: 102,
      content: 'Thanks for your help with the project!',
      timestamp: '2025-05-11T14:30:00',
      isRead: false,
      attachments: []
    }
  ],
  unreadCount: 1,
  isStarred: true,
  isArchived: false
};

// Mock data for group conversation
const mockGroupConversation = {
  id: 5,
  isGroup: true,
  name: 'Project Team Alpha',
  participants: [
    {
      id: 101, // Current user
      name: 'John Smith',
      avatar: 'https://picsum.photos/40',
      isOnline: true,
      role: 'Student'
    },
    {
      id: 102,
      name: 'Sarah Johnson',
      avatar: 'https://picsum.photos/40',
      isOnline: true,
      role: 'Instructor'
    },
    {
      id: 103,
      name: 'Michael Brown',
      avatar: 'https://picsum.photos/40',
      isOnline: false,
      role: 'Student'
    },
    {
      id: 104,
      name: 'David Wilson',
      avatar: 'https://picsum.photos/40',
      isOnline: true,
      role: 'Teaching Assistant'
    }
  ],
  messages: [
    {
      id: 1,
      senderId: 102,
      content: 'Welcome to the Project Team Alpha group! This is where we\'ll coordinate our work on the final project.',
      timestamp: '2025-05-08T09:00:00',
      isRead: true,
      attachments: []
    },
    {
      id: 2,
      senderId: 101, // Current user
      content: 'Thanks for setting this up, Sarah!',
      timestamp: '2025-05-08T09:15:00',
      isRead: true,
      attachments: []
    },
    {
      id: 3,
      senderId: 103,
      content: 'I\'m excited to work with all of you on this project!',
      timestamp: '2025-05-08T09:30:00',
      isRead: true,
      attachments: []
    },
    {
      id: 4,
      senderId: 104,
      content: 'I\'ve shared some resources that might be helpful for our project.',
      timestamp: '2025-05-08T10:00:00',
      isRead: true,
      attachments: [
        {
          id: 2,
          name: 'project_resources.zip',
          size: '5.7 MB',
          url: '#'
        }
      ]
    },
    {
      id: 5,
      senderId: 102,
      content: 'Let\'s schedule our first meeting to discuss the project scope and assign tasks.',
      timestamp: '2025-05-09T11:00:00',
      isRead: true,
      attachments: []
    },
    {
      id: 6,
      senderId: 101, // Current user
      content: 'I\'m available tomorrow afternoon or Friday morning.',
      timestamp: '2025-05-09T11:15:00',
      isRead: true,
      attachments: []
    },
    {
      id: 7,
      senderId: 103,
      content: 'Friday morning works best for me.',
      timestamp: '2025-05-09T11:30:00',
      isRead: true,
      attachments: []
    },
    {
      id: 8,
      senderId: 104,
      content: 'Friday morning works for me too.',
      timestamp: '2025-05-09T12:00:00',
      isRead: true,
      attachments: []
    },
    {
      id: 9,
      senderId: 102,
      content: 'Great! Let\'s meet on Friday at 10 AM. I\'ll send a calendar invite.',
      timestamp: '2025-05-09T13:00:00',
      isRead: true,
      attachments: []
    },
    {
      id: 10,
      senderId: 103,
      content: 'Let\'s meet tomorrow to discuss the project timeline.',
      timestamp: '2025-05-11T10:30:00',
      isRead: false,
      attachments: []
    }
  ],
  unreadCount: 2,
  isStarred: false,
  isArchived: false
};

const MessageDetail = () => {
  const { t } = useTranslation();
  const { conversationId } = useParams();
  const navigate = useNavigate();
  const [conversation, setConversation] = useState(null);
  const [newMessage, setNewMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const messagesEndRef = useRef(null);
  
  // Simulate API call to fetch conversation
  useEffect(() => {
    // In a real app, this would be an API call
    if (conversationId === '5') {
      setConversation(mockGroupConversation);
    } else {
      setConversation(mockConversation);
    }
    
    // Mark messages as read
    // In a real app, this would be an API call
  }, [conversationId]);
  
  // Scroll to bottom of messages
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [conversation]);
  
  // Format date for message groups
  const formatMessageDate = (dateString) => {
    const date = new Date(dateString);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    
    if (date.toDateString() === today.toDateString()) {
      return t('community.today');
    } else if (date.toDateString() === yesterday.toDateString()) {
      return t('community.yesterday');
    } else {
      return date.toLocaleDateString(undefined, { 
        weekday: 'long', 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
      });
    }
  };
  
  // Format time for messages
  const formatMessageTime = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString(undefined, { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };
  
  // Group messages by date
  const groupMessagesByDate = (messages) => {
    const groups = {};
    
    messages.forEach(message => {
      const date = formatMessageDate(message.timestamp);
      if (!groups[date]) {
        groups[date] = [];
      }
      groups[date].push(message);
    });
    
    return Object.entries(groups).map(([date, messages]) => ({
      date,
      messages
    }));
  };
  
  // Handle sending a new message
  const handleSendMessage = (e) => {
    e.preventDefault();
    
    if (!newMessage.trim()) {
      return;
    }
    
    setIsSubmitting(true);
    
    // In a real app, this would be an API call
    setTimeout(() => {
      const newMessageObj = {
        id: Date.now(),
        senderId: currentUser.id,
        content: newMessage,
        timestamp: new Date().toISOString(),
        isRead: true,
        attachments: []
      };
      
      setConversation(prev => ({
        ...prev,
        messages: [...prev.messages, newMessageObj],
        lastMessage: {
          content: newMessage,
          timestamp: new Date().toISOString(),
          isRead: true,
          senderId: currentUser.id
        }
      }));
      
      setNewMessage('');
      setIsSubmitting(false);
    }, 500);
  };
  
  // Handle conversation actions
  const handleConversationAction = (action) => {
    // In a real app, these would be API calls
    switch (action) {
      case 'star':
        setConversation(prev => ({ ...prev, isStarred: !prev.isStarred }));
        break;
      case 'archive':
        setConversation(prev => ({ ...prev, isArchived: true }));
        navigate('/community/messages');
        break;
      case 'delete':
        if (window.confirm(t('community.confirmDeleteConversation'))) {
          // Delete conversation
          navigate('/community/messages');
        }
        break;
      case 'info':
        // Show conversation info
        navigate(`/community/messages/${conversationId}/info`);
        break;
      default:
        break;
    }
  };
  
  if (!conversation) {
    return <div className="loading">{t('community.loading')}</div>;
  }
  
  const messageGroups = groupMessagesByDate(conversation.messages);
  const otherParticipant = conversation.isGroup ? null : conversation.participants[0];
  
  return (
    <div className="message-detail-container">
      <div className="message-detail-header">
        <div className="header-left">
          <Button 
            variant="link" 
            className="back-button"
            onClick={() => navigate('/community/messages')}
          >
            <FaArrowLeft />
          </Button>
          
          <div className="conversation-info">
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
            
            <div className="conversation-details">
              <h5 className="conversation-title">
                {conversation.isGroup ? conversation.name : otherParticipant.name}
              </h5>
              {conversation.isGroup ? (
                <p className="conversation-subtitle">
                  {t('community.groupMembers', { count: conversation.participants.length })}
                </p>
              ) : (
                <p className="conversation-subtitle">
                  {otherParticipant.isOnline 
                    ? t('community.online') 
                    : t('community.lastSeen', { time: formatMessageDate(otherParticipant.lastSeen) })}
                </p>
              )}
            </div>
          </div>
        </div>
        
        <div className="header-actions">
          {!conversation.isGroup && (
            <>
              <Button variant="outline-secondary" className="action-button">
                <FaPhone />
              </Button>
              <Button variant="outline-secondary" className="action-button">
                <FaVideo />
              </Button>
            </>
          )}
          
          <Dropdown>
            <Dropdown.Toggle variant="outline-secondary" id="conversation-actions-dropdown">
              <FaEllipsisV />
            </Dropdown.Toggle>
            <Dropdown.Menu>
              <Dropdown.Item onClick={() => handleConversationAction('star')}>
                <FaStar className="dropdown-icon" /> 
                {conversation.isStarred ? t('community.unstar') : t('community.star')}
              </Dropdown.Item>
              <Dropdown.Item onClick={() => handleConversationAction('archive')}>
                <FaArchive className="dropdown-icon" /> {t('community.archive')}
              </Dropdown.Item>
              <Dropdown.Item onClick={() => handleConversationAction('delete')}>
                <FaTrash className="dropdown-icon" /> {t('community.delete')}
              </Dropdown.Item>
              <Dropdown.Divider />
              <Dropdown.Item onClick={() => handleConversationAction('info')}>
                <FaInfoCircle className="dropdown-icon" /> {t('community.info')}
              </Dropdown.Item>
            </Dropdown.Menu>
          </Dropdown>
        </div>
      </div>
      
      <div className="message-detail-body">
        {messageGroups.map(group => (
          <div key={group.date} className="message-group">
            <div className="message-date">
              <span>{group.date}</span>
            </div>
            
            {group.messages.map(message => {
              const isCurrentUser = message.senderId === currentUser.id;
              const sender = conversation.isGroup && !isCurrentUser
                ? conversation.participants.find(p => p.id === message.senderId)
                : null;
              
              return (
                <div 
                  key={message.id} 
                  className={`message ${isCurrentUser ? 'outgoing' : 'incoming'}`}
                >
                  {conversation.isGroup && !isCurrentUser && (
                    <div className="message-sender-avatar">
                      <img src={sender.avatar} alt={sender.name} />
                    </div>
                  )}
                  
                  <div className="message-content">
                    {conversation.isGroup && !isCurrentUser && (
                      <div className="message-sender-name">
                        {sender.name}
                      </div>
                    )}
                    
                    <div className="message-bubble">
                      <div className="message-text">{message.content}</div>
                      
                      {message.attachments.length > 0 && (
                        <div className="message-attachments">
                          {message.attachments.map(attachment => (
                            <a 
                              key={attachment.id} 
                              href={attachment.url} 
                              className="attachment-link"
                              target="_blank" 
                              rel="noopener noreferrer"
                            >
                              <div className="attachment-icon">
                                {attachment.name.match(/\.(jpg|jpeg|png|gif)$/i) ? (
                                  <FaImage />
                                ) : (
                                  <FaFile />
                                )}
                              </div>
                              <div className="attachment-details">
                                <div className="attachment-name">{attachment.name}</div>
                                <div className="attachment-size">{attachment.size}</div>
                              </div>
                            </a>
                          ))}
                        </div>
                      )}
                      
                      <div className="message-time">
                        {formatMessageTime(message.timestamp)}
                        {isCurrentUser && (
                          <span className="message-status">
                            {message.isRead ? '✓✓' : '✓'}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>
      
      <div className="message-detail-footer">
        <Form onSubmit={handleSendMessage}>
          <InputGroup>
            <Button 
              variant="outline-secondary" 
              className="attachment-button"
            >
              <FaPaperclip />
            </Button>
            
            <Form.Control
              placeholder={t('community.typeMessage')}
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              disabled={isSubmitting}
            />
            
            <Button 
              variant="outline-secondary" 
              className="emoji-button"
            >
              <FaSmile />
            </Button>
            
            <Button 
              variant="primary" 
              type="submit"
              disabled={!newMessage.trim() || isSubmitting}
            >
              <FaPaperPlane />
            </Button>
          </InputGroup>
        </Form>
      </div>
    </div>
  );
};

export default MessageDetail;
