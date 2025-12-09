import React, { useState } from 'react';
import { uploadDocument } from '../services/api';

function FileUpload({ onUploadSuccess }) {
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState('');

  const handleFileChange = (e) => {
    const file = e.target.files[0];

    if (!file) {
      return;
    }

    // Validate file type
    if (file.type !== 'application/pdf') {
      setMessage('Please select a PDF file');
      setSelectedFile(null);
      return;
    }

    // Check file size (10MB limit)
    const maxSize = 10 * 1024 * 1024;
    if (file.size > maxSize) {
      setMessage('File size must be less than 10MB');
      setSelectedFile(null);
      return;
    }

    setSelectedFile(file);
    setMessage('');
  };

  const handleUpload = async () => {
    if (!selectedFile) {
      setMessage('Please select a file first');
      return;
    }

    setUploading(true);
    setMessage('');

    try {
      await uploadDocument(selectedFile);
      setMessage('File uploaded successfully!');
      setSelectedFile(null);

      // Clear the file input
      document.getElementById('fileInput').value = '';

      // Call parent callback to refresh list
      if (onUploadSuccess) {
        onUploadSuccess();
      }
    } catch (error) {
      console.error('Upload error:', error);
      setMessage('Failed to upload file. ' + (error.response?.data?.error || error.message));
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="upload-section">
      <h2>Upload Medical Document</h2>

      <div className="upload-container">
        <input
          id="fileInput"
          type="file"
          accept=".pdf"
          onChange={handleFileChange}
          disabled={uploading}
        />

        {selectedFile && (
          <p className="file-info">
            Selected: {selectedFile.name} ({(selectedFile.size / 1024).toFixed(2)} KB)
          </p>
        )}

        <button
          onClick={handleUpload}
          disabled={!selectedFile || uploading}
          className="upload-btn"
        >
          {uploading ? 'Uploading...' : 'Upload PDF'}
        </button>
      </div>

      {message && (
        <div className={message.includes('success') ? 'message success' : 'message error'}>
          {message}
        </div>
      )}
    </div>
  );
}

export default FileUpload;
