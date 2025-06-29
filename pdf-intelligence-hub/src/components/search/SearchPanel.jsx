import React, { memo, useState, useCallback } from 'react';
import { Search, X, ChevronUp, ChevronDown } from 'lucide-react';

const SearchPanel = memo(({ 
  onSearch,
  searchResults = [],
  currentResultIndex = -1,
  onResultClick,
  onNextResult,
  onPreviousResult,
  onClose,
  isSearching = false
}) => {
  const [searchTerm, setSearchTerm] = useState('');

  const handleSearch = useCallback((e) => {
    e.preventDefault();
    if (searchTerm.trim()) {
      onSearch(searchTerm.trim());
    }
  }, [searchTerm, onSearch]);

  const handleClear = useCallback(() => {
    setSearchTerm('');
    onSearch('');
  }, [onSearch]);

  return (
    <div className="glass-panel p-4 w-80">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-white">Search Document</h3>
        <button
          onClick={onClose}
          className="p-1 text-gray-400 hover:text-white rounded"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Search Input */}
      <form onSubmit={handleSearch} className="mb-4">
        <div className="relative">
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Enter search term..."
            className="w-full px-4 py-2 pr-10 bg-white/10 border border-white/20 rounded-lg 
                     text-white placeholder-gray-400 focus:outline-none focus:ring-2 
                     focus:ring-blue-500 focus:border-transparent"
          />
          <button
            type="submit"
            disabled={!searchTerm.trim() || isSearching}
            className="absolute right-2 top-2 p-1 text-gray-400 hover:text-white disabled:opacity-50"
          >
            <Search className="w-4 h-4" />
          </button>
        </div>
      </form>

      {/* Search Results Summary */}
      {searchResults.length > 0 && (
        <div className="mb-4 p-3 bg-white/5 rounded-lg">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-gray-300">
              {searchResults.length} result{searchResults.length !== 1 ? 's' : ''} found
            </span>
            {searchResults.length > 1 && (
              <div className="flex items-center gap-1">
                <button
                  onClick={onPreviousResult}
                  disabled={currentResultIndex <= 0}
                  className="p-1 text-gray-400 hover:text-white disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <ChevronUp className="w-4 h-4" />
                </button>
                <span className="text-xs text-gray-400 px-2">
                  {currentResultIndex + 1} / {searchResults.length}
                </span>
                <button
                  onClick={onNextResult}
                  disabled={currentResultIndex >= searchResults.length - 1}
                  className="p-1 text-gray-400 hover:text-white disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <ChevronDown className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
          
          {searchTerm && (
            <button
              onClick={handleClear}
              className="text-xs text-blue-400 hover:text-blue-300"
            >
              Clear search
            </button>
          )}
        </div>
      )}

      {/* Results List */}
      {searchResults.length > 0 && (
        <div className="max-h-96 overflow-y-auto space-y-2 custom-scrollbar">
          {searchResults.map((result, index) => (
            <div
              key={`${result.pageNum}-${result.index}`}
              onClick={() => onResultClick(result, index)}
              className={`
                p-3 rounded-lg cursor-pointer transition-all duration-200
                ${index === currentResultIndex 
                  ? 'bg-blue-600/30 border border-blue-500/50' 
                  : 'bg-white/5 hover:bg-white/10 border border-white/10'
                }
              `}
            >
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-medium text-blue-400">
                  Page {result.pageNum}
                </span>
                <span className="text-xs text-gray-500">
                  #{index + 1}
                </span>
              </div>
              
              <div className="text-sm text-gray-300 leading-relaxed">
                {result.context.split(new RegExp(`(${searchTerm})`, 'gi')).map((part, i) => 
                  part.toLowerCase() === searchTerm.toLowerCase() ? (
                    <mark key={i} className="bg-yellow-400/30 text-yellow-200 px-1 rounded">
                      {part}
                    </mark>
                  ) : (
                    <span key={i}>{part}</span>
                  )
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* No Results */}
      {searchTerm && searchResults.length === 0 && !isSearching && (
        <div className="text-center text-gray-400 py-8">
          <Search className="w-12 h-12 mx-auto mb-3 opacity-50" />
          <p className="text-sm">No results found for "{searchTerm}"</p>
          <p className="text-xs mt-1">Try different keywords or check spelling</p>
        </div>
      )}

      {/* Loading */}
      {isSearching && (
        <div className="text-center text-gray-400 py-8">
          <div className="w-8 h-8 border-2 border-gray-400 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          <p className="text-sm">Searching...</p>
        </div>
      )}

      {/* Help Text */}
      {!searchTerm && searchResults.length === 0 && (
        <div className="text-center text-gray-500 py-8">
          <Search className="w-12 h-12 mx-auto mb-3 opacity-30" />
          <p className="text-sm">Enter a term to search through the document</p>
          <p className="text-xs mt-1">Search is case-insensitive</p>
        </div>
      )}
    </div>
  );
});

SearchPanel.displayName = 'SearchPanel';

export default SearchPanel;