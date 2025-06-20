// Assessment Form Modal
{showAssessmentForm && (
  <div className="modal-overlay">
    <div className="modal-content assessment-form-modal">
      <div className="modal-header">
        <h2>
          {editingAssessmentId 
            ? t('assessment.editTitle', 'Edit Assessment', { ns: 'courses' })
            : t('assessment.createTitle', 'Create New Assessment', { ns: 'courses' })}
        </h2>
        <button 
          className="close-button" 
          onClick={() => setShowAssessmentForm(false)}
          aria-label={t('actions.close', 'Close', { ns: 'common' })}
        >
          <FaTimes aria-hidden="true" />
        </button>
      </div>
      
      <form onSubmit={handleSubmitAssessment} className="assessment-form">
        <div className="form-group">
          <label htmlFor="title">{t('assessment.formTitle', 'Assessment Title', { ns: 'courses' })} *</label>
          <input
            type="text"
            id="title"
            name="title"
            value={assessmentForm.title}
            onChange={handleFormChange}
            required
            aria-required="true"
          />
        </div>
        
        <div className="form-group">
          <label htmlFor="description">{t('assessment.formDescription', 'Description', { ns: 'courses' })}</label>
          <textarea
            id="description"
            name="description"
            value={assessmentForm.description}
            onChange={handleFormChange}
            rows="3"
          />
        </div>
        
        <div className="form-row">
          <div className="form-group">
            <label htmlFor="timeLimit">{t('assessment.formTimeLimit', 'Time Limit (minutes)', { ns: 'courses' })}</label>
            <input
              type="number"
              id="timeLimit"
              name="timeLimit"
              value={assessmentForm.timeLimit}
              onChange={handleFormChange}
              min="0"
            />
          </div>
          
          <div className="form-group">
            <label htmlFor="passingScore">{t('assessment.formPassingScore', 'Passing Score (%)', { ns: 'courses' })}</label>
            <input
              type="number"
              id="passingScore"
              name="passingScore"
              value={assessmentForm.passingScore}
              onChange={handleFormChange}
              min="0"
              max="100"
            />
          </div>
        </div>
        
        <div className="form-actions">
          <button 
            type="button" 
            className="btn btn-secondary"
            onClick={() => setShowAssessmentForm(false)}
            disabled={isSubmitting}
            aria-label={t('actions.cancel', 'Cancel', { ns: 'common' })}
          >
            {t('actions.cancel', 'Cancel', { ns: 'common' })}
          </button>
          
          <button 
            type="submit" 
            className="btn btn-primary"
            disabled={isSubmitting}
            aria-label={editingAssessmentId ? t('actions.update', 'Update', { ns: 'common' }) : t('actions.create', 'Create', { ns: 'common' })}
          >
            {isSubmitting ? (
              <>
                <FaSpinner className="icon spinner" aria-hidden="true" /> 
                {t('status.processing', 'Processing...', { ns: 'common' })}
              </>
            ) : editingAssessmentId ? (
              t('actions.update', 'Update', { ns: 'common' })
            ) : (
              t('actions.create', 'Create', { ns: 'common' })
            )}
          </button>
        </div>
      </form>
    </div>
  </div>
)}

// Delete Confirmation Modal
{showDeleteConfirm && (
  <div className="modal-overlay">
    <div className="modal-content delete-confirm-modal">
      <div className="modal-header">
        <h2>{t('assessment.confirmDelete', 'Confirm Deletion', { ns: 'courses' })}</h2>
        <button 
          className="close-button" 
          onClick={() => setShowDeleteConfirm(false)}
          aria-label={t('actions.close', 'Close', { ns: 'common' })}
        >
          <FaTimes aria-hidden="true" />
        </button>
      </div>
      
      <div className="modal-body">
        <p>{t('assessment.deleteWarning', 'Are you sure you want to delete this assessment? This action cannot be undone.', { ns: 'courses' })}</p>
      </div>
      
      <div className="modal-footer">
        <button 
          className="btn btn-secondary"
          onClick={() => setShowDeleteConfirm(false)}
          disabled={isSubmitting}
          aria-label={t('actions.cancel', 'Cancel', { ns: 'common' })}
        >
          {t('actions.cancel', 'Cancel', { ns: 'common' })}
        </button>
        
        <button 
          className="btn btn-danger"
          onClick={handleDeleteAssessment}
          disabled={isSubmitting}
          aria-label={t('actions.delete', 'Delete', { ns: 'common' })}
        >
          {isSubmitting ? (
            <>
              <FaSpinner className="icon spinner" aria-hidden="true" /> 
              {t('status.processing', 'Processing...', { ns: 'common' })}
            </>
          ) : (
            <>
              <FaTrash aria-hidden="true" />
              {t('actions.delete', 'Delete', { ns: 'common' })}
            </>
          )}
        </button>
      </div>
    </div>
  </div>
)}

// Closing tags
    </div>
  );
};

export default AssessmentDashboard;
