import { GeminiCaseStudyEnhancer } from './gemini-enhancer';
import { processDocument } from './document-processor';
import { ImageProcessor } from './image-processor';
import { OpenAIImageExtractor } from './openai-image-extractor';
import { ContentEnhancer } from './content-enhancer';
import { OpenAIFallbackGenerator } from './openai-fallback';
import { TogetherAIExtractor } from './together-ai-extractor';

export interface EnhancedCaseStudyData {
  title: string;
  problemObjective: string;
  constraintsRequirements: string;
  approachStrategy: string;
  solution: string;
  implementationExecution: string;
  resultsImpact: string;
  keyLearningsNextSteps: string;
  executiveSummary: string;
  metadata: {
    confidence: number;
    extractionQuality: 'high' | 'medium' | 'low';
    suggestions: string[];
    wordCount: number;
    processingTime: number;
  };
}

export class EnhancedCaseStudyGenerator {
  private enhancer: GeminiCaseStudyEnhancer | null;
  private imageProcessor: ImageProcessor;
  private contentEnhancer: ContentEnhancer;
  private openAIFallback: OpenAIFallbackGenerator;
  private togetherAI: TogetherAIExtractor | null;
  private openAIImageExtractor: OpenAIImageExtractor;

  constructor() {
    // Try to initialize Gemini, but don't fail if not available
    try {
      if (process.env.GEMINI_API_KEY) {
        this.enhancer = new GeminiCaseStudyEnhancer();
      } else {
        this.enhancer = null;
      }
    } catch (error) {
      console.log('Gemini initialization failed, will use OpenAI fallback:', error);
      this.enhancer = null;
    }
    
    this.imageProcessor = new ImageProcessor();
    this.contentEnhancer = new ContentEnhancer();
    this.openAIFallback = new OpenAIFallbackGenerator();
    this.openAIImageExtractor = new OpenAIImageExtractor();
    
    // Initialize Together AI if available
    try {
      if (process.env.TOGETHER_API_KEY) {
        this.togetherAI = new TogetherAIExtractor();
      } else {
        this.togetherAI = null;
      }
    } catch (error) {
      console.log('Together AI initialization failed:', error);
      this.togetherAI = null;
    }
  }

  /**
   * Check if content is corrupted using enhanced detection
   */
  private isContentCorrupted(content: string): boolean {
    if (!content || content.length < 50) return true;
    
    const corruptionPatterns = [
      'tsndvd2', 'DAGuU', 'BABmxdu0nAQ', '$ u}', 'dck &'
    ];
    
    const hasCorruption = corruptionPatterns.some(pattern => content.includes(pattern));
    const specialCharRatio = (content.match(/[\$\{\}\[\]\\~\|`\^%#@]/g) || []).length / content.length;
    const singleCharWordRatio = (content.match(/\b[a-zA-Z]\b/g) || []).length / content.length;
    
    return hasCorruption || specialCharRatio > 0.1 || singleCharWordRatio > 0.15;
  }

  /**
   * Generate fallback case study when content is corrupted
   */
  private async generateFallbackCaseStudy(fileName: string): Promise<EnhancedCaseStudyData> {
    console.log('🔄 Generating fallback case study structure...');
    
    const title = fileName.replace(/\.[^/.]+$/, "").replace(/[-_]/g, ' ')
      .replace(/\b\w/g, l => l.toUpperCase());
    
    return {
      title: title || 'Document Analysis Case Study',
      problemObjective: 'Content extraction encountered technical issues. Please add your project objectives and problem statement here.',
      constraintsRequirements: 'Please describe the key constraints and requirements for your project.',
      approachStrategy: 'Please outline your strategic approach and methodology.',
      solution: 'Please describe the solution that was implemented.',
      implementationExecution: 'Please provide details about how the solution was executed.',
      resultsImpact: 'Please share the measurable results and business impact.',
      keyLearningsNextSteps: 'Please include key learnings and recommendations for future work.',
      executiveSummary: 'Please provide a high-level executive summary of this case study.',
      metadata: {
        confidence: 0.3,
        extractionQuality: 'low' as const,
        suggestions: [
          'Content extraction failed due to document formatting',
          'Manual content entry recommended for best results',
          'Consider uploading a cleaner document format'
        ],
        wordCount: 0,
        processingTime: Date.now() - Date.now()
      }
    };
  }

  /**
   * Generate enhanced case study from pre-extracted content
   */
  async generateFromExtractedContent(extractedContent: string, filePaths: string[] = [], fileName: string = 'document'): Promise<EnhancedCaseStudyData> {
    const startTime = Date.now();
    
    try {
      console.log('🔄 Generating enhanced case study from pre-extracted content...');
      console.log('📄 Content length:', extractedContent.length, 'characters');
      
      // Validate content quality first
      if (this.isContentCorrupted(extractedContent)) {
        console.log('🚨 Corrupted content detected, using fallback generation');
        return await this.generateFallbackCaseStudy(fileName);
      }
      
      // Try Together AI first for better text extraction if available
      if (this.togetherAI && process.env.TOGETHER_API_KEY) {
        console.log('🚀 Using Together AI for enhanced text extraction...');
        try {
          // Use Together AI to enhance the extracted content directly
          const togetherResult = await this.togetherAI.enhanceTextExtraction(extractedContent, fileName);
          
          return {
            title: togetherResult.structuredContent.title,
            problemObjective: togetherResult.structuredContent.problemObjective,
            constraintsRequirements: togetherResult.structuredContent.constraintsRequirements,
            approachStrategy: togetherResult.structuredContent.approachStrategy,
            solution: togetherResult.structuredContent.solution,
            implementationExecution: togetherResult.structuredContent.implementationExecution,
            resultsImpact: togetherResult.structuredContent.resultsImpact,
            keyLearningsNextSteps: togetherResult.structuredContent.keyLearningsNextSteps,
            executiveSummary: togetherResult.enhancedText.substring(0, 500) + '...',
            metadata: {
              confidence: togetherResult.confidence,
              extractionQuality: 'high' as const,
              suggestions: ['Enhanced with Together AI for superior text extraction'],
              wordCount: togetherResult.enhancedText.split(' ').length,
              processingTime: Date.now() - startTime
            }
          };
        } catch (togetherError) {
          console.log('Together AI processing failed, falling back:', togetherError);
        }
      }
      
      // Use original content verbatim for better fidelity  
      console.log('📝 Using original extracted content with minimal AI processing...');
      
      // If content is too short or looks like an error message, use OpenAI fallback
      if (extractedContent.length < 100 || extractedContent.includes('processing issues') || extractedContent.includes('file format limitations')) {
        console.log('⚠️ Content appears to have extraction issues, using OpenAI fallback...');
        return await this.generateWithOpenAIFallback(extractedContent, fileName);
      }
      
      // Try Gemini first if available
      if (this.enhancer) {
        try {
          const combinedContent = extractedContent;
          const allExtractedImages = [];
          
          // Use original content with minimal structuring to preserve verbatim text
          const structuredCase = await this.createMinimalStructure(combinedContent, fileName);
          
          // Generate executive summary
          let executiveSummary = await this.contentEnhancer.createExecutiveSummary(combinedContent);
          executiveSummary = executiveSummary
            .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
            .replace(/\*(.*?)\*/g, '<em>$1</em>');
          
          // Create comprehensive content analysis
          const contentAnalysis = await this.contentEnhancer.createContentAnalysis(
            combinedContent, 
            allExtractedImages.length
          );
          
          // Enhance each section for quality
          const enhancedSections = await this.enhanceAllSections(structuredCase);

          const processingTime = Date.now() - startTime;
          const wordCount = combinedContent.split(/\s+/).filter(w => w.length > 0).length;

          return {
            title: structuredCase.title,
            problemObjective: enhancedSections.problemObjective,
            constraintsRequirements: enhancedSections.constraintsRequirements,
            approachStrategy: enhancedSections.approachStrategy,
            solution: enhancedSections.solution,
            implementationExecution: enhancedSections.implementationExecution,
            resultsImpact: enhancedSections.resultsImpact,
            keyLearningsNextSteps: enhancedSections.keyLearningsNextSteps,
            executiveSummary,
            metadata: {
              confidence: structuredCase.metadata.confidence,
              extractionQuality: structuredCase.metadata.extractionQuality,
              suggestions: structuredCase.metadata.suggestions,
              wordCount,
              processingTime
            }
          };
        } catch (geminiError) {
          console.log('Gemini processing failed, falling back to OpenAI:', geminiError);
          return await this.generateWithOpenAIFallback(extractedContent, fileName);
        }
      } else {
        // No Gemini available, use OpenAI fallback
        console.log('🔄 Using OpenAI fallback (Gemini not available)...');
        return await this.generateWithOpenAIFallback(extractedContent, fileName);
      }
    } catch (error) {
      console.error('All case study generation methods failed:', error);
      
      // Final fallback with basic structure
      return {
        title: 'Case Study Analysis',
        problemObjective: 'Content extraction encountered technical issues. The uploaded file may need manual review or a different processing approach.',
        constraintsRequirements: 'Please manually add constraints and requirements based on your uploaded content.',
        approachStrategy: 'Define your approach based on the information in your uploaded documentation.',
        solution: 'Detail the solution outlined in your uploaded materials.',
        implementationExecution: 'Describe implementation details from your uploaded content.',
        resultsImpact: 'Document the results and impact mentioned in your files.',
        keyLearningsNextSteps: 'Extract key learnings and next steps from your documentation.',
        executiveSummary: 'Please review the uploaded content and add an executive summary manually.',
        metadata: {
          confidence: 0.2,
          extractionQuality: 'low' as const,
          suggestions: ['Manual content review required', 'Try re-uploading with a different file format'],
          wordCount: 0,
          processingTime: Date.now() - startTime
        }
      };
    }
  }

  /**
   * Generate case study using OpenAI as fallback
   */
  private async generateWithOpenAIFallback(content: string, fileName: string): Promise<EnhancedCaseStudyData> {
    try {
      const openAIResult = await this.openAIFallback.generateCaseStudyFromContent(content, fileName);
      
      return {
        title: openAIResult.title,
        problemObjective: openAIResult.problemObjective,
        constraintsRequirements: openAIResult.constraintsRequirements,
        approachStrategy: openAIResult.approachStrategy,
        solution: openAIResult.solution,
        implementationExecution: openAIResult.implementationExecution,
        resultsImpact: openAIResult.resultsImpact,
        keyLearningsNextSteps: openAIResult.keyLearningsNextSteps,
        executiveSummary: openAIResult.executiveSummary,
        metadata: {
          confidence: 0.8,
          extractionQuality: 'medium' as const,
          suggestions: ['Generated using OpenAI fallback system'],
          wordCount: content.split(/\s+/).filter(w => w.length > 0).length,
          processingTime: 0
        }
      };
    } catch (error) {
      console.error('OpenAI fallback failed:', error);
      throw error;
    }
  }

  /**
   * Generate a fully enhanced case study from uploaded files (original method)
   */
  async generateEnhancedCaseStudy(filePaths: string[]): Promise<EnhancedCaseStudyData> {
    const startTime = Date.now();
    
    try {
      // Process all files and combine content
      let combinedContent = '';
      const processingResults = [];
      const imageFiles = [];
      const allExtractedImages = [];

      for (const filePath of filePaths) {
        const result = await processDocument(filePath, '', '');
        combinedContent += result.text + '\n\n';
        processingResults.push(result);

        // Check if it's an image file
        const ext = filePath.toLowerCase().split('.').pop();
        if (['jpg', 'jpeg', 'png', 'gif', 'bmp', 'webp'].includes(ext || '')) {
          imageFiles.push(filePath);
        }

        // Extract images using OpenAI Vision API as requested
        try {
          const ext = filePath.toLowerCase().split('.').pop();
          console.log(`🔍 Processing ${ext} file for OpenAI vision extraction: ${filePath}`);
          
          // Use hybrid approach: OpenAI + Gemini for high-volume image extraction
          if (ext === 'pdf') {
            const openAIImages = await this.openAIImageExtractor.extractImagesFromPDF(filePath);
            if (openAIImages.length > 0) {
              allExtractedImages.push(...openAIImages);
              console.log(`✅ Hybrid extraction (OpenAI + Gemini) processed ${openAIImages.length} images from PDF: ${filePath}`);
            } else {
              console.log(`⚠️ No images found in PDF: ${filePath}`);
            }
          }
          
          // For other image files, analyze directly
          else if (['jpg', 'jpeg', 'png', 'gif', 'bmp', 'webp'].includes(ext || '')) {
            const analyzedImage = await this.openAIImageExtractor.analyzeImageFile(filePath);
            allExtractedImages.push(analyzedImage);
            console.log(`✅ OpenAI Vision analyzed image file: ${filePath}`);
          }
          
        } catch (error) {
          console.log('OpenAI Vision extraction failed for', filePath, (error as Error).message);
          
          // Fallback to existing extraction methods if OpenAI fails
          try {
            const extractedImages = await this.imageProcessor.extractImagesFromDocument(filePath);
            allExtractedImages.push(...extractedImages);
            console.log(`🔄 Fallback extracted ${extractedImages.length} visual elements from: ${filePath}`);
          } catch (fallbackError) {
            console.log('All image extraction methods failed for', filePath);
          }
        }
      }

      // Analyze images for case study context
      let imageAnalysis = null;
      if (imageFiles.length > 0) {
        try {
          imageAnalysis = await this.imageProcessor.analyzeImagesForCaseStudy(imageFiles);
        } catch (error) {
          console.log('Image analysis failed:', error);
        }
      }

      // Structure content using Gemini AI
      const structuredCase = await this.enhancer?.structureAsCaseStudy(combinedContent);
      
      // Generate executive summary with image context
      let contentForSummary = combinedContent;
      if (imageAnalysis?.overallInsights) {
        contentForSummary += '\n\nVisual Content Insights: ' + imageAnalysis.overallInsights;
      }
      
      let executiveSummary = await this.contentEnhancer.createExecutiveSummary(contentForSummary);
      // Ensure executive summary also converts markdown to HTML
      executiveSummary = executiveSummary
        .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
        .replace(/\*(.*?)\*/g, '<em>$1</em>');
      
      // Create comprehensive content analysis
      const contentAnalysis = await this.contentEnhancer.createContentAnalysis(
        combinedContent, 
        allExtractedImages.length + imageFiles.length
      );
      
      // Enhance each section for quality
      const enhancedSections = await this.enhanceAllSections(structuredCase);

      const processingTime = Date.now() - startTime;
      const wordCount = combinedContent.split(/\s+/).filter(w => w.length > 0).length;

      return {
        title: structuredCase.title,
        problemObjective: enhancedSections.problemObjective,
        constraintsRequirements: enhancedSections.constraintsRequirements,
        approachStrategy: enhancedSections.approachStrategy,
        solution: enhancedSections.solution,
        implementationExecution: enhancedSections.implementationExecution,
        resultsImpact: enhancedSections.resultsImpact,
        keyLearningsNextSteps: enhancedSections.keyLearningsNextSteps,
        executiveSummary,
        extractedImages: allExtractedImages, // Include all extracted visual elements
        metadata: {
          confidence: structuredCase.metadata.confidence,
          extractionQuality: structuredCase.metadata.extractionQuality,
          suggestions: structuredCase.metadata.suggestions,
          wordCount,
          processingTime,
          visualThemes: imageAnalysis?.visualThemes || [],
          contentAnalysis,
          extractedImagesCount: allExtractedImages.length
        }
      };
    } catch (error) {
      console.error('Enhanced case study generation failed:', error);
      
      // Return basic structure with error handling
      return {
        title: 'Case Study Analysis',
        problemObjective: 'Content extraction encountered an error. Please check file format and try again.',
        constraintsRequirements: 'Unable to process constraints from uploaded files.',
        approachStrategy: 'Unable to extract approach information from documents.',
        solution: 'Solution details could not be extracted automatically.',
        implementationExecution: 'Implementation details not available from source files.',
        resultsImpact: 'Results and impact information could not be processed.',
        keyLearningsNextSteps: 'Key learnings extraction failed due to processing error.',
        executiveSummary: 'Executive summary could not be generated.',
        metadata: {
          confidence: 0.1,
          extractionQuality: 'low',
          suggestions: ['Manual content editing required due to processing failure'],
          wordCount: 0,
          processingTime: Date.now() - startTime
        }
      };
    }
  }

  /**
   * Enhance all sections for better quality
   */
  private async enhanceAllSections(structuredCase: any): Promise<{
    problemObjective: string;
    constraintsRequirements: string;
    approachStrategy: string;
    solution: string;
    implementationExecution: string;
    resultsImpact: string;
    keyLearningsNextSteps: string;
  }> {
    try {
      const [
        problemObjective,
        constraintsRequirements,
        approachStrategy,
        solution,
        implementationExecution,
        resultsImpact,
        keyLearningsNextSteps
      ] = await Promise.all([
        this.enhancer.enhanceContentQuality(structuredCase.problemObjective, 'business professionals'),
        this.enhancer.enhanceContentQuality(structuredCase.constraintsRequirements, 'business professionals'),
        this.enhancer.enhanceContentQuality(structuredCase.approachStrategy, 'business professionals'),
        this.enhancer.enhanceContentQuality(structuredCase.solution, 'business professionals'),
        this.enhancer.enhanceContentQuality(structuredCase.implementationExecution, 'business professionals'),
        this.enhancer.enhanceContentQuality(structuredCase.resultsImpact, 'business professionals'),
        this.enhancer.enhanceContentQuality(structuredCase.keyLearningsNextSteps, 'business professionals')
      ]);

      return {
        problemObjective,
        constraintsRequirements,
        approachStrategy,
        solution,
        implementationExecution,
        resultsImpact,
        keyLearningsNextSteps
      };
    } catch (error) {
      console.error('Section enhancement failed:', error);
      // Return original content if enhancement fails
      return {
        problemObjective: structuredCase.problemObjective,
        constraintsRequirements: structuredCase.constraintsRequirements,
        approachStrategy: structuredCase.approachStrategy,
        solution: structuredCase.solution,
        implementationExecution: structuredCase.implementationExecution,
        resultsImpact: structuredCase.resultsImpact,
        keyLearningsNextSteps: structuredCase.keyLearningsNextSteps
      };
    }
  }

  /**
   * Generate content suggestions for a specific section
   */
  async generateSectionSuggestions(content: string, sectionType: string): Promise<string[]> {
    return await this.enhancer.generateContentSuggestions(content, sectionType);
  }

  /**
   * Enhance specific section content
   */
  async enhanceSection(content: string, sectionType: string): Promise<string> {
    return await this.contentEnhancer.enhanceContent(content, 'business');
  }

  /**
   * Generate content for missing sections
   */
  async generateMissingContent(existingContent: string, sectionType: string): Promise<string> {
    return await this.contentEnhancer.generateMissingContent(existingContent, sectionType);
  }

  /**
   * Get section-specific improvement suggestions
   */
  async generateSectionImprovements(content: string, sectionType: string): Promise<string[]> {
    return await this.contentEnhancer.generateSectionImprovements(content, sectionType);
  }

  /**
   * Process images for case study
   */
  async processImages(imagePaths: string[]): Promise<any> {
    if (imagePaths.length === 0) return null;
    
    try {
      return await this.imageProcessor.analyzeImagesForCaseStudy(imagePaths);
    } catch (error) {
      console.error('Image processing failed:', error);
      return null;
    }
  }

  /**
   * Create minimal structure that preserves original text content
   */
  private async createMinimalStructure(content: string, fileName: string): Promise<any> {
    // Clean up the content and filter out metadata
    const cleanContent = this.cleanExtractedMetadata(content);
    
    // Split into sections while preserving paragraph breaks
    const paragraphs = cleanContent.split(/\n\s*\n/).filter(p => p.trim().length > 0);
    const totalParagraphs = paragraphs.length;
    
    // Distribute paragraphs across sections
    const sectionsPerPart = Math.ceil(totalParagraphs / 7);
    
    return {
      title: `${fileName.replace(/\.(pdf|docx|doc|txt)$/i, '')} - Case Study`,
      problemObjective: paragraphs.slice(0, sectionsPerPart).join('\n\n') || 'Content from document processing...',
      constraintsRequirements: paragraphs.slice(sectionsPerPart, sectionsPerPart * 2).join('\n\n') || 'Additional content from document...',
      approachStrategy: paragraphs.slice(sectionsPerPart * 2, sectionsPerPart * 3).join('\n\n') || 'Approach details from document...',
      solution: paragraphs.slice(sectionsPerPart * 3, sectionsPerPart * 4).join('\n\n') || 'Solution information from document...',
      implementationExecution: paragraphs.slice(sectionsPerPart * 4, sectionsPerPart * 5).join('\n\n') || 'Implementation details from document...',
      resultsImpact: paragraphs.slice(sectionsPerPart * 5, sectionsPerPart * 6).join('\n\n') || 'Results and impact from document...',
      keyLearningsNextSteps: paragraphs.slice(sectionsPerPart * 6).join('\n\n') || 'Key learnings from document...',
      metadata: {
        confidence: 0.9,
        extractionQuality: 'high' as const,
        suggestions: ['Original document content preserved with minimal AI processing']
      }
    };
  }

  private cleanExtractedMetadata(content: string): string {
    if (!content || typeof content !== 'string') return '';
    
    // Split into lines and filter out metadata patterns
    const lines = content.split('\n');
    const cleanLines = lines.filter(line => {
      const trimmed = line.trim();
      if (trimmed.length === 0) return false;
      
      // Filter out document metadata patterns
      if (trimmed.match(/^Microsoft Word \d+/i)) return false;
      if (trimmed.startsWith('Document Properties')) return false;
      if (trimmed.match(/^Title:\s*Case Report Example/i)) return false;
      if (trimmed.match(/^Author:/i)) return false;
      if (trimmed.match(/^Creation Date:/i)) return false;
      if (trimmed.match(/^Last Saved/i)) return false;
      if (trimmed.match(/^Saved With:/i)) return false;
      if (trimmed.match(/^File (Size|Type):/i)) return false;
      if (trimmed.match(/^Document (Type|Format):/i)) return false;
      if (trimmed === 'Case Report Example and Abstract') return false;
      if (trimmed === 'Case Report') return false;
      
      return true;
    });
    
    return cleanLines.join('\n')
      .replace(/\s+/g, ' ')
      .trim();
  }
}