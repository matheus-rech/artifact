import { useState, useCallback, useRef, useEffect } from 'react';

export const useAnnotations = () => {
  const [annotations, setAnnotations] = useState([]);
  const [activeTool, setActiveTool] = useState('pen');
  const [color, setColor] = useState('#FF0000');
  const [brushSize, setBrushSize] = useState(4);
  const [isDrawing, setIsDrawing] = useState(false);
  const [currentStroke, setCurrentStroke] = useState(null);
  const [history, setHistory] = useState([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const [showColorPicker, setShowColorPicker] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [documentId, setDocumentId] = useState(null);
  const [pageAnnotations, setPageAnnotations] = useState({}); // Store annotations per page

  const lastPoint = useRef(null);
  const canvasRef = useRef(null);
  const annotationCanvasRef = useRef(null);

  // Initialize annotation canvas when PDF canvas is ready
  const initializeAnnotationCanvas = useCallback((pdfCanvas) => {
    if (!pdfCanvas || !annotationCanvasRef.current) return;

    const annotationCanvas = annotationCanvasRef.current;
    const rect = pdfCanvas.getBoundingClientRect();
    
    // Set annotation canvas to match PDF canvas dimensions
    annotationCanvas.width = pdfCanvas.width;
    annotationCanvas.height = pdfCanvas.height;
    annotationCanvas.style.width = `${pdfCanvas.offsetWidth}px`;
    annotationCanvas.style.height = `${pdfCanvas.offsetHeight}px`;
    
    // Position annotation canvas over PDF canvas
    annotationCanvas.style.position = 'absolute';
    annotationCanvas.style.top = '0';
    annotationCanvas.style.left = '0';
    annotationCanvas.style.pointerEvents = activeTool !== 'none' ? 'auto' : 'none';
    
    canvasRef.current = pdfCanvas;
  }, [activeTool]);

  // Save current state to history
  const saveToHistory = useCallback(() => {
    setHistory(prev => {
      const newHistory = prev.slice(0, historyIndex + 1);
      newHistory.push([...annotations]);
      return newHistory.slice(-50); // Keep last 50 states
    });
    setHistoryIndex(prev => Math.min(prev + 1, 49));
  }, [annotations, historyIndex]);

  // Get canvas coordinates from mouse event
  const getCanvasCoordinates = useCallback((event) => {
    if (!annotationCanvasRef.current) return null;

    const canvas = annotationCanvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;

    return {
      x: (event.clientX - rect.left) * scaleX,
      y: (event.clientY - rect.top) * scaleY
    };
  }, []);

  // Start drawing
  const handleMouseDown = useCallback((event) => {
    if (activeTool === 'none') return;

    const point = getCanvasCoordinates(event);
    if (!point) return;

    setIsDrawing(true);
    lastPoint.current = point;

    if (activeTool === 'eraser') {
      // Find and remove annotations at this point
      const eraseRadius = brushSize * 2;
      setAnnotations(prev => prev.filter(annotation => {
        if (annotation.type === 'stroke') {
          return !annotation.points.some(p => 
            Math.sqrt(Math.pow(p.x - point.x, 2) + Math.pow(p.y - point.y, 2)) < eraseRadius
          );
        }
        return true;
      }));
    } else {
      // Start new stroke
      const newStroke = {
        id: Date.now(),
        type: 'stroke',
        tool: activeTool,
        color: color,
        size: brushSize,
        points: [point],
        timestamp: Date.now()
      };
      setCurrentStroke(newStroke);
    }
  }, [activeTool, color, brushSize, getCanvasCoordinates]);

  // Continue drawing
  const handleMouseMove = useCallback((event) => {
    if (!isDrawing || activeTool === 'none') return;

    const point = getCanvasCoordinates(event);
    if (!point || !lastPoint.current) return;

    if (activeTool === 'eraser') {
      // Continue erasing
      const eraseRadius = brushSize * 2;
      setAnnotations(prev => prev.filter(annotation => {
        if (annotation.type === 'stroke') {
          return !annotation.points.some(p => 
            Math.sqrt(Math.pow(p.x - point.x, 2) + Math.pow(p.y - point.y, 2)) < eraseRadius
          );
        }
        return true;
      }));
    } else {
      // Add point to current stroke
      setCurrentStroke(prev => {
        if (!prev) return null;
        return {
          ...prev,
          points: [...prev.points, point]
        };
      });
    }

    lastPoint.current = point;
  }, [isDrawing, activeTool, brushSize, getCanvasCoordinates]);

  // End drawing
  const handleMouseUp = useCallback(() => {
    if (!isDrawing) return;

    setIsDrawing(false);
    lastPoint.current = null;

    if (currentStroke && currentStroke.points.length > 1) {
      setAnnotations(prev => [...prev, currentStroke]);
      saveToHistory();
    }
    
    setCurrentStroke(null);
  }, [isDrawing, currentStroke, saveToHistory]);

  // Render annotations to canvas
  const renderAnnotations = useCallback(() => {
    if (!annotationCanvasRef.current) return;

    const canvas = annotationCanvasRef.current;
    const ctx = canvas.getContext('2d');
    
    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Render all annotations
    const allAnnotations = [...annotations];
    if (currentStroke) {
      allAnnotations.push(currentStroke);
    }

    allAnnotations.forEach(annotation => {
      if (annotation.type === 'stroke' && annotation.points.length > 1) {
        ctx.strokeStyle = annotation.color;
        ctx.lineWidth = annotation.size;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        
        if (annotation.tool === 'highlighter') {
          ctx.globalAlpha = 0.3;
        } else {
          ctx.globalAlpha = 1;
        }

        ctx.beginPath();
        ctx.moveTo(annotation.points[0].x, annotation.points[0].y);
        
        for (let i = 1; i < annotation.points.length; i++) {
          ctx.lineTo(annotation.points[i].x, annotation.points[i].y);
        }
        
        ctx.stroke();
        ctx.globalAlpha = 1;
      }
    });
  }, [annotations, currentStroke]);

  // Re-render when annotations change
  useEffect(() => {
    renderAnnotations();
  }, [renderAnnotations]);

  // Auto-save when annotations change (debounced)
  useEffect(() => {
    if (annotations.length > 0 && documentId && currentPage) {
      const timeoutId = setTimeout(() => {
        autoSaveCurrentPage();
      }, 2000); // Auto-save after 2 seconds of inactivity

      return () => clearTimeout(timeoutId);
    }
  }, [annotations, autoSaveCurrentPage, documentId, currentPage]);

  // Undo last action
  const undo = useCallback(() => {
    if (historyIndex > 0) {
      setHistoryIndex(prev => prev - 1);
      setAnnotations(history[historyIndex - 1] || []);
    }
  }, [history, historyIndex]);

  // Redo last undone action
  const redo = useCallback(() => {
    if (historyIndex < history.length - 1) {
      setHistoryIndex(prev => prev + 1);
      setAnnotations(history[historyIndex + 1] || []);
    }
  }, [history, historyIndex]);

  // Clear all annotations
  const clearAnnotations = useCallback(() => {
    setAnnotations([]);
    setCurrentStroke(null);
    saveToHistory();
  }, [saveToHistory]);

  // Save annotations to localStorage
  const saveAnnotations = useCallback((documentId, pageNum) => {
    const key = `annotations_${documentId}_page_${pageNum}`;
    const data = {
      annotations,
      timestamp: Date.now()
    };
    localStorage.setItem(key, JSON.stringify(data));
  }, [annotations]);

  // Auto-save current page annotations
  const autoSaveCurrentPage = useCallback(() => {
    if (documentId && currentPage) {
      const key = `annotations_${documentId}_page_${currentPage}`;
      const data = {
        annotations: annotations.map(annotation => ({
          ...annotation,
          pageNum: currentPage
        })),
        timestamp: Date.now()
      };
      localStorage.setItem(key, JSON.stringify(data));
      
      // Also update pageAnnotations state
      setPageAnnotations(prev => ({
        ...prev,
        [currentPage]: [...annotations]
      }));
    }
  }, [documentId, currentPage, annotations]);

  // Load annotations from localStorage
  const loadAnnotations = useCallback((docId, pageNum) => {
    setDocumentId(docId);
    setCurrentPage(pageNum);
    
    const key = `annotations_${docId}_page_${pageNum}`;
    const data = localStorage.getItem(key);
    
    if (data) {
      try {
        const parsed = JSON.parse(data);
        const pageAnnotations = parsed.annotations || [];
        setAnnotations(pageAnnotations);
        setHistory([pageAnnotations]);
        setHistoryIndex(0);
      } catch (error) {
        console.error('Failed to load annotations:', error);
        setAnnotations([]);
        setHistory([[]]);
        setHistoryIndex(0);
      }
    } else {
      setAnnotations([]);
      setHistory([[]]);
      setHistoryIndex(0);
    }
  }, []);

  // Change page - auto-save current and load new
  const changePage = useCallback((docId, newPageNum) => {
    // Save current page annotations first
    if (documentId === docId && currentPage !== newPageNum) {
      autoSaveCurrentPage();
    }
    
    // Load new page annotations
    loadAnnotations(docId, newPageNum);
  }, [documentId, currentPage, autoSaveCurrentPage, loadAnnotations]);

  // Export annotations as image overlay
  const exportAnnotations = useCallback(() => {
    if (!annotationCanvasRef.current) return null;
    
    return annotationCanvasRef.current.toDataURL('image/png');
  }, []);

  return {
    // State
    annotations,
    activeTool,
    color,
    brushSize,
    isDrawing,
    showColorPicker,
    annotationCanvasRef,
    currentPage,
    documentId,
    pageAnnotations,
    
    // History
    canUndo: historyIndex > 0,
    canRedo: historyIndex < history.length - 1,
    
    // Actions
    setActiveTool,
    setColor,
    setBrushSize,
    setShowColorPicker,
    handleMouseDown,
    handleMouseMove,
    handleMouseUp,
    initializeAnnotationCanvas,
    undo,
    redo,
    clearAnnotations,
    saveAnnotations,
    loadAnnotations,
    changePage,
    autoSaveCurrentPage,
    exportAnnotations,
    
    // Computed
    hasAnnotations: annotations.length > 0,
    isAnnotating: activeTool !== 'none',
    totalAnnotationsAllPages: Object.values(pageAnnotations).reduce((total, pageAnns) => total + pageAnns.length, 0)
  };
};