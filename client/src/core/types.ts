// Core Service Types for Slide Generation

export interface ServiceConfig {
  openaiKey: string;
  caseStudyImages?: any[];
  cacheEnabled?: boolean;
  maxRetries?: number;
  timeout?: number;
}

export interface StructuredContent {
  topic: string;
  slides: SlideContent[];
  metadata?: ContentMetadata;
}

export interface SlideContent {
  title?: string;
  subtitle?: string;
  body?: string;
  images?: SlideImage[];
  charts?: SlideChart[];
  tables?: SlideTable[];
  lists?: SlideList[];
  videos?: SlideVideo[];
  code?: SlideCode;
  quotes?: SlideQuote[];
  metadata?: ContentMetadata;
}

export interface SlideImage {
  id: string;
  url: string;
  alt: string;
  caption?: string;
  width?: number;
  height?: number;
  position?: 'hero' | 'content' | 'sidebar' | 'background';
}

export interface SlideChart {
  id: string;
  type: 'bar' | 'line' | 'pie' | 'doughnut' | 'area' | 'scatter' | 'radar';
  data: any;
  title?: string;
  description?: string;
  config?: any;
}

export interface SlideTable {
  id: string;
  headers: string[];
  rows: string[][];
  title?: string;
  description?: string;
}

export interface SlideList {
  id: string;
  type: 'bullet' | 'numbered' | 'checklist';
  items: string[];
  title?: string;
}

export interface SlideVideo {
  id: string;
  url: string;
  title?: string;
  description?: string;
  thumbnail?: string;
}

export interface SlideCode {
  id: string;
  language: string;
  code: string;
  title?: string;
  description?: string;
}

export interface SlideQuote {
  id: string;
  text: string;
  author?: string;
  source?: string;
}

export interface ContentMetadata {
  slideIndex?: number;
  totalSlides?: number;
  slidePurpose?: 'introduction' | 'content' | 'conclusion' | 'transition';
  audience?: string;
  presentationType?: string;
  brandGuidelines?: any;
}

export interface GenerationOptions {
  audience: string;
  presentationType: string;
  brandColors?: string[];
  brandGuidelines?: any;
  generateAI?: boolean;
  useExistingImages?: boolean;
  optimizeImages?: boolean;
  generateCharts?: boolean;
  addIcons?: boolean;
  createDiagrams?: boolean;
  useCache?: boolean;
  exportFormat?: 'html' | 'pdf' | 'images' | 'json';
  responsive?: boolean;
  accessibility?: boolean;
  performance?: 'fast' | 'balanced' | 'quality';
}

export interface ProcessedSlide {
  index: number;
  content: SlideContent;
  layout: any;
  html: string;
  theme: any;
  layoutScore: number;
  alternatives: any[];
}

export interface EnhancedSlide extends ProcessedSlide {
  visualEnhancements: any;
}

export interface CompiledSlides {
  html: string;
  css: string;
  slides: EnhancedSlide[];
  theme: any;
  metadata: {
    totalSlides: number;
    generatedAt: string;
    version: string;
    options?: GenerationOptions;
  };
}

export interface GeneratedSlides {
  slides: CompiledSlides;
  theme: any;
  metadata: SlideMetadata;
  exportOptions: ExportOptions;
  cacheKey?: string;
}

export interface SlideMetadata {
  topic: string;
  audience: string;
  presentationType: string;
  totalSlides: number;
  generatedAt: string;
  version: string;
  options: GenerationOptions;
  performance?: {
    generationTime: number;
    cacheHit: boolean;
  };
  error?: ErrorInfo;
  isFallback?: boolean;
}

export interface ExportOptions {
  html: boolean;
  pdf: boolean;
  images: boolean;
  css: boolean;
  json: boolean;
}

export interface ProgressUpdate {
  percentage: number;
  message: string;
  stage: 'theme' | 'layout' | 'visuals' | 'compilation' | 'complete' | 'error';
  details?: any;
  timestamp: number;
}

export interface ErrorInfo {
  type: 'theme' | 'layout' | 'visual' | 'compilation' | 'network' | 'unknown';
  message: string;
  code: string;
  details?: any;
  timestamp: number;
  retryable: boolean;
}

// Progress Tracking Types
export interface ProgressStage {
  name: string;
  weight: number;
  startTime?: number;
  endTime?: number;
  status: 'pending' | 'running' | 'completed' | 'error';
  progress: number;
  message: string;
}

export interface ProgressTrackerConfig {
  enableLogging?: boolean;
  enableMetrics?: boolean;
  maxRetries?: number;
  retryDelay?: number;
}

// Error Handling Types
export interface ErrorHandlerConfig {
  enableLogging?: boolean;
  enableReporting?: boolean;
  maxRetries?: number;
  retryDelay?: number;
  fallbackStrategies?: string[];
}

export interface ErrorContext {
  operation: string;
  stage: string;
  data?: any;
  options?: any;
  timestamp: number;
}

// Slide Renderer Types
export interface RenderOptions {
  includeCSS?: boolean;
  includeScripts?: boolean;
  responsive?: boolean;
  accessibility?: boolean;
  minify?: boolean;
  format?: 'html' | 'pdf' | 'images';
}

export interface ThemePreview {
  html: string;
  css: string;
  colors: {
    primary: string;
    secondary: string;
    accent: string;
    background: string;
    text: string;
  };
  typography: {
    heading: string;
    body: string;
  };
}

// Cache Types
export interface CacheEntry {
  key: string;
  data: any;
  timestamp: number;
  ttl: number;
  accessCount: number;
  lastAccessed: number;
}

export interface CacheConfig {
  maxSize: number;
  ttl: number;
  enableCompression?: boolean;
  enableMetrics?: boolean;
}

// Performance Types
export interface PerformanceMetrics {
  generationTime: number;
  memoryUsage: number;
  cacheHitRate: number;
  errorRate: number;
  averageSlideTime: number;
  totalSlides: number;
}

// Batch Processing Types
export interface BatchJob {
  id: string;
  status: 'pending' | 'running' | 'completed' | 'failed';
  totalItems: number;
  completedItems: number;
  failedItems: number;
  startTime: number;
  endTime?: number;
  results: any[];
  errors: ErrorInfo[];
}

export interface BatchOptions {
  maxConcurrency?: number;
  retryFailed?: boolean;
  maxRetries?: number;
  timeout?: number;
  onProgress?: (progress: ProgressUpdate) => void;
  onComplete?: (results: any[]) => void;
  onError?: (error: ErrorInfo) => void;
}

// Export Types
export interface ExportResult {
  format: string;
  data: string | Blob | Buffer;
  filename: string;
  size: number;
  metadata: {
    generatedAt: string;
    version: string;
    format: string;
  };
}

export interface PDFExportOptions {
  format: 'A4' | 'Letter' | 'Legal';
  orientation: 'portrait' | 'landscape';
  margins: {
    top: number;
    right: number;
    bottom: number;
    left: number;
  };
  quality: 'low' | 'medium' | 'high';
  includeBackgrounds?: boolean;
  printBackgrounds?: boolean;
}

export interface ImageExportOptions {
  format: 'png' | 'jpg' | 'webp';
  quality: number;
  width?: number;
  height?: number;
  scale?: number;
  background?: string;
}

// Validation Types
export interface ValidationResult {
  isValid: boolean;
  errors: ValidationError[];
  warnings: ValidationWarning[];
  suggestions: ValidationSuggestion[];
}

export interface ValidationError {
  field: string;
  message: string;
  code: string;
  severity: 'error' | 'critical';
}

export interface ValidationWarning {
  field: string;
  message: string;
  code: string;
  severity: 'warning';
}

export interface ValidationSuggestion {
  field: string;
  message: string;
  code: string;
  impact: 'low' | 'medium' | 'high';
}

// Analytics Types
export interface AnalyticsEvent {
  event: string;
  category: string;
  action: string;
  label?: string;
  value?: number;
  timestamp: number;
  sessionId: string;
  userId?: string;
  metadata?: any;
}

export interface AnalyticsMetrics {
  totalGenerations: number;
  averageGenerationTime: number;
  successRate: number;
  popularThemes: string[];
  popularLayouts: string[];
  errorDistribution: Record<string, number>;
  userSatisfaction: number;
} 