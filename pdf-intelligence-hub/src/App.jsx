import React, { useState, useEffect, useRef } from 'react';
import { Search, Download } from 'lucide-react';
import ErrorBoundary from './components/common/ErrorBoundary';
import PDFUpload from './components/pdf/PDFUpload';
import PDFViewer from './components/pdf/PDFViewer';
import NavigationControls from './components/pdf/NavigationControls';
import ThumbnailPanel from './components/pdf/ThumbnailPanel';
import TabContainer from './components/tabs/TabContainer';
import LoadingSpinner from './components/common/LoadingSpinner';
import QuestionInput from './components/ai/QuestionInput';
import AnswerDisplay from './components/ai/AnswerDisplay';
import SearchPanel from './components/search/SearchPanel';
import SearchHighlight from './components/search/SearchHighlight';
import TableDisplay from './components/tables/TableDisplay';
import ExportPanel from './components/export/ExportPanel';
import ToastContainer from './components/common/ToastContainer';
import KeyboardShortcutsPanel from './components/common/KeyboardShortcutsPanel';
import { initializePDFJS } from './services/pdfProcessor';
import { usePDF } from './hooks/usePDF';
import { useAI } from './hooks/useAI';
import { useTableExtraction } from './hooks/useTableExtraction';
import { useToast } from './hooks/useToast';
import { useKeyboardShortcuts } from './hooks/useKeyboardShortcuts';
import './App.css';

function App() {
  const [pdfJsLoaded, setPdfJsLoaded] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [globalError, setGlobalError] = useState(null);
  const [activeTab, setActiveTab] = useState('viewer');
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [scale, setScale] = useState('fit');
  const [rotation, setRotation] = useState(0);
  const [showSearch, setShowSearch] = useState(false);
  const [searchResults, setSearchResults] = useState([]);
  const [currentSearchIndex, setCurrentSearchIndex] = useState(-1);
  const [isSearching, setIsSearching] = useState(false);
  const [showExport, setShowExport] = useState(false);
  const [showKeyboardShortcuts, setShowKeyboardShortcuts] = useState(false);
  const [annotationsData, setAnnotationsData] = useState({});
  
  const viewerContainerRef = useRef(null);
  const pdfCanvasRef = useRef(null);
  const annotationCanvasRef = useRef(null);
  
  // Use custom hooks
  const pdf = usePDF();
  const ai = useAI();
  const tables = useTableExtraction();
  const toast = useToast();

  // Keyboard shortcut actions
  const keyboardActions = {
    openSearch: () => setShowSearch(true),
    previousPage: () => pdf.goToPreviousPage(),
    nextPage: () => pdf.goToNextPage(),
    firstPage: () => pdf.goToPage(1),
    lastPage: () => pdf.goToPage(pdf.totalPages),
    goToPage: () => {
      const page = prompt(`Go to page (1-${pdf.totalPages}):`);
      if (page && !isNaN(page)) {
        pdf.goToPage(parseInt(page));
      }
    },
    zoomIn: () => {
      const newScale = typeof scale === 'number' ? Math.min(scale * 1.2, 5) : 1.8;
      setScale(newScale);
    },
    zoomOut: () => {
      const newScale = typeof scale === 'number' ? Math.max(scale / 1.2, 0.5) : 1.2;
      setScale(newScale);
    },
    fitToPage: () => setScale('fit'),
    toggleFullscreen: () => setIsFullscreen(!isFullscreen),
    toggleAnnotations: () => {
      // This would need to be implemented in PDFViewer
      toast.info('Toggle annotations via the edit button in the viewer');
    },
    selectPenTool: () => {
      toast.info('Pen tool - available in annotation mode');
    },
    selectHighlighter: () => {
      toast.info('Highlighter tool - available in annotation mode');
    },
    selectEraser: () => {
      toast.info('Eraser tool - available in annotation mode');
    },
    saveAnnotations: () => {
      toast.info('Annotations auto-save. Use export for manual saves.');
    },
    openExport: () => setShowExport(true),
    undo: () => {
      toast.info('Undo - available in annotation mode');
    },
    redo: () => {
      toast.info('Redo - available in annotation mode');
    },
    switchToViewer: () => setActiveTab('viewer'),
    switchToText: () => setActiveTab('text'),
    switchToFigures: () => setActiveTab('figures'),
    switchToTables: () => setActiveTab('tables'),
    showHelp: () => setShowKeyboardShortcuts(true),
    showKeyboardShortcuts: () => setShowKeyboardShortcuts(true),
    cancelAction: () => {
      setShowSearch(false);
      setShowExport(false);
      setShowKeyboardShortcuts(false);
    }
  };

  // Initialize keyboard shortcuts
  useKeyboardShortcuts(keyboardActions);

  // Initialize PDF.js on component mount
  useEffect(() => {
    const initPDFJS = async () => {
      try {
        await initializePDFJS();
        setPdfJsLoaded(true);
      } catch (error) {
        console.error('Failed to initialize PDF.js:', error);
        setGlobalError('Failed to initialize PDF processing library');
      }
    };

    initPDFJS();
  }, []);

  const handleFileSelect = async (file) => {
    if (!pdfJsLoaded) {
      toast.error('PDF processing library not loaded yet');
      return;
    }

    setGlobalError(null);
    
    try {
      toast.info('Loading PDF document...', { duration: 0 });
      
      // Load PDF using custom hook
      const pdfDoc = await pdf.loadPDF(file);
      setSelectedFile(file);
      
      // Create AI session for the document
      const documentText = pdf.getAllText();
      ai.createSession(
        `doc_${Date.now()}`, 
        documentText || 'Document processing...', 
        file.name
      );
      
      toast.clearAllToasts();
      toast.success(`PDF loaded successfully! ${pdfDoc.numPages} pages ready for analysis.`);
      
      console.log(`PDF loaded successfully: ${pdfDoc.numPages} pages`);
    } catch (error) {
      console.error('Error processing PDF:', error);
      toast.clearAllToasts();
      toast.error(`Failed to process PDF: ${error.message}`, {
        title: 'Upload Error',
        action: (
          <button 
            onClick={() => setSelectedFile(null)}
            className="text-xs underline hover:no-underline"
          >
            Try another file
          </button>
        )
      });
      setGlobalError(`Failed to process PDF file: ${error.message}`);
    }
  };

  const handleAskQuestion = async (question) => {
    try {
      const result = await toast.promise(
        ai.askQuestion(question),
        {
          loading: 'AI is analyzing your question...',
          success: 'Answer generated successfully!',
          error: (err) => `Failed to generate answer: ${err.message}`
        }
      );
      
      if (!result) {
        toast.warning('No answer was generated for your question. Please try rephrasing it.');
      }
    } catch (error) {
      console.error('Failed to get answer for question:', question, error);
    }
  };

  // Extract citations from all Q&A pairs
  const getAllCitations = () => {
    const citations = [];
    ai.qaPairs.forEach(qa => {
      if (qa.answer?.citations) {
        qa.answer.citations.forEach((citation, index) => {
          citations.push({
            id: `${qa.id}_${index}`,
            text: citation.text,
            pageReference: citation.pageReference,
            qaId: qa.id
          });
        });
      }
    });
    return citations;
  };

  // Search functionality
  const handleSearch = (searchTerm) => {
    if (!searchTerm.trim()) {
      setSearchResults([]);
      setCurrentSearchIndex(-1);
      return;
    }

    setIsSearching(true);
    try {
      const results = pdf.searchText(searchTerm);
      setSearchResults(results);
      setCurrentSearchIndex(results.length > 0 ? 0 : -1);
      
      // Navigate to first result if found
      if (results.length > 0) {
        pdf.goToPage(results[0].pageNum);
        setActiveTab('viewer');
        toast.success(`Found ${results.length} result${results.length !== 1 ? 's' : ''} for "${searchTerm}"`);
      } else {
        toast.info(`No results found for "${searchTerm}". Try different keywords.`);
      }
    } catch (error) {
      console.error('Search failed:', error);
      toast.error(`Search failed: ${error.message}`);
    } finally {
      setIsSearching(false);
    }
  };

  const handleSearchResultClick = (result, index) => {
    setCurrentSearchIndex(index);
    pdf.goToPage(result.pageNum);
    setActiveTab('viewer');
  };

  const handleNextSearchResult = () => {
    if (currentSearchIndex < searchResults.length - 1) {
      const newIndex = currentSearchIndex + 1;
      setCurrentSearchIndex(newIndex);
      pdf.goToPage(searchResults[newIndex].pageNum);
      setActiveTab('viewer');
    }
  };

  const handlePreviousSearchResult = () => {
    if (currentSearchIndex > 0) {
      const newIndex = currentSearchIndex - 1;
      setCurrentSearchIndex(newIndex);
      pdf.goToPage(searchResults[newIndex].pageNum);
      setActiveTab('viewer');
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
      <div 
        className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-purple-900"
        role="application"
        aria-label="PDF Intelligence Hub"
      >
        {/* Skip Link for Accessibility */}
        <a 
          href="#main-content" 
          className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 bg-blue-600 text-white px-4 py-2 rounded z-50"
        >
          Skip to main content
        </a>
        
        <div className="container mx-auto px-6 py-12">
          {/* Header */}
          <header className="text-center mb-12">
            <h1 className="text-5xl font-bold gradient-text mb-4 text-shadow">
              PDF Intelligence Hub
            </h1>
            <p className="text-xl text-gray-300 max-w-2xl mx-auto">
              Upload your PDF documents and unlock intelligent insights with AI-powered analysis, 
              question answering, and advanced annotation tools.
            </p>
            <p className="text-sm text-gray-500 mt-2">
              Press <kbd className="px-1 py-0.5 bg-gray-700 rounded text-gray-300">Ctrl+Shift+?</kbd> for keyboard shortcuts
            </p>
          </header>

          {/* Error Display */}
          {(globalError || pdf.error || ai.error) && (
            <div 
              className="mb-8 p-4 bg-red-500/20 border border-red-500/30 rounded-lg text-red-300 text-center"
              role="alert"
              aria-live="polite"
            >
              {globalError || pdf.error || ai.error}
            </div>
          )}

          {/* Main Content */}
          {!selectedFile ? (
            <PDFUpload 
              onFileSelect={handleFileSelect} 
              isProcessing={pdf.isLoading}
            />
          ) : (
            <div className="max-w-full mx-auto space-y-4">
              {/* Document Header */}
              <div className="glass-panel p-4 flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-bold text-white">{selectedFile.name}</h2>
                  <div className="flex items-center gap-4 mt-1 text-sm text-gray-400">
                    <span>{pdf.totalPages} pages</span>
                    <span>{pdf.figures.length} figures</span>
                    <span>{ai.totalQuestions} Q&A</span>
                  </div>
                </div>
                
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setShowSearch(!showSearch)}
                    className={`
                      glass-button p-2 
                      ${showSearch ? 'bg-blue-600 text-white' : ''}
                    `}
                    title="Search Document"
                  >
                    <Search className="w-4 h-4" />
                  </button>
                  
                  <button
                    onClick={() => setShowExport(true)}
                    className="glass-button p-2"
                    title="Export Session Data"
                  >
                    <Download className="w-4 h-4" />
                  </button>
                  
                  <button
                    onClick={() => {
                      setSelectedFile(null);
                      pdf.resetPDF();
                      ai.clearSession();
                      tables.clearTables();
                      setGlobalError(null);
                      setActiveTab('viewer');
                      setShowSearch(false);
                      setShowExport(false);
                      setSearchResults([]);
                      setCurrentSearchIndex(-1);
                    }}
                    className="glass-button"
                  >
                    Upload Another PDF
                  </button>
                </div>
              </div>

              {/* Search Panel */}
              {showSearch && (
                <div className="fixed top-20 right-4 z-50">
                  <SearchPanel
                    onSearch={handleSearch}
                    searchResults={searchResults}
                    currentResultIndex={currentSearchIndex}
                    onResultClick={handleSearchResultClick}
                    onNextResult={handleNextSearchResult}
                    onPreviousResult={handlePreviousSearchResult}
                    onClose={() => setShowSearch(false)}
                    isSearching={isSearching}
                  />
                </div>
              )}

              {/* Export Panel */}
              <ExportPanel
                isOpen={showExport}
                onClose={() => setShowExport(false)}
                sessionData={{
                  annotations: Object.values(annotationsData.pageAnnotations || {}).flat(),
                  qaPairs: ai.qaPairs,
                  searchResults: searchResults,
                  tables: tables.tables
                }}
                pdfCanvas={pdfCanvasRef.current}
                annotationCanvas={annotationCanvasRef.current}
                currentPage={pdf.currentPage}
                documentName={selectedFile?.name || 'document'}
              />

              {/* Keyboard Shortcuts Panel */}
              <KeyboardShortcutsPanel
                isOpen={showKeyboardShortcuts}
                onClose={() => setShowKeyboardShortcuts(false)}
              />

              {/* Main Content Area */}
              <main 
                id="main-content"
                className="grid grid-cols-1 lg:grid-cols-4 gap-4" 
                style={{ height: '80vh' }}
                role="main"
                aria-label="PDF Analysis Interface"
              >
                {/* Left Sidebar - Thumbnails */}
                <div className="hidden lg:block lg:col-span-1">
                  <ThumbnailPanel
                    thumbnails={pdf.thumbnails}
                    currentPage={pdf.currentPage}
                    totalPages={pdf.totalPages}
                    onPageClick={pdf.goToPage}
                    isGenerating={pdf.isProcessing}
                  />
                </div>

                {/* Center - PDF Viewer or Content */}
                <div className="lg:col-span-2">
                  <TabContainer 
                    activeTab={activeTab} 
                    onTabChange={setActiveTab}
                    counts={{
                      figures: pdf.figures.length,
                      tables: tables.tableCount
                    }}
                  >
                    <div className="h-full" ref={viewerContainerRef}>
                      {activeTab === 'viewer' && pdf.pdfDocument && (
                        <div className="h-full flex flex-col glass-panel">
                          <PDFViewer
                            pdfDoc={pdf.pdfDocument}
                            currentPage={pdf.currentPage}
                            containerRef={viewerContainerRef}
                            isFullscreen={isFullscreen}
                            setIsFullscreen={setIsFullscreen}
                            scale={scale}
                            onScaleChange={setScale}
                            rotation={rotation}
                            onRotationChange={setRotation}
                            documentId={selectedFile?.name || 'unknown'}
                            citations={getAllCitations()}
                            textContent={pdf.textContent}
                            onCitationClick={(citation) => {
                              // Navigate to citation and highlight in Q&A
                              if (citation.pageReference) {
                                const pageMatch = citation.pageReference.match(/page (\d+)/i);
                                if (pageMatch) {
                                  const pageNum = parseInt(pageMatch[1]);
                                  pdf.goToPage(pageNum);
                                }
                              }
                            }}
                            searchResults={searchResults}
                            currentSearchIndex={currentSearchIndex}
                            onSearchHighlightClick={handleSearchResultClick}
                            onCanvasReady={(pdfCanvas, annotationCanvas, annotationsState) => {
                              pdfCanvasRef.current = pdfCanvas;
                              annotationCanvasRef.current = annotationCanvas;
                              if (annotationsState) {
                                setAnnotationsData(annotationsState);
                              }
                            }}
                          />
                          <NavigationControls
                            currentPage={pdf.currentPage}
                            totalPages={pdf.totalPages}
                            onPrevious={pdf.goToPreviousPage}
                            onNext={pdf.goToNextPage}
                          />
                        </div>
                      )}
                      
                      {activeTab === 'text' && (
                        <div className="h-full glass-panel p-4 overflow-auto">
                          <h3 className="text-lg font-semibold text-white mb-4">Document Text</h3>
                          <div className="prose prose-invert max-w-none">
                            <pre className="whitespace-pre-wrap text-gray-300">
                              {pdf.getPageText(pdf.currentPage) || 'Loading text...'}
                            </pre>
                          </div>
                        </div>
                      )}
                      
                      {activeTab === 'figures' && (
                        <div className="h-full glass-panel p-4 overflow-auto">
                          <h3 className="text-lg font-semibold text-white mb-4">
                            Figures ({pdf.figures.length})
                          </h3>
                          <div className="grid grid-cols-2 gap-4">
                            {pdf.figures.map((figure) => (
                              <div key={figure.id} className="bg-white/5 rounded-lg p-2">
                                <img 
                                  src={figure.dataUrl} 
                                  alt={figure.description}
                                  className="w-full h-auto rounded"
                                />
                                <p className="text-xs text-gray-400 mt-2">
                                  Page {figure.pageNum}
                                </p>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                      
                      {activeTab === 'tables' && (
                        <TableDisplay
                          tables={tables.tables}
                          isExtracting={tables.isExtracting}
                          extractionProgress={tables.extractionProgress}
                          extractionError={tables.extractionError}
                          onExtractTables={tables.extractTables}
                          onDownloadTable={tables.downloadTable}
                          onDownloadAllTables={tables.downloadAllTables}
                          onRetryExtraction={tables.retryExtraction}
                          textContent={pdf.textContent}
                        />
                      )}
                    </div>
                  </TabContainer>
                </div>

                {/* Right Sidebar - AI Q&A */}
                <aside 
                  className="lg:col-span-1 space-y-4 overflow-y-auto"
                  aria-label="AI Question and Answer Panel"
                >
                  <QuestionInput
                    onAskQuestion={handleAskQuestion}
                    isAsking={ai.isAsking}
                    disabled={!ai.hasSession || pdf.isProcessing}
                  />

                  <div className="max-h-[60vh] overflow-y-auto">
                    <AnswerDisplay
                      qaPairs={ai.qaPairs}
                      isAsking={ai.isAsking}
                      onCitationClick={(citation) => {
                        // Navigate to citation page
                        if (citation.pageReference) {
                          const pageMatch = citation.pageReference.match(/page (\d+)/i);
                          if (pageMatch) {
                            const pageNum = parseInt(pageMatch[1]);
                            pdf.goToPage(pageNum);
                            setActiveTab('viewer');
                          }
                        }
                      }}
                      onCopyAnswer={(qaId) => {
                        console.log('Answer copied:', qaId);
                      }}
                    />
                  </div>
                </aside>
              </main>
            </div>
          )}

          {/* Status Message */}
          <div className="mt-12 text-center">
            <div className="status-indicator">
              <div className={`w-3 h-3 rounded-full ${
                pdf.isLoading || ai.isAnalyzing || ai.isAsking || !pdfJsLoaded 
                  ? 'bg-gradient-to-r from-purple-400 to-purple-600 animate-pulse' 
                  : 'bg-gradient-to-r from-green-400 to-green-600'
              } shadow-lg`}></div>
              <span>
                {pdf.isLoading 
                  ? 'Loading PDF...' 
                  : ai.isAnalyzing 
                    ? 'Analyzing document...'
                    : ai.isAsking
                      ? 'Processing question...'
                      : pdfJsLoaded 
                        ? 'Ready to process PDFs' 
                        : 'Loading PDF processing engine...'
                }
              </span>
            </div>
          </div>
        </div>

        {/* Toast Notifications */}
        <ToastContainer 
          toasts={toast.toasts} 
          onRemoveToast={toast.removeToast} 
        />
      </div>
    </ErrorBoundary>
  );
}

export default App;
