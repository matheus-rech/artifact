import React, { useEffect, useRef, memo, useState, useCallback } from 'react';
import { Maximize2, Minimize2, ZoomIn, ZoomOut, RotateCw, Download, Edit3 } from 'lucide-react';
import AnnotationToolbar from '../annotations/AnnotationToolbar';
import CitationHighlight from './CitationHighlight';
import SearchHighlight from '../search/SearchHighlight';
import { useAnnotations } from '../../hooks/useAnnotations';

const PDFViewer = memo(({ 
  pdfDoc, 
  currentPage, 
  containerRef,
  isFullscreen = false,
  setIsFullscreen,
  scale = 1.5,
  onScaleChange,
  rotation = 0,
  onRotationChange,
  documentId = null,
  citations = [],
  textContent = [],
  onCitationClick,
  searchResults = [],
  currentSearchIndex = -1,
  onSearchHighlightClick,
  onCanvasReady
}) => {
  const canvasRef = useRef(null);
  const renderTaskRef = useRef(null);
  const [isRendering, setIsRendering] = useState(false);
  const [renderError, setRenderError] = useState(null);
  const [showAnnotations, setShowAnnotations] = useState(false);
  
  // Annotation system
  const annotations = useAnnotations();

  // Render page with current settings
  const renderPage = useCallback(async () => {
    if (!pdfDoc || !canvasRef.current) return;

    setIsRendering(true);
    setRenderError(null);

    try {
      // Cancel previous render task if it exists
      if (renderTaskRef.current) {
        renderTaskRef.current.cancel();
      }

      const page = await pdfDoc.getPage(currentPage);
      const canvas = canvasRef.current;
      const context = canvas.getContext('2d');
      
      // Calculate viewport with rotation
      const baseViewport = page.getViewport({ scale: 1, rotation });
      
      // Calculate scale to fit container if needed
      const container = containerRef?.current;
      let effectiveScale = scale;
      
      if (container && scale === 'fit') {
        const containerWidth = container.offsetWidth - 40;
        const containerHeight = container.offsetHeight - 200; // Account for controls
        const widthScale = containerWidth / baseViewport.width;
        const heightScale = containerHeight / baseViewport.height;
        effectiveScale = Math.min(widthScale, heightScale, 2);
      }
      
      const viewport = page.getViewport({ scale: effectiveScale, rotation });

      // Set canvas dimensions
      canvas.width = viewport.width;
      canvas.height = viewport.height;
      canvas.style.width = `${viewport.width}px`;
      canvas.style.height = `${viewport.height}px`;

      // Clear canvas
      context.clearRect(0, 0, canvas.width, canvas.height);

      const renderContext = {
        canvasContext: context,
        viewport: viewport,
        enableWebGL: true,
        renderInteractiveForms: true
      };

      renderTaskRef.current = page.render(renderContext);
      await renderTaskRef.current.promise;
      renderTaskRef.current = null;
      
      // Initialize annotation canvas after PDF renders
      if (showAnnotations) {
        setTimeout(() => {
          annotations.initializeAnnotationCanvas(canvas);
        }, 100);
      }
      
      // Notify parent of canvas availability
      if (onCanvasReady && canvas) {
        onCanvasReady(canvas, annotations.annotationCanvasRef.current, {
          pageAnnotations: annotations.pageAnnotations,
          totalAnnotations: annotations.totalAnnotationsAllPages,
          currentPageAnnotations: annotations.annotations.length
        });
      }
    } catch (error) {
      if (error.name !== 'RenderingCancelledException') {
        console.error('Error rendering PDF page:', error);
        setRenderError('Failed to render page');
      }
    } finally {
      setIsRendering(false);
    }
  }, [pdfDoc, currentPage, containerRef, scale, rotation, showAnnotations, annotations]);

  // Load annotations when page changes
  useEffect(() => {
    if (documentId && currentPage && showAnnotations) {
      annotations.changePage(documentId, currentPage);
    }
  }, [documentId, currentPage, showAnnotations, annotations]);

  // Re-render when dependencies change
  useEffect(() => {
    renderPage();

    return () => {
      if (renderTaskRef.current) {
        renderTaskRef.current.cancel();
      }
    };
  }, [renderPage]);

  // Handle fullscreen toggle
  const handleFullscreenToggle = useCallback(() => {
    if (!containerRef?.current) return;

    if (!isFullscreen) {
      // Enter fullscreen
      if (containerRef.current.requestFullscreen) {
        containerRef.current.requestFullscreen();
      } else if (containerRef.current.webkitRequestFullscreen) {
        containerRef.current.webkitRequestFullscreen();
      } else if (containerRef.current.msRequestFullscreen) {
        containerRef.current.msRequestFullscreen();
      }
    } else {
      // Exit fullscreen
      if (document.exitFullscreen) {
        document.exitFullscreen();
      } else if (document.webkitExitFullscreen) {
        document.webkitExitFullscreen();
      } else if (document.msExitFullscreen) {
        document.msExitFullscreen();
      }
    }
    
    setIsFullscreen && setIsFullscreen(!isFullscreen);
  }, [isFullscreen, setIsFullscreen, containerRef]);

  // Handle zoom controls
  const handleZoomIn = useCallback(() => {
    const newScale = typeof scale === 'number' ? Math.min(scale * 1.2, 5) : 1.5;
    onScaleChange && onScaleChange(newScale);
  }, [scale, onScaleChange]);

  const handleZoomOut = useCallback(() => {
    const newScale = typeof scale === 'number' ? Math.max(scale / 1.2, 0.5) : 1.5;
    onScaleChange && onScaleChange(newScale);
  }, [scale, onScaleChange]);

  const handleFitToPage = useCallback(() => {
    onScaleChange && onScaleChange('fit');
  }, [onScaleChange]);

  const handleRotate = useCallback(() => {
    const newRotation = (rotation + 90) % 360;
    onRotationChange && onRotationChange(newRotation);
  }, [rotation, onRotationChange]);

  // Toggle annotation mode
  const handleToggleAnnotations = useCallback(() => {
    setShowAnnotations(prev => !prev);
    if (!showAnnotations) {
      // Enable annotations
      setTimeout(() => {
        if (canvasRef.current) {
          annotations.initializeAnnotationCanvas(canvasRef.current);
        }
      }, 100);
    }
  }, [showAnnotations, annotations]);

  // Save annotations
  const handleSaveAnnotations = useCallback(() => {
    if (documentId && currentPage) {
      annotations.saveAnnotations(documentId, currentPage);
    }
  }, [documentId, currentPage, annotations]);

  // Download current page as image
  const handleDownloadPage = useCallback(() => {
    if (!canvasRef.current) return;
    
    canvasRef.current.toBlob((blob) => {
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `page-${currentPage}.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    });
  }, [currentPage]);

  return (
    <div className="relative h-full flex flex-col">
      {/* Control Bar */}
      <div className="absolute top-4 right-4 z-10 flex items-center gap-2 glass-panel p-2">
        {/* Zoom Controls */}
        <button
          onClick={handleZoomOut}
          className="p-2 text-white hover:bg-white/20 rounded-lg transition-colors"
          title="Zoom Out"
        >
          <ZoomOut className="w-4 h-4" />
        </button>
        
        <button
          onClick={handleFitToPage}
          className="px-3 py-1 text-xs text-white hover:bg-white/20 rounded-lg transition-colors"
          title="Fit to Page"
        >
          {scale === 'fit' ? 'Fit' : `${Math.round((typeof scale === 'number' ? scale : 1.5) * 100)}%`}
        </button>
        
        <button
          onClick={handleZoomIn}
          className="p-2 text-white hover:bg-white/20 rounded-lg transition-colors"
          title="Zoom In"
        >
          <ZoomIn className="w-4 h-4" />
        </button>

        <div className="w-px h-6 bg-white/20" />

        {/* Other Controls */}
        <button
          onClick={handleRotate}
          className="p-2 text-white hover:bg-white/20 rounded-lg transition-colors"
          title="Rotate"
        >
          <RotateCw className="w-4 h-4" />
        </button>
        
        <button
          onClick={handleDownloadPage}
          className="p-2 text-white hover:bg-white/20 rounded-lg transition-colors"
          title="Download Page"
        >
          <Download className="w-4 h-4" />
        </button>

        <div className="w-px h-6 bg-white/20" />

        {/* Annotation Toggle */}
        <button
          onClick={handleToggleAnnotations}
          className={`
            p-2 rounded-lg transition-colors
            ${showAnnotations 
              ? 'bg-blue-600 text-white' 
              : 'text-white hover:bg-white/20'
            }
          `}
          title={showAnnotations ? "Exit Annotation Mode" : "Enter Annotation Mode"}
        >
          <Edit3 className="w-4 h-4" />
        </button>

        <button
          onClick={handleFullscreenToggle}
          className="p-2 text-white hover:bg-white/20 rounded-lg transition-colors"
          title={isFullscreen ? "Exit Fullscreen" : "Enter Fullscreen"}
        >
          {isFullscreen ? (
            <Minimize2 className="w-4 h-4" />
          ) : (
            <Maximize2 className="w-4 h-4" />
          )}
        </button>
      </div>

      {/* Annotation Toolbar */}
      {showAnnotations && (
        <div className="absolute left-4 top-20 z-20">
          <AnnotationToolbar
            activeTool={annotations.activeTool}
            onToolChange={annotations.setActiveTool}
            color={annotations.color}
            onColorChange={annotations.setColor}
            brushSize={annotations.brushSize}
            onBrushSizeChange={annotations.setBrushSize}
            canUndo={annotations.canUndo}
            canRedo={annotations.canRedo}
            onUndo={annotations.undo}
            onRedo={annotations.redo}
            onSave={handleSaveAnnotations}
            onClear={annotations.clearAnnotations}
            isEnabled={showAnnotations}
            showColorPicker={annotations.showColorPicker}
            onToggleColorPicker={() => annotations.setShowColorPicker(!annotations.showColorPicker)}
          />
        </div>
      )}

      {/* PDF Canvas Container */}
      <div className="flex-1 flex items-center justify-center overflow-auto p-4">
        {renderError ? (
          <div className="text-red-400 text-center">
            <p>{renderError}</p>
            <button onClick={renderPage} className="mt-2 text-sm underline">
              Try Again
            </button>
          </div>
        ) : (
          <div className="relative">
            {isRendering && (
              <div className="absolute inset-0 flex items-center justify-center bg-black/50 rounded-lg">
                <div className="w-8 h-8 border-2 border-white border-t-transparent rounded-full animate-spin" />
              </div>
            )}
            
            <canvas
              ref={canvasRef}
              className="pdf-canvas cursor-default"
            />
            
            {/* Search Highlights */}
            <SearchHighlight
              searchResults={searchResults}
              currentPage={currentPage}
              currentResultIndex={currentSearchIndex}
              pdfCanvas={canvasRef.current}
              onHighlightClick={onSearchHighlightClick}
            />
            
            {/* Citation Highlights */}
            <CitationHighlight
              citations={citations}
              currentPage={currentPage}
              pdfCanvas={canvasRef.current}
              textContent={textContent}
              onHighlightClick={onCitationClick}
            />
            
            {/* Annotation Canvas Overlay */}
            {showAnnotations && (
              <canvas
                ref={annotations.annotationCanvasRef}
                className={`absolute top-0 left-0 ${
                  annotations.isAnnotating ? 'cursor-crosshair' : 'cursor-default'
                }`}
                style={{ pointerEvents: showAnnotations ? 'auto' : 'none' }}
                onMouseDown={annotations.handleMouseDown}
                onMouseMove={annotations.handleMouseMove}
                onMouseUp={annotations.handleMouseUp}
              />
            )}
          </div>
        )}
      </div>
    </div>
  );
});

PDFViewer.displayName = 'PDFViewer';

export default PDFViewer;