# PDF Intelligence Hub - Claude Development Guide

## Project Overview
This is a professional-grade PDF analysis platform built with React, featuring AI-powered Q&A, advanced annotations, search functionality, and table extraction. The project has been transformed from a single 2,188-line JSX file into a modular, production-ready application.

## Quick Start Commands

### Slash Commands (Recommended)
- `/start-server-artifact-pdf` - Start server and open preview
- `/preview-artifact-pdf` - Open preview (if server running)
- `/stop-server-artifact-pdf` - Stop the development server

### Manual Commands
```bash
# Navigate to project
cd /Users/matheusrech/artifact/pdf-intelligence-hub

# Development Server
npm run dev
# Starts the development server at http://localhost:3000

# Build & Preview
npm run build
npm run preview
```

## Slash Commands

### /start-server-artifact-pdf
**Purpose**: Start the PDF Intelligence Hub development server and open preview in IDE
**Usage**: `/start-server-artifact-pdf`
**What it does**:
1. Navigates to `/Users/matheusrech/artifact/pdf-intelligence-hub/`
2. Starts the Vite development server (`npm run dev`)
3. Opens preview.html in the IDE for embedded viewing
4. Shows connection status and server info

**Implementation**:
- Changes directory to the PDF Intelligence Hub project
- Runs `npm run dev` in the background 
- Opens `/Users/matheusrech/artifact/pdf-intelligence-hub/preview.html` in IDE
- Provides real-time server status and controls
- Auto-detects if server is already running

**Example Output**:
```
🚀 Starting PDF Intelligence Hub server...
📍 Directory: /Users/matheusrech/artifact/pdf-intelligence-hub
📦 Installing dependencies if needed...
🌟 Server starting at http://localhost:3000
🖥️ Opening preview.html in IDE...
✅ Ready! Your PDF Intelligence Hub is running.
```

### /preview-artifact-pdf
**Purpose**: Open the PDF Intelligence Hub preview in IDE (server must be running)
**Usage**: `/preview-artifact-pdf`
**What it does**:
1. Opens preview.html if server is already running
2. Shows embedded iframe of the PDF Intelligence Hub application
3. Provides preview controls (refresh, open in browser, dev mode toggle)
4. Displays connection status and troubleshooting info

**Example Output**:
```
🖥️ Opening PDF Intelligence Hub preview...
✅ Server detected at http://localhost:3000
🎯 Preview ready in IDE with live refresh
🔧 Use controls to refresh, open in browser, or toggle dev mode
```

### /stop-server-artifact-pdf  
**Purpose**: Stop the PDF Intelligence Hub development server
**Usage**: `/stop-server-artifact-pdf`
**What it does**:
1. Finds and terminates the running Vite dev server process
2. Cleans up any background processes  
3. Confirms server shutdown

**Example Output**:
```
🛑 Stopping PDF Intelligence Hub server...
🔍 Finding running processes on port 3000...
✅ Server stopped successfully
🧹 Background processes cleaned up
```

### /build-artifact-pdf
**Purpose**: Build the PDF Intelligence Hub for production
**Usage**: `/build-artifact-pdf`  
**What it does**:
1. Runs production build (`npm run build`)
2. Optimizes assets and bundles
3. Shows build statistics and output location

## Project Structure

```
pdf-intelligence-hub/
├── src/
│   ├── components/          # React components
│   │   ├── ai/             # AI Q&A components
│   │   ├── annotations/    # Drawing/annotation tools
│   │   ├── common/         # Shared components (Toast, Keyboard shortcuts)
│   │   ├── export/         # Export functionality
│   │   ├── pdf/            # PDF viewer and controls
│   │   ├── search/         # Search functionality
│   │   ├── tables/         # Table extraction
│   │   └── tabs/           # Tab navigation
│   ├── hooks/              # Custom React hooks
│   │   ├── useAI.js        # AI integration hook
│   │   ├── useAnnotations.js # Annotation system
│   │   ├── usePDF.js       # PDF processing
│   │   ├── useToast.js     # Toast notifications
│   │   └── useKeyboardShortcuts.js # Keyboard shortcuts
│   ├── services/           # External service integrations
│   │   ├── aiService.js    # Multi-provider AI service
│   │   ├── exportService.js # Export functionality
│   │   ├── geminiAPI.js    # Google Gemini integration
│   │   ├── pdfProcessor.js # PDF.js wrapper
│   │   └── tableExtractor.js # AI table extraction
│   └── App.jsx             # Main application component
├── preview.html            # IDE preview interface
├── start-server.command    # macOS double-click starter
├── start-server.sh         # Shell script starter
└── README.md               # Documentation
```

## Key Features Implemented

### Core Features (100% Complete)
- ✅ **PDF Viewer** - Full-featured with zoom, rotate, fullscreen
- ✅ **AI Q&A System** - Multi-provider AI integration
- ✅ **Annotation System** - Drawing tools with persistence
- ✅ **Search Functionality** - Full-text search with highlighting
- ✅ **Table Extraction** - AI-powered table detection
- ✅ **Export System** - Multiple format support

### Professional Features
- ✅ **Keyboard Shortcuts** - 20+ professional shortcuts
- ✅ **Toast Notifications** - Real-time user feedback
- ✅ **Error Handling** - Graceful error recovery
- ✅ **Accessibility** - WCAG compliant
- ✅ **Auto-Save** - Persistent annotations
- ✅ **Performance Optimization** - Large PDF support

## Development Workflow

1. **Start Development**: Use `/start-server` slash command
2. **Make Changes**: Edit components in `src/` directory
3. **Test Features**: Use the preview interface
4. **Build**: `npm run build` for production

## Testing Areas

### PDF Upload & Processing
- Drag & drop PDF files
- Multi-page navigation
- Text extraction and processing
- Thumbnail generation

### AI Integration
- Question answering with citations
- Citation highlighting and navigation
- Session management
- Error handling for AI failures

### Annotation System
- Drawing tools (pen, highlighter, eraser)
- Color palette and brush sizes
- Auto-save across page navigation
- Undo/redo functionality

### Search & Navigation
- Full-text search with highlighting
- Result navigation
- Keyboard shortcuts
- Search result export

### Export Features
- Current page as image
- Q&A session export
- Complete session data
- Professional HTML reports

## Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| `Ctrl+F` | Open search |
| `← →` | Navigate pages |
| `Ctrl +/-` | Zoom in/out |
| `Ctrl+0` | Fit to page |
| `F11` | Toggle fullscreen |
| `P` | Pen tool |
| `H` | Highlighter |
| `E` | Eraser |
| `Ctrl+S` | Save annotations |
| `Ctrl+Shift+S` | Open export |
| `Ctrl+1-4` | Switch tabs |
| `Ctrl+Shift+?` | Show shortcuts |

## Architecture Notes

### Component Design
- Modular component architecture
- Custom hooks for complex state
- Service layer for external APIs
- Proper error boundaries

### State Management
- React hooks for local state
- Custom hooks for shared logic
- LocalStorage for persistence
- Context-free architecture

### Performance
- Canvas-based PDF rendering
- Debounced auto-save
- Lazy loading of components
- Optimized re-renders

### Accessibility
- ARIA labels and roles
- Keyboard navigation
- Screen reader support
- Skip links and focus management

## Common Tasks

### Adding New Features
1. Create component in appropriate `src/components/` subdirectory
2. Add custom hook if needed in `src/hooks/`
3. Update main App.jsx to integrate
4. Add keyboard shortcuts if applicable
5. Update documentation

### Debugging Issues
1. Check browser console for errors
2. Use React DevTools for component state
3. Test keyboard shortcuts with `Ctrl+Shift+?`
4. Verify toast notifications for user feedback

### Testing New PDFs
1. Try different PDF types (text, images, tables)
2. Test large files for performance
3. Verify annotation persistence
4. Check AI Q&A accuracy

## AI Integration Notes

### Current Providers
- **Google Gemini 2.5 Flash** - Primary provider
- **Extensible architecture** - Easy to add new providers

### AI Capabilities
- Document analysis and summarization
- Question answering with citations
- Table structure recognition
- Figure extraction and description

### Error Handling
- Graceful fallbacks for AI failures
- User-friendly error messages
- Retry mechanisms
- Offline functionality

## Build & Deployment

### Development
```bash
npm run dev  # Start development server
```

### Production
```bash
npm run build    # Build for production
npm run preview  # Preview production build
```

### Environment Variables
- `VITE_GEMINI_API_KEY` - Google Gemini API key (required)

## Browser Support
- ✅ Chrome (recommended)
- ✅ Safari
- ✅ Firefox
- ✅ Edge

All modern browsers with ES2020+ support.