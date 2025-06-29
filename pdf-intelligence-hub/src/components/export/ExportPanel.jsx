import React, { memo, useState } from 'react';
import { 
  Download, 
  FileText, 
  Image, 
  Code, 
  FileSpreadsheet,
  Package,
  Settings,
  X
} from 'lucide-react';
import { ExportService } from '../../services/exportService';

const ExportPanel = memo(({ 
  isOpen,
  onClose,
  sessionData = {},
  pdfCanvas = null,
  annotationCanvas = null,
  currentPage = 1,
  documentName = 'document'
}) => {
  const [exportService] = useState(() => new ExportService());
  const [isExporting, setIsExporting] = useState(false);
  const [exportStatus, setExportStatus] = useState('');

  const {
    annotations = [],
    qaPairs = [],
    searchResults = [],
    tables = []
  } = sessionData;

  const handleExport = async (exportType, format = null) => {
    setIsExporting(true);
    setExportStatus(`Exporting ${exportType}...`);

    try {
      let success = false;
      const timestamp = new Date().toISOString().slice(0, 10);
      const baseFilename = `${documentName.replace(/\.[^/.]+$/, '')}_${timestamp}`;

      switch (exportType) {
        case 'page-image':
          success = exportService.exportPageAsImage(
            pdfCanvas,
            annotationCanvas,
            `${baseFilename}_page_${currentPage}`,
            format || 'png'
          );
          break;

        case 'annotations':
          success = exportService.exportAnnotationsData(
            annotations,
            documentName,
            `${baseFilename}_annotations`
          );
          break;

        case 'qa-session':
          success = exportService.exportQASession(
            qaPairs,
            documentName,
            `${baseFilename}_qa_session`
          );
          break;

        case 'search-results':
          if (searchResults.length > 0) {
            const searchTerm = 'All Results'; // Would need to pass actual search term
            success = exportService.exportSearchResults(
              searchResults,
              searchTerm,
              `${baseFilename}_search_results`
            );
          }
          break;

        case 'complete-session':
          success = exportService.exportCompleteSession(
            sessionData,
            `${baseFilename}_complete_session`
          );
          break;

        case 'html-report':
          success = exportService.generateHTMLReport(
            sessionData,
            `${baseFilename}_report`
          );
          break;

        default:
          throw new Error(`Unknown export type: ${exportType}`);
      }

      if (success) {
        setExportStatus('Export completed successfully!');
        setTimeout(() => setExportStatus(''), 3000);
      } else {
        setExportStatus('Export failed - no content available');
      }
    } catch (error) {
      console.error('Export failed:', error);
      setExportStatus(`Export failed: ${error.message}`);
    } finally {
      setIsExporting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="glass-panel p-6 w-full max-w-2xl max-h-[80vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-white">Export Session Data</h2>
          <button
            onClick={onClose}
            className="p-1 text-gray-400 hover:text-white rounded"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Status */}
        {exportStatus && (
          <div className={`
            mb-4 p-3 rounded-lg text-center
            ${exportStatus.includes('failed') 
              ? 'bg-red-500/20 text-red-300 border border-red-500/30' 
              : exportStatus.includes('completed')
                ? 'bg-green-500/20 text-green-300 border border-green-500/30'
                : 'bg-blue-500/20 text-blue-300 border border-blue-500/30'
            }
          `}>
            {isExporting && (
              <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin inline-block mr-2" />
            )}
            {exportStatus}
          </div>
        )}

        {/* Export Options */}
        <div className="space-y-6">
          {/* Current Page Export */}
          <div className="border border-white/20 rounded-lg p-4">
            <h3 className="text-lg font-semibold text-white mb-3 flex items-center gap-2">
              <Image className="w-5 h-5" />
              Current Page
            </h3>
            <p className="text-gray-400 text-sm mb-3">
              Export the current page as an image with annotations
            </p>
            <div className="flex gap-2">
              <button
                onClick={() => handleExport('page-image', 'png')}
                disabled={isExporting || !pdfCanvas}
                className="glass-button text-sm"
              >
                PNG Image
              </button>
              <button
                onClick={() => handleExport('page-image', 'jpg')}
                disabled={isExporting || !pdfCanvas}
                className="glass-button text-sm"
              >
                JPG Image
              </button>
            </div>
          </div>

          {/* Annotations Export */}
          {annotations.length > 0 && (
            <div className="border border-white/20 rounded-lg p-4">
              <h3 className="text-lg font-semibold text-white mb-3 flex items-center gap-2">
                <Settings className="w-5 h-5" />
                Annotations ({annotations.length})
              </h3>
              <p className="text-gray-400 text-sm mb-3">
                Export all annotation data for reimporting later
              </p>
              <button
                onClick={() => handleExport('annotations')}
                disabled={isExporting}
                className="glass-button text-sm"
              >
                <Download className="w-4 h-4 mr-1" />
                Export as JSON
              </button>
            </div>
          )}

          {/* Q&A Session Export */}
          {qaPairs.length > 0 && (
            <div className="border border-white/20 rounded-lg p-4">
              <h3 className="text-lg font-semibold text-white mb-3 flex items-center gap-2">
                <FileText className="w-5 h-5" />
                Q&A Session ({qaPairs.length} questions)
              </h3>
              <p className="text-gray-400 text-sm mb-3">
                Export all questions, answers, and citations
              </p>
              <button
                onClick={() => handleExport('qa-session')}
                disabled={isExporting}
                className="glass-button text-sm"
              >
                <FileText className="w-4 h-4 mr-1" />
                Export as Text
              </button>
            </div>
          )}

          {/* Search Results Export */}
          {searchResults.length > 0 && (
            <div className="border border-white/20 rounded-lg p-4">
              <h3 className="text-lg font-semibold text-white mb-3 flex items-center gap-2">
                <FileSpreadsheet className="w-5 h-5" />
                Search Results ({searchResults.length} results)
              </h3>
              <p className="text-gray-400 text-sm mb-3">
                Export all search results with context
              </p>
              <button
                onClick={() => handleExport('search-results')}
                disabled={isExporting}
                className="glass-button text-sm"
              >
                <FileSpreadsheet className="w-4 h-4 mr-1" />
                Export as Text
              </button>
            </div>
          )}

          {/* Complete Session Export */}
          <div className="border border-white/20 rounded-lg p-4">
            <h3 className="text-lg font-semibold text-white mb-3 flex items-center gap-2">
              <Package className="w-5 h-5" />
              Complete Session
            </h3>
            <p className="text-gray-400 text-sm mb-3">
              Export everything in one comprehensive file
            </p>
            <div className="flex gap-2">
              <button
                onClick={() => handleExport('complete-session')}
                disabled={isExporting}
                className="glass-button text-sm"
              >
                <Package className="w-4 h-4 mr-1" />
                JSON Data
              </button>
              <button
                onClick={() => handleExport('html-report')}
                disabled={isExporting}
                className="glass-button text-sm"
              >
                <Code className="w-4 h-4 mr-1" />
                HTML Report
              </button>
            </div>
          </div>

          {/* Statistics Summary */}
          <div className="bg-white/5 rounded-lg p-4">
            <h4 className="font-medium text-white mb-3">Session Summary</h4>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div className="text-gray-300">
                <span className="text-gray-500">Annotations:</span> {annotations.length}
              </div>
              <div className="text-gray-300">
                <span className="text-gray-500">Q&A Pairs:</span> {qaPairs.length}
              </div>
              <div className="text-gray-300">
                <span className="text-gray-500">Search Results:</span> {searchResults.length}
              </div>
              <div className="text-gray-300">
                <span className="text-gray-500">Tables:</span> {tables.length}
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-6 pt-4 border-t border-white/20 text-center">
          <p className="text-xs text-gray-500">
            All exports are saved to your default downloads folder
          </p>
        </div>
      </div>
    </div>
  );
});

ExportPanel.displayName = 'ExportPanel';

export default ExportPanel;