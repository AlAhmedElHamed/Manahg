# CourseFunnels Interactive Onboarding System

This document details the implementation and configuration of the interactive onboarding system in the CourseFunnels platform. The system is designed to guide new users through the platform's features and help them achieve their first success milestones.

## System Architecture

The interactive onboarding system consists of several interconnected components:

```
┌─────────────────────┐      ┌─────────────────────┐      ┌─────────────────────┐
│                     │      │                     │      │                     │
│  Onboarding Engine  │◄────►│  Onboarding Flows   │◄────►│  Progress Tracker   │
│                     │      │                     │      │                     │
└─────────────────────┘      └─────────────────────┘      └─────────────────────┘
          ▲                            ▲                            ▲
          │                            │                            │
          ▼                            ▼                            ▼
┌─────────────────────┐      ┌─────────────────────┐      ┌─────────────────────┐
│                     │      │                     │      │                     │
│   UI Components     │◄────►│   User Profiles     │◄────►│   Analytics System  │
│                     │      │                     │      │                     │
└─────────────────────┘      └─────────────────────┘      └─────────────────────┘
```

## Core Components

### Onboarding Engine

The Onboarding Engine is the central controller that manages the onboarding experience:

```javascript
// src/components/onboarding/OnboardingEngine.js
import React, { useEffect, useState } from 'react';
import { useUser } from '../../contexts/UserContext';
import { OnboardingFlow } from './OnboardingFlow';
import { ProgressTracker } from './ProgressTracker';

export const OnboardingEngine = () => {
  const { user, updateUserProfile } = useUser();
  const [currentFlow, setCurrentFlow] = useState(null);
  const [progress, setProgress] = useState({});
  
  useEffect(() => {
    // Determine appropriate onboarding flow based on user role and profile
    const flow = determineOnboardingFlow(user);
    setCurrentFlow(flow);
    
    // Load existing progress
    const savedProgress = loadOnboardingProgress(user.id);
    setProgress(savedProgress);
  }, [user]);
  
  const handleStepComplete = (stepId) => {
    const updatedProgress = {
      ...progress,
      [stepId]: {
        completed: true,
        completedAt: new Date().toISOString()
      }
    };
    
    setProgress(updatedProgress);
    saveOnboardingProgress(user.id, updatedProgress);
    
    // Check if flow is complete
    if (isFlowComplete(currentFlow, updatedProgress)) {
      updateUserProfile({ onboardingCompleted: true });
    }
  };
  
  if (!currentFlow) return null;
  
  return (
    <div className="onboarding-container">
      <OnboardingFlow 
        flow={currentFlow}
        progress={progress}
        onStepComplete={handleStepComplete}
      />
      <ProgressTracker 
        flow={currentFlow}
        progress={progress}
      />
    </div>
  );
};
```

### Onboarding Flows

Onboarding flows define the sequence of steps for different user types:

```javascript
// src/data/onboardingFlows.js
export const instructorOnboardingFlow = {
  id: 'instructor-onboarding',
  title: 'Instructor Onboarding',
  description: 'Get started creating and selling your courses',
  steps: [
    {
      id: 'profile-setup',
      title: 'Complete Your Profile',
      description: 'Add your bio, profile picture, and expertise areas',
      target: '/settings/profile',
      completionCriteria: {
        type: 'profile_fields',
        fields: ['bio', 'avatar', 'expertise']
      }
    },
    {
      id: 'create-course',
      title: 'Create Your First Course',
      description: 'Set up the basic structure of your course',
      target: '/courses/create',
      completionCriteria: {
        type: 'entity_created',
        entity: 'course'
      }
    },
    {
      id: 'add-content',
      title: 'Add Course Content',
      description: 'Create modules and lessons for your course',
      target: '/courses/{courseId}/content',
      completionCriteria: {
        type: 'entity_count',
        entity: 'lesson',
        count: 3
      },
      dependsOn: ['create-course']
    },
    {
      id: 'setup-pricing',
      title: 'Set Up Course Pricing',
      description: 'Configure pricing and payment options',
      target: '/courses/{courseId}/pricing',
      completionCriteria: {
        type: 'field_configured',
        entity: 'course',
        field: 'price'
      },
      dependsOn: ['create-course']
    },
    {
      id: 'create-funnel',
      title: 'Create Sales Funnel',
      description: 'Set up a funnel to market your course',
      target: '/funnels/create',
      completionCriteria: {
        type: 'entity_created',
        entity: 'funnel'
      }
    }
  ]
};

export const studentOnboardingFlow = {
  id: 'student-onboarding',
  title: 'Student Onboarding',
  description: 'Get started learning on our platform',
  steps: [
    {
      id: 'profile-setup',
      title: 'Complete Your Profile',
      description: 'Add your learning goals and interests',
      target: '/settings/profile',
      completionCriteria: {
        type: 'profile_fields',
        fields: ['learning_goals', 'interests']
      }
    },
    {
      id: 'browse-courses',
      title: 'Browse Courses',
      description: 'Explore courses in your areas of interest',
      target: '/courses',
      completionCriteria: {
        type: 'page_viewed',
        pageCount: 3,
        pagePattern: '/courses/*'
      }
    },
    {
      id: 'enroll-course',
      title: 'Enroll in a Course',
      description: 'Enroll in your first course',
      target: '/courses',
      completionCriteria: {
        type: 'entity_created',
        entity: 'enrollment'
      }
    },
    {
      id: 'complete-lesson',
      title: 'Complete Your First Lesson',
      description: 'Start learning by completing a lesson',
      target: '/learn/{courseId}',
      completionCriteria: {
        type: 'lesson_completed',
        count: 1
      },
      dependsOn: ['enroll-course']
    }
  ]
};

// Map user roles to onboarding flows
export const flowsByRole = {
  instructor: instructorOnboardingFlow,
  student: studentOnboardingFlow,
  admin: adminOnboardingFlow
};
```

### Progress Tracker

The Progress Tracker monitors and displays user progress through the onboarding flow:

```javascript
// src/components/onboarding/ProgressTracker.js
import React from 'react';
import { ProgressBar } from '../ui/ProgressBar';
import { StepList } from './StepList';

export const ProgressTracker = ({ flow, progress }) => {
  const completedSteps = Object.values(progress).filter(step => step.completed).length;
  const totalSteps = flow.steps.length;
  const percentComplete = Math.round((completedSteps / totalSteps) * 100);
  
  return (
    <div className="onboarding-progress">
      <h3>Your Onboarding Progress</h3>
      <ProgressBar 
        percent={percentComplete} 
        label={`${completedSteps} of ${totalSteps} complete`} 
      />
      <StepList 
        steps={flow.steps}
        progress={progress}
      />
    </div>
  );
};
```

## UI Components

### Onboarding Modal

The Onboarding Modal provides step-by-step guidance:

```javascript
// src/components/onboarding/OnboardingModal.js
import React from 'react';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';

export const OnboardingModal = ({ 
  isOpen, 
  onClose, 
  step, 
  onComplete, 
  onSkip 
}) => {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={step.title}
      className="onboarding-modal"
    >
      <div className="onboarding-modal-content">
        <p>{step.description}</p>
        
        {step.mediaUrl && (
          <div className="onboarding-media">
            {step.mediaType === 'video' ? (
              <video src={step.mediaUrl} controls />
            ) : (
              <img src={step.mediaUrl} alt={step.title} />
            )}
          </div>
        )}
        
        <div className="onboarding-actions">
          <Button onClick={onComplete} variant="primary">
            {step.buttonText || 'Mark as Complete'}
          </Button>
          
          {step.skippable && (
            <Button onClick={onSkip} variant="text">
              Skip for now
            </Button>
          )}
        </div>
      </div>
    </Modal>
  );
};
```

### Guided Tour

The Guided Tour component provides interactive walkthroughs of specific features:

```javascript
// src/components/onboarding/GuidedTour.js
import React, { useState, useEffect } from 'react';
import Joyride, { STATUS } from 'react-joyride';

export const GuidedTour = ({ 
  steps, 
  run, 
  onComplete, 
  onSkip,
  continuous = true,
  showProgress = true,
  showSkipButton = true
}) => {
  const [tourState, setTourState] = useState({
    run,
    steps,
    stepIndex: 0
  });
  
  useEffect(() => {
    setTourState(prevState => ({
      ...prevState,
      run,
      steps
    }));
  }, [run, steps]);
  
  const handleCallback = (data) => {
    const { status, index } = data;
    
    if ([STATUS.FINISHED, STATUS.SKIPPED].includes(status)) {
      setTourState(prevState => ({
        ...prevState,
        run: false
      }));
      
      if (status === STATUS.FINISHED && onComplete) {
        onComplete();
      }
      
      if (status === STATUS.SKIPPED && onSkip) {
        onSkip();
      }
    }
  };
  
  return (
    <Joyride
      {...tourState}
      callback={handleCallback}
      continuous={continuous}
      showProgress={showProgress}
      showSkipButton={showSkipButton}
      styles={{
        options: {
          primaryColor: '#3498db',
          textColor: '#333',
          zIndex: 10000
        }
      }}
    />
  );
};
```

### Onboarding Checklist

The Onboarding Checklist provides a persistent view of onboarding tasks:

```javascript
// src/components/onboarding/OnboardingChecklist.js
import React, { useState } from 'react';
import { Collapse } from '../ui/Collapse';
import { ChecklistItem } from '../ui/ChecklistItem';
import { Icon } from '../ui/Icon';

export const OnboardingChecklist = ({ flow, progress, onStepClick }) => {
  const [expanded, setExpanded] = useState(true);
  
  const completedSteps = Object.values(progress).filter(step => step.completed).length;
  const totalSteps = flow.steps.length;
  
  const toggleExpanded = () => {
    setExpanded(!expanded);
  };
  
  return (
    <div className="onboarding-checklist">
      <div className="checklist-header" onClick={toggleExpanded}>
        <h3>Getting Started</h3>
        <div className="checklist-summary">
          <span>{completedSteps} of {totalSteps} complete</span>
          <Icon name={expanded ? 'chevron-up' : 'chevron-down'} />
        </div>
      </div>
      
      <Collapse isOpen={expanded}>
        <div className="checklist-items">
          {flow.steps.map(step => {
            const stepProgress = progress[step.id] || { completed: false };
            const isAvailable = !step.dependsOn || step.dependsOn.every(
              dependencyId => progress[dependencyId]?.completed
            );
            
            return (
              <ChecklistItem
                key={step.id}
                title={step.title}
                completed={stepProgress.completed}
                disabled={!isAvailable}
                onClick={() => onStepClick(step)}
              />
            );
          })}
        </div>
      </Collapse>
    </div>
  );
};
```

## Integration with User Profiles

The onboarding system integrates with user profiles to track progress and personalize the experience:

```javascript
// src/services/onboardingService.js
import { getUserProfile, updateUserProfile } from './userService';
import { flowsByRole } from '../data/onboardingFlows';
import { trackEvent } from './analyticsService';

export const determineOnboardingFlow = (user) => {
  // Check if user has a custom flow assigned
  if (user.customOnboardingFlow) {
    return getCustomFlow(user.customOnboardingFlow);
  }
  
  // Otherwise use role-based flow
  return flowsByRole[user.role] || flowsByRole.student;
};

export const loadOnboardingProgress = async (userId) => {
  const profile = await getUserProfile(userId);
  return profile.onboardingProgress || {};
};

export const saveOnboardingProgress = async (userId, progress) => {
  await updateUserProfile(userId, { onboardingProgress: progress });
  
  // Track progress in analytics
  trackEvent('onboarding_progress_updated', {
    userId,
    completedSteps: Object.keys(progress).filter(key => progress[key].completed)
  });
  
  return progress;
};

export const isFlowComplete = (flow, progress) => {
  return flow.steps.every(step => progress[step.id]?.completed);
};

export const resetOnboarding = async (userId) => {
  await updateUserProfile(userId, { 
    onboardingProgress: {},
    onboardingCompleted: false
  });
  
  trackEvent('onboarding_reset', { userId });
};
```

## Completion Criteria Handlers

The system includes handlers for different types of completion criteria:

```javascript
// src/services/completionCriteriaHandlers.js
export const completionHandlers = {
  // Check if profile fields are completed
  profile_fields: (criteria, user) => {
    return criteria.fields.every(field => 
      user.profile && user.profile[field] && user.profile[field].trim() !== ''
    );
  },
  
  // Check if an entity has been created
  entity_created: async (criteria, user) => {
    const count = await getEntityCount(criteria.entity, user.id);
    return count > 0;
  },
  
  // Check if entity count meets threshold
  entity_count: async (criteria, user) => {
    const count = await getEntityCount(criteria.entity, user.id);
    return count >= criteria.count;
  },
  
  // Check if a field has been configured
  field_configured: async (criteria, user) => {
    const entity = await getLatestEntity(criteria.entity, user.id);
    return entity && entity[criteria.field] !== undefined && entity[criteria.field] !== null;
  },
  
  // Check if pages have been viewed
  page_viewed: (criteria, user, analytics) => {
    const pageViews = analytics.getPageViews(user.id);
    const matchingViews = pageViews.filter(view => {
      // Match against pattern like /courses/*
      if (criteria.pagePattern) {
        const pattern = criteria.pagePattern.replace('*', '.*');
        const regex = new RegExp(`^${pattern}$`);
        return regex.test(view.path);
      }
      return false;
    });
    
    return matchingViews.length >= criteria.pageCount;
  },
  
  // Check if lessons have been completed
  lesson_completed: async (criteria, user) => {
    const completedLessons = await getCompletedLessons(user.id);
    return completedLessons.length >= criteria.count;
  }
};
```

## Analytics Integration

The onboarding system integrates with analytics to track user progress and identify improvement opportunities:

```javascript
// src/services/onboardingAnalytics.js
import { trackEvent } from './analyticsService';

export const trackOnboardingStarted = (userId, flowId) => {
  trackEvent('onboarding_started', {
    userId,
    flowId,
    timestamp: new Date().toISOString()
  });
};

export const trackStepViewed = (userId, flowId, stepId) => {
  trackEvent('onboarding_step_viewed', {
    userId,
    flowId,
    stepId,
    timestamp: new Date().toISOString()
  });
};

export const trackStepCompleted = (userId, flowId, stepId, timeSpent) => {
  trackEvent('onboarding_step_completed', {
    userId,
    flowId,
    stepId,
    timeSpent,
    timestamp: new Date().toISOString()
  });
};

export const trackStepSkipped = (userId, flowId, stepId) => {
  trackEvent('onboarding_step_skipped', {
    userId,
    flowId,
    stepId,
    timestamp: new Date().toISOString()
  });
};

export const trackOnboardingCompleted = (userId, flowId, totalTimeSpent) => {
  trackEvent('onboarding_completed', {
    userId,
    flowId,
    totalTimeSpent,
    timestamp: new Date().toISOString()
  });
};

export const getOnboardingMetrics = async (flowId, dateRange) => {
  // Retrieve analytics data for the specified flow and date range
  const data = await queryAnalytics('onboarding_metrics', {
    flowId,
    startDate: dateRange.start,
    endDate: dateRange.end
  });
  
  return {
    startRate: data.startRate,
    completionRate: data.completionRate,
    averageTimeToComplete: data.avgTimeToComplete,
    dropOffPoints: data.dropOffPoints,
    stepCompletionRates: data.stepCompletionRates
  };
};
```

## Customization Options

The onboarding system can be customized by administrators:

```javascript
// src/components/admin/OnboardingCustomizer.js
import React, { useState, useEffect } from 'react';
import { DragDropContext, Droppable, Draggable } from 'react-beautiful-dnd';
import { 
  getOnboardingFlows, 
  updateOnboardingFlow,
  createOnboardingFlow
} from '../../services/adminService';
import { StepEditor } from './StepEditor';
import { Button } from '../ui/Button';

export const OnboardingCustomizer = () => {
  const [flows, setFlows] = useState([]);
  const [selectedFlow, setSelectedFlow] = useState(null);
  const [editingStep, setEditingStep] = useState(null);
  
  useEffect(() => {
    const loadFlows = async () => {
      const data = await getOnboardingFlows();
      setFlows(data);
      if (data.length > 0) {
        setSelectedFlow(data[0]);
      }
    };
    
    loadFlows();
  }, []);
  
  const handleFlowSelect = (flow) => {
    setSelectedFlow(flow);
    setEditingStep(null);
  };
  
  const handleStepEdit = (step) => {
    setEditingStep(step);
  };
  
  const handleStepSave = async (updatedStep) => {
    const updatedFlow = {
      ...selectedFlow,
      steps: selectedFlow.steps.map(step => 
        step.id === updatedStep.id ? updatedStep : step
      )
    };
    
    await updateOnboardingFlow(updatedFlow);
    setSelectedFlow(updatedFlow);
    setEditingStep(null);
  };
  
  const handleDragEnd = async (result) => {
    if (!result.destination) return;
    
    const steps = Array.from(selectedFlow.steps);
    const [reorderedStep] = steps.splice(result.source.index, 1);
    steps.splice(result.destination.index, 0, reorderedStep);
    
    const updatedFlow = {
      ...selectedFlow,
      steps
    };
    
    await updateOnboardingFlow(updatedFlow);
    setSelectedFlow(updatedFlow);
  };
  
  const handleCreateFlow = async () => {
    const newFlow = {
      id: `flow-${Date.now()}`,
      title: 'New Onboarding Flow',
      description: 'Description of the new flow',
      steps: []
    };
    
    const createdFlow = await createOnboardingFlow(newFlow);
    setFlows([...flows, createdFlow]);
    setSelectedFlow(createdFlow);
  };
  
  if (!selectedFlow) {
    return (
      <div className="onboarding-customizer empty-state">
        <h2>No Onboarding Flows</h2>
        <p>Create your first onboarding flow to get started.</p>
        <Button onClick={handleCreateFlow} variant="primary">
          Create Flow
        </Button>
      </div>
    );
  }
  
  return (
    <div className="onboarding-customizer">
      <div className="flow-selector">
        <h2>Onboarding Flows</h2>
        <ul>
          {flows.map(flow => (
            <li 
              key={flow.id}
              className={flow.id === selectedFlow.id ? 'active' : ''}
              onClick={() => handleFlowSelect(flow)}
            >
              {flow.title}
            </li>
          ))}
        </ul>
        <Button onClick={handleCreateFlow} variant="secondary">
          Create New Flow
        </Button>
      </div>
      
      <div className="flow-editor">
        <h2>{selectedFlow.title}</h2>
        <p>{selectedFlow.description}</p>
        
        <h3>Steps</h3>
        <DragDropContext onDragEnd={handleDragEnd}>
          <Droppable droppableId="steps">
            {(provided) => (
              <ul
                {...provided.droppableProps}
                ref={provided.innerRef}
                className="step-list"
              >
                {selectedFlow.steps.map((step, index) => (
                  <Draggable key={step.id} draggableId={step.id} index={index}>
                    {(provided) => (
                      <li
                        ref={provided.innerRef}
                        {...provided.draggableProps}
                        {...provided.dragHandleProps}
                        className="step-item"
                        onClick={() => handleStepEdit(step)}
                      >
                        <span className="step-number">{index + 1}</span>
                        <span className="step-title">{step.title}</span>
                      </li>
                    )}
                  </Draggable>
                ))}
                {provided.placeholder}
              </ul>
            )}
          </Droppable>
        </DragDropContext>
        
        <Button 
          onClick={() => handleStepEdit({ id: `step-${Date.now()}` })}
          variant="secondary"
        >
          Add Step
        </Button>
      </div>
      
      {editingStep && (
        <StepEditor
          step={editingStep}
          isNew={!selectedFlow.steps.find(s => s.id === editingStep.id)}
          onSave={handleStepSave}
          onCancel={() => setEditingStep(null)}
        />
      )}
    </div>
  );
};
```

## Best Practices

### Designing Effective Onboarding

1. **Keep it focused**: Limit onboarding to essential tasks that provide immediate value
2. **Progressive disclosure**: Introduce features gradually, not all at once
3. **Contextual guidance**: Provide help in the context where users need it
4. **Show, don't tell**: Use visual demonstrations rather than lengthy text
5. **Celebrate milestones**: Acknowledge user progress to maintain motivation

### Implementation Guidelines

1. **Performance considerations**: Lazy-load onboarding content to minimize impact on initial load time
2. **Accessibility**: Ensure all onboarding components are fully accessible
3. **Testing**: Test onboarding flows with users of different experience levels
4. **Analytics**: Use data to continuously improve the onboarding experience
5. **Opt-out option**: Always provide a way for users to skip or exit onboarding

## Troubleshooting

### Common Issues

1. **Completion criteria not triggering**: Verify event tracking is properly implemented
2. **Steps appearing out of order**: Check dependency configuration
3. **UI conflicts**: Ensure z-index values are appropriate for modals and tooltips
4. **Performance issues**: Optimize media assets and lazy-load content

## Conclusion

The interactive onboarding system provides a structured, personalized introduction to the CourseFunnels platform. By guiding users through key features and helping them achieve initial success, the system increases engagement, reduces support requests, and improves user retention.
