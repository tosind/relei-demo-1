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
import { cn } from '@/lib/utils';
import './presentation.css';

// Import modular components
import { themes, applyThemeToDocument, getManusGradients } from './theme-system';
import { SlideRenderer, Slide } from './slide-renderer';
import { SlideThumbnail } from './slide-thumbnail';
import { SlideEditor } from './slide-editor';

interface SlideDeckEditorEnhancedProps {
  caseStudyId: string;
}

export function SlideDeckEditorEnhanced({ caseStudyId }: SlideDeckEditorEnhancedProps) {
  // State management
  const [slides, setSlides] = useState<Slide[]>([]);
  const [selectedSlide, setSelectedSlide] = useState(0);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isPresenting, setIsPresenting] = useState(false);
  const [selectedTheme, setSelectedTheme] = useState('gamma');
  const [isEditing, setIsEditing] = useState(false);
  const [caseStudy, setCaseStudy] = useState<any>(null);
  const [isLoadingCaseStudy, setIsLoadingCaseStudy] = useState(true);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  const [showImageGenerator, setShowImageGenerator] = useState(false);
  const [imagePrompt, setImagePrompt] = useState('');
  const [isGeneratingImage, setIsGeneratingImage] = useState(false);
  const [showSlideEditor, setShowSlideEditor] = useState(false);
  const [editingSlideIndex, setEditingSlideIndex] = useState(-1);

  const { toast } = useToast();
  const [, setLocation] = useLocation();

  const currentTheme = themes[selectedTheme];

  // Apply theme to document
  useEffect(() => {
    applyThemeToDocument(currentTheme);
  }, [selectedTheme, currentTheme]);

  // Load case study data
  const loadCaseStudy = async () => {
    try {
      setIsLoadingCaseStudy(true);
      const response = await fetch(`/api/case-studies/${caseStudyId}`);
      if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
      const caseStudyData = await response.json();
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

  // Generate slides from case study
  const generateSlidesFromCaseStudy = useCallback(async () => {
    console.log('🚀 Generate Slides Button Clicked!');
    setIsGenerating(true);
    try {
      const response = await fetch(`/api/case-studies/${caseStudyId}/generate-slides`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ useAdvanced: true }),
      });

      if (!response.ok) {
        throw new Error(`Failed to generate slides: ${response.statusText}`);
      }

      const result = await response.json();
      console.log('✅ Advanced slide generation result:', result);

      // Convert backend slides to frontend format
      const backendSlides = result.slides || [];
      const convertedSlides: Slide[] = backendSlides.map((slide: any, index: number) => ({
        id: slide.id || `slide-${index + 1}`,
        title: slide.title || `Slide ${index + 1}`,
        content: Array.isArray(slide.content) ? slide.content.join('\n') : slide.content || '',
        layout: slide.layout || 'content',
        theme: selectedTheme,
        background: { type: 'solid', color: '#ffffff' },
        image: slide.image ? {
          url: slide.image.dataUrl || slide.image.url,
          caption: slide.image.caption,
          placement: slide.image.placement || 'right'
        } : undefined,
        animations: slide.animations || ['fade'],
        customHtml: '',
        customCss: '',
        generatedImages: []
      }));

      setSlides(convertedSlides);
      setSelectedSlide(0);
      
      toast({
        title: "Advanced Slides Generated!",
        description: `Successfully created ${convertedSlides.length} professional slides using AI analysis.`,
      });
    } catch (error) {
      console.error('❌ Failed to generate slides:', error);
      toast({
        title: "Generation Failed",
        description: error instanceof Error ? error.message : "Failed to generate slides. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsGenerating(false);
    }
  }, [caseStudyId, selectedTheme, toast]);

  // Slide management functions
  const addSlide = () => {
    const newSlide: Slide = {
      id: `slide-${Date.now()}`,
      title: `New Slide ${slides.length + 1}`,
      content: '',
      layout: 'content',
      theme: selectedTheme,
      background: { type: 'solid', color: '#ffffff' },
      animations: ['fade'],
      customHtml: '',
      customCss: '',
      generatedImages: []
    };
    setSlides(prev => [...prev, newSlide]);
    setSelectedSlide(slides.length);
  };

  const duplicateSlide = (index: number) => {
    const slideToDuplicate = slides[index];
    const duplicatedSlide: Slide = {
      ...slideToDuplicate,
      id: `slide-${Date.now()}`,
      title: `${slideToDuplicate.title} (Copy)`,
    };
    setSlides(prev => [...prev.slice(0, index + 1), duplicatedSlide, ...prev.slice(index + 1)]);
    setSelectedSlide(index + 1);
  };

  const deleteSlide = (index: number) => {
    if (slides.length <= 1) {
      toast({
        title: "Cannot Delete",
        description: "At least one slide is required.",
        variant: "destructive",
      });
      return;
    }
    
    setSlides(prev => prev.filter((_, i) => i !== index));
    if (selectedSlide >= index && selectedSlide > 0) {
      setSelectedSlide(selectedSlide - 1);
    }
  };

  const updateSlide = (index: number, updates: Partial<Slide>) => {
    setSlides(prev => prev.map((slide, i) => 
      i === index ? { ...slide, ...updates } : slide
    ));
  };

  const handleSlideEdit = (index: number) => {
    setEditingSlideIndex(index);
    setShowSlideEditor(true);
  };

  const handleSlideSave = (updatedSlide: Slide) => {
    if (editingSlideIndex >= 0) {
      updateSlide(editingSlideIndex, updatedSlide);
    }
    setShowSlideEditor(false);
    setEditingSlideIndex(-1);
  };

  // Save slides
  const handleSave = async () => {
    if (!caseStudy?.id) return;
    
    setSaveStatus('saving');
    try {
      const response = await fetch(`/api/case-studies/${caseStudy.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          content: { slides }
        })
      });

      if (response.ok) {
        setSaveStatus('saved');
        toast({
          title: "Saved",
          description: "Your slides have been saved successfully.",
        });
      } else {
        throw new Error('Failed to save slides');
      }
    } catch (error) {
      console.error('Failed to save slides:', error);
      setSaveStatus('error');
      toast({
        title: "Save Failed",
        description: "Failed to save slides. Please try again.",
        variant: "destructive",
      });
    }
  };

  // Presentation controls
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

  // Navigation
  const navigateToHome = () => setLocation('/');
  const navigateToCaseStudies = () => setLocation('/case-studies');
  const navigateToCaseStudy = () => setLocation(`/case-studies/${caseStudyId}`);

  // Generate AI image
  const generateAIImage = async (prompt: string, slideIndex: number) => {
    if (!prompt.trim()) return;
    
    setIsGeneratingImage(true);
    try {
      const response = await fetch('/api/generate-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt })
      });

      if (!response.ok) {
        throw new Error('Failed to generate image');
      }

      const result = await response.json();
      
      // Update slide with generated image
      updateSlide(slideIndex, {
        image: {
          url: result.imageUrl,
          caption: prompt,
          placement: 'right'
        },
        generatedImages: [
          ...(slides[slideIndex]?.generatedImages || []),
          { url: result.imageUrl, prompt, timestamp: Date.now() }
        ]
      });

      toast({
        title: "Image Generated",
        description: "AI image has been generated and added to your slide.",
      });
    } catch (error) {
      console.error('Failed to generate image:', error);
      toast({
        title: "Generation Failed",
        description: "Failed to generate image. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsGeneratingImage(false);
      setShowImageGenerator(false);
      setImagePrompt('');
    }
  };

  // Loading state
  if (isLoadingCaseStudy) {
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

  // Error state
  if (!caseStudy) {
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

  return (
    <div className="w-full min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Navigation */}
            <div className="flex items-center space-x-4">
              <Button variant="ghost" size="sm" onClick={navigateToHome}>
                <HomeIcon className="w-4 h-4 mr-2" />
                Home
              </Button>
              <Button variant="ghost" size="sm" onClick={navigateToCaseStudies}>
                Case Studies
              </Button>
              <Button variant="ghost" size="sm" onClick={navigateToCaseStudy}>
                {caseStudy.title}
              </Button>
            </div>

            {/* Actions */}
            <div className="flex items-center space-x-2">
              <Button variant="outline" size="sm" onClick={handleSave} disabled={saveStatus === 'saving'}>
                <Save className="w-4 h-4 mr-2" />
                {saveStatus === 'saving' ? 'Saving...' : 'Save'}
              </Button>
              <Button variant="outline" size="sm" onClick={startPresentation}>
                <Play className="w-4 h-4 mr-2" />
                Present
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Sidebar */}
          <div className="lg:col-span-1">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span>Slides</span>
                  <Button size="sm" onClick={addSlide}>
                    <PlusIcon className="w-4 h-4" />
                  </Button>
                </CardTitle>
              </CardHeader>
              <CardContent>
                {slides.length === 0 ? (
                  <div className="text-center py-8">
                    <Sparkles className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No slides yet</h3>
                    <p className="text-gray-600 mb-4">Generate slides from your case study to get started</p>
                    <UntitledButton color="primary" size="sm" onClick={generateSlidesFromCaseStudy} disabled={isGenerating}>
                      {isGenerating ? 'Generating...' : 'Generate Slides'}
                    </UntitledButton>
                  </div>
                ) : (
                  <ScrollArea className="h-96">
                    <div className="space-y-3">
                      {slides.map((slide, index) => (
                        <SlideThumbnail
                          key={slide.id}
                          slide={slide}
                          index={index}
                          isSelected={selectedSlide === index}
                          onSelect={setSelectedSlide}
                          onDuplicate={duplicateSlide}
                          onDelete={deleteSlide}
                          onEdit={handleSlideEdit}
                        />
                      ))}
                    </div>
                  </ScrollArea>
                )}
              </CardContent>
            </Card>

            {/* Theme Selector */}
            <Card className="mt-6">
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Palette className="w-4 h-4 mr-2" />
                  Theme
                </CardTitle>
              </CardHeader>
              <CardContent>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="outline" className="w-full justify-between">
                      {currentTheme.name}
                      <ChevronDown className="w-4 h-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent className="w-56">
                    {Object.entries(themes).map(([key, theme]) => (
                      <DropdownMenuItem key={key} onClick={() => setSelectedTheme(key)}>
                        <div>
                          <div className="font-medium">{theme.name}</div>
                          <div className="text-xs text-gray-500">{theme.description}</div>
                        </div>
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuContent>
                </DropdownMenu>
              </CardContent>
            </Card>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3">
            {slides.length === 0 ? (
              <Card className="h-96 flex items-center justify-center">
                <div className="text-center">
                  <Sparkles className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No slides yet</h3>
                  <p className="text-gray-600 mb-6">Generate slides from your case study to get started</p>
                  <UntitledButton color="primary" size="md" onClick={generateSlidesFromCaseStudy} disabled={isGenerating}>
                    {isGenerating ? 'Generating...' : 'Generate Slides'}
                  </UntitledButton>
                </div>
              </Card>
            ) : (
              <div className="space-y-6">
                {/* Slide Navigation */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Button variant="outline" size="sm" onClick={previousSlide} disabled={selectedSlide === 0}>
                      <ChevronLeft className="w-4 h-4" />
                    </Button>
                    <span className="text-sm text-gray-600">
                      {selectedSlide + 1} of {slides.length}
                    </span>
                    <Button variant="outline" size="sm" onClick={nextSlide} disabled={selectedSlide === slides.length - 1}>
                      <ChevronRight className="w-4 h-4" />
                    </Button>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <Button variant="outline" size="sm" onClick={() => handleSlideEdit(selectedSlide)}>
                      <Edit3 className="w-4 h-4 mr-2" />
                      Edit
                    </Button>
                    <Button variant="outline" size="sm" onClick={() => setShowImageGenerator(true)}>
                      <ImageIcon className="w-4 h-4 mr-2" />
                      Generate Image
                    </Button>
                  </div>
                </div>

                {/* Current Slide */}
                <SlideRenderer
                  slide={slides[selectedSlide]}
                  theme={currentTheme}
                  onEdit={() => handleSlideEdit(selectedSlide)}
                  onDuplicate={() => duplicateSlide(selectedSlide)}
                  onRegenerate={() => {
                    // Regenerate slide content logic here
                    toast({
                      title: "Regeneration",
                      description: "Slide content regeneration feature coming soon.",
                    });
                  }}
                  onDelete={() => deleteSlide(selectedSlide)}
                  isGenerating={isGenerating}
                />
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Slide Editor Modal */}
      {editingSlideIndex >= 0 && slides[editingSlideIndex] && (
        <SlideEditor
          slide={slides[editingSlideIndex]}
          isOpen={showSlideEditor}
          onClose={() => {
            setShowSlideEditor(false);
            setEditingSlideIndex(-1);
          }}
          onSave={handleSlideSave}
        />
      )}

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
    </div>
  );
} 