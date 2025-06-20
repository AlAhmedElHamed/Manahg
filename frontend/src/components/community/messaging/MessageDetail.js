import React, {useState, useEffect, useRef} from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Card, Button, Form, InputGroup, Dropdown } from 'react-bootstrap';
import { 
  FaArrowLeft, FaPaperPlane, FaPaperclip, FaSmile, FaEllipsisV, 
  FaArchive, FaStar, FaTrash, FaCircle, FaInfoCircle, FaVideo,
  FaPhone, FaImage, FaFile
} from 'react-icons/fa';
import axios from 'axios';
import './MessageDetail.css';

const MessageDetail = () => {
  const { t } = useTranslation('courses');
  const { conversationId } = useParams();
  const navigate = useNavigate();
  const [conversation, setConversation] = useState(null);
  const [currentUser, setCurrentUser] = useState(null);
  const [newMessage, setNewMessage] = useState('');
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const messagesEndRef = useRef(null);
  
  // Fetch user profile and conversation data
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [userResponse, conversationResponse] = await Promise.all([
          axios.get('/api/user/profile'),
          axios.get(`/api/community/messages/conversations/${conversationId}`)
        ]);
        
        setCurrentUser(userResponse.data);
        setConversation(conversationResponse.data);
        
        // Mark messages as read
        await axios.put(`/api/community/messages/conversations/${conversationId}/read`);
        
        setLoading(false);
      } catch (err) {
        console.error('Error fetching conversation data:', err);
        setError(err.message || 'Failed to load conversation');
        setLoading(false);
      }
    };
    
    fetchData();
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
  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (newMessage.trim() === '') return;
    
    try {
      const response = await axios.post(`/api/community/messages/conversations/${conversationId}/messages`, {
        content: newMessage
      });
      
      // Update conversation with new message
      setConversation(prev => ({
        ...prev,
        messages: [...prev.messages, response.data]
      }));
      
      setNewMessage('');
    } catch (err) {
      console.error('Error sending message:', err);
      setError(err.message || 'Failed to send message');
    }
  };
  
  // Handle conversation actions
  const handleConversationAction = async (action) => {
    try {
      switch(action) {
        case 'archive':
          await axios.put(`/api/community/messages/conversations/${conversationId}/archive`);
          navigate('/community/messages');
          break;
        case 'star':
          await axios.put(`/api/community/messages/conversations/${conversationId}/star`);
          setConversation(prev => ({
            ...prev,
            isStarred: !prev.isStarred
          }));
          break;
        case 'delete':
          if (window.confirm(t('community.confirmDeleteConversation'))) {
            await axios.delete(`/api/community/messages/conversations/${conversationId}`);
            navigate('/community/messages');
          }
          break;
        default:
          break;
      }
    } catch (err) {
      console.error(`Error performing action ${action}:`, err);
      setError(err.message || `Failed to perform action ${action}`);
    }
  };
  
  if (!conversation) {
    return <div className="loading">{t('community.loading')}</div>;
  }
  
  const messageGroups = groupMessagesByDate(conversation.messages);
  const otherParticipant = conversation.isGroup ? null : conversation.participants[0];
  
  if (loading) {
    return (
      <div className="message-detail-container loading-state">
        <div className="loading-spinner">Loading...</div>
      </div>
    );
  }
  
  if (error) {
    return (
      <div className="message-detail-container error-state">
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
  
  if (!conversation || !currentUser) {
    return (
      <div className="message-detail-container not-found">
        <div className="not-found-message">
          <h2>{t('community.conversationNotFound')}</h2>
          <Link to="/community/messages">{t('common:actions.backToMessages')}</Link>
        </div>
      </div>
    );
  }
  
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
                      
                      {message.attachments && message.attachments.length > 0 && (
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
        <Form onSubmit={handleSubmit}>
          <InputGroup>
            <Button variant="outline-secondary" className="attachment-button">
              <FaPaperclip />
            </Button>
            <Form.Control
              type="text"
              placeholder={t('community.typeMessage')}
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              disabled={isSubmitting}
            />
            <Button variant="outline-secondary" className="emoji-button">
              <FaSmile />
            </Button>
            <Button 
              type="submit" 
              variant="primary" 
              className="send-button"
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
