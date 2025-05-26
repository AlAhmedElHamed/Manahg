import React, {useState, useCallback} from 'react';
import { useParams, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import './QuestionDetail.css';

const QuestionDetail = () => {
  const { t } = useTranslation();
  const { questionId } = useParams();
  const [newAnswerContent, setNewAnswerContent] = useState('');
  const [showCommentForm, setShowCommentForm] = useState(false);
  const [newCommentContent, setNewCommentContent] = useState('');
  const [activeCommentId, setActiveCommentId] = useState(null);

  // Mock data for a specific question
  const mockQuestionDetails = {
    id: 1,
    title: 'How do I implement authentication in a React application?',
    content: `<p>I'm building a React application and need to implement user authentication. What are the best practices for this?</p>
    <p>I've looked into several options:</p>
    <ul>
      <li>JWT-based authentication</li>
      <li>OAuth with third-party providers</li>
      <li>Firebase Authentication</li>
    </ul>
    <p>Has anyone implemented these approaches? What are the pros and cons of each? Any code examples would be greatly appreciated.</p>`,
    author: {
      id: 101,
      name: 'John Doe',
      avatar: 'https://picsum.photos/50',
      role: 'Student',
      joinDate: '2025-01-15T10:00:00',
      reputation: 450
    },
    course: {
      id: 1,
      title: 'Advanced React Development'
    },
    createdAt: '2025-05-10T14:30:00',
    updatedAt: '2025-05-10T16:45:00',
    status: 'answered',
    answerCount: 3,
    viewCount: 45,
    upvotes: 12,
    isFollowing: true,
    hasUpvoted: false,
    tags: ['react', 'authentication', 'security'],
    answers: [
      {
        id: 201,
        content: `<p>JWT-based authentication is a solid choice for React applications. Here's a basic implementation:</p>
        <pre><code>
// Authentication service
const login = async (credentials) => {
  const response = await fetch('/api/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(credentials)
  });
  
  if (!response.ok) throw new Error('Login failed');
  
  const data = await response.json();
  localStorage.setItem('token', data.token);
  return data.user;
};

// Protected route component
const PrivateRoute = ({ children }) => {
  const token = localStorage.getItem('token');
  
  if (!token) {
    return <Navigate to="/login" />;
  }
  
  return children;
};
        </code></pre>
        <p>The main advantages of JWT are:</p>
        <ul>
          <li>Stateless authentication (no need to store session data on the server)</li>
          <li>Works well with microservices architecture</li>
          <li>Can include user data in the token payload</li>
        </ul>
        <p>The main disadvantages:</p>
        <ul>
          <li>Tokens can't be invalidated before they expire</li>
          <li>Need to handle token refresh</li>
          <li>Security concerns if not implemented properly</li>
        </ul>`,
        author: {
          id: 102,
          name: 'Sarah Johnson',
          avatar: 'https://picsum.photos/50',
          role: 'Instructor',
          joinDate: '2024-05-20T10:00:00',
          reputation: 1250
        },
        createdAt: '2025-05-10T15:15:00',
        updatedAt: null,
        isAccepted: true,
        upvotes: 18,
        hasUpvoted: true,
        comments: [
          {
            id: 301,
            content: 'Great explanation! Do you have any recommendations for JWT libraries?',
            author: {
              id: 103,
              name: 'Michael Chen',
              avatar: 'https://picsum.photos/40'
            },
            createdAt: '2025-05-10T16:30:00'
          },
          {
            id: 302,
            content: 'I recommend jsonwebtoken for Node.js and jwt-decode for the frontend.',
            author: {
              id: 102,
              name: 'Sarah Johnson',
              avatar: 'https://picsum.photos/40'
            },
            createdAt: '2025-05-10T17:15:00'
          }
        ]
      },
      {
        id: 202,
        content: `<p>Firebase Authentication is a great option if you want to get up and running quickly. It handles a lot of the complexity for you:</p>
        <pre><code>
// Initialize Firebase
import { initializeApp } from 'firebase/app';
import { 
  getAuth, 
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut
} from 'firebase/auth';

const firebaseConfig = {
  // Your Firebase config
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

// Sign in
const signIn = async (email, password) => {
  try {
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    return userCredential.user;
  } catch (error) {
    console.error('Error signing in:', error);
    throw error;
  }
};

// Sign up
const signUp = async (email, password) => {
  try {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    return userCredential.user;
  } catch (error) {
    console.error('Error signing up:', error);
    throw error;
  }
};

// Sign out
const logOut = async () => {
  try {
    await signOut(auth);
  } catch (error) {
    console.error('Error signing out:', error);
    throw error;
  }
};
        </code></pre>
        <p>The main advantages of Firebase Authentication:</p>
        <ul>
          <li>Easy to implement</li>
          <li>Supports multiple authentication methods (email/password, Google, Facebook, etc.)</li>
          <li>Handles security best practices for you</li>
          <li>Integrates well with other Firebase services</li>
        </ul>
        <p>The main disadvantages:</p>
        <ul>
          <li>Vendor lock-in to the Firebase ecosystem</li>
          <li>Less control over the authentication flow</li>
          <li>Can get expensive as your app scales</li>
        </ul>`,
        author: {
          id: 104,
          name: 'Emily Rodriguez',
          avatar: 'https://picsum.photos/50',
          role: 'Teaching Assistant',
          joinDate: '2024-08-10T10:00:00',
          reputation: 820
        },
        createdAt: '2025-05-10T18:45:00',
        updatedAt: null,
        isAccepted: false,
        upvotes: 9,
        hasUpvoted: false,
        comments: []
      },
      {
        id: 203,
        content: `<p>OAuth with third-party providers is a good option if you want to leverage existing authentication systems:</p>
        <p>For React, you can use libraries like react-oauth/google for Google authentication:</p>
        <pre><code>
import { GoogleOAuthProvider, GoogleLogin } from '@react-oauth/google';

const App = () => {
  return (
    <GoogleOAuthProvider clientId="YOUR_CLIENT_ID">
      <div>
        <h1>Login with Google</h1>
        <GoogleLogin
          onSuccess={(credentialResponse) => {
            console.log(credentialResponse);
            // Send the token to your backend
          }}
          onError={() => {
            console.log('Login Failed');
          }}
        />
      </div>
    </GoogleOAuthProvider>
  );
};
        </code></pre>
        <p>The main advantages of OAuth:</p>
        <ul>
          <li>Users don't need to create a new account</li>
          <li>Security is handled by established providers</li>
          <li>Can access additional user data from the provider (with permission)</li>
        </ul>
        <p>The main disadvantages:</p>
        <ul>
          <li>Dependency on third-party services</li>
          <li>Need to implement fallback authentication methods</li>
          <li>Complex to set up properly</li>
        </ul>`,
        author: {
          id: 105,
          name: 'David Kim',
          avatar: 'https://picsum.photos/50',
          role: 'Student',
          joinDate: '2024-11-05T10:00:00',
          reputation: 320
        },
        createdAt: '2025-05-11T09:30:00',
        updatedAt: null,
        isAccepted: false,
        upvotes: 5,
        hasUpvoted: false,
        comments: []
      }
    ]
  };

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

  const handleSubmitAnswer = (e) => {
    e.preventDefault();
    if (newAnswerContent.trim() === '') return;
    
    // Here you would normally send the answer to the server
    alert('Answer submitted: ' + newAnswerContent);
    setNewAnswerContent('');
  };

  const handleSubmitComment = (e) => {
    e.preventDefault();
    if (newCommentContent.trim() === '') return;
    
    // Here you would normally send the comment to the server
    alert(`Comment submitted for answer ${activeCommentId}: ${newCommentContent}`);
    setNewCommentContent('');
    setShowCommentForm(false);
    setActiveCommentId(null);
  };

  const toggleCommentForm = (answerId) => {
    if (activeCommentId === answerId) {
      setShowCommentForm(false);
      setActiveCommentId(null);
    } else {
      setShowCommentForm(true);
      setActiveCommentId(answerId);
      setNewCommentContent('');
    }
  };

  return (
    <div className="question-detail-container">
      <div className="question-detail-header">
        <div className="breadcrumb">
          <Link to="/community/qa">{t('community.qaSection')}</Link> / {t('community.questionDetail')}
        </div>
        <h1>{mockQuestionDetails.title}</h1>
        <div className="question-meta-info">
          <span className="asked-on">
            {t('community.askedOn')} {formatDate(mockQuestionDetails.createdAt)}
          </span>
          <span className="views">
            {t('community.viewsCount', { count: mockQuestionDetails.viewCount })}
          </span>
          <span className="course-name">
            {t('community.inCourse')}: <Link to={`/courses/${mockQuestionDetails.course.id}`}>{mockQuestionDetails.course.title}</Link>
          </span>
        </div>
      </div>

      <div className="question-detail-content">
        <div className="question-section">
          <div className="vote-controls">
            <button className={`vote-btn up ${mockQuestionDetails.hasUpvoted ? 'voted' : ''}`}>▲</button>
            <span className="vote-count">{mockQuestionDetails.upvotes}</span>
            <button className="vote-btn down">▼</button>
          </div>
          
          <div className="question-main-content">
            <div className="content-body" dangerouslySetInnerHTML={{ __html: mockQuestionDetails.content }}></div>
            
            <div className="question-tags">
              {mockQuestionDetails.tags.map(tag => (
                <span key={tag} className="tag">{tag}</span>
              ))}
            </div>
            
            <div className="question-actions">
              <button className="action-btn">
                <i className="share-icon">🔗</i> {t('community.share')}
              </button>
              <button className="action-btn">
                <i className="bookmark-icon">🔖</i> {t('community.bookmark')}
              </button>
              <button className="action-btn">
                <i className="follow-icon">{mockQuestionDetails.isFollowing ? '✓' : '+'}</i> 
                {mockQuestionDetails.isFollowing ? t('community.following') : t('community.follow')}
              </button>
              <button className="action-btn">
                <i className="report-icon">🚩</i> {t('community.report')}
              </button>
            </div>
            
            <div className="author-card">
              <div className="asked-by">{t('community.askedBy')}</div>
              <div className="author-info">
                <img src={mockQuestionDetails.author.avatar} alt={mockQuestionDetails.author.name} />
                <div className="author-details">
                  <div className="author-name">{mockQuestionDetails.author.name}</div>
                  <div className="author-role">{mockQuestionDetails.author.role}</div>
                  <div className="author-stats">
                    <span className="reputation">{mockQuestionDetails.author.reputation} {t('community.reputation')}</span>
                    <span className="join-date">{t('community.joined')} {new Date(mockQuestionDetails.author.joinDate).toLocaleDateString()}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="answers-section">
          <h2 className="answers-header">
            {mockQuestionDetails.answerCount} {t('community.answers')}
          </h2>
          
          {mockQuestionDetails.answers.map(answer => (
            <div key={answer.id} className={`answer ${answer.isAccepted ? 'accepted' : ''}`}>
              {answer.isAccepted && (
                <div className="accepted-badge">
                  <i className="accepted-icon">✓</i> {t('community.acceptedAnswer')}
                </div>
              )}
              
              <div className="vote-controls">
                <button className={`vote-btn up ${answer.hasUpvoted ? 'voted' : ''}`}>▲</button>
                <span className="vote-count">{answer.upvotes}</span>
                <button className="vote-btn down">▼</button>
                {!answer.isAccepted && (
                  <button className="accept-btn" title={t('community.acceptAnswer')}>
                    <i className="accept-icon">✓</i>
                  </button>
                )}
              </div>
              
              <div className="answer-content">
                <div className="content-body" dangerouslySetInnerHTML={{ __html: answer.content }}></div>
                
                <div className="answer-actions">
                  <button className="action-btn">
                    <i className="share-icon">🔗</i> {t('community.share')}
                  </button>
                  <button className="action-btn" onClick={() => toggleCommentForm(answer.id)}>
                    <i className="comment-icon">💬</i> {t('community.addComment')}
                  </button>
                </div>
                
                <div className="author-card">
                  <div className="answered-by">
                    {t('community.answeredOn')} {formatDate(answer.createdAt)}
                  </div>
                  <div className="author-info">
                    <img src={answer.author.avatar} alt={answer.author.name} />
                    <div className="author-details">
                      <div className="author-name">{answer.author.name}</div>
                      <div className="author-role">{answer.author.role}</div>
                      <div className="author-stats">
                        <span className="reputation">{answer.author.reputation} {t('community.reputation')}</span>
                        <span className="join-date">{t('community.joined')} {new Date(answer.author.joinDate).toLocaleDateString()}</span>
                      </div>
                    </div>
                  </div>
                </div>
                
                {answer.comments.length > 0 && (
                  <div className="comments-section">
                    {answer.comments.map(comment => (
                      <div key={comment.id} className="comment">
                        <div className="comment-content">{comment.content}</div>
                        <div className="comment-meta">
                          <span className="comment-author">{comment.author.name}</span>
                          <span className="comment-date">{formatDate(comment.createdAt)}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
                
                {showCommentForm && activeCommentId === answer.id && (
                  <div className="comment-form">
                    <form onSubmit={handleSubmitComment}>
                      <textarea
                        placeholder={t('community.writeYourComment')}
                        value={newCommentContent}
                        onChange={(e) => setNewCommentContent(e.target.value)}
                        rows={3}
                      ></textarea>
                      <div className="form-actions">
                        <button type="button" className="cancel-btn" onClick={() => toggleCommentForm(answer.id)}>
                          {t('community.cancel')}
                        </button>
                        <button type="submit" className="submit-btn">
                          {t('community.addComment')}
                        </button>
                      </div>
                    </form>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>

        <div className="your-answer-section">
          <h2>{t('community.yourAnswer')}</h2>
          <form onSubmit={handleSubmitAnswer}>
            <textarea
              placeholder={t('community.writeYourAnswer')}
              value={newAnswerContent}
              onChange={(e) => setNewAnswerContent(e.target.value)}
              rows={8}
            ></textarea>
            <div className="form-guidelines">
              <h3>{t('community.answerGuidelines')}</h3>
              <ul>
                <li>{t('community.answerGuideline1')}</li>
                <li>{t('community.answerGuideline2')}</li>
                <li>{t('community.answerGuideline3')}</li>
              </ul>
            </div>
            <button type="submit" className="submit-answer-btn">
              {t('community.postAnswer')}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default QuestionDetail;
