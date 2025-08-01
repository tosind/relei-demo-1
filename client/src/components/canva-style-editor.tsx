import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { 
  Type, 
  Image as ImageIcon, 
  Shapes, 
  Palette, 
  Layout, 
  Download, 
  Share2, 
  Plus, 
  Trash2, 
  Copy,
  AlignLeft,
  AlignCenter,
  AlignRight,
  Bold,
  Italic,
  Underline,
  FileText,
  Presentation,
  Mail,
  Eye,
  Save,
  Undo,
  Redo,
  Grid,
  ZoomIn,
  ZoomOut
} from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";

interface CanvaStyleEditorProps {
  caseStudy: any;
  onSave: (data: any) => void;
}

interface Element {
  id: string;
  type: 'text' | 'image' | 'shape' | 'heading';
  content: string;
  style: {
    x: number;
    y: number;
    width: number;
    height: number;
    fontSize?: number;
    fontWeight?: string;
    textAlign?: string;
    color?: string;
    backgroundColor?: string;
    borderRadius?: number;
  };
}

export default function CanvaStyleEditor({ caseStudy, onSave }: CanvaStyleEditorProps) {
  const [elements, setElements] = useState<Element[]>([
    {
      id: "1",
      type: "heading",
      content: caseStudy.title || "Case Study Title",
      style: {
        x: 50,
        y: 50,
        width: 500,
        height: 60,
        fontSize: 32,
        fontWeight: "bold",
        textAlign: "left",
        color: "#1f2937"
      }
    },
    {
      id: "2", 
      type: "text",
      content: `Client: ${caseStudy.company}\nIndustry: ${caseStudy.category}\nAuthor: ${caseStudy.author}`,
      style: {
        x: 50,
        y: 130,
        width: 300,
        height: 80,
        fontSize: 14,
        textAlign: "left",
        color: "#6b7280"
      }
    }
  ]);

  const [selectedElement, setSelectedElement] = useState<string | null>(null);
  const [dragState, setDragState] = useState<{ isDragging: boolean; elementId: string | null; offset: { x: number; y: number } }>({
    isDragging: false,
    elementId: null,
    offset: { x: 0, y: 0 }
  });
  const [zoom, setZoom] = useState(100);
  const canvasRef = useRef<HTMLDivElement>(null);

  const templates = [
    { id: "standard", name: "Standard Layout", icon: <Layout className="w-4 h-4" /> },
    { id: "modern", name: "Modern Design", icon: <Grid className="w-4 h-4" /> },
    { id: "minimal", name: "Minimal Style", icon: <FileText className="w-4 h-4" /> },
    { id: "presentation", name: "Presentation", icon: <Presentation className="w-4 h-4" /> }
  ];

  const textFormats = [
    { id: "heading", name: "Heading", size: 24, weight: "bold" },
    { id: "subheading", name: "Subheading", size: 18, weight: "semibold" },
    { id: "body", name: "Body Text", size: 14, weight: "normal" },
    { id: "caption", name: "Caption", size: 12, weight: "normal" }
  ];

  const colorPalette = [
    "#1f2937", "#374151", "#6b7280", "#9ca3af",
    "#3b82f6", "#1d4ed8", "#1e40af", "#1e3a8a",
    "#10b981", "#059669", "#047857", "#065f46",
    "#f59e0b", "#d97706", "#b45309", "#92400e",
    "#ef4444", "#dc2626", "#b91c1c", "#991b1b"
  ];

  const addElement = (type: Element['type']) => {
    const newElement: Element = {
      id: Date.now().toString(),
      type,
      content: type === 'text' ? 'New text element' : type === 'heading' ? 'New Heading' : '',
      style: {
        x: 100 + Math.random() * 200,
        y: 100 + Math.random() * 200,
        width: type === 'heading' ? 300 : 200,
        height: type === 'heading' ? 40 : 30,
        fontSize: type === 'heading' ? 24 : 14,
        fontWeight: type === 'heading' ? 'bold' : 'normal',
        textAlign: 'left',
        color: '#1f2937'
      }
    };
    setElements(prev => [...prev, newElement]);
    setSelectedElement(newElement.id);
  };

  const updateElement = (id: string, updates: Partial<Element>) => {
    setElements(prev => prev.map(el => 
      el.id === id ? { ...el, ...updates } : el
    ));
  };

  const updateElementStyle = (id: string, styleUpdates: Partial<Element['style']>) => {
    setElements(prev => prev.map(el => 
      el.id === id ? { ...el, style: { ...el.style, ...styleUpdates } } : el
    ));
  };

  const deleteElement = (id: string) => {
    setElements(prev => prev.filter(el => el.id !== id));
    setSelectedElement(null);
  };

  const handleMouseDown = (e: React.MouseEvent, elementId: string) => {
    e.preventDefault();
    setSelectedElement(elementId);
    
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;

    const element = elements.find(el => el.id === elementId);
    if (!element) return;

    setDragState({
      isDragging: true,
      elementId,
      offset: {
        x: e.clientX - rect.left - element.style.x,
        y: e.clientY - rect.top - element.style.y
      }
    });
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!dragState.isDragging || !dragState.elementId) return;

    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;

    const newX = e.clientX - rect.left - dragState.offset.x;
    const newY = e.clientY - rect.top - dragState.offset.y;

    updateElementStyle(dragState.elementId, {
      x: Math.max(0, newX),
      y: Math.max(0, newY)
    });
  };

  const handleMouseUp = () => {
    setDragState({
      isDragging: false,
      elementId: null,
      offset: { x: 0, y: 0 }
    });
  };

  const selectedElementData = elements.find(el => el.id === selectedElement);

  const exportDocument = () => {
    onSave({
      ...caseStudy,
      content: {
        ...caseStudy.content,
        canvaElements: elements,
        canvaSettings: { zoom }
      }
    });
  };

  return (
    <div className="h-screen flex bg-gray-50">
      {/* Left Sidebar - Tools */}
      <div className="w-64 bg-white border-r border-gray-200 flex flex-col">
        <div className="p-4 border-b">
          <h2 className="font-semibold text-gray-900">Design Tools</h2>
        </div>
        
        <ScrollArea className="flex-1">
          <div className="p-4 space-y-6">
            {/* Templates */}
            <div>
              <h3 className="text-sm font-medium text-gray-700 mb-3">Templates</h3>
              <div className="grid grid-cols-2 gap-2">
                {templates.map(template => (
                  <Button
                    key={template.id}
                    variant="outline"
                    size="sm"
                    className="h-16 flex flex-col items-center justify-center space-y-1"
                  >
                    {template.icon}
                    <span className="text-xs">{template.name}</span>
                  </Button>
                ))}
              </div>
            </div>

            {/* Elements */}
            <div>
              <h3 className="text-sm font-medium text-gray-700 mb-3">Elements</h3>
              <div className="space-y-2">
                <Button
                  variant="outline"
                  size="sm"
                  className="w-full justify-start"
                  onClick={() => addElement('heading')}
                >
                  <Type className="w-4 h-4 mr-2" />
                  Add Heading
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="w-full justify-start"
                  onClick={() => addElement('text')}
                >
                  <FileText className="w-4 h-4 mr-2" />
                  Add Text
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="w-full justify-start"
                  onClick={() => addElement('image')}
                >
                  <ImageIcon className="w-4 h-4 mr-2" />
                  Add Image
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="w-full justify-start"
                  onClick={() => addElement('shape')}
                >
                  <Shapes className="w-4 h-4 mr-2" />
                  Add Shape
                </Button>
              </div>
            </div>

            {/* Text Formats */}
            <div>
              <h3 className="text-sm font-medium text-gray-700 mb-3">Text Styles</h3>
              <div className="space-y-1">
                {textFormats.map(format => (
                  <Button
                    key={format.id}
                    variant="ghost"
                    size="sm"
                    className="w-full justify-start text-left"
                    style={{ 
                      fontSize: `${Math.min(format.size, 14)}px`,
                      fontWeight: format.weight 
                    }}
                    onClick={() => {
                      if (selectedElement) {
                        updateElementStyle(selectedElement, {
                          fontSize: format.size,
                          fontWeight: format.weight
                        });
                      }
                    }}
                  >
                    {format.name}
                  </Button>
                ))}
              </div>
            </div>

            {/* Colors */}
            <div>
              <h3 className="text-sm font-medium text-gray-700 mb-3">Colors</h3>
              <div className="grid grid-cols-4 gap-2">
                {colorPalette.map(color => (
                  <button
                    key={color}
                    className="w-8 h-8 rounded border border-gray-200 hover:scale-110 transition-transform"
                    style={{ backgroundColor: color }}
                    onClick={() => {
                      if (selectedElement) {
                        updateElementStyle(selectedElement, { color });
                      }
                    }}
                  />
                ))}
              </div>
            </div>
          </div>
        </ScrollArea>
      </div>

      {/* Main Canvas Area */}
      <div className="flex-1 flex flex-col">
        {/* Top Toolbar */}
        <div className="bg-white border-b border-gray-200 p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <Button variant="ghost" size="sm">
                  <Undo className="w-4 h-4" />
                </Button>
                <Button variant="ghost" size="sm">
                  <Redo className="w-4 h-4" />
                </Button>
              </div>
              
              <Separator orientation="vertical" className="h-6" />
              
              <div className="flex items-center space-x-2">
                <Button variant="ghost" size="sm">
                  <Bold className="w-4 h-4" />
                </Button>
                <Button variant="ghost" size="sm">
                  <Italic className="w-4 h-4" />
                </Button>
                <Button variant="ghost" size="sm">
                  <Underline className="w-4 h-4" />
                </Button>
              </div>

              <Separator orientation="vertical" className="h-6" />

              <div className="flex items-center space-x-2">
                <Button variant="ghost" size="sm">
                  <AlignLeft className="w-4 h-4" />
                </Button>
                <Button variant="ghost" size="sm">
                  <AlignCenter className="w-4 h-4" />
                </Button>
                <Button variant="ghost" size="sm">
                  <AlignRight className="w-4 h-4" />
                </Button>
              </div>
            </div>

            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <Button variant="ghost" size="sm">
                  <ZoomOut className="w-4 h-4" />
                </Button>
                <span className="text-sm font-medium min-w-16 text-center">{zoom}%</span>
                <Button variant="ghost" size="sm">
                  <ZoomIn className="w-4 h-4" />
                </Button>
              </div>

              <Separator orientation="vertical" className="h-6" />

              <Button variant="outline" size="sm">
                <Eye className="w-4 h-4 mr-2" />
                Preview
              </Button>
              
              <Button onClick={exportDocument} size="sm">
                <Save className="w-4 h-4 mr-2" />
                Save
              </Button>
              
              <Button variant="outline" size="sm">
                <Download className="w-4 h-4 mr-2" />
                Export
              </Button>
            </div>
          </div>
        </div>

        {/* Canvas */}
        <div className="flex-1 p-8 bg-gray-100 overflow-auto">
          <div className="flex justify-center">
            <div 
              ref={canvasRef}
              className="bg-white shadow-lg rounded-lg relative"
              style={{ 
                width: 800 * (zoom / 100), 
                height: 1000 * (zoom / 100),
                minHeight: '600px'
              }}
              onMouseMove={handleMouseMove}
              onMouseUp={handleMouseUp}
              onMouseLeave={handleMouseUp}
            >
              {elements.map(element => (
                <div
                  key={element.id}
                  className={`absolute cursor-move border-2 transition-all ${
                    selectedElement === element.id 
                      ? 'border-purple-500 border-dashed' 
                      : 'border-transparent hover:border-gray-300'
                  }`}
                  style={{
                    left: element.style.x * (zoom / 100),
                    top: element.style.y * (zoom / 100),
                    width: element.style.width * (zoom / 100),
                    height: element.style.height * (zoom / 100),
                    fontSize: (element.style.fontSize || 14) * (zoom / 100),
                    fontWeight: element.style.fontWeight,
                    textAlign: element.style.textAlign as any,
                    color: element.style.color,
                    backgroundColor: element.style.backgroundColor
                  }}
                  onMouseDown={(e) => handleMouseDown(e, element.id)}
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedElement(element.id);
                  }}
                >
                  {element.type === 'text' || element.type === 'heading' ? (
                    <div 
                      className="w-full h-full p-2 outline-none resize-none bg-transparent"
                      contentEditable
                      suppressContentEditableWarning
                      onBlur={(e) => {
                        updateElement(element.id, { content: e.currentTarget.textContent || '' });
                      }}
                    >
                      {element.content}
                    </div>
                  ) : element.type === 'image' ? (
                    <div className="w-full h-full bg-gray-200 border-2 border-dashed border-gray-400 flex items-center justify-center">
                      <ImageIcon className="w-8 h-8 text-gray-400" />
                    </div>
                  ) : (
                    <div className="w-full h-full bg-blue-100 border-2 border-blue-300 rounded" />
                  )}
                  
                  {selectedElement === element.id && (
                    <Button
                      variant="destructive"
                      size="sm"
                      className="absolute -top-2 -right-2 w-6 h-6 p-0"
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteElement(element.id);
                      }}
                    >
                      <Trash2 className="w-3 h-3" />
                    </Button>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Right Sidebar - Properties */}
      <div className="w-64 bg-white border-l border-gray-200">
        <div className="p-4 border-b">
          <h2 className="font-semibold text-gray-900">Properties</h2>
        </div>
        
        <ScrollArea className="flex-1">
          <div className="p-4 space-y-6">
            {selectedElementData ? (
              <>
                <div>
                  <h3 className="text-sm font-medium text-gray-700 mb-3">Element Properties</h3>
                  <div className="space-y-3">
                    <div>
                      <label className="text-xs text-gray-600 mb-1 block">Content</label>
                      {selectedElementData.type === 'text' || selectedElementData.type === 'heading' ? (
                        <Textarea
                          value={selectedElementData.content}
                          onChange={(e) => updateElement(selectedElementData.id, { content: e.target.value })}
                          className="min-h-20"
                        />
                      ) : (
                        <Input
                          value={selectedElementData.content}
                          onChange={(e) => updateElement(selectedElementData.id, { content: e.target.value })}
                        />
                      )}
                    </div>
                    
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="text-xs text-gray-600 mb-1 block">Width</label>
                        <Input
                          type="number"
                          value={selectedElementData.style.width}
                          onChange={(e) => updateElementStyle(selectedElementData.id, { width: Number(e.target.value) })}
                        />
                      </div>
                      <div>
                        <label className="text-xs text-gray-600 mb-1 block">Height</label>
                        <Input
                          type="number"
                          value={selectedElementData.style.height}
                          onChange={(e) => updateElementStyle(selectedElementData.id, { height: Number(e.target.value) })}
                        />
                      </div>
                    </div>

                    {(selectedElementData.type === 'text' || selectedElementData.type === 'heading') && (
                      <>
                        <div>
                          <label className="text-xs text-gray-600 mb-1 block">Font Size</label>
                          <Slider
                            value={[selectedElementData.style.fontSize || 14]}
                            onValueChange={([value]) => updateElementStyle(selectedElementData.id, { fontSize: value })}
                            min={8}
                            max={72}
                            step={1}
                            className="mt-2"
                          />
                          <div className="text-xs text-gray-500 mt-1">{selectedElementData.style.fontSize || 14}px</div>
                        </div>

                        <div>
                          <label className="text-xs text-gray-600 mb-1 block">Text Align</label>
                          <Select
                            value={selectedElementData.style.textAlign || 'left'}
                            onValueChange={(value) => updateElementStyle(selectedElementData.id, { textAlign: value })}
                          >
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="left">Left</SelectItem>
                              <SelectItem value="center">Center</SelectItem>
                              <SelectItem value="right">Right</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </>
                    )}
                  </div>
                </div>
              </>
            ) : (
              <div className="text-center py-8">
                <Type className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                <p className="text-sm text-gray-500">Select an element to edit properties</p>
              </div>
            )}
          </div>
        </ScrollArea>
      </div>
    </div>
  );
}