import React, { useState } from 'react';
import { Tab, Alert } from 'react-bootstrap';
import ContentVersionHistory from './ContentVersionHistory';

/**
 * Content Version Tab Component
 * 
 * A tab component that can be integrated into content editing pages
 * to provide version history functionality.
 */
const ContentVersionTab = ({ contentType, contentId, onVersionRestore }) => {
  const [error, setError] = useState(null);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  // Handle version restore
  const handleVersionRestore = (content) => {
    try {
      if (onVersionRestore) {
        onVersionRestore(content);
      }
    } catch (err) {
      console.error('Error handling version restore:', err);
      setError('Failed to apply restored version. Please try again or refresh the page.');
    }
  };

  // Refresh the version history
  const refreshVersionHistory = () => {
    setRefreshTrigger(prev => prev + 1);
  };

  return (
    <Tab.Pane eventKey="versions">
      {error && (
        <Alert variant="danger" dismissible onClose={() => setError(null)}>
          {error}
        </Alert>
      )}
      
      <ContentVersionHistory 
        contentType={contentType}
        contentId={contentId}
        onVersionRestore={handleVersionRestore}
        refreshTrigger={refreshTrigger}
      />
    </Tab.Pane>
  );
};

export default ContentVersionTab;
