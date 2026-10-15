import React, { useState, useRef } from 'react';

export default function ResumeUploader({ onUpload, busy }) {
  const [isDragging, setIsDragging] = useState(false);
  const [uploadState, setUploadState] = useState('idle'); // 'idle' | 'parsing' | 'error'
  const [errorMessage, setErrorMessage] = useState('');
  const [fileName, setFileName] = useState('');
  const fileInputRef = useRef(null);

  const validateFile = (file) => {
    if (!file) return 'No file selected.';
    const name = file.name.toLowerCase();
    const isDocx = name.endsWith('.docx') || name.endsWith('.doc') || file.type.includes('word') || file.type.includes('officedocument');
    const isPdf = name.endsWith('.pdf') || file.type.includes('pdf');

    if (!isPdf && !isDocx) {
      return 'Unsupported file format. Please upload a PDF (.pdf) or Word document (.docx).';
    }

    const maxSize = 10 * 1024 * 1024; // 10MB
    if (file.size > maxSize) {
      return `File size (${(file.size / (1024 * 1024)).toFixed(1)} MB) exceeds the 10 MB limit.`;
    }

    return null;
  };

  const handleProcessFile = async (file) => {
    const error = validateFile(file);
    if (error) {
      setErrorMessage(error);
      setUploadState('error');
      return;
    }

    setFileName(file.name);
    setErrorMessage('');
    setUploadState('parsing');

    try {
      await onUpload(file);
      setUploadState('idle');
      setFileName('');
    } catch (err) {
      setErrorMessage(err.message || 'Failed to parse resume file. Please ensure it is a valid PDF or DOCX.');
      setUploadState('error');
    }
  };

  const onDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!busy && uploadState !== 'parsing') {
      setIsDragging(true);
    }
  };

  const onDragLeave = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const onDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    if (busy || uploadState === 'parsing') return;

    if (e.dataTransfer?.files && e.dataTransfer.files.length > 0) {
      handleProcessFile(e.dataTransfer.files[0]);
    }
  };

  const onFileSelect = (e) => {
    if (e.target.files && e.target.files.length > 0) {
      handleProcessFile(e.target.files[0]);
    }
    // Reset file input so selecting the same file again triggers onChange
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <div className="resume-uploader-card">
      <input
        ref={fileInputRef}
        type="file"
        accept=".pdf,.docx,.doc,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
        onChange={onFileSelect}
        style={{ display: 'none' }}
        disabled={busy || uploadState === 'parsing'}
      />

      <div
        className={`uploader-dropzone ${isDragging ? 'dragging' : ''} ${uploadState === 'parsing' ? 'parsing' : ''}`}
        onDragOver={onDragOver}
        onDragLeave={onDragLeave}
        onDrop={onDrop}
        onClick={() => {
          if (!busy && uploadState !== 'parsing' && fileInputRef.current) {
            fileInputRef.current.click();
          }
        }}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if ((e.key === 'Enter' || e.key === ' ') && fileInputRef.current) {
            fileInputRef.current.click();
          }
        }}
      >
        {uploadState === 'parsing' ? (
          <div className="uploader-loading-state">
            <div className="uploader-spinner" />
            <div className="uploader-loading-info">
              <h4>Parsing Resume Structure…</h4>
              <p className="uploader-filename">{fileName}</p>
              <p className="uploader-sub">
                Extracting contact info, work history, skills, education, and formatting into structured fields…
              </p>
            </div>
          </div>
        ) : (
          <div className="uploader-idle-state">
            <div className="uploader-icon-wrap">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="17 8 12 3 7 8" />
                <line x1="12" y1="3" x2="12" y2="15" />
              </svg>
            </div>
            <div className="uploader-text">
              <h4>Upload Existing Resume (PDF or DOCX)</h4>
              <p>Drag and drop your file here, or <span className="browse-link">browse your device</span></p>
              <div className="uploader-format-pills">
                <span className="format-pill">PDF</span>
                <span className="format-pill">DOCX</span>
                <span className="format-pill">Max 10 MB</span>
                <span className="format-pill highlight">Auto-Extracts Sections</span>
              </div>
            </div>
          </div>
        )}
      </div>

      {uploadState === 'error' && (
        <div className="uploader-error-banner">
          <span className="error-icon">⚠️</span>
          <span className="error-text">{errorMessage}</span>
          <button
            type="button"
            className="button secondary sm error-retry-btn"
            onClick={(e) => {
              e.stopPropagation();
              setUploadState('idle');
              setErrorMessage('');
              if (fileInputRef.current) fileInputRef.current.click();
            }}
          >
            Try Again
          </button>
        </div>
      )}
    </div>
  );
}
