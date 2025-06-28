// Constants for the PDF Intelligence Hub application

export const PDF_JS_VERSION = '2.16.105';
export const PDF_WORKER_SRC = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${PDF_JS_VERSION}/pdf.worker.min.js`;

export const ANNOTATION_TOOLS = {
  PENCIL: 'pencil',
  HIGHLIGHTER: 'highlighter',
  ERASER: 'eraser',
  POINTER: 'pointer'
};

export const ANNOTATION_COLORS = [
  '#3B82F6', // blue
  '#EF4444', // red
  '#10B981', // green
  '#F59E0B', // yellow
  '#8B5CF6', // purple
  '#EC4899', // pink
  '#6B7280'  // gray
];

export const TABS = {
  VIEWER: 'viewer',
  TEXT: 'text',
  FIGURES: 'figures',
  TABLES: 'tables'
};

export const STORAGE_KEYS = {
  HISTORY: 'pdfqa_history',
  SAVED_ITEMS: 'pdfqa_saved_items',
  ANNOTATIONS: 'pdfqa_annotations',
  THUMBNAILS: 'pdfqa_thumbnails'
};