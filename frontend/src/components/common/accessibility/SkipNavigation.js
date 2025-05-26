import React, {useState, useCallback} from 'react';
import PropTypes from 'prop-types';
import './SkipNavigation.css';

/**
 * SkipNavigation component
 * 
 * This component provides keyboard users with the ability to skip navigation
 * and jump directly to the main content or other important sections of the page.
 * It's visually hidden until focused, making it accessible only to keyboard users.
 * 
 * @param {array} links - Array of link objects with href and label properties
 */
const SkipNavigation = ({ 
  links = [
    { href: '#main-content', label: 'Skip to main content' }
  ]
}) => {
  const [focused, setFocused] = useState(false);
  
  const handleFocus = () => setFocused(true);
  const handleBlur = () => setFocused(false);
  
  return (
    <div 
      className={`skip-navigation ${focused ? 'focused' : ''}`}
      onFocus={handleFocus}
      onBlur={handleBlur}
    >
      <nav aria-label="Skip navigation">
        <ul className="skip-navigation-links">
          {links.map((link, index) => (
            <li key={index}>
              <a 
                href={link.href}
                className="skip-navigation-link"
                onFocus={handleFocus}
                onBlur={handleBlur}
              >
                {link.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
};

SkipNavigation.propTypes = {
  links: PropTypes.arrayOf(
    PropTypes.shape({
      href: PropTypes.string.isRequired,
      label: PropTypes.string.isRequired
    })
  )
};

export default SkipNavigation;
