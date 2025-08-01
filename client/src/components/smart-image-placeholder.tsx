"use client";

import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Image, 
  Sparkles, 
  Download, 
  RefreshCw, 
  Copy,
  Wand2,
  Palette,
  Layout,
  Type,
  Settings
} from 'lucide-react';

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
  const allowedTags = ['p', 'div', 'span', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'br', 'hr', 'ul', 'ol', 'li', 'strong', 'b', 'em', 'i', 'u', 's', 'blockquote', 'pre', 'code', 'img', 'a', 'table', 'thead', 'tbody', 'tr', 'td', 'th', 'svg', 'rect', 'circle', 'path', 'text', 'g'];
  const allowedAttributes = ['href', 'src', 'alt', 'title', 'class', 'style', 'id', 'target', 'width', 'height', 'fill', 'stroke', 'd', 'cx', 'cy', 'r', 'x', 'y'];
  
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

interface PlaceholderOptions {
  width: number;
  height: number;
  style: 'modern' | 'minimal' | 'corporate' | 'creative' | 'tech';
  colorScheme: 'blue' | 'green' | 'purple' | 'orange' | 'gray' | 'custom';
  contentType: 'business' | 'tech' | 'medical' | 'education' | 'marketing' | 'abstract';
  includeText: boolean;
  textContent?: string;
  format: 'svg' | 'png' | 'dataurl';
}

interface SmartImagePlaceholderProps {
  onImageGenerated?: (imageData: string) => void;
  contextContent?: string;
  sectionType?: string;
  isOpen?: boolean;
  onClose?: () => void;
}

const PLACEHOLDER_STYLES = {
  modern: {
    name: 'Modern',
    description: 'Clean lines, gradients, contemporary feel',
    colors: ['#3B82F6', '#8B5CF6', '#06B6D4']
  },
  minimal: {
    name: 'Minimal',
    description: 'Simple, clean, focus on essentials',
    colors: ['#6B7280', '#374151', '#F3F4F6']
  },
  corporate: {
    name: 'Corporate',
    description: 'Professional, business-oriented',
    colors: ['#1F2937', '#374151', '#60A5FA']
  },
  creative: {
    name: 'Creative',
    description: 'Vibrant, artistic, expressive',
    colors: ['#F59E0B', '#EF4444', '#8B5CF6']
  },
  tech: {
    name: 'Tech',
    description: 'Futuristic, digital, high-tech',
    colors: ['#10B981', '#3B82F6', '#1F2937']
  }
};

const COLOR_SCHEMES = {
  blue: ['#3B82F6', '#1D4ED8', '#60A5FA'],
  green: ['#10B981', '#059669', '#34D399'],
  purple: ['#8B5CF6', '#7C3AED', '#A78BFA'],
  orange: ['#F59E0B', '#D97706', '#FBBF24'],
  gray: ['#6B7280', '#374151', '#9CA3AF'],
  custom: ['#3B82F6', '#8B5CF6', '#10B981']
};

export function SmartImagePlaceholder({ 
  onImageGenerated, 
  contextContent, 
  sectionType,
  isOpen,
  onClose 
}: SmartImagePlaceholderProps) {
  const [options, setOptions] = useState<PlaceholderOptions>({
    width: 800,
    height: 400,
    style: 'modern',
    colorScheme: 'blue',
    contentType: 'business',
    includeText: true,
    textContent: '',
    format: 'svg'
  });

  const [generatedImage, setGeneratedImage] = useState<string>('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [suggestions, setSuggestions] = useState<string[]>([]);

  // Analyze context and provide smart suggestions
  useEffect(() => {
    if (contextContent || sectionType) {
      generateSuggestions();
    }
  }, [contextContent, sectionType]);

  const generateSuggestions = async () => {
    try {
      const context = contextContent || '';
      const section = sectionType || 'general';
      
      // Analyze content and generate contextual suggestions
      const suggestions = analyzeContentForSuggestions(context, section);
      setSuggestions(suggestions);
      
      // Auto-populate text content based on context
      if (!options.textContent && suggestions.length > 0) {
        setOptions(prev => ({
          ...prev,
          textContent: suggestions[0]
        }));
      }
    } catch (error) {
      console.error('Error generating suggestions:', error);
    }
  };

  const analyzeContentForSuggestions = (content: string, section: string): string[] => {
    const suggestions: string[] = [];
    
    // Section-based suggestions
    switch (section.toLowerCase()) {
      case 'problem':
      case 'challenge':
        suggestions.push('Challenge Overview', 'Problem Statement', 'Key Issues');
        break;
      case 'solution':
      case 'approach':
        suggestions.push('Our Solution', 'Strategic Approach', 'Implementation Plan');
        break;
      case 'results':
      case 'impact':
        suggestions.push('Results Achieved', 'Impact Metrics', 'Success Story');
        break;
      default:
        suggestions.push('Key Insights', 'Overview', 'Summary');
    }
    
    // Content-based analysis
    if (content.toLowerCase().includes('revenue')) {
      suggestions.push('Revenue Growth', 'Financial Impact');
    }
    if (content.toLowerCase().includes('customer')) {
      suggestions.push('Customer Success', 'User Experience');
    }
    if (content.toLowerCase().includes('technology')) {
      suggestions.push('Tech Innovation', 'Digital Solution');
    }
    if (content.toLowerCase().includes('team')) {
      suggestions.push('Team Collaboration', 'Workforce');
    }
    
    return suggestions.slice(0, 5);
  };

  const generatePlaceholder = async () => {
    setIsGenerating(true);
    
    try {
      // Generate SVG placeholder based on options
      const svg = createSmartSVGPlaceholder(options);
      
      if (options.format === 'svg') {
        setGeneratedImage(svg);
        onImageGenerated?.(svg);
      } else if (options.format === 'dataurl') {
        const dataUrl = `data:image/svg+xml;base64,${btoa(svg)}`;
        setGeneratedImage(dataUrl);
        onImageGenerated?.(dataUrl);
      } else {
        // Convert to PNG (would need canvas conversion in real implementation)
        const dataUrl = `data:image/svg+xml;base64,${btoa(svg)}`;
        setGeneratedImage(dataUrl);
        onImageGenerated?.(dataUrl);
      }
    } catch (error) {
      console.error('Error generating placeholder:', error);
    } finally {
      setIsGenerating(false);
    }
  };

  const createSmartSVGPlaceholder = (opts: PlaceholderOptions): string => {
    const colors = COLOR_SCHEMES[opts.colorScheme];
    const style = PLACEHOLDER_STYLES[opts.style];
    
    // Create gradient and pattern definitions
    const gradientId = `gradient-${Date.now()}`;
    const patternId = `pattern-${Date.now()}`;
    
    let backgroundElement = '';
    let decorativeElements = '';
    let textElement = '';
    
    // Generate background based on style
    switch (opts.style) {
      case 'modern':
        backgroundElement = `
          <defs>
            <linearGradient id="${gradientId}" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" style="stop-color:${colors[0]};stop-opacity:0.8" />
              <stop offset="50%" style="stop-color:${colors[1]};stop-opacity:0.6" />
              <stop offset="100%" style="stop-color:${colors[2]};stop-opacity:0.8" />
            </linearGradient>
          </defs>
          <rect width="100%" height="100%" fill="url(#${gradientId})" />
        `;
        decorativeElements = `
          <circle cx="${opts.width * 0.8}" cy="${opts.height * 0.2}" r="60" fill="${colors[0]}" opacity="0.3" />
          <circle cx="${opts.width * 0.2}" cy="${opts.height * 0.8}" r="40" fill="${colors[2]}" opacity="0.4" />
        `;
        break;
        
      case 'minimal':
        backgroundElement = `<rect width="100%" height="100%" fill="${colors[2]}" />`;
        decorativeElements = `
          <rect x="${opts.width * 0.1}" y="${opts.height * 0.1}" 
                width="${opts.width * 0.8}" height="2" fill="${colors[0]}" />
          <rect x="${opts.width * 0.1}" y="${opts.height * 0.9}" 
                width="${opts.width * 0.8}" height="2" fill="${colors[0]}" />
        `;
        break;
        
      case 'corporate':
        backgroundElement = `<rect width="100%" height="100%" fill="${colors[0]}" />`;
        decorativeElements = `
          <rect x="0" y="0" width="100%" height="4" fill="${colors[2]}" />
          <rect x="0" y="${opts.height - 4}" width="100%" height="4" fill="${colors[2]}" />
        `;
        break;
        
      case 'creative':
        backgroundElement = `
          <defs>
            <radialGradient id="${gradientId}">
              <stop offset="0%" style="stop-color:${colors[0]};stop-opacity:0.8" />
              <stop offset="70%" style="stop-color:${colors[1]};stop-opacity:0.6" />
              <stop offset="100%" style="stop-color:${colors[2]};stop-opacity:0.9" />
            </radialGradient>
          </defs>
          <rect width="100%" height="100%" fill="url(#${gradientId})" />
        `;
        decorativeElements = `
          <polygon points="${opts.width*0.1},${opts.height*0.9} ${opts.width*0.3},${opts.height*0.7} ${opts.width*0.2},${opts.height*0.5}" 
                   fill="${colors[0]}" opacity="0.4" />
          <polygon points="${opts.width*0.7},${opts.height*0.3} ${opts.width*0.9},${opts.height*0.1} ${opts.width*0.8},${opts.height*0.4}" 
                   fill="${colors[2]}" opacity="0.5" />
        `;
        break;
        
      case 'tech':
        backgroundElement = `<rect width="100%" height="100%" fill="${colors[2]}" />`;
        decorativeElements = `
          <defs>
            <pattern id="${patternId}" x="0" y="0" width="20" height="20" patternUnits="userSpaceOnUse">
              <rect width="20" height="20" fill="transparent"/>
              <rect width="1" height="1" fill="${colors[0]}" opacity="0.3"/>
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#${patternId})" />
          <rect x="${opts.width*0.05}" y="${opts.height*0.05}" width="3" height="${opts.height*0.9}" fill="${colors[0]}" opacity="0.6" />
          <rect x="${opts.width*0.95}" y="${opts.height*0.05}" width="3" height="${opts.height*0.9}" fill="${colors[0]}" opacity="0.6" />
        `;
        break;
    }
    
    // Add text if requested
    if (opts.includeText && opts.textContent) {
      const textColor = opts.style === 'minimal' || opts.style === 'corporate' ? colors[0] : '#FFFFFF';
      const fontSize = Math.min(opts.width / 15, opts.height / 8, 32);
      
      textElement = `
        <text x="50%" y="50%" 
              text-anchor="middle" 
              dominant-baseline="middle"
              fill="${textColor}" 
              font-family="Arial, sans-serif" 
              font-size="${fontSize}"
              font-weight="600"
              opacity="0.9">
          ${opts.textContent}
        </text>
      `;
    }
    
    return `
      <svg width="${opts.width}" height="${opts.height}" xmlns="http://www.w3.org/2000/svg">
        ${backgroundElement}
        ${decorativeElements}
        ${textElement}
      </svg>
    `;
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(generatedImage);
  };

  const downloadImage = () => {
    const link = document.createElement('a');
    link.download = 'smart-placeholder.svg';
    link.href = `data:image/svg+xml;base64,${btoa(generatedImage)}`;
    link.click();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Wand2 className="w-5 h-5 text-purple-600" />
            Smart Image Placeholder Generator
          </DialogTitle>
        </DialogHeader>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Configuration Panel */}
          <div className="space-y-4">
            <Tabs defaultValue="style" className="w-full">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="style">Style</TabsTrigger>
                <TabsTrigger value="content">Content</TabsTrigger>
                <TabsTrigger value="settings">Settings</TabsTrigger>
              </TabsList>
              
              <TabsContent value="style" className="space-y-4">
                <div>
                  <label className="text-sm font-medium mb-2 block">Visual Style</label>
                  <Select value={options.style} onValueChange={(value: any) => 
                    setOptions(prev => ({ ...prev, style: value }))
                  }>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {Object.entries(PLACEHOLDER_STYLES).map(([key, style]) => (
                        <SelectItem key={key} value={key}>
                          <div className="flex flex-col">
                            <span>{style.name}</span>
                            <span className="text-xs text-gray-500">{style.description}</span>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                
                <div>
                  <label className="text-sm font-medium mb-2 block">Color Scheme</label>
                  <div className="grid grid-cols-3 gap-2">
                    {Object.entries(COLOR_SCHEMES).map(([key, colors]) => (
                      <button
                        key={key}
                        onClick={() => setOptions(prev => ({ ...prev, colorScheme: key as any }))}
                        className={`p-2 rounded border-2 ${
                          options.colorScheme === key ? 'border-purple-500' : 'border-gray-200'
                        }`}
                      >
                        <div className="flex space-x-1">
                          {colors.map((color, i) => (
                            <div key={i} className="w-4 h-4 rounded" style={{ backgroundColor: color }} />
                          ))}
                        </div>
                        <div className="text-xs mt-1 capitalize">{key}</div>
                      </button>
                    ))}
                  </div>
                </div>
                
                <div>
                  <label className="text-sm font-medium mb-2 block">Content Type</label>
                  <Select value={options.contentType} onValueChange={(value: any) => 
                    setOptions(prev => ({ ...prev, contentType: value }))
                  }>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="business">Business</SelectItem>
                      <SelectItem value="tech">Technology</SelectItem>
                      <SelectItem value="medical">Medical</SelectItem>
                      <SelectItem value="education">Education</SelectItem>
                      <SelectItem value="marketing">Marketing</SelectItem>
                      <SelectItem value="abstract">Abstract</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </TabsContent>
              
              <TabsContent value="content" className="space-y-4">
                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    id="includeText"
                    checked={options.includeText}
                    onChange={(e) => setOptions(prev => ({ ...prev, includeText: e.target.checked }))}
                  />
                  <label htmlFor="includeText" className="text-sm font-medium">Include Text</label>
                </div>
                
                {options.includeText && (
                  <div>
                    <label className="text-sm font-medium mb-2 block">Text Content</label>
                    <Textarea
                      value={options.textContent}
                      onChange={(e) => setOptions(prev => ({ ...prev, textContent: e.target.value }))}
                      placeholder="Enter text to display on placeholder"
                      className="min-h-[80px]"
                    />
                  </div>
                )}
                
                {suggestions.length > 0 && (
                  <div>
                    <label className="text-sm font-medium mb-2 block">Smart Suggestions</label>
                    <div className="flex flex-wrap gap-2">
                      {suggestions.map((suggestion, index) => (
                        <Badge
                          key={index}
                          variant="secondary"
                          className="cursor-pointer hover:bg-purple-100"
                          onClick={() => setOptions(prev => ({ ...prev, textContent: suggestion }))}
                        >
                          {suggestion}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
              </TabsContent>
              
              <TabsContent value="settings" className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium mb-2 block">Width</label>
                    <input
                      type="number"
                      value={options.width}
                      onChange={(e) => setOptions(prev => ({ ...prev, width: parseInt(e.target.value) }))}
                      className="w-full p-2 border rounded"
                      min="100"
                      max="2000"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-2 block">Height</label>
                    <input
                      type="number"
                      value={options.height}
                      onChange={(e) => setOptions(prev => ({ ...prev, height: parseInt(e.target.value) }))}
                      className="w-full p-2 border rounded"
                      min="100"
                      max="2000"
                    />
                  </div>
                </div>
                
                <div>
                  <label className="text-sm font-medium mb-2 block">Output Format</label>
                  <Select value={options.format} onValueChange={(value: any) => 
                    setOptions(prev => ({ ...prev, format: value }))
                  }>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="svg">SVG (Vector)</SelectItem>
                      <SelectItem value="dataurl">Data URL</SelectItem>
                      <SelectItem value="png">PNG (Raster)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </TabsContent>
            </Tabs>
            
            <Button
              onClick={generatePlaceholder}
              disabled={isGenerating}
              className="w-full bg-purple-600 hover:bg-purple-700"
            >
              {isGenerating ? (
                <>
                  <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                  Generating...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 mr-2" />
                  Generate Smart Placeholder
                </>
              )}
            </Button>
          </div>
          
          {/* Preview Panel */}
          <div className="space-y-4">
            <div className="bg-gray-50 rounded-lg p-4 min-h-[300px] flex items-center justify-center">
              {generatedImage ? (
                <div className="w-full flex flex-col items-center">
                  <div 
                    className="border rounded-lg overflow-hidden shadow-sm"
                    style={{ maxWidth: '100%', maxHeight: '400px' }}
                  >
                    <div 
                      dangerouslySetInnerHTML={{ __html: sanitizeHTML(generatedImage) }}
                      style={{ 
                        width: Math.min(options.width, 500), 
                        height: Math.min(options.height, 300) 
                      }}
                    />
                  </div>
                  
                  <div className="flex gap-2 mt-4">
                    <Button variant="outline" size="sm" onClick={copyToClipboard}>
                      <Copy className="w-4 h-4 mr-2" />
                      Copy
                    </Button>
                    <Button variant="outline" size="sm" onClick={downloadImage}>
                      <Download className="w-4 h-4 mr-2" />
                      Download
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="text-center text-gray-500">
                  <Image className="w-16 h-16 mx-auto mb-4 opacity-50" />
                  <p>Preview will appear here</p>
                  <p className="text-sm">Configure options and click generate</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}