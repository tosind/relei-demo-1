// Core Slide Generation Service Exports

export { SlideGenerationService } from './SlideGenerationService';

// Types
export * from './types';

// Default configuration
export const DEFAULT_SERVICE_CONFIG = {
  cacheEnabled: true,
  maxRetries: 3,
  timeout: 30000,
  enableLogging: true,
  enableMetrics: true
};

// Default generation options
export const DEFAULT_GENERATION_OPTIONS = {
  audience: 'general',
  presentationType: 'business',
  generateAI: true,
  useExistingImages: true,
  optimizeImages: true,
  generateCharts: true,
  addIcons: true,
  createDiagrams: true,
  useCache: true,
  exportFormat: 'html' as const,
  responsive: true,
  accessibility: true,
  performance: 'balanced' as const
};

// Helper function to create service instance
export function createSlideGenerationService(
  openaiKey: string,
  caseStudyImages: any[] = [],
  config: Partial<typeof DEFAULT_SERVICE_CONFIG> = {}
) {
  const serviceConfig = {
    ...DEFAULT_SERVICE_CONFIG,
    ...config,
    openaiKey,
    caseStudyImages
  };

  return new SlideGenerationService(serviceConfig);
}

// Helper function to create generation options
export function createGenerationOptions(
  options: Partial<typeof DEFAULT_GENERATION_OPTIONS> = {}
) {
  return {
    ...DEFAULT_GENERATION_OPTIONS,
    ...options
  };
}

// Example usage function
export async function generatePresentationExample() {
  const service = createSlideGenerationService('your-openai-key');
  
  const structuredContent = {
    topic: 'AI-Powered Presentation Generation',
    slides: [
      {
        title: 'Introduction',
        body: 'Welcome to our presentation on AI-powered slide generation technology.',
        lists: [
          {
            id: 'intro-list',
            type: 'bullet',
            items: [
              'Advanced AI algorithms',
              'Smart layout selection',
              'Visual content enhancement',
              'Professional themes'
            ]
          }
        ]
      },
      {
        title: 'Key Features',
        body: 'Our system provides comprehensive features for creating engaging presentations.',
        charts: [
          {
            id: 'features-chart',
            type: 'bar',
            data: [
              { label: 'AI Generation', value: 95 },
              { label: 'Layout Engine', value: 90 },
              { label: 'Visual Enhancement', value: 85 },
              { label: 'Theme Engine', value: 88 }
            ]
          }
        ]
      }
    ]
  };

  const options = createGenerationOptions({
    audience: 'developers',
    presentationType: 'technical',
    generateCharts: true,
    addIcons: true
  });

  try {
    const result = await service.generateSlides(
      structuredContent,
      options,
      (progress) => {
        console.log(`Progress: ${progress.percentage}% - ${progress.message}`);
      }
    );

    return result;
  } catch (error) {
    console.error('Generation failed:', error);
    throw error;
  }
} 