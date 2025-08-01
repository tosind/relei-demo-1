import type { Express } from "express";
import { storage } from "../storage";
import { StructuredContentGenerator } from "../structured-content-generator";
import OpenAI from 'openai';

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

// Request deduplication cache

const pendingRequests = new Map<string, Promise<any>>();

export function registerStructuredContentRoutes(app: Express) {
  const structuredGenerator = new StructuredContentGenerator(storage);

  // Generate structured content from uploaded files
  app.post('/api/case-studies/:id/generate-structured-content', async (req, res) => {
    try {
      const caseStudyId = parseInt(req.params.id);
      
      if (!caseStudyId) {
        return res.status(400).json({ message: "Invalid case study ID" });
      }

      console.log(`🤖 Starting structured content generation for case study ${caseStudyId}`);

      // Check if there's already a pending request for this case study
      const requestKey = `generate-structured-${caseStudyId}`;
      if (pendingRequests.has(requestKey)) {
        console.log(`⏳ Request already in progress for case study ${caseStudyId}, waiting...`);
        const result = await pendingRequests.get(requestKey);
        return res.json(result);
      }

      // Create new request promise
      const requestPromise = generateStructuredContentForCaseStudy(caseStudyId);
      pendingRequests.set(requestKey, requestPromise);

      try {
        const result = await requestPromise;
        res.json(result);
      } finally {
        // Clean up the pending request
        pendingRequests.delete(requestKey);
      }
    } catch (error: any) {
      console.error('❌ Error generating structured content:', error);
      res.status(500).json({ 
        message: "Failed to generate structured content",
        error: error.message 
      });
    }
  });

  // Regenerate structured content from existing case study data
  app.post('/api/ai/generate-structured-content', async (req, res) => {
    try {
      const { title, content, company, industry } = req.body;
      
      if (!title || !content) {
        return res.status(400).json({ message: "Title and content are required" });
      }

      console.log(`🔄 Regenerating structured content for: "${title}"`);

      // Generate new structured content using AI
      const sections = await regenerateStructuredContent(title, content, company, industry);
      
      res.json({ sections });
    } catch (error: any) {
      console.error('❌ Error regenerating structured content:', error);
      res.status(500).json({ 
        message: "Failed to regenerate structured content",
        error: error.message 
      });
    }
  });

  // Regenerate slide content for existing slides
  app.post('/api/ai/regenerate-slide-content', async (req, res) => {
    try {
      const { caseStudyTitle, caseStudyContent, company, industry, slides } = req.body;
      
      if (!caseStudyTitle || !caseStudyContent || !slides) {
        return res.status(400).json({ message: "Case study title, content, and slides are required" });
      }

      console.log(`🔄 Regenerating slide content for: "${caseStudyTitle}" with ${slides.length} slides`);

      // Generate new slide content using AI
      const regeneratedSlides = await regenerateSlideContent(caseStudyTitle, caseStudyContent, company, industry, slides);
      
      res.json({ slides: regeneratedSlides });
    } catch (error: any) {
      console.error('❌ Error regenerating slide content:', error);
      res.status(500).json({ 
        message: "Failed to regenerate slide content",
        error: error.message 
      });
    }
  });

  // Convert structured case study content to slide format
  app.post('/api/case-studies/:id/convert-to-slides', async (req, res) => {
    try {
      const caseStudyId = parseInt(req.params.id);
      
      if (!caseStudyId) {
        return res.status(400).json({ message: "Invalid case study ID" });
      }

      console.log(`🔄 Converting case study ${caseStudyId} to slide format`);

      // Get case study data
      const caseStudy = await storage.getCaseStudy(caseStudyId);
      if (!caseStudy) {
        return res.status(404).json({ message: "Case study not found" });
      }

      // Convert structured content to slide format
      const slideContent = await convertStructuredContentToSlides(caseStudy);
      
      res.json({ 
        success: true,
        slides: slideContent,
        caseStudy: {
          id: caseStudy.id,
          title: caseStudy.title,
          company: caseStudy.company,
          industry: (caseStudy as any).industry || 'General'
        }
      });
    } catch (error: any) {
      console.error('❌ Error converting to slides:', error);
      res.status(500).json({ 
        message: "Failed to convert case study to slides",
        error: error.message 
      });
    }
  });
}

async function convertStructuredContentToSlides(caseStudy: any) {
  console.log(`📄 Converting case study "${caseStudy.title}" to slide format`);
  
  const slides: any[] = [];
  
  // Create title slide
  slides.push({
    title: caseStudy.title || 'Case Study Presentation',
    subtitle: `${caseStudy.company || 'Company'} - ${(caseStudy as any).industry || 'Industry'}`,
    body: `Professional case study presentation for ${caseStudy.company || 'the company'}`,
    images: [],
    charts: [],
    tables: [],
    lists: [],
    videos: [],
    code: undefined,
    quotes: [],
    metadata: {
      slideIndex: 0,
      totalSlides: 0,
      slidePurpose: 'introduction',
      audience: 'professional',
      presentationType: 'case-study'
    }
  });

  // Process structured sections
  const sections = caseStudy.content?.sections || [];
  console.log(`📋 Found ${sections.length} sections to convert`);
  
  sections.forEach((section: any, index: number) => {
    let content = '';
    let images: any[] = [];
    let charts: any[] = [];
    let lists: any[] = [];

    // Extract content from section
    if (section.content) {
      try {
        // Try to parse as JSON blocks first
        const blocks = JSON.parse(section.content);
        if (Array.isArray(blocks)) {
          // Extract text content
          const textBlocks = blocks.filter((block: any) => block.type === 'text');
          content = textBlocks.map((block: any) => block.content).join('\n\n');
          
          // Extract images
          const imageBlocks = blocks.filter((block: any) => block.type === 'image');
          images = imageBlocks.map((block: any) => ({
            id: `img-${index}-${block.id || Date.now()}`,
            url: block.src || block.content,
            alt: block.alt || block.caption || 'Content image',
            caption: block.caption || '',
            width: block.width,
            height: block.height,
            position: 'content' as const
          }));
          
          // Extract charts (if any)
          const chartBlocks = blocks.filter((block: any) => block.type === 'chart');
          charts = chartBlocks.map((block: any) => ({
            id: `chart-${index}-${block.id || Date.now()}`,
            type: 'bar' as const,
            data: block.data || [],
            title: block.title || '',
            description: block.description || ''
          }));
        }
      } catch {
        // Fallback: treat as plain text
        content = section.content;
      }
    }

    // Create bullet points from content
    if (content) {
      const sentences = content.split(/[.!?]+/).map(s => s.trim()).filter(s => s.length > 20);
      if (sentences.length > 0) {
        lists.push({
          id: `list-${index}`,
          type: 'bullet' as const,
          items: sentences.slice(0, 5).map(s => s.replace(/^•\s*/, '')),
          title: section.title || `Section ${index + 1}`
        });
      }
    }

    slides.push({
      title: section.title || `Section ${index + 1}`,
      subtitle: '',
      body: content || 'Content will be added here...',
      images,
      charts,
      tables: [],
      lists,
      videos: [],
      code: undefined,
      quotes: [],
      metadata: {
        slideIndex: index + 1,
        totalSlides: sections.length + 1,
        slidePurpose: 'content',
        audience: 'professional',
        presentationType: 'case-study'
      }
    });
  });

  console.log(`✅ Converted ${slides.length} slides from case study content`);
  return slides;
}

async function generateStructuredContentForCaseStudy(caseStudyId: number) {
  // Get case study and its uploaded files
  const caseStudy = await storage.getCaseStudy(caseStudyId);
  if (!caseStudy) {
    throw new Error("Case study not found");
  }
  
  console.log(`📄 Case study found: "${caseStudy.title}"`);

  // Get uploaded files for this case study
  const uploads = await storage.getAllUploadedFiles().then(allUploads => 
    allUploads.filter(upload => upload.caseStudyId === caseStudyId)
  );
  console.log(`📁 Found ${uploads.length} uploaded files for case study ${caseStudyId}`);
  
  const rawContent: any[] = [];

  // Extract text content from uploads
  for (const upload of uploads) {
    if (upload.extractedContent) {
      console.log(`📝 Processing file: ${upload.originalName} (${upload.extractedContent.length} chars)`);
      rawContent.push({
        type: 'text',
        content: upload.extractedContent,
        source: upload.originalName
      });
    }
  }

  // Get extracted images
  const images = await storage.getExtractedImagesByCaseStudy(caseStudyId);
  console.log(`🖼️ Found ${images.length} extracted images for case study ${caseStudyId}`);
  
  for (const image of images) {
    rawContent.push({
      type: 'image',
      content: image.imageData,
      source: `Image from ${(image.metadata as any)?.source || 'document'}`,
      visionExtractedText: image.analysis
    });
  }

  if (rawContent.length === 0) {
    throw new Error("No content available to generate from. Please upload documents first.");
  }

  console.log(`📊 Total content items to process: ${rawContent.length} (${rawContent.filter(item => item.type === 'text').length} text, ${rawContent.filter(item => item.type === 'image').length} images)`);

  // Generate structured sections using AI
  console.log(`🚀 Starting AI generation for structured sections...`);
  const sections = await generateStructuredSections(rawContent, caseStudy.title);
  
  console.log(`🔧 Processing sections for blocks format. Available images: ${rawContent.filter(item => item.type === 'image').length}`);

  // Convert sections to blocks format for frontend and include relevant images
  const sectionsWithBlocks = await Promise.all(sections.map(async (section: any, sectionIndex: number) => {
    const blocks = [];
    
    // Add text content block
    if (section.content) {
      blocks.push({
        id: `${section.id}-text-${Date.now()}-${sectionIndex}`,
        type: 'text',
        content: section.content,
        styles: {
          fontSize: '16px',
          textAlign: 'left',
          color: '#1f2937',
          fontFamily: 'Inter, system-ui, sans-serif'
        }
      });
    }
    
    // Add 1-2 relevant images for each section
    const availableImages = rawContent.filter(item => item.type === 'image');
    const imagesPerSection = Math.max(1, Math.floor(availableImages.length / sections.length));
    const startImageIndex = sectionIndex * imagesPerSection;
    const endImageIndex = Math.min(startImageIndex + imagesPerSection, availableImages.length);
    
    const imageBlocks = availableImages
      .slice(startImageIndex, endImageIndex)
      .map((imageItem, imageIndex) => ({
        id: `${section.id}-image-${Date.now()}-${imageIndex}`,
        type: 'image',
        content: imageItem.content,
        styles: {
          maxHeight: '300px',
          width: 'auto',
          marginTop: '1rem',
          marginBottom: '1rem'
        }
      }));
    
    console.log(`🖼️ Adding ${imageBlocks.length} images to section "${section.title}" (${section.id})`);
    
    blocks.push(...imageBlocks);
    
    console.log(`📦 Section "${section.title}" final blocks: ${blocks.length} total (${blocks.filter(b => b.type === 'text').length} text, ${blocks.filter(b => b.type === 'image').length} image)`);
    
    return {
      id: section.id,
      title: section.title,
      type: section.type,
      blocks
    };
  }));

  console.log(`✅ Generated ${sectionsWithBlocks.length} structured sections for case study ${caseStudyId}`);
  console.log(`📋 Section titles: ${sectionsWithBlocks.map((s: any) => s.title).join(', ')}`);

  // Save to database immediately
  await storage.updateCaseStudy(caseStudyId, {
    content: {
      sections: sectionsWithBlocks
    }
  });

  console.log(`💾 Saved structured content to database for case study ${caseStudyId}`);

  return { sections: sectionsWithBlocks };
}

async function generateStructuredSections(rawContent: any[], caseStudyTitle: string) {
  const prompt = `You are an expert business analyst and content strategist. Analyze the following case study content and organize it into a structured format with the following sections:

1. **Challenge** - The main problem, challenge, or opportunity that needed to be addressed
2. **Approach** - The methodology, strategy, or approach taken to solve the problem
3. **Solution** - The implemented solution and key features or components
4. **Results** - The outcomes, metrics, and impact of the solution
5. **Learnings** - Key insights, lessons learned, and recommendations for future projects

Case Study Title: ${caseStudyTitle}

Content to analyze:
${rawContent.map(item => `${item.type === 'image' ? '[IMAGE]' : item.content}`).join('\n\n')}

Please provide a JSON response with the following structure:
{
  "sections": [
    {
      "id": "challenge",
      "title": "Challenge",
      "content": "Detailed description of the challenge...",
      "type": "challenge"
    },
    {
      "id": "approach", 
      "title": "Approach",
      "content": "Detailed description of the approach...",
      "type": "approach"
    },
    {
      "id": "solution",
      "title": "Solution", 
      "content": "Detailed description of the solution...",
      "type": "solution"
    },
    {
      "id": "results",
      "title": "Results & Impact",
      "content": "Detailed description of results...",
      "type": "results"
    },
    {
      "id": "learnings",
      "title": "Key Learnings",
      "content": "Detailed description of learnings...",
      "type": "learnings"
    }
  ]
}

Focus on creating compelling, professional content that tells a complete story. Use specific details, metrics, and insights from the provided content.`;

  try {
    const completion = await openai.chat.completions.create({
      model: "gpt-4-turbo-preview",
      messages: [
        {
          role: "system",
          content: "You are an expert business analyst who creates compelling case study content. Always respond with valid JSON."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      temperature: 0.7,
      max_tokens: 4000
    });

    const response = completion.choices[0]?.message?.content;
    if (!response) {
      throw new Error("No response from OpenAI");
    }

    // Clean the response and parse JSON
    let cleanResponse = response.trim();
    
    // Remove markdown code blocks if present
    if (cleanResponse.startsWith('```json')) {
      cleanResponse = cleanResponse.replace(/^```json\s*/, '').replace(/\s*```$/, '');
    } else if (cleanResponse.startsWith('```')) {
      cleanResponse = cleanResponse.replace(/^```\s*/, '').replace(/\s*```$/, '');
    }
    
    const parsed = JSON.parse(cleanResponse);
    return parsed.sections || [];
  } catch (error) {
    console.error('Error generating structured sections:', error);
    throw new Error(`Failed to generate structured content: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

async function regenerateStructuredContent(title: string, content: string, company: string, industry: string) {
  const prompt = `You are an expert business analyst and content strategist. Regenerate the following case study content into a structured format with the following sections:

1. **Challenge** - The main problem, challenge, or opportunity that needed to be addressed
2. **Approach** - The methodology, strategy, or approach taken to solve the problem  
3. **Solution** - The implemented solution and key features or components
4. **Results** - The outcomes, metrics, and impact of the solution
5. **Learnings** - Key insights, lessons learned, and recommendations for future projects

Case Study Title: ${title}
Company: ${company}
Industry: ${industry}

Original Content:
${content}

Please provide a JSON response with the following structure (respond with ONLY the JSON, no markdown formatting or code blocks):

{
  "sections": [
    {
      "id": "challenge",
      "title": "Challenge",
      "content": "Detailed description of the challenge...",
      "type": "challenge"
    },
    {
      "id": "approach", 
      "title": "Approach",
      "content": "Detailed description of the approach...",
      "type": "approach"
    },
    {
      "id": "solution",
      "title": "Solution", 
      "content": "Detailed description of the solution...",
      "type": "solution"
    },
    {
      "id": "results",
      "title": "Results & Impact",
      "content": "Detailed description of results...",
      "type": "results"
    },
    {
      "id": "learnings",
      "title": "Key Learnings",
      "content": "Detailed description of learnings...",
      "type": "learnings"
    }
  ]
}

IMPORTANT: Respond with ONLY the JSON object above. Do not include any markdown formatting, code blocks, or additional text. Focus on creating compelling, professional content that tells a complete story.`;

  try {
    const completion = await openai.chat.completions.create({
      model: "gpt-4-turbo-preview",
      messages: [
        {
          role: "system",
          content: "You are an expert business analyst who creates compelling case study content. Always respond with valid JSON only - no markdown formatting, no code blocks, no additional text."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      temperature: 0.7,
      max_tokens: 4000
    });

    const response = completion.choices[0]?.message?.content;
    if (!response) {
      throw new Error("No response from OpenAI");
    }

    // Clean the response and parse JSON
    let cleanResponse = response.trim();
    
    // Remove markdown code blocks if present
    if (cleanResponse.startsWith('```json')) {
      cleanResponse = cleanResponse.replace(/^```json\s*/, '').replace(/\s*```$/, '');
    } else if (cleanResponse.startsWith('```')) {
      cleanResponse = cleanResponse.replace(/^```\s*/, '').replace(/\s*```$/, '');
    }
    
    console.log('🔍 Cleaned response:', cleanResponse.substring(0, 200) + '...');
    
    try {
      const parsed = JSON.parse(cleanResponse);
      return parsed.sections || [];
    } catch (parseError) {
      console.error('❌ JSON parse error:', parseError);
      console.error('🔍 Raw response:', response);
      console.error('🔍 Cleaned response:', cleanResponse);
      throw new Error(`Invalid JSON response from AI: ${parseError instanceof Error ? parseError.message : 'Unknown parse error'}`);
    }
  } catch (error) {
    console.error('Error regenerating structured content:', error);
    throw new Error(`Failed to regenerate structured content: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

async function regenerateSlideContent(caseStudyTitle: string, caseStudyContent: string, company: string, industry: string, slides: any[]) {
  const slidesInfo = slides.map((slide, index) => 
    `Slide ${index + 1}: "${slide.title}" (Layout: ${slide.layout}) - Current content: ${slide.currentContent?.substring(0, 100)}...`
  ).join('\n');

  const prompt = `You are an expert presentation designer and business analyst. Regenerate the content for each slide in this presentation to make it more compelling, professional, and impactful.

Case Study Title: ${caseStudyTitle}
Company: ${company}
Industry: ${industry}

Case Study Content:
${caseStudyContent}

Current Slides:
${slidesInfo}

Please regenerate the content for each slide, making it:
1. More compelling and professional
2. Better suited for the slide layout
3. More concise and impactful
4. Consistent with the overall story
5. Enhanced with specific details and insights

IMPORTANT: Write content as flowing paragraphs, NOT as bullet points. Use natural, narrative text that tells a story.

Please provide a JSON response with the following structure (respond with ONLY the JSON, no markdown formatting or code blocks):

{
  "slides": [
    {
      "id": "slide-id",
      "title": "Improved title",
      "content": "Improved content written as flowing paragraphs, not bullet points. This should be narrative text that tells a compelling story and works well in a presentation format.",
      "speakerNotes": "Optional speaker notes for this slide"
    }
  ]
}

IMPORTANT: Respond with ONLY the JSON object above. Do not include any markdown formatting, code blocks, or additional text.`;

  try {
    const completion = await openai.chat.completions.create({
      model: "gpt-4-turbo-preview",
      messages: [
        {
          role: "system",
          content: "You are an expert presentation designer who creates compelling slide content. Always respond with valid JSON only - no markdown formatting, no code blocks, no additional text. Write content as flowing paragraphs, not bullet points."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      temperature: 0.7,
      max_tokens: 4000
    });

    const response = completion.choices[0]?.message?.content;
    if (!response) {
      throw new Error("No response from OpenAI");
    }

    // Clean the response and parse JSON
    let cleanResponse = response.trim();
    
    // Remove markdown code blocks if present
    if (cleanResponse.startsWith('```json')) {
      cleanResponse = cleanResponse.replace(/^```json\s*/, '').replace(/\s*```$/, '');
    } else if (cleanResponse.startsWith('```')) {
      cleanResponse = cleanResponse.replace(/^```\s*/, '').replace(/\s*```$/, '');
    }
    
    console.log('🔍 Cleaned response:', cleanResponse.substring(0, 200) + '...');
    
    try {
      const parsed = JSON.parse(cleanResponse);
      return parsed.slides || [];
    } catch (parseError) {
      console.error('❌ JSON parse error:', parseError);
      console.error('🔍 Raw response:', response);
      console.error('🔍 Cleaned response:', cleanResponse);
      throw new Error(`Invalid JSON response from AI: ${parseError instanceof Error ? parseError.message : 'Unknown parse error'}`);
    }
  } catch (error) {
    console.error('Error regenerating slide content:', error);
    throw new Error(`Failed to regenerate slide content: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}