import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { 
  Eye, 
  Download, 
  Palette, 
  Type, 
  Accessibility,
  Sparkles,
  CheckCircle,
  AlertCircle
} from 'lucide-react';
import { ThemeData, ThemeAnalysis } from '@/theme-engine';
import { Label } from '@/components/ui/label';

interface ThemePreviewProps {
  theme: ThemeData;
  analysis?: ThemeAnalysis;
  onApply?: () => void;
  onExport?: () => void;
}

export function ThemePreview({ theme, analysis, onApply, onExport }: ThemePreviewProps) {
  const generatePreviewCSS = () => {
    return `
      .theme-preview {
        background: ${theme.colors.background};
        color: ${theme.colors.text};
        font-family: ${theme.typography.body.family}, ${theme.typography.body.fallback.join(', ')};
        padding: 24px;
        border-radius: 12px;
        box-shadow: ${theme.effects.shadows.lg};
        transition: ${theme.effects.transitions.normal};
      }
      
      .theme-preview h1 {
        font-family: ${theme.typography.headings.family}, ${theme.typography.headings.fallback.join(', ')};
        color: ${theme.colors.primary};
        font-size: 2rem;
        font-weight: 700;
        margin-bottom: 16px;
        line-height: 1.2;
      }
      
      .theme-preview h2 {
        font-family: ${theme.typography.headings.family}, ${theme.typography.headings.fallback.join(', ')};
        color: ${theme.colors.secondary};
        font-size: 1.5rem;
        font-weight: 600;
        margin-bottom: 12px;
        line-height: 1.3;
      }
      
      .theme-preview p {
        color: ${theme.colors.textSecondary};
        font-size: 1rem;
        line-height: 1.6;
        margin-bottom: 12px;
      }
      
      .theme-preview .accent-box {
        background: ${theme.colors.accent};
        color: white;
        padding: 12px;
        border-radius: 8px;
        margin: 12px 0;
        font-weight: 500;
      }
      
      .theme-preview .gradient-box {
        background: ${theme.colors.gradients.primary};
        color: white;
        padding: 16px;
        border-radius: 8px;
        margin: 12px 0;
        text-align: center;
        font-weight: 600;
      }
      
      .theme-preview .color-palette {
        display: flex;
        gap: 8px;
        margin: 16px 0;
      }
      
      .theme-preview .color-swatch {
        width: 32px;
        height: 32px;
        border-radius: 6px;
        border: 2px solid rgba(255, 255, 255, 0.2);
        box-shadow: ${theme.effects.shadows.sm};
      }
    `;
  };

  const renderAccessibilityScore = (score: number) => {
    if (score >= 90) return { icon: CheckCircle, color: 'text-green-600', label: 'Excellent' };
    if (score >= 80) return { icon: CheckCircle, color: 'text-blue-600', label: 'Good' };
    if (score >= 70) return { icon: AlertCircle, color: 'text-yellow-600', label: 'Fair' };
    return { icon: AlertCircle, color: 'text-red-600', label: 'Poor' };
  };

  const accessibilityInfo = renderAccessibilityScore(theme.accessibility.readabilityScore);

  return (
    <div className="space-y-6">
      {/* Theme Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">{theme.name}</h2>
          <p className="text-muted-foreground">{theme.description}</p>
        </div>
        <div className="flex items-center space-x-2">
          <Badge variant="secondary">{theme.category}</Badge>
          <Badge variant="outline">{theme.mood}</Badge>
        </div>
      </div>

      {/* Live Preview */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Eye className="h-5 w-5" />
            <span>Live Preview</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div 
            className="theme-preview"
            style={{
              background: theme.colors.background,
              color: theme.colors.text,
              fontFamily: `${theme.typography.body.family}, ${theme.typography.body.fallback.join(', ')}`,
              padding: '24px',
              borderRadius: '12px',
              boxShadow: theme.effects.shadows.lg,
              transition: theme.effects.transitions.normal
            }}
          >
            <h1 style={{
              fontFamily: `${theme.typography.headings.family}, ${theme.typography.headings.fallback.join(', ')}`,
              color: theme.colors.primary,
              fontSize: '2rem',
              fontWeight: 700,
              marginBottom: '16px',
              lineHeight: 1.2
            }}>
              Sample Presentation Title
            </h1>
            
            <h2 style={{
              fontFamily: `${theme.typography.headings.family}, ${theme.typography.headings.fallback.join(', ')}`,
              color: theme.colors.secondary,
              fontSize: '1.5rem',
              fontWeight: 600,
              marginBottom: '12px',
              lineHeight: 1.3
            }}>
              Key Points & Highlights
            </h2>
            
            <p style={{
              color: theme.colors.textSecondary,
              fontSize: '1rem',
              lineHeight: 1.6,
              marginBottom: '12px'
            }}>
              This is a sample paragraph demonstrating how body text will appear with this theme. 
              The typography, colors, and spacing are all applied according to the theme specifications.
            </p>
            
            <div 
              className="accent-box"
              style={{
                background: theme.colors.accent,
                color: 'white',
                padding: '12px',
                borderRadius: '8px',
                margin: '12px 0',
                fontWeight: 500
              }}
            >
              ✨ This is an accent element highlighting important information
            </div>
            
            <div 
              className="gradient-box"
              style={{
                background: theme.colors.gradients.primary,
                color: 'white',
                padding: '16px',
                borderRadius: '8px',
                margin: '12px 0',
                textAlign: 'center',
                fontWeight: 600
              }}
            >
              🎨 Gradient Background Element
            </div>
            
            <div className="color-palette" style={{ display: 'flex', gap: '8px', margin: '16px 0' }}>
              <div 
                className="color-swatch"
                style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: '6px',
                  border: '2px solid rgba(255, 255, 255, 0.2)',
                  boxShadow: theme.effects.shadows.sm,
                  backgroundColor: theme.colors.primary
                }}
              />
              <div 
                className="color-swatch"
                style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: '6px',
                  border: '2px solid rgba(255, 255, 255, 0.2)',
                  boxShadow: theme.effects.shadows.sm,
                  backgroundColor: theme.colors.secondary
                }}
              />
              <div 
                className="color-swatch"
                style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: '6px',
                  border: '2px solid rgba(255, 255, 255, 0.2)',
                  boxShadow: theme.effects.shadows.sm,
                  backgroundColor: theme.colors.accent
                }}
              />
              <div 
                className="color-swatch"
                style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: '6px',
                  border: '2px solid rgba(255, 255, 255, 0.2)',
                  boxShadow: theme.effects.shadows.sm,
                  backgroundColor: theme.colors.success
                }}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Theme Details */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Color Palette */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Palette className="h-5 w-5" />
              <span>Color Palette</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label className="text-sm font-medium">Primary</Label>
                <div className="flex items-center space-x-2 mt-1">
                  <div 
                    className="w-6 h-6 rounded border"
                    style={{ backgroundColor: theme.colors.primary }}
                  />
                  <span className="text-sm font-mono">{theme.colors.primary}</span>
                </div>
              </div>
              <div>
                <Label className="text-sm font-medium">Secondary</Label>
                <div className="flex items-center space-x-2 mt-1">
                  <div 
                    className="w-6 h-6 rounded border"
                    style={{ backgroundColor: theme.colors.secondary }}
                  />
                  <span className="text-sm font-mono">{theme.colors.secondary}</span>
                </div>
              </div>
              <div>
                <Label className="text-sm font-medium">Accent</Label>
                <div className="flex items-center space-x-2 mt-1">
                  <div 
                    className="w-6 h-6 rounded border"
                    style={{ backgroundColor: theme.colors.accent }}
                  />
                  <span className="text-sm font-mono">{theme.colors.accent}</span>
                </div>
              </div>
              <div>
                <Label className="text-sm font-medium">Background</Label>
                <div className="flex items-center space-x-2 mt-1">
                  <div 
                    className="w-6 h-6 rounded border"
                    style={{ backgroundColor: theme.colors.background }}
                  />
                  <span className="text-sm font-mono">{theme.colors.background}</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Typography */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Type className="h-5 w-5" />
              <span>Typography</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label className="text-sm font-medium">Headings</Label>
              <p className="text-sm text-muted-foreground mt-1">
                {theme.typography.headings.family}
              </p>
            </div>
            <div>
              <Label className="text-sm font-medium">Body Text</Label>
              <p className="text-sm text-muted-foreground mt-1">
                {theme.typography.body.family}
              </p>
            </div>
            <div>
              <Label className="text-sm font-medium">Display</Label>
              <p className="text-sm text-muted-foreground mt-1">
                {theme.typography.display.family}
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Accessibility */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Accessibility className="h-5 w-5" />
              <span>Accessibility</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center space-x-2">
              <accessibilityInfo.icon className={`h-5 w-5 ${accessibilityInfo.color}`} />
              <div>
                <p className="font-medium">{accessibilityInfo.label}</p>
                <p className="text-sm text-muted-foreground">
                  Readability Score: {theme.accessibility.readabilityScore}/100
                </p>
              </div>
            </div>
            <div>
              <Label className="text-sm font-medium">WCAG Level</Label>
              <Badge variant="outline" className="mt-1">
                {theme.accessibility.wcagLevel}
              </Badge>
            </div>
            <div>
              <Label className="text-sm font-medium">Contrast Ratio</Label>
              <p className="text-sm text-muted-foreground mt-1">
                {theme.accessibility.contrastRatio.toFixed(1)}:1
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Analysis (if available) */}
        {analysis && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Sparkles className="h-5 w-5" />
                <span>Theme Analysis</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label className="text-sm font-medium">Harmony Score</Label>
                <div className="flex items-center space-x-2 mt-1">
                  <div className="flex-1 bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-blue-600 h-2 rounded-full"
                      style={{ width: `${analysis.harmonyScore}%` }}
                    />
                  </div>
                  <span className="text-sm font-medium">{analysis.harmonyScore}%</span>
                </div>
              </div>
              <div>
                <Label className="text-sm font-medium">Brand Alignment</Label>
                <div className="flex items-center space-x-2 mt-1">
                  <div className="flex-1 bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-green-600 h-2 rounded-full"
                      style={{ width: `${analysis.brandAlignment}%` }}
                    />
                  </div>
                  <span className="text-sm font-medium">{analysis.brandAlignment}%</span>
                </div>
              </div>
              {analysis.recommendations.length > 0 && (
                <div>
                  <Label className="text-sm font-medium">Recommendations</Label>
                  <ul className="text-sm text-muted-foreground mt-1 space-y-1">
                    {analysis.recommendations.map((rec, index) => (
                      <li key={index}>• {rec}</li>
                    ))}
                  </ul>
                </div>
              )}
            </CardContent>
          </Card>
        )}
      </div>

      {/* Actions */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          {theme.metadata.isAIGenerated && (
            <Badge variant="secondary" className="flex items-center space-x-1">
              <Sparkles className="h-3 w-3" />
              <span>AI Generated</span>
            </Badge>
          )}
          <span className="text-sm text-muted-foreground">
            Created {theme.metadata.createdAt.toLocaleDateString()}
          </span>
        </div>
        
        <div className="flex items-center space-x-2">
          {onExport && (
            <Button variant="outline" size="sm" onClick={onExport}>
              <Download className="h-4 w-4 mr-2" />
              Export CSS
            </Button>
          )}
          {onApply && (
            <Button size="sm" onClick={onApply}>
              <CheckCircle className="h-4 w-4 mr-2" />
              Apply Theme
            </Button>
          )}
        </div>
      </div>

      {/* Hidden style tag for preview */}
      <style dangerouslySetInnerHTML={{ __html: generatePreviewCSS() }} />
    </div>
  );
} 