import { useState } from "react";
import { 
  Palette, 
  Layout, 
  Settings, 
  Download, 
  ChevronLeft, 
  ChevronRight,
  Eye,
  EyeOff,
  GripVertical,
  Edit3
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { colorSchemes, layoutTemplates } from "../../data/sampleData";
import type { SectionConfig, ColorScheme, CaseStudyData } from "./types";

interface SidebarProps {
  isOpen: boolean;
  onToggle: () => void;
  sections: SectionConfig[];
  onToggleSection: (id: string) => void;
  colorScheme: ColorScheme;
  onColorSchemeChange: (scheme: ColorScheme) => void;
  selectedTemplate: string;
  onTemplateChange: (template: string) => void;
  data: CaseStudyData;
  onDataChange: (field: string, value: any) => void;
  onExportClick: () => void;
}

export function Sidebar({
  isOpen,
  onToggle,
  sections,
  onToggleSection,
  colorScheme,
  onColorSchemeChange,
  selectedTemplate,
  onTemplateChange,
  data,
  onDataChange,
  onExportClick
}: SidebarProps) {
  const [activeTab, setActiveTab] = useState("layout");

  if (!isOpen) {
    return (
      <div className="fixed left-0 top-0 h-full w-16 bg-white border-r border-gray-200 flex flex-col items-center py-4 z-50">
        <Button
          variant="ghost"
          size="sm"
          onClick={onToggle}
          className="mb-4"
        >
          <ChevronRight className="w-4 h-4" />
        </Button>
        <div className="space-y-4">
          <Button variant="ghost" size="sm" onClick={() => setActiveTab("layout")}>
            <Layout className="w-4 h-4" />
          </Button>
          <Button variant="ghost" size="sm" onClick={() => setActiveTab("design")}>
            <Palette className="w-4 h-4" />
          </Button>
          <Button variant="ghost" size="sm" onClick={() => setActiveTab("content")}>
            <Edit3 className="w-4 h-4" />
          </Button>
          <Button variant="ghost" size="sm" onClick={onExportClick}>
            <Download className="w-4 h-4" />
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed left-0 top-0 h-full w-80 bg-white border-r border-gray-200 flex flex-col z-50">
      {/* Header */}
      <div className="p-4 border-b border-gray-200 flex items-center justify-between">
        <h2 className="text-lg font-semibold text-gray-900">Case Study Editor</h2>
        <Button variant="ghost" size="sm" onClick={onToggle}>
          <ChevronLeft className="w-4 h-4" />
        </Button>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col">
        <TabsList className="grid w-full grid-cols-3 mx-4 mt-4">
          <TabsTrigger value="layout" className="text-xs">Layout</TabsTrigger>
          <TabsTrigger value="design" className="text-xs">Design</TabsTrigger>
          <TabsTrigger value="content" className="text-xs">Content</TabsTrigger>
        </TabsList>

        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {/* Layout Tab */}
          <TabsContent value="layout" className="space-y-4 mt-0">
            {/* Template Selection */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm">Layout Template</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {layoutTemplates.map((template: any) => (
                  <div
                    key={template.id}
                    className={`p-3 border rounded-lg cursor-pointer transition-colors ${
                      selectedTemplate === template.id
                        ? 'border-purple-500 bg-purple-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                    onClick={() => onTemplateChange(template.id)}
                  >
                    <div className="font-medium text-sm">{template.name}</div>
                    <div className="text-xs text-gray-500">{template.description}</div>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Sections */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm">Sections</CardTitle>
                <CardDescription className="text-xs">
                  Toggle sections on/off and reorder by dragging
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-2">
                {sections.map((section) => (
                  <div
                    key={section.id}
                    className="flex items-center justify-between p-2 border rounded-lg hover:bg-gray-50"
                  >
                    <div className="flex items-center space-x-2 flex-1">
                      <GripVertical className="w-3 h-3 text-gray-400" />
                      <span className="text-sm font-medium">{section.title}</span>
                    </div>
                    <Switch
                      checked={section.enabled}
                      onCheckedChange={() => onToggleSection(section.id)}

                    />
                  </div>
                ))}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Design Tab */}
          <TabsContent value="design" className="space-y-4 mt-0">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm">Color Scheme</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {Object.entries(colorSchemes).map(([key, scheme]: [string, any]) => (
                  <div
                    key={key}
                    className={`p-3 border rounded-lg cursor-pointer transition-colors ${
                      colorScheme === scheme
                        ? 'border-purple-500 bg-purple-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                    onClick={() => onColorSchemeChange(scheme)}
                  >
                    <div className="flex items-center space-x-3">
                      <div className="flex space-x-1">
                        <div 
                          className="w-4 h-4 rounded border"
                          style={{ backgroundColor: scheme.primary }}
                        />
                        <div 
                          className="w-4 h-4 rounded border"
                          style={{ backgroundColor: scheme.secondary }}
                        />
                        <div 
                          className="w-4 h-4 rounded border"
                          style={{ backgroundColor: scheme.accent }}
                        />
                      </div>
                      <span className="text-sm font-medium capitalize">
                        {key.replace(/([A-Z])/g, ' $1').trim()}
                      </span>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Content Tab */}
          <TabsContent value="content" className="space-y-4 mt-0">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm">Basic Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div>
                  <Label htmlFor="clientName" className="text-xs">Client Name</Label>
                  <Input
                    id="clientName"
                    value={data.clientName}
                    onChange={(e) => onDataChange("clientName", e.target.value)}
                    className="text-xs"
                  />
                </div>
                <div>
                  <Label htmlFor="problem" className="text-xs">Problem</Label>
                  <Textarea
                    id="problem"
                    value={data.problem}
                    onChange={(e) => onDataChange("problem", e.target.value)}
                    className="text-xs"
                    rows={3}
                  />
                </div>
                <div>
                  <Label htmlFor="objective" className="text-xs">Objective</Label>
                  <Textarea
                    id="objective"
                    value={data.objective}
                    onChange={(e) => onDataChange("objective", e.target.value)}
                    className="text-xs"
                    rows={3}
                  />
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </div>

        {/* Export Button */}
        <div className="p-4 border-t border-gray-200">
          <Button onClick={onExportClick} className="w-full">
            <Download className="w-4 h-4 mr-2" />
            Export Case Study
          </Button>
        </div>
      </Tabs>
    </div>
  );
}

export default Sidebar;