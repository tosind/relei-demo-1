import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { MoreHorizontalIcon, TrashIcon, CopyIcon } from 'lucide-react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Slide } from './slide-renderer';

interface SlideThumbnailProps {
  slide: Slide;
  index: number;
  isSelected: boolean;
  onSelect: (index: number) => void;
  onDuplicate: (index: number) => void;
  onDelete: (index: number) => void;
  onEdit: (index: number) => void;
}

export function SlideThumbnail({
  slide,
  index,
  isSelected,
  onSelect,
  onDuplicate,
  onDelete,
  onEdit
}: SlideThumbnailProps) {
  const getLayoutIcon = (layout: string) => {
    switch (layout) {
      case 'hero':
        return '🎯';
      case 'content':
        return '📝';
      case 'image-left':
      case 'image-right':
        return '🖼️';
      case 'two-column':
        return '📊';
      case 'timeline':
        return '📅';
      case 'custom':
        return '⚙️';
      default:
        return '📄';
    }
  };

  const getLayoutName = (layout: string) => {
    switch (layout) {
      case 'hero':
        return 'Hero';
      case 'content':
        return 'Content';
      case 'image-left':
        return 'Image Left';
      case 'image-right':
        return 'Image Right';
      case 'two-column':
        return 'Two Column';
      case 'timeline':
        return 'Timeline';
      case 'custom':
        return 'Custom';
      default:
        return layout.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
    }
  };

  return (
    <Card 
      className={`relative cursor-pointer transition-all duration-200 hover:shadow-md ${
        isSelected 
          ? 'ring-2 ring-blue-500 shadow-lg scale-105' 
          : 'hover:scale-102'
      }`}
      onClick={() => onSelect(index)}
    >
      <CardContent className="p-4">
        {/* Slide Number */}
        <div className="absolute top-2 left-2">
          <Badge variant="secondary" className="text-xs font-mono">
            {index + 1}
          </Badge>
        </div>

        {/* Layout Icon */}
        <div className="absolute top-2 right-2">
          <span className="text-lg" title={getLayoutName(slide.layout)}>
            {getLayoutIcon(slide.layout)}
          </span>
        </div>

        {/* Actions Menu */}
        <div className="absolute top-2 right-8">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button 
                variant="ghost" 
                size="sm" 
                className="h-6 w-6 p-0 opacity-0 group-hover:opacity-100 transition-opacity"
                onClick={(e) => e.stopPropagation()}
              >
                <MoreHorizontalIcon className="h-3 w-3" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => onEdit(index)}>
                Edit
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onDuplicate(index)}>
                <CopyIcon className="mr-2 h-3 w-3" />
                Duplicate
              </DropdownMenuItem>
              <DropdownMenuItem 
                onClick={() => onDelete(index)}
                className="text-red-600"
              >
                <TrashIcon className="mr-2 h-3 w-3" />
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {/* Slide Preview */}
        <div className="mt-6 mb-2">
          <div 
            className="w-full h-24 bg-gray-100 rounded-lg flex items-center justify-center text-gray-500 text-xs overflow-hidden"
            style={{
              background: slide.background.type === 'gradient' ? slide.background.gradient : 
                         slide.background.type === 'solid' ? slide.background.color : 
                         slide.background.type === 'image' ? `url(${slide.background.imageUrl})` : undefined,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
            }}
          >
            {slide.background.type === 'image' && slide.background.imageUrl ? (
              <div className="w-full h-full bg-black bg-opacity-20 flex items-center justify-center">
                <span className="text-white text-xs">Background Image</span>
              </div>
            ) : (
              <div className="text-center">
                <div className="text-lg mb-1">{getLayoutIcon(slide.layout)}</div>
                <div className="text-xs font-medium">{getLayoutName(slide.layout)}</div>
              </div>
            )}
          </div>
        </div>

        {/* Slide Title */}
        <div className="text-sm font-medium text-gray-900 truncate mb-1">
          {slide.title || `Slide ${index + 1}`}
        </div>

        {/* Slide Content Preview */}
        <div className="text-xs text-gray-500 line-clamp-2">
          {slide.content ? 
            slide.content.replace(/\n/g, ' ').substring(0, 60) + (slide.content.length > 60 ? '...' : '') :
            'No content'
          }
        </div>

        {/* Theme Badge */}
        <div className="mt-2">
          <Badge variant="outline" className="text-xs">
            {slide.theme || 'default'}
          </Badge>
        </div>
      </CardContent>
    </Card>
  );
} 