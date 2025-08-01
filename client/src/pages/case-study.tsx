import { useParams } from "wouter";
import { useState, useEffect, useRef } from "react";
import { Sparkles, MoreHorizontal, ChevronRight, Home, ChevronDown, FileText, Edit3, Image, File, X, Bold, Italic, Underline, AlignLeft, AlignCenter, AlignRight, List, ListOrdered, Link, ImageIcon, Type, Highlighter, Minus, Download, Palette, Layout, Layers, GripVertical, BookOpen } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { useLocation } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { DragDropContext, Droppable, Draggable } from "react-beautiful-dnd";
import { DndContext, closestCenter, KeyboardSensor, PointerSensor, useSensor, useSensors } from "@dnd-kit/core";
import { arrayMove, SortableContext, sortableKeyboardCoordinates, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { SortableItem } from "@/components/SortableItem";
import { TemplateRenderer } from "@/components/canva-editor/TemplateRenderer";
import { ExportPanel } from "@/components/canva-editor/ExportPanel";
import { BreadcrumbNav } from "@/components/BreadcrumbNav";
import ContextualAIAssistant from "@/components/contextual-ai-assistant";
// @ts-ignore
import { sampleCaseStudy, colorSchemes } from "@/data/sampleData";
import type { SectionConfig, CaseStudyData, ColorScheme } from "@/components/canva-editor/types";

export default function CaseStudy() {
  const { id } = useParams<{ id?: string }>();
  const [, setLocation] = useLocation();
  const [isAISidebarOpen, setIsAISidebarOpen] = useState(true);
  const [isAnimating, setIsAnimating] = useState(false);
  const [selectedFont, setSelectedFont] = useState("Inter");
  const [selectedSize, setSelectedSize] = useState("16px");
  const [selectedColor, setSelectedColor] = useState("#000000");
  const [selectedHighlight, setSelectedHighlight] = useState("#FFFF00");
  const [showColorPicker, setShowColorPicker] = useState(false);
  const [showHighlightPicker, setShowHighlightPicker] = useState(false);
  const [content, setContent] = useState('');
  const editorRef = useRef<HTMLDivElement>(null);
  const [isGeneratingSlides, setIsGeneratingSlides] = useState(false);
  
  // Case Study Sections State
  const [caseStudySections, setCaseStudySections] = useState([
    { id: "title", title: "Case Study Title", content: "<h1>Case Study Title</h1>", enabled: true },
    { id: "problem", title: "Problem / Objective", content: "<h2>Problem / Objective</h2><p class=\"text-gray-400\">Describe the problem you were trying to solve or the objective you were working towards...</p>", enabled: true },
    { id: "constraints", title: "Constraints / Requirements", content: "<h2>Constraints / Requirements</h2><p class=\"text-gray-400\">Outline any constraints, limitations, or specific requirements that shaped your approach...</p>", enabled: true },
    { id: "approach", title: "Approach / Strategy", content: "<h2>Approach / Strategy</h2><p class=\"text-gray-400\">Explain your overall approach and strategy for tackling the problem...</p>", enabled: true },
    { id: "solution", title: "Solution", content: "<h2>Solution</h2><p class=\"text-gray-400\">Detail the solution you developed or implemented...</p>", enabled: true },
    { id: "implementation", title: "Implementation / Execution", content: "<h2>Implementation / Execution</h2><p class=\"text-gray-400\">Describe how you executed the solution and any challenges faced during implementation...</p>", enabled: true },
    { id: "results", title: "Results / Impact", content: "<h2>Results / Impact</h2><p class=\"text-gray-400\">Share the outcomes, results, and impact of your work...</p>", enabled: true },
    { id: "learnings", title: "Key Learnings / Next Steps", content: "<h2>Key Learnings / Next Steps</h2><p class=\"text-gray-400\">Reflect on what you learned and outline potential next steps or recommendations...</p>", enabled: true }
  ]);
  
  // Contextual AI Assistant States
  const [showContextualAI, setShowContextualAI] = useState(false);
  const [selectedText, setSelectedText] = useState('');
  const [cursorPosition, setCursorPosition] = useState(0);
  const [aiAssistantPosition, setAiAssistantPosition] = useState({ x: 0, y: 0 });
  
  // Canva Editor Integration States
  const [viewMode, setViewMode] = useState<'editor' | 'template'>('editor');
  const [selectedTemplate, setSelectedTemplate] = useState("card-layout");
  const [colorScheme, setColorScheme] = useState<ColorScheme>(colorSchemes.blueModern);
  const [isExportPanelOpen, setIsExportPanelOpen] = useState(false);
  const [sections, setSections] = useState<SectionConfig[]>([
    { id: "company-header", title: "Company Header", type: "company-header", enabled: true },
    { id: "table-of-contents", title: "Table of Contents", type: "table-of-contents", enabled: true },
    { id: "company-overview", title: "Company Overview", type: "company-overview", enabled: true },
    { id: "challenges-objectives", title: "Challenges & Objectives", type: "challenges-objectives", enabled: true },
    { id: "swot", title: "SWOT Analysis", type: "swot", enabled: true },
    { id: "competitor-analysis", title: "Competitor Analysis", type: "competitor-analysis", enabled: true },
    { id: "cost-structure", title: "Cost Structure", type: "cost-structure", enabled: true },
    { id: "problem-statement", title: "Problem Statement", type: "problem-statement", enabled: true },
    { id: "proposed-solutions", title: "Proposed Solutions", type: "proposed-solutions", enabled: true },
    { id: "recommendations", title: "Recommendations", type: "recommendations", enabled: true },
    { id: "references", title: "References", type: "references", enabled: true },
    { id: "contact-us", title: "Contact Us", type: "contact-us", enabled: true }
  ]);

  const layoutTemplates = [
    { id: "card-layout", name: "Card Layout", description: "Clean cards with spacing" },
    { id: "split-layout", name: "Split Layout", description: "Two-column design" },
    { id: "timeline-layout", name: "Timeline", description: "Progressive flow" },
    { id: "full-width-layout", name: "Full Width", description: "Maximum space usage" }
  ];

  // Fetch case study data
  const { data: caseStudy, isLoading } = useQuery({
    queryKey: ['/api/case-studies', id],
    enabled: !!id,
  });

  // Update content when case study loads
  useEffect(() => {
    if (caseStudy && typeof caseStudy === 'object' && 'content' in caseStudy && caseStudy.content) {
      try {
        if (typeof caseStudy.content === 'string') {
          if (caseStudy.content.includes('{"sections":') || caseStudy.content.includes('"formatRequirements":')) {
            setContent('');
            if (editorRef.current) {
              editorRef.current.innerHTML = '';
            }
          } else {
            setContent(caseStudy.content);
            if (editorRef.current) {
              editorRef.current.innerHTML = caseStudy.content;
            }
          }
        } else {
          setContent('');
          if (editorRef.current) {
            editorRef.current.innerHTML = '';
          }
        }
      } catch (error) {
        console.warn('Error parsing case study content:', error);
        setContent('');
        if (editorRef.current) {
          editorRef.current.innerHTML = '';
        }
      }
    }
  }, [caseStudy]);

  const toggleAISidebar = () => {
    setIsAnimating(true);
    setIsAISidebarOpen(!isAISidebarOpen);
    setTimeout(() => {
      setIsAnimating(false);
    }, 300);
  };

  // Handle text selection for contextual AI assistant
  const handleTextSelection = () => {
    setTimeout(() => {
      const selection = window.getSelection();
      if (selection && selection.toString().trim().length > 0) {
        const selectedText = selection.toString().trim();
        const range = selection.getRangeAt(0);
        const rect = range.getBoundingClientRect();
        
        setSelectedText(selectedText);
        setAiAssistantPosition({
          x: rect.left + window.scrollX,
          y: rect.bottom + window.scrollY
        });
        setShowContextualAI(true);
      } else {
        setShowContextualAI(false);
        setSelectedText('');
      }
    }, 100);
  };

  // Apply AI suggestion to editor
  const handleApplyAISuggestion = (suggestion: string, startPos?: number, endPos?: number) => {
    const selection = window.getSelection();
    if (selection && selection.rangeCount > 0) {
      const range = selection.getRangeAt(0);
      range.deleteContents();
      const textNode = document.createTextNode(suggestion);
      range.insertNode(textNode);
      selection.removeAllRanges();
    }
    setShowContextualAI(false);
    setSelectedText('');
  };

  // Dismiss contextual AI assistant
  const handleDismissContextualAI = () => {
    setShowContextualAI(false);
    setSelectedText('');
  };

  const handleFormatting = (command: string, value?: string) => {
    const selection = window.getSelection();
    if (!selection?.rangeCount) return;
    
    try {
      switch(command) {
        case 'bold':
          document.execCommand('bold', false);
          break;
        case 'italic':
          document.execCommand('italic', false);
          break;
        case 'underline':
          document.execCommand('underline', false);
          break;
        case 'justifyLeft':
          document.execCommand('justifyLeft', false);
          break;
        case 'justifyCenter':
          document.execCommand('justifyCenter', false);
          break;
        case 'justifyRight':
          document.execCommand('justifyRight', false);
          break;
        case 'insertUnorderedList':
          document.execCommand('insertUnorderedList', false);
          break;
        case 'insertOrderedList':
          document.execCommand('insertOrderedList', false);
          break;
        case 'createLink':
          if (value) {
            document.execCommand('createLink', false, value);
          }
          break;
        case 'insertImage':
          if (value) {
            document.execCommand('insertImage', false, value);
          }
          break;
        case 'fontSize':
          if (value) {
            document.execCommand('fontSize', false, '3');
            const fontElements = document.querySelectorAll('font[size="3"]');
            fontElements.forEach(el => {
              el.removeAttribute('size');
              (el as HTMLElement).style.fontSize = value;
            });
          }
          break;
        case 'fontName':
          if (value) {
            document.execCommand('fontName', false, value);
          }
          break;
        case 'foreColor':
          if (value) {
            document.execCommand('foreColor', false, value);
          }
          break;
        case 'hiliteColor':
          if (value) {
            document.execCommand('hiliteColor', false, value);
          }
          break;
        case 'strikeThrough':
          document.execCommand('strikeThrough', false);
          break;
        default:
          document.execCommand(command, false, value);
      }
    } catch (error) {
      console.warn('Command not supported:', command, error);
    }
  };

  const addMandatorySections = () => {
    const sectionsHTML = `
      <h1>Case Study Title</h1>
      
      <h2>Problem / Objective</h2>
      <p class="text-gray-400">Describe the problem you were trying to solve or the objective you were working towards...</p>
      
      <h2>Constraints / Requirements</h2>
      <p class="text-gray-400">Outline any constraints, limitations, or specific requirements that shaped your approach...</p>
      
      <h2>Approach / Strategy</h2>
      <p class="text-gray-400">Explain your overall approach and strategy for tackling the problem...</p>
      
      <h2>Solution</h2>
      <p class="text-gray-400">Detail the solution you developed or implemented...</p>
      
      <h2>Implementation / Execution</h2>
      <p class="text-gray-400">Describe how you executed the solution and any challenges faced during implementation...</p>
      
      <h2>Results / Impact</h2>
      <p class="text-gray-400">Share the outcomes, results, and impact of your work...</p>
      
      <h2>Key Learnings / Next Steps</h2>
      <p class="text-gray-400">Reflect on what you learned and outline potential next steps or recommendations...</p>
    `;
    setContent(sectionsHTML);
    if (editorRef.current) {
      editorRef.current.innerHTML = sectionsHTML;
      editorRef.current.focus();
    }
  };

  // DnD Kit setup
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  // Canva Editor Functions
  const handleDragEnd = (result: any) => {
    if (!result.destination) return;
    
    const sourceIndex = result.source.index;
    const destinationIndex = result.destination.index;
    
    if (sourceIndex === destinationIndex) return;
    
    setSections(prev => {
      const items = Array.from(prev);
      const [reorderedItem] = items.splice(sourceIndex, 1);
      items.splice(destinationIndex, 0, reorderedItem);
      return items;
    });
  };

  // Handle drag end for case study sections in editor view
  const handleCaseStudyDragEnd = (event: any) => {
    const { active, over } = event;

    if (active && over && active.id !== over.id) {
      setCaseStudySections((items) => {
        const oldIndex = items.findIndex((item) => item.id === active.id);
        const newIndex = items.findIndex((item) => item.id === over.id);

        if (oldIndex !== -1 && newIndex !== -1) {
          const newItems = arrayMove(items, oldIndex, newIndex);
          
          // Update content to reflect new order
          const combinedContent = newItems
            .filter(section => section.enabled)
            .map(section => section.content)
            .join('\n\n');
          setContent(combinedContent);
          
          return newItems;
        }
        return items;
      });
    }
  };

  const toggleSection = (sectionId: string) => {
    setSections(prev => prev.map(section => 
      section.id === sectionId 
        ? { ...section, enabled: !section.enabled }
        : section
    ));
  };

  // Generate slides mutation
  const generateSlidesMutation = useMutation({
    mutationFn: async (caseStudyId: string) => {
      return apiRequest(`/api/case-studies/${caseStudyId}/generate-slides`, {
        method: 'POST',
        body: JSON.stringify({ content }),
        headers: {
          'Content-Type': 'application/json'
        }
      });
    },
    onSuccess: (data) => {
      const link = document.createElement('a');
      link.href = data.downloadUrl;
      link.download = `case-study-slides-${id}.pptx`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setIsGeneratingSlides(false);
    },
    onError: (error) => {
      console.error('Error generating slides:', error);
      setIsGeneratingSlides(false);
    },
  });

  const handleGenerateSlides = () => {
    if (!id || !content.trim()) {
      alert('Please add some content to your case study before generating slides.');
      return;
    }
    setIsGeneratingSlides(true);
    generateSlidesMutation.mutate(id);
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4 flex-shrink-0">
        <div className="flex items-center justify-between">
          {/* Breadcrumb Navigation */}
          <nav className="flex items-center gap-2 text-sm">
            <Button 
              variant="ghost" 
              size="sm" 
              className="h-8 px-2 text-gray-500 hover:text-gray-700"
              onClick={() => setLocation("/")}
            >
              <Home className="h-4 w-4" />
            </Button>
            <ChevronRight className="h-4 w-4 text-gray-400" />
            <button 
              onClick={() => setLocation("/")}
              className="text-gray-500 hover:text-gray-700 transition-colors"
            >
              Case studies
            </button>
            <ChevronRight className="h-4 w-4 text-gray-400" />
            <span className="text-gray-900 font-medium">
              Edit
            </span>
          </nav>
          
          <div className="flex items-center gap-3">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm">
                  View other formats
                  <ChevronDown className="h-4 w-4 ml-2" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48">
                <DropdownMenuItem 
                  className="flex items-center gap-2 cursor-pointer"
                  onClick={() => setLocation(`/case-study/${id}/slides`)}
                >
                  <FileText className="h-4 w-4" />
                  Case study slides
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
            <Button
              variant={viewMode === 'template' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setViewMode(viewMode === 'editor' ? 'template' : 'editor')}
              className="mr-2"
            >
              <Layout className="h-4 w-4 mr-2" />
              {viewMode === 'editor' ? 'Template View' : 'Editor View'}
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsExportPanelOpen(true)}
              className="mr-2"
            >
              <Download className="h-4 w-4 mr-2" />
              Export
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={toggleAISidebar}
              className={`mr-2 transition-all duration-200 ease-in-out transform ${
                isAISidebarOpen 
                  ? "bg-purple-50 border-purple-200 text-purple-700 scale-105 shadow-md" 
                  : "hover:scale-105 hover:shadow-sm"
              } ${
                isAnimating ? "scale-95" : ""
              }`}
            >
              <Sparkles className={`h-4 w-4 mr-2 transition-all duration-200 ${
                isAISidebarOpen ? "text-purple-600 animate-pulse" : ""
              }`} />
              AI writing assistant
            </Button>
            <Button size="sm" style={{ backgroundColor: '#7F56D9', color: '#fff' }}>
              Save
            </Button>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex flex-1 overflow-hidden">
        {/* Template View Sidebar */}
        {viewMode === 'template' && (
          <div className="w-80 bg-white border-r border-gray-200 flex-shrink-0 overflow-y-auto">
            <div className="p-4 space-y-4">
              {/* Layout Templates */}
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm flex items-center">
                    <Layout className="w-4 h-4 mr-2" />
                    Layout Template
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  {layoutTemplates.map((template) => (
                    <div
                      key={template.id}
                      className={`p-3 border rounded-lg cursor-pointer transition-colors ${
                        selectedTemplate === template.id
                          ? "border-purple-500 bg-purple-50"
                          : "border-gray-200 hover:border-gray-300"
                      }`}
                      onClick={() => setSelectedTemplate(template.id)}
                    >
                      <div className="font-medium text-sm">{template.name}</div>
                      <div className="text-xs text-gray-500 mt-1">{template.description}</div>
                    </div>
                  ))}
                </CardContent>
              </Card>

              {/* Color Schemes */}
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm flex items-center">
                    <Palette className="w-4 h-4 mr-2" />
                    Color Scheme
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {Object.entries(colorSchemes).map(([key, scheme]: [string, any]) => (
                    <div
                      key={key}
                      className={`p-3 border rounded-lg cursor-pointer transition-colors ${
                        colorScheme === scheme
                          ? "border-purple-500 bg-purple-50"
                          : "border-gray-200 hover:border-gray-300"
                      }`}
                      onClick={() => setColorScheme(scheme)}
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
                        <span className="text-sm font-medium">{key}</span>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>

              {/* Sections */}
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm flex items-center">
                    <Layers className="w-4 h-4 mr-2" />
                    Sections
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <DragDropContext onDragEnd={handleDragEnd}>
                    <Droppable droppableId="sections">
                      {(provided, snapshot) => (
                        <div 
                          {...provided.droppableProps} 
                          ref={provided.innerRef}
                          className={`transition-all duration-200 ${snapshot.isDraggingOver ? 'bg-purple-50 border-2 border-purple-200 border-dashed rounded-lg p-2' : ''}`}
                        >
                          {sections.map((section, index) => (
                            <Draggable key={section.id} draggableId={section.id} index={index}>
                              {(provided, snapshot) => (
                                <div
                                  ref={provided.innerRef}
                                  {...provided.draggableProps}
                                  className={`flex items-center justify-between p-3 border rounded-lg mb-2 bg-white transition-all duration-200 shadow-sm ${
                                    snapshot.isDragging 
                                      ? 'shadow-lg rotate-2 bg-purple-50 border-purple-300 scale-105' 
                                      : 'hover:bg-gray-50 hover:shadow-md'
                                  }`}
                                >
                                  <div className="flex items-center">
                                    <div 
                                      {...provided.dragHandleProps}
                                      className="mr-3 p-1 hover:bg-gray-200 rounded cursor-grab active:cursor-grabbing"
                                    >
                                      <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                                      </svg>
                                    </div>
                                    <span className="text-sm font-medium">{section.title}</span>
                                  </div>
                                  <Switch
                                    checked={section.enabled}
                                    onCheckedChange={() => toggleSection(section.id)}
                                  />
                                </div>
                              )}
                            </Draggable>
                          ))}
                          {provided.placeholder}
                        </div>
                      )}
                    </Droppable>
                  </DragDropContext>
                </CardContent>
              </Card>
            </div>
          </div>
        )}

        {/* Main Content */}
        <div className={`flex-1 overflow-y-auto transition-all duration-300 ease-in-out ${
          isAISidebarOpen ? "transform" : ""
        }`}>
          <div className="p-6">
            {viewMode === 'template' ? (
              <div className="space-y-4">
                {sections
                  .filter(s => s.enabled)
                  .map((section, index) => (
                    <div 
                      key={`${section.id}-${index}`} 
                      className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden"
                    >
                      <div className="bg-gray-50 px-4 py-2 border-b border-gray-200">
                        <div className="flex items-center justify-between">
                          <h3 className="text-sm font-medium text-gray-800">{section.title}</h3>
                          <span className="text-xs text-gray-500">Section {index + 1}</span>
                        </div>
                      </div>
                      <TemplateRenderer 
                        data={sampleCaseStudy as CaseStudyData}
                        section={section}
                        colorScheme={colorScheme}
                        template={selectedTemplate}
                      />
                    </div>
                  ))}
                {sections.filter(s => s.enabled).length === 0 && (
                  <div className="bg-gray-50 rounded-lg p-8 text-center border-2 border-dashed border-gray-300">
                    <div className="flex flex-col items-center">
                      <svg className="w-12 h-12 text-gray-400 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                      <p className="text-gray-500 font-medium">No sections enabled</p>
                      <p className="text-gray-400 text-sm mt-1">Enable sections from the sidebar to preview them here</p>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="bg-white rounded-lg shadow-sm">
                <div className="p-6">
                  {/* Rich Text Editor */}
                  <div className="border border-gray-200 rounded-lg overflow-hidden">
                    {/* Toolbar */}
                    <div className="bg-white border-b border-gray-200 px-4 py-2">
                      <div className="flex items-center gap-1 flex-wrap">
                        {/* Font Family */}
                        <div className="flex items-center gap-1 px-2 py-1 border border-gray-200 rounded bg-white">
                          <Type className="h-4 w-4 text-gray-400" />
                          <select 
                            value={selectedFont} 
                            onChange={(e) => {
                              setSelectedFont(e.target.value);
                              handleFormatting('fontName', e.target.value);
                            }}
                            className="text-sm border-none outline-none bg-transparent"
                          >
                            <option value="Inter">Inter</option>
                            <option value="Arial">Arial</option>
                            <option value="Helvetica">Helvetica</option>
                            <option value="Times New Roman">Times</option>
                            <option value="Georgia">Georgia</option>
                          </select>
                        </div>

                        {/* Font Size */}
                        <div className="flex items-center gap-1 px-2 py-1 border border-gray-200 rounded bg-white">
                          <select 
                            value={selectedSize} 
                            onChange={(e) => {
                              setSelectedSize(e.target.value);
                              handleFormatting('fontSize', e.target.value);
                            }}
                            className="text-sm border-none outline-none bg-transparent"
                          >
                            <option value="12px">12</option>
                            <option value="14px">14</option>
                            <option value="16px">16</option>
                            <option value="18px">18</option>
                            <option value="20px">20</option>
                            <option value="24px">24</option>
                          </select>
                        </div>

                        <div className="w-px h-6 bg-gray-300 mx-1"></div>

                        {/* Text Formatting */}
                        <button 
                          onClick={() => handleFormatting("bold")} 
                          className="h-8 w-8 p-0 hover:bg-gray-100 rounded flex items-center justify-center"
                        >
                          <Bold className="h-4 w-4 text-gray-600" />
                        </button>
                        <button 
                          onClick={() => handleFormatting("italic")} 
                          className="h-8 w-8 p-0 hover:bg-gray-100 rounded flex items-center justify-center"
                        >
                          <Italic className="h-4 w-4 text-gray-600" />
                        </button>
                        <button 
                          onClick={() => handleFormatting("underline")} 
                          className="h-8 w-8 p-0 hover:bg-gray-100 rounded flex items-center justify-center"
                        >
                          <Underline className="h-4 w-4 text-gray-600" />
                        </button>
                        <button 
                          onClick={() => handleFormatting("strikeThrough")} 
                          className="h-8 w-8 p-0 hover:bg-gray-100 rounded flex items-center justify-center"
                        >
                          <Minus className="h-4 w-4 text-gray-600" />
                        </button>

                        <div className="w-px h-6 bg-gray-300 mx-1"></div>

                        {/* Text Color */}
                        <div className="relative">
                          <button 
                            onClick={() => {
                              setShowColorPicker(!showColorPicker);
                              setShowHighlightPicker(false);
                            }}
                            className="h-8 w-8 p-0 hover:bg-gray-100 rounded flex items-center justify-center relative"
                          >
                            <Type className="h-4 w-4 text-gray-600" />
                            <div 
                              className="absolute bottom-0 left-1/2 transform -translate-x-1/2 w-4 h-1 rounded-sm"
                              style={{ backgroundColor: selectedColor }}
                            ></div>
                          </button>
                          {showColorPicker && (
                            <div className="absolute top-10 left-0 bg-white border border-gray-200 rounded-lg p-2 shadow-lg z-50">
                              <div className="grid grid-cols-6 gap-1">
                                {['#000000', '#FF0000', '#00FF00', '#0000FF', '#FFFF00', '#FF00FF', '#00FFFF', '#FFA500', '#800080', '#008000', '#000080', '#800000'].map(color => (
                                  <button
                                    key={color}
                                    className="w-6 h-6 rounded border hover:scale-110 transition-transform"
                                    style={{ backgroundColor: color }}
                                    onClick={() => {
                                      setSelectedColor(color);
                                      handleFormatting('foreColor', color);
                                      setShowColorPicker(false);
                                    }}
                                  />
                                ))}
                              </div>
                            </div>
                          )}
                        </div>

                        {/* Highlight Color */}
                        <div className="relative">
                          <button 
                            onClick={() => {
                              setShowHighlightPicker(!showHighlightPicker);
                              setShowColorPicker(false);
                            }}
                            className="h-8 w-8 p-0 hover:bg-gray-100 rounded flex items-center justify-center relative"
                          >
                            <Type className="h-4 w-4 text-gray-600" />
                            <div 
                              className="absolute bottom-0 left-1/2 transform -translate-x-1/2 w-4 h-1 rounded-sm"
                              style={{ backgroundColor: selectedHighlight }}
                            ></div>
                          </button>
                          {showHighlightPicker && (
                            <div className="absolute top-10 left-0 bg-white border border-gray-200 rounded-lg p-2 shadow-lg z-50">
                              <div className="grid grid-cols-6 gap-1">
                                {['#FFFF00', '#00FF00', '#00FFFF', '#FF00FF', '#FFA500', '#FF0000', '#FFCCCB', '#ADD8E6', '#90EE90', '#FFB6C1', '#DDA0DD', '#F0E68C'].map(color => (
                                  <button
                                    key={color}
                                    className="w-6 h-6 rounded border hover:scale-110 transition-transform"
                                    style={{ backgroundColor: color }}
                                    onClick={() => {
                                      setSelectedHighlight(color);
                                      handleFormatting('hiliteColor', color);
                                      setShowHighlightPicker(false);
                                    }}
                                  />
                                ))}
                              </div>
                            </div>
                          )}
                        </div>

                        <div className="w-px h-6 bg-gray-300 mx-1"></div>

                        {/* Alignment */}
                        <button 
                          onClick={() => handleFormatting("justifyLeft")} 
                          className="h-8 w-8 p-0 hover:bg-gray-100 rounded flex items-center justify-center"
                        >
                          <AlignLeft className="h-4 w-4 text-gray-600" />
                        </button>
                        <button 
                          onClick={() => handleFormatting("justifyCenter")} 
                          className="h-8 w-8 p-0 hover:bg-gray-100 rounded flex items-center justify-center"
                        >
                          <AlignCenter className="h-4 w-4 text-gray-600" />
                        </button>
                        <button 
                          onClick={() => handleFormatting("justifyRight")} 
                          className="h-8 w-8 p-0 hover:bg-gray-100 rounded flex items-center justify-center"
                        >
                          <AlignRight className="h-4 w-4 text-gray-600" />
                        </button>

                        <div className="w-px h-6 bg-gray-300 mx-1"></div>

                        {/* Lists */}
                        <button 
                          onClick={() => handleFormatting("insertUnorderedList")} 
                          className="h-8 w-8 p-0 hover:bg-gray-100 rounded flex items-center justify-center"
                        >
                          <List className="h-4 w-4 text-gray-600" />
                        </button>
                        <button 
                          onClick={() => handleFormatting("insertOrderedList")} 
                          className="h-8 w-8 p-0 hover:bg-gray-100 rounded flex items-center justify-center"
                        >
                          <ListOrdered className="h-4 w-4 text-gray-600" />
                        </button>

                        <div className="w-px h-6 bg-gray-300 mx-1"></div>

                        {/* Insert Link */}
                        <button 
                          onClick={() => {
                            const url = prompt('Enter URL:');
                            if (url) handleFormatting('createLink', url);
                          }}
                          className="h-8 w-8 p-0 hover:bg-gray-100 rounded flex items-center justify-center"
                        >
                          <Link className="h-4 w-4 text-gray-600" />
                        </button>

                        {/* Insert Image - Disabled (Use main editor instead) */}
                        <button 
                          onClick={() => {
                            alert('Image extraction is available in the main case study editor. Please use the sidebar navigation to access the main editor.');
                          }}
                          className="h-8 w-8 p-0 hover:bg-gray-100 rounded flex items-center justify-center opacity-50"
                          title="Use main editor for image extraction"
                        >
                          <Image className="h-4 w-4 text-gray-600" />
                        </button>
                      </div>
                    </div>

                    {/* Editor */}
                    <div
                      ref={editorRef}
                      contentEditable
                      className="min-h-[500px] p-6 focus:outline-none"
                      style={{ fontFamily: selectedFont, fontSize: selectedSize }}
                      onInput={(e) => setContent(e.currentTarget.innerHTML)}
                      onClick={() => {
                        setShowColorPicker(false);
                        setShowHighlightPicker(false);
                      }}
                      onMouseUp={handleTextSelection}
                      onKeyUp={handleTextSelection}
                      suppressContentEditableWarning={true}
                    />
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* AI Writing Assistant Sidebar */}
        <div className={`
          w-80 bg-white border-l border-gray-200 flex-shrink-0 transition-all duration-300 ease-in-out transform
          ${isAISidebarOpen ? "translate-x-0" : "translate-x-full"}
          ${isAnimating ? "scale-98 opacity-95" : "scale-100 opacity-100"}
        `}>
          <div className="p-4 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <Sparkles className="h-5 w-5 text-purple-600 mr-2" />
                <h3 className="font-medium text-gray-900">AI Writing Assistant</h3>
              </div>
              <button
                onClick={toggleAISidebar}
                className="p-1 hover:bg-gray-100 rounded transition-colors"
              >
                <X className="h-4 w-4 text-gray-500" />
              </button>
            </div>
          </div>
          
          <div className="p-4 space-y-4">
            {/* Project Description */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700 flex items-center">
                <FileText className="h-4 w-4 mr-1" />
                Project Description
              </label>
              <textarea 
                className="w-full p-3 border border-gray-200 rounded-lg text-sm resize-none focus:border-purple-400 focus:ring-1 focus:ring-purple-400 transition-colors" 
                rows={3}
                placeholder="Briefly describe your project or initiative..."
                style={{
                  background: 'linear-gradient(135deg, #fafafa 0%, #ffffff 100%)',
                  boxShadow: 'inset 0 1px 3px rgba(0,0,0,0.05)'
                }}
              />
            </div>

            {/* Story Structure - More Intuitive */}
            <div className="space-y-3">
              <label className="text-sm font-medium text-gray-700 flex items-center">
                <BookOpen className="h-4 w-4 mr-1" />
                Story Structure
              </label>
              <p className="text-xs text-gray-500">
                Choose how to tell your case study story
              </p>
              <div className="space-y-2">
                <div className="border border-gray-200 rounded-lg p-3 cursor-pointer hover:border-purple-300 hover:bg-purple-50 transition-all duration-200">
                  <div className="flex items-center">
                    <input type="radio" name="narrative" className="mr-3" defaultChecked />
                    <div>
                      <div className="text-sm font-medium">Problem → Solution → Results</div>
                      <div className="text-xs text-gray-500">Start with the challenge, show your solution, prove the impact</div>
                    </div>
                  </div>
                </div>
                <div className="border border-gray-200 rounded-lg p-3 cursor-pointer hover:border-purple-300 hover:bg-purple-50 transition-all duration-200">
                  <div className="flex items-center">
                    <input type="radio" name="narrative" className="mr-3" />
                    <div>
                      <div className="text-sm font-medium">Discovery → Planning → Development</div>
                      <div className="text-xs text-gray-500">Walk through your complete process from research to delivery</div>
                    </div>
                  </div>
                </div>
                <div className="border border-gray-200 rounded-lg p-3 cursor-pointer hover:border-purple-300 hover:bg-purple-50 transition-all duration-200">
                  <div className="flex items-center">
                    <input type="radio" name="narrative" className="mr-3" />
                    <div>
                      <div className="text-sm font-medium">Before → During → After</div>
                      <div className="text-xs text-gray-500">Show the transformation journey with clear comparisons</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Case Study Structure */}
            <div className="border border-gray-200 rounded-lg p-4 transition-all duration-200 hover:border-purple-200 hover:shadow-sm">
              <h3 className="text-sm font-medium mb-2">Case Study Structure</h3>
              <p className="text-xs text-gray-600 mb-3">
                Add the 7 mandatory sections required for comprehensive case studies.
              </p>
              <Button 
                variant="outline" 
                size="sm" 
                className="w-full bg-transparent border-gray-300 transition-all duration-200 hover:border-purple-300 hover:bg-purple-50 hover:text-purple-700 hover:scale-105"
                onClick={addMandatorySections}
              >
                <Sparkles className="h-4 w-4 mr-2" />
                Add 7 Sections
              </Button>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-2 pt-4">
              <Button 
                variant="outline" 
                size="sm" 
                className="flex-1 bg-transparent border-gray-300 transition-all duration-200 hover:scale-105 hover:shadow-sm"
              >
                Cancel
              </Button>
              <Button 
                size="sm" 
                className="flex-1 bg-purple-600 hover:bg-purple-700 text-white transition-all duration-200 hover:scale-105 hover:shadow-md"
              >
                Apply
              </Button>
            </div>

            {/* Add 7 Sections Button (Main) */}
            <div className="pt-4 border-t border-gray-100">
              <Button 
                onClick={addMandatorySections}
                className="w-full bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white font-medium py-2.5 px-4 rounded-lg transition-all duration-200 transform hover:scale-105 hover:shadow-lg"
                style={{
                  background: 'linear-gradient(135deg, #8b5cf6 0%, #3b82f6 100%)',
                  boxShadow: '0 4px 14px 0 rgba(139, 92, 246, 0.25)'
                }}
              >
                <Sparkles className="h-4 w-4 mr-2" />
                Add 7 Sections
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Export Panel */}
      <ExportPanel
        isOpen={isExportPanelOpen}
        onClose={() => setIsExportPanelOpen(false)}
        data={sampleCaseStudy as CaseStudyData}
        sections={sections.filter(s => s.enabled)}
        colorScheme={colorScheme}
        template={selectedTemplate}
      />

      {/* Contextual AI Assistant */}
      {showContextualAI && selectedText && (
        <ContextualAIAssistant
          selectedText={selectedText}
          cursorPosition={cursorPosition}
          currentContent={content}
          sectionType="case-study"
          onApplySuggestion={handleApplyAISuggestion}
          onDismiss={handleDismissContextualAI}
          position={aiAssistantPosition}
        />
      )}
    </div>
  );
}