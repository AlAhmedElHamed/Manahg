import React, {useState, useCallback} from 'react';
import './ABTestResults.css';

const ABTestResults = ({ test }) => {
  const [confidenceLevel, setConfidenceLevel] = useState(95);
  
  // Calculate conversion rates and confidence intervals
  const calculateResults = () => {
    // Return early if no variants
    if (!test.variants || test.variants.length === 0) {
      return [];
    }
    
    // Find control variant
    const controlVariant = test.variants.find(v => v.isControl) || test.variants[0];
    
    // Calculate results for each variant
    return test.variants.map(variant => {
      const visits = variant.visits || 0;
      const conversions = variant.conversions || 0;
      const conversionRate = visits > 0 ? (conversions / visits) * 100 : 0;
      
      // Calculate relative improvement over control
      let improvement = 0;
      const controlConversionRate = controlVariant.visits > 0 
        ? (controlVariant.conversions / controlVariant.visits) * 100 
        : 0;
        
      if (controlConversionRate > 0 && variant._id !== controlVariant._id) {
        improvement = ((conversionRate - controlConversionRate) / controlConversionRate) * 100;
      }
      
      // Calculate confidence interval using normal approximation
      let marginOfError = 0;
      let lowerBound = 0;
      let upperBound = 0;
      
      if (visits > 0) {
        // Z-score for the selected confidence level
        const zScore = confidenceLevel === 99 ? 2.576 : 
                       confidenceLevel === 95 ? 1.96 : 
                       confidenceLevel === 90 ? 1.645 : 1.96;
        
        const p = conversions / visits;
        marginOfError = zScore * Math.sqrt((p * (1 - p)) / visits);
        lowerBound = Math.max(0, (p - marginOfError) * 100);
        upperBound = Math.min(100, (p + marginOfError) * 100);
      }
      
      // Calculate statistical significance
      let isSignificant = false;
      let pValue = 1;
      
      if (variant._id !== controlVariant._id && variant.visits > 0 && controlVariant.visits > 0) {
        // Using Z-test for proportions
        const p1 = controlVariant.conversions / controlVariant.visits;
        const p2 = conversions / visits;
        const p = (controlVariant.conversions + conversions) / (controlVariant.visits + visits);
        const se = Math.sqrt(p * (1 - p) * ((1 / controlVariant.visits) + (1 / visits)));
        
        if (se > 0) {
          const z = Math.abs((p1 - p2) / se);
          
          // Approximate p-value from z-score
          pValue = 1 - normalCDF(z);
          isSignificant = pValue < (1 - confidenceLevel / 100);
        }
      }
      
      return {
        ...variant,
        conversionRate,
        improvement,
        marginOfError: marginOfError * 100,
        lowerBound,
        upperBound,
        isSignificant,
        pValue
      };
    });
  };
  
  // Standard normal cumulative distribution function
  const normalCDF = (x) => {
    const t = 1 / (1 + 0.2316419 * Math.abs(x));
    const d = 0.3989423 * Math.exp(-x * x / 2);
    let prob = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274))));
    if (x > 0) {
      prob = 1 - prob;
    }
    return prob;
  };
  
  const results = calculateResults();
  
  // Find the best performing variant
  const bestVariant = [...results].sort((a, b) => b.conversionRate - a.conversionRate)[0];
  
  // Calculate the maximum conversion rate for scaling the chart
  const maxConversionRate = Math.max(...results.map(v => v.conversionRate + v.marginOfError), 5);
  
  // Format a number with 2 decimal places
  const formatNumber = (num) => {
    return Number(num).toFixed(2);
  };
  
  return (
    <div className="ab-test-results">
      <div className="results-header">
        <h2>Test Results</h2>
        <div className="confidence-selector">
          <label htmlFor="confidenceLevel">Confidence Level:</label>
          <select 
            id="confidenceLevel" 
            value={confidenceLevel} 
            onChange={(e) => setConfidenceLevel(Number(e.target.value))}
          >
            <option value="90">90%</option>
            <option value="95">95%</option>
            <option value="99">99%</option>
          </select>
        </div>
      </div>
      
      {test.status === 'completed' && test.winner && (
        <div className="winner-card">
          <div className="winner-icon">
            <i className="fas fa-trophy"></i>
          </div>
          <div className="winner-content">
            <h3>Winner: {test.winner.name}</h3>
            <p>
              The winning variant achieved a conversion rate of {formatNumber(results.find(v => v._id === test.winner._id)?.conversionRate || 0)}% 
              {test.winner.isControl ? '' : ` (${formatNumber(results.find(v => v._id === test.winner._id)?.improvement || 0)}% improvement over control)`}.
            </p>
          </div>
        </div>
      )}
      
      {(test.status === 'running' || test.status === 'paused') && (
        <div className="results-notice">
          <i className="fas fa-info-circle"></i>
          <p>
            This test is still {test.status === 'running' ? 'running' : 'paused'}. Results are preliminary and may change as more data is collected.
            {results.every(v => v.visits < 100) && ' We recommend collecting at least 100 visits per variant for reliable results.'}
          </p>
        </div>
      )}
      
      <div className="results-table">
        <div className="table-header">
          <div className="table-cell variant-name">Variant</div>
          <div className="table-cell visits">Visits</div>
          <div className="table-cell conversions">Conversions</div>
          <div className="table-cell rate">Conversion Rate</div>
          <div className="table-cell improvement">vs. Control</div>
          <div className="table-cell confidence">Confidence</div>
        </div>
        
        {results.map((variant, index) => (
          <div key={index} className={`table-row ${variant.isControl ? 'control' : ''} ${variant._id === bestVariant._id ? 'best' : ''}`}>
            <div className="table-cell variant-name">
              <div className="variant-label">
                {variant.name}
                {variant.isControl && <span className="badge control-badge">Control</span>}
                {test.winner && test.winner._id === variant._id && (
                  <span className="badge winner-badge">Winner</span>
                )}
              </div>
            </div>
            
            <div className="table-cell visits">
              {variant.visits}
            </div>
            
            <div className="table-cell conversions">
              {variant.conversions}
            </div>
            
            <div className="table-cell rate">
              {formatNumber(variant.conversionRate)}%
              <div className="confidence-interval">
                ±{formatNumber(variant.marginOfError)}% ({formatNumber(variant.lowerBound)}% - {formatNumber(variant.upperBound)}%)
              </div>
            </div>
            
            <div className="table-cell improvement">
              {variant.isControl ? (
                <span className="baseline">Baseline</span>
              ) : (
                <span className={variant.improvement > 0 ? 'positive' : variant.improvement < 0 ? 'negative' : ''}>
                  {variant.improvement > 0 ? '+' : ''}{formatNumber(variant.improvement)}%
                </span>
              )}
            </div>
            
            <div className="table-cell confidence">
              {variant.isControl ? (
                <span className="baseline">—</span>
              ) : (
                <div className="significance-indicator">
                  {variant.isSignificant ? (
                    <span className="significant">
                      <i className="fas fa-check-circle"></i> Significant
                    </span>
                  ) : (
                    <span className="not-significant">
                      <i className="fas fa-question-circle"></i> Not significant
                    </span>
                  )}
                  <div className="p-value">p = {variant.pValue.toFixed(4)}</div>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
      
      <div className="results-chart">
        <h3>Conversion Rates</h3>
        <div className="chart-container">
          <div className="chart-y-axis">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="y-axis-label">
                {formatNumber((maxConversionRate / 5) * (5 - i))}%
              </div>
            ))}
          </div>
          
          <div className="chart-bars">
            {results.map((variant, index) => (
              <div key={index} className="chart-bar-container">
                <div className="chart-bar-label">{variant.name}</div>
                <div className="chart-bar-wrapper">
                  <div 
                    className={`chart-bar ${variant.isControl ? 'control' : ''} ${variant._id === bestVariant._id ? 'best' : ''}`}
                    style={{ height: `${(variant.conversionRate / maxConversionRate) * 100}%` }}
                  >
                    <div className="bar-value">{formatNumber(variant.conversionRate)}%</div>
                  </div>
                  <div 
                    className="confidence-interval-marker"
                    style={{ 
                      bottom: `${(variant.lowerBound / maxConversionRate) * 100}%`,
                      height: `${((variant.upperBound - variant.lowerBound) / maxConversionRate) * 100}%`
                    }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        </div>
        
        <div className="chart-legend">
          <div className="legend-item">
            <div className="legend-color bar"></div>
            <div>Conversion Rate</div>
          </div>
          <div className="legend-item">
            <div className="legend-color interval"></div>
            <div>Confidence Interval ({confidenceLevel}%)</div>
          </div>
        </div>
      </div>
      
      <div className="results-interpretation">
        <h3>Interpretation</h3>
        
        {results.every(v => v.visits < 30) ? (
          <div className="interpretation-message warning">
            <i className="fas fa-exclamation-triangle"></i>
            <p>
              Not enough data to draw conclusions. We recommend collecting at least 30 visits per variant for initial insights, 
              and 100+ visits for reliable results.
            </p>
          </div>
        ) : results.some(v => v.isSignificant && !v.isControl && v.improvement > 0) ? (
          <div className="interpretation-message positive">
            <i className="fas fa-check-circle"></i>
            <p>
              {results.filter(v => v.isSignificant && !v.isControl && v.improvement > 0).length === 1 ? 'One variant shows' : 'Multiple variants show'} 
              statistically significant improvement over the control at the {confidenceLevel}% confidence level.
              {test.status !== 'completed' ? ' Consider completing the test and implementing the winning variant.' : ''}
            </p>
          </div>
        ) : (
          <div className="interpretation-message neutral">
            <i className="fas fa-info-circle"></i>
            <p>
              No statistically significant improvements detected at the {confidenceLevel}% confidence level.
              {test.status !== 'completed' ? 
                ' Consider running the test longer to collect more data, or try testing more substantial changes.' : 
                ' Consider creating a new test with more substantial changes.'}
            </p>
          </div>
        )}
        
        <div className="interpretation-notes">
          <h4>What does this mean?</h4>
          <ul>
            <li>
              <strong>Statistical Significance:</strong> Indicates whether the observed difference between a variant and the control is likely due to the changes you made, rather than random chance.
            </li>
            <li>
              <strong>Confidence Interval:</strong> The range within which the true conversion rate is likely to fall, with {confidenceLevel}% confidence.
            </li>
            <li>
              <strong>P-value:</strong> The probability that the observed difference would occur by random chance. Lower p-values indicate stronger evidence against the null hypothesis (that there is no difference).
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default ABTestResults;
