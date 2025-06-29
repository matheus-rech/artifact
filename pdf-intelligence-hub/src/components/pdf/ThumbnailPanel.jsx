import React, { memo, useEffect, useRef } from 'react';
import { FileText } from 'lucide-react';

const ThumbnailPanel = memo(({ 
  thumbnails = {}, 
  currentPage = 1, 
  totalPages = 0, 
  onPageClick,
  isGenerating = false 
}) => {
  const scrollContainerRef = useRef(null);
  const activeThumbRef = useRef(null);

  // Scroll to active thumbnail when page changes
  useEffect(() => {
    if (activeThumbRef.current && scrollContainerRef.current) {
      activeThumbRef.current.scrollIntoView({
        behavior: 'smooth',
        block: 'nearest'
      });
    }
  }, [currentPage]);

  return (
    <div className="glass-panel p-4 h-full flex flex-col">
      <h3 className="text-sm font-medium text-gray-300 mb-3 flex items-center justify-between">
        <span>Pages</span>
        <span className="text-xs text-gray-400">
          {currentPage} / {totalPages}
        </span>
      </h3>
      
      <div 
        ref={scrollContainerRef}
        className="flex-1 overflow-y-auto space-y-2 pr-2 custom-scrollbar"
      >
        {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => (
          <ThumbnailItem
            key={pageNum}
            pageNum={pageNum}
            thumbnail={thumbnails[pageNum]}
            isActive={pageNum === currentPage}
            onClick={() => onPageClick(pageNum)}
            ref={pageNum === currentPage ? activeThumbRef : null}
            isGenerating={isGenerating && !thumbnails[pageNum]}
          />
        ))}
      </div>
    </div>
  );
});

const ThumbnailItem = memo(React.forwardRef(({ 
  pageNum, 
  thumbnail, 
  isActive, 
  onClick,
  isGenerating 
}, ref) => {
  return (
    <button
      ref={ref}
      onClick={onClick}
      className={`
        relative w-full aspect-[8.5/11] rounded-lg overflow-hidden transition-all duration-200
        ${isActive 
          ? 'ring-2 ring-blue-500 ring-offset-2 ring-offset-transparent' 
          : 'hover:ring-2 hover:ring-white/30'
        }
      `}
    >
      {thumbnail ? (
        <img 
          src={thumbnail} 
          alt={`Page ${pageNum}`}
          className="w-full h-full object-contain bg-white/5"
        />
      ) : (
        <div className="w-full h-full bg-white/10 flex flex-col items-center justify-center">
          {isGenerating ? (
            <div className="w-6 h-6 border-2 border-gray-400 border-t-transparent rounded-full animate-spin" />
          ) : (
            <>
              <FileText className="w-8 h-8 text-gray-500" />
              <span className="text-xs text-gray-500 mt-1">{pageNum}</span>
            </>
          )}
        </div>
      )}
      
      {/* Page Number Badge */}
      <div className={`
        absolute bottom-1 right-1 px-2 py-0.5 rounded text-xs font-medium
        ${isActive 
          ? 'bg-blue-600 text-white' 
          : 'bg-black/50 text-gray-300'
        }
      `}>
        {pageNum}
      </div>
    </button>
  );
}));

ThumbnailPanel.displayName = 'ThumbnailPanel';
ThumbnailItem.displayName = 'ThumbnailItem';

export default ThumbnailPanel;