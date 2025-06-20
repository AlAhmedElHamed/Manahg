import React, { useState, useRef, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Form, Badge, Alert, Modal, ListGroup, ProgressBar } from 'react-bootstrap';
import { FaPlay, FaPause, FaVolumeUp, FaVolumeMute, FaExpand, FaCompress, FaCog, FaQuestionCircle, FaBookmark, FaComment, FaShare, FaDownload, FaFullscreen, FaStepForward, FaStepBackward, FaRedo, FaUndo } from 'react-icons/fa';
import { useTranslation } from 'react-i18next';
import './InteractiveVideoPlayerDemoPage.css';

const InteractiveVideoPlayerDemoPage = () => {
  const { t } = useTranslation();
  const videoRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const [isMuted, setIsMuted] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [showSettings, setShowSettings] = useState(false);
  const [showQuiz, setShowQuiz] = useState(false);
  const [showNotes, setShowNotes] = useState(false);
  const [showTranscript, setShowTranscript] = useState(false);
  const [selectedQuality, setSelectedQuality] = useState('720p');
  const [selectedSubtitle, setSelectedSubtitle] = useState('en');
  const [bookmarks, setBookmarks] = useState([]);
  const [notes, setNotes] = useState([]);
  const [currentNote, setCurrentNote] = useState('');
  const [quizAnswers, setQuizAnswers] = useState({});
  const [showQuizResults, setShowQuizResults] = useState(false);
  const [watchProgress, setWatchProgress] = useState(0);

  // Mock video data
  const videoData = {
    title: "Advanced React Concepts: Hooks and Context",
    description: "Learn advanced React concepts including custom hooks, context API, and performance optimization techniques.",
    duration: 1800, // 30 minutes
    thumbnail: "/api/placeholder/800/450",
    instructor: "John Doe",
    course: "React Mastery Course",
    chapter: "Chapter 5: Advanced Concepts"
  };

  // Mock interactive elements
  const interactiveElements = [
    {
      time: 120,
      type: 'quiz',
      title: 'Quick Check: useState Hook',
      question: 'What does the useState hook return?',
      options: [
        'A single value',
        'An array with current state and setter function',
        'An object with state properties',
        'A function to update state'
      ],
      correct: 1
    },
    {
      time: 300,
      type: 'note',
      title: 'Key Concept',
      content: 'Remember: useEffect runs after every render by default'
    },
    {
      time: 600,
      type: 'bookmark',
      title: 'Context API Introduction',
      description: 'Important section about React Context'
    }
  ];

  // Mock transcript data
  const transcript = [
    { time: 0, text: "Welcome to this lesson on advanced React concepts." },
    { time: 5, text: "Today we'll be covering hooks and the context API." },
    { time: 12, text: "Let's start with a review of the useState hook." },
    { time: 20, text: "The useState hook allows us to add state to functional components." }
  ];

  const qualities = ['360p', '480p', '720p', '1080p'];
  const subtitles = [
    { code: 'en', name: 'English' },
    { code: 'es', name: 'Spanish' },
    { code: 'fr', name: 'French' },
    { code: 'de', name: 'German' }
  ];

  const playbackRates = [0.5, 0.75, 1, 1.25, 1.5, 2];

  useEffect(() => {
    const video = videoRef.current;
    if (video) {
      const updateTime = () => setCurrentTime(video.currentTime);
      const updateDuration = () => setDuration(video.duration);
      const updateProgress = () => {
        const progress = (video.currentTime / video.duration) * 100;
        setWatchProgress(progress);
        
        // Check for interactive elements
        const currentElement = interactiveElements.find(
          el => Math.abs(el.time - video.currentTime) < 1
        );
        
        if (currentElement && currentElement.type === 'quiz') {
          video.pause();
          setIsPlaying(false);
          setShowQuiz(true);
        }
      };

      video.addEventListener('timeupdate', updateTime);
      video.addEventListener('timeupdate', updateProgress);
      video.addEventListener('loadedmetadata', updateDuration);

      return () => {
        video.removeEventListener('timeupdate', updateTime);
        video.removeEventListener('timeupdate', updateProgress);
        video.removeEventListener('loadedmetadata', updateDuration);
      };
    }
  }, []);

  const togglePlay = () => {
    const video = videoRef.current;
    if (video) {
      if (isPlaying) {
        video.pause();
      } else {
        video.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  const handleSeek = (e) => {
    const video = videoRef.current;
    if (video) {
      const rect = e.target.getBoundingClientRect();
      const pos = (e.clientX - rect.left) / rect.width;
      video.currentTime = pos * video.duration;
    }
  };

  const handleVolumeChange = (e) => {
    const newVolume = parseFloat(e.target.value);
    setVolume(newVolume);
    if (videoRef.current) {
      videoRef.current.volume = newVolume;
    }
  };

  const toggleMute = () => {
    const video = videoRef.current;
    if (video) {
      video.muted = !isMuted;
      setIsMuted(!isMuted);
    }
  };

  const toggleFullscreen = () => {
    const video = videoRef.current;
    if (video) {
      if (!isFullscreen) {
        if (video.requestFullscreen) {
          video.requestFullscreen();
        }
      } else {
        if (document.exitFullscreen) {
          document.exitFullscreen();
        }
      }
      setIsFullscreen(!isFullscreen);
    }
  };

  const changePlaybackRate = (rate) => {
    const video = videoRef.current;
    if (video) {
      video.playbackRate = rate;
      setPlaybackRate(rate);
    }
  };

  const skipTime = (seconds) => {
    const video = videoRef.current;
    if (video) {
      video.currentTime += seconds;
    }
  };

  const addBookmark = () => {
    const newBookmark = {
      id: Date.now(),
      time: currentTime,
      title: `Bookmark at ${formatTime(currentTime)}`,
      description: 'User bookmark'
    };
    setBookmarks([...bookmarks, newBookmark]);
  };

  const addNote = () => {
    if (currentNote.trim()) {
      const newNote = {
        id: Date.now(),
        time: currentTime,
        content: currentNote,
        timestamp: new Date().toISOString()
      };
      setNotes([...notes, newNote]);
      setCurrentNote('');
    }
  };

  const jumpToTime = (time) => {
    const video = videoRef.current;
    if (video) {
      video.currentTime = time;
    }
  };

  const formatTime = (time) => {
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  const handleQuizAnswer = (questionIndex, answerIndex) => {
    setQuizAnswers({
      ...quizAnswers,
      [questionIndex]: answerIndex
    });
  };

  const submitQuiz = () => {
    setShowQuizResults(true);
    setTimeout(() => {
      setShowQuiz(false);
      setShowQuizResults(false);
      if (videoRef.current) {
        videoRef.current.play();
        setIsPlaying(true);
      }
    }, 3000);
  };

  return (
    <div className="interactive-video-player-demo">
      <Container fluid>
        <Row>
          <Col lg={8}>
            <Card className="video-player-card">
              <div className="video-container">
                <video
                  ref={videoRef}
                  className="main-video"
                  poster={videoData.thumbnail}
                  onPlay={() => setIsPlaying(true)}
                  onPause={() => setIsPlaying(false)}
                >
                  <source src="/api/placeholder/video.mp4" type="video/mp4" />
                  <track kind="subtitles" src="/api/placeholder/subtitles-en.vtt" srcLang="en" label="English" />
                  <track kind="subtitles" src="/api/placeholder/subtitles-es.vtt" srcLang="es" label="Spanish" />
                </video>
                
                {/* Video Controls Overlay */}
                <div className="video-controls">
                  <div className="progress-container">
                    <div 
                      className="progress-bar"
                      onClick={handleSeek}
                    >
                      <div 
                        className="progress-fill"
                        style={{ width: `${(currentTime / duration) * 100}%` }}
                      />
                      {/* Interactive markers */}
                      {interactiveElements.map((element, index) => (
                        <div
                          key={index}
                          className={`interactive-marker ${element.type}`}
                          style={{ left: `${(element.time / duration) * 100}%` }}
                          title={element.title}
                        />
                      ))}
                    </div>
                  </div>
                  
                  <div className="control-buttons">
                    <div className="left-controls">
                      <Button variant="link" onClick={() => skipTime(-10)} className="control-btn">
                        <FaStepBackward />
                      </Button>
                      <Button variant="link" onClick={togglePlay} className="control-btn play-btn">
                        {isPlaying ? <FaPause /> : <FaPlay />}
                      </Button>
                      <Button variant="link" onClick={() => skipTime(10)} className="control-btn">
                        <FaStepForward />
                      </Button>
                      
                      <div className="volume-control">
                        <Button variant="link" onClick={toggleMute} className="control-btn">
                          {isMuted ? <FaVolumeMute /> : <FaVolumeUp />}
                        </Button>
                        <input
                          type="range"
                          min="0"
                          max="1"
                          step="0.1"
                          value={volume}
                          onChange={handleVolumeChange}
                          className="volume-slider"
                        />
                      </div>
                      
                      <span className="time-display">
                        {formatTime(currentTime)} / {formatTime(duration)}
                      </span>
                    </div>
                    
                    <div className="right-controls">
                      <Button variant="link" onClick={addBookmark} className="control-btn">
                        <FaBookmark />
                      </Button>
                      <Button variant="link" onClick={() => setShowNotes(true)} className="control-btn">
                        <FaComment />
                      </Button>
                      <Button variant="link" onClick={() => setShowSettings(true)} className="control-btn">
                        <FaCog />
                      </Button>
                      <Button variant="link" onClick={toggleFullscreen} className="control-btn">
                        {isFullscreen ? <FaCompress /> : <FaExpand />}
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
              
              <Card.Body>
                <div className="video-info">
                  <h4>{videoData.title}</h4>
                  <p className="text-muted">{videoData.description}</p>
                  <div className="video-meta">
                    <Badge variant="primary">{videoData.course}</Badge>
                    <Badge variant="secondary" className="ml-2">{videoData.chapter}</Badge>
                    <span className="instructor-info ml-3">
                      Instructor: <strong>{videoData.instructor}</strong>
                    </span>
                  </div>
                  
                  <div className="progress-info mt-3">
                    <div className="d-flex justify-content-between align-items-center">
                      <span>Watch Progress</span>
                      <span>{Math.round(watchProgress)}%</span>
                    </div>
                    <ProgressBar now={watchProgress} className="mt-1" />
                  </div>
                </div>
              </Card.Body>
            </Card>
          </Col>
          
          <Col lg={4}>
            <div className="sidebar-content">
              {/* Bookmarks */}
              <Card className="mb-3">
                <Card.Header>
                  <h6><FaBookmark className="mr-2" />Bookmarks</h6>
                </Card.Header>
                <Card.Body>
                  {bookmarks.length === 0 ? (
                    <p className="text-muted">No bookmarks yet</p>
                  ) : (
                    <ListGroup variant="flush">
                      {bookmarks.map((bookmark) => (
                        <ListGroup.Item 
                          key={bookmark.id}
                          action
                          onClick={() => jumpToTime(bookmark.time)}
                        >
                          <div className="d-flex justify-content-between">
                            <span>{bookmark.title}</span>
                            <small className="text-muted">{formatTime(bookmark.time)}</small>
                          </div>
                        </ListGroup.Item>
                      ))}
                    </ListGroup>
                  )}
                </Card.Body>
              </Card>
              
              {/* Transcript */}
              <Card className="mb-3">
                <Card.Header>
                  <div className="d-flex justify-content-between align-items-center">
                    <h6>Transcript</h6>
                    <Button 
                      variant="outline-primary" 
                      size="sm"
                      onClick={() => setShowTranscript(!showTranscript)}
                    >
                      {showTranscript ? 'Hide' : 'Show'}
                    </Button>
                  </div>
                </Card.Header>
                {showTranscript && (
                  <Card.Body className="transcript-content">
                    {transcript.map((item, index) => (
                      <div 
                        key={index}
                        className={`transcript-item ${
                          currentTime >= item.time && 
                          currentTime < (transcript[index + 1]?.time || duration)
                            ? 'active' : ''
                        }`}
                        onClick={() => jumpToTime(item.time)}
                      >
                        <small className="time-stamp">{formatTime(item.time)}</small>
                        <p>{item.text}</p>
                      </div>
                    ))}
                  </Card.Body>
                )}
              </Card>
              
              {/* Interactive Elements */}
              <Card>
                <Card.Header>
                  <h6><FaQuestionCircle className="mr-2" />Interactive Elements</h6>
                </Card.Header>
                <Card.Body>
                  <ListGroup variant="flush">
                    {interactiveElements.map((element, index) => (
                      <ListGroup.Item 
                        key={index}
                        action
                        onClick={() => jumpToTime(element.time)}
                      >
                        <div className="d-flex justify-content-between align-items-center">
                          <div>
                            <Badge 
                              variant={element.type === 'quiz' ? 'warning' : 
                                      element.type === 'note' ? 'info' : 'success'}
                              className="mr-2"
                            >
                              {element.type}
                            </Badge>
                            <span>{element.title}</span>
                          </div>
                          <small className="text-muted">{formatTime(element.time)}</small>
                        </div>
                      </ListGroup.Item>
                    ))}
                  </ListGroup>
                </Card.Body>
              </Card>
            </div>
          </Col>
        </Row>
      </Container>
      
      {/* Settings Modal */}
      <Modal show={showSettings} onHide={() => setShowSettings(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Video Settings</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form>
            <Form.Group>
              <Form.Label>Playback Speed</Form.Label>
              <Form.Control
                as="select"
                value={playbackRate}
                onChange={(e) => changePlaybackRate(parseFloat(e.target.value))}
              >
                {playbackRates.map(rate => (
                  <option key={rate} value={rate}>{rate}x</option>
                ))}
              </Form.Control>
            </Form.Group>
            
            <Form.Group>
              <Form.Label>Quality</Form.Label>
              <Form.Control
                as="select"
                value={selectedQuality}
                onChange={(e) => setSelectedQuality(e.target.value)}
              >
                {qualities.map(quality => (
                  <option key={quality} value={quality}>{quality}</option>
                ))}
              </Form.Control>
            </Form.Group>
            
            <Form.Group>
              <Form.Label>Subtitles</Form.Label>
              <Form.Control
                as="select"
                value={selectedSubtitle}
                onChange={(e) => setSelectedSubtitle(e.target.value)}
              >
                <option value="">None</option>
                {subtitles.map(subtitle => (
                  <option key={subtitle.code} value={subtitle.code}>
                    {subtitle.name}
                  </option>
                ))}
              </Form.Control>
            </Form.Group>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowSettings(false)}>
            Close
          </Button>
        </Modal.Footer>
      </Modal>
      
      {/* Quiz Modal */}
      <Modal show={showQuiz} onHide={() => setShowQuiz(false)} backdrop="static">
        <Modal.Header>
          <Modal.Title>Interactive Quiz</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {!showQuizResults ? (
            <div>
              {interactiveElements
                .filter(el => el.type === 'quiz')
                .map((quiz, quizIndex) => (
                  <div key={quizIndex}>
                    <h6>{quiz.question}</h6>
                    {quiz.options.map((option, optionIndex) => (
                      <Form.Check
                        key={optionIndex}
                        type="radio"
                        name={`quiz-${quizIndex}`}
                        label={option}
                        checked={quizAnswers[quizIndex] === optionIndex}
                        onChange={() => handleQuizAnswer(quizIndex, optionIndex)}
                      />
                    ))}
                  </div>
                ))
              }
            </div>
          ) : (
            <Alert variant="success">
              <h6>Quiz Results</h6>
              <p>Great job! You can continue watching the video.</p>
            </Alert>
          )}
        </Modal.Body>
        <Modal.Footer>
          {!showQuizResults && (
            <Button variant="primary" onClick={submitQuiz}>
              Submit Answer
            </Button>
          )}
        </Modal.Footer>
      </Modal>
      
      {/* Notes Modal */}
      <Modal show={showNotes} onHide={() => setShowNotes(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Video Notes</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form.Group>
            <Form.Label>Add Note at {formatTime(currentTime)}</Form.Label>
            <Form.Control
              as="textarea"
              rows={3}
              value={currentNote}
              onChange={(e) => setCurrentNote(e.target.value)}
              placeholder="Enter your note here..."
            />
            <Button 
              variant="primary" 
              size="sm" 
              className="mt-2"
              onClick={addNote}
              disabled={!currentNote.trim()}
            >
              Add Note
            </Button>
          </Form.Group>
          
          <hr />
          
          <h6>Your Notes</h6>
          {notes.length === 0 ? (
            <p className="text-muted">No notes yet</p>
          ) : (
            <div className="notes-list">
              {notes.map((note) => (
                <Card key={note.id} className="mb-2">
                  <Card.Body className="py-2">
                    <div className="d-flex justify-content-between align-items-start">
                      <div>
                        <small className="text-muted">
                          {formatTime(note.time)}
                        </small>
                        <p className="mb-0">{note.content}</p>
                      </div>
                      <Button
                        variant="link"
                        size="sm"
                        onClick={() => jumpToTime(note.time)}
                      >
                        Go to
                      </Button>
                    </div>
                  </Card.Body>
                </Card>
              ))}
            </div>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowNotes(false)}>
            Close
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
};

export default InteractiveVideoPlayerDemoPage;