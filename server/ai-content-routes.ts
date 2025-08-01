import OpenAI from "openai";
import { Router } from "express";
import { generateImage } from "./ai";

const router = Router();
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

// Dynamic suggestions based on case study content
router.post("/dynamic-suggestions", async (req, res) => {
  try {
    const { content, section, caseStudyId, userNotes } = req.body;
    
    // Analyze content to generate contextual suggestions
    const contentLength = content ? content.length : 0;
    const hasContent = contentLength > 50;
    
    let suggestions = [];
    
    if (hasContent) {
      // Generate AI-powered suggestions based on existing content
      const prompt = `Analyze this case study content and generate 3-4 short, actionable improvement suggestions as clickable tags.

Content: ${content.substring(0, 2000)}${content.length > 2000 ? '...' : ''}
Section: ${section}
${userNotes ? `User Notes: ${userNotes}` : ''}

Generate suggestions that are:
1. Specific to the content (not generic)
2. Actionable improvements
3. 3-6 words each
4. Professional case study language

Examples: "Add metrics data", "Include timeline details", "Expand impact section", "Add stakeholder quotes"

Respond with JSON: { "suggestions": ["suggestion1", "suggestion2", "suggestion3", "suggestion4"] }`;

      const response = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: [
          {
            role: "system", 
            content: "You are a case study expert who generates specific, actionable content suggestions based on existing text analysis."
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

      const result = JSON.parse(response.choices[0].message.content || '{"suggestions": []}');
      suggestions = result.suggestions || [];
    } else {
      // Generate starter suggestions for empty content
      const starterPrompt = `Generate 4 starter content suggestions for a case study "${section}" section.

Each suggestion should be:
1. A content starter phrase (3-6 words)
2. Appropriate for business case studies
3. Section-specific

Examples: "Define core challenge", "Outline approach strategy", "Detail implementation steps", "Measure success metrics"

Respond with JSON: { "suggestions": ["starter1", "starter2", "starter3", "starter4"] }`;

      const response = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: [
          {
            role: "user",
            content: starterPrompt
          }
        ],
        response_format: { type: "json_object" },
        max_tokens: 200,
        temperature: 0.8
      });

      const result = JSON.parse(response.choices[0].message.content || '{"suggestions": []}');
      suggestions = result.suggestions || [];
    }

    // Fallback suggestions if AI fails
    if (suggestions.length === 0) {
      suggestions = hasContent 
        ? ["Add specific metrics", "Include timeline", "Expand details", "Add outcomes"]
        : ["Define the challenge", "Outline approach", "Detail solution", "Measure impact"];
    }

    res.json({ suggestions });
  } catch (error) {
    console.error("AI dynamic suggestions error:", error);
    
    // Fallback suggestions based on content analysis
    const content = req.body.content || "";
    const fallbackSuggestions = [];
    
    if (content.toLowerCase().includes('product')) {
      fallbackSuggestions.push("Add user feedback", "Include adoption metrics");
    }
    if (content.toLowerCase().includes('team')) {
      fallbackSuggestions.push("Detail team structure", "Add collaboration tools");
    }
    if (content.toLowerCase().includes('process')) {
      fallbackSuggestions.push("Define methodology", "Include timeline");
    }
    
    if (fallbackSuggestions.length === 0) {
      fallbackSuggestions.push("Add key metrics", "Include stakeholders", "Detail outcomes", "Expand context");
    }
    
    res.json({ suggestions: fallbackSuggestions });
  }
});

// Enhanced content improvement
router.post("/enhance-content", async (req, res) => {
  try {
    const { content, tone, audience, section } = req.body;
    
    const prompt = `Enhance this ${section} section content for a case study. 
    
Target audience: ${audience}
Desired tone: ${tone}
Current content: ${content}

Please improve the content by:
1. Enhancing clarity and professional language
2. Adding structure and flow
3. Including relevant details and insights
4. Maintaining factual accuracy
5. Optimizing for the target audience

Return only the enhanced content in HTML format.`;

    const response = await openai.chat.completions.create({
      model: "gpt-4o", // the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
      messages: [{ role: "user", content: prompt }],
      max_tokens: 1000,
      temperature: 0.7,
    });

    res.json({
      content: response.choices[0].message.content?.trim() || "No enhancement generated",
    });
  } catch (error) {
    console.error("AI enhance content error:", error);
    res.status(500).json({ error: "Failed to enhance content" });
  }
});

// Generate content ideas and suggestions
router.post("/generate-ideas", async (req, res) => {
  try {
    const { section, tone, audience, customPrompt } = req.body;
    
    const prompt = `Generate content ideas and suggestions for a case study ${section} section.
    
Target audience: ${audience}
Desired tone: ${tone}
${customPrompt ? `Additional instructions: ${customPrompt}` : ''}

Please provide:
1. 3-5 key points to cover
2. Relevant examples or case studies
3. Data points or metrics to include
4. Questions to address
5. Best practices to mention

Format as structured HTML with clear headings and bullet points.`;

    const response = await openai.chat.completions.create({
      model: "gpt-4o", // the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
      messages: [{ role: "user", content: prompt }],
      max_tokens: 800,
      temperature: 0.8,
    });

    res.json({
      suggestions: response.choices[0].message.content?.trim() || "No ideas generated",
    });
  } catch (error) {
    console.error("AI generate ideas error:", error);
    res.status(500).json({ error: "Failed to generate ideas" });
  }
});

// Rewrite content for different tone
router.post("/rewrite-tone", async (req, res) => {
  try {
    const { content, tone, audience, section } = req.body;
    
    const prompt = `Rewrite this ${section} content to match the specified tone and audience.
    
Current content: ${content}
Target tone: ${tone}
Target audience: ${audience}

Rewrite requirements:
- Maintain all factual information
- Adjust language complexity for the audience
- Use appropriate tone and style
- Keep the same key points but present them differently
- Ensure professional quality

Return only the rewritten content in HTML format.`;

    const response = await openai.chat.completions.create({
      model: "gpt-4o", // the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
      messages: [{ role: "user", content: prompt }],
      max_tokens: 1000,
      temperature: 0.6,
    });

    res.json({
      content: response.choices[0].message.content?.trim() || "No rewrite generated",
    });
  } catch (error) {
    console.error("AI rewrite tone error:", error);
    res.status(500).json({ error: "Failed to rewrite content" });
  }
});

// Expand section with more detail
router.post("/expand-section", async (req, res) => {
  try {
    const { content, section, audience, customPrompt } = req.body;
    
    const prompt = `Expand this ${section} content with more comprehensive detail and insights.
    
Current content: ${content}
Target audience: ${audience}
${customPrompt ? `Focus areas: ${customPrompt}` : ''}

Expansion guidelines:
- Add relevant details and examples
- Include supporting evidence or data
- Provide context and background
- Add actionable insights
- Maintain logical flow and structure
- Use professional case study language

Return the expanded content in HTML format with proper headings and structure.`;

    const response = await openai.chat.completions.create({
      model: "gpt-4o", // the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
      messages: [{ role: "user", content: prompt }],
      max_tokens: 1200,
      temperature: 0.7,
    });

    res.json({
      content: response.choices[0].message.content?.trim() || "No expansion generated",
    });
  } catch (error) {
    console.error("AI expand section error:", error);
    res.status(500).json({ error: "Failed to expand content" });
  }
});

// Generate strategic insights
router.post("/strategic-insights", async (req, res) => {
  try {
    const { content, section, audience } = req.body;
    
    const prompt = `Analyze this ${section} content and generate strategic business insights.
    
Content: ${content}
Audience: ${audience}

Please provide:
1. Key strategic implications
2. Business impact analysis
3. Lessons learned
4. Recommendations for future initiatives
5. Industry best practices
6. Risk considerations

Format as structured HTML with clear sections and actionable insights.`;

    const response = await openai.chat.completions.create({
      model: "gpt-4o", // the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
      messages: [{ role: "user", content: prompt }],
      max_tokens: 1000,
      temperature: 0.6,
    });

    res.json({
      content: response.choices[0].message.content?.trim() || "No insights generated",
    });
  } catch (error) {
    console.error("AI strategic insights error:", error);
    res.status(500).json({ error: "Failed to generate insights" });
  }
});

// Adapt content for specific audience
router.post("/audience-adaptation", async (req, res) => {
  try {
    const { content, audience, section, customPrompt } = req.body;
    
    const prompt = `Adapt this ${section} content specifically for ${audience}.
    
Current content: ${content}
${customPrompt ? `Additional requirements: ${customPrompt}` : ''}

Adaptation guidelines for ${audience}:
- Use appropriate technical level and terminology
- Focus on relevant concerns and interests
- Highlight benefits and implications important to this audience
- Adjust examples and analogies
- Optimize message framing and emphasis

Return the adapted content in HTML format.`;

    const response = await openai.chat.completions.create({
      model: "gpt-4o", // the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
      messages: [{ role: "user", content: prompt }],
      max_tokens: 1000,
      temperature: 0.7,
    });

    res.json({
      content: response.choices[0].message.content?.trim() || "No adaptation generated",
    });
  } catch (error) {
    console.error("AI audience adaptation error:", error);
    res.status(500).json({ error: "Failed to adapt content" });
  }
});

// AI Image Prompt Suggestions
router.post("/image-prompt-suggestions", async (req, res) => {
  try {
    const { content, currentPrompt } = req.body;

    const prompt = `Based on this case study content, generate 6 creative and specific image prompts that would enhance the story and message. Focus on professional, business-appropriate visuals:

Content: "${content?.substring(0, 1500) || 'business case study'}"
Current prompt: "${currentPrompt || 'none'}"

Generate 6 diverse image prompts that could include:
- Professional team scenarios
- Data visualization concepts
- Product or service illustrations
- Process diagrams or workflows
- Customer interaction scenes
- Technology or innovation themes

Respond with a JSON array of exactly 6 concise, specific prompts (each 8-15 words):`;

    const response = await openai.chat.completions.create({
      model: "gpt-4o", // the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
      messages: [{ role: "user", content: prompt }],
      response_format: { type: "json_object" },
      max_tokens: 500,
      temperature: 0.8,
    });

    let suggestions = [];
    try {
      const parsed = JSON.parse(response.choices[0].message.content || '{}');
      suggestions = parsed.suggestions || parsed.prompts || [];
    } catch {
      // Fallback suggestions
      suggestions = [
        "Professional business team collaborating in modern office",
        "Data analytics dashboard with colorful charts and graphs",
        "Innovation technology concept with digital elements",
        "Customer success meeting with happy stakeholders",
        "Product development process illustration",
        "Market growth visualization with upward trends"
      ];
    }

    res.json({ suggestions });
  } catch (error) {
    console.error("AI image prompt suggestions error:", error);
    // Return fallback suggestions on error
    res.json({
      suggestions: [
        "Professional business team in modern workspace",
        "Data visualization with charts and metrics",
        "Technology innovation concept art",
        "Customer success story illustration",
        "Product development workflow diagram",
        "Market analysis and growth charts"
      ]
    });
  }
});

// AI Image Generation
router.post("/generate-image", async (req, res) => {
  try {
    const {
      provider,
      model,
      prompt,
      negativePrompt,
      width,
      height,
      quality,
      style,
      aspectRatio,
      steps,
      guidanceScale,
      contextContent,
      caseStudyId
    } = req.body;

    console.log('🎨 Generating image with options:', {
      provider,
      model,
      prompt: prompt.substring(0, 100) + '...',
      width,
      height,
      style,
      caseStudyId
    });

    const result = await generateImage({
      provider,
      model,
      prompt,
      negativePrompt,
      width,
      height,
      quality,
      style,
      aspectRatio,
      steps,
      guidanceScale,
      contextContent
    });

    console.log('✅ Image generation successful:', {
      imageCount: result.images.length,
      firstImageUrl: result.images[0]?.substring(0, 50) + '...'
    });

    // Save generated images to database if caseStudyId provided
    if (caseStudyId && result.images.length > 0) {
      try {
        const { storage } = await import('./storage');
        
        for (const imageUrl of result.images) {
          // Convert URL to base64 for storage
          const response = await fetch(imageUrl);
          const buffer = await response.arrayBuffer();
          const base64 = Buffer.from(buffer).toString('base64');
          const mimeType = response.headers.get('content-type') || 'image/png';
          const imageData = `data:${mimeType};base64,${base64}`;

          // Save to extracted_images table
          await storage.createExtractedImage({
            fileId: null, // Generated images don't have a file source
            caseStudyId: parseInt(caseStudyId),
            imageData,
            format: 'png',
            pageNumber: null,
            analysis: `AI-generated image: ${prompt.substring(0, 100)}`,
            tags: ['ai-generated', 'openai', provider],
            category: 'ai-generated',
            isUseful: 'true',
            businessRelevance: 'Generated for case study enhancement',
            metadata: {
              extractionMethod: 'ai-generated',
              source: 'openai-dalle',
              originalPrompt: prompt,
              model: model,
              provider: provider
            }
          });
        }
        
        console.log('💾 Saved generated images to database for case study:', caseStudyId);
      } catch (saveError) {
        console.error('Failed to save generated images to database:', saveError);
        // Don't fail the entire request if database save fails
      }
    }

    res.json(result);
  } catch (error) {
    console.error("AI image generation error:", error);
    res.status(500).json({ 
      error: "Failed to generate image",
      details: error instanceof Error ? error.message : "Unknown error"
    });
  }
});

export default router;