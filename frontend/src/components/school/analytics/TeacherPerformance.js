import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, Cell
} from 'recharts';
import { FaChalkboardTeacher, FaStar, FaGraduationCap, FaSmile, FaChartLine } from 'react-icons/fa';
const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8'];

const TeacherPerformance = ({ data }) => {
  const { t } = useTranslation('courses');
  const [selectedTeacher, setSelectedTeacher] = useState(null);
  
  if (!data) {
    return <div>{t('common.noData', 'No data available')}</div>;
  }

  const handleTeacherSelect = (teacher) => {
    setSelectedTeacher(teacher === selectedTeacher ? null : teacher);
  };

  // Create radar chart data for selected teacher or top performer
  const getTeacherPerformanceData = (teacherName) => {
    const teacher = data.teacherRatings.find(t => t.name === teacherName);
    if (!teacher) return [];

    const completionRate = data.courseCompletionRates.find(t => t.name === teacherName)?.rate || 0;
    const satisfaction = data.studentSatisfaction.find(t => t.name === teacherName)?.satisfaction || 0;
    const activity = data.teacherActivity.find(t => t.name === teacherName)?.activity || 0;

    return [
      { metric: t('school.rating', 'Rating'), value: teacher.rating * 20 }, // Scale 0-5 to 0-100
      { metric: t('school.students', 'Students'), value: teacher.students > 100 ? 100 : teacher.students },
      { metric: t('school.courses', 'Courses'), value: teacher.courses * 20 }, // Scale to 0-100
      { metric: t('school.completion', 'Completion'), value: completionRate },
      { metric: t('school.satisfaction', 'Satisfaction'), value: satisfaction },
      { metric: t('school.activity', 'Activity'), value: activity }
    ];
  };

  const teacherToShow = selectedTeacher || data.summary.topPerformer;
  const performanceData = getTeacherPerformanceData(teacherToShow);

  return (
    <div className="teacher-performance">
      <div className="analytics-summary">
        <div className="summary-card">
          <div className="card-icon">
            <FaChalkboardTeacher />
          </div>
          <div className="card-content">
            <h3>{t('school.totalTeachers', 'Total Teachers')}</h3>
            <p className="card-value">{data.summary.totalTeachers}</p>
          </div>
        </div>
        
        <div className="summary-card">
          <div className="card-icon">
            <FaStar />
          </div>
          <div className="card-content">
            <h3>{t('school.averageRating', 'Average Rating')}</h3>
            <p className="card-value">{data.summary.averageRating}/5.0</p>
          </div>
        </div>
        
        <div className="summary-card">
          <div className="card-icon">
            <FaGraduationCap />
          </div>
          <div className="card-content">
            <h3>{t('school.topPerformer', 'Top Performer')}</h3>
            <p className="card-value">{data.summary.topPerformer}</p>
          </div>
        </div>
        
        <div className="summary-card">
          <div className="card-icon">
            <FaChartLine />
          </div>
          <div className="card-content">
            <h3>{t('school.mostActiveTeacher', 'Most Active')}</h3>
            <p className="card-value">{data.summary.mostActiveTeacher}</p>
          </div>
        </div>
      </div>

      <div className="teacher-rating-table">
        <h2>{t('school.teacherRatings', 'Teacher Ratings')}</h2>
        <div className="table-container">
          <table className="performance-table">
            <thead>
              <tr>
                <th>{t('school.teacherName', 'Teacher Name')}</th>
                <th>{t('school.rating', 'Rating')}</th>
                <th>{t('school.students', 'Students')}</th>
                <th>{t('school.courses', 'Courses')}</th>
                <th>{t('school.completion', 'Completion')}</th>
                <th>{t('school.satisfaction', 'Satisfaction')}</th>
                <th>{t('school.action', 'Action')}</th>
              </tr>
            </thead>
            <tbody>
              {data.teacherRatings.map((teacher, index) => {
                const completionRate = data.courseCompletionRates.find(t => t.name === teacher.name)?.rate || 0;
                const satisfaction = data.studentSatisfaction.find(t => t.name === teacher.name)?.satisfaction || 0;
                
                return (
                  <tr 
                    key={index} 
                    className={selectedTeacher === teacher.name ? 'selected-row' : ''}
                    onClick={() => handleTeacherSelect(teacher.name)}
                  >
                    <td>{teacher.name}</td>
                    <td>
                      <div className="rating-stars">
                        {teacher.rating.toFixed(1)} 
                        <span className="star-icon"><FaStar /></span>
                      </div>
                    </td>
                    <td>{teacher.students}</td>
                    <td>{teacher.courses}</td>
                    <td>{completionRate}%</td>
                    <td>{satisfaction}%</td>
                    <td>
                      <button 
                        className="view-details-btn"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleTeacherSelect(teacher.name);
                        }}
                      >
                        {selectedTeacher === teacher.name 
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
          <h2>
            {t('school.teacherPerformanceProfile', 'Teacher Performance Profile')}: {teacherToShow}
          </h2>
          <div className="chart-wrapper">
            <ResponsiveContainer width="100%" height={400}>
              <RadarChart cx="50%" cy="50%" outerRadius="80%" data={performanceData}>
                <PolarGrid />
                <PolarAngleAxis dataKey="metric" />
                <PolarRadiusAxis angle={30} domain={[0, 100]} />
                <Radar 
                  name={t('school.performance', 'Performance')} 
                  dataKey="value" 
                  stroke="#8884d8" 
                  fill="#8884d8" 
                  fillOpacity={0.6} 
                />
                <Tooltip formatter={(value) => `${value}%`} />
                <Legend />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="chart-row">
          <div className="chart-container half-width">
            <h2>{t('school.completionRates', 'Course Completion Rates')}</h2>
            <div className="chart-wrapper">
              <ResponsiveContainer width="100%" height={300}>
                <BarChart
                  data={data.courseCompletionRates}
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
                    fill="#00C49F"
                  >
                    {data.courseCompletionRates.map((entry, index) => (
                      <Cell 
                        key={`cell-${index}`} 
                        fill={selectedTeacher === entry.name ? '#FF8042' : '#00C49F'} 
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="chart-container half-width">
            <h2>{t('school.studentSatisfaction', 'Student Satisfaction')}</h2>
            <div className="chart-wrapper">
              <ResponsiveContainer width="100%" height={300}>
                <BarChart
                  data={data.studentSatisfaction}
                  margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis domain={[0, 100]} />
                  <Tooltip formatter={(value) => `${value}%`} />
                  <Legend />
                  <Bar 
                    dataKey="satisfaction" 
                    name={t('school.satisfaction', 'Satisfaction')}
                    fill="#0088FE"
                  >
                    {data.studentSatisfaction.map((entry, index) => (
                      <Cell 
                        key={`cell-${index}`} 
                        fill={selectedTeacher === entry.name ? '#FF8042' : '#0088FE'} 
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>

      <div className="analytics-insights">
        <h2>{t('school.teacherInsights', 'Teacher Insights')}</h2>
        <div className="insights-container">
          <div className="insight-card">
            <h3>{t('school.highestRated', 'Highest Rated')}</h3>
            <p>{data.teacherRatings.reduce((max, teacher) => max.rating > teacher.rating ? max : teacher).name}</p>
            <p className="insight-value">
              {data.teacherRatings.reduce((max, teacher) => max.rating > teacher.rating ? max : teacher).rating.toFixed(1)} 
              <span className="star-icon"><FaStar /></span>
            </p>
          </div>
          
          <div className="insight-card">
            <h3>{t('school.mostStudents', 'Most Students')}</h3>
            <p>{data.teacherRatings.reduce((max, teacher) => max.students > teacher.students ? max : teacher).name}</p>
            <p className="insight-value">
              {data.teacherRatings.reduce((max, teacher) => max.students > teacher.students ? max : teacher).students} 
              {t('school.students', 'students')}
            </p>
          </div>
          
          <div className="insight-card">
            <h3>{t('school.bestCompletion', 'Best Completion')}</h3>
            <p>{data.courseCompletionRates.reduce((max, teacher) => max.rate > teacher.rate ? max : teacher).name}</p>
            <p className="insight-value">
              {data.courseCompletionRates.reduce((max, teacher) => max.rate > teacher.rate ? max : teacher).rate}% 
              {t('school.completion', 'completion')}
            </p>
          </div>
          
          <div className="insight-card">
            <h3>{t('school.highestSatisfaction', 'Highest Satisfaction')}</h3>
            <p>{data.studentSatisfaction.reduce((max, teacher) => max.satisfaction > teacher.satisfaction ? max : teacher).name}</p>
            <p className="insight-value">
              {data.studentSatisfaction.reduce((max, teacher) => max.satisfaction > teacher.satisfaction ? max : teacher).satisfaction}% 
              <span className="satisfaction-icon"><FaSmile /></span>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TeacherPerformance;

