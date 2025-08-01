import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { 
  Search, 
  Grid, 
  Layout, 
  Image, 
  BarChart3, 
  Settings,
  Eye,
  Smartphone,
  Tablet,
  Monitor,
  Check,
  Star,
  Zap
} from 'lucide-react';
import { layoutEngine, LayoutConfig } from '@/lib/layout-engine';
import { Slide } from './slide-deck-editor';

interface LayoutSelectorProps {
  currentSlide: Slide;
  onLayoutChange: (layoutId: string) => void;
  onClose?: () => void;
  className?: string;
}

export function LayoutSelector({
  currentSlide,
  onLayoutChange,
  onClose,
  className = ''
}: LayoutSelectorProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [previewMode, setPreviewMode] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const [suggestedLayouts, setSuggestedLayouts] = useState<LayoutConfig[]>([]);

  const allLayouts = layoutEngine.getAllLayouts();
  const categories = ['all', 'text', 'text-image', 'data', 'media', 'interactive'];

  useEffect(() => {
    // Generate layout suggestions based on current slide content
    const suggestions = layoutEngine.suggestLayout(
      currentSlide.content,
      !!currentSlide.image?.dataUrl,
      !!currentSlide.chart?.data
    );
    setSuggestedLayouts(suggestions.slice(0, 6)); // Top 6 suggestions
  }, [currentSlide]);

  const filteredLayouts = allLayouts.filter(layout => {
    const matchesSearch = layout.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         layout.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || layout.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'text': return <Layout className="w-4 h-4" />;
      case 'text-image': return <Image className="w-4 h-4" />;
      case 'data': return <BarChart3 className="w-4 h-4" />;
      case 'media': return <Image className="w-4 h-4" />;
      case 'interactive': return <Zap className="w-4 h-4" />;
      default: return <Grid className="w-4 h-4" />;
    }
  };

  const getCategoryName = (category: string) => {
    switch (category) {
      case 'text': return 'Text';
      case 'text-image': return 'Text & Image';
      case 'data': return 'Data & Charts';
      case 'media': return 'Media';
      case 'interactive': return 'Interactive';
      default: return 'All';
    }
  };

  const getPreviewSize = () => {
    switch (previewMode) {
      case 'mobile': return 'w-16 h-24';
      case 'tablet': return 'w-20 h-28';
      case 'desktop': return 'w-24 h-32';
      default: return 'w-24 h-32';
    }
  };

  const validateLayout = (layout: LayoutConfig) => {
    const validation = layoutEngine.validateLayout({
      ...currentSlide,
      layout: layout.id
    });
    return validation;
  };

  const renderLayoutCard = (layout: LayoutConfig, isSuggested: boolean = false) => {
    const validation = validateLayout(layout);
    const isCurrentLayout = currentSlide.layout === layout.id;
    const previewSize = getPreviewSize();

    return (
      <Card 
        key={layout.id}
        className={`cursor-pointer transition-all duration-200 hover:shadow-lg ${
          isCurrentLayout ? 'ring-2 ring-blue-500 bg-blue-50' : 'hover:bg-gray-50'
        } ${!validation.isValid ? 'opacity-60' : ''}`}
        onClick={() => {
          if (validation.isValid) {
            onLayoutChange(layout.id);
          }
        }}
      >
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              {getCategoryIcon(layout.category)}
              <CardTitle className="text-sm font-medium">{layout.name}</CardTitle>
              {isSuggested && <Star className="w-3 h-3 text-yellow-500" />}
            </div>
            {isCurrentLayout && <Check className="w-4 h-4 text-blue-500" />}
          </div>
        </CardHeader>
        
        <CardContent className="pt-0">
          <div className="space-y-3">
            {/* Layout Preview */}
            <div className="flex justify-center">
              <div className={`${previewSize} bg-gradient-to-br from-gray-100 to-gray-200 rounded-lg border-2 border-gray-300 flex items-center justify-center text-xs font-mono`}>
                {layout.preview}
              </div>
            </div>
            
            {/* Description */}
            <p className="text-xs text-gray-600 leading-relaxed">
              {layout.description}
            </p>
            
            {/* Tags */}
            <div className="flex flex-wrap gap-1">
              <Badge variant="secondary" className="text-xs">
                {layout.contentTypes.join(', ')}
              </Badge>
              {layout.responsive && (
                <Badge variant="outline" className="text-xs">
                  Responsive
                </Badge>
              )}
            </div>
            
            {/* Validation Errors */}
            {!validation.isValid && (
              <div className="text-xs text-red-600 space-y-1">
                {validation.errors.map((error, index) => (
                  <div key={index} className="flex items-center gap-1">
                    <div className="w-1 h-1 bg-red-600 rounded-full" />
                    {error}
                  </div>
                ))}
              </div>
            )}
            
            {/* Constraints */}
            <div className="text-xs text-gray-500 space-y-1">
              <div>Content: {layout.constraints.minContentItems}-{layout.constraints.maxContentItems} items</div>
              {layout.constraints.requiresImage && <div>Requires image</div>}
              {layout.constraints.requiresChart && <div>Requires chart</div>}
            </div>
          </div>
        </CardContent>
      </Card>
    );
  };

  return (
    <div className={`layout-selector bg-white border border-gray-200 rounded-lg shadow-lg ${className}`}>
      <div className="p-4 border-b border-gray-200">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold">Choose Layout</h3>
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setPreviewMode('mobile')}
              className={previewMode === 'mobile' ? 'bg-blue-100 text-blue-600' : ''}
            >
              <Smartphone className="w-4 h-4" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setPreviewMode('tablet')}
              className={previewMode === 'tablet' ? 'bg-blue-100 text-blue-600' : ''}
            >
              <Tablet className="w-4 h-4" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setPreviewMode('desktop')}
              className={previewMode === 'desktop' ? 'bg-blue-100 text-blue-600' : ''}
            >
              <Monitor className="w-4 h-4" />
            </Button>
            {onClose && (
              <Button variant="ghost" size="sm" onClick={onClose}>
                ×
              </Button>
            )}
          </div>
        </div>
        
        {/* Search */}
        <div className="relative mb-4">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
          <Input
            placeholder="Search layouts..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
        
        {/* Category Tabs */}
        <Tabs value={selectedCategory} onValueChange={setSelectedCategory}>
          <TabsList className="grid w-full grid-cols-6">
            {categories.map(category => (
              <TabsTrigger key={category} value={category} className="text-xs">
                {getCategoryName(category)}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
      </div>
      
      <ScrollArea className="h-96">
        <div className="p-4">
          <Tabs value={selectedCategory} onValueChange={setSelectedCategory}>
            {categories.map(category => (
              <TabsContent key={category} value={category} className="mt-0">
                {/* Suggested Layouts */}
                {category === 'all' && suggestedLayouts.length > 0 && (
                  <div className="mb-6">
                    <div className="flex items-center gap-2 mb-3">
                      <Star className="w-4 h-4 text-yellow-500" />
                      <h4 className="font-medium text-sm">Suggested for your content</h4>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      {suggestedLayouts.map(layout => renderLayoutCard(layout, true))}
                    </div>
                  </div>
                )}
                
                {/* All Layouts */}
                <div className="grid grid-cols-2 gap-3">
                  {filteredLayouts.map(layout => renderLayoutCard(layout))}
                </div>
                
                {filteredLayouts.length === 0 && (
                  <div className="text-center py-8 text-gray-500">
                    <Layout className="w-12 h-12 mx-auto mb-2 opacity-50" />
                    <p>No layouts found matching your criteria</p>
                  </div>
                )}
              </TabsContent>
            ))}
          </Tabs>
        </div>
      </ScrollArea>
      
      {/* Footer */}
      <div className="p-4 border-t border-gray-200 bg-gray-50">
        <div className="flex items-center justify-between text-xs text-gray-600">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1">
              <Check className="w-3 h-3" />
              Current layout
            </div>
            <div className="flex items-center gap-1">
              <Star className="w-3 h-3 text-yellow-500" />
              Suggested
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Eye className="w-3 h-3" />
            {previewMode} preview
          </div>
        </div>
      </div>
    </div>
  );
} 