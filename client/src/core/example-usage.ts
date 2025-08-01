// Example usage of the SlideGenerationService

import { 
  SlideGenerationService, 
  createSlideGenerationService,
  createGenerationOptions,
  StructuredContent,
  GenerationOptions
} from './index';

/**
 * Example 1: Basic presentation generation
 */
export async function basicPresentationExample() {
  // Create service instance
  const service = createSlideGenerationService('your-openai-key-here');
  
  // Define content
  const content: StructuredContent = {
    topic: 'Digital Transformation Strategy',
    slides: [
      {
        title: 'Executive Summary',
        body: 'Our digital transformation initiative aims to modernize our business processes and enhance customer experience through technology adoption.',
        lists: [
          {
            id: 'summary-points',
            type: 'bullet',
            items: [
              'Increase operational efficiency by 30%',
              'Improve customer satisfaction scores',
              'Reduce costs by 25%',
              'Enable remote work capabilities'
            ]
          }
        ]
      },
      {
        title: 'Current State Analysis',
        body: 'We have identified key areas for improvement in our current technology infrastructure.',
        charts: [
          {
            id: 'current-metrics',
            type: 'bar',
            data: [
              { label: 'Legacy Systems', value: 60 },
              { label: 'Manual Processes', value: 45 },
              { label: 'Data Silos', value: 75 },
              { label: 'Security Gaps', value: 30 }
            ]
          }
        ]
      },
      {
        title: 'Implementation Roadmap',
        body: 'Our phased approach ensures minimal disruption while maximizing impact.',
        lists: [
          {
            id: 'phases',
            type: 'numbered',
            items: [
              'Phase 1: Infrastructure modernization (Q1-Q2)',
              'Phase 2: Process automation (Q2-Q3)',
              'Phase 3: Data integration (Q3-Q4)',
              'Phase 4: Advanced analytics (Q4)'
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
    brandColors: ['#1f2937', '#3b82f6', '#10b981'],
    generateCharts: true,
    addIcons: true,
    createDiagrams: true
  });

  // Generate presentation with progress tracking
  try {
    const result = await service.generateSlides(content, options, (progress) => {
      console.log(`Progress: ${progress.percentage}% - ${progress.message}`);
    });

    console.log('Presentation generated successfully!');
    console.log(`Total slides: ${result.slides.slides.length}`);
    console.log(`Theme: ${result.theme.name}`);
    
    return result;
  } catch (error) {
    console.error('Generation failed:', error);
    throw error;
  }
}

/**
 * Example 2: Technical presentation with custom theme
 */
export async function technicalPresentationExample() {
  const service = createSlideGenerationService('your-openai-key-here');
  
  const content: StructuredContent = {
    topic: 'Microservices Architecture Implementation',
    slides: [
      {
        title: 'Architecture Overview',
        body: 'Our microservices architecture provides scalability, maintainability, and fault tolerance.',
        lists: [
          {
            id: 'benefits',
            type: 'bullet',
            items: [
              'Independent deployment and scaling',
              'Technology diversity',
              'Fault isolation',
              'Team autonomy'
            ]
          }
        ]
      },
      {
        title: 'Service Breakdown',
        body: 'We have identified 12 core services that will be migrated from monolithic architecture.',
        charts: [
          {
            id: 'service-migration',
            type: 'pie',
            data: [
              { label: 'User Service', value: 15 },
              { label: 'Order Service', value: 20 },
              { label: 'Payment Service', value: 12 },
              { label: 'Inventory Service', value: 18 },
              { label: 'Notification Service', value: 8 },
              { label: 'Analytics Service', value: 27 }
            ]
          }
        ]
      },
      {
        title: 'Implementation Timeline',
        body: 'The migration will be completed over 6 months with weekly releases.',
        lists: [
          {
            id: 'timeline',
            type: 'numbered',
            items: [
              'Week 1-4: User Service migration',
              'Week 5-8: Order Service migration',
              'Week 9-12: Payment Service migration',
              'Week 13-16: Inventory Service migration',
              'Week 17-20: Notification Service migration',
              'Week 21-24: Analytics Service migration'
            ]
          }
        ]
      }
    ]
  };

  const options = createGenerationOptions({
    audience: 'developers',
    presentationType: 'technical',
    brandColors: ['#0f172a', '#6366f1', '#06b6d4'],
    generateCharts: true,
    createDiagrams: true,
    performance: 'quality'
  });

  return await service.generateSlides(content, options);
}

/**
 * Example 3: Marketing presentation with visual focus
 */
export async function marketingPresentationExample() {
  const service = createSlideGenerationService('your-openai-key-here', [
    // Add case study images here
    {
      id: 'marketing-1',
      url: 'https://example.com/marketing-success.jpg',
      title: 'Marketing Success',
      description: 'Successful marketing campaign results',
      keywords: ['marketing', 'success', 'campaign'],
      category: 'marketing',
      industry: 'technology'
    }
  ]);
  
  const content: StructuredContent = {
    topic: 'Q4 Marketing Campaign Results',
    slides: [
      {
        title: 'Campaign Performance',
        body: 'Our Q4 marketing campaign exceeded expectations across all key metrics.',
        charts: [
          {
            id: 'performance-metrics',
            type: 'line',
            data: [
              { label: 'Oct', value: 120 },
              { label: 'Nov', value: 180 },
              { label: 'Dec', value: 250 }
            ]
          }
        ]
      },
      {
        title: 'Channel Breakdown',
        body: 'Multi-channel approach delivered consistent results across all platforms.',
        charts: [
          {
            id: 'channel-performance',
            type: 'doughnut',
            data: [
              { label: 'Social Media', value: 35 },
              { label: 'Email Marketing', value: 25 },
              { label: 'Content Marketing', value: 20 },
              { label: 'Paid Advertising', value: 20 }
            ]
          }
        ]
      }
    ]
  };

  const options = createGenerationOptions({
    audience: 'marketing',
    presentationType: 'results',
    brandColors: ['#dc2626', '#f59e0b', '#10b981'],
    generateAI: true,
    useExistingImages: true,
    optimizeImages: true,
    generateCharts: true,
    addIcons: true
  });

  return await service.generateSlides(content, options);
}

/**
 * Example 4: Batch generation for multiple presentations
 */
export async function batchGenerationExample() {
  const service = createSlideGenerationService('your-openai-key-here');
  
  const contentBatch: StructuredContent[] = [
    {
      topic: 'Sales Q1 Review',
      slides: [
        {
          title: 'Q1 Sales Performance',
          body: 'Review of Q1 sales performance and key achievements.',
          lists: [
            {
              id: 'achievements',
              type: 'bullet',
              items: [
                'Exceeded targets by 15%',
                'New customer acquisition up 25%',
                'Average deal size increased 10%',
                'Customer retention at 95%'
              ]
            }
          ]
        }
      ]
    },
    {
      topic: 'Product Development Update',
      slides: [
        {
          title: 'Development Progress',
          body: 'Update on product development milestones and upcoming releases.',
          lists: [
            {
              id: 'milestones',
              type: 'numbered',
              items: [
                'Feature A completed (100%)',
                'Feature B in testing (85%)',
                'Feature C in development (60%)',
                'Feature D planning phase (25%)'
              ]
            }
          ]
        }
      ]
    }
  ];

  const options = createGenerationOptions({
    audience: 'stakeholders',
    presentationType: 'update',
    generateCharts: true,
    addIcons: true
  });

  return await service.batchGenerateSlides(contentBatch, options, (progress) => {
    console.log(`Batch Progress: ${progress.percentage}% - ${progress.message}`);
  });
}

/**
 * Example 5: Error handling and fallback scenarios
 */
export async function errorHandlingExample() {
  const service = createSlideGenerationService('invalid-key', []);
  
  const content: StructuredContent = {
    topic: 'Error Handling Demo',
    slides: [
      {
        title: 'Test Slide',
        body: 'This slide will demonstrate error handling capabilities.',
        lists: [
          {
            id: 'test-list',
            type: 'bullet',
            items: ['Item 1', 'Item 2', 'Item 3']
          }
        ]
      }
    ]
  };

  const options = createGenerationOptions({
    audience: 'test',
    presentationType: 'demo',
    generateAI: false, // Disable AI to avoid API errors
    useExistingImages: false,
    generateCharts: true,
    addIcons: true
  });

  try {
    const result = await service.generateSlides(content, options);
    console.log('Generation completed with fallbacks');
    return result;
  } catch (error) {
    console.error('Generation failed completely:', error);
    throw error;
  }
}

/**
 * Example 6: Custom theme generation
 */
export async function customThemeExample() {
  const service = createSlideGenerationService('your-openai-key-here');
  
  // Generate custom theme first
  const themePreview = await service.generateThemePreview(
    'Sustainable Business Practices',
    'environmental',
    ['#059669', '#10b981', '#34d399']
  );
  
  console.log('Theme preview generated:', themePreview);
  
  // Use the theme for presentation generation
  const content: StructuredContent = {
    topic: 'Sustainable Business Practices',
    slides: [
      {
        title: 'Environmental Impact',
        body: 'Our commitment to sustainable business practices and environmental responsibility.',
        lists: [
          {
            id: 'practices',
            type: 'bullet',
            items: [
              'Carbon footprint reduction',
              'Renewable energy adoption',
              'Waste minimization',
              'Sustainable supply chain'
            ]
          }
        ]
      }
    ]
  };

  const options = createGenerationOptions({
    audience: 'environmental',
    presentationType: 'sustainability',
    brandColors: ['#059669', '#10b981', '#34d399'],
    generateCharts: true,
    addIcons: true
  });

  return await service.generateSlides(content, options);
}

// Export all examples
export const examples = {
  basic: basicPresentationExample,
  technical: technicalPresentationExample,
  marketing: marketingPresentationExample,
  batch: batchGenerationExample,
  errorHandling: errorHandlingExample,
  customTheme: customThemeExample
}; 