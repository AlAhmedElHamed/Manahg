import React, {useState, useEffect, useCallback} from 'react';
import axios from 'axios';
import './QuestionEditor.css';
import {
  DragAndDropQuestionEditor,
  HotspotQuestionEditor,
  DrawingQuestionEditor
} from './advanced';

const QuestionEditor = ({ quizId, question, onSave, onCancel }) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [questionData, setQuestionData] = useState({
    questionType: 'single_choice',
    questionText: '',
    questionMedia: '',
    options: [
      { optionText: '', isCorrect: false },
      { optionText: '', isCorrect: false }
    ],
    correctAnswer: '',
    matchingPairs: [
      { left: '', right: '' }
    ],
    blanks: [],
    points: 1,
    explanation: '',
    isRequired: true
  });

  // Initialize form with existing question data if editing
  useEffect(() => {
    if (question) {
      setQuestionData({
        ...question,
        // Ensure arrays are properly initialized
        options: question.options || [
          { optionText: '', isCorrect: false },
          { optionText: '', isCorrect: false }
        ],
        matchingPairs: question.matchingPairs || [
          { left: '', right: '' }
        ],
        blanks: question.blanks || []
      });
    }
  }, [question]);

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    
    setQuestionData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleOptionChange = (index, field, value) => {
    setQuestionData(prev => {
      const updatedOptions = [...prev.options];
      
      if (field === 'isCorrect' && prev.questionType === 'single_choice') {
        // For single choice, only one option can be correct
        updatedOptions.forEach((option, i) => {
          updatedOptions[i] = {
            ...option,
            isCorrect: i === index ? value : false
          };
        });
      } else {
        updatedOptions[index] = {
          ...updatedOptions[index],
          [field]: value
        };
      }
      
      return {
        ...prev,
        options: updatedOptions
      };
    });
  };

  const addOption = () => {
    setQuestionData(prev => ({
      ...prev,
      options: [
        ...prev.options,
        { optionText: '', isCorrect: false }
      ]
    }));
  };

  const removeOption = (index) => {
    if (questionData.options.length <= 2) {
      setError('Questions must have at least 2 options');
      return;
    }
    
    setQuestionData(prev => ({
      ...prev,
      options: prev.options.filter((_, i) => i !== index)
    }));
  };

  const handleMatchingPairChange = (index, field, value) => {
    setQuestionData(prev => {
      const updatedPairs = [...prev.matchingPairs];
      updatedPairs[index] = {
        ...updatedPairs[index],
        [field]: value
      };
      
      return {
        ...prev,
        matchingPairs: updatedPairs
      };
    });
  };

  const addMatchingPair = () => {
    setQuestionData(prev => ({
      ...prev,
      matchingPairs: [
        ...prev.matchingPairs,
        { left: '', right: '' }
      ]
    }));
  };

  const removeMatchingPair = (index) => {
    if (questionData.matchingPairs.length <= 1) {
      setError('Matching questions must have at least 1 pair');
      return;
    }
    
    setQuestionData(prev => ({
      ...prev,
      matchingPairs: prev.matchingPairs.filter((_, i) => i !== index)
    }));
  };

  const handleBlankChange = (index, field, value) => {
    setQuestionData(prev => {
      const updatedBlanks = [...prev.blanks];
      updatedBlanks[index] = {
        ...updatedBlanks[index],
        [field]: field === 'position' ? parseInt(value, 10) : value
      };
      
      return {
        ...prev,
        blanks: updatedBlanks
      };
    });
  };

  const addBlank = () => {
    setQuestionData(prev => {
      const newPosition = prev.blanks.length > 0 
        ? Math.max(...prev.blanks.map(b => b.position)) + 1 
        : 1;
      
      return {
        ...prev,
        blanks: [
          ...prev.blanks,
          { position: newPosition, answer: '' }
        ]
      };
    });
  };

  const removeBlank = (index) => {
    setQuestionData(prev => ({
      ...prev,
      blanks: prev.blanks.filter((_, i) => i !== index)
    }));
  };

  const handleQuestionTypeChange = (e) => {
    const newType = e.target.value;
    
    // Reset question-specific fields when changing type
    setQuestionData(prev => {
      const updatedData = {
        ...prev,
        questionType: newType
      };
      
      // Initialize type-specific fields
      if (newType === 'true_false') {
        updatedData.options = [
          { optionText: 'True', isCorrect: false },
          { optionText: 'False', isCorrect: false }
        ];
      } else if (newType === 'single_choice' || newType === 'multiple_choice') {
        if (!prev.options || prev.options.length < 2) {
          updatedData.options = [
            { optionText: '', isCorrect: false },
            { optionText: '', isCorrect: false }
          ];
        }
      } else if (newType === 'matching') {
        if (!prev.matchingPairs || prev.matchingPairs.length === 0) {
          updatedData.matchingPairs = [
            { left: '', right: '' }
          ];
        }
      } else if (newType === 'fill_in_blanks') {
        if (!prev.blanks || prev.blanks.length === 0) {
          updatedData.blanks = [
            { position: 1, answer: '' }
          ];
        }
      }
      
      return updatedData;
    });
  };

  const validateQuestion = () => {
    // Basic validation
    if (!questionData.questionText.trim()) {
      setError('Question text is required');
      return false;
    }
    
    if (questionData.points < 1) {
      setError('Points must be at least 1');
      return false;
    }
    
    // Type-specific validation
    if (['single_choice', 'multiple_choice', 'true_false'].includes(questionData.questionType)) {
      // Check if options are filled
      if (questionData.options.some(option => !option.optionText.trim())) {
        setError('All options must have text');
        return false;
      }
      
      // Check if at least one option is marked as correct
      if (!questionData.options.some(option => option.isCorrect)) {
        setError('At least one option must be marked as correct');
        return false;
      }
    } else if (questionData.questionType === 'short_answer') {
      if (!questionData.correctAnswer.trim()) {
        setError('Correct answer is required for short answer questions');
        return false;
      }
    } else if (questionData.questionType === 'matching') {
      // Check if all matching pairs are filled
      if (questionData.matchingPairs.some(pair => !pair.left.trim() || !pair.right.trim())) {
        setError('All matching pairs must be filled');
        return false;
      }
    } else if (questionData.questionType === 'fill_in_blanks') {
      // Check if all blanks have answers
      if (questionData.blanks.some(blank => !blank.answer.trim())) {
        setError('All blanks must have answers');
        return false;
      }
    }
    
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateQuestion()) {
      return;
    }
    
    setLoading(true);
    setError('');
    
    try {
      let response;
      
      if (question && question._id) {
        // Update existing question
        response = await axios.put(`/api/quizzes/${quizId}/questions/${question._id}`, questionData);
      } else {
        // Add new question
        response = await axios.post(`/api/quizzes/${quizId}/questions`, questionData);
      }
      
      onSave(response.data.quiz);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save question');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="question-editor-modal">
      <div className="modal-content">
        <div className="modal-header">
          <h4>{question ? 'Edit Question' : 'Add New Question'}</h4>
          <button 
            className="close-btn"
            onClick={onCancel}
          >
            <i className="fas fa-times"></i>
          </button>
        </div>
        
        <div className="modal-body">
          {error && <div className="alert alert-danger">{error}</div>}
          
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="questionType">Question Type</label>
              <select
                id="questionType"
                name="questionType"
                className="form-control"
                value={questionData.questionType}
                onChange={handleQuestionTypeChange}
              >
                <option value="single_choice">Single Choice</option>
                <option value="multiple_choice">Multiple Choice</option>
                <option value="true_false">True/False</option>
                <option value="short_answer">Short Answer</option>
                <option value="essay">Essay</option>
                <option value="matching">Matching</option>
                <option value="fill_in_blanks">Fill in the Blanks</option>
                <option value="drag_and_drop">Drag and Drop</option>
                <option value="hotspot">Hotspot</option>
                <option value="drawing">Drawing</option>
              </select>
            </div>
            
            <div className="form-group">
              <label htmlFor="questionText">Question Text</label>
              <textarea
                id="questionText"
                name="questionText"
                className="form-control"
                value={questionData.questionText}
                onChange={handleInputChange}
                placeholder="Enter your question here"
                rows={3}
                required
              />
            </div>
            
            <div className="form-group">
              <label htmlFor="questionMedia">Media URL (Optional)</label>
              <input
                id="questionMedia"
                name="questionMedia"
                type="text"
                className="form-control"
                value={questionData.questionMedia}
                onChange={handleInputChange}
                placeholder="Enter URL to image or video"
              />
            </div>
            
            {/* Question type specific fields */}
            {['single_choice', 'multiple_choice', 'true_false'].includes(questionData.questionType) && (
              <div className="options-section">
                <div className="section-header">
                  <h5>Options</h5>
                  {questionData.questionType !== 'true_false' && (
                    <button 
                      type="button"
                      className="btn btn-sm btn-outline-primary"
                      onClick={addOption}
                    >
                      <i className="fas fa-plus"></i> Add Option
                    </button>
                  )}
                </div>
                
                {questionData.options.map((option, index) => (
                  <div key={index} className="option-item">
                    <div className="option-input">
                      <input
                        type={questionData.questionType === 'multiple_choice' ? 'checkbox' : 'radio'}
                        name="optionCorrect"
                        checked={option.isCorrect}
                        onChange={(e) => handleOptionChange(index, 'isCorrect', e.target.checked)}
                        className="option-checkbox"
                      />
                      <input
                        type="text"
                        className="form-control"
                        value={option.optionText}
                        onChange={(e) => handleOptionChange(index, 'optionText', e.target.value)}
                        placeholder={`Option ${index + 1}`}
                        disabled={questionData.questionType === 'true_false'}
                        required
                      />
                    </div>
                    
                    {questionData.questionType !== 'true_false' && (
                      <button 
                        type="button"
                        className="btn btn-sm btn-outline-danger"
                        onClick={() => removeOption(index)}
                      >
                        <i className="fas fa-trash"></i>
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
            
            {questionData.questionType === 'short_answer' && (
              <div className="form-group">
                <label htmlFor="correctAnswer">Correct Answer</label>
                <input
                  id="correctAnswer"
                  name="correctAnswer"
                  type="text"
                  className="form-control"
                  value={questionData.correctAnswer}
                  onChange={handleInputChange}
                  placeholder="Enter the correct answer"
                  required
                />
              </div>
            )}
            
            {questionData.questionType === 'matching' && (
              <div className="matching-section">
                <div className="section-header">
                  <h5>Matching Pairs</h5>
                  <button 
                    type="button"
                    className="btn btn-sm btn-outline-primary"
                    onClick={addMatchingPair}
                  >
                    <i className="fas fa-plus"></i> Add Pair
                  </button>
                </div>
                
                {questionData.matchingPairs.map((pair, index) => (
                  <div key={index} className="matching-pair">
                    <div className="pair-inputs">
                      <input
                        type="text"
                        className="form-control"
                        value={pair.left}
                        onChange={(e) => handleMatchingPairChange(index, 'left', e.target.value)}
                        placeholder="Left item"
                        required
                      />
                      <span className="pair-connector">→</span>
                      <input
                        type="text"
                        className="form-control"
                        value={pair.right}
                        onChange={(e) => handleMatchingPairChange(index, 'right', e.target.value)}
                        placeholder="Right item"
                        required
                      />
                    </div>
                    
                    <button 
                      type="button"
                      className="btn btn-sm btn-outline-danger"
                      onClick={() => removeMatchingPair(index)}
                    >
                      <i className="fas fa-trash"></i>
                    </button>
                  </div>
                ))}
              </div>
            )}
            
            {questionData.questionType === 'fill_in_blanks' && (
              <div className="blanks-section">
                <div className="section-header">
                  <h5>Blanks</h5>
                  <button 
                    type="button"
                    className="btn btn-sm btn-outline-primary"
                    onClick={addBlank}
                  >
                    <i className="fas fa-plus"></i> Add Blank
                  </button>
                </div>
                
                <div className="blanks-instruction">
                  <p>
                    <i className="fas fa-info-circle"></i> In your question text, use {'{1}'}, {'{2}'}, etc. to indicate blank positions
                  </p>
                </div>
                
                {questionData.blanks.map((blank, index) => (
                  <div key={index} className="blank-item">
                    <div className="blank-inputs">
                      <div className="blank-position">
                        <label>Position</label>
                        <input
                          type="number"
                          className="form-control"
                          value={blank.position}
                          onChange={(e) => handleBlankChange(index, 'position', e.target.value)}
                          min="1"
                          required
                        />
                      </div>
                      <div className="blank-answer">
                        <label>Correct Answer</label>
                        <input
                          type="text"
                          className="form-control"
                          value={blank.answer}
                          onChange={(e) => handleBlankChange(index, 'answer', e.target.value)}
                          placeholder="Answer for blank"
                          required
                        />
                      </div>
                    </div>
                    
                    <button 
                      type="button"
                      className="btn btn-sm btn-outline-danger"
                      onClick={() => removeBlank(index)}
                    >
                      <i className="fas fa-trash"></i>
                    </button>
                  </div>
                ))}
              </div>
            )}
            
            {questionData.questionType === 'drag_and_drop' && (
              <DragAndDropQuestionEditor
                questionData={questionData}
                onChange={(updatedData) => setQuestionData(updatedData)}
              />
            )}
            
            {questionData.questionType === 'hotspot' && (
              <HotspotQuestionEditor
                questionData={questionData}
                onChange={(updatedData) => setQuestionData(updatedData)}
              />
            )}
            
            {questionData.questionType === 'drawing' && (
              <DrawingQuestionEditor
                questionData={questionData}
                onChange={(updatedData) => setQuestionData(updatedData)}
              />
            )}
            
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="points">Points</label>
                <input
                  id="points"
                  name="points"
                  type="number"
                  className="form-control"
                  value={questionData.points}
                  onChange={handleInputChange}
                  min="1"
                  required
                />
              </div>
              
              <div className="form-group checkbox-group">
                <input
                  id="isRequired"
                  name="isRequired"
                  type="checkbox"
                  checked={questionData.isRequired}
                  onChange={handleInputChange}
                />
                <label htmlFor="isRequired">Required question</label>
              </div>
            </div>
            
            <div className="form-group">
              <label htmlFor="explanation">Explanation (Optional)</label>
              <textarea
                id="explanation"
                name="explanation"
                className="form-control"
                value={questionData.explanation}
                onChange={handleInputChange}
                placeholder="Explanation for the correct answer"
                rows={2}
              />
            </div>
            
            <div className="modal-footer">
              <button 
                type="button"
                className="btn btn-secondary"
                onClick={onCancel}
              >
                Cancel
              </button>
              <button 
                type="submit"
                className="btn btn-primary"
                disabled={loading}
              >
                {loading ? 'Saving...' : question ? 'Update Question' : 'Add Question'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default QuestionEditor;
