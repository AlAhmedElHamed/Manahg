import React, {useState, useCallback} from 'react';
import './StyleEditor.css';

const StyleEditor = ({ element, onUpdateElement }) => {
  const [activeTab, setActiveTab] = useState('typography');
  
  if (!element) {
    return (
      <div className="style-editor">
        <div className="panel-header">
          <h3>Style Editor</h3>
          <p>Select an element to edit its styles</p>
        </div>
        <div className="panel-content empty-panel">
          <div className="no-selection">
            <i className="fas fa-paint-brush"></i>
            <p>No element selected</p>
          </div>
        </div>
      </div>
    );
  }
  
  const { id, type, style } = element;
  
  // Handle style change
  const handleStyleChange = (property, value) => {
    onUpdateElement(id, {
      style: {
        ...element.style,
        [property]: value
      }
    });
  };
  
  // Handle multiple style changes at once
  const handleMultipleStyleChanges = (styles) => {
    onUpdateElement(id, {
      style: {
        ...element.style,
        ...styles
      }
    });
  };
  
  // Render typography tab
  const renderTypographyTab = () => {
    return (
      <>
        <div className="property-group">
          <label>Font Family</label>
          <select
            value={style?.fontFamily || 'Arial, sans-serif'}
            onChange={(e) => handleStyleChange('fontFamily', e.target.value)}
            className="property-input"
          >
            <option value="Arial, sans-serif">Arial</option>
            <option value="'Helvetica Neue', Helvetica, sans-serif">Helvetica</option>
            <option value="'Times New Roman', Times, serif">Times New Roman</option>
            <option value="Georgia, serif">Georgia</option>
            <option value="'Courier New', Courier, monospace">Courier New</option>
            <option value="Verdana, Geneva, sans-serif">Verdana</option>
            <option value="'Open Sans', sans-serif">Open Sans</option>
            <option value="'Roboto', sans-serif">Roboto</option>
            <option value="'Lato', sans-serif">Lato</option>
            <option value="'Montserrat', sans-serif">Montserrat</option>
          </select>
        </div>
        
        <div className="property-group">
          <label>Font Size</label>
          <div className="input-with-unit">
            <input
              type="number"
              value={parseInt(style?.fontSize) || ''}
              onChange={(e) => handleStyleChange('fontSize', `${e.target.value}px`)}
              className="property-input"
              min="8"
              max="72"
            />
            <span className="unit">px</span>
          </div>
        </div>
        
        <div className="property-group">
          <label>Font Weight</label>
          <select
            value={style?.fontWeight || 'normal'}
            onChange={(e) => handleStyleChange('fontWeight', e.target.value)}
            className="property-input"
          >
            <option value="normal">Normal</option>
            <option value="bold">Bold</option>
            <option value="lighter">Lighter</option>
            <option value="bolder">Bolder</option>
            <option value="100">100</option>
            <option value="200">200</option>
            <option value="300">300</option>
            <option value="400">400</option>
            <option value="500">500</option>
            <option value="600">600</option>
            <option value="700">700</option>
            <option value="800">800</option>
            <option value="900">900</option>
          </select>
        </div>
        
        <div className="property-group">
          <label>Line Height</label>
          <div className="input-with-unit">
            <input
              type="number"
              value={parseFloat(style?.lineHeight) || ''}
              onChange={(e) => handleStyleChange('lineHeight', e.target.value)}
              className="property-input"
              min="0.5"
              max="3"
              step="0.1"
            />
            <span className="unit">em</span>
          </div>
        </div>
        
        <div className="property-group">
          <label>Letter Spacing</label>
          <div className="input-with-unit">
            <input
              type="number"
              value={parseFloat(style?.letterSpacing) || ''}
              onChange={(e) => handleStyleChange('letterSpacing', `${e.target.value}px`)}
              className="property-input"
              min="-3"
              max="10"
              step="0.5"
            />
            <span className="unit">px</span>
          </div>
        </div>
        
        <div className="property-group">
          <label>Text Transform</label>
          <select
            value={style?.textTransform || 'none'}
            onChange={(e) => handleStyleChange('textTransform', e.target.value)}
            className="property-input"
          >
            <option value="none">None</option>
            <option value="uppercase">UPPERCASE</option>
            <option value="lowercase">lowercase</option>
            <option value="capitalize">Capitalize</option>
          </select>
        </div>
        
        <div className="property-group">
          <label>Text Decoration</label>
          <select
            value={style?.textDecoration || 'none'}
            onChange={(e) => handleStyleChange('textDecoration', e.target.value)}
            className="property-input"
          >
            <option value="none">None</option>
            <option value="underline">Underline</option>
            <option value="overline">Overline</option>
            <option value="line-through">Line Through</option>
          </select>
        </div>
        
        <div className="property-group">
          <label>Text Align</label>
          <div className="button-group">
            <button
              className={`style-btn ${style?.textAlign === 'left' ? 'active' : ''}`}
              onClick={() => handleStyleChange('textAlign', 'left')}
            >
              <i className="fas fa-align-left"></i>
            </button>
            <button
              className={`style-btn ${style?.textAlign === 'center' ? 'active' : ''}`}
              onClick={() => handleStyleChange('textAlign', 'center')}
            >
              <i className="fas fa-align-center"></i>
            </button>
            <button
              className={`style-btn ${style?.textAlign === 'right' ? 'active' : ''}`}
              onClick={() => handleStyleChange('textAlign', 'right')}
            >
              <i className="fas fa-align-right"></i>
            </button>
            <button
              className={`style-btn ${style?.textAlign === 'justify' ? 'active' : ''}`}
              onClick={() => handleStyleChange('textAlign', 'justify')}
            >
              <i className="fas fa-align-justify"></i>
            </button>
          </div>
        </div>
        
        <div className="property-group">
          <label>Text Color</label>
          <div className="color-picker">
            <input
              type="color"
              value={style?.color || '#000000'}
              onChange={(e) => handleStyleChange('color', e.target.value)}
              className="color-input"
            />
            <input
              type="text"
              value={style?.color || ''}
              onChange={(e) => handleStyleChange('color', e.target.value)}
              className="property-input"
              placeholder="#000000"
            />
          </div>
        </div>
      </>
    );
  };
  
  // Render background tab
  const renderBackgroundTab = () => {
    return (
      <>
        <div className="property-group">
          <label>Background Color</label>
          <div className="color-picker">
            <input
              type="color"
              value={style?.backgroundColor || '#ffffff'}
              onChange={(e) => handleStyleChange('backgroundColor', e.target.value)}
              className="color-input"
            />
            <input
              type="text"
              value={style?.backgroundColor || ''}
              onChange={(e) => handleStyleChange('backgroundColor', e.target.value)}
              className="property-input"
              placeholder="#ffffff"
            />
          </div>
        </div>
        
        <div className="property-group">
          <label>Background Image</label>
          <input
            type="text"
            value={style?.backgroundImage?.replace(/url\(['"](.+)['"]\)/, '$1') || ''}
            onChange={(e) => {
              const value = e.target.value ? `url('${e.target.value}')` : '';
              handleStyleChange('backgroundImage', value);
            }}
            className="property-input"
            placeholder="Enter image URL"
          />
        </div>
        
        <div className="property-group">
          <label>Background Size</label>
          <select
            value={style?.backgroundSize || 'cover'}
            onChange={(e) => handleStyleChange('backgroundSize', e.target.value)}
            className="property-input"
          >
            <option value="cover">Cover</option>
            <option value="contain">Contain</option>
            <option value="auto">Auto</option>
            <option value="100% 100%">100% 100%</option>
          </select>
        </div>
        
        <div className="property-group">
          <label>Background Position</label>
          <select
            value={style?.backgroundPosition || 'center center'}
            onChange={(e) => handleStyleChange('backgroundPosition', e.target.value)}
            className="property-input"
          >
            <option value="center center">Center</option>
            <option value="top left">Top Left</option>
            <option value="top center">Top Center</option>
            <option value="top right">Top Right</option>
            <option value="center left">Center Left</option>
            <option value="center right">Center Right</option>
            <option value="bottom left">Bottom Left</option>
            <option value="bottom center">Bottom Center</option>
            <option value="bottom right">Bottom Right</option>
          </select>
        </div>
        
        <div className="property-group">
          <label>Background Repeat</label>
          <select
            value={style?.backgroundRepeat || 'no-repeat'}
            onChange={(e) => handleStyleChange('backgroundRepeat', e.target.value)}
            className="property-input"
          >
            <option value="no-repeat">No Repeat</option>
            <option value="repeat">Repeat</option>
            <option value="repeat-x">Repeat X</option>
            <option value="repeat-y">Repeat Y</option>
          </select>
        </div>
      </>
    );
  };
  
  // Render border tab
  const renderBorderTab = () => {
    return (
      <>
        <div className="property-group">
          <label>Border Width</label>
          <div className="input-with-unit">
            <input
              type="number"
              value={parseInt(style?.borderWidth) || ''}
              onChange={(e) => handleStyleChange('borderWidth', `${e.target.value}px`)}
              className="property-input"
              min="0"
              max="20"
            />
            <span className="unit">px</span>
          </div>
        </div>
        
        <div className="property-group">
          <label>Border Style</label>
          <select
            value={style?.borderStyle || 'none'}
            onChange={(e) => handleStyleChange('borderStyle', e.target.value)}
            className="property-input"
          >
            <option value="none">None</option>
            <option value="solid">Solid</option>
            <option value="dashed">Dashed</option>
            <option value="dotted">Dotted</option>
            <option value="double">Double</option>
            <option value="groove">Groove</option>
            <option value="ridge">Ridge</option>
            <option value="inset">Inset</option>
            <option value="outset">Outset</option>
          </select>
        </div>
        
        <div className="property-group">
          <label>Border Color</label>
          <div className="color-picker">
            <input
              type="color"
              value={style?.borderColor || '#000000'}
              onChange={(e) => handleStyleChange('borderColor', e.target.value)}
              className="color-input"
            />
            <input
              type="text"
              value={style?.borderColor || ''}
              onChange={(e) => handleStyleChange('borderColor', e.target.value)}
              className="property-input"
              placeholder="#000000"
            />
          </div>
        </div>
        
        <div className="property-group">
          <label>Border Radius</label>
          <div className="input-with-unit">
            <input
              type="number"
              value={parseInt(style?.borderRadius) || ''}
              onChange={(e) => handleStyleChange('borderRadius', `${e.target.value}px`)}
              className="property-input"
              min="0"
              max="100"
            />
            <span className="unit">px</span>
          </div>
        </div>
        
        <div className="property-group">
          <label>Box Shadow</label>
          <div className="shadow-controls">
            <div className="shadow-inputs">
              <div className="shadow-input">
                <label>H-Offset</label>
                <div className="input-with-unit">
                  <input
                    type="number"
                    value={parseInt(style?.boxShadowHOffset) || 0}
                    onChange={(e) => {
                      const hOffset = e.target.value;
                      const vOffset = style?.boxShadowVOffset || 0;
                      const blur = style?.boxShadowBlur || 0;
                      const spread = style?.boxShadowSpread || 0;
                      const color = style?.boxShadowColor || 'rgba(0, 0, 0, 0.1)';
                      
                      handleMultipleStyleChanges({
                        boxShadowHOffset: hOffset,
                        boxShadow: `${hOffset}px ${vOffset}px ${blur}px ${spread}px ${color}`
                      });
                    }}
                    className="property-input"
                    min="-50"
                    max="50"
                  />
                  <span className="unit">px</span>
                </div>
              </div>
              
              <div className="shadow-input">
                <label>V-Offset</label>
                <div className="input-with-unit">
                  <input
                    type="number"
                    value={parseInt(style?.boxShadowVOffset) || 0}
                    onChange={(e) => {
                      const hOffset = style?.boxShadowHOffset || 0;
                      const vOffset = e.target.value;
                      const blur = style?.boxShadowBlur || 0;
                      const spread = style?.boxShadowSpread || 0;
                      const color = style?.boxShadowColor || 'rgba(0, 0, 0, 0.1)';
                      
                      handleMultipleStyleChanges({
                        boxShadowVOffset: vOffset,
                        boxShadow: `${hOffset}px ${vOffset}px ${blur}px ${spread}px ${color}`
                      });
                    }}
                    className="property-input"
                    min="-50"
                    max="50"
                  />
                  <span className="unit">px</span>
                </div>
              </div>
            </div>
            
            <div className="shadow-inputs">
              <div className="shadow-input">
                <label>Blur</label>
                <div className="input-with-unit">
                  <input
                    type="number"
                    value={parseInt(style?.boxShadowBlur) || 0}
                    onChange={(e) => {
                      const hOffset = style?.boxShadowHOffset || 0;
                      const vOffset = style?.boxShadowVOffset || 0;
                      const blur = e.target.value;
                      const spread = style?.boxShadowSpread || 0;
                      const color = style?.boxShadowColor || 'rgba(0, 0, 0, 0.1)';
                      
                      handleMultipleStyleChanges({
                        boxShadowBlur: blur,
                        boxShadow: `${hOffset}px ${vOffset}px ${blur}px ${spread}px ${color}`
                      });
                    }}
                    className="property-input"
                    min="0"
                    max="100"
                  />
                  <span className="unit">px</span>
                </div>
              </div>
              
              <div className="shadow-input">
                <label>Spread</label>
                <div className="input-with-unit">
                  <input
                    type="number"
                    value={parseInt(style?.boxShadowSpread) || 0}
                    onChange={(e) => {
                      const hOffset = style?.boxShadowHOffset || 0;
                      const vOffset = style?.boxShadowVOffset || 0;
                      const blur = style?.boxShadowBlur || 0;
                      const spread = e.target.value;
                      const color = style?.boxShadowColor || 'rgba(0, 0, 0, 0.1)';
                      
                      handleMultipleStyleChanges({
                        boxShadowSpread: spread,
                        boxShadow: `${hOffset}px ${vOffset}px ${blur}px ${spread}px ${color}`
                      });
                    }}
                    className="property-input"
                    min="-50"
                    max="50"
                  />
                  <span className="unit">px</span>
                </div>
              </div>
            </div>
            
            <div className="shadow-color">
              <label>Color</label>
              <div className="color-picker">
                <input
                  type="color"
                  value={style?.boxShadowColor || '#000000'}
                  onChange={(e) => {
                    const hOffset = style?.boxShadowHOffset || 0;
                    const vOffset = style?.boxShadowVOffset || 0;
                    const blur = style?.boxShadowBlur || 0;
                    const spread = style?.boxShadowSpread || 0;
                    const color = e.target.value;
                    
                    handleMultipleStyleChanges({
                      boxShadowColor: color,
                      boxShadow: `${hOffset}px ${vOffset}px ${blur}px ${spread}px ${color}`
                    });
                  }}
                  className="color-input"
                />
                <input
                  type="text"
                  value={style?.boxShadowColor || ''}
                  onChange={(e) => {
                    const hOffset = style?.boxShadowHOffset || 0;
                    const vOffset = style?.boxShadowVOffset || 0;
                    const blur = style?.boxShadowBlur || 0;
                    const spread = style?.boxShadowSpread || 0;
                    const color = e.target.value;
                    
                    handleMultipleStyleChanges({
                      boxShadowColor: color,
                      boxShadow: `${hOffset}px ${vOffset}px ${blur}px ${spread}px ${color}`
                    });
                  }}
                  className="property-input"
                  placeholder="rgba(0,0,0,0.1)"
                />
              </div>
            </div>
          </div>
        </div>
      </>
    );
  };
  
  // Render spacing tab
  const renderSpacingTab = () => {
    return (
      <>
        <div className="property-group">
          <label>Margin</label>
          <div className="spacing-controls">
            <div className="spacing-inputs">
              <div className="spacing-input">
                <label>Top</label>
                <div className="input-with-unit">
                  <input
                    type="number"
                    value={parseInt(style?.marginTop) || ''}
                    onChange={(e) => handleStyleChange('marginTop', `${e.target.value}px`)}
                    className="property-input"
                    min="0"
                    max="100"
                  />
                  <span className="unit">px</span>
                </div>
              </div>
              
              <div className="spacing-input">
                <label>Right</label>
                <div className="input-with-unit">
                  <input
                    type="number"
                    value={parseInt(style?.marginRight) || ''}
                    onChange={(e) => handleStyleChange('marginRight', `${e.target.value}px`)}
                    className="property-input"
                    min="0"
                    max="100"
                  />
                  <span className="unit">px</span>
                </div>
              </div>
            </div>
            
            <div className="spacing-inputs">
              <div className="spacing-input">
                <label>Bottom</label>
                <div className="input-with-unit">
                  <input
                    type="number"
                    value={parseInt(style?.marginBottom) || ''}
                    onChange={(e) => handleStyleChange('marginBottom', `${e.target.value}px`)}
                    className="property-input"
                    min="0"
                    max="100"
                  />
                  <span className="unit">px</span>
                </div>
              </div>
              
              <div className="spacing-input">
                <label>Left</label>
                <div className="input-with-unit">
                  <input
                    type="number"
                    value={parseInt(style?.marginLeft) || ''}
                    onChange={(e) => handleStyleChange('marginLeft', `${e.target.value}px`)}
                    className="property-input"
                    min="0"
                    max="100"
                  />
                  <span className="unit">px</span>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        <div className="property-group">
          <label>Padding</label>
          <div className="spacing-controls">
            <div className="spacing-inputs">
              <div className="spacing-input">
                <label>Top</label>
                <div className="input-with-unit">
                  <input
                    type="number"
                    value={parseInt(style?.paddingTop) || ''}
                    onChange={(e) => handleStyleChange('paddingTop', `${e.target.value}px`)}
                    className="property-input"
                    min="0"
                    max="100"
                  />
                  <span className="unit">px</span>
                </div>
              </div>
              
              <div className="spacing-input">
                <label>Right</label>
                <div className="input-with-unit">
                  <input
                    type="number"
                    value={parseInt(style?.paddingRight) || ''}
                    onChange={(e) => handleStyleChange('paddingRight', `${e.target.value}px`)}
                    className="property-input"
                    min="0"
                    max="100"
                  />
                  <span className="unit">px</span>
                </div>
              </div>
            </div>
            
            <div className="spacing-inputs">
              <div className="spacing-input">
                <label>Bottom</label>
                <div className="input-with-unit">
                  <input
                    type="number"
                    value={parseInt(style?.paddingBottom) || ''}
                    onChange={(e) => handleStyleChange('paddingBottom', `${e.target.value}px`)}
                    className="property-input"
                    min="0"
                    max="100"
                  />
                  <span className="unit">px</span>
                </div>
              </div>
              
              <div className="spacing-input">
                <label>Left</label>
                <div className="input-with-unit">
                  <input
                    type="number"
                    value={parseInt(style?.paddingLeft) || ''}
                    onChange={(e) => handleStyleChange('paddingLeft', `${e.target.value}px`)}
                    className="property-input"
                    min="0"
                    max="100"
                  />
                  <span className="unit">px</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </>
    );
  };
  
  return (
    <div className="style-editor">
      <div className="panel-header">
        <h3>Style Editor</h3>
      </div>
      
      <div className="panel-tabs">
        <button 
          className={`tab-btn ${activeTab === 'typography' ? 'active' : ''}`}
          onClick={() => setActiveTab('typography')}
        >
          Typography
        </button>
        <button 
          className={`tab-btn ${activeTab === 'background' ? 'active' : ''}`}
          onClick={() => setActiveTab('background')}
        >
          Background
        </button>
        <button 
          className={`tab-btn ${activeTab === 'border' ? 'active' : ''}`}
          onClick={() => setActiveTab('border')}
        >
          Border
        </button>
        <button 
          className={`tab-btn ${activeTab === 'spacing' ? 'active' : ''}`}
          onClick={() => setActiveTab('spacing')}
        >
          Spacing
        </button>
      </div>
      
      <div className="panel-content">
        {activeTab === 'typography' && renderTypographyTab()}
        {activeTab === 'background' && renderBackgroundTab()}
        {activeTab === 'border' && renderBorderTab()}
        {activeTab === 'spacing' && renderSpacingTab()}
      </div>
    </div>
  );
};

export default StyleEditor;
