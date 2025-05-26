/**
 * Mock data generator for analytics dashboard
 * This file provides functions to generate realistic mock data for the analytics dashboard
 */

// Generate random number between min and max (inclusive)
const randomBetween = (min, max) => Math.floor(Math.random() * (max - min + 1) + min);

// Generate random date between start and end date
const randomDate = (start, end) => {
  return new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
};

// Generate sales data for a given time period
export const generateSalesData = (days = 30) => {
  const data = [];
  const endDate = new Date();
  const startDate = new Date();
  startDate.setDate(endDate.getDate() - days);
  
  let currentDate = new Date(startDate);
  let totalRevenue = 0;
  
  while (currentDate <= endDate) {
    const sales = randomBetween(5, 30);
    const revenue = sales * randomBetween(20, 100);
    totalRevenue += revenue;
    
    data.push({
      date: new Date(currentDate),
      sales,
      revenue,
      refunds: randomBetween(0, Math.max(1, Math.floor(sales * 0.1))),
    });
    
    currentDate.setDate(currentDate.getDate() + 1);
  }
  
  return {
    dailyData: data,
    summary: {
      totalSales: data.reduce((sum, item) => sum + item.sales, 0),
      totalRevenue,
      totalRefunds: data.reduce((sum, item) => sum + item.refunds, 0),
      averageOrderValue: totalRevenue / data.reduce((sum, item) => sum + item.sales, 0)
    }
  };
};

// Generate student engagement data
export const generateEngagementData = (days = 30) => {
  const data = [];
  const endDate = new Date();
  const startDate = new Date();
  startDate.setDate(endDate.getDate() - days);
  
  let currentDate = new Date(startDate);
  
  while (currentDate <= endDate) {
    data.push({
      date: new Date(currentDate),
      activeUsers: randomBetween(100, 500),
      courseCompletions: randomBetween(5, 30),
      averageTimeSpent: randomBetween(15, 120), // minutes
      lessonViews: randomBetween(200, 1000),
      quizAttempts: randomBetween(50, 200),
      quizCompletions: randomBetween(30, 150),
    });
    
    currentDate.setDate(currentDate.getDate() + 1);
  }
  
  return {
    dailyData: data,
    summary: {
      totalActiveUsers: data.reduce((sum, item) => sum + item.activeUsers, 0),
      totalCourseCompletions: data.reduce((sum, item) => sum + item.courseCompletions, 0),
      averageTimeSpent: data.reduce((sum, item) => sum + item.averageTimeSpent, 0) / data.length,
      totalLessonViews: data.reduce((sum, item) => sum + item.lessonViews, 0),
      totalQuizAttempts: data.reduce((sum, item) => sum + item.quizAttempts, 0),
      totalQuizCompletions: data.reduce((sum, item) => sum + item.quizCompletions, 0),
      completionRate: (data.reduce((sum, item) => sum + item.quizCompletions, 0) / data.reduce((sum, item) => sum + item.quizAttempts, 0)) * 100
    }
  };
};

// Generate funnel conversion data
export const generateFunnelData = (days = 30) => {
  const funnels = [
    { id: 1, name: 'Main Sales Funnel' },
    { id: 2, name: 'Webinar Registration Funnel' },
    { id: 3, name: 'Free Course Funnel' },
    { id: 4, name: 'Affiliate Promotion Funnel' },
    { id: 5, name: 'Email Sequence Funnel' }
  ];
  
  const funnelData = funnels.map(funnel => {
    const visitors = randomBetween(1000, 5000);
    const optins = randomBetween(Math.floor(visitors * 0.2), Math.floor(visitors * 0.5));
    const sales = randomBetween(Math.floor(optins * 0.05), Math.floor(optins * 0.2));
    
    const steps = [
      { name: 'Landing Page', visitors, conversionRate: 100 },
      { name: 'Opt-in Page', visitors: optins, conversionRate: (optins / visitors) * 100 },
      { name: 'Sales Page', visitors: Math.floor(optins * 0.7), conversionRate: (Math.floor(optins * 0.7) / optins) * 100 },
      { name: 'Checkout', visitors: sales, conversionRate: (sales / Math.floor(optins * 0.7)) * 100 },
      { name: 'Thank You', visitors: sales, conversionRate: 100 }
    ];
    
    return {
      ...funnel,
      steps,
      summary: {
        totalVisitors: visitors,
        totalConversions: sales,
        conversionRate: (sales / visitors) * 100,
        revenue: sales * randomBetween(50, 200)
      }
    };
  });
  
  return {
    funnels: funnelData,
    summary: {
      totalVisitors: funnelData.reduce((sum, funnel) => sum + funnel.summary.totalVisitors, 0),
      totalConversions: funnelData.reduce((sum, funnel) => sum + funnel.summary.totalConversions, 0),
      averageConversionRate: funnelData.reduce((sum, funnel) => sum + funnel.summary.conversionRate, 0) / funnelData.length,
      totalRevenue: funnelData.reduce((sum, funnel) => sum + funnel.summary.revenue, 0)
    }
  };
};

// Generate course data
export const generateCourseData = () => {
  const courses = [
    { id: 1, name: 'Introduction to Digital Marketing', category: 'Marketing' },
    { id: 2, name: 'Advanced Web Development', category: 'Development' },
    { id: 3, name: 'Social Media Strategy', category: 'Marketing' },
    { id: 4, name: 'Data Science Fundamentals', category: 'Data Science' },
    { id: 5, name: 'UI/UX Design Principles', category: 'Design' },
    { id: 6, name: 'Mobile App Development', category: 'Development' },
    { id: 7, name: 'Content Marketing Mastery', category: 'Marketing' },
    { id: 8, name: 'Machine Learning Basics', category: 'Data Science' },
    { id: 9, name: 'Graphic Design for Beginners', category: 'Design' },
    { id: 10, name: 'E-commerce Strategy', category: 'Business' }
  ];
  
  return courses.map(course => {
    const enrollments = randomBetween(50, 500);
    const completions = randomBetween(Math.floor(enrollments * 0.3), Math.floor(enrollments * 0.8));
    const revenue = enrollments * randomBetween(30, 150);
    const rating = (randomBetween(35, 50) / 10).toFixed(1);
    
    return {
      ...course,
      enrollments,
      completions,
      completionRate: (completions / enrollments) * 100,
      revenue,
      averageRating: rating,
      reviewCount: randomBetween(10, 100)
    };
  });
};

// Generate student data
export const generateStudentData = (count = 100) => {
  const students = [];
  
  for (let i = 0; i < count; i++) {
    const enrollmentDate = randomDate(new Date(2024, 0, 1), new Date());
    const coursesEnrolled = randomBetween(1, 5);
    const coursesCompleted = randomBetween(0, coursesEnrolled);
    
    students.push({
      id: i + 1,
      name: `Student ${i + 1}`,
      email: `student${i + 1}@example.com`,
      enrollmentDate,
      coursesEnrolled,
      coursesCompleted,
      completionRate: (coursesCompleted / coursesEnrolled) * 100,
      totalSpent: coursesEnrolled * randomBetween(30, 150),
      lastActive: randomDate(enrollmentDate, new Date()),
      engagementScore: randomBetween(1, 100)
    });
  }
  
  return students;
};

// Generate all analytics data
export const generateAllAnalyticsData = (days = 30) => {
  return {
    sales: generateSalesData(days),
    engagement: generateEngagementData(days),
    funnels: generateFunnelData(days),
    courses: generateCourseData(),
    students: generateStudentData(100)
  };
};

export default {
  generateSalesData,
  generateEngagementData,
  generateFunnelData,
  generateCourseData,
  generateStudentData,
  generateAllAnalyticsData
};
