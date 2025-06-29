import React, { useCallback } from 'react';
import { Upload, FileText } from 'lucide-react';

const PDFUpload = ({ onFileSelect, isProcessing = false }) => {
  const handleFileChange = useCallback((event) => {
    const file = event.target.files[0];
    if (file && file.type === 'application/pdf') {
      onFileSelect(file);
    } else {
      alert('Please select a valid PDF file');
    }
  }, [onFileSelect]);

  const handleDrop = useCallback((event) => {
    event.preventDefault();
    const file = event.dataTransfer.files[0];
    if (file && file.type === 'application/pdf') {
      onFileSelect(file);
    } else {
      alert('Please drop a valid PDF file');
    }
  }, [onFileSelect]);

  const handleDragOver = useCallback((event) => {
    event.preventDefault();
  }, []);

  return (
    <div className="text-center">
      <div 
        className="border-2 border-dashed border-white/30 rounded-3xl p-12 hover:border-white/50 transition-colors cursor-pointer bg-white/5 backdrop-blur-sm"
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onClick={() => document.getElementById('file-input').click()}
      >
        <div className="flex flex-col items-center gap-4">
          {isProcessing ? (
            <div className="w-16 h-16 border-4 border-blue-500/30 border-t-blue-500 rounded-full animate-spin"></div>
          ) : (
            <Upload className="w-16 h-16 text-blue-400" />
          )}
          
          <div>
            <h3 className="text-2xl font-bold text-white mb-2">
              {isProcessing ? 'Processing PDF...' : 'Upload PDF Document'}
            </h3>
            <p className="text-gray-300 mb-4">
              {isProcessing 
                ? 'Please wait while we process your document'
                : 'Drag and drop your PDF file here, or click to browse'
              }
            </p>
            
            {!isProcessing && (
              <div className="flex items-center justify-center gap-2 text-sm text-gray-400">
                <FileText className="w-4 h-4" />
                <span>Supports PDF files up to 50MB</span>
              </div>
            )}
          </div>
        </div>
      </div>
      
      <input
        id="file-input"
        type="file"
        accept=".pdf"
        onChange={handleFileChange}
        className="hidden"
        disabled={isProcessing}
      />
    </div>
  );
};

export default PDFUpload;