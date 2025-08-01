// AISlideGenerator.ts - Complete Single Module Implementation
// Production-ready slide generation with all features consolidated

// ============================================================================
// INTERFACES & TYPES
// ============================================================================

interface SlideTheme {
  id: string;
  name: string;
  colors: {
    primary: string;
    secondary: string;
    accent: string;
    background: string;
    text: string;
    surface: string;
  };
  fonts: {
    heading: string;
    body: string;
  };
  style: 'business' | 'creative' | 'tech' | 'academic' | 'modern';
  animations: {
    typing: boolean;
    fadeIn: boolean;
    slideIn: boolean;
  };
}

interface SlideLayout {
  id: string;
  name: string;
  type: 'hero' | 'two-column' | 'feature-grid' | 'timeline' | 'chart-focus' | 'comparison' | 'image-left' | 'image-right';
  description: string;
  bestFor: string[];
  contentSlots: {
    title: boolean;
    subtitle: boolean;
    content: boolean;
    image: boolean;
    chart: boolean;
  };
}

interface SlideContent {
  id: string;
  title: string;
  subtitle?: string;
  content: string[];
  images?: string[];
  charts?: any[];
  layout: string;
  theme: string;
  animations: AnimationConfig;
  metadata?: {
    duration?: number;
    transition?: string;
    notes?: string;
  };
}

interface AnimationConfig {
  typing: boolean;
  speed: number;
  stagger: number;
  fadeIn: boolean;
  slideIn: boolean;
  delay: number;
}

interface VisualElement {
  type: 'icon' | 'image' | 'chart' | 'diagram';
  content: string;
  position: 'left' | 'right' | 'center' | 'background';
  size: 'small' | 'medium' | 'large';
}

interface AIGenerationConfig {
  openaiKey?: string;
  geminiKey?: string;
  useExistingImages: boolean;
  generateAI: boolean;
  optimizeImages: boolean;
}

// ============================================================================
// MAIN AISLIDEGENERATOR CLASS
// ============================================================================

export class AISlideGenerator {
  private themes: SlideTheme[] = [
    {
      id: 'business',
      name: 'Business Professional',
      colors: {
        primary: '#1E40AF',
        secondary: '#64748B',
        accent: '#059669',
        background: '#F8FAFC',
        text: '#1F2937',
        surface: '#FFFFFF'
      },
      fonts: {
        heading: 'Inter, system-ui, sans-serif',
        body: 'Inter, system-ui, sans-serif'
      },
      style: 'business',
      animations: { typing: true, fadeIn: true, slideIn: true }
    },
    {
      id: 'creative',
      name: 'Creative Agency',
      colors: {
        primary: '#DC2626',
        secondary: '#7C3AED',
        accent: '#F59E0B',
        background: '#FEF3C7',
        text: '#1F2937',
        surface: '#FFFFFF'
      },
      fonts: {
        heading: 'Playfair Display, serif',
        body: 'Inter, system-ui, sans-serif'
      },
      style: 'creative',
      animations: { typing: true, fadeIn: true, slideIn: true }
    },
    {
      id: 'tech',
      name: 'Tech Startup',
      colors: {
        primary: '#0F172A',
        secondary: '#3B82F6',
        accent: '#10B981',
        background: '#0F172A',
        text: '#FFFFFF',
        surface: '#1E293B'
      },
      fonts: {
        heading: 'Inter, system-ui, sans-serif',
        body: 'Inter, system-ui, sans-serif'
      },
      style: 'tech',
      animations: { typing: true, fadeIn: true, slideIn: true }
    },
    {
      id: 'academic',
      name: 'Academic Research',
      colors: {
        primary: '#7C2D12',
        secondary: '#92400E',
        accent: '#B45309',
        background: '#FEF7ED',
        text: '#1F2937',
        surface: '#FFFFFF'
      },
      fonts: {
        heading: 'Playfair Display, serif',
        body: 'Inter, system-ui, sans-serif'
      },
      style: 'academic',
      animations: { typing: true, fadeIn: true, slideIn: true }
    },
    {
      id: 'modern',
      name: 'Modern Minimal',
      colors: {
        primary: '#6366F1',
        secondary: '#8B5CF6',
        accent: '#EC4899',
        background: '#FAFAFA',
        text: '#111827',
        surface: '#FFFFFF'
      },
      fonts: {
        heading: 'Inter, system-ui, sans-serif',
        body: 'Inter, system-ui, sans-serif'
      },
      style: 'modern',
      animations: { typing: true, fadeIn: true, slideIn: true }
    }
  ];

  private layouts: SlideLayout[] = [
    {
      id: 'hero',
      name: 'Hero Banner',
      type: 'hero',
      description: 'Center-focused with large title and impact',
      bestFor: ['introduction', 'title', 'conclusion'],
      contentSlots: { title: true, subtitle: true, content: false, image: true, chart: false }
    },
    {
      id: 'two-column',
      name: 'Two Column',
      type: 'two-column',
      description: 'Split content with text and visual balance',
      bestFor: ['content', 'comparison', 'features'],
      contentSlots: { title: true, subtitle: false, content: true, image: true, chart: false }
    },
    {
      id: 'feature-grid',
      name: 'Feature Grid',
      type: 'feature-grid',
      description: 'Multiple items in organized grid layout',
      bestFor: ['services', 'benefits', 'team', 'features'],
      contentSlots: { title: true, subtitle: false, content: true, image: true, chart: false }
    },
    {
      id: 'timeline',
      name: 'Timeline Flow',
      type: 'timeline',
      description: 'Sequential content with visual flow',
      bestFor: ['process', 'history', 'roadmap', 'steps'],
      contentSlots: { title: true, subtitle: false, content: true, image: true, chart: false }
    },
    {
      id: 'chart-focus',
      name: 'Chart Focus',
      type: 'chart-focus',
      description: 'Data visualization with supporting text',
      bestFor: ['data', 'analytics', 'results', 'metrics'],
      contentSlots: { title: true, subtitle: false, content: true, image: false, chart: true }
    },
    {
      id: 'comparison',
      name: 'Comparison',
      type: 'comparison',
      description: 'Side-by-side comparison layout',
      bestFor: ['comparison', 'before-after', 'options'],
      contentSlots: { title: true, subtitle: false, content: true, image: true, chart: false }
    },
    {
      id: 'image-left',
      name: 'Image Left',
      type: 'image-left',
      description: 'Image on left, content on right',
      bestFor: ['visual', 'demonstration', 'showcase'],
      contentSlots: { title: true, subtitle: false, content: true, image: true, chart: false }
    },
    {
      id: 'image-right',
      name: 'Image Right',
      type: 'image-right',
      description: 'Content on left, image on right',
      bestFor: ['visual', 'demonstration', 'showcase'],
      contentSlots: { title: true, subtitle: false, content: true, image: true, chart: false }
    }
  ];

  private config: AIGenerationConfig;
  private caseStudyImages: string[] = [];

  constructor(config: AIGenerationConfig = {
    useExistingImages: true,
    generateAI: true,
    optimizeImages: true
  }) {
    this.config = config;
  }

  // ============================================================================
  // MAIN GENERATION METHOD
  // ============================================================================

  async generateFromStructuredContent(content: any): Promise<SlideContent[]> {
    try {
      console.log('🚀 AISlideGenerator: Starting generation...');
      
      // Extract case study images if available
              if (content.caseStudyImages) {
          this.caseStudyImages = content.caseStudyImages;
          console.log(`🖼️ Found ${this.caseStudyImages.length} case study images from content`);
          console.log(`🖼️ Content images:`, this.caseStudyImages.map(img => typeof img === 'string' ? img.substring(0, 50) + '...' : 'non-string image data'));
        } else {
          console.log('🖼️ No case study images found in content object');
        }
        
        // Also check for images in the slides data
        if (content.slides) {
          const slideImages = content.slides.flatMap((slide: any) => slide.images || []);
          if (slideImages.length > 0) {
            console.log(`🖼️ Found ${slideImages.length} images in slide data`);
            this.caseStudyImages = [...(this.caseStudyImages || []), ...slideImages];
          }
        }

      const slides: SlideContent[] = [];
      const theme = this.selectTheme(JSON.stringify(content));
      
      // First, create a title slide
      console.log('🎬 Creating title slide...');
      const titleSlide: SlideContent = {
        id: 'slide-title',
        title: content.topic || 'Case Study Presentation',
        subtitle: 'Executive Summary & Key Insights',
        content: [content.summary || 'A comprehensive analysis of challenges, solutions, and outcomes.'],
        layout: 'hero',
        theme: theme.id,
        images: this.caseStudyImages.slice(0, 1), // Use first image as background if available
        charts: [],
        animations: {
          typing: true,
          speed: 50,
          stagger: 300,
          fadeIn: true,
          slideIn: true,
          delay: 0
        },
        metadata: {
          duration: 30,
          transition: 'slide',
          notes: 'Title slide with case study overview'
        }
      };
      
      slides.push(titleSlide);
      console.log('✅ Title slide created');
      
      // Process each slide from structured content
      const slideData = content.slides || content.sections || [];
      
      console.log('📋 Processing slide data:', slideData.length, 'items');
      
      for (let index = 0; index < slideData.length; index++) {
        const slideDataItem = slideData[index];
        console.log(`📄 Processing slide ${index + 1}:`, slideDataItem);
        
        // Extract content from the slide data
        let slideContent = '';
        if (slideDataItem.body) {
          slideContent = slideDataItem.body;
        } else if (slideDataItem.content) {
          slideContent = Array.isArray(slideDataItem.content) 
            ? slideDataItem.content.join('\n\n') 
            : slideDataItem.content;
        } else {
          slideContent = 'Content will be added here...';
        }
        
        console.log(`📝 Extracted content for slide ${index + 1}:`, slideContent.substring(0, 100) + '...');
        
        const hasSlideImages = slideDataItem.images && slideDataItem.images.length > 0;
        const layout = this.selectLayout(index, slideDataItem.type || 'content', slideData.length, hasSlideImages);
        const visuals = await this.generateVisualElements(slideContent);
        
        // Combine slide-specific images with generated visuals
        const slideImages = [...(slideDataItem.images || []), ...visuals.images];
        console.log(`🖼️ Slide ${index + 1} combined images:`, slideImages.length);
        console.log(`🎨 Selected layout for slide ${index + 1}:`, layout.id, hasSlideImages ? '(has images)' : '(no images)');
        
        // Determine if this slide should have an image background
        const shouldUseImageBackground = index === 0 && this.caseStudyImages.length > 0; // First content slide gets image background
        const backgroundImage = shouldUseImageBackground ? this.caseStudyImages[0] : null;
        
        console.log(`🖼️ Slide ${index + 1} background image:`, backgroundImage ? 'Yes' : 'No');
        
        const slide: SlideContent = {
          id: `slide-${index + 2}`, // Offset by 1 for title slide
          title: slideDataItem.title || `Slide ${index + 1}`,
          subtitle: slideDataItem.subtitle,
          content: [slideContent], // Store as array of strings
          images: slideImages,
          charts: visuals.charts,
          layout: layout.id,
          theme: theme.id,
          animations: {
            typing: true,
            speed: 50,
            stagger: 300,
            fadeIn: true,
            slideIn: true,
            delay: index * 200
          },
          metadata: {
            duration: 30,
            transition: 'slide',
            notes: slideDataItem.notes
          }
        };
        
        slides.push(slide);
      }

      console.log(`✅ AISlideGenerator: Generated ${slides.length} slides`);
      return slides;
      
      } catch (error) {
    console.error('❌ AISlideGenerator: Generation failed:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    throw new Error(`Slide generation failed: ${errorMessage}`);
  }
  }

  // ============================================================================
  // THEME ENGINE
  // ============================================================================

  private selectTheme(content: string, audience?: string): SlideTheme {
    const contentLower = content.toLowerCase();
    
    // Business/Corporate content
    if (contentLower.includes('business') || contentLower.includes('corporate') || 
        contentLower.includes('strategy') || contentLower.includes('finance') ||
        contentLower.includes('bank') || contentLower.includes('enterprise')) {
      return this.themes.find(t => t.id === 'business')!;
    }
    
    // Creative/Design content
    if (contentLower.includes('creative') || contentLower.includes('design') || 
        contentLower.includes('brand') || contentLower.includes('marketing') ||
        contentLower.includes('agency') || contentLower.includes('art')) {
      return this.themes.find(t => t.id === 'creative')!;
    }
    
    // Tech/Software content
    if (contentLower.includes('tech') || contentLower.includes('software') || 
        contentLower.includes('ai') || contentLower.includes('development') ||
        contentLower.includes('startup') || contentLower.includes('digital')) {
      return this.themes.find(t => t.id === 'tech')!;
    }
    
    // Academic/Research content
    if (contentLower.includes('research') || contentLower.includes('study') || 
        contentLower.includes('academic') || contentLower.includes('analysis') ||
        contentLower.includes('data') || contentLower.includes('report')) {
      return this.themes.find(t => t.id === 'academic')!;
    }
    
    // Default to modern for general content
    return this.themes.find(t => t.id === 'modern')!;
  }

  // ============================================================================
  // LAYOUT ENGINE
  // ============================================================================

  private selectLayout(slideIndex: number, contentType: string, totalSlides: number, hasImages?: boolean): SlideLayout {
    // First slide - always hero
    if (slideIndex === 0) {
      return this.layouts.find(l => l.id === 'hero')!;
    }
    
    // Last slide - hero for conclusion
    if (slideIndex === totalSlides - 1) {
      return this.layouts.find(l => l.id === 'hero')!;
    }
    
    // Content-based selection
    const contentLower = contentType.toLowerCase();
    
    if (contentLower.includes('process') || contentLower.includes('steps') || 
        contentLower.includes('timeline') || contentLower.includes('flow')) {
      return this.layouts.find(l => l.id === 'timeline')!;
    }
    
    if (contentLower.includes('features') || contentLower.includes('benefits') || 
        contentLower.includes('services') || contentLower.includes('capabilities')) {
      return this.layouts.find(l => l.id === 'feature-grid')!;
    }
    
    if (contentLower.includes('data') || contentLower.includes('metrics') || 
        contentLower.includes('results') || contentLower.includes('analytics')) {
      return this.layouts.find(l => l.id === 'chart-focus')!;
    }
    
    if (contentLower.includes('comparison') || contentLower.includes('vs') || 
        contentLower.includes('before') || contentLower.includes('after')) {
      return this.layouts.find(l => l.id === 'comparison')!;
    }
    
    // Prefer image-left or image-right layouts when images are available
    if (hasImages) {
      const imageLayouts = ['image-left', 'image-right'];
      const randomLayout = imageLayouts[Math.floor(Math.random() * imageLayouts.length)];
      return this.layouts.find(l => l.id === randomLayout) || this.layouts.find(l => l.id === 'two-column')!;
    }
    
    // Default to two-column for content slides
    return this.layouts.find(l => l.id === 'two-column')!;
  }

  // ============================================================================
  // VISUAL ENHANCER
  // ============================================================================

  private async generateVisualElements(content: string): Promise<{icons: string[], images: string[], charts: any[]}> {
    const icons: string[] = [];
    const images: string[] = [];
    const charts: any[] = [];
    
    // Icon suggestions based on content
    const contentLower = content.toLowerCase();
    
    if (contentLower.includes('growth') || contentLower.includes('increase') || contentLower.includes('trend')) {
      icons.push('📈');
    }
    if (contentLower.includes('team') || contentLower.includes('people') || contentLower.includes('collaboration')) {
      icons.push('👥');
    }
    if (contentLower.includes('security') || contentLower.includes('protection') || contentLower.includes('safety')) {
      icons.push('🛡️');
    }
    if (contentLower.includes('speed') || contentLower.includes('fast') || contentLower.includes('performance')) {
      icons.push('⚡');
    }
    if (contentLower.includes('money') || contentLower.includes('revenue') || contentLower.includes('profit')) {
      icons.push('💰');
    }
    if (contentLower.includes('time') || contentLower.includes('schedule') || contentLower.includes('deadline')) {
      icons.push('⏰');
    }
    if (contentLower.includes('location') || contentLower.includes('global') || contentLower.includes('worldwide')) {
      icons.push('🌍');
    }
    if (contentLower.includes('innovation') || contentLower.includes('idea') || contentLower.includes('creative')) {
      icons.push('💡');
    }
    if (contentLower.includes('success') || contentLower.includes('achievement') || contentLower.includes('win')) {
      icons.push('🏆');
    }
    if (contentLower.includes('technology') || contentLower.includes('digital') || contentLower.includes('ai')) {
      icons.push('🤖');
    }
    
    // Use case study images if available - distribute them across slides
    if (this.caseStudyImages.length > 0) {
      console.log(`🖼️ Found ${this.caseStudyImages.length} case study images`);
      console.log(`🖼️ Case study images:`, this.caseStudyImages.map(img => typeof img === 'string' ? img.substring(0, 50) + '...' : 'non-string image data'));
      // Randomly select 1-2 images for variety across slides
      const imageCount = Math.min(2, this.caseStudyImages.length);
      const startIndex = Math.floor(Math.random() * Math.max(1, this.caseStudyImages.length - imageCount + 1));
      const relevantImages = this.caseStudyImages.slice(startIndex, startIndex + imageCount);
      images.push(...relevantImages);
      console.log(`🖼️ Added ${relevantImages.length} images to slide (from index ${startIndex})`);
      console.log(`🖼️ Selected images:`, relevantImages.map(img => typeof img === 'string' ? img.substring(0, 50) + '...' : 'non-string image data'));
    } else {
      console.log('🖼️ No case study images available');
    }
    
    // Generate charts for data-related content
    if (contentLower.includes('data') || contentLower.includes('metrics') || 
        contentLower.includes('results') || contentLower.includes('analytics')) {
      charts.push({
        type: 'bar',
        data: [65, 78, 90, 85, 92],
        labels: ['Q1', 'Q2', 'Q3', 'Q4', 'Q5'],
        title: 'Performance Metrics'
      });
    }
    
    console.log(`🎨 Generated visual elements: ${icons.length} icons, ${images.length} images, ${charts.length} charts`);
    return { icons, images, charts };
  }

  // ============================================================================
  // ANIMATION CONTROLLER
  // ============================================================================

  async animateSlideContent(slideElement: HTMLElement, config: AnimationConfig): Promise<void> {
    try {
      const elements = slideElement.querySelectorAll('[data-animate="type"]');
      
      for (let i = 0; i < elements.length; i++) {
        const element = elements[i] as HTMLElement;
        const delay = i * config.stagger + config.delay;
        
        await new Promise(resolve => setTimeout(resolve, delay));
        await this.typeText(element, element.textContent || '', config.speed);
      }
      
      // Fade in animations
      if (config.fadeIn) {
        const fadeElements = slideElement.querySelectorAll('[data-animate="fade"]');
        fadeElements.forEach((el, index) => {
          setTimeout(() => {
            (el as HTMLElement).style.opacity = '1';
            (el as HTMLElement).style.transform = 'translateY(0)';
          }, index * 200);
        });
      }
      
    } catch (error) {
      console.warn('Animation failed:', error);
    }
  }

  private async typeText(element: HTMLElement, text: string, speed: number): Promise<void> {
    return new Promise((resolve) => {
      let i = 0;
      element.textContent = '';
      element.classList.add('typing-cursor');
      
      const typeInterval = setInterval(() => {
        if (i < text.length) {
          element.textContent += text.charAt(i);
          i++;
        } else {
          element.classList.remove('typing-cursor');
          clearInterval(typeInterval);
          resolve();
        }
      }, speed);
    });
  }

  // ============================================================================
  // CSS GENERATION
  // ============================================================================

  generateThemeCSS(theme: SlideTheme): string {
    return `
      .slide-theme-${theme.id} {
        --primary-color: ${theme.colors.primary};
        --secondary-color: ${theme.colors.secondary};
        --accent-color: ${theme.colors.accent};
        --background-color: ${theme.colors.background};
        --text-color: ${theme.colors.text};
        --surface-color: ${theme.colors.surface};
        --font-heading: ${theme.fonts.heading};
        --font-body: ${theme.fonts.body};
        
        background: var(--background-color);
        color: var(--text-color);
        font-family: var(--font-body);
        transition: all 0.3s ease;
      }
      
      .slide-theme-${theme.id} h1, 
      .slide-theme-${theme.id} h2, 
      .slide-theme-${theme.id} h3 {
        font-family: var(--font-heading);
        color: var(--primary-color);
        margin: 0;
        line-height: 1.2;
      }
      
      .slide-theme-${theme.id} .accent {
        color: var(--accent-color);
      }
      
      .slide-theme-${theme.id} .primary-bg {
        background-color: var(--primary-color);
        color: white;
      }
      
      .slide-theme-${theme.id} .surface {
        background-color: var(--surface-color);
        border-radius: 8px;
        padding: 20px;
        box-shadow: 0 2px 8px rgba(0,0,0,0.1);
      }
      
      .slide-theme-${theme.id} [data-animate="fade"] {
        opacity: 0;
        transform: translateY(20px);
        transition: opacity 0.6s ease, transform 0.6s ease;
      }
      
      .slide-theme-${theme.id} .typing-cursor::after {
        content: '|';
        animation: blink 1s infinite;
      }
      
      @keyframes blink {
        0%, 50% { opacity: 1; }
        51%, 100% { opacity: 0; }
      }
    `;
  }

  generateLayoutCSS(): string {
    return `
      .slide-container {
        width: 100%;
        height: 100vh;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 40px;
        box-sizing: border-box;
      }
      
      .layout-hero {
        text-align: center;
        max-width: 800px;
      }
      
      .layout-hero h1 {
        font-size: 3.5rem;
        margin-bottom: 1rem;
      }
      
      .layout-hero h2 {
        font-size: 1.5rem;
        color: var(--secondary-color);
        margin-bottom: 2rem;
      }
      
      .layout-two-column {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 40px;
        align-items: center;
        max-width: 1200px;
        width: 100%;
      }
      
      .layout-two-column .content {
        padding-right: 20px;
      }
      
      .layout-two-column .visual {
        display: flex;
        flex-direction: column;
        gap: 20px;
      }
      
      .layout-two-column .visual img {
        width: 100%;
        height: 300px;
        object-fit: cover;
        border-radius: 8px;
      }
      
      .layout-feature-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
        gap: 30px;
        max-width: 1200px;
        width: 100%;
      }
      
      .layout-feature-grid .feature {
        background: var(--surface-color);
        padding: 30px;
        border-radius: 12px;
        text-align: center;
        box-shadow: 0 4px 12px rgba(0,0,0,0.1);
      }
      
      .layout-timeline {
        display: flex;
        flex-direction: column;
        gap: 30px;
        max-width: 800px;
        width: 100%;
      }
      
      .layout-timeline .step {
        display: flex;
        align-items: center;
        gap: 20px;
        padding: 20px;
        background: var(--surface-color);
        border-radius: 8px;
      }
      
      .layout-timeline .step-number {
        width: 50px;
        height: 50px;
        border-radius: 50%;
        background: var(--primary-color);
        color: white;
        display: flex;
        align-items: center;
        justify-content: center;
        font-weight: bold;
        flex-shrink: 0;
      }
      
      .layout-chart-focus {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 40px;
        align-items: center;
        max-width: 1200px;
        width: 100%;
      }
      
      .layout-comparison {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 40px;
        max-width: 1200px;
        width: 100%;
      }
      
      .layout-comparison .column {
        background: var(--surface-color);
        padding: 30px;
        border-radius: 12px;
        text-align: center;
      }
      
      .layout-image-left {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 40px;
        align-items: center;
        max-width: 1200px;
        width: 100%;
      }
      
      .layout-image-left .content {
        order: 2;
      }
      
      .layout-image-left .visual {
        order: 1;
      }
      
      .layout-image-right {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 40px;
        align-items: center;
        max-width: 1200px;
        width: 100%;
      }
      
      .layout-image-right .content {
        order: 1;
      }
      
      .layout-image-right .visual {
        order: 2;
      }
      
      .visual img {
        width: 100%;
        height: auto;
        max-height: 400px;
        object-fit: cover;
        border-radius: 8px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.1);
      }
      
      @media (max-width: 768px) {
        .layout-two-column,
        .layout-chart-focus,
        .layout-comparison {
          grid-template-columns: 1fr;
          gap: 20px;
        }
        
        .layout-hero h1 {
          font-size: 2.5rem;
        }
        
        .slide-container {
          padding: 20px;
        }
      }
    `;
  }

  // ============================================================================
  // EXPORT FUNCTIONALITY
  // ============================================================================

  async exportSlides(slides: SlideContent[], format: 'html' | 'pdf' | 'pptx'): Promise<string> {
    switch (format) {
      case 'html':
        return await this.generateHTML(slides);
      case 'pdf':
        return await this.generatePDFReady(slides);
      default:
        return await this.generateHTML(slides);
    }
  }

  private async generateHTML(slides: SlideContent[]): Promise<string> {
    const theme = this.themes.find(t => t.id === slides[0]?.theme || 'business')!;
    const themeCSS = this.generateThemeCSS(theme);
    const layoutCSS = this.generateLayoutCSS();
    
    const slidesHTML = await Promise.all(slides.map(async slide => {
      const slideTheme = this.themes.find(t => t.id === slide.theme || 'business')!;
      
      // Generate visual elements for this slide
      const visuals = await this.generateVisualElements(slide.content.join(' '));
      
      // Combine slide images with generated visual images
      const allImages = [...(slide.images || []), ...visuals.images];
      
      return `
        <div class="slide-container slide-theme-${slideTheme.id}">
          <div class="slide-content layout-${slide.layout}">
            ${slide.layout.includes('image') ? `
              <div class="content">
                <h1 data-animate="type">${slide.title}</h1>
                ${slide.subtitle ? `<h2 data-animate="type">${slide.subtitle}</h2>` : ''}
                ${slide.content.map(item => `<p data-animate="type">${item}</p>`).join('')}
                ${visuals.icons.length > 0 ? `
                  <div class="icons" data-animate="fade">
                    ${visuals.icons.map(icon => `<span class="icon">${icon}</span>`).join('')}
                  </div>
                ` : ''}
              </div>
              ${allImages.length > 0 ? `
                <div class="visual" data-animate="fade">
                  ${allImages.map(img => {
                    console.log(`🖼️ Including image in HTML:`, typeof img === 'string' ? img.substring(0, 50) + '...' : 'non-string image data');
                    return `<img src="${img}" alt="Slide image" class="slide-image" />`;
                  }).join('')}
                </div>
              ` : ''}
            ` : `
              <h1 data-animate="type">${slide.title}</h1>
              ${slide.subtitle ? `<h2 data-animate="type">${slide.subtitle}</h2>` : ''}
              ${slide.content.map(item => `<p data-animate="type">${item}</p>`).join('')}
              ${visuals.icons.length > 0 ? `
                <div class="icons" data-animate="fade">
                  ${visuals.icons.map(icon => `<span class="icon">${icon}</span>`).join('')}
                </div>
              ` : ''}
              ${allImages.length > 0 ? `
                <div class="visual" data-animate="fade">
                  ${allImages.map(img => {
                    console.log(`🖼️ Including image in HTML:`, typeof img === 'string' ? img.substring(0, 50) + '...' : 'non-string image data');
                    return `<img src="${img}" alt="Slide image" class="slide-image" />`;
                  }).join('')}
                </div>
              ` : ''}
            `}
            
            ${slide.charts && slide.charts.length > 0 ? `
              <div class="chart" data-animate="fade">
                <!-- Chart placeholder -->
                <div style="background: var(--surface-color); padding: 20px; border-radius: 8px;">
                  <h3>Data Visualization</h3>
                  <p>Chart would be rendered here</p>
                </div>
              </div>
            ` : ''}
          </div>
        </div>
      `;
    }));
    
    const slidesHTMLString = slidesHTML.join('');
    
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Generated Slides</title>
        <style>
          ${themeCSS}
          ${layoutCSS}
        </style>
      </head>
      <body>
        ${slidesHTMLString}
        <script>
          // Animation controller
          document.addEventListener('DOMContentLoaded', function() {
            const slides = document.querySelectorAll('.slide-container');
            slides.forEach((slide, index) => {
              setTimeout(() => {
                slide.style.opacity = '1';
              }, index * 1000);
            });
          });
        </script>
      </body>
      </html>
    `;
  }

  private async generatePDFReady(slides: SlideContent[]): Promise<string> {
    // PDF-optimized version with better layout and print styles
    return await this.generateHTML(slides);
  }

  // ============================================================================
  // UTILITY METHODS
  // ============================================================================

  getThemes(): SlideTheme[] {
    return this.themes;
  }

  getLayouts(): SlideLayout[] {
    return this.layouts;
  }

  setCaseStudyImages(images: string[]): void {
    this.caseStudyImages = images;
  }

  updateConfig(newConfig: Partial<AIGenerationConfig>): void {
    this.config = { ...this.config, ...newConfig };
  }
}

// ============================================================================
// REACT INTEGRATION HOOK
// ============================================================================

export class SlideGeneratorHook {
  private generator: AISlideGenerator;

  constructor(config?: AIGenerationConfig) {
    this.generator = new AISlideGenerator(config);
  }

  async generateCaseStudySlides(structuredContent: any) {
    try {
      const slides = await this.generator.generateFromStructuredContent(structuredContent);
      return {
        success: true,
        slides,
        html: this.generator.exportSlides(slides, 'html'),
        theme: slides[0]?.theme || 'business'
      };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      return {
        success: false,
        error: errorMessage
      };
    }
  }

  async animateSlide(slideElement: HTMLElement, config: AnimationConfig) {
    return this.generator.animateSlideContent(slideElement, config);
  }

  getThemeCSS(themeId: string): string {
    const theme = this.generator.getThemes().find(t => t.id === themeId);
    return theme ? this.generator.generateThemeCSS(theme) : '';
  }

  getLayoutCSS(): string {
    return this.generator.generateLayoutCSS();
  }
}

// Export for use in React components
export type { SlideTheme, SlideLayout, SlideContent, AnimationConfig, AIGenerationConfig }; 