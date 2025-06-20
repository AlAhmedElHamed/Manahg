import React from 'react';
import HeaderBase from '../base/HeaderBase';
import { useTranslation } from 'react-i18next';

/**
 * InstructorHeader - Header component for the Instructor role
 * 
 * Uses the HeaderBase component with instructor-specific:
 * - Title and branding
 * - Role-specific controls
 */
const InstructorHeader = () => {
  const { t } = useTranslation(['instructor', 'common']);
  
  return (
    <HeaderBase
      role="instructor"
      title={t('instructor:instructor.dashboard')}
      showBackButton={false}
    />
  );
};

export default InstructorHeader;

