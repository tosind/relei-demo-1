import { OpenAI } from "openai";
import Together from "together-ai";
import type { CaseStudy } from "@shared/schema";

interface ExtractedImage {
  id: number;
  dataUrl?: string;
  imageData?: string; // The actual base64 image data from database
  fileName?: string;
  description?: string;
  analysis?: string | null;
  labels?: string[];
  objects?: any[];
  colors?: any[];
  text?: string[];
}

interface SlideContent {
  id: string;
  title: string;
  content: string[];
  layout: 'title' | 'content' | 'two-column' | 'image-left' | 'image-right' | 'full-image' | 'comparison' | 'timeline';
  image?: {
    dataUrl: string;
    caption?: string;
    placement?: 'left' | 'right' | 'background' | 'center';
  };
  speakerNotes?: string;
  animations?: string[];
}

interface SlideDecision {
  slideNumber: number;
  title: string;
  layout: string;
  contentPoints: string[];
  imageSelection?: {
    imageId: number;
    reason: string;
    placement: string;
  };
  speakerNotes: string;
}

export class AdvancedSlideGenerator {
  private openai: OpenAI;
  private together: Together;

  constructor() {
    this.openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
    this.together = new Together({ apiKey: process.env.TOGETHER_API_KEY });
  }

  /**
   * Extracts image references from structured content blocks
   */
  private extractStructuredImages(sections: any[]): Array<{src: string, alt: string}> {
    const images: Array<{src: string, alt: string}> = [];
    
    sections.forEach((section: any) => {
      try {
        const blocks = JSON.parse(section.content);
        if (Array.isArray(blocks)) {
          blocks.forEach(block => {
            if (block.type === 'image' && block.src) {
              images.push({
                src: block.src,
                alt: block.alt || 'Content image'
              });
            } else if (block.type === 'columns-2' || block.type === 'columns-3') {
              if (block.columns && Array.isArray(block.columns)) {
                block.columns.forEach((column: any) => {
                  if (column.items && Array.isArray(column.items)) {
                    column.items.forEach((item: any) => {
                      if (item.type === 'image' && item.src) {
                        images.push({
                          src: item.src,
                          alt: item.alt || 'Column image'
                        });
                      }
                    });
                  }
                });
              }
            }
          });
        }
      } catch {
        // Skip if not JSON
      }
    });
    
    return images;
  }

  /**
   * Analyzes case study content and creates an intelligent slide structure
   */
  private async analyzeAndPlanSlides(
    caseStudy: any, // Changed to any to accept enriched case study
    extractedImages: ExtractedImage[]
  ): Promise<SlideDecision[]> {
    // Parse content blocks
    let contentSummary = '';
    
    // First, include source file content if available
    const sourceContent = caseStudy.sourceContent || [];
    if (sourceContent.length > 0) {
      contentSummary += "SOURCE DOCUMENT CONTENT:\n";
      sourceContent.forEach((source: any) => {
        contentSummary += `\nFile: ${source.fileName}\n`;
        contentSummary += source.content ? source.content.substring(0, 3000) + '...\n' : 'No content extracted\n';
      });
    }
    
    // Then add case study sections
    const sections = (caseStudy.content as any)?.sections || [];
    
    sections.forEach((section: any) => {
      contentSummary += `\n\n${section.title}:\n`;
      
      // Parse JSON blocks if present
      try {
        const blocks = JSON.parse(section.content);
        if (Array.isArray(blocks)) {
          blocks.forEach(block => {
            if (block.type === 'text' || block.type === 'heading') {
              contentSummary += block.content + '\n';
            } else if (block.type === 'image') {
              // Add image information to content summary
              contentSummary += `[IMAGE: ${block.alt || 'Image content'}]\n`;
            } else if (block.type === 'columns-2' || block.type === 'columns-3') {
              // Extract content from column blocks
              contentSummary += '[MULTI-COLUMN CONTENT]\n';
              if (block.columns && Array.isArray(block.columns)) {
                block.columns.forEach((column: any, colIndex: number) => {
                  contentSummary += `Column ${colIndex + 1}:\n`;
                  if (column.items && Array.isArray(column.items)) {
                    column.items.forEach((item: any) => {
                      if (item.type === 'text') {
                        contentSummary += item.content + '\n';
                      } else if (item.type === 'image') {
                        contentSummary += `[IMAGE: ${item.alt || 'Column image'}]\n`;
                      }
                    });
                  }
                });
              }
              contentSummary += '[END MULTI-COLUMN]\n';
            }
          });
        }
      } catch {
        // If not JSON, use as-is
        contentSummary += section.content;
      }
    });

    // Extract structured content images
    const structuredImages = this.extractStructuredImages(sections);
    
    // Combine extracted images with structured content images (optimized for performance)
    const allImageDescriptions: any[] = extractedImages.slice(0, 10).map((img, idx) => ({
      id: img.id,
      description: img.description || 'No description',
      labels: img.labels?.slice(0, 3).join(', ') || 'No labels',
      hasText: (img.text && img.text.length > 0) ? 'Contains text' : 'No text',
      source: 'extracted'
    }));
    
    // Add structured content images with negative IDs to distinguish them
    structuredImages.slice(0, 5).forEach((img, idx) => {
      allImageDescriptions.push({
        id: -(idx + 1000), // Use negative numbers for structured images
        description: img.alt || 'Structured content image',
        labels: 'content image',
        hasText: 'Unknown',
        source: 'structured'
      });
    });

    const prompt = `You are an expert presentation designer. Create a comprehensive slide deck plan for this case study.

Case Study Title: ${caseStudy.title}
Company: ${caseStudy.company}

Content Summary:
${contentSummary.substring(0, 2000)}

Available Images (${allImageDescriptions.length} total):
${JSON.stringify(allImageDescriptions, null, 2)}

Create a professional slide deck with 6-7 slides that tells a compelling story. For each slide, decide:
1. Title and main message
2. Best layout (title, content, two-column, image-left, image-right, full-image, comparison, timeline)
3. 3-5 bullet points of content
4. Which image to use (if any) and why it fits
5. Speaker notes to guide the presenter

Return a JSON array of slide decisions following this structure:
{
  "slides": [
    {
      "slideNumber": 1,
      "title": "Slide title",
      "layout": "layout type",
      "contentPoints": ["point 1", "point 2"],
      "imageSelection": {
        "imageId": image_id_from_list,
        "reason": "Why this image fits",
        "placement": "left|right|background|center"
      },
      "speakerNotes": "What to say"
    }
  ]
}

Focus on:
- Strong narrative flow
- Visual impact with strategic image placement
- Clear, concise messaging
- Professional executive-level presentation
- Logical progression through problem → solution → results`;

    try {
      // Check if Together API key is available
      if (!process.env.TOGETHER_API_KEY) {
        console.log('🔄 Together API key not available, using fallback generation');
        return this.fallbackSlideGeneration(caseStudy, extractedImages);
      }

      const response = await this.together.chat.completions.create({
        model: "meta-llama/Meta-Llama-3.1-70B-Instruct-Turbo",
        messages: [
          {
            role: "system",
            content: "You are an expert presentation designer who creates visually compelling slide decks."
          },
          {
            role: "user",
            content: prompt
          }
        ],
        response_format: { type: "json_object" },
        temperature: 0.5,
        max_tokens: 3000
      });

      const result = JSON.parse(response.choices[0]?.message?.content || '{"slides":[]}');
      const slides = result.slides || [];
      
      if (slides.length === 0) {
        console.log('🔄 Together AI returned no slides, using fallback generation');
        return this.fallbackSlideGeneration(caseStudy, extractedImages);
      }
      
      return slides;
    } catch (error) {
      console.error('Error planning slides with Together AI:', error);
      console.log('🔄 Falling back to basic slide generation');
      // Fallback to OpenAI if Together fails
      return this.fallbackSlideGeneration(caseStudy, extractedImages);
    }
  }

  /**
   * Fallback slide generation using OpenAI
   */
  private async fallbackSlideGeneration(
    caseStudy: any, // Changed to any to handle enriched case study
    extractedImages: ExtractedImage[]
  ): Promise<SlideDecision[]> {
    console.log('🔄 Running fallback slide generation');
    const sections = (caseStudy.content as any)?.sections || [];
    const slides: SlideDecision[] = [];

    // Title slide
    slides.push({
      slideNumber: 1,
      title: caseStudy.title,
      layout: 'title',
      contentPoints: [
        caseStudy.company || 'Professional Case Study',
        new Date(caseStudy.date || Date.now()).toLocaleDateString('en-US', { year: 'numeric', month: 'long' })
      ],
      speakerNotes: "Welcome everyone. Today we'll be discussing our case study on " + caseStudy.title
    });

    // Process each section
    if (sections.length > 0) {
      sections.forEach((section: any, index: number) => {
        const slideNumber = slides.length + 1;
        
        // Extract key points from section
        let keyPoints: string[] = [];
        try {
          const blocks = JSON.parse(section.content);
          if (Array.isArray(blocks)) {
            keyPoints = blocks
              .filter(b => b.type === 'text')
              .map(b => b.content)
              .filter(c => c && c.length > 20)
              .slice(0, 4)
              .map(c => c.substring(0, 100) + (c.length > 100 ? '...' : ''));
          }
        } catch {
          // Extract from plain text
          if (typeof section.content === 'string') {
            keyPoints = section.content
              .split('\n')
              .filter((line: string) => line.trim().length > 20)
              .slice(0, 4)
              .map((line: string) => line.trim().substring(0, 100) + (line.length > 100 ? '...' : ''));
          }
        }

        if (keyPoints.length === 0) {
          keyPoints = [`Key insights from ${section.title}`, `Analysis and findings`, `Implementation approach`, `Results and outcomes`];
        }

        // Select appropriate image
        let imageSelection;
        if (extractedImages.length > index) {
          imageSelection = {
            imageId: extractedImages[index].id,
            reason: "Relates to " + section.title,
            placement: index % 2 === 0 ? 'right' : 'left' as 'right' | 'left'
          };
        }

        slides.push({
          slideNumber,
          title: section.title,
          layout: imageSelection ? 'image-' + imageSelection.placement : 'content' as any,
          contentPoints: keyPoints,
          imageSelection,
          speakerNotes: `Discuss the ${section.title.toLowerCase()} aspects of the case study.`
        });
      });
    } else {
      // If no sections, create default slides from source content
      const sourceContent = caseStudy.sourceContent || [];
      if (sourceContent.length > 0) {
        slides.push({
          slideNumber: 2,
          title: "Problem & Challenge",
          layout: 'content',
          contentPoints: [
            "Business challenge identification",
            "Current state analysis", 
            "Pain points and bottlenecks",
            "Impact on stakeholders"
          ],
          speakerNotes: "Present the core business challenge that needed to be addressed."
        });

        slides.push({
          slideNumber: 3,
          title: "Solution Approach",
          layout: extractedImages.length > 0 ? 'image-right' : 'content',
          contentPoints: [
            "Strategic solution design",
            "Implementation methodology",
            "Technology and tools utilized",
            "Team collaboration approach"
          ],
          imageSelection: extractedImages.length > 0 ? {
            imageId: extractedImages[0].id,
            reason: "Illustrates the solution approach",
            placement: 'right'
          } : undefined,
          speakerNotes: "Explain the comprehensive solution that was developed and implemented."
        });

        slides.push({
          slideNumber: 4,
          title: "Results & Impact",
          layout: extractedImages.length > 1 ? 'image-left' : 'content',
          contentPoints: [
            "Measurable business outcomes",
            "Performance improvements",
            "Stakeholder satisfaction",
            "Long-term benefits realized"
          ],
          imageSelection: extractedImages.length > 1 ? {
            imageId: extractedImages[1].id,
            reason: "Shows results and impact",
            placement: 'left'
          } : undefined,
          speakerNotes: "Highlight the successful outcomes and positive impact achieved."
        });

        slides.push({
          slideNumber: 5,
          title: "Key Learnings",
          layout: 'content',
          contentPoints: [
            "Critical success factors identified",
            "Lessons learned and best practices",
            "Areas for future improvement",
            "Recommendations for similar initiatives"
          ],
          speakerNotes: "Share the insights and learnings gained from this case study."
        });
      }
    }

    // Conclusion slide
    slides.push({
      slideNumber: slides.length + 1,
      title: "Key Takeaways",
      layout: 'content',
      contentPoints: [
        "Successfully addressed the initial challenge",
        "Implemented innovative solutions",
        "Achieved measurable results",
        "Established framework for future initiatives"
      ],
      speakerNotes: "Summarize the key achievements and learnings from this case study."
    });

    return slides;
  }

  /**
   * Converts slide decisions into actual slide content
   */
  private createSlideContent(
    decision: SlideDecision,
    extractedImages: ExtractedImage[],
    structuredImages: Array<{src: string, alt: string}> = []
  ): SlideContent {
    const slide: SlideContent = {
      id: `slide-${decision.slideNumber}`,
      title: decision.title,
      content: decision.contentPoints,
      layout: decision.layout as any,
      speakerNotes: decision.speakerNotes
    };

    // Add image if selected
    if (decision.imageSelection) {
      // First check extracted images
      let selectedImage = extractedImages.find(img => img.id === decision.imageSelection?.imageId);
      let imageDataUrl = '';
      let caption = '';
      
      if (selectedImage && (selectedImage.dataUrl || selectedImage.imageData)) {
        // Handle extracted images
        const rawImageData = selectedImage.dataUrl || selectedImage.imageData;
        
        // Always ensure proper data URI prefix - strip existing one if present and add fresh
        if (rawImageData) {
          // Remove any existing data URI prefix
          const cleanedData = rawImageData.replace(/^data:image\/[^;]+;base64,/, '');
          // Add the correct prefix
          imageDataUrl = `data:image/png;base64,${cleanedData}`;
        }
        
        caption = selectedImage.analysis || selectedImage.description || `Image ${decision.slideNumber}`;
      } else {
        // Check structured images if it's a negative ID (structured image)
        const imageId = decision.imageSelection.imageId;
        if (typeof imageId === 'number' && imageId < 0) {
          const structuredIndex = Math.abs(imageId + 1000);
          const structuredImage = structuredImages[structuredIndex];
          if (structuredImage) {
            // Ensure proper data URI prefix for structured images
            const rawImageData = structuredImage.src;
            if (rawImageData) {
              // Remove any existing data URI prefix
              const cleanedData = rawImageData.replace(/^data:image\/[^;]+;base64,/, '');
              // Add the correct prefix
              imageDataUrl = `data:image/png;base64,${cleanedData}`;
            }
            caption = structuredImage.alt || `Structured image ${decision.slideNumber}`;
          }
        }
      }
      
      if (imageDataUrl) {
        slide.image = {
          dataUrl: imageDataUrl,
          caption: caption,
          placement: decision.imageSelection.placement as any
        };
      }
    }

    // Add animations based on layout
    if (decision.layout === 'title') {
      slide.animations = ['fade-in-title', 'fade-in-subtitle'];
    } else if (decision.layout.includes('image')) {
      slide.animations = ['slide-in-image', 'fade-in-content'];
    } else {
      slide.animations = ['fade-in-bullets'];
    }

    return slide;
  }

  /**
   * Main method to generate a complete slide deck
   */
  async generateAdvancedSlidesDeck(
    caseStudy: CaseStudy,
    extractedImages: ExtractedImage[] = []
  ): Promise<{
    slides: SlideContent[];
    metadata: {
      totalSlides: number;
      hasImages: boolean;
      estimatedDuration: string;
      theme: string;
    };
  }> {
    console.log('🎨 Starting advanced slide generation with AI...');
    console.log(`📊 Case study: ${caseStudy.title}`);
    console.log(`🖼️ Available images: ${extractedImages.length}`);

    try {
      // Step 1: Extract structured images from case study content
      const sections = (caseStudy.content as any)?.sections || [];
      const structuredImages = this.extractStructuredImages(sections);
      console.log(`🖼️ Found ${structuredImages.length} structured content images`);

      // Step 2: Analyze and plan slides with AI
      const slideDecisions = await this.analyzeAndPlanSlides(caseStudy, extractedImages);
      console.log(`📋 AI planned ${slideDecisions.length} slides`);

      // Step 3: Convert decisions to slide content
      const slides = slideDecisions.map(decision => 
        this.createSlideContent(decision, extractedImages, structuredImages)
      );

      // Step 4: Add metadata
      const metadata = {
        totalSlides: slides.length,
        hasImages: slides.some(s => s.image !== undefined),
        estimatedDuration: `${slides.length * 2} minutes`,
        theme: 'professional-blue'
      };

      console.log('✅ Advanced slide deck generation complete');
      return { slides, metadata };

    } catch (error) {
      console.error('Error in advanced slide generation:', error);
      throw new Error('Failed to generate advanced slide deck');
    }
  }

  /**
   * Exports slides to PowerPoint format
   */
  async exportToPowerPoint(
    slides: SlideContent[],
    metadata: any
  ): Promise<Buffer> {
    const PptxGenJS = (await import('pptxgenjs')).default;
    const pptx = new PptxGenJS();

    // Set presentation properties
    pptx.author = 'AI Case Study Generator';
    pptx.subject = metadata.title || 'Case Study Presentation';
    pptx.title = metadata.title || 'Case Study';

    // Define layouts
    pptx.defineLayout({ name: 'LAYOUT_16x9', width: 10, height: 5.625 });
    pptx.layout = 'LAYOUT_16x9';

    // Process each slide
    for (const slideContent of slides) {
      const slide = pptx.addSlide();

      // Set background based on layout
      if (slideContent.layout === 'title') {
        slide.background = { color: '003366' };
      } else {
        slide.background = { color: 'FFFFFF' };
      }

      // Add title
      const titleColor = slideContent.layout === 'title' ? 'FFFFFF' : '003366';
      slide.addText(slideContent.title, {
        x: 0.5,
        y: 0.5,
        w: 9,
        h: 1,
        fontSize: slideContent.layout === 'title' ? 44 : 32,
        color: titleColor,
        bold: true,
        align: slideContent.layout === 'title' ? 'center' : 'left'
      });

      // Add content based on layout
      switch (slideContent.layout) {
        case 'title':
          // Add subtitle
          if (slideContent.content[0]) {
            slide.addText(slideContent.content.join('\n'), {
              x: 1,
              y: 3,
              w: 8,
              h: 1.5,
              fontSize: 24,
              color: 'FFFFFF',
              align: 'center'
            });
          }
          break;

        case 'content':
          // Add bullet points
          slide.addText(slideContent.content.map(point => ({ 
            text: point, 
            options: { bullet: true, indentLevel: 0 } 
          })), {
            x: 0.5,
            y: 1.5,
            w: 9,
            h: 3.5,
            fontSize: 18,
            color: '333333',
            valign: 'top'
          });
          break;

        case 'image-left':
        case 'image-right':
          const imageX = slideContent.layout === 'image-left' ? 0.5 : 5.5;
          const textX = slideContent.layout === 'image-left' ? 5.5 : 0.5;

          // Add image
          if (slideContent.image) {
            // Ensure dataUrl has proper format
            let imageData = slideContent.image.dataUrl;
            if (!imageData.startsWith('data:')) {
              // Add base64 header if missing
              imageData = `data:image/png;base64,${imageData}`;
            }
            
            slide.addImage({
              data: imageData,
              x: imageX,
              y: 1.5,
              w: 4,
              h: 3,
              sizing: { type: 'contain', w: 4, h: 3 }
            });
          }

          // Add text
          slide.addText(slideContent.content.map(point => ({ 
            text: point, 
            options: { bullet: true, indentLevel: 0 } 
          })), {
            x: textX,
            y: 1.5,
            w: 4,
            h: 3.5,
            fontSize: 16,
            color: '333333',
            valign: 'top'
          });
          break;

        case 'full-image':
          if (slideContent.image) {
            // Ensure dataUrl has proper format
            let imageData = slideContent.image.dataUrl;
            if (!imageData.startsWith('data:')) {
              // Add base64 header if missing
              imageData = `data:image/png;base64,${imageData}`;
            }
            
            slide.addImage({
              data: imageData,
              x: 0.5,
              y: 1.5,
              w: 9,
              h: 3.5,
              sizing: { type: 'contain', w: 4, h: 3 }
            });
          }
          break;
      }

      // Add speaker notes
      if (slideContent.speakerNotes) {
        slide.addNotes(slideContent.speakerNotes);
      }

      // Add slide number
      if (slideContent.layout !== 'title') {
        slide.addText(`${slides.indexOf(slideContent) + 1}`, {
          x: 9.3,
          y: 5.2,
          w: 0.5,
          h: 0.3,
          fontSize: 12,
          color: '666666',
          align: 'right'
        });
      }
    }

    // Generate the presentation
    const pptxBuffer = await pptx.write({ outputType: 'nodebuffer' });
    return pptxBuffer as Buffer;
  }
}