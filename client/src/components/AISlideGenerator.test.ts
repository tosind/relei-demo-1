// Simple test for AISlideGenerator
import { AISlideGenerator } from './AISlideGenerator';

// Test data
const testStructuredContent = {
  topic: 'Test Case Study',
  slides: [
    {
      title: 'Introduction',
      subtitle: 'Welcome to our presentation',
      body: 'This is a test introduction slide with some content to demonstrate the unified slide generator.',
      type: 'introduction'
    },
    {
      title: 'Challenge',
      body: 'The main challenge we faced was implementing a complex system with multiple requirements and constraints.',
      type: 'content'
    },
    {
      title: 'Solution',
      body: 'Our solution involved creating a unified approach that simplified the entire process.',
      type: 'content'
    },
    {
      title: 'Results',
      body: 'The results were outstanding, with significant improvements in performance and user satisfaction.',
      type: 'content'
    },
    {
      title: 'Conclusion',
      body: 'In conclusion, this unified approach proved to be the right solution for our needs.',
      type: 'conclusion'
    }
  ]
};

// Test function
export async function testAISlideGenerator() {
  console.log('🧪 Testing AISlideGenerator...');
  
  try {
    const generator = new AISlideGenerator({
      useExistingImages: true,
      generateAI: true,
      optimizeImages: true
    });
    
    // Test slide generation
    const slides = await generator.generateFromStructuredContent(testStructuredContent);
    
    console.log(`✅ Generated ${slides.length} slides`);
    console.log('📊 Slide themes:', slides.map(s => s.theme));
    console.log('📊 Slide layouts:', slides.map(s => s.layout));
    
    // Test HTML export
    const html = generator.exportSlides(slides, 'html');
    console.log('✅ HTML export successful');
    
    // Test CSS generation
    const theme = generator.getThemes().find(t => t.id === slides[0]?.theme);
    const themeCSS = generator.generateThemeCSS(theme!);
    const layoutCSS = generator.generateLayoutCSS();
    console.log('✅ CSS generation successful');
    
    return {
      success: true,
      slidesCount: slides.length,
      themes: slides.map(s => s.theme),
      layouts: slides.map(s => s.layout),
      htmlLength: html.length,
      cssLength: themeCSS.length + layoutCSS.length
    };
    
  } catch (error) {
    console.error('❌ Test failed:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error'
    };
  }
}

// Run test if this file is executed directly
if (typeof window !== 'undefined') {
  // Browser environment
  (window as any).testAISlideGenerator = testAISlideGenerator;
} else {
  // Node environment
  testAISlideGenerator().then(result => {
    console.log('Test result:', result);
  });
} 