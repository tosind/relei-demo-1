import { useState, useEffect, useCallback, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Sparkles, Loader2, Image as ImageIcon, Plus, X, Eye, RefreshCw, Bold, Italic, Underline, List, ListOrdered, Link, Save, Settings, Download, Type, Heading1, AlignLeft, AlignCenter, AlignRight } from 'lucide-react';
import { apiRequest } from '@/lib/queryClient';
import { BreadcrumbNav } from './breadcrumb-nav';
import { DndContext, closestCenter, PointerSensor, useSensor, useSensors } from '@dnd-kit/core';
import { arrayMove, SortableContext, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { GripVertical } from 'lucide-react';
import React, { useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from '@/components/ui/use-toast';

// Block Types
export type BlockType = 'section-heading' | 'paragraph' | 'image' | 'list' | 'quote' | 'metrics';

export interface ContentBlock {
  id: string;
  type: BlockType;
  content: string;
  styles?: {
    fontSize?: string;
    fontWeight?: string;
    fontStyle?: string;
    textDecoration?: string;
    textAlign?: 'left' | 'center' | 'right';
    color?: string;
    backgroundColor?: string;
    fontFamily?: string;
    marginTop?: string;
    marginBottom?: string;
    listType?: 'bullet' | 'numbered';
  };
  metadata?: {
    imageUrl?: string;
    imageAlt?: string;
    listItems?: string[];
  };
}

interface StructuredSection {
  id: string;
  title: string;
  content: string;
  images: Array<{
    id: string;
    content: string;
    source: string;
    visionExtractedText?: string;
  }>;
  isUserEditable: boolean;
  isGenerated: boolean;
}

interface StructuredCaseStudyViewProps {
  caseStudyId: number;
}

class ErrorBoundary extends React.Component<{children: React.ReactNode}, {hasError: boolean, error: any}> {
  constructor(props: any) {
    super(props);
    this.state = { hasError: false, error: null };
  }
  static getDerivedStateFromError(error: any) {
    return { hasError: true, error };
  }
  componentDidCatch(error: any, errorInfo: any) {
    // Optionally log error
    // console.error(error, errorInfo);
  }
  render() {
    if (this.state.hasError) {
      return <div style={{ color: 'red', padding: 32 }}><h2>Something went wrong:</h2><pre>{String(this.state.error)}</pre></div>;
    }
    return this.props.children;
  }
}

// Inline Formatting Toolbar Component
function InlineToolbar({ 
  onFormat, 
  isVisible, 
  position 
}: { 
  onFormat: (format: string, value?: string) => void;
  isVisible: boolean;
  position: { x: number; y: number };
}) {
  if (!isVisible) return null;

  return (
    <div 
      className="absolute z-50 bg-white border border-gray-200 rounded-lg shadow-lg p-2 flex items-center gap-1"
      style={{
        left: position.x,
        top: position.y - 50,
        transform: 'translateX(-50%)'
      }}
    >
      <Button
        variant="ghost"
        size="sm"
        className="h-8 w-8 p-0 hover:bg-gray-100"
        onClick={() => onFormat('bold')}
        title="Bold"
      >
        <Bold className="w-4 h-4" />
      </Button>
      <Button
        variant="ghost"
        size="sm"
        className="h-8 w-8 p-0 hover:bg-gray-100"
        onClick={() => onFormat('italic')}
        title="Italic"
      >
        <Italic className="w-4 h-4" />
      </Button>
      <Button
        variant="ghost"
        size="sm"
        className="h-8 w-8 p-0 hover:bg-gray-100"
        onClick={() => onFormat('underline')}
        title="Underline"
      >
        <Underline className="w-4 h-4" />
      </Button>
      <Separator orientation="vertical" className="h-6" />
      <Button
        variant="ghost"
        size="sm"
        className="h-8 w-8 p-0 hover:bg-gray-100"
        onClick={() => onFormat('heading')}
        title="Heading"
      >
        <Heading1 className="w-4 h-4" />
      </Button>
      <Button
        variant="ghost"
        size="sm"
        className="h-8 w-8 p-0 hover:bg-gray-100"
        onClick={() => onFormat('bullet-list')}
        title="Bullet List"
      >
        <List className="w-4 h-4" />
      </Button>
      <Button
        variant="ghost"
        size="sm"
        className="h-8 w-8 p-0 hover:bg-gray-100"
        onClick={() => onFormat('numbered-list')}
        title="Numbered List"
      >
        <ListOrdered className="w-4 h-4" />
      </Button>
    </div>
  );
}

// Individual Block Component
function ContentBlockComponent({ 
  block, 
  onUpdate, 
  onDelete, 
  extractedImages,
  onImageSelect 
}: { 
  block: ContentBlock;
  onUpdate: (id: string, updates: Partial<ContentBlock>) => void;
  onDelete: (id: string) => void;
  extractedImages?: Array<{ id: number; dataUrl: string; fileName: string; description?: string }>;
  onImageSelect: (blockId: string) => void;
}) {
  const [showToolbar, setShowToolbar] = useState(false);
  const [toolbarPosition, setToolbarPosition] = useState({ x: 0, y: 0 });
  const [isEditing, setIsEditing] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const handleFormat = (format: string, value?: string) => {
    switch (format) {
      case 'bold':
        onUpdate(block.id, { 
          styles: { ...block.styles, fontWeight: block.styles?.fontWeight === 'bold' ? 'normal' : 'bold' }
        });
        break;
      case 'italic':
        onUpdate(block.id, { 
          styles: { ...block.styles, fontStyle: block.styles?.fontStyle === 'italic' ? 'normal' : 'italic' }
        });
        break;
      case 'underline':
        onUpdate(block.id, { 
          styles: { ...block.styles, textDecoration: block.styles?.textDecoration === 'underline' ? 'none' : 'underline' }
        });
        break;
      case 'heading':
        onUpdate(block.id, { type: 'section-heading' });
        break;
      case 'bullet-list':
        onUpdate(block.id, { type: 'list', styles: { ...block.styles, listType: 'bullet' } });
        break;
      case 'numbered-list':
        onUpdate(block.id, { type: 'list', styles: { ...block.styles, listType: 'numbered' } });
        break;
    }
  };

  const handleTextSelection = () => {
    const selection = window.getSelection();
    if (selection && selection.toString().length > 0) {
      const range = selection.getRangeAt(0);
      const rect = range.getBoundingClientRect();
      setToolbarPosition({ x: rect.left + rect.width / 2, y: rect.top });
      setShowToolbar(true);
    } else {
      setShowToolbar(false);
    }
  };

  const renderBlockContent = () => {
    // Debug: Check content type
    console.log('🔍 Rendering block:', { id: block.id, type: block.type, contentType: typeof block.content, content: block.content });
    
    // Ensure content is a string
    const content = typeof block.content === 'string' ? block.content : String(block.content || '');
    
    switch (block.type) {
      case 'section-heading':
        return (
          <div className="group relative">
            <Textarea
              ref={textareaRef}
              value={content}
              onChange={(e) => onUpdate(block.id, { content: e.target.value })}
              onFocus={() => setIsEditing(true)}
              onBlur={() => setIsEditing(false)}
              onSelect={handleTextSelection}
              placeholder="Enter section heading..."
              className="w-full text-xl font-bold text-gray-900 border-0 bg-transparent resize-none focus:ring-0 focus:outline-none p-0 leading-tight"
              style={{
                fontFamily: block.styles?.fontFamily || 'Inter',
                color: block.styles?.color || '#111827',
                textAlign: block.styles?.textAlign || 'left',
                marginTop: block.styles?.marginTop || '2.5rem',
                marginBottom: block.styles?.marginBottom || '1rem'
              }}
              rows={1}
            />
            <InlineToolbar 
              onFormat={handleFormat}
              isVisible={showToolbar && isEditing}
              position={toolbarPosition}
            />
          </div>
        );

      case 'paragraph':
        return (
          <div className="group relative">
            <Textarea
              ref={textareaRef}
              value={content}
              onChange={(e) => onUpdate(block.id, { content: e.target.value })}
              onFocus={() => setIsEditing(true)}
              onBlur={() => setIsEditing(false)}
              onSelect={handleTextSelection}
              placeholder="Enter paragraph text..."
              className="w-full text-base text-gray-700 border-0 bg-transparent resize-none focus:ring-0 focus:outline-none p-0 leading-relaxed"
              style={{
                fontFamily: block.styles?.fontFamily || 'Inter',
                fontSize: block.styles?.fontSize || '1rem',
                fontWeight: block.styles?.fontWeight || 'normal',
                fontStyle: block.styles?.fontStyle || 'normal',
                textDecoration: block.styles?.textDecoration || 'none',
                color: block.styles?.color || '#374151',
                textAlign: block.styles?.textAlign || 'left',
                marginTop: block.styles?.marginTop || '0.75rem',
                marginBottom: block.styles?.marginBottom || '0.75rem'
              }}
              rows={Math.max(1, content.split('\n').length)}
            />
            <InlineToolbar 
              onFormat={handleFormat}
              isVisible={showToolbar && isEditing}
              position={toolbarPosition}
            />
          </div>
        );

      case 'image':
        return (
          <div className="group relative my-6">
            {block.metadata?.imageUrl ? (
              <div className="relative">
                <img
                  src={block.metadata.imageUrl}
                  alt={block.metadata.imageAlt || 'Content image'}
                  className="w-full max-w-2xl mx-auto rounded-lg shadow-md"
                />
                <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => onImageSelect(block.id)}
                    className="bg-white/90 backdrop-blur-sm"
                  >
                    Replace
                  </Button>
                </div>
              </div>
            ) : (
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center bg-gray-50">
                <ImageIcon className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600 mb-4">No image selected</p>
                <Button onClick={() => onImageSelect(block.id)} variant="outline">
                  <Plus className="w-4 h-4 mr-2" />
                  Select Image
                </Button>
              </div>
            )}
          </div>
        );

      case 'list':
        return (
          <div className="group relative my-4">
            <Textarea
              ref={textareaRef}
              value={content}
              onChange={(e) => onUpdate(block.id, { content: e.target.value })}
              onFocus={() => setIsEditing(true)}
              onBlur={() => setIsEditing(false)}
              onSelect={handleTextSelection}
              placeholder={block.styles?.listType === 'numbered' ? "1. First item\n2. Second item\n3. Third item" : "• First item\n• Second item\n• Third item"}
              className="w-full text-base text-gray-700 border-0 bg-transparent resize-none focus:ring-0 focus:outline-none p-0 leading-relaxed"
              style={{
                fontFamily: block.styles?.fontFamily || 'Inter',
                color: block.styles?.color || '#374151',
                marginTop: block.styles?.marginTop || '0.5rem',
                marginBottom: block.styles?.marginBottom || '0.5rem'
              }}
              rows={Math.max(1, content.split('\n').length)}
            />
            <InlineToolbar 
              onFormat={handleFormat}
              isVisible={showToolbar && isEditing}
              position={toolbarPosition}
            />
          </div>
        );

      default:
        return (
          <div className="group relative">
            <Textarea
              ref={textareaRef}
              value={content}
              onChange={(e) => onUpdate(block.id, { content: e.target.value })}
              onFocus={() => setIsEditing(true)}
              onBlur={() => setIsEditing(false)}
              onSelect={handleTextSelection}
              placeholder="Enter content..."
              className="w-full text-base text-gray-700 border-0 bg-transparent resize-none focus:ring-0 focus:outline-none p-0 leading-relaxed"
              style={{
                fontFamily: block.styles?.fontFamily || 'Inter',
                color: block.styles?.color || '#374151',
                marginTop: block.styles?.marginTop || '0.5rem',
                marginBottom: block.styles?.marginBottom || '0.5rem'
              }}
              rows={Math.max(1, content.split('\n').length)}
            />
            <InlineToolbar 
              onFormat={handleFormat}
              isVisible={showToolbar && isEditing}
              position={toolbarPosition}
            />
          </div>
        );
    }
  };

  return (
    <div className="relative group/block">
      {/* Block Controls */}
      <div className="absolute left-0 top-0 -translate-x-full opacity-0 group-hover/block:opacity-100 transition-opacity flex items-center gap-1">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => onDelete(block.id)}
          className="h-6 w-6 p-0 text-gray-400 hover:text-red-500"
          title="Delete block"
        >
          <X className="w-3 h-3" />
        </Button>
      </div>
      
      {/* Block Content */}
      <div className="relative">
        {renderBlockContent()}
      </div>
    </div>
  );
}

// Structured Content Editor Component
function StructuredContentEditor({ 
  blocks, 
  onBlocksChange, 
  extractedImages 
}: { 
  blocks: ContentBlock[];
  onBlocksChange: (blocks: ContentBlock[]) => void;
  extractedImages?: Array<{ id: number; dataUrl: string; fileName: string; description?: string }>;
}) {
  const [imageSelectorBlock, setImageSelectorBlock] = useState<string | null>(null);

  const addBlock = (type: BlockType, afterId?: string) => {
    const newBlock: ContentBlock = {
      id: `block-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      type,
      content: '',
      styles: {
        fontFamily: 'Inter',
        color: type === 'section-heading' ? '#111827' : '#374151',
        fontSize: type === 'section-heading' ? '1.25rem' : '1rem',
        fontWeight: type === 'section-heading' ? 'bold' : 'normal',
        marginTop: type === 'section-heading' ? '2.5rem' : '0.75rem',
        marginBottom: type === 'section-heading' ? '1rem' : '0.75rem'
      }
    };

    if (afterId) {
      const index = blocks.findIndex(b => b.id === afterId);
      const newBlocks = [...blocks];
      newBlocks.splice(index + 1, 0, newBlock);
      onBlocksChange(newBlocks);
    } else {
      onBlocksChange([...blocks, newBlock]);
    }
  };

  const updateBlock = (id: string, updates: Partial<ContentBlock>) => {
    const newBlocks = blocks.map(block => 
      block.id === id ? { ...block, ...updates } : block
    );
    onBlocksChange(newBlocks);
  };

  const deleteBlock = (id: string) => {
    const newBlocks = blocks.filter(block => block.id !== id);
    onBlocksChange(newBlocks);
  };

  const handleImageSelect = (blockId: string) => {
    setImageSelectorBlock(blockId);
  };

  const confirmImageSelection = (imageData: string) => {
    if (imageSelectorBlock) {
      updateBlock(imageSelectorBlock, {
        metadata: {
          imageUrl: imageData,
          imageAlt: 'Content image'
        }
      });
      setImageSelectorBlock(null);
    }
  };

  return (
    <div className="space-y-4">
      {/* Block Type Selector */}
      <div className="flex items-center gap-2 mb-6 p-4 bg-gray-50 rounded-lg">
        <span className="text-sm font-medium text-gray-700">Add block:</span>
        <Button
          variant="outline"
          size="sm"
          onClick={() => addBlock('section-heading')}
          className="text-xs"
        >
          <Heading1 className="w-3 h-3 mr-1" />
          Heading
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={() => addBlock('paragraph')}
          className="text-xs"
        >
          <Type className="w-3 h-3 mr-1" />
          Paragraph
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={() => addBlock('image')}
          className="text-xs"
        >
          <ImageIcon className="w-3 h-3 mr-1" />
          Image
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={() => addBlock('list')}
          className="text-xs"
        >
          <List className="w-3 h-3 mr-1" />
          List
        </Button>
      </div>

      {/* Blocks */}
      <div className="space-y-2">
        {blocks.map((block, index) => (
          <ContentBlockComponent
            key={block.id}
            block={block}
            onUpdate={updateBlock}
            onDelete={deleteBlock}
            extractedImages={extractedImages}
            onImageSelect={handleImageSelect}
          />
        ))}
      </div>

      {/* Image Selector Dialog */}
      <Dialog open={!!imageSelectorBlock} onOpenChange={(open) => !open && setImageSelectorBlock(null)}>
        <DialogContent className="max-w-4xl max-h-[80vh] overflow-hidden">
          <DialogHeader>
            <DialogTitle>Select Image</DialogTitle>
          </DialogHeader>
          {extractedImages && extractedImages.length > 0 && (
            <div className="grid grid-cols-4 gap-4 max-h-96 overflow-y-auto">
              {extractedImages.map((image) => (
                <button
                  key={image.id}
                  className="aspect-video rounded-lg overflow-hidden border-2 border-gray-200 hover:border-purple-500 transition-colors"
                  onClick={() => confirmImageSelection(image.dataUrl)}
                >
                  <img
                    src={image.dataUrl}
                    alt={image.description || image.fileName}
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

function SortableImage({ id, image, idx, children, ...rest }: { id: string, image: any, idx: number, children: React.ReactNode }) {
  const sortable = useSortable({ id });
  return (
    <div
      ref={sortable.setNodeRef}
      style={{
        opacity: sortable.isDragging ? 0.5 : 1,
        transition: 'opacity 0.2s',
        touchAction: 'none',
        ...sortable.transform ? { transform: CSS.Transform.toString(sortable.transform) } : {},
      }}
      className="relative group"
      {...sortable.attributes}
      {...sortable.listeners}
      {...rest}
    >
      <div className="absolute left-2 top-2 cursor-grab p-1 text-gray-400 hover:text-gray-600 bg-white/80 rounded opacity-0 group-hover:opacity-100 transition-opacity z-10">
        <GripVertical className="w-4 h-4" />
      </div>
      {children}
    </div>
  );
}

export function StructuredCaseStudyView({ caseStudyId }: StructuredCaseStudyViewProps) {
  const queryClient = useQueryClient();
  const [sections, setSections] = useState<StructuredSection[]>([]);
  const [editingSectionId, setEditingSectionId] = useState<string | null>(null);
  const [selectedImageDialog, setSelectedImageDialog] = useState<{ sectionId: string; imageIndex?: number } | null>(null);
  const [viewingImage, setViewingImage] = useState<{ src: string; alt: string } | null>(null);
  const [regenerateDialog, setRegenerateDialog] = useState<{ sectionId?: string; isAll?: boolean } | null>(null);
  const [replaceDialog, setReplaceDialog] = useState<{ sectionId: string; imageIdx: number } | null>(null);
  const [imagePicker, setImagePicker] = useState<{ sectionId: string; replaceIdx?: number } | null>(null);
  const [selectedImageIdx, setSelectedImageIdx] = useState(0);
  const [regeneratingSection, setRegeneratingSection] = useState<string | null>(null);
  const [regeneratingAll, setRegeneratingAll] = useState(false);
  const [saving, setSaving] = useState(false);
  const [convertingToBlocks, setConvertingToBlocks] = useState(false);
  const [hasAutoFormatted, setHasAutoFormatted] = useState(false);
  const textareaRefs = useRef<{ [key: string]: HTMLTextAreaElement | null }>({});
  const saveTimeouts = useRef<{ [key: string]: NodeJS.Timeout }>({});

  const sensors = useSensors(useSensor(PointerSensor));

  // Fetch case study data
  const { data: caseStudy, isLoading } = useQuery({
    queryKey: ['case-studies', caseStudyId],
    queryFn: () => apiRequest(`/api/case-studies/${caseStudyId}`),
    enabled: !!caseStudyId,
  });

  // Fetch extracted images
  const { data: extractedImages = [] } = useQuery({
    queryKey: ['extracted-images', caseStudyId],
    queryFn: () => apiRequest(`/api/case-studies/${caseStudyId}/extracted-images`),
    enabled: !!caseStudyId,
  });

  // Auto-format raw content to structured blocks
  const autoFormatToBlocks = useCallback(async () => {
    if (convertingToBlocks || hasAutoFormatted) return;
    
    try {
      setConvertingToBlocks(true);
      console.log('🔄 Auto-formatting raw content to structured blocks...');
      
      const result = await apiRequest(`/api/case-studies/${caseStudyId}/convert-to-blocks`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      });
      
      if (result.success) {
        console.log(`✅ Auto-formatted ${result.blocks.length} blocks`);
        setHasAutoFormatted(true);
        
        // Refresh the case study data to show the new structured content
        queryClient.invalidateQueries({ queryKey: ['case-studies', caseStudyId] });
      }
    } catch (error: unknown) {
      console.error('Failed to auto-format content:', error);
    } finally {
      setConvertingToBlocks(false);
    }
  }, [caseStudyId, convertingToBlocks, hasAutoFormatted, queryClient]);

  // Initialize sections from case study data
  useEffect(() => {
    console.log('🔍 Case study data:', caseStudy);
    console.log('🔍 Case study content:', caseStudy?.content);
    console.log('🔍 Case study sections:', caseStudy?.content?.sections);
    
    if (caseStudy?.content?.sections) {
      setSections(caseStudy.content.sections);
      console.log('✅ Set sections:', caseStudy.content.sections);
      
      // Check if we need to auto-format raw content
      const needsFormatting = caseStudy.content.sections.length === 0 || 
        (caseStudy.content.sections.length === 1 && 
         caseStudy.content.sections[0].content && 
         !caseStudy.content.sections[0].content.startsWith('['));
      
      console.log('🔍 Needs formatting:', needsFormatting);
      console.log('🔍 Has auto formatted:', hasAutoFormatted);
      
      if (needsFormatting && !hasAutoFormatted) {
        console.log('📝 Detected raw content, triggering auto-format...');
        autoFormatToBlocks();
      }
    } else {
      console.log('⚠️ No sections found in case study content');
      setSections([]);
    }
  }, [caseStudy, hasAutoFormatted, autoFormatToBlocks]);

  // Parse content to blocks
  const parseContentToBlocks = (content: string): ContentBlock[] => {
    console.log('🔍 Parsing content:', content?.substring(0, 200) + '...');
    
    try {
      if (typeof content === 'string' && content.trim()) {
        // First try to parse as JSON
        const parsed = JSON.parse(content);
        if (Array.isArray(parsed)) {
          console.log('✅ Successfully parsed JSON array with', parsed.length, 'blocks');
          return parsed;
        }
      }
    } catch (error: unknown) {
      console.log('❌ JSON parsing failed:', error instanceof Error ? error.message : String(error));
      
      // If parsing fails, check if it's raw content that needs conversion
      if (content && content.trim()) {
        // Check if content looks like raw editor blocks (contains HTML-like structure)
        if (content.includes('"id"') && content.includes('"type"')) {
          // Try to extract and parse individual blocks
          try {
            // This might be a malformed JSON, try to fix it
            const cleanedContent = content.replace(/,\s*}/g, '}').replace(/,\s*]/g, ']');
            const parsed = JSON.parse(cleanedContent);
            if (Array.isArray(parsed)) {
              console.log('✅ Successfully parsed cleaned JSON with', parsed.length, 'blocks');
              return parsed;
            }
                  } catch (cleanError: unknown) {
          console.log('❌ Cleaned JSON parsing also failed:', cleanError instanceof Error ? cleanError.message : String(cleanError));
          }
        }
        
        // Create a default paragraph block with the raw content
        console.log('📝 Creating default paragraph block with raw content');
        return [{
          id: `block-${Date.now()}`,
          type: 'paragraph',
          content: content,
          styles: {
            fontFamily: 'Inter',
            color: '#374151',
            fontSize: '1rem',
            fontWeight: 'normal'
          }
        }];
      }
    }
    console.log('⚠️ No content to parse, returning empty array');
    return [];
  };

  // Convert blocks to content string
  const blocksToContent = (blocks: ContentBlock[]): string => {
    return JSON.stringify(blocks);
  };

  // Debounced save function
  const debouncedSave = useCallback((sectionId: string, blocks: ContentBlock[]) => {
    if (saveTimeouts.current[sectionId]) {
      clearTimeout(saveTimeouts.current[sectionId]);
    }
    
    saveTimeouts.current[sectionId] = setTimeout(async () => {
      try {
        const content = blocksToContent(blocks);
        const updatedSections = sections.map(s => 
          s.id === sectionId ? { ...s, content } : s
        );
        
        await apiRequest(`/api/case-studies/${caseStudyId}`, {
          method: 'PATCH',
          body: JSON.stringify({
            content: {
              sections: updatedSections,
              hasStructuredContent: true,
              lastStructuredUpdate: new Date().toISOString()
            },
            lastModified: new Date()
          }),
          headers: { 'Content-Type': 'application/json' }
        });
        
        queryClient.invalidateQueries({ queryKey: ['case-studies', caseStudyId] });
      } catch (error: unknown) {
        console.error('Failed to save section:', error);
      }
    }, 2000);
  }, [sections, caseStudyId, queryClient]);

  const handleBlocksChange = useCallback((sectionId: string, blocks: ContentBlock[]) => {
    setSections(prev => prev.map(s => 
      s.id === sectionId ? { ...s, content: blocksToContent(blocks) } : s
    ));
    debouncedSave(sectionId, blocks);
  }, [debouncedSave]);

  const saveStructuredContentToCaseStudy = async (structuredSections: StructuredSection[]) => {
    try {
      setSaving(true);
      await apiRequest(`/api/case-studies/${caseStudyId}`, {
        method: 'PATCH',
        body: JSON.stringify({
          content: {
            sections: structuredSections,
            hasStructuredContent: true,
            lastStructuredUpdate: new Date().toISOString()
          },
          lastModified: new Date()
        }),
        headers: { 'Content-Type': 'application/json' }
      });
      
      queryClient.invalidateQueries({ queryKey: ['case-studies', caseStudyId] });
    } catch (error) {
      console.error('Failed to save structured content:', error);
    } finally {
      setSaving(false);
    }
  };

  const addImageToSection = async (sectionId: string, image: any) => {
    try {
      const section = sections.find(s => s.id === sectionId);
      if (!section || section.images.length >= 2) return;

      const newImage = {
        id: `img-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        content: image.imageData?.startsWith('data:') ? image.imageData : `data:image/png;base64,${image.imageData}`,
        source: image.fileName || 'Extracted image',
        visionExtractedText: image.description || ''
      };

      const updatedSections = sections.map(s => 
        s.id === sectionId 
          ? { ...s, images: [...s.images, newImage] }
          : s
      );

      setSections(updatedSections);
      await saveStructuredContentToCaseStudy(updatedSections);
    } catch (error) {
      console.error('Failed to add image:', error);
    }
  };

  const removeImageFromSection = async (sectionId: string, imageIndex: number) => {
    try {
      const updatedSections = sections.map(s => 
        s.id === sectionId 
          ? { ...s, images: s.images.filter((_, idx) => idx !== imageIndex) }
          : s
      );

      setSections(updatedSections);
      await saveStructuredContentToCaseStudy(updatedSections);
    } catch (error) {
      console.error('Failed to remove image:', error);
    }
  };

  const handleImagePick = (sectionId: string, imageIdx?: number) => {
    setImagePicker({ sectionId, replaceIdx: imageIdx });
    setSelectedImageIdx(0);
  };

  const confirmImagePick = async () => {
    if (!imagePicker || !extractedImages[selectedImageIdx]) return;

    const selectedImage = extractedImages[selectedImageIdx];
    
    if (imagePicker.replaceIdx !== undefined) {
      // Replace existing image
      const section = sections.find(s => s.id === imagePicker.sectionId);
      if (!section) return;

      const updatedImages = [...section.images];
      updatedImages[imagePicker.replaceIdx] = {
        ...updatedImages[imagePicker.replaceIdx],
        content: selectedImage.imageData?.startsWith('data:') ? selectedImage.imageData : `data:image/png;base64,${selectedImage.imageData}`,
        source: selectedImage.fileName || 'Extracted image',
        visionExtractedText: selectedImage.description || ''
      };

      const updatedSections = sections.map(s => 
        s.id === imagePicker.sectionId ? { ...s, images: updatedImages } : s
      );

      setSections(updatedSections);
      await saveStructuredContentToCaseStudy(updatedSections);
    } else {
      // Add new image
      await addImageToSection(imagePicker.sectionId, selectedImage);
    }

    setImagePicker(null);
  };

  const regenerateSection = async (sectionId: string) => {
    try {
      setRegeneratingSection(sectionId);
      // Add regeneration logic here
      await new Promise(resolve => setTimeout(resolve, 2000)); // Simulate API call
    } catch (error) {
      console.error('Failed to regenerate section:', error);
    } finally {
      setRegeneratingSection(null);
    }
  };

  const regenerateAllSections = async () => {
    try {
      setRegeneratingAll(true);
      console.log('🔄 Regenerating all sections for case study:', caseStudyId);
      
      // Get the current case study data
      const response = await fetch(`/api/case-studies/${caseStudyId}`);
      if (!response.ok) {
        throw new Error('Failed to fetch case study data');
      }
      const caseStudyData = await response.json();
      
      // Extract content for regeneration
      let contentText = '';
      if (caseStudyData.content) {
        if (typeof caseStudyData.content === 'object') {
          if ('sections' in caseStudyData.content && Array.isArray(caseStudyData.content.sections)) {
            contentText = caseStudyData.content.sections
              .map((section: any) => {
                if (typeof section.content === 'string') {
                  try {
                    const blocks = JSON.parse(section.content);
                    return Array.isArray(blocks) 
                      ? blocks.filter((b: any) => b.type === 'text').map((b: any) => b.content).join(' ')
                      : section.content;
                  } catch {
                    return section.content;
                  }
                }
                return section.content || '';
              })
              .join('\n\n');
          } else {
            contentText = JSON.stringify(caseStudyData.content);
          }
        } else {
          contentText = String(caseStudyData.content);
        }
      }
      
      // Call the AI API to regenerate content
      const aiResponse = await fetch('/api/ai/generate-structured-content', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          title: caseStudyData.title,
          content: contentText,
          company: caseStudyData.company || 'Unknown Company',
          industry: caseStudyData.industry || 'Technology'
        })
      });
      
      if (!aiResponse.ok) {
        throw new Error('Failed to regenerate content with AI');
      }
      
      const aiResult = await aiResponse.json();
      console.log('✅ AI regeneration result:', aiResult);
      
      // Update the sections with new content
      if (aiResult.sections && Array.isArray(aiResult.sections)) {
        const updatedSections = aiResult.sections.map((section: any, index: number) => ({
          id: section.id || `section-${index}`,
          title: section.title || `Section ${index + 1}`,
          content: section.content || '',
          images: section.images || [],
          isUserEditable: true,
          isGenerated: true
        }));
        
        setSections(updatedSections);
        
        // Save the regenerated content to the case study
        await saveStructuredContentToCaseStudy(updatedSections);
        
        toast({
          title: "Content Regenerated",
          description: `Successfully regenerated ${updatedSections.length} sections with AI.`,
        });
      } else {
        throw new Error('Invalid response format from AI service');
      }
      
    } catch (error) {
      console.error('Failed to regenerate all sections:', error);
      toast({
        title: "Regeneration Failed",
        description: error instanceof Error ? error.message : "Failed to regenerate content. Please try again.",
        variant: "destructive",
      });
    } finally {
      setRegeneratingAll(false);
    }
  };

  if (isLoading || convertingToBlocks) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4" />
          <p className="text-gray-600">
            {convertingToBlocks ? 'Converting content to structured format...' : 'Loading case study...'}
          </p>
        </div>
      </div>
    );
  }

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-white">
        <div className="max-w-6xl mx-auto">
          {/* Enhanced Header */}
          <div className="bg-white border-b border-gray-200 px-8 py-6 shadow-sm">
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <BreadcrumbNav />
                <h1 className="text-2xl font-bold text-gray-900 mt-2">Structured Content Editor</h1>
                <p className="text-gray-600 mt-1">Create compelling case studies with rich content and visuals</p>
              </div>
              <div className="flex items-center gap-3">
                {!hasAutoFormatted && sections.length === 0 && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={autoFormatToBlocks}
                    disabled={convertingToBlocks}
                    className="text-gray-600 bg-white hover:bg-gray-50"
                  >
                    {convertingToBlocks ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin mr-2" />
                        Converting...
                      </>
                    ) : (
                      <>
                        <Sparkles className="h-4 w-4 mr-2" />
                        Auto-Format Content
                      </>
                    )}
                  </Button>
                )}
                <Button
                  variant="outline"
                  size="sm"
                  className="text-gray-600 bg-white hover:bg-gray-50"
                  onClick={regenerateAllSections}
                  disabled={regeneratingAll}
                >
                  {regeneratingAll ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <RefreshCw className="h-4 w-4 mr-2" />}
                  Regenerate All
                </Button>
                <Button variant="outline" size="sm" className="text-gray-600 bg-white hover:bg-gray-50">
                  <Eye className="h-4 w-4 mr-2" />
                  Preview
                </Button>
                <Button size="sm" className="bg-purple-600 hover:bg-purple-700 text-white" disabled={saving}>
                  {saving ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Save className="h-4 w-4 mr-2" />}
                  Save Changes
                </Button>
              </div>
            </div>
          </div>

          {/* Main Content */}
          <div className="px-8 py-12 space-y-8">
            {sections.length === 0 ? (
              <div className="text-center py-16">
                <div className="max-w-md mx-auto">
                  <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-6">
                    <Sparkles className="w-8 h-8 text-purple-600" />
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-4">No Structured Content Found</h3>
                  <p className="text-gray-600 mb-6">
                    This case study doesn't have any structured content yet. We can automatically convert your raw content into a beautiful, organized format.
                  </p>
                  <div className="flex flex-col sm:flex-row gap-3 justify-center">
                    <Button
                      onClick={autoFormatToBlocks}
                      disabled={convertingToBlocks}
                      className="bg-purple-600 hover:bg-purple-700 text-white"
                    >
                      {convertingToBlocks ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin mr-2" />
                          Converting Content...
                        </>
                      ) : (
                        <>
                          <Sparkles className="h-4 w-4 mr-2" />
                          Auto-Format Content
                        </>
                      )}
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => {
                        const newSection: StructuredSection = {
                          id: 'main-content',
                          title: 'Main Content',
                          content: JSON.stringify([{
                            id: `block-${Date.now()}`,
                            type: 'paragraph',
                            content: 'Start writing your content here...',
                            styles: {
                              fontFamily: 'Inter',
                              color: '#374151',
                              fontSize: '1rem',
                              fontWeight: 'normal',
                              marginTop: '0.75rem',
                              marginBottom: '0.75rem'
                            }
                          }]),
                          images: [],
                          isUserEditable: true,
                          isGenerated: false
                        };
                        setSections([newSection]);
                      }}
                    >
                      <Plus className="h-4 w-4 mr-2" />
                      Start from Scratch
                    </Button>
                  </div>
                </div>
              </div>
            ) : (
              sections.map((section, sectionIndex) => (
              <Card key={section.id} className="group border-0 shadow-lg bg-white/80 backdrop-blur-sm hover:shadow-xl transition-all duration-300">
                <CardHeader className="pb-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center">
                        <span className="text-sm font-semibold text-purple-600">{sectionIndex + 1}</span>
                      </div>
                      <CardTitle className="text-xl font-semibold text-gray-900">{section.title}</CardTitle>
                      {section.isGenerated && (
                        <Badge variant="secondary" className="bg-green-100 text-green-700">
                          <Sparkles className="w-3 h-3 mr-1" />
                          AI Generated
                        </Badge>
                      )}
                    </div>
                    
                    {/* Section Actions */}
                    <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-8 w-8 p-0 text-gray-400 hover:text-gray-600"
                        onClick={() => regenerateSection(section.id)}
                        disabled={regeneratingSection === section.id}
                        title="Regenerate section"
                      >
                        {regeneratingSection === section.id ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
                      </Button>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="sm" className="h-8 w-8 p-0 text-gray-400 hover:text-gray-600">
                            <Settings className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem>Export Section</DropdownMenuItem>
                          <DropdownMenuItem>Duplicate Section</DropdownMenuItem>
                          <DropdownMenuItem className="text-red-600">Delete Section</DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </div>
                </CardHeader>

                <CardContent className="pt-0">
                  <Tabs defaultValue="content" className="w-full">
                    <TabsList className="grid w-full grid-cols-2 mb-6">
                      <TabsTrigger value="content" className="text-sm">Content Editor</TabsTrigger>
                      <TabsTrigger value="images" className="text-sm">Images ({section.images.length}/2)</TabsTrigger>
                    </TabsList>

                    <TabsContent value="content" className="space-y-6">
                      {/* Structured Content Editor */}
                      <div className="bg-white rounded-xl p-8 border border-gray-100 shadow-sm">
                        <StructuredContentEditor
                          blocks={parseContentToBlocks(section.content)}
                          onBlocksChange={(blocks) => handleBlocksChange(section.id, blocks)}
                          extractedImages={extractedImages}
                        />
                      </div>
                    </TabsContent>

                    <TabsContent value="images" className="space-y-6">
                      {/* Enhanced Image Management */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {section.images.map((image, idx) => (
                          <SortableImage key={image.id} id={image.id} image={image} idx={idx}>
                            <div className="relative bg-gray-100 rounded-lg overflow-hidden group/image">
                              <img
                                src={image.content}
                                alt={image.source}
                                className="w-full h-48 object-cover"
                              />
                              <div className="absolute inset-0 bg-black/20 opacity-0 group-hover/image:opacity-100 transition-opacity flex items-center justify-center">
                                <div className="flex gap-2">
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={e => { e.stopPropagation(); handleImagePick(section.id, idx); }}
                                    className="bg-white/90 backdrop-blur-sm"
                                  >
                                    Replace
                                  </Button>
                                  <Button
                                    size="sm"
                                    variant="ghost"
                                    onClick={e => { e.stopPropagation(); removeImageFromSection(section.id, idx); }}
                                    className="bg-white/90 backdrop-blur-sm text-red-600 hover:text-red-700"
                                  >
                                    Remove
                                  </Button>
                                </div>
                              </div>
                            </div>
                            {image.visionExtractedText && (
                              <div className="mt-2 p-3 bg-blue-50 rounded-lg">
                                <p className="text-xs text-blue-700 leading-relaxed">
                                  {image.visionExtractedText.slice(0, 150)}{image.visionExtractedText.length > 150 ? '...' : ''}
                                </p>
                              </div>
                            )}
                          </SortableImage>
                        ))}
                        
                        {section.images.length < 2 && (
                          <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-gray-400 transition-colors">
                            <ImageIcon className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                            <p className="text-gray-600 mb-4">Add an image to enhance this section</p>
                            <Button onClick={() => handleImagePick(section.id)} variant="outline">
                              <Plus className="w-4 h-4 mr-2" />
                              Add Image
                            </Button>
                          </div>
                        )}
                      </div>
                    </TabsContent>
                  </Tabs>
                </CardContent>
              </Card>
            ))
            )}
          </div>

          {/* Enhanced Image Picker Dialog */}
          <Dialog open={!!imagePicker} onOpenChange={(open: boolean) => { if (!open) setImagePicker(null); }}>
            <DialogContent className="max-w-4xl max-h-[80vh] overflow-hidden">
              <DialogHeader>
                <DialogTitle className="flex items-center justify-between">
                  <div>
                    <h2 className="text-xl font-semibold">Select Image</h2>
                    <p className="text-sm text-gray-600 font-normal">Choose from extracted images to enhance your content</p>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setImagePicker(null)}
                    className="h-8 w-8 p-0"
                  >
                    <X className="w-4 h-4" />
                  </Button>
                </DialogTitle>
              </DialogHeader>
              
              {extractedImages.length > 0 && (
                <div className="space-y-6">
                  {/* Main Image Preview */}
                  <div className="relative">
                    <div className="aspect-video bg-gray-100 rounded-lg overflow-hidden">
                      <img
                        src={extractedImages[selectedImageIdx]?.imageData?.startsWith('data:') ? extractedImages[selectedImageIdx]?.imageData : `data:image/png;base64,${extractedImages[selectedImageIdx]?.imageData}`}
                        alt="Selected image"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  </div>
                  
                  {/* Thumbnail Grid */}
                  <div className="grid grid-cols-6 gap-3 max-h-32 overflow-y-auto">
                    {extractedImages.map((img: any, idx: number) => (
                      <button
                        key={img.id}
                        className={`aspect-video rounded-lg overflow-hidden border-2 transition-all hover:scale-105 ${
                          idx === selectedImageIdx 
                            ? 'border-purple-500 ring-2 ring-purple-200' 
                            : 'border-gray-200 hover:border-gray-300'
                        }`}
                        onClick={() => setSelectedImageIdx(idx)}
                      >
                        <img
                          src={img.imageData?.startsWith('data:') ? img.imageData : `data:image/png;base64,${img.imageData}`}
                          alt={`Thumbnail ${idx + 1}`}
                          className="w-full h-full object-cover"
                        />
                      </button>
                    ))}
                  </div>
                  
                  {/* Action Buttons */}
                  <div className="flex justify-between gap-3 pt-4 border-t">
                    <Button
                      variant="outline"
                      onClick={() => setImagePicker(null)}
                      className="flex-1"
                    >
                      Cancel
                    </Button>
                    <Button
                      onClick={confirmImagePick}
                      className="flex-1 bg-purple-600 hover:bg-purple-700 text-white"
                    >
                      {imagePicker?.replaceIdx !== undefined ? 'Replace Image' : 'Add Image'}
                    </Button>
                  </div>
                </div>
              )}
            </DialogContent>
          </Dialog>
        </div>
      </div>
    </ErrorBoundary>
  );
}