import { useState, useCallback, useRef } from 'react';
import { TableExtractor } from '../services/tableExtractor';

export const useTableExtraction = () => {
  const [tables, setTables] = useState([]);
  const [isExtracting, setIsExtracting] = useState(false);
  const [extractionError, setExtractionError] = useState(null);
  const [extractionProgress, setExtractionProgress] = useState(0);

  const extractorRef = useRef(new TableExtractor());

  // Extract tables from document
  const extractTables = useCallback(async (textContent, figures = []) => {
    if (!textContent || !textContent.length) {
      setExtractionError('No text content available for table extraction');
      return;
    }

    setIsExtracting(true);
    setExtractionError(null);
    setExtractionProgress(0);

    try {
      const extractor = extractorRef.current;
      
      // Process pages progressively
      const allTables = [];
      for (let i = 0; i < textContent.length; i++) {
        setExtractionProgress(((i + 1) / textContent.length) * 100);
        
        const pageData = textContent[i];
        const pageTables = await extractor.extractTablesFromPage(pageData, figures);
        allTables.push(...pageTables);
        
        // Update state progressively
        setTables([...allTables]);
      }

      console.log(`Extracted ${allTables.length} tables from document`);
    } catch (error) {
      console.error('Table extraction failed:', error);
      setExtractionError(`Table extraction failed: ${error.message}`);
    } finally {
      setIsExtracting(false);
      setExtractionProgress(100);
    }
  }, []);

  // Get tables for specific page
  const getTablesForPage = useCallback((pageNum) => {
    return tables.filter(table => table.pageNum === pageNum);
  }, [tables]);

  // Export tables in different formats
  const exportTables = useCallback((format = 'json') => {
    const extractor = extractorRef.current;
    extractor.extractedTables = tables;
    return extractor.exportTables(format);
  }, [tables]);

  // Convert single table to CSV
  const tableToCSV = useCallback((table) => {
    const extractor = extractorRef.current;
    return extractor.tableToCSV(table);
  }, []);

  // Convert single table to HTML
  const tableToHTML = useCallback((table) => {
    const extractor = extractorRef.current;
    return extractor.tableToHTML(table);
  }, []);

  // Download table as file
  const downloadTable = useCallback((table, format = 'csv') => {
    let content = '';
    let filename = '';
    let mimeType = '';

    switch (format.toLowerCase()) {
      case 'csv':
        content = tableToCSV(table);
        filename = `${table.title.replace(/[^a-zA-Z0-9]/g, '_')}.csv`;
        mimeType = 'text/csv';
        break;
      
      case 'html':
        content = tableToHTML(table);
        filename = `${table.title.replace(/[^a-zA-Z0-9]/g, '_')}.html`;
        mimeType = 'text/html';
        break;
      
      case 'json':
        content = JSON.stringify(table, null, 2);
        filename = `${table.title.replace(/[^a-zA-Z0-9]/g, '_')}.json`;
        mimeType = 'application/json';
        break;
      
      default:
        throw new Error(`Unsupported format: ${format}`);
    }

    // Create and download file
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, [tableToCSV, tableToHTML]);

  // Download all tables as ZIP (simplified - individual files)
  const downloadAllTables = useCallback((format = 'csv') => {
    tables.forEach((table, index) => {
      setTimeout(() => {
        downloadTable(table, format);
      }, index * 100); // Stagger downloads
    });
  }, [tables, downloadTable]);

  // Clear all extracted tables
  const clearTables = useCallback(() => {
    setTables([]);
    setExtractionError(null);
    setExtractionProgress(0);
  }, []);

  // Retry extraction for failed attempts
  const retryExtraction = useCallback((textContent, figures) => {
    clearTables();
    extractTables(textContent, figures);
  }, [extractTables, clearTables]);

  return {
    // State
    tables,
    isExtracting,
    extractionError,
    extractionProgress,
    
    // Actions
    extractTables,
    clearTables,
    retryExtraction,
    
    // Utilities
    getTablesForPage,
    exportTables,
    tableToCSV,
    tableToHTML,
    downloadTable,
    downloadAllTables,
    
    // Computed
    tableCount: tables.length,
    hasError: !!extractionError,
    isComplete: !isExtracting && extractionProgress === 100,
    hasTables: tables.length > 0
  };
};