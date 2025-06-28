import React, { useState, useEffect } from 'react';
import ErrorBoundary from './components/common/ErrorBoundary';
import PDFUpload from './components/pdf/PDFUpload';
import LoadingSpinner from './components/common/LoadingSpinner';
import { initializePDFJS } from './services/pdfProcessor';
import './App.css';

function App() {
  const [pdfJsLoaded, setPdfJsLoaded] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [error, setError] = useState(null);

  // Initialize PDF.js on component mount
  useEffect(() => {
    const initPDFJS = async () => {
      try {
        await initializePDFJS();
        setPdfJsLoaded(true);
      } catch (error) {
        console.error('Failed to initialize PDF.js:', error);
        setError('Failed to initialize PDF processing library');
      }
    };

    initPDFJS();
  }, []);

  const handleFileSelect = async (file) => {
    if (!pdfJsLoaded) {
      setError('PDF processing library not loaded yet');
      return;
    }

    setIsProcessing(true);
    setError(null);
    
    try {
      // For now, just store the selected file
      // In a complete implementation, this would process the PDF
      setSelectedFile(file);
      
      // Simulate processing time
      setTimeout(() => {
        setIsProcessing(false);
      }, 2000);
    } catch (error) {
      console.error('Error processing PDF:', error);
      setError('Failed to process PDF file');
      setIsProcessing(false);
    }
  };

  if (!pdfJsLoaded) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-purple-900 flex items-center justify-center">
        <LoadingSpinner size="large" text="Initializing PDF Intelligence Hub..." />
      </div>
    );
  }

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-purple-900">
        <div className="container mx-auto px-6 py-12">
          {/* Header */}
          <div className="text-center mb-12">
            <h1 className="text-5xl font-bold bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 bg-clip-text text-transparent mb-4">
              PDF Intelligence Hub
            </h1>
            <p className="text-xl text-gray-300 max-w-2xl mx-auto">
              Upload your PDF documents and unlock intelligent insights with AI-powered analysis, 
              question answering, and advanced annotation tools.
            </p>
          </div>

          {/* Error Display */}
          {error && (
            <div className="mb-8 p-4 bg-red-500/20 border border-red-500/30 rounded-lg text-red-300 text-center">
              {error}
            </div>
          )}

          {/* Main Content */}
          {!selectedFile ? (
            <PDFUpload 
              onFileSelect={handleFileSelect} 
              isProcessing={isProcessing}
            />
          ) : (
            <div className="text-center">
              <div className="bg-white/10 backdrop-blur-xl rounded-3xl p-8 border border-white/20 max-w-md mx-auto">
                <h3 className="text-2xl font-bold text-white mb-4">PDF Loaded Successfully!</h3>
                <p className="text-gray-300 mb-4">
                  File: {selectedFile.name}
                </p>
                <p className="text-gray-400 text-sm">
                  Complete PDF processing implementation would continue here...
                </p>
                <button
                  onClick={() => {
                    setSelectedFile(null);
                    setError(null);
                  }}
                  className="mt-4 px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
                >
                  Upload Another PDF
                </button>
              </div>
            </div>
          )}

          {/* Status Message */}
          <div className="mt-12 text-center">
            <div className="inline-flex items-center gap-3 px-8 py-4 bg-white/5 backdrop-blur-2xl rounded-full shadow-2xl text-gray-300 font-medium border border-white/10">
              <div className={`w-3 h-3 rounded-full ${
                isProcessing || !pdfJsLoaded 
                  ? 'bg-gradient-to-r from-purple-400 to-purple-600 animate-pulse' 
                  : 'bg-gradient-to-r from-green-400 to-green-600'
              } shadow-lg`}></div>
              <span>
                {isProcessing 
                  ? 'Processing document...' 
                  : pdfJsLoaded 
                    ? 'Ready to process PDFs' 
                    : 'Loading PDF processing engine...'
                }
              </span>
            </div>
          </div>
        </div>
      </div>
    </ErrorBoundary>
  );
}

export default App;
