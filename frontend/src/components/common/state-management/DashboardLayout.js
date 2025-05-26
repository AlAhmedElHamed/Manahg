import React, {useState, useEffect, useCallback} from 'react';
import { useDashboardState, dashboardActions } from '../../../contexts/DashboardStateContext';
import { FaPlus, FaTimes, FaArrowsAlt, FaCog } from 'react-icons/fa';
import './DashboardLayout.css';

const DashboardLayout = ({ children, availableWidgets = [], editable = true }) => {
  const { state, dispatch } = useDashboardState();
  const [isEditing, setIsEditing] = useState(false);
  const [draggedWidget, setDraggedWidget] = useState(null);
  const [widgetPositions, setWidgetPositions] = useState({});
  
  
const handleAddWidget = useCallback((widget) => { {
    // Generate a unique ID for the widget
    const widgetId = `${widget.type}-${Date.now()}`;
    const newWidget = {
      ...widget,
      id: widgetId
    }, []);// Initialize widget positions from state
  useEffect(() => {
    setWidgetPositions(state.layout.positions || {});
  }, [state.layout.positions]);
  
  // Handle adding a widget
  
    
    // Find an available position
    const position = findAvailablePosition();
    
    // Add the widget to the state
    dispatch(dashboardActions.addWidget(newWidget, position));
  };
  
  // Handle removing a widget
  const handleRemoveWidget = (widgetId) => {
    dispatch(dashboardActions.removeWidget(widgetId));
  };
  
  // Find an available position for a new widget
  const findAvailablePosition = () => {
    // Get all current positions
    const positions = Object.values(widgetPositions);
    
    // Default grid size
    const gridSize = { rows: 4, cols: 4 };
    
    // Try to find an empty position
    for (let row = 0; row < gridSize.rows; row++) {
      for (let col = 0; col < gridSize.cols; col++) {
        const position = { row, col };
        const isOccupied = positions.some(
          pos => pos.row === row && pos.col === col
        );
        
        if (!isOccupied) {
          return position;
        }
      }
    }
    
    // If no empty position found, add to a new row
    return { row: gridSize.rows, col: 0 };
  };
  
  // Handle drag start
  const handleDragStart = (e, widgetId) => {
    setDraggedWidget(widgetId);
    e.dataTransfer.setData('text/plain', widgetId);
    e.dataTransfer.effectAllowed = 'move';
  };
  
  // Handle drag over
  const handleDragOver = (e, position) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };
  
  // Handle drop
  const handleDrop = (e, position) => {
    e.preventDefault();
    
    if (draggedWidget) {
      // Update the position of the dragged widget
      const updatedPositions = {
        ...widgetPositions,
        [draggedWidget]: position
      };
      
      // Update the state
      dispatch(dashboardActions.updateLayout({
        widgets: state.layout.widgets,
        positions: updatedPositions
      }));
      
      setDraggedWidget(null);
    }
  };
  
  // Save layout changes
  const saveLayout = () => {
    // Update the layout in the state
    dispatch(dashboardActions.updateLayout({
      widgets: state.layout.widgets,
      positions: widgetPositions
    }));
    
    setIsEditing(false);
  };
  
  // Cancel layout changes
  const cancelLayoutChanges = () => {
    // Reset widget positions to the state values
    setWidgetPositions(state.layout.positions || {});
    setIsEditing(false);
  };
  
  // Render the grid
  const renderGrid = () => {
    // Get the widgets from the state
    const widgets = state.layout.widgets || [];
    
    // Create a grid representation
    const grid = {};
    
    // Place widgets on the grid
    widgets.forEach(widget => {
      const position = widgetPositions[widget.id];
      
      if (position) {
        const key = `${position.row}-${position.col}`;
        grid[key] = widget;
      }
    });
    
    // Determine grid dimensions
    const positions = Object.values(widgetPositions);
    const maxRow = positions.reduce((max, pos) => Math.max(max, pos.row), 0);
    const maxCol = positions.reduce((max, pos) => Math.max(max, pos.col), 0);
    
    // Create grid cells
    const cells = [];
    
    for (let row = 0; row <= maxRow + 1; row++) {
      for (let col = 0; col <= maxCol + 1; col++) {
        const key = `${row}-${col}`;
        const widget = grid[key];
        
        cells.push(
          <div
            key={key}
            className={`grid-cell ${widget ? 'occupied' : 'empty'} ${isEditing ? 'editing' : ''}`}
            onDragOver={(e) => isEditing && handleDragOver(e, { row, col })}
            onDrop={(e) => isEditing && handleDrop(e, { row, col })}
          >
            {widget ? (
              <div
                className={`widget ${isEditing ? 'draggable' : ''}`}
                draggable={isEditing}
                onDragStart={(e) => isEditing && handleDragStart(e, widget.id)}
              >
                <div className="widget-header">
                  <h3>{widget.title}</h3>
                  {isEditing && (
                    <button
                      className="remove-widget"
                      onClick={() => handleRemoveWidget(widget.id)}
                    >
                      <FaTimes />
                    </button>
                  )}
                  {isEditing && (
                    <div className="drag-handle">
                      <FaArrowsAlt />
                    </div>
                  )}
                </div>
                <div className="widget-content">
                  {/* Render the appropriate component based on widget type */}
                  {React.Children.toArray(children).find(
                    child => child.props.widgetType === widget.type
                  )}
                </div>
              </div>
            ) : (
              isEditing && (
                <div className="empty-cell-indicator" />
              )
            )}
          </div>
        );
      }
    }
    
    return cells;
  };
  
  // Render the widget selector
  const renderWidgetSelector = () => {
    if (!isEditing || !availableWidgets.length) {
      return null;
    }
    
    return (
      <div className="widget-selector">
        <h3>Add Widgets</h3>
        <div className="available-widgets">
          {availableWidgets.map((widget, index) => (
            <div
              key={index}
              className="available-widget"
              onClick={() => handleAddWidget(widget)}
            >
              <div className="widget-icon">{widget.icon}</div>
              <div className="widget-info">
                <h4>{widget.title}</h4>
                <p>{widget.description}</p>
              </div>
              <button className="add-widget-btn">
                <FaPlus />
              </button>
            </div>
          ))}
        </div>
      </div>
    );
  };
  
  return (
    <div className="dashboard-layout">
      {editable && (
        <div className="layout-controls">
          {isEditing ? (
            <>
              <button className="cancel-btn" onClick={cancelLayoutChanges}>
                Cancel
              </button>
              <button className="save-btn" onClick={saveLayout}>
                Save Layout
              </button>
            </>
          ) : (
            <button className="edit-btn" onClick={() => setIsEditing(true)}>
              <FaCog /> Customize Layout
            </button>
          )}
        </div>
      )}
      
      <div className={`grid-container ${isEditing ? 'editing' : ''}`}>
        {renderGrid()}
      </div>
      
      {renderWidgetSelector()}
    </div>
  );
};

export default DashboardLayout;
