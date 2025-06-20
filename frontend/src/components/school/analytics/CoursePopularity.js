import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  PieChart, Pie, Cell, LineChart, Line
} from 'recharts';
import { FaBook, FaStar, FaUsers, FaChartLine, FaSearch } from 'react-icons/fa';
const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8'];

const CoursePopularity = ({ data }) => {
  const { t } = useTranslation('courses');
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  
  if (!data) {
    return <div>{t('common.noData', 'No data available')}</div>;
  }

  const handleCourseSelect = (course) => {
    setSelectedCourse(course === selectedCourse ? null : course);
  };

  const filteredCourses = data.popularCourses.filter(course => 
    course.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="course-popularity">
      <div className="analytics-summary">
        <div className="summary-card">
          <div className="card-icon">
            <FaBook />
          </div>
          <div className="card-content">
            <h3>{t('school.totalCourses', 'Total Courses')}</h3>
            <p className="card-value">{data.summary.totalCourses}</p>
          </div>
        </div>
        
        <div className="summary-card">
          <div className="card-icon">
            <FaUsers />
          </div>
          <div className="card-content">
            <h3>{t('school.mostPopularCourse', 'Most Popular Course')}</h3>
            <p className="card-value">{data.summary.mostPopularCourse}</p>
          </div>
        </div>
        
        <div className="summary-card">
          <div className="card-icon">
            <FaChartLine />
          </div>
          <div className="card-content">
            <h3>{t('school.averageEnrollment', 'Avg. Enrollment')}</h3>
            <p className="card-value">{data.summary.averageEnrollment} {t('school.students', 'students')}</p>
          </div>
        </div>
        
        <div className="summary-card">
          <div className="card-icon">
            <FaStar />
          </div>
          <div className="card-content">
            <h3>{t('school.highestRatedCourse', 'Highest Rated')}</h3>
            <p className="card-value">{data.summary.highestRatedCourse}</p>
          </div>
        </div>
      </div>

      <div className="course-search-filter">
        <div className="search-container">
          <FaSearch className="search-icon" />
          <input
            type="text"
            placeholder={t('school.searchCourses', 'Search courses...')}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
        </div>
      </div>

      <div className="course-popularity-table">
        <h2>{t('school.popularCourses', 'Popular Courses')}</h2>
        <div className="table-container">
          <table className="popularity-table">
            <thead>
              <tr>
                <th>{t('school.courseName', 'Course Name')}</th>
                <th>{t('school.enrollments', 'Enrollments')}</th>
                <th>{t('school.rating', 'Rating')}</th>
                <th>{t('school.completionRate', 'Completion Rate')}</th>
                <th>{t('school.action', 'Action')}</th>
              </tr>
            </thead>
            <tbody>
              {filteredCourses.map((course, index) => {
                const completionRate = data.completionRates.find(c => c.name === course.name)?.rate || 0;
                
                return (
                  <tr 
                    key={index} 
                    className={selectedCourse === course.name ? 'selected-row' : ''}
                    onClick={() => handleCourseSelect(course.name)}
                  >
                    <td>{course.name}</td>
                    <td>{course.enrollments}</td>
                    <td>
                      <div className="rating-stars">
                        {course.rating.toFixed(1)} 
                        <span className="star-icon"><FaStar /></span>
                      </div>
                    </td>
                    <td>{completionRate}%</td>
                    <td>
                      <button 
                        className="view-details-btn"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleCourseSelect(course.name);
                        }}
                      >
                        {selectedCourse === course.name 
                          ? t('common.hide', 'Hide') 
                          : t('common.view', 'View')}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <div className="analytics-charts">
        <div className="chart-container">
          <h2>{t('school.enrollmentsByPopularity', 'Enrollments by Popularity')}</h2>
          <div className="chart-wrapper">
            <ResponsiveContainer width="100%" height={300}>
              <BarChart
                data={data.popularCourses}
                margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar 
                  dataKey="enrollments" 
                  name={t('school.enrollments', 'Enrollments')}
                  fill="#8884d8"
                >
                  {data.popularCourses.map((entry, index) => (
                    <Cell 
                      key={`cell-${index}`} 
                      fill={selectedCourse === entry.name ? '#FF8042' : '#8884d8'} 
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="chart-row">
          <div className="chart-container half-width">
            <h2>{t('school.categoryDistribution', 'Category Distribution')}</h2>
            <div className="chart-wrapper">
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={data.categoryDistribution}
                    cx="50%"
                    cy="50%"
                    labelLine={true}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="percentage"
                    nameKey="category"
                    label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                  >
                    {data.categoryDistribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => `${value}%`} />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="chart-container half-width">
            <h2>{t('school.courseRatings', 'Course Ratings')}</h2>
            <div className="chart-wrapper">
              <ResponsiveContainer width="100%" height={300}>
                <BarChart
                  data={data.averageRatings}
                  margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis domain={[0, 5]} />
                  <Tooltip />
                  <Legend />
                  <Bar 
                    dataKey="rating" 
                    name={t('school.rating', 'Rating')}
                    fill="#00C49F"
                  >
                    {data.averageRatings.map((entry, index) => (
                      <Cell 
                        key={`cell-${index}`} 
                        fill={selectedCourse === entry.name ? '#FF8042' : '#00C49F'} 
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        <div className="chart-container">
          <h2>{t('school.completionRates', 'Course Completion Rates')}</h2>
          <div className="chart-wrapper">
            <ResponsiveContainer width="100%" height={300}>
              <BarChart
                data={data.completionRates}
                margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis domain={[0, 100]} />
                <Tooltip formatter={(value) => `${value}%`} />
                <Legend />
                <Bar 
                  dataKey="rate" 
                  name={t('school.completionRate', 'Completion Rate')}
                  fill="#0088FE"
                >
                  {data.completionRates.map((entry, index) => (
                    <Cell 
                      key={`cell-${index}`} 
                      fill={selectedCourse === entry.name ? '#FF8042' : '#0088FE'} 
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="analytics-insights">
        <h2>{t('school.courseInsights', 'Course Insights')}</h2>
        <div className="insights-container">
          <div className="insight-card">
            <h3>{t('school.mostEnrollments', 'Most Enrollments')}</h3>
            <p>{data.popularCourses[0].name}</p>
            <p className="insight-value">{data.popularCourses[0].enrollments} {t('school.students', 'students')}</p>
          </div>
          
          <div className="insight-card">
            <h3>{t('school.highestRated', 'Highest Rated')}</h3>
            <p>{data.averageRatings.reduce((max, course) => max.rating > course.rating ? max : course).name}</p>
            <p className="insight-value">
              {data.averageRatings.reduce((max, course) => max.rating > course.rating ? max : course).rating.toFixed(1)} 
              <span className="star-icon"><FaStar /></span>
            </p>
          </div>
          
          <div className="insight-card">
            <h3>{t('school.bestCompletion', 'Best Completion')}</h3>
            <p>{data.completionRates.reduce((max, course) => max.rate > course.rate ? max : course).name}</p>
            <p className="insight-value">
              {data.completionRates.reduce((max, course) => max.rate > course.rate ? max : course).rate}% 
              {t('school.completion', 'completion')}
            </p>
          </div>
          
          <div className="insight-card">
            <h3>{t('school.dominantCategory', 'Dominant Category')}</h3>
            <p>{data.categoryDistribution[0].category}</p>
            <p className="insight-value">{data.categoryDistribution[0].percentage}% {t('school.ofCourses', 'of courses')}</p>
          </div>
        </div>
      </div>

      <div className="course-recommendations">
        <h2>{t('school.recommendations', 'Recommendations')}</h2>
        <div className="recommendations-container">
          <div className="recommendation-card">
            <h3>{t('school.expandCategories', 'Expand Categories')}</h3>
            <p>{t('school.categoryRecommendation', 'Consider expanding course offerings in Data Science, which currently represents only a small percentage of your catalog but shows strong engagement.')}</p>
          </div>
          
          <div className="recommendation-card">
            <h3>{t('school.improveCompletionRates', 'Improve Completion Rates')}</h3>
            <p>{t('school.completionRecommendation', 'Focus on improving completion rates for Data Science Basics by adding more interactive elements and progress tracking features.')}</p>
          </div>
          
          <div className="recommendation-card">
            <h3>{t('school.promoteCourses', 'Promote Courses')}</h3>
            <p>{t('school.promotionRecommendation', 'Highlight UI/UX Design Principles in marketing materials as it has the highest satisfaction rating among all courses.')}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CoursePopularity;

