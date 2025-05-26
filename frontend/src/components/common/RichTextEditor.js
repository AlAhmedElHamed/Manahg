import React, {useState, useEffect, useCallback} from 'react';
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css';
import './RichTextEditor.css';

const RichTextEditor = ({ value, onChange, placeholder }) => {
  // Quill modules configuration
  const modules = {
    toolbar: [
      [{ 'header': [1, 2, 3, 4, 5, 6, false] }],
      ['bold', 'italic', 'underline', 'strike'],
      [{ 'list': 'ordered'}, { 'list': 'bullet' }],
      [{ 'script': 'sub'}, { 'script': 'super' }],
      [{ 'indent': '-1'}, { 'indent': '+1' }],
      [{ 'direction': 'rtl' }],
      [{ 'color': [] }, { 'background': [] }],
      [{ 'font': [] }],
      [{ 'align': [] }],
      ['link', 'image', 'video'],
      ['blockquote', 'code-block'],
      ['clean']
    ],
    clipboard: {
      // Toggle to add extra line breaks when pasting HTML:
      matchVisual: false,
    }
  };

  // Quill formats
  const formats = [
    'header',
    'bold', 'italic', 'underline', 'strike',
    'list', 'bullet',
    'script',
    'indent', 'direction',
    'color', 'background',
    'font', 'align',
    'link', 'image', 'video',
    'blockquote', 'code-block'
  ];

  // Handle image upload
  const handleImageUpload = () => {
    const input = document.createElement('input');
    input.setAttribute('type', 'file');
    input.setAttribute('accept', 'image/*');
    input.click();

    input.onchange = async () => {
      const file = input.files[0];
      if (file) {
        try {
          // Create FormData
          const formData = new FormData();
          formData.append('image', file);

          // Upload image to server
          // This is a placeholder - you would implement the actual API call
          // const response = await axios.post('/api/uploads/image', formData);
          // const imageUrl = response.data.imageUrl;

          // For now, we'll use a local URL
          const imageUrl = URL.createObjectURL(file);

          // Get quill instance
          const quill = document.querySelector('.ql-editor');
          const range = document.getSelection().getRangeAt(0);
          const position = range.startOffset;

          // Insert image at cursor position
          const img = document.createElement('img');
          img.src = imageUrl;
          img.className = 'editor-image';
          img.alt = file.name;

          range.insertNode(img);
        } catch (error) {
          console.error('Error uploading image:', error);
        }
      }
    };
  };

  return (
    <div className="rich-text-editor">
      <ReactQuill
        theme="snow"
        value={value}
        onChange={onChange}
        modules={modules}
        formats={formats}
        placeholder={placeholder || 'Write something...'}
      />
    </div>
  );
};

export default RichTextEditor;
