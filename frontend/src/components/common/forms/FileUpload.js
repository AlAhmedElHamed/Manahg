import React, {forwardRef, useState, useRef, useCallback} from 'react';
import PropTypes from 'prop-types';
import './FileUpload.css';

/**
 * FileUpload component for file input
 * @param {string} name - Input name
 * @param {string} id - Input ID
 * @param {string} className - Additional CSS class
 * @param {boolean} disabled - Whether the input is disabled
 * @param {boolean} required - Whether the input is required
 * @param {boolean} multiple - Whether multiple files can be selected
 * @param {string} accept - File types that can be selected
 * @param {function} onChange - Change event handler
 * @param {function} onBlur - Blur event handler
 * @param {function} onFocus - Focus event handler
 * @param {string} label - Button label
 * @param {string} placeholder - Placeholder text
 * @param {boolean} showFileList - Whether to show the list of selected files
 * @param {boolean} dragDrop - Whether to enable drag and drop
 * @param {function} onFilesSelected - Callback when files are selected
 * @param {object} rest - Additional props to pass to the input element
 */
const FileUpload = forwardRef(({
  name,
  id = name,
  className = '',
  disabled = false,
  required = false,
  multiple = false,
  accept,
  onChange,
  onBlur,
  onFocus,
  label = 'Choose File',
  placeholder = 'No file chosen',
  showFileList = true,
  dragDrop = false,
  onFilesSelected,
  ...rest
}, ref) => {
  const [files, setFiles] = useState([]);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef(null);
  
  // Combine refs
  const setRefs = (element) => {
    fileInputRef.current = element;
    
    if (ref) {
      if (typeof ref === 'function') {
        ref(element);
      } else {
        ref.current = element;
      }
    }
  };

  // Handle file selection
  const handleFileChange = (e) => {
    const selectedFiles = Array.from(e.target.files || []);
    setFiles(selectedFiles);
    
    if (onChange) {
      onChange(e);
    }
    
    if (onFilesSelected) {
      onFilesSelected(selectedFiles);
    }
  };

  // Handle file button click
  const handleButtonClick = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  // Handle drag events
  const handleDragEnter = (e) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (!disabled) {
      setIsDragging(true);
    }
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (!disabled) {
      setIsDragging(true);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    
    if (!disabled) {
      const droppedFiles = Array.from(e.dataTransfer.files);
      
      // Filter files based on accept attribute if provided
      let filteredFiles = droppedFiles;
      if (accept) {
        const acceptedTypes = accept.split(',').map(type => type.trim());
        filteredFiles = droppedFiles.filter(file => {
          return acceptedTypes.some(type => {
            // Handle mime types (e.g., image/*)
            if (type.endsWith('/*')) {
              const mainType = type.split('/')[0];
              return file.type.startsWith(`${mainType}/`);
            }
            // Handle file extensions (e.g., .pdf)
            if (type.startsWith('.')) {
              return file.name.toLowerCase().endsWith(type.toLowerCase());
            }
            // Handle specific mime types (e.g., image/jpeg)
            return file.type === type;
          });
        });
      }
      
      // Update file input value
      if (fileInputRef.current) {
        // Create a DataTransfer object to set files
        const dataTransfer = new DataTransfer();
        
        // Add files to DataTransfer
        filteredFiles.forEach(file => {
          dataTransfer.items.add(file);
        });
        
        // Set files to input
        fileInputRef.current.files = dataTransfer.files;
        
        // Trigger change event
        const changeEvent = new Event('change', { bubbles: true });
        fileInputRef.current.dispatchEvent(changeEvent);
      }
      
      setFiles(filteredFiles);
      
      if (onFilesSelected) {
        onFilesSelected(filteredFiles);
      }
    }
  };

  // Format file size
  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  // Determine container classes
  const containerClasses = [
    'file-upload',
    dragDrop ? 'file-upload-drag-drop' : '',
    isDragging ? 'dragging' : '',
    disabled ? 'disabled' : '',
    className
  ].filter(Boolean).join(' ');

  // Get file display name
  const getFileDisplayName = () => {
    if (files.length === 0) {
      return placeholder;
    }
    
    if (files.length === 1) {
      return files[0].name;
    }
    
    return `${files.length} files selected`;
  };

  return (
    <div 
      className={containerClasses}
      onDragEnter={dragDrop ? handleDragEnter : undefined}
      onDragOver={dragDrop ? handleDragOver : undefined}
      onDragLeave={dragDrop ? handleDragLeave : undefined}
      onDrop={dragDrop ? handleDrop : undefined}
    >
      <input
        ref={setRefs}
        type="file"
        name={name}
        id={id}
        className="file-upload-input"
        disabled={disabled}
        required={required}
        multiple={multiple}
        accept={accept}
        onChange={handleFileChange}
        onBlur={onBlur}
        onFocus={onFocus}
        aria-required={required ? 'true' : undefined}
        {...rest}
      />
      
      <div className="file-upload-content">
        {dragDrop ? (
          <div className="file-upload-drag-area">
            <div className="file-upload-icon">
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                <polyline points="17 8 12 3 7 8"></polyline>
                <line x1="12" y1="3" x2="12" y2="15"></line>
              </svg>
            </div>
            <div className="file-upload-message">
              {isDragging ? 'Drop files here' : 'Drag files here or click to browse'}
            </div>
            <button 
              type="button" 
              className="file-upload-button"
              onClick={handleButtonClick}
              disabled={disabled}
            >
              {label}
            </button>
          </div>
        ) : (
          <div className="file-upload-control">
            <button 
              type="button" 
              className="file-upload-button"
              onClick={handleButtonClick}
              disabled={disabled}
            >
              {label}
            </button>
            <span className="file-upload-filename">{getFileDisplayName()}</span>
          </div>
        )}
      </div>
      
      {showFileList && files.length > 0 && (
        <ul className="file-upload-list">
          {files.map((file, index) => (
            <li key={`${file.name}-${index}`} className="file-upload-item">
              <div className="file-upload-item-icon">
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M13 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"></path>
                  <polyline points="13 2 13 9 20 9"></polyline>
                </svg>
              </div>
              <div className="file-upload-item-info">
                <span className="file-upload-item-name">{file.name}</span>
                <span className="file-upload-item-size">{formatFileSize(file.size)}</span>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
});

FileUpload.displayName = 'FileUpload';

FileUpload.propTypes = {
  name: PropTypes.string.isRequired,
  id: PropTypes.string,
  className: PropTypes.string,
  disabled: PropTypes.bool,
  required: PropTypes.bool,
  multiple: PropTypes.bool,
  accept: PropTypes.string,
  onChange: PropTypes.func,
  onBlur: PropTypes.func,
  onFocus: PropTypes.func,
  label: PropTypes.string,
  placeholder: PropTypes.string,
  showFileList: PropTypes.bool,
  dragDrop: PropTypes.bool,
  onFilesSelected: PropTypes.func
};

export default FileUpload;
