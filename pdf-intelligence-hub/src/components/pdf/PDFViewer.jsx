import React, { useEffect, useRef, memo } from 'react';
import { Maximize2, Minimize2 } from 'lucide-react';

const PDFViewer = memo(({ 
  pdfDoc, 
  currentPage, 
  containerRef,
  isFullscreen = false,
  setIsFullscreen,
  isAnnotating = false,
  onMouseDown,
  onMouseMove,
  onMouseUp
}) => {
  const canvasRef = useRef(null);
  const renderTaskRef = useRef(null);

  useEffect(() => {
    if (!pdfDoc || !canvasRef.current) return;

    const renderPage = async () => {
      try {
        // Cancel previous render task if it exists
        if (renderTaskRef.current) {
          renderTaskRef.current.cancel();
        }

        const page = await pdfDoc.getPage(currentPage);
        const canvas = canvasRef.current;
        const context = canvas.getContext('2d');
        
        // Calculate scale based on container width
        const container = containerRef?.current;
        const containerWidth = container ? container.offsetWidth - 40 : window.innerWidth - 40;
        const viewport = page.getViewport({ scale: 1 });
        const scale = Math.min(containerWidth / viewport.width, 2);
        const scaledViewport = page.getViewport({ scale });

        canvas.width = scaledViewport.width;
        canvas.height = scaledViewport.height;
        canvas.style.width = '100%';
        canvas.style.height = 'auto';

        const renderContext = {
          canvasContext: context,
          viewport: scaledViewport
        };

        renderTaskRef.current = page.render(renderContext);
        await renderTaskRef.current.promise;
        renderTaskRef.current = null;
      } catch (error) {
        if (error.name !== 'RenderingCancelledException') {
          console.error('Error rendering PDF page:', error);
        }
      }
    };

    renderPage();

    return () => {
      if (renderTaskRef.current) {
        renderTaskRef.current.cancel();
      }
    };
  }, [pdfDoc, currentPage, containerRef]);

  const handleFullscreenToggle = () => {
    setIsFullscreen && setIsFullscreen(!isFullscreen);
  };

  return (
    <div className="relative">
      {/* Fullscreen toggle button */}
      <button
        onClick={handleFullscreenToggle}
        className="absolute top-4 right-4 z-10 p-2 bg-black/50 backdrop-blur-sm rounded-lg text-white hover:bg-black/70 transition-colors"
      >
        {isFullscreen ? (
          <Minimize2 className="w-5 h-5" />
        ) : (
          <Maximize2 className="w-5 h-5" />
        )}
      </button>

      {/* PDF Canvas */}
      <div className="flex justify-center">
        <canvas
          ref={canvasRef}
          className={`max-w-full rounded-lg shadow-2xl border border-white/10 ${
            isAnnotating ? 'cursor-crosshair' : 'cursor-default'
          }`}
          onMouseDown={isAnnotating ? onMouseDown : undefined}
          onMouseMove={isAnnotating ? onMouseMove : undefined}
          onMouseUp={isAnnotating ? onMouseUp : undefined}
        />
      </div>
    </div>
  );
});

PDFViewer.displayName = 'PDFViewer';

export default PDFViewer;