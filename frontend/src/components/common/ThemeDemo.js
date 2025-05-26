import React, { useCallback } from 'react';
import { useTheme } from '../../context/ThemeContext';
import ThemeSwitcher from './ThemeSwitcher';
import './ThemeDemo.css';

/**
 * ThemeDemo Component
 * 
 * Showcases the dark mode functionality and theme-specific styling
 */
const ThemeDemo = () => {
  const { theme, isSystemPreference } = useTheme();
  
  return (
    <div className="theme-demo">
      <h1>Theme System Demo</h1>
      
      <section className="demo-section">
        <h2>Current Theme</h2>
        <p>
          The application is currently using the <strong>{theme}</strong> theme
          {isSystemPreference && ' (based on your system preference)'}.
        </p>
        
        <div className="theme-controls">
          <div className="theme-control-item">
            <h3>Dropdown Switcher</h3>
            <ThemeSwitcher variant="dropdown" position="bottom-right" />
          </div>
          
          <div className="theme-control-item">
            <h3>Toggle Switcher</h3>
            <ThemeSwitcher variant="toggle" />
          </div>
          
          <div className="theme-control-item">
            <h3>Icon Switcher</h3>
            <ThemeSwitcher variant="icon" />
          </div>
        </div>
      </section>
      
      <section className="demo-section">
        <h2>Color Palette</h2>
        <p>The theme system provides a consistent color palette that adapts to the current theme.</p>
        
        <div className="color-palette">
          <div className="color-category">
            <h3>Base Colors</h3>
            <div className="color-swatches">
              <div className="color-swatch background">
                <div className="swatch-color"></div>
                <div className="swatch-label">Background</div>
              </div>
              <div className="color-swatch background-alt">
                <div className="swatch-color"></div>
                <div className="swatch-label">Background Alt</div>
              </div>
              <div className="color-swatch surface">
                <div className="swatch-color"></div>
                <div className="swatch-label">Surface</div>
              </div>
              <div className="color-swatch border">
                <div className="swatch-color"></div>
                <div className="swatch-label">Border</div>
              </div>
            </div>
          </div>
          
          <div className="color-category">
            <h3>Text Colors</h3>
            <div className="color-swatches">
              <div className="color-swatch text">
                <div className="swatch-color"></div>
                <div className="swatch-label">Text</div>
              </div>
              <div className="color-swatch text-secondary">
                <div className="swatch-color"></div>
                <div className="swatch-label">Text Secondary</div>
              </div>
              <div className="color-swatch text-tertiary">
                <div className="swatch-color"></div>
                <div className="swatch-label">Text Tertiary</div>
              </div>
              <div className="color-swatch text-disabled">
                <div className="swatch-color"></div>
                <div className="swatch-label">Text Disabled</div>
              </div>
            </div>
          </div>
          
          <div className="color-category">
            <h3>Brand Colors</h3>
            <div className="color-swatches">
              <div className="color-swatch primary">
                <div className="swatch-color"></div>
                <div className="swatch-label">Primary</div>
              </div>
              <div className="color-swatch secondary">
                <div className="swatch-color"></div>
                <div className="swatch-label">Secondary</div>
              </div>
              <div className="color-swatch success">
                <div className="swatch-color"></div>
                <div className="swatch-label">Success</div>
              </div>
              <div className="color-swatch danger">
                <div className="swatch-color"></div>
                <div className="swatch-label">Danger</div>
              </div>
              <div className="color-swatch warning">
                <div className="swatch-color"></div>
                <div className="swatch-label">Warning</div>
              </div>
              <div className="color-swatch info">
                <div className="swatch-color"></div>
                <div className="swatch-label">Info</div>
              </div>
            </div>
          </div>
        </div>
      </section>
      
      <section className="demo-section">
        <h2>UI Components</h2>
        <p>All UI components adapt to the current theme automatically.</p>
        
        <div className="component-examples">
          <div className="component-category">
            <h3>Buttons</h3>
            <div className="component-row">
              <button className="demo-button primary">Primary Button</button>
              <button className="demo-button secondary">Secondary Button</button>
              <button className="demo-button outline">Outline Button</button>
              <button className="demo-button text">Text Button</button>
            </div>
          </div>
          
          <div className="component-category">
            <h3>Form Controls</h3>
            <div className="component-row">
              <div className="form-group">
                <label htmlFor="demo-input">Text Input</label>
                <input type="text" id="demo-input" placeholder="Enter text" />
              </div>
              
              <div className="form-group">
                <label htmlFor="demo-select">Select</label>
                <select id="demo-select">
                  <option>Option 1</option>
                  <option>Option 2</option>
                  <option>Option 3</option>
                </select>
              </div>
              
              <div className="form-group checkbox">
                <input type="checkbox" id="demo-checkbox" />
                <label htmlFor="demo-checkbox">Checkbox</label>
              </div>
            </div>
          </div>
          
          <div className="component-category">
            <h3>Cards</h3>
            <div className="component-row">
              <div className="demo-card">
                <div className="demo-card-header">Card Title</div>
                <div className="demo-card-body">
                  This is a card component that adapts to the current theme.
                </div>
                <div className="demo-card-footer">
                  <button className="demo-button text">Action</button>
                </div>
              </div>
              
              <div className="demo-card elevated">
                <div className="demo-card-header">Elevated Card</div>
                <div className="demo-card-body">
                  This card has elevation and adapts to the current theme.
                </div>
                <div className="demo-card-footer">
                  <button className="demo-button text">Action</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
      
      <section className="demo-section">
        <h2>Contrast & Accessibility</h2>
        <p>The theme system ensures proper contrast in both light and dark themes for better accessibility.</p>
        
        <div className="contrast-examples">
          <div className="contrast-example">
            <h3>Text Contrast</h3>
            <div className="contrast-row">
              <div className="contrast-item">
                <p className="normal-text">Normal Text</p>
                <p className="small-text">Small Text</p>
              </div>
              <div className="contrast-item inverted">
                <p className="normal-text">Normal Text (Inverted)</p>
                <p className="small-text">Small Text (Inverted)</p>
              </div>
            </div>
          </div>
          
          <div className="contrast-example">
            <h3>Interactive Elements</h3>
            <div className="contrast-row">
              <div className="contrast-item">
                <button className="demo-button primary">Primary Button</button>
                <a href="#" className="demo-link">Text Link</a>
              </div>
              <div className="contrast-item inverted">
                <button className="demo-button primary">Primary Button</button>
                <a href="#" className="demo-link">Text Link</a>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default ThemeDemo;
