import React, {useState, useEffect, useRef, useCallback} from 'react';
import axios from 'axios';
import { useParams, useNavigate } from 'react-router-dom';
import { DragDropContext, Droppable, Draggable } from 'react-beautiful-dnd';
import RichTextEditor from '../common/RichTextEditor';
import MediaLibrary from '../media/MediaLibrary';
import './LessonManager.css';

const LessonManager = () => {
  const { courseId, moduleId } = useParams();
  const navigate = useNavigate();
  const [course, setCourse] = useState(null);
  const [module, setModule] = useState(null);
  const [lessons, setLessons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [newLessonTitle, setNewLessonTitle] = useState('');
  const [newLessonContent, setNewLessonContent] = useState('');
  const [newLessonVideoUrl, setNewLessonVideoUrl] = useState('');
  const [newLessonDuration, setNewLessonDuration] = useState('');
  const [editingLessonId, setEditingLessonId] = useState(null);
  const [editTitle, setEditTitle] = useState('');
  const [editContent, setEditContent] = useState('');
  const [editVideoUrl, setEditVideoUrl] = useState('');
  const [editDuration, setEditDuration] = useState('');
  const [showStatusModal, setShowStatusModal] = useState(false);
  const [showVisibilityModal, setShowVisibilityModal] = useState(false);
  const [selectedLesson, setSelectedLesson] = useState(null);
  const [statusFilter, setStatusFilter] = useState('all');
  const [availableLessons, setAvailableLessons] = useState([]);
  const [activeTab, setActiveTab] = useState('content');
  const [expandedLessons, setExpandedLessons] = useState({});
  const [uploadingVideo, setUploadingVideo] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [videoFile, setVideoFile] = useState(null);
  const [documentFile, setDocumentFile] = useState(null);
  const [uploadingDocument, setUploadingDocument] = useState(false);
  const [documentProgress, setDocumentProgress] = useState(0);
  const [showResourceModal, setShowResourceModal] = useState(false);
  const [newResource, setNewResource] = useState({
    title: '',
    type: 'pdf',
    url: '',
    description: ''
  });
  const [showMediaLibrary, setShowMediaLibrary] = useState(false);
  const [mediaSelectionTarget, setMediaSelectionTarget] = useState(null);
  
const fetchData = useCallback(async () => {
    try {
      // Fetch course details
      const courseResponse = await axios.get(`/api/courses/${courseId}`);
      setCourse(courseResponse.data);
      
      // Find the module
      const moduleData = courseResponse.data.modules.find(m => m._id === moduleId);
      if (!moduleData) {
        throw new Error('Module not found');
      }
      
      // Fetch lessons for this module
      const lessonsResponse = await axios.get(`/api/courses/${courseId}/modules/${moduleId}/lessons`);
      setLessons(lessonsResponse.data);
      
      // Initialize expanded state
      const expanded = {};
      lessonsResponse.data.forEach(lesson => {
        expanded[lesson._id] = false;
      });
      setExpandedLessons(expanded);
    } catch (err) {
      setError('Failed to load module data');
    } finally {
      setLoading(false);
    }
  }, [courseId, moduleId]);
  
  const fileInputRef = React.createRef(null);
  const documentInputRef = React.createRef(null);

  // Fetch data on component mount
  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Status badge component
  const StatusBadge = ({ status }) => {
    let badgeClass = '';
    
    switch (status) {
      case 'draft':
        badgeClass = 'badge-secondary';
        break;
      case 'ready':
        badgeClass = 'badge-info';
        break;
      case 'published':
        badgeClass = 'badge-success';
        break;
      case 'archived':
        badgeClass = 'badge-dark';
        break;
      default:
        badgeClass = 'badge-light';
    }
    
    return (
      <span className={`badge ${badgeClass} ml-2`}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </span>
    );
  };

  // Update lesson status
  const updateLessonStatus = async (lessonId, statusData) => {
    try {
      setLoading(true);
      
      const response = await axios.put(
        `/api/courses/${courseId}/modules/${moduleId}/lessons/${lessonId}/status`, 
        statusData
      );
      
      // Update the lesson in state
      setLessons(prevLessons => 
        prevLessons.map(lesson => 
          lesson._id === lessonId 
            ? { 
                ...lesson, 
                ...statusData,
                isPublished: statusData.status === 'published'
              }
            : lesson
        )
      );
      
      setSuccessMessage(`Lesson status updated successfully`);
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update lesson status');
    } finally {
      setLoading(false);
    }
  };

  // Handle lesson status change
  const handleStatusChange = (lessonId, newStatus) => {
    updateLessonStatus(lessonId, { status: newStatus });
  };

  // Open status modal
  const openStatusModal = (lesson) => {
    setSelectedLesson(lesson);
    setShowStatusModal(true);
  };

  // Close status modal
  const closeStatusModal = () => {
    setSelectedLesson(null);
    setShowStatusModal(false);
  };

  // Open visibility modal
  const openVisibilityModal = (lesson) => {
    setSelectedLesson(lesson);
    
    // Get all lessons from all modules for prerequisites selection
    const allLessons = [];
    
    // Fetch all lessons from the course
    const fetchAllLessons = async () => {
      try {
        setLoading(true);
        const response = await axios.get(`/api/courses/${courseId}`);
        const course = response.data;
        
        // Collect all lessons from all modules
        course.modules.forEach(module => {
          module.lessons.forEach(lessonItem => {
            // Don't include the current lesson as a prerequisite option
            if (lessonItem._id !== lesson._id) {
              allLessons.push({
                _id: lessonItem._id,
                title: lessonItem.title,
                moduleTitle: module.title
              });
            }
          });
        });
        
        setAvailableLessons(allLessons);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to fetch lessons');
      } finally {
        setLoading(false);
      }
    };
    
    fetchAllLessons();
    setShowVisibilityModal(true);
  };

  // Close visibility modal
  const closeVisibilityModal = () => {
    setSelectedLesson(null);
    setShowVisibilityModal(false);
  };

  // Update lesson visibility
  const updateLessonVisibility = async (lessonId, visibilityData) => {
    try {
      setLoading(true);
      
      const response = await axios.put(
        `/api/courses/${courseId}/modules/${moduleId}/lessons/${lessonId}/visibility`, 
        visibilityData
      );
      
      // Update the lesson in state
      setLessons(prevLessons => 
        prevLessons.map(lesson => 
          lesson._id === lessonId 
            ? { 
                ...lesson, 
                ...visibilityData
              }
            : lesson
        )
      );
      
      setSuccessMessage(`Lesson visibility updated successfully`);
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update lesson visibility');
    } finally {
      setLoading(false);
    }
  };

  // Filter lessons by status
  const filteredLessons = statusFilter === 'all' 
    ? lessons 
    : lessons.filter(lesson => lesson.status === statusFilter);

  // No duplicate useEffect needed as we already have one above

  // Handle adding a new lesson
  const handleAddLesson = async (e) => {
    e.preventDefault();
    
    if (!newLessonTitle.trim()) {
      setError('Lesson title is required');
      return;
    }
    
    try {
      const response = await axios.post(`/api/courses/${courseId}/modules/${moduleId}/lessons`, {
        title: newLessonTitle,
        content: newLessonContent,
        videoUrl: newLessonVideoUrl,
        duration: newLessonDuration ? parseInt(newLessonDuration, 10) : 0
      });
      
      setLessons([...lessons, response.data]);
      
      // Clear form
      setNewLessonTitle('');
      setNewLessonContent('');
      setNewLessonVideoUrl('');
      setNewLessonDuration('');
      
      setSuccessMessage('Lesson added successfully');
      
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to add lesson');
    }
  };

  // Handle deleting a lesson
  const handleDeleteLesson = async (lessonId) => {
    if (!window.confirm('Are you sure you want to delete this lesson? This cannot be undone.')) {
      return;
    }
    
    try {
      await axios.delete(`/api/courses/${courseId}/modules/${moduleId}/lessons/${lessonId}`);
      
      setLessons(lessons.filter(lesson => lesson._id !== lessonId));
      setSuccessMessage('Lesson deleted successfully');
      
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete lesson');
    }
  };

  // Handle editing a lesson
  const startEditingLesson = (lesson) => {
    setEditingLessonId(lesson._id);
    setEditTitle(lesson.title);
    setEditContent(lesson.content || '');
    setEditVideoUrl(lesson.videoUrl || '');
    setEditDuration(lesson.duration?.toString() || '');
  };

  const cancelEditingLesson = () => {
    setEditingLessonId(null);
    setEditTitle('');
    setEditContent('');
    setEditVideoUrl('');
    setEditDuration('');
  };

  const saveLessonEdit = async (lessonId) => {
    if (!editTitle.trim()) {
      setError('Lesson title is required');
      return;
    }
    
    try {
      const response = await axios.put(`/api/courses/${courseId}/modules/${moduleId}/lessons/${lessonId}`, {
        title: editTitle,
        content: editContent,
        videoUrl: editVideoUrl,
        duration: editDuration ? parseInt(editDuration, 10) : 0
      });
      
      setLessons(lessons.map(lesson => 
        lesson._id === lessonId ? { 
          ...lesson, 
          title: editTitle, 
          content: editContent,
          videoUrl: editVideoUrl,
          duration: editDuration ? parseInt(editDuration, 10) : 0
        } : lesson
      ));
      
      setEditingLessonId(null);
      setSuccessMessage('Lesson updated successfully');
      
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update lesson');
    }
  };

  // Handle toggling lesson expansion
  const toggleLessonExpansion = (lessonId) => {
    const expanded = { ...expandedLessons };
    expanded[lessonId] = !expanded[lessonId];
    setExpandedLessons(expanded);
  };

  // Handle drag and drop reordering
  const handleDragEnd = async (result) => {
    if (!result.destination) return;
    
    const { source, destination } = result;
    
    // If dropped in the same position
    if (source.index === destination.index) return;
    
    // Reorder lessons
    const reorderedLessons = Array.from(lessons);
    const [removed] = reorderedLessons.splice(source.index, 1);
    reorderedLessons.splice(destination.index, 0, removed);
    
    // Update order property
    const updatedLessons = reorderedLessons.map((lesson, index) => ({
      ...lesson,
      order: index
    }));
    
    // Optimistically update UI
    setLessons(updatedLessons);
    setSuccessMessage('Lesson order updated successfully');
    
    // Send updated order to server
    try {
      await axios.put(`/api/courses/${courseId}/modules/${moduleId}/lessons/reorder`, {
        lessonOrders: updatedLessons.map(lesson => ({
          id: lesson._id,
          order: lesson.order
        }))
      });
    } catch (err) {
      setError('Failed to save lesson order');
      // Revert to original order on error
      fetchLessons();
    }
  };

  // Fetch lessons (used after reordering errors)
  const fetchLessons = async () => {
    try {
      const response = await axios.get(`/api/courses/${courseId}/modules/${moduleId}/lessons`);
      setLessons(response.data);
    } catch (err) {
      setError('Failed to refresh lessons');
    }
  };

  // Handle tab change
  const handleTabChange = (tab) => {
    setActiveTab(tab);
  };

  // Clear messages
  const clearMessages = () => {
    setSuccessMessage('');
    setError('');
  };

  // Format duration for display
  const formatDuration = (minutes) => {
    if (!minutes) return '0:00';
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return hours > 0 ? `${hours}:${mins.toString().padStart(2, '0')}` : `${mins}:00`;
  };

  // Format date for input fields
  const formatDateForInput = (date) => {
    if (!date) return '';
    const d = new Date(date);
    return d.toISOString().split('T')[0];
  };

  // Handle video file selection
  const handleVideoFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Check file size (max 500MB)
      if (file.size > 500 * 1024 * 1024) {
        setError('Video file is too large. Maximum size is 500MB.');
        return;
      }
      
      // Check file type
      const allowedTypes = ['video/mp4', 'video/webm', 'video/quicktime', 'video/x-msvideo'];
      if (!allowedTypes.includes(file.type)) {
        setError('Invalid file type. Allowed types: MP4, WebM, MOV, AVI');
        return;
      }
      
      setVideoFile(file);
    }
  };

  // Upload video for a lesson
  const uploadVideo = async (lessonId) => {
    if (!videoFile) {
      setError('Please select a video file to upload');
      return;
    }
    
    try {
      setUploadingVideo(true);
      setUploadProgress(0);
      
      const formData = new FormData();
      formData.append('video', videoFile);
      
      // Create an axios instance with upload progress tracking
      const axiosInstance = axios.create();
      
      axiosInstance.defaults.onUploadProgress = (progressEvent) => {
        const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
        setUploadProgress(percentCompleted);
      };
      
      const response = await axiosInstance.post('/api/uploads/video', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      
      // Update lesson with video URL and duration
      const updateResponse = await axios.put(`/api/courses/${courseId}/modules/${moduleId}/lessons/${lessonId}`, {
        videoUrl: response.data.video.videoUrl,
        thumbnailUrl: response.data.video.thumbnailUrl,
        duration: response.data.video.duration
      });
      
      // Update the lesson in state
      setLessons(prevLessons => 
        prevLessons.map(lesson => 
          lesson._id === lessonId 
            ? { 
                ...lesson, 
                videoUrl: response.data.video.videoUrl,
                thumbnailUrl: response.data.video.thumbnailUrl,
                duration: response.data.video.duration
              }
            : lesson
        )
      );
      
      setSuccessMessage('Video uploaded successfully');
      setVideoFile(null);
      
      // Reset file input
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to upload video');
    } finally {
      setUploadingVideo(false);
      setUploadProgress(0);
    }
  };

  // Update video for a lesson
  const updateVideo = async (lessonId) => {
    if (!videoFile) {
      setError('Please select a video file to update');
      return;
    }
    
    try {
      setUploadingVideo(true);
      setUploadProgress(0);
      
      const formData = new FormData();
      formData.append('video', videoFile);
      formData.append('courseId', courseId);
      formData.append('moduleId', moduleId);
      
      // Create an axios instance with upload progress tracking
      const axiosInstance = axios.create();
      
      axiosInstance.defaults.onUploadProgress = (progressEvent) => {
        const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
        setUploadProgress(percentCompleted);
      };
      
      const response = await axiosInstance.put(`/api/uploads/video/${lessonId}`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      
      // Update the lesson in state
      setLessons(prevLessons => 
        prevLessons.map(lesson => 
          lesson._id === lessonId 
            ? { 
                ...lesson, 
                videoUrl: response.data.video.videoUrl,
                thumbnailUrl: response.data.video.thumbnailUrl,
                duration: response.data.video.duration
              }
            : lesson
        )
      );
      
      setSuccessMessage('Video updated successfully');
      setVideoFile(null);
      
      // Reset file input
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update video');
    } finally {
      setUploadingVideo(false);
      setUploadProgress(0);
    }
  };

  // Remove video from a lesson
  const removeVideo = async (lessonId) => {
    try {
      setLoading(true);
      
      // Get the current lesson to find the video file name
      const lesson = lessons.find(l => l._id === lessonId);
      
      if (lesson && lesson.videoUrl) {
        // Extract file name from URL
        const fileName = lesson.videoUrl.split('/').pop();
        
        // Delete the video file
        await axios.delete(`/api/uploads/video/${fileName}`);
        
        // Update the lesson to remove video references
        await axios.put(`/api/courses/${courseId}/modules/${moduleId}/lessons/${lessonId}`, {
          videoUrl: null,
          thumbnailUrl: null,
          duration: 0
        });
        
        // Update the lesson in state
        setLessons(prevLessons => 
          prevLessons.map(lesson => 
            lesson._id === lessonId 
              ? { 
                  ...lesson, 
                  videoUrl: null,
                  thumbnailUrl: null,
                  duration: 0
                }
              : lesson
          )
        );
        
        setSuccessMessage('Video removed successfully');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to remove video');
    } finally {
      setLoading(false);
    }
  };

  // Handle document file selection
  const handleDocumentFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Check file size (max 50MB)
      if (file.size > 50 * 1024 * 1024) {
        setError('Document file is too large. Maximum size is 50MB.');
        return;
      }
      
      // Check file type
      const allowedTypes = [
        'application/pdf',
        'application/msword',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'application/vnd.ms-excel',
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'application/vnd.ms-powerpoint',
        'application/vnd.openxmlformats-officedocument.presentationml.presentation',
        'text/plain',
        'text/csv',
        'application/zip',
        'application/x-zip-compressed',
        'image/jpeg',
        'image/png',
        'image/gif',
        'image/svg+xml'
      ];
      
      if (!allowedTypes.includes(file.type)) {
        setError('Invalid file type. Allowed types: PDF, Word, Excel, PowerPoint, Text, CSV, ZIP, and Images');
        return;
      }
      
      setDocumentFile(file);
    }
  };

  // Upload document
  const uploadDocument = async () => {
    if (!documentFile) {
      setError('Please select a document file to upload');
      return;
    }
    
    try {
      setUploadingDocument(true);
      setDocumentProgress(0);
      
      const formData = new FormData();
      formData.append('document', documentFile);
      
      // Create an axios instance with upload progress tracking
      const axiosInstance = axios.create();
      
      axiosInstance.defaults.onUploadProgress = (progressEvent) => {
        const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
        setDocumentProgress(percentCompleted);
      };
      
      const response = await axiosInstance.post('/api/uploads/document', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      
      // Set the document URL in the new resource form
      setNewResource({
        ...newResource,
        url: response.data.document.documentUrl,
        type: response.data.document.fileType
      });
      
      setSuccessMessage('Document uploaded successfully');
      setDocumentFile(null);
      
      // Reset file input
      if (documentInputRef.current) {
        documentInputRef.current.value = '';
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to upload document');
    } finally {
      setUploadingDocument(false);
      setDocumentProgress(0);
    }
  };

  // Open resource modal
  const openResourceModal = (lesson) => {
    setSelectedLesson(lesson);
    setNewResource({
      title: '',
      type: 'pdf',
      url: '',
      description: ''
    });
    setShowResourceModal(true);
  };

  // Close resource modal
  const closeResourceModal = () => {
    setSelectedLesson(null);
    setShowResourceModal(false);
    setDocumentFile(null);
    setNewResource({
      title: '',
      type: 'pdf',
      url: '',
      description: ''
    });
    
    // Reset file input
    if (documentInputRef.current) {
      documentInputRef.current.value = '';
    }
  };

  // Add resource to lesson
  const addResource = async () => {
    if (!selectedLesson) return;
    
    if (!newResource.title || !newResource.type || !newResource.url) {
      setError('Title, type, and URL are required');
      return;
    }
    
    try {
      setLoading(true);
      
      const response = await axios.post(`/api/uploads/resource/${selectedLesson._id}`, {
        courseId,
        moduleId,
        ...newResource
      });
      
      // Update the lesson in state
      setLessons(prevLessons => 
        prevLessons.map(lesson => 
          lesson._id === selectedLesson._id 
            ? { 
                ...lesson, 
                resources: [...(lesson.resources || []), response.data.resource]
              }
            : lesson
        )
      );
      
      setSuccessMessage('Resource added successfully');
      closeResourceModal();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to add resource');
    } finally {
      setLoading(false);
    }
  };

  // Delete resource from lesson
  const deleteResource = async (lessonId, resourceId) => {
    try {
      setLoading(true);
      
      await axios.delete(`/api/uploads/resource/${lessonId}/${resourceId}`, {
        data: {
          courseId,
          moduleId
        }
      });
      
      // Update the lesson in state
      setLessons(prevLessons => 
        prevLessons.map(lesson => 
          lesson._id === lessonId 
            ? { 
                ...lesson, 
                resources: lesson.resources.filter(r => r._id !== resourceId)
              }
            : lesson
        )
      );
      
      setSuccessMessage('Resource deleted successfully');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete resource');
    } finally {
      setLoading(false);
    }
  };

  // Get icon for resource type
  const getResourceIcon = (type) => {
    switch (type) {
      case 'pdf':
        return '📄';
      case 'document':
        return '📝';
      case 'spreadsheet':
        return '📊';
      case 'presentation':
        return '📑';
      case 'image':
        return '🖼️';
      case 'archive':
        return '📦';
      case 'text':
        return '📃';
      case 'link':
        return '🔗';
      default:
        return '📎';
    }
  };

  // Handle media selection from the media library
  const handleMediaSelect = (media) => {
    if (mediaSelectionTarget === 'video') {
      // Handle video selection
      setNewLessonVideoUrl(media.mediaUrl);
      setShowMediaLibrary(false);
    } else if (mediaSelectionTarget === 'resource') {
      // Handle resource selection
      setNewResource({
        ...newResource,
        url: media.mediaUrl,
        title: media.title || media.originalName,
        type: media.mediaType
      });
      setShowMediaLibrary(false);
    }
  };

  // Open media library for selection
  const openMediaLibrary = (target) => {
    setMediaSelectionTarget(target);
    setShowMediaLibrary(true);
  };

  // Close media library
  const closeMediaLibrary = () => {
    setShowMediaLibrary(false);
    setMediaSelectionTarget(null);
  };

  if (loading) {
    return (
      <div className="lesson-manager">
        <div className="loading-spinner">Loading...</div>
      </div>
    );
  }

  if (!module) {
    return (
      <div className="lesson-manager">
        <div className="error-message">Module not found</div>
        <button 
          className="btn btn-primary" 
          onClick={() => navigate(`/courses/${courseId}/modules`)}
        >
          Back to Modules
        </button>
      </div>
    );
  }

  return (
    <div className="lesson-manager">
      <div className="lesson-manager-header">
        <h1>Manage Module Lessons</h1>
        <div className="breadcrumb">
          <span className="course-title">{course?.title}</span>
          <span className="separator">›</span>
          <span className="module-title">{module.title}</span>
        </div>
      </div>

      {(error || successMessage) && (
        <div className="alert-container">
          {error && (
            <div className="alert alert-danger">
              <span>{error}</span>
              <button className="close-btn" onClick={clearMessages}>×</button>
            </div>
          )}
          
          {successMessage && (
            <div className="alert alert-success">
              <span>{successMessage}</span>
              <button className="close-btn" onClick={clearMessages}>×</button>
            </div>
          )}
        </div>
      )}

      <div className="lesson-manager-tabs">
        <button 
          className={`tab-btn ${activeTab === 'content' ? 'active' : ''}`}
          onClick={() => handleTabChange('content')}
        >
          Lessons
        </button>
        <button 
          className={`tab-btn ${activeTab === 'add' ? 'active' : ''}`}
          onClick={() => handleTabChange('add')}
        >
          Add Lesson
        </button>
      </div>

      <div className="lesson-manager-content">
        {activeTab === 'content' && (
          <div className="lessons-content">
            <div className="lessons-header">
              <h2>Module Lessons</h2>
              <button 
                className="btn btn-primary"
                onClick={() => handleTabChange('add')}
              >
                Add New Lesson
              </button>
            </div>
            
            {lessons.length === 0 ? (
              <div className="empty-state">
                <p>No lessons yet. Add your first lesson to get started.</p>
                <button 
                  className="btn btn-primary"
                  onClick={() => handleTabChange('add')}
                >
                  Add Lesson
                </button>
              </div>
            ) : (
              <DragDropContext onDragEnd={handleDragEnd}>
                <Droppable droppableId="lessons">
                  {(provided, snapshot) => (
                    <div
                      className={`lessons-container ${snapshot.isDraggingOver ? 'dragging-over' : ''}`}
                      {...provided.droppableProps}
                      ref={provided.innerRef}
                    >
                      {filteredLessons
                        .sort((a, b) => a.order - b.order)
                        .map((lesson, index) => (
                          <Draggable
                            key={lesson._id}
                            draggableId={lesson._id}
                            index={index}
                          >
                            {(provided, snapshot) => (
                              <div
                                className={`lesson-item ${snapshot.isDragging ? 'dragging' : ''}`}
                                ref={provided.innerRef}
                                {...provided.draggableProps}
                              >
                                <div className="lesson-header">
                                  <div className="drag-handle" {...provided.dragHandleProps}>
                                    <i className="drag-icon">≡</i>
                                  </div>
                                  
                                  <div className="lesson-number">{index + 1}</div>
                                  
                                  {editingLessonId === lesson._id ? (
                                    <div className="lesson-edit-form">
                                      <div className="form-group">
                                        <label>Title</label>
                                        <input
                                          type="text"
                                          className="form-control"
                                          value={editTitle}
                                          onChange={(e) => setEditTitle(e.target.value)}
                                        />
                                      </div>
                                      <div className="form-group">
                                        <label>Content</label>
                                        <RichTextEditor
                                          value={editContent}
                                          onChange={setEditContent}
                                          placeholder="Enter lesson content here..."
                                        />
                                      </div>
                                      <div className="form-group">
                                        <label>Video</label>
                                        <div className="video-upload-container">
                                          {lesson.videoUrl ? (
                                            <div className="current-video">
                                              <p>Current video: {lesson.videoUrl.split('/').pop()}</p>
                                              <button 
                                                className="btn btn-sm btn-outline-danger"
                                                onClick={() => removeVideo(lesson._id)}
                                                disabled={uploadingVideo}
                                              >
                                                Remove Video
                                              </button>
                                            </div>
                                          ) : null}
                                          
                                          <div className="video-upload-input">
                                            <input
                                              type="file"
                                              accept="video/*"
                                              onChange={handleVideoFileChange}
                                              ref={fileInputRef}
                                              disabled={uploadingVideo}
                                            />
                                            {videoFile && (
                                              <div className="selected-file">
                                                <p>Selected: {videoFile.name} ({Math.round(videoFile.size / (1024 * 1024))} MB)</p>
                                                <button 
                                                  className="btn btn-sm btn-primary"
                                                  onClick={() => lesson.videoUrl ? updateVideo(lesson._id) : uploadVideo(lesson._id)}
                                                  disabled={uploadingVideo}
                                                >
                                                  {uploadingVideo ? `Uploading... ${uploadProgress}%` : (lesson.videoUrl ? 'Update Video' : 'Upload Video')}
                                                </button>
                                              </div>
                                            )}
                                            
                                            {uploadingVideo && (
                                              <div className="upload-progress">
                                                <div className="progress">
                                                  <div 
                                                    className="progress-bar" 
                                                    role="progressbar" 
                                                    style={{ width: `${uploadProgress}%` }}
                                                    aria-valuenow={uploadProgress} 
                                                    aria-valuemin="0" 
                                                    aria-valuemax="100"
                                                  >
                                                    {uploadProgress}%
                                                  </div>
                                                </div>
                                              </div>
                                            )}
                                            <p>or</p>
                                            <button 
                                              type="button"
                                              className="btn btn-outline-primary"
                                              onClick={() => openMediaLibrary('video')}
                                            >
                                              Select from Media Library
                                            </button>
                                          </div>
                                        </div>
                                      </div>
                                      <div className="form-group">
                                        <label>Duration (minutes)</label>
                                        <input
                                          type="number"
                                          className="form-control"
                                          value={editDuration}
                                          onChange={(e) => setEditDuration(e.target.value)}
                                          min="0"
                                        />
                                      </div>
                                      <div className="edit-actions">
                                        <button 
                                          className="btn btn-sm btn-success mr-2"
                                          onClick={() => saveLessonEdit(lesson._id)}
                                        >
                                          Save
                                        </button>
                                        <button 
                                          className="btn btn-sm btn-secondary"
                                          onClick={cancelEditingLesson}
                                        >
                                          Cancel
                                        </button>
                                      </div>
                                    </div>
                                  ) : (
                                    <>
                                      <div 
                                        className="lesson-title"
                                        onClick={() => toggleLessonExpansion(lesson._id)}
                                      >
                                        <h3>
                                          {lesson.title}
                                          <StatusBadge status={lesson.status || 'draft'} />
                                        </h3>
                                        {lesson.duration > 0 && (
                                          <span className="lesson-duration">
                                            {formatDuration(lesson.duration)}
                                          </span>
                                        )}
                                      </div>
                                      
                                      <div className="lesson-actions">
                                        <div className="dropdown">
                                          <button className="btn btn-sm btn-outline-secondary dropdown-toggle" type="button" id={`statusDropdown-${lesson._id}`} data-toggle="dropdown" aria-haspopup="true" aria-expanded="false">
                                            Status
                                          </button>
                                          <div className="dropdown-menu" aria-labelledby={`statusDropdown-${lesson._id}`}>
                                            <button 
                                              className="dropdown-item" 
                                              onClick={() => handleStatusChange(lesson._id, 'draft')}
                                            >
                                              Draft
                                            </button>
                                            <button 
                                              className="dropdown-item" 
                                              onClick={() => handleStatusChange(lesson._id, 'ready')}
                                            >
                                              Ready
                                            </button>
                                            <button 
                                              className="dropdown-item" 
                                              onClick={() => handleStatusChange(lesson._id, 'published')}
                                            >
                                              Published
                                            </button>
                                            <button 
                                              className="dropdown-item" 
                                              onClick={() => handleStatusChange(lesson._id, 'archived')}
                                            >
                                              Archived
                                            </button>
                                          </div>
                                        </div>
                                        <button 
                                          className="btn btn-sm btn-outline-primary ml-2"
                                          onClick={() => openStatusModal(lesson)}
                                        >
                                          Advanced
                                        </button>
                                        <button 
                                          className="btn btn-sm btn-outline-primary ml-2"
                                          onClick={() => openVisibilityModal(lesson)}
                                        >
                                          Visibility
                                        </button>
                                        <button 
                                          className="btn btn-sm btn-outline-primary ml-2"
                                          onClick={() => openResourceModal(lesson)}
                                        >
                                          Resources
                                        </button>
                                        <button 
                                          className="btn btn-sm btn-outline-primary ml-2"
                                          onClick={() => startEditingLesson(lesson)}
                                        >
                                          Edit
                                        </button>
                                        <button 
                                          className="btn btn-sm btn-outline-danger ml-2"
                                          onClick={() => handleDeleteLesson(lesson._id)}
                                        >
                                          Delete
                                        </button>
                                      </div>
                                    </>
                                  )}
                                </div>
                                
                                {expandedLessons[lesson._id] && !editingLessonId && (
                                  <div className="lesson-details">
                                    {lesson.videoUrl && (
                                      <div className="lesson-video">
                                        <h4>Video</h4>
                                        <div className="video-player">
                                          <video 
                                            controls 
                                            src={lesson.videoUrl}
                                            poster={lesson.thumbnailUrl}
                                            className="lesson-video-player"
                                          >
                                            Your browser does not support the video tag.
                                          </video>
                                        </div>
                                        <div className="video-info">
                                          <span className="video-duration">
                                            Duration: {formatDuration(lesson.duration)}
                                          </span>
                                        </div>
                                      </div>
                                    )}
                                    
                                    <div className="lesson-content">
                                      <h4>Content</h4>
                                      <div dangerouslySetInnerHTML={{ __html: lesson.content }}></div>
                                    </div>
                                    
                                    {lesson.resources && lesson.resources.length > 0 && (
                                      <div className="lesson-resources">
                                        <h4>Resources</h4>
                                        <ul className="resources-list">
                                          {lesson.resources.map((resource, index) => (
                                            <li key={index} className="resource-item">
                                              <div className="resource-icon">
                                                {getResourceIcon(resource.type)}
                                              </div>
                                              <div className="resource-info">
                                                <a 
                                                  href={resource.url} 
                                                  target="_blank" 
                                                  rel="noopener noreferrer"
                                                  className="resource-title"
                                                >
                                                  {resource.title}
                                                </a>
                                                {resource.description && (
                                                  <p className="resource-description">{resource.description}</p>
                                                )}
                                              </div>
                                              <button 
                                                className="btn btn-sm btn-outline-danger resource-delete"
                                                onClick={() => deleteResource(lesson._id, resource._id)}
                                              >
                                                ×
                                              </button>
                                            </li>
                                          ))}
                                        </ul>
                                        <button 
                                          className="btn btn-sm btn-outline-primary mt-2"
                                          onClick={() => openResourceModal(lesson)}
                                        >
                                          Add Resource
                                        </button>
                                      </div>
                                    )}
                                  </div>
                                )}
                              </div>
                            )}
                          </Draggable>
                        ))}
                      {provided.placeholder}
                    </div>
                  )}
                </Droppable>
              </DragDropContext>
            )}
          </div>
        )}
        
        {activeTab === 'add' && (
          <div className="add-lesson-content">
            <h2>Add New Lesson</h2>
            <form className="add-lesson-form" onSubmit={handleAddLesson}>
              <div className="form-group">
                <label htmlFor="lessonTitle">Lesson Title*</label>
                <input
                  type="text"
                  id="lessonTitle"
                  value={newLessonTitle}
                  onChange={(e) => setNewLessonTitle(e.target.value)}
                  placeholder="Enter lesson title"
                  required
                />
              </div>
              
              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="lessonVideo">Video URL (optional)</label>
                  <input
                    type="text"
                    id="lessonVideo"
                    value={newLessonVideoUrl}
                    onChange={(e) => setNewLessonVideoUrl(e.target.value)}
                    placeholder="Enter video URL"
                  />
                </div>
                
                <div className="form-group">
                  <label htmlFor="lessonDuration">Duration (minutes)</label>
                  <input
                    type="number"
                    id="lessonDuration"
                    value={newLessonDuration}
                    onChange={(e) => setNewLessonDuration(e.target.value)}
                    placeholder="Duration in minutes"
                    min="0"
                  />
                </div>
              </div>
              
              <div className="form-group">
                <label>Content</label>
                <RichTextEditor
                  value={newLessonContent}
                  onChange={setNewLessonContent}
                  placeholder="Enter lesson content here..."
                />
              </div>
              
              <div className="form-actions">
                <button type="submit" className="btn btn-primary">
                  Add Lesson
                </button>
                <button 
                  type="button" 
                  className="btn btn-outline"
                  onClick={() => handleTabChange('content')}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
      
      <div className="lesson-manager-footer">
        <button 
          className="btn btn-outline"
          onClick={() => navigate(`/courses/${courseId}/modules`)}
        >
          Back to Modules
        </button>
      </div>
      
      {/* Status Modal */}
      {showStatusModal && selectedLesson && (
        <div className="modal show-modal">
          <div className="modal-content">
            <div className="modal-header">
              <h4>Lesson Status Settings</h4>
              <button className="close-btn" onClick={closeStatusModal}>&times;</button>
            </div>
            <div className="modal-body">
              <h5>{selectedLesson.title}</h5>
              
              <div className="form-group">
                <label>Status:</label>
                <select 
                  className="form-control"
                  value={selectedLesson.status || 'draft'}
                  onChange={(e) => {
                    setSelectedLesson({...selectedLesson, status: e.target.value});
                  }}
                >
                  <option value="draft">Draft</option>
                  <option value="ready">Ready</option>
                  <option value="published">Published</option>
                  <option value="archived">Archived</option>
                </select>
              </div>
              
              <div className="form-group">
                <label>Completion Criteria:</label>
                <select 
                  className="form-control"
                  value={selectedLesson.completionCriteria || 'view'}
                  onChange={(e) => {
                    setSelectedLesson({...selectedLesson, completionCriteria: e.target.value});
                  }}
                >
                  <option value="view">View Lesson</option>
                  <option value="quiz">Complete Quiz</option>
                  <option value="assignment">Submit Assignment</option>
                  <option value="none">No Requirement</option>
                </select>
              </div>
              
              <div className="form-group">
                <label>Estimated Time (minutes):</label>
                <input 
                  type="number" 
                  className="form-control"
                  value={selectedLesson.estimatedTime || 0}
                  onChange={(e) => {
                    setSelectedLesson({...selectedLesson, estimatedTime: parseInt(e.target.value) || 0});
                  }}
                  min="0"
                />
              </div>
              
              <div className="form-group">
                <div className="custom-control custom-checkbox">
                  <input 
                    type="checkbox" 
                    className="custom-control-input" 
                    id="completionRequired"
                    checked={selectedLesson.completionRequired !== false}
                    onChange={(e) => {
                      setSelectedLesson({...selectedLesson, completionRequired: e.target.checked});
                    }}
                  />
                  <label className="custom-control-label" htmlFor="completionRequired">
                    Require completion of this lesson
                  </label>
                </div>
              </div>
              
              <div className="status-info">
                <p>
                  <strong>Last Updated:</strong> {selectedLesson.lastUpdatedAt ? new Date(selectedLesson.lastUpdatedAt).toLocaleString() : 'Never'}
                </p>
                {selectedLesson.publishedAt && (
                  <p>
                    <strong>Published At:</strong> {new Date(selectedLesson.publishedAt).toLocaleString()}
                  </p>
                )}
              </div>
            </div>
            <div className="modal-footer">
              <button 
                className="btn btn-secondary"
                onClick={closeStatusModal}
              >
                Cancel
              </button>
              <button 
                className="btn btn-primary"
                onClick={() => {
                  updateLessonStatus(selectedLesson._id, {
                    status: selectedLesson.status,
                    completionRequired: selectedLesson.completionRequired,
                    completionCriteria: selectedLesson.completionCriteria,
                    estimatedTime: selectedLesson.estimatedTime
                  });
                  closeStatusModal();
                }}
              >
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}
      
      {/* Visibility Modal */}
      {showVisibilityModal && selectedLesson && (
        <div className="modal show-modal">
          <div className="modal-content">
            <div className="modal-header">
              <h4>Lesson Visibility Settings</h4>
              <button className="close-btn" onClick={closeVisibilityModal}>&times;</button>
            </div>
            <div className="modal-body">
              <h5>{selectedLesson.title}</h5>
              
              <div className="form-group">
                <label>Visibility:</label>
                <select 
                  className="form-control"
                  value={selectedLesson.visibility || 'inherit'}
                  onChange={(e) => {
                    setSelectedLesson({...selectedLesson, visibility: e.target.value});
                  }}
                >
                  <option value="inherit">Inherit from Module</option>
                  <option value="public">Public (Visible to everyone)</option>
                  <option value="enrolled">Enrolled Students Only</option>
                  <option value="scheduled">Scheduled (Based on dates)</option>
                  <option value="restricted">Restricted (Requires prerequisites)</option>
                </select>
              </div>
              
              {selectedLesson.visibility === 'scheduled' && (
                <div className="row">
                  <div className="col-md-6">
                    <div className="form-group">
                      <label>Visible From:</label>
                      <input 
                        type="date" 
                        className="form-control"
                        value={formatDateForInput(selectedLesson.visibleFrom)}
                        onChange={(e) => {
                          setSelectedLesson({...selectedLesson, visibleFrom: e.target.value});
                        }}
                      />
                    </div>
                  </div>
                  <div className="col-md-6">
                    <div className="form-group">
                      <label>Visible Until:</label>
                      <input 
                        type="date" 
                        className="form-control"
                        value={formatDateForInput(selectedLesson.visibleUntil)}
                        onChange={(e) => {
                          setSelectedLesson({...selectedLesson, visibleUntil: e.target.value});
                        }}
                      />
                    </div>
                  </div>
                </div>
              )}
              
              {selectedLesson.visibility === 'restricted' && (
                <div className="form-group">
                  <label>Prerequisite Lessons:</label>
                  <div className="prerequisite-list">
                    {availableLessons.length === 0 ? (
                      <p className="text-muted">Loading available lessons...</p>
                    ) : (
                      availableLessons.map(lesson => (
                        <div className="custom-control custom-checkbox" key={lesson._id}>
                          <input 
                            type="checkbox" 
                            className="custom-control-input" 
                            id={`prereq-${lesson._id}`}
                            checked={selectedLesson.prerequisiteLessons?.includes(lesson._id)}
                            onChange={(e) => {
                              let prereqs = selectedLesson.prerequisiteLessons || [];
                              
                              if (e.target.checked) {
                                prereqs = [...prereqs, lesson._id];
                              } else {
                                prereqs = prereqs.filter(id => id !== lesson._id);
                              }
                              
                              setSelectedLesson({...selectedLesson, prerequisiteLessons: prereqs});
                            }}
                          />
                          <label className="custom-control-label" htmlFor={`prereq-${lesson._id}`}>
                            {lesson.title} <small className="text-muted">({lesson.moduleTitle})</small>
                          </label>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
              
              <div className="visibility-info">
                <h6>Visibility Explanation:</h6>
                <ul>
                  <li><strong>Inherit:</strong> Use the same visibility settings as the parent module</li>
                  <li><strong>Public:</strong> Visible to everyone, even non-enrolled users</li>
                  <li><strong>Enrolled:</strong> Only visible to students enrolled in this course</li>
                  <li><strong>Scheduled:</strong> Visible to enrolled students only during the specified date range</li>
                  <li><strong>Restricted:</strong> Only visible after completing prerequisite lessons</li>
                </ul>
              </div>
            </div>
            <div className="modal-footer">
              <button 
                className="btn btn-secondary"
                onClick={closeVisibilityModal}
              >
                Cancel
              </button>
              <button 
                className="btn btn-primary"
                onClick={() => {
                  updateLessonVisibility(selectedLesson._id, {
                    visibility: selectedLesson.visibility,
                    visibleFrom: selectedLesson.visibleFrom,
                    visibleUntil: selectedLesson.visibleUntil,
                    prerequisiteLessons: selectedLesson.prerequisiteLessons
                  });
                  closeVisibilityModal();
                }}
              >
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}
      
      {/* Resource Modal */}
      {showResourceModal && selectedLesson && (
        <div className="modal show-modal">
          <div className="modal-content">
            <div className="modal-header">
              <h4>Add Resource to Lesson</h4>
              <button className="close-btn" onClick={closeResourceModal}>&times;</button>
            </div>
            <div className="modal-body">
              <h5>{selectedLesson.title}</h5>
              
              <div className="form-group">
                <label>Resource Title:</label>
                <input 
                  type="text" 
                  className="form-control"
                  value={newResource.title}
                  onChange={(e) => setNewResource({...newResource, title: e.target.value})}
                  placeholder="Enter a title for this resource"
                />
              </div>
              
              <div className="form-group">
                <label>Resource Type:</label>
                <select 
                  className="form-control"
                  value={newResource.type}
                  onChange={(e) => setNewResource({...newResource, type: e.target.value})}
                >
                  <option value="pdf">PDF Document</option>
                  <option value="document">Word Document</option>
                  <option value="spreadsheet">Spreadsheet</option>
                  <option value="presentation">Presentation</option>
                  <option value="image">Image</option>
                  <option value="archive">Archive/ZIP</option>
                  <option value="text">Text/CSV</option>
                  <option value="link">External Link</option>
                  <option value="other">Other</option>
                </select>
              </div>
              
              <div className="form-group">
                <label>Resource URL:</label>
                {newResource.type !== 'link' ? (
                  <div className="document-upload-container">
                    <input
                      type="file"
                      onChange={handleDocumentFileChange}
                      ref={documentInputRef}
                      disabled={uploadingDocument}
                    />
                    <p>or</p>
                    <button 
                      type="button"
                      className="btn btn-outline-primary"
                      onClick={() => openMediaLibrary('resource')}
                    >
                      Select from Media Library
                    </button>
                    {documentFile && (
                      <div className="selected-file">
                        <p>Selected: {documentFile.name} ({Math.round(documentFile.size / (1024 * 1024))} MB)</p>
                        <button 
                          className="btn btn-sm btn-primary"
                          onClick={uploadDocument}
                          disabled={uploadingDocument}
                        >
                          {uploadingDocument ? `Uploading... ${documentProgress}%` : 'Upload Document'}
                        </button>
                      </div>
                    )}
                    
                    {uploadingDocument && (
                      <div className="upload-progress">
                        <div className="progress">
                          <div 
                            className="progress-bar" 
                            role="progressbar" 
                            style={{ width: `${documentProgress}%` }}
                            aria-valuenow={documentProgress} 
                            aria-valuemin="0" 
                            aria-valuemax="100"
                          >
                            {documentProgress}%
                          </div>
                        </div>
                      </div>
                    )}
                    
                    {newResource.url && (
                      <div className="resource-url-preview">
                        <p>Resource URL: {newResource.url}</p>
                      </div>
                    )}
                  </div>
                ) : (
                  <input 
                    type="text" 
                    className="form-control"
                    value={newResource.url}
                    onChange={(e) => setNewResource({...newResource, url: e.target.value})}
                    placeholder="Enter external URL"
                  />
                )}
              </div>
              
              <div className="form-group">
                <label>Description (optional):</label>
                <textarea 
                  className="form-control"
                  value={newResource.description}
                  onChange={(e) => setNewResource({...newResource, description: e.target.value})}
                  placeholder="Enter a description for this resource"
                  rows="3"
                ></textarea>
              </div>
            </div>
            <div className="modal-footer">
              <button 
                className="btn btn-secondary"
                onClick={closeResourceModal}
              >
                Cancel
              </button>
              <button 
                className="btn btn-primary"
                onClick={addResource}
                disabled={!newResource.title || !newResource.type || !newResource.url}
              >
                Add Resource
              </button>
            </div>
          </div>
        </div>
      )}
      
      {/* Media Library Modal */}
      {showMediaLibrary && (
        <div className="modal show-modal media-library-modal">
          <div className="modal-content">
            <div className="modal-header">
              <h4>Select Media</h4>
              <button className="close-btn" onClick={closeMediaLibrary}>&times;</button>
            </div>
            <div className="modal-body">
              <MediaLibrary 
                onSelectMedia={handleMediaSelect}
                allowMultiple={false}
                showUploader={false}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default LessonManager;
