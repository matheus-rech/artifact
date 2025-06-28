# PDF Intelligence Hub

A modern React-based PDF analysis and intelligence platform that combines document processing with AI-powered question answering, annotation tools, and figure extraction.

## Features

- **PDF Upload & Processing**: Drag-and-drop PDF upload with real-time processing
- **AI-Powered Q&A**: Ask questions about document content with citation-based responses
- **Annotation System**: Drawing tools with multiple colors and brush types
- **Figure Extraction**: Automatic extraction and display of images from PDFs
- **Table Detection**: AI-powered table extraction and transcription
- **History Management**: Persistent storage of Q&A sessions and annotations
- **Modern UI**: Glass-morphism design with smooth animations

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
