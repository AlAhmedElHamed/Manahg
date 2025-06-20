import React from 'react';
import { useTranslation } from 'react-i18next';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  PieChart, Pie, Cell, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar
} from 'recharts';
import { FaUserGraduate, FaSignInAlt, FaClock, FaCheckCircle, FaMobileAlt } from 'react-icons/fa';
const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8'];

const EngagementAnalytics = ({ data }) => {
  const { t } = useTranslation('courses');
  
  if (!data) {
    return <div>{t('common.noData', 'No data available')}</div>;
  }

  return (
    <div className="engagement-analytics">
      <div className="analytics-summary">
        <div className="summary-card">
          <div className="card-icon">
            <FaUserGraduate />
          </div>
          <div className="card-content">
            <h3>{t('school.activeStudents', 'Active Students')}</h3>
            <p className="card-value">{data.summary.activeStudents}</p>
          </div>
        </div>
        
        <div className="summary-card">
          <div className="card-icon">
            <FaSignInAlt />
          </div>
          <div className="card-content">
            <h3>{t('school.averageDailyLogins', 'Avg. Daily Logins')}</h3>
            <p className="card-value">{data.summary.averageDailyLogins}</p>
          </div>
        </div>
        
        <div className="summary-card">
          <div className="card-icon">
            <FaClock />
          </div>
          <div className="card-content">
            <h3>{t('school.averageSessionDuration', 'Avg. Session Duration')}</h3>
            <p className="card-value">{data.summary.averageSessionDuration} min</p>
          </div>
        </div>
        
        <div className="summary-card">
          <div className="card-icon">
            <FaCheckCircle />
          </div>
          <div className="card-content">
            <h3>{t('school.completionRate', 'Completion Rate')}</h3>
            <p className="card-value">{data.summary.completionRate}%</p>
          </div>
        </div>
      </div>

      <div className="analytics-charts">
        <div className="chart-container">
          <h2>{t('school.dailyLogins', 'Daily Logins')}</h2>
          <div className="chart-wrapper">
            <ResponsiveContainer width="100%" height={300}>
              <BarChart
                data={data.dailyLogins}
                margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="day" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar 
                  dataKey="logins" 
                  name={t('school.logins', 'Logins')}
                  fill="#8884d8" 
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="chart-container">
          <h2>{t('school.contentEngagement', 'Content Engagement')}</h2>
          <div className="chart-wrapper">
            <ResponsiveContainer width="100%" height={300}>
              <RadarChart cx="50%" cy="50%" outerRadius="80%" data={data.contentEngagement}>
                <PolarGrid />
                <PolarAngleAxis dataKey="type" />
                <PolarRadiusAxis angle={30} domain={[0, 100]} />
                <Radar 
                  name={t('school.engagement', 'Engagement')} 
                  dataKey="engagement" 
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
            <h2>{t('school.deviceUsage', 'Device Usage')}</h2>
            <div className="chart-wrapper">
              <ResponsiveContainer width="100%" height={250}>
                <PieChart>
                  <Pie
                    data={data.deviceUsage}
                    cx="50%"
                    cy="50%"
                    labelLine={true}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="percentage"
                    nameKey="device"
                    label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                  >
                    {data.deviceUsage.map((entry, index) => (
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
            <h2>{t('school.timeOfDay', 'Time of Day')}</h2>
            <div className="chart-wrapper">
              <ResponsiveContainer width="100%" height={250}>
                <PieChart>
                  <Pie
                    data={data.timeOfDay}
                    cx="50%"
                    cy="50%"
                    labelLine={true}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="percentage"
                    nameKey="time"
                    label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                  >
                    {data.timeOfDay.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => `${value}%`} />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>

      <div className="analytics-insights">
        <h2>{t('school.engagementInsights', 'Engagement Insights')}</h2>
        <div className="insights-container">
          <div className="insight-card">
            <h3>{t('school.peakEngagementDay', 'Peak Engagement Day')}</h3>
            <p>{data.dailyLogins.reduce((max, day) => max.logins > day.logins ? max : day).day}</p>
            <p className="insight-value">{data.dailyLogins.reduce((max, day) => max.logins > day.logins ? max : day).logins} {t('school.logins', 'logins')}</p>
          </div>
          
          <div className="insight-card">
            <h3>{t('school.mostEngagingContent', 'Most Engaging Content')}</h3>
            <p>{data.contentEngagement.reduce((max, content) => max.engagement > content.engagement ? max : content).type}</p>
            <p className="insight-value">{data.contentEngagement.reduce((max, content) => max.engagement > content.engagement ? max : content).engagement}% {t('school.engagement', 'engagement')}</p>
          </div>
          
          <div className="insight-card">
            <h3>{t('school.primaryDevice', 'Primary Device')}</h3>
            <p>{data.deviceUsage[0].device}</p>
            <p className="insight-value">{data.deviceUsage[0].percentage}% {t('school.usage', 'usage')}</p>
          </div>
          
          <div className="insight-card">
            <h3>{t('school.peakUsageTime', 'Peak Usage Time')}</h3>
            <p>{data.timeOfDay.reduce((max, time) => max.percentage > time.percentage ? max : time).time}</p>
            <p className="insight-value">{data.timeOfDay.reduce((max, time) => max.percentage > time.percentage ? max : time).percentage}% {t('school.activity', 'activity')}</p>
          </div>
        </div>
      </div>

      <div className="engagement-recommendations">
        <h2>{t('school.recommendations', 'Recommendations')}</h2>
        <div className="recommendations-container">
          <div className="recommendation-card">
            <h3>{t('school.increaseEngagement', 'Increase Engagement')}</h3>
            <p>{t('school.engagementRecommendation', 'Schedule more interactive content during peak usage times to maximize student participation.')}</p>
          </div>
          
          <div className="recommendation-card">
            <h3>{t('school.deviceOptimization', 'Device Optimization')}</h3>
            <p>{t('school.deviceRecommendation', 'Optimize course content for mobile devices to better serve the significant portion of students using smartphones.')}</p>
          </div>
          
          <div className="recommendation-card">
            <h3>{t('school.contentImprovement', 'Content Improvement')}</h3>
            <p>{t('school.contentRecommendation', 'Focus on improving engagement for assignments and discussion forums which currently have lower engagement rates.')}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EngagementAnalytics;

