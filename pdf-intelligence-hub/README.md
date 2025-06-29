# PDF Intelligence Hub 🚀

A professional-grade PDF analysis platform with AI-powered question answering, advanced annotations, and intelligent document processing.

## 🎯 Quick Start

### Option 1: Double-Click to Start (Easiest)
1. **Double-click** `start-server.command` 
2. Wait for the terminal to open and start the server
3. Your browser will automatically open to `http://localhost:3000`

### Option 2: Manual Terminal
```bash
cd /Users/matheusrech/artifact/pdf-intelligence-hub
npm run dev
```

## 🌟 Features

### Core Features
- ✅ **PDF Viewer** - Zoom, rotate, fullscreen, navigation
- ✅ **AI Q&A System** - Ask questions about your documents
- ✅ **Smart Annotations** - Draw, highlight, erase with auto-save
- ✅ **Full-Text Search** - Find content with visual highlighting
- ✅ **Table Extraction** - AI-powered table detection and export
- ✅ **Citation Highlighting** - Visual highlights for AI references

### Professional Features
- ✅ **Keyboard Shortcuts** - 20+ professional shortcuts
- ✅ **Export System** - Multiple formats (PNG, CSV, HTML, JSON)
- ✅ **Toast Notifications** - Real-time user feedback
- ✅ **Accessibility** - Screen reader support, ARIA labels
- ✅ **Auto-Save** - Annotations persist across sessions
- ✅ **Error Handling** - Graceful error recovery

## ⌨️ Keyboard Shortcuts

Press `Ctrl+Shift+?` in the app to see all shortcuts, or:

| Shortcut | Action |
|----------|--------|
| `Ctrl+F` | Search document |
| `← →` | Previous/Next page |
| `Ctrl +/-` | Zoom in/out |
| `Ctrl+0` | Fit to page |
| `F11` | Fullscreen |
| `P` | Pen tool (annotation mode) |
| `H` | Highlighter tool |
| `E` | Eraser tool |
| `Ctrl+S` | Save annotations |
| `Ctrl+Shift+S` | Export session |
| `Ctrl+1-4` | Switch tabs |

## 🧪 Testing Guide

1. **Upload a PDF** - Drag & drop or click to select
2. **Ask Questions** - Use the AI panel on the right
3. **Try Annotations** - Click edit button in viewer
4. **Search Content** - Use search icon or Ctrl+F
5. **Export Data** - Click download icon in header
6. **Extract Tables** - Go to Tables tab and click extract

## Tech Stack

- **Frontend**: React 19+ with Vite
- **PDF Processing**: PDF.js
- **AI Integration**: Google Gemini 2.5 Flash
- **Icons**: Lucide React
- **Styling**: Tailwind CSS (utility classes)
- **Build Tool**: Vite

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn
- Google Gemini API key

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd pdf-intelligence-hub
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
cp .env.example .env
```
Edit `.env` and add your Gemini API key:
```
VITE_GEMINI_API_KEY=your_api_key_here
```

4. Start the development server:
```bash
npm run dev
```

The application will be available at `http://localhost:3000`.

## Development Commands

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint
- `npm run lint:fix` - Fix ESLint issues
- `npm run clean` - Clean build artifacts

## Project Structure

```
src/
├── components/
│   ├── common/           # Shared components
│   │   ├── LoadingSpinner.jsx
│   │   └── ErrorBoundary.jsx
│   ├── pdf/              # PDF-related components
│   │   ├── PDFViewer.jsx
│   │   ├── PDFUpload.jsx
│   │   └── NavigationControls.jsx
│   ├── ai/               # AI functionality components
│   ├── annotations/      # Annotation tools
│   └── tabs/             # Tab components
├── services/             # External service integrations
│   ├── geminiAPI.js     # Gemini AI service
│   ├── pdfProcessor.js  # PDF processing utilities
│   └── storageService.js # Local storage management
├── hooks/               # Custom React hooks
├── utils/               # Utility functions and constants
└── styles/              # Styling files
```

## Configuration

### Environment Variables

- `VITE_GEMINI_API_KEY` - Your Google Gemini API key (required)
- `VITE_PDF_WORKER_SRC` - Custom PDF.js worker URL (optional)

### Vite Configuration

The project is configured to:
- Optimize PDF.js dependencies
- Support backdrop blur effects
- Enable code splitting for better performance
- Configure development server on port 3000

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Run tests and linting
5. Submit a pull request

## License

MIT License - see LICENSE file for details

## Architecture Notes

This application was originally a single 2,188-line JSX file that has been refactored into a modular React application. The transformation preserves all original functionality while improving maintainability, performance, and developer experience.

Key architectural decisions:
- Component separation by feature area
- Service layer for external integrations
- Custom hooks for complex state management
- Utility modules for shared functionality
- Modern React patterns with hooks and memoization
