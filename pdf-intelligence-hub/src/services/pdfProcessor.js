// PDF processing service using PDF.js
import { PDF_WORKER_SRC } from '../utils/constants.js';

let pdfjsLib = null;

// Initialize PDF.js
export const initializePDFJS = async () => {
  if (pdfjsLib) return pdfjsLib;
  
  try {
    // Load PDF.js from CDN
    const script = document.createElement('script');
    script.src = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/2.16.105/pdf.min.js';
    
    await new Promise((resolve, reject) => {
      script.onload = resolve;
      script.onerror = reject;
      document.head.appendChild(script);
    });

    pdfjsLib = window.pdfjsLib;
    pdfjsLib.GlobalWorkerOptions.workerSrc = PDF_WORKER_SRC;
    
    return pdfjsLib;
  } catch (error) {
    console.error('Failed to initialize PDF.js:', error);
    throw new Error('Failed to load PDF processing library');
  }
};

// Extract figures from a PDF page
export const extractFiguresFromPage = async (page, pageNum) => {
  if (!pdfjsLib) {
    throw new Error('PDF.js not initialized');
  }

  const ops = await page.getOperatorList();
  const figures = [];

  for (let i = 0; i < ops.fnArray.length; i++) {
    if (ops.fnArray[i] === pdfjsLib.OPS.paintImageXObject) {
      try {
        const imageName = ops.argsArray[i][0];
        const image = await page.objs.get(imageName);
        
        if (image && image.data && image.width && image.height) {
          if (image.width > 100 && image.height > 100) {
            const dataUrl = await new Promise(resolve => {
              const processImage = () => {
                try {
                  const canvas = document.createElement('canvas');
                  canvas.width = image.width;
                  canvas.height = image.height;
                  const ctx = canvas.getContext('2d');
                  
                  const imageData = ctx.createImageData(image.width, image.height);
                  const data = image.data;
                  const numPixels = image.width * image.height;
                  
                  if (data.length === numPixels * 4) {
                    imageData.data.set(data);
                  } else if (data.length === numPixels * 3) {
                    for (let j = 0; j < numPixels; j++) {
                      imageData.data[j * 4] = data[j * 3];
                      imageData.data[j * 4 + 1] = data[j * 3 + 1];
                      imageData.data[j * 4 + 2] = data[j * 3 + 2];
                      imageData.data[j * 4 + 3] = 255;
                    }
                  } else if (data.length === numPixels) {
                    for (let j = 0; j < numPixels; j++) {
                      const gray = data[j];
                      imageData.data[j * 4] = gray;
                      imageData.data[j * 4 + 1] = gray;
                      imageData.data[j * 4 + 2] = gray;
                      imageData.data[j * 4 + 3] = 255;
                    }
                  }
                  
                  ctx.putImageData(imageData, 0, 0);
                  resolve(canvas.toDataURL());
                } catch (error) {
                  console.error('Error processing image:', error);
                  resolve(null);
                }
              };

              if (window.requestIdleCallback) {
                requestIdleCallback(processImage);
              } else {
                setTimeout(processImage, 0);
              }
            });

            if (dataUrl) {
              figures.push({
                id: `figure_${pageNum}_${i}`,
                pageNum,
                dataUrl,
                width: image.width,
                height: image.height,
                description: `Figure from page ${pageNum}`
              });
            }
          }
        }
      } catch (error) {
        console.error(`Error extracting figure from page ${pageNum}:`, error);
      }
    }
  }

  return figures;
};

// Extract text content from PDF
export const extractTextFromPDF = async (pdfDoc) => {
  const textPages = [];
  
  for (let pageNum = 1; pageNum <= pdfDoc.numPages; pageNum++) {
    try {
      const page = await pdfDoc.getPage(pageNum);
      const textContent = await page.getTextContent();
      
      const pageText = textContent.items
        .map(item => item.str)
        .join(' ')
        .replace(/\s+/g, ' ')
        .trim();
      
      textPages.push({
        pageNum,
        text: pageText,
        items: textContent.items
      });
    } catch (error) {
      console.error(`Error extracting text from page ${pageNum}:`, error);
      textPages.push({
        pageNum,
        text: '',
        items: []
      });
    }
  }
  
  return textPages;
};

// Render PDF page to canvas
export const renderPageToCanvas = async (page, canvas, scale = 1.5) => {
  const viewport = page.getViewport({ scale });
  canvas.width = viewport.width;
  canvas.height = viewport.height;
  
  const ctx = canvas.getContext('2d');
  const renderContext = {
    canvasContext: ctx,
    viewport: viewport
  };
  
  await page.render(renderContext).promise;
  return canvas;
};

// Create thumbnail for a page
export const createPageThumbnail = async (page, maxWidth = 200) => {
  const viewport = page.getViewport({ scale: 1 });
  const scale = maxWidth / viewport.width;
  const thumbnailViewport = page.getViewport({ scale });
  
  const canvas = document.createElement('canvas');
  canvas.width = thumbnailViewport.width;
  canvas.height = thumbnailViewport.height;
  
  await renderPageToCanvas(page, canvas, scale);
  return canvas.toDataURL();
};