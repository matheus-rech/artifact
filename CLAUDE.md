# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This repository contains both:
1. **Original Single File**: `artifact.jsx` - A 2,188-line standalone React PDF Intelligence Hub
2. **Modular React App**: `pdf-intelligence-hub/` - Properly structured React application

The modular app is a complete refactor of the original single file into a maintainable, scalable React application with modern development practices.

## Development Commands

### For the Modular React App (`pdf-intelligence-hub/`):
```bash
cd pdf-intelligence-hub
npm install              # Install dependencies
npm run dev             # Start development server (port 3000)
npm run build           # Build for production
npm run preview         # Preview production build
npm run lint            # Run ESLint
npm run lint:fix        # Fix ESLint issues
npm run clean           # Clean build artifacts
```

### Environment Setup:
```bash
cp .env.example .env    # Copy environment template
# Edit .env and add your Gemini API key
```

## Architecture Overview

### Modular Structure (`pdf-intelligence-hub/`)
```
src/
├── components/
│   ├── common/           # Shared components (LoadingSpinner, ErrorBoundary)
│   ├── pdf/              # PDF components (PDFViewer, PDFUpload, NavigationControls)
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

### Key Technologies
- **Build System**: Vite with React plugin
- **PDF Processing**: PDF.js v5.3.31 (npm package)
- **AI Integration**: Google Gemini 2.5 Flash API
- **Icons**: Lucide React v0.525.0
- **State Management**: React hooks with local storage persistence
- **Styling**: Utility CSS classes with modern glassmorphism design

### Performance Optimizations
- **Code Splitting**: PDF.js separated into its own chunk
- **Dependency Optimization**: PDF.js included in Vite's optimizeDeps
- **Memoization**: Extensive use of React.memo, useMemo, useCallback
- **Lazy Loading**: Components rendered conditionally
- **Worker Configuration**: PDF.js worker properly configured for Vite

## Working with this Codebase

### Component Development
- Follow the modular component structure by feature area
- Use TypeScript-style JSDoc comments for better IDE support
- Maintain performance optimizations with proper memoization
- Keep components focused on single responsibilities

### Service Integration
- All external API calls go through service modules
- Maintain consistent error handling patterns across services
- Use environment variables for configuration
- Implement proper loading states and error boundaries

### State Management
- Centralized state management through custom hooks
- Local storage integration for data persistence
- Proper cleanup of event listeners and timers
- Consistent async/await patterns with error handling

### Environment Configuration
- `VITE_GEMINI_API_KEY` - Required for AI functionality
- `VITE_PDF_WORKER_SRC` - Optional custom PDF.js worker URL
- All environment variables must be prefixed with `VITE_`

### Build and Deployment
- Production builds are optimized for modern browsers
- PDF.js dependencies are properly bundled
- Static deployment ready (Vercel, Netlify, etc.)
- No server-side requirements

## Comparison: Original vs Modular

### Original (`artifact.jsx`):
- Single 2,188-line file
- All functionality in one component
- CDN-based dependencies
- No build system required
- Difficult to maintain and test

### Modular (`pdf-intelligence-hub/`):
- 20+ focused component files
- Separation of concerns by feature
- npm-managed dependencies
- Modern build tooling with Vite
- Maintainable, testable, scalable

## Migration Notes

When working with the modular version:
1. All original functionality is preserved
2. Performance optimizations are maintained
3. State management patterns are consistent
4. Component interfaces are designed for reusability
5. Service modules enable easier testing and mocking

The modular structure enables better development practices while maintaining the sophisticated PDF processing and AI integration capabilities of the original application.

## Quick Shortcuts

- Shortcut to quickly add to CLAUDE.md: Open the file and use a quick text insertion method

## TODOs
- Memorize this structure of TODOs