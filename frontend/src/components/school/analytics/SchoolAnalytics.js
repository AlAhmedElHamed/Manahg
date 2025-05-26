import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { FaChartLine, FaMoneyBillWave, FaUserGraduate, FaChalkboardTeacher, FaBook } from 'react-icons/fa';
import './analytics.css';
import RevenueAnalytics from './RevenueAnalytics';
import EngagementAnalytics from './EngagementAnalytics';
import TeacherPerformance from './TeacherPerformance';
import CoursePopularity from './CoursePopularity';

const SchoolAnalytics = () => {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState('revenue');
  const [isLoading, setIsLoading] = useState(true);
  const [analyticsData, setAnalyticsData] = useState(null);

  useEffect(() => {
    // Fetch analytics data
    const fetchAnalyticsData = async () => {
      setIsLoading(true);
      try {
        // In a real application, this would be an API call
        // For now, we'll use mock data
        const mockData = {
          revenue: generateMockRevenueData(),
          engagement: generateMockEngagementData(),
          teachers: generateMockTeacherData(),
          courses: generateMockCourseData()
        };
        
        setAnalyticsData(mockData);
      } catch (error) {
        console.error('Error fetching analytics data:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchAnalyticsData();
  }, []);

  if (isLoading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>{t('common.loading', 'Loading...')}</p>
      </div>
    );
  }

  return (
    <div className="school-analytics">
      <div className="page-header">
        <div className="header-content">
          <h1 className="page-title">{t('school.analytics', 'School Analytics')}</h1>
          <p className="page-description">{t('school.analyticsDesc', 'Comprehensive analytics and insights for your school performance.')}</p>
        </div>
      </div>

      <div className="analytics-tabs">
        <div 
          className={`tab-item ${activeTab === 'revenue' ? 'active' : ''}`}
          onClick={() => setActiveTab('revenue')}
        >
          <FaMoneyBillWave />
          <span>{t('school.revenueAnalytics', 'Revenue Analytics')}</span>
        </div>
        <div 
          className={`tab-item ${activeTab === 'engagement' ? 'active' : ''}`}
          onClick={() => setActiveTab('engagement')}
        >
          <FaUserGraduate />
          <span>{t('school.engagementMetrics', 'Engagement Metrics')}</span>
        </div>
        <div 
          className={`tab-item ${activeTab === 'teachers' ? 'active' : ''}`}
          onClick={() => setActiveTab('teachers')}
        >
          <FaChalkboardTeacher />
          <span>{t('school.teacherPerformance', 'Teacher Performance')}</span>
        </div>
        <div 
          className={`tab-item ${activeTab === 'courses' ? 'active' : ''}`}
          onClick={() => setActiveTab('courses')}
        >
          <FaBook />
          <span>{t('school.coursePopularity', 'Course Popularity')}</span>
        </div>
      </div>

      <div className="tab-content">
        {activeTab === 'revenue' && analyticsData && (
          <RevenueAnalytics data={analyticsData.revenue} />
        )}
        
        {activeTab === 'engagement' && analyticsData && (
          <EngagementAnalytics data={analyticsData.engagement} />
        )}
        
        {activeTab === 'teachers' && analyticsData && (
          <TeacherPerformance data={analyticsData.teachers} />
        )}
        
        {activeTab === 'courses' && analyticsData && (
          <CoursePopularity data={analyticsData.courses} />
        )}
      </div>
    </div>
  );
};

// Helper functions to generate mock data
function generateMockRevenueData() {
  // Generate monthly revenue data for the past 12 months
  const months = [
    'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 
    'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
  ];
  
  const currentMonth = new Date().getMonth();
  const lastTwelveMonths = [];
  
  for (let i = 0; i < 12; i++) {
    const monthIndex = (currentMonth - i + 12) % 12;
    lastTwelveMonths.unshift(months[monthIndex]);
  }
  
  return {
    summary: {
      totalRevenue: Math.floor(Math.random() * 500000) + 100000,
      monthlyAverage: Math.floor(Math.random() * 50000) + 10000,
      yearlyGrowth: Math.floor(Math.random() * 30) + 5,
      projectedAnnual: Math.floor(Math.random() * 700000) + 300000
    },
    monthlyRevenue: lastTwelveMonths.map(month => ({
      month,
      revenue: Math.floor(Math.random() * 50000) + 10000
    })),
    courseRevenue: [
      { name: 'Web Development', revenue: Math.floor(Math.random() * 50000) + 10000 },
      { name: 'Digital Marketing', revenue: Math.floor(Math.random() * 40000) + 8000 },
      { name: 'Graphic Design', revenue: Math.floor(Math.random() * 30000) + 6000 },
      { name: 'Business', revenue: Math.floor(Math.random() * 45000) + 9000 },
      { name: 'Data Science', revenue: Math.floor(Math.random() * 55000) + 11000 }
    ],
    paymentMethods: [
      { method: 'Credit Card', percentage: 65 },
      { method: 'PayPal', percentage: 20 },
      { method: 'Bank Transfer', percentage: 10 },
      { method: 'Other', percentage: 5 }
    ]
  };
}

function generateMockEngagementData() {
  // Generate engagement metrics
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  
  return {
    summary: {
      activeStudents: Math.floor(Math.random() * 500) + 100,
      averageDailyLogins: Math.floor(Math.random() * 200) + 50,
      averageSessionDuration: Math.floor(Math.random() * 30) + 10,
      completionRate: Math.floor(Math.random() * 30) + 70
    },
    dailyLogins: days.map(day => ({
      day,
      logins: Math.floor(Math.random() * 200) + 50
    })),
    contentEngagement: [
      { type: 'Video Lessons', engagement: Math.floor(Math.random() * 30) + 70 },
      { type: 'Quizzes', engagement: Math.floor(Math.random() * 20) + 60 },
      { type: 'Assignments', engagement: Math.floor(Math.random() * 25) + 50 },
      { type: 'Discussion Forums', engagement: Math.floor(Math.random() * 40) + 40 },
      { type: 'Live Sessions', engagement: Math.floor(Math.random() * 35) + 65 }
    ],
    deviceUsage: [
      { device: 'Desktop', percentage: Math.floor(Math.random() * 20) + 40 },
      { device: 'Mobile', percentage: Math.floor(Math.random() * 20) + 30 },
      { device: 'Tablet', percentage: Math.floor(Math.random() * 10) + 10 }
    ],
    timeOfDay: [
      { time: 'Morning (6AM-12PM)', percentage: Math.floor(Math.random() * 15) + 20 },
      { time: 'Afternoon (12PM-6PM)', percentage: Math.floor(Math.random() * 15) + 25 },
      { time: 'Evening (6PM-12AM)', percentage: Math.floor(Math.random() * 15) + 35 },
      { time: 'Night (12AM-6AM)', percentage: Math.floor(Math.random() * 10) + 5 }
    ]
  };
}

function generateMockTeacherData() {
  // Generate teacher performance data
  return {
    summary: {
      totalTeachers: Math.floor(Math.random() * 30) + 10,
      averageRating: ((Math.random() * 1) + 4).toFixed(1),
      topPerformer: 'Sarah Johnson',
      mostActiveTeacher: 'Michael Chen'
    },
    teacherRatings: [
      { name: 'Sarah Johnson', rating: 4.9, students: 87, courses: 4 },
      { name: 'Michael Chen', rating: 4.7, students: 65, courses: 3 },
      { name: 'Emily Rodriguez', rating: 4.8, students: 92, courses: 5 },
      { name: 'David Kim', rating: 4.6, students: 78, courses: 3 },
      { name: 'Jessica Lee', rating: 4.5, students: 62, courses: 2 }
    ],
    courseCompletionRates: [
      { name: 'Sarah Johnson', rate: 92 },
      { name: 'Michael Chen', rate: 88 },
      { name: 'Emily Rodriguez', rate: 90 },
      { name: 'David Kim', rate: 85 },
      { name: 'Jessica Lee', rate: 82 }
    ],
    studentSatisfaction: [
      { name: 'Sarah Johnson', satisfaction: 95 },
      { name: 'Michael Chen', satisfaction: 92 },
      { name: 'Emily Rodriguez', satisfaction: 94 },
      { name: 'David Kim', satisfaction: 89 },
      { name: 'Jessica Lee', satisfaction: 87 }
    ],
    teacherActivity: [
      { name: 'Sarah Johnson', activity: 85 },
      { name: 'Michael Chen', activity: 90 },
      { name: 'Emily Rodriguez', activity: 82 },
      { name: 'David Kim', activity: 78 },
      { name: 'Jessica Lee', activity: 75 }
    ]
  };
}

function generateMockCourseData() {
  // Generate course popularity data
  return {
    summary: {
      totalCourses: Math.floor(Math.random() * 50) + 20,
      mostPopularCourse: 'Advanced Web Development',
      averageEnrollment: Math.floor(Math.random() * 50) + 20,
      highestRatedCourse: 'UI/UX Design Principles'
    },
    popularCourses: [
      { name: 'Advanced Web Development', enrollments: 248, rating: 4.8 },
      { name: 'Digital Marketing Fundamentals', enrollments: 215, rating: 4.6 },
      { name: 'UI/UX Design Principles', enrollments: 192, rating: 4.9 },
      { name: 'Data Science Basics', enrollments: 178, rating: 4.7 },
      { name: 'Business Strategy', enrollments: 156, rating: 4.5 }
    ],
    categoryDistribution: [
      { category: 'Web Development', percentage: 35 },
      { category: 'Digital Marketing', percentage: 25 },
      { category: 'Design', percentage: 20 },
      { category: 'Business', percentage: 15 },
      { category: 'Data Science', percentage: 5 }
    ],
    completionRates: [
      { name: 'Advanced Web Development', rate: 82 },
      { name: 'Digital Marketing Fundamentals', rate: 78 },
      { name: 'UI/UX Design Principles', rate: 85 },
      { name: 'Data Science Basics', rate: 75 },
      { name: 'Business Strategy', rate: 80 }
    ],
    averageRatings: [
      { name: 'Advanced Web Development', rating: 4.8 },
      { name: 'Digital Marketing Fundamentals', rating: 4.6 },
      { name: 'UI/UX Design Principles', rating: 4.9 },
      { name: 'Data Science Basics', rating: 4.7 },
      { name: 'Business Strategy', rating: 4.5 }
    ]
  };
}

export default SchoolAnalytics;
