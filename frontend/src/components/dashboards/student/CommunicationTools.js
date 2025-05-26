import React, {useState, useEffect, useCallback} from 'react';
import { useTranslation } from 'react-i18next';
import './CommunicationTools.css';

const CommunicationTools = ({ studentId }) => {
  const [activeTab, setActiveTab] = useState('messages');
  const [messages, setMessages] = useState([]);
  const [discussions, setDiscussions] = useState([]);
  const [support, setSupport] = useState([]);
  const [selectedItem, setSelectedItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [newMessage, setNewMessage] = useState('');
  
  
const fetchCommunicationData = useCallback(async () => { {
    try {
      setLoading(true);
      
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 800));
      
      // Mock data for messages
      const mockMessages = [
        {
          id: 1,
          sender: {
            id: 101,
            name: 'Dr. Sarah Johnson',
            avatar: '/assets/images/avatars/instructor1.jpg',
            role: 'instructor'
          },
          subject: 'Feedback on your latest assignment',
          content: 'Hi there, I've reviewed your latest assignment submission and wanted to provide some feedback. Overall, great work! There are a few areas where you could improve...',
          timestamp: new Date(Date.now() - 3600000 * 2),
          read: true,
          course: 'Advanced React Patterns',
          attachments: []
        },
        {
          id: 2,
          sender: {
            id: 102,
            name: 'Michael Chen',
            avatar: '/assets/images/avatars/instructor2.jpg',
            role: 'instructor'
          },
          subject: 'Important course update',
          content: 'Hello students, I wanted to inform you about some important updates to our course schedule. Due to popular demand, I've added an extra live session next week covering advanced topics...',
          timestamp: new Date(Date.now() - 3600000 * 24),
          read: false,
          course: 'Node.js Microservices',
          attachments: [
            { name: 'updated_schedule.pdf', size: '245 KB', type: 'pdf' }
          ]
        },
        {
          id: 3,
          sender: {
            id: 103,
            name: 'CourseFunnels Support',
            avatar: '/assets/images/avatars/support.jpg',
            role: 'support'
          },
          subject: 'Response to your inquiry',
          content: 'Thank you for contacting CourseFunnels support. Regarding your question about certificate generation, you can download your course completion certificate once you've completed all required modules...',
          timestamp: new Date(Date.now() - 3600000 * 48),
          read: true,
          course: null,
          attachments: []
        }
      ];
      
      // Mock data for discussion forums
      const mockDiscussions = [
        {
          id: 1,
          title: 'Week 3 Discussion: Component Architecture',
          course: 'Advanced React Patterns',
          lastActivity: new Date(Date.now() - 3600000 * 5),
          unreadPosts: 3,
          totalPosts: 28,
          participants: 12,
          posts: [
            {
              id: 101,
              author: {
                id: 201,
                name: 'Emily Rodriguez',
                avatar: '/assets/images/avatars/student1.jpg',
                role: 'student'
              },
              content: 'I'm struggling to understand when to use compound components vs render props. Can someone explain the key differences and use cases?',
              timestamp: new Date(Date.now() - 3600000 * 48),
              likes: 5,
              replies: 8
            },
            {
              id: 102,
              author: {
                id: 101,
                name: 'Dr. Sarah Johnson',
                avatar: '/assets/images/avatars/instructor1.jpg',
                role: 'instructor'
              },
              content: 'Great question Emily! Compound components are useful when you have a set of components that work together and share implicit state. Render props, on the other hand, provide more flexibility by allowing you to control exactly what gets rendered...',
              timestamp: new Date(Date.now() - 3600000 * 36),
              likes: 12,
              replies: 3
            }
          ]
        },
        {
          id: 2,
          title: 'Project Showcase: Share Your Microservices Architecture',
          course: 'Node.js Microservices',
          lastActivity: new Date(Date.now() - 3600000 * 12),
          unreadPosts: 5,
          totalPosts: 42,
          participants: 18,
          posts: [
            {
              id: 201,
              author: {
                id: 202,
                name: 'David Wilson',
                avatar: '/assets/images/avatars/student2.jpg',
                role: 'student'
              },
              content: 'I've implemented a microservices architecture for my e-commerce project using Node.js, Express, and MongoDB. Here's how I structured the services...',
              timestamp: new Date(Date.now() - 3600000 * 72),
              likes: 15,
              replies: 10
            }
          ]
        }
      ];
      
      // Mock data for support tickets
      const mockSupport = [
        {
          id: 1,
          subject: 'Technical issue with video playback',
          status: 'open',
          priority: 'medium',
          createdAt: new Date(Date.now() - 3600000 * 24),
          updatedAt: new Date(Date.now() - 3600000 * 12),
          category: 'technical',
          messages: [
            {
              id: 301,
              sender: {
                id: 301,
                name: 'You',
                avatar: '/assets/images/avatars/you.jpg',
                role: 'student'
              },
              content: 'I'm experiencing issues with video playback in the Advanced React Patterns course. Videos keep buffering every few seconds even though my internet connection is stable.',
              timestamp: new Date(Date.now() - 3600000 * 24),
              attachments: [
                { name: 'error_screenshot.png', size: '1.2 MB', type: 'image' }
              ]
            },
            {
              id: 302,
              sender: {
                id: 103,
                name: 'CourseFunnels Support',
                avatar: '/assets/images/avatars/support.jpg',
                role: 'support'
              },
              content: 'Thank you for reporting this issue. Could you please provide more details about your browser and operating system? Also, have you tried clearing your browser cache?',
              timestamp: new Date(Date.now() - 3600000 * 12),
              attachments: []
            }
          ]
        },
        {
          id: 2,
          subject: 'Request for course extension',
          status: 'closed',
          priority: 'low',
          createdAt: new Date(Date.now() - 3600000 * 168),
          updatedAt: new Date(Date.now() - 3600000 * 144),
          category: 'administrative',
          messages: [
            {
              id: 401,
              sender: {
                id: 301,
                name: 'You',
                avatar: '/assets/images/avatars/you.jpg',
                role: 'student'
              },
              content: 'Due to unexpected work commitments, I'm unable to complete the Node.js Microservices course within the allotted time. Would it be possible to get a 2-week extension?',
              timestamp: new Date(Date.now() - 3600000 * 168),
              attachments: []
            },
            {
              id: 402,
              sender: {
                id: 103,
                name: 'CourseFunnels Support',
                avatar: '/assets/images/avatars/support.jpg',
                role: 'support'
              },
              content: 'We've reviewed your request and have granted a 2-week extension for the Node.js Microservices course. The new completion deadline is now reflected in your course dashboard.',
              timestamp: new Date(Date.now() - 3600000 * 144),
              attachments: []
            }
          ]
        }
      ];
      
      setMessages(mockMessages);
      setDiscussions(mockDiscussions);
      setSupport(mockSupport);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching communication data:', error);
      setLoading(false);
    }
  }, []);\n\nconst { t } = useTranslation();
  
  useEffect(() => {
    fetchCommunicationData();
  }, [studentId, fetchCommunicationData]);
  
  
  
  const handleTabChange = (tab) => {
    setActiveTab(tab);
    setSelectedItem(null);
  };
  
  const handleItemSelect = (item) => {
    setSelectedItem(item);
    
    // Mark message as read if it's unread
    if (activeTab === 'messages' && !item.read) {
      const updatedMessages = messages.map(msg => 
        msg.id === item.id ? { ...msg, read: true } : msg
      );
      setMessages(updatedMessages);
    }
  };
  
  const formatDate = (date) => {
    const now = new Date();
    const diff = now - date;
    
    // Less than 24 hours
    if (diff < 86400000) {
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    }
    
    // Less than 7 days
    if (diff < 604800000) {
      const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
      return days[date.getDay()];
    }
    
    // Otherwise show full date
    return date.toLocaleDateString();
  };
  
  const handleSendMessage = () => {
    if (!newMessage.trim() || !selectedItem) return;
    
    if (activeTab === 'messages') {
      // Add reply to message thread
      const updatedMessages = messages.map(msg => 
        msg.id === selectedItem.id 
          ? { 
              ...msg, 
              replies: [...(msg.replies || []), {
                id: Date.now(),
                sender: {
                  id: 301,
                  name: 'You',
                  avatar: '/assets/images/avatars/you.jpg',
                  role: 'student'
                },
                content: newMessage,
                timestamp: new Date(),
                attachments: []
              }]
            } 
          : msg
      );
      setMessages(updatedMessages);
    } else if (activeTab === 'support') {
      // Add reply to support ticket
      const updatedSupport = support.map(ticket => 
        ticket.id === selectedItem.id 
          ? { 
              ...ticket, 
              messages: [...ticket.messages, {
                id: Date.now(),
                sender: {
                  id: 301,
                  name: 'You',
                  avatar: '/assets/images/avatars/you.jpg',
                  role: 'student'
                },
                content: newMessage,
                timestamp: new Date(),
                attachments: []
              }],
              updatedAt: new Date()
            } 
          : ticket
      );
      setSupport(updatedSupport);
    } else if (activeTab === 'discussions') {
      // Add post to discussion
      const updatedDiscussions = discussions.map(discussion => 
        discussion.id === selectedItem.id 
          ? { 
              ...discussion, 
              posts: [...discussion.posts, {
                id: Date.now(),
                author: {
                  id: 301,
                  name: 'You',
                  avatar: '/assets/images/avatars/you.jpg',
                  role: 'student'
                },
                content: newMessage,
                timestamp: new Date(),
                likes: 0,
                replies: 0
              }],
              totalPosts: discussion.totalPosts + 1,
              lastActivity: new Date()
            } 
          : discussion
      );
      setDiscussions(updatedDiscussions);
    }
    
    setNewMessage('');
  };
  
  const renderMessagesList = () => {
    return (
      <div className="messages-list">
        {messages.map(message => (
          <div 
            key={message.id} 
            className={`message-item ${!message.read ? 'unread' : ''} ${selectedItem?.id === message.id ? 'selected' : ''}`}
            onClick={() => handleItemSelect(message)}
          >
            <div className="message-avatar">
              <img src={message.sender.avatar} alt={message.sender.name} />
              {message.sender.role === 'instructor' && <div className="avatar-badge instructor">I</div>}
              {message.sender.role === 'support' && <div className="avatar-badge support">S</div>}
            </div>
            <div className="message-content">
              <div className="message-header">
                <div className="message-sender">{message.sender.name}</div>
                <div className="message-time">{formatDate(message.timestamp)}</div>
              </div>
              <div className="message-subject">{message.subject}</div>
              <div className="message-preview">{message.content.substring(0, 60)}...</div>
              {message.course && <div className="message-course">{message.course}</div>}
              {message.attachments.length > 0 && (
                <div className="message-attachments">
                  <i className="fas fa-paperclip"></i> {message.attachments.length}
                </div>
              )}
            </div>
            {!message.read && <div className="unread-indicator"></div>}
          </div>
        ))}
      </div>
    );
  };
  
  const renderDiscussionsList = () => {
    return (
      <div className="discussions-list">
        {discussions.map(discussion => (
          <div 
            key={discussion.id} 
            className={`discussion-item ${discussion.unreadPosts > 0 ? 'unread' : ''} ${selectedItem?.id === discussion.id ? 'selected' : ''}`}
            onClick={() => handleItemSelect(discussion)}
          >
            <div className="discussion-content">
              <div className="discussion-header">
                <div className="discussion-title">{discussion.title}</div>
                <div className="discussion-time">{formatDate(discussion.lastActivity)}</div>
              </div>
              <div className="discussion-course">{discussion.course}</div>
              <div className="discussion-stats">
                <span className="discussion-posts">
                  <i className="fas fa-comment"></i> {discussion.totalPosts} posts
                </span>
                <span className="discussion-participants">
                  <i className="fas fa-users"></i> {discussion.participants} participants
                </span>
              </div>
            </div>
            {discussion.unreadPosts > 0 && (
              <div className="unread-badge">{discussion.unreadPosts}</div>
            )}
          </div>
        ))}
      </div>
    );
  };
  
  const renderSupportList = () => {
    return (
      <div className="support-list">
        {support.map(ticket => (
          <div 
            key={ticket.id} 
            className={`support-item ${ticket.status === 'open' ? 'open' : ''} ${selectedItem?.id === ticket.id ? 'selected' : ''}`}
            onClick={() => handleItemSelect(ticket)}
          >
            <div className="support-content">
              <div className="support-header">
                <div className="support-subject">{ticket.subject}</div>
                <div className="support-time">{formatDate(ticket.updatedAt)}</div>
              </div>
              <div className="support-meta">
                <span className={`support-status status-${ticket.status}`}>
                  {ticket.status}
                </span>
                <span className={`support-priority priority-${ticket.priority}`}>
                  {ticket.priority} priority
                </span>
                <span className="support-category">
                  {ticket.category}
                </span>
              </div>
              <div className="support-preview">
                {ticket.messages[ticket.messages.length - 1].content.substring(0, 60)}...
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  };
  
  const renderMessageDetail = () => {
    if (!selectedItem) {
      return (
        <div className="empty-state">
          <div className="empty-icon">💬</div>
          <h3>{t('student.communication.selectMessage')}</h3>
          <p>{t('student.communication.selectMessageDesc')}</p>
        </div>
      );
    }
    
    return (
      <div className="message-detail">
        <div className="detail-header">
          <div className="detail-subject">{selectedItem.subject}</div>
          {selectedItem.course && (
            <div className="detail-course">{selectedItem.course}</div>
          )}
        </div>
        
        <div className="message-thread">
          <div className="thread-message">
            <div className="thread-avatar">
              <img src={selectedItem.sender.avatar} alt={selectedItem.sender.name} />
            </div>
            <div className="thread-content">
              <div className="thread-header">
                <div className="thread-sender">{selectedItem.sender.name}</div>
                <div className="thread-time">{selectedItem.timestamp.toLocaleString()}</div>
              </div>
              <div className="thread-body">{selectedItem.content}</div>
              {selectedItem.attachments.length > 0 && (
                <div className="thread-attachments">
                  {selectedItem.attachments.map((attachment, index) => (
                    <div key={index} className="attachment-item">
                      <i className={`fas fa-file-${attachment.type}`}></i>
                      <span className="attachment-name">{attachment.name}</span>
                      <span className="attachment-size">{attachment.size}</span>
                      <button className="attachment-download">
                        <i className="fas fa-download"></i>
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
          
          {selectedItem.replies && selectedItem.replies.map(reply => (
            <div key={reply.id} className="thread-message">
              <div className="thread-avatar">
                <img src={reply.sender.avatar} alt={reply.sender.name} />
              </div>
              <div className="thread-content">
                <div className="thread-header">
                  <div className="thread-sender">{reply.sender.name}</div>
                  <div className="thread-time">{reply.timestamp.toLocaleString()}</div>
                </div>
                <div className="thread-body">{reply.content}</div>
                {reply.attachments.length > 0 && (
                  <div className="thread-attachments">
                    {reply.attachments.map((attachment, index) => (
                      <div key={index} className="attachment-item">
                        <i className={`fas fa-file-${attachment.type}`}></i>
                        <span className="attachment-name">{attachment.name}</span>
                        <span className="attachment-size">{attachment.size}</span>
                        <button className="attachment-download">
                          <i className="fas fa-download"></i>
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
        
        <div className="reply-composer">
          <textarea 
            className="reply-input" 
            placeholder={t('student.communication.typeReply')}
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
          ></textarea>
          <div className="composer-actions">
            <button className="attach-btn">
              <i className="fas fa-paperclip"></i> {t('student.communication.attach')}
            </button>
            <button 
              className="send-btn"
              onClick={handleSendMessage}
              disabled={!newMessage.trim()}
            >
              <i className="fas fa-paper-plane"></i> {t('student.communication.send')}
            </button>
          </div>
        </div>
      </div>
    );
  };
  
  const renderDiscussionDetail = () => {
    if (!selectedItem) {
      return (
        <div className="empty-state">
          <div className="empty-icon">🗣️</div>
          <h3>{t('student.communication.selectDiscussion')}</h3>
          <p>{t('student.communication.selectDiscussionDesc')}</p>
        </div>
      );
    }
    
    return (
      <div className="discussion-detail">
        <div className="detail-header">
          <div className="detail-title">{selectedItem.title}</div>
          <div className="detail-course">{selectedItem.course}</div>
          <div className="detail-stats">
            <span className="detail-posts">
              <i className="fas fa-comment"></i> {selectedItem.totalPosts} posts
            </span>
            <span className="detail-participants">
              <i className="fas fa-users"></i> {selectedItem.participants} participants
            </span>
          </div>
        </div>
        
        <div className="discussion-posts">
          {selectedItem.posts.map(post => (
            <div key={post.id} className="discussion-post">
              <div className="post-avatar">
                <img src={post.author.avatar} alt={post.author.name} />
                {post.author.role === 'instructor' && <div className="avatar-badge instructor">I</div>}
              </div>
              <div className="post-content">
                <div className="post-header">
                  <div className="post-author">{post.author.name}</div>
                  <div className="post-time">{post.timestamp.toLocaleString()}</div>
                </div>
                <div className="post-body">{post.content}</div>
                <div className="post-actions">
                  <button className="post-like">
                    <i className="fas fa-thumbs-up"></i> {post.likes}
                  </button>
                  <button className="post-reply">
                    <i className="fas fa-reply"></i> {t('student.communication.reply')}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
        
        <div className="reply-composer">
          <textarea 
            className="reply-input" 
            placeholder={t('student.communication.joinDiscussion')}
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
          ></textarea>
          <div className="composer-actions">
            <button className="attach-btn">
              <i className="fas fa-paperclip"></i> {t('student.communication.attach')}
            </button>
            <button 
              className="send-btn"
              onClick={handleSendMessage}
              disabled={!newMessage.trim()}
            >
              <i className="fas fa-paper-plane"></i> {t('student.communication.post')}
            </button>
          </div>
        </div>
      </div>
    );
  };
  
  const renderSupportDetail = () => {
    if (!selectedItem) {
      return (
        <div className="empty-state">
          <div className="empty-icon">🎫</div>
          <h3>{t('student.communication.selectTicket')}</h3>
          <p>{t('student.communication.selectTicketDesc')}</p>
        </div>
      );
    }
    
    return (
      <div className="support-detail">
        <div className="detail-header">
          <div className="detail-subject">{selectedItem.subject}</div>
          <div className="ticket-meta">
            <span className={`ticket-status status-${selectedItem.status}`}>
              {selectedItem.status}
            </span>
            <span className={`ticket-priority priority-${selectedItem.priority}`}>
              {selectedItem.priority} priority
            </span>
            <span className="ticket-category">
              {selectedItem.category}
            </span>
            <span className="ticket-id">
              ID: #{selectedItem.id}
            </span>
          </div>
        </div>
        
        <div className="ticket-messages">
          {selectedItem.messages.map(message => (
            <div key={message.id} className={`ticket-message ${message.sender.role === 'student' ? 'user-message' : ''}`}>
              <div className="message-avatar">
                <img src={message.sender.avatar} alt={message.sender.name} />
              </div>
              <div className="message-content">
                <div className="message-header">
                  <div className="message-sender">{message.sender.name}</div>
                  <div className="message-time">{message.timestamp.toLocaleString()}</div>
                </div>
                <div className="message-body">{message.content}</div>
                {message.attachments.length > 0 && (
                  <div className="message-attachments">
                    {message.attachments.map((attachment, index) => (
                      <div key={index} className="attachment-item">
                        <i className={`fas fa-file-${attachment.type}`}></i>
                        <span className="attachment-name">{attachment.name}</span>
                        <span className="attachment-size">{attachment.size}</span>
                        <button className="attachment-download">
                          <i className="fas fa-download"></i>
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
        
        {selectedItem.status === 'open' ? (
          <div className="reply-composer">
            <textarea 
              className="reply-input" 
              placeholder={t('student.communication.typeReply')}
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
            ></textarea>
            <div className="composer-actions">
              <button className="attach-btn">
                <i className="fas fa-paperclip"></i> {t('student.communication.attach')}
              </button>
              <button 
                className="send-btn"
                onClick={handleSendMessage}
                disabled={!newMessage.trim()}
              >
                <i className="fas fa-paper-plane"></i> {t('student.communication.send')}
              </button>
            </div>
          </div>
        ) : (
          <div className="ticket-closed-message">
            <i className="fas fa-lock"></i>
            <span>{t('student.communication.ticketClosed')}</span>
            <button className="reopen-btn">
              {t('student.communication.reopenTicket')}
            </button>
          </div>
        )}
      </div>
    );
  };
  
  const renderNewMessageButton = () => {
    let buttonText = '';
    
    switch (activeTab) {
      case 'messages':
        buttonText = t('student.communication.newMessage');
        break;
      case 'discussions':
        buttonText = t('student.communication.newDiscussion');
        break;
      case 'support':
        buttonText = t('student.communication.newTicket');
        break;
      default:
        buttonText = t('student.communication.newMessage');
    }
    
    return (
      <button className="new-item-btn">
        <i className="fas fa-plus"></i> {buttonText}
      </button>
    );
  };
  
  if (loading) {
    return (
      <div className="communication-loading">
        <div className="loading-spinner"></div>
        <div className="loading-text">{t('student.communication.loading')}</div>
      </div>
    );
  }
  
  return (
    <div className="communication-tools">
      <div className="communication-header">
        <h2>{t('student.communication.title')}</h2>
        {renderNewMessageButton()}
      </div>
      
      <div className="communication-tabs">
        <button 
          className={`tab-btn ${activeTab === 'messages' ? 'active' : ''}`}
          onClick={() => handleTabChange('messages')}
        >
          <i className="fas fa-envelope"></i> {t('student.communication.messages')}
          <span className="tab-badge">
            {messages.filter(msg => !msg.read).length}
          </span>
        </button>
        <button 
          className={`tab-btn ${activeTab === 'discussions' ? 'active' : ''}`}
          onClick={() => handleTabChange('discussions')}
        >
          <i className="fas fa-comments"></i> {t('student.communication.discussions')}
          <span className="tab-badge">
            {discussions.reduce((acc, curr) => acc + curr.unreadPosts, 0)}
          </span>
        </button>
        <button 
          className={`tab-btn ${activeTab === 'support' ? 'active' : ''}`}
          onClick={() => handleTabChange('support')}
        >
          <i className="fas fa-headset"></i> {t('student.communication.support')}
          <span className="tab-badge">
            {support.filter(ticket => ticket.status === 'open').length}
          </span>
        </button>
      </div>
      
      <div className="communication-content">
        <div className="communication-sidebar">
          <div className="sidebar-search">
            <input 
              type="text" 
              placeholder={t('student.communication.search')} 
              className="search-input"
            />
            <button className="search-btn">
              <i className="fas fa-search"></i>
            </button>
          </div>
          
          {activeTab === 'messages' && renderMessagesList()}
          {activeTab === 'discussions' && renderDiscussionsList()}
          {activeTab === 'support' && renderSupportList()}
        </div>
        
        <div className="communication-detail">
          {activeTab === 'messages' && renderMessageDetail()}
          {activeTab === 'discussions' && renderDiscussionDetail()}
          {activeTab === 'support' && renderSupportDetail()}
        </div>
      </div>
    </div>
  );
};

export default CommunicationTools;
