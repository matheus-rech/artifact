import React, { useState, useEffect, useRef, useCallback, useMemo, memo } from 'react';
import { Upload, FileText, Zap, MessageCircle, Clock, Eye, Type, ChevronLeft, ChevronRight, Loader2, CheckCircle, AlertCircle, Brain, Search, Quote, Sparkles, FileSearch, History, X, Maximize2, Minimize2, Download, Share2, BookOpen, Layers, Target, Users, Beaker, BarChart3, Calendar, Shield, Ban, Link2, ArrowRight, Image, Table, Pencil, Highlighter, StickyNote, Save, Palette, Square, Circle as CircleIcon, MousePointer, Eraser, ZoomIn, ZoomOut, Grid, Camera } from 'lucide-react';

// Utility functions
const callGemini = async (prompt, expectJson = false) => {
  try {
    const chatHistory = [{ role: "user", parts: [{ text: prompt }] }];
    const payload = { contents: chatHistory };
    // The API key is an empty string and will be handled by the execution environment.
    const apiKey = "";
    const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`;

    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
        const errorBody = await response.text();
        throw new Error(`API Error: ${response.status} ${response.statusText} - ${errorBody}`);
    }

    const result = await response.json();

    if (result.candidates && result.candidates.length > 0 &&
        result.candidates[0].content && result.candidates[0].content.parts &&
        result.candidates[0].content.parts.length > 0) {
      
      const text = result.candidates[0].content.parts[0].text;
      
      if (expectJson) {
        // More robust JSON parsing
        let jsonString = text.replace(/```json/g, '').replace(/```/g, '').trim();

        const arrayStartIndex = jsonString.indexOf('[');
        const objectStartIndex = jsonString.indexOf('{');

        let startIndex = -1;

        if (arrayStartIndex !== -1 && objectStartIndex !== -1) {
            startIndex = Math.min(arrayStartIndex, objectStartIndex);
        } else if (arrayStartIndex !== -1) {
            startIndex = arrayStartIndex;
        } else {
            startIndex = objectStartIndex;
        }
        
        if (startIndex !== -1) {
            jsonString = jsonString.substring(startIndex);
        }

        try {
            return JSON.parse(jsonString);
        } catch (e) {
            console.error("Failed to parse JSON response from Gemini. Raw text:", text);
            console.error("Attempted to parse:", jsonString);
            throw new Error(`AI returned malformed JSON. Parse error: ${e.message}`);
        }
      }
      return text;

    } else {
      console.warn("Gemini response was empty or malformed", result);
      if (result.promptFeedback && result.promptFeedback.blockReason) {
        throw new Error(`Request was blocked due to: ${result.promptFeedback.blockReason}`);
      }
      throw new Error("Received an empty or invalid response from the Gemini API.");
    }
  } catch (error) {
    console.error('Gemini API Error:', error);
    throw new Error(`Gemini AI Error: ${error.message}`);
  }
};


// Performance optimization: Memoized figure extraction
const extractFiguresFromPage = async (page, pageNum) => {
  const ops = await page.getOperatorList();
  const figures = [];

  for (let i = 0; i < ops.fnArray.length; i++) {
    if (ops.fnArray[i] === window.pdfjsLib.OPS.paintImageXObject) {
      try {
        const imageName = ops.argsArray[i][0];
        const image = await page.objs.get(imageName);
        
        if (image && image.data && image.width && image.height) {
          if (image.width > 100 && image.height > 100) {
            const dataUrl = await new Promise(resolve => {
              const processImage = () => {
                try {
                  const canvas = document.createElement('canvas');
                  canvas.width = image.width;
                  canvas.height = image.height;
                  const ctx = canvas.getContext('2d');
                  
                  const imageData = ctx.createImageData(image.width, image.height);
                  const data = image.data;
                  const numPixels = image.width * image.height;
                  
                  let format = null;
                  if (data.length === numPixels) {
                      format = 'grayscale';
                  } else if (data.length === numPixels * 3) {
                      format = 'rgb';
                  } else if (data.length === numPixels * 4) {
                      format = 'rgba';
                  }

                  if (format) {
                      switch (format) {
                          case 'grayscale':
                              for (let j = 0; j < numPixels; j++) {
                                  const gray = data[j];
                                  imageData.data[j * 4] = gray;
                                  imageData.data[j * 4 + 1] = gray;
                                  imageData.data[j * 4 + 2] = gray;
                                  imageData.data[j * 4 + 3] = 255;
                              }
                              break;
                          case 'rgb':
                              for (let j = 0, k = 0; j < data.length; j += 3, k += 4) {
                                  imageData.data[k] = data[j];
                                  imageData.data[k + 1] = data[j + 1];
                                  imageData.data[k + 2] = data[j + 2];
                                  imageData.data[k + 3] = 255;
                              }
                              break;
                          case 'rgba':
                              imageData.data.set(data);
                              break;
                      }
                      ctx.putImageData(imageData, 0, 0);
                      resolve(canvas.toDataURL());
                  } else {
                       console.warn(`Unsupported image format on page ${pageNum}.`);
                       resolve(null);
                  }
                } catch(e) {
                    console.error(`Error processing image on page ${pageNum}:`, e);
                    resolve(null);
                }
              };

              if (typeof requestIdleCallback === 'function') {
                  requestIdleCallback(processImage);
              } else {
                  setTimeout(processImage, 0);
              }
            });
            
            if (dataUrl) {
                figures.push({
                  id: `fig-${pageNum}-${figures.length + 1}`,
                  pageNum: pageNum,
                  dataUrl: dataUrl,
                  width: image.width,
                  height: image.height,
                  caption: `Figure from page ${pageNum}`
                });
            }
          }
        }
      } catch (error) {
        console.error(`Error extracting figure on page ${pageNum}:`, error);
      }
    }
  }

  return figures;
};


// Header Component
const AppHeader = memo(({ onToggleHistory }) => (
  <div className="max-w-7xl mx-auto mb-8">
    <div className="bg-white/5 backdrop-blur-2xl rounded-3xl shadow-2xl p-8 text-center border border-white/10 hover:bg-white/10 transition-all duration-500 flex justify-between items-center">
      <div className="flex items-center justify-center gap-4">
        <div className="p-3 bg-gradient-to-br from-purple-600 to-pink-600 rounded-2xl shadow-lg">
          <Brain className="w-10 h-10 text-white" />
        </div>
        <h1 className="text-5xl md:text-6xl font-black bg-gradient-to-r from-purple-400 via-pink-400 to-indigo-400 bg-clip-text text-transparent">
          PDF Intelligence Hub
        </h1>
      </div>
      <button 
        onClick={onToggleHistory} 
        className="group flex items-center gap-3 px-6 py-3 bg-white/10 rounded-2xl text-white font-semibold hover:bg-white/20 transition-all"
      >
        <History className="w-6 h-6 text-purple-300 group-hover:animate-spin"/>
        History & Notes
      </button>
    </div>
  </div>
));


// Upload Component
const UploadSection = memo(({ 
  dragActive, 
  isProcessing, 
  pdfJsLoaded, 
  currentPdfName, 
  onDrag, 
  onDrop, 
  onFileUpload, 
  fileInputRef 
}) => (
  <div 
    className={`bg-white/5 backdrop-blur-2xl rounded-3xl shadow-2xl p-12 text-center border-2 border-dashed ${dragActive ? 'border-purple-400 bg-white/10' : 'border-white/20'} max-w-3xl mx-auto transition-all duration-300`}
    onDragEnter={onDrag}
    onDragLeave={onDrag}
    onDragOver={onDrag}
    onDrop={onDrop}
  >
    <div className="mb-8">
      <div className="relative">
        <div className="w-32 h-32 mx-auto mb-6 bg-gradient-to-br from-purple-600/20 to-pink-600/20 rounded-full flex items-center justify-center backdrop-blur-xl border border-white/10 shadow-2xl">
          <FileText className="w-16 h-16 text-purple-400" />
        </div>
        <div className="absolute inset-0 w-32 h-32 mx-auto bg-gradient-to-br from-purple-600 to-pink-600 rounded-full animate-ping opacity-20"></div>
      </div>
      <h3 className="text-3xl font-bold text-white mb-3">Upload Your PDF</h3>
      <p className="text-gray-400 text-lg">
        {!pdfJsLoaded ? 'Initializing PDF reader...' : 'Drag and drop or click to select your document'}
      </p>
    </div>
    
    <button
      onClick={() => fileInputRef.current?.click()}
      disabled={isProcessing || !pdfJsLoaded}
      className="group relative inline-flex items-center px-10 py-5 bg-gradient-to-r from-purple-600 to-pink-600 text-white font-bold rounded-2xl text-lg hover:from-purple-700 hover:to-pink-700 transition-all duration-300 shadow-xl hover:shadow-2xl hover:scale-105 disabled:opacity-50 disabled:hover:scale-100"
    >
      <div className="absolute inset-0 bg-gradient-to-r from-purple-600 to-pink-600 rounded-2xl blur-lg opacity-50 group-hover:opacity-75 transition-opacity"></div>
      <div className="relative flex items-center gap-3">
        {isProcessing ? (
          <Loader2 className="w-6 h-6 animate-spin" />
        ) : !pdfJsLoaded ? (
          <Loader2 className="w-6 h-6 animate-spin" />
        ) : (
          <Upload className="w-6 h-6 group-hover:animate-bounce" />
        )}
        {isProcessing ? 'Processing...' : !pdfJsLoaded ? 'Loading PDF.js...' : 'Choose PDF File'}
      </div>
    </button>
    
    <input
      ref={fileInputRef}
      type="file"
      accept="application/pdf"
      onChange={onFileUpload}
      className="hidden"
    />
    
    {currentPdfName && (
      <p className="mt-6 text-purple-400 font-medium text-lg" style={{ animation: 'fadeIn 0.5s ease-out' }}>
        📄 {currentPdfName}
      </p>
    )}
  </div>
));

// Navigation Controls Component
const NavigationControls = memo(({ currentPage, totalPages, onPrevious, onNext, children }) => (
  <div className="flex items-center justify-between bg-white/5 backdrop-blur-sm p-4 rounded-2xl mt-6 border border-white/10">
    <button
      onClick={onPrevious}
      disabled={currentPage <= 1}
      className="group flex items-center gap-2 px-5 py-2.5 bg-white/10 backdrop-blur-sm rounded-xl hover:bg-white/20 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed font-medium text-white"
    >
      <ChevronLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
      Previous
    </button>
    
    <div className="flex items-center gap-4">
      <span className="font-semibold text-white bg-white/10 backdrop-blur-sm px-6 py-2.5 rounded-xl shadow-sm border border-white/10">
        Page {currentPage} of {totalPages}
      </span>
      {children}
    </div>
    
    <button
      onClick={onNext}
      disabled={currentPage >= totalPages}
      className="group flex items-center gap-2 px-5 py-2.5 bg-white/10 backdrop-blur-sm rounded-xl hover:bg-white/20 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed font-medium text-white"
    >
      Next
      <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
    </button>
  </div>
));

// PDF Viewer Component
const PDFViewer = memo(({ 
    canvasRef, 
    annotationCanvasRef, 
    containerRef, 
    isFullscreen, 
    setIsFullscreen, 
    isAnnotating,
    onMouseDown,
    onMouseMove,
    onMouseUp
}) => (
  <div>
    <div className="flex items-center justify-between mb-6">
      <h2 className="text-2xl font-bold text-white flex items-center gap-3">
        <div className="p-2 bg-purple-600/20 rounded-xl backdrop-blur-sm">
          <Eye className="w-6 h-6 text-purple-400" />
        </div>
        Document Viewer
      </h2>
      <div className="flex items-center gap-2">
        <button 
          onClick={() => setIsFullscreen(!isFullscreen)}
          className="p-2 hover:bg-white/10 rounded-lg transition-all"
        >
          {isFullscreen ? 
            <Minimize2 className="w-5 h-5 text-gray-400" /> : 
            <Maximize2 className="w-5 h-5 text-gray-400" />
          }
        </button>
      </div>
    </div>
    
    <div 
      ref={containerRef}
      className={`relative border-2 border-white/10 rounded-2xl overflow-auto bg-black/20 backdrop-blur-sm shadow-inner ${isFullscreen ? 'h-[800px]' : 'h-[600px]'} transition-all duration-500`}
    >
      <canvas
        ref={canvasRef}
        className="block rounded-xl absolute top-0 left-0"
      />
      <canvas
        ref={annotationCanvasRef}
        className={`block rounded-xl absolute top-0 left-0 ${isAnnotating ? 'cursor-crosshair' : 'pointer-events-none'}`}
        onMouseDown={onMouseDown}
        onMouseMove={onMouseMove}
        onMouseUp={onMouseUp}
        onMouseLeave={onMouseUp}
      />
    </div>
  </div>
));

// Text Viewer Component with performance optimization
const TextViewer = memo(({ 
  textViewRef, 
  currentPage, 
  getPlainTextWithHighlight, 
  highlightedText, 
  highlightedPage, 
  multipleCitations, 
  onClearHighlight, 
  onClearAllHighlights 
}) => {
  const textContent = useMemo(() => getPlainTextWithHighlight(), [currentPage, highlightedText, multipleCitations]);
  
  return (
    <div 
      ref={textViewRef}
      className="p-6 bg-black/20 backdrop-blur-sm rounded-2xl border border-white/10 max-h-[600px] overflow-y-auto"
      style={{ 
        scrollbarWidth: 'thin',
        scrollbarColor: 'rgba(255, 255, 255, 0.2) rgba(255, 255, 255, 0.05)'
      }}
    >
      <div className="prose prose-invert max-w-none">
        <h3 className="text-lg font-bold text-purple-300 mb-4">Page {currentPage}</h3>
        <div 
          className="text-gray-300 leading-relaxed whitespace-pre-wrap"
          dangerouslySetInnerHTML={{ __html: textContent }}
        />
      </div>
    </div>
  );
});

// Figures Grid Component with virtualization for performance
const FiguresGrid = memo(({ figures, onOpenFigure, onSaveFigure, annotations }) => {
  if (figures.length === 0) {
    return (
      <div className="col-span-2 text-center py-12 text-gray-500">
        <Image className="w-16 h-16 mx-auto mb-4 text-gray-600" />
        <p className="text-lg font-medium text-gray-400">No figures found in this document</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-h-[600px] overflow-y-auto p-2"
      style={{ 
        scrollbarWidth: 'thin',
        scrollbarColor: 'rgba(255, 255, 255, 0.2) rgba(255, 255, 255, 0.05)'
      }}
    >
      {figures.map(figure => {
        const hasAnnotations = annotations[`figure_${figure.id}`]?.drawings?.length > 0 || annotations[`figure_${figure.id}`]?.notes?.length > 0;
        return (
          <FigureCard 
            key={figure.id} 
            figure={figure} 
            hasAnnotations={hasAnnotations} 
            onOpen={onOpenFigure} 
            onSave={onSaveFigure}
          />
        );
      })}
    </div>
  );
});

// Individual Figure Card Component
const FigureCard = memo(({ figure, hasAnnotations, onOpen, onSave }) => (
  <div className="relative group bg-white/5 rounded-xl p-4 hover:bg-white/10 transition-all">
    <div onClick={() => onOpen(figure)} className="cursor-pointer">
      <img 
        src={figure.dataUrl} 
        alt={figure.caption || `Figure from page ${figure.pageNum}`}
        className="w-full h-auto rounded-lg shadow-lg group-hover:shadow-xl transition-shadow"
        loading="lazy"
      />
      {hasAnnotations && (
        <div className="absolute top-2 right-2 bg-yellow-500 w-3 h-3 rounded-full" title="Has Annotations"></div>
      )}
    </div>
    
    <div className="mt-4 space-y-2">
      <p className="text-sm font-medium text-white">
        {figure.caption || `Figure from page ${figure.pageNum}`}
      </p>
      <div className="flex items-center justify-between">
        <span className="text-xs text-gray-400">Page {figure.pageNum}</span>
        <div className="flex gap-2">
            <button
              onClick={() => onSave(figure)}
              className="text-xs px-3 py-1 bg-green-600/20 text-green-300 rounded-full hover:bg-green-600/30 transition-colors border border-green-500/30"
            >
              Save
            </button>
            <button
              onClick={() => onOpen(figure)}
              className="text-xs px-3 py-1 bg-purple-600/20 text-purple-300 rounded-full hover:bg-purple-600/30 transition-colors border border-purple-500/30"
            >
              Annotate
            </button>
        </div>
      </div>
    </div>
  </div>
));


// Tables List Component
const TablesList = memo(({ tables, isExtracting, onSaveTable, onAnnotateTable }) => {
  if (tables.length === 0 && !isExtracting) {
    return (
      <div className="text-center py-12 text-gray-500">
        <Table className="w-16 h-16 mx-auto mb-4 text-gray-600" />
        <p className="text-lg font-medium text-gray-400">No tables found in this document</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-h-[600px] overflow-y-auto"
      style={{ 
        scrollbarWidth: 'thin',
        scrollbarColor: 'rgba(255, 255, 255, 0.2) rgba(255, 255, 255, 0.05)'
      }}
    >
      {tables.map((table, index) => (
        <TableCard key={table.id} table={table} index={index} onSave={onSaveTable} onAnnotate={onAnnotateTable} />
      ))}
    </div>
  );
});

// Individual Table Card Component
const TableCard = memo(({ table, index, onSave, onAnnotate }) => (
  <div className="bg-white/5 rounded-xl p-6 hover:bg-white/10 transition-all">
    <div className="flex justify-between items-start mb-4">
        <div>
            <h3 className="text-lg font-bold text-white mb-2">
                {table.title || `Table ${index + 1}`}
            </h3>
            {table.caption && (
                <p className="text-sm text-gray-400">{table.caption}</p>
            )}
            <p className="text-xs text-gray-500 mt-1">Page {table.pageNum}</p>
        </div>
        <div className="flex gap-2 flex-shrink-0">
             <button
              onClick={() => onSave(table)}
              className="text-xs px-3 py-1 bg-green-600/20 text-green-300 rounded-full hover:bg-green-600/30 transition-colors border border-green-500/30"
            >
              Save
            </button>
            <button
              onClick={() => onAnnotate(table)}
              className="text-xs px-3 py-1 bg-purple-600/20 text-purple-300 rounded-full hover:bg-purple-600/30 transition-colors border border-purple-500/30"
            >
              Annotate
            </button>
        </div>
    </div>
    
    <div className="bg-white rounded-lg p-4 overflow-x-auto">
      <div dangerouslySetInnerHTML={{ __html: table.htmlTable }} />
    </div>
  </div>
));

// Tab Interface Component
const TabInterface = memo(({ activeTab, setActiveTab, extractedFigures, extractedTables, highlightedText, onClearHighlight }) => (
  <div className="flex gap-3 mb-6 bg-white/5 p-1 rounded-2xl">
    <TabButton
      isActive={activeTab === 'viewer'}
      onClick={() => {
        setActiveTab('viewer');
        onClearHighlight();
      }}
      icon={<Eye className="w-4 h-4" />}
      label="PDF"
    />
    <TabButton
      isActive={activeTab === 'text'}
      onClick={() => setActiveTab('text')}
      icon={<Type className="w-4 h-4" />}
      label="Text"
      badge={highlightedText && activeTab === 'text' ? { text: 'Highlighted', color: 'yellow' } : null}
    />
    <TabButton
      isActive={activeTab === 'figures'}
      onClick={() => setActiveTab('figures')}
      icon={<Image className="w-4 h-4" />}
      label="Figures"
      badge={extractedFigures.length > 0 ? { text: extractedFigures.length, color: 'purple' } : null}
    />
    <TabButton
      isActive={activeTab === 'tables'}
      onClick={() => setActiveTab('tables')}
      icon={<Table className="w-4 h-4" />}
      label="Tables"
      badge={extractedTables.length > 0 ? { text: extractedTables.length, color: 'indigo' } : null}
    />
  </div>
));

// Tab Button Component
const TabButton = memo(({ isActive, onClick, icon, label, badge }) => (
  <button
    onClick={onClick}
    className={`flex-1 px-6 py-3 rounded-xl font-medium transition-all duration-300 flex items-center justify-center gap-2 ${
      isActive
        ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-lg scale-105'
        : 'text-gray-400 hover:text-white hover:bg-white/10'
    }`}
  >
    {icon}
    {label}
    {badge && (
      <span className={`ml-2 px-2 py-0.5 bg-${badge.color}-400/20 text-${badge.color}-300 rounded-full text-xs`}>
        {badge.text}
      </span>
    )}
  </button>
));

// Q&A Section Component
const QASection = memo(({ 
  question, 
  setQuestion, 
  onAskQuestion, 
  isAsking, 
  answer, 
  showAnswer, 
  sourceQuote, 
  citations, 
  currentDocumentSentences,
  setActiveTab,
  onNavigateToCitation,
  onHighlightAllCitations,
  onClearAllHighlights,
  onExportCitations,
  scrollToHighlight,
  onSaveToHistory
}) => {
  const sampleQuestions = [
    "What is the main objective of this study?",
    "What were the key findings?",
    "What methodology was used?",
    "What are the limitations of this research?",
    "What are the future recommendations?"
  ];

  return (
    <div>
      <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-3">
        <MessageCircle className="w-6 h-6 text-purple-400" />
        Ask Questions
      </h3>
      
      <div className="space-y-4">
        <div className="relative">
          <textarea
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            rows={4}
            className="w-full p-4 bg-white/5 backdrop-blur-sm border-2 border-white/10 rounded-2xl focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all duration-300 resize-none text-white placeholder-gray-400"
            placeholder="Ask anything about the document...

e.g., 'What were the main findings?' or 'Summarize the methodology'"
          />
          <div className="absolute bottom-3 right-3 text-xs text-gray-500">
            {question.length}/500
          </div>
        </div>

        {/* Sample Questions */}
        {question.length === 0 && (
          <SampleQuestions questions={sampleQuestions} onSelect={setQuestion} />
        )}
        
        <button
          onClick={onAskQuestion}
          disabled={isAsking || !question.trim()}
          className="group relative w-full overflow-hidden rounded-2xl p-5 transition-all duration-300 hover:scale-105 disabled:hover:scale-100 disabled:opacity-50"
        >
          <div className="absolute inset-0 bg-gradient-to-r from-purple-600 to-pink-600 opacity-90"></div>
          <div className="absolute inset-0 bg-gradient-to-r from-purple-400 to-pink-400 opacity-0 group-hover:opacity-30 transition-opacity"></div>
          <div className="relative flex items-center justify-center gap-3 text-white font-bold text-lg">
            {isAsking ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <Search className="w-5 h-5 group-hover:scale-110 transition-transform" />
            )}
            Ask Gemini
          </div>
        </button>
      </div>

      {/* Answer Area */}
      {showAnswer && (
        <AnswerSection 
          answer={answer}
          sourceQuote={sourceQuote}
          citations={citations}
          currentDocumentSentences={currentDocumentSentences}
          setActiveTab={setActiveTab}
          onNavigateToCitation={onNavigateToCitation}
          onHighlightAllCitations={onHighlightAllCitations}
          onClearAllHighlights={onClearAllHighlights}
          onExportCitations={onExportCitations}
          scrollToHighlight={scrollToHighlight}
          onSaveToHistory={onSaveToHistory}
        />
      )}
    </div>
  );
});

// Sample Questions Component
const SampleQuestions = memo(({ questions, onSelect }) => (
  <div className="space-y-2">
    <p className="text-xs text-gray-400 font-medium">Try these sample questions:</p>
    <div className="flex flex-wrap gap-2">
      {questions.map((sq, idx) => (
        <button
          key={idx}
          onClick={() => onSelect(sq)}
          className="text-xs px-3 py-1.5 bg-purple-600/20 text-purple-300 rounded-full hover:bg-purple-600/30 transition-colors border border-purple-500/30"
        >
          {sq}
        </button>
      ))}
    </div>
  </div>
));

// Answer Section Component
const AnswerSection = memo(({ 
  answer, 
  sourceQuote, 
  citations, 
  currentDocumentSentences,
  setActiveTab,
  onNavigateToCitation,
  onHighlightAllCitations,
  onClearAllHighlights,
  onExportCitations,
  scrollToHighlight,
  onSaveToHistory
}) => (
  <div className="mt-8" style={{ animation: 'fadeIn 0.5s ease-out' }}>
    <div className="flex justify-between items-center mb-4">
        <h3 className="text-xl font-bold text-white flex items-center gap-3">
          <CheckCircle className="w-6 h-6 text-green-400" />
          Answer
        </h3>
        <button
          onClick={onSaveToHistory}
          className="flex items-center gap-2 px-3 py-1.5 bg-green-600/20 text-green-300 rounded-lg hover:bg-green-600/30 transition-all text-sm font-medium"
        >
            <Save className="w-4 h-4"/>
            Save to History
        </button>
    </div>
    <div className="p-5 bg-gradient-to-br from-green-500/10 to-emerald-500/10 rounded-2xl border border-green-500/20 text-gray-200 leading-relaxed backdrop-blur-sm">
      {answer}
    </div>
    
    {sourceQuote && (
      <SourceQuote 
        quote={sourceQuote} 
        onClick={() => {
          setActiveTab('text');
          setTimeout(scrollToHighlight, 100);
        }} 
      />
    )}
    
    {citations.length > 0 && (
      <CitationReferences 
        citations={citations}
        currentDocumentSentences={currentDocumentSentences}
        onNavigateToCitation={onNavigateToCitation}
        onHighlightAll={onHighlightAllCitations}
        onClearAll={onClearAllHighlights}
        onExport={onExportCitations}
      />
    )}
  </div>
));

// Source Quote Component
const SourceQuote = memo(({ quote, onClick }) => (
  <div className="mt-4">
    <h4 className="text-lg font-semibold text-white mb-3 flex items-center gap-2">
      <Quote className="w-5 h-5 text-blue-400" />
      Source Quote
    </h4>
    <div 
      onClick={onClick}
      className="p-5 bg-gradient-to-r from-blue-500/10 to-indigo-500/10 border-l-4 border-blue-400 rounded-2xl text-gray-300 italic font-medium shadow-lg backdrop-blur-sm hover:bg-blue-500/20 transition-colors cursor-pointer group"
    >
      <div className="flex items-center justify-between">
        <span>"{quote}"</span>
        <ArrowRight className="w-5 h-5 text-blue-400 opacity-0 group-hover:opacity-100 transition-opacity" />
      </div>
      <p className="text-xs text-blue-400 mt-2 opacity-0 group-hover:opacity-100 transition-opacity">
        Click to view in text
      </p>
    </div>
  </div>
));

// Citation References Component
const CitationReferences = memo(({ 
  citations, 
  currentDocumentSentences, 
  onNavigateToCitation, 
  onHighlightAll, 
  onClearAll, 
  onExport 
}) => (
  <div className="mt-4">
    <div className="flex items-center justify-between mb-3">
      <h4 className="text-lg font-semibold text-white flex items-center gap-2">
        <FileSearch className="w-5 h-5 text-purple-400" />
        Citation Sources ({citations.length})
      </h4>
      <div className="flex items-center gap-2">
        <button
          onClick={onHighlightAll}
          className="px-3 py-1.5 bg-blue-600/20 text-blue-300 rounded-lg hover:bg-blue-600/30 transition-all flex items-center gap-2 text-sm font-medium"
        >
          <Highlighter className="w-4 h-4" />
          Highlight All
        </button>
        <button
          onClick={onClearAll}
          className="px-3 py-1.5 bg-gray-600/20 text-gray-300 rounded-lg hover:bg-gray-600/30 transition-all flex items-center gap-2 text-sm font-medium"
        >
          <X className="w-4 h-4" />
          Clear
        </button>
        <button
          onClick={onExport}
          className="px-3 py-1.5 bg-emerald-600/20 text-emerald-300 rounded-lg hover:bg-emerald-600/30 transition-all flex items-center gap-2 text-sm font-medium"
        >
          <Download className="w-4 h-4" />
          Export
        </button>
      </div>
    </div>
    <div className="bg-purple-500/10 rounded-xl border border-purple-500/20 p-4">
      <p className="text-sm text-gray-400 mb-3">
        Click any citation below to view the source text, or use "Highlight All" to see all citations at once:
      </p>
      <div className="space-y-2 max-h-40 overflow-y-auto">
        {citations.map((citationIndex, idx) => {
          const sentence = currentDocumentSentences[citationIndex];
          if (!sentence) return null;
          
          return (
            <CitationItem 
              key={idx}
              sentence={sentence}
              index={idx}
              onClick={() => onNavigateToCitation(sentence)}
            />
          );
        })}
      </div>
    </div>
  </div>
));

// Citation Item Component
const CitationItem = memo(({ sentence, index, onClick }) => {
  const citationColors = ['#FFEB3B', '#FF5722', '#2196F3', '#4CAF50', '#FF9800', '#9C27B0', '#00BCD4', '#8BC34A'];
  const color = citationColors[index % citationColors.length];
  
  return (
    <div
      onClick={onClick}
      className="group cursor-pointer p-3 bg-white/5 rounded-lg hover:bg-purple-500/20 transition-all duration-200 border border-transparent hover:border-purple-400/50 hover:shadow-lg hover:scale-[1.02]"
    >
      <div className="flex items-start gap-3">
        <span 
          className="inline-flex items-center justify-center w-6 h-6 rounded-full text-xs font-bold flex-shrink-0 mt-0.5 group-hover:scale-110 transition-transform text-black"
          style={{ backgroundColor: color }}
        >
          {index + 1}
        </span>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-medium text-purple-300 group-hover:text-purple-200 transition-colors">
              Page {sentence.pageNum} • Click to view
            </span>
            <ArrowRight className="w-3 h-3 text-purple-400 opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all duration-200" />
          </div>
          <p className="text-sm text-gray-300 leading-relaxed line-clamp-2 group-hover:text-white transition-colors">
            "{sentence.text}"
          </p>
        </div>
      </div>
    </div>
  );
});

// Annotation Components
const AnnotationViewer = ({ item, annotations, onSave, onClose }) => {
    if (!item) return null;

    const [tool, setTool] = useState(item.type === 'table' ? 'highlighter' : 'pencil');
    const [color, setColor] = useState('#ff4747');
    const [localAnnotations, setLocalAnnotations] = useState(annotations);
    const [isDrawing, setIsDrawing] = useState(false);
    const [tempDataUrl, setTempDataUrl] = useState(item.type === 'figure' ? item.dataUrl : null);
    const drawingCanvasRef = useRef(null);
    const imageCanvasRef = useRef(null);
    const lastPos = useRef(null);
    
    // Convert table to image for annotation
    useEffect(() => {
        if (item.type === 'table') {
            const tableNode = document.createElement('div');
            tableNode.style.backgroundColor = 'white';
            tableNode.style.display = 'inline-block';
            tableNode.style.padding = '10px';
            tableNode.innerHTML = item.htmlTable;
            document.body.appendChild(tableNode);

            import('https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js').then(() => {
                window.html2canvas(tableNode).then(canvas => {
                    setTempDataUrl(canvas.toDataURL());
                    document.body.removeChild(tableNode);
                });
            });
        }
    }, [item]);


    // Draw base image (figure or table-as-image) and annotations
    useEffect(() => {
        if (!tempDataUrl) return;

        const imageCanvas = imageCanvasRef.current;
        const drawingCanvas = drawingCanvasRef.current;
        const img = new window.Image();
        img.src = tempDataUrl;
        img.onload = () => {
            const ctx = imageCanvas.getContext('2d');
            imageCanvas.width = img.width;
            imageCanvas.height = img.height;
            drawingCanvas.width = img.width;
            drawingCanvas.height = img.height;
            ctx.drawImage(img, 0, 0);
            redrawAnnotations();
        };
    }, [tempDataUrl, localAnnotations]);

    const redrawAnnotations = useCallback(() => {
        const canvas = drawingCanvasRef.current;
        if (!canvas || !localAnnotations?.drawings) return;
        const ctx = canvas.getContext('2d');
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        localAnnotations.drawings.forEach(drawing => {
            ctx.strokeStyle = drawing.color;
            ctx.lineWidth = drawing.tool === 'highlighter' ? 10 : 2;
            ctx.globalAlpha = drawing.tool === 'highlighter' ? 0.3 : 1.0;
            ctx.beginPath();
            drawing.points.forEach((p, i) => {
                if (i === 0) ctx.moveTo(p.x, p.y);
                else ctx.lineTo(p.x, p.y);
            });
            ctx.stroke();
        });
        ctx.globalAlpha = 1.0;
    }, [localAnnotations]);
    
    const getCanvasPosition = (e) => {
        const canvas = drawingCanvasRef.current;
        if (!canvas) return null;
        const rect = canvas.getBoundingClientRect();
        return {
            x: e.clientX - rect.left,
            y: e.clientY - rect.top
        };
    };

    const handleMouseDown = (e) => {
        setIsDrawing(true);
        const pos = getCanvasPosition(e);
        lastPos.current = pos;
        if (tool === 'pencil' || tool === 'highlighter') {
            setLocalAnnotations(prev => ({
                ...prev,
                drawings: [...(prev?.drawings || []), { tool, color, points: [pos] }]
            }));
        }
    };

    const handleMouseMove = (e) => {
        if (!isDrawing) return;
        const pos = getCanvasPosition(e);
        setLocalAnnotations(prev => {
            const newDrawings = [...(prev.drawings || [])];
            if (newDrawings.length > 0) {
                newDrawings[newDrawings.length - 1].points.push(pos);
            }
            return { ...prev, drawings: newDrawings };
        });
    };

    const handleMouseUp = () => {
        setIsDrawing(false);
        lastPos.current = null;
    };
    
    const handleSave = () => {
        const annotationId = item.type === 'figure' ? `figure_${item.id}` : `table_${item.id}`;
        onSave(annotationId, localAnnotations);
        onClose();
    };
    
    const handleErase = () => {
        setLocalAnnotations({ drawings: [], notes: [] });
    };

    return (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-lg flex items-center justify-center z-50">
            <div className="bg-slate-900 p-6 rounded-2xl shadow-2xl border border-white/10 w-full max-w-4xl max-h-[90vh] flex flex-col">
                <div className="flex justify-between items-center mb-4">
                     <h2 className="text-2xl font-bold text-white">Annotate {item.type}</h2>
                     <button onClick={onClose} className="p-2 rounded-full hover:bg-white/10"><X className="w-6 h-6"/></button>
                </div>
                <AnnotationToolbar tool={tool} setTool={setTool} color={color} setColor={setColor} onErase={handleErase} />
                
                <div className="relative flex-grow overflow-auto my-4 bg-gray-700">
                    {!tempDataUrl && item.type === 'table' ? (<div className="flex items-center justify-center h-full"><Loader2 className="w-8 h-8 animate-spin"/></div>) : (
                        <>
                            <canvas ref={imageCanvasRef} className="absolute top-0 left-0" />
                            <canvas 
                                ref={drawingCanvasRef}
                                className="absolute top-0 left-0 cursor-crosshair"
                                onMouseDown={handleMouseDown}
                                onMouseMove={handleMouseMove}
                                onMouseUp={handleMouseUp}
                                onMouseLeave={handleMouseUp}
                            />
                        </>
                    )}
                </div>

                <div className="flex justify-end gap-4 mt-4">
                    <button onClick={onClose} className="px-6 py-2 rounded-lg bg-gray-600 hover:bg-gray-700 transition-colors">Cancel</button>
                    <button onClick={handleSave} className="px-6 py-2 rounded-lg bg-purple-600 hover:bg-purple-700 transition-colors flex items-center gap-2">
                        <Save className="w-5 h-5"/>
                        Save Annotations
                    </button>
                </div>
            </div>
        </div>
    );
};


const AnnotationToolbar = ({ tool, setTool, color, setColor, onErase }) => {
    const tools = [
        { id: 'pencil', icon: Pencil },
        { id: 'highlighter', icon: Highlighter },
    ];
    return (
        <div className="flex items-center justify-between p-2 bg-slate-800 rounded-lg border border-white/10">
            <div className="flex items-center gap-2">
                {tools.map(t => (
                    <button key={t.id} onClick={() => setTool(t.id)} className={`p-3 rounded-lg ${tool === t.id ? 'bg-purple-600' : 'hover:bg-white/10'}`}>
                        <t.icon className="w-5 h-5"/>
                    </button>
                ))}
                 <button onClick={onErase} className={`p-3 rounded-lg hover:bg-white/10`}>
                    <Eraser className="w-5 h-5"/>
                </button>
            </div>
            <div className="flex items-center gap-2">
                <Palette className="w-5 h-5 text-gray-400"/>
                 {['#ff4747', '#ffc107', '#47a7ff', '#4caf50', '#ffffff'].map(c => (
                     <button key={c} onClick={() => setColor(c)} className={`w-8 h-8 rounded-full border-2 ${color === c ? 'border-white' : 'border-transparent'}`} style={{backgroundColor: c}} />
                ))}
            </div>
        </div>
    );
};

// History Panel
const HistoryPanel = ({ history, show, onClose, onSelectItem, onClearHistory, pageThumbnails }) => {
    return (
         <div className={`fixed top-0 right-0 h-full w-full md:w-96 bg-slate-900/80 backdrop-blur-xl shadow-2xl z-40 transform transition-transform duration-300 ease-in-out ${show ? 'translate-x-0' : 'translate-x-full'}`}>
            <div className="p-6 h-full flex flex-col">
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-2xl font-bold text-white">History & Notes</h2>
                    <button onClick={onClose} className="p-2 rounded-full hover:bg-white/10"><X className="w-6 h-6"/></button>
                </div>

                <div className="flex-grow overflow-y-auto space-y-4">
                    {history.length === 0 ? (
                        <div className="text-center text-gray-500 mt-20">
                            <History className="w-16 h-16 mx-auto mb-4"/>
                            <p>Your saved items will appear here.</p>
                        </div>
                    ) : (
                        history.map(item => (
                            <div key={item.id} className="bg-white/5 p-4 rounded-lg cursor-pointer hover:bg-white/10" onClick={() => onSelectItem(item)}>
                                {item.type === 'qa' && <QandAHistoryItem item={item} />}
                                {item.type === 'figure' && <FigureHistoryItem item={item} />}
                                {item.type === 'page' && <PageHistoryItem item={item} thumbnailUrl={pageThumbnails[item.data.pageNum]} />}
                                {item.type === 'table' && <TableHistoryItem item={item} />}
                            </div>
                        ))
                    )}
                </div>

                {history.length > 0 && (
                    <button onClick={onClearHistory} className="w-full mt-6 py-3 bg-red-600/50 hover:bg-red-600/70 rounded-lg transition-colors">Clear History</button>
                )}
            </div>
        </div>
    );
};

const QandAHistoryItem = ({ item }) => (
    <>
        <div className="flex items-center gap-2 text-purple-300 text-sm mb-2">
            <MessageCircle className="w-4 h-4" />
            <span>Q&A</span>
        </div>
        <p className="font-semibold text-white line-clamp-2">{item.data.question}</p>
        <p className="text-sm text-gray-400 line-clamp-3 mt-1">{item.data.answer}</p>
        <p className="text-xs text-gray-500 mt-2">{item.timestamp}</p>
    </>
);

const FigureHistoryItem = ({ item }) => (
     <>
        <div className="flex items-center gap-2 text-green-300 text-sm mb-2">
            <Image className="w-4 h-4" />
            <span>Saved Figure</span>
        </div>
        <img src={item.data.thumbnailUrl} alt="Saved figure" className="rounded-md mb-2"/>
        <p className="font-semibold text-white line-clamp-2">{item.data.caption}</p>
        <p className="text-xs text-gray-500 mt-2">{item.timestamp}</p>
    </>
)

const PageHistoryItem = ({ item, thumbnailUrl }) => (
     <>
        <div className="flex items-center gap-2 text-blue-300 text-sm mb-2">
            <FileText className="w-4 h-4" />
            <span>Saved Page</span>
        </div>
        <img src={thumbnailUrl} alt={`Saved page ${item.data.pageNum}`} className="rounded-md mb-2"/>
        <p className="font-semibold text-white">Page {item.data.pageNum}</p>
        <p className="text-xs text-gray-500 mt-2">{item.timestamp}</p>
    </>
);

const TableHistoryItem = ({ item }) => (
     <>
        <div className="flex items-center gap-2 text-indigo-300 text-sm mb-2">
            <Table className="w-4 h-4" />
            <span>Saved Table</span>
        </div>
        <p className="font-semibold text-white line-clamp-2">{item.data.title || `Table from page ${item.data.pageNum}`}</p>
        <p className="text-xs text-gray-500 mt-2">{item.timestamp}</p>
    </>
);


// Main App Component
const PDFQAApp = () => {
  // State management
  const [pdfDoc, setPdfDoc] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [pageTextContents, setPageTextContents] = useState([]);
  const [currentPdfName, setCurrentPdfName] = useState('');
  const [activeTab, setActiveTab] = useState('viewer');
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');
  const [sourceQuote, setSourceQuote] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [isAsking, setIsAsking] = useState(false);
  const [statusMessage, setStatusMessage] = useState('Loading PDF.js library…');
  const [showAnswer, setShowAnswer] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [aiThinking, setAiThinking] = useState('');
  const [pdfJsLoaded, setPdfJsLoaded] = useState(false);
  const [citations, setCitations] = useState([]);
  const [highlightedText, setHighlightedText] = useState('');
  const [highlightedPage, setHighlightedPage] = useState(null);
  const [currentDocumentSentences, setCurrentDocumentSentences] = useState([]);
  const [multipleCitations, setMultipleCitations] = useState([]);
  const [extractedFigures, setExtractedFigures] = useState([]);
  const [extractedTables, setExtractedTables] = useState([]);
  const [isExtractingTables, setIsExtractingTables] = useState(false);
  
  // New state for history and annotations
  const [history, setHistory] = useState([]);
  const [showHistoryPanel, setShowHistoryPanel] = useState(false);
  const [annotations, setAnnotations] = useState({});
  const [annotatingItem, setAnnotatingItem] = useState(null);
  const [isAnnotatingPage, setIsAnnotatingPage] = useState(false);
  const [annotationTool, setAnnotationTool] = useState('pencil');
  const [annotationColor, setAnnotationColor] = useState('#ff4747');
  const [isDrawing, setIsDrawing] = useState(false);
  const lastPos = useRef(null);
  const [pageThumbnails, setPageThumbnails] = useState({});

  // Refs
  const canvasRef = useRef(null);
  const annotationCanvasRef = useRef(null);
  const containerRef = useRef(null);
  const fileInputRef = useRef(null);
  const textViewRef = useRef(null);
  
  const handleSaveToHistory = useCallback((type, data) => {
    const newHistoryItem = {
        id: `${type}-${Date.now()}`,
        type: type,
        timestamp: new Date().toLocaleTimeString(),
        pdfName: currentPdfName,
        data: data
    };
    setHistory(prev => [newHistoryItem, ...prev]);
    setStatusMessage(`${type === 'qa' ? 'Q&A' : 'Item'} saved to history!`);
    setShowHistoryPanel(true);
  }, [currentPdfName]);

  const redrawPageAnnotations = useCallback((pageNum) => {
      const canvas = annotationCanvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const pageAnnotations = annotations[`page_${pageNum}`];
      if (pageAnnotations && pageAnnotations.drawings) {
          pageAnnotations.drawings.forEach(drawing => {
              ctx.strokeStyle = drawing.color;
              ctx.lineWidth = drawing.tool === 'highlighter' ? 10 : 2;
              ctx.globalAlpha = drawing.tool === 'highlighter' ? 0.3 : 1.0;
              ctx.beginPath();
              drawing.points.forEach((p, i) => {
                  if (i === 0) ctx.moveTo(p.x, p.y);
                  else ctx.lineTo(p.x, p.y);
              });
              ctx.stroke();
          });
      }
      ctx.globalAlpha = 1.0;
  }, [annotations]);


  const renderPage = useCallback(async (pdf, pageNum) => {
    if (!pdf || !canvasRef.current) return;

    const page = await pdf.getPage(pageNum);
    const viewport = page.getViewport({ scale: 1.5 });
    
    const canvas = canvasRef.current;
    const annotationCanvas = annotationCanvasRef.current;
    const context = canvas.getContext('2d');

    canvas.height = viewport.height;
    canvas.width = viewport.width;
    annotationCanvas.height = viewport.height;
    annotationCanvas.width = viewport.width;

    await page.render({ canvasContext: context, viewport }).promise;
    setCurrentPage(pageNum);
    redrawPageAnnotations(pageNum);
  }, [redrawPageAnnotations]);
  
  const scrollToHighlight = useCallback(() => {
    if (!textViewRef.current) return;

    const highlightElements = textViewRef.current.querySelectorAll('.highlight-target');
    if (highlightElements.length > 0) {
      highlightElements[0].scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, []);
  
  const handleAskQuestion = useCallback(async () => {
    if (!question.trim() || pageTextContents.length === 0) return;

    setIsAsking(true);
    setShowAnswer(false);
    setAiThinking('🔍 Indexing document for analysis...');
    setStatusMessage('Gemini is analyzing your question...');

    try {
      const documentSentences = [];
      let sentenceIndex = 0;
      
      pageTextContents.forEach((pageItems, pageNum) => {
        if (!pageItems || pageNum === 0) return;
        
        const pageText = pageItems.map(item => item.str).join(' ');
        const sentences = pageText.match(/[^.!?]+[.!?]+|[^.!?]+$/g) || [pageText];
        
        sentences.forEach((sentence, idx) => {
          const trimmedSentence = sentence.trim();
          if (trimmedSentence) {
            documentSentences.push({
              index: sentenceIndex++,
              pageNum: pageNum,
              text: trimmedSentence,
              localIndex: idx
            });
          }
        });
      });

      const citableDocument = documentSentences.map((sent, idx) => 
        `[${idx}] ${sent.text}`
      ).join('\n');

      const figureContext = extractedFigures.length > 0 
        ? `\nNote: This document contains ${extractedFigures.length} figures: ${extractedFigures.map(f => f.caption || f.id).join(', ')}`
        : '';
      
      const tableContext = extractedTables.length > 0
        ? `\nNote: This document contains ${extractedTables.length} tables: ${extractedTables.map(t => t.title || t.id).join(', ')}`
        : '';

      setAiThinking('💭 Analyzing document with citations...');
      const enhancedPrompt = `You are an AI assistant analyzing a research paper. Each sentence in the paper is indexed with a number like [index].

DOCUMENT:
${citableDocument.substring(0, 150000)} 
${figureContext}
${tableContext}

USER QUESTION: "${question}"

Instructions:
1. Answer the question comprehensively based ONLY on the provided document content.
2. Be specific and detailed in your answer.
3. Reference specific figures or tables by name when they are relevant to the answer.
4. After your answer, provide a JSON object with metadata about your answer's sources.

Format your response exactly as follows:
[Your detailed answer here. Reference figures and tables by their names when relevant.]

JSON_METADATA:
{"source_quote": "the most relevant exact quote from the document that supports the answer", "page_number": X, "sentence_indices": [list of all sentence indices that support your answer], "referenced_figures": ["Figure X", ...], "referenced_tables": ["Table Y", ...]}`;

      const enhancedResponse = await callGemini(enhancedPrompt);
      
      const jsonMatch = enhancedResponse.match(/JSON_METADATA:\s*({[\s\S]*})/);
      let metadata = { source_quote: "", page_number: 1, sentence_indices: [], referenced_figures: [], referenced_tables: [] };
      let answerText = enhancedResponse;
      
      if (jsonMatch) {
        try {
          metadata = JSON.parse(jsonMatch[1]);
          answerText = enhancedResponse.substring(0, enhancedResponse.indexOf('JSON_METADATA:')).trim();
        } catch (e) {
          console.error('Failed to parse metadata:', e);
          // If parsing fails, use the whole response as the answer
          answerText = enhancedResponse.replace(/JSON_METADATA:[\s\S]*/, '').trim();
        }
      }
      
      const sourcePage = metadata.page_number || 
        (metadata.sentence_indices.length > 0 ? 
          documentSentences[metadata.sentence_indices[0]]?.pageNum || 1 : 1);
      
      setAnswer(answerText);
      setSourceQuote(metadata.source_quote);
      setCitations(metadata.sentence_indices || []);
      setCurrentDocumentSentences(documentSentences);
      setHighlightedText(metadata.source_quote);
      setHighlightedPage(sourcePage);
      setShowAnswer(true);
      setAiThinking('');

      setActiveTab('text');
      
      if (sourcePage !== currentPage) {
        await renderPage(pdfDoc, sourcePage);
      }
      
      setTimeout(() => {
        scrollToHighlight();
      }, 100);

      setStatusMessage(`Answer found on page ${sourcePage}!`);
    } catch (error) {
      console.error('Q&A Error:', error);
      setAnswer(`Error: ${error.message}`);
      setShowAnswer(true);
      setStatusMessage('Error processing question.');
      setAiThinking('');
    } finally {
      setIsAsking(false);
    }
  }, [question, pageTextContents, extractedFigures, extractedTables, currentPage, pdfDoc, renderPage, scrollToHighlight]);
  
  const handleSelectItemFromHistory = useCallback(async (item) => {
    if (item.pdfName !== currentPdfName) {
        setStatusMessage("Please load the correct PDF to view this item.");
        return;
    }

    if (item.type === 'figure') {
        const fullFigure = extractedFigures.find(f => f.id === item.data.id);
        if (fullFigure) {
            setAnnotatingItem({ type: 'figure', data: fullFigure });
        } else {
            setStatusMessage("Figure not found in current document.");
        }
    } else if (item.type === 'table') {
        const fullTable = extractedTables.find(t => t.id === item.data.id);
        if(fullTable) {
            setAnnotatingItem({type: 'table', data: fullTable});
        } else {
             setStatusMessage("Table not found in current document.");
        }
    } else if (item.type === 'qa') {
        setQuestion(item.data.question);
        setAnswer(item.data.answer);
        setSourceQuote(item.data.sourceQuote);
        setCitations(item.data.citations);
        setShowAnswer(true);
        setShowHistoryPanel(false);
    } else if (item.type === 'page') {
        if(pdfDoc && item.data.pageNum !== currentPage) {
            await renderPage(pdfDoc, item.data.pageNum);
        }
        setShowHistoryPanel(false);
        setActiveTab('viewer');
    }
  }, [currentPdfName, extractedFigures, extractedTables, pdfDoc, currentPage, renderPage]);

  // Load history and annotations from local storage on initial render
  useEffect(() => {
    try {
        const savedHistory = localStorage.getItem('pdf-hub-history');
        if (savedHistory) setHistory(JSON.parse(savedHistory));

        const savedAnnotations = localStorage.getItem('pdf-hub-annotations');
        if (savedAnnotations) setAnnotations(JSON.parse(savedAnnotations));

        const savedThumbs = localStorage.getItem('pdf-hub-thumbnails');
        if(savedThumbs) setPageThumbnails(JSON.parse(savedThumbs));

    } catch(e) {
        console.error("Failed to load data from localStorage", e);
    }
  }, []);

  // Save history and annotations to local storage whenever they change
  useEffect(() => {
    try {
        localStorage.setItem('pdf-hub-history', JSON.stringify(history));
    } catch (e) {
        console.error("Failed to save history to localStorage", e);
        if (e.name === 'QuotaExceededError') {
            setStatusMessage("Error: Storage quota exceeded. Please clear history.");
        }
    }
  }, [history]);

  useEffect(() => {
     try {
        localStorage.setItem('pdf-hub-annotations', JSON.stringify(annotations));
     } catch (e) {
        console.error("Failed to save annotations to localStorage", e);
     }
  }, [annotations]);

  useEffect(() => {
     try {
        localStorage.setItem('pdf-hub-thumbnails', JSON.stringify(pageThumbnails));
     } catch (e) {
        console.error("Failed to save thumbnails to localStorage", e);
     }
  }, [pageThumbnails]);


  // Initialize PDF.js
  useEffect(() => {
    const loadPdfJs = async () => {
      if (typeof window !== 'undefined') {
        if (window.pdfjsLib && window.pdfjsLib.getDocument) {
          setPdfJsLoaded(true);
          setStatusMessage('Ready to analyze your documents');
          return;
        }

        const script = document.createElement('script');
        script.src = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/2.16.105/pdf.min.js';
        script.async = true;
        
        await new Promise((resolve, reject) => {
          script.onload = resolve;
          script.onerror = reject;
          document.body.appendChild(script);
          setTimeout(() => reject(new Error('PDF.js loading timeout')), 10000);
        });
        
        if (window.pdfjsLib && window.pdfjsLib.getDocument) {
          window.pdfjsLib.GlobalWorkerOptions.workerSrc = 
            'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/2.16.105/pdf.worker.min.js';
          setPdfJsLoaded(true);
          setStatusMessage('Ready to analyze your documents');
        } else {
          throw new Error('PDF.js loaded but getDocument method not found');
        }
      }
    };

    loadPdfJs().catch((error) => {
      console.error('Failed to load PDF.js:', error);
      setStatusMessage('Failed to load PDF.js. Please refresh the page.');
    });
  }, []);

  // Drag and drop handlers
  const handleDrag = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  }, []);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (!pdfJsLoaded) {
      setStatusMessage('PDF.js is still loading. Please wait a moment.');
      return;
    }

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      if (file.type === 'application/pdf') {
        handleFileUpload({ target: { files: [file] } });
      }
    }
  }, [pdfJsLoaded]);

  // Performance optimized PDF processing
  const handleFileUpload = useCallback(async (event) => {
    const file = event.target.files[0];
    if (!file || file.type !== 'application/pdf') return;

    if (!window.pdfjsLib || !window.pdfjsLib.getDocument) {
      setStatusMessage('PDF.js is still loading. Please try again in a moment.');
      return;
    }

    setCurrentPdfName(file.name);
    setIsProcessing(true);
    setStatusMessage('Loading and parsing PDF...');

    try {
      const arrayBuffer = await file.arrayBuffer();
      const pdfData = new Uint8Array(arrayBuffer);
      const loadedPdf = await window.pdfjsLib.getDocument({ data: pdfData }).promise;
      
      setPdfDoc(loadedPdf);
      setTotalPages(loadedPdf.numPages);
      setCurrentPage(1);
      
      // Reset previous document data
      setPageTextContents([]);
      setExtractedFigures([]);
      setExtractedTables([]);
      
      const allPageTexts = [];
      const allFigures = [];
      
      setStatusMessage('Extracting text and figures...');
      
      // Process pages in chunks to avoid blocking the UI thread
      const processPages = async () => {
        for (let i = 1; i <= loadedPdf.numPages; i++) {
          const page = await loadedPdf.getPage(i);
          
          // Extract text
          const textContent = await page.getTextContent();
          allPageTexts[i] = textContent.items;
          
          // Extract figures with performance optimization
          const pageFigures = await extractFiguresFromPage(page, i);
          allFigures.push(...pageFigures);
          
          setStatusMessage(`Processing page ${i} of ${loadedPdf.numPages}...`);
          
          // Yield control to the main thread to prevent UI freezing
          if (i % 5 === 0) {
            await new Promise(resolve => setTimeout(resolve, 0));
          }
        }
      };

      await processPages();
      
      setPageTextContents(allPageTexts);
      setExtractedFigures(allFigures);
      
      // Extract tables in the background
      extractTablesFromDocument(allPageTexts).then(tables => {
        setExtractedTables(tables);
        setStatusMessage(`Found ${allFigures.length} figures and ${tables.length} tables.`);
      }).catch(error => {
          console.error("Table extraction failed:", error);
          setStatusMessage("Failed to extract tables from the document.");
      });
      
      // Render first page
      await renderPage(loadedPdf, 1);
      
      setStatusMessage(`PDF processed! Found ${allFigures.length} figures. Extracting tables...`);
    } catch (error) {
      console.error('PDF processing error:', error);
      setStatusMessage(`Error: ${error.message || 'Failed to process PDF'}`);
      setPdfDoc(null);
      setCurrentPdfName('');
      setPageTextContents([]);
      setExtractedFigures([]);
      setExtractedTables([]);
    } finally {
      setIsProcessing(false);
    }
  }, [renderPage]);

  // Extract tables with performance optimization
  const extractTablesFromDocument = useCallback(async (pageTextContents) => {
    setIsExtractingTables(true);
    const tables = [];

    try {
      const fullText = pageTextContents.map((pageItems, pageNum) => {
        if (!pageItems || pageNum === 0) return '';
        return `\n[Page ${pageNum}]\n${pageItems.map(item => item.str).join(' ')}`;
      }).join('\n');
      
      const tableExtractionPrompt = `Analyze this document text and extract all tables. For each table found:
1. Identify the table number and title.
2. Determine which page it is on.
3. Extract the complete table structure and data, including headers and rows.

Document text is provided below:
${fullText.substring(0, 100000)}

Respond with a JSON array of table objects. Each object should follow this schema:
{
  "id": "table-X",
  "pageNum": <page number>,
  "title": "Table X: The title of the table",
  "headers": ["header1", "header2", ...],
  "rows": [
    ["row1-cell1", "row1-cell2", ...],
    ["row2-cell1", "row2-cell2", ...]
  ],
  "caption": "The full caption of the table if available."
}

If no tables are found in the document, return an empty array [].`;

      const extractedTablesData = await callGemini(tableExtractionPrompt, true);
      
      if(Array.isArray(extractedTablesData)){
        extractedTablesData.forEach((tableData, index) => {
            tables.push({
            ...tableData,
            id: `table-${index + 1}`,
            htmlTable: generateHTMLTable(tableData)
            });
        });
      }
      
    } catch (error) {
      console.error('Error extracting tables:', error);
      // Re-throw to be caught by the caller
      throw error;
    } finally {
      setIsExtractingTables(false);
    }

    return tables;
  }, []);

  const generateHTMLTable = useCallback((tableData) => {
    let html = '<table class="w-full border-collapse text-gray-800">';

    if (tableData.headers && tableData.headers.length > 0) {
      html += '<thead><tr>';
      tableData.headers.forEach(header => {
        html += `<th class="border border-gray-300 bg-gray-100 px-4 py-2 text-left font-semibold">${header}</th>`;
      });
      html += '</tr></thead>';
    }

    html += '<tbody>';
    if (tableData.rows && tableData.rows.length > 0) {
      tableData.rows.forEach((row, rowIndex) => {
        html += `<tr class="${rowIndex % 2 === 0 ? 'bg-white' : 'bg-gray-50'}">`;
        row.forEach(cell => {
          html += `<td class="border border-gray-300 px-4 py-2">${cell}</td>`;
        });
        html += '</tr>';
      });
    }
    html += '</tbody></table>';

    return html;
  }, []);

  // Navigation functions
  const goToPreviousPage = useCallback(() => {
    if (currentPage > 1 && pdfDoc) {
      renderPage(pdfDoc, currentPage - 1);
    }
  }, [currentPage, pdfDoc, renderPage]);

  const goToNextPage = useCallback(() => {
    if (currentPage < totalPages && pdfDoc) {
      renderPage(pdfDoc, currentPage + 1);
    }
  }, [currentPage, totalPages, pdfDoc, renderPage]);

  // Text highlighting functions
  const getPlainTextWithHighlight = useCallback(() => {
    const pageText = pageTextContents[currentPage]?.map(item => item.str).join(' ') || '';

    if (multipleCitations.length > 0) {
      let highlightedTextContent = pageText;
      const currentPageCitations = multipleCitations.filter(cit => cit.pageNum === currentPage);
      
      if (currentPageCitations.length === 0) return pageText;
      
      currentPageCitations.sort((a, b) => b.text.length - a.text.length);
      
      currentPageCitations.forEach((citation) => {
        const escapedText = citation.text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const regex = new RegExp(`(${escapedText})`, 'gi');
        
        highlightedTextContent = highlightedTextContent.replace(regex, (match) => {
          return `<span class="highlight-target" style="background-color: ${citation.color}; color: #000; padding: 2px 4px; border-radius: 4px; font-weight: 600; position: relative;"><span style="position: absolute; top: -10px; left: 0; font-size: 10px; background: ${citation.color}; color: #000; padding: 1px 4px; border-radius: 2px; font-weight: bold;">${citation.index}</span>${match}</span>`;
        });
      });
      
      return highlightedTextContent;
    }

    if (!highlightedText || highlightedPage !== currentPage) {
      return pageText;
    }

    const escapedText = highlightedText.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`(${escapedText})`, 'gi');

    return pageText.split(regex).map((part, i) => {
      if (part.toLowerCase() === highlightedText.toLowerCase()) {
        return `<span key="${i}" class="highlight-target bg-yellow-300/50 text-gray-900 px-1 py-0.5 rounded font-semibold animate-pulse">${part}</span>`;
      }
      return part;
    }).join('');
  }, [pageTextContents, currentPage, multipleCitations, highlightedText, highlightedPage]);

  const clearHighlight = useCallback(() => {
    setHighlightedText('');
    setHighlightedPage(null);
    setMultipleCitations([]);
  }, []);

  const clearAllHighlights = useCallback(() => {
    setHighlightedText('');
    setHighlightedPage(null);
    setMultipleCitations([]);
    setStatusMessage('All highlights cleared');
  }, []);

  const navigateToCitation = useCallback(async (sentence) => {
    if (!sentence) return;

    setMultipleCitations([]);
    setHighlightedText(sentence.text);
    setHighlightedPage(sentence.pageNum);
    setActiveTab('text');

    if (sentence.pageNum !== currentPage) {
      await renderPage(pdfDoc, sentence.pageNum);
    }

    setTimeout(() => {
      scrollToHighlight();
    }, 100);

    setStatusMessage(`Viewing citation source on page ${sentence.pageNum}`);
  }, [currentPage, pdfDoc, renderPage, scrollToHighlight]);

  const highlightAllCitations = useCallback(async () => {
    if (citations.length === 0 || currentDocumentSentences.length === 0) return;

    const citationColors = ['#FFEB3B', '#FF5722', '#2196F3', '#4CAF50', '#FF9800', '#9C27B0', '#00BCD4', '#8BC34A'];
    const citationsToHighlight = citations.map((citationIndex, idx) => {
      const sentence = currentDocumentSentences[citationIndex];
      if (!sentence) return null;
      return {
        ...sentence,
        color: citationColors[idx % citationColors.length],
        index: idx + 1
      };
    }).filter(Boolean);

    setHighlightedText('');
    setMultipleCitations(citationsToHighlight);
    setActiveTab('text');
    setStatusMessage(`Highlighting ${citationsToHighlight.length} citations across the document`);
  }, [citations, currentDocumentSentences]);

  const exportCitations = useCallback(() => {
    if (citations.length === 0 || currentDocumentSentences.length === 0) return;

    let exportText = `PDF Intelligence Hub - Citation Export\n`;
    exportText += `Document: ${currentPdfName}\n`;
    exportText += `Question: ${question}\n`;
    exportText += `Generated: ${new Date().toLocaleString()}\n`;
    exportText += `\n${'='.repeat(50)}\n\n`;

    exportText += `ANSWER:\n${answer}\n\n`;

    exportText += `CITATIONS (${citations.length}):\n`;
    exportText += `${'='.repeat(20)}\n`;

    citations.forEach((citationIndex, idx) => {
      const sentence = currentDocumentSentences[citationIndex];
      if (sentence) {
        exportText += `\n[${idx + 1}] Page ${sentence.pageNum}\n`;
        exportText += `"${sentence.text}"\n`;
        exportText += `${'-'.repeat(30)}\n`;
      }
    });

    if (sourceQuote) {
      exportText += `\nPRIMARY SOURCE QUOTE:\n`;
      exportText += `"${sourceQuote}"\n`;
    }

    const blob = new Blob([exportText], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `citations-${currentPdfName.replace('.pdf', '')}-${Date.now()}.txt`;
    link.click();
    URL.revokeObjectURL(url);

    setStatusMessage('Citations exported successfully!');
  }, [citations, currentDocumentSentences, currentPdfName, question, answer, sourceQuote]);

  const handleSaveCurrentAnswer = useCallback(() => {
    handleSaveToHistory('qa', { question, answer, sourceQuote, citations });
  },[handleSaveToHistory, question, answer, sourceQuote, citations]);

  const handleSaveFigure = useCallback((figure) => {
    const { dataUrl, ...figureMetadata } = figure;
    const thumbnailCanvas = document.createElement('canvas');
    thumbnailCanvas.width = 150;
    thumbnailCanvas.height = (150 / figure.width) * figure.height;
    const ctx = thumbnailCanvas.getContext('2d');
    const img = new window.Image();
    img.src = dataUrl;
    img.onload = () => {
        ctx.drawImage(img, 0, 0, thumbnailCanvas.width, thumbnailCanvas.height);
        const thumbnailUrl = thumbnailCanvas.toDataURL('image/jpeg', 0.7);
        handleSaveToHistory('figure', { ...figureMetadata, thumbnailUrl });
    };
  }, [handleSaveToHistory]);

  const handleSaveTable = useCallback((table) => {
      const { htmlTable, ...tableMetadata } = table;
      handleSaveToHistory('table', tableMetadata);
  }, [handleSaveToHistory]);
  
  const handleSavePage = useCallback(() => {
    const canvas = canvasRef.current;
    if(!canvas) return;

    const thumbnailCanvas = document.createElement('canvas');
    thumbnailCanvas.width = 150;
    thumbnailCanvas.height = (150 / canvas.width) * canvas.height;
    const ctx = thumbnailCanvas.getContext('2d');
    ctx.drawImage(canvas, 0, 0, thumbnailCanvas.width, thumbnailCanvas.height);
    const thumbnailUrl = thumbnailCanvas.toDataURL('image/jpeg', 0.7);
    
    setPageThumbnails(prev => ({...prev, [currentPage]: thumbnailUrl}));

    handleSaveToHistory('page', { pageNum: currentPage });

  },[handleSaveToHistory, currentPage]);

  const handleAnnotationSave = useCallback((itemId, newAnnotations) => {
    setAnnotations(prev => ({...prev, [itemId]: newAnnotations}));
  }, []);
  

  // Page Annotation Handlers
    const getCanvasPosition = (e) => {
        const canvas = annotationCanvasRef.current;
        if (!canvas) return null;
        const rect = canvas.getBoundingClientRect();
        return {
            x: e.clientX - rect.left,
            y: e.clientY - rect.top
        };
    };
  
    const handlePageAnnotationMouseDown = (e) => {
        if (!isAnnotatingPage) return;
        setIsDrawing(true);
        const pos = getCanvasPosition(e);
        lastPos.current = pos;

        setAnnotations(prev => {
            const pageKey = `page_${currentPage}`;
            const currentPageAnns = prev[pageKey] || { drawings: [] };
            return {
                ...prev,
                [pageKey]: {
                    ...currentPageAnns,
                    drawings: [...currentPageAnns.drawings, { tool: annotationTool, color: annotationColor, points: [pos] }]
                }
            };
        });
    };

    const handlePageAnnotationMouseMove = (e) => {
        if (!isAnnotatingPage || !isDrawing) return;
        const pos = getCanvasPosition(e);

        setAnnotations(prev => {
            const pageKey = `page_${currentPage}`;
            const newAnnotations = { ...prev };
            const drawings = newAnnotations[pageKey].drawings;
            drawings[drawings.length - 1].points.push(pos);
            return newAnnotations;
        });

        redrawPageAnnotations(currentPage);
    };

    const handlePageAnnotationMouseUp = () => {
        if (!isAnnotatingPage) return;
        setIsDrawing(false);
        lastPos.current = null;
    };


  return (
    <>
      <style>{`
        @keyframes fadeIn { 
          from { opacity: 0; transform: translateY(10px); } 
          to { opacity: 1; transform: translateY(0); } 
        } 
        .line-clamp-2 { 
          display: -webkit-box; 
          -webkit-line-clamp: 2; 
          -webkit-box-orient: vertical; 
          overflow: hidden; 
        } 
        .line-clamp-3 { 
          display: -webkit-box; 
          -webkit-line-clamp: 3; 
          -webkit-box-orient: vertical; 
          overflow: hidden; 
        }
      `}</style>
      
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-purple-950 to-slate-950 text-white">
        {/* Animated background */}
        <div className="fixed inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-0 -left-4 w-96 h-96 bg-purple-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse"></div>
          <div className="absolute top-0 -right-4 w-96 h-96 bg-indigo-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse" style={{ animationDelay: '2s' }}></div>
          <div className="absolute -bottom-8 left-20 w-96 h-96 bg-pink-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse" style={{ animationDelay: '4s' }}></div>
        </div>

        <div className="relative z-10 p-4">
          <AppHeader onToggleHistory={() => setShowHistoryPanel(s => !s)} />
          <HistoryPanel 
            history={history}
            show={showHistoryPanel}
            onClose={() => setShowHistoryPanel(false)}
            onSelectItem={handleSelectItemFromHistory}
            onClearHistory={() => {
                setHistory([]);
                setAnnotations({});
                setPageThumbnails({});
            }}
            pageThumbnails={pageThumbnails}
          />

          {annotatingItem && (
             <AnnotationViewer 
                item={annotatingItem.data}
                annotations={annotations[ annotatingItem.type === 'figure' ? `figure_${annotatingItem.data.id}` : `table_${annotatingItem.data.id}` ] || { drawings: [], notes: [], highlights: {} }}
                onSave={handleAnnotationSave}
                onClose={() => setAnnotatingItem(null)}
             />
          )}


          <div className="max-w-7xl mx-auto">
            {!pdfDoc ? (
              <UploadSection
                dragActive={dragActive}
                isProcessing={isProcessing}
                pdfJsLoaded={pdfJsLoaded}
                currentPdfName={currentPdfName}
                onDrag={handleDrag}
                onDrop={handleDrop}
                onFileUpload={handleFileUpload}
                fileInputRef={fileInputRef}
              />
            ) : (
              <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
                {/* Left Column: Viewer & Data */}
                <div className="xl:col-span-2 space-y-6">
                  <div className="bg-white/5 backdrop-blur-2xl rounded-3xl shadow-2xl p-6 border border-white/10">
                    <TabInterface 
                      activeTab={activeTab}
                      setActiveTab={setActiveTab}
                      extractedFigures={extractedFigures}
                      extractedTables={extractedTables}
                      highlightedText={highlightedText}
                      onClearHighlight={clearHighlight}
                    />

                    {/* Tab Content */}
                    {activeTab === 'viewer' && (
                      <div>
                        <PDFViewer 
                          canvasRef={canvasRef}
                          annotationCanvasRef={annotationCanvasRef}
                          containerRef={containerRef}
                          isFullscreen={isFullscreen}
                          setIsFullscreen={setIsFullscreen}
                          isAnnotating={isAnnotatingPage}
                          onMouseDown={handlePageAnnotationMouseDown}
                          onMouseMove={handlePageAnnotationMouseMove}
                          onMouseUp={handlePageAnnotationMouseUp}
                        />
                         <div className="mt-4 flex items-center justify-between">
                            <button onClick={() => setIsAnnotatingPage(!isAnnotatingPage)} className={`px-4 py-2 rounded-lg flex items-center gap-2 transition-colors ${isAnnotatingPage ? 'bg-purple-600' : 'bg-white/10'}`}>
                                <Pencil className="w-5 h-5"/>
                                {isAnnotatingPage ? 'Disable' : 'Enable'} Annotation
                            </button>
                            {isAnnotatingPage && (
                                <AnnotationToolbar 
                                    isFigure={true}
                                    tool={annotationTool}
                                    setTool={setAnnotationTool}
                                    color={annotationColor}
                                    setColor={setAnnotationColor}
                                    onErase={() => {
                                        setAnnotations(prev => ({...prev, [`page_${currentPage}`]: {drawings:[], notes:[]}}));
                                        redrawPageAnnotations(currentPage);
                                    }}
                                />
                            )}
                            <button onClick={handleSavePage} className="px-4 py-2 rounded-lg bg-green-600/20 text-green-300 flex items-center gap-2">
                                <Save className="w-5 h-5"/>
                                Save Page
                            </button>
                         </div>
                        <NavigationControls
                          currentPage={currentPage}
                          totalPages={totalPages}
                          onPrevious={goToPreviousPage}
                          onNext={goToNextPage}
                        />
                      </div>
                    )}

                    {activeTab === 'text' && (
                      <div>
                        <NavigationControls
                          currentPage={currentPage}
                          totalPages={totalPages}
                          onPrevious={goToPreviousPage}
                          onNext={goToNextPage}
                        >
                          {multipleCitations.length > 0 && (
                            <div className="px-4 py-2.5 bg-blue-500/20 text-blue-300 rounded-xl border border-blue-500/30 text-sm font-medium">
                              {multipleCitations.length} citations highlighted
                            </div>
                          )}
                          {highlightedText && highlightedPage === currentPage && multipleCitations.length === 0 && (
                            <button
                              onClick={clearHighlight}
                              className="px-4 py-2.5 bg-yellow-500/20 text-yellow-300 rounded-xl hover:bg-yellow-500/30 transition-all flex items-center gap-2 text-sm font-medium"
                            >
                              <X className="w-4 h-4" />
                              Clear Highlight
                            </button>
                          )}
                          {(multipleCitations.length > 0 || (highlightedText && highlightedPage === currentPage)) && (
                            <button
                              onClick={clearAllHighlights}
                              className="px-4 py-2.5 bg-gray-500/20 text-gray-300 rounded-xl hover:bg-gray-500/30 transition-all flex items-center gap-2 text-sm font-medium"
                            >
                              <X className="w-4 h-4" />
                              Clear All
                            </button>
                          )}
                        </NavigationControls>
                        
                        <TextViewer 
                          textViewRef={textViewRef}
                          currentPage={currentPage}
                          getPlainTextWithHighlight={getPlainTextWithHighlight}
                          highlightedText={highlightedText}
                          highlightedPage={highlightedPage}
                          multipleCitations={multipleCitations}
                          onClearHighlight={clearHighlight}
                          onClearAllHighlights={clearAllHighlights}
                        />
                      </div>
                    )}
                    
                    {activeTab === 'figures' && (
                      <div>
                        <div className="mb-6 p-4 bg-purple-600/10 rounded-2xl border border-purple-500/30">
                          <p className="text-purple-300 font-medium flex items-center gap-2">
                            <Camera className="w-5 h-5" />
                            Found {extractedFigures.length} figures in the document
                          </p>
                        </div>
                        
                        <FiguresGrid 
                          figures={extractedFigures}
                          onOpenFigure={(figure) => handleSelectItemFromHistory({type: 'figure', data: figure})}
                          onSaveFigure={handleSaveFigure}
                          annotations={annotations}
                        />
                      </div>
                    )}
                    
                    {activeTab === 'tables' && (
                      <div>
                        <div className="mb-6 p-4 bg-indigo-600/10 rounded-2xl border border-indigo-500/30">
                          <p className="text-indigo-300 font-medium flex items-center gap-2">
                            <Table className="w-5 h-5" />
                            {isExtractingTables ? (
                              <>
                                <Loader2 className="w-4 h-4 animate-spin" />
                                Extracting and transcribing tables...
                              </>
                            ) : (
                              `Found ${extractedTables.length} tables in the document`
                            )}
                          </p>
                        </div>
                        
                        <TablesList 
                          tables={extractedTables}
                          isExtracting={isExtractingTables}
                          onSaveTable={handleSaveTable}
                          onAnnotateTable={(table) => handleSelectItemFromHistory({type: 'table', data: table})}
                        />
                      </div>
                    )}
                  </div>
                </div>

                {/* Right Column: AI Tools */}
                <div className="space-y-6">
                  <div className="bg-white/5 backdrop-blur-2xl rounded-3xl shadow-2xl p-6 border border-white/10 sticky top-8">
                    <h2 className="text-2xl font-bold text-white mb-8 flex items-center gap-3">
                      <div className="p-2 bg-gradient-to-br from-purple-600/20 to-pink-600/20 rounded-xl backdrop-blur-sm">
                        <Brain className="w-6 h-6 text-purple-400" />
                      </div>
                      AI Assistant
                    </h2>
                    
                    {/* AI Thinking Indicator */}
                    {aiThinking && (
                      <div className="mb-6 p-4 bg-purple-600/10 rounded-2xl border border-purple-500/30 animate-pulse">
                        <div className="flex items-center gap-3">
                          <Loader2 className="w-5 h-5 text-purple-400 animate-spin" />
                          <p className="text-purple-300 font-medium">{aiThinking}</p>
                        </div>
                      </div>
                    )}
                    
                    <QASection 
                      question={question}
                      setQuestion={setQuestion}
                      onAskQuestion={handleAskQuestion}
                      isAsking={isAsking}
                      answer={answer}
                      showAnswer={showAnswer}
                      sourceQuote={sourceQuote}
                      citations={citations}
                      currentDocumentSentences={currentDocumentSentences}
                      setActiveTab={setActiveTab}
                      onNavigateToCitation={navigateToCitation}
                      onHighlightAllCitations={highlightAllCitations}
                      onClearAllHighlights={clearAllHighlights}
                      onExportCitations={exportCitations}
                      scrollToHighlight={scrollToHighlight}
                      onSaveToHistory={handleSaveCurrentAnswer}
                    />
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Status Message */}
          <div className="mt-12 text-center">
            <div className="inline-flex items-center gap-3 px-8 py-4 bg-white/5 backdrop-blur-2xl rounded-full shadow-2xl text-gray-300 font-medium border border-white/10 hover:bg-white/10 transition-all duration-300">
              <div className={`w-3 h-3 rounded-full ${isProcessing || isAsking || !pdfJsLoaded || isExtractingTables ? 'bg-gradient-to-r from-purple-400 to-purple-600 animate-pulse' : 'bg-gradient-to-r from-green-400 to-green-600'} shadow-lg`}></div>
              <span>{statusMessage}</span>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default PDFQAApp;
