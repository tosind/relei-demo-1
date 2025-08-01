import OpenAI from "openai";

// the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

// TogetherAI configuration
const TOGETHER_API_KEY = process.env.TOGETHER_API_KEY;
const TOGETHER_BASE_URL = "https://api.together.xyz/v1";

export async function generateCaseStudySuggestions(context: {
  title: string;
  company: string;
  industry?: string;
  currentContent?: string;
  sectionType: string;
}): Promise<{ suggestions: string[] }> {
  try {
    const hasContent = context.currentContent && context.currentContent.trim().length > 0;
    
    const prompt = hasContent ? 
      `You are an expert business case study writer. Analyze the current content and provide 3 specific improvement suggestions.

Context:
- Title: ${context.title}
- Company: ${context.company}
- Industry: ${context.industry || 'Not specified'}
- Section Type: ${context.sectionType}

Current Content:
"${context.currentContent}"

Generate 3 distinct suggestions to improve this content:
1. An enhancement suggestion (make it more compelling/specific)
2. An expansion suggestion (add relevant details/context)
3. An alternative phrasing (different approach/angle)

Each suggestion should be 2-3 sentences and directly buildable from the existing content. Focus on:
- Adding specific metrics, outcomes, or data points
- Improving clarity and impact
- Industry-specific terminology
- Professional storytelling elements

Respond with JSON: { "suggestions": ["enhancement suggestion", "expansion suggestion", "alternative phrasing"] }`
    :
      `You are an expert business case study writer. Generate 3 starter content suggestions for this section.

Context:
- Title: ${context.title}
- Company: ${context.company}  
- Industry: ${context.industry || 'Not specified'}
- Section Type: ${context.sectionType}

Generate 3 distinct content starters for this "${context.sectionType}" section:
1. A compelling opening statement
2. A problem/solution focused approach  
3. A results/outcome driven angle

Each suggestion should be 2-3 sentences that would make a strong beginning for this section. Focus on:
- Industry-relevant challenges or opportunities
- Specific business context
- Professional case study language
- Engaging hooks that lead to deeper content

Respond with JSON: { "suggestions": ["opening approach 1", "opening approach 2", "opening approach 3"] }`;

    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: "You are a professional business case study writer who generates contextually relevant, actionable content suggestions based on existing content analysis."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      response_format: { type: "json_object" },
      max_tokens: 600,
      temperature: 0.7
    });

    const result = JSON.parse(response.choices[0].message.content || '{"suggestions": []}');
    return {
      suggestions: result.suggestions || []
    };
  } catch (error) {
    console.error("Failed to generate content suggestions:", error);
    throw new Error("Failed to generate suggestions");
  }
}

export async function enhanceContent(content: string, context: {
  title: string;
  company: string;
  sectionType: string;
}): Promise<{ enhancedContent: string }> {
  try {
    const prompt = `You are an expert business writer. Enhance the following case study content to be more professional, specific, and impactful while maintaining the core message.

Context:
- Title: ${context.title}
- Company: ${context.company}
- Section: ${context.sectionType}

Original content:
"${content}"

Please enhance this content to:
- Add specific metrics or outcomes where appropriate
- Use professional business language
- Make it more engaging and persuasive
- Keep it concise but comprehensive
- Maintain factual accuracy (don't add fake data)

Respond with JSON: { "enhancedContent": "enhanced version here" }`;

    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system", 
          content: "You are a professional business writer who enhances case study content while maintaining accuracy."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      response_format: { type: "json_object" },
      max_tokens: 400,
      temperature: 0.5
    });

    const result = JSON.parse(response.choices[0].message.content || '{"enhancedContent": ""}');
    return {
      enhancedContent: result.enhancedContent || content
    };
  } catch (error) {
    console.error("Failed to enhance content:", error);
    throw new Error("Failed to enhance content");
  }
}

export async function rewriteContent(content: string, options: {
  tone?: "professional" | "casual" | "technical" | "persuasive";
  focus?: "clarity" | "engagement" | "brevity" | "detail";
  context: { title: string; company: string; sectionType: string; }
}): Promise<{ rewrittenContent: string }> {
  try {
    const prompt = `You are an expert business copywriter. Rewrite the following content with these specifications:

Tone: ${options.tone || 'professional'}
Focus: ${options.focus || 'clarity'}

Context:
- Case Study: ${options.context.title}
- Company: ${options.context.company}
- Section: ${options.context.sectionType}

Original content:
"${content}"

Requirements:
- Maintain all factual information
- ${options.tone === 'professional' ? 'Use formal business language' : 
   options.tone === 'casual' ? 'Use conversational, approachable language' :
   options.tone === 'technical' ? 'Use precise, technical terminology' : 
   'Use compelling, action-oriented language'}
- ${options.focus === 'clarity' ? 'Prioritize clear, easy-to-understand explanations' :
   options.focus === 'engagement' ? 'Make it more engaging and interesting to read' :
   options.focus === 'brevity' ? 'Make it concise while retaining key points' :
   'Add more detailed explanations and context'}
- Include strong call-to-actions where appropriate

Respond with JSON: { "rewrittenContent": "improved version here" }`;

    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: "You are a professional copywriter who specializes in business case studies and marketing content."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      response_format: { type: "json_object" },
      max_tokens: 600,
      temperature: 0.6
    });

    const result = JSON.parse(response.choices[0].message.content || '{"rewrittenContent": ""}');
    return {
      rewrittenContent: result.rewrittenContent || content
    };
  } catch (error) {
    console.error("Failed to rewrite content:", error);
    throw new Error("Failed to rewrite content");
  }
}

export async function generateAISummary(context: {
  title: string;
  company: string;
  content: string;
}): Promise<string> {
  try {
    // Extract key information from the content if available
    const contentLower = context.content.toLowerCase();
    const hasChallenge = contentLower.includes('challenge') || contentLower.includes('problem');
    const hasSolution = contentLower.includes('solution') || contentLower.includes('approach');
    const hasResults = contentLower.includes('result') || contentLower.includes('impact') || contentLower.includes('outcome');
    
    const prompt = `You are creating a PROJECT SUMMARY for a business case study. This should describe the business project, not summarize document content.

Title: ${context.title}
Company: ${context.company}

${context.content.length > 100 ? `Context from document:
${context.content.substring(0, 2000)}` : 'No detailed content available yet.'}

IMPORTANT: Create a professional 2-3 sentence PROJECT SUMMARY that:
1. Describes what business project or initiative this case study is about
2. Mentions the key business challenge or opportunity addressed
3. Hints at the approach or outcome if clear from the context

If the content is unclear or seems to be about an unrelated topic (like animals, nature, etc.), create a generic business project summary using the company name and suggesting it's a transformation or strategic initiative.

Format: "[Company] undertook [type of project/initiative] to address [business challenge]. The project focused on [key approach/area] and delivered [outcome/value]."

Keep it under 300 characters and make it sound like a real business project summary.`;

    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: "You are a professional business writer creating concise project summaries for case studies. Write clear, impactful summaries that capture the essence of the project."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      max_tokens: 150,
      temperature: 0.7
    });

    const summary = response.choices[0].message.content?.trim() || 
      `${context.company} successfully completed a transformative project that delivered significant business value through innovative solutions and strategic implementation.`;
    
    return summary;
  } catch (error) {
    console.error("Failed to generate AI summary:", error);
    // Return a fallback summary
    return `${context.company} undertook a strategic initiative focused on ${context.title}. The project delivered measurable improvements through targeted solutions and effective implementation strategies.`;
  }
}

export async function generateAIPreview(context: {
  title: string;
  company: string;
  content: string;
}): Promise<string> {
  try {
    const prompt = `Create a compelling 1-2 sentence preview for this business case study. Keep it under 120 characters and focus on the main business challenge/solution.

Title: ${context.title}
Company: ${context.company}
Content: ${context.content.substring(0, 1000)}

Create a concise preview that would make someone want to read the full case study. Focus on business value and outcomes.`;

    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: "You are a professional business writer creating compelling previews for case studies. Write concise, engaging descriptions that capture the essence of the business project."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      max_tokens: 60,
      temperature: 0.7
    });

    const preview = response.choices[0].message.content?.trim() || 
      `${context.company} delivered innovative solutions addressing key business challenges with measurable impact.`;
    
    // Ensure preview is under 120 characters
    return preview.length > 120 ? preview.substring(0, 117) + '...' : preview;
  } catch (error) {
    console.error("Failed to generate AI preview:", error);
    // Return a fallback preview based on company and title
    const fallback = `${context.company} transformed operations through ${context.title.toLowerCase().replace(/[^a-z0-9\s]/g, '').trim()}.`;
    return fallback.length > 120 ? fallback.substring(0, 117) + '...' : fallback;
  }
}

export async function suggestCTAs(context: {
  title: string;
  company: string;
  industry?: string;
  sectionType: string;
}): Promise<{ ctas: string[] }> {
  try {
    const prompt = `Generate 4 compelling call-to-action suggestions for a business case study:

Context:
- Case Study: ${context.title}  
- Company: ${context.company}
- Industry: ${context.industry || 'Not specified'}
- Section: ${context.sectionType}

Generate 4 distinct CTAs that would be appropriate for this case study context:
1. A consultation/meeting CTA
2. A product/service trial CTA  
3. A resource download CTA
4. A contact/discussion CTA

Make them specific, actionable, and relevant to the context.

Respond with JSON: { "ctas": ["cta1", "cta2", "cta3", "cta4"] }`;

    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: "You are a marketing expert who creates compelling call-to-actions for business case studies."
        },
        {
          role: "user", 
          content: prompt
        }
      ],
      response_format: { type: "json_object" },
      max_tokens: 300,
      temperature: 0.7
    });

    const result = JSON.parse(response.choices[0].message.content || '{"ctas": []}');
    return {
      ctas: result.ctas || []
    };
  } catch (error) {
    console.error("Failed to generate CTAs:", error);
    throw new Error("Failed to generate CTAs");
  }
}

export async function generateSectionOutline(context: {
  title: string;
  company: string;
  industry?: string;
}): Promise<{ sections: Array<{ title: string; description: string; type: string }> }> {
  try {
    const prompt = `Generate a comprehensive case study outline for:
- Title: ${context.title}
- Company: ${context.company}
- Industry: ${context.industry || 'Not specified'}

Create 6-8 logical sections that would make a compelling business case study. Each section should have a clear purpose and flow naturally into the next.

Respond with JSON: {
  "sections": [
    {
      "title": "Section Title",
      "description": "What this section should cover",
      "type": "overview|challenge|solution|implementation|results|conclusion"
    }
  ]
}`;

    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: "You are a business case study expert who creates well-structured, logical outlines."
        },
        {
          role: "user", 
          content: prompt
        }
      ],
      response_format: { type: "json_object" },
      max_tokens: 800,
      temperature: 0.6
    });

    const result = JSON.parse(response.choices[0].message.content || '{"sections": []}');
    return {
      sections: result.sections || []
    };
  } catch (error) {
    console.error("Failed to generate section outline:", error);
    throw new Error("Failed to generate outline");
  }
}

export async function generateSlideContent(content: string, title: string): Promise<{
  slides: Array<{
    title: string;
    content: string;
    bulletPoints?: string[];
  }>;
}> {
  try {
    const prompt = `You are an expert presentation designer. Convert this case study content into a professional PowerPoint presentation structure.

Case Study Title: ${title}
Content: ${content}

Create a structured presentation with the following requirements:
1. Extract key information and organize into logical slide sections
2. Create compelling slide titles
3. Break down content into digestible bullet points
4. Focus on visual storytelling and clear messaging
5. Include an executive summary slide
6. Structure should follow: Title → Problem → Solution → Results → Next Steps

Return JSON with this structure:
{
  "slides": [
    {
      "title": "slide title",
      "content": "main content paragraph",
      "bulletPoints": ["point 1", "point 2", "point 3"]
    }
  ]
}

Aim for 6-10 slides maximum. Each slide should be focused and not overcrowded.`;

    const response = await openai.chat.completions.create({
      model: "gpt-4o", // the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
      messages: [{ role: "user", content: prompt }],
      response_format: { type: "json_object" },
    });

    const result = JSON.parse(response.choices[0].message.content || '{}');
    
    return {
      slides: result.slides || [
        {
          title: "Case Study Overview",
          content: "This case study presents our findings and approach.",
          bulletPoints: ["Key insights", "Implementation approach", "Results achieved"]
        }
      ]
    };

  } catch (error) {
    console.error('AI slide generation error:', error);
    return {
      slides: [
        {
          title: "Case Study Overview", 
          content: "This case study presents our findings and approach.",
          bulletPoints: ["Key insights", "Implementation approach", "Results achieved"]
        }
      ]
    };
  }
}

// Helper to generate content for a single section
export async function generateSectionContentAI(caseStudy, sectionId) {
  // Parse content if needed
  let content = caseStudy.content;
  if (typeof content === 'string') {
    try { content = JSON.parse(content); } catch { content = {}; }
  }
  if (!content.sections || !Array.isArray(content.sections)) {
    throw new Error('No sections found in case study content');
  }
  const section = content.sections.find(s => s.id === sectionId);
  if (!section) {
    throw new Error('Section not found');
  }
  // Compose prompt for OpenAI
  const prompt = `You are an expert business case study writer. Generate improved, professional, and detailed content for the following section of a case study. Return the result as an array of content blocks (JSON), where each block has: id, type, content, and optional styles.

Case Study Title: ${caseStudy.title}
Company: ${caseStudy.company}
Section Title: ${section.title}
Section Type: ${section.type}

Current Section Content: ${section.blocks?.map(b => b.content).join('\n\n') || ''}

Respond with JSON: { "blocks": [ { "id": "block-1", "type": "text", "content": "..." }, ... ] }`;

  const response = await openai.chat.completions.create({
    model: "gpt-4o",
    messages: [
      { role: "system", content: "You are a professional business case study writer who generates structured content blocks." },
      { role: "user", content: prompt }
    ],
    response_format: { type: "json_object" },
    max_tokens: 800,
    temperature: 0.7
  });
  const result = JSON.parse(response.choices[0].message.content || '{"blocks": []}');
  if (!result.blocks || !Array.isArray(result.blocks)) {
    throw new Error('AI did not return valid blocks');
  }
  return { blocks: result.blocks };
}

// Image Generation Functions
interface ImageGenerationOptions {
  provider: 'togetherai' | 'openai';
  model: string;
  prompt: string;
  negativePrompt: string;
  width: number;
  height: number;
  quality: 'standard' | 'hd';
  style: string;
  aspectRatio: string;
  steps: number;
  guidanceScale: number;
  contextContent?: string;
}

export async function generateImage(options: ImageGenerationOptions): Promise<{ images: string[] }> {
  try {
    switch (options.provider) {
      case 'togetherai':
        return await generateTogetherAIImage(options);
      case 'openai':
        // Use GPT-enhanced image generation by default for OpenAI
        if (options.model === 'gpt-enhanced' || options.model === 'dall-e-3') {
          return await generateOpenAIGPTImage(options);
        }
        return await generateOpenAIImage(options);
      default:
        throw new Error(`Unsupported image provider: ${options.provider}`);
    }
  } catch (error) {
    console.error('Image generation error:', error);
    throw error;
  }
}

async function generateTogetherAIImage(options: ImageGenerationOptions): Promise<{ images: string[] }> {
  if (!TOGETHER_API_KEY) {
    throw new Error("TogetherAI API key not configured");
  }

  // Enhance prompt with context and style
  const enhancedPrompt = enhancePromptWithContext(options.prompt, options.contextContent, options.style);
  
  const requestBody = {
    model: options.model,
    prompt: enhancedPrompt,
    negative_prompt: options.negativePrompt || "blurry, low quality, distorted, ugly, bad anatomy, watermark, text",
    width: options.width,
    height: options.height,
    steps: options.steps,
    guidance_scale: options.guidanceScale,
    num_images: 1,
    seed: Math.floor(Math.random() * 1000000)
  };

  const response = await fetch(`${TOGETHER_BASE_URL}/images/generations`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${TOGETHER_API_KEY}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(requestBody)
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`TogetherAI API error: ${response.status} - ${errorText}`);
  }

  const result = await response.json();
  
  if (result.data && result.data.length > 0) {
    return {
      images: result.data.map((item: any) => item.url)
    };
  }

  throw new Error("No images generated from TogetherAI");
}

async function generateOpenAIGPTImage(options: ImageGenerationOptions): Promise<{ images: string[] }> {
  // Use GPT-4o to generate detailed image prompts and descriptions
  const enhancedPrompt = enhancePromptWithContext(options.prompt, options.contextContent, options.style);
  
  // Generate a detailed image using GPT-4o's vision and creation capabilities
  const gptResponse = await openai.chat.completions.create({
    model: "gpt-4o", // the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
    messages: [
      {
        role: "system",
        content: "You are an expert image generation assistant. Create detailed, professional image descriptions that would work well for DALL-E 3 generation. Focus on business, professional, and high-quality visuals."
      },
      {
        role: "user",
        content: `Create a detailed DALL-E 3 prompt for: ${enhancedPrompt}

Make it professional, business-appropriate, and highly detailed. Include lighting, composition, style, and quality descriptors. Keep it under 400 characters for DALL-E 3 compatibility.`
      }
    ],
    max_tokens: 150,
    temperature: 0.7
  });

  const optimizedPrompt = gptResponse.choices[0]?.message?.content?.trim() || enhancedPrompt;

  // Generate the actual image using DALL-E 3
  const response = await openai.images.generate({
    model: 'dall-e-3',
    prompt: optimizedPrompt,
    n: 1,
    size: options.model === 'dall-e-3' ? 
      (options.width === 1024 && options.height === 1024) ? '1024x1024' :
      (options.width === 1792 && options.height === 1024) ? '1792x1024' :
      (options.width === 1024 && options.height === 1792) ? '1024x1792' : '1024x1024'
      : '1024x1024',
    quality: options.quality || 'standard',
    response_format: 'url'
  });

  if (response.data && response.data.length > 0) {
    return {
      images: response.data.map(item => item.url || '').filter(Boolean)
    };
  }

  throw new Error("No images generated from OpenAI GPT");
}

async function generateOpenAIImage(options: ImageGenerationOptions): Promise<{ images: string[] }> {
  // Enhance prompt with context and style
  const enhancedPrompt = enhancePromptWithContext(options.prompt, options.contextContent, options.style);
  
  const response = await openai.images.generate({
    model: options.model === 'dall-e-3' ? 'dall-e-3' : 'dall-e-2',
    prompt: enhancedPrompt,
    n: 1,
    size: options.model === 'dall-e-3' ? 
      (options.width === 1024 && options.height === 1024) ? '1024x1024' :
      (options.width === 1792 && options.height === 1024) ? '1792x1024' :
      (options.width === 1024 && options.height === 1792) ? '1024x1792' : '1024x1024'
      : '1024x1024',
    quality: options.quality,
    response_format: 'url'
  });

  if (response.data && response.data.length > 0) {
    return {
      images: response.data.map(item => item.url || '').filter(Boolean)
    };
  }

  throw new Error("No images generated from OpenAI");
}

function enhancePromptWithContext(prompt: string, contextContent?: string, style?: string): string {
  let enhancedPrompt = prompt;
  
  // Add context if available
  if (contextContent) {
    const contextSummary = contextContent.length > 200 ? 
      contextContent.substring(0, 200) + '...' : 
      contextContent;
    enhancedPrompt = `Context: ${contextSummary}\n\nImage: ${enhancedPrompt}`;
  }
  
  // Add style modifiers
  if (style) {
    const styleModifiers: { [key: string]: string } = {
      'natural': 'natural lighting, realistic, professional, clean background',
      'photographic': 'photographic style, high resolution, detailed, studio lighting',
      'artistic': 'artistic style, creative, visually appealing, clean composition',
      'cinematic': 'cinematic lighting, dramatic, movie-like, professional',
      'anime': 'anime style, Japanese animation, colorful, clean lines',
      'cartoon': 'cartoon style, illustrated, playful, clean design',
      'oil-painting': 'oil painting style, textured, artistic, professional',
      'watercolor': 'watercolor style, soft, flowing, clean paper',
      'sketch': 'sketch style, hand-drawn, artistic, clean lines',
      'digital-art': 'digital art style, modern, clean, professional'
    };
    
    if (styleModifiers[style]) {
      enhancedPrompt += `, ${styleModifiers[style]}`;
    }
  }
  
  // Add professional business context and quality improvements
  enhancedPrompt += ', professional, business context, high quality, detailed, clean background, no watermark, no text overlay, studio quality';
  
  return enhancedPrompt;
}