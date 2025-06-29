// Custom hook for PDF document management
import { useState, useCallback, useRef, useEffect } from 'react';
import { 
  loadPDFFromFile, 
  extractTextFromPDF, 
  extractFiguresFromPage,
  renderPageToCanvas,
  createPageThumbnail 
} from '../services/pdfProcessor.js';

export const usePDF = () => {
  const [pdfDocument, setPdfDocument] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [textContent, setTextContent] = useState([]);
  const [figures, setFigures] = useState([]);
  const [thumbnails, setThumbnails] = useState({});
  const [isProcessing, setIsProcessing] = useState(false);
  
  const canvasRef = useRef(null);
  const processedPages = useRef(new Set());

  // Load PDF from file
  const loadPDF = useCallback(async (file) => {
    setIsLoading(true);
    setError(null);
    
    try {
      const doc = await loadPDFFromFile(file);
      setPdfDocument(doc);
      setTotalPages(doc.numPages);
      setCurrentPage(1);
      
      return doc;
    } catch (err) {
      setError(`Failed to load PDF: ${err.message}`);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Effect to process document when it's loaded
  useEffect(() => {
    if (pdfDocument && totalPages > 0) {
      processDocument(pdfDocument);
    }
  }, [pdfDocument, totalPages]);

  // Process document in background
  const processDocument = useCallback(async (doc) => {
    setIsProcessing(true);
    
    try {
      // Extract text from all pages
      const text = await extractTextFromPDF(doc);
      setTextContent(text);
      
      // Generate thumbnails for all pages
      const thumbs = {};
      for (let pageNum = 1; pageNum <= Math.min(doc.numPages, 10); pageNum++) {
        try {
          const page = await doc.getPage(pageNum);
          const thumbnail = await createPageThumbnail(page);
          thumbs[pageNum] = thumbnail;
        } catch (err) {
          console.warn(`Failed to create thumbnail for page ${pageNum}:`, err);
        }
      }
      setThumbnails(thumbs);
      
      // Extract figures from first few pages
      const allFigures = [];
      for (let pageNum = 1; pageNum <= Math.min(doc.numPages, 5); pageNum++) {
        try {
          const page = await doc.getPage(pageNum);
          const pageFigures = await extractFiguresFromPage(page, pageNum);
          allFigures.push(...pageFigures);
        } catch (err) {
          console.warn(`Failed to extract figures from page ${pageNum}:`, err);
        }
      }
      setFigures(allFigures);
      
    } catch (err) {
      console.error('Background processing failed:', err);
    } finally {
      setIsProcessing(false);
    }
  }, []);

  // Render current page to canvas
  const renderCurrentPage = useCallback(async (scale = 1.5) => {
    if (!pdfDocument || !canvasRef.current) return;
    
    try {
      const page = await pdfDocument.getPage(currentPage);
      await renderPageToCanvas(page, canvasRef.current, scale);
      processedPages.current.add(currentPage);
    } catch (err) {
      setError(`Failed to render page ${currentPage}: ${err.message}`);
    }
  }, [pdfDocument, currentPage]);

  // Navigation functions
  const goToPage = useCallback((pageNum) => {
    if (pageNum >= 1 && pageNum <= totalPages) {
      setCurrentPage(pageNum);
    }
  }, [totalPages]);

  const goToNextPage = useCallback(() => {
    goToPage(currentPage + 1);
  }, [currentPage, goToPage]);

  const goToPreviousPage = useCallback(() => {
    goToPage(currentPage - 1);
  }, [currentPage, goToPage]);

  // Get text content for specific page
  const getPageText = useCallback((pageNum) => {
    const pageData = textContent.find(page => page.pageNum === pageNum);
    return pageData ? pageData.text : '';
  }, [textContent]);

  // Get all text content as single string
  const getAllText = useCallback(() => {
    return textContent.map(page => page.text).join('\n\n');
  }, [textContent]);

  // Search text across document
  const searchText = useCallback((searchTerm) => {
    if (!searchTerm) return [];
    
    const results = [];
    textContent.forEach(page => {
      const regex = new RegExp(searchTerm, 'gi');
      const matches = [...page.text.matchAll(regex)];
      
      matches.forEach(match => {
        const start = Math.max(0, match.index - 100);
        const end = Math.min(page.text.length, match.index + match[0].length + 100);
        const context = page.text.substring(start, end);
        
        results.push({
          pageNum: page.pageNum,
          match: match[0],
          context,
          index: match.index
        });
      });
    });
    
    return results;
  }, [textContent]);

  // Reset all state
  const resetPDF = useCallback(() => {
    setPdfDocument(null);
    setCurrentPage(1);
    setTotalPages(0);
    setTextContent([]);
    setFigures([]);
    setThumbnails({});
    setError(null);
    setIsProcessing(false);
    processedPages.current.clear();
  }, []);

  return {
    // State
    pdfDocument,
    currentPage,
    totalPages,
    isLoading,
    isProcessing,
    error,
    textContent,
    figures,
    thumbnails,
    canvasRef,
    
    // Actions
    loadPDF,
    renderCurrentPage,
    goToPage,
    goToNextPage,
    goToPreviousPage,
    getPageText,
    getAllText,
    searchText,
    resetPDF,
    
    // Computed
    hasNextPage: currentPage < totalPages,
    hasPreviousPage: currentPage > 1,
    progress: totalPages > 0 ? (currentPage / totalPages) * 100 : 0
  };
};