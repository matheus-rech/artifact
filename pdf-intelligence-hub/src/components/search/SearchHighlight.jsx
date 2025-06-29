import React, { memo, useEffect, useRef } from 'react';

const SearchHighlight = memo(({ 
  searchResults = [],
  currentPage,
  currentResultIndex = -1,
  pdfCanvas,
  onHighlightClick
}) => {
  const highlightCanvasRef = useRef(null);

  // Filter results for current page
  const pageResults = searchResults.filter(result => result.pageNum === currentPage);
  const currentPageResult = searchResults[currentResultIndex];
  const isCurrentPageActive = currentPageResult?.pageNum === currentPage;

  // Render search highlights
  useEffect(() => {
    if (!highlightCanvasRef.current || !pdfCanvas || !pageResults.length) {
      if (highlightCanvasRef.current) {
        const ctx = highlightCanvasRef.current.getContext('2d');
        ctx.clearRect(0, 0, highlightCanvasRef.current.width, highlightCanvasRef.current.height);
      }
      return;
    }

    const canvas = highlightCanvasRef.current;
    const ctx = canvas.getContext('2d');

    // Match PDF canvas dimensions
    canvas.width = pdfCanvas.width;
    canvas.height = pdfCanvas.height;
    canvas.style.width = `${pdfCanvas.offsetWidth}px`;
    canvas.style.height = `${pdfCanvas.offsetHeight}px`;

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw highlights for each result on this page
    pageResults.forEach((result, index) => {
      const isActive = isCurrentPageActive && 
        searchResults.findIndex(r => r.pageNum === result.pageNum && r.index === result.index) === currentResultIndex;

      // Create highlight box (simplified positioning)
      const y = 100 + (index * 30); // Stagger highlights
      const width = Math.min(result.match.length * 12, 300);
      const height = 25;
      const x = 50;

      // Highlight background
      if (isActive) {
        // Active result - bright highlight
        ctx.fillStyle = 'rgba(255, 165, 0, 0.4)'; // Orange
        ctx.strokeStyle = 'rgba(255, 140, 0, 0.8)';
      } else {
        // Other results - subtle highlight
        ctx.fillStyle = 'rgba(255, 255, 0, 0.2)'; // Yellow
        ctx.strokeStyle = 'rgba(255, 200, 0, 0.5)';
      }

      ctx.fillRect(x, y, width, height);
      
      // Border
      ctx.lineWidth = isActive ? 3 : 1;
      ctx.strokeRect(x, y, width, height);

      // Result number indicator
      ctx.fillStyle = isActive ? 'rgba(255, 140, 0, 1)' : 'rgba(255, 200, 0, 0.8)';
      ctx.font = isActive ? 'bold 12px Arial' : '10px Arial';
      const resultNumber = searchResults.findIndex(r => 
        r.pageNum === result.pageNum && r.index === result.index
      ) + 1;
      ctx.fillText(`${resultNumber}`, x + width + 5, y + 15);
    });
  }, [pageResults, searchResults, currentResultIndex, pdfCanvas, isCurrentPageActive]);

  // Handle click on highlights
  const handleCanvasClick = React.useCallback((event) => {
    if (!highlightCanvasRef.current || !pageResults.length) return;

    const canvas = highlightCanvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;

    const clickX = (event.clientX - rect.left) * scaleX;
    const clickY = (event.clientY - rect.top) * scaleY;

    // Check if click is within any highlight
    pageResults.forEach((result, index) => {
      const y = 100 + (index * 30);
      const width = Math.min(result.match.length * 12, 300);
      const height = 25;
      const x = 50;

      if (
        clickX >= x &&
        clickX <= x + width &&
        clickY >= y &&
        clickY <= y + height
      ) {
        const globalIndex = searchResults.findIndex(r => 
          r.pageNum === result.pageNum && r.index === result.index
        );
        onHighlightClick && onHighlightClick(result, globalIndex);
      }
    });
  }, [pageResults, searchResults, onHighlightClick]);

  if (!pageResults.length) {
    return null;
  }

  return (
    <canvas
      ref={highlightCanvasRef}
      className="absolute top-0 left-0 pointer-events-auto cursor-pointer"
      style={{ 
        zIndex: 5,
        pointerEvents: pageResults.length > 0 ? 'auto' : 'none'
      }}
      onClick={handleCanvasClick}
      title={`${pageResults.length} search result${pageResults.length !== 1 ? 's' : ''} on this page`}
    />
  );
});

SearchHighlight.displayName = 'SearchHighlight';

export default SearchHighlight;