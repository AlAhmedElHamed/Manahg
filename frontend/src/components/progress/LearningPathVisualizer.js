import React, {useState, useEffect, useCallback} from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useTranslation } from 'react-i18next';
import './LearningPathVisualizer.css';

const LearningPathVisualizer = () => {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const { t } = useTranslation('courses');
  const [pathData, setPathData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeNodeId, setActiveNodeId] = useState(null);

  
const fetchLearningPath = useCallback(async () => {
      try {
        setLoading(true);
        const response = await axios.get(`/api/progress/course/${courseId}/learning-path`);
        setPathData(response.data);
        
        // Set the first incomplete node as active, or the first node if all are complete
        const firstIncompleteNode = response.data.nodes.find(node => !node.completed);
        setActiveNodeId(firstIncompleteNode ? firstIncompleteNode.id : response.data.nodes[0]?.id);
      } catch (err) {
        setError('Failed to load learning path data. Please try again later.');
        console.error('Error fetching learning path:', err);
      } finally {
        setLoading(false);
      }
    }, [courseId]);

  useEffect(() => {
    fetchLearningPath();
  }, [courseId, fetchLearningPath]);

  const handleNodeClick = (nodeId) => {
    setActiveNodeId(nodeId);
  };

  const handleStartLesson = (lessonId) => {
    navigate(`/courses/${courseId}/lessons/${lessonId}`);
  };

  const calculateProgressPercentage = () => {
    if (!pathData || !pathData.nodes || pathData.nodes.length === 0) return 0;
    
    const completedNodes = pathData.nodes.filter(node => node.completed).length;
    return Math.round((completedNodes / pathData.nodes.length) * 100);
  };

  const getNodeStatusClass = (node) => {
    if (node.completed) return 'completed';
    if (node.id === activeNodeId) return 'active';
    if (node.available) return 'available';
    return 'locked';
  };

  if (loading) {
    return (
      <div className="learning-path-visualizer loading">
        <div className="spinner-border" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
        <p>Loading learning path...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="learning-path-visualizer error">
        <div className="alert alert-danger">{error}</div>
        <button 
          className="btn btn-primary"
          onClick={() => navigate(`/courses/${courseId}`)}
        >
          Back to Course
        </button>
      </div>
    );
  }

  if (!pathData) {
    return (
      <div className="learning-path-visualizer error">
        <div className="alert alert-danger">{t('progress.learningPathNotFound')}</div>
        <button 
          className="btn btn-primary"
          onClick={() => navigate(`/courses/${courseId}`)}
        >
          Back to Course
        </button>
      </div>
    );
  }

  const activeNode = pathData.nodes.find(node => node.id === activeNodeId);

  return (
    <div className="learning-path-visualizer">
      <div className="path-header">
        <div className="header-left">
          <h1>{pathData.title}</h1>
          <p className="path-description">{pathData.description}</p>
        </div>
        <div className="header-right">
          <button 
            className="btn btn-outline-secondary"
            onClick={() => navigate(`/courses/${courseId}`)}
          >
            <i className="fas fa-arrow-left"></i> Back to Course
          </button>
        </div>
      </div>
      
      <div className="path-progress-container">
        <div className="path-progress-info">
          <span>Your Progress</span>
          <span>{calculateProgressPercentage()}% Complete</span>
        </div>
        <div className="path-progress-bar">
          <div 
            className="path-progress-fill" 
            style={{ width: `${calculateProgressPercentage()}%` }}
          ></div>
        </div>
      </div>
      
      <div className="path-content">
        <div className="path-map">
          <div className="path-nodes">
            {pathData.nodes.map((node, index) => (
              <React.Fragment key={node.id}>
                {index > 0 && (
                  <div className={`path-connector ${pathData.nodes[index-1].completed ? 'completed' : ''}`}></div>
                )}
                <div 
                  className={`path-node ${getNodeStatusClass(node)}`}
                  onClick={() => node.available ? handleNodeClick(node.id) : null}
                >
                  {node.completed ? (
                    <i className="fas fa-check-circle"></i>
                  ) : node.available ? (
                    <span>{index + 1}</span>
                  ) : (
                    <i className="fas fa-lock"></i>
                  )}
                </div>
              </React.Fragment>
            ))}
          </div>
        </div>
        
        <div className="path-details">
          {activeNode && (
            <div className="node-details">
              <div className="node-header">
                <h2 className="node-title">{activeNode.title}</h2>
                <div className={`node-status status-${getNodeStatusClass(activeNode)}`}>
                  {activeNode.completed ? 'Completed' : 
                   activeNode.available ? 'Available' : 'Locked'}
                </div>
              </div>
              
              <p className="node-description">{activeNode.description}</p>
              
              {activeNode.prerequisites && activeNode.prerequisites.length > 0 && (
                <div className="node-prerequisites">
                  <h3>Prerequisites</h3>
                  <ul>
                    {activeNode.prerequisites.map(prereq => (
                      <li key={prereq.id}>
                        <span className={prereq.completed ? 'completed' : ''}>
                          {prereq.title}
                          {prereq.completed && <i className="fas fa-check-circle"></i>}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              
              {activeNode.lessons && activeNode.lessons.length > 0 && (
                <div className="node-lessons">
                  <h3>Lessons</h3>
                  <div className="lessons-list">
                    {activeNode.lessons.map(lesson => (
                      <div key={lesson.id} className={`lesson-item ${lesson.completed ? 'completed' : ''}`}>
                        <div className="lesson-info">
                          <div className="lesson-title">
                            {lesson.title}
                            {lesson.completed && <i className="fas fa-check-circle"></i>}
                          </div>
                          <div className="lesson-meta">
                            <span className="lesson-duration">
                              <i className="far fa-clock"></i> {lesson.duration}
                            </span>
                            {lesson.type && (
                              <span className="lesson-type">
                                <i className={`fas ${
                                  lesson.type === 'video' ? 'fa-video' : 
                                  lesson.type === 'reading' ? 'fa-book' : 
                                  lesson.type === 'quiz' ? 'fa-question-circle' : 
                                  'fa-file-alt'
                                }`}></i> {lesson.type}
                              </span>
                            )}
                          </div>
                        </div>
                        <div className="lesson-actions">
                          <button 
                            className="btn btn-primary btn-sm"
                            onClick={() => handleStartLesson(lesson.id)}
                            disabled={!activeNode.available}
                          >
                            {lesson.completed ? 'Review' : 'Start'}
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              
              {activeNode.achievements && activeNode.achievements.length > 0 && (
                <div className="node-achievements">
                  <h3>Achievements</h3>
                  <div className="achievements-list">
                    {activeNode.achievements.map(achievement => (
                      <div key={achievement.id} className={`achievement-item ${achievement.unlocked ? 'unlocked' : 'locked'}`}>
                        <div className="achievement-icon">
                          <i className={`fas ${achievement.icon || 'fa-award'}`}></i>
                        </div>
                        <div className="achievement-info">
                          <div className="achievement-title">{achievement.title}</div>
                          <div className="achievement-description">{achievement.description}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              
              {activeNode.nextSteps && (
                <div className="node-next-steps">
                  <h3>Next Steps</h3>
                  <p>{activeNode.nextSteps}</p>
                </div>
              )}
              
              {activeNode.available && !activeNode.completed && activeNode.lessons && activeNode.lessons.length > 0 && (
                <div className="node-actions">
                  <button 
                    className="btn btn-primary"
                    onClick={() => handleStartLesson(activeNode.lessons[0].id)}
                  >
                    Begin This Module
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default LearningPathVisualizer;

