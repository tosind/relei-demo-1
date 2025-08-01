import React, { useState, useEffect, useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { 
  Bold,
  Italic,
  Underline,
  List,
  ListOrdered,
  Link,
  AlignLeft,
  AlignCenter,
  AlignRight,
  Image as ImageIcon,
  AlertCircle,
  Settings,
  CheckCircle,
  TrendingUp,
  BookOpen,
  Target,
  Lightbulb,
  BarChart3,
  Wrench,
  PlayCircle,
  Award,
  Upload,
  FileImage,
  Eye,
  Palette,
  Sparkles,
  Download
} from "lucide-react";
import type { CaseStudy } from "@shared/schema";
// Components removed during refactoring - functionality moved to unified editor
import { type Theme } from "@shared/enhanced-theme-system";

// HTML sanitization function to prevent XSS attacks
function sanitizeHTML(html: string): string {
  if (!html) return '';
  
  // Remove script tags and event handlers
  let sanitized = html
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    .replace(/<iframe\b[^<]*(?:(?!<\/iframe>)<[^<]*)*<\/iframe>/gi, '')
    .replace(/<object\b[^<]*(?:(?!<\/object>)<[^<]*)*<\/object>/gi, '')
    .replace(/<embed\b[^<]*(?:(?!<\/embed>)<[^<]*)*<\/embed>/gi, '')
    .replace(/on\w+\s*=\s*["'][^"']*["']/gi, '')
    .replace(/javascript:/gi, '')
    .replace(/vbscript:/gi, '')
    .replace(/data:/gi, '')
    .replace(/<link\b[^<]*(?:(?!<\/link>)<[^<]*)*<\/link>/gi, '');
  
  // Allow only safe HTML tags and attributes
  const allowedTags = ['p', 'div', 'span', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'br', 'hr', 'ul', 'ol', 'li', 'strong', 'b', 'em', 'i', 'u', 's', 'blockquote', 'pre', 'code', 'img', 'a', 'table', 'thead', 'tbody', 'tr', 'td', 'th'];
  const allowedAttributes = ['href', 'src', 'alt', 'title', 'class', 'style', 'id', 'target'];
  
  // Basic tag filtering (this is a simplified version - in production, use a proper HTML sanitizer library)
  const tagRegex = /<(\/?)([a-zA-Z][a-zA-Z0-9]*)([^>]*)>/g;
  sanitized = sanitized.replace(tagRegex, (match, slash, tagName, attributes) => {
    const lowerTagName = tagName.toLowerCase();
    if (!allowedTags.includes(lowerTagName)) {
      return ''; // Remove disallowed tags
    }
    
    // Filter attributes
    const attrRegex = /(\w+)\s*=\s*["']([^"']*)["']/g;
    let filteredAttributes = '';
    let attrMatch;
    while ((attrMatch = attrRegex.exec(attributes)) !== null) {
      const [fullMatch, attrName, attrValue] = attrMatch;
      const lowerAttrName = attrName.toLowerCase();
      if (allowedAttributes.includes(lowerAttrName)) {
        // Additional security checks for specific attributes
        if (lowerAttrName === 'href' && !attrValue.startsWith('http') && !attrValue.startsWith('mailto:') && !attrValue.startsWith('tel:')) {
          continue; // Skip potentially dangerous href values
        }
        if (lowerAttrName === 'src' && !attrValue.startsWith('http') && !attrValue.startsWith('data:image/')) {
          continue; // Skip potentially dangerous src values
        }
        filteredAttributes += ` ${attrName}="${attrValue}"`;
      }
    }
    
    return `<${slash}${tagName}${filteredAttributes}>`;
  });
  
  return sanitized;
}

interface ExtractedImage {
  description: string;
  type: string;
  relevance: string;
  caption: string;
}

interface StructuredCaseStudyEditorProps {
  caseStudy: CaseStudy;
  onChange: (content: string) => void;
  onSectionChange?: (sectionType: string) => void;
  extractedImages?: ExtractedImage[];
}

interface CaseStudySection {
  id: string;
  title: string;
  type: string;
  icon: any;
  description: string;
  placeholder: string;
  content: string;
  required: boolean;
}

export default function StructuredCaseStudyEditor({ 
  caseStudy, 
  onChange, 
  onSectionChange,
  extractedImages = []
}: StructuredCaseStudyEditorProps) {
  console.log('StructuredCaseStudyEditor loaded with extracted images:', extractedImages.length, extractedImages);
  
  const [sections, setSections] = useState<CaseStudySection[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [selectedFont, setSelectedFont] = useState("Inter");
  const [selectedSize, setSelectedSize] = useState("16px");
  const [showFormattingToolbar, setShowFormattingToolbar] = useState<string>('');
  const [activeSection, setActiveSection] = useState<string>('');
  
  const { toast } = useToast();
  const [currentSection, setCurrentSection] = useState("problem");
  const [showProgress, setShowProgress] = useState(true);
  const [showSidebar, setShowSidebar] = useState(false);
  const [saveTimeout, setSaveTimeout] = useState<NodeJS.Timeout | null>(null);
  const [selectedTheme, setSelectedTheme] = useState<string>("modern-blue");
  const [content, setContent] = useState("");
  const editorRef = useRef<HTMLDivElement>(null);
  
  // Force LTR direction on editor
  useEffect(() => {
    const forceLTR = () => {
      const contentEditableElements = document.querySelectorAll('[contenteditable="true"]');
      contentEditableElements.forEach((element: any) => {
        if (element) {
          element.dir = 'ltr';
          element.style.direction = 'ltr';
          element.style.textAlign = 'left';
          element.style.unicodeBidi = 'normal';
          element.style.writingMode = 'horizontal-tb';
          
          // Also apply to all child elements
          const children = element.querySelectorAll('*');
          children.forEach((child: any) => {
            if (child) {
              child.style.direction = 'ltr';
              child.style.unicodeBidi = 'normal';
            }
          });
        }
      });
    };
    
    // Force LTR immediately and on content changes, but less frequently
    forceLTR();
    const interval = setInterval(forceLTR, 1000); // Check every 1 second instead of 100ms
    
    return () => clearInterval(interval);
  }, [currentSection]); // Remove content dependency to avoid constant re-renders

  // Apply theme changes when selectedTheme changes
  useEffect(() => {
    // Apply theme CSS variables dynamically
    const root = document.documentElement;
    const themeColors: { [key: string]: any } = {
      'modern-blue': {
        primary: '#7e55d6',
        secondary: '#64748B',
        accent: '#10B981',
        background: '#FFFFFF',
        surface: '#F8FAFC',
        text: '#1E293B',
        textSecondary: '#64748B',
        border: '#E2E8F0'
      },
      'elegant-green': {
        primary: '#10B981',
        secondary: '#6B7280',
        accent: '#7e55d6',
        background: '#FEFEFE',
        surface: '#F0FDF4',
        text: '#064E3B',
        textSecondary: '#6B7280',
        border: '#D1FAE5'
      },
      'corporate-dark': {
        primary: '#1F2937',
        secondary: '#6B7280',
        accent: '#F59E0B',
        background: '#111827',
        surface: '#1F2937',
        text: '#F9FAFB',
        textSecondary: '#9CA3AF',
        border: '#374151'
      },
      'creative-purple': {
        primary: '#8B5CF6',
        secondary: '#6B7280',
        accent: '#EC4899',
        background: '#FEFEFE',
        surface: '#FAF5FF',
        text: '#581C87',
        textSecondary: '#6B7280',
        border: '#E9D5FF'
      },
      'financial-gold': {
        primary: '#F59E0B',
        secondary: '#6B7280',
        accent: '#DC2626',
        background: '#FEFEFE',
        surface: '#FFFBEB',
        text: '#92400E',
        textSecondary: '#6B7280',
        border: '#FDE68A'
      },
      'medical-red': {
        primary: '#DC2626',
        secondary: '#6B7280',
        accent: '#059669',
        background: '#FEFEFE',
        surface: '#FEF2F2',
        text: '#7F1D1D',
        textSecondary: '#6B7280',
        border: '#FECACA'
      },
      'tech-cyan': {
        primary: '#06B6D4',
        secondary: '#6B7280',
        accent: '#8B5CF6',
        background: '#FEFEFE',
        surface: '#ECFEFF',
        text: '#164E63',
        textSecondary: '#6B7280',
        border: '#A5F3FC'
      },
      'minimal-gray': {
        primary: '#374151',
        secondary: '#9CA3AF',
        accent: '#6366F1',
        background: '#FEFEFE',
        surface: '#F9FAFB',
        text: '#111827',
        textSecondary: '#6B7280',
        border: '#E5E7EB'
      }
    };
    
    const theme = themeColors[selectedTheme] || themeColors['modern-blue'];
    
    root.style.setProperty('--theme-primary', theme.primary);
    root.style.setProperty('--theme-secondary', theme.secondary);
    root.style.setProperty('--theme-accent', theme.accent);
    root.style.setProperty('--theme-background', theme.background);
    root.style.setProperty('--theme-surface', theme.surface);
    root.style.setProperty('--theme-text', theme.text);
    root.style.setProperty('--theme-text-secondary', theme.textSecondary);
    root.style.setProperty('--theme-border', theme.border);
    
    console.log('✅ Applied theme:', selectedTheme);
  }, [selectedTheme]);

  // Mandatory 7 sections for all case studies
  const mandatorySections: CaseStudySection[] = [
    {
      id: "problem",
      title: "Problem / Objective",
      type: "problem",
      icon: AlertCircle,
      description: "Define the core problem, challenge, or objective that needed to be addressed",
      placeholder: "What was the main problem or objective? What challenges did the client face?",
      content: "",
      required: true
    },
    {
      id: "constraints",
      title: "Constraints / Requirements",
      type: "constraints",
      icon: Settings,
      description: "Outline the limitations, requirements, and boundaries of the project",
      placeholder: "What were the key constraints? Budget, timeline, technical requirements, business requirements?",
      content: "",
      required: true
    },
    {
      id: "approach",
      title: "Approach / Strategy",
      type: "approach",
      icon: Target,
      description: "Describe the strategic approach and methodology used to tackle the problem",
      placeholder: "What approach did you take? What was your strategy and methodology?",
      content: "",
      required: true
    },
    {
      id: "solution",
      title: "Solution",
      type: "solution",
      icon: Lightbulb,
      description: "Present the solution design and key features",
      placeholder: "What solution did you design? What were the key features and components?",
      content: "",
      required: true
    },
    {
      id: "implementation",
      title: "Implementation / Execution",
      type: "implementation",
      icon: PlayCircle,
      description: "Detail how the solution was implemented and executed",
      placeholder: "How was the solution implemented? What was the execution process?",
      content: "",
      required: true
    },
    {
      id: "results",
      title: "Results / Impact",
      type: "results",
      icon: TrendingUp,
      description: "Showcase the outcomes, metrics, and business impact",
      placeholder: "What were the results? Include metrics, KPIs, and measurable outcomes.",
      content: "",
      required: true
    },
    {
      id: "learnings",
      title: "Key Learnings / Next Steps",
      type: "learnings",
      icon: BookOpen,
      description: "Reflect on lessons learned and outline future recommendations",
      placeholder: "What were the key learnings? What would you do differently? What are the next steps?",
      content: "",
      required: true
    }
  ];

  const [sections, setSections] = useState<CaseStudySection[]>(mandatorySections);

  // Initialize sections with existing content
  useEffect(() => {
    if (!caseStudy) return;
    
    try {
      if (caseStudy?.content && typeof caseStudy.content === 'object' && 'sections' in caseStudy.content) {
        const existingSections = (caseStudy.content as any).sections;
        if (Array.isArray(existingSections)) {
          const updatedSections = mandatorySections.map(section => {
            const existingSection = existingSections.find(
              (s: any) => s.type === section.type || s.id === section.id
            );
            
            // Clean up any undefined images in content
            let cleanContent = existingSection?.content || "";
            if (cleanContent.includes('src="undefined"')) {
              console.log(`🧹 Cleaning up undefined images in ${section.id} section`);
              cleanContent = cleanContent.replace(/<img[^>]*src="undefined"[^>]*>/g, '');
            }
            
            return {
              ...section,
              content: cleanContent
            };
          });
          setSections(updatedSections);
          
          // Set initial content to the current section content
          const currentSectionData = updatedSections.find(s => s.id === currentSection);
          if (currentSectionData) {
            setContent(currentSectionData.content);
          }
        }
      } else if (typeof caseStudy?.content === 'string') {
        // Handle legacy string content format
        setContent(caseStudy.content || "");
      } else {
        // Initialize with empty content if no existing content
        const currentSectionData = sections.find(s => s.id === currentSection);
        if (currentSectionData) {
          setContent(currentSectionData.content || "");
        }
      }
    } catch (error) {
      console.error('Error initializing case study content:', error);
      // Fallback to empty content
      setContent("");
    }
  }, [caseStudy?.id, currentSection]); // Use caseStudy.id instead of full caseStudy to avoid unnecessary re-renders

  const handleFormatting = (command: string, value?: string) => {
    document.execCommand(command, false, value);
  };



  const updateSectionContent = (sectionId: string, content: string) => {
    if (!caseStudy?.id) {
      console.warn('Cannot update section content: no case study ID');
      return;
    }
    
    try {
      const updatedSections = sections.map(section =>
        section.id === sectionId ? { ...section, content } : section
      );
      setSections(updatedSections);
      
      // Create structured content object for proper saving
      const structuredContent = {
        sections: updatedSections.map(section => ({
          id: section.id,
          title: section.title,
          content: section.content,
          type: section.type
        }))
      };
      
      // Debounced auto-save to preserve images and HTML content
      if (saveTimeout) {
        clearTimeout(saveTimeout);
      }
      
      const newTimeout = setTimeout(async () => {
        try {
          console.log(`💾 Auto-saving case study ${caseStudy.id} with structured content...`);
          const response = await fetch(`/api/case-studies/${caseStudy.id}`, {
            method: 'PATCH',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              content: structuredContent,
              lastModified: new Date().toISOString()
            }),
          });
          
          if (response.ok) {
            console.log('✅ Content auto-saved successfully with images preserved');
          } else {
            console.error('❌ Auto-save failed:', response.status, response.statusText);
          }
        } catch (error) {
          console.error('❌ Auto-save network error:', error);
        }
      }, 1500);
      
      setSaveTimeout(newTimeout);
      
      // Notify parent component
      onChange(JSON.stringify(structuredContent));
      onSectionChange?.(sectionId);
    } catch (error) {
      console.error('Error updating section content:', error);
    }
  };

  const selectSection = (sectionId: string) => {
    // Save current section content before switching
    if (currentSection !== sectionId) {
      updateSectionContent(currentSection, content);
    }
    
    setCurrentSection(sectionId);
    onSectionChange?.(sectionId);
    
    // Load new section content
    const newSectionData = sections.find(s => s.id === sectionId);
    if (newSectionData) {
      setContent(newSectionData.content);
    }
  };

  const getCompletionPercentage = () => {
    const completedSections = sections.filter(section => 
      section.content.trim().length > 50 // At least 50 characters
    ).length;
    return Math.round((completedSections / sections.length) * 100);
  };

  const currentSectionData = sections.find(s => s.id === currentSection);

  return (
    <div className="flex h-full min-h-[700px]">
      {/* Sections Sidebar */}
      {showSidebar && (
        <div className="w-80 bg-gray-50 border-r border-gray-200 overflow-y-auto">
        <div className="p-4">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-gray-900">Case Study Sections</h3>
            <button
              onClick={() => setShowProgress(!showProgress)}
              className="text-xs text-gray-500 hover:text-gray-700 flex items-center gap-1"
            >
              <span>{getCompletionPercentage()}% complete</span>
              <Eye className="h-3 w-3" />
            </button>
          </div>
          
          <div className="space-y-2">
            {sections.map((section, index) => (
              <button
                key={section.id}
                onClick={() => selectSection(section.id)}
                className={`w-full text-left p-3 rounded-lg border transition-colors ${
                  currentSection === section.id
                    ? "border-purple-500 bg-purple-50"
                    : "border-gray-200 bg-white hover:bg-gray-50"
                }`}
              >
                <div className="flex items-start gap-3">
                  <div className={`p-1.5 rounded ${
                    currentSection === section.id ? "bg-blue-100" : "bg-gray-100"
                  }`}>
                    {React.createElement(section.icon, { 
                      className: `h-4 w-4 ${
                        currentSection === section.id ? "text-blue-600" : "text-gray-600"
                      }` 
                    })}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-medium text-gray-500">
                        {String(index + 1).padStart(2, '0')}
                      </span>
                      <h4 className="font-medium text-sm text-gray-900 truncate">
                        {section.title}
                      </h4>
                      {section.content.trim().length > 50 && (
                        <CheckCircle className="h-4 w-4 text-green-500 flex-shrink-0" />
                      )}
                    </div>
                    <p className="text-xs text-gray-600 mt-1 line-clamp-2">
                      {section.description}
                    </p>
                  </div>
                </div>
              </button>
            ))}
          </div>
          
          {/* Progress Overview - Toggleable */}
          {showProgress && (
            <div className="mt-6 p-3 bg-white rounded-lg border border-gray-200">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-gray-700">Overall Progress</span>
                <span className="text-sm text-gray-500">{getCompletionPercentage()}%</span>
              </div>
              <Progress value={getCompletionPercentage()} className="h-2" />
              <div className="mt-2 text-xs text-gray-500">
                {sections.filter(s => s.content.trim().length > 50).length} of {sections.length} sections completed
              </div>
            </div>
          )}
        </div>
        </div>
      )}

      {/* Main Editor */}
      <div className="flex-1 flex flex-col">
        {/* Toolbar */}
        <div className="bg-gray-50 border-b border-gray-200 p-3">
        <div className="flex items-center gap-2 flex-wrap">
          {/* Sidebar Toggle */}
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={() => setShowSidebar(!showSidebar)}
            className="h-8 w-8 p-0"
            title={showSidebar ? "Hide sections" : "Show sections"}
          >
            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </Button>

          <Separator orientation="vertical" className="h-6" />
          {/* Font and Size */}
          <Select value={selectedFont} onValueChange={setSelectedFont}>
            <SelectTrigger className="w-24 h-8">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Inter">Inter</SelectItem>
              <SelectItem value="Arial">Arial</SelectItem>
              <SelectItem value="Helvetica">Helvetica</SelectItem>
              <SelectItem value="Times">Times</SelectItem>
            </SelectContent>
          </Select>

          <Select value={selectedSize} onValueChange={setSelectedSize}>
            <SelectTrigger className="w-16 h-8">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="12px">12px</SelectItem>
              <SelectItem value="14px">14px</SelectItem>
              <SelectItem value="16px">16px</SelectItem>
              <SelectItem value="18px">18px</SelectItem>
              <SelectItem value="20px">20px</SelectItem>
            </SelectContent>
          </Select>

          <Separator orientation="vertical" className="h-6" />

          {/* Formatting Buttons */}
          <Button variant="ghost" size="sm" onClick={() => handleFormatting("bold")} className="h-8 w-8 p-0">
            <Bold className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="sm" onClick={() => handleFormatting("italic")} className="h-8 w-8 p-0">
            <Italic className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="sm" onClick={() => handleFormatting("underline")} className="h-8 w-8 p-0">
            <Underline className="h-4 w-4" />
          </Button>

          <Separator orientation="vertical" className="h-6" />

          {/* Lists */}
          <Button
            variant="ghost"
            size="sm"
            onClick={() => handleFormatting("insertUnorderedList")}
            className="h-8 w-8 p-0"
          >
            <List className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => handleFormatting("insertOrderedList")}
            className="h-8 w-8 p-0"
          >
            <ListOrdered className="h-4 w-4" />
          </Button>

          <Separator orientation="vertical" className="h-6" />

          {/* Alignment */}
          <Button variant="ghost" size="sm" onClick={() => handleFormatting("justifyLeft")} className="h-8 w-8 p-0">
            <AlignLeft className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="sm" onClick={() => handleFormatting("justifyCenter")} className="h-8 w-8 p-0">
            <AlignCenter className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="sm" onClick={() => handleFormatting("justifyRight")} className="h-8 w-8 p-0">
            <AlignRight className="h-4 w-4" />
          </Button>

          <Separator orientation="vertical" className="h-6" />

          {/* Insert */}
          <Button
            variant="ghost"
            size="sm"
            onClick={() => handleFormatting("createLink", prompt("Enter URL:") || "")}
            className="h-8 w-8 p-0"
          >
            <Link className="h-4 w-4" />
          </Button>
          
          <Separator orientation="vertical" className="h-6" />
          
          <Button
            variant="ghost"
            size="sm"
            className="flex items-center space-x-1"
            title="Theme options available in unified editor"
            disabled
          >
            <Palette className="h-4 w-4" />
          </Button>
          
          <Button
            variant="ghost"
            size="sm"
            className="flex items-center space-x-1"
            title="AI assistance available in unified editor"
            disabled
          >
            <Sparkles className="h-4 w-4" />
          </Button>
          
          <Button
            variant="ghost"
            size="sm"
            className="flex items-center space-x-1"
            title="Export options available in unified editor"
            disabled
          >
            <Download className="h-4 w-4" />
          </Button>
          
          <Button
            variant="ghost"
            size="sm"
            className="flex items-center space-x-1"
            title="Image editing available in unified editor"
            disabled
          >
            <ImageIcon className="h-4 w-4" />
          </Button>

        </div>
      </div>

      {/* Current Section Content */}
      <div className="case-study-section-header px-6 py-4 border-b">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg" style={{ backgroundColor: 'var(--theme-surface)' }}>
            {React.createElement(currentSectionData?.icon || AlertCircle, { className: "section-icon h-5 w-5" })}
          </div>
          <div>
            <h3 className="case-study-section-title font-semibold">{currentSectionData?.title}</h3>
            <p className="case-study-section-description text-sm">{currentSectionData?.description}</p>
          </div>
        </div>
      </div>

      {/* Editor */}
      <div className="case-study-editor-content flex-1 overflow-hidden">
        <div
          ref={editorRef}
          contentEditable
          suppressContentEditableWarning={true}
          onInput={(e) => {
            const target = e.currentTarget as HTMLElement;
            if (!target) return;
            
            // Force LTR direction on every input
            target.dir = 'ltr';
            target.style.direction = 'ltr';
            target.style.textAlign = 'left';
            target.style.unicodeBidi = 'normal';
            
            const newContent = target.innerHTML;
            console.log(`📝 Content updated for section ${currentSection}: ${newContent.length} chars`);
            setContent(newContent);
            updateSectionContent(currentSection, newContent);
          }}
          onKeyDown={(e) => {
            // Force LTR after any key press
            const target = e.currentTarget as HTMLElement;
            if (target) {
              target.dir = 'ltr';
              target.style.direction = 'ltr';
              target.style.textAlign = 'left';
            }
          }}
          onPaste={(e) => {
            e.preventDefault();
            // Clean pasted content of RTL markers
            const paste = (e.clipboardData || (window as any).clipboardData).getData('text/plain');
            const cleanPaste = paste.replace(/[\u200E\u200F\u202A\u202B\u202C\u202D\u202E]/g, ''); // Remove RTL markers
            document.execCommand('insertText', false, cleanPaste);
          }}
          onDrop={async (e) => {
            e.preventDefault();
            e.stopPropagation();
            console.log('🎯 Drop event triggered');
            
            // Get the contenteditable div that should receive the drop
            const contentEditableDiv = e.currentTarget as HTMLElement;
            if (!contentEditableDiv) {
              console.error('❌ No contenteditable target found');
              return;
            }
            
            // Save current selection to restore cursor position
            const selection = window.getSelection();
            let savedRange = null;
            if (selection && selection.rangeCount > 0) {
              savedRange = selection.getRangeAt(0).cloneRange();
            }
            
            // Handle file drops (images from computer)
            const files = Array.from(e.dataTransfer.files);
            const imageFiles = files.filter(file => file.type.startsWith('image/'));
            
            if (imageFiles.length > 0) {
              console.log(`📁 Processing ${imageFiles.length} file drops`);
              for (const imageFile of imageFiles) {
                try {
                  // Convert to base64 and insert
                  const reader = new FileReader();
                  reader.onload = (event) => {
                    const imageUrl = event.target?.result as string;
                    const imageHtml = `<img src="${imageUrl}" alt="${imageFile.name}" style="max-width: 100%; height: auto; margin: 16px 0; border-radius: 8px; cursor: move; display: block;" draggable="true" data-image-id="file-${Date.now()}-${Math.random().toString(36).substr(2, 9)}" />`;
                    
                    // Get drop position within the contenteditable div
                    const dropX = e.clientX;
                    const dropY = e.clientY;
                    const targetElement = document.elementFromPoint(dropX, dropY);
                    
                    if (targetElement && contentEditableDiv.contains(targetElement)) {
                      // Create range at drop position
                      const range = document.createRange();
                      
                      if (targetElement.nodeType === Node.TEXT_NODE) {
                        const textNode = targetElement as unknown as Text;
                        range.setStart(textNode, textNode.length);
                      } else {
                        range.setStart(targetElement, 0);
                      }
                      
                      const tempDiv = document.createElement('div');
                      tempDiv.innerHTML = imageHtml;
                      const imageElement = tempDiv.firstChild as HTMLElement;
                      range.insertNode(imageElement);
                      
                      // Update content and save
                      const newContent = contentEditableDiv.innerHTML;
                      setContent(newContent);
                      updateSectionContent(currentSection, newContent);
                      
                      // Restore cursor position after brief delay
                      setTimeout(() => {
                        if (savedRange && selection) {
                          selection.removeAllRanges();
                          selection.addRange(savedRange);
                        }
                      }, 10);
                      
                      console.log('✅ File image inserted and saved');
                    }
                  };
                  reader.readAsDataURL(imageFile);
                } catch (error) {
                  console.error('Error handling dropped image:', error);
                }
              }
            } else {
              // Handle image reordering within editor
              const draggedElement = document.querySelector('[data-dragging="true"]');
              if (draggedElement) {
                console.log('🔄 Repositioning existing image');
                const dropTarget = e.target as HTMLElement;
                
                // Ensure we're working within the same contenteditable area and not dropping on itself
                if (contentEditableDiv.contains(dropTarget) && 
                    draggedElement.parentNode && 
                    dropTarget !== draggedElement &&
                    !draggedElement.contains(dropTarget)) {
                  // Store the dragged element's current position
                  const nextSiblingElement = draggedElement.nextSibling;
                  const parentElement = draggedElement.parentNode;
                  
                  try {
                    
                    // Remove from current position (temporarily)
                    draggedElement.parentNode?.removeChild(draggedElement);
                    
                    // Find the best insertion point
                    let insertionPoint: Node;
                    let insertBefore: Node | null = null;
                    
                    if (dropTarget.nodeType === Node.TEXT_NODE) {
                      insertionPoint = dropTarget.parentNode!;
                      insertBefore = dropTarget;
                    } else if (dropTarget.tagName === 'IMG') {
                      // Dropping near another image - insert before it
                      insertionPoint = dropTarget.parentNode!;
                      insertBefore = dropTarget;
                    } else {
                      // Dropping in a container - append to it
                      insertionPoint = dropTarget;
                      insertBefore = null;
                    }
                    
                    // Insert at new position
                    if (insertBefore) {
                      insertionPoint.insertBefore(draggedElement, insertBefore);
                    } else {
                      insertionPoint.appendChild(draggedElement);
                    }
                    
                    draggedElement.removeAttribute('data-dragging');
                    
                    // Update content and save
                    const newContent = contentEditableDiv.innerHTML;
                    setContent(newContent);
                    updateSectionContent(currentSection, newContent);
                    
                    // Restore cursor position after brief delay
                    setTimeout(() => {
                      if (savedRange && selection) {
                        selection.removeAllRanges();
                        selection.addRange(savedRange);
                      }
                    }, 10);
                    
                    console.log('✅ Image repositioned and saved');
                  } catch (error) {
                    console.error('Error repositioning image:', error);
                    // Restore to original position if possible
                    try {
                      if (nextSiblingElement && parentElement) {
                        parentElement.insertBefore(draggedElement, nextSiblingElement);
                      } else if (parentElement) {
                        parentElement.appendChild(draggedElement);
                      }
                    } catch (restoreError) {
                      console.error('Failed to restore image position:', restoreError);
                    }
                    // Cleanup on error
                    draggedElement.removeAttribute('data-dragging');
                  }
                } else {
                  console.log('❌ Invalid drop target, keeping image in place');
                  draggedElement.removeAttribute('data-dragging');
                }
              }
            }
          }}
          onDragStart={(e) => {
            const target = e.target as HTMLElement;
            if (target.tagName === 'IMG') {
              e.stopPropagation();
              target.setAttribute('data-dragging', 'true');
              target.style.opacity = '0.5';
              target.style.pointerEvents = 'none';
              target.style.transform = 'scale(0.95)';
              
              // Set drag data
              e.dataTransfer.setData('text/plain', 'image-reorder');
              e.dataTransfer.effectAllowed = 'move';
              
              // Create drag image
              const dragImg = target.cloneNode(true) as HTMLElement;
              dragImg.style.opacity = '0.7';
              dragImg.style.transform = 'scale(0.8)';
              e.dataTransfer.setDragImage(dragImg, 50, 50);
              
              console.log('🖼️ Started dragging image:', target.getAttribute('data-image-id') || 'unknown');
            }
          }}
          onDragEnd={(e) => {
            const target = e.target as HTMLElement;
            if (target.tagName === 'IMG') {
              e.stopPropagation();
              target.removeAttribute('data-dragging');
              target.style.opacity = '1';
              target.style.pointerEvents = 'auto';
              target.style.transform = 'scale(1)';
              console.log('🖼️ Finished dragging image');
            }
          }}

          data-placeholder={currentSectionData?.placeholder || "Start writing your content here..."}
          className="w-full h-full min-h-[500px] border-0 focus:ring-0 focus:border-0 shadow-none overflow-y-auto prose prose-lg max-w-none
          [&:empty:before]:content-[attr(data-placeholder)] [&:empty:before]:opacity-50 [&:empty:before]:pointer-events-none"
          dir="ltr"
          style={{ 
            fontFamily: `var(--theme-font-family, ${selectedFont})`, 
            fontSize: selectedSize,
            color: 'var(--theme-text)',
            padding: 'var(--theme-spacing)',
            direction: 'ltr',
            textAlign: 'left',
            unicodeBidi: "normal",
            writingMode: "horizontal-tb"
          }}
          dangerouslySetInnerHTML={{ __html: sanitizeHTML(content || '') }}
        />
      </div>
      </div>
    </div>
  );
}
