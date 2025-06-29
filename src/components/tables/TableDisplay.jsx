import React, { memo } from 'react';
import { Download, FileText, Code, Table as TableIcon, RefreshCw } from 'lucide-react';

const TableDisplay = memo(({ 
  tables = [],
  isExtracting = false,
  extractionProgress = 0,
  extractionError = null,
  onExtractTables,
  onDownloadTable,
  onDownloadAllTables,
  onRetryExtraction,
  textContent = []
}) => {
  if (isExtracting) {
    return (
      <div className="h-full glass-panel p-4 flex flex-col items-center justify-center">
        <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mb-4" />
        <h3 className="text-lg font-semibold text-white mb-2">Extracting Tables</h3>
        <p className="text-gray-400 text-center mb-4">
          Using AI to identify and structure tables in your document...
        </p>
        <div className="w-full max-w-xs">
          <div className="flex justify-between text-sm text-gray-400 mb-1">
            <span>Progress</span>
            <span>{Math.round(extractionProgress)}%</span>
          </div>
          <div className="w-full bg-gray-700 rounded-full h-2">
            <div 
              className="bg-blue-600 h-2 rounded-full transition-all duration-300"
              style={{ width: `${extractionProgress}%` }}
            />
          </div>
        </div>
      </div>
    );
  }

  if (extractionError) {
    return (
      <div className="h-full glass-panel p-4 flex flex-col items-center justify-center">
        <div className="text-red-400 text-center mb-4">
          <TableIcon className="w-16 h-16 mx-auto mb-4 opacity-50" />
          <h3 className="text-lg font-semibold mb-2">Extraction Failed</h3>
          <p className="text-sm">{extractionError}</p>
        </div>
        <button
          onClick={() => onRetryExtraction(textContent)}
          className="glass-button flex items-center gap-2"
        >
          <RefreshCw className="w-4 h-4" />
          Retry Extraction
        </button>
      </div>
    );
  }

  if (!tables.length) {
    return (
      <div className="h-full glass-panel p-4 flex flex-col">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-white">Tables</h3>
          <button
            onClick={() => onExtractTables(textContent)}
            disabled={!textContent.length}
            className="glass-button text-sm"
          >
            Extract Tables
          </button>
        </div>
        
        <div className="flex-1 flex flex-col items-center justify-center text-center">
          <TableIcon className="w-16 h-16 text-gray-500 mb-4 opacity-50" />
          <p className="text-gray-400 mb-2">No tables found</p>
          <p className="text-sm text-gray-500">
            Click "Extract Tables" to analyze the document for table content
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full glass-panel p-4 flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-white">
          Tables ({tables.length})
        </h3>
        <div className="flex items-center gap-2">
          <button
            onClick={() => onDownloadAllTables('csv')}
            className="glass-button text-sm flex items-center gap-1"
            title="Download all tables as CSV"
          >
            <Download className="w-3 h-3" />
            CSV
          </button>
          <button
            onClick={() => onExtractTables(textContent)}
            className="glass-button text-sm"
            title="Re-extract tables"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Tables List */}
      <div className="flex-1 overflow-y-auto space-y-4 custom-scrollbar">
        {tables.map((table) => (
          <div key={table.id} className="bg-white/5 rounded-lg p-4 border border-white/10">
            {/* Table Header */}
            <div className="flex items-start justify-between mb-3">
              <div>
                <h4 className="font-medium text-white mb-1">{table.title}</h4>
                <div className="flex items-center gap-4 text-xs text-gray-400">
                  <span>Page {table.pageNum}</span>
                  <span>{table.rows.length} rows</span>
                  <span>{table.headers.length} columns</span>
                  {table.confidence && (
                    <span className={`
                      px-2 py-0.5 rounded
                      ${table.confidence > 0.8 
                        ? 'bg-green-500/20 text-green-400' 
                        : table.confidence > 0.6 
                          ? 'bg-yellow-500/20 text-yellow-400'
                          : 'bg-red-500/20 text-red-400'
                      }
                    `}>
                      {Math.round(table.confidence * 100)}% confidence
                    </span>
                  )}
                </div>
              </div>
              
              <div className="flex items-center gap-1">
                <button
                  onClick={() => onDownloadTable(table, 'csv')}
                  className="p-1 text-gray-400 hover:text-white rounded"
                  title="Download as CSV"
                >
                  <FileText className="w-4 h-4" />
                </button>
                <button
                  onClick={() => onDownloadTable(table, 'html')}
                  className="p-1 text-gray-400 hover:text-white rounded"
                  title="Download as HTML"
                >
                  <Code className="w-4 h-4" />
                </button>
                <button
                  onClick={() => onDownloadTable(table, 'json')}
                  className="p-1 text-gray-400 hover:text-white rounded"
                  title="Download as JSON"
                >
                  <Download className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Table Content */}
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-white/20">
                    {table.headers.map((header, index) => (
                      <th 
                        key={index}
                        className="text-left py-2 px-3 font-medium text-gray-300"
                      >
                        {header}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {table.rows.slice(0, 5).map((row, rowIndex) => (
                    <tr 
                      key={rowIndex}
                      className="border-b border-white/10 hover:bg-white/5"
                    >
                      {row.map((cell, cellIndex) => (
                        <td 
                          key={cellIndex}
                          className="py-2 px-3 text-gray-400"
                        >
                          {cell}
                        </td>
                      ))}
                    </tr>
                  ))}
                  {table.rows.length > 5 && (
                    <tr>
                      <td 
                        colSpan={table.headers.length}
                        className="py-2 px-3 text-center text-gray-500 italic"
                      >
                        ... and {table.rows.length - 5} more rows
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Table Metadata */}
            {table.location && (
              <div className="mt-3 pt-3 border-t border-white/10">
                <p className="text-xs text-gray-500">
                  Location: {table.location}
                </p>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
});

TableDisplay.displayName = 'TableDisplay';

export default TableDisplay;