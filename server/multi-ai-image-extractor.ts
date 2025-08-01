import OpenAI from 'openai';
import { GoogleGenerativeAI } from '@google/generative-ai';

interface ImageAnalysisResult {
  success: boolean;
  text: string;
  confidence: number;
  model: string;
  error?: string;
}

export class MultiAIImageExtractor {
  private openai: OpenAI | null = null;
  private gemini: any = null;
  private togetherApiKey: string | null = null;
  private debugMode: boolean = true;

  constructor() {
    // Initialize OpenAI
    if (process.env.OPENAI_API_KEY) {
      this.openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
      console.log('🔍 DEBUG: OpenAI initialized successfully');
    } else {
      console.log('⚠️ DEBUG: OpenAI API key not found');
    }

    // Initialize Gemini
    if (process.env.GEMINI_API_KEY) {
      this.gemini = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
      console.log('🔍 DEBUG: Gemini initialized successfully');
    } else {
      console.log('⚠️ DEBUG: Gemini API key not found');
    }

    // Initialize Together AI
    if (process.env.TOGETHER_API_KEY) {
      this.togetherApiKey = process.env.TOGETHER_API_KEY;
      console.log('🔍 DEBUG: Together AI key found');
    } else {
      console.log('⚠️ DEBUG: Together AI API key not found');
    }
  }

  /**
   * Analyze image using multiple AI providers with fallback
   */
  async analyzeImage(base64Image: string, description: string): Promise<ImageAnalysisResult> {
    console.log(`🔍 DEBUG: Starting multi-AI analysis for: ${description}`);
    
    // Try OpenAI first (most reliable for complex content)
    if (this.openai) {
      const openaiResult = await this.analyzeWithOpenAI(base64Image, description);
      if (openaiResult.success && openaiResult.text.length > 50) {
        console.log(`✅ DEBUG: OpenAI analysis successful (${openaiResult.text.length} chars)`);
        return openaiResult;
      } else {
        console.log(`⚠️ DEBUG: OpenAI analysis insufficient or failed`);
      }
    }

    // Try Gemini second (good for general content)
    if (this.gemini) {
      const geminiResult = await this.analyzeWithGemini(base64Image, description);
      if (geminiResult.success && geminiResult.text.length > 50) {
        console.log(`✅ DEBUG: Gemini analysis successful (${geminiResult.text.length} chars)`);
        return geminiResult;
      } else {
        console.log(`⚠️ DEBUG: Gemini analysis insufficient or failed`);
      }
    }

    // Try Together AI as fallback
    if (this.togetherApiKey) {
      const togetherResult = await this.analyzeWithTogetherAI(base64Image, description);
      if (togetherResult.success) {
        console.log(`✅ DEBUG: Together AI analysis successful (${togetherResult.text.length} chars)`);
        return togetherResult;
      } else {
        console.log(`⚠️ DEBUG: Together AI analysis failed`);
      }
    }

    // Return generic result if all fail
    console.log('❌ DEBUG: All AI providers failed, returning generic result');
    return {
      success: false,
      text: `Image content from ${description}`,
      confidence: 0.1,
      model: 'none',
      error: 'All AI providers failed or unavailable'
    };
  }

  /**
   * Analyze with OpenAI Vision
   */
  private async analyzeWithOpenAI(base64Image: string, description: string): Promise<ImageAnalysisResult> {
    try {
      if (!this.openai) throw new Error('OpenAI not initialized');

      const response = await this.openai.chat.completions.create({
        model: "gpt-4o",
        messages: [
          {
            role: "user",
            content: [
              {
                type: "text",
                text: "Extract all text, data, charts, and meaningful content from this image. Be comprehensive and detailed."
              },
              {
                type: "image_url",
                image_url: {
                  url: `data:image/png;base64,${base64Image}`
                }
              }
            ]
          }
        ],
        max_tokens: 1000
      });

      const text = response.choices[0]?.message?.content || '';
      return {
        success: true,
        text,
        confidence: 0.95,
        model: 'openai-gpt-4o'
      };
    } catch (error) {
      console.error('OpenAI Vision error:', error);
      return {
        success: false,
        text: '',
        confidence: 0,
        model: 'openai-gpt-4o',
        error: error.message
      };
    }
  }

  /**
   * Analyze with Gemini Vision
   */
  private async analyzeWithGemini(base64Image: string, description: string): Promise<ImageAnalysisResult> {
    try {
      if (!this.gemini) throw new Error('Gemini not initialized');

      const model = this.gemini.getGenerativeModel({ model: "gemini-2.5-flash" });
      
      const response = await model.generateContent([
        {
          inlineData: {
            data: base64Image,
            mimeType: "image/png"
          }
        },
        `Extract all text, data, charts, and meaningful content from this image. Be comprehensive and detailed.`
      ]);

      const result = response.response;
      const text = result.text() || '';
      return {
        success: true,
        text,
        confidence: 0.9,
        model: 'gemini-2.5-flash'
      };
    } catch (error) {
      console.error('Gemini Vision error:', error);
      return {
        success: false,
        text: '',
        confidence: 0,
        model: 'gemini-2.5-flash',
        error: error.message
      };
    }
  }

  /**
   * Analyze with Together AI
   */
  private async analyzeWithTogetherAI(base64Image: string, description: string): Promise<ImageAnalysisResult> {
    try {
      if (!this.togetherApiKey) throw new Error('Together AI not initialized');

      const response = await fetch('https://api.together.xyz/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.togetherApiKey}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          model: "meta-llama/Llama-3.2-90B-Vision-Instruct-Turbo",
          messages: [
            {
              role: "user",
              content: [
                {
                  type: "text",
                  text: "Extract all text, data, charts, and meaningful content from this image. Be comprehensive and detailed."
                },
                {
                  type: "image_url",
                  image_url: {
                    url: `data:image/png;base64,${base64Image}`
                  }
                }
              ]
            }
          ],
          max_tokens: 1000
        })
      });

      const data = await response.json();
      const text = data.choices?.[0]?.message?.content || '';
      
      return {
        success: true,
        text,
        confidence: 0.85,
        model: 'llama-vision-90b'
      };
    } catch (error) {
      console.error('Together AI error:', error);
      return {
        success: false,
        text: '',
        confidence: 0,
        model: 'llama-vision-90b',
        error: error.message
      };
    }
  }

  /**
   * Batch analyze multiple images efficiently
   */
  async batchAnalyzeImages(images: Array<{base64: string, description: string}>): Promise<ImageAnalysisResult[]> {
    console.log(`🔍 DEBUG: Batch analyzing ${images.length} images`);
    
    // Process in parallel with rate limiting
    const batchSize = 3;
    const results: ImageAnalysisResult[] = [];
    
    for (let i = 0; i < images.length; i += batchSize) {
      const batch = images.slice(i, i + batchSize);
      const batchPromises = batch.map(img => this.analyzeImage(img.base64, img.description));
      const batchResults = await Promise.all(batchPromises);
      results.push(...batchResults);
      
      // Add delay between batches to avoid rate limits
      if (i + batchSize < images.length) {
        await new Promise(resolve => setTimeout(resolve, 1000));
      }
    }
    
    return results;
  }
}