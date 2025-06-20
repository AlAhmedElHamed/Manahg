import React, { useState, useEffect, useRef } from 'react';
import { Card } from 'react-bootstrap';
import { FaArrowsAlt } from 'react-icons/fa';
import { DndProvider, useDrag, useDrop } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';
import { TouchBackend } from 'react-dnd-touch-backend';
import { isTouchDevice } from '../../../utils/deviceDetection';
import './AdvancedQuestionStyles.css';
 


// DraggableItem component
const DraggableItem = ({ item, onDrop }) => {
  const [{ isDragging }, drag] = useDrag(() => ({
    type: 'DRAG_ITEM',
    item: { id: item.id },
    collect: (monitor) => ({
      isDragging: !!monitor.isDragging(),
    }),
  }));

  return (
    <div 
      ref={drag}
      className={`drag-item ${isDragging ? 'dragging' : ''}`}
      style={{ opacity: isDragging ? 0.5 : 1 }}
    >
      <div className="drag-handle"><FaArrowsAlt /></div>
      <div className="drag-content">{item.text}</div>
    </div>
  );
};

// DropZone component
const DropZone = ({ zone, placedItems, onItemDrop }) => {
  const [{ isOver }, drop] = useDrop(() => ({
    accept: 'DRAG_ITEM',
    drop: (item) => onItemDrop(item.id, zone.id),
    collect: (monitor) => ({
      isOver: !!monitor.isOver(),
    }),
  }));

  // Get items placed in this zone
  const zoneItems = placedItems.filter(item => item.placedZoneId === zone.id);

  return (
    <div 
      ref={drop}
      className={`drop-zone ${isOver ? 'drop-active' : ''}`}
      style={{
        width: `${zone.dimensions.width}px`,
        height: `${zone.dimensions.height}px`,
      }}
    >
      <div className="zone-name">{zone.name}</div>
      <div className="placed-items">
        {zoneItems.map(item => (
          <div key={item.id} className="placed-item">
            {item.text}
          </div>
        ))}
      </div>
    </div>
  );
};

/**
 * Drag and Drop Question Component
 * 
 * Allows students to answer drag and drop questions by moving items to zones
 */
const DragAndDropQuestion = ({ question, onAnswer, readOnly, userAnswer }) => {
  const [items, setItems] = useState([]);
  const [zones, setZones] = useState([]);
  const [placedItems, setPlacedItems] = useState([]);
  
  // Initialize from question data
  useEffect(() => {
    if (question) {
      setItems(question.dragDropItems || []);
      setZones(question.dropZones || []);
      
      // If we have a user answer, initialize placed items
      if (userAnswer && userAnswer.dragDropAnswers) {
        const placed = [];
        
        userAnswer.dragDropAnswers.forEach(answer => {
          const item = question.dragDropItems.find(i => i.id === answer.itemId);
          if (item) {
            placed.push({
              ...item,
              placedZoneId: answer.placedZoneId,
              position: answer.position
            });
          }
        });
        
        setPlacedItems(placed);
      }
    }
  }, [question, userAnswer]);

  // Handle dropping an item into a zone
  const handleItemDrop = (itemId, zoneId) => {
    // Check if item is already placed
    const itemIndex = placedItems.findIndex(item => item.id === itemId);
    
    // Find the original item
    const originalItem = items.find(item => item.id === itemId);
    
    if (!originalItem) return;
    
    // Create a copy of the current placed items array
    const newPlacedItems = [...placedItems];
    
    if (itemIndex !== -1) {
      // Update existing placement
      newPlacedItems[itemIndex] = {
        ...newPlacedItems[itemIndex],
        placedZoneId: zoneId
      };
    } else {
      // Add new placement
      newPlacedItems.push({
        ...originalItem,
        placedZoneId: zoneId,
        position: { x: 0, y: 0 } // Default position
      });
    }
    
    setPlacedItems(newPlacedItems);
    
    // Send answer to parent component
    if (onAnswer) {
      const dragDropAnswers = newPlacedItems.map(item => ({
        itemId: item.id,
        placedZoneId: item.placedZoneId,
        position: item.position || { x: 0, y: 0 }
      }));
      
      onAnswer(dragDropAnswers);
    }
  };

  // Get unplaced items
  const unplacedItems = items.filter(item => 
    !placedItems.some(placed => placed.id === item.id)
  );

  // Choose the appropriate backend based on device
  const backendForDND = isTouchDevice() ? TouchBackend : HTML5Backend;

  return (
    <DndProvider backend={backendForDND}>
      <div className="drag-drop-question">
        <Card className="mb-3">
          <Card.Body>
            <div className="drag-items-container mb-4">
              <h6>Items:</h6>
              <div className="d-flex flex-wrap gap-2">
                {unplacedItems.map(item => (
                  <DraggableItem 
                    key={item.id} 
                    item={item} 
                    onDrop={handleItemDrop}
                  />
                ))}
                {unplacedItems.length === 0 && (
                  <p className="text-muted">All items have been placed</p>
                )}
              </div>
            </div>
            
            <div className="drop-zones-container">
              <h6>Drop Zones:</h6>
              <div className="d-flex flex-wrap gap-3">
                {zones.map(zone => (
                  <DropZone 
                    key={zone.id} 
                    zone={zone} 
                    placedItems={placedItems}
                    onItemDrop={handleItemDrop}
                  />
                ))}
              </div>
            </div>
          </Card.Body>
        </Card>
        
        {readOnly && (
          <div className="answer-feedback mt-3">
            <h6>Correct Placement:</h6>
            <ul>
              {items.map(item => {
                const correctZone = zones.find(zone => zone.id === item.correctZone);
                return (
                  <li key={item.id}>
                    <strong>{item.text}</strong> should be placed in <strong>{correctZone?.name || 'N/A'}</strong>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </div>
    </DndProvider>
  );
};

export default DragAndDropQuestion;
