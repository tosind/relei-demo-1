import React, { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import {
  Home,
  ChevronRight,
  Eye,
  ChevronDown,
  Bold,
  Italic,
  Underline,
  AlignLeft,
  AlignCenter,
  AlignJustify,
  List,
  ListOrdered,
  Link as LinkIcon,
  Image as ImageIcon,
  MoreHorizontal,
} from 'lucide-react';
import type { CaseStudy } from "@shared/schema";

interface ExtractedImage {
  id: number;
  imageData: string;
  analysis: string;
  tags: string[];
  category: string;
  businessRelevance: string;
}

interface StructuredCaseStudyEditorProps {
  caseStudy: CaseStudy;
  onChange: (content: string) => void;
  onSectionChange?: (sectionType: string) => void;
  extractedImages?: ExtractedImage[];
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
    placeholder: 'Describe the main problem, challenge, or opportunity that needed to be addressed...'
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
    placeholder: 'Describe the outcomes, metrics, and impact of the solution...'
  },
  {
    id: 'learnings',
    type: 'learnings',
    title: 'Key Learnings',
    content: '',
    placeholder: 'Share insights, lessons learned, and recommendations for future projects...'
  }
];

export function StructuredCaseStudyEditorAccurate({ caseStudy, onChange, onSectionChange, extractedImages = [] }: StructuredCaseStudyEditorProps) {
  const [sections, setSections] = useState<StructuredSection[]>([]);
  const [selectedFont, setSelectedFont] = useState("Inter");
  const [selectedSize, setSelectedSize] = useState("16px");
  const [saveStatus, setSaveStatus] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Parse existing content into sections if available
  useEffect(() => {
    if (caseStudy?.content) {
      try {
        const parsedContent = typeof caseStudy.content === 'string' 
          ? JSON.parse(caseStudy.content) 
          : caseStudy.content;
        
        if (parsedContent?.sections && Array.isArray(parsedContent.sections)) {
          // Use AI-generated sections with their dynamic titles
          const aiGeneratedSections = parsedContent.sections.map((section: any, index: number) => ({
            id: section.id || `section-${index}`,
            type: section.type || `section-${index}`,
            title: section.title || `Section ${index + 1}`, // Use AI-generated title
            content: section.content || '',
            placeholder: `Enter content for ${section.title || `Section ${index + 1}`}...`
          }));
          setSections(aiGeneratedSections);
        } else {
          // If no AI-generated sections available, use default structure as fallback
          setSections(STRUCTURED_SECTIONS);
        }
      } catch (error) {
        console.log('Using default sections', error);
      }
    }
  }, [caseStudy?.content]);

  const handleSectionChange = (sectionId: string, content: string) => {
    const updatedSections = sections.map(section =>
      section.id === sectionId ? { ...section, content } : section
    );
    setSections(updatedSections);
    
    // Create structured content object
    const structuredContent = {
      sections: updatedSections.map(section => ({
        type: section.type,
        title: section.title,
        content: section.content
      }))
    };
    
    onChange(JSON.stringify(structuredContent));
  };

  const autoResize = (textarea: HTMLTextAreaElement) => {
    textarea.style.height = 'auto';
    textarea.style.height = Math.max(120, textarea.scrollHeight) + 'px';
  };

  const handleFormatting = (command: string) => {
    // Basic formatting handler - can be enhanced with actual text formatting
    console.log('Formatting command:', command);
  };

  return (
    <div className="w-full min-h-screen bg-white">
      <div className="max-w-5xl mx-auto p-6 ml-[9.208px] mr-[9.208px]">




        {/* Editor toolbar */}
        <div className="flex items-center gap-2 mb-6 border-b pb-4 -ml-6 pl-6">
          <div className="flex items-center gap-1 border rounded-lg px-2 py-1">
            <span>{selectedFont}</span>
            <ChevronDown size={16} />
          </div>
          <div className="flex items-center gap-1 border rounded-lg px-2 py-1">
            <span>{selectedSize}</span>
            <ChevronDown size={16} />
          </div>
          <button className="p-1" onClick={() => handleFormatting('bold')}>
            <Bold size={18} />
          </button>
          <button className="p-1" onClick={() => handleFormatting('italic')}>
            <Italic size={18} />
          </button>
          <button className="p-1" onClick={() => handleFormatting('underline')}>
            <Underline size={18} />
          </button>
          <button className="p-1">
            <div className="w-4 h-4 rounded-full bg-black"></div>
          </button>
          <button className="p-1" onClick={() => handleFormatting('alignLeft')}>
            <AlignLeft size={18} />
          </button>
          <button className="p-1" onClick={() => handleFormatting('alignCenter')}>
            <AlignCenter size={18} />
          </button>
          <button className="p-1" onClick={() => handleFormatting('alignJustify')}>
            <AlignJustify size={18} />
          </button>
          <button className="p-1" onClick={() => handleFormatting('insertUnorderedList')}>
            <List size={18} />
          </button>
          <button className="p-1" onClick={() => handleFormatting('insertOrderedList')}>
            <ListOrdered size={18} />
          </button>
          <button className="p-1" onClick={() => handleFormatting('createLink')}>
            <LinkIcon size={18} />
          </button>
          <button className="p-1">
            <ImageIcon size={18} />
          </button>
          <button className="p-1">
            <MoreHorizontal size={18} />
          </button>
        </div>

        {/* Content */}
        <div className="bg-white rounded-lg border p-6">
          {sections.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              Loading AI-generated sections...
            </div>
          ) : (
            sections.map((section, index) => {
            const isLast = index === sections.length - 1;
            
            return (
              <div key={section.id} className="mb-6">
                <h2 className="font-semibold text-lg mb-4">{section.title}</h2>
                
                <Textarea
                  value={section.content}
                  onChange={(e) => {
                    handleSectionChange(section.id, e.target.value);
                    autoResize(e.target);
                  }}
                  onInput={(e) => autoResize(e.target as HTMLTextAreaElement)}
                  placeholder={section.placeholder}
                  className="w-full min-h-[120px] border-none outline-none resize-none p-0 text-base leading-relaxed focus-visible:ring-0 focus-visible:ring-offset-0"
                  style={{
                    fontFamily: selectedFont,
                    fontSize: selectedSize,
                    background: 'transparent',
                    boxShadow: 'none'
                  }}
                />
                
                {/* Auto-populated images between sections */}
                {!isLast && extractedImages && extractedImages.length > 0 && (
                  <div className="my-6">
                    {/* Show images relevant to this section */}
                    {(() => {
                      // Get images for this section (distribute images across sections)
                      const imagesPerSection = Math.ceil(extractedImages.length / sections.length);
                      const startIndex = index * imagesPerSection;
                      const endIndex = Math.min(startIndex + imagesPerSection, extractedImages.length);
                      const sectionImages = extractedImages.slice(startIndex, endIndex);
                      
                      if (sectionImages.length === 0) return null;
                      
                      return (
                        <div className="space-y-4">
                          {sectionImages.map((image, imgIndex) => (
                            <div key={`${section.id}-img-${imgIndex}`} className="flex justify-center">
                              <div className="max-w-md">
                                <img
                                  src={image.imageData.startsWith('data:') ? image.imageData : `data:image/png;base64,${image.imageData}`}
                                  alt={image.analysis || `Image ${imgIndex + 1}`}
                                  className="w-full h-auto rounded-lg shadow-sm border border-gray-200"
                                  style={{ maxHeight: '300px', objectFit: 'contain' }}
                                />
                                {image.analysis && (
                                  <p className="text-sm text-gray-600 mt-2 text-center italic">
                                    {image.analysis}
                                  </p>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      );
                    })()}
                  </div>
                )}
              </div>
            );
          })
          )}
        </div>
      </div>
    </div>
  );
}