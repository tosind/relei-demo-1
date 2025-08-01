import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Slide } from './slide-renderer';

interface SlideEditorProps {
  slide: Slide;
  isOpen: boolean;
  onClose: () => void;
  onSave: (updatedSlide: Slide) => void;
}

const LAYOUT_OPTIONS = [
  { value: 'hero', label: 'Hero', description: 'Large title with subtitle' },
  { value: 'content', label: 'Content', description: 'Simple text layout' },
  { value: 'image-left', label: 'Image Left', description: 'Image on left, text on right' },
  { value: 'image-right', label: 'Image Right', description: 'Text on left, image on right' },
  { value: 'two-column', label: 'Two Column', description: 'Side by side content' },
  { value: 'timeline', label: 'Timeline', description: 'Chronological events' },
  { value: 'custom', label: 'Custom', description: 'Custom HTML/CSS' },
];

const BACKGROUND_TYPES = [
  { value: 'solid', label: 'Solid Color' },
  { value: 'gradient', label: 'Gradient' },
  { value: 'image', label: 'Image' },
];

const IMAGE_PLACEMENTS = [
  { value: 'background', label: 'Background' },
  { value: 'left', label: 'Left' },
  { value: 'right', label: 'Right' },
  { value: 'top', label: 'Top' },
  { value: 'bottom', label: 'Bottom' },
];

export function SlideEditor({ slide, isOpen, onClose, onSave }: SlideEditorProps) {
  const [editedSlide, setEditedSlide] = useState<Slide>(slide);
  const [customHtml, setCustomHtml] = useState(slide.customHtml || '');
  const [customCss, setCustomCss] = useState(slide.customCss || '');

  useEffect(() => {
    setEditedSlide(slide);
    setCustomHtml(slide.customHtml || '');
    setCustomCss(slide.customCss || '');
  }, [slide]);

  const handleSave = () => {
    const finalSlide = {
      ...editedSlide,
      customHtml: editedSlide.layout === 'custom' ? customHtml : undefined,
      customCss: editedSlide.layout === 'custom' ? customCss : undefined,
    };
    onSave(finalSlide);
    onClose();
  };

  const updateSlide = (updates: Partial<Slide>) => {
    setEditedSlide(prev => ({ ...prev, ...updates }));
  };

  const updateBackground = (updates: Partial<Slide['background']>) => {
    setEditedSlide(prev => ({
      ...prev,
      background: { ...prev.background, ...updates }
    }));
  };

  const updateImage = (updates: Partial<Slide['image']>) => {
    setEditedSlide(prev => ({
      ...prev,
      image: prev.image ? { ...prev.image, ...updates } : updates as Slide['image']
    }));
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Edit Slide</DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Basic Information */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Basic Information</h3>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="title">Title</Label>
                <Input
                  id="title"
                  value={editedSlide.title}
                  onChange={(e) => updateSlide({ title: e.target.value })}
                  placeholder="Slide title"
                />
              </div>
              
              <div>
                <Label htmlFor="layout">Layout</Label>
                <Select value={editedSlide.layout} onValueChange={(value) => updateSlide({ layout: value as Slide['layout'] })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {LAYOUT_OPTIONS.map(option => (
                      <SelectItem key={option.value} value={option.value}>
                        <div>
                          <div className="font-medium">{option.label}</div>
                          <div className="text-xs text-gray-500">{option.description}</div>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div>
              <Label htmlFor="content">Content</Label>
              <Textarea
                id="content"
                value={editedSlide.content}
                onChange={(e) => updateSlide({ content: e.target.value })}
                placeholder="Slide content..."
                rows={6}
              />
            </div>
          </div>

          {/* Background Settings */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Background</h3>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="background-type">Background Type</Label>
                <Select 
                  value={editedSlide.background.type} 
                  onValueChange={(value) => updateBackground({ type: value as any })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {BACKGROUND_TYPES.map(type => (
                      <SelectItem key={type.value} value={type.value}>
                        {type.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {editedSlide.background.type === 'solid' && (
                <div>
                  <Label htmlFor="background-color">Background Color</Label>
                  <Input
                    id="background-color"
                    type="color"
                    value={editedSlide.background.color || '#ffffff'}
                    onChange={(e) => updateBackground({ color: e.target.value })}
                  />
                </div>
              )}

              {editedSlide.background.type === 'gradient' && (
                <div>
                  <Label htmlFor="background-gradient">Gradient</Label>
                  <Input
                    id="background-gradient"
                    value={editedSlide.background.gradient || ''}
                    onChange={(e) => updateBackground({ gradient: e.target.value })}
                    placeholder="linear-gradient(135deg, #667eea 0%, #764ba2 100%)"
                  />
                </div>
              )}

              {editedSlide.background.type === 'image' && (
                <div>
                  <Label htmlFor="background-image">Background Image URL</Label>
                  <Input
                    id="background-image"
                    value={editedSlide.background.imageUrl || ''}
                    onChange={(e) => updateBackground({ imageUrl: e.target.value })}
                    placeholder="https://example.com/image.jpg"
                  />
                </div>
              )}
            </div>
          </div>

          {/* Image Settings */}
          {editedSlide.layout !== 'custom' && (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">Image</h3>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="image-url">Image URL</Label>
                  <Input
                    id="image-url"
                    value={editedSlide.image?.url || ''}
                    onChange={(e) => updateImage({ url: e.target.value })}
                    placeholder="https://example.com/image.jpg"
                  />
                </div>

                <div>
                  <Label htmlFor="image-placement">Image Placement</Label>
                  <Select 
                    value={editedSlide.image?.placement || 'right'} 
                    onValueChange={(value) => updateImage({ placement: value as any })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {IMAGE_PLACEMENTS.map(placement => (
                        <SelectItem key={placement.value} value={placement.value}>
                          {placement.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div>
                <Label htmlFor="image-caption">Image Caption</Label>
                <Input
                  id="image-caption"
                  value={editedSlide.image?.caption || ''}
                  onChange={(e) => updateImage({ caption: e.target.value })}
                  placeholder="Image description"
                />
              </div>
            </div>
          )}

          {/* Custom HTML/CSS */}
          {editedSlide.layout === 'custom' && (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">Custom HTML/CSS</h3>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="custom-html">HTML</Label>
                  <Textarea
                    id="custom-html"
                    value={customHtml}
                    onChange={(e) => setCustomHtml(e.target.value)}
                    placeholder="<div class='slide-container'>...</div>"
                    rows={8}
                    className="font-mono text-sm"
                  />
                </div>

                <div>
                  <Label htmlFor="custom-css">CSS</Label>
                  <Textarea
                    id="custom-css"
                    value={customCss}
                    onChange={(e) => setCustomCss(e.target.value)}
                    placeholder=".slide-container { ... }"
                    rows={8}
                    className="font-mono text-sm"
                  />
                </div>
              </div>

              {/* Preview */}
              <div>
                <Label>Preview</Label>
                <div className="border rounded-lg overflow-hidden bg-gray-50" style={{ aspectRatio: '16/9' }}>
                  <iframe
                    srcDoc={`
                      <!DOCTYPE html>
                      <html>
                        <head>
                          <style>
                            body { margin: 0; padding: 0; }
                            ${customCss}
                          </style>
                        </head>
                        <body>
                          ${customHtml}
                        </body>
                      </html>
                    `}
                    className="w-full h-full"
                    title="Slide Preview"
                  />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="flex justify-end gap-2 pt-4 border-t">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleSave}>
            Save Changes
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
} 