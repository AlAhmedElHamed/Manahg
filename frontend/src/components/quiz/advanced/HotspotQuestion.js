import React, { useState, useEffect, useRef } from 'react';
import { Card, Alert } from 'react-bootstrap';
import { FaCheck, FaTimes } from 'react-icons/fa';
import './AdvancedQuestionStyles.css';

/**
 * Hotspot Question Component
 * 
 * Allows students to answer hotspot questions by clicking on specific areas of an image
 */
const HotspotQuestion = ({ question, onAnswer, readOnly, userAnswer }) => {
  const [areas, setAreas] = useState([]);
  const [backgroundImage, setBackgroundImage] = useState('');
  const [canvasWidth, setCanvasWidth] = useState(800);
  const [canvasHeight, setCanvasHeight] = useState(600);
  const [selectedAreas, setSelectedAreas] = useState([]);
  const [feedback, setFeedback] = useState(null);
  
  const canvasRef = useRef(null);

  // Initialize from question data
  useEffect(() => {
    if (question) {
      setAreas(question.hotspotAreas || []);
      setBackgroundImage(question.questionMedia || '');
      
      if (question.canvasWidth) {
        setCanvasWidth(question.canvasWidth);
      }
      
      if (question.canvasHeight) {
        setCanvasHeight(question.canvasHeight);
      }
      
      // If we have a user answer, initialize selected areas
      if (userAnswer && userAnswer.hotspotAnswers) {
        const selected = userAnswer.hotspotAnswers
          .filter(answer => answer.selected)
          .map(answer => answer.areaId);
        
        setSelectedAreas(selected);
      }
    }
  }, [question, userAnswer]);

  // Draw the canvas when component mounts or data changes
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Draw background image
    if (backgroundImage) {
      const img = new Image();
      img.src = backgroundImage;
      img.onload = () => {
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        
        // In read-only mode, show correct areas
        if (readOnly) {
          drawAreas(ctx, true);
        }
      };
    }
  }, [backgroundImage, canvasWidth, canvasHeight, areas, readOnly]);

  // Draw hotspot areas on the canvas
  const drawAreas = (ctx, showCorrect) => {
    areas.forEach(area => {
      const isSelected = selectedAreas.includes(area.id);
      
      // In read-only mode, highlight correct and incorrect selections
      if (showCorrect) {
        if (area.isCorrect) {
          // Correct area
          ctx.strokeStyle = '#28a745';
          ctx.fillStyle = 'rgba(40, 167, 69, 0.3)';
        } else if (isSelected) {
          // Incorrect selection
          ctx.strokeStyle = '#dc3545';
          ctx.fillStyle = 'rgba(220, 53, 69, 0.3)';
        } else {
          // Not selected, not correct
          ctx.strokeStyle = '#6c757d';
          ctx.fillStyle = 'rgba(108, 117, 125, 0.1)';
        }
      } else {
        // Normal mode, just show selections
        if (isSelected) {
          ctx.strokeStyle = '#007bff';
          ctx.fillStyle = 'rgba(0, 123, 255, 0.3)';
        } else {
          return; // Don't draw unselected areas in normal mode
        }
      }
      
      ctx.lineWidth = 2;
      
      if (area.shape === 'rectangle') {
        ctx.beginPath();
        ctx.rect(
          area.coordinates.x,
          area.coordinates.y,
          area.coordinates.width,
          area.coordinates.height
        );
        ctx.stroke();
        ctx.fill();
      } else if (area.shape === 'circle') {
        ctx.beginPath();
        ctx.arc(
          area.coordinates.x,
          area.coordinates.y,
          area.coordinates.radius,
          0,
          2 * Math.PI
        );
        ctx.stroke();
        ctx.fill();
      }
    });
  };

  // Handle canvas click
  const handleCanvasClick = (e) => {
    if (readOnly) return;
    
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    // Check if click is within any area
    let clickedArea = null;
    
    for (const area of areas) {
      if (area.shape === 'rectangle') {
        if (
          x >= area.coordinates.x && 
          x <= area.coordinates.x + area.coordinates.width &&
          y >= area.coordinates.y && 
          y <= area.coordinates.y + area.coordinates.height
        ) {
          clickedArea = area;
          break;
        }
      } else if (area.shape === 'circle') {
        const distance = Math.sqrt(
          Math.pow(x - area.coordinates.x, 2) + 
          Math.pow(y - area.coordinates.y, 2)
        );
        
        if (distance <= area.coordinates.radius) {
          clickedArea = area;
          break;
        }
      }
    }
    
    if (clickedArea) {
      // Toggle selection
      const newSelectedAreas = [...selectedAreas];
      const index = newSelectedAreas.indexOf(clickedArea.id);
      
      if (index === -1) {
        newSelectedAreas.push(clickedArea.id);
      } else {
        newSelectedAreas.splice(index, 1);
      }
      
      setSelectedAreas(newSelectedAreas);
      
      // Show feedback if available
      if (clickedArea.feedback) {
        setFeedback({
          text: clickedArea.feedback,
          isCorrect: clickedArea.isCorrect
        });
      }
      
      // Redraw canvas
      const ctx = canvas.getContext('2d');
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      // Redraw background
      if (backgroundImage) {
        const img = new Image();
        img.src = backgroundImage;
        img.onload = () => {
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          drawAreas(ctx, false);
        };
      }
      
      // Send answer to parent component
      if (onAnswer) {
        const hotspotAnswers = areas.map(area => ({
          areaId: area.id,
          selected: newSelectedAreas.includes(area.id)
        }));
        
        onAnswer(hotspotAnswers);
      }
    }
  };

  return (
    <div className="hotspot-question">
      <Card className="mb-3">
        <Card.Body>
          {feedback && !readOnly && (
            <Alert 
              variant={feedback.isCorrect ? 'success' : 'danger'}
              dismissible
              onClose={() => setFeedback(null)}
              className="mb-3"
            >
              {feedback.isCorrect ? (
                <><FaCheck className="me-2" /> {feedback.text}</>
              ) : (
                <><FaTimes className="me-2" /> {feedback.text}</>
              )}
            </Alert>
          )}
          
          <div className="hotspot-canvas-container">
            <canvas 
              ref={canvasRef}
              width={canvasWidth}
              height={canvasHeight}
              className="hotspot-canvas"
              onClick={handleCanvasClick}
            />
            {!backgroundImage && (
              <div className="canvas-placeholder">
                <p className="text-center text-muted">
                  Image not available
                </p>
              </div>
            )}
          </div>
          
          {!readOnly && (
            <div className="mt-3 text-muted">
              <small>Click on the areas of the image that match the question criteria.</small>
            </div>
          )}
        </Card.Body>
      </Card>
      
      {readOnly && (
        <div className="answer-feedback mt-3">
          <h6>Correct Areas:</h6>
          <ul>
            {areas.filter(area => area.isCorrect).map(area => (
              <li key={area.id}>
                {area.feedback || `Area ${area.id.substring(5, 9)}`}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};

export default HotspotQuestion;
