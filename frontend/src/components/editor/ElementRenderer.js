import React, { useCallback } from 'react';
import './ElementRenderer.css';

const ElementRenderer = ({ 
  element, 
  isSelected, 
  onSelect, 
  onDragStart, 
  onResizeStart,
  onDelete
}) => {
  const { id, type, content, position, size, style, settings } = element;
  
  // Prevent event propagation to parent elements
  const handleClick = (e) => {
    e.stopPropagation();
    onSelect();
  };
  
  // Handle element drag start
  const handleDragStart = (e) => {
    e.stopPropagation();
    onDragStart(e, id);
  };
  
  // Render element content based on type
  const renderElementContent = () => {
    switch (type) {
      case 'heading':
        return <h2 style={style}>{content}</h2>;
      case 'text':
        return <p style={style}>{content}</p>;
      case 'image':
        return (
          <img 
            src={content} 
            alt={settings?.altText || 'Image'} 
            style={{ ...style, width: '100%', height: '100%', objectFit: 'cover' }} 
          />
        );
      case 'button':
        return (
          <button 
            style={{ ...style, width: '100%', height: '100%' }}
            onClick={(e) => e.stopPropagation()}
          >
            {content}
          </button>
        );
      case 'form':
        return (
          <div style={{ ...style, width: '100%', height: '100%' }}>
            <form onClick={(e) => e.stopPropagation()}>
              {settings?.fields?.map(field => (
                <div key={field.id} style={{ marginBottom: '15px' }}>
                  <label style={{ display: 'block', marginBottom: '5px' }}>
                    {field.label}{field.required ? ' *' : ''}
                  </label>
                  <input 
                    type={field.type} 
                    placeholder={field.placeholder} 
                    style={{ 
                      width: '100%', 
                      padding: '8px', 
                      border: '1px solid #ced4da', 
                      borderRadius: '4px' 
                    }} 
                    required={field.required}
                  />
                </div>
              ))}
              <button 
                type="button" 
                style={settings?.submitButtonStyle || {}}
              >
                {settings?.submitButtonText || 'Submit'}
              </button>
            </form>
          </div>
        );
      case 'video':
        return (
          <div style={{ ...style, width: '100%', height: '100%' }}>
            {settings?.videoUrl ? (
              <iframe 
                src={settings.videoUrl} 
                title="Video" 
                style={{ width: '100%', height: '100%', border: 'none' }}
                allowFullScreen
              ></iframe>
            ) : (
              <div style={{ 
                width: '100%', 
                height: '100%', 
                backgroundColor: '#f8f9fa', 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'center',
                color: '#6c757d'
              }}>
                <i className="fas fa-video" style={{ marginRight: '10px' }}></i>
                Set Video URL
              </div>
            )}
          </div>
        );
      case 'divider':
        return <hr style={style} />;
      case 'container':
        return <div style={{ ...style, width: '100%', height: '100%' }}></div>;
      default:
        return <div style={style}>{content}</div>;
    }
  };
  
  return (
    <div 
      className={`element-wrapper ${isSelected ? 'selected' : ''}`}
      style={{
        left: `${position.x}px`,
        top: `${position.y}px`,
        width: `${size.width}px`,
        height: `${size.height}px`
      }}
      onClick={handleClick}
      onMouseDown={handleDragStart}
    >
      <div className="element-content">
        {renderElementContent()}
      </div>
      
      {isSelected && (
        <>
          <div className="element-controls">
            <button 
              className="element-control-btn"
              onClick={(e) => {
                e.stopPropagation();
                onDelete();
              }}
              title="Delete Element"
            >
              <i className="fas fa-trash-alt"></i>
            </button>
            <button 
              className="element-control-btn"
              onClick={(e) => e.stopPropagation()}
              title="Duplicate Element"
            >
              <i className="fas fa-copy"></i>
            </button>
          </div>
          
          {/* Resize handles */}
          <div 
            className="resize-handle n" 
            onMouseDown={(e) => onResizeStart(e, id, 'n')}
          ></div>
          <div 
            className="resize-handle e" 
            onMouseDown={(e) => onResizeStart(e, id, 'e')}
          ></div>
          <div 
            className="resize-handle s" 
            onMouseDown={(e) => onResizeStart(e, id, 's')}
          ></div>
          <div 
            className="resize-handle w" 
            onMouseDown={(e) => onResizeStart(e, id, 'w')}
          ></div>
          <div 
            className="resize-handle ne" 
            onMouseDown={(e) => onResizeStart(e, id, 'ne')}
          ></div>
          <div 
            className="resize-handle nw" 
            onMouseDown={(e) => onResizeStart(e, id, 'nw')}
          ></div>
          <div 
            className="resize-handle se" 
            onMouseDown={(e) => onResizeStart(e, id, 'se')}
          ></div>
          <div 
            className="resize-handle sw" 
            onMouseDown={(e) => onResizeStart(e, id, 'sw')}
          ></div>
        </>
      )}
    </div>
  );
};

export default ElementRenderer;
