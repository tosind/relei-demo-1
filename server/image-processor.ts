import { GoogleGenerativeAI } from '@google/generative-ai';
import fs from 'fs';
import path from 'path';
import { TogetherAIExtractor } from './together-ai-extractor';

interface ImageAnalysis {
  labels: string[];
  description: string;
  objects: string[];
  textInImage: string;
  colors: string[];
  setting: string;
  visualStyle: string;
  confidenceScores: Record<string, number>;
}

interface ExtractedImage {
  description: string;
  type: string;
  relevance: string;
  caption: string;
  analysis?: ImageAnalysis;
}

export class ImageProcessor {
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
   * Extract images from documents and analyze them
   */
  async extractImagesFromDocument(filePath: string): Promise<ExtractedImage[]> {
    try {
      const fileExtension = path.extname(filePath).toLowerCase();
      
      // For direct image files
      if (['.jpg', '.jpeg', '.png', '.gif', '.bmp', '.webp'].includes(fileExtension)) {
        const analysis = await this.analyzeImage(filePath);
        return [{
          description: analysis.description,
          type: 'image',
          relevance: 'Primary visual content',
          caption: analysis.textInImage || '',
          analysis
        }];
      }
      
      // Try Gemini first for document files
      let geminiResult = await this.extractVisualElementsFromDocument(filePath);
      
      // If Gemini fails or returns empty results, try Together.ai
      if (geminiResult.length === 0 && process.env.TOGETHER_API_KEY) {
        console.log('Gemini extraction failed or returned no results, trying Together.ai...');
        const togetherExtractor = new TogetherAIExtractor();
        geminiResult = await togetherExtractor.extractImagesFromDocument(filePath);
        console.log(`Together.ai extracted ${geminiResult.length} visual elements`);
      }
      
      return geminiResult;
    } catch (error) {
      console.error('Error extracting images from document:', error);
      
      // Final fallback to Together.ai if available
      if (process.env.TOGETHER_API_KEY) {
        try {
          console.log('Primary extraction failed, attempting Together.ai fallback...');
          const togetherExtractor = new TogetherAIExtractor();
          const fallbackResult = await togetherExtractor.extractImagesFromDocument(filePath);
          console.log(`Together.ai fallback extracted ${fallbackResult.length} visual elements`);
          return fallbackResult;
        } catch (fallbackError) {
          console.error('Together.ai fallback also failed:', fallbackError);
        }
      }
      
      return [];
    }
  }

  /**
   * Analyze visual elements in document files
   */
  private async extractVisualElementsFromDocument(filePath: string): Promise<ExtractedImage[]> {
    try {
      const ext = path.extname(filePath).toLowerCase();
      
      // Handle PowerPoint files with specialized processing
      if (ext === '.pptx' || ext === '.ppt') {
        console.log('Processing PowerPoint file for visual extraction');
        return await this.extractFromPowerPoint(filePath);
      }

      // Only process supported image and PDF files
      if (!['.pdf', '.jpg', '.jpeg', '.png', '.gif', '.webp'].includes(ext)) {
        console.log(`Skipping ${ext} file for visual extraction - unsupported format`);
        return [];
      }

      // Read file and upload to Gemini
      const fileBuffer = await fs.promises.readFile(filePath);
      
      const prompt = `
        IMPORTANT: Only identify ACTUAL visual content (real images, photos, charts, diagrams, tables, graphs, illustrations) that exist in this document. 
        Do NOT create placeholder descriptions or suggest content that might be there.
        
        Carefully analyze this document and identify only the genuine visual elements you can see:
        - Real photographs or images
        - Actual charts, graphs, or data visualizations  
        - Genuine diagrams, flowcharts, or technical illustrations
        - Actual tables with data
        - Screenshots or interface mockups
        - Any other real visual content
        
        For each REAL visual element found, provide:
        1. Specific description of what the visual actually shows
        2. Exact type (photo, bar_chart, line_graph, diagram, table, screenshot, etc.)
        3. How it relates to the document content
        4. Any visible text, labels, or captions
        
        If no visual content exists, return an empty images array.
        
        Format as JSON:
        {
          "images": [
            {
              "description": "specific description of actual visual content",
              "type": "exact visual type",
              "relevance": "how it relates to content",
              "caption": "visible text or captions"
            }
          ]
        }
      `;

      const result = await this.model.generateContent([
        prompt,
        {
          inlineData: {
            data: fileBuffer.toString('base64'),
            mimeType: this.getMimeType(filePath)
          }
        }
      ]);

      const responseText = result.response.text();
      const jsonMatch = responseText.match(/\{[\s\S]*\}/);
      
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        return parsed.images || [];
      }
      
      return [];
    } catch (error) {
      console.error('Error extracting visual elements:', error);
      return [];
    }
  }

  /**
   * Extract visual content from PowerPoint files
   */
  private async extractFromPowerPoint(filePath: string): Promise<ExtractedImage[]> {
    try {
      // Read PowerPoint file as binary and analyze with Gemini
      const fileBuffer = await fs.promises.readFile(filePath);
      
      const prompt = `
        Analyze this PowerPoint presentation and identify all visual elements including:
        - Slides with images, photos, or graphics
        - Charts, graphs, and data visualizations
        - Diagrams, flowcharts, or process illustrations
        - Tables with structured data
        - Screenshots or interface mockups
        - Infographics or visual summaries
        
        For each slide with visual content, describe what you actually see.
        Do not create placeholder descriptions.
        
        Format as JSON:
        {
          "images": [
            {
              "description": "specific description of visual content",
              "type": "slide_image/chart/diagram/table/etc",
              "relevance": "how it supports the presentation",
              "caption": "slide title or visible text"
            }
          ]
        }
      `;

      const result = await this.model.generateContent([
        prompt,
        {
          inlineData: {
            data: fileBuffer.toString('base64'),
            mimeType: 'application/vnd.openxmlformats-officedocument.presentationml.presentation'
          }
        }
      ]);

      const responseText = result.response.text();
      const jsonMatch = responseText.match(/\{[\s\S]*\}/);
      
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        return parsed.images || [];
      }
      
      return [];
    } catch (error) {
      console.error('Error extracting from PowerPoint:', error);
      // Return a more informative message if extraction fails
      return [{
        description: 'PowerPoint file detected but visual extraction failed. Please try converting to PDF for better results.',
        type: 'presentation-file',
        relevance: 'Contains slides that may have visual content',
        caption: 'PowerPoint visual extraction error'
      }];
    }
  }

  /**
   * Analyze a single image file in detail
   */
  async analyzeImage(imagePath: string): Promise<ImageAnalysis> {
    try {
      const imageBuffer = await fs.promises.readFile(imagePath);
      
      const prompt = `
        Analyze this image in detail and provide:
        1. Labels/tags that describe what's in the image
        2. A comprehensive description of the image content
        3. Objects, people, or elements visible in the image
        4. Any text visible in the image
        5. Color scheme and visual characteristics
        6. Context or setting of the image
        7. Visual style description
        
        Format your response as JSON:
        {
          "labels": ["label1", "label2", "label3"],
          "description": "detailed description",
          "objects": ["object1", "object2"],
          "textInImage": "any visible text",
          "colors": ["color1", "color2"],
          "setting": "context or setting",
          "visualStyle": "style description"
        }
      `;

      const result = await this.visionModel.generateContent([
        prompt,
        {
          inlineData: {
            data: imageBuffer.toString('base64'),
            mimeType: this.getMimeType(imagePath)
          }
        }
      ]);

      const responseText = result.response.text();
      const jsonMatch = responseText.match(/\{[\s\S]*\}/);
      
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        return {
          labels: parsed.labels || [],
          description: parsed.description || '',
          objects: parsed.objects || [],
          textInImage: parsed.textInImage || '',
          colors: parsed.colors || [],
          setting: parsed.setting || '',
          visualStyle: parsed.visualStyle || '',
          confidenceScores: {}
        };
      }
      
      return this.getEmptyAnalysis();
    } catch (error) {
      console.error('Error analyzing image:', error);
      return this.getEmptyAnalysis();
    }
  }

  /**
   * Analyze multiple images for case study context
   */
  async analyzeImagesForCaseStudy(imagePaths: string[]): Promise<{
    individualAnalyses: ImageAnalysis[];
    overallInsights: string;
    visualThemes: string[];
    suggestedIntegration: string;
  }> {
    try {
      const analyses = await Promise.all(
        imagePaths.map(path => this.analyzeImage(path))
      );

      // Generate overall insights about the image collection
      const combinedDescriptions = analyses.map(a => a.description).join('\n');
      const allLabels = analyses.flatMap(a => a.labels);
      
      const insightsPrompt = `
        Based on these image analyses from a case study, provide:
        1. Overall insights about the visual content
        2. Common themes or patterns
        3. How these visuals support the case study narrative
        4. Suggestions for integrating them into the written content
        
        Image descriptions: ${combinedDescriptions}
        All labels: ${allLabels.join(', ')}
        
        Format as JSON:
        {
          "overallInsights": "comprehensive insights",
          "visualThemes": ["theme1", "theme2"],
          "suggestedIntegration": "how to integrate with text content"
        }
      `;

      const insightsResult = await this.model.generateContent(insightsPrompt);
      const insightsText = insightsResult.response.text();
      const insightsMatch = insightsText.match(/\{[\s\S]*\}/);
      
      let insights = {
        overallInsights: 'Visual analysis completed',
        visualThemes: [],
        suggestedIntegration: 'Images can be referenced in relevant sections'
      };
      
      if (insightsMatch) {
        try {
          insights = JSON.parse(insightsMatch[0]);
        } catch (e) {
          console.error('Error parsing insights JSON:', e);
        }
      }

      return {
        individualAnalyses: analyses,
        ...insights
      };
    } catch (error) {
      console.error('Error analyzing images for case study:', error);
      return {
        individualAnalyses: [],
        overallInsights: 'Image analysis failed',
        visualThemes: [],
        suggestedIntegration: 'Manual image integration required'
      };
    }
  }

  /**
   * Get MIME type for file
   */
  private getMimeType(filePath: string): string {
    const ext = path.extname(filePath).toLowerCase();
    const mimeTypes: Record<string, string> = {
      '.pdf': 'application/pdf',
      '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      '.doc': 'application/msword',
      '.txt': 'text/plain',
      '.jpg': 'image/jpeg',
      '.jpeg': 'image/jpeg',
      '.png': 'image/png',
      '.gif': 'image/gif',
      '.bmp': 'image/bmp',
      '.webp': 'image/webp'
    };
    
    return mimeTypes[ext] || 'application/octet-stream';
  }

  /**
   * Enhanced PDF image extraction using Gemini 2.0 vision capabilities
   */
  async extractImagesFromPDF(filePath: string): Promise<ExtractedImage[]> {
    try {
      // Check if file exists
      if (!fs.existsSync(filePath)) {
        console.error('PDF file not found for image extraction:', filePath);
        return [];
      }

      const fileBuffer = await fs.promises.readFile(filePath);
      
      const prompt = `
        Analyze this PDF document and identify all visual elements including:
        1. Charts, graphs, and data visualizations
        2. Diagrams and flowcharts  
        3. Tables with important data
        4. Images and photos
        5. Screenshots or interface mockups
        
        For each visual element found, provide:
        - description: What the visual shows
        - type: chart/diagram/table/image/screenshot/etc
        - relevance: How it relates to the document content
        - caption: Any associated text or title
        
        Return JSON format:
        {
          "images": [
            {
              "description": "detailed description",
              "type": "visual type",
              "relevance": "relevance to content", 
              "caption": "associated text"
            }
          ]
        }
      `;

      const result = await this.visionModel.generateContent([
        prompt,
        {
          inlineData: {
            data: fileBuffer.toString('base64'),
            mimeType: 'application/pdf'
          }
        }
      ]);

      const responseText = result.response.text();
      console.log('PDF image extraction response preview:', responseText.substring(0, 200));
      
      // Clean response and extract JSON
      const cleanedResponse = responseText.replace(/```json|```/g, '').trim();
      const jsonMatch = cleanedResponse.match(/\{[\s\S]*\}/);
      
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        return parsed.images || [];
      }
      
      return [];
    } catch (error) {
      console.error('Error extracting images from PDF:', error);
      // Return informative fallback instead of empty array
      return [{
        description: 'PDF document contains visual elements that could not be automatically extracted',
        type: 'pdf-content',
        relevance: 'Visual content present but extraction failed',
        caption: 'Manual review recommended for visual elements'
      }];
    }
  }

  /**
   * Get empty analysis structure
   */
  private getEmptyAnalysis(): ImageAnalysis {
    return {
      labels: [],
      description: '',
      objects: [],
      textInImage: '',
      colors: [],
      setting: '',
      visualStyle: '',
      confidenceScores: {}
    };
  }
}