"use client";

import React, { useState, useEffect, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { UntitledButton } from '@/components/ui/untitled-button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuGroup } from '@/components/ui/dropdown-menu';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useToast } from '@/components/ui/use-toast';
import { useLocation } from 'wouter';
import { Textarea } from '@/components/ui/textarea';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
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
  Mail
} from 'lucide-react';
import { SlideGenerationIntegration } from './SlideGenerationIntegration';
import { AISlideGenerator } from './AISlideGenerator';
import { cn } from '@/lib/utils';
import './presentation.css';

// Enhanced theme system based on presentation-ai
interface ThemeColors {
  primary: string;
  secondary: string;
  accent: string;
  background: string;
  text: string;
  heading: string;
  muted: string;
}

interface ThemeProperties {
  name: string;
  description: string;
  colors: {
    light: ThemeColors;
    dark: ThemeColors;
  };
  fonts: {
    heading: string;
    body: string;
  };
  borderRadius: string;
  transitions: {
    default: string;
  };
  shadows: {
    light: { card: string; button: string; };
    dark: { card: string; button: string; };
  };
}

const themes: Record<string, ThemeProperties> = {
  gamma: {
    name: 'Gamma',
    description: 'Clean, professional theme inspired by Gamma presentations',
    colors: {
      light: {
        primary: '#2563eb',
        secondary: '#1e40af',
        accent: '#3b82f6',
        background: '#ffffff',
        text: '#1f2937',
        heading: '#111827',
        muted: '#6b7280'
      },
      dark: {
        primary: '#3b82f6',
        secondary: '#60a5fa',
        accent: '#93c5fd',
        background: '#0f172a',
        text: '#f1f5f9',
        heading: '#ffffff',
        muted: '#94a3b8'
      }
    },
    fonts: {
      heading: '"Inter", "system-ui", sans-serif',
      body: '"Inter", "system-ui", sans-serif'
    },
    borderRadius: '0.75rem',
    transitions: {
      default: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)'
    },
    shadows: {
      light: {
        card: '0 1px 3px rgba(0, 0, 0, 0.1), 0 1px 2px rgba(0, 0, 0, 0.06)',
        button: '0 1px 2px rgba(0, 0, 0, 0.05)'
      },
      dark: {
        card: '0 4px 6px rgba(0, 0, 0, 0.3)',
        button: '0 2px 4px rgba(0, 0, 0, 0.2)'
      }
    }
  },
  manus: {
    name: 'Manus',
    description: 'Beautiful gradient-based theme inspired by modern design',
    colors: {
      light: {
        primary: '#6366f1',
        secondary: '#8b5cf6',
        accent: '#ec4899',
        background: '#ffffff',
        text: '#1f2937',
        heading: '#111827',
        muted: '#6b7280'
      },
      dark: {
        primary: '#818cf8',
        secondary: '#a78bfa',
        accent: '#f472b6',
        background: '#0f0f23',
        text: '#f8fafc',
        heading: '#ffffff',
        muted: '#94a3b8'
      }
    },
    fonts: {
      heading: '"Cal Sans", "Inter", sans-serif',
      body: '"Inter", "system-ui", sans-serif'
    },
    borderRadius: '1rem',
    transitions: {
      default: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)'
    },
    shadows: {
      light: {
        card: '0 8px 32px rgba(99, 102, 241, 0.15)',
        button: '0 4px 16px rgba(99, 102, 241, 0.2)'
      },
      dark: {
        card: '0 8px 32px rgba(15, 15, 35, 0.5)',
        button: '0 4px 16px rgba(129, 140, 248, 0.3)'
      }
    }
  },
  aurora: {
    name: 'Aurora',
    description: 'Dreamy aurora-inspired gradients with ethereal colors',
    colors: {
      light: {
        primary: '#06b6d4',
        secondary: '#3b82f6',
        accent: '#8b5cf6',
        background: '#ffffff',
        text: '#0f172a',
        heading: '#020617',
        muted: '#64748b'
      },
      dark: {
        primary: '#22d3ee',
        secondary: '#60a5fa',
        accent: '#a78bfa',
        background: '#020617',
        text: '#f1f5f9',
        heading: '#ffffff',
        muted: '#94a3b8'
      }
    },
    fonts: {
      heading: '"Geist", "Inter", sans-serif',
      body: '"Geist", "system-ui", sans-serif'
    },
    borderRadius: '1.5rem',
    transitions: {
      default: 'all 0.5s cubic-bezier(0.4, 0, 0.2, 1)'
    },
    shadows: {
      light: {
        card: '0 16px 64px rgba(6, 182, 212, 0.15)',
        button: '0 8px 32px rgba(6, 182, 212, 0.2)'
      },
      dark: {
        card: '0 16px 64px rgba(2, 6, 23, 0.8)',
        button: '0 8px 32px rgba(34, 211, 238, 0.3)'
      }
    }
  },
  sunset: {
    name: 'Sunset',
    description: 'Warm sunset gradients with orange and pink hues',
    colors: {
      light: {
        primary: '#f97316',
        secondary: '#ef4444',
        accent: '#ec4899',
        background: '#ffffff',
        text: '#1c1917',
        heading: '#0c0a09',
        muted: '#78716c'
      },
      dark: {
        primary: '#fb923c',
        secondary: '#f87171',
        accent: '#f472b6',
        background: '#1c1917',
        text: '#fafaf9',
        heading: '#ffffff',
        muted: '#a8a29e'
      }
    },
    fonts: {
      heading: '"Space Grotesk", "Inter", sans-serif',
      body: '"Inter", "system-ui", sans-serif'
    },
    borderRadius: '1.25rem',
    transitions: {
      default: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)'
    },
    shadows: {
      light: {
        card: '0 12px 48px rgba(249, 115, 22, 0.15)',
        button: '0 6px 24px rgba(249, 115, 22, 0.2)'
      },
      dark: {
        card: '0 12px 48px rgba(28, 25, 23, 0.8)',
        button: '0 6px 24px rgba(251, 146, 60, 0.3)'
      }
    }
  },
  analyst: {
    name: 'Analyst',
    description: 'Professional blue theme for business presentations',
    colors: {
      light: {
        primary: '#7e55d6',
        secondary: '#1f2937',
        accent: '#60a5fa',
        background: '#ffffff',
        text: '#1f2937',
        heading: '#111827',
        muted: '#6b7280'
      },
      dark: {
        primary: '#60a5fa',
        secondary: '#f3f4f6',
        accent: '#93c5fd',
        background: '#111827',
        text: '#f9fafb',
        heading: '#ffffff',
        muted: '#9ca3af'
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
        button: '0 2px 4px rgba(59,130,246,0.1)'
      },
      dark: {
        card: '0 1px 3px rgba(0,0,0,0.3)',
        button: '0 2px 4px rgba(96,165,250,0.2)'
      }
    }
  },
  executive: {
    name: 'Executive',
    description: 'Elegant dark theme for executive presentations',
    colors: {
      light: {
        primary: '#1f2937',
        secondary: '#374151',
        accent: '#6b7280',
        background: '#ffffff',
        text: '#1f2937',
        heading: '#111827',
        muted: '#6b7280'
      },
      dark: {
        primary: '#f9fafb',
        secondary: '#e5e7eb',
        accent: '#d1d5db',
        background: '#111827',
        text: '#f9fafb',
        heading: '#ffffff',
        muted: '#9ca3af'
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
    description: 'Vibrant colorful theme for creative presentations',
    colors: {
      light: {
        primary: '#8b5cf6',
        secondary: '#ec4899',
        accent: '#f59e0b',
        background: '#ffffff',
        text: '#1f2937',
        heading: '#111827',
        muted: '#6b7280'
      },
      dark: {
        primary: '#a78bfa',
        secondary: '#f472b6',
        accent: '#fbbf24',
        background: '#111827',
        text: '#f9fafb',
        heading: '#ffffff',
        muted: '#9ca3af'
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
        button: '0 2px 4px rgba(139,92,246,0.1)'
      },
      dark: {
        card: '0 1px 3px rgba(0,0,0,0.3)',
        button: '0 2px 4px rgba(167,139,250,0.2)'
      }
    }
  }
};

interface Slide {
  id: string;
  title: string;
  content: string;
  layout: 'hero' | 'content' | 'image-left' | 'image-right' | 'two-column' | 'timeline' | 'custom' | 'text-image-60-40' | 'image-text-40-60' | 'background-image' | 'image-top-text' | 'diagonal-split' | 'chart-full' | 'chart-sidebar' | 'dashboard-grid' | 'chart-callouts' | 'single-column' | 'two-column-compare' | 'bullet-large' | 'title-hierarchy' | 'triple-split' | 'hero-cta' | 'image-grid';
  theme: string;
  background: { type: 'solid' | 'gradient' | 'image'; color?: string; gradient?: string; imageUrl?: string };
  image?: { url: string; caption: string; placement: 'background' | 'left' | 'right' | 'top' | 'bottom' };
  animations?: string[];
  isEditing?: boolean;
  customHtml?: string;
  customCss?: string;
  generatedImages?: Array<{ url: string; prompt: string; timestamp: number }>;
}

interface SlideDeckEditorProps {
  caseStudyId: string;
}

export function SlideDeckEditorNew({ caseStudyId }: SlideDeckEditorProps) {
  const [slides, setSlides] = useState<Slide[]>([]);
  const [selectedSlide, setSelectedSlide] = useState(0);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isPresenting, setIsPresenting] = useState(false);
  const [selectedTheme, setSelectedTheme] = useState('gamma');
  const [isEditing, setIsEditing] = useState(false);
  const [caseStudy, setCaseStudy] = useState<any>(null);
  const [isLoadingCaseStudy, setIsLoadingCaseStudy] = useState(true);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  const [showCodeEditor, setShowCodeEditor] = useState(false);
  const [editingHtml, setEditingHtml] = useState('');
  const [editingCss, setEditingCss] = useState('');
  const [showImageGenerator, setShowImageGenerator] = useState(false);
  const [imagePrompt, setImagePrompt] = useState('');
  const [isGeneratingImage, setIsGeneratingImage] = useState(false);
  
  // Image selection state
  const [showImageSelector, setShowImageSelector] = useState(false);
  const [selectedSlideIndex, setSelectedSlideIndex] = useState<number>(0);
  const [availableImages, setAvailableImages] = useState<any[]>([]);
  const [isLoadingImages, setIsLoadingImages] = useState(false);
  
  // Slide editing state
  const [editingSlide, setEditingSlide] = useState<string | null>(null);
  const [editingTitle, setEditingTitle] = useState('');
  const [editingContent, setEditingContent] = useState('');
  
  const { toast } = useToast();
  const [, setLocation] = useLocation();

  const currentTheme = themes[selectedTheme];

  // Load case study data function
  const loadCaseStudy = async () => {
    try {
      setIsLoadingCaseStudy(true);
      const caseStudyData = await apiRequest(`/api/case-studies/${caseStudyId}`);
      setCaseStudy(caseStudyData);
      
      // Load existing slides if they exist
      if (caseStudyData?.content?.slides && Array.isArray(caseStudyData.content.slides)) {
        console.log('Loading existing slides:', caseStudyData.content.slides.length);
        setSlides(caseStudyData.content.slides);
      } else {
        console.log('No existing slides found, starting with empty slides array');
        setSlides([]);
      }
    } catch (error) {
      console.error('Failed to load case study:', error);
      toast({
        title: "Error",
        description: "Failed to load case study data.",
        variant: "destructive",
      });
    } finally {
      setIsLoadingCaseStudy(false);
    }
  };

  // Load case study data on mount
  useEffect(() => {
    if (caseStudyId) {
      loadCaseStudy();
    }
  }, [caseStudyId]);

  // Auto-generate slides if none exist after case study loads
  useEffect(() => {
    if (caseStudy && slides.length === 0 && !isGenerating && !isLoadingCaseStudy) {
      console.log('🎯 Auto-generating slides - case study loaded but no slides exist');
      generateSlidesFromCaseStudy(caseStudy);
    }
  }, [caseStudy, slides.length, isGenerating, isLoadingCaseStudy]);

  // Auto-save slides when they change (with debouncing)
  useEffect(() => {
    if (slides.length > 0 && caseStudy?.id && saveStatus !== 'saving') {
      console.log('🔄 Auto-saving slides due to changes:', slides.length);
      
      // Debounce auto-save to avoid too many requests
      const timeoutId = setTimeout(() => {
        handleSave();
      }, 2000); // Wait 2 seconds after last change
      
      return () => clearTimeout(timeoutId);
    }
  }, [slides, caseStudy?.id]);

  // Debug slides state changes
  useEffect(() => {
    console.log('🔄 Slides state changed:', slides);
    console.log('🔄 Slides length:', slides.length);
    if (slides.length > 0) {
      console.log('🖼️ Slides with images:', slides.filter(s => s.image).map(s => ({
        id: s.id,
        title: s.title,
        hasImage: !!s.image,
        imageUrl: s.image?.url?.substring(0, 100) + '...',
        imageCaption: s.image?.caption
      })));
      // Check if images are valid
      slides.forEach((slide, index) => {
        if (slide.image?.url) {
          console.log(`🖼️ Slide ${index} (${slide.title}) image URL:`, slide.image.url.substring(0, 100) + '...');
          // Check if it's a valid base64 image
          if (slide.image.url.startsWith('data:image')) {
            console.log(`✅ Slide ${index} has valid base64 image`);
          } else {
            console.log(`❌ Slide ${index} image URL doesn't start with data:image`);
          }
        }
      });
    }
  }, [slides]);

  // Set CSS variables for the current theme
  useEffect(() => {
    const colors = currentTheme.colors.light;
    const shadows = currentTheme.shadows.light;
    
    document.documentElement.style.setProperty('--presentation-primary', colors.primary);
    document.documentElement.style.setProperty('--presentation-secondary', colors.secondary);
    document.documentElement.style.setProperty('--presentation-accent', colors.accent);
    document.documentElement.style.setProperty('--presentation-background', colors.background);
    document.documentElement.style.setProperty('--presentation-text', colors.text);
    document.documentElement.style.setProperty('--presentation-heading', colors.heading);
    document.documentElement.style.setProperty('--presentation-muted', colors.muted);
    document.documentElement.style.setProperty('--presentation-heading-font', currentTheme.fonts.heading);
    document.documentElement.style.setProperty('--presentation-body-font', currentTheme.fonts.body);
    document.documentElement.style.setProperty('--presentation-border-radius', currentTheme.borderRadius);
    document.documentElement.style.setProperty('--presentation-transition', currentTheme.transitions.default);
    document.documentElement.style.setProperty('--presentation-card-shadow', shadows.card);
    document.documentElement.style.setProperty('--presentation-button-shadow', shadows.button);
  }, [selectedTheme, currentTheme]);

  const apiRequest = async (endpoint: string) => {
    try {
      const response = await fetch(endpoint);
      if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
      return await response.json();
    } catch (error) {
      console.error('API request failed:', error);
      throw error;
    }
  };

  // Process content from structured blocks or plain text
  // Generate beautiful Manus-style gradients
  const getManusGradients = (themeName: string) => {
    const gradients = {
      manus: [
        'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
        'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
        'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
        'linear-gradient(135deg, #fa709a 0%, #fee140 100%)'
      ],
      aurora: [
        'linear-gradient(135deg, #a8edea 0%, #fed6e3 100%)',
        'linear-gradient(135deg, #ff9a9e 0%, #fecfef 100%)',
        'linear-gradient(135deg, #a18cd1 0%, #fbc2eb 100%)',
        'linear-gradient(135deg, #fad0c4 0%, #ffd1ff 100%)',
        'linear-gradient(135deg, #ffecd2 0%, #fcb69f 100%)'
      ],
      sunset: [
        'linear-gradient(135deg, #ff9a56 0%, #ffad56 100%)',
        'linear-gradient(135deg, #fd746c 0%, #ff9068 100%)',
        'linear-gradient(135deg, #f83600 0%, #f9d423 100%)',
        'linear-gradient(135deg, #ff8a80 0%, #ea6100 100%)',
        'linear-gradient(135deg, #ffb347 0%, #ffcc33 100%)'
      ]
    };
    return gradients[themeName as keyof typeof gradients] || gradients.manus;
  };

  // Generate HTML/CSS for a slide based on its layout and content
  const generateSlideHtml = (slide: Slide): { html: string; css: string } => {
    // Handle theme - could be a string key or the theme object itself
    const theme = typeof slide.theme === 'string' ? themes[slide.theme] : slide.theme;
    const colors = theme?.colors?.light || theme?.colors || {
      primary: '#1E40AF',
      secondary: '#3B82F6',
      accent: '#10B981',
      background: '#FFFFFF',
      text: '#1F2937',
      heading: '#111827',
      muted: '#6B7280'
    };
    
    // Ensure all theme properties have fallbacks
    const safeTheme = {
      ...theme,
      borderRadius: theme?.borderRadius || '0.375rem',
      fonts: {
        heading: theme?.fonts?.heading || '"Inter", sans-serif',
        body: theme?.fonts?.body || '"Inter", sans-serif'
      },
      transitions: {
        default: theme?.transitions?.default || 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)'
      },
      shadows: {
        light: {
          card: theme?.shadows?.light?.card || '0 1px 3px rgba(0,0,0,0.12)',
          button: theme?.shadows?.light?.button || '0 2px 4px rgba(31,41,55,0.1)'
        },
        dark: {
          card: theme?.shadows?.dark?.card || '0 1px 3px rgba(0,0,0,0.3)',
          button: theme?.shadows?.dark?.button || '0 2px 4px rgba(249,250,251,0.1)'
        }
      }
    };
    
    // If custom HTML/CSS exists, use it
    if (slide.layout === 'custom' && slide.customHtml) {
      return {
        html: slide.customHtml,
        css: slide.customCss || ''
      };
    }
    
    // Generate HTML based on layout with Gamma-style design
    let html = '';
    let css = `
      @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&display=swap');
      
      * {
        margin: 0;
        padding: 0;
        box-sizing: border-box;
      }
      
      body {
        font-family: ${safeTheme.fonts.body};
        line-height: 1.6;
        color: ${colors.text};
        background: ${colors.background};
      }
      
      .slide-container {
        width: 100vw;
        height: 100vh;
        display: flex;
        flex-direction: column;
        background: ${colors.background};
        position: relative;
        overflow: hidden;
        ${slide.background?.type === 'image' && slide.background.imageUrl ? `
          background-image: url(${slide.background.imageUrl});
          background-size: cover;
          background-position: center;
          background-repeat: no-repeat;
        ` : ''}
        ${slide.background?.type === 'gradient' ? `
          background: ${slide.background.gradient};
        ` : ''}
      }
      
      ${slide.background?.type === 'image' ? `
      .slide-container::before {
        content: '';
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background: rgba(0, 0, 0, 0.4);
        z-index: 1;
      }
      
      .slide-content {
        position: relative;
        z-index: 2;
      }
      
      .slide-title, .slide-text, .slide-subtitle {
        color: white !important;
        text-shadow: 0 2px 4px rgba(0, 0, 0, 0.5);
      }
      ` : ''}
      
      .slide-content {
        width: 100%;
        height: 100%;
        display: flex;
        flex-direction: column;
        padding: 80px;
        max-width: 1200px;
        margin: 0 auto;
      }
      
      .slide-title {
        font-family: ${safeTheme.fonts.heading};
        font-weight: 700;
        line-height: 1.1;
        color: ${colors.heading};
        margin-bottom: 32px;
        letter-spacing: -0.02em;
      }
      
      .slide-text {
        font-weight: 400;
        line-height: 1.6;
        color: ${colors.text};
        font-size: 18px;
      }
      
      .slide-subtitle {
        font-weight: 500;
        color: ${colors.muted};
        font-size: 16px;
        margin-bottom: 24px;
      }
      
      .content-card {
        background: ${colors.background};
        border-radius: ${safeTheme.borderRadius};
        padding: 32px;
        box-shadow: ${safeTheme.shadows.light.card};
        border: 1px solid #e5e7eb;
      }
      
      .accent-bar {
        width: 60px;
        height: 4px;
        background: ${colors.primary};
        border-radius: 2px;
        margin-bottom: 24px;
      }
      
      .icon-wrapper {
        width: 48px;
        height: 48px;
        background: ${colors.primary}10;
        border-radius: 12px;
        display: flex;
        align-items: center;
        justify-content: center;
        margin-bottom: 20px;
      }
      
      .bullet-point {
        display: flex;
        align-items: flex-start;
        margin-bottom: 16px;
      }
      
      .bullet-point::before {
        content: '•';
        color: ${colors.primary};
        font-weight: bold;
        width: 20px;
        flex-shrink: 0;
        margin-top: 2px;
      }
      
      .image-container {
        border-radius: ${safeTheme.borderRadius};
        overflow: hidden;
        box-shadow: ${safeTheme.shadows.light.card};
        border: 1px solid #e5e7eb;
      }
      
      .slide-image {
        width: 100%;
        height: auto;
        display: block;
      }
    `;
    
    switch (slide.layout) {
      case 'hero':
        html = `
          <div class="slide-container">
            <div class="slide-content hero-layout">
              <div class="hero-badge">Case Study</div>
              <div class="accent-bar"></div>
              <h1 class="slide-title hero-title">${slide.title}</h1>
              <p class="slide-subtitle">${slide.content.replace(/\n/g, '<br>')}</p>
            </div>
          </div>
        `;
        css += `
          .hero-layout {
            justify-content: center;
            align-items: flex-start;
            text-align: left;
            max-width: 800px;
          }
          .hero-badge {
            background: ${colors.primary}15;
            color: ${colors.primary};
            border-radius: 24px;
            padding: 8px 16px;
            font-size: 14px;
            font-weight: 600;
            text-transform: uppercase;
            letter-spacing: 0.5px;
            margin-bottom: 32px;
            display: inline-block;
          }
          .hero-title {
            font-size: clamp(3rem, 8vw, 5rem);
            font-weight: 700;
            margin-bottom: 24px;
            line-height: 1.1;
          }
          .hero-layout .slide-subtitle {
            font-size: 20px;
            color: ${colors.muted};
            max-width: 600px;
          }
        `;
        break;

      case 'text-image-60-40':
        html = `
          <div class="slide-container">
            <div class="slide-content text-image-layout">
              <div class="accent-bar"></div>
              <h2 class="slide-title">${slide.title}</h2>
              <div class="content-grid">
                <div class="text-content">
                  ${slide.content.split('\n').map(line => line.trim() ? `<div class="bullet-point">${line.replace(/^•\s*/, '')}</div>` : '').join('')}
                </div>
                <div class="image-content">
                  ${slide.image ? `<div class="image-container"><img src="${slide.image.url}" alt="${slide.image.caption}" class="slide-image"></div>` : '<div class="placeholder-image">Add Image</div>'}
                </div>
              </div>
            </div>
          </div>
        `;
        css += `
          .text-image-layout .slide-title {
            font-size: clamp(2.5rem, 6vw, 3.5rem);
            font-weight: 700;
            margin-bottom: 48px;
          }
          .content-grid {
            display: grid;
            grid-template-columns: 60% 40%;
            gap: 64px;
            flex: 1;
            align-items: start;
          }
          .text-content {
            font-size: 18px;
            line-height: 1.6;
          }
          .image-content {
            display: flex;
            align-items: center;
            justify-content: center;
          }
          .placeholder-image {
            width: 100%;
            height: 300px;
            background: ${colors.primary}10;
            border: 2px dashed ${colors.primary}30;
            border-radius: ${safeTheme.borderRadius};
            display: flex;
            align-items: center;
            justify-content: center;
            color: ${colors.primary};
            font-weight: 500;
          }
        `;
        break;

      case 'image-text-40-60':
        html = `
          <div class="slide-container">
            <div class="slide-content image-text-layout">
              <div class="accent-bar"></div>
              <h2 class="slide-title">${slide.title}</h2>
              <div class="content-grid">
                <div class="image-content">
                  ${slide.image ? `<div class="image-container"><img src="${slide.image.url}" alt="${slide.image.caption}" class="slide-image"></div>` : '<div class="placeholder-image">Add Image</div>'}
                </div>
                <div class="text-content">
                  ${slide.content.split('\n').map(line => line.trim() ? `<div class="bullet-point">${line.replace(/^•\s*/, '')}</div>` : '').join('')}
                </div>
              </div>
            </div>
          </div>
        `;
        css += `
          .image-text-layout .slide-title {
            font-size: clamp(2.5rem, 6vw, 3.5rem);
            font-weight: 700;
            margin-bottom: 48px;
          }
          .image-text-layout .content-grid {
            display: grid;
            grid-template-columns: 40% 60%;
            gap: 64px;
            flex: 1;
            align-items: start;
          }
          .image-text-layout .text-content {
            font-size: 18px;
            line-height: 1.6;
          }
        `;
        break;

      case 'background-image':
        html = `
          <div class="slide-container background-image-layout">
            ${slide.image ? `<div class="background-image"><img src="${slide.image.url}" alt="${slide.image.caption}"></div>` : ''}
            <div class="slide-content">
              <div class="accent-bar"></div>
              <h2 class="slide-title">${slide.title}</h2>
              <div class="content-overlay">
                ${slide.content.split('\n').map(line => line.trim() ? `<div class="bullet-point">${line.replace(/^•\s*/, '')}</div>` : '').join('')}
              </div>
            </div>
          </div>
        `;
        css += `
          .background-image-layout {
            position: relative;
            overflow: hidden;
          }
          .background-image {
            position: absolute;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            z-index: 1;
          }
          .background-image img {
            width: 100%;
            height: 100%;
            object-fit: cover;
            opacity: 0.5;
          }
          .background-image-layout .slide-content {
            position: relative;
            z-index: 2;
            background: rgba(255, 255, 255, 0.95);
            backdrop-filter: blur(10px);
            border-radius: ${safeTheme.borderRadius};
            margin: 40px;
            padding: 60px;
            box-shadow: ${safeTheme.shadows.light.card};
          }
          .content-overlay {
            font-size: 18px;
            line-height: 1.6;
          }
        `;
        break;

      case 'image-top-text':
        html = `
          <div class="slide-container">
            <div class="slide-content image-top-layout">
              <div class="accent-bar"></div>
              <h2 class="slide-title">${slide.title}</h2>
              <div class="image-top">
                ${slide.image ? `<div class="image-container"><img src="${slide.image.url}" alt="${slide.image.caption}" class="slide-image"></div>` : '<div class="placeholder-image">Add Image</div>'}
              </div>
              <div class="text-content">
                ${slide.content.split('\n').map(line => line.trim() ? `<div class="bullet-point">${line.replace(/^•\s*/, '')}</div>` : '').join('')}
              </div>
            </div>
          </div>
        `;
        css += `
          .image-top-layout .slide-title {
            font-size: clamp(2.5rem, 6vw, 3.5rem);
            font-weight: 700;
            margin-bottom: 32px;
          }
          .image-top {
            margin-bottom: 48px;
            height: 30vh;
            display: flex;
            align-items: center;
            justify-content: center;
          }
          .image-top .image-container {
            width: 100%;
            height: 100%;
          }
          .image-top .slide-image {
            width: 100%;
            height: 100%;
            object-fit: cover;
            border-radius: ${safeTheme.borderRadius};
          }
          .image-top-layout .text-content {
            font-size: 18px;
            line-height: 1.6;
            flex: 1;
          }
        `;
        break;

      case 'diagonal-split':
        html = `
          <div class="slide-container diagonal-layout">
            <div class="diagonal-bg"></div>
            <div class="slide-content">
              <div class="accent-bar"></div>
              <h2 class="slide-title">${slide.title}</h2>
              <div class="diagonal-content">
                <div class="diagonal-text">
                  ${slide.content.split('\n').map(line => line.trim() ? `<div class="bullet-point">${line.replace(/^•\s*/, '')}</div>` : '').join('')}
                </div>
                <div class="diagonal-image">
                  ${slide.image ? `<div class="image-container"><img src="${slide.image.url}" alt="${slide.image.caption}" class="slide-image"></div>` : '<div class="placeholder-image">Add Image</div>'}
                </div>
              </div>
            </div>
          </div>
        `;
        css += `
          .diagonal-layout {
            position: relative;
            overflow: hidden;
          }
          .diagonal-bg {
            position: absolute;
            top: 0;
            right: 0;
            width: 60%;
            height: 100%;
            background: ${colors.primary}10;
            clip-path: polygon(20% 0%, 100% 0%, 100% 100%, 0% 100%);
            z-index: 1;
          }
          .diagonal-layout .slide-content {
            position: relative;
            z-index: 2;
          }
          .diagonal-content {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 64px;
            align-items: center;
            margin-top: 48px;
          }
          .diagonal-text {
            font-size: 18px;
            line-height: 1.6;
          }
          .diagonal-image {
            transform: rotate(-2deg);
            box-shadow: ${safeTheme.shadows.light.card};
            border-radius: ${safeTheme.borderRadius};
            overflow: hidden;
          }
        `;
        break;

      case 'single-column':
        html = `
          <div class="slide-container">
            <div class="slide-content single-column-layout">
              <div class="accent-bar"></div>
              <h2 class="slide-title">${slide.title}</h2>
              <div class="centered-content">
                ${slide.content.split('\n').map(line => line.trim() ? `<div class="bullet-point">${line.replace(/^•\s*/, '')}</div>` : '').join('')}
              </div>
            </div>
          </div>
        `;
        css += `
          .single-column-layout {
            justify-content: center;
            align-items: center;
            text-align: center;
            max-width: 800px;
            margin: 0 auto;
          }
          .single-column-layout .slide-title {
            font-size: clamp(2.5rem, 6vw, 3.5rem);
            font-weight: 700;
            margin-bottom: 48px;
          }
          .centered-content {
            font-size: 20px;
            line-height: 1.6;
            max-width: 600px;
          }
        `;
        break;

      case 'two-column-compare':
        const [leftSide, rightSide] = slide.content.split('\n\n');
        html = `
          <div class="slide-container">
            <div class="slide-content compare-layout">
              <div class="accent-bar"></div>
              <h2 class="slide-title">${slide.title}</h2>
              <div class="compare-grid">
                <div class="compare-column">
                  <div class="compare-header">Before</div>
                  <div class="compare-content">
                    ${leftSide ? leftSide.split('\n').map(line => line.trim() ? `<div class="bullet-point">${line.replace(/^•\s*/, '')}</div>` : '').join('') : ''}
                  </div>
                </div>
                <div class="compare-column">
                  <div class="compare-header">After</div>
                  <div class="compare-content">
                    ${rightSide ? rightSide.split('\n').map(line => line.trim() ? `<div class="bullet-point">${line.replace(/^•\s*/, '')}</div>` : '').join('') : ''}
                  </div>
                </div>
              </div>
            </div>
          </div>
        `;
        css += `
          .compare-layout .slide-title {
            font-size: clamp(2.5rem, 6vw, 3.5rem);
            font-weight: 700;
            margin-bottom: 48px;
          }
          .compare-grid {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 48px;
            flex: 1;
          }
          .compare-column {
            background: ${colors.background};
            border-radius: ${safeTheme.borderRadius};
            padding: 32px;
            box-shadow: ${safeTheme.shadows.light.card};
            border: 1px solid #e5e7eb;
          }
          .compare-header {
            font-size: 18px;
            font-weight: 600;
            color: ${colors.primary};
            margin-bottom: 24px;
            text-align: center;
            padding: 12px;
            background: ${colors.primary}10;
            border-radius: ${safeTheme.borderRadius};
          }
          .compare-content {
            font-size: 16px;
            line-height: 1.6;
          }
        `;
        break;

      case 'bullet-large':
        html = `
          <div class="slide-container">
            <div class="slide-content bullet-large-layout">
              <div class="accent-bar"></div>
              <h2 class="slide-title">${slide.title}</h2>
              <div class="large-bullets">
                ${slide.content.split('\n').map(line => line.trim() ? `<div class="large-bullet-point">${line.replace(/^•\s*/, '')}</div>` : '').join('')}
              </div>
            </div>
          </div>
        `;
        css += `
          .bullet-large-layout .slide-title {
            font-size: clamp(2.5rem, 6vw, 3.5rem);
            font-weight: 700;
            margin-bottom: 48px;
          }
          .large-bullets {
            display: flex;
            flex-direction: column;
            gap: 32px;
            flex: 1;
          }
          .large-bullet-point {
            font-size: 24px;
            font-weight: 500;
            line-height: 1.4;
            padding: 24px;
            background: ${colors.background};
            border-radius: ${safeTheme.borderRadius};
            box-shadow: ${safeTheme.shadows.light.card};
            border-left: 4px solid ${colors.primary};
          }
        `;
        break;

      case 'title-hierarchy':
        const lines = slide.content.split('\n').filter(line => line.trim());
        const title = lines[0] || '';
        const subtitle = lines[1] || '';
        const body = lines.slice(2).join('\n');
        html = `
          <div class="slide-container">
            <div class="slide-content hierarchy-layout">
              <div class="accent-bar"></div>
              <h1 class="hierarchy-title">${slide.title}</h1>
              <h2 class="hierarchy-subtitle">${title}</h2>
              <h3 class="hierarchy-subtitle-2">${subtitle}</h3>
              <div class="hierarchy-body">
                ${body.split('\n').map(line => line.trim() ? `<div class="bullet-point">${line.replace(/^•\s*/, '')}</div>` : '').join('')}
              </div>
            </div>
          </div>
        `;
        css += `
          .hierarchy-layout {
            justify-content: center;
            align-items: flex-start;
            text-align: left;
            max-width: 900px;
          }
          .hierarchy-title {
            font-size: clamp(3rem, 8vw, 4rem);
            font-weight: 800;
            margin-bottom: 24px;
            line-height: 1.1;
            color: ${colors.heading};
          }
          .hierarchy-subtitle {
            font-size: clamp(1.5rem, 4vw, 2rem);
            font-weight: 600;
            margin-bottom: 16px;
            color: ${colors.primary};
          }
          .hierarchy-subtitle-2 {
            font-size: clamp(1.25rem, 3vw, 1.5rem);
            font-weight: 500;
            margin-bottom: 32px;
            color: ${colors.muted};
          }
          .hierarchy-body {
            font-size: 18px;
            line-height: 1.6;
            color: ${colors.text};
          }
        `;
        break;

      case 'chart-full':
        html = `
          <div class="slide-container">
            <div class="slide-content chart-full-layout">
              <div class="accent-bar"></div>
              <h2 class="slide-title">${slide.title}</h2>
              <div class="chart-container">
                ${slide.image ? `<div class="chart-image"><img src="${slide.image.url}" alt="${slide.image.caption}" class="slide-image"></div>` : '<div class="placeholder-chart">Add Chart</div>'}
              </div>
              <div class="chart-insights">
                ${slide.content.split('\n').map(line => line.trim() ? `<div class="insight-point">${line.replace(/^•\s*/, '')}</div>` : '').join('')}
              </div>
            </div>
          </div>
        `;
        css += `
          .chart-full-layout .slide-title {
            font-size: clamp(2.5rem, 6vw, 3.5rem);
            font-weight: 700;
            margin-bottom: 32px;
          }
          .chart-container {
            margin-bottom: 48px;
            height: 40vh;
            display: flex;
            align-items: center;
            justify-content: center;
          }
          .chart-image {
            width: 100%;
            height: 100%;
          }
          .chart-image .slide-image {
            width: 100%;
            height: 100%;
            object-fit: contain;
            border-radius: ${safeTheme.borderRadius};
          }
          .placeholder-chart {
            width: 100%;
            height: 100%;
            background: ${colors.primary}10;
            border: 2px dashed ${colors.primary}30;
            border-radius: ${safeTheme.borderRadius};
            display: flex;
            align-items: center;
            justify-content: center;
            color: ${colors.primary};
            font-weight: 500;
            font-size: 18px;
          }
          .chart-insights {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
            gap: 24px;
          }
          .insight-point {
            font-size: 16px;
            line-height: 1.5;
            padding: 16px;
            background: ${colors.background};
            border-radius: ${safeTheme.borderRadius};
            box-shadow: ${safeTheme.shadows.light.card};
            border-left: 3px solid ${colors.primary};
          }
        `;
        break;

      case 'chart-sidebar':
        html = `
          <div class="slide-container">
            <div class="slide-content chart-sidebar-layout">
              <div class="accent-bar"></div>
              <h2 class="slide-title">${slide.title}</h2>
              <div class="chart-sidebar-grid">
                <div class="chart-main">
                  ${slide.image ? `<div class="chart-image"><img src="${slide.image.url}" alt="${slide.image.caption}" class="slide-image"></div>` : '<div class="placeholder-chart">Add Chart</div>'}
                </div>
                <div class="chart-sidebar">
                  <h3 class="sidebar-title">Key Insights</h3>
                  ${slide.content.split('\n').map(line => line.trim() ? `<div class="sidebar-point">${line.replace(/^•\s*/, '')}</div>` : '').join('')}
                </div>
              </div>
            </div>
          </div>
        `;
        css += `
          .chart-sidebar-layout .slide-title {
            font-size: clamp(2.5rem, 6vw, 3.5rem);
            font-weight: 700;
            margin-bottom: 48px;
          }
          .chart-sidebar-grid {
            display: grid;
            grid-template-columns: 70% 30%;
            gap: 48px;
            flex: 1;
            align-items: start;
          }
          .chart-main {
            height: 50vh;
            display: flex;
            align-items: center;
            justify-content: center;
          }
          .chart-main .chart-image {
            width: 100%;
            height: 100%;
          }
          .chart-main .slide-image {
            width: 100%;
            height: 100%;
            object-fit: contain;
            border-radius: ${safeTheme.borderRadius};
          }
          .chart-sidebar {
            background: ${colors.background};
            border-radius: ${safeTheme.borderRadius};
            padding: 32px;
            box-shadow: ${safeTheme.shadows.light.card};
            border: 1px solid #e5e7eb;
          }
          .sidebar-title {
            font-size: 20px;
            font-weight: 600;
            color: ${colors.primary};
            margin-bottom: 24px;
          }
          .sidebar-point {
            font-size: 16px;
            line-height: 1.5;
            margin-bottom: 16px;
            padding: 12px;
            background: ${colors.primary}05;
            border-radius: ${safeTheme.borderRadius};
          }
        `;
        break;

      case 'dashboard-grid':
        const dashboardItems = slide.content.split('\n').filter(line => line.trim());
        html = `
          <div class="slide-container">
            <div class="slide-content dashboard-layout">
              <div class="accent-bar"></div>
              <h2 class="slide-title">${slide.title}</h2>
              <div class="dashboard-grid">
                ${dashboardItems.map((item, index) => `
                  <div class="dashboard-item">
                    <div class="dashboard-icon">📊</div>
                    <div class="dashboard-content">${item.replace(/^•\s*/, '')}</div>
                  </div>
                `).join('')}
              </div>
            </div>
          </div>
        `;
        css += `
          .dashboard-layout .slide-title {
            font-size: clamp(2.5rem, 6vw, 3.5rem);
            font-weight: 700;
            margin-bottom: 48px;
          }
          .dashboard-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
            gap: 24px;
            flex: 1;
          }
          .dashboard-item {
            background: ${colors.background};
            border-radius: ${safeTheme.borderRadius};
            padding: 24px;
            box-shadow: ${safeTheme.shadows.light.card};
            border: 1px solid #e5e7eb;
            display: flex;
            align-items: flex-start;
            gap: 16px;
          }
          .dashboard-icon {
            font-size: 24px;
            flex-shrink: 0;
          }
          .dashboard-content {
            font-size: 16px;
            line-height: 1.5;
            color: ${colors.text};
          }
        `;
        break;

      case 'triple-split':
        const tripleParts = slide.content.split('\n\n');
        html = `
          <div class="slide-container">
            <div class="slide-content triple-layout">
              <div class="accent-bar"></div>
              <h2 class="slide-title">${slide.title}</h2>
              <div class="triple-grid">
                <div class="triple-section">
                  <div class="section-icon">📈</div>
                  <div class="section-content">
                    ${tripleParts[0] ? tripleParts[0].split('\n').map(line => line.trim() ? `<div class="bullet-point">${line.replace(/^•\s*/, '')}</div>` : '').join('') : ''}
                  </div>
                </div>
                <div class="triple-section">
                  <div class="section-icon">💡</div>
                  <div class="section-content">
                    ${tripleParts[1] ? tripleParts[1].split('\n').map(line => line.trim() ? `<div class="bullet-point">${line.replace(/^•\s*/, '')}</div>` : '').join('') : ''}
                  </div>
                </div>
                <div class="triple-section">
                  <div class="section-icon">🎯</div>
                  <div class="section-content">
                    ${tripleParts[2] ? tripleParts[2].split('\n').map(line => line.trim() ? `<div class="bullet-point">${line.replace(/^•\s*/, '')}</div>` : '').join('') : ''}
                  </div>
                </div>
              </div>
            </div>
          </div>
        `;
        css += `
          .triple-layout .slide-title {
            font-size: clamp(2.5rem, 6vw, 3.5rem);
            font-weight: 700;
            margin-bottom: 48px;
          }
          .triple-grid {
            display: grid;
            grid-template-columns: repeat(3, 1fr);
            gap: 32px;
            flex: 1;
          }
          .triple-section {
            background: ${colors.background};
            border-radius: ${safeTheme.borderRadius};
            padding: 32px;
            box-shadow: ${safeTheme.shadows.light.card};
            border: 1px solid #e5e7eb;
            text-align: center;
          }
          .section-icon {
            font-size: 32px;
            margin-bottom: 16px;
          }
          .section-content {
            font-size: 16px;
            line-height: 1.5;
            color: ${colors.text};
          }
        `;
        break;

      case 'hero-cta':
        html = `
          <div class="slide-container hero-cta-layout">
            ${slide.image ? `<div class="hero-background"><img src="${slide.image.url}" alt="${slide.image.caption}"></div>` : ''}
            <div class="slide-content">
              <div class="hero-badge">Case Study</div>
              <h1 class="hero-title">${slide.title}</h1>
              <p class="hero-subtitle">${slide.content.replace(/\n/g, '<br>')}</p>
              <div class="cta-button">Learn More</div>
            </div>
          </div>
        `;
        css += `
          .hero-cta-layout {
            position: relative;
            overflow: hidden;
          }
          .hero-background {
            position: absolute;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            z-index: 1;
          }
          .hero-background img {
            width: 100%;
            height: 100%;
            object-fit: cover;
            opacity: 0.3;
          }
          .hero-cta-layout .slide-content {
            position: relative;
            z-index: 2;
            display: flex;
            flex-direction: column;
            justify-content: center;
            align-items: center;
            text-align: center;
            height: 100%;
            max-width: 800px;
            margin: 0 auto;
          }
          .hero-cta-layout .hero-badge {
            background: ${colors.primary}15;
            color: ${colors.primary};
            border-radius: 24px;
            padding: 8px 16px;
            font-size: 14px;
            font-weight: 600;
            text-transform: uppercase;
            letter-spacing: 0.5px;
            margin-bottom: 32px;
          }
          .hero-cta-layout .hero-title {
            font-size: clamp(3rem, 8vw, 5rem);
            font-weight: 700;
            margin-bottom: 24px;
            line-height: 1.1;
            color: ${colors.heading};
          }
          .hero-cta-layout .hero-subtitle {
            font-size: 20px;
            color: ${colors.muted};
            margin-bottom: 48px;
            max-width: 600px;
          }
          .cta-button {
            background: ${colors.primary};
            color: white;
            padding: 16px 32px;
            border-radius: ${safeTheme.borderRadius};
            font-weight: 600;
            font-size: 18px;
            cursor: pointer;
            transition: ${safeTheme.transitions.default};
            box-shadow: ${safeTheme.shadows.light.button};
          }
          .cta-button:hover {
            transform: translateY(-2px);
            box-shadow: 0 8px 25px rgba(0, 0, 0, 0.15);
          }
        `;
        break;

      case 'image-grid':
        const imageGridItems = slide.content.split('\n').filter(line => line.trim());
        html = `
          <div class="slide-container">
            <div class="slide-content image-grid-layout">
              <div class="accent-bar"></div>
              <h2 class="slide-title">${slide.title}</h2>
              <div class="image-grid">
                ${imageGridItems.map((item, index) => `
                  <div class="grid-item">
                    <div class="grid-image">
                      ${slide.image ? `<img src="${slide.image.url}" alt="${slide.image.caption}" class="slide-image">` : '<div class="placeholder-image">Image</div>'}
                    </div>
                    <div class="grid-caption">${item.replace(/^•\s*/, '')}</div>
                  </div>
                `).join('')}
              </div>
            </div>
          </div>
        `;
        css += `
          .image-grid-layout .slide-title {
            font-size: clamp(2.5rem, 6vw, 3.5rem);
            font-weight: 700;
            margin-bottom: 48px;
          }
          .image-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
            gap: 24px;
            flex: 1;
          }
          .grid-item {
            background: ${colors.background};
            border-radius: ${safeTheme.borderRadius};
            overflow: hidden;
            box-shadow: ${safeTheme.shadows.light.card};
            border: 1px solid #e5e7eb;
          }
          .grid-image {
            height: 200px;
            overflow: hidden;
          }
          .grid-image .slide-image {
            width: 100%;
            height: 100%;
            object-fit: cover;
          }
          .grid-caption {
            padding: 16px;
            font-size: 14px;
            line-height: 1.4;
            color: ${colors.text};
          }
        `;
        break;
        
      case 'two-column':
        const [leftContent, rightContent] = slide.content.split('\n\n');
        html = `
          <div class="slide-container">
            <div class="slide-content two-column-layout">
              <div class="accent-bar"></div>
              <h2 class="slide-title">${slide.title}</h2>
              <div class="columns-grid">
                <div class="column">
                  <div class="column-content">
                    ${leftContent ? leftContent.split('\n').map(line => line.trim() ? `<div class="bullet-point">${line.replace(/^•\s*/, '')}</div>` : '').join('') : ''}
                  </div>
                </div>
                <div class="column">
                  <div class="column-content">
                    ${rightContent ? rightContent.split('\n').map(line => line.trim() ? `<div class="bullet-point">${line.replace(/^•\s*/, '')}</div>` : '').join('') : ''}
                    ${slide.image ? `<div class="image-container"><img src="${slide.image.url}" alt="${slide.image.caption}" class="slide-image"></div>` : ''}
                  </div>
                </div>
              </div>
            </div>
          </div>
        `;
        css += `
          .two-column-layout .slide-title {
            font-size: clamp(2.5rem, 6vw, 3.5rem);
            font-weight: 700;
            margin-bottom: 48px;
          }
          .columns-grid {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 64px;
            flex: 1;
            align-items: start;
          }
          .column-content {
            font-size: 18px;
            line-height: 1.6;
          }
          .two-column-layout .image-container {
            margin-top: 32px;
          }
        `;
        break;
        
      case 'image-left':
      case 'image-right':
        const imageOnRight = slide.layout === 'image-right';
        html = `
          <div class="slide-container">
            <div class="slide-content image-text-layout">
              <div class="accent-bar"></div>
              <h2 class="slide-title">${slide.title}</h2>
              <div class="content-grid ${imageOnRight ? 'image-right' : 'image-left'}">
                ${!imageOnRight && slide.image ? `<div class="image-section">
                  <div class="image-container">
                    <img src="${slide.image.url}" alt="${slide.image.caption}" class="slide-image">
                  </div>
                </div>` : ''}
                <div class="text-section">
                  <div class="text-content">
                    ${slide.content.split('\n').map(line => line.trim() ? `<div class="bullet-point">${line.replace(/^•\s*/, '')}</div>` : '').join('')}
                  </div>
                </div>
                ${imageOnRight && slide.image ? `<div class="image-section">
                  <div class="image-container">
                    <img src="${slide.image.url}" alt="${slide.image.caption}" class="slide-image">
                  </div>
                </div>` : ''}
              </div>
            </div>
          </div>
        `;
        css += `
          .image-text-layout .slide-title {
            font-size: clamp(1.8rem, 4vw, 2.5rem);
            font-weight: 700;
            margin-bottom: 32px;
            word-wrap: break-word;
          }
          .content-grid {
            display: grid;
            grid-template-columns: ${slide.image ? (imageOnRight ? '55% 45%' : '45% 55%') : '1fr'};
            gap: 32px;
            flex: 1;
            align-items: start;
            height: calc(100% - 120px);
            padding-top: 20px;
          }
          .text-section {
            display: flex;
            flex-direction: column;
            justify-content: flex-start;
            overflow: hidden;
            padding-right: ${imageOnRight ? '0' : '20px'};
            padding-left: ${imageOnRight ? '20px' : '0'};
          }
          .text-content {
            font-size: 16px;
            line-height: 1.5;
            overflow: hidden;
          }
          
          .text-content .bullet-point {
            margin-bottom: 12px;
            font-size: 15px;
          }
          .image-section {
            display: flex;
            align-items: center;
            justify-content: center;
          }
        `;
        break;
        
      default:
        html = `
          <div class="slide-container">
            <div class="slide-content content-layout">
              <div class="accent-bar"></div>
              <h2 class="slide-title">${slide.title}</h2>
              <div class="content-wrapper">
                <div class="slide-text">
                  ${slide.content.split('\n').map(line => line.trim() ? `<div class="bullet-point">${line.replace(/^•\s*/, '')}</div>` : '').join('')}
                </div>
              </div>
            </div>
          </div>
        `;
        css += `
          .content-layout {
            justify-content: flex-start;
            max-width: 800px;
          }
          .content-layout .slide-title {
            font-size: clamp(2.5rem, 6vw, 3.5rem);
            font-weight: 700;
            margin-bottom: 48px;
          }
          .content-wrapper {
            max-width: 700px;
          }
          .content-wrapper .slide-text {
            font-size: 18px;
            line-height: 1.6;
          }
        `;
    }
    
    return { html, css };
  };

  // Generate AI image for slide
  const generateAIImage = async (prompt: string, slideIndex: number) => {
    setIsGeneratingImage(true);
    try {
      const response = await fetch('/api/generate-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt, style: 'professional presentation' })
      });
      
      if (!response.ok) throw new Error('Failed to generate image');
      
      const { imageUrl } = await response.json();
      
      // Update slide with generated image
      const updatedSlides = [...slides];
      updatedSlides[slideIndex] = {
        ...updatedSlides[slideIndex],
        image: {
          url: imageUrl,
          caption: prompt,
          placement: 'right'
        },
        generatedImages: [
          ...(updatedSlides[slideIndex].generatedImages || []),
          { url: imageUrl, prompt, timestamp: Date.now() }
        ]
      };
      setSlides(updatedSlides);
      
      toast({
        title: "Image Generated!",
        description: "AI image has been added to your slide.",
      });
    } catch (error) {
      console.error('Failed to generate image:', error);
      toast({
        title: "Generation Failed",
        description: "Could not generate image. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsGeneratingImage(false);
      setShowImageGenerator(false);
      setImagePrompt('');
    }
  };

  const processStructuredContent = (section: any): string => {
    if (!section) return 'Content to be added...';
    
    // Handle structured sections with blocks
    if (section.blocks && Array.isArray(section.blocks)) {
      const textContent = section.blocks
        .filter((block: any) => block.type === 'text' && block.content)
        .map((block: any) => {
          // Clean the content
          let content = block.content.trim();
          // Remove excessive newlines
          content = content.replace(/\n{3,}/g, '\n\n');
          return content;
        })
        .join('\n\n');
      
      if (textContent) {
        // Split into bullet points for better presentation
                  const sentences = textContent.split(/[.!?]+/).map((s: string) => s.trim()).filter((s: string) => s.length > 20);
          if (sentences.length > 0) {
            return sentences.slice(0, 5).map((s: string) => `• ${s}`).join('\n');
        }
      }
      return textContent || 'Content to be added...';
    }
    
    // Handle plain text content (legacy format)
    if (typeof section === 'string') {
      return processContent(section);
    }
    
    return 'Content to be added...';
  };

  const processContent = (content: string): string => {
    if (!content) return 'Content to be added...';
    
    // Clean and format content
    let cleanContent = content.replace(/\\n/g, '\n').replace(/\\"/g, '"');
    
    // Try to parse JSON if it's a JSON string
    try {
      const parsed = JSON.parse(cleanContent);
      if (Array.isArray(parsed)) {
        // Extract text content from JSON array
        const textContent = parsed
          .filter((item: any) => item.type === 'text' && item.content)
          .map((item: any) => item.content)
          .join('\n\n');
        
        if (textContent) {
          // Split by sentences and take meaningful ones
          const sentences = textContent.split(/[.!?]+/).map(s => s.trim()).filter(s => s.length > 20);
          const meaningfulSentences = sentences.slice(0, 4);
          
          if (meaningfulSentences.length > 0) {
            // Group into 2-3 sentences per paragraph
            const paragraphs: string[] = [];
            for (let i = 0; i < meaningfulSentences.length; i += 2) {
              const paragraph = meaningfulSentences.slice(i, i + 2).join('. ') + '.';
              paragraphs.push(paragraph);
            }
            return paragraphs.join('\n\n');
          }
        }
      }
    } catch (e) {
      // If parsing fails, use the content as is
    }
    
    // Fallback: Clean HTML tags and process as regular text
    cleanContent = cleanContent.replace(/<[^>]*>/g, '').trim();
    
    // Split by sentences and take meaningful ones
    const sentences = cleanContent.split(/[.!?]+/).map(s => s.trim()).filter(s => s.length > 20);
    const meaningfulSentences = sentences.slice(0, 4);
    
    if (meaningfulSentences.length === 0) {
      return 'Content to be added...';
    }
    
    // Group into 2-3 sentences per paragraph
    const paragraphs: string[] = [];
    for (let i = 0; i < meaningfulSentences.length; i += 2) {
      const paragraph = meaningfulSentences.slice(i, i + 2).join('. ') + '.';
      paragraphs.push(paragraph);
    }
    
    return paragraphs.join('\n\n');
  };

  const generateSlidesFromCaseStudy = useCallback(async (existingCaseStudy?: any) => {
    console.log('🚀 Generate Slides Button Clicked!');
    console.log('Case Study ID:', caseStudyId);
    console.log('Is Generating:', isGenerating);
    setIsGenerating(true);
    
    try {
      console.log('🎯 Using unified AISlideGenerator for slide generation');
      
      // Get the current case study data
      const caseStudyResponse = await fetch(`/api/case-studies/${caseStudyId}`);
      if (!caseStudyResponse.ok) {
        throw new Error('Failed to fetch case study data');
      }
      const caseStudyData = await caseStudyResponse.json();
      
             // Get extracted images for the case study directly from database
       const imagesResponse = await fetch(`/api/case-studies/${caseStudyId}/extracted-images`);
       const extractedImages = imagesResponse.ok ? await imagesResponse.json() : [];
       
       console.log('📄 Case study data:', caseStudyData);
       console.log('🖼️ Extracted images from DB:', extractedImages.length);
       console.log('🖼️ Full extracted images object:', extractedImages);
       if (extractedImages.length > 0) {
         console.log('🖼️ First extracted image keys:', Object.keys(extractedImages[0]));
         console.log('🖼️ Sample extracted image data:', extractedImages[0]);
       }
      
      // Create AISlideGenerator instance
      const slideGenerator = new AISlideGenerator({
        useExistingImages: true,
        generateAI: true,
        optimizeImages: true
      });
      
      // Collect all available images
      const allImages: string[] = [];
      
             // Add extracted images from case study database
       if (extractedImages.length > 0) {
         console.log('🖼️ Found extracted images:', extractedImages.length);
         const imageUrls = extractedImages.map((img: any) => {
           // Use the correct database field name: image_data (with underscore)
           const imageData = img.image_data || img.imageData;
           console.log('🖼️ Image object keys:', Object.keys(img));
           console.log('🖼️ Image data field (image_data):', img.image_data ? 'found' : 'not found');
           console.log('🖼️ Image data field (imageData):', img.imageData ? 'found' : 'not found');
           console.log('🖼️ Final image data:', imageData ? 'found' : 'not found');
           console.log('🖼️ Image data preview:', imageData ? imageData.substring(0, 50) + '...' : 'null');
           return imageData;
         }).filter(Boolean);
         allImages.push(...imageUrls);
         console.log('🖼️ Database image URLs added:', imageUrls.length);
         console.log('🖼️ First few image previews:', imageUrls.slice(0, 3).map((url: string) => url?.substring(0, 50) + '...'));
       }
      
             // Add images from structured content blocks
       if (caseStudyData.content?.sections) {
         console.log('🔍 Checking structured content sections for images...');
         caseStudyData.content.sections.forEach((section: any, sectionIndex: number) => {
           console.log(`🔍 Section ${sectionIndex} (${section.title}):`, section);
           if (section.blocks && Array.isArray(section.blocks)) {
             console.log(`🔍 Section ${sectionIndex} has ${section.blocks.length} blocks`);
             const imageBlocks = section.blocks.filter((block: any) => block.type === 'image');
             console.log(`🔍 Section ${sectionIndex} has ${imageBlocks.length} image blocks`);
             imageBlocks.forEach((block: any, blockIndex: number) => {
               console.log(`🔍 Image block ${blockIndex}:`, block);
               if (block.content && block.content.startsWith('data:image')) {
                 allImages.push(block.content);
                 console.log(`🖼️ Found structured image in section ${sectionIndex}: ${block.content.substring(0, 50)}...`);
               }
             });
           } else {
             console.log(`🔍 Section ${sectionIndex} has no blocks array`);
           }
         });
       } else {
         console.log('🔍 No structured content sections found');
       }
      
      console.log('🖼️ Total images available:', allImages.length);
      slideGenerator.setCaseStudyImages(allImages);
      
      // Prepare structured content for AISlideGenerator
      const structuredContent = {
        topic: caseStudyData.title || 'Case Study',
        caseStudyImages: allImages, // Add extracted images here so AISlideGenerator can use them
        slides: caseStudyData.content?.sections?.map((section: any, index: number) => {
          console.log(`🔍 Processing section ${index} for AISlideGenerator:`, section);
          
          let body = '';
          let images: any[] = [];
          
          // Check if section has blocks structure
          if (section.blocks && Array.isArray(section.blocks)) {
            // Extract text content from blocks
            const textBlocks = section.blocks.filter((block: any) => block.type === 'text');
            const imageBlocks = section.blocks.filter((block: any) => block.type === 'image');
            
            body = textBlocks.map((block: any) => block.content).join('\n\n');
            images = imageBlocks.map((block: any) => block.content);
          } else if (section.content) {
            // Try to parse content as JSON if it's a string
            if (typeof section.content === 'string') {
              try {
                const parsedContent = JSON.parse(section.content);
                if (Array.isArray(parsedContent)) {
                  const textBlocks = parsedContent.filter((block: any) => block.type === 'text');
                  const imageBlocks = parsedContent.filter((block: any) => block.type === 'image');
                  
                  body = textBlocks.map((block: any) => block.content).join('\n\n');
                  images = imageBlocks.map((block: any) => block.content);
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
          
          console.log(`🔍 Extracted body for ${section.title}:`, body.substring(0, 100) + '...');
          console.log(`🖼️ Extracted images for ${section.title}:`, images.length, images.map(img => img?.substring(0, 50)));
          
          return {
            title: section.title || `Section ${index + 1}`,
            subtitle: section.subtitle,
            body: body,
            type: section.id || 'content',
            images: images.filter(Boolean) // Remove any null/undefined images
          };
        }) || []
      };
      
      console.log('📋 Structured content for AISlideGenerator:', structuredContent);
      
      // Generate slides using the unified engine
      const generatedSlides = await slideGenerator.generateFromStructuredContent(structuredContent);
      
      console.log('✅ Generated slides from AISlideGenerator:', generatedSlides.length);
      
      // Convert AISlideGenerator slides to editor format
      const slides: Slide[] = await Promise.all(generatedSlides.map(async (slide: any, index: number) => {
        console.log(`🔄 Converting slide ${index + 1}:`, slide);
        
        // Generate HTML and CSS for this slide using generateSlideHtml function
        const tempSlide = {
          id: slide.id,
          title: slide.title,
          content: Array.isArray(slide.content) ? slide.content.join('\n\n') : slide.content,
          layout: slide.layout,
          theme: slide.theme,
          background: {
            type: 'solid' as const,
            color: '#ffffff'
          },
          image: slide.images && slide.images.length > 0 ? {
            url: slide.images[0],
            caption: '',
            placement: 'background' as const
          } : undefined
        };
        
        // Generate HTML/CSS using the existing generateSlideHtml function
        const { html, css } = generateSlideHtml(tempSlide);
        
        // Map AISlideGenerator layout to editor layout
        let editorLayout: Slide['layout'] = 'content';
        switch (slide.layout) {
          case 'hero':
            editorLayout = 'hero';
            break;
          case 'two-column':
            editorLayout = 'two-column';
            break;
          case 'feature-grid':
            editorLayout = 'image-grid';
            break;
          case 'timeline':
            editorLayout = 'timeline';
            break;
          case 'chart-focus':
            editorLayout = 'chart-full';
            break;
          case 'comparison':
            editorLayout = 'two-column-compare';
            break;
          default:
            editorLayout = 'content';
        }
        
        console.log(`🖼️ Slide ${index} images:`, slide.images);
                 console.log(`🖼️ Processing slide ${index} with layout ${editorLayout}`);
         
         // Generate custom HTML and CSS
         const customHtml = await slideGenerator.exportSlides([slide], 'html');
         const customCss = slideGenerator.generateThemeCSS(slideGenerator.getThemes().find(t => t.id === slide.theme)!) + slideGenerator.generateLayoutCSS();
         
         console.log(`🎨 Slide ${index} custom HTML length:`, customHtml.length);
         console.log(`🎨 Slide ${index} custom CSS length:`, customCss.length);
         console.log(`🎨 Slide ${index} custom HTML preview:`, customHtml.substring(0, 200) + '...');
         console.log(`🎨 Slide ${index} has images:`, slide.images?.length || 0);
         console.log(`🎨 Slide ${index} theme:`, slide.theme);
         
         // Check for images in slide or from original structured content
         let slideImage: any = undefined;
        if (slide.images && slide.images.length > 0) {
          const imageUrl = slide.images[0];
          console.log(`🖼️ Found image URL for slide ${index}:`, imageUrl?.substring(0, 50) + '...');
          
          // Ensure the image URL is properly formatted
          const processedImageUrl = imageUrl.startsWith('data:') ? imageUrl : 
                                  imageUrl.startsWith('http') ? imageUrl : 
                                  `data:image/png;base64,${imageUrl}`;
          
          slideImage = {
            url: processedImageUrl,
            caption: `Image from ${slide.title}`,
            placement: 'right'
          };
          
          console.log(`🖼️ Processed image URL for slide ${index}:`, processedImageUrl?.substring(0, 50) + '...');
        }
        
        // Set up image placement - use dynamic layouts
        const hasImages = slide.images && slide.images.length > 0;
        const shouldUseImageBackground = hasImages && index === 1; // First content slide gets background
        const shouldUseImageLeft = hasImages && !shouldUseImageBackground && index % 2 === 0; // Even slides get image left
        const shouldUseImageRight = hasImages && !shouldUseImageBackground && index % 2 === 1; // Odd slides get image right
        
        // Update layout for better image placement
        if (shouldUseImageLeft && editorLayout === 'content') {
          editorLayout = 'image-left';
        } else if (shouldUseImageRight && editorLayout === 'content') {
          editorLayout = 'image-right';
        }
        
        return {
          id: slide.id,
          title: slide.title,
          content: Array.isArray(slide.content) ? slide.content.join('\n\n') : slide.content,
          layout: editorLayout,
          theme: slide.theme || selectedTheme,
          background: shouldUseImageBackground ? {
            type: 'image',
            imageUrl: slide.images[0]
          } : { type: 'solid', color: currentTheme.colors.light.background },
          image: hasImages && !shouldUseImageBackground ? {
            url: slide.images[0],
            caption: '',
            placement: shouldUseImageLeft ? 'left' : 'right'
          } : slideImage,
          animations: slide.animations?.typing ? ['fade', 'type'] : ['fade'],
          customHtml: html,
          customCss: css,
          generatedImages: []
        };
      }));
      
      console.log('🎯 Converted slides to editor format:', slides.length);
      console.log('🖼️ Slides with images:', slides.filter(s => s.image).length);
      
      setSlides(slides);
      setSelectedSlide(0);
      
      // Automatically save the generated slides
      console.log('💾 Auto-saving generated slides...');
      await saveSlides(slides);
      
      toast({
        title: "Slides Generated and Saved!",
        description: `Successfully created and saved ${slides.length} slides using the unified AISlideGenerator with smart themes and layouts.`,
      });
      
    } catch (error) {
      console.error('❌ Failed to generate slides with AISlideGenerator:', error);
      console.error('Error type:', typeof error);
      console.error('Error message:', error instanceof Error ? error.message : String(error));
      toast({
        title: "Generation Failed",
        description: error instanceof Error ? error.message : "Failed to generate slides. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsGenerating(false);
    }
  }, [caseStudyId, caseStudy, selectedTheme, currentTheme, toast]);

  const regenerateSlideContent = useCallback(async (slideIndex: number) => {
    if (!caseStudy) return;
    
    setIsGenerating(true);
    try {
      console.log('Regenerating content for slide:', slideIndex);
      
      const slide = slides[slideIndex];
      if (!slide) throw new Error('Slide not found');
      
      // Determine what type of content to regenerate based on slide layout and title
      let newContent = '';
      let newTitle = slide.title;
      
      if (slide.title.toLowerCase().includes('challenge') || slide.title.toLowerCase().includes('problem')) {
        newContent = processStructuredContent(caseStudy.content?.sections?.find((s: any) => s.id === 'challenge'));
        newTitle = 'Challenge';
      } else if (slide.title.toLowerCase().includes('approach') || slide.title.toLowerCase().includes('methodology')) {
        newContent = processStructuredContent(caseStudy.content?.sections?.find((s: any) => s.id === 'approach'));
        newTitle = 'Our Approach';
      } else if (slide.title.toLowerCase().includes('solution') || slide.title.toLowerCase().includes('strategy')) {
        newContent = processStructuredContent(caseStudy.content?.sections?.find((s: any) => s.id === 'solution'));
        newTitle = 'Solution';
      } else if (slide.title.toLowerCase().includes('implementation') || slide.title.toLowerCase().includes('results')) {
        newContent = processStructuredContent(caseStudy.content?.sections?.find((s: any) => s.id === 'implementation') || caseStudy.content?.sections?.find((s: any) => s.id === 'results'));
        newTitle = 'Implementation / Results';
      } else if (slide.title.toLowerCase().includes('learnings') || slide.title.toLowerCase().includes('insights')) {
        newContent = processStructuredContent(caseStudy.content?.sections?.find((s: any) => s.id === 'learnings'));
        newTitle = 'Key Learnings';
      } else {
        // For other slides, try to generate content based on the case study summary
        newContent = processContent(caseStudy.content?.summary || caseStudy.content?.overview || '');
      }
      
      // Update the slide with new content
      const updatedSlides = [...slides];
      updatedSlides[slideIndex] = {
        ...updatedSlides[slideIndex],
        title: newTitle,
        content: newContent
      };
      
      setSlides(updatedSlides);
      
      toast({
        title: "Content Regenerated!",
        description: `Successfully regenerated content for slide "${newTitle}".`,
      });
    } catch (error) {
      console.error('Failed to regenerate slide content:', error);
      toast({
        title: "Regeneration Failed",
        description: error instanceof Error ? error.message : "Failed to regenerate content. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsGenerating(false);
    }
  }, [caseStudy, slides, toast]);

  const regenerateAllSlidesContent = useCallback(async () => {
    if (!caseStudy || slides.length === 0) return;
    
    setIsGenerating(true);
    try {
      console.log('🔄 Regenerating content for all slides using AI');
      
      // Extract case study content for AI processing
      let caseStudyContent = '';
      if (caseStudy.content) {
        if (typeof caseStudy.content === 'object') {
          if ('sections' in caseStudy.content && Array.isArray(caseStudy.content.sections)) {
            caseStudyContent = caseStudy.content.sections
              .map((section: any) => {
                if (typeof section.content === 'string') {
                  try {
                    const blocks = JSON.parse(section.content);
                    return Array.isArray(blocks) 
                      ? blocks.filter((b: any) => b.type === 'text').map((b: any) => b.content).join(' ')
                      : section.content;
                  } catch {
                    return section.content;
                  }
                }
                return section.content || '';
              })
              .join('\n\n');
          } else {
            caseStudyContent = JSON.stringify(caseStudy.content);
          }
        } else {
          caseStudyContent = String(caseStudy.content);
        }
      }
      
      // Call AI API to regenerate slide content
      const aiResponse = await fetch('/api/ai/regenerate-slide-content', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          caseStudyTitle: caseStudy.title,
          caseStudyContent: caseStudyContent,
          company: caseStudy.company || 'Unknown Company',
          industry: caseStudy.industry || 'Technology',
          slides: slides.map(slide => ({
            id: slide.id,
            title: slide.title,
            layout: slide.layout,
            currentContent: slide.content
          }))
        })
      });
      
      if (!aiResponse.ok) {
        throw new Error('Failed to regenerate slide content with AI');
      }
      
      const aiResult = await aiResponse.json();
      console.log('✅ AI regeneration result:', aiResult);
      
      // Update slides with AI-generated content
      if (aiResult.slides && Array.isArray(aiResult.slides)) {
        const updatedSlides = slides.map((slide, index) => {
          const aiSlide = aiResult.slides.find((s: any) => s.id === slide.id);
          if (aiSlide) {
                         return {
               ...slide,
               title: aiSlide.title || slide.title,
               content: aiSlide.content || slide.content
             };
          }
          return slide;
        });
        
        setSlides(updatedSlides);
        
        toast({
          title: "All Content Regenerated!",
          description: `Successfully regenerated content for all ${updatedSlides.length} slides using AI.`,
        });
      } else {
        throw new Error('Invalid response format from AI service');
      }
      
    } catch (error) {
      console.error('Failed to regenerate all slides content:', error);
      toast({
        title: "Regeneration Failed",
        description: error instanceof Error ? error.message : "Failed to regenerate content. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsGenerating(false);
    }
  }, [caseStudy, slides, toast]);

  const addSlide = () => {
    const newSlide: Slide = {
      id: `${slides.length + 1}`,
      title: 'New Slide',
      content: 'Add your content here...',
      layout: 'content',
      theme: selectedTheme,
      background: { type: 'solid', color: currentTheme.colors.light.background },
      animations: ['fadeIn']
    };
    setSlides([...slides, newSlide]);
    setSelectedSlide(slides.length);
  };

  const duplicateSlide = (index: number) => {
    const slideToDuplicate = slides[index];
    const newSlide: Slide = {
      ...slideToDuplicate,
      id: `${Date.now()}`,
      title: `${slideToDuplicate.title} (Copy)`,
    };
    
    const newSlides = [...slides];
    newSlides.splice(index + 1, 0, newSlide);
    setSlides(newSlides);
    setSelectedSlide(index + 1);
    
    toast({
      title: "Slide Duplicated",
      description: "The slide has been duplicated and inserted after the current slide.",
    });
  };

  const deleteSlide = (index: number) => {
    if (slides.length <= 1) {
      toast({
        title: "Cannot Delete",
        description: "You must have at least one slide.",
        variant: "destructive",
      });
      return;
    }
    
    const newSlides = slides.filter((_, i) => i !== index);
    setSlides(newSlides);
    
    if (selectedSlide >= newSlides.length) {
      setSelectedSlide(newSlides.length - 1);
    }
    
    toast({
      title: "Slide Deleted",
      description: "The slide has been removed from your presentation.",
    });
  };

  const updateSlide = (index: number, updates: Partial<Slide>) => {
    const newSlides = [...slides];
    newSlides[index] = { ...newSlides[index], ...updates };
    setSlides(newSlides);
  };

  // Toggle edit mode for slide content
  const toggleEditMode = (slideIndex?: number) => {
    const currentSlideIndex = slideIndex !== undefined ? slideIndex : selectedSlide;
    const slide = slides[currentSlideIndex];
    
    if (editingSlide === slide.id) {
      // Save changes
      updateSlide(currentSlideIndex, {
        title: editingTitle,
        content: editingContent
      });
      setEditingSlide(null);
      toast({
        title: "Slide Updated",
        description: "Slide content has been saved successfully.",
      });
    } else {
      // Enter edit mode
      setEditingSlide(slide.id);
      setEditingTitle(slide.title);
      setEditingContent(slide.content);
    }
  };

  // Load available images from case study database
  const loadAvailableImages = async () => {
    setIsLoadingImages(true);
    try {
      // Load images from current case study
      const currentCaseStudyImages = await fetch(`/api/case-studies/${caseStudyId}/extracted-images`);
      const currentImages = currentCaseStudyImages.ok ? await currentCaseStudyImages.json() : [];
      
      // Load images from all case studies for broader selection
      const allImagesResponse = await fetch('/api/extracted-images/all');
      const allImages = allImagesResponse.ok ? await allImagesResponse.json() : [];
      
      // Combine and format images
      const formattedImages = [...currentImages, ...allImages].map((img: any) => ({
        id: img.id,
        url: img.imageData || img.image_data,
        caption: img.analysis || 'No description available',
        category: img.category || 'content',
        businessRelevance: img.businessRelevance || img.business_relevance || 'medium',
        caseStudyTitle: img.caseStudyTitle || 'Unknown',
        isFromCurrentCaseStudy: currentImages.some((current: any) => current.id === img.id)
      })).filter((img: any) => img.url); // Only include images with data
      
      setAvailableImages(formattedImages);
    } catch (error) {
      console.error('Failed to load available images:', error);
      toast({
        title: "Error",
        description: "Failed to load available images.",
        variant: "destructive"
      });
    } finally {
      setIsLoadingImages(false);
    }
  };

  // Handle image replacement - now opens selection modal
  const handleImageReplace = async (slideIndex: number) => {
    setSelectedSlideIndex(slideIndex);
    await loadAvailableImages();
    setShowImageSelector(true);
  };

  // Select image from database
  const selectImageFromDatabase = (imageData: any) => {
    updateSlide(selectedSlideIndex, {
      image: {
        url: imageData.url,
        caption: imageData.caption,
        placement: slides[selectedSlideIndex].image?.placement || 'right'
      }
    });
    
    setShowImageSelector(false);
    
    toast({
      title: "Image Updated",
      description: "Slide image has been replaced successfully.",
    });
  };

  // Upload new image (fallback option)
  const uploadNewImage = async () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    
    input.onchange = async (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;
      
      try {
        const formData = new FormData();
        formData.append('file', file);
        
        const response = await fetch('/api/upload-image', {
          method: 'POST',
          body: formData
        });
        
        if (response.ok) {
          const result = await response.json();
          const imageUrl = result.url;
          
          updateSlide(selectedSlideIndex, {
            image: {
              url: imageUrl,
              caption: file.name,
              placement: slides[selectedSlideIndex].image?.placement || 'right'
            }
          });
          
          setShowImageSelector(false);
          
          toast({
            title: "Image Updated",
            description: "Slide image has been replaced successfully.",
          });
        }
      } catch (error) {
        console.error('Failed to upload image:', error);
        toast({
          title: "Error",
          description: "Failed to upload image. Please try again.",
          variant: "destructive",
        });
      }
    };
    
    input.click();
  };

  const replaceImage = (slideIndex: number, newImageUrl: string, newCaption: string) => {
    const newSlides = [...slides];
    newSlides[slideIndex] = {
      ...newSlides[slideIndex],
      image: {
        url: newImageUrl,
        caption: newCaption,
        placement: newSlides[slideIndex].image?.placement || 'left'
      }
    };
    setSlides(newSlides);
  };

  const removeImage = (slideIndex: number) => {
    const newSlides = [...slides];
    newSlides[slideIndex] = {
      ...newSlides[slideIndex],
      image: undefined
    };
    setSlides(newSlides);
  };

  // Save slides function that accepts slides data directly
  const saveSlides = async (slidesToSave: Slide[]) => {
    setSaveStatus('saving');
    try {
      if (!caseStudy?.id) {
        throw new Error('Case study ID is missing');
      }

      // Prepare the slides data to save
      const slidesData = {
        slides: slidesToSave,
        lastModified: new Date().toISOString(),
        slideCount: slidesToSave.length
      };

      // Save slides to the case study
      const response = await fetch(`/api/case-studies/${caseStudy.id}/slides`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(slidesData),
      });

      if (!response.ok) {
        throw new Error(`Failed to save slides: ${response.statusText}`);
      }

      const result = await response.json();
      console.log('Slides saved successfully:', result);
      
      setSaveStatus('saved');
      
      // Reset save status after 3 seconds
      setTimeout(() => {
        setSaveStatus('idle');
      }, 3000);

      return result;

    } catch (error) {
      console.error('Error saving slides:', error);
      setSaveStatus('error');
      throw error;
    }
  };

  const handleSave = async () => {
    try {
      await saveSlides(slides);
      toast({
        title: "Saved",
        description: `Successfully saved ${slides.length} slides to the case study.`,
      });
    } catch (error) {
      toast({
        title: "Save Failed",
        description: error instanceof Error ? error.message : "Failed to save slides. Please try again.",
        variant: "destructive",
      });
    }
  };



  const startPresentation = () => {
    setIsPresenting(true);
  };

  const stopPresentation = () => {
    setIsPresenting(false);
  };

  const nextSlide = () => {
    if (selectedSlide < slides.length - 1) {
      setSelectedSlide(selectedSlide + 1);
    }
  };

  const previousSlide = () => {
    if (selectedSlide > 0) {
      setSelectedSlide(selectedSlide - 1);
    }
  };

  // Navigation functions
  const navigateToHome = () => {
    window.location.href = '/';
  };

  const navigateToCaseStudies = () => {
    window.location.href = '/case-studies';
  };

  const navigateToCaseStudy = () => {
    if (caseStudy?.id) {
      window.location.href = `/case-study/${caseStudy.id}`;
    }
  };

  const renderSlideThumbnail = (slide: Slide, index: number) => {
    const isSelected = selectedSlide === index;
    
    return (
      <Card
        key={slide.id}
        className={cn(
          "relative flex h-[120px] w-[180px] flex-col items-center justify-center overflow-hidden rounded-lg border-2 p-2 shadow-sm transition-all hover:border-[#7e55d6] cursor-pointer group",
          isSelected ? "border-[#7e55d6] bg-[#7e55d6]/10" : "border-gray-200 bg-white"
        )}
        onClick={() => setSelectedSlide(index)}
      >
        {/* Regenerate Button Overlay */}
        <Button
          variant="ghost"
          size="sm"
          className="absolute top-1 right-1 h-6 w-6 p-0 opacity-0 group-hover:opacity-100 transition-opacity bg-white/80 hover:bg-white shadow-sm"
          onClick={(e) => {
            e.stopPropagation();
            regenerateSlideContent(index);
          }}
          disabled={isGenerating}
          title="Regenerate content"
        >
          <Sparkles className="h-3 w-3" />
        </Button>
        <div className="absolute left-2 top-2 flex items-center gap-1 text-xs text-muted-foreground">
          <span className="font-medium">{slide.id}</span>
          <FileText className="h-3 w-3" />
        </div>
        <div className="flex flex-col items-center justify-center gap-1">
          {slide.layout === 'hero' && (
            <div className="w-full h-full flex flex-col items-center justify-center p-2">
              <div className="text-xs text-[#7e55d6] mb-1">Case Study</div>
              <div className="text-sm font-semibold text-gray-800 text-center leading-tight">
                {slide.title}
              </div>
            </div>
          )}
          {slide.layout === 'content' && (
            <div className="w-full h-full flex flex-col items-center justify-center p-2">
              <div className="text-xs text-gray-600 mb-1">Content</div>
              <div className="text-sm font-medium text-gray-800 text-center leading-tight">
                {slide.title}
              </div>
            </div>
          )}
          {slide.layout === 'image-left' && (
            <div className="w-full h-full flex flex-col items-center justify-center p-2">
              <div className="text-xs text-gray-600 mb-1">Image Left</div>
              <div className="text-sm font-medium text-gray-800 text-center leading-tight">
                {slide.title}
              </div>
            </div>
          )}
          {slide.layout === 'image-right' && (
            <div className="w-full h-full flex flex-col items-center justify-center p-2">
              <div className="text-xs text-gray-600 mb-1">Image Right</div>
              <div className="text-sm font-medium text-gray-800 text-center leading-tight">
                {slide.title}
              </div>
            </div>
          )}
          {slide.layout === 'two-column' && (
            <div className="w-full h-full flex flex-col items-center justify-center p-2">
              <div className="text-xs text-gray-600 mb-1">Two Column</div>
              <div className="text-sm font-medium text-gray-800 text-center leading-tight">
                {slide.title}
              </div>
            </div>
          )}
        </div>
      </Card>
    );
  };

  const renderCurrentSlide = () => {
    console.log('🎨 renderCurrentSlide called');
    console.log('📊 Current slides state:', slides);
    console.log('📊 Slides length:', slides.length);
    console.log('📊 Selected slide:', selectedSlide);
    console.log('📊 Is loading case study:', isLoadingCaseStudy);
    console.log('📊 Case study exists:', !!caseStudy);
    
    if (isLoadingCaseStudy) {
      console.log('🎨 Rendering loading state');
      return (
        <div className="flex items-center justify-center p-8">
          <div className="text-center">
            <div className="w-16 h-16 bg-gray-200 rounded-full flex items-center justify-center mb-4 animate-pulse">
              <FileText className="w-8 h-8 text-gray-400" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">Loading case study...</h3>
            <p className="text-gray-600">Please wait while we load the case study data</p>
          </div>
        </div>
      );
    }

    if (!caseStudy) {
      console.log('🎨 Rendering no case study state');
      return (
        <div className="flex items-center justify-center p-8">
          <div className="text-center">
            <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mb-4">
              <X className="w-8 h-8 text-red-500" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">Case study not found</h3>
            <p className="text-gray-600 mb-6">The case study you're looking for doesn't exist or couldn't be loaded</p>
            <UntitledButton color="primary" size="md" onClick={() => window.history.back()}>
              Go Back
            </UntitledButton>
          </div>
        </div>
      );
    }

    if (slides.length === 0) {
      console.log('🎨 Rendering no slides state');
      return (
        <div className="flex items-center justify-center p-8">
          <div className="text-center">
            <div className="w-16 h-16 bg-gray-200 rounded-full flex items-center justify-center mb-4">
              <Sparkles className="w-8 h-8 text-gray-400" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">No slides yet</h3>
            <p className="text-gray-600 mb-6">Generate slides from your case study to get started</p>
            <UntitledButton color="primary" size="md" onClick={() => generateSlidesFromCaseStudy()} disabled={isGenerating}>
              {isGenerating ? 'Generating...' : 'Generate Slides'}
            </UntitledButton>
          </div>
        </div>
      );
    }

    const slide = slides[selectedSlide];
    const themeName = slide.theme || selectedTheme;
    const theme = themes[themeName] || themes[selectedTheme] || themes['gamma']; // Fallback to gamma theme
    const colors = theme.colors.light;
    
    // Debug logging for slide content
    console.log('🎨 Current slide:', slide);
    console.log('🎨 Slide has customHtml:', !!slide.customHtml);
    console.log('🎨 Slide has customCss:', !!slide.customCss);
    console.log('🎨 Slide layout:', slide.layout);
    console.log('🎨 Slide image:', slide.image);
    if (slide.customHtml) {
      console.log('🎨 Slide HTML Content:', slide.customHtml.substring(0, 500) + '...');
    }
    if (slide.customCss) {
      console.log('🎨 Slide CSS Content:', slide.customCss.substring(0, 500) + '...');
    }

    return (
      <div className="flex items-center justify-center p-8">
        <Card className="relative h-[600px] w-[900px] overflow-hidden rounded-lg border bg-white shadow-lg">
          {/* Options Button */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm" className="absolute right-4 top-4 bg-transparent">
                Options
                <ChevronDownIcon className="ml-1 h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => toggleEditMode()}>
                <Edit3 className="mr-2 h-4 w-4" />
                {editingSlide === slides[selectedSlide]?.id ? 'Save Changes' : 'Edit Text'}
              </DropdownMenuItem>
              {slides[selectedSlide]?.image && (
                <DropdownMenuItem onClick={() => handleImageReplace(selectedSlide)}>
                  <ImageIcon className="mr-2 h-4 w-4" />
                  Replace Image
                </DropdownMenuItem>
              )}
              <DropdownMenuItem onClick={() => duplicateSlide(selectedSlide)}>
                <CopyIcon className="mr-2 h-4 w-4" />
                Duplicate
              </DropdownMenuItem>
              <DropdownMenuItem 
                onClick={() => regenerateSlideContent(selectedSlide)}
                disabled={isGenerating}
              >
                <Sparkles className="mr-2 h-4 w-4" />
                {isGenerating ? 'Regenerating...' : 'Regenerate Content'}
              </DropdownMenuItem>
              <DropdownMenuItem 
                onClick={() => deleteSlide(selectedSlide)}
                className="text-red-600"
              >
                <TrashIcon className="mr-2 h-4 w-4" />
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

                    {/* Slide Content */}
          <div className="w-full h-full">
            {/* Show editing interface if in edit mode */}
            {editingSlide === slide.id ? (
              <div className="p-8 h-full flex flex-col gap-6 bg-white">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold text-gray-900">Edit Slide Content</h3>
                  <div className="flex gap-2">
                    <Button 
                      size="sm" 
                      onClick={() => toggleEditMode()}
                      className="bg-green-600 hover:bg-green-700 text-white"
                    >
                      <Save className="w-4 h-4 mr-2" />
                      Save Changes
                    </Button>
                    <Button 
                      size="sm" 
                      variant="outline" 
                      onClick={() => setEditingSlide(null)}
                    >
                      <X className="w-4 h-4 mr-2" />
                      Cancel
                    </Button>
                  </div>
                </div>
                
                <div className="flex-1 flex flex-col gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Slide Title
                    </label>
                    <input
                      type="text"
                      value={editingTitle}
                      onChange={(e) => setEditingTitle(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="Enter slide title..."
                    />
                  </div>
                  
                  <div className="flex-1">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Slide Content
                    </label>
                    <Textarea
                      value={editingContent}
                      onChange={(e) => setEditingContent(e.target.value)}
                      className="w-full h-full min-h-[300px] resize-none"
                      placeholder="Enter slide content... Use line breaks to create bullet points."
                    />
                  </div>
                  
                  {slide.image && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Current Image
                      </label>
                      <div className="flex items-center gap-4">
                        <img 
                          src={slide.image.url} 
                          alt={slide.image.caption}
                          className="w-24 h-24 object-cover rounded-lg border"
                        />
                        <Button 
                          size="sm" 
                          variant="outline"
                          onClick={() => handleImageReplace(selectedSlide)}
                        >
                          <ImageIcon className="w-4 h-4 mr-2" />
                          Replace Image
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              /* Always use iframe rendering with generateSlideHtml for consistency */
              <div className="w-full h-full">
                <iframe
                  srcDoc={`
                    <!DOCTYPE html>
                    <html>
                      <head>
                        <meta charset="utf-8">
                        <meta name="viewport" content="width=device-width, initial-scale=1.0">
                        <style>
                          ${generateSlideHtml(slide).css}
                        </style>
                      </head>
                      <body>
                        ${generateSlideHtml(slide).html}
                      </body>
                    </html>
                `}
                className="w-full h-full border-0"
                title="Slide Preview"
                sandbox="allow-same-origin allow-scripts"
                />
              </div>
            )}

          </div>
        </Card>
      </div>
    );
  };

  if (isPresenting) {
    return (
      <div className="fixed inset-0 bg-black z-50">
        <div className="absolute top-4 right-4 flex gap-2 z-10">
          <Button variant="secondary" onClick={stopPresentation}>
            <X className="h-4 w-4" />
          </Button>
        </div>
        
        <div className="h-full flex items-center justify-center p-8">
          {slides[selectedSlide] && (
            <div className="bg-white w-full max-w-4xl aspect-[16/9] rounded-lg shadow-lg overflow-hidden">
              <div 
                className="flex h-full items-center justify-between p-16 relative overflow-hidden"
                style={{
                  backgroundColor: slides[selectedSlide].background.type === 'solid' ? slides[selectedSlide].background.color : 'transparent',
                  background: slides[selectedSlide].background.type === 'gradient' ? slides[selectedSlide].background.gradient : undefined,
                  backgroundImage: slides[selectedSlide].background.type === 'image' ? `url(${slides[selectedSlide].background.imageUrl})` : undefined,
                  backgroundSize: 'cover',
                  backgroundPosition: 'center',
                }}
              >
                {/* Use iframe rendering for slides with custom HTML/CSS */}
                {slides[selectedSlide].customHtml && slides[selectedSlide].customCss ? (
                  <div className="w-full h-full">
                    <iframe
                      srcDoc={`
                        <!DOCTYPE html>
                        <html>
                          <head>
                            <meta charset="utf-8">
                            <meta name="viewport" content="width=device-width, initial-scale=1.0">
                            <style>
                              * {
                                margin: 0;
                                padding: 0;
                                box-sizing: border-box;
                              }
                              body {
                                width: 100%;
                                height: 100vh;
                                overflow: hidden;
                                font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
                              }
                              ${slides[selectedSlide].customCss}
                              .slide-container { 
                                width: 100%; 
                                height: 100%; 
                                display: flex;
                                align-items: center;
                                justify-content: center;
                              }
                              .slide-image { 
                                max-width: 100%; 
                                height: auto; 
                                display: block;
                              }
                              img { 
                                max-width: 100%; 
                                height: auto; 
                                display: block;
                              }
                            </style>
                          </head>
                          <body>
                            ${slides[selectedSlide].customHtml}
                          </body>
                        </html>
                      `}
                      className="w-full h-full border-0"
                      title="Slide Presentation"
                      sandbox="allow-same-origin allow-scripts"
                    />
                  </div>
                ) : slides[selectedSlide].layout === 'hero' ? (
                  <>
                    {/* Background overlay for better text readability */}
                    {slides[selectedSlide].image && (
                      <div 
                        className="absolute inset-0 bg-black bg-opacity-40 z-0"
                        style={{
                          backgroundImage: `url(${slides[selectedSlide].image.url})`,
                          backgroundSize: 'cover',
                          backgroundPosition: 'center',
                          backgroundRepeat: 'no-repeat'
                        }}
                      />
                    )}
                    <div className="flex flex-col gap-4 relative z-10 w-full">
                      <p className="text-[#7e55d6] text-2xl font-semibold drop-shadow-lg">Case Study</p>
                      <h2 className="text-6xl font-bold text-white drop-shadow-lg">{slides[selectedSlide].title}</h2>
                      <p className="mt-8 text-lg font-medium text-white drop-shadow-lg">Professional Presentation</p>
                    </div>
                  </>
                                ) : (
                  <>
                    {slides[selectedSlide].layout === 'content' && (
                      <div className="w-full px-12">
                        <h2 className="text-4xl font-bold text-gray-800 mb-8">{slides[selectedSlide].title}</h2>
                        <div className="text-xl text-gray-700 leading-relaxed">
                          {slides[selectedSlide].content.split('\n').filter(line => line.trim()).map((point, index) => (
                            <div key={index} className="flex items-start gap-4 mb-4">
                              <div className="w-3 h-3 bg-[#7e55d6] rounded-full mt-2 flex-shrink-0"></div>
                              <span>{point.trim()}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </>
                )}
                {slides[selectedSlide].layout === 'image-left' && (
                  <div className="w-full flex h-full gap-0">
                    {slides[selectedSlide].image && (
                      <div className="w-1/2 h-full">
                        <img
                          src={slides[selectedSlide].image.url}
                          alt={slides[selectedSlide].image.caption}
                          className="h-full w-full object-cover"
                          style={{ 
                            height: '100%', 
                            width: '100%',
                            objectFit: 'cover',
                            objectPosition: 'center'
                          }}
                          onError={(e) => {
                            console.error(`❌ Image failed to load for slide ${slides[selectedSlide].id}:`, {
                              imageUrl: slides[selectedSlide].image?.url?.substring(0, 100) + '...',
                              fullUrl: slides[selectedSlide].image?.url
                            });
                            // Show fallback gradient
                            const div = e.currentTarget.parentElement;
                            if (div) {
                              div.style.background = 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)';
                              div.innerHTML = '<div class="flex items-center justify-center h-full text-white text-lg">Image not available</div>';
                            }
                          }}
                          onLoad={() => {
                            console.log(`✅ Image loaded successfully for slide ${slides[selectedSlide].id}`);
                          }}
                        />
                      </div>
                    )}
                    <div className="flex-1 flex flex-col justify-center px-12">
                      <h2 className="text-4xl font-bold text-gray-800 mb-6">{slides[selectedSlide].title}</h2>
                      <div className="text-lg text-gray-700 leading-relaxed">
                        {slides[selectedSlide].content.split('\n').filter(line => line.trim()).map((point, index) => (
                          <div key={index} className="flex items-start gap-3 mb-3">
                            <div className="w-2 h-2 bg-[#7e55d6] rounded-full mt-2 flex-shrink-0"></div>
                            <span>{point.trim()}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
                {slides[selectedSlide].layout === 'image-right' && (
                  <div className="w-full flex h-full gap-0">
                    <div className="flex-1 flex flex-col justify-center px-12">
                      <h2 className="text-4xl font-bold text-gray-800 mb-6">{slides[selectedSlide].title}</h2>
                      <div className="text-lg text-gray-700 leading-relaxed">
                        {slides[selectedSlide].content.split('\n').filter(line => line.trim()).map((point, index) => (
                          <div key={index} className="flex items-start gap-3 mb-3">
                            <div className="w-2 h-2 bg-[#7e55d6] rounded-full mt-2 flex-shrink-0"></div>
                            <span>{point.trim()}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                    {slides[selectedSlide].image && (
                      <div className="w-1/2 h-full">
                        <img
                          src={slides[selectedSlide].image.url}
                          alt={slides[selectedSlide].image.caption}
                          className="h-full w-full object-cover"
                          style={{ 
                            height: '100%', 
                            width: '100%',
                            objectFit: 'cover',
                            objectPosition: 'center'
                          }}
                          onError={(e) => {
                            console.error(`❌ Image failed to load for slide ${slides[selectedSlide].id}:`, {
                              imageUrl: slides[selectedSlide].image?.url?.substring(0, 100) + '...',
                              caption: slides[selectedSlide].image?.caption
                            });
                            // Show fallback gradient
                            const div = e.currentTarget.parentElement;
                            if (div) {
                              div.style.background = 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)';
                              div.innerHTML = '<div class="flex items-center justify-center h-full text-white text-lg">Image not available</div>';
                            }
                          }}
                          onLoad={() => {
                            console.log(`✅ Image loaded successfully for slide ${slides[selectedSlide].id}`, slides[selectedSlide].image?.caption);
                          }}
                        />
                      </div>
                    )}
                  </div>
                )}
                {slides[selectedSlide].layout === 'two-column' && (
                  <div className="w-full flex h-full gap-0">
                    <div className="w-1/2 flex flex-col justify-center px-12">
                      <h2 className="text-4xl font-bold text-gray-800 mb-6">{slides[selectedSlide].title}</h2>
                      <div className="text-lg text-gray-700 leading-relaxed">
                        {slides[selectedSlide].content.split('\n').filter(line => line.trim()).map((point, index) => (
                          <div key={index} className="flex items-start gap-3 mb-3">
                            <div className="w-2 h-2 bg-[#7e55d6] rounded-full mt-2 flex-shrink-0"></div>
                            <span>{point.trim()}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                    {slides[selectedSlide].image && (
                      <div className="w-1/2 h-full">
                        <img
                          src={slides[selectedSlide].image.url}
                          alt={slides[selectedSlide].image.caption}
                          className="h-full w-full object-cover"
                          style={{ 
                            height: '100%', 
                            width: '100%',
                            objectFit: 'cover',
                            objectPosition: 'center'
                          }}
                        />
                      </div>
                    )}
                  </div>
                )}
                {slides[selectedSlide].layout === 'custom' && slides[selectedSlide].customHtml && (
                  <div className="w-full h-full">
                    <iframe
                      srcDoc={`
                        <!DOCTYPE html>
                        <html>
                          <head>
                            <meta charset="utf-8">
                            <meta name="viewport" content="width=device-width, initial-scale=1.0">
                            <style>
                              * {
                                margin: 0;
                                padding: 0;
                                box-sizing: border-box;
                              }
                              body {
                                width: 100%;
                                height: 100vh;
                                overflow: hidden;
                                font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
                              }
                              ${slides[selectedSlide].customCss || ''}
                              .slide-container { 
                                width: 100%; 
                                height: 100%; 
                                display: flex;
                                align-items: center;
                                justify-content: center;
                              }
                              .slide-image { 
                                max-width: 100%; 
                                height: auto; 
                                display: block;
                              }
                              img { 
                                max-width: 100%; 
                                height: auto; 
                                display: block;
                              }
                            </style>
                          </head>
                          <body>
                            ${slides[selectedSlide].customHtml}
                          </body>
                        </html>
                      `}
                      className="w-full h-full border-0"
                      title="Custom Slide Presentation"
                      sandbox="allow-same-origin allow-scripts"
                    />
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
        
        <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex gap-4">
          <Button
            variant="secondary"
            onClick={previousSlide}
            disabled={selectedSlide === 0}
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          
          <div className="flex items-center gap-2">
            {slides.map((_, index) => (
              <button
                key={index}
                className={`w-3 h-3 rounded-full transition-all ${
                  index === selectedSlide
                    ? 'bg-white'
                    : 'bg-white/30 hover:bg-white/50'
                }`}
                onClick={() => setSelectedSlide(index)}
              />
            ))}
          </div>
          
          <Button
            variant="secondary"
            onClick={nextSlide}
            disabled={selectedSlide === slides.length - 1}
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="grid min-h-screen w-full grid-cols-[240px_1fr_60px] grid-rows-[64px_1fr] bg-gray-50">
      {/* Header */}
              <div className="col-span-3 row-span-1 border-b bg-white">
        <header className="flex h-full items-center justify-between px-4">
          <div className="flex items-center gap-4">
            {/* Back Button */}
            <button
              onClick={() => window.history.back()}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              title="Go back"
            >
              <ChevronLeft className="h-5 w-5 text-gray-600" />
            </button>

            {/* Breadcrumbs */}
            <nav className="flex items-center space-x-2 text-sm text-muted-foreground">
              <button 
                className="flex items-center gap-1 hover:text-foreground transition-colors"
                onClick={navigateToHome}
                title="Go to Home"
              >
                <HomeIcon className="h-4 w-4" />
              </button>
              <ChevronRight className="h-3 w-3" />
              <button 
                className="hover:text-foreground transition-colors"
                onClick={navigateToCaseStudies}
                title="Go to Case Studies"
              >
                Case studies
              </button>
              <ChevronRight className="h-3 w-3" />
              <button 
                className="hover:text-foreground transition-colors"
                onClick={navigateToCaseStudy}
                title={`Go to ${caseStudy?.title || 'Case Study'}`}
                disabled={!caseStudy?.id}
              >
                {isLoadingCaseStudy ? 'Loading...' : (caseStudy?.title || 'Case Study')}
              </button>
              <ChevronRight className="h-3 w-3" />
              <span className="font-medium text-foreground">Case study slides</span>
            </nav>

            {/* Main Title */}
            <h1 className="ml-6 text-xl font-semibold">
              {isLoadingCaseStudy ? 'Loading...' : `${caseStudy?.title || 'Case Study'} - Slides`}
            </h1>
          </div>

          <div className="flex items-center gap-2">
            {/* Save Status Indicator */}
            <div className="flex items-center space-x-2 text-xs text-slate-500">
              <div className={`w-2 h-2 rounded-full ${
                saveStatus === "saved" ? "bg-green-500" : 
                saveStatus === "saving" ? "bg-yellow-500 animate-pulse" : 
                saveStatus === "error" ? "bg-red-500" : "bg-gray-400"
              }`}></div>
              <span>
                {saveStatus === "saved" ? "Saved" : 
                 saveStatus === "saving" ? "Saving..." : 
                 saveStatus === "error" ? "Error" : "Ready"}
              </span>
            </div>

            {/* Preview Button */}
            <Button
              variant="outline"
              size="sm"
              onClick={startPresentation}
              disabled={slides.length === 0}
              className="flex items-center gap-1"
            >
              <Eye className="w-4 h-4" />
              <span>Preview</span>
            </Button>

            {/* Regenerate All Content Button */}
            {slides.length > 0 && (
              <Button
                variant="outline"
                size="sm"
                onClick={regenerateAllSlidesContent}
                disabled={isGenerating}
                className="flex items-center gap-1"
              >
                <Sparkles className="w-4 h-4" />
                <span>{isGenerating ? 'Regenerating...' : 'Regenerate All'}</span>
              </Button>
            )}

            {/* Generate Slides Button if no slides exist */}
            {slides.length === 0 && caseStudy && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => generateSlidesFromCaseStudy(caseStudy)}
                disabled={isGenerating}
                className="flex items-center gap-1"
              >
                <Sparkles className="w-4 h-4" />
                <span>{isGenerating ? 'Generating...' : 'Generate Slides'}</span>
              </Button>
            )}

            {/* See other formats dropdown */}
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
                    const caseStudyId = caseStudy?.id;
                    console.log('[Navigate] Attempting to navigate to Case Study Editor.', { caseStudyId });
                    if (caseStudyId) {
                      setLocation(`/case-study/${caseStudyId}/edit`);
                    } else {
                      console.error('[Navigate] Failed: Case Study ID is missing.');
                      toast({ title: "Navigation Error", description: "Could not navigate to case study editor because the Case Study ID is missing.", variant: "destructive" });
                    }
                  }}
                >
                  <FileText className="w-4 h-4" />
                  Case study editor
                </DropdownMenuItem>
                <DropdownMenuItem 
                  className="text-sm py-2 px-3 hover:bg-gray-50 cursor-pointer flex items-center gap-2"
                  onClick={() => {
                    const caseStudyId = caseStudy?.id;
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
                    const caseStudyId = caseStudy?.id;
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
                    const caseStudyId = caseStudy?.id;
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
                    const caseStudyId = caseStudy?.id;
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

            {/* Save Button */}
            <button
              onClick={handleSave}
              disabled={saveStatus === "saving"}
              className="px-3 py-2 rounded-lg bg-purple-500 text-white hover:bg-purple-600 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {saveStatus === "saving" ? "Saving..." : "Save"}
            </button>
          </div>
        </header>
      </div>

      {/* Left Sidebar */}
      <div className="col-span-1 row-span-1 border-r bg-white">
                <ScrollArea className="h-full p-4">
          <div className="flex flex-col items-center gap-4">
            {/* Case Study Info Header */}
            {caseStudy && (
              <div className="w-full p-3 bg-[#7e55d6]/10 rounded-lg border border-[#7e55d6]/20 mb-4">
                <div className="flex items-center gap-2 mb-2">
                  <FileText className="w-4 h-4 text-[#7e55d6]" />
                  <span className="text-sm font-medium text-[#7e55d6]">Case Study</span>
                </div>
                <h3 className="text-sm font-semibold text-gray-900 truncate" title={caseStudy.title}>
                  {caseStudy.title}
                </h3>
                {caseStudy.author && (
                  <p className="text-xs text-gray-600 mt-1">by {caseStudy.author}</p>
                )}
              </div>
            )}

            {/* AI Slide Generation Integration */}
            {caseStudy && slides.length === 0 && (
              <div className="w-full mb-4">
                <SlideGenerationIntegration
                  caseStudyId={caseStudyId}
                  caseStudyData={caseStudy}
                  onSlidesGenerated={(generatedSlides) => {
                    console.log('📨 Slide deck editor received slides:', generatedSlides);
                    console.log('📨 Slides array length:', generatedSlides?.length);
                    console.log('📨 Slides type:', typeof generatedSlides);
                    console.log('📨 Slides is array:', Array.isArray(generatedSlides));
                    
                    if (!generatedSlides || !Array.isArray(generatedSlides) || generatedSlides.length === 0) {
                      console.error('❌ No slides received or invalid format:', generatedSlides);
                      toast({
                        title: "Generation Failed",
                        description: "No slides were generated. Please try again.",
                        variant: "destructive"
                      });
                      return;
                    }
                    
                    // Convert generated slides to the format expected by the editor
                    const convertedSlides = generatedSlides.map((slide: any, index: number) => {
                      console.log(`📄 Converting slide ${index}:`, slide);
                      
                      // Convert content from array to string
                      let slideContent = 'Content will be added here...';
                      if (slide.content) {
                        if (Array.isArray(slide.content)) {
                          slideContent = slide.content.join('\n\n');
                        } else {
                          slideContent = slide.content;
                        }
                      }
                      
                      console.log(`📝 Slide ${index} content:`, slideContent.substring(0, 100) + '...');
                      
                      return {
                        id: `slide-${index + 1}`,
                        title: slide.title || `Slide ${index + 1}`,
                        content: slideContent,
                        layout: slide.layout || 'content',
                        theme: slide.theme || 'gamma',
                        background: slide.background || { type: 'solid' as const, color: '#ffffff' },
                        image: slide.image,
                        animations: slide.animations || ['fade'],
                        customHtml: slide.customHtml,
                        customCss: slide.customCss,
                        generatedImages: slide.generatedImages || []
                      };
                    });
                    
                    console.log('📊 Converting to editor format:', convertedSlides);
                    console.log('📊 Converted slides length:', convertedSlides.length);
                    
                    setSlides(convertedSlides);
                    setSelectedSlide(0);
                    
                    console.log('✅ Slides set in editor, selectedSlide:', 0);
                    console.log('✅ Current slides state should now have:', convertedSlides.length, 'slides');
                    
                    toast({
                      title: "Slides Generated Successfully!",
                      description: `Created ${convertedSlides.length} slides with AI-powered enhancements.`,
                    });
                  }}
                  onGenerationStart={() => {
                    setIsGenerating(true);
                  }}
                  onGenerationComplete={() => {
                    setIsGenerating(false);
                  }}
                  onGenerationError={(error) => {
                    setIsGenerating(false);
                    toast({
                      title: "Generation Failed",
                      description: error,
                      variant: "destructive"
                    });
                  }}
                />
              </div>
            )}

            {isLoadingCaseStudy ? (
              <div className="text-center py-8">
                <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mb-3 animate-pulse">
                  <FileText className="w-6 h-6 text-gray-400" />
                </div>
                <p className="text-sm text-gray-600">Loading case study...</p>
              </div>
            ) : !caseStudy ? (
              <div className="text-center py-8">
                <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mb-3">
                  <X className="w-6 h-6 text-red-500" />
                </div>
                <p className="text-sm text-gray-600">Case study not found</p>
              </div>
            ) : slides.length === 0 ? (
              <div className="text-center py-8">
                <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mb-3">
                  <Sparkles className="w-6 h-6 text-gray-400" />
                </div>
                <p className="text-sm text-gray-600 mb-4">No slides yet</p>
                <UntitledButton color="primary" size="sm" onClick={() => generateSlidesFromCaseStudy()} disabled={isGenerating}>
                  {isGenerating ? 'Generating...' : 'Generate Slides'}
                </UntitledButton>
              </div>
            ) : (
              <>
                {slides.map((slide, index) => renderSlideThumbnail(slide, index))}
                {/* Add new slide button */}
                <Button 
                  variant="outline"
                  className="flex items-center justify-center gap-2 p-3 border-dashed border-gray-300 hover:bg-gray-50 text-gray-600 w-[180px] h-[120px]"
                  onClick={addSlide}
                >
                  <PlusIcon size={16} />
                  <span className="text-sm font-medium">Add slide</span>
                </Button>
              </>
            )}
          </div>
        </ScrollArea>
      </div>

      {/* Main Content Area (Slide Editor) */}
      <main className="col-span-1 row-span-1">
        {renderCurrentSlide()}
      </main>

      {/* Right Sidebar */}
      <div className="col-span-1 row-span-1 border-l bg-white">
        <div className="flex h-full flex-col items-center justify-start gap-4 py-4">
          <Button 
            variant="ghost" 
            size="icon" 
            className="h-10 w-10 text-muted-foreground hover:text-foreground"
            onClick={() => {
              if (slides[selectedSlide]) {
                const { html, css } = generateSlideHtml(slides[selectedSlide]);
                setEditingHtml(html);
                setEditingCss(css);
                setShowCodeEditor(true);
              }
            }}
            disabled={slides.length === 0}
            title="Edit HTML/CSS"
          >
            <Code className="h-5 w-5" />
            <span className="sr-only">Code Editor</span>
          </Button>
          <Button 
            variant="ghost" 
            size="icon" 
            className="h-10 w-10 text-muted-foreground hover:text-foreground"
            onClick={() => setShowImageGenerator(true)}
            disabled={slides.length === 0}
            title="Generate AI Image"
          >
            <Sparkles className="h-5 w-5" />
            <span className="sr-only">Generate Image</span>
          </Button>
          <Button variant="ghost" size="icon" className="h-10 w-10 text-muted-foreground hover:text-foreground">
            <ImageIcon className="h-5 w-5" />
            <span className="sr-only">Image</span>
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="h-10 w-10 text-muted-foreground hover:text-foreground">
                <Layout className="h-5 w-5" />
                <span className="sr-only">Layout</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-80" align="end">
              <DropdownMenuLabel>Choose Layout</DropdownMenuLabel>
              <DropdownMenuSeparator />
              
              {/* Text + Image Layouts */}
              <DropdownMenuGroup>
                <DropdownMenuLabel className="text-xs font-medium text-gray-500">Text + Image</DropdownMenuLabel>
                <DropdownMenuItem onClick={() => updateSlide(selectedSlide, { layout: 'text-image-60-40' })}>
                  <div className="flex items-center gap-3 w-full">
                    <div className="w-8 h-6 bg-blue-100 rounded flex items-center justify-center text-xs">60/40</div>
                    <div className="flex-1">
                      <div className="text-sm font-medium">Text Left, Image Right</div>
                      <div className="text-xs text-gray-500">60% text, 40% image</div>
                    </div>
                  </div>
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => updateSlide(selectedSlide, { layout: 'image-text-40-60' })}>
                  <div className="flex items-center gap-3 w-full">
                    <div className="w-8 h-6 bg-blue-100 rounded flex items-center justify-center text-xs">40/60</div>
                    <div className="flex-1">
                      <div className="text-sm font-medium">Image Left, Text Right</div>
                      <div className="text-xs text-gray-500">40% image, 60% text</div>
                    </div>
                  </div>
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => updateSlide(selectedSlide, { layout: 'background-image' })}>
                  <div className="flex items-center gap-3 w-full">
                    <div className="w-8 h-6 bg-blue-100 rounded flex items-center justify-center text-xs">BG</div>
                    <div className="flex-1">
                      <div className="text-sm font-medium">Background Image</div>
                      <div className="text-xs text-gray-500">Image background with overlay text</div>
                    </div>
                  </div>
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => updateSlide(selectedSlide, { layout: 'image-top-text' })}>
                  <div className="flex items-center gap-3 w-full">
                    <div className="w-8 h-6 bg-blue-100 rounded flex items-center justify-center text-xs">T/B</div>
                    <div className="flex-1">
                      <div className="text-sm font-medium">Image Top, Text Bottom</div>
                      <div className="text-xs text-gray-500">Stacked layout</div>
                    </div>
                  </div>
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => updateSlide(selectedSlide, { layout: 'diagonal-split' })}>
                  <div className="flex items-center gap-3 w-full">
                    <div className="w-8 h-6 bg-blue-100 rounded flex items-center justify-center text-xs">∠</div>
                    <div className="flex-1">
                      <div className="text-sm font-medium">Diagonal Split</div>
                      <div className="text-xs text-gray-500">Angled design</div>
                    </div>
                  </div>
                </DropdownMenuItem>
              </DropdownMenuGroup>
              
              <DropdownMenuSeparator />
              
              {/* Chart/Data Layouts */}
              <DropdownMenuGroup>
                <DropdownMenuLabel className="text-xs font-medium text-gray-500">Charts & Data</DropdownMenuLabel>
                <DropdownMenuItem onClick={() => updateSlide(selectedSlide, { layout: 'chart-full' })}>
                  <div className="flex items-center gap-3 w-full">
                    <div className="w-8 h-6 bg-green-100 rounded flex items-center justify-center text-xs">📊</div>
                    <div className="flex-1">
                      <div className="text-sm font-medium">Full Chart</div>
                      <div className="text-xs text-gray-500">Large chart with insights below</div>
                    </div>
                  </div>
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => updateSlide(selectedSlide, { layout: 'chart-sidebar' })}>
                  <div className="flex items-center gap-3 w-full">
                    <div className="w-8 h-6 bg-green-100 rounded flex items-center justify-center text-xs">📈</div>
                    <div className="flex-1">
                      <div className="text-sm font-medium">Chart + Sidebar</div>
                      <div className="text-xs text-gray-500">Chart with key insights sidebar</div>
                    </div>
                  </div>
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => updateSlide(selectedSlide, { layout: 'dashboard-grid' })}>
                  <div className="flex items-center gap-3 w-full">
                    <div className="w-8 h-6 bg-green-100 rounded flex items-center justify-center text-xs">📋</div>
                    <div className="flex-1">
                      <div className="text-sm font-medium">Dashboard Grid</div>
                      <div className="text-xs text-gray-500">Multiple metrics in grid</div>
                    </div>
                  </div>
                </DropdownMenuItem>
              </DropdownMenuGroup>
              
              <DropdownMenuSeparator />
              
              {/* Text-Only Layouts */}
              <DropdownMenuGroup>
                <DropdownMenuLabel className="text-xs font-medium text-gray-500">Text Only</DropdownMenuLabel>
                <DropdownMenuItem onClick={() => updateSlide(selectedSlide, { layout: 'single-column' })}>
                  <div className="flex items-center gap-3 w-full">
                    <div className="w-8 h-6 bg-purple-100 rounded flex items-center justify-center text-xs">1</div>
                    <div className="flex-1">
                      <div className="text-sm font-medium">Single Column</div>
                      <div className="text-xs text-gray-500">Centered text layout</div>
                    </div>
                  </div>
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => updateSlide(selectedSlide, { layout: 'two-column-compare' })}>
                  <div className="flex items-center gap-3 w-full">
                    <div className="w-8 h-6 bg-purple-100 rounded flex items-center justify-center text-xs">2</div>
                    <div className="flex-1">
                      <div className="text-sm font-medium">Two Column Compare</div>
                      <div className="text-xs text-gray-500">Before/After comparison</div>
                    </div>
                  </div>
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => updateSlide(selectedSlide, { layout: 'bullet-large' })}>
                  <div className="flex items-center gap-3 w-full">
                    <div className="w-8 h-6 bg-purple-100 rounded flex items-center justify-center text-xs">•</div>
                    <div className="flex-1">
                      <div className="text-sm font-medium">Large Bullets</div>
                      <div className="text-xs text-gray-500">Big typography bullets</div>
                    </div>
                  </div>
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => updateSlide(selectedSlide, { layout: 'title-hierarchy' })}>
                  <div className="flex items-center gap-3 w-full">
                    <div className="w-8 h-6 bg-purple-100 rounded flex items-center justify-center text-xs">H</div>
                    <div className="flex-1">
                      <div className="text-sm font-medium">Title Hierarchy</div>
                      <div className="text-xs text-gray-500">Title, subtitle, body structure</div>
                    </div>
                  </div>
                </DropdownMenuItem>
              </DropdownMenuGroup>
              
              <DropdownMenuSeparator />
              
              {/* Multi-Content Layouts */}
              <DropdownMenuGroup>
                <DropdownMenuLabel className="text-xs font-medium text-gray-500">Multi-Content</DropdownMenuLabel>
                <DropdownMenuItem onClick={() => updateSlide(selectedSlide, { layout: 'triple-split' })}>
                  <div className="flex items-center gap-3 w-full">
                    <div className="w-8 h-6 bg-orange-100 rounded flex items-center justify-center text-xs">3</div>
                    <div className="flex-1">
                      <div className="text-sm font-medium">Triple Split</div>
                      <div className="text-xs text-gray-500">Three sections with icons</div>
                    </div>
                  </div>
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => updateSlide(selectedSlide, { layout: 'hero-cta' })}>
                  <div className="flex items-center gap-3 w-full">
                    <div className="w-8 h-6 bg-orange-100 rounded flex items-center justify-center text-xs">🎯</div>
                    <div className="flex-1">
                      <div className="text-sm font-medium">Hero with CTA</div>
                      <div className="text-xs text-gray-500">Large hero with call-to-action</div>
                    </div>
                  </div>
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => updateSlide(selectedSlide, { layout: 'image-grid' })}>
                  <div className="flex items-center gap-3 w-full">
                    <div className="w-8 h-6 bg-orange-100 rounded flex items-center justify-center text-xs">⊞</div>
                    <div className="flex-1">
                      <div className="text-sm font-medium">Image Grid</div>
                      <div className="text-xs text-gray-500">Multiple images with captions</div>
                    </div>
                  </div>
                </DropdownMenuItem>
              </DropdownMenuGroup>
              
              <DropdownMenuSeparator />
              
              {/* Classic Layouts */}
              <DropdownMenuGroup>
                <DropdownMenuLabel className="text-xs font-medium text-gray-500">Classic</DropdownMenuLabel>
                <DropdownMenuItem onClick={() => updateSlide(selectedSlide, { layout: 'hero' })}>
                  <div className="flex items-center gap-3 w-full">
                    <div className="w-8 h-6 bg-gray-100 rounded flex items-center justify-center text-xs">H</div>
                    <div className="flex-1">
                      <div className="text-sm font-medium">Hero</div>
                      <div className="text-xs text-gray-500">Large title slide</div>
                    </div>
                  </div>
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => updateSlide(selectedSlide, { layout: 'content' })}>
                  <div className="flex items-center gap-3 w-full">
                    <div className="w-8 h-6 bg-gray-100 rounded flex items-center justify-center text-xs">C</div>
                    <div className="flex-1">
                      <div className="text-sm font-medium">Content</div>
                      <div className="text-xs text-gray-500">Simple content layout</div>
                    </div>
                  </div>
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => updateSlide(selectedSlide, { layout: 'two-column' })}>
                  <div className="flex items-center gap-3 w-full">
                    <div className="w-8 h-6 bg-gray-100 rounded flex items-center justify-center text-xs">2</div>
                    <div className="flex-1">
                      <div className="text-sm font-medium">Two Column</div>
                      <div className="text-xs text-gray-500">Classic two-column layout</div>
                    </div>
                  </div>
                </DropdownMenuItem>
              </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
      
      {/* Code Editor Modal */}
      <Dialog open={showCodeEditor} onOpenChange={setShowCodeEditor}>
        <DialogContent className="max-w-6xl h-[90vh] flex flex-col">
          <DialogHeader>
            <DialogTitle>Edit Slide HTML/CSS</DialogTitle>
            <DialogDescription>
              Customize your slide with HTML and CSS. Changes will be applied when you save.
            </DialogDescription>
          </DialogHeader>
          <div className="flex-1 grid grid-cols-2 gap-4 overflow-hidden">
            <div className="flex flex-col">
              <h3 className="text-sm font-semibold mb-2">HTML</h3>
              <Textarea
                value={editingHtml}
                onChange={(e) => setEditingHtml(e.target.value)}
                className="flex-1 font-mono text-sm"
                placeholder="<div class='slide-container'>...</div>"
              />
            </div>
            <div className="flex flex-col">
              <h3 className="text-sm font-semibold mb-2">CSS</h3>
              <Textarea
                value={editingCss}
                onChange={(e) => setEditingCss(e.target.value)}
                className="flex-1 font-mono text-sm"
                placeholder=".slide-container { ... }"
              />
            </div>
          </div>
          <div className="mt-4">
            <h3 className="text-sm font-semibold mb-2">Preview</h3>
            <div className="border rounded-lg overflow-hidden bg-gray-50" style={{ aspectRatio: '16/9' }}>
              <iframe
                srcDoc={`
                  <!DOCTYPE html>
                  <html>
                    <head>
                      <style>
                        body { margin: 0; padding: 0; }
                        ${editingCss}
                      </style>
                    </head>
                    <body>
                      ${editingHtml}
                    </body>
                  </html>
                `}
                className="w-full h-full"
                title="Slide Preview"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 mt-4">
            <Button variant="outline" onClick={() => setShowCodeEditor(false)}>
              Cancel
            </Button>
            <Button onClick={() => {
              // Save custom HTML/CSS to slide
              const updatedSlides = [...slides];
              updatedSlides[selectedSlide] = {
                ...updatedSlides[selectedSlide],
                layout: 'custom',
                customHtml: editingHtml,
                customCss: editingCss
              };
              setSlides(updatedSlides);
              setShowCodeEditor(false);
              toast({
                title: "Code Saved",
                description: "Your custom HTML/CSS has been applied to the slide.",
              });
            }}>
              Save Changes
            </Button>
          </div>
        </DialogContent>
      </Dialog>
      
      {/* Image Generator Modal */}
      <Dialog open={showImageGenerator} onOpenChange={setShowImageGenerator}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Generate AI Image</DialogTitle>
            <DialogDescription>
              Describe the image you want to generate for your slide.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium">Image Description</label>
              <Textarea
                value={imagePrompt}
                onChange={(e) => setImagePrompt(e.target.value)}
                placeholder="A professional business team collaborating in a modern office..."
                className="mt-1"
                rows={4}
              />
            </div>
            {slides[selectedSlide]?.generatedImages && slides[selectedSlide].generatedImages.length > 0 && (
              <div>
                <h4 className="text-sm font-medium mb-2">Previously Generated Images</h4>
                <div className="grid grid-cols-3 gap-2">
                  {slides[selectedSlide].generatedImages.map((img, idx) => (
                    <div key={idx} className="relative group cursor-pointer" onClick={() => {
                      // Use this image
                      const updatedSlides = [...slides];
                      updatedSlides[selectedSlide] = {
                        ...updatedSlides[selectedSlide],
                        image: {
                          url: img.url,
                          caption: img.prompt,
                          placement: 'right'
                        }
                      };
                      setSlides(updatedSlides);
                      setShowImageGenerator(false);
                      toast({
                        title: "Image Selected",
                        description: "The image has been added to your slide.",
                      });
                    }}>
                      <img src={img.url} alt={img.prompt} className="w-full h-24 object-cover rounded" />
                      <div className="absolute inset-0 bg-black bg-opacity-50 opacity-0 group-hover:opacity-100 transition-opacity rounded flex items-center justify-center">
                        <span className="text-white text-xs">Use this</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
          <div className="flex justify-end gap-2 mt-4">
            <Button variant="outline" onClick={() => {
              setShowImageGenerator(false);
              setImagePrompt('');
            }}>
              Cancel
            </Button>
            <Button 
              onClick={() => generateAIImage(imagePrompt, selectedSlide)}
              disabled={!imagePrompt.trim() || isGeneratingImage}
            >
              {isGeneratingImage ? (
                <>
                  <Sparkles className="w-4 h-4 mr-2 animate-spin" />
                  Generating...
                </>
              ) : (
                'Generate Image'
              )}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Image Selection Modal */}
      <Dialog open={showImageSelector} onOpenChange={setShowImageSelector}>
        <DialogContent className="max-w-4xl max-h-[80vh] overflow-hidden">
          <DialogHeader>
            <DialogTitle>Select Image from Database</DialogTitle>
            <DialogDescription>
              Choose an image from your case study database or upload a new one.
            </DialogDescription>
          </DialogHeader>
          
          <div className="flex flex-col h-full">
            {/* Options buttons */}
            <div className="flex gap-2 mb-4">
              <Button
                variant="outline" 
                size="sm"
                onClick={uploadNewImage}
              >
                <ImageIcon className="w-4 h-4 mr-2" />
                Upload New Image
              </Button>
              <Button
                variant="outline" 
                size="sm"
                onClick={loadAvailableImages}
                disabled={isLoadingImages}
              >
                {isLoadingImages ? 'Loading...' : 'Refresh Images'}
              </Button>
            </div>
            
            {/* Loading state */}
            {isLoadingImages && (
              <div className="flex items-center justify-center py-8">
                <div className="text-center">
                  <div className="animate-spin w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full mx-auto mb-4"></div>
                  <p className="text-gray-600">Loading available images...</p>
                </div>
              </div>
            )}
            
            {/* Images grid */}
            {!isLoadingImages && availableImages.length > 0 && (
              <ScrollArea className="flex-1">
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 pr-4">
                  {availableImages.map((image, idx) => (
                    <div
                      key={`${image.id}-${idx}`}
                      className="group relative cursor-pointer border rounded-lg overflow-hidden hover:shadow-lg transition-shadow"
                      onClick={() => selectImageFromDatabase(image)}
                    >
                      <div className="aspect-square">
                        <img
                          src={image.url}
                          alt={image.caption}
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            // Hide broken images
                            const target = e.target as HTMLImageElement;
                            target.parentElement?.parentElement?.remove();
                          }}
                        />
                      </div>
                      
                      {/* Overlay with info */}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity">
                        <div className="absolute bottom-0 left-0 right-0 p-3 text-white">
                          <p className="text-xs font-medium truncate">
                            {image.caseStudyTitle}
                          </p>
                          <p className="text-xs opacity-75 truncate">
                            {image.caption}
                          </p>
                          <div className="flex items-center gap-1 mt-1">
                            <Badge 
                              variant="secondary" 
                              className="text-xs py-0 px-1"
                            >
                              {image.category}
                            </Badge>
                            {image.isFromCurrentCaseStudy && (
                              <Badge 
                                variant="default" 
                                className="text-xs py-0 px-1 bg-blue-600"
                              >
                                Current
                              </Badge>
                            )}
                          </div>
                        </div>
                      </div>
                      
                      {/* Selection indicator */}
                      <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <div className="w-6 h-6 bg-blue-600 text-white rounded-full flex items-center justify-center text-xs">
                          ✓
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            )}
            
            {/* Empty state */}
            {!isLoadingImages && availableImages.length === 0 && (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <ImageIcon className="w-12 h-12 text-gray-300 mb-4" />
                <h3 className="text-lg font-medium text-gray-600 mb-2">No Images Available</h3>
                <p className="text-gray-500 mb-4">
                  No images found in your case study database.
                </p>
                <Button onClick={uploadNewImage}>
                  <ImageIcon className="w-4 h-4 mr-2" />
                  Upload an Image
                </Button>
              </div>
            )}
          </div>
          
          <div className="flex justify-end gap-2 mt-4 pt-4 border-t">
            <Button 
              variant="outline" 
              onClick={() => setShowImageSelector(false)}
            >
              Cancel
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
} 