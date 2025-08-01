# Slide Generation Service

A comprehensive AI-powered slide generation service that orchestrates theme generation, layout selection, and visual content enhancement to create professional presentations.

## 🚀 Features

- **AI-Powered Theme Generation**: Contextual themes based on topic and audience
- **Smart Layout Selection**: Optimal layout selection for each slide type
- **Visual Content Enhancement**: Images, charts, icons, and diagrams
- **Progress Tracking**: Real-time progress updates with detailed stages
- **Error Handling**: Graceful fallbacks and user-friendly error messages
- **Caching**: Performance optimization with intelligent caching
- **Batch Processing**: Generate multiple presentations efficiently
- **Export Options**: HTML, PDF, and image export capabilities

## 📦 Installation

```bash
# Import the service
import { 
  SlideGenerationService, 
  createSlideGenerationService,
  createGenerationOptions 
} from './core';
```

## 🎯 Quick Start

```typescript
// Create service instance
const service = createSlideGenerationService('your-openai-key');

// Define your content
const content = {
  topic: 'Digital Transformation Strategy',
  slides: [
    {
      title: 'Executive Summary',
      body: 'Our digital transformation initiative aims to modernize business processes.',
      lists: [
        {
          id: 'key-points',
          type: 'bullet',
          items: [
            'Increase efficiency by 30%',
            'Improve customer satisfaction',
            'Reduce costs by 25%'
          ]
        }
      ]
    }
  ]
};

// Define generation options
const options = createGenerationOptions({
  audience: 'executives',
  presentationType: 'strategy',
  generateCharts: true,
  addIcons: true
});

// Generate presentation
const result = await service.generateSlides(content, options, (progress) => {
  console.log(`Progress: ${progress.percentage}% - ${progress.message}`);
});

console.log('Presentation generated!', result);
```

## 🏗️ Architecture

The service integrates three main components:

### 1. Theme Engine
- Generates contextual themes based on topic and audience
- Provides fallback themes when AI generation fails
- Supports custom brand colors and typography

### 2. Smart Layout Engine
- Analyzes content to select optimal layouts
- Provides responsive and accessible templates
- Handles content overflow and optimization

### 3. Visual Content Generator
- Integrates existing case study images
- Generates AI images when needed
- Creates charts, icons, and diagrams
- Optimizes images for presentation format

## 📋 API Reference

### SlideGenerationService

#### Constructor
```typescript
new SlideGenerationService(config: ServiceConfig)
```

#### Methods

##### `generateSlides(content, options, onProgress?)`
Main method to generate slides with full orchestration.

```typescript
async generateSlides(
  structuredContent: StructuredContent,
  options: GenerationOptions,
  onProgress?: (progress: ProgressUpdate) => void
): Promise<GeneratedSlides>
```

##### `generateThemePreview(topic, audience, brandColors?)`
Generate a preview of the theme before full generation.

```typescript
async generateThemePreview(
  topic: string,
  audience: string,
  brandColors?: string[]
): Promise<ThemePreview>
```

##### `batchGenerateSlides(contentBatch, options, onProgress?)`
Generate multiple presentations in batch.

```typescript
async batchGenerateSlides(
  contentBatch: StructuredContent[],
  options: GenerationOptions,
  onProgress?: (progress: ProgressUpdate) => void
): Promise<GeneratedSlides[]>
```

### Helper Functions

#### `createSlideGenerationService(openaiKey, caseStudyImages?, config?)`
Creates a configured service instance.

#### `createGenerationOptions(options?)`
Creates generation options with sensible defaults.

## 📊 Progress Tracking

The service provides detailed progress tracking through callbacks:

```typescript
const result = await service.generateSlides(content, options, (progress) => {
  console.log(`Stage: ${progress.stage}`);
  console.log(`Progress: ${progress.percentage}%`);
  console.log(`Message: ${progress.message}`);
  console.log(`Details:`, progress.details);
});
```

### Progress Stages
- `theme` (20%): Theme generation and selection
- `layout` (40%): Layout analysis and selection
- `visuals` (60%): Visual content enhancement
- `compilation` (80%): Final compilation and optimization
- `complete` (100%): Generation completed
- `error`: Error occurred

## 🛡️ Error Handling

The service includes comprehensive error handling:

### Error Types
- `theme`: Theme generation failures
- `layout`: Layout selection failures
- `visual`: Visual content generation failures
- `compilation`: Compilation failures
- `network`: Network-related errors
- `unknown`: Unknown errors

### Fallback Strategies
- `useDefaults`: Use default themes and layouts
- `simplify`: Simplify complex operations
- `skip`: Skip problematic features
- `retry`: Retry with exponential backoff

### Example Error Handling
```typescript
try {
  const result = await service.generateSlides(content, options);
  // Handle success
} catch (error) {
  if (error.metadata?.isFallback) {
    console.log('Generated with fallback options');
  } else {
    console.error('Generation failed:', error.message);
  }
}
```

## 🎨 Customization

### Theme Customization
```typescript
const options = createGenerationOptions({
  audience: 'developers',
  presentationType: 'technical',
  brandColors: ['#1f2937', '#3b82f6', '#10b981'],
  accessibility: true,
  responsive: true
});
```

### Visual Enhancement Options
```typescript
const options = createGenerationOptions({
  generateAI: true,        // Enable AI image generation
  useExistingImages: true, // Use case study images
  optimizeImages: true,    // Optimize images for web
  generateCharts: true,    // Generate charts from data
  addIcons: true,          // Add contextual icons
  createDiagrams: true     // Create process diagrams
});
```

## 📤 Export Options

### HTML Export
```typescript
const result = await service.generateSlides(content, options);
const html = result.slides.html;
const css = result.slides.css;
```

### PDF Export
```typescript
const renderer = new SlideRenderer();
const pdfResult = await renderer.exportToPDF(
  result.slides.slides,
  result.slides.css,
  {
    format: 'A4',
    orientation: 'landscape',
    quality: 'high'
  }
);
```

### Image Export
```typescript
const imageResults = await renderer.exportToImages(
  result.slides.slides,
  result.slides.css,
  {
    format: 'png',
    quality: 0.9,
    width: 1920,
    height: 1080
  }
);
```

## 🔧 Configuration

### Service Configuration
```typescript
const config = {
  openaiKey: 'your-api-key',
  caseStudyImages: [], // Array of case study images
  cacheEnabled: true,
  maxRetries: 3,
  timeout: 30000,
  enableLogging: true,
  enableMetrics: true
};
```

### Generation Options
```typescript
const options = {
  audience: 'general',           // Target audience
  presentationType: 'business',  // Presentation type
  brandColors: [],              // Custom brand colors
  brandGuidelines: {},          // Brand guidelines
  generateAI: true,             // Enable AI features
  useExistingImages: true,      // Use existing images
  optimizeImages: true,         // Optimize images
  generateCharts: true,         // Generate charts
  addIcons: true,               // Add icons
  createDiagrams: true,         // Create diagrams
  useCache: true,               // Enable caching
  exportFormat: 'html',         // Export format
  responsive: true,             // Responsive design
  accessibility: true,          // Accessibility features
  performance: 'balanced'       // Performance mode
};
```

## 📈 Performance

### Caching
The service includes intelligent caching to improve performance:

```typescript
// Check cache statistics
const stats = service.getCacheStats();
console.log(`Cache size: ${stats.size}`);
console.log(`Cache keys: ${stats.keys}`);

// Clear cache
service.clearCache();
```

### Performance Modes
- `fast`: Optimized for speed, minimal features
- `balanced`: Balanced performance and features
- `quality`: Optimized for quality, full features

## 🔍 Monitoring

### Progress Tracking
```typescript
const tracker = new ProgressTracker();
tracker.start('Generating presentation...', (progress) => {
  console.log(`Progress: ${progress.percentage}%`);
});
```

### Error Monitoring
```typescript
const errorHandler = new ErrorHandler();
const stats = errorHandler.getErrorStats();
console.log(`Total errors: ${stats.total}`);
console.log(`Errors by type:`, stats.byType);
```

## 📝 Examples

See `example-usage.ts` for comprehensive examples including:

- Basic presentation generation
- Technical presentations
- Marketing presentations
- Batch generation
- Error handling
- Custom theme generation

## 🤝 Contributing

1. Follow the existing code structure
2. Add comprehensive error handling
3. Include progress tracking for long operations
4. Add fallback strategies for failures
5. Update documentation for new features

## 📄 License

This project is part of the AI-powered presentation generation system.

## 🆘 Support

For issues and questions:
1. Check the error handling documentation
2. Review the example usage files
3. Check the progress tracking for debugging
4. Verify your configuration options 