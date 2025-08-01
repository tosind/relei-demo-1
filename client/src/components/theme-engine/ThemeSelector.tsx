import React, { useState, useEffect, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { useToast } from '@/components/ui/use-toast';
import { 
  Palette, 
  Sparkles, 
  Eye, 
  Download, 
  Search, 
  Filter,
  Plus,
  Settings,
  Check,
  Loader2
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { 
  ThemeEngine, 
  ThemeData, 
  ThemeCategory, 
  ThemeMood,
  ThemePreview,
  generateQuickTheme
} from '@/theme-engine';

interface ThemeSelectorProps {
  onThemeSelect: (theme: ThemeData) => void;
  currentTheme?: ThemeData;
  topic?: string;
  audience?: string;
  openaiKey?: string;
}

export function ThemeSelector({ 
  onThemeSelect, 
  currentTheme, 
  topic = 'Business Presentation',
  audience = 'General',
  openaiKey 
}: ThemeSelectorProps) {
  const [themes, setThemes] = useState<ThemePreview[]>([]);
  const [filteredThemes, setFilteredThemes] = useState<ThemePreview[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<ThemeCategory | 'all'>('all');
  const [selectedMood, setSelectedMood] = useState<ThemeMood | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const { toast } = useToast();

  // Load prebuilt themes
  useEffect(() => {
    const loadThemes = async () => {
      try {
        const themePreviews = await import('@/theme-engine').then(module => 
          module.getThemePreviews()
        );
        setThemes(themePreviews);
        setFilteredThemes(themePreviews);
      } catch (error) {
        console.error('Failed to load themes:', error);
        toast({
          title: "Error",
          description: "Failed to load themes. Please try again.",
          variant: "destructive"
        });
      }
    };

    loadThemes();
  }, [toast]);

  // Filter themes based on search, category, and mood
  useEffect(() => {
    let filtered = themes;

    if (searchQuery) {
      filtered = filtered.filter(theme => 
        theme.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        theme.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
        theme.mood.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    if (selectedCategory !== 'all') {
      filtered = filtered.filter(theme => theme.category === selectedCategory);
    }

    if (selectedMood !== 'all') {
      filtered = filtered.filter(theme => theme.mood === selectedMood);
    }

    setFilteredThemes(filtered);
  }, [themes, searchQuery, selectedCategory, selectedMood]);

  const handleThemeSelect = useCallback(async (themeId: string) => {
    try {
      const theme = await import('@/theme-engine').then(module => 
        module.getPrebuiltTheme(themeId)
      );
      
      if (theme) {
        onThemeSelect(theme);
        toast({
          title: "Theme Applied",
          description: `${theme.name} theme has been applied to your presentation.`,
        });
      }
    } catch (error) {
      console.error('Failed to load theme:', error);
      toast({
        title: "Error",
        description: "Failed to load theme. Please try again.",
        variant: "destructive"
      });
    }
  }, [onThemeSelect, toast]);

  const handleGenerateTheme = useCallback(async () => {
    if (!openaiKey) {
      toast({
        title: "OpenAI Key Required",
        description: "Please provide an OpenAI API key to generate custom themes.",
        variant: "destructive"
      });
      return;
    }

    setIsGenerating(true);
    try {
      const generatedTheme = await generateQuickTheme(topic, audience, openaiKey, {
        includeGradients: true
      });
      
      onThemeSelect(generatedTheme);
      toast({
        title: "Theme Generated",
        description: `AI-generated theme "${generatedTheme.name}" has been applied.`,
      });
      setIsDialogOpen(false);
    } catch (error) {
      console.error('Failed to generate theme:', error);
      toast({
        title: "Generation Failed",
        description: "Failed to generate theme. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsGenerating(false);
    }
  }, [openaiKey, topic, audience, onThemeSelect, toast]);

  const renderThemeCard = (theme: ThemePreview) => {
    const isSelected = currentTheme?.id === theme.id;
    
    return (
      <Card 
        key={theme.id}
        className={cn(
          "cursor-pointer transition-all duration-200 hover:shadow-lg",
          isSelected && "ring-2 ring-primary ring-offset-2"
        )}
        onClick={() => handleThemeSelect(theme.id)}
      >
        <CardHeader className="p-4">
          <div className="flex items-center justify-between">
            <CardTitle className="text-sm font-medium">{theme.name}</CardTitle>
            {isSelected && <Check className="h-4 w-4 text-primary" />}
          </div>
        </CardHeader>
        <CardContent className="p-4 pt-0">
          <div className="space-y-3">
            {/* Theme Preview */}
            <div className="relative h-20 rounded-lg overflow-hidden">
              <img 
                src={theme.thumbnail} 
                alt={theme.name}
                className="w-full h-full object-cover"
              />
            </div>
            
            {/* Color Palette Preview */}
            <div className="flex space-x-1">
              <div 
                className="w-6 h-6 rounded-full border border-gray-200"
                style={{ backgroundColor: theme.colors.primary }}
              />
              <div 
                className="w-6 h-6 rounded-full border border-gray-200"
                style={{ backgroundColor: theme.colors.secondary }}
              />
              <div 
                className="w-6 h-6 rounded-full border border-gray-200"
                style={{ backgroundColor: theme.colors.accent }}
              />
              <div 
                className="w-6 h-6 rounded-full border border-gray-200"
                style={{ backgroundColor: theme.colors.background }}
              />
            </div>
            
            {/* Tags */}
            <div className="flex flex-wrap gap-1">
              <Badge variant="secondary" className="text-xs">
                {theme.category}
              </Badge>
              <Badge variant="outline" className="text-xs">
                {theme.mood}
              </Badge>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <Palette className="h-5 w-5" />
          <h3 className="text-lg font-semibold">Theme Selection</h3>
        </div>
        
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button size="sm" className="flex items-center space-x-2">
              <Sparkles className="h-4 w-4" />
              <span>Generate AI Theme</span>
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Generate AI Theme</DialogTitle>
              <DialogDescription>
                Create a custom theme using AI based on your presentation topic and audience.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="topic">Presentation Topic</Label>
                <Input id="topic" value={topic} readOnly />
              </div>
              <div>
                <Label htmlFor="audience">Target Audience</Label>
                <Input id="audience" value={audience} readOnly />
              </div>
              <Button 
                onClick={handleGenerateTheme} 
                disabled={isGenerating || !openaiKey}
                className="w-full"
              >
                {isGenerating ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Generating Theme...
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4 mr-2" />
                    Generate Theme
                  </>
                )}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Filters */}
      <div className="space-y-3">
        <div className="flex items-center space-x-2">
          <Search className="h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search themes..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="flex-1"
          />
        </div>
        
        <div className="flex items-center space-x-2">
          <Filter className="h-4 w-4 text-muted-foreground" />
          <Select value={selectedCategory} onValueChange={(value) => setSelectedCategory(value as ThemeCategory | 'all')}>
            <SelectTrigger className="w-32">
              <SelectValue placeholder="Category" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Categories</SelectItem>
              <SelectItem value="business">Business</SelectItem>
              <SelectItem value="creative">Creative</SelectItem>
              <SelectItem value="tech">Tech</SelectItem>
              <SelectItem value="finance">Finance</SelectItem>
              <SelectItem value="medical">Medical</SelectItem>
              <SelectItem value="academic">Academic</SelectItem>
              <SelectItem value="startup">Startup</SelectItem>
              <SelectItem value="marketing">Marketing</SelectItem>
            </SelectContent>
          </Select>
          
          <Select value={selectedMood} onValueChange={(value) => setSelectedMood(value as ThemeMood | 'all')}>
            <SelectTrigger className="w-32">
              <SelectValue placeholder="Mood" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Moods</SelectItem>
              <SelectItem value="professional">Professional</SelectItem>
              <SelectItem value="creative">Creative</SelectItem>
              <SelectItem value="authoritative">Authoritative</SelectItem>
              <SelectItem value="friendly">Friendly</SelectItem>
              <SelectItem value="modern">Modern</SelectItem>
              <SelectItem value="elegant">Elegant</SelectItem>
              <SelectItem value="energetic">Energetic</SelectItem>
              <SelectItem value="calm">Calm</SelectItem>
              <SelectItem value="bold">Bold</SelectItem>
              <SelectItem value="minimal">Minimal</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <Separator />

      {/* Theme Grid */}
      <ScrollArea className="h-96">
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 p-1">
          {filteredThemes.map(renderThemeCard)}
        </div>
        
        {filteredThemes.length === 0 && (
          <div className="text-center py-8 text-muted-foreground">
            <Palette className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>No themes found matching your criteria.</p>
            <p className="text-sm">Try adjusting your search or filters.</p>
          </div>
        )}
      </ScrollArea>

      {/* Current Theme Info */}
      {currentTheme && (
        <div className="mt-4 p-4 bg-muted rounded-lg">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="font-medium">Current Theme: {currentTheme.name}</h4>
              <p className="text-sm text-muted-foreground">{currentTheme.description}</p>
            </div>
            <div className="flex items-center space-x-2">
              <Badge variant="secondary">{currentTheme.category}</Badge>
              <Badge variant="outline">{currentTheme.mood}</Badge>
            </div>
          </div>
        </div>
      )}
    </div>
  );
} 