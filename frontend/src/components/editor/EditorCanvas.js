import React, {useState, useRef, useEffect, useCallback} from 'react';
import ElementRenderer from './ElementRenderer';
import './EditorCanvas.css';

const EditorCanvas = ({ 
  elements, 
  selectedElement, 
  onSelectElement, 
  onUpdateElement, 
  onDeleteElement,
  viewMode,
  zoom
}) => {
  const canvasRef = useRef(null);
  const [draggingElement, setDraggingElement] = useState(null);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [resizingElement, setResizingElement] = useState(null);
  const [resizeDirection, setResizeDirection] = useState(null);
  const [initialSize, setInitialSize] = useState({ width: 0, height: 0 });
  const [initialPosition, setInitialPosition] = useState({ x: 0, y: 0 });
  const [initialMousePosition, setInitialMousePosition] = useState({ x: 0, y: 0 });
  const [gridVisible, setGridVisible] = useState(true);
  const [snapToGrid, setSnapToGrid] = useState(true);
  
  const handleMouseUp = useCallback(() => {
    setDraggingElement(null);
    setResizingElement(null);
  }, []);

  const gridSize = 10; // Grid size in pixels

  // Handle canvas drop (for new elements from element panel)
  const handleCanvasDrop = (e) => {
    e.preventDefault();
    
    const elementType = e.dataTransfer.getData('elementType');
    
    if (elementType) {
      // Get canvas bounds
      const canvasRect = canvasRef.current.getBoundingClientRect();
      
      // Calculate drop position relative to canvas
      const x = (e.clientX - canvasRect.left) / (zoom / 100);
      const y = (e.clientY - canvasRect.top) / (zoom / 100);
      
      // Notify parent to add new element at this position
      onAddElement(elementType, { x, y });
    }
  };

  // Add element at specified position
  const onAddElement = (type, position) => {
    // This function would be passed from the parent component
    // For now, we'll just log the action
    console.log('Add element:', type, 'at position:', position);
  };

  // Handle drag over
  const handleCanvasDragOver = (e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'copy';
  };

  // Start dragging an element
  const handleElementDragStart = (e, elementId) => {
    const element = elements.find(el => el.id === elementId);
    
    if (element) {
      setDraggingElement(elementId);
      
      // Calculate offset from mouse position to element top-left corner
      const elementRect = e.currentTarget.getBoundingClientRect();
      setDragOffset({
        x: e.clientX - elementRect.left,
        y: e.clientY - elementRect.top
      });
      
      // Select the element being dragged
      onSelectElement(elementId);
    }
  };

  // Handle element dragging
  const handleCanvasMouseMove = (e) => {
    if (draggingElement) {
      const canvasRect = canvasRef.current.getBoundingClientRect();
      
      // Calculate new position
      let newX = (e.clientX - canvasRect.left - dragOffset.x) / (zoom / 100);
      let newY = (e.clientY - canvasRect.top - dragOffset.y) / (zoom / 100);
      
      // Snap to grid if enabled
      if (snapToGrid) {
        newX = Math.round(newX / gridSize) * gridSize;
        newY = Math.round(newY / gridSize) * gridSize;
      }
      
      // Update element position
      onUpdateElement(draggingElement, {
        position: { x: newX, y: newY }
      });
    } else if (resizingElement) {
      const canvasRect = canvasRef.current.getBoundingClientRect();
      
      // Calculate mouse movement
      const mouseX = (e.clientX - canvasRect.left) / (zoom / 100);
      const mouseY = (e.clientY - canvasRect.top) / (zoom / 100);
      
      const deltaX = mouseX - initialMousePosition.x;
      const deltaY = mouseY - initialMousePosition.y;
      
      let newWidth = initialSize.width;
      let newHeight = initialSize.height;
      let newX = initialPosition.x;
      let newY = initialPosition.y;
      
      // Adjust size and position based on resize direction
      switch (resizeDirection) {
        case 'n':
          newHeight = initialSize.height - deltaY;
          newY = initialPosition.y + deltaY;
          break;
        case 's':
          newHeight = initialSize.height + deltaY;
          break;
        case 'e':
          newWidth = initialSize.width + deltaX;
          break;
        case 'w':
          newWidth = initialSize.width - deltaX;
          newX = initialPosition.x + deltaX;
          break;
        case 'ne':
          newWidth = initialSize.width + deltaX;
          newHeight = initialSize.height - deltaY;
          newY = initialPosition.y + deltaY;
          break;
        case 'nw':
          newWidth = initialSize.width - deltaX;
          newHeight = initialSize.height - deltaY;
          newX = initialPosition.x + deltaX;
          newY = initialPosition.y + deltaY;
          break;
        case 'se':
          newWidth = initialSize.width + deltaX;
          newHeight = initialSize.height + deltaY;
          break;
        case 'sw':
          newWidth = initialSize.width - deltaX;
          newHeight = initialSize.height + deltaY;
          newX = initialPosition.x + deltaX;
          break;
        default:
          break;
      }
      
      // Ensure minimum size
      newWidth = Math.max(20, newWidth);
      newHeight = Math.max(20, newHeight);
      
      // Snap to grid if enabled
      if (snapToGrid) {
        newWidth = Math.round(newWidth / gridSize) * gridSize;
        newHeight = Math.round(newHeight / gridSize) * gridSize;
        newX = Math.round(newX / gridSize) * gridSize;
        newY = Math.round(newY / gridSize) * gridSize;
      }
      
      // Update element size and position
      onUpdateElement(resizingElement, {
        size: { width: newWidth, height: newHeight },
        position: { x: newX, y: newY }
      });
    }
  };

  // Stop dragging/resizing
  const handleCanvasMouseUp = () => {
    setDraggingElement(null);
    setResizingElement(null);
  };

  // Start resizing an element
  const handleResizeStart = (e, elementId, direction) => {
    e.stopPropagation();
    
    const element = elements.find(el => el.id === elementId);
    
    if (element) {
      setResizingElement(elementId);
      setResizeDirection(direction);
      
      // Store initial size and position
      setInitialSize(element.size);
      setInitialPosition(element.position);
      
      // Store initial mouse position
      const canvasRect = canvasRef.current.getBoundingClientRect();
      setInitialMousePosition({
        x: (e.clientX - canvasRect.left) / (zoom / 100),
        y: (e.clientY - canvasRect.top) / (zoom / 100)
      });
      
      // Select the element being resized
      onSelectElement(elementId);
    }
  };

  // Toggle grid visibility
  const toggleGrid = () => {
    setGridVisible(!gridVisible);
  };

  // Toggle snap to grid
  const toggleSnapToGrid = () => {
    setSnapToGrid(!snapToGrid);
  };

  // Clean up event listeners
  useEffect(() => {
    
    
    document.addEventListener('mouseup', handleMouseUp);
    
    return () => {
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, []);

  return (
    <div 
      className={`editor-canvas ${viewMode}`}
      style={{ zoom: `${zoom}%` }}
    >
      <div className="canvas-controls">
        <button 
          className={`canvas-control-btn ${gridVisible ? 'active' : ''}`}
          onClick={toggleGrid}
          title={gridVisible ? 'Hide Grid' : 'Show Grid'}
        >
          <i className="fas fa-border-all"></i>
        </button>
        <button 
          className={`canvas-control-btn ${snapToGrid ? 'active' : ''}`}
          onClick={toggleSnapToGrid}
          title={snapToGrid ? 'Disable Snap to Grid' : 'Enable Snap to Grid'}
        >
          <i className="fas fa-magnet"></i>
        </button>
      </div>
      
      <div 
        ref={canvasRef}
        className={`canvas-container ${gridVisible ? 'show-grid' : ''}`}
        onDrop={handleCanvasDrop}
        onDragOver={handleCanvasDragOver}
        onMouseMove={handleCanvasMouseMove}
        onMouseUp={handleCanvasMouseUp}
        onMouseLeave={handleCanvasMouseUp}
      >
        {elements.map(element => (
          <ElementRenderer
            key={element.id}
            element={element}
            isSelected={selectedElement === element.id}
            onSelect={() => onSelectElement(element.id)}
            onDragStart={handleElementDragStart}
            onResizeStart={handleResizeStart}
            onDelete={() => onDeleteElement(element.id)}
          />
        ))}
      </div>
    </div>
  );
};

export default EditorCanvas;
