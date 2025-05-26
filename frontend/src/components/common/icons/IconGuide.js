import React, { useCallback } from 'react';
import * as Icons from './index';
import './IconGuide.css';

/**
 * IconGuide component - displays all available icons in the system
 * This component is for development/documentation purposes
 */
const IconGuide = () => {
  // Get all exported icons except the default export
  const iconComponents = Object.entries(Icons).filter(([name]) => name !== 'default');
  
  // Group icons by category
  const categories = {
    'User Interface': [
      'UserIcon', 'HomeIcon', 'DashboardIcon', 'SettingsIcon', 'LogoutIcon', 
      'SearchIcon', 'BellIcon', 'CogIcon'
    ],
    'Actions': [
      'PlusIcon', 'MinusIcon', 'CheckIcon', 'TimesIcon', 'EditIcon', 
      'SaveIcon', 'TrashIcon', 'DownloadIcon', 'UploadIcon', 'CopyIcon'
    ],
    'Navigation': [
      'ChevronDownIcon', 'ChevronUpIcon', 'ChevronLeftIcon', 'ChevronRightIcon',
      'ArrowLeftIcon', 'ArrowRightIcon', 'ArrowUpIcon', 'ArrowDownIcon',
      'LinkIcon', 'ExternalLinkIcon'
    ],
    'Feedback': [
      'InfoCircleIcon', 'QuestionCircleIcon', 'ExclamationCircleIcon'
    ],
    'Data & Content': [
      'CalendarIcon', 'ClockIcon', 'ChartIcon', 'FunnelIcon', 'CourseIcon'
    ],
    'E-commerce': [
      'DollarIcon', 'CreditCardIcon'
    ],
    'Miscellaneous': [
      'LockIcon', 'EnvelopeIcon', 'GoogleIcon', 'FacebookIcon', 'TwitterIcon',
      'GlobeIcon', 'LanguageIcon', 'EyeIcon', 'EyeSlashIcon', 'MoonIcon', 'SunIcon'
    ]
  };

  // Find which category an icon belongs to
  const getIconCategory = (iconName) => {
    for (const [category, icons] of Object.entries(categories)) {
      if (icons.includes(iconName)) {
        return category;
      }
    }
    return 'Uncategorized';
  };

  // Group icons by their categories
  const groupedIcons = iconComponents.reduce((acc, [name, Component]) => {
    const category = getIconCategory(name);
    if (!acc[category]) {
      acc[category] = [];
    }
    acc[category].push({ name, Component });
    return acc;
  }, {});

  return (
    <div className="icon-guide">
      <h1>Icon Guide</h1>
      <p className="icon-guide-description">
        This guide displays all available icons in the CourseFunnels iconography system.
        Use these icons consistently throughout the application to maintain visual coherence.
      </p>

      <h2>Usage Examples</h2>
      <div className="icon-usage">
        <div className="icon-usage-example">
          <h3>Basic Usage</h3>
          <pre>{`import { UserIcon } from 'components/common/icons';

// In your component:
<UserIcon />`}</pre>
        </div>
        
        <div className="icon-usage-example">
          <h3>With Properties</h3>
          <pre>{`<UserIcon 
  size="lg" 
  color="primary" 
  onClick={() => console.log('Icon clicked')} 
/>`}</pre>
        </div>
        
        <div className="icon-usage-example">
          <h3>Available Sizes</h3>
          <div className="icon-sizes">
            <div><Icons.UserIcon size="sm" /> <span>sm</span></div>
            <div><Icons.UserIcon size="md" /> <span>md (default)</span></div>
            <div><Icons.UserIcon size="lg" /> <span>lg</span></div>
            <div><Icons.UserIcon size="xl" /> <span>xl</span></div>
          </div>
        </div>
        
        <div className="icon-usage-example">
          <h3>Available Colors</h3>
          <div className="icon-colors">
            <div><Icons.UserIcon color="primary" size="lg" /> <span>primary</span></div>
            <div><Icons.UserIcon color="secondary" size="lg" /> <span>secondary</span></div>
            <div><Icons.UserIcon color="success" size="lg" /> <span>success</span></div>
            <div><Icons.UserIcon color="danger" size="lg" /> <span>danger</span></div>
            <div><Icons.UserIcon color="warning" size="lg" /> <span>warning</span></div>
            <div><Icons.UserIcon color="info" size="lg" /> <span>info</span></div>
            <div><Icons.UserIcon color="light" size="lg" /> <span>light</span></div>
            <div><Icons.UserIcon color="dark" size="lg" /> <span>dark</span></div>
          </div>
        </div>
      </div>

      <h2>Icon Catalog</h2>
      {Object.entries(groupedIcons).map(([category, icons]) => (
        <div key={category} className="icon-category">
          <h3>{category}</h3>
          <div className="icon-grid">
            {icons.map(({ name, Component }) => (
              <div key={name} className="icon-item">
                <Component size="lg" />
                <span className="icon-name">{name.replace('Icon', '')}</span>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
};

export default IconGuide;
