import React, {useState, useEffect, useRef, useCallback} from 'react';
import { useTranslation } from 'react-i18next';
import './MessagingSystem.css';

const MessagingSystem = ({ instructorId }) => {
  const [conversations, setConversations] = useState([]);
  const [selectedConversation, setSelectedConversation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [filteredConversations, setFilteredConversations] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  
  
const fetchData = useCallback(async () => { {
    try {
      setLoading(true);
      
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 800));
      
      // Mock data
      const mockConversations = [
        {
          id: 'conv-1',
          student: {
            id: 'student-1',
            name: 'Alex Johnson',
            avatar: 'https://i.pravatar.cc/150?img=1',
            email: 'alex.johnson@example.com',
            course: 'React Fundamentals'
          },
          unread: true,
          lastMessageTime: '2025-05-22T14:30:00',
          messages: [
            {
              id: 'msg-1-1',
              sender: 'student',
              content: 'Hello, I have a question about the React hooks lecture.',
              timestamp: '2025-05-22T14:30:00'
            },
            {
              id: 'msg-1-2',
              sender: 'instructor',
              content: 'Hi Alex, what specifically about hooks are you having trouble with?',
              timestamp: '2025-05-22T14:35:00'
            },
            {
              id: 'msg-1-3',
              sender: 'student',
              content: 'I\'m confused about the useEffect dependency array. When should I include dependencies and when should I leave it empty?',
              timestamp: '2025-05-22T14:40:00'
            },
            {
              id: 'msg-1-4',
              sender: 'instructor',
              content: 'That\'s a great question. The dependency array tells React when to re-run the effect. If you leave it empty, the effect only runs once after the initial render. If you include variables, the effect will re-run whenever those variables change.',
              timestamp: '2025-05-22T14:45:00'
            },
            {
              id: 'msg-1-5',
              sender: 'student',
              content: 'That makes sense. So if I have a function that uses state variables, I should include those variables in the dependency array?',
              timestamp: '2025-05-22T14:50:00'
            }
          ]
        },
        {
          id: 'conv-2',
          student: {
            id: 'student-2',
            name: 'Sarah Williams',
            avatar: 'https://i.pravatar.cc/150?img=5',
            email: 'sarah.williams@example.com',
            course: 'Advanced JavaScript'
          },
          unread: false,
          lastMessageTime: '2025-05-21T16:15:00',
          messages: [
            {
              id: 'msg-2-1',
              sender: 'student',
              content: 'Hi, I\'m having trouble with the async/await assignment.',
              timestamp: '2025-05-21T15:30:00'
            },
            {
              id: 'msg-2-2',
              sender: 'instructor',
              content: 'Hello Sarah, what specific issue are you encountering?',
              timestamp: '2025-05-21T15:45:00'
            },
            {
              id: 'msg-2-3',
              sender: 'student',
              content: 'I\'m not sure how to handle errors properly with try/catch in an async function.',
              timestamp: '2025-05-21T16:00:00'
            },
            {
              id: 'msg-2-4',
              sender: 'instructor',
              content: 'I see. With async/await, you can use a regular try/catch block to handle errors. Let me show you an example:\n\nasync function fetchData() {\n  try {\n    const response = await fetch(url);\n    const data = await response.json();\n    return data;\n  } catch (error) {\n    console.error("Error fetching data:", error);\n    // Handle the error appropriately\n  }\n}',
              timestamp: '2025-05-21T16:15:00'
            }
          ]
        },
        {
          id: 'conv-3',
          student: {
            id: 'student-3',
            name: 'Michael Chen',
            avatar: 'https://i.pravatar.cc/150?img=3',
            email: 'michael.chen@example.com',
            course: 'Node.js Microservices'
          },
          unread: true,
          lastMessageTime: '2025-05-22T09:45:00',
          messages: [
            {
              id: 'msg-3-1',
              sender: 'student',
              content: 'Good morning! I\'m trying to deploy my microservice project but I\'m getting some errors.',
              timestamp: '2025-05-22T09:30:00'
            },
            {
              id: 'msg-3-2',
              sender: 'instructor',
              content: 'Good morning Michael. Can you share the error message you\'re seeing?',
              timestamp: '2025-05-22T09:35:00'
            },
            {
              id: 'msg-3-3',
              sender: 'student',
              content: 'I\'m getting "Error: ENOENT: no such file or directory, open \'./config/default.json\'" when trying to start the service.',
              timestamp: '2025-05-22T09:40:00'
            },
            {
              id: 'msg-3-4',
              sender: 'instructor',
              content: 'It looks like the application is trying to access a configuration file that doesn\'t exist or is in the wrong location. Make sure you have the config directory with the default.json file in the root of your project.',
              timestamp: '2025-05-22T09:45:00'
            }
          ]
        },
        {
          id: 'conv-4',
          student: {
            id: 'student-4',
            name: 'Emily Rodriguez',
            avatar: 'https://i.pravatar.cc/150?img=9',
            email: 'emily.rodriguez@example.com',
            course: 'Full Stack Development'
          },
          unread: false,
          lastMessageTime: '2025-05-20T13:20:00',
          messages: [
            {
              id: 'msg-4-1',
              sender: 'student',
              content: 'Hello, I\'m having issues with the MongoDB connection in the final project.',
              timestamp: '2025-05-20T13:00:00'
            },
            {
              id: 'msg-4-2',
              sender: 'instructor',
              content: 'Hi Emily, what issues are you experiencing?',
              timestamp: '2025-05-20T13:10:00'
            },
            {
              id: 'msg-4-3',
              sender: 'student',
              content: 'I keep getting a "MongoNetworkError: failed to connect to server" error when trying to connect.',
              timestamp: '2025-05-20T13:15:00'
            },
            {
              id: 'msg-4-4',
              sender: 'instructor',
              content: 'This usually happens when the MongoDB server isn\'t running or the connection string is incorrect. Make sure your MongoDB server is running and check your connection string. Also verify that there are no network restrictions blocking the connection.',
              timestamp: '2025-05-20T13:20:00'
            }
          ]
        }
      ];
      
      // Sort conversations by last message time (newest first)
      mockConversations.sort((a, b) => 
        new Date(b.lastMessageTime) - new Date(a.lastMessageTime)
      );
      
      setConversations(mockConversations);
      setFilteredConversations(mockConversations);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching messaging data:', error);
      setLoading(false);
    }
  }, []);\n\nconst messagesEndRef = useRef(null);
  const { t } = useTranslation();
  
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
  
  const handleSendMessage = (e) => {
    e.preventDefault();
    
    if (!message.trim() || !selectedConversation) return;
    
    const newMessage = {
      id: `msg-${selectedConversation.id}-${Date.now()}`,
      sender: 'instructor',
      content: message.trim(),
      timestamp: new Date().toISOString()
    };
    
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
