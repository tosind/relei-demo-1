import { useState, useEffect, useCallback, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Sparkles, Loader2, Image as ImageIcon, Plus, X, Eye, RefreshCw, Bold, Italic, Underline, List, ListOrdered, Link, Save, Settings, Download, Type, Heading1, AlignLeft, AlignCenter, AlignRight } from 'lucide-react';
import { apiRequest } from '@/lib/queryClient';
// import { BreadcrumbNav } from './breadcrumb-nav';
import { DndContext, closestCenter, PointerSensor, useSensor, useSensors } from '@dnd-kit/core';
import { arrayMove, SortableContext, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { GripVertical } from 'lucide-react';
import React, { useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

interface StructuredCaseStudyViewProps {
  caseStudyId: number;
}

interface StructuredSection {
  id: string;
  title: string;
  content: string;
  images: Array<{
    id: string;
    content: string;
    source: string;
    visionExtractedText?: string;
  }>;
  isUserEditable: boolean;
  isGenerated: boolean;
}

// Clean Structured View - Matches Screenshot Design
export default function StructuredCaseStudyView({ caseStudyId }: StructuredCaseStudyViewProps) {
  const [sections, setSections] = useState<StructuredSection[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [selectedFont, setSelectedFont] = useState("Inter");
  const [selectedSize, setSelectedSize] = useState("16px");
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved'>('idle');

  // Fetch case study data
  const { data: caseStudy, isLoading } = useQuery({
    queryKey: [`/api/case-studies/${caseStudyId}`],
    enabled: !!caseStudyId
  });

  // Load structured sections from case study content
  useEffect(() => {
    if (caseStudy?.content) {
      try {
        const parsedContent = typeof caseStudy.content === 'string' 
          ? JSON.parse(caseStudy.content) 
          : caseStudy.content;
        
        if (parsedContent.structured_sections) {
          const structuredSections = Object.entries(parsedContent.structured_sections).map(([key, content], index) => ({
            id: key,
            title: key.charAt(0).toUpperCase() + key.slice(1).replace(/([A-Z])/g, ' $1'),
            content: content as string || '',
            images: [],
            isUserEditable: true,
            isGenerated: true
          }));
          setSections(structuredSections);
        }
      } catch (error) {
        console.error('Error parsing case study content:', error);
      }
    }
  }, [caseStudy]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-8 h-8 animate-spin" />
      </div>
    );
  }

  if (!caseStudy) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p>Case study not found</p>
      </div>
    );
  }

  const handleSectionChange = (sectionId: string, content: string) => {
    setSections(prev => prev.map(section => 
      section.id === sectionId ? { ...section, content } : section
    ));
    
    // Auto-save functionality
    setSaveStatus('saving');
    setTimeout(() => {
      setSaveStatus('saved');
      setTimeout(() => setSaveStatus('idle'), 2000);
    }, 1000);
  };

  // Function to render content with images
  const renderContentWithImages = (content: string) => {
    if (!content) return '';
    
    // Split content by markdown image syntax and render images
    const parts = content.split(/!\[([^\]]*)\]\(([^)]+)\)/g);
    const elements: React.ReactNode[] = [];
    
    for (let i = 0; i < parts.length; i += 3) {
      if (parts[i]) {
        elements.push(
          <span key={i} style={{ whiteSpace: 'pre-wrap' }}>
            {parts[i]}
          </span>
        );
      }
      
      if (parts[i + 1] !== undefined && parts[i + 2]) {
        const altText = parts[i + 1];
        const imageUrl = parts[i + 2];
        elements.push(
          <img
            key={i + 1}
            src={imageUrl}
            alt={altText}
            style={{
              maxWidth: '100%',
              height: 'auto',
              margin: '16px 0',
              borderRadius: '8px',
              border: '1px solid #E5E7EB'
            }}
          />
        );
      }
    }
    
    return elements;
  };

  const autoResize = (textarea: HTMLTextAreaElement) => {
    textarea.style.height = 'auto';
    textarea.style.height = textarea.scrollHeight + 'px';
  };

  return (
    <div className="min-h-screen" style={{ background: '#FFFFFF' }}>
      {/* Clean Layout Container */}
      <div style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'flex-start',
        padding: '32px 0px 48px',
        gap: '32px',
        width: '100%',
        minHeight: '100vh',
        background: '#FFFFFF'
      }}>
        {/* Header Section */}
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
            {/* Breadcrumbs */}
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
                <svg style={{
                  width: '20px',
                  height: '20px',
                  color: '#A4A7AE'
                }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                </svg>
              </div>
              
              {/* Chevron */}
              <svg style={{
                width: '16px',
                height: '16px',
                color: '#D5D7DA'
              }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
              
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
              <svg style={{
                width: '16px',
                height: '16px',
                color: '#D5D7DA'
              }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
              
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
                  Structured view • AI organized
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

                {/* Save Status/Button */}
                <Button
                  disabled={saveStatus === 'saving'}
                  style={{
                    display: 'flex',
                    flexDirection: 'row',
                    justifyContent: 'center',
                    alignItems: 'center',
                    padding: '8px 16px',
                    width: '65px',
                    height: '40px',
                    background: saveStatus === 'saved' ? '#10B981' : '#7F56D9',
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
                  {saveStatus === 'saving' && (
                    <div className="w-3 h-3 border border-white border-t-transparent rounded-full animate-spin"></div>
                  )}
                  {saveStatus === 'saved' && "Saved"}
                  {saveStatus === 'idle' && "Save"}
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Main Content - Structured Sections */}
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'flex-start',
          padding: '0px 32px',
          gap: '32px',
          width: '100%',
          flex: '1'
        }}>
          {sections.length === 0 ? (
            <div style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '48px',
              gap: '16px',
              width: '100%',
              textAlign: 'center'
            }}>
              <div style={{
                width: '48px',
                height: '48px',
                background: '#F3F4F6',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                <Sparkles style={{ width: '24px', height: '24px', color: '#9CA3AF' }} />
              </div>
              <h3 style={{
                fontFamily: 'Inter',
                fontWeight: 600,
                fontSize: '18px',
                lineHeight: '28px',
                color: '#111827'
              }}>
                No structured content available
              </h3>
              <p style={{
                fontFamily: 'Inter',
                fontWeight: 400,
                fontSize: '16px',
                lineHeight: '24px',
                color: '#6B7280',
                maxWidth: '400px'
              }}>
                This case study doesn't have structured sections yet. Generate AI-powered structured content to organize your case study.
              </p>
            </div>
          ) : (
            sections.map((section, index) => {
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

                  {/* Section Content */}
                  <div style={{
                    width: '100%',
                    minHeight: '120px',
                    padding: '16px 0px',
                    fontFamily: selectedFont,
                    fontSize: selectedSize,
                    fontStyle: 'normal',
                    fontWeight: 400,
                    lineHeight: '24px',
                    color: '#101928'
                  }}>
                    {section.content ? renderContentWithImages(section.content) : (
                      <span style={{ color: '#9CA3AF', fontStyle: 'italic' }}>
                        No content available for this section
                      </span>
                    )}
                  </div>

                  {/* Images if any */}
                  {section.images.length > 0 && (
                    <div style={{
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '16px',
                      width: '100%'
                    }}>
                      {section.images.map((image) => (
                        <div key={image.id} style={{
                          display: 'flex',
                          justifyContent: 'center',
                          width: '100%'
                        }}>
                          <img 
                            src={image.content} 
                            alt={image.visionExtractedText || 'Section image'}
                            style={{
                              maxWidth: '100%',
                              height: 'auto',
                              borderRadius: '8px',
                              boxShadow: '0px 1px 3px rgba(16, 24, 40, 0.1)'
                            }}
                          />
                        </div>
                      ))}
                    </div>
                  )}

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
            })
          )}
        </div>
      </div>
    </div>
  );
}