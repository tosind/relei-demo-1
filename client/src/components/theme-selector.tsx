import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Palette, Check, Plus } from 'lucide-react';
import { enhancedThemes, type Theme, applyTheme } from '@shared/enhanced-theme-system';

interface ThemeSelectorProps {
  selectedThemeId?: string;
  onThemeSelect?: (theme: Theme) => void;
  className?: string;
}

export function ThemeSelector({ 
  selectedThemeId = 'modern-blue',
  onThemeSelect,
  className = ""
}: ThemeSelectorProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [previewTheme, setPreviewTheme] = useState<Theme | null>(null);

  const selectedTheme = enhancedThemes.find(t => t.id === selectedThemeId) || enhancedThemes[0];

  const handleThemeSelect = (theme: Theme) => {
    onThemeSelect?.(theme);
    applyTheme(theme);
    setIsOpen(false);
    setPreviewTheme(null);
  };

  const handleThemePreview = (theme: Theme) => {
    setPreviewTheme(theme);
    applyTheme(theme);
  };

  const handleClosePreview = () => {
    if (previewTheme) {
      applyTheme(selectedTheme);
      setPreviewTheme(null);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => {
      setIsOpen(open);
      if (!open) handleClosePreview();
    }}>
      <DialogTrigger asChild>
        <Button variant="outline" className={className}>
          <Palette className="w-4 h-4 mr-2" />
          Theme: {selectedTheme.name}
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Choose a Theme</DialogTitle>
        </DialogHeader>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {enhancedThemes.map((theme) => (
            <Card 
              key={theme.id}
              className={`cursor-pointer transition-all hover:shadow-md ${
                selectedThemeId === theme.id ? 'ring-2 ring-primary' : ''
              }`}
              onMouseEnter={() => handleThemePreview(theme)}
              onMouseLeave={handleClosePreview}
              onClick={() => handleThemeSelect(theme)}
            >
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-base">{theme.name}</CardTitle>
                  {selectedThemeId === theme.id && (
                    <Check className="w-4 h-4 text-primary" />
                  )}
                </div>
                <CardDescription className="text-sm">{theme.description}</CardDescription>
              </CardHeader>
              
              <CardContent>
                {/* Theme Preview */}
                <div 
                  className="rounded-lg p-3 border min-h-[100px]"
                  style={{
                    backgroundColor: theme.colors.background,
                    borderColor: theme.colors.border,
                    color: theme.colors.text
                  }}
                >
                  <div 
                    className="font-semibold mb-2"
                    style={{
                      color: theme.colors.primary,
                      fontFamily: theme.typography.fontFamily
                    }}
                  >
                    Sample Heading
                  </div>
                  <div 
                    className="text-sm mb-2"
                    style={{ color: theme.colors.textSecondary }}
                  >
                    This is how your content will look with this theme applied.
                  </div>
                  <div className="flex gap-2">
                    <div 
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: theme.colors.primary }}
                    />
                    <div 
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: theme.colors.secondary }}
                    />
                    <div 
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: theme.colors.accent }}
                    />
                  </div>
                </div>
                
                {/* Theme Info */}
                <div className="mt-3 flex flex-wrap gap-1">
                  <Badge variant="secondary" className="text-xs">
                    {theme.typography.fontFamily}
                  </Badge>
                  {!theme.isCustom && (
                    <Badge variant="outline" className="text-xs">
                      Built-in
                    </Badge>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
          
          {/* Create Custom Theme Card */}
          <Card className="cursor-pointer transition-all hover:shadow-md border-dashed">
            <CardContent className="flex flex-col items-center justify-center h-full min-h-[200px] text-center">
              <Plus className="w-8 h-8 text-muted-foreground mb-2" />
              <div className="font-medium mb-1">Create Custom Theme</div>
              <div className="text-sm text-muted-foreground">
                Build your own theme from scratch
              </div>
            </CardContent>
          </Card>
        </div>
        
        {previewTheme && (
          <div className="mt-4 p-3 bg-muted rounded-lg">
            <div className="text-sm font-medium">Previewing: {previewTheme.name}</div>
            <div className="text-xs text-muted-foreground">Click to apply this theme</div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}