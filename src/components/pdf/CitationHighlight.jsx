import React, { memo, useEffect, useRef, useState } from 'react';

const CitationHighlight = memo(({ 
  citations = [], 
  currentPage, 
  pdfCanvas,
  textContent = [],
  onHighlightClick
}) => {
  const highlightCanvasRef = useRef(null);
  const [highlights, setHighlights] = useState([]);

  // Find text positions and create highlight areas
  const createHighlights = React.useCallback(async () => {
    if (!pdfCanvas || !textContent.length || !citations.length) {
      setHighlights([]);
      return;
    }

    const pageData = textContent.find(page => page.pageNum === currentPage);
    if (!pageData) {
      setHighlights([]);
      return;
    }

    const newHighlights = [];

    for (const citation of citations) {
      if (!citation.text || !citation.pageReference) continue;

      // Check if citation refers to current page
      const pageMatch = citation.pageReference.match(/page (\d+)/i);
      if (!pageMatch || parseInt(pageMatch[1]) !== currentPage) continue;

      // Find text in page content
      const searchText = citation.text.toLowerCase();
      const pageText = pageData.text.toLowerCase();
      const index = pageText.indexOf(searchText);

      if (index !== -1) {
        // For now, create a simple highlight box
        // In a real implementation, you'd need to get text positions from PDF.js
        const highlight = {
          id: citation.id || Date.now(),
          text: citation.text,
          x: 50, // Placeholder - would need actual text coordinates
          y: 100 + (newHighlights.length * 50), // Stagger highlights
          width: Math.min(citation.text.length * 8, 400),
          height: 20,
          pageNum: currentPage,
          citation
        };
        newHighlights.push(highlight);
      }
    }

    setHighlights(newHighlights);
  }, [citations, currentPage, pdfCanvas, textContent]);

  // Update highlights when dependencies change
  useEffect(() => {
    createHighlights();
  }, [createHighlights]);

  // Render highlights on canvas
  useEffect(() => {
    if (!highlightCanvasRef.current || !pdfCanvas) return;

    const canvas = highlightCanvasRef.current;
    const ctx = canvas.getContext('2d');

    // Match PDF canvas dimensions
    canvas.width = pdfCanvas.width;
    canvas.height = pdfCanvas.height;
    canvas.style.width = `${pdfCanvas.offsetWidth}px`;
    canvas.style.height = `${pdfCanvas.offsetHeight}px`;

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw highlights
    highlights.forEach((highlight, index) => {
      // Semi-transparent yellow highlight
      ctx.fillStyle = 'rgba(255, 255, 0, 0.3)';
      ctx.fillRect(highlight.x, highlight.y, highlight.width, highlight.height);

      // Border
      ctx.strokeStyle = 'rgba(255, 200, 0, 0.8)';
      ctx.lineWidth = 2;
      ctx.strokeRect(highlight.x, highlight.y, highlight.width, highlight.height);

      // Add a small indicator number
      ctx.fillStyle = 'rgba(255, 200, 0, 0.9)';
      ctx.font = '12px Arial';
      ctx.fillText(`${index + 1}`, highlight.x + highlight.width + 5, highlight.y + 15);
    });
  }, [highlights, pdfCanvas]);

  // Handle highlight clicks
  const handleCanvasClick = React.useCallback((event) => {
    if (!highlightCanvasRef.current) return;

    const canvas = highlightCanvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;

    const clickX = (event.clientX - rect.left) * scaleX;
    const clickY = (event.clientY - rect.top) * scaleY;

    // Check if click is within any highlight
    for (const highlight of highlights) {
      if (
        clickX >= highlight.x &&
        clickX <= highlight.x + highlight.width &&
        clickY >= highlight.y &&
        clickY <= highlight.y + highlight.height
      ) {
        onHighlightClick && onHighlightClick(highlight.citation);
        break;
      }
    }
  }, [highlights, onHighlightClick]);

  if (!citations.length || !highlights.length) {
    return null;
  }

  return (
    <canvas
      ref={highlightCanvasRef}
      className="absolute top-0 left-0 pointer-events-auto cursor-pointer"
      style={{ 
        zIndex: 10,
        pointerEvents: highlights.length > 0 ? 'auto' : 'none'
      }}
      onClick={handleCanvasClick}
      title={`${highlights.length} citation${highlights.length !== 1 ? 's' : ''} on this page`}
    />
  );
});

CitationHighlight.displayName = 'CitationHighlight';

export default CitationHighlight;