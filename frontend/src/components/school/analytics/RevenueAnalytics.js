import React from 'react';
import { useTranslation } from 'react-i18next';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  PieChart, Pie, Cell, LineChart, Line
} from 'recharts';
import { FaMoneyBillWave, FaChartLine, FaCalendarAlt, FaCreditCard } from 'react-icons/fa';
const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8'];

const RevenueAnalytics = ({ data }) => {
  const { t } = useTranslation('courses');
  
  if (!data) {
    return <div>{t('common.noData', 'No data available')}</div>;
  }

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(value);
  };

  return (
    <div className="revenue-analytics">
      <div className="analytics-summary">
        <div className="summary-card">
          <div className="card-icon">
            <FaMoneyBillWave />
          </div>
          <div className="card-content">
            <h3>{t('school.totalRevenue', 'Total Revenue')}</h3>
            <p className="card-value">{formatCurrency(data.summary.totalRevenue)}</p>
          </div>
        </div>
        
        <div className="summary-card">
          <div className="card-icon">
            <FaCalendarAlt />
          </div>
          <div className="card-content">
            <h3>{t('school.monthlyAverage', 'Monthly Average')}</h3>
            <p className="card-value">{formatCurrency(data.summary.monthlyAverage)}</p>
          </div>
        </div>
        
        <div className="summary-card">
          <div className="card-icon">
            <FaChartLine />
          </div>
          <div className="card-content">
            <h3>{t('school.yearlyGrowth', 'Yearly Growth')}</h3>
            <p className="card-value">{data.summary.yearlyGrowth}%</p>
          </div>
        </div>
        
        <div className="summary-card">
          <div className="card-icon">
            <FaCreditCard />
          </div>
          <div className="card-content">
            <h3>{t('school.projectedAnnual', 'Projected Annual')}</h3>
            <p className="card-value">{formatCurrency(data.summary.projectedAnnual)}</p>
          </div>
        </div>
      </div>

      <div className="analytics-charts">
        <div className="chart-container">
          <h2>{t('school.monthlyRevenue', 'Monthly Revenue')}</h2>
          <div className="chart-wrapper">
            <ResponsiveContainer width="100%" height={300}>
              <LineChart
                data={data.monthlyRevenue}
                margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis tickFormatter={(value) => `$${value / 1000}k`} />
                <Tooltip formatter={(value) => formatCurrency(value)} />
                <Legend />
                <Line 
                  type="monotone" 
                  dataKey="revenue" 
                  name={t('school.revenue', 'Revenue')}
                  stroke="#8884d8" 
                  activeDot={{ r: 8 }} 
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="chart-container">
          <h2>{t('school.courseRevenue', 'Revenue by Course')}</h2>
          <div className="chart-wrapper">
            <ResponsiveContainer width="100%" height={300}>
              <BarChart
                data={data.courseRevenue}
                margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis tickFormatter={(value) => `$${value / 1000}k`} />
                <Tooltip formatter={(value) => formatCurrency(value)} />
                <Legend />
                <Bar 
                  dataKey="revenue" 
                  name={t('school.revenue', 'Revenue')}
                  fill="#82ca9d" 
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="chart-container">
          <h2>{t('school.paymentMethods', 'Payment Methods')}</h2>
          <div className="chart-wrapper">
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={data.paymentMethods}
                  cx="50%"
                  cy="50%"
                  labelLine={true}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="percentage"
                  nameKey="method"
                  label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                >
                  {data.paymentMethods.map((entry, index) => (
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

      <div className="analytics-insights">
        <h2>{t('school.revenueInsights', 'Revenue Insights')}</h2>
        <div className="insights-container">
          <div className="insight-card">
            <h3>{t('school.topPerformingCourse', 'Top Performing Course')}</h3>
            <p>{data.courseRevenue[0].name}</p>
            <p className="insight-value">{formatCurrency(data.courseRevenue[0].revenue)}</p>
          </div>
          
          <div className="insight-card">
            <h3>{t('school.growthTrend', 'Growth Trend')}</h3>
            <p>{t('school.yearOverYear', 'Year over Year')}</p>
            <p className="insight-value positive">+{data.summary.yearlyGrowth}%</p>
          </div>
          
          <div className="insight-card">
            <h3>{t('school.preferredPayment', 'Preferred Payment')}</h3>
            <p>{data.paymentMethods[0].method}</p>
            <p className="insight-value">{data.paymentMethods[0].percentage}%</p>
          </div>
          
          <div className="insight-card">
            <h3>{t('school.revenuePerStudent', 'Revenue Per Student')}</h3>
            <p>{t('school.average', 'Average')}</p>
            <p className="insight-value">{formatCurrency(Math.floor(data.summary.totalRevenue / 120))}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RevenueAnalytics;

