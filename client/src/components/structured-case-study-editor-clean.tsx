import React, { useState, useEffect, useRef } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import {
  Bold,
  Italic,
  Underline,
  List,
  ListOrdered,
  CheckCircle,
  Plus,
  Eye,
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

// Formatting Toolbar Component - Matches Screenshot Design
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

export default function StructuredCaseStudyEditor({ 
  caseStudy, 
  onChange, 
  onSectionChange,
  extractedImages = []
}: StructuredCaseStudyEditorProps) {
  const [sections, setSections] = useState<StructuredSection[]>(STRUCTURED_SECTIONS);
  const [isGenerating, setIsGenerating] = useState(false);
  const [selectedFont, setSelectedFont] = useState("Inter");
  const [selectedSize, setSelectedSize] = useState("16px");
  const [showFormattingToolbar, setShowFormattingToolbar] = useState<string>('');
  const [activeSection, setActiveSection] = useState<string>('');
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved'>('idle');
  
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  // Load case study content
  useEffect(() => {
    if (caseStudy.content) {
      try {
        const parsedContent = typeof caseStudy.content === 'string' 
          ? JSON.parse(caseStudy.content) 
          : caseStudy.content;
        
        if (parsedContent.structured_sections) {
          const updatedSections = STRUCTURED_SECTIONS.map(section => ({
            ...section,
            content: parsedContent.structured_sections[section.type] || ''
          }));
          setSections(updatedSections);
        }
      } catch (error) {
        console.error('Error parsing case study content:', error);
      }
    }
  }, [caseStudy.content]);

  const handleSectionChange = (sectionId: string, content: string) => {
    setSections(prev => prev.map(section => 
      section.id === sectionId ? { ...section, content } : section
    ));
    
    // Debounced auto-save
    setSaveStatus('saving');
    setTimeout(() => {
      const structuredContent = {
        structured_sections: sections.reduce((acc, section) => ({
          ...acc,
          [section.type]: section.id === sectionId ? content : section.content
        }), {})
      };
      
      onChange(JSON.stringify(structuredContent));
      setSaveStatus('saved');
      setTimeout(() => setSaveStatus('idle'), 2000);
    }, 2000);
  };

  const handleGenerateContent = async () => {
    setIsGenerating(true);
    try {
      const response = await apiRequest(`/api/case-studies/${caseStudy.id}/generate-structured-content`, {
        method: 'POST'
      });
      
      if (response.structured_sections) {
        const updatedSections = STRUCTURED_SECTIONS.map(section => ({
          ...section,
          content: response.structured_sections[section.type] || section.content
        }));
        setSections(updatedSections);
        
        const structuredContent = {
          structured_sections: response.structured_sections
        };
        onChange(JSON.stringify(structuredContent));
        
        toast({
          title: "Content Generated",
          description: "AI-powered structured content has been generated successfully."
        });
      }
    } catch (error) {
      console.error('Error generating structured content:', error);
      toast({
        title: "Generation Failed",
        description: "Failed to generate structured content. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const handleFormatting = (command: string) => {
    // Handle text formatting commands
    if (document.activeElement && document.activeElement.tagName === 'TEXTAREA') {
      const textarea = document.activeElement as HTMLTextAreaElement;
      const start = textarea.selectionStart;
      const end = textarea.selectionEnd;
      const selectedText = textarea.value.substring(start, end);
      
      let formattedText = selectedText;
      switch (command) {
        case 'bold':
          formattedText = `**${selectedText}**`;
          break;
        case 'italic':
          formattedText = `*${selectedText}*`;
          break;
        case 'underline':
          formattedText = `<u>${selectedText}</u>`;
          break;
        case 'insertUnorderedList':
          formattedText = `\n• ${selectedText || 'List item'}`;
          break;
        case 'insertOrderedList':
          formattedText = `\n1. ${selectedText || 'List item'}`;
          break;
        case 'createLink':
          formattedText = `[${selectedText || 'Link text'}](URL)`;
          break;
      }
      
      const newValue = textarea.value.substring(0, start) + formattedText + textarea.value.substring(end);
      textarea.value = newValue;
      textarea.focus();
      textarea.setSelectionRange(start + formattedText.length, start + formattedText.length);
      
      // Trigger change event
      const event = new Event('input', { bubbles: true });
      textarea.dispatchEvent(event);
    }
  };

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
              {/* Formatting Toolbar Header */}
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'row',
                  justifyContent: 'flex-start',
                  alignItems: 'center',
                  padding: '0px',
                  width: '100%'
                }}>
                {/* Formatting Toolbar Controls */}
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
                    {/* Font Selector */}
                    <Select value={selectedFont} onValueChange={setSelectedFont}>
                      <SelectTrigger style={{
                        display: 'flex',
                        flexDirection: 'row',
                        justifyContent: 'center',
                        alignItems: 'center',
                        padding: '8px 12px',
                        width: '90px',
                        height: '32px',
                        background: 'white',
                        border: '1px solid #D5D7DA',
                        borderRadius: '6px',
                        fontSize: '14px',
                        fontFamily: 'Inter'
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
                        width: '70px',
                        height: '32px',
                        background: 'white',
                        border: '1px solid #D5D7DA',
                        borderRadius: '6px',
                        fontSize: '14px',
                        fontFamily: 'Inter'
                      }}>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="12px">12px</SelectItem>
                        <SelectItem value="14px">14px</SelectItem>
                        <SelectItem value="16px">16px</SelectItem>
                        <SelectItem value="18px">18px</SelectItem>
                        <SelectItem value="20px">20px</SelectItem>
                        <SelectItem value="24px">24px</SelectItem>
                      </SelectContent>
                    </Select>

                    {/* Bold */}
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleFormatting('bold')}
                      style={{
                        width: '32px',
                        height: '32px',
                        padding: '6px',
                        border: 'none',
                        borderRadius: '6px',
                        background: 'transparent'
                      }}
                    >
                      <Bold style={{ width: '16px', height: '16px', color: '#A4A7AE' }} />
                    </Button>
                    
                    {/* Italic */}
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleFormatting('italic')}
                      style={{
                        width: '32px',
                        height: '32px',
                        padding: '6px',
                        border: 'none',
                        borderRadius: '6px',
                        background: 'transparent'
                      }}
                    >
                      <Italic style={{ width: '16px', height: '16px', color: '#A4A7AE' }} />
                    </Button>
                    
                    {/* Underline */}
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleFormatting('underline')}
                      style={{
                        width: '32px',
                        height: '32px',
                        padding: '6px',
                        border: 'none',
                        borderRadius: '6px',
                        background: 'transparent'
                      }}
                    >
                      <Underline style={{ width: '16px', height: '16px', color: '#A4A7AE' }} />
                    </Button>

                    {/* Color Dot */}
                    <div style={{
                      width: '32px',
                      height: '32px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      borderRadius: '6px'
                    }}>
                      <div style={{
                        width: '16px',
                        height: '16px',
                        borderRadius: '50%',
                        background: '#000000',
                        cursor: 'pointer'
                      }} />
                    </div>
                    
                    {/* Separator */}
                    <div style={{
                      width: '1px',
                      height: '20px',
                      background: '#D5D7DA',
                      margin: '0px 4px'
                    }} />
                    
                    {/* Left Align */}
                    <Button
                      variant="ghost"
                      size="sm"
                      style={{
                        width: '32px',
                        height: '32px',
                        padding: '6px',
                        border: 'none',
                        borderRadius: '6px',
                        background: 'transparent'
                      }}
                    >
                      <svg style={{ width: '16px', height: '16px', color: '#A4A7AE' }} fill="currentColor" viewBox="0 0 24 24">
                        <path d="M3 3h18v2H3V3zm0 6h12v2H3V9zm0 6h18v2H3v-2z"/>
                      </svg>
                    </Button>

                    {/* Center Align */}
                    <Button
                      variant="ghost"
                      size="sm"
                      style={{
                        width: '32px',
                        height: '32px',
                        padding: '6px',
                        border: 'none',
                        borderRadius: '6px',
                        background: 'transparent'
                      }}
                    >
                      <svg style={{ width: '16px', height: '16px', color: '#A4A7AE' }} fill="currentColor" viewBox="0 0 24 24">
                        <path d="M3 3h18v2H3V3zm3 6h12v2H6V9zm-3 6h18v2H3v-2z"/>
                      </svg>
                    </Button>
                    
                    {/* Separator */}
                    <div style={{
                      width: '1px',
                      height: '20px',
                      background: '#D5D7DA',
                      margin: '0px 4px'
                    }} />
                    
                    {/* Bullet List */}
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleFormatting('insertUnorderedList')}
                      style={{
                        width: '32px',
                        height: '32px',
                        padding: '6px',
                        border: 'none',
                        borderRadius: '6px',
                        background: 'transparent'
                      }}
                    >
                      <List style={{ width: '16px', height: '16px', color: '#A4A7AE' }} />
                    </Button>
                    
                    {/* Numbered List */}
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleFormatting('insertOrderedList')}
                      style={{
                        width: '32px',
                        height: '32px',
                        padding: '6px',
                        border: 'none',
                        borderRadius: '6px',
                        background: 'transparent'
                      }}
                    >
                      <ListOrdered style={{ width: '16px', height: '16px', color: '#A4A7AE' }} />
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
                      onClick={() => handleFormatting('createLink')}
                      style={{
                        width: '32px',
                        height: '32px',
                        padding: '6px',
                        border: 'none',
                        borderRadius: '6px',
                        background: 'transparent'
                      }}
                    >
                      <Link style={{ width: '16px', height: '16px', color: '#A4A7AE' }} />
                    </Button>

                    {/* Image */}
                    <Button
                      variant="ghost"
                      size="sm"
                      style={{
                        width: '32px',
                        height: '32px',
                        padding: '6px',
                        border: 'none',
                        borderRadius: '6px',
                        background: 'transparent'
                      }}
                    >
                      <svg style={{ width: '16px', height: '16px', color: '#A4A7AE' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>
                        <circle cx="8.5" cy="8.5" r="1.5"/>
                        <polyline points="21,15 16,10 5,21"/>
                      </svg>
                    </Button>

                    {/* More Options */}
                    <Button
                      variant="ghost"
                      size="sm"
                      style={{
                        width: '32px',
                        height: '32px',
                        padding: '6px',
                        border: 'none',
                        borderRadius: '6px',
                        background: 'transparent'
                      }}
                    >
                      <svg style={{ width: '16px', height: '16px', color: '#A4A7AE' }} fill="currentColor" viewBox="0 0 24 24">
                        <path d="M12 8c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm0 2c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm0 6c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z"/>
                      </svg>
                    </Button>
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
                        if (onChange) {
                          handleSectionChange(section.id, e.target.value);
                        }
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
    </div>
  );
}