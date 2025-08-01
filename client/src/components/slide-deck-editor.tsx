import React, { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { 
  ChevronLeft, 
  ChevronRight, 
  Plus, 
  Trash2, 
  Download, 
  Play,
  Edit3,
  Save,
  ArrowLeft,
  Sparkles,
  Image as ImageIcon,
  Loader2,
  Palette,
  Type,
  Layout,
  Zap,
  Grid,
  BarChart,
  Quote,
  Users,
  Target,
  TrendingUp,
  CheckCircle,
  Calendar,
  MapPin,
  Star,
  Heart,
  Lightbulb,
  Shield,
  Settings,
  Eye,
  EyeOff,
  Image,
  FileText,
  PieChart,
  LineChart,
  Activity,
  Award,
  Clock,
  Globe,
  Mail,
  Phone,
  Map,
  Building,
  User,
  Briefcase,
  DollarSign,
  Percent,
  ArrowUp,
  ArrowDown,
  Minus,
  Divide,
  Equal,
  Hash,
  AtSign,
  Hash as HashIcon,
  Hash as NumberIcon
} from 'lucide-react';
import { apiRequest, queryClient } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';
import { useQuery } from '@tanstack/react-query';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { getSectionsByIds, extractTextFromContent, generateChartDataFromContent, generateTimelineData, generateComparisonData } from '@/lib/content-utils';
import { CaseStudy } from '../../../shared/schema';
import {
  BarChart as RechartsBarChart,
  Bar,
  LineChart as RechartsLineChart,
  Line,
  PieChart as RechartsPieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts';

interface Slide {
  id: string;
  title: string;
  content: string[];
  notes?: string;
  layout: string;
  theme: 'modern' | 'minimal' | 'bold' | 'gradient' | 'dark' | 'corporate' | 'creative' | 'tech' | 'analyst' | 'strategist' | 'innovator';
  animation: 'fade' | 'slide' | 'zoom' | 'flip' | 'none';
  background?: {
    type: 'solid' | 'gradient' | 'image';
    color?: string;
    gradient?: { from: string; to: string; direction: string };
    image?: string;
    opacity?: number;
  };
  image?: {
    dataUrl: string;
    caption?: string;
    placement?: 'left' | 'right' | 'background' | 'center' | 'overlay' | 'top' | 'bottom';
    style?: 'rounded' | 'circle' | 'shadow' | 'border' | 'none';
  };
  typography?: {
    titleFont: string;
    bodyFont: string;
    titleSize: string;
    bodySize: string;
  };
  speakerNotes?: string;
  interactive?: {
    hasProgress?: boolean;
    hasCountdown?: boolean;
    hasPolls?: boolean;
  };
  chart?: {
    type: 'bar' | 'line' | 'pie' | 'donut' | 'area' | 'scatter';
    data: any[];
    options?: any;
  };
}

const themes = {
  modern: {
    primary: 'bg-[#7e55d6]',
    secondary: 'bg-[#7e55d6]/10',
    accent: 'text-[#7e55d6]',
    background: 'bg-white',
    text: 'text-gray-900',
    gradient: 'from-blue-500 to-purple-600'
  },
  minimal: {
    primary: 'bg-gray-800',
    secondary: 'bg-gray-100',
    accent: 'text-gray-800',
    background: 'bg-white',
    text: 'text-gray-900',
    gradient: 'from-gray-100 to-gray-200'
  },
  bold: {
    primary: 'bg-red-600',
    secondary: 'bg-red-100',
    accent: 'text-red-600',
    background: 'bg-white',
    text: 'text-gray-900',
    gradient: 'from-red-500 to-orange-500'
  },
  gradient: {
    primary: 'bg-gradient-to-r from-purple-500 to-pink-500',
    secondary: 'bg-purple-100',
    accent: 'text-purple-600',
    background: 'bg-gradient-to-br from-purple-50 to-pink-50',
    text: 'text-gray-900',
    gradient: 'from-purple-500 to-pink-500'
  },
  dark: {
    primary: 'bg-gray-800',
    secondary: 'bg-gray-700',
    accent: 'text-blue-400',
    background: 'bg-gray-900',
    text: 'text-white',
    gradient: 'from-gray-800 to-gray-900'
  },
  corporate: {
    primary: 'bg-indigo-600',
    secondary: 'bg-indigo-100',
    accent: 'text-indigo-600',
    background: 'bg-white',
    text: 'text-gray-900',
    gradient: 'from-indigo-500 to-blue-500'
  },
  creative: {
    primary: 'bg-emerald-600',
    secondary: 'bg-emerald-100',
    accent: 'text-emerald-600',
    background: 'bg-white',
    text: 'text-gray-900',
    gradient: 'from-emerald-500 to-teal-500'
  },
  tech: {
    primary: 'bg-slate-800',
    secondary: 'bg-slate-100',
    accent: 'text-slate-800',
    background: 'bg-white',
    text: 'text-gray-900',
    gradient: 'from-slate-500 to-gray-500'
  },
  // Professional themes
  analyst: {
    primary: 'bg-[#7e55d6]',
    secondary: 'bg-gray-50',
    accent: 'text-[#7e55d6]',
    background: 'bg-white',
    text: 'text-gray-900',
    gradient: 'from-blue-500 to-blue-600',
    description: 'Data-driven, clean, and authoritative'
  },
  strategist: {
    primary: 'bg-gray-800',
    secondary: 'bg-gray-100',
    accent: 'text-yellow-500',
    background: 'bg-white',
    text: 'text-gray-900',
    gradient: 'from-gray-700 to-gray-800',
    description: 'Sophisticated, premium, and strategic'
  },
  innovator: {
    primary: 'bg-purple-600',
    secondary: 'bg-white',
    accent: 'text-orange-500',
    background: 'bg-white',
    text: 'text-gray-900',
    gradient: 'from-purple-500 to-orange-500',
    description: 'Bold, modern, and forward-thinking'
  }
};

// Professional themes configuration
const professionalThemes = {
  analyst: {
    name: 'The Analyst',
    personality: 'Data-driven, clean, and authoritative'
  },
  strategist: {
    name: 'The Strategist', 
    personality: 'Sophisticated, premium, and strategic'
  },
  innovator: {
    name: 'The Innovator',
    personality: 'Bold, modern, and forward-thinking'
  }
};

// Professional layout definitions with preview thumbnails
const layouts = [
  {
    id: 'hero',
    name: 'Hero',
    description: 'Large title with subtitle',
    icon: Star,
    category: 'text',
    preview: '🎯',
    contentTypes: ['title', 'subtitle']
  },
  {
    id: 'text-left-image-right',
    name: 'Text Left, Image Right',
    description: '60/40 split layout',
    icon: Layout,
    category: 'text-image',
    preview: '📝🖼️',
    contentTypes: ['text', 'image']
  },
  {
    id: 'image-left-text-right',
    name: 'Image Left, Text Right',
    description: '40/60 split layout',
    icon: Layout,
    category: 'text-image',
    preview: '🖼️📝',
    contentTypes: ['image', 'text']
  },
  {
    id: 'image-background',
    name: 'Image Background',
    description: 'Image with text overlay',
    icon: Image,
    category: 'text-image',
    preview: '🖼️📝',
    contentTypes: ['image', 'text']
  },
  {
    id: 'image-top-text-bottom',
    name: 'Image Top, Text Bottom',
    description: 'Stacked layout',
    icon: Layout,
    category: 'text-image',
    preview: '🖼️\n📝',
    contentTypes: ['image', 'text']
  },
  {
    id: 'two-column',
    name: 'Two Column',
    description: 'Side by side content',
    icon: Grid,
    category: 'text',
    preview: '📝📝',
    contentTypes: ['text', 'text']
  },
  {
    id: 'three-column',
    name: 'Three Column',
    description: 'Triple split layout',
    icon: Grid,
    category: 'text',
    preview: '📝📝📝',
    contentTypes: ['text', 'text', 'text']
  },
  {
    id: 'stats',
    name: 'Statistics',
    description: 'Key metrics display',
    icon: BarChart,
    category: 'data',
    preview: '📊',
    contentTypes: ['data', 'numbers']
  },
  {
    id: 'chart-large',
    name: 'Large Chart',
    description: 'Full-width chart with insights',
    icon: PieChart,
    category: 'data',
    preview: '📈',
    contentTypes: ['chart', 'insights']
  },
  {
    id: 'chart-sidebar',
    name: 'Chart + Sidebar',
    description: 'Chart with key takeaways',
    icon: LineChart,
    category: 'data',
    preview: '📊📝',
    contentTypes: ['chart', 'text']
  },
  {
    id: 'dashboard',
    name: 'Dashboard',
    description: 'Multiple charts grid',
    icon: Activity,
    category: 'data',
    preview: '📊📊\n📊📊',
    contentTypes: ['charts', 'data']
  },
  {
    id: 'process',
    name: 'Process Flow',
    description: 'Step-by-step process',
    icon: TrendingUp,
    category: 'text',
    preview: '1→2→3',
    contentTypes: ['steps', 'process']
  },
  {
    id: 'timeline',
    name: 'Timeline',
    description: 'Chronological events',
    icon: Clock,
    category: 'text',
    preview: '📅→📅→📅',
    contentTypes: ['events', 'dates']
  },
  {
    id: 'comparison',
    name: 'Before/After',
    description: 'Comparison layout',
    icon: ArrowUp,
    category: 'text',
    preview: '📊📊',
    contentTypes: ['comparison', 'data']
  },
  {
    id: 'quote',
    name: 'Quote',
    description: 'Highlighted quote',
    icon: Quote,
    category: 'text',
    preview: '"💬"',
    contentTypes: ['quote', 'attribution']
  },
  {
    id: 'checklist',
    name: 'Checklist',
    description: 'Action items list',
    icon: CheckCircle,
    category: 'text',
    preview: '✅✅✅',
    contentTypes: ['list', 'actions']
  },
  {
    id: 'team',
    name: 'Team',
    description: 'Team member profiles',
    icon: Users,
    category: 'text-image',
    preview: '👥',
    contentTypes: ['profiles', 'images']
  },
  {
    id: 'contact',
    name: 'Contact',
    description: 'Contact information',
    icon: Mail,
    category: 'text',
    preview: '📧📞📍',
    contentTypes: ['contact', 'info']
  }
];

interface SlideDeckEditorProps {
  caseStudyId: number;
  caseStudyTitle: string;
  initialSlides?: Slide[];
  onSave?: (slides: Slide[]) => void;
  onBack?: () => void;
}

// Helper: assign fallback image if missing
function assignFallbackImage(slide: Slide, extractedImages: any[]): Slide {
  if (!slide.image && extractedImages && extractedImages.length > 0) {
    return {
      ...slide,
      image: {
        dataUrl: extractedImages[0].imageData || extractedImages[0].content,
        caption: extractedImages[0].metadata?.source || extractedImages[0].fileName || 'Slide Image',
        placement: 'right',
        style: 'rounded'
      }
    };
  }
  return slide;
}

export function SlideDeckEditor({ 
  caseStudyId,
  caseStudyTitle,
  initialSlides = [],
  onSave,
  onBack
}: SlideDeckEditorProps) {
  const [slides, setSlides] = useState<Slide[]>(initialSlides);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isEditing, setIsEditing] = useState(true);
  const [showPreview, setShowPreview] = useState(false);
  const [showThemePanel, setShowThemePanel] = useState(false);
  const [showLayoutPanel, setShowLayoutPanel] = useState(false);
  const [showImageSelector, setShowImageSelector] = useState(false);
  const [showQuickActions, setShowQuickActions] = useState(false);
  const [showThemeSelector, setShowThemeSelector] = useState(false);
  const [isPresenting, setIsPresenting] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [showImageSelectorDialog, setShowImageSelectorDialog] = useState(false);
  
  // Close quick actions and theme selector when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Element;
      if (showQuickActions && !target.closest('.quick-actions-container')) {
        setShowQuickActions(false);
      }
      if (showThemeSelector && !target.closest('.theme-selector-container')) {
        setShowThemeSelector(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [showQuickActions, showThemeSelector]);
  const slideRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();

  // Fetch case study data for content integration
  const { data: caseStudy } = useQuery<CaseStudy>({
    queryKey: ['/api/case-studies', caseStudyId],
    enabled: !!caseStudyId
  });

  // Fetch extracted images
  const { data: extractedImages = [] } = useQuery({
    queryKey: ['/api/case-studies', caseStudyId, 'extracted-images'],
    enabled: !!caseStudyId,
    queryFn: async () => {
      const response = await apiRequest(`/api/case-studies/${caseStudyId}/extracted-images`);
      return response.json();
    }
  });

  // Initialize slides with case study content if available
  useEffect(() => {
    if (caseStudy && slides.length === 0) {
      const sections = getSectionsByIds(caseStudy, ['challenge', 'approach', 'solution', 'results', 'learnings']);
      
      const initialSlides: Slide[] = [
        {
          id: '1',
          title: caseStudy.title,
          content: ['Professional Case Study Presentation'],
          layout: 'hero',
          theme: 'modern',
          animation: 'fade',
          background: {
            type: 'gradient',
            gradient: { from: '#7e55d6', to: '#8b5cf6', direction: 'to right' }
          }
        },
        {
          id: '2',
          title: 'The Challenge',
          content: sections.find(s => s.id === 'challenge')?.content.split('. ').slice(0, 3) || ['Challenge details to be added...'],
          layout: 'text-left-image-right',
          theme: 'modern',
          animation: 'slide',
          background: { type: 'solid', color: '#ffffff' }
        },
        {
          id: '3',
          title: 'Our Approach',
          content: sections.find(s => s.id === 'approach')?.content.split('. ').slice(0, 3) || ['Approach details to be added...'],
          layout: 'image-left-text-right',
          theme: 'modern',
          animation: 'slide',
          background: { type: 'solid', color: '#ffffff' }
        },
        {
          id: '4',
          title: 'The Solution',
          content: sections.find(s => s.id === 'solution')?.content.split('. ').slice(0, 3) || ['Solution details to be added...'],
          layout: 'text-left-image-right',
          theme: 'modern',
          animation: 'slide',
          background: { type: 'solid', color: '#ffffff' }
        },
        {
          id: '5',
          title: 'Results & Impact',
          content: sections.find(s => s.id === 'results')?.content.split('. ').slice(0, 3) || ['Results to be added...'],
          layout: 'stats',
          theme: 'modern',
          animation: 'zoom',
          background: { type: 'solid', color: '#ffffff' }
        }
      ];
      
      setSlides(initialSlides);
    }
  }, [caseStudy]);

  // After fetching extractedImages, assign fallback images to slides that support images
  useEffect(() => {
    if (extractedImages && extractedImages.length > 0 && slides.length > 0) {
      const imageLayouts = [
        'text-left-image-right',
        'image-left-text-right',
        'image-background',
        'image-top-text-bottom'
      ];
      setSlides(prevSlides => prevSlides.map(slide => {
        if (imageLayouts.includes(slide.layout) && !slide.image) {
          return assignFallbackImage(slide, extractedImages);
        }
        return slide;
      }));
    }
    // eslint-disable-next-line
  }, [extractedImages]);

  const addSlide = () => {
    const newSlide: Slide = {
      id: Date.now().toString(),
      title: 'New Slide',
      content: ['Add your content here'],
      layout: 'text-left-image-right',
      theme: 'modern',
      animation: 'fade',
      background: { type: 'solid', color: '#ffffff' }
    };
    setSlides([...slides, newSlide]);
    setCurrentSlide(slides.length);
  };

  const deleteSlide = () => {
    if (slides.length > 1) {
      const newSlides = slides.filter((_, index) => index !== currentSlide);
      setSlides(newSlides);
      setCurrentSlide(Math.max(0, currentSlide - 1));
    }
  };

  const updateSlide = (field: string, value: any) => {
    const newSlides = [...slides];
    newSlides[currentSlide] = { ...newSlides[currentSlide], [field]: value };
    setSlides(newSlides);
  };

  const addBulletPoint = () => {
    const newSlides = [...slides];
    newSlides[currentSlide].content.push('New bullet point');
    setSlides(newSlides);
  };

  const updateBulletPoint = (index: number, value: string) => {
    const newSlides = [...slides];
    newSlides[currentSlide].content[index] = value;
    setSlides(newSlides);
  };

  const deleteBulletPoint = (index: number) => {
    const newSlides = [...slides];
    newSlides[currentSlide].content.splice(index, 1);
    setSlides(newSlides);
  };

  const selectImage = (imageData: any) => {
    updateSlide('image', {
      dataUrl: imageData.imageData || imageData.dataUrl,
      caption: imageData.analysis || imageData.description || 'Image',
      placement: 'right',
      style: 'rounded'
    });
    setShowImageSelector(false);
  };

  const removeImage = () => {
    updateSlide('image', undefined);
  };

  // Auto-generate slides from case study content
  const generateSlidesFromCaseStudy = async () => {
    if (!caseStudy) return;
    
    setIsGenerating(true);
    try {
      const sections = getSectionsByIds(caseStudy, ['challenge', 'approach', 'solution', 'results', 'learnings']);
      
      // Fetch extracted images from the API
      let extractedImages: any[] = [];
      try {
        const imagesResponse = await apiRequest(`/api/case-studies/${caseStudy.id}/extracted-images`);
        extractedImages = imagesResponse || [];
      } catch (error) {
        console.log('No extracted images available');
      }
      
      // Generate professional slides with the Analyst theme
      const autoGeneratedSlides: Slide[] = [
        {
          id: '1',
          title: caseStudy.title,
          content: ['Professional Case Study Presentation', `Presented by ${caseStudy.author}`, new Date(caseStudy.date).toLocaleDateString()],
          layout: 'hero',
          theme: 'analyst',
          animation: 'fade',
          background: {
            type: 'gradient',
            gradient: { from: '#F8F9FA', to: '#E9ECEF', direction: 'to right' }
          },
          image: extractedImages[0] ? {
            dataUrl: extractedImages[0].imageData || extractedImages[0].content,
            caption: extractedImages[0].metadata?.source || extractedImages[0].fileName || 'Case Study Image',
            placement: 'background',
            style: 'none'
          } : undefined
        },
        {
          id: '2',
          title: 'Executive Summary',
          content: [
            'Key business challenge addressed',
            'Innovative solution implemented',
            'Measurable results achieved',
            'Strategic impact on organization'
          ],
          layout: 'two-column',
          theme: 'analyst',
          animation: 'slide',
          background: { type: 'solid', color: '#FFFFFF' }
        },
        {
          id: '3',
          title: 'The Challenge',
          content: processContentForSlides(sections.find(s => s.id === 'challenge')?.content || ''),
          layout: 'text-left-image-right',
          theme: 'analyst',
          animation: 'slide',
          background: { type: 'solid', color: '#FFFFFF' },
          image: extractedImages[1] ? {
            dataUrl: extractedImages[1].imageData || extractedImages[1].content,
            caption: extractedImages[1].metadata?.source || extractedImages[1].fileName || 'Challenge Visualization',
            placement: 'right',
            style: 'rounded'
          } : undefined
        },
        {
          id: '4',
          title: 'Our Strategic Approach',
          content: processContentForSlides(sections.find(s => s.id === 'approach')?.content || ''),
          layout: 'image-left-text-right',
          theme: 'analyst',
          animation: 'slide',
          background: { type: 'solid', color: '#F8F9FA' },
          image: extractedImages[2] ? {
            dataUrl: extractedImages[2].imageData || extractedImages[2].content,
            caption: extractedImages[2].metadata?.source || extractedImages[2].fileName || 'Approach Diagram',
            placement: 'left',
            style: 'rounded'
          } : undefined
        },
        {
          id: '5',
          title: 'Solution Implementation',
          content: processContentForSlides(sections.find(s => s.id === 'solution')?.content || ''),
          layout: 'process',
          theme: 'analyst',
          animation: 'slide',
          background: { type: 'solid', color: '#FFFFFF' }
        },
        {
          id: '6',
          title: 'Results & Impact',
          content: processContentForSlides(sections.find(s => s.id === 'results')?.content || ''),
          layout: 'chart-large',
          theme: 'analyst',
          animation: 'zoom',
          background: { type: 'solid', color: '#F8F9FA' },
          chart: {
            type: 'bar' as const,
            data: generateChartDataFromContent(caseStudy, 'results', 'bar')
          }
        },
        {
          id: '7',
          title: 'Key Learnings',
          content: processContentForSlides(sections.find(s => s.id === 'learnings')?.content || ''),
          layout: 'checklist',
          theme: 'analyst',
          animation: 'slide',
          background: { type: 'solid', color: '#FFFFFF' }
        },
        {
          id: '8',
          title: 'Next Steps',
          content: [
            'Continue monitoring and optimization',
            'Scale successful strategies',
            'Share best practices across teams',
            'Plan for future enhancements'
          ],
          layout: 'three-column',
          theme: 'analyst',
          animation: 'fade',
          background: { type: 'solid', color: '#F8F9FA' }
        },
        {
          id: '9',
          title: 'Thank You',
          content: [
            'Questions & Discussion',
            'Contact Information',
            'Additional Resources',
            'Follow-up Opportunities'
          ],
          layout: 'hero',
          theme: 'analyst',
          animation: 'fade',
          background: {
            type: 'gradient',
            gradient: { from: '#007BFF', to: '#0056B3', direction: 'to right' }
          },
          image: extractedImages[3] ? {
            dataUrl: extractedImages[3].imageData || extractedImages[3].content,
            caption: extractedImages[3].metadata?.source || extractedImages[3].fileName || 'Thank You',
            placement: 'background',
            style: 'none'
          } : undefined
        }
      ];
      
      setSlides(autoGeneratedSlides);
      setCurrentSlide(0);
      
      toast({
        title: "Slides Generated!",
        description: "Your presentation has been created from case study content with relevant images."
      });
    } catch (error) {
      console.error('Error generating slides:', error);
      toast({
        title: "Generation Failed",
        description: "Unable to generate slides. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsGenerating(false);
    }
  };

  // AI Enhance slides using OpenAI
  // Process content to create meaningful paragraphs (not bullet points)
  const processContentForSlides = (content: string): string[] => {
    if (!content) return ['Content to be added...'];
    
    // Clean the content
    let cleanContent = content.replace(/<[^>]*>/g, '').trim();
    
    // Split by sentences and filter out very short ones
    const sentences = cleanContent.split(/[.!?]+/).map(s => s.trim()).filter(s => s.length > 15);
    
    // Take the first 3-4 meaningful sentences
    const meaningfulSentences = sentences.slice(0, 4);
    
    if (meaningfulSentences.length === 0) {
      return ['Content to be added...'];
    }
    
    // Group sentences into paragraphs (2-3 sentences per paragraph)
    const paragraphs: string[] = [];
    for (let i = 0; i < meaningfulSentences.length; i += 2) {
      const paragraph = meaningfulSentences.slice(i, i + 2).join('. ') + '.';
      paragraphs.push(paragraph);
    }
    
    // Limit to 3 paragraphs maximum
    return paragraphs.slice(0, 3);
  };

  // Generate slides with different professional themes
  const generateProfessionalSlides = async (themeType: 'analyst' | 'strategist' | 'innovator' = 'analyst') => {
    if (!caseStudy) return;
    
    setIsGenerating(true);
    try {
      const sections = getSectionsByIds(caseStudy, ['challenge', 'approach', 'solution', 'results', 'learnings']);
      
      // Fetch extracted images from the API
      let extractedImages: any[] = [];
      try {
        const imagesResponse = await apiRequest(`/api/case-studies/${caseStudy.id}/extracted-images`);
        extractedImages = imagesResponse || [];
      } catch (error) {
        console.log('No extracted images available');
      }
      
      // Theme-specific configurations
      const themeConfigs = {
        analyst: {
          primaryGradient: { from: '#F8F9FA', to: '#E9ECEF', direction: 'to right' },
          accentGradient: { from: '#007BFF', to: '#0056B3', direction: 'to right' },
          background: '#FFFFFF',
          altBackground: '#F8F9FA',
          textColor: '#212529'
        },
        strategist: {
          primaryGradient: { from: '#343A40', to: '#001F3F', direction: 'to right' },
          accentGradient: { from: '#FFD700', to: '#FD7E14', direction: 'to right' },
          background: '#343A40',
          altBackground: '#001F3F',
          textColor: '#E9ECEF'
        },
        innovator: {
          primaryGradient: { from: '#6F42C1', to: '#FD7E14', direction: '135deg' },
          accentGradient: { from: '#FD7E14', to: '#6F42C1', direction: '135deg' },
          background: '#FFFFFF',
          altBackground: '#F8F9FA',
          textColor: '#212529'
        }
      };
      
      const config = themeConfigs[themeType];
      
      const professionalSlides: Slide[] = [
        {
          id: '1',
          title: caseStudy.title,
          content: ['Professional Case Study Presentation', `Presented by ${caseStudy.author}`, new Date(caseStudy.date).toLocaleDateString()],
          layout: 'hero',
          theme: themeType,
          animation: 'fade',
          background: { type: 'gradient', gradient: config.primaryGradient },
          image: extractedImages[0] ? {
            dataUrl: extractedImages[0].imageData || extractedImages[0].content,
            caption: extractedImages[0].metadata?.source || extractedImages[0].fileName || 'Case Study Image',
            placement: 'background',
            style: 'none'
          } : undefined
        },
        {
          id: '2',
          title: 'Executive Summary',
          content: [
            'Key business challenge addressed',
            'Innovative solution implemented',
            'Measurable results achieved',
            'Strategic impact on organization'
          ],
          layout: 'two-column',
          theme: themeType,
          animation: 'slide',
          background: { type: 'solid', color: config.background }
        },
        {
          id: '3',
          title: 'The Challenge',
          content: processContentForSlides(sections.find(s => s.id === 'challenge')?.content || ''),
          layout: 'text-left-image-right',
          theme: themeType,
          animation: 'slide',
          background: { type: 'solid', color: config.background },
          image: extractedImages[1] ? {
            dataUrl: extractedImages[1].imageData || extractedImages[1].content,
            caption: extractedImages[1].metadata?.source || extractedImages[1].fileName || 'Challenge Visualization',
            placement: 'right',
            style: 'rounded'
          } : undefined
        },
        {
          id: '4',
          title: 'Our Strategic Approach',
          content: processContentForSlides(sections.find(s => s.id === 'approach')?.content || ''),
          layout: 'image-left-text-right',
          theme: themeType,
          animation: 'slide',
          background: { type: 'solid', color: config.altBackground },
          image: extractedImages[2] ? {
            dataUrl: extractedImages[2].imageData || extractedImages[2].content,
            caption: extractedImages[2].metadata?.source || extractedImages[2].fileName || 'Approach Diagram',
            placement: 'left',
            style: 'rounded'
          } : undefined
        },
        {
          id: '5',
          title: 'Solution Implementation',
          content: processContentForSlides(sections.find(s => s.id === 'solution')?.content || ''),
          layout: 'process',
          theme: themeType,
          animation: 'slide',
          background: { type: 'solid', color: config.background }
        },
        {
          id: '6',
          title: 'Results & Impact',
          content: processContentForSlides(sections.find(s => s.id === 'results')?.content || ''),
          layout: 'chart-large',
          theme: themeType,
          animation: 'zoom',
          background: { type: 'solid', color: config.altBackground },
          chart: {
            type: 'bar' as const,
            data: generateChartDataFromContent(caseStudy, 'results', 'bar')
          }
        },
        {
          id: '7',
          title: 'Key Learnings',
          content: processContentForSlides(sections.find(s => s.id === 'learnings')?.content || ''),
          layout: 'checklist',
          theme: themeType,
          animation: 'slide',
          background: { type: 'solid', color: config.background }
        },
        {
          id: '8',
          title: 'Next Steps',
          content: [
            'Continue monitoring and optimization',
            'Scale successful strategies',
            'Share best practices across teams',
            'Plan for future enhancements'
          ],
          layout: 'three-column',
          theme: themeType,
          animation: 'fade',
          background: { type: 'solid', color: config.altBackground }
        },
        {
          id: '9',
          title: 'Thank You',
          content: [
            'Questions & Discussion',
            'Contact Information',
            'Additional Resources',
            'Follow-up Opportunities'
          ],
          layout: 'hero',
          theme: themeType,
          animation: 'fade',
          background: { type: 'gradient', gradient: config.accentGradient },
          image: extractedImages[3] ? {
            dataUrl: extractedImages[3].imageData || extractedImages[3].content,
            caption: extractedImages[3].metadata?.source || extractedImages[3].fileName || 'Thank You',
            placement: 'background',
            style: 'none'
          } : undefined
        }
      ];
      
      setSlides(professionalSlides);
      setCurrentSlide(0);
      
      toast({
        title: `${professionalThemes[themeType].name} Slides Generated!`,
        description: `Your presentation has been created with the ${professionalThemes[themeType].personality} theme.`
      });
    } catch (error) {
      console.error('Error generating professional slides:', error);
      toast({
        title: "Generation Failed",
        description: "Unable to generate professional slides. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const enhanceSlidesWithAI = async (enhancementType: 'content' | 'layout' | 'design' = 'content') => {
    if (!caseStudy || slides.length === 0) return;
    
    setIsGenerating(true);
    try {
      const response = await apiRequest('/api/slides/enhance', {
        method: 'POST',
        body: JSON.stringify({
          slides,
          caseStudyId: caseStudy.id,
          enhancementType
        })
      });

      if (response.enhancedSlides) {
        setSlides(response.enhancedSlides);
        toast({
          title: "AI Enhancement Complete!",
          description: `Slides have been enhanced with ${enhancementType} improvements.`
        });
      }
    } catch (error) {
      console.error('Error enhancing slides:', error);
      toast({
        title: "Enhancement Failed",
        description: "Unable to enhance slides. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const exportSlides = async () => {
    try {
      const response = await fetch(`/api/case-studies/${caseStudyId}/export/pptx`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ slides }),
      });

      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${caseStudyTitle}-slides.pptx`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
      }
    } catch (error) {
      console.error('Export error:', error);
    }
  };

  const currentSlideData = slides[currentSlide];
  const currentTheme = currentSlideData ? themes[currentSlideData.theme] : themes.modern;

  const renderSlideContent = (slide: Slide, isPreview = false) => {
    const theme = themes[slide.theme];
    
    const getBackgroundStyle = () => {
      if (!slide.background) return {};
      
      if (slide.background.type === 'gradient' && slide.background.gradient) {
        const { from, to, direction } = slide.background.gradient;
        return {
          background: `linear-gradient(${direction}, ${from}, ${to})`
        };
      }
      
      if (slide.background.type === 'solid') {
        return { backgroundColor: slide.background.color };
      }
      
      if (slide.background.type === 'image' && slide.image?.dataUrl) {
        return {
          backgroundImage: `url(${slide.image.dataUrl})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundRepeat: 'no-repeat'
        };
      }
      
      return {};
    };

    const getImageStyle = () => {
      if (!slide.image?.style) return {};
      
      const baseStyle = {
        width: '100%',
        height: '100%',
        objectFit: 'cover' as const
      };
      
      switch (slide.image.style) {
        case 'rounded':
          return { ...baseStyle, borderRadius: '12px' };
        case 'circle':
          return { ...baseStyle, borderRadius: '50%' };
        case 'shadow':
          return { 
            ...baseStyle,
            borderRadius: '8px',
            boxShadow: '0 10px 25px rgba(0, 0, 0, 0.15)'
          };
        case 'border':
          return { 
            ...baseStyle,
            borderRadius: '8px',
            border: '3px solid #e5e7eb'
          };
        default:
          return baseStyle;
      }
    };

    const containerClass = `h-full flex flex-col p-8 ${slide.theme === 'dark' ? 'text-white' : 'text-gray-900'} transition-all duration-500`;

    // Enhanced layout rendering with professional designs
    switch (slide.layout) {
      case 'hero':
        return (
          <div className={containerClass} style={getBackgroundStyle()}>
            <div className="flex-1 flex items-center justify-center text-center">
              <div className="max-w-4xl">
                <h1 className={`${slide.typography?.titleSize || 'text-6xl'} font-bold mb-6 ${slide.theme === 'dark' ? 'text-white' : 'text-white'} drop-shadow-lg leading-tight`}>
                  {isEditing && !isPreview ? (
                    <Input
                      value={slide.title}
                      onChange={(e) => updateSlide('title', e.target.value)}
                      className="text-6xl font-bold text-center border-none p-0 h-auto bg-transparent text-white placeholder-white/70"
                    />
                  ) : (
                    slide.title
                  )}
                </h1>
                <div className="space-y-4">
                  {slide.content.map((line, index) => (
                    <p key={index} className={`${slide.typography?.bodySize || 'text-2xl'} text-white/90 font-medium leading-relaxed`}>
                      {isEditing && !isPreview ? (
                        <Input
                          value={line}
                          onChange={(e) => updateBulletPoint(index, e.target.value)}
                          className="text-2xl text-center border-none p-0 h-auto bg-transparent text-white placeholder-white/70"
                        />
                      ) : (
                        line
                      )}
                    </p>
                  ))}
                </div>
              </div>
            </div>
          </div>
        );

      case 'text-left-image-right':
        return (
          <div className={containerClass} style={getBackgroundStyle()}>
            <div className="flex-1 flex items-stretch gap-8">
              <div className="flex-1 space-y-6">
                <h2 className={`${slide.typography?.titleSize || 'text-4xl'} font-bold ${theme.accent} leading-tight`}>
                  {isEditing && !isPreview ? (
                    <Input
                      value={slide.title}
                      onChange={(e) => updateSlide('title', e.target.value)}
                      className="text-4xl font-bold border-none p-0 h-auto"
                    />
                  ) : (
                    slide.title
                  )}
                </h2>
                
                <div className="space-y-6">
                  {slide.content.map((paragraph, index) => (
                    <div key={index} className="p-6 rounded-xl bg-white/80 backdrop-blur-sm hover:bg-white/90 transition-all duration-300 shadow-sm">
                      {isEditing && !isPreview ? (
                        <div className="flex items-center gap-2">
                          <Textarea
                            value={paragraph}
                            onChange={(e) => updateBulletPoint(index, e.target.value)}
                            className="text-lg flex-1 min-h-[100px] resize-none"
                            placeholder="Enter paragraph content..."
                          />
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => deleteBulletPoint(index)}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      ) : (
                        <p className={`${slide.typography?.bodySize || 'text-lg'} font-medium leading-relaxed`}>{paragraph}</p>
                      )}
                    </div>
                  ))}
                  
                  {isEditing && !isPreview && (
                    <Button
                      variant="outline"
                      onClick={addBulletPoint}
                      className="mt-4"
                    >
                      <Plus className="w-4 h-4 mr-2" />
                      Add Paragraph
                    </Button>
                  )}
                </div>
              </div>
              
              {slide.image?.dataUrl && (
                <div className="flex-1 h-full flex items-center justify-center">
                  <img 
                    src={slide.image.dataUrl} 
                    alt={slide.image.caption || 'Slide image'}
                    className="w-full h-full object-cover"
                    style={getImageStyle()}
                  />
                </div>
              )}
            </div>
          </div>
        );

      case 'image-left-text-right':
        return (
          <div className={containerClass} style={getBackgroundStyle()}>
            <div className="flex-1 flex items-stretch gap-8">
              {slide.image?.dataUrl && (
                <div className="flex-1 h-full flex items-center justify-center">
                  <img 
                    src={slide.image.dataUrl} 
                    alt={slide.image.caption || 'Slide image'}
                    className="w-full h-full object-cover"
                    style={getImageStyle()}
                  />
                </div>
              )}
              
              <div className="flex-1 space-y-6">
                <h2 className={`${slide.typography?.titleSize || 'text-4xl'} font-bold ${theme.accent} leading-tight`}>
                  {isEditing && !isPreview ? (
                    <Input
                      value={slide.title}
                      onChange={(e) => updateSlide('title', e.target.value)}
                      className="text-4xl font-bold border-none p-0 h-auto"
                    />
                  ) : (
                    slide.title
                  )}
                </h2>
                
                <div className="space-y-4">
                  {slide.content.map((point, index) => (
                    <div key={index} className="flex items-start gap-4 p-4 rounded-xl bg-white/80 backdrop-blur-sm hover:bg-white/90 transition-all duration-300 shadow-sm">
                      <div className={`w-3 h-3 ${theme.primary} rounded-full mt-2 flex-shrink-0`} />
                      {isEditing && !isPreview ? (
                        <div className="flex-1 flex items-center gap-2">
                          <Input
                            value={point}
                            onChange={(e) => updateBulletPoint(index, e.target.value)}
                            className="text-lg flex-1"
                          />
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => deleteBulletPoint(index)}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      ) : (
                        <p className={`${slide.typography?.bodySize || 'text-lg'} flex-1 font-medium leading-relaxed`}>{point}</p>
                      )}
                    </div>
                  ))}
                  
                  {isEditing && !isPreview && (
                    <Button
                      variant="outline"
                      onClick={addBulletPoint}
                      className="mt-4"
                    >
                      <Plus className="w-4 h-4 mr-2" />
                      Add Point
                    </Button>
                  )}
                </div>
              </div>
            </div>
          </div>
        );

      case 'image-background':
        return (
          <div className={containerClass} style={getBackgroundStyle()}>
            <div className="absolute inset-0 bg-black/40" />
            <div className="relative z-10 flex-1 flex items-center justify-center text-center">
              <div className="max-w-4xl">
                <h2 className={`${slide.typography?.titleSize || 'text-5xl'} font-bold mb-6 text-white drop-shadow-lg leading-tight`}>
                  {isEditing && !isPreview ? (
                    <Input
                      value={slide.title}
                      onChange={(e) => updateSlide('title', e.target.value)}
                      className="text-5xl font-bold text-center border-none p-0 h-auto bg-transparent text-white placeholder-white/70"
                    />
                  ) : (
                    slide.title
                  )}
                </h2>
                
                <div className="space-y-4">
                  {slide.content.map((point, index) => (
                    <p key={index} className={`${slide.typography?.bodySize || 'text-xl'} text-white/90 font-medium leading-relaxed`}>
                      {isEditing && !isPreview ? (
                        <Input
                          value={point}
                          onChange={(e) => updateBulletPoint(index, e.target.value)}
                          className="text-xl text-center border-none p-0 h-auto bg-transparent text-white placeholder-white/70"
                        />
                      ) : (
                        point
                      )}
                    </p>
                  ))}
                </div>
              </div>
            </div>
          </div>
        );

      case 'image-top-text-bottom':
        return (
          <div className={containerClass} style={getBackgroundStyle()}>
            <div className="flex-1 flex flex-col">
              {slide.image?.dataUrl && (
                <div className="flex-1 flex items-center justify-center mb-6">
                  <img 
                    src={slide.image.dataUrl} 
                    alt={slide.image.caption || 'Slide image'}
                    className="max-w-full max-h-64 object-cover"
                    style={getImageStyle()}
                  />
                </div>
              )}
              
              <div className="space-y-4">
                <h2 className={`${slide.typography?.titleSize || 'text-3xl'} font-bold ${theme.accent} text-center leading-tight`}>
                  {isEditing && !isPreview ? (
                    <Input
                      value={slide.title}
                      onChange={(e) => updateSlide('title', e.target.value)}
                      className="text-3xl font-bold text-center border-none p-0 h-auto"
                    />
                  ) : (
                    slide.title
                  )}
                </h2>
                
                <div className="space-y-3">
                  {slide.content.map((point, index) => (
                    <div key={index} className="flex items-start gap-4 p-3 rounded-lg bg-white/60 backdrop-blur-sm hover:bg-white/80 transition-all duration-300">
                      <div className={`w-2 h-2 ${theme.primary} rounded-full mt-2 flex-shrink-0`} />
                      {isEditing && !isPreview ? (
                        <div className="flex-1 flex items-center gap-2">
                          <Input
                            value={point}
                            onChange={(e) => updateBulletPoint(index, e.target.value)}
                            className="text-base flex-1"
                          />
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => deleteBulletPoint(index)}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      ) : (
                        <p className={`${slide.typography?.bodySize || 'text-base'} font-medium`}>{point}</p>
                      )}
                    </div>
                  ))}
                  
                  {isEditing && !isPreview && (
                    <Button
                      variant="outline"
                      onClick={addBulletPoint}
                      className="mt-4"
                    >
                      <Plus className="w-4 h-4 mr-2" />
                      Add Point
                    </Button>
                  )}
                </div>
              </div>
            </div>
          </div>
        );

      case 'two-column':
        return (
          <div className={containerClass} style={getBackgroundStyle()}>
            <h2 className={`${slide.typography?.titleSize || 'text-3xl'} font-bold ${theme.accent} mb-8 text-center`}>
              {isEditing && !isPreview ? (
                <Input
                  value={slide.title}
                  onChange={(e) => updateSlide('title', e.target.value)}
                  className="text-3xl font-bold text-center border-none p-0 h-auto"
                />
              ) : (
                slide.title
              )}
            </h2>
            
            <div className="flex-1 grid grid-cols-2 gap-8">
              {[0, 1].map((columnIndex) => (
                <div key={columnIndex} className="space-y-4">
                  {slide.content
                    .filter((_, index) => index % 2 === columnIndex)
                    .map((point, index) => (
                      <div key={index} className="p-4 rounded-xl bg-white/80 backdrop-blur-sm hover:bg-white/90 transition-all duration-300 shadow-sm">
                        {isEditing && !isPreview ? (
                          <div className="flex items-center gap-2">
                            <Input
                              value={point}
                              onChange={(e) => updateBulletPoint(index * 2 + columnIndex, e.target.value)}
                              className="text-base flex-1"
                            />
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => deleteBulletPoint(index * 2 + columnIndex)}
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        ) : (
                          <p className={`${slide.typography?.bodySize || 'text-base'} font-medium leading-relaxed`}>{point}</p>
                        )}
                      </div>
                    ))}
                </div>
              ))}
            </div>
            
            {isEditing && !isPreview && (
              <Button
                variant="outline"
                onClick={addBulletPoint}
                className="mt-6"
              >
                <Plus className="w-4 h-4 mr-2" />
                Add Point
              </Button>
            )}
          </div>
        );

      case 'three-column':
        return (
          <div className={containerClass} style={getBackgroundStyle()}>
            <h2 className={`${slide.typography?.titleSize || 'text-3xl'} font-bold ${theme.accent} mb-8 text-center`}>
              {isEditing && !isPreview ? (
                <Input
                  value={slide.title}
                  onChange={(e) => updateSlide('title', e.target.value)}
                  className="text-3xl font-bold text-center border-none p-0 h-auto"
                />
              ) : (
                slide.title
              )}
            </h2>
            
            <div className="flex-1 grid grid-cols-3 gap-6">
              {[0, 1, 2].map((columnIndex) => (
                <div key={columnIndex} className="space-y-4">
                  {slide.content
                    .filter((_, index) => index % 3 === columnIndex)
                    .map((point, index) => (
                      <div key={index} className="p-4 rounded-xl bg-white/80 backdrop-blur-sm hover:bg-white/90 transition-all duration-300 shadow-sm">
                        {isEditing && !isPreview ? (
                          <div className="flex items-center gap-2">
                            <Input
                              value={point}
                              onChange={(e) => updateBulletPoint(index * 3 + columnIndex, e.target.value)}
                              className="text-sm flex-1"
                            />
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => deleteBulletPoint(index * 3 + columnIndex)}
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        ) : (
                          <p className={`${slide.typography?.bodySize || 'text-sm'} font-medium leading-relaxed`}>{point}</p>
                        )}
                      </div>
                    ))}
                </div>
              ))}
            </div>
            
            {isEditing && !isPreview && (
              <Button
                variant="outline"
                onClick={addBulletPoint}
                className="mt-6"
              >
                <Plus className="w-4 h-4 mr-2" />
                Add Point
              </Button>
            )}
          </div>
        );

      case 'stats':
        return (
          <div className={containerClass} style={getBackgroundStyle()}>
            <h2 className={`${slide.typography?.titleSize || 'text-3xl'} font-bold ${theme.accent} mb-8 text-center`}>
              {isEditing && !isPreview ? (
                <Input
                  value={slide.title}
                  onChange={(e) => updateSlide('title', e.target.value)}
                  className="text-3xl font-bold text-center border-none p-0 h-auto"
                />
              ) : (
                slide.title
              )}
            </h2>
            <div className="grid grid-cols-2 gap-8 flex-1">
              {slide.content.map((stat, index) => {
                const [number, ...rest] = stat.split(' ');
                const description = rest.join(' ');
                return (
                  <div key={index} className="text-center p-8 rounded-2xl bg-white/90 backdrop-blur-sm border border-white/20 hover:bg-white/95 transition-all duration-300 shadow-lg">
                    <div className={`text-5xl font-bold ${theme.accent} mb-3`}>{number}</div>
                    <div className="text-lg text-gray-700 font-medium leading-relaxed">{description}</div>
                  </div>
                );
              })}
            </div>
          </div>
        );

      case 'process':
        return (
          <div className={containerClass} style={getBackgroundStyle()}>
            <h2 className={`${slide.typography?.titleSize || 'text-3xl'} font-bold ${theme.accent} mb-8 text-center`}>
              {slide.title}
            </h2>
            <div className="flex-1 flex items-center justify-center">
              <div className="flex items-center gap-8 overflow-x-auto pb-4">
                {slide.content.map((step, index) => (
                  <div key={index} className="flex items-center min-w-max">
                    <div className="flex flex-col items-center">
                      <div className={`w-20 h-20 ${theme.primary} rounded-full flex items-center justify-center text-white font-bold text-2xl shadow-lg`}>
                        {index + 1}
                      </div>
                      <div className="mt-4 max-w-[250px] text-center">
                        <p className="font-semibold text-lg leading-relaxed">{step}</p>
                      </div>
                    </div>
                    {index < slide.content.length - 1 && (
                      <div className={`w-16 h-1 ${theme.primary} mx-4 rounded-full`} />
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        );

      case 'checklist':
        return (
          <div className={containerClass} style={getBackgroundStyle()}>
            <h2 className={`${slide.typography?.titleSize || 'text-3xl'} font-bold ${theme.accent} mb-8`}>
              {slide.title}
            </h2>
            <div className="flex-1 space-y-6">
              {slide.content.map((item, index) => (
                <div key={index} className="flex items-center gap-4 p-6 rounded-xl bg-green-50 border border-green-200 hover:bg-green-100 transition-colors shadow-sm">
                  <CheckCircle className="w-8 h-8 text-green-600 flex-shrink-0" />
                  <p className="text-xl font-medium text-gray-800 leading-relaxed">{item}</p>
                </div>
              ))}
            </div>
          </div>
        );

      case 'quote':
        return (
          <div className={containerClass} style={getBackgroundStyle()}>
            <div className="flex-1 flex items-center justify-center text-center">
              <div className="max-w-4xl">
                <Quote className="w-20 h-20 text-blue-400 mx-auto mb-8 opacity-50" />
                <blockquote className="text-4xl font-light italic text-gray-700 mb-8 leading-relaxed">
                  "{slide.content[0]}"
                </blockquote>
                <div className="text-2xl font-semibold text-blue-600">
                  {slide.content[1] || slide.title}
                </div>
              </div>
            </div>
          </div>
        );

      case 'chart-large':
        return (
          <div className={containerClass} style={getBackgroundStyle()}>
            <h2 className={`${slide.typography?.titleSize || 'text-3xl'} font-bold ${theme.accent} mb-8 text-center`}>
              {isEditing && !isPreview ? (
                <Input
                  value={slide.title}
                  onChange={(e) => updateSlide('title', e.target.value)}
                  className="text-3xl font-bold text-center border-none p-0 h-auto"
                />
              ) : (
                slide.title
              )}
            </h2>
            <div className="flex-1 flex items-center justify-center">
              {slide.chart?.type === 'bar' && slide.chart.data.length > 0 && (
                <ResponsiveContainer width="100%" height={400}>
                  <RechartsBarChart data={slide.chart.data}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="value" fill={theme.primary} />
                  </RechartsBarChart>
                </ResponsiveContainer>
              )}
              {slide.chart?.type === 'line' && slide.chart.data.length > 0 && (
                <ResponsiveContainer width="100%" height={400}>
                  <RechartsLineChart data={slide.chart.data}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Line type="monotone" dataKey="value" stroke={theme.primary} />
                  </RechartsLineChart>
                </ResponsiveContainer>
              )}
              {slide.chart?.type === 'pie' && slide.chart.data.length > 0 && (
                <ResponsiveContainer width="100%" height={400}>
                  <RechartsPieChart>
                    <Pie
                      data={slide.chart.data}
                      dataKey="value"
                      cx="50%"
                      cy="50%"
                      outerRadius={200}
                      fill={theme.primary}
                      label
                    />
                    <Tooltip />
                    <Legend />
                  </RechartsPieChart>
                </ResponsiveContainer>
              )}
              {slide.chart?.type === 'donut' && slide.chart.data.length > 0 && (
                <ResponsiveContainer width="100%" height={400}>
                  <RechartsPieChart>
                    <Pie
                      data={slide.chart.data}
                      dataKey="value"
                      cx="50%"
                      cy="50%"
                      innerRadius={100}
                      outerRadius={200}
                      fill={theme.primary}
                      label
                    />
                    <Tooltip />
                    <Legend />
                  </RechartsPieChart>
                </ResponsiveContainer>
              )}
              {slide.chart?.type === 'area' && slide.chart.data.length > 0 && (
                <ResponsiveContainer width="100%" height={400}>
                  <AreaChart data={slide.chart.data}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Area type="monotone" dataKey="value" stroke={theme.primary} fill={theme.secondary} />
                  </AreaChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>
        );

      case 'chart-sidebar':
        return (
          <div className={containerClass} style={getBackgroundStyle()}>
            <h2 className={`${slide.typography?.titleSize || 'text-3xl'} font-bold ${theme.accent} mb-8 text-center`}>
              {isEditing && !isPreview ? (
                <Input
                  value={slide.title}
                  onChange={(e) => updateSlide('title', e.target.value)}
                  className="text-3xl font-bold text-center border-none p-0 h-auto"
                />
              ) : (
                slide.title
              )}
            </h2>
            <div className="flex-1 flex gap-8">
              <div className="flex-1 flex flex-col items-center justify-center">
                {slide.chart?.type === 'bar' && slide.chart.data.length > 0 && (
                  <ResponsiveContainer width="100%" height={300}>
                    <RechartsBarChart data={slide.chart.data}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="name" />
                      <YAxis />
                      <Tooltip />
                      <Legend />
                      <Bar dataKey="value" fill={theme.primary} />
                    </RechartsBarChart>
                  </ResponsiveContainer>
                )}
                {slide.chart?.type === 'line' && slide.chart.data.length > 0 && (
                  <ResponsiveContainer width="100%" height={300}>
                    <RechartsLineChart data={slide.chart.data}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="name" />
                      <YAxis />
                      <Tooltip />
                      <Legend />
                      <Line type="monotone" dataKey="value" stroke={theme.primary} />
                    </RechartsLineChart>
                  </ResponsiveContainer>
                )}
                {slide.chart?.type === 'pie' && slide.chart.data.length > 0 && (
                  <ResponsiveContainer width="100%" height={300}>
                    <RechartsPieChart>
                      <Pie
                        data={slide.chart.data}
                        dataKey="value"
                        cx="50%"
                        cy="50%"
                        outerRadius={150}
                        fill={theme.primary}
                        label
                      />
                      <Tooltip />
                      <Legend />
                    </RechartsPieChart>
                  </ResponsiveContainer>
                )}
                {slide.chart?.type === 'donut' && slide.chart.data.length > 0 && (
                  <ResponsiveContainer width="100%" height={300}>
                    <RechartsPieChart>
                      <Pie
                        data={slide.chart.data}
                        dataKey="value"
                        cx="50%"
                        cy="50%"
                        innerRadius={100}
                        outerRadius={150}
                        fill={theme.primary}
                        label
                      />
                      <Tooltip />
                      <Legend />
                    </RechartsPieChart>
                  </ResponsiveContainer>
                )}
                {slide.chart?.type === 'area' && slide.chart.data.length > 0 && (
                  <ResponsiveContainer width="100%" height={300}>
                    <AreaChart data={slide.chart.data}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="name" />
                      <YAxis />
                      <Tooltip />
                      <Legend />
                      <Area type="monotone" dataKey="value" stroke={theme.primary} fill={theme.secondary} />
                    </AreaChart>
                  </ResponsiveContainer>
                )}
              </div>
              <div className="flex-1 space-y-6">
                <h2 className={`${slide.typography?.titleSize || 'text-4xl'} font-bold ${theme.accent} leading-tight`}>
                  {isEditing && !isPreview ? (
                    <Input
                      value={slide.title}
                      onChange={(e) => updateSlide('title', e.target.value)}
                      className="text-4xl font-bold border-none p-0 h-auto"
                    />
                  ) : (
                    slide.title
                  )}
                </h2>
                <div className="space-y-4">
                  {slide.content.map((point, index) => (
                    <div key={index} className="flex items-start gap-4 p-4 rounded-xl bg-white/80 backdrop-blur-sm hover:bg-white/90 transition-all duration-300 shadow-sm">
                      <div className={`w-3 h-3 ${theme.primary} rounded-full mt-2 flex-shrink-0`} />
                      {isEditing && !isPreview ? (
                        <div className="flex-1 flex items-center gap-2">
                          <Input
                            value={point}
                            onChange={(e) => updateBulletPoint(index, e.target.value)}
                            className="text-lg flex-1"
                          />
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => deleteBulletPoint(index)}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      ) : (
                        <p className={`${slide.typography?.bodySize || 'text-lg'} flex-1 font-medium leading-relaxed`}>{point}</p>
                      )}
                    </div>
                  ))}
                  
                  {isEditing && !isPreview && (
                    <Button
                      variant="outline"
                      onClick={addBulletPoint}
                      className="mt-4"
                    >
                      <Plus className="w-4 h-4 mr-2" />
                      Add Point
                    </Button>
                  )}
                </div>
              </div>
            </div>
          </div>
        );

      case 'dashboard':
        return (
          <div className={containerClass} style={getBackgroundStyle()}>
            <h2 className={`${slide.typography?.titleSize || 'text-3xl'} font-bold ${theme.accent} mb-8 text-center`}>
              {isEditing && !isPreview ? (
                <Input
                  value={slide.title}
                  onChange={(e) => updateSlide('title', e.target.value)}
                  className="text-3xl font-bold text-center border-none p-0 h-auto"
                />
              ) : (
                slide.title
              )}
            </h2>
            <div className="grid grid-cols-2 gap-8 flex-1">
              {slide.content.map((chartData, index) => {
                const [title, ...rest] = chartData.split(' ');
                const value = rest.join(' ');
                return (
                  <div key={index} className="text-center p-8 rounded-2xl bg-white/90 backdrop-blur-sm border border-white/20 hover:bg-white/95 transition-all duration-300 shadow-lg">
                    <div className={`text-4xl font-bold ${theme.accent} mb-3`}>{title}</div>
                    <div className="text-2xl font-semibold text-gray-900">{value}</div>
                  </div>
                );
              })}
            </div>
          </div>
        );

      case 'timeline':
        return (
          <div className={containerClass} style={getBackgroundStyle()}>
            <h2 className={`${slide.typography?.titleSize || 'text-3xl'} font-bold ${theme.accent} mb-8 text-center`}>
              {isEditing && !isPreview ? (
                <Input
                  value={slide.title}
                  onChange={(e) => updateSlide('title', e.target.value)}
                  className="text-3xl font-bold text-center border-none p-0 h-auto"
                />
              ) : (
                slide.title
              )}
            </h2>
            <div className="flex-1 flex items-center justify-center">
              <ResponsiveContainer width="100%" height={400}>
                <RechartsLineChart data={slide.content.map((item, index) => ({ name: item, date: index }))}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" type="number" domain={[0, slide.content.length]} />
                  <YAxis />
                  <Tooltip />
                  <Line type="monotone" dataKey="date" stroke={theme.primary} />
                </RechartsLineChart>
              </ResponsiveContainer>
            </div>
          </div>
        );

      case 'comparison':
        return (
          <div className={containerClass} style={getBackgroundStyle()}>
            <h2 className={`${slide.typography?.titleSize || 'text-3xl'} font-bold ${theme.accent} mb-8 text-center`}>
              {isEditing && !isPreview ? (
                <Input
                  value={slide.title}
                  onChange={(e) => updateSlide('title', e.target.value)}
                  className="text-3xl font-bold text-center border-none p-0 h-auto"
                />
              ) : (
                slide.title
              )}
            </h2>
            <div className="grid grid-cols-2 gap-8 flex-1">
              {slide.content.map((item, index) => {
                const [before, after] = item.split(' → ');
                return (
                  <div key={index} className="text-center p-8 rounded-2xl bg-white/90 backdrop-blur-sm border border-white/20 hover:bg-white/95 transition-all duration-300 shadow-lg">
                    <div className="text-4xl font-bold text-gray-700 mb-3">{before}</div>
                    <div className="text-4xl font-bold text-gray-700">{after}</div>
                  </div>
                );
              })}
            </div>
          </div>
        );

      case 'team':
        return (
          <div className={containerClass} style={getBackgroundStyle()}>
            <h2 className={`${slide.typography?.titleSize || 'text-3xl'} font-bold ${theme.accent} mb-8 text-center`}>
              {isEditing && !isPreview ? (
                <Input
                  value={slide.title}
                  onChange={(e) => updateSlide('title', e.target.value)}
                  className="text-3xl font-bold text-center border-none p-0 h-auto"
                />
              ) : (
                slide.title
              )}
            </h2>
            <div className="grid grid-cols-3 gap-8">
              {slide.content.map((member, index) => (
                <div key={index} className="text-center p-6 rounded-2xl bg-white/90 backdrop-blur-sm border border-white/20 hover:bg-white/95 transition-all duration-300 shadow-lg">
                  <div className="w-20 h-20 rounded-full bg-blue-100 flex items-center justify-center mx-auto mb-4">
                    <User className="w-10 h-10 text-blue-600" />
                  </div>
                  <div className="font-semibold text-lg text-gray-900">{member}</div>
                  <div className="text-sm text-gray-600">Role</div>
                </div>
              ))}
            </div>
          </div>
        );

      case 'contact':
        return (
          <div className={containerClass} style={getBackgroundStyle()}>
            <h2 className={`${slide.typography?.titleSize || 'text-3xl'} font-bold ${theme.accent} mb-8 text-center`}>
              {isEditing && !isPreview ? (
                <Input
                  value={slide.title}
                  onChange={(e) => updateSlide('title', e.target.value)}
                  className="text-3xl font-bold text-center border-none p-0 h-auto"
                />
              ) : (
                slide.title
              )}
            </h2>
            <div className="grid grid-cols-3 gap-8">
              {slide.content.map((item, index) => {
                const [icon, text] = item.split(' ');
                const IconComponent = icon === '📧' ? Mail : icon === '📞' ? Phone : MapPin;
                return (
                  <div key={index} className="text-center p-6 rounded-2xl bg-white/90 backdrop-blur-sm border border-white/20 hover:bg-white/95 transition-all duration-300 shadow-lg">
                    <div className="w-16 h-16 rounded-full bg-blue-100 flex items-center justify-center mx-auto mb-4">
                      <IconComponent className="w-10 h-10 text-blue-600" />
                    </div>
                    <div className="font-semibold text-lg text-gray-900">{text}</div>
                    <div className="text-sm text-gray-600">{item.split(' ')[1]}</div>
                  </div>
                );
              })}
            </div>
          </div>
        );

      default:
        return (
          <div className={containerClass} style={getBackgroundStyle()}>
            <h2 className={`${slide.typography?.titleSize || 'text-3xl'} font-bold ${theme.accent} mb-6`}>
              {isEditing && !isPreview ? (
                <Input
                  value={slide.title}
                  onChange={(e) => updateSlide('title', e.target.value)}
                  className="text-3xl font-bold border-none p-0 h-auto"
                />
              ) : (
                slide.title
              )}
            </h2>
            
            <div className="flex-1 space-y-4">
              {slide.content.map((point, index) => (
                <div key={index} className="flex items-start gap-4 p-4 rounded-lg bg-white/50 backdrop-blur-sm hover:bg-white/70 transition-all duration-300">
                  <div className={`w-3 h-3 ${theme.primary} rounded-full mt-2 flex-shrink-0`} />
                  {isEditing && !isPreview ? (
                    <div className="flex-1 flex items-center gap-2">
                      <Input
                        value={point}
                        onChange={(e) => updateBulletPoint(index, e.target.value)}
                        className="text-lg flex-1"
                      />
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => deleteBulletPoint(index)}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  ) : (
                    <p className={`${slide.typography?.bodySize || 'text-lg'} flex-1 font-medium`}>{point}</p>
                  )}
                </div>
              ))}
              
              {isEditing && !isPreview && (
                <Button
                  variant="outline"
                  onClick={addBulletPoint}
                  className="mt-4"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Add Point
                </Button>
              )}
            </div>
          </div>
        );
    }
  };

  const startPresentation = () => {
    setIsPresenting(true);
    setCurrentSlide(0);
    if (slideRef.current) {
      slideRef.current.requestFullscreen?.();
    }
  };

  if (isPresenting) {
    return (
      <div className="h-screen bg-black flex items-center justify-center">
        <div className="w-full h-full max-w-7xl">
          <Card className="w-full h-full">
            <CardContent className="p-0 h-full">
              {currentSlideData && renderSlideContent(currentSlideData, true)}
            </CardContent>
          </Card>
        </div>
        
        {/* Presentation Controls */}
        <div className="fixed bottom-6 left-1/2 transform -translate-x-1/2 bg-black/80 backdrop-blur-sm rounded-full px-6 py-3 flex items-center gap-4">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setCurrentSlide(Math.max(0, currentSlide - 1))}
            disabled={currentSlide === 0}
            className="text-white hover:bg-white/20"
          >
            <ChevronLeft className="w-4 h-4" />
          </Button>
          
          <span className="text-white text-sm">
            {currentSlide + 1} / {slides.length}
          </span>
          
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setCurrentSlide(Math.min(slides.length - 1, currentSlide + 1))}
            disabled={currentSlide === slides.length - 1}
            className="text-white hover:bg-white/20"
          >
            <ChevronRight className="w-4 h-4" />
          </Button>
          
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setIsPresenting(false)}
            className="text-white hover:bg-white/20 ml-4"
          >
            Exit
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col bg-gradient-to-br from-gray-50 to-gray-100">
      {/* Minimal Header */}
      <div className="bg-white border-b shadow-sm px-6 py-3 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" onClick={onBack} className="hover:bg-gray-100">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Button>
          <div>
            <h1 className="text-lg font-semibold">{caseStudyTitle}</h1>
            <p className="text-xs text-gray-500">Slide Editor</p>
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          {/* Theme selection dropdown */}
          <div className="relative theme-selector-container">
            <Button 
              variant="outline"
              disabled={isGenerating}
              onClick={() => setShowThemeSelector(!showThemeSelector)}
              className="bg-purple-50 hover:bg-purple-100 border-purple-300"
            >
              <Palette className="w-4 h-4 mr-2 text-purple-600" />
              Professional Themes
            </Button>
            
            {showThemeSelector && (
              <div className="absolute right-0 top-full mt-1 bg-white border rounded-lg shadow-lg py-2 z-50 min-w-[250px]">
                <div className="px-4 py-2 border-b">
                  <h4 className="font-semibold text-sm">Choose Professional Theme</h4>
                </div>
                <button
                  onClick={() => { generateProfessionalSlides('analyst'); setShowThemeSelector(false); }}
                  className="w-full px-4 py-3 text-left hover:bg-gray-50 flex items-center gap-3"
                >
                  <div className="w-8 h-8 bg-[#7e55d6] rounded"></div>
                  <div>
                    <div className="font-medium">The Analyst</div>
                    <div className="text-xs text-gray-500">Data-driven, clean, and authoritative</div>
                  </div>
                </button>
                <button
                  onClick={() => { generateProfessionalSlides('strategist'); setShowThemeSelector(false); }}
                  className="w-full px-4 py-3 text-left hover:bg-gray-50 flex items-center gap-3"
                >
                  <div className="w-8 h-8 bg-gray-800 rounded"></div>
                  <div>
                    <div className="font-medium">The Strategist</div>
                    <div className="text-xs text-gray-500">Sophisticated, premium, and strategic</div>
                  </div>
                </button>
                <button
                  onClick={() => { generateProfessionalSlides('innovator'); setShowThemeSelector(false); }}
                  className="w-full px-4 py-3 text-left hover:bg-gray-50 flex items-center gap-3"
                >
                  <div className="w-8 h-8 bg-purple-600 rounded"></div>
                  <div>
                    <div className="font-medium">The Innovator</div>
                    <div className="text-xs text-gray-500">Bold, modern, and forward-thinking</div>
                  </div>
                </button>
              </div>
            )}
          </div>
          
          {/* Auto-generate slides button */}
          <Button 
            variant="outline"
            disabled={isGenerating}
            onClick={generateSlidesFromCaseStudy}
            className="bg-green-50 hover:bg-green-100 border-green-300"
          >
            {isGenerating ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Generating...
              </>
            ) : (
              <>
                <Zap className="w-4 h-4 mr-2 text-green-600" />
                Generate Slides
              </>
            )}
          </Button>
          
          {/* AI Enhance button */}
          <Button 
            variant="outline"
            disabled={isGenerating || slides.length === 0}
            onClick={() => enhanceSlidesWithAI('content')}
            className="bg-[#7e55d6]/10 hover:bg-[#7e55d6]/20 border-[#7e55d6]/30"
          >
            {isGenerating ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Enhancing...
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4 mr-2 text-[#7e55d6]" />
                AI Enhance
              </>
            )}
          </Button>
          
          {/* Quick actions dropdown */}
          <div className="relative quick-actions-container">
            <Button 
              variant="outline"
              onClick={() => setShowQuickActions(!showQuickActions)}
              className="bg-gray-50 hover:bg-gray-100"
            >
              <Settings className="w-4 h-4 mr-2" />
              Actions
            </Button>
            
            {showQuickActions && (
              <div className="absolute right-0 top-full mt-1 bg-white border rounded-lg shadow-lg py-2 z-50 min-w-[200px]">
                <button
                  onClick={() => { setShowLayoutPanel(!showLayoutPanel); setShowQuickActions(false); }}
                  className="w-full px-4 py-2 text-left hover:bg-gray-50 flex items-center gap-2"
                >
                  <Layout className="w-4 h-4" />
                  Layouts
                </button>
                <button
                  onClick={() => { setShowThemePanel(!showThemePanel); setShowQuickActions(false); }}
                  className="w-full px-4 py-2 text-left hover:bg-gray-50 flex items-center gap-2"
                >
                  <Palette className="w-4 h-4" />
                  Themes
                </button>
                <button
                  onClick={() => { setShowPreview(!showPreview); setShowQuickActions(false); }}
                  className="w-full px-4 py-2 text-left hover:bg-gray-50 flex items-center gap-2"
                >
                  {showPreview ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  {showPreview ? 'Exit Preview' : 'Preview'}
                </button>
                <button
                  onClick={() => { startPresentation(); setShowQuickActions(false); }}
                  className="w-full px-4 py-2 text-left hover:bg-gray-50 flex items-center gap-2"
                >
                  <Play className="w-4 h-4" />
                  Present
                </button>
                <button
                  onClick={() => { exportSlides(); setShowQuickActions(false); }}
                  className="w-full px-4 py-2 text-left hover:bg-gray-50 flex items-center gap-2"
                >
                  <Download className="w-4 h-4" />
                  Export
                </button>
                <button
                  onClick={() => { onSave?.(slides); setShowQuickActions(false); }}
                  className="w-full px-4 py-2 text-left hover:bg-gray-50 flex items-center gap-2"
                >
                  <Save className="w-4 h-4" />
                  Save
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="flex-1 flex">
        {/* Theme Panel */}
        {showThemePanel && (
          <div className="w-64 bg-white border-r shadow-sm p-4 overflow-y-auto">
            <h3 className="font-semibold mb-4">Themes</h3>
            <div className="space-y-3">
              {Object.entries(themes).map(([key, theme]) => (
                <Card 
                  key={key}
                  className={`cursor-pointer p-3 transition-all ${
                    currentSlideData?.theme === key ? 'ring-2 ring-blue-500' : 'hover:shadow-md'
                  }`}
                  onClick={() => updateSlide('theme', key)}
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-8 h-8 rounded ${theme.primary}`} />
                    <div>
                      <div className="font-medium capitalize">{key}</div>
                      <div className="text-xs text-gray-500">{theme.accent}</div>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
            
            <div className="mt-6">
              <h4 className="font-medium mb-3">Background</h4>
              <Select
                value={currentSlideData?.background?.type || 'gradient'}
                onValueChange={(value) => updateSlide('background', { 
                  ...currentSlideData?.background, 
                  type: value as 'gradient' | 'solid' | 'none'
                })}
              >
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="gradient">Gradient</SelectItem>
                  <SelectItem value="solid">Solid Color</SelectItem>
                  <SelectItem value="none">None</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div className="mt-6">
              <h4 className="font-medium mb-3">Animation</h4>
              <Select
                value={currentSlideData?.animation || 'none'}
                onValueChange={(value) => updateSlide('animation', value)}
              >
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">None</SelectItem>
                  <SelectItem value="fade">Fade In</SelectItem>
                  <SelectItem value="slide">Slide</SelectItem>
                  <SelectItem value="zoom">Zoom</SelectItem>
                  <SelectItem value="bounce">Bounce</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        )}
        
        {/* Layout Panel */}
        {showLayoutPanel && (
          <div className="w-80 bg-white border-r shadow-sm p-4 overflow-y-auto">
            <h3 className="font-semibold mb-4">Layouts</h3>
            
            {/* Layout Categories */}
            <div className="space-y-4">
              <div>
                <h4 className="text-sm font-medium text-gray-700 mb-2">Text & Content</h4>
                <div className="grid grid-cols-2 gap-2">
                  {layouts.filter(l => l.category === 'text').map(layout => {
                    const IconComponent = layout.icon;
                    return (
                      <Button
                        key={layout.id}
                        variant={currentSlideData?.layout === layout.id ? 'default' : 'outline'}
                        size="sm"
                        onClick={() => updateSlide('layout', layout.id)}
                        className="flex flex-col items-center py-3 h-auto text-xs"
                      >
                        <IconComponent className="w-4 h-4 mb-1" />
                        <span>{layout.name}</span>
                      </Button>
                    );
                  })}
                </div>
              </div>
              
              <div>
                <h4 className="text-sm font-medium text-gray-700 mb-2">Text & Image</h4>
                <div className="grid grid-cols-2 gap-2">
                  {layouts.filter(l => l.category === 'text-image').map(layout => {
                    const IconComponent = layout.icon;
                    return (
                      <Button
                        key={layout.id}
                        variant={currentSlideData?.layout === layout.id ? 'default' : 'outline'}
                        size="sm"
                        onClick={() => updateSlide('layout', layout.id)}
                        className="flex flex-col items-center py-3 h-auto text-xs"
                      >
                        <IconComponent className="w-4 h-4 mb-1" />
                        <span>{layout.name}</span>
                      </Button>
                    );
                  })}
                </div>
              </div>
              
              <div>
                <h4 className="text-sm font-medium text-gray-700 mb-2">Data & Charts</h4>
                <div className="grid grid-cols-2 gap-2">
                  {layouts.filter(l => l.category === 'data').map(layout => {
                    const IconComponent = layout.icon;
                    return (
                      <Button
                        key={layout.id}
                        variant={currentSlideData?.layout === layout.id ? 'default' : 'outline'}
                        size="sm"
                        onClick={() => updateSlide('layout', layout.id)}
                        className="flex flex-col items-center py-3 h-auto text-xs"
                      >
                        <IconComponent className="w-4 h-4 mb-1" />
                        <span>{layout.name}</span>
                      </Button>
                    );
                  })}
                </div>
              </div>
            </div>
            
            <div className="mt-6 pt-4 border-t">
              <h4 className="text-sm font-medium text-gray-700 mb-2">Quick Actions</h4>
              <div className="space-y-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    const newSlide: Slide = {
                      id: Date.now().toString(),
                      title: 'New Slide',
                      content: ['Add your content here'],
                      layout: 'text-left-image-right',
                      theme: currentSlideData?.theme || 'modern',
                      animation: 'fade',
                      background: { type: 'solid', color: '#ffffff' }
                    };
                    setSlides([...slides, newSlide]);
                    setCurrentSlide(slides.length);
                  }}
                  className="w-full justify-start"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Add New Slide
                </Button>
                
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => enhanceSlidesWithAI('content')}
                  disabled={isGenerating}
                  className="w-full justify-start"
                >
                  {isGenerating ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Generating...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4 mr-2" />
                      AI Enhance All
                    </>
                  )}
                </Button>
              </div>
            </div>
          </div>
        )}
        
        {/* Enhanced Slide Navigation */}
        <div className="w-80 bg-white border-r shadow-sm overflow-y-auto">
          <div className="p-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-gray-900">Slides ({slides.length})</h3>
              <Button size="sm" onClick={addSlide} className="bg-[#7e55d6] hover:bg-[#6b47c4] text-white">
                <Plus className="w-4 h-4" />
              </Button>
            </div>
            
            <div className="space-y-3">
              {slides.map((slide, index) => {
                const layout = layouts.find(l => l.id === slide.layout);
                const IconComponent = layout?.icon || Layout;
                
                return (
                  <Card 
                    key={slide.id}
                    className={`cursor-pointer transition-all duration-200 hover:shadow-md ${
                      currentSlide === index ? 'ring-2 ring-blue-500 shadow-md' : 'hover:bg-gray-50'
                    }`}
                    onClick={() => setCurrentSlide(index)}
                  >
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between mb-3">
                        <div className="text-xs text-gray-500 font-medium">Slide {index + 1}</div>
                        <div className="flex items-center gap-2">
                          <div className={`w-3 h-3 rounded-full ${themes[slide.theme].primary.replace('bg-', 'bg-')}`} />
                          <span className="text-xs text-gray-400 capitalize">{slide.theme}</span>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-2 mb-2">
                        <IconComponent className="w-4 h-4 text-gray-400" />
                        <div className="font-semibold text-sm truncate">{slide.title}</div>
                      </div>
                      
                      <div className="text-xs text-gray-600 line-clamp-2 mb-3">
                        {slide.content.slice(0, 2).join(' • ')}
                      </div>
                      
                      <div className="flex items-center justify-between">
                        <span className="text-xs bg-gray-100 px-2 py-1 rounded-full capitalize">
                          {layout?.name || slide.layout.replace('-', ' ')}
                        </span>
                        {slide.animation !== 'none' && (
                          <Zap className="w-3 h-3 text-yellow-500" />
                        )}
                        {slide.image && (
                          <ImageIcon className="w-3 h-3 text-blue-500" />
                        )}
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>
        </div>

        {/* Main Editor */}
        <div className="flex-1 flex flex-col">
          {/* Slide Preview */}
          <div className="flex-1 p-8 flex items-center justify-center" ref={slideRef}>
            <Card className="w-full max-w-6xl aspect-[16/9] shadow-2xl overflow-hidden">
              <CardContent className="p-0 h-full">
                {currentSlideData && renderSlideContent(currentSlideData, showPreview)}
              </CardContent>
            </Card>
          </div>

          {/* Speaker Notes Section */}
          {currentSlideData?.speakerNotes && (
            <div className="bg-gray-50 border-t px-6 py-4">
              <h4 className="text-sm font-semibold text-gray-700 mb-2">Speaker Notes</h4>
              <p className="text-sm text-gray-600">{currentSlideData.speakerNotes}</p>
            </div>
          )}

          {/* Controls */}
          <div className="bg-white border-t px-6 py-4">
            {/* Enhanced Layout Selector */}
            {isEditing && (
              <div className="mb-6">
                <label className="text-sm font-medium text-gray-700 mb-3 block">Slide Layout</label>
                <div className="grid grid-cols-6 gap-3">
                  {layouts.map(layout => {
                    const IconComponent = layout.icon;
                    return (
                      <Button
                        key={layout.id}
                        variant={currentSlideData?.layout === layout.id ? 'default' : 'outline'}
                        size="sm"
                        onClick={() => updateSlide('layout', layout.id)}
                        className="flex flex-col items-center py-4 h-auto hover:shadow-md transition-all duration-200"
                      >
                        <IconComponent className="w-5 h-5 mb-2" />
                        <span className="text-xs font-medium">{layout.name}</span>
                        <span className="text-xs text-gray-500 mt-1">{layout.preview}</span>
                      </Button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Enhanced Theme Selector */}
            {isEditing && (
              <div className="mb-6">
                <label className="text-sm font-medium text-gray-700 mb-3 block">Theme</label>
                <div className="grid grid-cols-4 gap-3">
                  {Object.entries(themes).map(([key, theme]) => (
                    <Button
                      key={key}
                      variant={currentSlideData?.theme === key ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => updateSlide('theme', key)}
                      className="flex flex-col items-center py-3 h-auto hover:shadow-md transition-all duration-200"
                    >
                      <div className={`w-6 h-6 rounded ${theme.primary} mb-2`} />
                      <span className="text-xs font-medium capitalize">{key}</span>
                    </Button>
                  ))}
                </div>
              </div>
            )}

            {/* Image Controls for Edit Mode */}
            {isEditing && (currentSlideData?.layout.includes('image') || currentSlideData?.layout === 'image-background') && (
              <div className="mb-6">
                <label className="text-sm font-medium text-gray-700 mb-3 block">Slide Image</label>
                <div className="flex gap-3 items-center">
                  {currentSlideData?.image ? (
                    <>
                      <img
                        src={currentSlideData.image.dataUrl}
                        alt={currentSlideData.image.caption || 'Slide image'}
                        className="w-24 h-16 object-cover rounded shadow border"
                      />
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setShowImageSelectorDialog(true)}
                        className="flex items-center gap-2"
                      >
                        <ImageIcon className="w-4 h-4" />
                        Change Image
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={removeImage}
                        className="flex items-center gap-2"
                      >
                        <Trash2 className="w-4 h-4" />
                        Remove Image
                      </Button>
                    </>
                  ) : (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setShowImageSelectorDialog(true)}
                      className="flex items-center gap-2"
                    >
                      <ImageIcon className="w-4 h-4" />
                      Add Image
                    </Button>
                  )}
                </div>
                {/* Image Style Selector */}
                {currentSlideData?.image && (
                  <Select
                    value={currentSlideData.image.style || 'rounded'}
                    onValueChange={(value) => updateSlide('image', {
                      ...currentSlideData.image,
                      style: value as any
                    })}
                  >
                    <SelectTrigger className="w-32 mt-2">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="rounded">Rounded</SelectItem>
                      <SelectItem value="circle">Circle</SelectItem>
                      <SelectItem value="shadow">Shadow</SelectItem>
                      <SelectItem value="border">Border</SelectItem>
                      <SelectItem value="none">None</SelectItem>
                    </SelectContent>
                  </Select>
                )}
                {/* Image Selector Dialog */}
                <Dialog open={showImageSelectorDialog} onOpenChange={setShowImageSelectorDialog}>
                  <DialogContent className="max-w-3xl">
                    <DialogHeader>
                      <DialogTitle>Select an Image for this Slide</DialogTitle>
                    </DialogHeader>
                    <div className="grid grid-cols-3 gap-4 p-4">
                      {extractedImages && extractedImages.length > 0 ? (
                        extractedImages.map((img: any, idx: number) => (
                          <div key={idx} className="cursor-pointer group border rounded-lg overflow-hidden hover:shadow-lg transition" onClick={() => {
                            updateSlide('image', {
                              dataUrl: img.imageData || img.content,
                              caption: img.metadata?.source || img.fileName || 'Slide Image',
                              placement: 'right',
                              style: 'rounded'
                            });
                            setShowImageSelectorDialog(false);
                          }}>
                            <img
                              src={img.imageData || img.content}
                              alt={img.fileName || 'Extracted image'}
                              className="w-full h-32 object-cover group-hover:opacity-80"
                            />
                            <div className="p-2 text-xs text-gray-600 truncate">{img.fileName || img.metadata?.source || 'Image'}</div>
                          </div>
                        ))
                      ) : (
                        <div className="col-span-3 text-center text-gray-500">No extracted images available.</div>
                      )}
                    </div>
                  </DialogContent>
                </Dialog>
              </div>
            )}

            {/* Chart Controls for Data Layouts */}
            {isEditing && (currentSlideData?.layout.includes('chart') || currentSlideData?.layout === 'dashboard') && (
              <div className="mb-6">
                <label className="text-sm font-medium text-gray-700 mb-3 block">Chart Configuration</label>
                <div className="flex gap-3 items-center">
                  <Select
                    value={currentSlideData.chart?.type || 'bar'}
                    onValueChange={(value) => updateSlide('chart', { 
                      ...currentSlideData.chart, 
                      type: value as any
                    })}
                  >
                    <SelectTrigger className="w-32">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="bar">Bar Chart</SelectItem>
                      <SelectItem value="line">Line Chart</SelectItem>
                      <SelectItem value="pie">Pie Chart</SelectItem>
                      <SelectItem value="donut">Donut Chart</SelectItem>
                      <SelectItem value="area">Area Chart</SelectItem>
                    </SelectContent>
                  </Select>
                  
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      // Generate sample chart data
                      const sampleData = [
                        { name: 'Q1', value: 400 },
                        { name: 'Q2', value: 300 },
                        { name: 'Q3', value: 500 },
                        { name: 'Q4', value: 200 }
                      ];
                      updateSlide('chart', { 
                        ...currentSlideData.chart, 
                        data: sampleData
                      });
                    }}
                    className="flex items-center gap-2"
                  >
                    <BarChart className="w-4 h-4" />
                    Generate Sample Data
                  </Button>
                  
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      // Generate chart data from case study content
                      if (caseStudy) {
                        const chartData = generateChartDataFromContent(caseStudy, 'results', currentSlideData.chart?.type || 'bar');
                        updateSlide('chart', { 
                          ...currentSlideData.chart, 
                          data: chartData
                        });
                      }
                    }}
                    className="flex items-center gap-2"
                  >
                    <Sparkles className="w-4 h-4" />
                    Extract from Content
                  </Button>
                </div>
              </div>
            )}
            
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  onClick={() => setCurrentSlide(Math.max(0, currentSlide - 1))}
                  disabled={currentSlide === 0}
                  className="hover:bg-gray-50"
                >
                  <ChevronLeft className="w-4 h-4" />
                </Button>
                
                <span className="text-sm text-gray-600 font-medium">
                  {currentSlide + 1} of {slides.length}
                </span>
                
                <Button
                  variant="outline"
                  onClick={() => setCurrentSlide(Math.min(slides.length - 1, currentSlide + 1))}
                  disabled={currentSlide === slides.length - 1}
                  className="hover:bg-gray-50"
                >
                  <ChevronRight className="w-4 h-4" />
                </Button>
              </div>

              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  onClick={deleteSlide}
                  disabled={slides.length <= 1}
                  className="hover:bg-red-50 hover:text-red-600 hover:border-red-300"
                >
                  <Trash2 className="w-4 h-4 mr-2" />
                  Delete Slide
                </Button>
                
                <Button onClick={addSlide} className="bg-[#7e55d6] hover:bg-[#6b47c4] text-white">
                  <Plus className="w-4 h-4 mr-2" />
                  Add Slide
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}