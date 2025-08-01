import React, { useState, useEffect, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/components/ui/use-toast';
import { 
  Palette, 
  Sparkles, 
  Download, 
  Settings,
  Eye,
  Code,
  CheckCircle
} from 'lucide-react';
import { ThemeSelector } from './ThemeSelector';
import { ThemePreview } from './ThemePreview';
import { 
  ThemeEngine, 
  ThemeData, 
  ThemeAnalysis,
  generateQuickTheme 
} from '@/theme-engine';

interface ThemeEngineIntegrationProps {
  caseStudyId: string;
  topic?: string;
  audience?: string;
  onThemeApply?: (theme: ThemeData, css: string) => void;
}

export function ThemeEngineIntegration({ 
  caseStudyId, 
  topic = 'Business Presentation',
  audience = 'General',
  onThemeApply 
}: ThemeEngineIntegrationProps) {
  const [currentTheme, setCurrentTheme] = useState<ThemeData | null>(null);
  const [themeAnalysis, setThemeAnalysis] = useState<ThemeAnalysis | null>(null);
  const [generatedCSS, setGeneratedCSS] = useState<string>('');
  const [isApplying, setIsApplying] = useState(false);
  const [activeTab, setActiveTab] = useState('select');
  const { toast } = useToast();

  // Initialize theme engine
  const [themeEngine, setThemeEngine] = useState<ThemeEngine | null>(null);

  useEffect(() => {
    const initEngine = async () => {
      try {
        const openaiKey = process.env.OPENAI_API_KEY;
        if (openaiKey) {
          const engine = new ThemeEngine(openaiKey);
          setThemeEngine(engine);
        }
      } catch (error) {
        console.error('Failed to initialize theme engine:', error);
        toast({
          title: "Theme Engine Error",
          description: "Failed to initialize theme engine. OpenAI API key may be missing.",
          variant: "destructive"
        });
      }
    };

    initEngine();
  }, [toast]);

  const handleThemeSelect = useCallback(async (theme: ThemeData) => {
    setCurrentTheme(theme);
    
    // Generate CSS for the theme
    if (themeEngine) {
      try {
        const css = themeEngine.generateCSS(theme, {
          includeVariables: true,
          includeComponents: true,
          includeAnimations: true,
          format: 'css',
          prefix: 'slide-theme'
        });
        setGeneratedCSS(css);
        
        // Analyze theme
        const analysis = themeEngine.analyzeTheme(theme);
        setThemeAnalysis(analysis);
        
        toast({
          title: "Theme Loaded",
          description: `${theme.name} theme has been loaded successfully.`,
        });
      } catch (error) {
        console.error('Failed to generate CSS:', error);
        toast({
          title: "CSS Generation Failed",
          description: "Failed to generate CSS for the selected theme.",
          variant: "destructive"
        });
      }
    }
  }, [themeEngine, toast]);

  const handleApplyTheme = useCallback(async () => {
    if (!currentTheme || !generatedCSS) return;

    setIsApplying(true);
    try {
      // Apply theme to slides
      if (onThemeApply) {
        onThemeApply(currentTheme, generatedCSS);
      }
      
      // Save theme to case study (you can implement this)
      await saveThemeToCaseStudy(caseStudyId, currentTheme);
      
      toast({
        title: "Theme Applied",
        description: `${currentTheme.name} theme has been applied to your presentation.`,
      });
      
      setActiveTab('preview');
    } catch (error) {
      console.error('Failed to apply theme:', error);
      toast({
        title: "Theme Application Failed",
        description: "Failed to apply theme to presentation.",
        variant: "destructive"
      });
    } finally {
      setIsApplying(false);
    }
  }, [currentTheme, generatedCSS, caseStudyId, onThemeApply, toast]);

  const handleExportCSS = useCallback(() => {
    if (!generatedCSS) return;

    // Create and download CSS file
    const blob = new Blob([generatedCSS], { type: 'text/css' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${currentTheme?.name.toLowerCase().replace(/\s+/g, '-')}-theme.css`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    toast({
      title: "CSS Exported",
      description: "Theme CSS has been exported successfully.",
    });
  }, [generatedCSS, currentTheme, toast]);

  const handleGenerateAITheme = useCallback(async () => {
    if (!themeEngine) {
      toast({
        title: "Theme Engine Not Available",
        description: "OpenAI API key is required for AI theme generation.",
        variant: "destructive"
      });
      return;
    }

    try {
      const generatedTheme = await generateQuickTheme(
        topic,
        audience,
        process.env.OPENAI_API_KEY || '',
        {
          includeGradients: true,
          accessibilityLevel: 'AA'
        }
      );
      
      handleThemeSelect(generatedTheme);
      setActiveTab('preview');
      
      toast({
        title: "AI Theme Generated",
        description: `Generated "${generatedTheme.name}" theme using AI.`,
      });
    } catch (error) {
      console.error('Failed to generate AI theme:', error);
      toast({
        title: "AI Generation Failed",
        description: "Failed to generate AI theme. Please try again.",
        variant: "destructive"
      });
    }
  }, [themeEngine, topic, audience, handleThemeSelect, toast]);

  const saveThemeToCaseStudy = async (caseStudyId: string, theme: ThemeData) => {
    // This is a placeholder - implement actual API call
    try {
      const response = await fetch(`/api/case-studies/${caseStudyId}/theme`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          theme: theme,
          css: generatedCSS
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to save theme');
      }

      return await response.json();
    } catch (error) {
      console.error('Failed to save theme:', error);
      throw error;
    }
  };

  return (
    <div className="w-full max-w-6xl mx-auto p-6">
      <div className="mb-6">
        <h1 className="text-3xl font-bold mb-2">Theme Engine</h1>
        <p className="text-muted-foreground">
          Create and apply professional themes to your presentation using AI-powered generation and prebuilt templates.
        </p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="select" className="flex items-center space-x-2">
            <Palette className="h-4 w-4" />
            <span>Select Theme</span>
          </TabsTrigger>
          <TabsTrigger value="preview" className="flex items-center space-x-2">
            <Eye className="h-4 w-4" />
            <span>Preview</span>
          </TabsTrigger>
          <TabsTrigger value="code" className="flex items-center space-x-2">
            <Code className="h-4 w-4" />
            <span>Generated CSS</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="select" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Theme Selection */}
            <div className="lg:col-span-2">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <Palette className="h-5 w-5" />
                      <span>Theme Selection</span>
                    </div>
                    <Button 
                      size="sm" 
                      onClick={handleGenerateAITheme}
                      disabled={!themeEngine}
                      className="flex items-center space-x-2"
                    >
                      <Sparkles className="h-4 w-4" />
                      <span>Generate AI Theme</span>
                    </Button>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ThemeSelector
                    onThemeSelect={handleThemeSelect}
                    currentTheme={currentTheme || undefined}
                    topic={topic}
                    audience={audience}
                    openaiKey={process.env.OPENAI_API_KEY}
                  />
                </CardContent>
              </Card>
            </div>

            {/* Quick Actions */}
            <div className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <Settings className="h-5 w-5" />
                    <span>Quick Actions</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <Button 
                    onClick={() => setActiveTab('preview')}
                    disabled={!currentTheme}
                    className="w-full"
                  >
                    <Eye className="h-4 w-4 mr-2" />
                    Preview Theme
                  </Button>
                  
                  <Button 
                    onClick={handleApplyTheme}
                    disabled={!currentTheme || isApplying}
                    className="w-full"
                    variant="default"
                  >
                    {isApplying ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
                        Applying...
                      </>
                    ) : (
                      <>
                        <CheckCircle className="h-4 w-4 mr-2" />
                        Apply to Presentation
                      </>
                    )}
                  </Button>
                  
                  <Button 
                    onClick={handleExportCSS}
                    disabled={!generatedCSS}
                    variant="outline"
                    className="w-full"
                  >
                    <Download className="h-4 w-4 mr-2" />
                    Export CSS
                  </Button>
                </CardContent>
              </Card>

              {/* Theme Info */}
              {currentTheme && (
                <Card>
                  <CardHeader>
                    <CardTitle>Current Theme</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div>
                      <h4 className="font-medium">{currentTheme.name}</h4>
                      <p className="text-sm text-muted-foreground">{currentTheme.description}</p>
                    </div>
                    
                    <div className="flex space-x-2">
                      <div 
                        className="w-6 h-6 rounded border"
                        style={{ backgroundColor: currentTheme.colors.primary }}
                      />
                      <div 
                        className="w-6 h-6 rounded border"
                        style={{ backgroundColor: currentTheme.colors.secondary }}
                      />
                      <div 
                        className="w-6 h-6 rounded border"
                        style={{ backgroundColor: currentTheme.colors.accent }}
                      />
                    </div>
                    
                    <div className="text-sm text-muted-foreground">
                      <p>Category: {currentTheme.category}</p>
                      <p>Mood: {currentTheme.mood}</p>
                      <p>Accessibility: {currentTheme.accessibility.wcagLevel}</p>
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
        </TabsContent>

        <TabsContent value="preview" className="space-y-6">
          {currentTheme ? (
            <ThemePreview
              theme={currentTheme}
              analysis={themeAnalysis || undefined}
              onApply={handleApplyTheme}
              onExport={handleExportCSS}
            />
          ) : (
            <Card>
              <CardContent className="flex items-center justify-center py-12">
                <div className="text-center">
                  <Palette className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                  <h3 className="text-lg font-medium mb-2">No Theme Selected</h3>
                  <p className="text-muted-foreground mb-4">
                    Select a theme from the Theme Selection tab to preview it here.
                  </p>
                  <Button onClick={() => setActiveTab('select')}>
                    Go to Theme Selection
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="code" className="space-y-6">
          {generatedCSS ? (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Code className="h-5 w-5" />
                    <span>Generated CSS</span>
                  </div>
                  <Button onClick={handleExportCSS} variant="outline" size="sm">
                    <Download className="h-4 w-4 mr-2" />
                    Download CSS
                  </Button>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <pre className="bg-muted p-4 rounded-lg overflow-x-auto text-sm">
                  <code>{generatedCSS}</code>
                </pre>
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardContent className="flex items-center justify-center py-12">
                <div className="text-center">
                  <Code className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                  <h3 className="text-lg font-medium mb-2">No CSS Generated</h3>
                  <p className="text-muted-foreground mb-4">
                    Select a theme to generate and view its CSS code.
                  </p>
                  <Button onClick={() => setActiveTab('select')}>
                    Go to Theme Selection
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
} 