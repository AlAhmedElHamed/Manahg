import React, {useState, useEffect, useRef, useCallback} from 'react';
import { useTranslation } from 'react-i18next';
import communicationService from '../../../services/communicationService';
import './MessagingSystem.css';
 


const MessagingSystem = ({ instructorId }) => {
  const [conversations, setConversations] = useState([]);
  const [selectedConversation, setSelectedConversation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [filteredConversations, setFilteredConversations] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  
  
const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      
      // Fetch conversations from backend
      const conversationsData = await communicationService.getConversations(instructorId);
      
      // Sort conversations by last message time (newest first)
      const sortedConversations = (conversationsData.conversations || []).sort((a, b) => 
        new Date(b.lastMessageTime) - new Date(a.lastMessageTime)
      );
      
      setConversations(sortedConversations);
      setFilteredConversations(sortedConversations);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching messaging data:', error);
      setLoading(false);
    }
  }, [instructorId]);\n\nconst messagesEndRef = useRef(null);
  const { t } = useTranslation('courses');
  
  useEffect(() => {
    fetchData();
  }, [instructorId, fetchData]);
  
  useEffect(() => {
    if (selectedConversation) {
      scrollToBottom();
      
      // Mark conversation as read
      if (selectedConversation.unread) {
        const updatedConversations = conversations.map(conv => 
          conv.id === selectedConversation.id 
            ? { ...conv, unread: false } 
            : conv
        );
        
        setConversations(updatedConversations);
        setSelectedConversation({ ...selectedConversation, unread: false });
        
        // Update unread count
        const newUnreadCount = updatedConversations.filter(conv => conv.unread).length;
        setUnreadCount(newUnreadCount);
      }
    }
  }, [selectedConversation]);
  
  useEffect(() => {
    if (searchQuery.trim() === '') {
      setFilteredConversations(conversations);
    } else {
      const filtered = conversations.filter(conv => 
        conv.student.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        conv.messages.some(msg => 
          msg.content.toLowerCase().includes(searchQuery.toLowerCase())
        )
      );
      setFilteredConversations(filtered);
    }
  }, [searchQuery, conversations]);
  
  useEffect(() => {
    const count = conversations.filter(conv => conv.unread).length;
    setUnreadCount(count);
  }, [conversations]);
  
  
  
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };
  
  const handleSelectConversation = (conversation) => {
    setSelectedConversation(conversation);
  };
  
  const handleMessageChange = (e) => {
    setMessage(e.target.value);
  };
  
  const handleSendMessage = async (e) => {
    e.preventDefault();
    
    if (!message.trim() || !selectedConversation) return;
    
    try {
      const newMessage = await communicationService.sendMessage(
        instructorId,
        selectedConversation.id,
        message.trim()
      );
      
      const updatedMessages = [...selectedConversation.messages, newMessage];
      
      const updatedConversation = {
        ...selectedConversation,
        messages: updatedMessages,
        lastMessageTime: newMessage.timestamp
      };
      
      // Update conversations list
      const updatedConversations = conversations.map(conv => 
        conv.id === selectedConversation.id ? updatedConversation : conv
      );
      
      // Sort conversations by last message time (newest first)
      updatedConversations.sort((a, b) => 
        new Date(b.lastMessageTime) - new Date(a.lastMessageTime)
      );
      
      setConversations(updatedConversations);
      setSelectedConversation(updatedConversation);
      setMessage('');
      
      // Scroll to bottom after sending message
      setTimeout(scrollToBottom, 100);
    } catch (error) {
      console.error('Error sending message:', error);
      alert(t('instructor.messaging.sendError'));
    }
  };
  
  const handleSearchChange = (e) => {
    setSearchQuery(e.target.value);
  };
  
  const formatMessageTime = (timestamp) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };
  
  const formatConversationTime = (timestamp) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffDays = Math.floor((now - date) / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) {
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } else if (diffDays === 1) {
      return t('instructor.messaging.yesterday');
    } else if (diffDays < 7) {
      return date.toLocaleDateString(undefined, { weekday: 'short' });
    } else {
      return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
    }
  };
  
  const getLastMessage = (conversation) => {
    const lastMessage = conversation.messages[conversation.messages.length - 1];
    const isSender = lastMessage.sender === 'instructor';
    
    let preview = lastMessage.content;
    if (preview.length > 40) {
      preview = preview.substring(0, 40) + '...';
    }
    
    return {
      preview,
      isSender
    };
  };
  
  const renderConversationsList = () => {
    return (
      <div className="conversations-list">
        <div className="search-container">
          <input 
            type="text"
            className="search-input"
            placeholder={t('instructor.messaging.searchConversations')}
            value={searchQuery}
            onChange={handleSearchChange}
          />
          <i className="fas fa-search search-icon"></i>
        </div>
        
        {filteredConversations.length === 0 ? (
          <div className="empty-list-message">
            {searchQuery 
              ? t('instructor.messaging.noSearchResults') 
              : t('instructor.messaging.noConversations')}
          </div>
        ) : (
          filteredConversations.map(conversation => {
            const lastMessage = getLastMessage(conversation);
            
            return (
              <div 
                key={conversation.id} 
                className={`conversation-item ${selectedConversation?.id === conversation.id ? 'selected' : ''} ${conversation.unread ? 'unread' : ''}`}
                onClick={() => handleSelectConversation(conversation)}
              >
                <div className="conversation-avatar">
                  <img src={conversation.student.avatar} alt={conversation.student.name} />
                  {conversation.unread && <div className="unread-badge"></div>}
                </div>
                
                <div className="conversation-content">
                  <div className="conversation-header">
                    <div className="student-name">{conversation.student.name}</div>
                    <div className="conversation-time">{formatConversationTime(conversation.lastMessageTime)}</div>
                  </div>
                  
                  <div className="conversation-course">{conversation.student.course}</div>
                  
                  <div className="conversation-preview">
                    {lastMessage.isSender && <span className="sender-indicator">{t('instructor.messaging.you')}: </span>}
                    {lastMessage.preview}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    );
  };
  
  const renderConversationDetail = () => {
    if (!selectedConversation) {
      return (
        <div className="empty-state">
          <div className="empty-icon">💬</div>
          <h3>{t('instructor.messaging.selectConversation')}</h3>
          <p>{t('instructor.messaging.selectConversationDesc')}</p>
        </div>
      );
    }
    
    return (
      <div className="conversation-detail">
        <div className="detail-header">
          <div className="student-info">
            <img 
              src={selectedConversation.student.avatar} 
              alt={selectedConversation.student.name}
              className="student-avatar"
            />
            <div className="student-details">
              <div className="student-name">{selectedConversation.student.name}</div>
              <div className="student-course">{selectedConversation.student.course}</div>
            </div>
          </div>
          
          <div className="header-actions">
            <button className="action-btn">
              <i className="fas fa-phone"></i>
            </button>
            <button className="action-btn">
              <i className="fas fa-video"></i>
            </button>
            <button className="action-btn">
              <i className="fas fa-info-circle"></i>
            </button>
          </div>
        </div>
        
        <div className="messages-container">
          <div className="messages-list">
            {selectedConversation.messages.map(message => (
              <div 
                key={message.id} 
                className={`message-item ${message.sender === 'instructor' ? 'sent' : 'received'}`}
              >
                <div className="message-content">
                  {message.content.split('\n').map((line, index) => (
                    <div key={index} className="message-line">
                      {line || <br />}
                    </div>
                  ))}
                </div>
                <div className="message-time">{formatMessageTime(message.timestamp)}</div>
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>
        </div>
        
        <div className="message-input-container">
          <form onSubmit={handleSendMessage}>
            <div className="input-actions">
              <button type="button" className="action-btn">
                <i className="fas fa-paperclip"></i>
              </button>
              <button type="button" className="action-btn">
                <i className="fas fa-smile"></i>
              </button>
            </div>
            
            <input 
              type="text"
              className="message-input"
              placeholder={t('instructor.messaging.typeMessage')}
              value={message}
              onChange={handleMessageChange}
            />
            
            <button 
              type="submit" 
              className="send-btn"
              disabled={!message.trim()}
            >
              <i className="fas fa-paper-plane"></i>
            </button>
          </form>
        </div>
      </div>
    );
  };
  
  if (loading) {
    return (
      <div className="messaging-loading">
        <div className="loading-spinner"></div>
        <div className="loading-text">{t('instructor.messaging.loading')}</div>
      </div>
    );
  }
  
  return (
    <div className="messaging-system">
      <div className="messaging-header">
        <h3>
          {t('instructor.messaging.title')}
          {unreadCount > 0 && (
            <span className="unread-count">{unreadCount}</span>
          )}
        </h3>
      </div>
      
      <div className="messaging-grid">
        <div className="messaging-sidebar">
          {renderConversationsList()}
        </div>
        <div className="messaging-detail">
          {renderConversationDetail()}
        </div>
      </div>
    </div>
  );
};

export default MessagingSystem;

