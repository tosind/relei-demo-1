import Together from 'together-ai';
import fs from 'fs';
import path from 'path';

export class TogetherAIExtractor {
  private client: Together;

  constructor() {
    if (!process.env.TOGETHER_API_KEY) {
      throw new Error('TOGETHER_API_KEY is not configured');
    }
    this.client = new Together({ apiKey: process.env.TOGETHER_API_KEY });
  }

  /**
   * Extract and enhance text from PDF content using Together AI
   */
  async enhanceTextExtraction(rawText: string, fileName: string): Promise<{
    enhancedText: string;
    structuredContent: any;
    confidence: number;
  }> {
    try {
      console.log('🔄 Enhancing text extraction with Together AI...');
      
      // Clean and prepare the raw text
      const cleanText = rawText
        .replace(/\x00/g, '') // Remove null bytes
        .replace(/\s+/g, ' ')
        .trim();

      const prompt = `You are an expert document processor. Extract and enhance the following raw text from a PDF document titled "${fileName}".

RAW TEXT:
${cleanText.substring(0, 50000)} // Limit for API

INSTRUCTIONS:
1. Clean up the text and fix any OCR errors
2. Preserve ALL original content verbatim - do not summarize or rewrite
3. Maintain the document's original structure and flow
4. Fix spacing, punctuation, and formatting issues
5. Return the enhanced text that preserves the exact content but improves readability

Enhanced text:`;

      const response = await this.client.chat.completions.create({
        model: 'mistralai/Mixtral-8x7B-Instruct-v0.1',
        messages: [
          {
            role: 'user',
            content: prompt
          }
        ],
        max_tokens: 4000,
        temperature: 0.1
      });

      const enhancedText = response.choices[0]?.message?.content || cleanText;

      // Create structured content by intelligently splitting the enhanced text
      const structuredContent = this.createStructuredContent(enhancedText, fileName);

      return {
        enhancedText,
        structuredContent,
        confidence: 0.9
      };

    } catch (error) {
      console.error('Together AI extraction failed:', error);
      
      // Fallback to basic cleaning
      const cleanText = rawText
        .replace(/\x00/g, '')
        .replace(/\s+/g, ' ')
        .trim();

      return {
        enhancedText: cleanText,
        structuredContent: this.createStructuredContent(cleanText, fileName),
        confidence: 0.6
      };
    }
  }

  /**
   * Create structured content sections from enhanced text
   */
  private createStructuredContent(text: string, fileName: string): any {
    // Split text into logical sections
    const paragraphs = text
      .split(/\n\s*\n/)
      .filter(p => p.trim().length > 10);

    // Distribute content across 7 mandatory sections
    const sectionsPerPart = Math.ceil(paragraphs.length / 7);

    return {
      title: `${fileName.replace(/\.(pdf|docx|doc)$/i, '')} - Enhanced Case Study`,
      problemObjective: paragraphs.slice(0, sectionsPerPart).join('\n\n') || 'Problem/Objective content from document...',
      constraintsRequirements: paragraphs.slice(sectionsPerPart, sectionsPerPart * 2).join('\n\n') || 'Constraints/Requirements from document...',
      approachStrategy: paragraphs.slice(sectionsPerPart * 2, sectionsPerPart * 3).join('\n\n') || 'Approach/Strategy from document...',
      solution: paragraphs.slice(sectionsPerPart * 3, sectionsPerPart * 4).join('\n\n') || 'Solution details from document...',
      implementationExecution: paragraphs.slice(sectionsPerPart * 4, sectionsPerPart * 5).join('\n\n') || 'Implementation/Execution from document...',
      resultsImpact: paragraphs.slice(sectionsPerPart * 5, sectionsPerPart * 6).join('\n\n') || 'Results/Impact from document...',
      keyLearningsNextSteps: paragraphs.slice(sectionsPerPart * 6).join('\n\n') || 'Key learnings from document...'
    };
  }

  /**
   * Process document with Together AI for better extraction
   */
  async processDocument(filePath: string, fileName: string): Promise<{
    text: string;
    structuredContent: any;
    metadata: any;
  }> {
    try {
      // First extract raw text using existing methods
      const pdfParse = await import('pdf-parse');
      const dataBuffer = await fs.promises.readFile(filePath);
      const rawData = await pdfParse.default(dataBuffer);

      // Enhance with Together AI
      const enhanced = await this.enhanceTextExtraction(rawData.text, fileName);

      return {
        text: enhanced.enhancedText,
        structuredContent: enhanced.structuredContent,
        metadata: {
          fileName,
          extractionMethod: 'together-ai-enhanced',
          characterCount: enhanced.enhancedText.length,
          confidence: enhanced.confidence,
          pages: rawData.numpages || 0
        }
      };

    } catch (error) {
      console.error('Together AI document processing failed:', error);
      throw error;
    }
  }
}