import { Router } from 'express';
import { EnhancedCaseStudyGenerator } from '../enhanced-case-study-generator';

const router = Router();

// Enhanced image analysis endpoint
router.post('/analyze-images', async (req, res) => {
  try {
    const { imagePaths } = req.body;
    
    if (!Array.isArray(imagePaths) || imagePaths.length === 0) {
      return res.status(400).json({ 
        message: 'Image paths array is required' 
      });
    }

    const generator = new EnhancedCaseStudyGenerator();
    const analysis = await generator.processImages(imagePaths);
    
    res.json({
      success: true,
      analysis,
      imageCount: imagePaths.length
    });
  } catch (error) {
    console.error('Image analysis error:', error);
    res.status(500).json({ 
      message: 'Failed to analyze images',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

// Enhanced content improvement endpoint
router.post('/improve-section', async (req, res) => {
  try {
    const { content, sectionType } = req.body;
    
    if (!content || !sectionType) {
      return res.status(400).json({ 
        message: 'Content and section type are required' 
      });
    }

    const generator = new EnhancedCaseStudyGenerator();
    const [improvedContent, suggestions] = await Promise.all([
      generator.enhanceSection(content, sectionType),
      generator.generateSectionImprovements(content, sectionType)
    ]);
    
    res.json({
      success: true,
      improvedContent,
      suggestions,
      sectionType
    });
  } catch (error) {
    console.error('Section improvement error:', error);
    res.status(500).json({ 
      message: 'Failed to improve section',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

// Generate missing content for sections
router.post('/generate-content', async (req, res) => {
  try {
    const { existingContent, sectionType } = req.body;
    
    if (!existingContent || !sectionType) {
      return res.status(400).json({ 
        message: 'Existing content and section type are required' 
      });
    }

    const generator = new EnhancedCaseStudyGenerator();
    const generatedContent = await generator.generateMissingContent(existingContent, sectionType);
    
    res.json({
      success: true,
      generatedContent,
      sectionType
    });
  } catch (error) {
    console.error('Content generation error:', error);
    res.status(500).json({ 
      message: 'Failed to generate content',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

export default router;