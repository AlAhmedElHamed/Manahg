# AI Services

**Current Status: Phase 9.5 Implementation Complete**

This document provides detailed information about the AI services implemented in CourseFunnels.

## Overview

CourseFunnels integrates various AI services to enhance the learning experience, improve content creation, automate assessments, and provide personalized learning paths. These services are implemented as microservices that can be used independently or combined for more complex workflows.

## Core AI Services

### 1. Essay Grading Service

The Essay Grading Service automatically evaluates and provides feedback on student essays.

#### Implementation

```javascript
// aiEssayGrading.service.js
const openai = require('../utils/openai');
const rubricService = require('./rubric.service');
const nlpUtils = require('../utils/nlp');

/**
 * Grade an essay based on rubric criteria
 * @param {string} essayText - The essay text to grade
 * @param {string} rubricId - The ID of the rubric to use
 * @param {Object} options - Grading options
 * @returns {Promise<Object>} Grading results
 */
async function gradeEssay(essayText, rubricId, options = {}) {
  // Get rubric
  const rubric = await rubricService.getRubric(rubricId);
  
  // Preprocess essay text
  const processedText = nlpUtils.preprocessText(essayText);
  
  // Generate embeddings for essay
  const essayEmbedding = await openai.createEmbedding({
    model: "text-embedding-ada-002",
    input: processedText
  });
  
  // Analyze essay against each rubric criterion
  const criteriaResults = await Promise.all(
    rubric.criteria.map(async (criterion) => {
      // Create prompt for this criterion
      const prompt = createCriterionPrompt(criterion, processedText);
      
      // Get AI evaluation
      const completion = await openai.createCompletion({
        model: "gpt-4",
        prompt,
        max_tokens: 500,
        temperature: 0.2
      });
      
      // Parse the AI response
      const evaluation = parseAIResponse(completion.choices[0].text);
      
      return {
        criterionId: criterion.id,
        criterionName: criterion.name,
        score: evaluation.score,
        maxScore: criterion.maxScore,
        feedback: evaluation.feedback,
        suggestions: evaluation.suggestions
      };
    })
  );
  
  // Calculate overall score
  const totalScore = criteriaResults.reduce((sum, result) => sum + result.score, 0);
  const maxPossibleScore = criteriaResults.reduce((sum, result) => sum + result.maxScore, 0);
  const percentageScore = (totalScore / maxPossibleScore) * 100;
  
  // Generate overall feedback
  const overallFeedback = await generateOverallFeedback(
    processedText, 
    criteriaResults,
    percentageScore
  );
  
  return {
    essayId: options.essayId,
    studentId: options.studentId,
    rubricId,
    criteria: criteriaResults,
    score: totalScore,
    maxScore: maxPossibleScore,
    percentageScore,
    overallFeedback,
    gradedAt: new Date(),
    metadata: {
      modelUsed: "gpt-4",
      processingTime: Date.now() - options.startTime
    }
  };
}

module.exports = {
  gradeEssay
};
```

#### API Endpoints

```
POST /api/v1/ai/essays/grade
GET /api/v1/ai/essays/:id/results
```

### 2. Content Generation Service

The Content Generation Service helps instructors create course content, quizzes, and assignments.

#### Implementation

```javascript
// aiContentGeneration.service.js
const openai = require('../utils/openai');
const courseService = require('./course.service');
const contentUtils = require('../utils/content');

/**
 * Generate quiz questions based on course content
 * @param {string} courseId - The course ID
 * @param {string} moduleId - The module ID
 * @param {Object} options - Generation options
 * @returns {Promise<Array>} Generated questions
 */
async function generateQuizQuestions(courseId, moduleId, options = {}) {
  // Get module content
  const module = await courseService.getModuleContent(courseId, moduleId);
  
  // Extract key concepts
  const keyConcepts = contentUtils.extractKeyConcepts(module.content);
  
  // Generate questions for each concept
  const questions = [];
  
  for (const concept of keyConcepts) {
    const prompt = createQuestionGenerationPrompt(
      concept, 
      options.questionTypes || ['multiple-choice', 'true-false', 'short-answer'],
      options.difficulty || 'medium',
      options.count || 3
    );
    
    const completion = await openai.createCompletion({
      model: "gpt-4",
      prompt,
      max_tokens: 1000,
      temperature: 0.7
    });
    
    const parsedQuestions = parseQuestionResponse(completion.choices[0].text);
    questions.push(...parsedQuestions);
  }
  
  return questions.map(q => ({
    ...q,
    courseId,
    moduleId,
    generatedBy: 'ai',
    createdAt: new Date()
  }));
}

module.exports = {
  generateQuizQuestions,
  generateAssignmentPrompt,
  generateCourseOutline,
  enhanceContentReadability
};
```

#### API Endpoints

```
POST /api/v1/ai/content/quiz-questions
POST /api/v1/ai/content/assignment-prompt
POST /api/v1/ai/content/course-outline
POST /api/v1/ai/content/enhance-readability
```

### 3. Personalized Learning Service

The Personalized Learning Service analyzes student performance and creates customized learning paths.

#### Implementation

```javascript
// aiPersonalizedLearning.service.js
const tf = require('@tensorflow/tfjs-node');
const studentService = require('./student.service');
const courseService = require('./course.service');
const mlUtils = require('../utils/machine-learning');

/**
 * Generate a personalized learning path for a student
 * @param {string} studentId - The student ID
 * @param {string} courseId - The course ID
 * @returns {Promise<Object>} Personalized learning path
 */
async function generatePersonalizedPath(studentId, courseId) {
  // Get student performance data
  const studentData = await studentService.getStudentPerformanceData(studentId, courseId);
  
  // Get course structure
  const courseStructure = await courseService.getCourseStructureWithDependencies(courseId);
  
  // Load trained model
  const model = await tf.loadLayersModel(`file://${process.env.MODEL_PATH}/personalized-learning-model`);
  
  // Prepare input features
  const inputFeatures = mlUtils.prepareStudentFeatures(studentData);
  
  // Make predictions
  const predictions = model.predict(tf.tensor([inputFeatures]));
  const conceptScores = predictions.arraySync()[0];
  
  // Map predictions to course concepts
  const conceptStrengths = courseStructure.concepts.map((concept, index) => ({
    conceptId: concept.id,
    conceptName: concept.name,
    strength: conceptScores[index],
    status: getConceptStatus(conceptScores[index])
  }));
  
  // Generate learning path based on concept strengths
  const learningPath = generatePath(
    courseStructure, 
    conceptStrengths,
    studentData.learningStyle
  );
  
  return {
    studentId,
    courseId,
    conceptStrengths,
    learningPath,
    generatedAt: new Date(),
    expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // 7 days
  };
}

module.exports = {
  generatePersonalizedPath,
  identifyKnowledgeGaps,
  recommendSupplementaryMaterials,
  adaptContentToLearningStyle
};
```

#### API Endpoints

```
POST /api/v1/ai/personalized-learning/generate-path
GET /api/v1/ai/personalized-learning/knowledge-gaps/:studentId
GET /api/v1/ai/personalized-learning/recommendations/:studentId
POST /api/v1/ai/personalized-learning/adapt-content
```

### 4. Predictive Analytics Service

The Predictive Analytics Service forecasts student performance and identifies at-risk students.

#### Implementation

```javascript
// aiPredictiveAnalytics.service.js
const tf = require('@tensorflow/tfjs-node');
const analyticsService = require('./analytics.service');
const studentService = require('./student.service');

/**
 * Predict student success probability
 * @param {string} studentId - The student ID
 * @param {string} courseId - The course ID
 * @returns {Promise<Object>} Success prediction
 */
async function predictStudentSuccess(studentId, courseId) {
  // Get student engagement data
  const engagementData = await analyticsService.getStudentEngagementData(studentId, courseId);
  
  // Get performance data
  const performanceData = await studentService.getStudentPerformanceData(studentId, courseId);
  
  // Prepare features
  const features = [
    ...engagementData.weeklyLoginCount,
    ...engagementData.contentCompletionRate,
    ...engagementData.averageAssignmentScore,
    ...engagementData.forumParticipationRate,
    ...performanceData.quizScores,
    ...performanceData.assignmentScores,
    performanceData.attendanceRate,
    engagementData.averageSessionDuration
  ];
  
  // Load model
  const model = await tf.loadLayersModel(`file://${process.env.MODEL_PATH}/student-success-prediction`);
  
  // Make prediction
  const prediction = model.predict(tf.tensor([features]));
  const successProbability = prediction.arraySync()[0][0];
  
  // Determine risk level
  const riskLevel = getRiskLevel(successProbability);
  
  // Generate intervention recommendations
  const interventions = generateInterventions(riskLevel, engagementData, performanceData);
  
  return {
    studentId,
    courseId,
    successProbability,
    riskLevel,
    interventions,
    predictedAt: new Date(),
    nextPredictionDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // 7 days
  };
}

module.exports = {
  predictStudentSuccess,
  identifyAtRiskStudents,
  forecastCourseCompletion,
  analyzeEngagementPatterns
};
```

#### API Endpoints

```
GET /api/v1/ai/analytics/student-success/:studentId/:courseId
GET /api/v1/ai/analytics/at-risk-students/:courseId
GET /api/v1/ai/analytics/completion-forecast/:courseId
GET /api/v1/ai/analytics/engagement-patterns/:courseId
```

## Integration with Frontend

### AI Service Hook

```jsx
// useAIService.js
import { useState, useCallback } from 'react';
import axios from 'axios';

export function useAIService(serviceName) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [result, setResult] = useState(null);
  
  const callService = useCallback(async (endpoint, payload) => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await axios.post(`/api/v1/ai/${serviceName}/${endpoint}`, payload);
      setResult(response.data);
      return response.data;
    } catch (err) {
      setError(err.response?.data?.message || err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [serviceName]);
  
  return {
    loading,
    error,
    result,
    callService
  };
}
```

### Example Usage

```jsx
// EssayGradingComponent.jsx
import React, { useState } from 'react';
import { useAIService } from '../hooks/useAIService';
import { Button, Spinner, Alert, GradingResult } from '../components/common';

const EssayGradingComponent = ({ essayId, rubricId, essayText }) => {
  const { 
    loading, 
    error, 
    result: gradingResult, 
    callService 
  } = useAIService('essays');
  
  const handleGradeEssay = async () => {
    try {
      await callService('grade', {
        essayId,
        rubricId,
        essayText,
        options: {
          includeGrammarCheck: true,
          provideSuggestions: true
        }
      });
    } catch (err) {
      console.error('Error grading essay:', err);
    }
  };
  
  return (
    <div className="essay-grading-container">
      <h2>AI Essay Grading</h2>
      
      <Button 
        onClick={handleGradeEssay} 
        disabled={loading}
        variant="primary"
      >
        {loading ? <Spinner size="sm" /> : 'Grade Essay'}
      </Button>
      
      {error && (
        <Alert variant="danger">
          Error: {error}
        </Alert>
      )}
      
      {gradingResult && (
        <GradingResult result={gradingResult} />
      )}
    </div>
  );
};

export default EssayGradingComponent;
```

## AI Service Configuration

The AI services are configured through environment variables and configuration files:

```javascript
// config/ai.config.js
module.exports = {
  openai: {
    apiKey: process.env.OPENAI_API_KEY,
    organization: process.env.OPENAI_ORGANIZATION,
    defaultModel: 'gpt-4',
    timeout: 30000
  },
  tensorflow: {
    modelPath: process.env.MODEL_PATH || './models',
    gpuMemory: process.env.TF_GPU_MEMORY_LIMIT || 4096
  },
  services: {
    essayGrading: {
      enabled: process.env.ENABLE_ESSAY_GRADING === 'true',
      maxEssayLength: parseInt(process.env.MAX_ESSAY_LENGTH || '10000'),
      defaultRubricId: process.env.DEFAULT_RUBRIC_ID
    },
    contentGeneration: {
      enabled: process.env.ENABLE_CONTENT_GENERATION === 'true',
      defaultQuestionCount: parseInt(process.env.DEFAULT_QUESTION_COUNT || '5')
    },
    personalizedLearning: {
      enabled: process.env.ENABLE_PERSONALIZED_LEARNING === 'true',
      pathRefreshInterval: parseInt(process.env.PATH_REFRESH_INTERVAL || '604800000') // 7 days
    },
    predictiveAnalytics: {
      enabled: process.env.ENABLE_PREDICTIVE_ANALYTICS === 'true',
      predictionInterval: parseInt(process.env.PREDICTION_INTERVAL || '86400000') // 1 day
    }
  }
};
```

## Security and Privacy

### Data Protection

- All AI services follow strict data protection guidelines
- Student data is anonymized before processing when possible
- Data retention policies limit storage of AI-processed data
- All AI service usage is logged for audit purposes

### Model Security

- AI models are regularly updated with security patches
- Model weights are encrypted at rest
- Access to model endpoints is restricted by role-based permissions
- Rate limiting prevents abuse of AI services

## Performance Considerations

### Caching Strategy

- Common AI-generated content is cached to reduce API calls
- Personalized results use time-based cache invalidation
- High-frequency requests implement request coalescing

### Scaling

- AI services are designed as microservices for independent scaling
- Resource-intensive operations use worker queues
- Batch processing for large datasets
- Automatic scaling based on request volume

## Future Enhancements (Phase 10)

- **Advanced NLP Models**: Implement domain-specific fine-tuned models
- **Multimodal Learning**: Add support for image and audio analysis
- **Reinforcement Learning**: Implement RL for adaptive content sequencing
- **Federated Learning**: Privacy-preserving distributed model training
- **Explainable AI**: Enhance transparency of AI decision-making

## Implementation Checklist

- [x] Essay Grading Service
- [x] Content Generation Service
- [x] Personalized Learning Service
- [x] Predictive Analytics Service
- [ ] Advanced NLP Models (Phase 10)
- [ ] Multimodal Learning (Phase 10)

## Support and Resources

- **API Documentation**: See the [API Reference](../api/overview.md) for detailed endpoint information
- **AI Integration Guide**: See the [AI Integration Documentation](./ai-integration.md) for integration details
- **Model Documentation**: See the [AI Model Documentation](./ai-models.md) for model details
- **Support Contact**: ai-support@coursefunnels.com
