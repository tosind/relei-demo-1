import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { X, Sparkles, Info, Wrench, ImageIcon, Lightbulb } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import AIImageGenerator from "./ai-image-generator";

interface AIWritingAssistantProps {
  isOpen: boolean;
  onClose: () => void;
  onOpen?: () => void;
  content: string;
  currentSection: string;
  caseStudyId?: string;
  onApplySuggestion?: (suggestion: string) => void;
  onImageGeneratorOpen?: () => void;
  isImageGeneratorOpen?: boolean;
  onImageGeneratorClose?: () => void;
}

export function AIWritingAssistant({
  isOpen,
  onClose,
  onOpen,
  content,
  currentSection,
  caseStudyId,
  onApplySuggestion,
  onImageGeneratorOpen,
  isImageGeneratorOpen: externalIsImageGeneratorOpen,
  onImageGeneratorClose
}: AIWritingAssistantProps) {
  const [userNotes, setUserNotes] = useState("");
  const [dynamicSuggestions, setDynamicSuggestions] = useState<string[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isImageGeneratorOpen, setIsImageGeneratorOpen] = useState(false);
  const isImageGeneratorOpenState = externalIsImageGeneratorOpen !== undefined ? externalIsImageGeneratorOpen : isImageGeneratorOpen;

  // Dynamic suggestions that update based on content
  const generateDynamicSuggestions = async () => {
    if (!content || content.length < 50) return;
    
    setIsGenerating(true);
    try {
      // Extract meaningful content for AI analysis
      let contentForAnalysis = content;
      
      // If content appears to be JSON blocks, extract text content
      if (content.includes('"type":"text"') || content.includes('"content":')) {
        try {
          const parsed = JSON.parse(content);
          if (Array.isArray(parsed)) {
            contentForAnalysis = parsed
              .filter(block => block.type === 'text' && block.content)
              .map(block => block.content)
              .join('\n\n');
          } else if (parsed.sections) {
            contentForAnalysis = Object.values(parsed.sections)
              .map((section: any) => section.content)
              .filter(Boolean)
              .join('\n\n');
          }
        } catch {
          // Keep original content if parsing fails
        }
      }

      const response = await apiRequest('/api/ai/dynamic-suggestions', {
        method: 'POST',
        body: JSON.stringify({
          content: contentForAnalysis,
          section: currentSection,
          caseStudyId,
          userNotes
        }),
      });
      
      setDynamicSuggestions(response.suggestions || []);
    } catch (error) {
      console.error('Failed to generate dynamic suggestions:', error);
      // Fallback suggestions based on content analysis
      const fallbackSuggestions = generateFallbackSuggestions();
      setDynamicSuggestions(fallbackSuggestions);
    } finally {
      setIsGenerating(false);
    }
  };

  const generateFallbackSuggestions = () => {
    const suggestions = [];
    
    // Analyze content for common patterns
    if (content.toLowerCase().includes('product') || content.toLowerCase().includes('development')) {
      suggestions.push('🔧 0-1 product development');
    }
    if (content.toLowerCase().includes('team') || content.toLowerCase().includes('internal')) {
      suggestions.push('🏗️ Building in-house capabilities');
    }
    if (content.toLowerCase().includes('market') || content.toLowerCase().includes('fit')) {
      suggestions.push('🎯 Finding product-market fit');
    }
    if (content.toLowerCase().includes('brand') || content.toLowerCase().includes('identity')) {
      suggestions.push('🔧 Building a new brand identity');
    }
    
    // Default suggestions if none match
    if (suggestions.length === 0) {
      suggestions.push(
        '🔧 0-1 product development',
        '🏗️ Building in-house capabilities', 
        '🎯 Finding product-market fit',
        '🔧 Building a new brand identity'
      );
    }
    
    return suggestions;
  };

  // Generate suggestions when content changes or modal opens
  useEffect(() => {
    if (isOpen) {
      // Immediate suggestions for empty content, debounced for existing content
      if (!content || content.length < 50) {
        generateDynamicSuggestions();
      } else {
        const debounceTimer = setTimeout(generateDynamicSuggestions, 1500);
        return () => clearTimeout(debounceTimer);
      }
    }
  }, [content, currentSection, isOpen, userNotes]);

  const handleApply = async () => {
    if (!userNotes.trim()) return;
    
    try {
      const response = await apiRequest('/api/ai/apply-suggestions', {
        method: 'POST',
        body: JSON.stringify({
          userNotes,
          content,
          suggestions: dynamicSuggestions,
          section: currentSection,
          caseStudyId
        }),
      });
      
      onApplySuggestion?.(response.enhancedContent || userNotes);
      setUserNotes("");
    } catch (error) {
      console.error('Failed to apply suggestions:', error);
      onApplySuggestion?.(userNotes);
      setUserNotes("");
    }
  };

  return (
    <>
      {/* AI Assistant Menu Bar - always visible */}
      <div className={`fixed top-0 h-full w-12 bg-white shadow-lg z-50 flex flex-col items-center py-4 gap-3 transition-all duration-300 ease-in-out text-[#c2c4c9] ${
        isOpen ? 'right-80' : isImageGeneratorOpenState ? 'right-96' : 'right-0'
      }`}>
        {/* AI Assistant - Main Toggle */}
        <Button
          variant={isOpen ? "default" : "ghost"}
          size="sm"
          onClick={() => {
            if (isOpen) {
              onClose();
            } else {
              onOpen?.();
            }
          }}
          className={`w-8 h-8 p-0 transition-colors ${
            isOpen 
              ? "bg-purple-600 hover:bg-purple-700 text-white" 
              : "hover:bg-purple-50 hover:text-purple-600 text-gray-600"
          }`}
          title="AI Assistant"
        >
          <Sparkles className="w-4 h-4" />
        </Button>

        {/* Enhance Content */}
        <Button
          variant="ghost"
          size="sm"
          className="w-8 h-8 p-0 hover:bg-purple-50 hover:text-purple-600 text-gray-600"
          title="Enhance Content"
        >
          <Wrench className="w-4 h-4" />
        </Button>

        {/* AI Image Generator */}
        <Button
          variant="ghost"
          size="sm"
          onClick={() => {
            // Close AI Assistant when opening Image Generator
            onClose();
            if (externalIsImageGeneratorOpen !== undefined) {
              onImageGeneratorOpen?.();
            } else {
              setIsImageGeneratorOpen(true);
            }
          }}
          className="w-8 h-8 p-0 hover:bg-purple-50 hover:text-purple-600 text-gray-600"
          title="Generate Images"
        >
          <ImageIcon className="w-4 h-4" />
        </Button>

        {/* AI Content Suggestions */}
        <Button
          variant="ghost"
          size="sm"
          className="w-8 h-8 p-0 hover:bg-purple-50 hover:text-purple-600 text-gray-600"
          title="Content Suggestions"
        >
          <Lightbulb className="w-4 h-4" />
        </Button>

        {/* Spacer */}
        <div className="flex-1" />
      </div>
      {/* AI Writing Assistant Sidebar - slides out from right */}
      <div className={`fixed top-0 h-full w-80 shadow-xl z-[60] overflow-y-auto transform transition-transform duration-300 ease-in-out right-0 bg-[#f8fafc] ${
        isOpen ? 'translate-x-0 pointer-events-auto' : 'translate-x-full pointer-events-none'
      }`}>
        {/* Header */}
        <div className="p-4 flex items-center justify-between border-b border-gray-100">
          <div>
            <h2 className="font-semibold text-gray-900 flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-purple-600" />
              AI writing assistant
            </h2>
            <p className="text-sm text-gray-500 mt-1">Refine the case study</p>
          </div>
          <Button variant="ghost" size="sm" onClick={onClose} className="p-1">
            <X className="w-4 h-4" />
          </Button>
        </div>

        {/* Content */}
        <div className="p-4 space-y-4 flex-1">
          {/* Question with info icon */}
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <label className="text-sm font-medium text-gray-700">
                What is the story you want to tell?
              </label>
              <Info className="w-4 h-4 text-gray-400" />
            </div>
            
            <Textarea
              value={userNotes}
              onChange={(e) => setUserNotes(e.target.value)}
              placeholder="Enter your notes"
              className="min-h-[120px] resize-none border-0 focus:border-0 focus:ring-0 bg-gray-50"
            />
          </div>

          {/* AI-Powered Dynamic Suggestions */}
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <label className="text-sm font-medium text-gray-700">
                AI suggestions based on your content
              </label>
              {isGenerating && (
                <div className="flex items-center gap-1">
                  <div className="w-3 h-3 border-2 border-purple-600 border-t-transparent rounded-full animate-spin"></div>
                  <span className="text-xs text-purple-600">Analyzing...</span>
                </div>
              )}
            </div>
            
            {dynamicSuggestions.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {dynamicSuggestions.map((suggestion, index) => (
                  <Badge
                    key={index}
                    variant="secondary"
                    className="cursor-pointer hover:bg-purple-100 hover:text-purple-700 text-xs py-1.5 px-3 bg-purple-50 text-purple-600 transition-colors"
                    onClick={() => {
                      const cleanSuggestion = suggestion.replace(/[🔧🏗️🎯]/g, '').trim();
                      setUserNotes(prev => prev ? `${prev} ${cleanSuggestion}` : cleanSuggestion);
                    }}
                  >
                    {suggestion}
                  </Badge>
                ))}
              </div>
            )}
            
            {!isGenerating && dynamicSuggestions.length === 0 && content && content.length > 50 && (
              <p className="text-xs text-gray-500 italic">No suggestions available. Try adding more content first.</p>
            )}
          </div>
        </div>

        {/* Footer Buttons */}
        <div className="p-4 bg-white border-t border-gray-100">
          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={onClose}
              className="flex-1"
            >
              Cancel
            </Button>
            <Button
              onClick={handleApply}
              disabled={!userNotes.trim()}
              className="flex-1 bg-purple-600 hover:bg-purple-700 text-white"
            >
              Apply
            </Button>
          </div>
        </div>
      </div>
      {/* AI Image Generator Modal */}
      <AIImageGenerator
        isOpen={isImageGeneratorOpenState}
        onClose={() => {
          if (externalIsImageGeneratorOpen !== undefined) {
            onImageGeneratorClose?.();
          } else {
            setIsImageGeneratorOpen(false);
          }
        }}
        contextContent={content}
        onImageGenerated={(imageUrl) => {
          onImageGeneratorOpen?.();
          if (externalIsImageGeneratorOpen !== undefined) {
            onImageGeneratorClose?.();
          } else {
            setIsImageGeneratorOpen(false);
          }
        }}
      />
    </>
  );
}