# Case Study Editor Application

## Overview
This is a full-stack web application designed for creating, editing, and managing case studies. It features a rich text editor, real-time saving, preview capabilities, and multiple export options. The application aims to streamline the case study creation process with AI-powered assistance and robust document processing capabilities. The business vision is to provide a comprehensive tool for professionals to generate high-quality case studies efficiently, leveraging AI for content generation and image extraction.

## User Preferences
Preferred communication style: Simple, everyday language.

## System Architecture
The application is built as a monorepo, separating frontend and backend concerns.

### Technical Stack
- **Frontend**: React.js with TypeScript, `wouter` for routing, TanStack Query for state management, shadcn/ui (on Radix UI) for UI components, Tailwind CSS for styling, React Hook Form with Zod for forms, Vite for bundling.
- **Backend**: Express.js with TypeScript, Drizzle ORM, Zod for validation, esbuild for compilation.
- **Database**: PostgreSQL (compatible with Neon and Supabase) for data persistence.

### Core Architectural Decisions
- **Monorepo Structure**: Facilitates shared types (e.g., Zod schemas) between frontend and backend.
- **Component-Based UI**: Leverages React and shadcn/ui for modular and reusable UI components.
- **RESTful API**: Standardized communication between frontend and backend.
- **ORM-based Data Access**: Drizzle ORM provides type-safe and efficient database operations.
- **Theming System**: Advanced, unified theming with multiple color schemes and scaling options.
- **Responsive Design**: Ensures usability across various devices.
- **Document-Like Editing Experience**: Seamless, auto-saving editor with rich text capabilities.
- **Modular Document Processing**: Robust system handling various document formats with comprehensive content and image extraction.
- **AI Integration**: Deep integration for content generation, suggestions, image analysis, and presentation creation.
- **Performance Optimization**: Lazy loading, chunked image processing, and optimized database queries to ensure responsiveness.

### Key Features
- **Rich Text Editor**: Multi-section editing with AI content suggestions, real-time saving, and preview mode. Supports advanced text styling, image insertion, and column layouts.
- **AI Assistant Integration**: OpenAI-powered content suggestions, outline generation, and structured case study generation. Includes AI-powered image generation (GPT-4o enhanced).
- **Document Processing**: Handles PDF, DOCX, and PPTX with robust text and image extraction, including OCR for scanned documents. Supports large documents (up to 50 pages) and advanced image extraction techniques (4 parallel methods).
- **File Management**: Drag-and-drop file upload with cloud service integration (Google Drive, Dropbox, OneDrive, Box). Stores uploaded files and extracted content.
- **Case Study Management**: CRUD operations for case studies, search and filter capabilities, and a unified theme system.
- **Export Options**: Supports exporting case studies to PDF, Word, HTML, and PowerPoint (AI-generated slide decks).
- **Advanced Slide Generation System**: Comprehensive AI-powered presentation generation with multiple engines:
  - **Core Slide Generation Service**: Orchestrates theme generation, layout selection, and visual content enhancement
  - **Smart Layout Engine**: 25+ responsive layouts with intelligent content-based selection
  - **Enhanced Theme System**: Professional themes (Modern Blue, Elegant Green, Creative Purple, etc.) with full typography and color systems
  - **Visual Content Generator**: Automated chart generation, image optimization, icon integration, and diagram creation
  - **AI Content Enhancement**: GPT-4o powered content improvement with structured paragraph generation
  - **Thumbnail Generation**: Intelligent image selection and AI-powered thumbnail creation using Together AI
  - **Progress Tracking**: Real-time generation progress with detailed stage updates
  - **Caching System**: Performance optimization with intelligent result caching
- **Homepage Redesign**: Modern UI with enhanced card design, search, and industry-focused filtering.
- **Image Integration**: Seamless integration of extracted and AI-generated images into the editor and case study content, with proper persistence and display.
- **Version Control**: Undo/redo functionality for block operations.
- **Timeline View**: Visual tracking of case study progression with stages and status updates.

## External Dependencies

### Frontend Dependencies
- **UI Libraries**: Radix UI (primitives), shadcn/ui (components), Lucide React (icons), React Icons.
- **Data Handling**: TanStack Query (React Query), date-fns.
- **Form Management**: React Hook Form, Zod.
- **Utilities**: `wouter` (routing), Embla Carousel.

### Backend Dependencies
- **Database Connection**: `@neondatabase/serverless` (PostgreSQL), Drizzle ORM.
- **Session Management**: `connect-pg-simple`.
- **File Processing**: `pdf-parse`, `mammoth`, `jszip`, `canvas` (for server-side rendering).
- **Validation**: Zod.

### AI/ML Services
- **OpenAI API**: For content suggestions, outline generation, image analysis (Vision API), image generation (GPT-4o enhanced prompts), and slide content enhancement.
- **Google Gemini AI**: For advanced content extraction, image analysis, and bulk image processing.
- **Together AI**: For AI-powered PowerPoint generation (Llama 3.1 70B), AI-generated image placeholders, and thumbnail generation.