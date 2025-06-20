import React from 'react';
import HeaderBase from '../base/HeaderBase';
import { useTranslation } from 'react-i18next';

/**
 * StudentHeader - Header component for the Student role
 * 
 * Uses the HeaderBase component with student-specific:
 * - Title and branding
 * - Role-specific controls
 */
const StudentHeader = () => {
  const { t } = useTranslation(['student', 'common']);
  
  return (
    <HeaderBase
      role="student"
      title={t('student:student.dashboard')}
      showBackButton={false}
    />
  );
};

export default StudentHeader;

