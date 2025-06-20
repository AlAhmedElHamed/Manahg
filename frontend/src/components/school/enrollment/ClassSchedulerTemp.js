      {/* Event Form Modal */}
      {showEventForm && (
        <div className="modal-overlay">
          <div className="modal-content event-form-modal">
            <div className="modal-header">
              <h2>
                {editingEventId 
                  ? t('scheduler.editEvent', 'Edit Event', { ns: 'courses' })
                  : t('scheduler.createEvent', 'Create New Event', { ns: 'courses' })}
              </h2>
              <button 
                className="close-button" 
                onClick={() => setShowEventForm(false)}
                aria-label={t('actions.close', 'Close', { ns: 'common' })}
              >
                <FaTimes aria-hidden="true" />
              </button>
            </div>
            
            <form onSubmit={handleSubmitEvent} className="event-form">
              <div className="form-group">
                <label htmlFor="title">{t('scheduler.eventTitle', 'Event Title', { ns: 'courses' })} *</label>
                <input
                  type="text"
                  id="title"
                  name="title"
                  value={eventForm.title}
                  onChange={handleFormChange}
                  required
                  aria-required="true"
                />
              </div>
              
              <div className="form-group">
                <label htmlFor="description">{t('scheduler.eventDescription', 'Description', { ns: 'courses' })}</label>
                <textarea
                  id="description"
                  name="description"
                  value={eventForm.description}
                  onChange={handleFormChange}
                  rows="3"
                />
              </div>
              
              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="startDate">{t('scheduler.startDate', 'Start Date', { ns: 'courses' })} *</label>
                  <input
                    type="date"
                    id="startDate"
                    name="startDate"
                    value={eventForm.startDate}
                    onChange={handleFormChange}
                    required
                    aria-required="true"
                  />
                </div>
                
                <div className="form-group">
                  <label htmlFor="startTime">{t('scheduler.startTime', 'Start Time', { ns: 'courses' })} *</label>
                  <input
                    type="time"
                    id="startTime"
                    name="startTime"
                    value={eventForm.startTime}
                    onChange={handleFormChange}
                    required
                    aria-required="true"
                  />
                </div>
              </div>
              
              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="endDate">{t('scheduler.endDate', 'End Date', { ns: 'courses' })} *</label>
                  <input
                    type="date"
                    id="endDate"
                    name="endDate"
                    value={eventForm.endDate}
                    onChange={handleFormChange}
                    required
                    aria-required="true"
                  />
                </div>
                
                <div className="form-group">
                  <label htmlFor="endTime">{t('scheduler.endTime', 'End Time', { ns: 'courses' })} *</label>
                  <input
                    type="time"
                    id="endTime"
                    name="endTime"
                    value={eventForm.endTime}
                    onChange={handleFormChange}
                    required
                    aria-required="true"
                  />
                </div>
              </div>
              
              <div className="form-group">
                <label htmlFor="location">{t('scheduler.location', 'Location', { ns: 'courses' })}</label>
                <input
                  type="text"
                  id="location"
                  name="location"
                  value={eventForm.location}
                  onChange={handleFormChange}
                />
              </div>
              
              <div className="form-group">
                <label htmlFor="courseId">{t('scheduler.course', 'Course', { ns: 'courses' })}</label>
                <select
                  id="courseId"
                  name="courseId"
                  value={eventForm.courseId}
                  onChange={handleFormChange}
                >
                  <option value="">{t('scheduler.selectCourse', 'Select a course', { ns: 'courses' })}</option>
                  {courses.map(course => (
                    <option key={course.id} value={course.id}>{course.title}</option>
                  ))}
                </select>
              </div>
              
              <div className="form-group">
                <label htmlFor="teacherId">{t('scheduler.teacher', 'Teacher', { ns: 'courses' })}</label>
                <select
                  id="teacherId"
                  name="teacherId"
                  value={eventForm.teacherId}
                  onChange={handleFormChange}
                >
                  <option value="">{t('scheduler.selectTeacher', 'Select a teacher', { ns: 'courses' })}</option>
                  {teachers.map(teacher => (
                    <option key={teacher.id} value={teacher.id}>{teacher.name}</option>
                  ))}
                </select>
              </div>
              
              <div className="form-group checkbox-group">
                <input
                  type="checkbox"
                  id="isRecurring"
                  name="isRecurring"
                  checked={eventForm.isRecurring}
                  onChange={handleFormChange}
                />
                <label htmlFor="isRecurring">{t('scheduler.recurring', 'Recurring Event', { ns: 'courses' })}</label>
              </div>
              
              {eventForm.isRecurring && (
                <>
                  <div className="form-group">
                    <label htmlFor="recurrencePattern">{t('scheduler.recurrencePattern', 'Recurrence Pattern', { ns: 'courses' })}</label>
                    <select
                      id="recurrencePattern"
                      name="recurrencePattern"
                      value={eventForm.recurrencePattern}
                      onChange={handleFormChange}
                    >
                      <option value="daily">{t('scheduler.daily', 'Daily', { ns: 'courses' })}</option>
                      <option value="weekly">{t('scheduler.weekly', 'Weekly', { ns: 'courses' })}</option>
                      <option value="biweekly">{t('scheduler.biweekly', 'Bi-weekly', { ns: 'courses' })}</option>
                      <option value="monthly">{t('scheduler.monthly', 'Monthly', { ns: 'courses' })}</option>
                    </select>
                  </div>
                  
                  <div className="form-group">
                    <label htmlFor="recurrenceEndDate">{t('scheduler.recurrenceEndDate', 'Recurrence End Date', { ns: 'courses' })} *</label>
                    <input
                      type="date"
                      id="recurrenceEndDate"
                      name="recurrenceEndDate"
                      value={eventForm.recurrenceEndDate}
                      onChange={handleFormChange}
                      required={eventForm.isRecurring}
                      aria-required={eventForm.isRecurring ? "true" : "false"}
                    />
                  </div>
                  
                  <div className="form-group">
                    <label>{t('scheduler.daysOfWeek', 'Days of Week', { ns: 'courses' })}</label>
                    <div className="days-of-week">
                      {['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'].map(day => (
                        <div key={day} className="day-checkbox">
                          <input
                            type="checkbox"
                            id={`day-${day}`}
                            checked={eventForm.daysOfWeek.includes(day)}
                            onChange={() => handleDayOfWeekToggle(day)}
                            aria-label={t(`scheduler.${day}`, day, { ns: 'courses' })}
                          />
                          <label htmlFor={`day-${day}`}>{t(`scheduler.${day}Short`, day.substring(0, 3), { ns: 'courses' })}</label>
                        </div>
                      ))}
                    </div>
                  </div>
                </>
              )}
              
              <div className="form-actions">
                {editingEventId && (
                  <button 
                    type="button" 
                    className="btn btn-danger"
                    onClick={() => setShowDeleteConfirm(true)}
                    disabled={isSubmitting}
                    aria-label={t('actions.delete', 'Delete', { ns: 'common' })}
                  >
                    <FaTrash aria-hidden="true" />
                    {t('actions.delete', 'Delete', { ns: 'common' })}
                  </button>
                )}
                
                <button 
                  type="button" 
                  className="btn btn-secondary"
                  onClick={() => setShowEventForm(false)}
                  disabled={isSubmitting}
                  aria-label={t('actions.cancel', 'Cancel', { ns: 'common' })}
                >
                  {t('actions.cancel', 'Cancel', { ns: 'common' })}
                </button>
                
                <button 
                  type="submit" 
                  className="btn btn-primary"
                  disabled={isSubmitting}
                  aria-label={editingEventId ? t('actions.update', 'Update', { ns: 'common' }) : t('actions.create', 'Create', { ns: 'common' })}
                >
                  {isSubmitting ? (
                    <>
                      <FaSpinner className="icon spinner" aria-hidden="true" /> 
                      {t('status.processing', 'Processing...', { ns: 'common' })}
                    </>
                  ) : editingEventId ? (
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
      
      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="modal-overlay">
          <div className="modal-content delete-confirm-modal">
            <div className="modal-header">
              <h2>{t('scheduler.confirmDelete', 'Confirm Deletion', { ns: 'courses' })}</h2>
              <button 
                className="close-button" 
                onClick={() => setShowDeleteConfirm(false)}
                aria-label={t('actions.close', 'Close', { ns: 'common' })}
              >
                <FaTimes aria-hidden="true" />
              </button>
            </div>
            
            <div className="modal-body">
              <p>{t('scheduler.deleteWarning', 'Are you sure you want to delete this event? This action cannot be undone.', { ns: 'courses' })}</p>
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
                onClick={handleDeleteEvent}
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
    </div>
  );
};

export default ClassScheduler;
