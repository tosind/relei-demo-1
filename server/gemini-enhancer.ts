import { GoogleGenerativeAI } from '@google/generative-ai';
import fs from 'fs';
import path from 'path';

interface ExtractedContent {
  text: string;
  images: Array<{
    description: string;
    labels: string[];
    objects: string[];
  }>;
  metadata: {
    documentType: string;
    pageCount?: number;
    wordCount: number;
    extractionMethod: string;
    confidence: number;
  };
}

interface ImageAnalysis {
  labels: string[];
  description: string;
  objects: string[];
  confidenceScores: Record<string, number>;
}

interface CaseStudyStructure {
  title: string;
  problemObjective: string;
  constraintsRequirements: string;
  approachStrategy: string;
  solution: string;
  implementationExecution: string;
  resultsImpact: string;
  keyLearningsNextSteps: string;
  metadata: {
    confidence: number;
    extractionQuality: 'high' | 'medium' | 'low';
    suggestions: string[];
  };
}

export class GeminiCaseStudyEnhancer {
  private genAI: GoogleGenerativeAI;
  private model: any;
  private visionModel: any;

  constructor() {
    if (!process.env.GEMINI_API_KEY) {
      throw new Error('GEMINI_API_KEY is not configured');
    }
    
    this.genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    this.model = this.genAI.getGenerativeModel({ model: 'gemini-2.0-flash-exp' });
    this.visionModel = this.genAI.getGenerativeModel({ model: 'gemini-2.0-flash-exp' });
  }

  /**
   * Check if extracted text shows signs of corruption
   */
  private isTextCorrupted(text: string): boolean {
    if (!text || text.length < 50) return true;
    
    const corruptionPatterns = [
      'tsndvd2', 'DAGuU', 'BABmxdu0nAQ', '$ u}', 'dck &', 'D:20250727', 'Canva Canva'
    ];
    
    const hasPatterns = corruptionPatterns.some(pattern => text.includes(pattern));
    const specialCharRatio = (text.match(/[\$\{\}\[\]\\~\|`\^%#@]/g) || []).length / text.length;
    const singleCharWordRatio = (text.match(/\b[a-zA-Z]\b/g) || []).length / text.length;
    
    return hasPatterns || specialCharRatio > 0.1 || singleCharWordRatio > 0.15;
  }

  /**
   * Enhanced text extraction from various document formats
   */
  async extractTextFromDocument(filePath: string): Promise<ExtractedContent> {
    try {
      const fileExtension = path.extname(filePath).toLowerCase();
      let extractedText = '';
      let extractionMethod = 'direct-read';
      let confidence = 0.9;

      if (fileExtension === '.pdf') {
        try {
          const result = await this.extractFromPDF(filePath);
          extractedText = result.text;
          extractionMethod = result.method;
          confidence = result.confidence;
          
          // Validate extraction quality
          if (this.isTextCorrupted(extractedText)) {
            console.log('⚠️ Gemini PDF extraction appears corrupted, using fallback message');
            extractedText = 'Content extraction encountered technical issues with this PDF format. Please paste your content manually for best results.';
            confidence = 0.2;
            extractionMethod = 'gemini-fallback';
          }
        } catch (pdfError) {
          console.log('❌ Gemini PDF extraction failed:', (pdfError as Error).message);
          extractedText = 'PDF content extraction failed. Please try a different file format or paste content manually.';
          confidence = 0.1;
          extractionMethod = 'gemini-error-fallback';
        }
      } else if (['.docx', '.doc'].includes(fileExtension)) {
        const result = await this.extractFromWord(filePath);
        extractedText = result.text;
        extractionMethod = result.method;
        confidence = result.confidence;
      } else if (fileExtension === '.txt') {
        extractedText = await fs.promises.readFile(filePath, 'utf-8');
        extractionMethod = 'direct-read';
        confidence = 1.0;
      } else {
        // Return helpful message for unsupported formats instead of throwing
        extractedText = `File format ${fileExtension} detected. This file type requires manual processing. Please convert to PDF or extract text content manually for best results.`;
        extractionMethod = 'unsupported-format-fallback';
        confidence = 0.1;
      }

      const wordCount = extractedText.split(/\s+/).filter(word => word.length > 0).length;

      return {
        text: extractedText,
        images: [], // Will be populated by separate image analysis
        metadata: {
          documentType: fileExtension.replace('.', ''),
          wordCount,
          extractionMethod,
          confidence
        }
      };
    } catch (error) {
      console.error('Error extracting text from document:', error);
      throw error;
    }
  }

  /**
   * Extract text from PDF using Gemini's multimodal capabilities
   */
  private async extractFromPDF(filePath: string): Promise<{ text: string; method: string; confidence: number }> {
    try {
      // Use pdfjs-dist for more reliable PDF parsing
      const pdfjsLib = await import('pdfjs-dist/legacy/build/pdf.js');
      
      // Check if file exists first
      if (!await fs.promises.access(filePath).then(() => true).catch(() => false)) {
        console.error('PDF file not found:', filePath);
        return {
          text: 'PDF file not accessible. File may not exist or path is incorrect.',
          method: 'failed-file-not-found',
          confidence: 0
        };
      }
      
      const dataBuffer = await fs.promises.readFile(filePath);
      // Convert Buffer to Uint8Array for pdfjs-dist compatibility
      const uint8Array = new Uint8Array(dataBuffer);
      const loadingTask = pdfjsLib.getDocument({ data: uint8Array });
      const pdfDoc = await loadingTask.promise;
      
      let extractedText = '';
      for (let pageNum = 1; pageNum <= pdfDoc.numPages; pageNum++) {
        const page = await pdfDoc.getPage(pageNum);
        const textContent = await page.getTextContent();
        const pageText = textContent.items.map((item: any) => item.str).join(' ');
        extractedText += pageText + '\n';
      }
      
      const data = { text: extractedText };
      
      // Use Gemini to enhance the extracted text structure
      const enhancedText = await this.enhanceTextStructure(data.text);
      
      return {
        text: enhancedText,
        method: 'pdf-parse + gemini enhancement',
        confidence: 0.85
      };
    } catch (error) {
      console.error('Error extracting from PDF:', error);
      return {
        text: '',
        method: 'failed',
        confidence: 0
      };
    }
  }

  /**
   * Extract text from Word documents
   */
  private async extractFromWord(filePath: string): Promise<{ text: string; method: string; confidence: number }> {
    try {
      const mammoth = await import('mammoth');
      const result = await mammoth.default.extractRawText({ path: filePath });
      
      // Use Gemini to enhance the extracted text structure
      const enhancedText = await this.enhanceTextStructure(result.value);
      
      return {
        text: enhancedText,
        method: 'mammoth + gemini enhancement',
        confidence: 0.9
      };
    } catch (error) {
      console.error('Error extracting from Word:', error);
      return {
        text: '',
        method: 'failed',
        confidence: 0
      };
    }
  }

  /**
   * Enhance text structure and formatting using Gemini
   */
  private async enhanceTextStructure(rawText: string): Promise<string> {
    try {
      const prompt = `
Analyze and enhance the structure of this document text. 
Preserve all original content but improve formatting and organization.
Add clear section headers where appropriate.
Maintain chronological order and logical flow.
Do not add new information - only restructure existing content.

Original text:
${rawText}

Enhanced structured text:`;

      const result = await this.model.generateContent(prompt);
      return result.response.text() || rawText;
    } catch (error) {
      console.error('Error enhancing text structure:', error);
      return rawText; // Return original text if enhancement fails
    }
  }

  /**
   * Intelligently structure content into case study format
   */
  async structureAsCaseStudy(content: string): Promise<CaseStudyStructure> {
    try {
      const prompt = `
You are analyzing the following content to create a case study. Extract ACTUAL information from the content provided - do not use placeholders.

Content to analyze:
${content}

Structure this into exactly 7 sections, using only information that is actually present in the content:

1. Problem/Objective - Extract the actual problem or objective mentioned
2. Constraints/Requirements - Find specific limitations mentioned
3. Approach/Strategy - Identify the actual approach described
4. Solution - Extract the specific solution mentioned
5. Implementation/Execution - Find implementation details mentioned
6. Results/Impact - Extract any actual results or outcomes mentioned
7. Key Learnings/Next Steps - Identify specific insights mentioned

IMPORTANT: Only return valid JSON. Do not include any explanation or text outside the JSON.

{
  "title": "Title based on actual content",
  "problemObjective": "Actual problem from content",
  "constraintsRequirements": "Actual constraints from content", 
  "approachStrategy": "Actual approach from content",
  "solution": "Actual solution from content",
  "implementationExecution": "Actual implementation from content",
  "resultsImpact": "Actual results from content",
  "keyLearningsNextSteps": "Actual learnings from content",
  "metadata": {
    "confidence": 0.8,
    "extractionQuality": "medium",
    "suggestions": ["Based on actual content"]
  }
}`;

      const result = await this.model.generateContent(prompt);
      const responseText = result.response.text();
      
      console.log('Raw Gemini response preview:', responseText.substring(0, 200) + '...');
      
      // Clean the response and extract JSON more robustly
      const cleanedResponse = responseText.replace(/```json|```/g, '').trim();
      const jsonMatch = cleanedResponse.match(/\{[\s\S]*\}/);
      
      if (!jsonMatch) {
        console.error('No JSON found in response');
        throw new Error('Could not extract JSON from Gemini response');
      }
      
      try {
        const parsed = JSON.parse(jsonMatch[0]);
        return parsed as CaseStudyStructure;
      } catch (parseError) {
        console.error('JSON parsing failed:', parseError);
        throw new Error('Invalid JSON structure in Gemini response');
      }
    } catch (error) {
      console.error('Error structuring as case study:', error);
      
      // Return a basic structure with the original content in Problem/Objective
      return {
        title: 'Case Study Analysis',
        problemObjective: content,
        constraintsRequirements: 'Add constraints and requirements based on the extracted content...',
        approachStrategy: 'Define your approach based on the uploaded documentation...',
        solution: 'Detail the solution outlined in your documents...',
        implementationExecution: 'Describe implementation details from your uploaded materials...',
        resultsImpact: 'Document the results and impact mentioned in your files...',
        keyLearningsNextSteps: 'Extract key learnings and next steps from your documentation...',
        metadata: {
          confidence: 0.3,
          extractionQuality: 'low',
          suggestions: ['Content extraction failed, manual editing required']
        }
      };
    }
  }

  /**
   * Generate intelligent content suggestions for case study improvement
   */
  async generateContentSuggestions(caseStudyContent: string, sectionType: string): Promise<string[]> {
    try {
      const prompt = `
Analyze this ${sectionType} section of a case study and provide 3-5 specific, actionable suggestions for improvement:

Section content:
${caseStudyContent}

Focus on:
- Content clarity and completeness
- Missing key information that should be included
- Better ways to present the information
- Specific metrics or details that would strengthen the section

Provide suggestions as a JSON array of strings.`;

      const result = await this.model.generateContent(prompt);
      const responseText = result.response.text();
      
      // Extract JSON array from response
      const jsonMatch = responseText.match(/\[[\s\S]*\]/);
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]);
      }
      
      return ['Consider adding more specific details and metrics'];
    } catch (error) {
      console.error('Error generating content suggestions:', error);
      return ['Unable to generate suggestions at this time'];
    }
  }

  /**
   * Enhance content quality and readability
   */
  async enhanceContentQuality(content: string, targetAudience: string = 'business professionals'): Promise<string> {
    try {
      const prompt = `
You are using Gemini 2.0 to enhance case study content for ${targetAudience}. Transform the content with:
- Clear, professional HTML formatting
- Improved clarity and readability  
- Logical flow with proper hierarchy
- Strong visual emphasis and engagement
- Specific metrics highlighted in callouts

Format your response as clean HTML:
- Use <h3> for main section headings
- Use <h4> for subsections  
- Use <strong> for key points and metrics
- Use <ul>/<li> for lists
- Use <blockquote> for important statistics or quotes
- Use <p> for paragraphs

Original content:
${content}

Return enhanced HTML content (no code blocks or markdown):`;

      const result = await this.model.generateContent(prompt);
      const response = result.response.text() || content;
      // Clean up code block markers and convert markdown formatting to HTML
      return response
        .replace(/```html|```/g, '')
        .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
        .replace(/\*(.*?)\*/g, '<em>$1</em>')
        .trim();
    } catch (error) {
      console.error('Error enhancing content quality:', error);
      
      // Handle rate limiting with basic formatting fix  
      if ((error as any).status === 429) {
        console.log('Rate limit hit, applying basic markdown conversion to original content');
        return content
          .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
          .replace(/\*(.*?)\*/g, '<em>$1</em>');
      }
      
      return content;
    }
  }

  /**
   * Generate executive summary
   */
  async generateExecutiveSummary(caseStudyContent: string): Promise<string> {
    try {
      const prompt = `
You are using Gemini 2.0 to create a compelling executive summary (2-3 paragraphs) with professional HTML formatting. Highlight:
- The key problem solved
- The innovative approach taken  
- The measurable impact achieved
- The broader implications

Format with clean HTML:
- Use <p> for paragraphs
- Use <strong> for key metrics and outcomes
- Use <em> for emphasis where appropriate

Case study content:
${caseStudyContent}

Return HTML-formatted executive summary (no code blocks):`;

      const result = await this.model.generateContent(prompt);
      const response = result.response.text() || '<p>Executive summary could not be generated</p>';
      return response
        .replace(/```html|```/g, '')
        .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
        .replace(/\*(.*?)\*/g, '<em>$1</em>')
        .trim();
    } catch (error) {
      console.error('Error generating executive summary:', error);
      
      // Handle rate limiting by providing a basic formatted fallback
      if ((error as any).status === 429) {
        console.log('Rate limit hit, providing fallback executive summary');
        const fallback = caseStudyContent.substring(0, 500) + '...';
        return '<p><strong>Executive Summary:</strong> ' + fallback
          .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
          .replace(/\*(.*?)\*/g, '<em>$1</em>') + '</p>';
      }
      
      return '<p>Executive summary could not be generated</p>';
    }
  }
}