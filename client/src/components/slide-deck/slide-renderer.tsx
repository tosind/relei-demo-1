import React, { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { ChevronDownIcon, Edit3, CopyIcon, TrashIcon, Sparkles } from 'lucide-react';
import { themes, ThemeProperties } from './theme-system';

export interface Slide {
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

interface SlideRendererProps {
  slide: Slide;
  theme: ThemeProperties;
  onEdit?: () => void;
  onDuplicate?: () => void;
  onRegenerate?: () => void;
  onDelete?: () => void;
  isGenerating?: boolean;
}

// Image component with proper error handling
const SlideImage = ({ url, alt, className, style }: { url: string; alt: string; className?: string; style?: React.CSSProperties }) => {
  const [imageError, setImageError] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);

  console.log('🖼️ SlideImage rendering:', { url: url?.substring(0, 50) + '...', alt, hasError: imageError, loaded: imageLoaded });

  if (!url || imageError) {
    return (
      <div 
        className={`${className} bg-gray-200 flex items-center justify-center text-gray-500`}
        style={style}
      >
        <span className="text-sm">Image not available</span>
      </div>
    );
  }

  return (
    <img
      src={url}
      alt={alt}
      className={className}
      style={style}
      onLoad={() => {
        setImageLoaded(true);
        console.log('✅ Image loaded successfully:', url?.substring(0, 50) + '...');
      }}
      onError={(e) => {
        console.error('❌ Image failed to load:', url?.substring(0, 50) + '...', e);
        setImageError(true);
      }}
    />
  );
};

export function SlideRenderer({ 
  slide, 
  theme, 
  onEdit, 
  onDuplicate, 
  onRegenerate, 
  onDelete, 
  isGenerating = false 
}: SlideRendererProps) {
  const colors = theme.colors.light;

  const renderSlideContent = () => {
    if (slide.layout === 'custom' && slide.customHtml) {
      return (
        <div 
          dangerouslySetInnerHTML={{ __html: slide.customHtml }}
          style={{ 
            width: '100%', 
            height: '100%',
            ...(slide.customCss && { style: slide.customCss })
          }}
        />
      );
    }

    switch (slide.layout) {
      case 'hero':
        return (
          <>
            <div className="flex flex-col gap-4 relative z-10">
              <p className="text-[#7e55d6] text-2xl font-semibold drop-shadow-lg">Case Study</p>
              <h2 className="text-6xl font-bold text-white drop-shadow-lg">{slide.title}</h2>
              <p className="mt-8 text-lg font-medium text-white drop-shadow-lg">Professional Presentation</p>
            </div>
            {slide.image && slide.image.placement !== 'background' && (
              <div className="relative h-[500px] w-[400px] z-10">
                <SlideImage
                  url={slide.image.url}
                  alt={slide.image.caption}
                  className="h-full w-full object-cover drop-shadow-xl rounded-lg"
                  style={{ 
                    objectFit: 'cover',
                    objectPosition: 'center'
                  }}
                />
              </div>
            )}
          </>
        );

      case 'content':
        return (
          <div className="w-full">
            <h2 className="text-4xl font-bold text-gray-800 mb-8">{slide.title}</h2>
            <p className="text-xl text-gray-700 leading-relaxed whitespace-pre-line">
              {slide.content}
            </p>
          </div>
        );

      case 'image-left':
        return (
          <div className="w-full flex items-center gap-8">
            {slide.image && (
              <div className="flex-shrink-0 w-1/2 h-full flex items-center justify-center">
                <SlideImage
                  url={slide.image.url}
                  alt={slide.image.caption}
                  className="h-full w-full object-cover rounded-lg shadow-lg"
                  style={{ 
                    height: '100%', 
                    width: '100%',
                    objectFit: 'cover',
                    objectPosition: 'center'
                  }}
                />
              </div>
            )}
            <div className="flex-1">
              <h2 className="text-3xl font-bold text-gray-800 mb-6">{slide.title}</h2>
              <p className="text-lg text-gray-700 leading-relaxed whitespace-pre-line">
                {slide.content}
              </p>
            </div>
          </div>
        );

      case 'image-right':
        return (
          <div className="w-full flex items-center gap-8">
            <div className="flex-1">
              <h2 className="text-3xl font-bold text-gray-800 mb-6">{slide.title}</h2>
              <p className="text-lg text-gray-700 leading-relaxed whitespace-pre-line">
                {slide.content}
              </p>
            </div>
            {slide.image && (
              <div className="flex-shrink-0 w-1/2 h-full flex items-center justify-center">
                <SlideImage
                  url={slide.image.url}
                  alt={slide.image.caption}
                  className="h-full w-full object-cover rounded-lg shadow-lg"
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
        );

      case 'two-column':
        return (
          <div className="w-full">
            <h2 className="text-3xl font-bold text-gray-800 mb-8 text-center">{slide.title}</h2>
            <div className="grid grid-cols-2 gap-8">
              <div className="text-lg text-gray-700 leading-relaxed">
                {slide.content.split('\n').slice(0, Math.ceil(slide.content.split('\n').length / 2)).join('\n')}
              </div>
              <div className="text-lg text-gray-700 leading-relaxed">
                {slide.content.split('\n').slice(Math.ceil(slide.content.split('\n').length / 2)).join('\n')}
              </div>
            </div>
          </div>
        );

      case 'timeline':
        return (
          <div className="w-full">
            <h2 className="text-3xl font-bold text-gray-800 mb-8 text-center">{slide.title}</h2>
            <div className="space-y-6">
              {slide.content.split('\n').filter(line => line.trim()).map((item, index) => (
                <div key={index} className="flex items-start gap-4">
                  <div className="flex-shrink-0 w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center text-white font-bold">
                    {index + 1}
                  </div>
                  <div className="flex-1 pt-1">
                    <p className="text-lg text-gray-700">{item}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        );

      default:
        return (
          <div className="w-full">
            <h2 className="text-3xl font-bold text-gray-800 mb-6">{slide.title}</h2>
            <p className="text-lg text-gray-700 leading-relaxed whitespace-pre-line">
              {slide.content}
            </p>
          </div>
        );
    }
  };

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
            <DropdownMenuItem onClick={onEdit}>
              <Edit3 className="mr-2 h-4 w-4" />
              Edit
            </DropdownMenuItem>
            <DropdownMenuItem onClick={onDuplicate}>
              <CopyIcon className="mr-2 h-4 w-4" />
              Duplicate
            </DropdownMenuItem>
            <DropdownMenuItem 
              onClick={onRegenerate}
              disabled={isGenerating}
            >
              <Sparkles className="mr-2 h-4 w-4" />
              {isGenerating ? 'Regenerating...' : 'Regenerate Content'}
            </DropdownMenuItem>
            <DropdownMenuItem 
              onClick={onDelete}
              className="text-red-600"
            >
              <TrashIcon className="mr-2 h-4 w-4" />
              Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Slide Content */}
        <div 
          className="flex h-full items-center justify-between p-16"
          style={{
            backgroundColor: slide.background.type === 'solid' ? slide.background.color : 'transparent',
            background: slide.background.type === 'gradient' ? slide.background.gradient : undefined,
            backgroundImage: slide.background.type === 'image' ? `url(${slide.background.imageUrl})` : undefined,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
          }}
        >
          {renderSlideContent()}
        </div>
      </Card>
    </div>
  );
} 