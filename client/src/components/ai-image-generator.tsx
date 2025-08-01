import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { X, ImageIcon, RefreshCw, Sparkles, Lightbulb, Wand2 } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";

interface AIImageGeneratorProps {
  isOpen: boolean;
  onClose: () => void;
  contextContent?: string;
  caseStudyId?: string;
  onImageGenerated?: (imageData: string) => void;
  onImageInserted?: (imageData: string) => void;
}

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
}

const DEFAULT_OPTIONS: ImageGenerationOptions = {
  provider: 'openai',
  model: 'gpt-enhanced',
  prompt: '',
  negativePrompt: '',
  width: 1024,
  height: 1024,
  quality: 'standard',
  style: 'natural',
  aspectRatio: '1:1',
  steps: 20,
  guidanceScale: 7.5
};

export function AIImageGenerator({
  isOpen,
  onClose,
  contextContent,
  caseStudyId,
  onImageGenerated,
  onImageInserted
}: AIImageGeneratorProps) {
  const [options, setOptions] = useState<ImageGenerationOptions>(DEFAULT_OPTIONS);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedImages, setGeneratedImages] = useState<string[]>([]);
  const [promptSuggestions, setPromptSuggestions] = useState<string[]>([]);
  const [isGeneratingSuggestions, setIsGeneratingSuggestions] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const generatePromptSuggestions = async () => {
    if (!contextContent || contextContent.length < 50) return;
    
    setIsGeneratingSuggestions(true);
    try {
      // Extract meaningful content for suggestions
      let content = contextContent;
      if (content.includes('"type":"text"') || content.includes('"content":')) {
        try {
          const parsed = JSON.parse(content);
          if (Array.isArray(parsed)) {
            content = parsed
              .filter(block => block.type === 'text' && block.content)
              .map(block => block.content)
              .join(' ');
          } else if (parsed.sections) {
            content = Object.values(parsed.sections)
              .map((section: any) => section.content)
              .filter(Boolean)
              .join(' ');
          }
        } catch {}
      }

      const response = await apiRequest('/api/ai/image-prompt-suggestions', {
        method: 'POST',
        body: JSON.stringify({
          content: content.substring(0, 2000), // Limit content size
          currentPrompt: options.prompt
        }),
      });
      
      setPromptSuggestions(response.suggestions || []);
    } catch (error) {
      console.error('Failed to generate prompt suggestions:', error);
      // Add fallback suggestions based on common business themes
      setPromptSuggestions([
        "Professional business team in modern office",
        "Data visualization charts and graphs",
        "Technology innovation concept",
        "Customer success story illustration",
        "Product development process",
        "Market growth and analytics"
      ]);
    } finally {
      setIsGeneratingSuggestions(false);
    }
  };

  const generateImage = async () => {
    if (!options.prompt.trim()) return;
    
    setIsGenerating(true);
    setError(null);
    try {
      const response = await apiRequest('/api/ai/generate-image', {
        method: 'POST',
        body: JSON.stringify({
          ...options,
          contextContent,
          caseStudyId
        }),
      });
      
      if (response.images && response.images.length > 0) {
        const newImages = [...generatedImages, ...response.images];
        setGeneratedImages(newImages);
        onImageGenerated?.(response.images[0]);
      } else {
        setError('No images were generated. Please try a different prompt.');
      }
    } catch (error) {
      console.error('Failed to generate image:', error);
      setError('Failed to generate image. Please check your prompt and try again.');
    } finally {
      setIsGenerating(false);
    }
  };

  // Generate suggestions when panel opens or content changes
  useEffect(() => {
    if (isOpen) {
      generatePromptSuggestions();
    }
  }, [isOpen, contextContent]);

  if (!isOpen) return null;

  return (
    <>
      {/* Image Generator Panel */}
      <div className="fixed right-0 top-0 h-full w-96 shadow-xl z-[100] overflow-y-auto transform transition-transform duration-300 ease-in-out pointer-events-auto border-l border-gray-200 bg-[#ffffff]">
        {/* Additional solid white background overlay to prevent any bleed-through */}
        <div className="absolute inset-0 bg-white z-[-1]"></div>
        
        <div className="p-6 border-b border-gray-200 flex items-center justify-between bg-white relative z-10">
          <div className="flex items-center gap-3">
            <ImageIcon className="w-6 h-6 text-purple-600" />
            <div>
              <h2 className="text-xl font-semibold text-gray-900">AI Image Generator</h2>
              <p className="text-sm text-gray-500">Create stunning visuals</p>
            </div>
          </div>
          <Button variant="ghost" size="sm" onClick={onClose}>
            <X className="w-5 h-5" />
          </Button>
        </div>
        
        <div className="p-6 bg-white relative z-10">
          <div className="space-y-4">
            {/* AI Prompt Suggestions */}
            {promptSuggestions.length > 0 && (
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <Lightbulb className="w-4 h-4 text-purple-600" />
                  <label className="text-sm font-medium text-gray-700">
                    AI-powered suggestions
                  </label>
                  {isGeneratingSuggestions && (
                    <div className="w-3 h-3 border-2 border-purple-600 border-t-transparent rounded-full animate-spin"></div>
                  )}
                </div>
                <div className="flex flex-wrap gap-2">
                  {promptSuggestions.map((suggestion, index) => (
                    <Badge
                      key={index}
                      variant="secondary"
                      className="cursor-pointer hover:bg-purple-100 hover:text-purple-700 text-xs py-1.5 px-3 bg-purple-50 text-purple-600 transition-colors"
                      onClick={() => {
                        setOptions(prev => ({ ...prev, prompt: suggestion }));
                        setError(null);
                      }}
                    >
                      {suggestion}
                    </Badge>
                  ))}
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={generatePromptSuggestions}
                  disabled={isGeneratingSuggestions}
                  className="text-purple-600 hover:text-purple-700 p-0 h-auto text-xs"
                >
                  <Wand2 className="w-3 h-3 mr-1" />
                  {isGeneratingSuggestions ? 'Generating...' : 'Get more suggestions'}
                </Button>
              </div>
            )}

            <div>
              <label className="text-sm font-medium text-gray-700 mb-2 block">
                Image Description
              </label>
              <Textarea
                value={options.prompt}
                onChange={(e) => {
                  setOptions(prev => ({ ...prev, prompt: e.target.value }));
                  setError(null);
                }}
                placeholder="Describe the image you want to generate..."
                className="min-h-[100px]"
              />
            </div>

            {/* Error Message */}
            {error && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
                <p className="text-sm text-red-600">{error}</p>
              </div>
            )}

            <Button
              onClick={generateImage}
              disabled={isGenerating || !options.prompt.trim()}
              className="w-full bg-purple-600 hover:bg-purple-700 text-white"
              size="lg"
            >
              {isGenerating ? (
                <>
                  <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                  Generating...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 mr-2" />
                  Generate Image
                </>
              )}
            </Button>

            {generatedImages.length > 0 && (
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-gray-900">Generated Images</h3>
                <div className="grid grid-cols-1 gap-4">
                  {generatedImages.map((imageUrl, index) => (
                    <Card key={index} className="overflow-hidden">
                      <CardContent className="p-0">
                        <img 
                          src={imageUrl} 
                          alt={`Generated image ${index + 1}`}
                          className="w-full h-auto rounded-t-lg"
                        />
                        <div className="p-4 flex justify-between items-center">
                          <span className="text-sm text-gray-600">Image {index + 1}</span>
                          <div className="flex gap-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => {
                                // Call both callbacks for backwards compatibility
                                onImageGenerated?.(imageUrl);
                                onImageInserted?.(imageUrl);
                                onClose(); // Close the generator after inserting
                              }}
                            >
                              Use This
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}

export default AIImageGenerator;