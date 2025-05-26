import React from 'react';
import BaseLayout from '../base/BaseLayout';
import InstructorSidebar from './InstructorSidebar';
import InstructorHeader from './InstructorHeader';

/**
 * InstructorLayout - Layout component for the Instructor role
 * 
 * This component uses the BaseLayout and provides:
 * - Instructor-specific sidebar navigation
 * - Instructor-specific header
 * - Consistent styling for instructor pages
 */
const InstructorLayout = () => {
  return (
    <BaseLayout
      sidebar={<InstructorSidebar />}
      header={<InstructorHeader />}
      role="instructor"
    />
  );
};

export default InstructorLayout;
