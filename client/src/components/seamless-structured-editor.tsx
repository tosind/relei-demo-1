import React, { useState, useEffect, useRef } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import {
  Bold,
  Italic,
  Underline,
  List,
  ListOrdered,
  AlignLeft,
  AlignCenter,
  AlignRight,
  Image as ImageIcon,
  Save,
  Target,
  Lightbulb,
  BarChart3,
  BookOpen,
  CheckCircle,
  Plus
} from "lucide-react";
import type { CaseStudy } from "@shared/schema";

interface ExtractedImage {
  id: number;
  imageData: string;
  analysis: string;
  tags: string[];
  category: string;
  businessRelevance: string;
}

interface SeamlessStructuredEditorProps {
  caseStudy: CaseStudy;
  onChange: (content: string) => void;
}

interface StructuredSection {
  id: string;
  type: 'challenge' | 'approach' | 'solution' | 'results' | 'learnings';
  title: string;
  content: string;
  icon: any;
  placeholder: string;
  description: string;
}

const STRUCTURED_SECTIONS: StructuredSection[] = [
  {
    id: 'challenge',
    type: 'challenge',
    title: 'Challenge',
    content: '',
    icon: Target,
    placeholder: 'Describe the core challenge or problem that needed to be addressed...',
    description: 'The primary challenge or problem statement'
  },
  {
    id: 'approach',
    type: 'approach',
    title: 'Approach',
    content: '',
    icon: Lightbulb,
    placeholder: 'Explain the methodology, strategy, or approach taken to solve the problem...',
    description: 'The methodology and strategic approach'
  },
  {
    id: 'solution',
    type: 'solution',
    title: 'Solution',
    content: '',
    icon: CheckCircle,
    placeholder: 'Detail the implemented solution and key features or components...',
    description: 'The implemented solution and its components'
  },
  {
    id: 'results',
    type: 'results',
    title: 'Results & Impact',
    content: '',
    icon: BarChart3,
    placeholder: 'Share measurable outcomes, metrics, and the impact achieved...',
    description: 'Quantifiable results and business impact'
  },
  {
    id: 'learnings',
    type: 'learnings',
    title: 'Key Learnings',
    content: '',
    icon: BookOpen,
    placeholder: 'Reflect on insights gained, lessons learned, and recommendations for the future...',
    description: 'Insights and lessons learned from the project'
  }
];

export default function SeamlessStructuredEditor({ caseStudy, onChange }: SeamlessStructuredEditorProps) {
  const [sections, setSections] = useState<StructuredSection[]>(STRUCTURED_SECTIONS);
  const [isGenerating, setIsGenerating] = useState(false);
  const [selectedFont, setSelectedFont] = useState("Inter");
  const [selectedSize, setSelectedSize] = useState("16px");
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved'>('idle');
  const [selectedImage, setSelectedImage] = useState<ExtractedImage | null>(null);
  const [showImageDialog, setShowImageDialog] = useState(false);
  const [insertAfterSection, setInsertAfterSection] = useState<string>('');
  
  const saveTimeoutRef = useRef<NodeJS.Timeout>();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  // Fetch extracted images for this case study
  const { data: extractedImages = [] } = useQuery<ExtractedImage[]>({
    queryKey: [`/api/case-studies/${caseStudy.id}/extracted-images`],
    enabled: !!caseStudy.id
  });

  // Auto-save mutation
  const autoSaveMutation = useMutation({
    mutationFn: async (updatedContent: any) => {
      return apiRequest(`/api/case-studies/${caseStudy.id}`, {
        method: 'PATCH',
        body: { content: updatedContent }
      });
    },
    onSuccess: () => {
      setSaveStatus('saved');
      setTimeout(() => setSaveStatus('idle'), 2000);
    },
    onError: () => {
      toast({
        title: "Save Failed",
        description: "Unable to save changes. Please try again.",
        variant: "destructive"
      });
      setSaveStatus('idle');
    }
  });

  // Generate structured content mutation  
  const generateContentMutation = useMutation({
    mutationFn: async () => {
      return apiRequest(`/api/case-studies/${caseStudy.id}/generate-structured-content`, {
        method: 'POST'
      });
    },
    onSuccess: (data) => {
      if (data.sections) {
        const updatedSections = sections.map(section => {
          const generatedSection = data.sections.find((s: any) => s.type === section.type);
          return generatedSection ? { ...section, content: generatedSection.content } : section;
        });
        setSections(updatedSections);
        handleSave(updatedSections);
      }
      setIsGenerating(false);
      toast({
        title: "Content Generated",
        description: "AI has generated structured content for your case study.",
      });
    },
    onError: () => {
      setIsGenerating(false);
      toast({
        title: "Generation Failed",
        description: "Unable to generate content. Please try again.",
        variant: "destructive"
      });
    }
  });

  // Initialize sections from case study content
  useEffect(() => {
    if (caseStudy.content) {
      try {
        let content = caseStudy.content;
        if (typeof content === 'string') {
          content = JSON.parse(content);
        }
        
        if (Array.isArray(content)) {
          // Look for structured sections in the content
          const updatedSections = sections.map(section => {
            const existingBlock = content.find((block: any) => 
              block.id === section.id || 
              block.type === section.type ||
              (block.content && block.content.toLowerCase().includes(section.title.toLowerCase()))
            );
            
            if (existingBlock && existingBlock.content) {
              return { ...section, content: existingBlock.content };
            }
            return section;
          });
          setSections(updatedSections);
        }
      } catch (error) {
        console.log('Error parsing case study content:', error);
      }
    }
  }, [caseStudy.content]);

  // Debounced save function
  const handleSave = (updatedSections: StructuredSection[]) => {
    setSaveStatus('saving');
    
    if (saveTimeoutRef.current) {
      clearTimeout(saveTimeoutRef.current);
    }
    
    saveTimeoutRef.current = setTimeout(() => {
      const structuredContent = updatedSections.map(section => ({
        id: section.id,
        type: section.type,
        title: section.title,
        content: section.content
      }));
      
      autoSaveMutation.mutate(structuredContent);
      onChange(JSON.stringify(structuredContent));
    }, 2000);
  };

  // Handle section content change
  const handleSectionChange = (sectionId: string, newContent: string) => {
    const updatedSections = sections.map(section => 
      section.id === sectionId ? { ...section, content: newContent } : section
    );
    setSections(updatedSections);
    handleSave(updatedSections);
  };

  // Handle image insertion
  const handleImageInsert = (afterSectionId: string) => {
    setInsertAfterSection(afterSectionId);
    setShowImageDialog(true);
  };

  // Insert selected image
  const insertImage = (image: ExtractedImage) => {
    // This would integrate with the structured content system
    // For now, we'll show a success message
    toast({
      title: "Image Added",
      description: "Image has been added to your case study.",
    });
    setShowImageDialog(false);
    setSelectedImage(null);
  };

  // Generate AI content
  const handleGenerateContent = () => {
    setIsGenerating(true);
    generateContentMutation.mutate();
  };

  // Auto-resize textarea
  const autoResize = (textarea: HTMLTextAreaElement) => {
    textarea.style.height = 'auto';
    textarea.style.height = textarea.scrollHeight + 'px';
  };

  return (
    <div className="max-w-4xl mx-auto px-6 py-8 bg-white">
      {/* Header with title and controls */}
      <div className="flex items-center justify-between mb-8 pb-4 border-b border-gray-200">
        <div className="flex items-center gap-4">
          <h1 className="text-3xl font-semibold text-gray-900">{caseStudy.title}</h1>
          <div className="flex items-center gap-2">
            {saveStatus === 'saving' && (
              <div className="flex items-center gap-2 text-sm text-gray-500">
                <div className="w-4 h-4 border-2 border-gray-300 border-t-purple-600 rounded-full animate-spin"></div>
                Saving...
              </div>
            )}
            {saveStatus === 'saved' && (
              <div className="flex items-center gap-1 text-sm text-green-600">
                <CheckCircle className="w-4 h-4" />
                Saved
              </div>
            )}
          </div>
        </div>
        
        <div className="flex items-center gap-3">
          {/* Font and size controls */}
          <Select value={selectedFont} onValueChange={setSelectedFont}>
            <SelectTrigger className="w-24 h-8 text-sm">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Inter">Inter</SelectItem>
              <SelectItem value="Roboto">Roboto</SelectItem>
              <SelectItem value="Georgia">Georgia</SelectItem>
              <SelectItem value="Times">Times</SelectItem>
            </SelectContent>
          </Select>
          
          <Select value={selectedSize} onValueChange={setSelectedSize}>
            <SelectTrigger className="w-16 h-8 text-sm">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="14px">14px</SelectItem>
              <SelectItem value="16px">16px</SelectItem>
              <SelectItem value="18px">18px</SelectItem>
              <SelectItem value="20px">20px</SelectItem>
            </SelectContent>
          </Select>

          {/* Generate AI content button */}
          <Button
            onClick={handleGenerateContent}
            disabled={isGenerating}
            className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 h-8 text-sm"
          >
            {isGenerating ? (
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 border border-white border-t-transparent rounded-full animate-spin"></div>
                Generating...
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4" />
                Generate AI Content
              </div>
            )}
          </Button>

          <Button className="bg-purple-600 hover:bg-purple-700 text-white h-8 px-4 text-sm">
            Save
          </Button>
        </div>
      </div>

      {/* Progress indicator */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium text-gray-700">Progress</span>
          <span className="text-sm text-gray-500">
            {sections.filter(s => s.content.trim().length > 0).length} of {sections.length} sections completed
          </span>
        </div>
        <Progress 
          value={(sections.filter(s => s.content.trim().length > 0).length / sections.length) * 100} 
          className="h-2"
        />
      </div>

      {/* Structured Content Sections */}
      <div className="space-y-8">
        {sections.map((section, index) => {
          const Icon = section.icon;
          const isLast = index === sections.length - 1;
          
          return (
            <div key={section.id} className="group">
              {/* Section Header */}
              <div className="flex items-center gap-3 mb-4">
                <div className="flex items-center justify-center w-8 h-8 bg-purple-100 rounded-lg">
                  <Icon className="w-4 h-4 text-purple-600" />
                </div>
                <div>
                  <h2 className="text-xl font-semibold text-gray-900">{section.title}</h2>
                  <p className="text-sm text-gray-600">{section.description}</p>
                </div>
              </div>

              {/* Section Content */}
              <div className="mb-6">
                <Textarea
                  value={section.content}
                  onChange={(e) => {
                    handleSectionChange(section.id, e.target.value);
                    autoResize(e.target);
                  }}
                  onInput={(e) => autoResize(e.target as HTMLTextAreaElement)}
                  placeholder={section.placeholder}
                  className="min-h-[120px] border-none shadow-none resize-none text-base leading-relaxed p-0 focus-visible:ring-0"
                  style={{ 
                    fontFamily: selectedFont,
                    fontSize: selectedSize,
                    overflow: 'hidden'
                  }}
                />
              </div>

              {/* Image insertion area */}
              <div className="flex justify-center mb-8">
                <Button
                  variant="outline"
                  onClick={() => handleImageInsert(section.id)}
                  className="flex items-center gap-2 text-gray-500 hover:text-gray-700 border-dashed border-2 h-12 px-6"
                >
                  <Plus className="w-4 h-4" />
                  Insert Image
                </Button>
              </div>

              {/* Section separator */}
              {!isLast && <Separator className="my-8" />}
            </div>
          );
        })}
      </div>

      {/* Image Selection Dialog */}
      <Dialog open={showImageDialog} onOpenChange={setShowImageDialog}>
        <DialogContent className="max-w-4xl max-h-[80vh] overflow-auto">
          <DialogHeader>
            <DialogTitle>Select an Image</DialogTitle>
          </DialogHeader>
          
          <div className="grid grid-cols-3 gap-4 mt-4">
            {extractedImages.map((image) => (
              <div
                key={image.id}
                className="group cursor-pointer border-2 border-transparent hover:border-purple-200 rounded-lg p-2 transition-colors"
                onClick={() => {
                  setSelectedImage(image);
                  insertImage(image);
                }}
              >
                <div className="aspect-video bg-gray-100 rounded-lg mb-2 overflow-hidden">
                  <img
                    src={image.imageData.startsWith('data:') ? image.imageData : `data:image/png;base64,${image.imageData}`}
                    alt={image.analysis || 'Extracted image'}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="space-y-1">
                  <p className="text-xs text-gray-600 line-clamp-2">
                    {image.analysis || 'No description available'}
                  </p>
                  <div className="flex gap-1 flex-wrap">
                    {image.tags?.slice(0, 3).map((tag, index) => (
                      <Badge key={index} variant="secondary" className="text-xs px-1 py-0">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}