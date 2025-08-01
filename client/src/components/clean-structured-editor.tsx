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
  Plus,
  Eye,
  ChevronDown,
  Home,
  ChevronRight,
  Link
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

interface CleanStructuredEditorProps {
  caseStudy: CaseStudy;
  onChange: (content: string) => void;
}

interface StructuredSection {
  id: string;
  type: 'challenge' | 'approach' | 'solution' | 'results' | 'learnings';
  title: string;
  content: string;
  placeholder: string;
}

const STRUCTURED_SECTIONS: StructuredSection[] = [
  {
    id: 'challenge',
    type: 'challenge',
    title: 'Challenge',
    content: '',
    placeholder: 'Describe the core challenge or problem that needed to be addressed...'
  },
  {
    id: 'approach',
    type: 'approach',
    title: 'Approach',
    content: '',
    placeholder: 'Explain the methodology, strategy, or approach taken to solve the problem...'
  },
  {
    id: 'solution',
    type: 'solution',
    title: 'Solution',
    content: '',
    placeholder: 'Detail the implemented solution and key features or components...'
  },
  {
    id: 'results',
    type: 'results',
    title: 'Results & Impact',
    content: '',
    placeholder: 'Share measurable outcomes, metrics, and the impact achieved...'
  },
  {
    id: 'learnings',
    type: 'learnings',
    title: 'Key Learnings',
    content: '',
    placeholder: 'Reflect on insights gained, lessons learned, and recommendations for the future...'
  }
];

// Formatting Toolbar Component
interface FormattingToolbarProps {
  onFormat: (command: string, value?: string) => void;
}

function FormattingToolbar({ onFormat }: FormattingToolbarProps) {
  return (
    <div style={{
      display: 'flex',
      flexDirection: 'row',
      alignItems: 'center',
      padding: '8px',
      gap: '4px',
      background: 'white',
      border: '1px solid #E9EAEB',
      borderRadius: '8px',
      boxShadow: '0px 1px 2px rgba(16, 25, 40, 0.05)'
    }}>
      {/* Bold */}
      <Button
        variant="ghost"
        size="sm"
        onClick={() => onFormat('bold')}
        style={{
          width: '32px',
          height: '32px',
          padding: '6px',
          border: 'none',
          borderRadius: '6px',
          background: 'transparent'
        }}
      >
        <Bold style={{ width: '20px', height: '20px', color: '#A4A7AE' }} />
      </Button>
      
      {/* Italic */}
      <Button
        variant="ghost"
        size="sm"
        onClick={() => onFormat('italic')}
        style={{
          width: '32px',
          height: '32px',
          padding: '6px',
          border: 'none',
          borderRadius: '6px',
          background: 'transparent'
        }}
      >
        <Italic style={{ width: '20px', height: '20px', color: '#A4A7AE' }} />
      </Button>
      
      {/* Underline */}
      <Button
        variant="ghost"
        size="sm"
        onClick={() => onFormat('underline')}
        style={{
          width: '32px',
          height: '32px',
          padding: '6px',
          border: 'none',
          borderRadius: '6px',
          background: 'transparent'
        }}
      >
        <Underline style={{ width: '20px', height: '20px', color: '#A4A7AE' }} />
      </Button>
      
      {/* Separator */}
      <div style={{
        width: '1px',
        height: '20px',
        background: '#D5D7DA',
        margin: '0px 4px'
      }} />
      
      {/* Circle Bullet List */}
      <Button
        variant="ghost"
        size="sm"
        onClick={() => onFormat('insertUnorderedList')}
        style={{
          width: '32px',
          height: '32px',
          padding: '6px',
          border: 'none',
          borderRadius: '6px',
          background: 'transparent'
        }}
      >
        <List style={{ width: '20px', height: '20px', color: '#A4A7AE' }} />
      </Button>
      
      {/* Numbered List */}
      <Button
        variant="ghost"
        size="sm"
        onClick={() => onFormat('insertOrderedList')}
        style={{
          width: '32px',
          height: '32px',
          padding: '6px',
          border: 'none',
          borderRadius: '6px',
          background: 'transparent'
        }}
      >
        <ListOrdered style={{ width: '20px', height: '20px', color: '#A4A7AE' }} />
      </Button>
      
      {/* Separator */}
      <div style={{
        width: '1px',
        height: '20px',
        background: '#D5D7DA',
        margin: '0px 4px'
      }} />
      
      {/* Link */}
      <Button
        variant="ghost"
        size="sm"
        onClick={() => onFormat('createLink')}
        style={{
          width: '32px',
          height: '32px',
          padding: '6px',
          border: 'none',
          borderRadius: '6px',
          background: 'transparent'
        }}
      >
        <Link style={{ width: '20px', height: '20px', color: '#A4A7AE' }} />
      </Button>
    </div>
  );
}

// Breadcrumb Navigation
function BreadcrumbNav({ caseStudy }: { caseStudy: CaseStudy }) {
  return (
    <div style={{
      display: 'flex',
      flexDirection: 'row',
      alignItems: 'center',
      padding: '0px',
      gap: '4px',
      width: '352px',
      height: '28px'
    }}>
      {/* Home Button */}
      <div style={{
        display: 'flex',
        flexDirection: 'row',
        alignItems: 'flex-start',
        padding: '4px',
        width: '28px',
        height: '28px',
        borderRadius: '6px'
      }}>
        <Home style={{
          width: '20px',
          height: '20px',
          color: '#A4A7AE'
        }} />
      </div>
      
      {/* Chevron */}
      <ChevronRight style={{
        width: '16px',
        height: '16px',
        color: '#D5D7DA'
      }} />
      
      {/* Case studies */}
      <div style={{
        display: 'flex',
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        padding: '4px 8px',
        width: '104px',
        height: '28px',
        borderRadius: '6px'
      }}>
        <span style={{
          fontFamily: 'Inter',
          fontStyle: 'normal',
          fontWeight: 600,
          fontSize: '14px',
          lineHeight: '20px',
          color: '#717680'
        }}>
          Case studies
        </span>
      </div>
      
      {/* Chevron */}
      <ChevronRight style={{
        width: '16px',
        height: '16px',
        color: '#D5D7DA'
      }} />
      
      {/* Current */}
      <div style={{
        display: 'flex',
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        padding: '4px 8px',
        width: '84px',
        height: '28px',
        borderRadius: '6px'
      }}>
        <span style={{
          fontFamily: 'Inter',
          fontStyle: 'normal',
          fontWeight: 600,
          fontSize: '14px',
          lineHeight: '20px',
          color: '#717680'
        }}>
          Analytics
        </span>
      </div>
      
      {/* Chevron */}
      <ChevronRight style={{
        width: '16px',
        height: '16px',
        color: '#D5D7DA'
      }} />
      
      {/* Current Page */}
      <div style={{
        display: 'flex',
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        padding: '4px 8px',
        width: '64px',
        height: '28px',
        background: '#FAFAFA',
        borderRadius: '6px'
      }}>
        <span style={{
          fontFamily: 'Inter',
          fontStyle: 'normal',
          fontWeight: 600,
          fontSize: '14px',
          lineHeight: '20px',
          color: '#414651'
        }}>
          Source
        </span>
      </div>
    </div>
  );
}

export default function CleanStructuredEditor({ caseStudy, onChange }: CleanStructuredEditorProps) {
  const [sections, setSections] = useState<StructuredSection[]>(STRUCTURED_SECTIONS);
  const [isGenerating, setIsGenerating] = useState(false);
  const [selectedFont, setSelectedFont] = useState("Inter");
  const [selectedSize, setSelectedSize] = useState("16px");
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved'>('idle');
  const [selectedImage, setSelectedImage] = useState<ExtractedImage | null>(null);
  const [showImageDialog, setShowImageDialog] = useState(false);
  const [insertAfterSection, setInsertAfterSection] = useState<string>('');
  const [activeSection, setActiveSection] = useState<string>('');
  const [showFormattingToolbar, setShowFormattingToolbar] = useState<string>('');
  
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
        body: JSON.stringify({ content: updatedContent }),
        headers: { 'Content-Type': 'application/json' }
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

  // Handle formatting
  const handleFormatting = (command: string, value?: string) => {
    document.execCommand(command, false, value);
  };

  // Handle image insertion
  const handleImageInsert = (afterSectionId: string) => {
    setInsertAfterSection(afterSectionId);
    setShowImageDialog(true);
  };

  // Insert selected image
  const insertImage = (image: ExtractedImage) => {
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
    <div className="min-h-screen" style={{ background: '#FFFFFF' }}>
      {/* Case Study Editor Container - Matching Screenshot Layout */}
      <div style={{
        display: 'flex',
        flexDirection: 'row',
        alignItems: 'flex-start',
        padding: '0px',
        isolation: 'isolate',
        width: '100%',
        height: '100vh',
        background: '#FFFFFF'
      }}>
        {/* Main Content Area */}
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'flex-start',
          padding: '32px 0px 48px',
          gap: '32px',
          isolation: 'isolate',
          width: '100%',
          height: '100vh',
          background: '#FFFFFF'
        }}>
          {/* Header Section */}
          <div style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'flex-start',
            padding: '0px',
            gap: '24px',
            width: '100%'
          }}>
            {/* Container */}
            <div style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'flex-start',
              padding: '0px 32px',
              gap: '20px',
              width: '100%'
            }}>
              {/* Page Header */}
              <div style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'flex-start',
                padding: '0px',
                gap: '16px',
                width: '100%'
              }}>
                {/* Breadcrumbs */}
                <BreadcrumbNav caseStudy={caseStudy} />
                
                {/* Content - Title and Controls */}
                <div style={{
                  display: 'flex',
                  flexDirection: 'row',
                  flexWrap: 'wrap',
                  alignItems: 'flex-start',
                  alignContent: 'flex-start',
                  padding: '0px',
                  gap: '20px 16px',
                  width: '100%'
                }}>
                  {/* Title */}
                  <div style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'flex-start',
                    padding: '0px',
                    gap: '4px',
                    flex: '1'
                  }}>
                    <h1 style={{
                      fontFamily: 'Inter',
                      fontStyle: 'normal',
                      fontWeight: 600,
                      fontSize: '30px',
                      lineHeight: '38px',
                      color: '#101928'
                    }}>
                      {caseStudy.title}
                    </h1>
                    <p style={{
                      fontFamily: 'Inter',
                      fontStyle: 'normal',
                      fontWeight: 400,
                      fontSize: '16px',
                      lineHeight: '24px',
                      color: '#667085'
                    }}>
                      Source • AI text edit
                    </p>
                  </div>

                  {/* Controls */}
                  <div style={{
                    display: 'flex',
                    flexDirection: 'row',
                    alignItems: 'center',
                    padding: '0px',
                    gap: '12px'
                  }}>
                    {/* Font Selector */}
                    <Select value={selectedFont} onValueChange={setSelectedFont}>
                      <SelectTrigger style={{
                        display: 'flex',
                        flexDirection: 'row',
                        justifyContent: 'center',
                        alignItems: 'center',
                        padding: '8px 12px',
                        width: '152px',
                        height: '40px',
                        background: 'white',
                        border: '1px solid #D5D7DA',
                        borderRadius: '8px'
                      }}>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Inter">Inter</SelectItem>
                        <SelectItem value="Roboto">Roboto</SelectItem>
                        <SelectItem value="Georgia">Georgia</SelectItem>
                        <SelectItem value="Times">Times</SelectItem>
                      </SelectContent>
                    </Select>

                    {/* Size Selector */}
                    <Select value={selectedSize} onValueChange={setSelectedSize}>
                      <SelectTrigger style={{
                        display: 'flex',
                        flexDirection: 'row',
                        justifyContent: 'center',
                        alignItems: 'center',
                        padding: '8px 12px',
                        width: '84px',
                        height: '40px',
                        background: 'white',
                        border: '1px solid #D5D7DA',
                        borderRadius: '8px'
                      }}>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="14px">14px</SelectItem>
                        <SelectItem value="16px">16px</SelectItem>
                        <SelectItem value="18px">18px</SelectItem>
                        <SelectItem value="20px">20px</SelectItem>
                      </SelectContent>
                    </Select>

                    {/* Preview Button */}
                    <Button style={{
                      display: 'flex',
                      flexDirection: 'row',
                      justifyContent: 'center',
                      alignItems: 'center',
                      padding: '8px 16px',
                      width: '202px',
                      height: '40px',
                      background: 'white',
                      border: '1px solid #D5D7DA',
                      borderRadius: '8px',
                      fontFamily: 'Inter',
                      fontStyle: 'normal',
                      fontWeight: 600,
                      fontSize: '14px',
                      lineHeight: '20px',
                      color: '#344054'
                    }}>
                      <Eye className="w-5 h-5 mr-2" />
                      Preview
                    </Button>

                    {/* Save Button */}
                    <Button
                      onClick={handleGenerateContent}
                      disabled={isGenerating}
                      style={{
                        display: 'flex',
                        flexDirection: 'row',
                        justifyContent: 'center',
                        alignItems: 'center',
                        padding: '8px 16px',
                        width: '65px',
                        height: '40px',
                        background: '#7F56D9',
                        borderRadius: '8px',
                        border: 'none',
                        fontFamily: 'Inter',
                        fontStyle: 'normal',
                        fontWeight: 600,
                        fontSize: '14px',
                        lineHeight: '20px',
                        color: 'white'
                      }}
                    >
                      {isGenerating ? (
                        <div className="w-3 h-3 border border-white border-t-transparent rounded-full animate-spin"></div>
                      ) : (
                        "Save"
                      )}
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Main Content Editor */}
          <div style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'flex-start',
            padding: '0px 32px',
            gap: '32px',
            width: '100%',
            flex: '1',
            overflowY: 'auto'
          }}>
            {sections.map((section, index) => {
              const isLast = index === sections.length - 1;
              
              return (
                <div key={section.id} style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'flex-start',
                  padding: '0px',
                  gap: '16px',
                  width: '100%'
                }}>
                  {/* Section Title */}
                  <h2 style={{
                    fontFamily: 'Inter',
                    fontStyle: 'normal',
                    fontWeight: 600,
                    fontSize: '20px',
                    lineHeight: '28px',
                    color: '#101928'
                  }}>
                    {section.title}
                  </h2>

                  {/* Textarea Container with Hover Toolbar */}
                  <div 
                    className="group relative w-full"
                    onMouseEnter={() => setShowFormattingToolbar(section.id)}
                    onMouseLeave={() => setShowFormattingToolbar('')}
                  >
                    {/* Formatting Toolbar - Appears on Hover */}
                    {showFormattingToolbar === section.id && (
                      <div style={{
                        position: 'absolute',
                        top: '-50px',
                        left: '0',
                        zIndex: 10
                      }}>
                        <FormattingToolbar onFormat={handleFormatting} />
                      </div>
                    )}

                    {/* Content Textarea */}
                    <Textarea
                      value={section.content}
                      onChange={(e) => {
                        handleSectionChange(section.id, e.target.value);
                        autoResize(e.target);
                      }}
                      onInput={(e) => autoResize(e.target as HTMLTextAreaElement)}
                      onFocus={() => setActiveSection(section.id)}
                      onBlur={() => setActiveSection('')}
                      placeholder={section.placeholder}
                      style={{
                        width: '100%',
                        minHeight: '120px',
                        padding: '16px 0px',
                        border: 'none',
                        outline: 'none',
                        resize: 'none',
                        fontFamily: selectedFont,
                        fontSize: selectedSize,
                        fontStyle: 'normal',
                        fontWeight: 400,
                        lineHeight: '24px',
                        color: '#101928',
                        background: 'transparent',
                        overflow: 'hidden'
                      }}
                    />
                  </div>

                  {/* Image Insertion Area */}
                  <div style={{
                    display: 'flex',
                    justifyContent: 'center',
                    width: '100%',
                    padding: '24px 0px'
                  }}>
                    <Button
                      variant="outline"
                      onClick={() => handleImageInsert(section.id)}
                      style={{
                        display: 'flex',
                        flexDirection: 'row',
                        alignItems: 'center',
                        padding: '12px 16px',
                        gap: '8px',
                        background: 'white',
                        border: '2px dashed #D5D7DA',
                        borderRadius: '8px',
                        fontFamily: 'Inter',
                        fontStyle: 'normal',
                        fontWeight: 500,
                        fontSize: '14px',
                        lineHeight: '20px',
                        color: '#667085'
                      }}
                    >
                      <Plus className="w-4 h-4" />
                      Insert Image
                    </Button>
                  </div>

                  {/* Section Separator */}
                  {!isLast && (
                    <div style={{
                      width: '100%',
                      height: '1px',
                      background: '#E9EAEB',
                      margin: '32px 0px'
                    }} />
                  )}
                </div>
              );
            })}
          </div>
        </div>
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