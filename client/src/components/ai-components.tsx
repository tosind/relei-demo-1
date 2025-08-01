import React, { useState, useRef, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { 
  Sparkles, X, ChevronDown, ChevronUp, Lightbulb, Target, FileText, 
  BookOpen, TrendingUp, Zap, Copy, RefreshCw, Check, AlertCircle, User, Bot
} from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import type { CaseStudy } from "@shared/schema";

// AI Assistant Sidebar Component
interface AIAssistantSidebarProps {
  caseStudy?: CaseStudy;
  currentSection?: string;
  onClose: () => void;
  onContentSuggestion?: (content: string) => void;
}

export function AIAssistantSidebar({ 
  caseStudy, 
  currentSection, 
  onClose, 
  onContentSuggestion 
}: AIAssistantSidebarProps) {
  const [activeTab, setActiveTab] = useState<"suggestions" | "outline" | "enhance">("suggestions");
  const [projectDescription, setProjectDescription] = useState("");
  const [narrativeDirection, setNarrativeDirection] = useState("");
  const [toneOfVoice, setToneOfVoice] = useState("professional");
  const [targetAudience, setTargetAudience] = useState("business");
  const [isGenerating, setIsGenerating] = useState(false);
  const [suggestions, setSuggestions] = useState<string[]>([]);

  const generateSuggestions = async () => {
    if (!caseStudy) return;
    
    setIsGenerating(true);
    try {
      const response = await apiRequest('/api/ai/suggestions', {
        method: 'POST',
        body: JSON.stringify({
          caseStudyId: caseStudy.id,
          section: currentSection,
          context: {
            projectDescription,
            narrativeDirection,
            toneOfVoice,
            targetAudience
          }
        }),
      });
      
      setSuggestions(response.suggestions || []);
    } catch (error) {
      console.error('Failed to generate suggestions:', error);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="fixed right-0 top-0 h-full w-80 bg-white border-l border-slate-200 shadow-lg z-50 overflow-y-auto transform transition-transform duration-300 ease-in-out">
      <div className="p-4 border-b border-slate-200 flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <Sparkles className="w-5 h-5 text-[#7e55d6]" />
          <h2 className="font-semibold text-slate-900">AI Writing Assistant</h2>
        </div>
        <Button variant="ghost" size="sm" onClick={onClose}>
          <X className="w-4 h-4" />
        </Button>
      </div>

      <div className="p-4">
        {/* Tab Navigation */}
        <div className="flex space-x-1 mb-4 bg-slate-100 p-1 rounded-lg">
          <button
            onClick={() => setActiveTab("suggestions")}
            className={`flex-1 px-3 py-2 text-sm font-medium rounded-md transition-colors ${
              activeTab === "suggestions"
                ? "bg-white text-slate-900 shadow-sm"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Suggestions
          </button>
          <button
            onClick={() => setActiveTab("outline")}
            className={`flex-1 px-3 py-2 text-sm font-medium rounded-md transition-colors ${
              activeTab === "outline"
                ? "bg-white text-slate-900 shadow-sm"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Outline
          </button>
          <button
            onClick={() => setActiveTab("enhance")}
            className={`flex-1 px-3 py-2 text-sm font-medium rounded-md transition-colors ${
              activeTab === "enhance"
                ? "bg-white text-slate-900 shadow-sm"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Enhance
          </button>
        </div>

        {/* Context Configuration */}
        <Card className="mb-4">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm">AI Context</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div>
              <label className="text-xs font-medium text-slate-700 mb-1 block">
                Project Description
              </label>
              <Textarea
                placeholder="Brief description of your project..."
                value={projectDescription}
                onChange={(e) => setProjectDescription(e.target.value)}
                className="text-sm"
                rows={2}
              />
            </div>

            <div>
              <label className="text-xs font-medium text-slate-700 mb-1 block">
                Narrative Direction
              </label>
              <Input
                placeholder="e.g., Problem-solution focused"
                value={narrativeDirection}
                onChange={(e) => setNarrativeDirection(e.target.value)}
                className="text-sm"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-xs font-medium text-slate-700 mb-1 block">
                  Tone
                </label>
                <Select value={toneOfVoice} onValueChange={setToneOfVoice}>
                  <SelectTrigger className="text-sm">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="professional">Professional</SelectItem>
                    <SelectItem value="casual">Casual</SelectItem>
                    <SelectItem value="technical">Technical</SelectItem>
                    <SelectItem value="conversational">Conversational</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="text-xs font-medium text-slate-700 mb-1 block">
                  Audience
                </label>
                <Select value={targetAudience} onValueChange={setTargetAudience}>
                  <SelectTrigger className="text-sm">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="business">Business</SelectItem>
                    <SelectItem value="technical">Technical</SelectItem>
                    <SelectItem value="executive">Executive</SelectItem>
                    <SelectItem value="academic">Academic</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <Button
              onClick={generateSuggestions}
              disabled={isGenerating}
              size="sm"
              className="w-full"
            >
              {isGenerating ? (
                <>
                  <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                  Generating...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 mr-2" />
                  Generate Suggestions
                </>
              )}
            </Button>
          </CardContent>
        </Card>

        {/* Tab Content */}
        {activeTab === "suggestions" && (
          <div className="space-y-3">
            {suggestions.length > 0 ? (
              suggestions.map((suggestion, index) => (
                <Card key={index} className="cursor-pointer hover:shadow-md transition-shadow">
                  <CardContent className="p-3">
                    <p className="text-sm text-slate-700 mb-2">{suggestion}</p>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => onContentSuggestion?.(suggestion)}
                      className="text-xs"
                    >
                      <Copy className="w-3 h-3 mr-1" />
                      Use This
                    </Button>
                  </CardContent>
                </Card>
              ))
            ) : (
              <div className="text-center py-8 text-slate-500">
                <Bot className="w-8 h-8 mx-auto mb-2 opacity-50" />
                <p className="text-sm">Generate AI suggestions to get started</p>
              </div>
            )}
          </div>
        )}

        {activeTab === "outline" && (
          <div className="space-y-3">
            <Card>
              <CardContent className="p-3">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="text-sm font-medium text-slate-900">Auto-Generate Outline</h4>
                  <Button size="sm" variant="outline">
                    <Lightbulb className="w-4 h-4 mr-1" />
                    Generate
                  </Button>
                </div>
                <p className="text-xs text-slate-600">
                  Create a structured outline based on your case study content and AI analysis.
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-3">
                <h4 className="text-sm font-medium text-slate-900 mb-2">Quick Actions</h4>
                <div className="space-y-2">
                  <Button size="sm" variant="ghost" className="w-full justify-start text-sm">
                    <Target className="w-4 h-4 mr-2" />
                    Add 7 Sections
                  </Button>
                  <Button size="sm" variant="ghost" className="w-full justify-start text-sm">
                    <FileText className="w-4 h-4 mr-2" />
                    Import Structure
                  </Button>
                  <Button size="sm" variant="ghost" className="w-full justify-start text-sm">
                    <BookOpen className="w-4 h-4 mr-2" />
                    Template Library
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {activeTab === "enhance" && (
          <div className="space-y-3">
            <Card>
              <CardContent className="p-3">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="text-sm font-medium text-slate-900">Content Enhancement</h4>
                  <Button size="sm" variant="outline">
                    <Zap className="w-4 h-4 mr-1" />
                    Enhance
                  </Button>
                </div>
                <p className="text-xs text-slate-600">
                  Improve clarity, flow, and impact of your current section content.
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-3">
                <h4 className="text-sm font-medium text-slate-900 mb-2">Enhancement Options</h4>
                <div className="space-y-2">
                  <Button size="sm" variant="ghost" className="w-full justify-start text-sm">
                    <TrendingUp className="w-4 h-4 mr-2" />
                    Improve Metrics
                  </Button>
                  <Button size="sm" variant="ghost" className="w-full justify-start text-sm">
                    <AlertCircle className="w-4 h-4 mr-2" />
                    Add Impact Stats
                  </Button>
                  <Button size="sm" variant="ghost" className="w-full justify-start text-sm">
                    <User className="w-4 h-4 mr-2" />
                    Add Testimonials
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}

// Dynamic AI Suggestions Component
interface DynamicAISuggestionsProps {
  caseStudy?: CaseStudy;
  currentSection?: string;
  content?: string;
  onSuggestionApply?: (suggestion: string) => void;
}

function DynamicAISuggestions({ 
  caseStudy, 
  currentSection, 
  content, 
  onSuggestionApply 
}: DynamicAISuggestionsProps) {
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);

  const generateContextualSuggestions = async () => {
    if (!caseStudy || !currentSection) return;
    
    setIsLoading(true);
    try {
      const response = await apiRequest('/api/ai/contextual-suggestions', {
        method: 'POST',
        body: JSON.stringify({
          caseStudyId: caseStudy.id,
          section: currentSection,
          currentContent: content || '',
        }),
      });
      
      setSuggestions(response.suggestions || []);
    } catch (error) {
      console.error('Failed to generate contextual suggestions:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (content && content.length > 100) {
      const debounceTimer = setTimeout(generateContextualSuggestions, 2000);
      return () => clearTimeout(debounceTimer);
    }
  }, [content, currentSection]);

  if (!suggestions.length && !isLoading) return null;

  return (
    <Card className="mt-4">
      <CardHeader 
        className="pb-2 cursor-pointer" 
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Sparkles className="w-4 h-4 text-[#7e55d6]" />
            <CardTitle className="text-sm">AI Suggestions</CardTitle>
            {suggestions.length > 0 && (
              <Badge variant="secondary" className="text-xs">
                {suggestions.length}
              </Badge>
            )}
          </div>
          {isExpanded ? (
            <ChevronUp className="w-4 h-4 text-slate-400" />
          ) : (
            <ChevronDown className="w-4 h-4 text-slate-400" />
          )}
        </div>
      </CardHeader>
      
      {isExpanded && (
        <CardContent className="pt-0">
          {isLoading ? (
            <div className="text-center py-4">
              <RefreshCw className="w-6 h-6 mx-auto animate-spin text-[#7e55d6] mb-2" />
              <p className="text-sm text-slate-600">Generating suggestions...</p>
            </div>
          ) : (
            <div className="space-y-2">
              {suggestions.map((suggestion, index) => (
                <div
                  key={index}
                  className="p-3 bg-slate-50 rounded-lg border border-slate-200 hover:border-slate-300 transition-colors"
                >
                  <p className="text-sm text-slate-700 mb-2">{suggestion}</p>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => onSuggestionApply?.(suggestion)}
                    className="text-xs"
                  >
                    <Check className="w-3 h-3 mr-1" />
                    Apply
                  </Button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      )}
    </Card>
  );
}

// AI Content Enhancer Component
interface AIContentEnhancerProps {
  content: string;
  section: string;
  onEnhance: (enhancedContent: string) => void;
}

function AIContentEnhancer({ content, section, onEnhance }: AIContentEnhancerProps) {
  const [isEnhancing, setIsEnhancing] = useState(false);
  const [enhancementType, setEnhancementType] = useState("improve");

  const enhanceContent = async () => {
    if (!content.trim()) return;
    
    setIsEnhancing(true);
    try {
      const response = await apiRequest('/api/ai/enhance-content', {
        method: 'POST',
        body: JSON.stringify({
          content,
          section,
          enhancementType,
        }),
      });
      
      onEnhance(response.enhancedContent);
    } catch (error) {
      console.error('Failed to enhance content:', error);
    } finally {
      setIsEnhancing(false);
    }
  };

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-sm flex items-center">
          <Zap className="w-4 h-4 mr-2 text-[#7e55d6]" />
          AI Content Enhancement
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <Select value={enhancementType} onValueChange={setEnhancementType}>
          <SelectTrigger className="text-sm">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="improve">Improve Clarity</SelectItem>
            <SelectItem value="expand">Expand Details</SelectItem>
            <SelectItem value="professional">Make Professional</SelectItem>
            <SelectItem value="metrics">Add Metrics</SelectItem>
            <SelectItem value="storytelling">Improve Storytelling</SelectItem>
          </SelectContent>
        </Select>
        
        <Button
          onClick={enhanceContent}
          disabled={isEnhancing || !content.trim()}
          size="sm"
          className="w-full"
        >
          {isEnhancing ? (
            <>
              <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
              Enhancing...
            </>
          ) : (
            <>
              <Zap className="w-4 h-4 mr-2" />
              Enhance Content
            </>
          )}
        </Button>
      </CardContent>
    </Card>
  );
}

// Export all components
export { AIAssistantSidebar as default, DynamicAISuggestions, AIContentEnhancer };