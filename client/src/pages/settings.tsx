import React, { useState } from 'react';
import { useLocation } from 'wouter';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { 
  ArrowLeft, 
  Palette, 
  Moon, 
  Sun, 
  Monitor, 
  User, 
  Bell, 
  Shield, 
  FileText, 
  Download,
  Upload,
  Settings as SettingsIcon,
  Eye,
  EyeOff,
  Zap,
  Save
} from 'lucide-react';
import { ThemeSelector } from '@/components/theme-selector';
import { useTheme } from '@/components/theme-provider';
import Layout, { PageHeader, MainContent } from '@/components/layout';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';

interface Settings {
  // Theme & Appearance
  theme: string;
  colorMode: 'light' | 'dark' | 'system';
  fontSize: 'small' | 'medium' | 'large';
  reducedMotion: boolean;
  
  // Case Study Settings
  autoSave: boolean;
  autoSaveInterval: number; // minutes
  defaultTemplate: string;
  imageQuality: 'low' | 'medium' | 'high';
  
  // Export Settings
  defaultExportFormat: 'pdf' | 'html' | 'docx';
  includeMetadata: boolean;
  watermark: boolean;
  
  // AI Settings
  aiProvider: 'openai' | 'anthropic' | 'gemini' | 'together';
  aiConfidence: number; // 0-100
  autoEnhanceContent: boolean;
  
  // Privacy & Security
  analytics: boolean;
  telemetry: boolean;
  dataRetention: number; // days
}

const defaultSettings: Settings = {
  theme: 'modern-blue',
  colorMode: 'system',
  fontSize: 'medium',
  reducedMotion: false,
  autoSave: true,
  autoSaveInterval: 5,
  defaultTemplate: 'blue-modern',
  imageQuality: 'medium',
  defaultExportFormat: 'pdf',
  includeMetadata: true,
  watermark: false,
  aiProvider: 'openai',
  aiConfidence: 80,
  autoEnhanceContent: true,
  analytics: true,
  telemetry: false,
  dataRetention: 365
};

export default function SettingsPage() {
  const [, setLocation] = useLocation();
  const { theme, setTheme } = useTheme();
  const { toast } = useToast();
  
  const [settings, setSettings] = useState<Settings>(() => {
    const saved = localStorage.getItem('app-settings');
    return saved ? { ...defaultSettings, ...JSON.parse(saved) } : defaultSettings;
  });
  
  const [isSaving, setIsSaving] = useState(false);

  const updateSetting = <K extends keyof Settings>(key: K, value: Settings[K]) => {
    const newSettings = { ...settings, [key]: value };
    setSettings(newSettings);
    localStorage.setItem('app-settings', JSON.stringify(newSettings));
    
    // Apply immediate effects
    if (key === 'colorMode') {
      applyColorMode(value as string);
    }
    if (key === 'fontSize') {
      applyFontSize(value as string);
    }
    if (key === 'reducedMotion') {
      applyReducedMotion(value as boolean);
    }
  };

  const applyColorMode = (mode: string) => {
    const root = document.documentElement;
    root.classList.remove('light', 'dark');
    
    if (mode === 'system') {
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      root.classList.add(prefersDark ? 'dark' : 'light');
    } else {
      root.classList.add(mode);
    }
  };

  const applyFontSize = (size: string) => {
    const root = document.documentElement;
    root.classList.remove('text-small', 'text-medium', 'text-large');
    root.classList.add(`text-${size}`);
  };

  const applyReducedMotion = (reduced: boolean) => {
    const root = document.documentElement;
    if (reduced) {
      root.classList.add('motion-reduce');
    } else {
      root.classList.remove('motion-reduce');
    }
  };

  const handleSaveSettings = async () => {
    setIsSaving(true);
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      toast({
        title: "Settings saved",
        description: "Your preferences have been updated successfully.",
      });
    } catch (error) {
      toast({
        title: "Error saving settings",
        description: "Failed to save your preferences. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const exportSettings = () => {
    const dataStr = JSON.stringify(settings, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'case-study-settings.json';
    link.click();
    URL.revokeObjectURL(url);
  };

  const importSettings = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const importedSettings = JSON.parse(e.target?.result as string);
          setSettings({ ...defaultSettings, ...importedSettings });
          localStorage.setItem('app-settings', JSON.stringify(importedSettings));
          toast({
            title: "Settings imported",
            description: "Your settings have been imported successfully.",
          });
        } catch (error) {
          toast({
            title: "Import failed",
            description: "Invalid settings file. Please check the format.",
            variant: "destructive",
          });
        }
      };
      reader.readAsText(file);
    }
  };

  return (
    <Layout>
      <PageHeader 
        title="Settings" 
        subtitle="Customize your case study experience"
      >
        <div className="flex items-center space-x-3">
          <Button
            variant="outline"
            size="sm"
            onClick={exportSettings}
            className="flex items-center space-x-2"
          >
            <Download className="w-4 h-4" />
            <span>Export</span>
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => document.getElementById('import-settings')?.click()}
            className="flex items-center space-x-2"
          >
            <Upload className="w-4 h-4" />
            <span>Import</span>
          </Button>
          <input
            id="import-settings"
            type="file"
            accept=".json"
            onChange={importSettings}
            className="hidden"
          />
          <Button
            onClick={handleSaveSettings}
            disabled={isSaving}
            className="flex items-center space-x-2"
          >
            {isSaving ? (
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <Save className="w-4 h-4" />
            )}
            <span>{isSaving ? 'Saving...' : 'Save Changes'}</span>
          </Button>
        </div>
      </PageHeader>

      <MainContent className="p-6">
        <div className="max-w-4xl mx-auto space-y-6">
            
            {/* Account Section */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <User className="w-5 h-5" />
                  <span>Account</span>
                </CardTitle>
                <CardDescription>
                  Manage your account settings and profile information
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center space-x-4">
                  <Avatar className="w-16 h-16">
                    <AvatarImage src="https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=64&h=64&fit=crop&crop=face" />
                    <AvatarFallback className="bg-[#7e55d6] text-white text-lg">U</AvatarFallback>
                  </Avatar>
                  <div>
                    <h3 className="font-medium">User Profile</h3>
                    <p className="text-sm text-gray-500">Authentication coming soon</p>
                    <Button variant="outline" size="sm" className="mt-2" disabled>
                      Edit Profile
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Appearance Section */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Palette className="w-5 h-5" />
                  <span>Appearance</span>
                </CardTitle>
                <CardDescription>
                  Customize the look and feel of your workspace
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Theme Selection */}
                <div className="space-y-3">
                  <Label>Theme</Label>
                  <ThemeSelector 
                    selectedThemeId={settings.theme}
                    onThemeSelect={(theme) => updateSetting('theme', theme.id)}
                  />
                </div>

                <Separator />

                {/* Color Mode */}
                <div className="space-y-3">
                  <Label>Color Mode</Label>
                  <div className="flex items-center space-x-4">
                    <Button
                      variant={settings.colorMode === 'light' ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => updateSetting('colorMode', 'light')}
                      className="flex items-center space-x-2"
                    >
                      <Sun className="w-4 h-4" />
                      <span>Light</span>
                    </Button>
                    <Button
                      variant={settings.colorMode === 'dark' ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => updateSetting('colorMode', 'dark')}
                      className="flex items-center space-x-2"
                    >
                      <Moon className="w-4 h-4" />
                      <span>Dark</span>
                    </Button>
                    <Button
                      variant={settings.colorMode === 'system' ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => updateSetting('colorMode', 'system')}
                      className="flex items-center space-x-2"
                    >
                      <Monitor className="w-4 h-4" />
                      <span>System</span>
                    </Button>
                  </div>
                </div>

                <Separator />

                {/* Font Size */}
                <div className="space-y-3">
                  <Label>Font Size</Label>
                  <Select value={settings.fontSize} onValueChange={(value) => updateSetting('fontSize', value as any)}>
                    <SelectTrigger className="w-48">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="small">Small</SelectItem>
                      <SelectItem value="medium">Medium</SelectItem>
                      <SelectItem value="large">Large</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <Separator />

                {/* Accessibility */}
                <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <Label>Reduced Motion</Label>
                    <p className="text-sm text-gray-500">Reduce animations for accessibility</p>
                  </div>
                  <Switch
                    checked={settings.reducedMotion}
                    onCheckedChange={(checked) => updateSetting('reducedMotion', checked)}
                  />
                </div>
              </CardContent>
            </Card>

            {/* Case Study Settings */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <FileText className="w-5 h-5" />
                  <span>Case Study Settings</span>
                </CardTitle>
                <CardDescription>
                  Configure how case studies are created and managed
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Auto Save */}
                <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <Label>Auto Save</Label>
                    <p className="text-sm text-gray-500">Automatically save your work</p>
                  </div>
                  <Switch
                    checked={settings.autoSave}
                    onCheckedChange={(checked) => updateSetting('autoSave', checked)}
                  />
                </div>

                {settings.autoSave && (
                  <div className="space-y-3">
                    <Label>Auto Save Interval (minutes)</Label>
                    <Select 
                      value={settings.autoSaveInterval.toString()} 
                      onValueChange={(value) => updateSetting('autoSaveInterval', parseInt(value))}
                    >
                      <SelectTrigger className="w-48">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="1">1 minute</SelectItem>
                        <SelectItem value="5">5 minutes</SelectItem>
                        <SelectItem value="10">10 minutes</SelectItem>
                        <SelectItem value="15">15 minutes</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                )}

                <Separator />

                {/* Default Template */}
                <div className="space-y-3">
                  <Label>Default Template</Label>
                  <Select value={settings.defaultTemplate} onValueChange={(value) => updateSetting('defaultTemplate', value)}>
                    <SelectTrigger className="w-48">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="blue-modern">Blue Modern</SelectItem>
                      <SelectItem value="green-corporate">Green Corporate</SelectItem>
                      <SelectItem value="purple-creative">Purple Creative</SelectItem>
                      <SelectItem value="minimal">Minimal</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <Separator />

                {/* Image Quality */}
                <div className="space-y-3">
                  <Label>Image Quality</Label>
                  <Select value={settings.imageQuality} onValueChange={(value) => updateSetting('imageQuality', value as any)}>
                    <SelectTrigger className="w-48">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="low">Low (faster processing)</SelectItem>
                      <SelectItem value="medium">Medium (balanced)</SelectItem>
                      <SelectItem value="high">High (better quality)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>
            </Card>

            {/* AI Settings */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Zap className="w-5 h-5" />
                  <span>AI Settings</span>
                </CardTitle>
                <CardDescription>
                  Configure AI-powered features and content generation
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* AI Provider */}
                <div className="space-y-3">
                  <Label>AI Provider</Label>
                  <Select value={settings.aiProvider} onValueChange={(value) => updateSetting('aiProvider', value as any)}>
                    <SelectTrigger className="w-48">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="openai">OpenAI (GPT-4)</SelectItem>
                      <SelectItem value="anthropic">Anthropic (Claude)</SelectItem>
                      <SelectItem value="gemini">Google (Gemini)</SelectItem>
                      <SelectItem value="together">Together AI</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <Separator />

                {/* AI Confidence */}
                <div className="space-y-3">
                  <Label>AI Confidence Threshold</Label>
                  <div className="flex items-center space-x-4">
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={settings.aiConfidence}
                      onChange={(e) => updateSetting('aiConfidence', parseInt(e.target.value))}
                      className="flex-1"
                    />
                    <span className="text-sm font-medium w-12">{settings.aiConfidence}%</span>
                  </div>
                  <p className="text-sm text-gray-500">
                    Higher values require more confident AI responses
                  </p>
                </div>

                <Separator />

                {/* Auto Enhance Content */}
                <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <Label>Auto-Enhance Content</Label>
                    <p className="text-sm text-gray-500">Automatically improve content quality</p>
                  </div>
                  <Switch
                    checked={settings.autoEnhanceContent}
                    onCheckedChange={(checked) => updateSetting('autoEnhanceContent', checked)}
                  />
                </div>
              </CardContent>
            </Card>

            {/* Privacy & Security */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Shield className="w-5 h-5" />
                  <span>Privacy & Security</span>
                </CardTitle>
                <CardDescription>
                  Control data collection and privacy settings
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Analytics */}
                <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <Label>Analytics</Label>
                    <p className="text-sm text-gray-500">Help improve the app with anonymous usage data</p>
                  </div>
                  <Switch
                    checked={settings.analytics}
                    onCheckedChange={(checked) => updateSetting('analytics', checked)}
                  />
                </div>

                <Separator />

                {/* Telemetry */}
                <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <Label>Telemetry</Label>
                    <p className="text-sm text-gray-500">Send performance and error data</p>
                  </div>
                  <Switch
                    checked={settings.telemetry}
                    onCheckedChange={(checked) => updateSetting('telemetry', checked)}
                  />
                </div>

                <Separator />

                {/* Data Retention */}
                <div className="space-y-3">
                  <Label>Data Retention (days)</Label>
                  <Select 
                    value={settings.dataRetention.toString()} 
                    onValueChange={(value) => updateSetting('dataRetention', parseInt(value))}
                  >
                    <SelectTrigger className="w-48">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="30">30 days</SelectItem>
                      <SelectItem value="90">90 days</SelectItem>
                      <SelectItem value="180">180 days</SelectItem>
                      <SelectItem value="365">1 year</SelectItem>
                      <SelectItem value="0">Keep forever</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>
            </Card>
          </div>
      </MainContent>
    </Layout>
  );
} 