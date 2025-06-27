import React from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, 
  CartesianGrid, Tooltip, Legend, 
  ResponsiveContainer, LabelList 
} from 'recharts';
import './ConversionChart.css';

const ConversionChart = ({ data }) => {
  // If no data is provided, show sample data
  const chartData = data?.length > 0 ? data : [
    { name: 'Landing Page', visitors: 1000, conversions: 800, rate: 80 },
    { name: 'Opt-in Form', visitors: 800, conversions: 500, rate: 62.5 },
    { name: 'Sales Page', visitors: 500, conversions: 200, rate: 40 },
    { name: 'Checkout', visitors: 200, conversions: 150, rate: 75 },
    { name: 'Thank You', visitors: 150, conversions: 150, rate: 100 }
  ];
  
  // Custom tooltip to show conversion rate
  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="conversion-chart-tooltip">
          <p className="tooltip-label">{`${label}`}</p>
          <p className="tooltip-visitors">
            <span className="tooltip-key">Visitors:</span> 
            <span className="tooltip-value">{payload[0].value}</span>
          </p>
          <p className="tooltip-conversions">
            <span className="tooltip-key">Conversions:</span> 
            <span className="tooltip-value">{payload[1].value}</span>
          </p>
          <p className="tooltip-rate">
            <span className="tooltip-key">Rate:</span> 
            <span className="tooltip-value">{`${payload[0].payload.rate}%`}</span>
          </p>
        </div>
      );
    }
    return null;
  };
  
  // Custom label for conversion rate
  const renderCustomizedLabel = (props) => {
    const { x, y, width, height, value } = props;
    const radius = 10;
    
    return (
      <g>
        <circle cx={x + width / 2} cy={y - radius} r={radius} fill="#8884d8" />
        <text 
          x={x + width / 2} 
          y={y - radius} 
          fill="#fff"
          textAnchor="middle" 
          dominantBaseline="middle"
          fontSize={10}
        >
          {`${value}%`}
        </text>
      </g>
    );
  };
  
  return (
    <div className="conversion-chart">
      <ResponsiveContainer width="100%" height={400}>
        <BarChart
          data={chartData}
          margin={{
            top: 30,
            right: 30,
            left: 20,
            bottom: 5,
          }}
        >
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="name" />
          <YAxis />
          <Tooltip content={<CustomTooltip />} />
          <Legend />
          <Bar 
            dataKey="visitors" 
            fill="#8884d8" 
            name="Visitors"
            barSize={40}
          />
          <Bar 
            dataKey="conversions" 
            fill="#82ca9d" 
            name="Conversions"
            barSize={40}
          >
            <LabelList 
              dataKey="rate" 
              position="top" 
              content={renderCustomizedLabel} 
            />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
      
      <div className="conversion-chart-legend">
        <div className="legend-item">
          <div className="legend-color visitors"></div>
          <span>Visitors</span>
        </div>
        <div className="legend-item">
          <div className="legend-color conversions"></div>
          <span>Conversions</span>
        </div>
        <div className="legend-item">
          <div className="legend-color rate"></div>
          <span>Conversion Rate</span>
        </div>
      </div>
    </div>
  );
};

export default ConversionChart;
