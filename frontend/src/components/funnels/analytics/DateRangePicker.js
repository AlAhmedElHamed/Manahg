import React, { useState } from 'react';
import { Button, Dropdown, Form } from 'react-bootstrap';
import { FaCalendarAlt } from 'react-icons/fa';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import './DateRangePicker.css';

const DateRangePicker = ({ dateRange, onChange }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [localRange, setLocalRange] = useState({
    startDate: dateRange.startDate,
    endDate: dateRange.endDate
  });
  
  // Predefined date ranges
  const presetRanges = [
    { label: 'Today', days: 0 },
    { label: 'Yesterday', days: 1 },
    { label: 'Last 7 days', days: 7 },
    { label: 'Last 30 days', days: 30 },
    { label: 'This month', type: 'month', current: true },
    { label: 'Last month', type: 'month', current: false },
  ];
  
  // Apply preset range
  const applyPresetRange = (preset) => {
    const now = new Date();
    let start, end;
    
    if (preset.type === 'month') {
      if (preset.current) {
        // This month
        start = new Date(now.getFullYear(), now.getMonth(), 1);
        end = new Date();
      } else {
        // Last month
        start = new Date(now.getFullYear(), now.getMonth() - 1, 1);
        end = new Date(now.getFullYear(), now.getMonth(), 0);
      }
    } else {
      // Days ago
      end = new Date();
      start = new Date();
      if (preset.days > 0) {
        start.setDate(start.getDate() - preset.days);
      }
    }
    
    setLocalRange({ startDate: start, endDate: end });
    onChange({ startDate: start, endDate: end });
    setIsOpen(false);
  };
  
  // Apply custom range
  const applyCustomRange = () => {
    onChange(localRange);
    setIsOpen(false);
  };
  
  // Format date for display
  const formatDateRange = () => {
    const formatDate = (date) => {
      return date.toLocaleDateString('en-US', { 
        month: 'short', 
        day: 'numeric',
        year: 'numeric'
      });
    };
    
    return `${formatDate(dateRange.startDate)} - ${formatDate(dateRange.endDate)}`;
  };
  
  return (
    <div className="date-range-picker">
      <Dropdown show={isOpen} onToggle={(isOpen) => setIsOpen(isOpen)}>
        <Dropdown.Toggle variant="outline-secondary">
          <FaCalendarAlt className="me-2" />
          {formatDateRange()}
        </Dropdown.Toggle>
        
        <Dropdown.Menu className="date-range-dropdown">
          <div className="px-3 py-2">
            <h6>Date Range</h6>
            
            <div className="preset-ranges mb-3">
              {presetRanges.map((preset, index) => (
                <Button
                  key={index}
                  variant="outline-secondary"
                  size="sm"
                  className="me-2 mb-2"
                  onClick={() => applyPresetRange(preset)}
                >
                  {preset.label}
                </Button>
              ))}
            </div>
            
            <div className="custom-range">
              <h6>Custom Range</h6>
              <div className="d-flex mb-3">
                <div className="me-2">
                  <Form.Label>Start Date</Form.Label>
                  <DatePicker
                    selected={localRange.startDate}
                    onChange={(date) => setLocalRange({...localRange, startDate: date})}
                    selectsStart
                    startDate={localRange.startDate}
                    endDate={localRange.endDate}
                    maxDate={new Date()}
                    className="form-control"
                  />
                </div>
                <div>
                  <Form.Label>End Date</Form.Label>
                  <DatePicker
                    selected={localRange.endDate}
                    onChange={(date) => setLocalRange({...localRange, endDate: date})}
                    selectsEnd
                    startDate={localRange.startDate}
                    endDate={localRange.endDate}
                    minDate={localRange.startDate}
                    maxDate={new Date()}
                    className="form-control"
                  />
                </div>
              </div>
              
              <div className="d-flex justify-content-end">
                <Button 
                  variant="secondary" 
                  size="sm" 
                  className="me-2"
                  onClick={() => setIsOpen(false)}
                >
                  Cancel
                </Button>
                <Button 
                  variant="primary" 
                  size="sm"
                  onClick={applyCustomRange}
                >
                  Apply
                </Button>
              </div>
            </div>
          </div>
        </Dropdown.Menu>
      </Dropdown>
    </div>
  );
};

export default DateRangePicker;
