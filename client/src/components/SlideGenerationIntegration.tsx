"use client";

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useToast } from '@/components/ui/use-toast';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { 
  HomeIcon,
  EyeIcon,
  ChevronRightIcon,
  ChevronDownIcon,
  BoldIcon,
  ItalicIcon,
  UnderlineIcon,
  ListIcon,
  AlignLeftIcon,
  AlignCenterIcon,
  LinkIcon,
  ImageIcon, 
  MoreHorizontalIcon,
  PlusIcon,
  TrashIcon,
  Settings2Icon,
  MonitorIcon,
  CopyIcon,
  ChevronLeft,
  ChevronRight,
  Play,
  Edit3,
  Save,
  X,
  Palette,
  Type,
  Layout,
  Sparkles,
  FileText,
  Info,
  PenTool,
  Eye,
  ChevronDown,
  FileSliders,
  Code,
  Linkedin,
  Mail,
  SkipForward,
  RotateCcw,
  Wand2
} from 'lucide-react';

// Import the unified AISlideGenerator
import { AISlideGenerator, SlideGeneratorHook } from './AISlideGenerator';

// Simplified interfaces for the component
interface SlideGenerationIntegrationProps {
  caseStudyId: string;
  caseStudyData: any;
  onSlidesGenerated: (slides: any[]) => void;
  onGenerationStart?: () => void;
  onGenerationComplete?: () => void;
  onGenerationError?: (error: string) => void;
}

interface GenerationSettings {
  audience: string;
  presentationType: string;
  brandColors: string[];
  generateAI: boolean;
  useExistingImages: boolean;
  optimizeImages: boolean;
  generateCharts: boolean;
  addIcons: boolean;
  createDiagrams: boolean;
  useCache: boolean;
  responsive: boolean;
  accessibility: boolean;
  performance: 'fast' | 'balanced' | 'quality';
  // Advanced engine settings
  useThemeEngine: boolean;
  useLayoutEngine: boolean;
  useVisualEnhancer: boolean;
  themeMood: 'professional' | 'creative' | 'modern' | 'classic';
  layoutPreference: 'auto' | 'balanced' | 'visual' | 'text-heavy';
}

// Simple theme generator with proper structure for slide deck editor
const generateSimpleTheme = (mood: string) => {
  const themes = {
    professional: {
      name: 'Professional',
      description: 'Clean professional theme for business presentations',
      colors: {
        light: {
          primary: '#1E40AF',
          secondary: '#3B82F6',
          accent: '#10B981',
          background: '#FFFFFF',
          text: '#1F2937',
          heading: '#111827',
          muted: '#6B7280'
        },
        dark: {
          primary: '#3B82F6',
          secondary: '#60A5FA',
          accent: '#34D399',
          background: '#111827',
          text: '#F9FAFB',
          heading: '#FFFFFF',
          muted: '#9CA3AF'
        }
      },
      fonts: {
        heading: '"Inter", sans-serif',
        body: '"Inter", sans-serif'
      },
      borderRadius: '0.375rem',
      transitions: {
        default: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)'
      },
      shadows: {
        light: {
          card: '0 1px 3px rgba(0,0,0,0.12)',
          button: '0 2px 4px rgba(31,41,55,0.1)'
        },
        dark: {
          card: '0 1px 3px rgba(0,0,0,0.3)',
          button: '0 2px 4px rgba(249,250,251,0.1)'
        }
      }
    },
    creative: {
      name: 'Creative',
      description: 'Vibrant creative theme for dynamic presentations',
      colors: {
        light: {
          primary: '#7C3AED',
          secondary: '#8B5CF6',
          accent: '#EC4899',
          background: '#FFFFFF',
          text: '#1F2937',
          heading: '#111827',
          muted: '#6B7280'
        },
        dark: {
          primary: '#A78BFA',
          secondary: '#C084FC',
          accent: '#F472B6',
          background: '#111827',
          text: '#F9FAFB',
          heading: '#FFFFFF',
          muted: '#9CA3AF'
        }
      },
      fonts: {
        heading: '"Inter", sans-serif',
        body: '"Inter", sans-serif'
      },
      borderRadius: '0.75rem',
      transitions: {
        default: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)'
      },
      shadows: {
        light: {
          card: '0 1px 3px rgba(0,0,0,0.12)',
          button: '0 2px 4px rgba(124,58,237,0.1)'
        },
        dark: {
          card: '0 1px 3px rgba(0,0,0,0.3)',
          button: '0 2px 4px rgba(167,139,250,0.2)'
        }
      }
    },
    modern: {
      name: 'Modern',
      description: 'Sleek modern theme with clean lines',
      colors: {
        light: {
          primary: '#059669',
          secondary: '#10B981',
          accent: '#3B82F6',
          background: '#FFFFFF',
          text: '#1F2937',
          heading: '#111827',
          muted: '#6B7280'
        },
        dark: {
          primary: '#34D399',
          secondary: '#6EE7B7',
          accent: '#60A5FA',
          background: '#111827',
          text: '#F9FAFB',
          heading: '#FFFFFF',
          muted: '#9CA3AF'
        }
      },
      fonts: {
        heading: '"Inter", sans-serif',
        body: '"Inter", sans-serif'
      },
      borderRadius: '0.5rem',
      transitions: {
        default: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)'
      },
      shadows: {
        light: {
          card: '0 1px 3px rgba(0,0,0,0.12)',
          button: '0 2px 4px rgba(5,150,105,0.1)'
        },
        dark: {
          card: '0 1px 3px rgba(0,0,0,0.3)',
          button: '0 2px 4px rgba(52,211,153,0.2)'
        }
      }
    },
    classic: {
      name: 'Classic',
      description: 'Timeless classic theme for formal presentations',
      colors: {
        light: {
          primary: '#374151',
          secondary: '#6B7280',
          accent: '#DC2626',
          background: '#FFFFFF',
          text: '#1F2937',
          heading: '#111827',
          muted: '#6B7280'
        },
        dark: {
          primary: '#9CA3AF',
          secondary: '#D1D5DB',
          accent: '#F87171',
          background: '#111827',
          text: '#F9FAFB',
          heading: '#FFFFFF',
          muted: '#9CA3AF'
        }
      },
      fonts: {
        heading: '"Inter", sans-serif',
        body: '"Inter", sans-serif'
      },
      borderRadius: '0.25rem',
      transitions: {
        default: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)'
      },
      shadows: {
        light: {
          card: '0 1px 3px rgba(0,0,0,0.12)',
          button: '0 2px 4px rgba(55,65,81,0.1)'
        },
        dark: {
          card: '0 1px 3px rgba(0,0,0,0.3)',
          button: '0 2px 4px rgba(156,163,175,0.2)'
        }
      }
    }
  };
  
  return themes[mood as keyof typeof themes] || themes.professional;
};

// Simple layout selector
const selectSimpleLayout = (content: any, index: number) => {
  const layouts = [
    { id: 'hero', name: 'Hero', grid: '1fr', areas: [['content']] },
    { id: 'content', name: 'Content', grid: '1fr', areas: [['content']] },
    { id: 'two-column', name: 'Two Column', grid: '1fr 1fr', areas: [['left', 'right']] },
    { id: 'image-left', name: 'Image Left', grid: '1fr 1fr', areas: [['image', 'content']] },
    { id: 'image-right', name: 'Image Right', grid: '1fr 1fr', areas: [['content', 'image']] }
  ];
  
  // Simple logic to select layout based on content
  if (index === 0) return layouts[0]; // Hero for first slide
  if (content.body && content.body.length > 200) return layouts[2]; // Two column for long content
  if (content.images && content.images.length > 0) return layouts[3]; // Image layout if images exist
  return layouts[1]; // Default content layout
};

// Simple HTML generator with proper theme structure
const generateSimpleHTML = (content: any, layout: any, theme: any) => {
  const { title, body, subtitle, images } = content;
  const colors = theme.colors?.light || theme.colors || {
    primary: '#1E40AF',
    secondary: '#3B82F6',
    accent: '#10B981',
    background: '#FFFFFF',
    text: '#1F2937',
    heading: '#111827',
    muted: '#6B7280'
  };
  
  return `
    <div class="slide" style="
      background: ${colors.background};
      color: ${colors.text};
      padding: 2rem;
      min-height: 100vh;
      display: grid;
      grid-template-columns: ${layout.grid};
      gap: 2rem;
      align-items: center;
      font-family: ${theme.fonts?.body || '"Inter", sans-serif'};
    ">
      <div class="content" style="
        grid-area: content;
      ">
        ${title ? `<h1 style="color: ${colors.primary}; font-size: 2.5rem; margin-bottom: 1rem; font-family: ${theme.fonts?.heading || '"Inter", sans-serif'};">${title}</h1>` : ''}
        ${subtitle ? `<h2 style="color: ${colors.secondary}; font-size: 1.5rem; margin-bottom: 1rem; font-family: ${theme.fonts?.heading || '"Inter", sans-serif'};">${subtitle}</h2>` : ''}
        ${body ? `<p style="font-size: 1.125rem; line-height: 1.6; color: ${colors.text}; margin-bottom: 1.5rem;">${body}</p>` : ''}
        ${images && images.length > 0 ? images.map((img: any) => `
          <div style="margin: 1rem 0;">
            <img src="${img.url}" alt="${img.alt || 'Supporting image'}" style="
              max-width: 100%;
              height: auto;
              border-radius: ${theme.borderRadius || '0.375rem'};
              box-shadow: ${theme.shadows?.light?.card || '0 1px 3px rgba(0,0,0,0.12)'};
            " />
            ${img.caption ? `<p style="font-size: 0.875rem; color: ${colors.muted}; text-align: center; margin-top: 0.5rem;">${img.caption}</p>` : ''}
          </div>
        `).join('') : ''}
      </div>
    </div>
  `;
};

export function SlideGenerationIntegration({
  caseStudyId,
  caseStudyData,
  onSlidesGenerated,
  onGenerationStart,
  onGenerationComplete,
  onGenerationError
}: SlideGenerationIntegrationProps) {
  const [isGenerating, setIsGenerating] = useState(false);
  const [progress, setProgress] = useState<any | null>(null);
  const [showSettings, setShowSettings] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [generatedResult, setGeneratedResult] = useState<any>(null);
  const [service, setService] = useState<any>(null);
  const [initStatus, setInitStatus] = useState<string>('Initializing...');
  const [initError, setInitError] = useState<string | null>(null);
  
  const [settings, setSettings] = useState<GenerationSettings>({
    audience: 'business',
    presentationType: 'case-study',
    brandColors: ['#7e55d6', '#3b82f6', '#10b981'],
    generateAI: true,
    useExistingImages: true,
    optimizeImages: true,
    generateCharts: true,
    addIcons: true,
    createDiagrams: true,
    useCache: true,
    responsive: true,
    accessibility: true,
    performance: 'balanced',
    // Advanced engine settings
    useThemeEngine: true,
    useLayoutEngine: true,
    useVisualEnhancer: true,
    themeMood: 'professional',
    layoutPreference: 'auto'
  });
  const [customPrompt, setCustomPrompt] = useState('');
  const { toast } = useToast();

  // Initialize the service
  const initService = useCallback(async () => {
    try {
      setInitStatus('Initializing...');
      setInitError(null);
      console.log('🔄 Initializing slide generation service...');
      
      // Get API key from environment variables
      const openaiKey = import.meta.env.VITE_OPENAI_API_KEY || 
                       import.meta.env.VITE_TOGETHER_API_KEY || 
                       import.meta.env.VITE_GEMINI_API_KEY || 
                       'demo-key';
      
      console.log('🔑 Environment check:', {
        hasOpenAI: !!import.meta.env.VITE_OPENAI_API_KEY,
        hasTogether: !!import.meta.env.VITE_TOGETHER_API_KEY,
        hasGemini: !!import.meta.env.VITE_GEMINI_API_KEY,
        usingDemoKey: !import.meta.env.VITE_OPENAI_API_KEY && !import.meta.env.VITE_TOGETHER_API_KEY && !import.meta.env.VITE_GEMINI_API_KEY
      });
      
      console.log('🔑 OpenAI Key available:', !!openaiKey);
      
      // Create a service object that uses simplified engines
      const slideService = {
        generateSlides: async (content: any, options: any, onProgress?: any) => {
          console.log('🚀 Starting simplified slide generation with options:', {
            useThemeEngine: settings.useThemeEngine,
            useLayoutEngine: settings.useLayoutEngine,
            useVisualEnhancer: settings.useVisualEnhancer
          });
          
          // Simulate progress updates
          if (onProgress) {
            onProgress({ percentage: 10, message: 'Analyzing content...', stage: 'analysis' });
            await new Promise(resolve => setTimeout(resolve, 500));
            onProgress({ percentage: 20, message: 'Generating theme...', stage: 'theme' });
            await new Promise(resolve => setTimeout(resolve, 500));
            onProgress({ percentage: 40, message: 'Selecting layouts...', stage: 'layout' });
            await new Promise(resolve => setTimeout(resolve, 500));
            onProgress({ percentage: 60, message: 'Enhancing visuals...', stage: 'visuals' });
            await new Promise(resolve => setTimeout(resolve, 500));
            onProgress({ percentage: 80, message: 'Compiling slides...', stage: 'compilation' });
            await new Promise(resolve => setTimeout(resolve, 500));
            onProgress({ percentage: 100, message: 'Finalizing...', stage: 'complete' });
          }
          
          try {
            // Use the simplified engines to generate slides
            const enhancedSlides = await generateSlidesWithSimplifiedEngines(content, options);
            
            return enhancedSlides;
          } catch (error) {
            console.error('❌ Error in generateSlidesWithSimplifiedEngines:', error);
            throw new Error(`Slide generation failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
          }
        }
      };
      
      console.log('✅ Simplified slide generation service created successfully');
        setService(slideService);
        setInitStatus('Service Ready');
    } catch (error) {
      console.error('❌ Error creating service:', error);
        setInitStatus('Service Creation Failed');
      setInitError(error instanceof Error ? error.message : 'Unknown service error');
        
        toast({
          title: "Service Creation Failed",
          description: "Failed to create slide generation service. Please check the console for details.",
          variant: "destructive"
        });
      }
  }, [settings, toast]);

  // Generate slides using simplified engines
  const generateSlidesWithSimplifiedEngines = async (structuredContent: any, options: any) => {
    console.log('🎯 Using unified AISlideGenerator for slide generation');
    
    try {
      // Create AISlideGenerator instance
      const slideGenerator = new AISlideGenerator({
        useExistingImages: settings.useExistingImages,
        generateAI: settings.generateAI,
        optimizeImages: settings.optimizeImages
      });
      
      // Set case study images if available
      if (caseStudyData?.extractedImages) {
        const imageUrls = caseStudyData.extractedImages.map((img: any) => img.url || img.dataUrl);
        slideGenerator.setCaseStudyImages(imageUrls);
      }
      
      // Generate slides using the unified engine
      const slides = await slideGenerator.generateFromStructuredContent(structuredContent);
      
      console.log('✅ All slides processed successfully');
      
      // Generate HTML for individual slides and full presentation
      const slidesWithHtml = await Promise.all(slides.map(async slide => {
        const slideHtml = await slideGenerator.exportSlides([slide], 'html');
        return {
          id: slide.id,
          content: {
            title: slide.title,
            subtitle: slide.subtitle,
            body: slide.content.join('\n'),
            images: slide.images || []
          },
          layout: slide.layout,
          html: slideHtml,
          css: slideGenerator.generateThemeCSS(slideGenerator.getThemes().find(t => t.id === slide.theme)!),
          theme: slideGenerator.getThemes().find(t => t.id === slide.theme)!,
          visualEnhancements: {},
          smartLayoutData: { template: slide.layout }
        };
      }));
      
      const fullHtml = await slideGenerator.exportSlides(slides, 'html');
      
      const result = {
        slides: {
          slides: slidesWithHtml,
          html: fullHtml,
          css: slideGenerator.generateLayoutCSS()
        },
        theme: slideGenerator.getThemes().find(t => t.id === slides[0]?.theme || 'business')!,
        metadata: {
          topic: structuredContent.topic,
          audience: options.audience,
          presentationType: options.presentationType,
          totalSlides: slides.length,
          generatedAt: new Date().toISOString(),
          version: '3.0.0',
          engines: {
            themeEngine: true,
            layoutEngine: true,
            visualEnhancer: true
          }
        }
      };
      
      console.log('✅ Slide generation result:', result);
      return result;
      
    } catch (error) {
      console.error('❌ Error in generateSlidesWithSimplifiedEngines:', error);
      throw error;
    }
  };

  // Initialize the service on mount
  useEffect(() => {
    initService();
  }, [initService]);

  // Convert case study to structured content
  const convertToStructuredContent = useCallback(async (caseStudy: any) => {
    try {
      console.log('🔄 Converting case study to structured content...');
      
      // First, get the current structured content from the case study
      console.log('📄 Using case study structured content directly');
      if (caseStudy.content && caseStudy.content.sections) {
        console.log('✅ Found structured content sections:', caseStudy.content.sections.length);
        
        // Convert structured content sections to slide format
        const slides = caseStudy.content.sections.map((section: any, index: number) => {
          console.log(`🔍 Processing section ${index}:`, section);
          console.log(`🔍 Section blocks:`, section.blocks);
          console.log(`🔍 Section content:`, section.content);
          
          let body = '';
          let images: any[] = [];
          
          // Check if section has blocks structure
          if (section.blocks && Array.isArray(section.blocks)) {
            // Extract text content from blocks
            const textBlocks = section.blocks.filter((block: any) => block.type === 'text');
            const imageBlocks = section.blocks.filter((block: any) => block.type === 'image');
            
            body = textBlocks.map((block: any) => block.content).join('\n\n');
            images = imageBlocks.map((block: any, imgIndex: number) => ({
              id: `img-${section.id}-${imgIndex}`,
              url: block.content,
              alt: `Image from ${section.title}`,
              caption: `Supporting visual for ${section.title}`,
              width: 400,
              height: 300,
              position: 'content' as const
            }));
          } else if (section.content) {
            // Try to parse content as JSON if it's a string
            if (typeof section.content === 'string') {
              try {
                const parsedContent = JSON.parse(section.content);
                if (Array.isArray(parsedContent)) {
                  const textBlocks = parsedContent.filter((block: any) => block.type === 'text');
                  body = textBlocks.map((block: any) => block.content).join('\n\n');
                } else {
                  body = section.content;
                }
              } catch {
                // If parsing fails, use content as plain text
                body = section.content;
              }
            } else {
              // Use content directly
              body = String(section.content);
            }
          }
          
          console.log(`🔍 Extracted body for ${section.title}:`, body);
          
          return {
            title: section.title,
            subtitle: '',
            body: body,
            images: images,
            charts: [],
            tables: [],
            lists: [],
            videos: [],
            code: undefined,
            quotes: [],
            metadata: {
              slideIndex: index + 1,
              totalSlides: caseStudy.content.sections.length + 1,
              slidePurpose: 'content',
              audience: settings.audience,
              presentationType: settings.presentationType
            }
          };
        });
        
        // Add title slide
        const titleSlide = {
          title: caseStudy.title || 'Case Study Presentation',
          subtitle: `${caseStudy.company || caseStudy.author || 'Company'} Case Study`,
          body: `Professional case study presentation`,
          images: [],
          charts: [],
          tables: [],
          lists: [],
          videos: [],
          code: undefined,
          quotes: [],
          metadata: {
            slideIndex: 0,
            totalSlides: slides.length + 1,
            slidePurpose: 'introduction',
            audience: settings.audience,
            presentationType: settings.presentationType
          }
        };
        
        return {
          topic: caseStudy.title || 'Case Study',
          slides: [titleSlide, ...slides]
        };
      }
      
      // Fallback to API conversion if no structured content
      console.log('📡 Making API request for slide conversion...');
      const response = await fetch(`/api/case-studies/${caseStudyId}/convert-to-slides`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          audience: settings.audience,
          presentationType: settings.presentationType
        })
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error('❌ API conversion failed:', errorText);
        throw new Error(`Failed to convert case study: ${response.status} ${response.statusText}`);
      }

      const result = await response.json();
      console.log('✅ API conversion successful:', result.slides.length);
      
      return {
        topic: caseStudy.title || 'Case Study',
        slides: result.slides
      };
      
    } catch (error) {
      console.error('❌ Error converting case study to structured content:', error);
      
      // Create minimal fallback slides
      const slides = [
        {
      title: caseStudy.title || 'Case Study Presentation',
          subtitle: `${caseStudy.company || caseStudy.author || 'Company'} Case Study`,
          body: `This case study will be populated with content from the structured sections.`,
      images: [],
      charts: [],
      tables: [],
      lists: [],
      videos: [],
      code: undefined,
      quotes: [],
      metadata: {
        slideIndex: 0,
            totalSlides: 1,
        slidePurpose: 'introduction',
        audience: settings.audience,
        presentationType: settings.presentationType
      }
        }
      ];

      return {
        topic: caseStudy.title || 'Case Study',
        slides
      };
    }
  }, [caseStudyId, settings.audience, settings.presentationType]);

  // Generate slides using the service
  const generateSlides = useCallback(async () => {
    if (!service || !caseStudyData) {
      toast({
        title: "Service Not Ready",
        description: "Slide generation service is not initialized. Please try again.",
        variant: "destructive"
      });
      return;
    }

    setIsGenerating(true);
    setProgress(null);
    onGenerationStart?.();

    try {
      // Convert case study to structured content
      const structuredContent = await convertToStructuredContent(caseStudyData);
      
      // Create generation options
      const generationOptions = {
        audience: settings.audience,
        presentationType: settings.presentationType,
        generateAI: settings.generateAI,
        useExistingImages: settings.useExistingImages,
        optimizeImages: settings.optimizeImages,
        generateCharts: settings.generateCharts,
        addIcons: settings.addIcons,
        createDiagrams: settings.createDiagrams,
        useCache: settings.useCache,
        exportFormat: 'html',
        responsive: settings.responsive,
        accessibility: settings.accessibility
      };

      // Add custom prompt if provided
      if (customPrompt.trim()) {
        (generationOptions as any).customPrompt = customPrompt.trim();
      }

      console.log('🚀 Starting simplified slide generation with options:', generationOptions);
      console.log('📄 Structured content:', structuredContent);

      // Generate slides with progress tracking
      const result = await service.generateSlides(
        structuredContent,
        generationOptions,
        (progressUpdate: any) => {
          setProgress(progressUpdate);
          console.log(`Progress: ${progressUpdate.percentage}% - ${progressUpdate.message}`);
        }
      );

      console.log('✅ Simplified slide generation completed:', result);
      
      setGeneratedResult(result);
      
      // Convert result to the format expected by the slide editor
      const slidesArray = result.slides.slides;
      const convertedSlides = slidesArray.map((slide: any, index: number) => {
        // Map SmartLayoutEngine template IDs to valid editor layouts
        const layoutMap: Record<string, string> = {
          'hero-banner': 'hero',
          'hero-minimal': 'hero',
          'two-column': 'two-column',
          'feature-grid': 'content',
          'chart-showcase': 'content',
          'step-by-step': 'content',
          'call-to-action': 'content'
        };
        
        const templateId = slide.layout.id || slide.layout.template?.id || 'content';
        const validLayout = layoutMap[templateId] || 'content';
        console.log(`🔄 Slide ${index} - SmartLayout template: ${templateId}, Mapped layout: ${validLayout}`);
        
        return {
        id: `slide-${index + 1}`,
        title: slide.content.title || `Slide ${index + 1}`,
        content: slide.content.body || slide.content.subtitle || 'Content will be added here...',
                    layout: validLayout,
          theme: 'gamma', // Use a valid theme name that exists in the editor
        background: { 
          type: 'solid' as const, 
          color: result.theme?.colors?.background || '#ffffff' 
        },
        image: slide.content.images?.[0] ? {
          url: slide.content.images[0].url,
          caption: slide.content.images[0].caption || 'Supporting image',
          placement: 'right' as const
        } : undefined,
        animations: ['fade'],
        customHtml: slide.html,
        customCss: slide.css,
        generatedImages: slide.content.images || [],
        enhancedAssets: slide.visualEnhancements || null
        };
      });

      console.log('✅ Converted slides ready for editor:', convertedSlides);
      console.log('🚀 Calling onSlidesGenerated with', convertedSlides.length, 'slides');

      onSlidesGenerated(convertedSlides);
      
      toast({
        title: "Slides Generated Successfully!",
        description: `Created ${convertedSlides.length} slides using simplified AI engines.`,
      });

      onGenerationComplete?.();

    } catch (error) {
      console.error('❌ Simplified slide generation failed:', error);
      
      const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
      onGenerationError?.(errorMessage);
      
      toast({
        title: "Generation Failed",
        description: errorMessage,
        variant: "destructive"
      });
    } finally {
      setIsGenerating(false);
      setProgress(null);
    }
  }, [service, caseStudyData, settings, customPrompt, convertToStructuredContent, onSlidesGenerated, onGenerationStart, onGenerationComplete, onGenerationError, toast]);

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-purple-600" />
            AI Slide Generation
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Generation Controls */}
          <div className="flex items-center gap-3">
            <Button
              onClick={generateSlides}
              disabled={!service || isGenerating}
              className="flex items-center gap-2"
            >
              <Play className="h-4 w-4" />
              {isGenerating ? 'Generating...' : 'Generate Slides'}
            </Button>
            
            <Button
              variant="outline"
              onClick={() => setShowSettings(true)}
              className="flex items-center gap-2"
            >
              <Settings2Icon className="h-4 w-4" />
              Settings
            </Button>
            
            {generatedResult && (
              <Button
                variant="outline"
                onClick={() => setShowPreview(true)}
                className="flex items-center gap-2"
              >
                <Eye className="h-4 w-4" />
                Preview
              </Button>
            )}
          </div>

          {/* Engine Status */}
          <div className="grid grid-cols-3 gap-4 p-4 border rounded-lg">
            <div className="text-center">
              <Palette className="h-8 w-8 mx-auto mb-2 text-blue-600" />
              <div className="text-sm font-medium">Theme Engine</div>
              <div className="text-xs text-muted-foreground">
                {settings.useThemeEngine ? '✅ Active' : '❌ Inactive'}
              </div>
                  </div>
            <div className="text-center">
              <Layout className="h-8 w-8 mx-auto mb-2 text-green-600" />
              <div className="text-sm font-medium">Layout Engine</div>
              <div className="text-xs text-muted-foreground">
                {settings.useLayoutEngine ? '✅ Active' : '❌ Inactive'}
                </div>
                </div>
            <div className="text-center">
              <Wand2 className="h-8 w-8 mx-auto mb-2 text-purple-600" />
              <div className="text-sm font-medium">Visual Enhancer</div>
              <div className="text-xs text-muted-foreground">
                {settings.useVisualEnhancer ? '✅ Active' : '❌ Inactive'}
                </div>
                </div>
              </div>

          {/* Progress Bar */}
          {isGenerating && progress && (
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>{progress.message}</span>
                <span>{progress.percentage}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-blue-600 h-2 rounded-full transition-all duration-300" 
                  style={{ width: `${progress.percentage}%` }}
                />
              </div>
            </div>
          )}

          {/* Custom Prompt */}
          <div className="space-y-2">
            <Label htmlFor="custom-prompt">Custom Prompt (Optional)</Label>
            <Textarea
              id="custom-prompt"
              placeholder="Add specific instructions for slide generation..."
              value={customPrompt}
              onChange={(e) => setCustomPrompt(e.target.value)}
              rows={3}
            />
          </div>

          {/* Status Indicators */}
          <div className="flex items-center gap-4 text-sm">
            <div className="flex items-center gap-2">
              {service ? (
                <div className="w-2 h-2 bg-green-500 rounded-full" />
              ) : initError ? (
                <div className="w-2 h-2 bg-red-500 rounded-full" />
              ) : (
                <div className="w-2 h-2 bg-yellow-500 rounded-full" />
              )}
              <span className={service ? "text-green-600" : initError ? "text-red-600" : "text-yellow-600"}>
                {initError ? `Error: ${initError}` : initStatus}
              </span>
              {initError && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setInitError(null);
                    setInitStatus('Retrying...');
                    initService();
                  }}
                  className="ml-2"
                >
                  Retry
                </Button>
              )}
            </div>
            
            {generatedResult && (
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-blue-500 rounded-full" />
                <span className="text-blue-600">
                  {generatedResult.slides.slides.length} slides generated
                </span>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Settings Dialog */}
      <Dialog open={showSettings} onOpenChange={setShowSettings}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Settings2Icon className="h-5 w-5" />
              Generation Settings
            </DialogTitle>
          </DialogHeader>
          
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="audience">Audience</Label>
              <Select value={settings.audience} onValueChange={(value) => setSettings(prev => ({ ...prev, audience: value }))}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="business">Business</SelectItem>
                  <SelectItem value="technical">Technical</SelectItem>
                  <SelectItem value="general">General</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="presentation-type">Presentation Type</Label>
              <Select value={settings.presentationType} onValueChange={(value) => setSettings(prev => ({ ...prev, presentationType: value }))}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="case-study">Case Study</SelectItem>
                  <SelectItem value="pitch">Pitch Deck</SelectItem>
                  <SelectItem value="report">Report</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          
          {/* Theme Settings */}
          <div className="mt-4 space-y-2">
            <Label htmlFor="theme-mood">Theme Mood</Label>
            <Select value={settings.themeMood} onValueChange={(value: any) => setSettings(prev => ({ ...prev, themeMood: value }))}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="professional">Professional</SelectItem>
                <SelectItem value="creative">Creative</SelectItem>
                <SelectItem value="modern">Modern</SelectItem>
                <SelectItem value="classic">Classic</SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="flex items-center space-x-2">
                <Switch
                  id="generate-ai"
                  checked={settings.generateAI}
                  onCheckedChange={(checked) => setSettings(prev => ({ ...prev, generateAI: checked }))}
                />
                <Label htmlFor="generate-ai">Generate AI Content</Label>
              </div>
              
              <div className="flex items-center space-x-2">
                <Switch
                  id="use-existing-images"
                  checked={settings.useExistingImages}
                  onCheckedChange={(checked) => setSettings(prev => ({ ...prev, useExistingImages: checked }))}
                />
                <Label htmlFor="use-existing-images">Use Existing Images</Label>
              </div>
              
              <div className="flex items-center space-x-2">
                <Switch
                  id="generate-charts"
                  checked={settings.generateCharts}
                  onCheckedChange={(checked) => setSettings(prev => ({ ...prev, generateCharts: checked }))}
                />
                <Label htmlFor="generate-charts">Generate Charts</Label>
              </div>
              
              <div className="flex items-center space-x-2">
                <Switch
                  id="add-icons"
                  checked={settings.addIcons}
                  onCheckedChange={(checked) => setSettings(prev => ({ ...prev, addIcons: checked }))}
                />
                <Label htmlFor="add-icons">Add Icons</Label>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Preview Dialog */}
      {generatedResult && (
        <Dialog open={showPreview} onOpenChange={setShowPreview}>
          <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Eye className="h-5 w-5" />
                Generated Slides Preview
              </DialogTitle>
            </DialogHeader>
            
            <div className="space-y-4">
              <div className="grid grid-cols-3 gap-4">
                <div className="text-center p-4 border rounded-lg">
                  <Type className="h-8 w-8 mx-auto mb-2 text-blue-600" />
                  <div className="text-sm font-medium">Theme</div>
                  <div className="text-xs text-muted-foreground">{generatedResult.theme.name}</div>
                </div>
                <div className="text-center p-4 border rounded-lg">
                  <Layout className="h-8 w-8 mx-auto mb-2 text-green-600" />
                  <div className="text-sm font-medium">Slides</div>
                  <div className="text-xs text-muted-foreground">{generatedResult.slides.slides.length} created</div>
                </div>
                <div className="text-center p-4 border rounded-lg">
                  <Wand2 className="h-8 w-8 mx-auto mb-2 text-purple-600" />
                  <div className="text-sm font-medium">Enhancements</div>
                  <div className="text-xs text-muted-foreground">
                    {generatedResult.slides.slides.filter((s: any) => s.visualEnhancements).length} enhanced
                  </div>
                </div>
              </div>
              
              <div className="border rounded-lg p-4">
                <h4 className="font-medium mb-2">Generated HTML Preview</h4>
                <div className="bg-gray-100 p-3 rounded text-xs font-mono overflow-x-auto">
                  {generatedResult.slides.html ? generatedResult.slides.html.substring(0, 500) + '...' : 'No HTML generated'}
                </div>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}