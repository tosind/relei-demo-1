import React, { useState, useEffect, useRef, useCallback } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@/components/ui/breadcrumb";
import { 
  Bold, Italic, Underline, List, ListOrdered, Link, AlignLeft, AlignCenter, AlignRight,
  Image as ImageIcon, AlertCircle, Settings, CheckCircle, TrendingUp, BookOpen, Target,
  Lightbulb, BarChart3, Wrench, PlayCircle, Award, Upload, FileImage, Eye, Download,
  ChevronDown, Sparkles, Calendar, Paintbrush, FileText, MoreHorizontal, Save, ArrowLeft, X,
  Home, ChevronRight, FileSliders, Code, Linkedin, Mail, Menu as MenuIcon, Bookmark as BookmarkIcon,
  FileText as FileTextIcon, User as UserIcon, Settings as SettingsIcon, Home as HomeIcon
} from "lucide-react";
import type { CaseStudy } from "@shared/schema";
import Sidebar from "./sidebar";
import LeftSidebar from "./left-sidebar";
import PreviewModal from "./preview-modal";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { type Theme } from "@shared/enhanced-theme-system";
import { BlockEditor } from './block-editor';
import { AIWritingAssistant } from './ai-writing-assistant';
import AIImageGenerator from './ai-image-generator';
import { SmartImagePlaceholder } from './smart-image-placeholder';
import StructuredCaseStudyView from './structured-case-study-view-clean';
import SeamlessStructuredEditor from './seamless-structured-editor';
import CleanStructuredEditor from './clean-structured-editor';
import StructuredCaseStudyEditor from './structured-case-study-editor-clean';
import { StructuredCaseStudyEditorAccurate } from './structured-case-study-editor-accurate';
import { parseContentToBlocks as parseContentToBlocksUtil } from '../utils/content-parser';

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

// Content filtering function to remove unwanted text
function isUnwantedContent(text: string): boolean {
  const lowerText = text.toLowerCase();
  
  // Copyright and legal notices
  const unwantedPatterns = [
    /©\s*\d{4}\s*[^.]*\.?\s*all\s*rights\s*reserved/i,
    /confidential/i,
    /proprietary/i,
    /internal\s*use\s*only/i,
    /do\s*not\s*distribute/i,
    /page\s*\d+\s*of\s*\d+/i,
    /document\s*generated\s*on/i,
    /this\s*document\s*contains\s*confidential/i,
    /service\s*now/i,
    /salesforce/i,
    /microsoft/i,
    /adobe/i,
    /oracle/i,
    /ibm/i,
    /sap/i,
    /workday/i,
    /servicenow,\s*inc/i,
    /salesforce,\s*inc/i,
    /microsoft\s*corporation/i,
    /adobe\s*inc/i,
    /oracle\s*corporation/i,
    /ibm\s*corporation/i,
    /sap\s*se/i,
    /workday,\s*inc/i
  ];
  
  // Check if text matches any unwanted pattern
  for (const pattern of unwantedPatterns) {
    if (pattern.test(text)) {
      return true;
    }
  }
  
  // Check for very short legal text
  if (text.length < 100 && (
    lowerText.includes('rights reserved') ||
    lowerText.includes('confidential') ||
    lowerText.includes('proprietary') ||
    lowerText.includes('internal use only')
  )) {
    return true;
  }
  
  // Check for repeated company names (likely headers/footers)
  const companyNames = ['servicenow', 'salesforce', 'microsoft', 'adobe', 'oracle', 'ibm', 'sap', 'workday'];
  const companyNameCount = companyNames.reduce((count, name) => {
    return count + (lowerText.match(new RegExp(name, 'g')) || []).length;
  }, 0);
  
  if (companyNameCount > 2) {
    return true;
  }
  
  return false;
}

interface ExtractedImage {
  description: string;
  type: string;
  relevance: string;
  caption: string;
}

interface UnifiedCaseStudyEditorProps {
  selectedCaseStudyId?: string;
  caseStudy?: CaseStudy;
  onChange?: (content: string) => void;
  onSectionChange?: (sectionType: string) => void;
  extractedImages?: ExtractedImage[];
  mode?: "structured" | "simple" | "clean";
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

export default function UnifiedCaseStudyEditor({ 
  selectedCaseStudyId,
  caseStudy: propCaseStudy,
  onChange,
  onSectionChange,
  extractedImages = [],
  mode = "structured"
}: UnifiedCaseStudyEditorProps) {
  const [, setLocation] = useLocation();
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [isExportMenuOpen, setIsExportMenuOpen] = useState(false);
  const [saveStatus, setSaveStatus] = useState<"saved" | "saving" | "error">("saved");
  const [showAIAssistant, setShowAIAssistant] = useState(false);
  const [isAIAssistantOpen, setIsAIAssistantOpen] = useState(false);
  const [isImageGeneratorOpen, setIsImageGeneratorOpen] = useState(false);
  const [isPlaceholderGeneratorOpen, setIsPlaceholderGeneratorOpen] = useState(false);
  const [viewMode, setViewMode] = useState<'raw' | 'structured'>('structured');
  const [selectedFont, setSelectedFont] = useState("Inter");
  const [selectedSize, setSelectedSize] = useState("16px");
  const [currentSection, setCurrentSection] = useState("problem");
  const [showProgress, setShowProgress] = useState(true);
  const [showSidebar, setShowSidebar] = useState(false);
  const [saveTimeout, setSaveTimeout] = useState<NodeJS.Timeout | null>(null);
  const [selectedTheme, setSelectedTheme] = useState<string>("modern-blue");
  const [content, setContent] = useState("");
  const [isContentInitialized, setIsContentInitialized] = useState(false);
  const [rawExtractedContent, setRawExtractedContent] = useState<string>('');
  const [currentContent, setCurrentContent] = useState("");
  const [currentSectionType, setCurrentSectionType] = useState("overview");
  const [editorMode, setEditorMode] = useState<"content" | "design">("content");
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [tempTitle, setTempTitle] = useState("");
  const [titleSaveTimeout, setTitleSaveTimeout] = useState<NodeJS.Timeout | null>(null);
  const editorRef = useRef<HTMLTextAreaElement | HTMLDivElement>(null);
  
  const queryClient = useQueryClient();
  const { toast } = useToast();

  // Fetch case study data if ID is provided
  const { data: currentCaseStudy, isLoading } = useQuery<CaseStudy>({
    queryKey: ["/api/case-studies", selectedCaseStudyId],
    enabled: !!selectedCaseStudyId && !propCaseStudy
  });

  // Use prop case study or fetched data
  const caseStudy = propCaseStudy || currentCaseStudy;
  
  // Debug logging
  useEffect(() => {
    if (caseStudy) {
      console.log('🔍 CASE STUDY LOADED:', {
        id: caseStudy.id,
        title: caseStudy.title,
        contentType: typeof caseStudy.content,
        hasBlocks: !!(caseStudy.content && typeof caseStudy.content === 'object' && 'blocks' in caseStudy.content),
        blocksCount: (caseStudy.content && typeof caseStudy.content === 'object' && 'blocks' in caseStudy.content && Array.isArray((caseStudy.content as any).blocks)) ? (caseStudy.content as any).blocks.length : 0,
        contentPreview: typeof caseStudy.content === 'string' 
          ? caseStudy.content.substring(0, 200) 
          : JSON.stringify(caseStudy.content).substring(0, 200)
      });
    }
  }, [caseStudy]);

  // Fetch extracted images
  const { data: imageData } = useQuery({
    queryKey: ["/api/case-studies", selectedCaseStudyId, "extracted-images"],
    queryFn: async () => {
      if (!selectedCaseStudyId) return [];
      try {
        const response = await fetch(`/api/case-studies/${selectedCaseStudyId}/extracted-images`);
        return await response.json();
      } catch (error) {
        return [];
      }
    },
    enabled: !!selectedCaseStudyId
  });

  // Fetch raw extracted content from uploaded files
  const { data: rawContentData } = useQuery({
    queryKey: ["/api/uploads", { caseStudyId: selectedCaseStudyId }],
    queryFn: async () => {
      if (!selectedCaseStudyId) return [];
      try {
        const response = await fetch(`/api/uploads?caseStudyId=${selectedCaseStudyId}`);
        return await response.json();
      } catch (error) {
        return [];
      }
    },
    enabled: !!selectedCaseStudyId
  });

  // Mandatory 7 sections for structured mode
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
      placeholder: "What was your solution? How did it address the problem?",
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

  // Clean, simple content parsing using utility function
  const parseContentToBlocks = useCallback((content: any) => {
    // Handle arrays of blocks directly
    if (Array.isArray(content) && content.length > 0 && content[0]?.id && content[0]?.type) {
      console.log('✅ Content is already blocks array:', content.length);
      return content.slice(0, 10); // Limit to prevent UI issues
    }
    
    // Check if content is a JSON string of blocks
    if (typeof content === 'string' && content.startsWith('[') && content.endsWith(']')) {
      try {
        const parsed = JSON.parse(content);
        if (Array.isArray(parsed) && parsed.length > 0 && parsed[0]?.id && parsed[0]?.type) {
          console.log('✅ Parsed JSON string to blocks array:', parsed.length);
          return parsed;
        }
      } catch (e) {
        console.log('Failed to parse JSON blocks:', e);
      }
    }
    
    // Convert to string for parsing
    let contentStr: string;
    if (typeof content === 'string') {
      contentStr = content;
    } else if (typeof content === 'object') {
      contentStr = JSON.stringify(content);
    } else {
      contentStr = String(content || '');
    }
    
    // Use the clean utility function for parsing
    return parseContentToBlocksUtil(contentStr);
  }, []);

  // Simple helper for large content - not needed with new parsing
  const parseHugeContentToBlocks = useCallback((content: string) => {
    return parseContentToBlocksUtil(content);
  }, []);


  const serializeBlocksToContent = (blocks: any[]) => {
    return blocks.map(block => {
      const styles = [
        `font-size: ${block.styles?.fontSize || '16px'}`,
        `text-align: ${block.styles?.textAlign || 'left'}`,
        `font-weight: ${block.styles?.fontWeight || 'normal'}`,
        `font-style: ${block.styles?.fontStyle || 'normal'}`,
        `text-decoration: ${block.styles?.textDecoration || 'none'}`,
        `color: ${block.styles?.color || '#000000'}`,
        `font-family: ${block.styles?.fontFamily || 'Inter'}`
      ].join('; ');

      // Helper function to safely convert content to string
      const safeContentToString = (content: any): string => {
        if (typeof content === 'string') return content;
        if (content === null || content === undefined) return '';
        if (typeof content === 'object') {
          try {
            return JSON.stringify(content);
          } catch {
            return String(content);
          }
        }
        return String(content);
      };

      switch (block.type) {
        case 'text':
          const textContent = safeContentToString(block.content);
          return `<p style="${styles}">${textContent}</p>`;
        case 'heading':
          const headingContent = safeContentToString(block.content);
          return `<h2 style="${styles}">${headingContent}</h2>`;
        case 'list':
          const listContent = safeContentToString(block.content);
          const listTag = block.styles?.listType === 'numbered' ? 'ol' : 'ul';
          const items = listContent
            .split('\n')
            .filter((item: string) => item.trim())
            .map((item: string) => {
              const cleanItem = item.replace(/^[•\-\*]\s*|^\d+\.\s*/, '').trim();
              return `<li>${cleanItem}</li>`;
            })
            .join('');
          return `<${listTag} style="${styles}">${items}</${listTag}>`;
        case 'image':
          const imageContent = safeContentToString(block.content);
          return `<img src="${imageContent}" alt="Content image" style="max-width: 100%; height: auto;" />`;
        case 'columns':
          try {
            const contentStr = safeContentToString(block.content);
            const columns = contentStr ? JSON.parse(contentStr) : [];
            const columnCount = block.styles?.columnCount || 2;
            
            const columnsHtml = columns.map((column: any) => {
              const itemsHtml = column.items?.map((item: any) => {
                const itemContent = safeContentToString(item.content);
                switch (item.type) {
                  case 'heading':
                    return `<h3 style="${styles}">${itemContent}</h3>`;
                  case 'image':
                    return `<img src="${itemContent}" alt="Column image" style="max-width: 100%; height: auto;" />`;
                  default: // text
                    return `<p style="${styles}">${itemContent}</p>`;
                }
              }).join('') || '';
              
              return `<div style="flex: 1; min-height: 120px;">${itemsHtml}</div>`;
            }).join('');
            
            return `<div style="display: flex; gap: 24px; min-height: 120px;">${columnsHtml}</div>`;
          } catch (error) {
            console.error('Error serializing columns:', error);
            return `<div>Column content (serialization error)</div>`;
          }
        default:
          return '';
      }
    }).join('\n');
  };

  // Initialize content when section changes
  useEffect(() => {
    const currentSectionData = sections.find(s => s.id === currentSection);
    if (currentSectionData) {
      const contentStr = typeof currentSectionData.content === 'string' 
        ? currentSectionData.content 
        : JSON.stringify(currentSectionData.content || '');
      console.log('Setting content for section:', currentSection, contentStr.substring(0, 100));
      setContent(contentStr);
    }
  }, [currentSection, sections]);
  
  // Force content update when sections are updated
  useEffect(() => {
    if (sections.length > 0 && currentSection === 'problem' && sections[0].content) {
      const contentStr = typeof sections[0].content === 'string' 
        ? sections[0].content 
        : JSON.stringify(sections[0].content || '');
      console.log('🔥 Force setting content from sections[0]:', contentStr.substring(0, 100));
      setContent(contentStr);
    }
  }, [sections]);

  // Lightweight LTR enforcement - only when content changes
  useEffect(() => {
    const enforceDirection = () => {
      const contentEditableElements = document.querySelectorAll('[contenteditable="true"]');
      contentEditableElements.forEach((element: any) => {
        if (element) {
          element.style.setProperty('direction', 'ltr', 'important');
          element.style.setProperty('unicode-bidi', 'embed', 'important');
          element.style.setProperty('text-align', 'left', 'important');
          element.dir = 'ltr';
        }
      });
    };
    
    // Only run when content actually changes
    enforceDirection();
  }, [content, currentSection]);

  // Apply theme changes
  useEffect(() => {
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
      }
    };
    
    const theme = themeColors[selectedTheme] || themeColors['modern-blue'];
    
    Object.entries(theme).forEach(([key, value]) => {
      root.style.setProperty(`--theme-${key.replace(/([A-Z])/g, '-$1').toLowerCase()}`, value as string);
    });
    
    console.log('✅ Applied theme:', selectedTheme);
  }, [selectedTheme]);

  // Initialize sections with existing content
  useEffect(() => {
    if (!caseStudy) return;
    
    console.log('🔄 Loading case study content from database:', {
      contentType: typeof caseStudy.content,
      contentSize: typeof caseStudy.content === 'string' 
        ? caseStudy.content.length 
        : (caseStudy.content && typeof caseStudy.content === 'object' && 'blocks' in caseStudy.content && Array.isArray((caseStudy.content as any).blocks)) ? (caseStudy.content as any).blocks.length : 0,
      caseStudyId: caseStudy.id
    });
    
    try {
      if (caseStudy?.content && typeof caseStudy.content === 'object') {
        // Handle both old and new content structures
        let sectionsData = [];
        
        if ('sections' in caseStudy.content) {
          sectionsData = (caseStudy.content as any).sections;
        } else if (Array.isArray(caseStudy.content)) {
          sectionsData = caseStudy.content;
        }
        
        if (Array.isArray(sectionsData)) {
          // Check if these are AI-generated structured sections
          const hasAIGeneratedSections = sectionsData.some((section: any) => 
            ['challenge', 'approach', 'solution', 'implementation', 'results'].includes(section.id)
          );
          
          if (hasAIGeneratedSections) {
            // Preserve AI-generated sections exactly as they are
            console.log('🤖 Found AI-generated structured content, preserving sections');
            setSections(sectionsData.map((section: any) => ({
              id: section.id,
              title: section.title,
              content: section.content || "",
              type: section.type || section.id
            })));
          } else {
            // Map to mandatory sections for regular content
            const updatedSections = mandatorySections.map(section => {
              const existingSection = sectionsData.find(
                (s: any) => s.type === section.type || s.id === section.id
              );
              return {
                ...section,
                content: existingSection?.content || ""
              };
            });
            setSections(updatedSections);
          }
          
          const currentSectionData = sections.find(s => s.id === currentSection) || 
                                   sectionsData.find((s: any) => s.id === currentSection);
          if (currentSectionData && currentSectionData.content) {
            console.log('Setting content for section:', currentSection, currentSectionData.content);
            setContent(currentSectionData.content);
          }
        }
      } 
      if (caseStudy?.content && typeof caseStudy.content === 'object' && 'blocks' in caseStudy.content && Array.isArray((caseStudy.content as any).blocks)) {
        const blocks = (caseStudy.content as any).blocks;
        console.log('🔄 Loading blocks content from case study, blocks count:', blocks.length);
        console.log('🔍 First block:', blocks[0]);
        console.log('📍 Current section:', currentSection);
        // Convert blocks format to JSON string for the first section
        const blocksJson = JSON.stringify(blocks);
        console.log('📝 Blocks JSON length:', blocksJson.length);
        const updatedSections = [...mandatorySections];
        updatedSections[0] = {
          ...updatedSections[0],
          content: blocksJson
        };
        setSections(updatedSections);
        
        // Always set the blocks content for the current section
        console.log('✅ Setting blocks content for current section:', currentSection, 'blocks:', blocks.length);
        if (currentSection === 'problem') {
          setContent(blocksJson);
          setIsContentInitialized(true);
        } else {
          // For other sections, check if they have content
          const currentSectionData = updatedSections.find(s => s.id === currentSection);
          setContent(currentSectionData?.content || "");
          setIsContentInitialized(true);
        }
      } else if (typeof caseStudy?.content === 'string') {
        console.log('🔄 Loading string content from case study, length:', caseStudy.content.length);
        // Put all content in the first section for structured mode
        const updatedSections = [...mandatorySections];
        updatedSections[0] = {
          ...updatedSections[0],
          content: caseStudy.content
        };
        setSections(updatedSections);
        
        // Set content if we're on the first section
        if (currentSection === 'problem') {
          console.log('✅ Setting content for Problem/Objective section, length:', caseStudy.content.length);
          setContent(caseStudy.content);
        }
      } else {
        const currentSectionData = sections.find(s => s.id === currentSection);
        if (currentSectionData) {
          setContent(currentSectionData.content || "");
        }
      }
    } catch (error) {
      console.error('Error initializing case study content:', error);
      setContent("");
      // Set default content for sections to prevent empty state
      const defaultSections = mandatorySections.map(section => ({
        ...section,
        content: section.placeholder || "Please add content for this section."
      }));
      setSections(defaultSections);
    }
  }, [caseStudy?.id, currentSection]);

  // Process raw content from uploaded files and case study blocks
  useEffect(() => {
    if (rawContentData && rawContentData.length > 0) {
      console.log('📄 Processing raw content data:', {
        filesCount: rawContentData.length,
        firstFile: rawContentData[0]?.originalName,
        hasExtractedContent: !!rawContentData[0]?.extractedContent
      });
      
      const firstFile = rawContentData[0];
      
      // Check if case study has blocks (from upload processing)
      if (caseStudy?.content?.blocks && Array.isArray(caseStudy.content.blocks)) {
        console.log('📦 Using case study blocks for raw content:', caseStudy.content.blocks.length);
        setRawExtractedContent(JSON.stringify(caseStudy.content.blocks));
      } else if (firstFile.extractedContent) {
        console.log('📄 Using uploaded file extracted content:', firstFile.extractedContent.length);
        
        // Create blocks from extracted content and images
        const textBlocks = [];
        const imageBlocks = [];
        
        // Split extracted text into paragraphs
        const paragraphs = firstFile.extractedContent
          .split(/\n\s*\n/)
          .map(p => p.trim())
          .filter(p => p.length > 20)
          .filter(p => !isUnwantedContent(p)); // Filter out unwanted content
        
        paragraphs.forEach((paragraph, index) => {
          textBlocks.push({
            id: `text-${Date.now()}-${index}`,
            type: 'text',
            content: paragraph,
            styles: { fontSize: '16px', textAlign: 'left' }
          });
        });
        
        // Add image blocks from extracted images
        if (imageData && imageData.length > 0) {
          imageData.forEach((img: any, index: number) => {
            imageBlocks.push({
              id: `image-${Date.now()}-${index}`,
            type: 'image',
              content: img.imageData ? 
                (img.imageData.startsWith('data:') ? img.imageData : `data:image/${img.format || 'png'};base64,${img.imageData}`) 
                : '',
            styles: { maxWidth: '100%', height: 'auto' },
            metadata: {
                source: img.metadata?.source || 'extracted',
                pageNumber: img.pageNumber,
              originalId: img.id
            }
            });
          });
        }
          
        // Intelligently combine text and image blocks for better visual flow
        const combinedBlocks = [];
        const textBlockCount = textBlocks.length;
        const imageBlockCount = imageBlocks.length;
        
        if (imageBlockCount === 0) {
          // No images, just use text blocks
          combinedBlocks.push(...textBlocks);
        } else if (textBlockCount === 0) {
          // No text, just use image blocks
          combinedBlocks.push(...imageBlocks);
        } else {
          // Create a more intelligent interleaving strategy
          // Group images by page number for better contextual placement
          const imagesByPage = new Map();
          imageBlocks.forEach(img => {
            const pageNum = img.metadata?.pageNumber || 1;
            if (!imagesByPage.has(pageNum)) {
              imagesByPage.set(pageNum, []);
            }
            imagesByPage.get(pageNum).push(img);
          });
          
          // Calculate optimal placement intervals
          const totalImages = imageBlockCount;
          const imagesPerTextSection = Math.max(1, Math.ceil(totalImages / Math.max(1, textBlockCount / 3)));
          const textInterval = Math.max(2, Math.floor(textBlockCount / Math.max(1, totalImages / imagesPerTextSection)));
          
          let textIndex = 0;
          let imageIndex = 0;
          let lastImagePage = 0;
          
          // Interleave with consideration for page flow
          for (let i = 0; i < textBlockCount + imageBlockCount; i++) {
            // Add text block if available
            if (textIndex < textBlockCount) {
              combinedBlocks.push(textBlocks[textIndex]);
              textIndex++;
            }
            
            // Add image block if available and it's time for an image
            if (imageIndex < imageBlockCount) {
              const shouldAddImage = 
                textIndex % textInterval === 0 || // Regular interval
                textIndex >= textBlockCount || // End of text
                (imageIndex < imageBlockCount && textIndex > 0 && textIndex % Math.max(1, textInterval / 2) === 0); // Mid-interval for variety
              
              if (shouldAddImage) {
                // Try to add images from the same page together
                const currentImage = imageBlocks[imageIndex];
                const currentPage = currentImage.metadata?.pageNumber || 1;
                
                // Add current image
                combinedBlocks.push(currentImage);
                imageIndex++;
                
                // Add other images from the same page if available
                while (imageIndex < imageBlockCount) {
                  const nextImage = imageBlocks[imageIndex];
                  const nextPage = nextImage.metadata?.pageNumber || 1;
                  
                  if (nextPage === currentPage) {
                    combinedBlocks.push(nextImage);
                    imageIndex++;
                  } else {
                    break;
                  }
                }
              }
            }
          }
          
          // Add any remaining blocks
          while (textIndex < textBlockCount) {
            combinedBlocks.push(textBlocks[textIndex]);
            textIndex++;
          }
          
          while (imageIndex < imageBlockCount) {
            combinedBlocks.push(imageBlocks[imageIndex]);
            imageIndex++;
          }
        }
        
        console.log('📦 Created intelligently combined blocks:', {
          textBlocks: textBlocks.length,
          imageBlocks: imageBlocks.length,
          totalBlocks: combinedBlocks.length,
          interleavingStrategy: imageBlockCount > 0 ? 'contextual-interleaved' : 'text-only',
          imagesByPage: imageBlockCount > 0 ? Array.from(new Set(imageBlocks.map(img => img.metadata?.pageNumber || 1))).length : 0
        });
        setRawExtractedContent(JSON.stringify(combinedBlocks));
      } else {
        console.log('⚠️ No extracted content found, using fallback');
        setRawExtractedContent('No content extracted from uploaded files.');
      }
    } else if (caseStudy?.content?.blocks && Array.isArray(caseStudy.content.blocks)) {
      // Use case study blocks if no uploaded files
      console.log('📦 Using case study blocks for raw content (no uploaded files):', caseStudy.content.blocks.length);
      setRawExtractedContent(JSON.stringify(caseStudy.content.blocks));
    } else {
      console.log('⚠️ No raw content available');
      setRawExtractedContent('No content available for raw view.');
    }
  }, [rawContentData, imageData, caseStudy]);

  // Save mutations
  const saveCaseStudyMutation = useMutation({
    mutationFn: async (data: Partial<CaseStudy>) => {
      if (!caseStudy?.id) {
        console.error('❌ No case study ID available for save');
        throw new Error('No case study ID');
      }
      
      console.log('🌐 Making API request to save:', {
        caseStudyId: caseStudy.id,
        dataKeys: Object.keys(data),
        contentType: typeof data.content,
        url: `/api/case-studies/${caseStudy.id}`
      });
      
      try {
        const response = await apiRequest(`/api/case-studies/${caseStudy.id}`, {
          method: 'PATCH',
          body: JSON.stringify(data),
        });
        
        console.log('✅ Save API response received');
        return response;
      } catch (error) {
        console.error('❌ API request failed:', error);
        throw error;
      }
    },
    onSuccess: (result) => {
      console.log('🎉 Save successful, invalidating queries');
      queryClient.invalidateQueries({ queryKey: ['/api/case-studies'] });
      queryClient.invalidateQueries({ queryKey: ['/api/case-studies', selectedCaseStudyId] });
      setSaveStatus("saved");
      toast({
        title: "Saved",
        description: "Case study updated successfully",
      });
    },
    onError: (error) => {
      console.error('💥 Save failed:', error);
      setSaveStatus("error");
      toast({
        title: "Error",
        description: "Failed to save case study",
        variant: "destructive",
      });
    }
  });

  const updateSectionContent = (sectionId: string, content: string) => {
    if (!caseStudy?.id) {
      console.warn('Cannot update section content: no case study ID');
      return;
    }
    
    try {
      // Validate content before processing
      const safeContent = content || '';
      
      console.log('📝 Updating section content:', {
        sectionId,
        contentLength: safeContent.length,
        isJSON: safeContent.startsWith('['),
        preview: safeContent.substring(0, 50)
      });
      
      const updatedSections = sections.map(section =>
        section.id === sectionId ? { ...section, content: safeContent } : section
      );
      setSections(updatedSections);
      
      const structuredContent = {
        sections: updatedSections.map(section => ({
          id: section.id,
          title: section.title,
          content: section.content || '',
          type: section.type
        }))
      };
      
      if (saveTimeout) {
        clearTimeout(saveTimeout);
      }
      
      const newTimeout = setTimeout(async () => {
        try {
          setSaveStatus("saving");
          await saveCaseStudyMutation.mutateAsync({
            content: structuredContent,
            lastModified: new Date()
          });
        } catch (error) {
          console.error('Auto-save failed:', error);
          setSaveStatus("error");
        }
      }, 5000); // Extended to 5 seconds to prevent aggressive saving
      
      setSaveTimeout(newTimeout);
      
      onChange?.(JSON.stringify(structuredContent));
      onSectionChange?.(sectionId);
    } catch (error) {
      console.error('Error updating section content:', error);
      setSaveStatus("error");
    }
  };

  const selectSection = (sectionId: string) => {
    if (currentSection !== sectionId) {
      updateSectionContent(currentSection, content);
    }
    
    setCurrentSection(sectionId);
    onSectionChange?.(sectionId);
    
    const newSectionData = sections.find(s => s.id === sectionId);
    if (newSectionData) {
      setContent(newSectionData.content);
    }
  };

  const getCompletionPercentage = () => {
    const completedSections = sections.filter(section => {
      const contentStr = typeof section.content === 'string' ? section.content : JSON.stringify(section.content);
      return contentStr.trim().length > 50;
    }).length;
    return Math.round((completedSections / sections.length) * 100);
  };

  const handleFormatting = (command: string, value?: string) => {
    document.execCommand(command, false, value);
  };

  const handleSave = (blockContent?: any[]) => {
    setSaveStatus("saving");
    
    console.log('🔄 Manual Save Triggered', {
      mode,
      currentSection,
      contentLength: content?.length || 0,
      blockContent: blockContent?.length || 0,
      caseStudyId: caseStudy?.id
    });
    
    if (mode === "structured") {
      // Check if we have AI-generated structured content that should be preserved
      const existingContent = caseStudy?.content;
      let structuredContent;
      
      if (existingContent && typeof existingContent === 'object' && 'sections' in existingContent) {
        // Preserve existing structured content format and only update the current section
        const existingSections = Array.isArray(existingContent.sections) ? existingContent.sections : [];
        const updatedSections = existingSections.map((section: any) => {
          if (section.id === currentSection) {
            return {
              ...section,
              content: content
            };
          }
          return section;
        });
        
        structuredContent = {
          sections: updatedSections
        };
      } else {
        // Create new structured content format
        structuredContent = {
          sections: sections.map(section => ({
            id: section.id,
            title: section.title,
            content: section.id === currentSection ? content : section.content,
            type: section.type
          }))
        };
      }
      
      console.log('📤 Saving structured content:', {
        sectionsCount: structuredContent.sections.length,
        currentSectionContent: structuredContent.sections.find(s => s.id === currentSection)?.content?.length || 0,
        caseStudyId: caseStudy?.id,
        preservedExisting: !!(existingContent && 'sections' in existingContent)
      });
      
      saveCaseStudyMutation.mutate({
        content: structuredContent,
        lastModified: new Date(),
      });
    } else {
      console.log('📤 Saving simple content:', {
        contentLength: content?.length || 0,
        caseStudyId: caseStudy?.id
      });
      
      saveCaseStudyMutation.mutate({
        content: content,
        lastModified: new Date(),
      });
    }
  };

  // Function to render editor content with proper image handling
  const renderEditorContent = () => {
    const hasImages = content && content.includes('<img');
    
    if (hasImages) {
      // Rich text editor for content with images
      return (
        <div
          ref={editorRef}
          contentEditable
          suppressContentEditableWarning={true}
          onInput={(e) => {
            const target = e.currentTarget as HTMLElement;
            if (!target) return;
            
            // Simple LTR enforcement
            target.style.setProperty('direction', 'ltr', 'important');
            target.style.setProperty('unicode-bidi', 'embed', 'important');
            target.style.setProperty('text-align', 'left', 'important');
            target.dir = 'ltr';
            
            const newContent = target.innerHTML;
            setContent(newContent);
            updateSectionContent(currentSection, newContent);
          }}
          onKeyDown={(e) => {
            // Prevent common RTL keyboard shortcuts
            if ((e.ctrlKey && e.shiftKey) || (e.altKey && e.shiftKey)) {
              e.preventDefault();
            }
          }}
          onPaste={(e) => {
            const target = e.currentTarget as HTMLElement;
            // Force LTR after paste
            setTimeout(() => {
              target.style.setProperty('direction', 'ltr', 'important');
              target.style.setProperty('unicode-bidi', 'embed', 'important');
              target.style.setProperty('text-align', 'left', 'important');
            }, 0);
          }}
          data-placeholder="Start writing your content here..."
          className="w-full h-full min-h-[500px] border-0 focus:ring-0 focus:border-0 shadow-none overflow-y-auto prose prose-lg max-w-none p-6 case-study-editor-content
          [&:empty:before]:content-[attr(data-placeholder)] [&:empty:before]:opacity-50 [&:empty:before]:pointer-events-none"
          style={{ 
            fontFamily: `var(--theme-font-family, ${selectedFont})`, 
            fontSize: selectedSize,
            color: 'var(--theme-text)',
            padding: 'var(--theme-spacing)',
            direction: 'ltr',
            textAlign: 'left',
            unicodeBidi: 'embed',
            writingMode: 'horizontal-tb'
          }}
          dir="ltr"
          dangerouslySetInnerHTML={{ __html: sanitizeHTML(content || '') }}
        />
      );
    } else {
      // Plain text editor for text-only content
      return (
        <Textarea
          ref={editorRef}
          value={content || ''}
          onChange={(e) => {
            const newContent = e.target.value;
            setContent(newContent);
            updateSectionContent(currentSection, newContent);
          }}
          placeholder="Start writing your content here..."
          className="w-full h-full min-h-[500px] border-0 focus:ring-0 focus:border-0 shadow-none resize-none overflow-y-auto p-6 case-study-editor-content"
          style={{ 
            fontFamily: `var(--theme-font-family, ${selectedFont})`, 
            fontSize: selectedSize,
            color: 'var(--theme-text)',
            direction: 'ltr',
            textAlign: 'left',
            unicodeBidi: 'embed',
            writingMode: 'horizontal-tb'
          }}
          dir="ltr"
        />
      );
    }
  };

  const currentSectionData = sections.find(s => s.id === currentSection);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
          <p className="mt-4 text-gray-600">Loading case study...</p>
        </div>
      </div>
    );
  }

  if (mode === "simple") {
    return (
      <div className="max-w-4xl mx-auto p-6">
        <div className="bg-white rounded-lg shadow-sm border">
          <div className="p-6">
            <div className="flex items-center justify-between mb-6">
              <h1 className="text-2xl font-bold text-gray-900">{caseStudy?.title}</h1>
              <div className="flex items-center space-x-2">
                <Button
                  onClick={handleSave}
                  disabled={saveStatus === "saving"}
                  className="flex items-center space-x-2"
                >
                  <Save className="w-4 h-4" />
                  <span>{saveStatus === "saving" ? "Saving..." : "Save"}</span>
                </Button>
              </div>
            </div>

            <div className="mb-4 flex items-center space-x-4">
              <Select value={selectedFont} onValueChange={setSelectedFont}>
                <SelectTrigger className="w-40">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Inter">Inter</SelectItem>
                  <SelectItem value="Georgia">Georgia</SelectItem>
                  <SelectItem value="Times">Times New Roman</SelectItem>
                </SelectContent>
              </Select>

              <Select value={selectedSize} onValueChange={setSelectedSize}>
                <SelectTrigger className="w-20">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="14px">14px</SelectItem>
                  <SelectItem value="16px">16px</SelectItem>
                  <SelectItem value="18px">18px</SelectItem>
                </SelectContent>
              </Select>

              <Separator orientation="vertical" className="h-6" />

              <Button variant="ghost" size="sm" onClick={() => handleFormatting('bold')}>
                <Bold className="w-4 h-4" />
              </Button>
              <Button variant="ghost" size="sm" onClick={() => handleFormatting('italic')}>
                <Italic className="w-4 h-4" />
              </Button>
              <Button variant="ghost" size="sm" onClick={() => handleFormatting('underline')}>
                <Underline className="w-4 h-4" />
              </Button>
            </div>

            <Textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="min-h-[500px] p-4 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 case-study-editor-content resize-none"
              style={{ 
                fontFamily: selectedFont, 
                fontSize: selectedSize,
                direction: 'ltr',
                textAlign: 'left',
                unicodeBidi: 'embed',
                writingMode: 'horizontal-tb'
              }}
              dir="ltr"
              placeholder="Start writing your case study content here..."
            />
          </div>
        </div>
      </div>
    );
  }

  // Structured mode (default)  
  return (
    <div className="flex bg-slate-50 min-h-screen relative">
      {/* Left Navigation Sidebar */}
      <LeftSidebar />
      {/* Main content area that gets pushed when AI sidebar opens */}
              <div className={`flex-1 transition-all duration-300 ease-in-out ${isAIAssistantOpen ? 'pr-96' : isImageGeneratorOpen ? 'pr-96' : 'pr-12'}`}>
        <div className="w-full max-w-full">
          {/* Top Bar with Breadcrumbs */}
          <div className="bg-white border-b border-slate-200 px-3 sm:px-6 py-2 sm:py-4">
            {/* Breadcrumb Navigation */}
            <div className="mb-3">
              <Breadcrumb>
                <BreadcrumbList>
                  <BreadcrumbItem>
                    <BreadcrumbLink href="/" className="flex items-center text-slate-500 hover:text-slate-700">
                      <Home className="w-4 h-4 mr-1" />
                    </BreadcrumbLink>
                  </BreadcrumbItem>
                  <BreadcrumbSeparator>
                    <ChevronRight className="w-4 h-4" />
                  </BreadcrumbSeparator>
                  <BreadcrumbItem>
                    <BreadcrumbLink href="/" className="text-slate-500 hover:text-slate-700">
                      Case studies
                    </BreadcrumbLink>
                  </BreadcrumbItem>
                  <BreadcrumbSeparator>
                    <ChevronRight className="w-4 h-4" />
                  </BreadcrumbSeparator>
                  <BreadcrumbItem>
                    <BreadcrumbLink 
                      href={`/case-study/${selectedCaseStudyId || caseStudy?.id}`}
                      className="text-slate-500 hover:text-slate-700"
                    >
                      {caseStudy?.title || "Untitled"}
                    </BreadcrumbLink>
                  </BreadcrumbItem>
                  <BreadcrumbSeparator>
                    <ChevronRight className="w-4 h-4" />
                  </BreadcrumbSeparator>
                  <BreadcrumbItem>
                    <BreadcrumbPage className="text-slate-900 font-medium">
                      Source
                    </BreadcrumbPage>
                  </BreadcrumbItem>
                </BreadcrumbList>
              </Breadcrumb>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <h1 className="font-semibold text-slate-900 text-[33px]">
                  {caseStudy?.title || "Case Study Editor"}
                </h1>
                
                {/* View Toggle */}
                <div className="flex items-center bg-gray-100 rounded-lg p-1">
                  <Button
                    variant={viewMode === 'structured' ? 'default' : 'ghost'}
                    size="sm"
                    onClick={() => setViewMode('structured')}
                    className={`px-2 py-1 text-xs h-6 font-normal ${
                      viewMode === 'structured' 
                        ? 'bg-[#7F56D9] text-white hover:bg-[#7F56D9]' 
                        : 'hover:bg-[#7F56D9] hover:text-white'
                    }`}
                  >
                    <Sparkles className="w-4 h-4 mr-1" />
                    Structured
                  </Button>
                  <Button
                    variant={viewMode === 'raw' ? 'default' : 'ghost'}
                    size="sm"
                    onClick={() => setViewMode('raw')}
                    className={`px-2 py-1 text-xs h-6 font-normal ${
                      viewMode === 'raw' 
                        ? 'bg-[#7F56D9] text-white hover:bg-[#7F56D9]' 
                        : 'hover:bg-[#7F56D9] hover:text-white'
                    }`}
                  >
                    <FileTextIcon className="w-3 h-3 mr-1" />
                    Raw Content
                  </Button>
                </div>
                

              </div>

              <div className="flex items-center space-x-2">
                <div className="flex items-center space-x-2 text-xs text-slate-500">
                  <div className={`w-2 h-2 rounded-full ${
                    saveStatus === "saved" ? "bg-green-500" : 
                    saveStatus === "saving" ? "bg-yellow-500 animate-pulse" : "bg-red-500"
                  }`}></div>
                  <span>
                    {saveStatus === "saved" ? "Saved" : 
                     saveStatus === "saving" ? "Saving..." : "Error"}
                  </span>
                </div>

                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setIsPreviewOpen(true)}
                  className="flex items-center space-x-1"
                >
                  <Eye className="w-4 h-4" />
                  <span className="hidden sm:inline">Preview</span>
                </Button>

                {/* View other formats dropdown */}
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button className="flex items-center gap-1 px-3 py-2 rounded-lg border border-gray-200 text-gray-700">
                      <Eye size={16} />
                      <span>See other formats</span>
                      <ChevronDown size={16} />
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-48 p-1">
                    <DropdownMenuItem 
                      className="text-sm py-2 px-3 hover:bg-gray-50 cursor-pointer flex items-center gap-2"
                      onClick={() => {
                        const caseStudyId = selectedCaseStudyId || caseStudy?.id;
                        console.log('[Navigate] Attempting to navigate to Slides.', { caseStudyId });
                        if (caseStudyId) {
                          setLocation(`/case-study/${caseStudyId}/slides`);
                        } else {
                          console.error('[Navigate] Failed: Case Study ID is missing.');
                          toast({ title: "Navigation Error", description: "Could not navigate to slides because the Case Study ID is missing.", variant: "destructive" });
                        }
                      }}
                    >
                      <FileSliders className="w-4 h-4" />
                      Case study slides
                    </DropdownMenuItem>
                    <DropdownMenuItem 
                      className="text-sm py-2 px-3 hover:bg-gray-50 cursor-pointer flex items-center gap-2"
                      onClick={() => {
                        const caseStudyId = selectedCaseStudyId || caseStudy?.id;
                        console.log('[Navigate] Attempting to navigate to HTML Export.', { caseStudyId });
                        if (caseStudyId) {
                          setLocation(`/case-study/${caseStudyId}/html`);
                        } else {
                          console.error('[Navigate] Failed: Case Study ID is missing.');
                          toast({ title: "Navigation Error", description: "Could not navigate to HTML export because the Case Study ID is missing.", variant: "destructive" });
                        }
                      }}
                    >
                      <Code className="w-4 h-4" />
                      HTML export
                    </DropdownMenuItem>
                    <DropdownMenuItem 
                      className="text-sm py-2 px-3 hover:bg-gray-50 cursor-pointer flex items-center gap-2"
                      onClick={() => {
                        const caseStudyId = selectedCaseStudyId || caseStudy?.id;
                        console.log('[Navigate] Attempting to navigate to 1-Pager.', { caseStudyId });
                        if (caseStudyId) {
                          setLocation(`/case-study/${caseStudyId}/one-pager`);
                        } else {
                          console.error('[Navigate] Failed: Case Study ID is missing.');
                          toast({ title: "Navigation Error", description: "Could not navigate to 1-pager because the Case Study ID is missing.", variant: "destructive" });
                        }
                      }}
                    >
                      <FileText className="w-4 h-4" />
                      1-pager
                    </DropdownMenuItem>
                    <DropdownMenuItem 
                      className="text-sm py-2 px-3 hover:bg-gray-50 cursor-pointer flex items-center gap-2"
                      onClick={() => {
                        const caseStudyId = selectedCaseStudyId || caseStudy?.id;
                        console.log('[Navigate] Attempting to navigate to LinkedIn Post.', { caseStudyId });
                        if (caseStudyId) {
                          setLocation(`/case-study/${caseStudyId}/linkedin`);
                        } else {
                          console.error('[Navigate] Failed: Case Study ID is missing.');
                          toast({ title: "Navigation Error", description: "Could not navigate to LinkedIn post because the Case Study ID is missing.", variant: "destructive" });
                        }
                      }}
                    >
                      <Linkedin className="w-4 h-4" />
                      LinkedIn post
                    </DropdownMenuItem>
                    <DropdownMenuItem 
                      className="text-sm py-2 px-3 hover:bg-gray-50 cursor-pointer flex items-center gap-2"
                      onClick={() => {
                        const caseStudyId = selectedCaseStudyId || caseStudy?.id;
                        console.log('[Navigate] Attempting to navigate to Newsletter.', { caseStudyId });
                        if (caseStudyId) {
                          setLocation(`/case-study/${caseStudyId}/newsletter`);
                        } else {
                          console.error('[Navigate] Failed: Case Study ID is missing.');
                          toast({ title: "Navigation Error", description: "Could not navigate to newsletter because the Case Study ID is missing.", variant: "destructive" });
                        }
                      }}
                    >
                      <Mail className="w-4 h-4" />
                      Email newsletter
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>



                <button
                  onClick={() => {
                    console.log('📝 Manual Save Button Clicked', {
                      currentSection,
                      contentLength: content?.length || 0,
                      saveStatus,
                      caseStudyId: caseStudy?.id,
                      contentPreview: content?.substring(0, 100)
                    });
                    // Manual save - content is already up to date from BlockEditor onChange
                    handleSave();
                  }}
                  disabled={saveStatus === "saving"}
                  className="px-3 py-2 rounded-lg bg-purple-500 text-white hover:bg-purple-600 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {saveStatus === "saving" ? "Saving..." : "Save"}
                </button>


              </div>
            </div>
          </div>

          {/* Main Content */}
          <div className="flex w-full">
            {/* Sections Sidebar */}
            {showSidebar && (
              <div className="w-80 bg-gray-50 border-r border-gray-200 h-auto">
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
                              {(() => {
                                const contentStr = typeof section.content === 'string' ? section.content : JSON.stringify(section.content);
                                return contentStr.trim().length > 50;
                              })() && (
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
                </div>
              </div>
            )}

            {/* Main Editor Area */}
            <div className="w-full">
              {viewMode === 'raw' ? (
                /* Raw Content Editor - Block Editor with Raw Extracted Content */
                (<div className="case-study-editor-content overflow-y-auto max-h-[calc(100vh-200px)] scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-transparent">
                  {console.log('🎯 RENDERING RAW CONTENT BLOCK EDITOR:', {
                    viewMode,
                    rawContentLength: rawExtractedContent?.length || 0,
                    rawContentPreview: rawExtractedContent?.substring(0, 100),
                    hasRawContent: !!rawExtractedContent,
                    currentSection
                  })}
                  <BlockEditor
                    key={`raw-${caseStudy?.id}-${rawExtractedContent.length}`}
                    initialBlocks={(() => {
                      if (!rawExtractedContent) {
                        return parseContentToBlocks('Loading raw extracted content...');
                      }
                      
                      // Check if rawExtractedContent is already parsed blocks (JSON string)
                      if (rawExtractedContent.startsWith('[{') && rawExtractedContent.includes('"type":"')) {
                        try {
                          const blocks = JSON.parse(rawExtractedContent);
                          console.log('📦 Using pre-parsed raw content blocks:', blocks.length);
                          return Array.isArray(blocks) ? blocks : parseContentToBlocks(rawExtractedContent);
                        } catch (e) {
                          console.log('Failed to parse raw content blocks, using text parser');
                          return parseContentToBlocks(rawExtractedContent);
                        }
                      }
                      
                      return parseContentToBlocks(rawExtractedContent);
                    })()}
                    onChange={(blocks) => {
                      // Convert blocks to JSON for storage
                      const blocksJson = JSON.stringify(blocks);
                      console.log('📝 BlockEditor onChange - blocks updated:', {
                        blocksCount: blocks.length,
                        firstBlock: blocks[0]
                      });
                      // Update local state with JSON
                      const updatedSections = sections.map(section =>
                        section.id === currentSection ? { ...section, content: blocksJson } : section
                      );
                      setSections(updatedSections);
                    }}
                    onSave={(blocks) => {
                      // Save blocks as JSON when manual save is triggered
                      const blocksJson = JSON.stringify(blocks);
                      console.log('💾 BlockEditor onSave - saving as JSON:', {
                        blocksCount: blocks.length,
                        jsonLength: blocksJson.length
                      });
                      
                      // Update current section with JSON blocks
                      const updatedSections = sections.map(section =>
                        section.id === currentSection ? { ...section, content: blocksJson } : section
                      );
                      setSections(updatedSections);
                      setContent(blocksJson);
                      
                      // Trigger save with updated content
                      const structuredContent = {
                        sections: updatedSections.map(section => ({
                          id: section.id,
                          title: section.title,
                          content: section.content,
                          type: section.type
                        }))
                      };
                      
                      saveCaseStudyMutation.mutate({
                        content: structuredContent,
                        lastModified: new Date(),
                      });
                    }}
                    extractedImages={(() => {
                      const transformedImages = (imageData || []).map((img: any) => ({
                        id: img.id,
                        dataUrl: img.imageData ? 
                          (img.imageData.startsWith('data:') ? img.imageData : `data:image/${img.format || 'png'};base64,${img.imageData}`) 
                          : '',
                        fileName: img.analysis || `Image ${img.id}`,
                        description: img.analysis || img.category || 'Extracted image'
                      }));
                      console.log('🖼️ Transformed images for BlockEditor:', {
                        originalCount: imageData?.length || 0,
                        transformedCount: transformedImages.length,
                        firstImage: transformedImages[0] ? {
                          id: transformedImages[0].id,
                          hasDataUrl: !!transformedImages[0].dataUrl,
                          dataUrlPrefix: transformedImages[0].dataUrl?.substring(0, 50),
                          fileName: transformedImages[0].fileName
                        } : null
                      });
                      return transformedImages;
                    })()}
                  />
                </div>)
              ) : viewMode === 'structured' ? (
                /* Clean Structured Editor - Now using the integrated clean design */
                (<div className="flex-1 bg-white">
                  <StructuredCaseStudyEditorAccurate 
                    caseStudy={caseStudy}
                    onChange={onChange}
                    onSectionChange={onSectionChange}
                    extractedImages={(() => {
                      const imageData = extractedImages || [];
                      const transformedImages = imageData.map(img => ({
                        ...img,
                        id: img.id || Math.random(),
                        imageData: img.imageData || img.dataUrl || '',
                        analysis: img.analysis || img.description || 'Extracted image',
                        tags: img.tags || [],
                        category: img.category || 'general',
                        businessRelevance: img.businessRelevance || img.relevance || 'relevant'
                      }));
                      return transformedImages;
                    })()}
                  />
                </div>)
              ) : (
                /* Structured View - Read-only with AI-generated content */
                (<div className="flex-1 bg-white">
                  <StructuredCaseStudyView caseStudyId={caseStudy?.id || 0} />
                </div>)
              )}
            </div>
          </div>
        </div>
      </div>
      {/* AI Writing Assistant */}
      <AIWritingAssistant
        isOpen={isAIAssistantOpen}
        onClose={() => setIsAIAssistantOpen(false)}
        onOpen={() => {
          setIsAIAssistantOpen(true);
          setIsImageGeneratorOpen(false); // Close Image Generator when opening AI Assistant
        }}
        content={caseStudy?.content ? JSON.stringify(caseStudy.content) : ""}
        currentSection="default"
        caseStudyId={selectedCaseStudyId}
        onApplySuggestion={(suggestion) => {
          // Handle applying suggestion to content
          console.log('Applying suggestion:', suggestion);
        }}
        onImageGeneratorOpen={() => {
          setIsImageGeneratorOpen(true);
          setIsAIAssistantOpen(false); // Close AI Assistant when opening Image Generator
        }}
        isImageGeneratorOpen={isImageGeneratorOpen}
        onImageGeneratorClose={() => setIsImageGeneratorOpen(false)}
      />
      
      {/* AI Image Generator */}
      <AIImageGenerator
        isOpen={isImageGeneratorOpen}
        onClose={() => setIsImageGeneratorOpen(false)}
        contextContent={caseStudy?.content ? JSON.stringify(caseStudy.content) : ""}
        caseStudyId={selectedCaseStudyId}
        onImageGenerated={(imageData) => {
          // Insert generated image into current section
          const currentSectionData = sections.find(s => s.id === currentSection);
          if (currentSectionData) {
            const newContent = currentSectionData.content + `\n\n![Generated Image](${imageData})`;
            updateSectionContent(currentSection, newContent);
          }
        }}
        onImageInserted={(imageData) => {
          // Insert image into block editor if in block editing mode
          if (viewMode === 'block') {
            // For block editor, we'll add an image block
            const imageBlock = {
              id: Date.now().toString(),
              type: 'image',
              content: '',
              dataUrl: imageData,
              description: 'AI-generated image'
            };
            
            // Add the image block to the content
            setBlocks(prevBlocks => [...prevBlocks, imageBlock]);
            
            // Also save to structured sections if available
            const currentSectionData = sections.find(s => s.id === currentSection);
            if (currentSectionData) {
              const newContent = currentSectionData.content + `\n\n![AI Generated Image](${imageData})`;
              updateSectionContent(currentSection, newContent);
            }
          } else if (viewMode === 'structured') {
            // For structured view, update the current case study with image
            const currentSectionData = sections.find(s => s.id === currentSection);
            if (currentSectionData) {
              const newContent = currentSectionData.content + `\n\n![AI Generated Image](${imageData})`;
              updateSectionContent(currentSection, newContent);
            }
            
            // Also update the case study content directly for structured view
            if (caseStudy?.content) {
              try {
                const parsedContent = typeof caseStudy.content === 'string' 
                  ? JSON.parse(caseStudy.content) 
                  : caseStudy.content;
                
                // Add image to structured sections if they exist
                if (parsedContent.structured_sections) {
                  const sectionKey = currentSection || 'challenge';
                  if (parsedContent.structured_sections[sectionKey]) {
                    parsedContent.structured_sections[sectionKey] += `\n\n![AI Generated Image](${imageData})`;
                    
                    // Save the updated content
                    saveCaseStudyMutation.mutate({
                      content: parsedContent,
                      lastModified: new Date()
                    });
                  }
                }
              } catch (error) {
                console.error('Error updating structured content with image:', error);
              }
            }
          } else {
            // For other editing modes, add to current section
            const currentSectionData = sections.find(s => s.id === currentSection);
            if (currentSectionData) {
              const newContent = currentSectionData.content + `\n\n![AI Generated Image](${imageData})`;
              updateSectionContent(currentSection, newContent);
            }
          }
          
          // Refresh extracted images to show the newly saved image
          setTimeout(() => {
            queryClient.invalidateQueries({ 
              queryKey: ['/api/case-studies', selectedCaseStudyId, 'extracted-images'] 
            });
            queryClient.invalidateQueries({ 
              queryKey: ['/api/case-studies', selectedCaseStudyId] 
            });
          }, 2000);
        }}
      />
      
      {/* Smart Image Placeholder Generator */}
      <SmartImagePlaceholder
        isOpen={isPlaceholderGeneratorOpen}
        onClose={() => setIsPlaceholderGeneratorOpen(false)}
        contextContent={caseStudy?.content ? JSON.stringify(caseStudy.content) : ""}
        sectionType={sections.find(s => s.id === currentSection)?.title || "general"}
        onImageGenerated={(imageData) => {
          // Insert generated image into current section
          const currentSectionData = sections.find(s => s.id === currentSection);
          if (currentSectionData) {
            const newContent = currentSectionData.content + `\n\n${imageData}`;
            updateSectionContent(currentSection, newContent);
          }
          setIsPlaceholderGeneratorOpen(false);
        }}
      />
      {/* Preview Modal */}
      {isPreviewOpen && (
        <PreviewModal
          caseStudy={caseStudy}
          isOpen={isPreviewOpen}
          onClose={() => setIsPreviewOpen(false)}
        />
      )}
    </div>
  );
}