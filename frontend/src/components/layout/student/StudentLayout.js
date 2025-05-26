import React from 'react';
import BaseLayout from '../base/BaseLayout';
import StudentSidebar from './StudentSidebar';
import StudentHeader from './StudentHeader';

/**
 * StudentLayout - Layout component for the Student role
 * 
 * This component uses the BaseLayout and provides:
 * - Student-specific sidebar navigation
 * - Student-specific header
 * - Consistent styling for student pages
 */
const StudentLayout = () => {
  return (
    <BaseLayout
      sidebar={<StudentSidebar />}
      header={<StudentHeader />}
      role="student"
    />
  );
};

export default StudentLayout;
