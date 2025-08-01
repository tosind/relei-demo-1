import { 
  StructuredContent, 
  GenerationOptions, 
  GeneratedSlides, 
  ProcessedSlide, 
  EnhancedSlide, 
  CompiledSlides,
  ServiceConfig,
  ProgressUpdate,
  ExportOptions,
  SlideMetadata
} from './types';

export class SlideGenerationService {
  private cache: Map<string, any> = new Map();
  private openaiKey: string;
  private caseStudyImages: any[];

  constructor(config: ServiceConfig) {
    this.openaiKey = config.openaiKey;
    this.caseStudyImages = config.caseStudyImages || [];
  }

  /**
   * Main method to generate slides with full orchestration
   */
  async generateSlides(
    structuredContent: StructuredContent,
    options: GenerationOptions,
    onProgress?: (progress: ProgressUpdate) => void
  ): Promise<GeneratedSlides> {
    const cacheKey = this.generateCacheKey(structuredContent, options);
    
    // Check cache first
    if (options.useCache && this.cache.has(cacheKey)) {
      return this.cache.get(cacheKey);
    }

    try {
      // Update progress
      onProgress?.({ 
        percentage: 10, 
        message: 'Processing structured content...',
        stage: 'theme',
        timestamp: Date.now()
      });

      // Step 1: Generate theme (20%)
      onProgress?.({ 
        percentage: 20, 
        message: 'Creating theme...',
        stage: 'theme',
        timestamp: Date.now()
      });
      const theme = await this.generateTheme(
        structuredContent.topic,
        options.audience,
        options.brandColors
      );

      // Step 2: Process each slide (60%)
      onProgress?.({ 
        percentage: 40, 
        message: 'Designing layouts...',
        stage: 'layout',
        timestamp: Date.now()
      });
      const slides = await this.processSlides(
        structuredContent.slides,
        theme,
        options
      );

      // Step 3: Enhance with visuals (80%)
      onProgress?.({ 
        percentage: 80, 
        message: 'Adding visual elements...',
        stage: 'visuals',
        timestamp: Date.now()
      });
      const enhancedSlides = await this.enhanceSlides(slides, theme, options);

      // Step 4: Final compilation (100%)
      onProgress?.({ 
        percentage: 100, 
        message: 'Finalizing presentation...',
        stage: 'compilation',
        timestamp: Date.now()
      });
      const finalSlides = await this.compileSlides(enhancedSlides, theme, options);

      const result: GeneratedSlides = {
        slides: finalSlides,
        theme: theme,
        metadata: this.generateMetadata(structuredContent, options),
        exportOptions: this.getExportOptions(finalSlides.slides),
        cacheKey: cacheKey
      };

      // Cache the result
      if (options.useCache) {
        this.cache.set(cacheKey, result);
      }

      return result;

    } catch (error) {
      console.error('Slide generation error:', error);
      throw error;
    }
  }

  /**
   * Generate theme with fallback handling
   */
  async generateTheme(
    topic: string,
    audience: string,
    brandColors?: string[]
  ): Promise<any> {
    // Return a simple theme for now
    return {
      id: 'simple-theme',
      name: 'Professional Theme',
      colors: {
        primary: '#2563eb',
        secondary: '#64748b',
        accent: '#f59e0b',
        background: '#ffffff',
        text: '#1e293b',
        muted: '#94a3b8'
      },
      typography: {
        headings: 'Inter, system-ui, sans-serif',
        body: 'Inter, system-ui, sans-serif',
        accent: 'Inter, system-ui, sans-serif'
      }
    };
  }

  /**
   * Process slides with layout selection
   */
  private async processSlides(
    slideContents: any[],
    theme: any,
    options: GenerationOptions
  ): Promise<ProcessedSlide[]> {
    const processed: ProcessedSlide[] = [];

    for (let i = 0; i < slideContents.length; i++) {
      const slideContent = slideContents[i];
      
      // Simple layout selection based on content
      const layout = this.selectLayout(slideContent);
      
      // Generate HTML structure
      const html = this.generateSlideHTML(slideContent, layout, theme);

      processed.push({
        index: i,
        content: slideContent,
        layout: layout,
        html: html,
        theme: theme,
        layoutScore: 0.8,
        alternatives: []
      });
    }

    return processed;
  }

  /**
   * Enhance slides with visual content
   */
  private async enhanceSlides(
    slides: ProcessedSlide[],
    theme: any,
    options: GenerationOptions
  ): Promise<EnhancedSlide[]> {
    const enhanced: EnhancedSlide[] = [];

    for (const slide of slides) {
      const visualEnhancements = {
        icons: [],
        images: [],
        charts: [],
        diagrams: []
      };

      enhanced.push({
        ...slide,
        visualEnhancements
      });
    }

    return enhanced;
  }

  /**
   * Compile slides into final format
   */
  private async compileSlides(
    slides: EnhancedSlide[],
    theme: any,
    options: GenerationOptions
  ): Promise<CompiledSlides> {
    const compiledSlides = slides.map(slide => ({
      ...slide,
      id: `slide-${slide.index + 1}`
    }));

    return {
      slides: compiledSlides,
      css: this.generateCSS(theme),
      theme: theme
    };
  }

  /**
   * Select layout based on content
   */
  private selectLayout(content: any): any {
    if (content.title && !content.body) return { type: 'title' };
    if (content.body && content.body.length > 200) return { type: 'title-content' };
    if (content.lists && content.lists.length > 0) return { type: 'title-list' };
    if (content.images && content.images.length > 0) return { type: 'title-image' };
    return { type: 'title-content' };
  }

  /**
   * Generate HTML for a slide
   */
  private generateSlideHTML(content: any, layout: any, theme: any): string {
    const title = content.title || 'Slide Title';
    const body = content.body || 'Slide content goes here...';
    
    return `
      <div class="slide ${layout.type}" style="background-color: ${theme.colors.background}; color: ${theme.colors.text};">
        <h1 style="color: ${theme.colors.primary}; font-family: ${theme.typography.headings};">${title}</h1>
        <div class="content" style="font-family: ${theme.typography.body};">${body}</div>
      </div>
    `;
  }

  /**
   * Generate CSS for the theme
   */
  private generateCSS(theme: any): string {
    return `
      .slide {
        padding: 2rem;
        min-height: 100vh;
        display: flex;
        flex-direction: column;
        justify-content: center;
      }
      
      .slide h1 {
        font-size: 3rem;
        margin-bottom: 2rem;
        font-weight: bold;
      }
      
      .slide .content {
        font-size: 1.5rem;
        line-height: 1.6;
      }
    `;
  }

  /**
   * Generate metadata for the presentation
   */
  private generateMetadata(
    structuredContent: StructuredContent, 
    options: GenerationOptions
  ): SlideMetadata {
    return {
      totalSlides: structuredContent.slides.length,
      generationTime: Date.now(),
      model: 'SlideGenerationService',
      version: '1.0.0',
      options: options
    };
  }

  /**
   * Get export options
   */
  private getExportOptions(slides: any[]): ExportOptions {
    return {
      format: 'html',
      includeCSS: true,
      includeImages: true,
      responsive: true
    };
  }

  /**
   * Generate cache key
   */
  private generateCacheKey(
    structuredContent: StructuredContent, 
    options: GenerationOptions
  ): string {
    const contentHash = JSON.stringify(structuredContent);
    const optionsHash = JSON.stringify(options);
    return `${contentHash}-${optionsHash}`;
  }

  /**
   * Clear cache
   */
  clearCache(): void {
    this.cache.clear();
  }

  /**
   * Get cache stats
   */
  getCacheStats(): { size: number; keys: string[] } {
    return {
      size: this.cache.size,
      keys: Array.from(this.cache.keys())
    };
  }
} 