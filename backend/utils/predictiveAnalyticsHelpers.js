/**
 * Predictive Analytics Helper Functions
 * Provides utility functions for predictive analytics calculations
 */

/**
 * Generate enrollment predictions based on historical data
 * @param {Array} historicalData - Historical enrollment data
 * @param {Number} months - Number of months to predict
 * @returns {Array} - Predicted enrollment data
 */
const generateEnrollmentPredictions = (historicalData, months) => {
  // In a real implementation, this would use a time series forecasting model
  // For this demo, we'll use a simple linear regression simulation
  
  if (!historicalData || historicalData.length === 0) {
    return [];
  }
  
  // Calculate simple trend
  const lastValue = historicalData[historicalData.length - 1].enrollments;
  const avgGrowth = calculateAverageGrowth(historicalData, 'enrollments');
  
  // Generate predictions
  const predictions = [];
  const lastDate = historicalData[historicalData.length - 1].date;
  const [lastYear, lastMonth] = lastDate.split('-').map(Number);
  
  for (let i = 1; i <= months; i++) {
    let predictionMonth = lastMonth + i;
    let predictionYear = lastYear;
    
    // Handle year rollover
    if (predictionMonth > 12) {
      predictionMonth = predictionMonth - 12;
      predictionYear += 1;
    }
    
    // Calculate predicted value with some randomness for realism
    const randomFactor = 0.9 + Math.random() * 0.2; // Random factor between 0.9 and 1.1
    const predictedValue = Math.max(0, Math.round((lastValue + (avgGrowth * i)) * randomFactor));
    
    predictions.push({
      date: `${predictionYear}-${predictionMonth.toString().padStart(2, '0')}`,
      enrollments: predictedValue,
      isPrediction: true
    });
  }
  
  return predictions;
};

/**
 * Generate revenue predictions based on historical data
 * @param {Array} historicalData - Historical revenue data
 * @param {Number} months - Number of months to predict
 * @returns {Array} - Predicted revenue data
 */
const generateRevenuePredictions = (historicalData, months) => {
  // Similar to enrollment predictions but for revenue
  
  if (!historicalData || historicalData.length === 0) {
    return [];
  }
  
  // Calculate simple trend
  const lastValue = historicalData[historicalData.length - 1].revenue;
  const avgGrowth = calculateAverageGrowth(historicalData, 'revenue');
  
  // Generate predictions
  const predictions = [];
  const lastDate = historicalData[historicalData.length - 1].date;
  const [lastYear, lastMonth] = lastDate.split('-').map(Number);
  
  for (let i = 1; i <= months; i++) {
    let predictionMonth = lastMonth + i;
    let predictionYear = lastYear;
    
    // Handle year rollover
    if (predictionMonth > 12) {
      predictionMonth = predictionMonth - 12;
      predictionYear += 1;
    }
    
    // Calculate predicted value with some randomness for realism
    const randomFactor = 0.9 + Math.random() * 0.2; // Random factor between 0.9 and 1.1
    const predictedValue = Math.max(0, Math.round((lastValue + (avgGrowth * i)) * randomFactor));
    
    predictions.push({
      date: `${predictionYear}-${predictionMonth.toString().padStart(2, '0')}`,
      revenue: predictedValue,
      isPrediction: true
    });
  }
  
  return predictions;
};

/**
 * Calculate average growth from historical data
 * @param {Array} data - Historical data
 * @param {String} field - Field to calculate growth for
 * @returns {Number} - Average growth
 */
const calculateAverageGrowth = (data, field) => {
  if (data.length < 2) {
    return 0;
  }
  
  let totalGrowth = 0;
  for (let i = 1; i < data.length; i++) {
    totalGrowth += data[i][field] - data[i-1][field];
  }
  
  return totalGrowth / (data.length - 1);
};

/**
 * Calculate growth rate between historical and predicted data
 * @param {Array} historicalData - Historical data
 * @param {Array} predictedData - Predicted data
 * @param {String} field - Field to calculate growth rate for (default: 'enrollments')
 * @returns {Number} - Growth rate percentage
 */
const calculateGrowthRate = (historicalData, predictedData, field = 'enrollments') => {
  if (!historicalData || historicalData.length === 0 || !predictedData || predictedData.length === 0) {
    return 0;
  }
  
  const lastHistorical = historicalData[historicalData.length - 1][field];
  const lastPredicted = predictedData[predictedData.length - 1][field];
  
  if (lastHistorical === 0) {
    return 0;
  }
  
  return parseFloat(((lastPredicted - lastHistorical) / lastHistorical * 100).toFixed(2));
};

/**
 * Analyze factors affecting enrollment
 * @param {String} schoolId - School ID
 * @returns {Array} - Factors affecting enrollment
 */
const analyzeEnrollmentFactors = async (schoolId) => {
  // In a real implementation, this would use a machine learning model
  // For this demo, we'll return simulated factors
  
  return [
    {
      factor: 'Course Variety',
      impact: 'high',
      correlation: 0.85,
      recommendation: 'Adding more diverse courses could increase enrollments by 15-20%'
    },
    {
      factor: 'Marketing Campaigns',
      impact: 'medium',
      correlation: 0.65,
      recommendation: 'Current campaigns show moderate effectiveness, consider targeting new demographics'
    },
    {
      factor: 'Pricing Strategy',
      impact: 'high',
      correlation: 0.78,
      recommendation: 'Current pricing is optimal for retention but may be limiting new enrollments'
    },
    {
      factor: 'Seasonal Trends',
      impact: 'medium',
      correlation: 0.62,
      recommendation: 'Enrollments peak in January and September, consider special promotions in slower months'
    },
    {
      factor: 'Student Satisfaction',
      impact: 'high',
      correlation: 0.91,
      recommendation: 'High correlation between positive reviews and new enrollments'
    }
  ];
};

/**
 * Analyze revenue streams
 * @param {String} schoolId - School ID
 * @returns {Array} - Revenue streams breakdown
 */
const analyzeRevenueStreams = async (schoolId) => {
  // In a real implementation, this would query actual revenue data
  // For this demo, we'll return simulated revenue streams
  
  return [
    {
      stream: 'Course Enrollments',
      percentage: 65,
      trend: 'increasing',
      amount: 65000
    },
    {
      stream: 'Subscription Plans',
      percentage: 20,
      trend: 'stable',
      amount: 20000
    },
    {
      stream: 'Certification Fees',
      percentage: 10,
      trend: 'increasing',
      amount: 10000
    },
    {
      stream: 'Premium Content',
      percentage: 5,
      trend: 'stable',
      amount: 5000
    }
  ];
};

/**
 * Analyze factors affecting revenue
 * @param {String} schoolId - School ID
 * @returns {Array} - Factors affecting revenue
 */
const analyzeRevenueFactors = async (schoolId) => {
  // In a real implementation, this would use a machine learning model
  // For this demo, we'll return simulated factors
  
  return [
    {
      factor: 'Course Pricing',
      impact: 'high',
      correlation: 0.88,
      recommendation: 'Premium courses show highest revenue per student'
    },
    {
      factor: 'Subscription Retention',
      impact: 'high',
      correlation: 0.92,
      recommendation: 'Increasing subscription retention by 5% could increase annual revenue by 15%'
    },
    {
      factor: 'Certification Offerings',
      impact: 'medium',
      correlation: 0.67,
      recommendation: 'Industry-recognized certifications show strong revenue potential'
    },
    {
      factor: 'Upselling Success',
      impact: 'medium',
      correlation: 0.72,
      recommendation: 'Current upselling strategies are effective but could be optimized'
    }
  ];
};

/**
 * Analyze course success factors
 * @param {String} courseId - Course ID
 * @returns {Object} - Success factors analysis
 */
const analyzeCourseSuccessFactors = async (courseId) => {
  // In a real implementation, this would use a machine learning model
  // For this demo, we'll return simulated success factors
  
  return {
    contentFactors: [
      {
        factor: 'Video Length',
        impact: 'high',
        finding: 'Videos between 6-9 minutes show highest completion rates'
      },
      {
        factor: 'Quiz Frequency',
        impact: 'high',
        finding: 'Courses with quizzes every 2-3 lessons show better knowledge retention'
      },
      {
        factor: 'Interactive Elements',
        impact: 'medium',
        finding: 'Interactive elements increase engagement by approximately 35%'
      }
    ],
    engagementFactors: [
      {
        factor: 'Discussion Participation',
        impact: 'high',
        finding: 'Students who participate in discussions are 3x more likely to complete the course'
      },
      {
        factor: 'Instructor Feedback',
        impact: 'high',
        finding: 'Prompt instructor feedback correlates strongly with student satisfaction'
      },
      {
        factor: 'Peer Collaboration',
        impact: 'medium',
        finding: 'Group projects show mixed results but generally improve practical skill development'
      }
    ],
    structuralFactors: [
      {
        factor: 'Course Pacing',
        impact: 'high',
        finding: 'Structured weekly release of content shows better completion rates than self-paced'
      },
      {
        factor: 'Assessment Difficulty',
        impact: 'medium',
        finding: 'Gradually increasing difficulty shows better student retention than consistent difficulty'
      },
      {
        factor: 'Content Sequencing',
        impact: 'high',
        finding: 'Building on previous concepts with clear prerequisites improves learning outcomes'
      }
    ]
  };
};

/**
 * Generate learning path recommendations for a student
 * @param {String} studentId - Student ID
 * @returns {Object} - Learning path recommendations
 */
const generateLearningPathRecommendations = async (studentId) => {
  // In a real implementation, this would use a recommendation system
  // For this demo, we'll return simulated recommendations
  
  return {
    nextCourseRecommendations: [
      {
        courseId: 'course123',
        title: 'Advanced JavaScript Programming',
        matchScore: 92,
        reasonCodes: ['skill_progression', 'interest_match', 'career_relevant']
      },
      {
        courseId: 'course456',
        title: 'React Framework Masterclass',
        matchScore: 87,
        reasonCodes: ['skill_progression', 'popular_next_step']
      },
      {
        courseId: 'course789',
        title: 'Full Stack Web Development',
        matchScore: 84,
        reasonCodes: ['career_relevant', 'complements_current_skills']
      }
    ],
    skillGaps: [
      {
        skill: 'Backend Development',
        currentLevel: 'beginner',
        recommendedCourses: ['course789', 'course101']
      },
      {
        skill: 'Database Design',
        currentLevel: 'intermediate',
        recommendedCourses: ['course202', 'course303']
      },
      {
        skill: 'API Development',
        currentLevel: 'beginner',
        recommendedCourses: ['course404', 'course505']
      }
    ],
    careerPathAlignment: {
      detectedPath: 'Full Stack Developer',
      completionPercentage: 45,
      nextMilestones: [
        'Backend Framework Proficiency',
        'Database Management',
        'API Design and Development'
      ]
    }
  };
};

/**
 * Generate school performance predictions
 * @param {String} schoolId - School ID
 * @returns {Object} - Performance predictions
 */
const generateSchoolPerformancePredictions = async (schoolId) => {
  // In a real implementation, this would use a machine learning model
  // For this demo, we'll return simulated predictions
  
  return {
    studentSuccess: {
      currentCompletionRate: 68,
      predictedCompletionRate: 75,
      confidenceInterval: [72, 78],
      factors: [
        'Improved course materials',
        'Enhanced student support',
        'Better onboarding process'
      ]
    },
    teacherEffectiveness: {
      currentRating: 4.2,
      predictedRating: 4.5,
      confidenceInterval: [4.3, 4.7],
      factors: [
        'Professional development initiatives',
        'Improved feedback mechanisms',
        'Enhanced teaching resources'
      ]
    },
    platformEngagement: {
      currentActiveUsers: 82,
      predictedActiveUsers: 88,
      confidenceInterval: [85, 91],
      factors: [
        'New interactive features',
        'Mobile app improvements',
        'Enhanced notification system'
      ]
    }
  };
};

module.exports = {
  generateEnrollmentPredictions,
  generateRevenuePredictions,
  calculateGrowthRate,
  analyzeEnrollmentFactors,
  analyzeRevenueStreams,
  analyzeRevenueFactors,
  analyzeCourseSuccessFactors,
  generateLearningPathRecommendations,
  generateSchoolPerformancePredictions
};
