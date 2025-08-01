import OpenAI from 'openai';

// the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

interface RawContent {
  type: 'text' | 'image';
  content: string;
  source?: string;
  visionExtractedText?: string;
}

interface ContentBlock {
  id: string;
  type: 'section-heading' | 'paragraph' | 'image' | 'list' | 'quote' | 'metrics';
  content: string;
  styles?: {
    fontSize?: string;
    fontWeight?: string;
    fontStyle?: string;
    textDecoration?: string;
    textAlign?: 'left' | 'center' | 'right';
    color?: string;
    backgroundColor?: string;
    fontFamily?: string;
    marginTop?: string;
    marginBottom?: string;
    listType?: 'bullet' | 'numbered';
  };
  metadata?: {
    imageUrl?: string;
    imageAlt?: string;
    listItems?: string[];
  };
}

interface StructuredSection {
  id: string;
  title: string;
  content: string;
  images: Array<{
    id: string;
    content: string;
    source: string;
    visionExtractedText?: string;
  }>;
  isUserEditable: boolean;
  isGenerated: boolean;
}

export class StructuredContentGenerator {
  private storage: any;

  constructor(storage: any) {
    this.storage = storage;
  }

  /**
   * Generate structured case study sections from raw content
   */
  async generateStructuredContent(rawContent: RawContent[], caseStudyTitle: string, caseStudyId: number): Promise<StructuredSection[]> {
    // Extract and clean text content for AI analysis
    const textBlocks = rawContent.filter(item => item.type === 'text' && item.content);
    let textContent = textBlocks.map(item => {
      let content = item.content;
      
      // Clean up any nested JSON serialization artifacts
      if (typeof content === 'string') {
        // Remove excessive JSON formatting that creates display issues
        content = content.replace(/\{"id":"text-[^"]+","type":"text","content":"([^"]+)"\}/g, '$1');
        content = content.replace(/\\n/g, '\n').replace(/\\"/g, '"');
        
        // If content still looks like JSON, try to extract text blocks
        if (content.includes('"type":"text"')) {
          try {
            const parsed = JSON.parse(content);
            if (Array.isArray(parsed)) {
              content = parsed
                .filter((block: any) => block.type === 'text')
                .map((block: any) => block.content)
                .join('\n\n');
            }
          } catch {
            // Keep original content if parsing fails
          }
        }
      }
      
      return content;
    }).join('\n\n');

    // Limit text content to prevent massive payloads
    if (textContent.length > 8000) {
      textContent = textContent.substring(0, 8000) + '...';
      console.log(`📝 Limited text content to 8000 characters for faster processing`);
    }

    // Fetch extracted images from database with size limits
    const extractedImages = await this.storage.getExtractedImagesByCaseStudy(caseStudyId);
    console.log(`📷 Found ${extractedImages.length} extracted images for structured content generation`);

    // Convert extracted images to expected format with strict size limits
    const imageContent = extractedImages.slice(0, 15).map((img: any) => { // Reduced from 30 to 15
      let imageUrl = '';
      if (img.imageData) {
        // Check image size to prevent massive payloads
        const imageSizeKB = Buffer.byteLength(img.imageData, 'utf8') / 1024;
        
        if (imageSizeKB > 500) { // Reduced from 1500KB to 500KB
          console.warn(`⚠️ Skipping large image ${img.id} (${imageSizeKB.toFixed(1)}KB) - exceeds 500KB limit`);
          imageUrl = ''; // Don't include large images in structured content
        } else {
          // Ensure proper data URL format for smaller images
          if (img.imageData.startsWith('data:')) {
            imageUrl = img.imageData;
          } else {
            const format = img.format || 'png';
            imageUrl = `data:image/${format};base64,${img.imageData}`;
          }
        }
      }
      
      return {
        id: img.id.toString(),
        content: imageUrl,
        source: img.fileName || img.source || `Image ${img.id}`,
        visionExtractedText: (img.analysis || img.description || img.visionExtractedText || 'Image analysis not available').substring(0, 200) // Reduced from 300 to 200
      };
    }).filter(img => img.content); // Only include images with actual content

    console.log(`🖼️ Processed ${imageContent.length} images for structured content`);

    // Generate AI content for Challenge, Approach, and Solution sections
    const aiGeneratedSections = await this.generateAISections(textContent, caseStudyTitle);

    // Create structured sections with intelligent image assignment
    const sections: StructuredSection[] = [
      {
        id: 'challenge',
        title: 'Challenge',
        content: aiGeneratedSections.challenge,
        images: this.selectRelevantImages(imageContent, 'challenge', aiGeneratedSections.challenge),
        isUserEditable: false,
        isGenerated: true
      },
      {
        id: 'approach',
        title: 'Approach',
        content: aiGeneratedSections.approach,
        images: this.selectRelevantImages(imageContent, 'approach', aiGeneratedSections.approach),
        isUserEditable: false,
        isGenerated: true
      },
      {
        id: 'solution',
        title: 'Solution',
        content: aiGeneratedSections.solution,
        images: this.selectRelevantImages(imageContent, 'solution', aiGeneratedSections.solution),
        isUserEditable: false,
        isGenerated: true
      },
      {
        id: 'results',
        title: 'Results/Impact',
        content: '',
        images: this.selectRelevantImages(imageContent, 'results', ''),
        isUserEditable: true,
        isGenerated: false
      },
      {
        id: 'learnings',
        title: 'Key Learnings',
        content: '',
        images: this.selectRelevantImages(imageContent, 'learnings', ''),
        isUserEditable: true,
        isGenerated: false
      }
    ];

    return sections;
  }

  /**
   * Generate AI content for Challenge, Approach, and Solution sections
   */
  private async generateAISections(textContent: string, caseStudyTitle: string): Promise<{
    challenge: string;
    approach: string;
    solution: string;
  }> {
    try {
      const prompt = `Based on the following raw content from "${caseStudyTitle}", generate three structured sections for a professional case study:

Raw Content:
${textContent.slice(0, 8000)} ${textContent.length > 8000 ? '...' : ''}

Please generate:

1. **Challenge**: Identify and articulate the main problem, challenge, or opportunity. Focus on the business context, pain points, and what needed to be addressed. (2-3 paragraphs)

2. **Approach**: Describe the methodology, strategy, or approach taken to address the challenge. Include planning, research, or strategic decisions made. (2-3 paragraphs)

3. **Solution**: Detail the actual solution, implementation, or outcome that was delivered. Focus on what was built, created, or accomplished. (2-3 paragraphs)

Format your response as JSON with keys: "challenge", "approach", "solution". Each section should be professional, engaging, and based on the content provided.`;

      const response = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: [{ role: "user", content: prompt }],
        response_format: { type: "json_object" },
        max_tokens: 2000
      });

      const result = JSON.parse(response.choices[0].message.content || '{}');
      
      return {
        challenge: result.challenge || 'No challenge content could be generated from the provided material.',
        approach: result.approach || 'No approach content could be generated from the provided material.',
        solution: result.solution || 'No solution content could be generated from the provided material.'
      };
    } catch (error) {
      console.error('Error generating AI sections:', error);
      return {
        challenge: 'Unable to generate challenge section. Please add content manually.',
        approach: 'Unable to generate approach section. Please add content manually.',
        solution: 'Unable to generate solution section. Please add content manually.'
      };
    }
  }

  /**
   * Intelligently select 1-2 relevant images for each section
   */
  private selectRelevantImages(
    allImages: Array<{
      id: string;
      content: string;
      source: string;
      visionExtractedText: string;
    }>,
    sectionType: string,
    sectionContent: string
  ): Array<{
    id: string;
    content: string;
    source: string;
    visionExtractedText?: string;
  }> {
    if (allImages.length === 0) return [];

    // Ensure sectionContent is a string
    const contentText = typeof sectionContent === 'string' ? sectionContent : String(sectionContent || '');

    // Keywords for each section type
    const sectionKeywords = {
      challenge: ['problem', 'issue', 'challenge', 'before', 'current', 'existing', 'pain', 'difficulty'],
      approach: ['strategy', 'plan', 'method', 'process', 'workflow', 'framework', 'approach', 'design'],
      solution: ['solution', 'result', 'implementation', 'system', 'product', 'final', 'completed', 'new'],
      results: ['results', 'impact', 'outcome', 'performance', 'metrics', 'success', 'improvement', 'data'],
      learnings: ['learning', 'insight', 'lesson', 'recommendation', 'future', 'next', 'takeaway']
    };

    const keywords = sectionKeywords[sectionType as keyof typeof sectionKeywords] || [];

    // Optimize: Limit to first 10 images for faster processing
    const limitedImages = allImages.slice(0, 10);

    // Score images based on relevance
    const scoredImages = limitedImages.map(image => {
      let score = 0;
      const searchText = `${image.visionExtractedText} ${image.source}`.toLowerCase();
      
      // Check for section-specific keywords
      keywords.forEach(keyword => {
        if (searchText.includes(keyword)) {
          score += 3;
        }
      });

      // Check for general relevance in section content
      if (contentText) {
        const contentWords = contentText.toLowerCase().split(/\s+/);
        const imageWords = searchText.split(/\s+/);
        
        // Count common words
        const commonWords = contentWords.filter(word => 
          word.length > 3 && imageWords.includes(word)
        );
        score += commonWords.length;
      }

      // Prefer images with meaningful vision analysis
      if (image.visionExtractedText && image.visionExtractedText.length > 50) {
        score += 2;
      }

      return { ...image, score };
    });

    // Sort by score and return top 2-3 images per section for faster processing
    const selectedImages = scoredImages
      .sort((a, b) => b.score - a.score)
      .slice(0, 3) // Reduced from 12 to 3 for faster processing
      .map(({ score, ...image }) => image);

    // If no highly relevant images found, distribute images evenly across sections
    if (selectedImages.length === 0 && limitedImages.length > 0) {
      const sectionIndex = ['challenge', 'approach', 'solution', 'results', 'learnings'].indexOf(sectionType);
      const imagesPerSection = Math.max(1, Math.floor(limitedImages.length / 5));
      const startIndex = sectionIndex * imagesPerSection;
      
      return limitedImages.slice(startIndex, startIndex + Math.min(3, imagesPerSection)); // Reduced to 3
    }

    // Even with scored images, ensure we distribute images if we have many
    if (selectedImages.length === 0 && limitedImages.length >= 5) {
      const sectionIndex = ['challenge', 'approach', 'solution', 'results', 'learnings'].indexOf(sectionType);
      const startIndex = Math.floor((sectionIndex * limitedImages.length) / 5);
      const endIndex = Math.floor(((sectionIndex + 1) * limitedImages.length) / 5);
      
      return limitedImages.slice(startIndex, Math.min(endIndex, startIndex + 3)); // Reduced to 3
    }

    return selectedImages;
  }

  /**
   * Update a specific section's content
   */
  async updateSectionContent(sectionId: string, content: string): Promise<boolean> {
    // This method currently just acknowledges the update
    // The actual persistence happens through the main case study content update
    console.log(`📝 Structured section ${sectionId} content updated: ${content.length} characters`);
    return true;
  }

  /**
   * Convert raw content into structured blocks format for the new block editor
   */
  async convertToStructuredBlocks(rawContent: RawContent[], caseStudyTitle: string, caseStudyId: number): Promise<ContentBlock[]> {
    const blocks: ContentBlock[] = [];
    
    // Extract text content and clean it
    const textBlocks = rawContent.filter(item => item.type === 'text' && item.content);
    let textContent = textBlocks.map(item => {
      let content = item.content;
      
      // Clean up any nested JSON serialization artifacts
      if (typeof content === 'string') {
        content = content.replace(/\{"id":"text-[^"]+","type":"text","content":"([^"]+)"\}/g, '$1');
        content = content.replace(/\\n/g, '\n').replace(/\\"/g, '"');
        
        if (content.includes('"type":"text"')) {
          try {
            const parsed = JSON.parse(content);
            if (Array.isArray(parsed)) {
              content = parsed
                .filter((block: any) => block.type === 'text')
                .map((block: any) => block.content)
                .join('\n\n');
            }
          } catch {
            // Keep original content if parsing fails
          }
        }
      }
      
      return content;
    }).join('\n\n');

    // Fetch extracted images
    const extractedImages = await this.storage.getExtractedImagesByCaseStudy(caseStudyId);
    console.log(`📷 Found ${extractedImages.length} extracted images for block conversion`);

    // Use AI to structure the content into proper blocks
    try {
      const prompt = `Convert the following case study content into structured blocks. Create a logical flow with:

1. Section headings (use 'section-heading' type) for major topics like "Challenge", "Approach", "Solution", "Results"
2. Paragraphs (use 'paragraph' type) for detailed explanations
3. Lists (use 'list' type) for bullet points or numbered items
4. Strategic image placements (use 'image' type) where visuals would enhance the content

Content to structure:
${textContent.substring(0, 6000)}

Return a JSON array of ContentBlock objects with this exact structure:
[
  {
    "id": "block-timestamp-random",
    "type": "section-heading|paragraph|list|image",
    "content": "The text content",
    "styles": {
      "fontFamily": "Inter",
      "color": "#111827 for headings, #374151 for paragraphs",
      "fontSize": "1.25rem for headings, 1rem for paragraphs",
      "fontWeight": "bold for headings, normal for paragraphs",
      "marginTop": "2.5rem for headings, 0.75rem for paragraphs",
      "marginBottom": "1rem for headings, 0.75rem for paragraphs"
    },
    "metadata": {
      "imageUrl": "data:image/... for image blocks",
      "imageAlt": "Description for image blocks"
    }
  }
]

For image blocks, use placeholder content and we'll populate with actual images later.`;

      const response = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: [
          {
            role: "system",
            content: "You are a content structuring expert. Convert raw case study content into well-organized, structured blocks with proper typography and spacing."
          },
          {
            role: "user",
            content: prompt
          }
        ],
        max_tokens: 4000,
        temperature: 0.3
      });

      const aiResponse = response.choices[0]?.message?.content;
      if (aiResponse) {
        try {
          // Extract JSON from the response
          const jsonMatch = aiResponse.match(/\[[\s\S]*\]/);
          if (jsonMatch) {
            const parsedBlocks = JSON.parse(jsonMatch[0]);
            
            // Process and validate blocks
            parsedBlocks.forEach((block: any, index: number) => {
              const validBlock: ContentBlock = {
                id: block.id || `block-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
                type: block.type || 'paragraph',
                content: block.content || '',
                styles: {
                  fontFamily: block.styles?.fontFamily || 'Inter',
                  color: block.styles?.color || (block.type === 'section-heading' ? '#111827' : '#374151'),
                  fontSize: block.styles?.fontSize || (block.type === 'section-heading' ? '1.25rem' : '1rem'),
                  fontWeight: block.styles?.fontWeight || (block.type === 'section-heading' ? 'bold' : 'normal'),
                  marginTop: block.styles?.marginTop || (block.type === 'section-heading' ? '2.5rem' : '0.75rem'),
                  marginBottom: block.styles?.marginBottom || (block.type === 'section-heading' ? '1rem' : '0.75rem')
                },
                metadata: block.metadata || {}
              };
              
              blocks.push(validBlock);
            });
          }
        } catch (parseError) {
          console.error('Failed to parse AI response:', parseError);
        }
      }
    } catch (aiError) {
      console.error('AI structuring failed, falling back to manual parsing:', aiError);
    }

    // Fallback: If AI structuring failed, create basic blocks manually
    if (blocks.length === 0) {
      console.log('🔄 Using fallback manual block creation');
      
      // Split content into paragraphs
      const paragraphs = textContent.split(/\n\s*\n/).filter(p => p.trim().length > 20);
      
      // Create a heading block
      if (caseStudyTitle) {
        blocks.push({
          id: `block-${Date.now()}-heading`,
          type: 'section-heading',
          content: caseStudyTitle,
          styles: {
            fontFamily: 'Inter',
            color: '#111827',
            fontSize: '1.25rem',
            fontWeight: 'bold',
            marginTop: '2.5rem',
            marginBottom: '1rem'
          }
        });
      }
      
      // Create paragraph blocks
      paragraphs.forEach((paragraph, index) => {
        blocks.push({
          id: `block-${Date.now()}-${index}`,
          type: 'paragraph',
          content: paragraph.trim(),
          styles: {
            fontFamily: 'Inter',
            color: '#374151',
            fontSize: '1rem',
            fontWeight: 'normal',
            marginTop: '0.75rem',
            marginBottom: '0.75rem'
          }
        });
      });
    }

    // Add image blocks strategically
    const imageBlocks = this.createImageBlocks(extractedImages);
    blocks.push(...imageBlocks);

    console.log(`✅ Created ${blocks.length} structured blocks (${blocks.filter(b => b.type === 'section-heading').length} headings, ${blocks.filter(b => b.type === 'paragraph').length} paragraphs, ${blocks.filter(b => b.type === 'image').length} images)`);
    
    return blocks;
  }

  /**
   * Create image blocks from extracted images
   */
  private createImageBlocks(extractedImages: any[]): ContentBlock[] {
    const imageBlocks: ContentBlock[] = [];
    
    // Take up to 3 images and place them strategically
    const selectedImages = extractedImages.slice(0, 3);
    
    selectedImages.forEach((image, index) => {
      let imageUrl = '';
      if (image.imageData) {
        const imageSizeKB = Buffer.byteLength(image.imageData, 'utf8') / 1024;
        
        if (imageSizeKB <= 500) { // Only include reasonably sized images
          if (image.imageData.startsWith('data:')) {
            imageUrl = image.imageData;
          } else {
            const format = image.format || 'png';
            imageUrl = `data:image/${format};base64,${image.imageData}`;
          }
        }
      }
      
      if (imageUrl) {
        imageBlocks.push({
          id: `block-${Date.now()}-image-${index}`,
          type: 'image',
          content: '',
          styles: {
            fontFamily: 'Inter',
            marginTop: '1.5rem',
            marginBottom: '1.5rem'
          },
          metadata: {
            imageUrl: imageUrl,
            imageAlt: image.description || image.fileName || 'Case study image'
          }
        });
      }
    });
    
    return imageBlocks;
  }
}