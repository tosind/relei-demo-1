"use client";

import React, { useState, useRef, useEffect, useCallback } from 'react';
import { DndContext, closestCenter, KeyboardSensor, PointerSensor, useSensor, useSensors, DragEndEvent } from '@dnd-kit/core';
import { arrayMove, SortableContext, sortableKeyboardCoordinates, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card } from '@/components/ui/card';
import { Plus, Type, Image, GripVertical, Trash2, Move, Bold, Italic, Underline, AlignLeft, AlignCenter, AlignRight, List, ListOrdered, Link, Palette, X, Undo, Redo, ChevronLeft, ChevronRight } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface ContentBlock {
  id: string;
  type: 'text' | 'image' | 'heading' | 'list' | 'columns';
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
    columnCount?: number;
  };
}

interface BlockEditorProps {
  initialBlocks?: ContentBlock[];
  onChange?: (blocks: ContentBlock[]) => void;
  onSave?: (blocks: ContentBlock[]) => void;
  extractedImages?: Array<{
    id: number;
    dataUrl: string;
    fileName: string;
    description?: string;
  }>;
}

function SortableBlock({ block, onUpdate, onDelete, extractedImages, openImageSelector }: { 
  block: ContentBlock; 
  onUpdate: (id: string, updates: Partial<ContentBlock>) => void;
  onDelete: (id: string) => void;
  extractedImages?: Array<{
    id: number;
    dataUrl: string;
    fileName: string;
    description?: string;
  }>;
  openImageSelector?: (type: 'new' | 'replace', blockId?: string) => void;
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: block.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  const renderFormattingToolbar = () => (
    <div className="absolute top-0 left-1/2 transform -translate-x-1/2 -translate-y-full opacity-0 group-hover:opacity-100 transition-all duration-200 bg-white/95 backdrop-blur-sm shadow-lg rounded-lg p-2 z-40 border border-gray-300 pointer-events-none group-hover:pointer-events-auto">
      <div className="flex items-center gap-1">
      {/* Font Family */}
      <Select 
        value={block.styles?.fontFamily || 'Inter'} 
        onValueChange={(value) => {
          onUpdate(block.id, { 
            styles: { ...block.styles, fontFamily: value }
          });
        }}
      >
        <SelectTrigger className="w-24 h-7 text-xs">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="Inter">Inter</SelectItem>
          <SelectItem value="Georgia">Georgia</SelectItem>
          <SelectItem value="Times">Times</SelectItem>
          <SelectItem value="Arial">Arial</SelectItem>
        </SelectContent>
      </Select>

      {/* Font Size */}
      <Select 
        value={block.styles?.fontSize || '16px'} 
        onValueChange={(value) => {
          onUpdate(block.id, { 
            styles: { ...block.styles, fontSize: value }
          });
        }}
      >
        <SelectTrigger className="w-16 h-7 text-xs">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="12px">12px</SelectItem>
          <SelectItem value="14px">14px</SelectItem>
          <SelectItem value="16px">16px</SelectItem>
          <SelectItem value="18px">18px</SelectItem>
          <SelectItem value="20px">20px</SelectItem>
          <SelectItem value="24px">24px</SelectItem>
        </SelectContent>
      </Select>

      <div className="w-px h-4 bg-gray-300 mx-1" />

      {/* Text Styling */}
      <Button
        variant={block.styles?.fontWeight === 'bold' ? "default" : "ghost"}
        size="sm"
        className="h-7 w-7 p-0"
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          const newWeight = block.styles?.fontWeight === 'bold' ? 'normal' : 'bold';
          onUpdate(block.id, { 
            styles: { 
              ...block.styles, 
              fontWeight: newWeight 
            }
          });
        }}
      >
        <Bold className="w-3 h-3" />
      </Button>
      
      <Button
        variant={block.styles?.fontStyle === 'italic' ? "default" : "ghost"}
        size="sm"
        className="h-7 w-7 p-0"
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          const newStyle = block.styles?.fontStyle === 'italic' ? 'normal' : 'italic';
          onUpdate(block.id, { 
            styles: { 
              ...block.styles, 
              fontStyle: newStyle 
            }
          });
        }}
      >
        <Italic className="w-3 h-3" />
      </Button>
      
      <Button
        variant={block.styles?.textDecoration === 'underline' ? "default" : "ghost"}
        size="sm"
        className="h-7 w-7 p-0"
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          const newDecoration = block.styles?.textDecoration === 'underline' ? 'none' : 'underline';
          onUpdate(block.id, { 
            styles: { 
              ...block.styles, 
              textDecoration: newDecoration 
            }
          });
        }}
      >
        <Underline className="w-3 h-3" />
      </Button>

      <div className="w-px h-4 bg-gray-300 mx-1" />

      {/* Alignment */}
      <Button
        variant={block.styles?.textAlign === 'left' ? "default" : "ghost"}
        size="sm"
        className="h-7 w-7 p-0"
        onClick={() => onUpdate(block.id, { 
          styles: { ...block.styles, textAlign: 'left' }
        })}
      >
        <AlignLeft className="w-3 h-3" />
      </Button>
      
      <Button
        variant={block.styles?.textAlign === 'center' ? "default" : "ghost"}
        size="sm"
        className="h-7 w-7 p-0"
        onClick={() => onUpdate(block.id, { 
          styles: { ...block.styles, textAlign: 'center' }
        })}
      >
        <AlignCenter className="w-3 h-3" />
      </Button>
      
      <Button
        variant={block.styles?.textAlign === 'right' ? "default" : "ghost"}
        size="sm"
        className="h-7 w-7 p-0"
        onClick={() => onUpdate(block.id, { 
          styles: { ...block.styles, textAlign: 'right' }
        })}
      >
        <AlignRight className="w-3 h-3" />
      </Button>

      <div className="w-px h-4 bg-gray-300 mx-1" />

      {/* Color Picker */}
      <Popover>
        <PopoverTrigger asChild>
          <Button variant="ghost" size="sm" className="h-7 w-7 p-0">
            <Palette className="w-3 h-3" />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-48 p-3">
          <div className="space-y-2">
            <p className="text-xs font-medium">Text Color</p>
            <div className="grid grid-cols-6 gap-1">
              {['#000000', '#374151', '#ef4444', '#f97316', '#eab308', '#22c55e', '#3b82f6', '#8b5cf6'].map((color) => (
                <button
                  key={color}
                  className="w-6 h-6 rounded border"
                  style={{ backgroundColor: color }}
                  onClick={() => onUpdate(block.id, { 
                    styles: { ...block.styles, color }
                  })}
                />
              ))}
            </div>
          </div>
        </PopoverContent>
      </Popover>
      </div>
    </div>
  );

  const renderBlockContent = () => {
    switch (block.type) {
      case 'text':
        return (
          <div className="group relative space-y-2">
            <Textarea
              value={typeof block.content === 'string' ? block.content : String(block.content || '')}
              onChange={(e) => {
                // Preserve cursor position by only updating content
                onUpdate(block.id, { content: e.target.value });
              }}
              onBlur={() => {
                // Apply any pending style changes on blur
                if (block.styles) {
                  onUpdate(block.id, { styles: block.styles });
                }
              }}
              placeholder="Enter your text here..."
              className="min-h-[100px] text-left border-0 shadow-none resize-none p-0 focus-visible:ring-0 bg-transparent"
              style={{
                direction: 'ltr',
                textAlign: block.styles?.textAlign || 'left',
                fontSize: block.styles?.fontSize || '16px',
                fontWeight: block.styles?.fontWeight || 'normal',
                fontStyle: block.styles?.fontStyle || 'normal',
                textDecoration: block.styles?.textDecoration || 'none',
                color: block.styles?.color || '#000000',
                fontFamily: block.styles?.fontFamily || 'Inter',
                unicodeBidi: 'embed'
              }}
              dir="ltr"
            />
            {renderFormattingToolbar()}
          </div>
        );

      case 'heading':
        return (
          <div className="group relative space-y-2">
            <Textarea
              value={typeof block.content === 'string' ? block.content : String(block.content || '')}
              onChange={(e) => {
                onUpdate(block.id, { content: e.target.value });
              }}
              onBlur={() => {
                if (block.styles) {
                  onUpdate(block.id, { styles: block.styles });
                }
              }}
              placeholder="Enter heading text..."
              className="min-h-[60px] font-semibold text-left border-0 shadow-none resize-none p-0 focus-visible:ring-0 bg-transparent"
              style={{
                direction: 'ltr',
                textAlign: block.styles?.textAlign || 'left',
                fontSize: block.styles?.fontSize || '24px',
                fontWeight: block.styles?.fontWeight || 'bold',
                fontStyle: block.styles?.fontStyle || 'normal',
                textDecoration: block.styles?.textDecoration || 'none',
                color: block.styles?.color || '#000000',
                fontFamily: block.styles?.fontFamily || 'Inter',
                unicodeBidi: 'embed'
              }}
              dir="ltr"
            />
            {renderFormattingToolbar()}
          </div>
        );

      case 'list':
        return (
          <div className="group relative space-y-2">
            <Textarea
              value={typeof block.content === 'string' ? block.content : String(block.content || '')}
              onChange={(e) => onUpdate(block.id, { content: e.target.value })}
              placeholder="• Item 1&#10;• Item 2&#10;• Item 3"
              className="min-h-[100px] text-left border-0 shadow-none resize-none p-0 focus-visible:ring-0 bg-transparent"
              style={{
                direction: 'ltr',
                textAlign: 'left',
                fontSize: block.styles?.fontSize || '16px',
                fontWeight: block.styles?.fontWeight || 'normal',
                fontStyle: block.styles?.fontStyle || 'normal',
                color: block.styles?.color || '#000000',
                fontFamily: block.styles?.fontFamily || 'Inter',
                unicodeBidi: 'embed'
              }}
              dir="ltr"
            />
            <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
              <Button
                variant={block.styles?.listType === 'bullet' ? "default" : "ghost"}
                size="sm"
                className="h-7 px-2 text-xs"
                onClick={() => onUpdate(block.id, { 
                  styles: { ...block.styles, listType: 'bullet' }
                })}
              >
                <List className="w-3 h-3 mr-1" />
                Bullet
              </Button>
              <Button
                variant={block.styles?.listType === 'numbered' ? "default" : "ghost"}
                size="sm"
                className="h-7 px-2 text-xs"
                onClick={() => onUpdate(block.id, { 
                  styles: { ...block.styles, listType: 'numbered' }
                })}
              >
                <ListOrdered className="w-3 h-3 mr-1" />
                Numbered
              </Button>
            </div>
          </div>
        );

      case 'image':
        console.log('🖼️ Rendering image block:', { 
          blockId: block.id, 
          hasContent: !!block.content, 
          contentLength: block.content?.length,
          contentPrefix: block.content?.substring(0, 50),
          isValidDataUrl: block.content?.startsWith('data:'),
          imageType: block.content?.includes('jpeg') ? 'jpeg' : block.content?.includes('png') ? 'png' : 'unknown'
        });
        return (
          <div className="space-y-2">
            {block.content ? (
              <div className="relative group/image">
                <img 
                  src={block.content} 
                  alt="Extracted image"
                  className="max-w-full h-auto rounded shadow-sm"
                  style={{ 
                    display: block.styles?.textAlign === 'center' ? 'block' : 'inline-block',
                    margin: block.styles?.textAlign === 'center' ? '0 auto' : '0',
                    float: block.styles?.textAlign === 'right' ? 'right' : 'none'
                  }}
                  onError={(e) => {
                    console.error('❌ Image failed to load:', {
                      blockId: block.id,
                      contentPrefix: block.content?.substring(0, 100),
                      contentLength: block.content?.length,
                      isValidDataUrl: block.content?.startsWith('data:'),
                      error: e
                    });
                    // Don't hide the image, show error placeholder instead
                    e.currentTarget.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjEwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjZjNmNGY2Ii8+PHRleHQgeD0iNTAlIiB5PSI1MCUiIGZvbnQtZmFtaWx5PSJBcmlhbCIgZm9udC1zaXplPSIxNCIgZmlsbD0iIzY2NjY2NiIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZHk9Ii4zZW0iPkltYWdlIEVycm9yPC90ZXh0Pjwvc3ZnPg==';
                  }}
                />
                <div className="opacity-0 group-hover/image:opacity-100 transition-opacity absolute top-2 right-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => onUpdate(block.id, { content: '' })}
                    className="bg-white/90 backdrop-blur-sm"
                  >
                    Replace
                  </Button>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                {extractedImages && extractedImages.length > 0 ? (
                  <div>
                    <p className="text-sm text-gray-600 mb-2">Select from extracted images:</p>
                    <div className="grid grid-cols-2 gap-2 max-h-40 overflow-y-auto">
                      {extractedImages.map((img) => (
                        <div 
                          key={img.id}
                          className="cursor-pointer hover:opacity-80 transition-opacity"
                          onClick={() => onUpdate(block.id, { content: img.dataUrl })}
                        >
                          <img 
                            src={img.dataUrl} 
                            alt={img.description || img.fileName}
                            className="w-full h-20 object-cover rounded border"
                          />
                          <p className="text-xs text-gray-500 mt-1 truncate">{img.fileName}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="border-2 border-dashed border-gray-200 rounded-lg p-6 text-center">
                    <Image className="w-8 h-8 mx-auto text-gray-400 mb-2" />
                    <p className="text-gray-500 text-sm">No images available</p>
                  </div>
                )}
              </div>
            )}
          </div>
        );

      case 'columns':
        const columnCount = block.styles?.columnCount || 2;
        let columns: Array<{id: string, items: Array<{id: string, type: string, content: string}>}> = [];
        
        try {
          const parsedContent = JSON.parse(block.content || '[]');
          // Handle backward compatibility with old text-only columns - only if content exists
          if (parsedContent.length > 0 && typeof parsedContent[0].content === 'string') {
            columns = parsedContent.map((col: any, index: number) => ({
              id: col.id || `col-${index + 1}`,
              items: col.content && col.content.trim() ? [{ id: `item-1`, type: 'text', content: col.content }] : []
            }));
          } else {
            columns = parsedContent.length > 0 ? parsedContent : Array.from({ length: columnCount }, (_, i) => ({
              id: `col-${i + 1}`,
              items: []
            }));
          }
        } catch {
          // Fallback for invalid JSON - start with empty columns
          columns = Array.from({ length: columnCount }, (_, i) => ({
            id: `col-${i + 1}`,
            items: []
          }));
        }

        const updateColumnContent = (columnId: string, itemId: string, newContent: string) => {
          const updatedColumns = columns.map(col => 
            col.id === columnId ? {
              ...col,
              items: col.items.map(item => 
                item.id === itemId ? { ...item, content: newContent } : item
              )
            } : col
          );
          console.log('📝 Column content updated:', {
            columnId,
            itemId,
            contentLength: newContent?.length || 0,
            blockId: block.id
          });
          
          onUpdate?.(block.id, { content: JSON.stringify(updatedColumns) });
        };

        const addItemToColumn = (columnId: string, type: 'text' | 'heading' | 'image') => {
          if (type === 'image') {
            const newItemId = `item-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
            const updatedColumns = columns.map(col => 
              col.id === columnId ? {
                ...col,
                items: [...col.items, { id: newItemId, type, content: '' }]
              } : col
            );
            console.log('📝 Column image item added:', {
              columnId,
              itemType: type,
              blockId: block.id
            });
            onUpdate?.(block.id, { content: JSON.stringify(updatedColumns) });
            // Trigger image selector for the new item
            openImageSelector?.('replace', `${block.id}-${columnId}-${newItemId}`);
          } else {
            const newItemId = `item-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
            const updatedColumns = columns.map(col => 
              col.id === columnId ? {
                ...col,
                items: [...col.items, { id: newItemId, type, content: '' }]
              } : col
            );
            console.log('📝 Column text/heading item added:', {
              columnId,
              itemType: type,
              blockId: block.id
            });
            onUpdate?.(block.id, { content: JSON.stringify(updatedColumns) });
          }
        };

        const removeItemFromColumn = (columnId: string, itemId: string) => {
          const updatedColumns = columns.map(col => 
            col.id === columnId ? {
              ...col,
              items: col.items.filter(item => item.id !== itemId)
            } : col
          );
          onUpdate?.(block.id, { content: JSON.stringify(updatedColumns) });
        };

        const renderColumnItem = (columnId: string, item: {id: string, type: string, content: string}) => {
          switch (item.type) {
            case 'heading':
              return (
                <div key={item.id} className={`group/heading-${item.id} relative mb-1`}>
                  <Textarea
                    value={item.content}
                    onChange={(e) => updateColumnContent(columnId, item.id, e.target.value)}
                    placeholder="Enter heading..."
                    className="min-h-[60px] text-lg font-bold border-0 bg-transparent resize-none focus:ring-0 focus:outline-none p-2 hover:bg-gray-50/50 transition-colors w-full"
                    style={{
                      fontSize: '18px',
                      fontWeight: 'bold',
                      fontFamily: block.styles?.fontFamily || 'Inter',
                      color: block.styles?.color || '#000000',
                      textAlign: block.styles?.textAlign || 'left'
                    }}
                  />
                  <div className={`absolute top-0 left-1/2 transform -translate-x-1/2 -translate-y-full opacity-0 group-hover/heading-${item.id}:opacity-100 transition-all duration-200 bg-white/95 backdrop-blur-sm shadow-lg rounded-lg p-2 z-40 border border-gray-300 pointer-events-none group-hover/heading-${item.id}:pointer-events-auto`}>
                    <div className="flex items-center gap-2">
                      <div className="flex items-center gap-1">
                        <Button size="sm" variant="ghost" className="h-7 w-7 p-0 hover:bg-gray-100">
                          <Bold className="w-3 h-3" />
                        </Button>
                        <Button size="sm" variant="ghost" className="h-7 w-7 p-0 hover:bg-gray-100">
                          <Italic className="w-3 h-3" />
                        </Button>
                        <Button size="sm" variant="ghost" className="h-7 w-7 p-0 hover:bg-gray-100">
                          <Underline className="w-3 h-3" />
                        </Button>
                      </div>
                      <div className="w-px h-4 bg-gray-300"></div>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => removeItemFromColumn(columnId, item.id)}
                        className="h-7 w-7 p-0 text-red-500 hover:bg-red-50"
                      >
                        <X className="w-3 h-3" />
                      </Button>
                    </div>
                  </div>
                </div>
              );

            case 'image':
              console.log('Rendering image item:', { itemId: item.id, hasContent: !!item.content, content: item.content?.substring(0, 50) + '...' });
              return (
                <div key={item.id} className="group relative">
                  {item.content ? (
                    <div className="relative">
                      <img 
                        src={item.content} 
                        alt="Column content" 
                        className="w-full h-auto rounded"
                      />
                      <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity rounded flex items-center justify-center">
                        <div className="flex gap-2">
                          <Popover>
                            <PopoverTrigger asChild>
                              <Button
                                size="sm"
                                variant="outline"
                                className="bg-white/90 backdrop-blur-sm h-8 px-3 text-xs"
                              >
                                Replace
                              </Button>
                            </PopoverTrigger>
                            <PopoverContent className="w-80">
                              <div className="space-y-3">
                                <h4 className="font-medium">Choose Image</h4>
                                {extractedImages && extractedImages.length > 0 ? (
                                  <div className="grid grid-cols-2 gap-2 max-h-48 overflow-y-auto">
                                    {extractedImages.map((img) => (
                                      <div 
                                        key={img.id}
                                        className="cursor-pointer hover:opacity-80 transition-opacity border rounded"
                                        onClick={() => updateColumnContent(columnId, item.id, img.dataUrl)}
                                      >
                                        <img src={img.dataUrl} alt="Extracted" className="w-full h-20 object-cover rounded" />
                                      </div>
                                    ))}
                                  </div>
                                ) : (
                                  <div className="text-center py-4">
                                    <Image className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                                    <p className="text-sm text-gray-500">No images available</p>
                                  </div>
                                )}
                              </div>
                            </PopoverContent>
                          </Popover>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => removeItemFromColumn(columnId, item.id)}
                            className="bg-white/90 backdrop-blur-sm h-8 w-8 p-0"
                          >
                            <X className="w-3 h-3" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="border-2 border-dashed border-gray-300 rounded p-4 text-center bg-gray-50/50">
                      <div className="space-y-3">
                        <div>
                          <Image className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                          <p className="text-sm text-gray-500 mb-2">No image selected</p>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => openImageSelector?.('replace', `${block.id}-${columnId}-${item.id}`)}
                            className="mb-2"
                          >
                            Select Image
                          </Button>
                        </div>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => removeItemFromColumn(columnId, item.id)}
                          className="mt-2"
                        >
                          <X className="w-3 h-3 mr-1" />
                          Remove
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              );

            default: // text
              return (
                <div key={item.id} className={`group/text-${item.id} relative mb-1`}>
                  <Textarea
                    value={item.content}
                    onChange={(e) => updateColumnContent(columnId, item.id, e.target.value)}
                    placeholder="Enter text content..."
                    className="min-h-[80px] text-sm border-0 bg-transparent resize-none focus:ring-0 focus:outline-none p-2 hover:bg-gray-50/50 transition-colors w-full"
                    style={{
                      fontSize: block.styles?.fontSize || '16px',
                      fontFamily: block.styles?.fontFamily || 'Inter',
                      color: block.styles?.color || '#000000',
                      textAlign: block.styles?.textAlign || 'left'
                    }}
                  />
                  <div className={`absolute top-0 left-1/2 transform -translate-x-1/2 -translate-y-full opacity-0 group-hover/text-${item.id}:opacity-100 transition-all duration-200 bg-white/95 backdrop-blur-sm shadow-lg rounded-lg p-2 z-40 border border-gray-300 pointer-events-none group-hover/text-${item.id}:pointer-events-auto`}>
                    <div className="flex items-center gap-2">
                      <div className="flex items-center gap-1">
                        <Button size="sm" variant="ghost" className="h-7 w-7 p-0 hover:bg-gray-100">
                          <Bold className="w-3 h-3" />
                        </Button>
                        <Button size="sm" variant="ghost" className="h-7 w-7 p-0 hover:bg-gray-100">
                          <Italic className="w-3 h-3" />
                        </Button>
                        <Button size="sm" variant="ghost" className="h-7 w-7 p-0 hover:bg-gray-100">
                          <Underline className="w-3 h-3" />
                        </Button>
                        <Button size="sm" variant="ghost" className="h-7 w-7 p-0 hover:bg-gray-100">
                          <AlignLeft className="w-3 h-3" />
                        </Button>
                      </div>
                      <div className="w-px h-4 bg-gray-300"></div>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => removeItemFromColumn(columnId, item.id)}
                        className="h-7 w-7 p-0 text-red-500 hover:bg-red-50"
                      >
                        <X className="w-3 h-3" />
                      </Button>
                    </div>
                  </div>
                </div>
              );
          }
        };

        return (
          <div className="space-y-2">
            <div className={`grid gap-6 ${columnCount === 2 ? 'grid-cols-2' : 'grid-cols-3'}`}>
              {columns.map((column, index) => (
                <div key={column.id} className="min-h-[120px]">
                  <div className="space-y-2 min-h-[120px]">
                    {column.items.length === 0 ? (
                      <div className="flex items-center justify-center h-32 bg-gray-50/50 rounded-lg border-2 border-dashed border-gray-200 hover:border-gray-300 transition-colors">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" className="h-12 w-12 rounded-full bg-white shadow-sm hover:shadow-md transition-shadow">
                              <Plus className="w-5 h-5 text-gray-600" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="center">
                            <DropdownMenuItem onClick={() => addItemToColumn(column.id, 'text')}>
                              <Type className="w-4 h-4 mr-2" />
                              Add Text
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => addItemToColumn(column.id, 'heading')}>
                              <Type className="w-4 h-4 mr-2" />
                              Add Heading
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => addItemToColumn(column.id, 'image')}>
                              <Image className="w-4 h-4 mr-2" />
                              Add Image
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    ) : (
                      <>
                        {column.items.map(item => renderColumnItem(column.id, item))}
                        <div className="text-center opacity-0 group-hover:opacity-100 transition-opacity">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button size="sm" variant="ghost" className="h-8 w-8 rounded-full">
                                <Plus className="w-4 h-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="center">
                              <DropdownMenuItem onClick={() => addItemToColumn(column.id, 'text')}>
                                <Type className="w-4 h-4 mr-2" />
                                Add Text
                              </DropdownMenuItem>
                              <DropdownMenuItem onClick={() => addItemToColumn(column.id, 'heading')}>
                                <Type className="w-4 h-4 mr-2" />
                                Add Heading
                              </DropdownMenuItem>
                              <DropdownMenuItem onClick={() => addItemToColumn(column.id, 'image')}>
                                <Image className="w-4 h-4 mr-2" />
                                Add Image
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div ref={setNodeRef} style={style} className="group mb-2 relative" data-block-id={block.id}>
      <div className="border border-transparent hover:border-gray-200 rounded-lg p-4 transition-all duration-200">
        <div className="flex items-start gap-2">
          <div className="flex flex-col items-center gap-1 pt-2 opacity-0 group-hover:opacity-100 transition-opacity">
            <div
              {...attributes}
              {...listeners}
              className="cursor-grab active:cursor-grabbing p-1 hover:bg-gray-100 rounded text-gray-400 hover:text-gray-600"
            >
              <GripVertical className="w-3 h-3" />
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onDelete(block.id)}
              className="p-1 hover:bg-red-50 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
            >
              <Trash2 className="w-3 h-3" />
            </Button>
          </div>
          <div className="flex-1">
            {renderBlockContent()}
          </div>
        </div>
      </div>
    </div>
  );
}

// Helper: count images in a block
function countImagesInBlock(block: ContentBlock) {
  if (block.type === 'image') return block.content ? 1 : 0;
  if (block.type === 'columns') {
    try {
      const columns = JSON.parse(block.content || '[]');
      return columns.reduce((acc: number, col: any) => acc + col.items.filter((item: any) => item.type === 'image' && item.content).length, 0);
    } catch {
      return 0;
    }
  }
  return 0;
}

export function BlockEditor({ initialBlocks = [], onChange, onSave, extractedImages }: BlockEditorProps) {
  // Parse initialBlocks if they come as a string
  const parseInitialBlocks = () => {
    if (!initialBlocks || initialBlocks.length === 0) return [];
    
    // If it's already an array of objects, use it directly
    if (Array.isArray(initialBlocks) && initialBlocks.every(b => typeof b === 'object')) {
      return initialBlocks;
    }
    
    // If it's a string, try to parse it
    if (typeof initialBlocks === 'string') {
      try {
        const parsed = JSON.parse(initialBlocks);
        if (Array.isArray(parsed)) return parsed;
      } catch (e) {
        console.error('Failed to parse initialBlocks string:', e);
      }
    }
    
    return [];
  };
  
  const [blocks, setBlocks] = useState<ContentBlock[]>(parseInitialBlocks());
  const [hasInitialized, setHasInitialized] = useState(false);
  const saveTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const [history, setHistory] = useState<ContentBlock[][]>([parseInitialBlocks()]);
  const [historyIndex, setHistoryIndex] = useState(0);
  const [showImageSelector, setShowImageSelector] = useState(false);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [pendingImageInsertion, setPendingImageInsertion] = useState<{ type: 'new' | 'replace', blockId?: string } | null>(null);

  // Add state to history when blocks change
  const addToHistory = useCallback((newBlocks: ContentBlock[]) => {
    setHistory(prev => {
      const newHistory = prev.slice(0, historyIndex + 1);
      newHistory.push([...newBlocks]);
      return newHistory.slice(-50); // Keep last 50 states
    });
    setHistoryIndex(prev => Math.min(prev + 1, 49));
  }, [historyIndex]);

  // Undo function
  const undo = useCallback(() => {
    if (historyIndex > 0) {
      const newIndex = historyIndex - 1;
      const previousBlocks = history[newIndex];
      setBlocks([...previousBlocks]);
      setHistoryIndex(newIndex);
      onChange?.(previousBlocks);
    }
  }, [historyIndex, history, onChange]);

  // Redo function
  const redo = useCallback(() => {
    if (historyIndex < history.length - 1) {
      const newIndex = historyIndex + 1;
      const nextBlocks = history[newIndex];
      setBlocks([...nextBlocks]);
      setHistoryIndex(newIndex);
      onChange?.(nextBlocks);
    }
  }, [historyIndex, history, onChange]);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'z' && !e.shiftKey) {
        e.preventDefault();
        undo();
      } else if ((e.ctrlKey || e.metaKey) && (e.key === 'y' || (e.key === 'z' && e.shiftKey))) {
        e.preventDefault();
        redo();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [undo, redo]);

  // Handle initialization and detect content updates (including async image integration)
  useEffect(() => {
    const parsedBlocks = parseInitialBlocks();
    
    if (!hasInitialized && parsedBlocks.length > 0) {
      console.log('BlockEditor: One-time initialization:', parsedBlocks.length, 'blocks');
      setBlocks(parsedBlocks);
      setHasInitialized(true);
      setHistory([parsedBlocks]);
      setHistoryIndex(0);
    } else if (hasInitialized && parsedBlocks.length > 0) {
      // Check if content has been updated (e.g., images added asynchronously)
      const hasNewImageBlocks = parsedBlocks.some(block => 
        block.type === 'image' && 
        block.metadata?.source === 'auto-integrated' &&
        !blocks.find(existing => existing.id === block.id)
      );
      
      if (hasNewImageBlocks) {
        console.log('🖼️ BlockEditor: Detected new integrated images, refreshing content');
        setBlocks(parsedBlocks);
        addToHistory(parsedBlocks);
      }
    }
  }, [initialBlocks.length, hasInitialized, initialBlocks]);
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (over && active.id !== over.id) {
      const oldIndex = blocks.findIndex(block => block.id === active.id);
      const newIndex = blocks.findIndex(block => block.id === over.id);
      
      const newBlocks = arrayMove(blocks, oldIndex, newIndex);
      setBlocks(newBlocks);
      addToHistory(newBlocks);
      onChange?.(newBlocks);
    }
  };

  const openImageSelector = (type: 'new' | 'replace', blockId?: string) => {
    if (!extractedImages || extractedImages.length === 0) {
      // If no extracted images, create empty image block
      if (type === 'new') {
        // Create empty image block directly  
        const newBlockId = `block-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
        const newBlock: ContentBlock = {
          id: newBlockId,
          type: 'image',
          content: '',
          styles: {
            fontSize: '16px',
            fontWeight: 'normal', 
            textAlign: 'left',
            fontFamily: 'Inter',
            color: '#000000'
          }
        };
        
        const newBlocks = [...blocks, newBlock];
        setBlocks(newBlocks);
        addToHistory(newBlocks);
        onChange?.(newBlocks);
      }
      return;
    }
    
    setPendingImageInsertion({ type, blockId });
    setSelectedImageIndex(0);
    setShowImageSelector(true);
  };

  const handleImageSelection = () => {
    if (!extractedImages || !pendingImageInsertion) return;
    
    const selectedImage = extractedImages[selectedImageIndex];
    console.log('handleImageSelection called:', { 
      selectedImageIndex,
      extractedImagesLength: extractedImages.length,
      selectedImage: selectedImage?.fileName, 
      pendingInsertion: pendingImageInsertion 
    });
    
    if (!selectedImage) {
      console.error('Selected image is undefined!', { selectedImageIndex, extractedImages });
      return;
    }
    
    if (pendingImageInsertion?.type === 'new') {
      // Only allow if the last block has <2 images
      const lastBlock = blocks[blocks.length - 1];
      if (lastBlock && countImagesInBlock(lastBlock) >= 2) {
        alert('You can only have up to 2 images per block.');
        setShowImageSelector(false);
        setPendingImageInsertion(null);
        return;
      }
      // Create new image block directly
      const newBlockId = `block-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
      const newBlock: ContentBlock = {
        id: newBlockId,
        type: 'image',
        content: selectedImage.dataUrl,
        styles: {
          fontSize: '16px',
          fontWeight: 'normal',
          textAlign: 'left',
          fontFamily: 'Inter',
          color: '#000000'
        }
      };
      
      const newBlocks = [...blocks, newBlock];
      setBlocks(newBlocks);
      addToHistory(newBlocks);
      onChange?.(newBlocks);
    } else if (pendingImageInsertion.type === 'replace' && pendingImageInsertion.blockId) {
      // Handle column image replacement
      if (pendingImageInsertion.blockId.includes('-')) {
        const parts = pendingImageInsertion.blockId.split('-');
        console.log('Column image replacement - Parts:', parts);
        console.log('Full blockId string:', pendingImageInsertion.blockId);
        
        // The blockId format is: blockId-columnId-itemId
        // We need to find where the real block ID ends and column ID begins
        // Block IDs start with "block-" so we need to find the pattern
        const blockIdMatch = pendingImageInsertion.blockId.match(/^(block-\d+-\w+)-(.+)$/);
        if (blockIdMatch) {
          const blockId = blockIdMatch[1]; // Full block ID like "block-1753468658103-af9mv20ct"
          const remainder = blockIdMatch[2]; // Rest like "col-1-item-1753468662416-msd4anzh2"
          
          // Parse the remainder to get column and item IDs
          const remainderParts = remainder.split('-');
          if (remainderParts.length >= 4 && remainderParts[0] === 'col') {
            const columnId = `col-${remainderParts[1]}`; // col-1
            const itemId = remainderParts.slice(2).join('-'); // item-1753468662416-msd4anzh2
          
            console.log('Parsed IDs:', { blockId, columnId, itemId });
            
            const targetBlock = blocks.find(b => b.id === blockId);
          if (targetBlock && targetBlock.type === 'columns') {
            try {
              const columns = JSON.parse(targetBlock.content || '[]');
              console.log('Current columns before update:', columns);
              
              const updatedColumns = columns.map((col: any) => {
                if (col.id === columnId) {
                  console.log('Updating column:', col.id, 'Item ID:', itemId);
                  return {
                    ...col,
                    items: col.items.map((item: any) => {
                      if (item.id === itemId) {
                        console.log('Found item to update:', item.id, 'New content:', selectedImage.dataUrl);
                        return { ...item, content: selectedImage.dataUrl };
                      }
                      return item;
                    })
                  };
                }
                return col;
              });
              
              console.log('Updated columns after change:', updatedColumns);
              // Update the block directly
              setBlocks(prevBlocks => {
                const updatedBlocks = prevBlocks.map(b => 
                  b.id === blockId ? { ...b, content: JSON.stringify(updatedColumns) } : b
                );
                addToHistory(updatedBlocks);
                return updatedBlocks;
              });
              
              // Trigger onChange to parent
              onChange?.(blocks.map(b => 
                b.id === blockId ? { ...b, content: JSON.stringify(updatedColumns) } : b
              ));
              
            } catch (error) {
              console.error('Error updating column image:', error);
            }
          } else {
            console.error('Target block not found or not columns type:', { blockId, targetBlock });
          }
          } else {
            console.error('Could not parse block ID format:', pendingImageInsertion.blockId);
          }
        }
      } else {
        // Handle regular image block replacement
        setBlocks(prevBlocks => {
          const updatedBlocks = prevBlocks.map(b => 
            b.id === pendingImageInsertion.blockId ? { ...b, content: selectedImage.dataUrl } : b
          );
          addToHistory(updatedBlocks);
          onChange?.(updatedBlocks);
          return updatedBlocks;
        });
      }
    }
    
    setShowImageSelector(false);
    setPendingImageInsertion(null);
  };

  const addBlock = (type: ContentBlock['type'] | 'columns-2' | 'columns-3') => {
    if (type === 'image') {
      // Only allow if the last block has <2 images or no image block exists
      const lastBlock = blocks[blocks.length - 1];
      if (lastBlock && countImagesInBlock(lastBlock) >= 2) {
        alert('You can only have up to 2 images per block.');
        return;
      }
      openImageSelector('new');
      return;
    }
    // Create the block directly inline
    const newBlockId = `block-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    
    let blockType: ContentBlock['type'];
    let content = '';
    let columnCount = 1;
    
    if (type === 'columns-2') {
      blockType = 'columns';
      columnCount = 2;
      content = JSON.stringify([
        { id: 'col-1', items: [] },
        { id: 'col-2', items: [] }
      ]);
    } else if (type === 'columns-3') {
      blockType = 'columns';
      columnCount = 3;
      content = JSON.stringify([
        { id: 'col-1', items: [] },
        { id: 'col-2', items: [] },
        { id: 'col-3', items: [] }
      ]);
    } else {
      blockType = type as ContentBlock['type'];
      if (type === 'list') {
        content = '• \n• \n• ';
      } else {
        content = '';
      }
    }
    
    const newBlock: ContentBlock = {
      id: newBlockId,
      type: blockType,
      content,
      styles: {
        fontSize: type === 'heading' ? '24px' : '16px',
        fontWeight: type === 'heading' ? 'bold' : 'normal',
        textAlign: 'left',
        fontFamily: 'Inter',
        color: '#000000',
        listType: type === 'list' ? 'bullet' : undefined,
        columnCount: blockType === 'columns' ? columnCount : undefined
      }
    };
    
    const newBlocks = [...blocks, newBlock];
    setBlocks(newBlocks);
    addToHistory(newBlocks);
    
    // Immediately trigger save for new blocks (addBlockDirectly)
    console.log('🆕 New block added directly, triggering immediate save:', {
      blockType: newBlock.type,
      blockId: newBlock.id,
      totalBlocks: newBlocks.length
    });
    onChange?.(newBlocks);
    
    // Also trigger onSave if available for immediate persistence
    onSave?.(newBlocks);
  };

  const addBlockDirectly = (type: ContentBlock['type'] | 'columns-2' | 'columns-3', imageContent?: string) => {
    const newBlockId = `block-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    
    let blockType: ContentBlock['type'];
    let content = '';
    let columnCount = 1;
    
    if (type === 'columns-2') {
      blockType = 'columns';
      columnCount = 2;
      content = JSON.stringify([
        { id: 'col-1', items: [] },
        { id: 'col-2', items: [] }
      ]);
    } else if (type === 'columns-3') {
      blockType = 'columns';
      columnCount = 3;
      content = JSON.stringify([
        { id: 'col-1', items: [] },
        { id: 'col-2', items: [] },
        { id: 'col-3', items: [] }
      ]);
    } else {
      blockType = type as ContentBlock['type'];
      if (type === 'list') {
        content = '• \n• \n• ';
      } else if (type === 'image' && imageContent) {
        content = imageContent;
      } else {
        content = '';
      }
    }
    
    const newBlock: ContentBlock = {
      id: newBlockId,
      type: blockType,
      content,
      styles: {
        fontSize: type === 'heading' ? '24px' : '16px',
        fontWeight: type === 'heading' ? 'bold' : 'normal',
        textAlign: 'left',
        fontFamily: 'Inter',
        color: '#000000',
        listType: type === 'list' ? 'bullet' : undefined,
        columnCount: blockType === 'columns' ? columnCount : undefined
      }
    };
    
    const newBlocks = [...blocks, newBlock];
    setBlocks(newBlocks);
    addToHistory(newBlocks);
    
    // Immediately trigger save for new blocks to ensure persistence
    console.log('🆕 New block added, triggering immediate save:', {
      blockType: newBlock.type,
      blockId: newBlock.id,
      totalBlocks: newBlocks.length
    });
    onChange?.(newBlocks);
    
    // Also trigger onSave if available for immediate persistence
    onSave?.(newBlocks);
    
    // Scroll to the new block after a short delay to ensure it's rendered
    setTimeout(() => {
      const newBlockElement = document.querySelector(`[data-block-id="${newBlockId}"]`);
      if (newBlockElement) {
        newBlockElement.scrollIntoView({ 
          behavior: 'smooth', 
          block: 'center',
          inline: 'nearest'
        });
        
        // Focus on the content if it's a text-based block
        if (type !== 'image' && blockType !== 'columns') {
          const textElement = newBlockElement.querySelector('textarea, [contenteditable="true"]') as HTMLElement;
          if (textElement) {
            textElement.focus();
          }
        }
      }
    }, 150);
  };

  // Debounced save function with much longer delay
  const debouncedSave = useCallback((newBlocks: ContentBlock[]) => {
    if (saveTimeoutRef.current) {
      clearTimeout(saveTimeoutRef.current);
    }
    
    saveTimeoutRef.current = setTimeout(() => {
      onChange?.(newBlocks);
    }, 3000); // 3 second debounce to prevent aggressive saving
  }, [onChange]);

  const updateBlock = useCallback((id: string, updates: Partial<ContentBlock>) => {
    setBlocks(prevBlocks => {
      const newBlocks = prevBlocks.map(block => 
        block.id === id ? { ...block, ...updates } : block
      );
      
      // Add to history for content changes
      if (updates.content !== undefined) {
        addToHistory(newBlocks);
        debouncedSave(newBlocks);
      }
      
      return newBlocks;
    });
  }, [debouncedSave, addToHistory]);

  const deleteBlock = (id: string) => {
    const newBlocks = blocks.filter(block => block.id !== id);
    setBlocks(newBlocks);
    addToHistory(newBlocks);
    onChange?.(newBlocks);
  };

  return (
    <div className="flex flex-col">
      <div className="flex-shrink-0 p-4 border-b bg-white">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 opacity-60 hover:opacity-100 transition-opacity">
            <Button
              onClick={() => addBlock('heading')}
              variant="ghost"
              size="sm"
              className="flex items-center gap-2 text-gray-600 hover:text-gray-900"
            >
              <Type className="w-4 h-4" />
              Heading
            </Button>
            <Button
            onClick={() => addBlock('text')}
            variant="ghost"
            size="sm"
            className="flex items-center gap-2 text-gray-600 hover:text-gray-900"
          >
            <Type className="w-4 h-4" />
            Text
          </Button>
          <Button
            onClick={() => addBlock('list')}
            variant="ghost"
            size="sm"
            className="flex items-center gap-2 text-gray-600 hover:text-gray-900"
          >
            <List className="w-4 h-4" />
            List
          </Button>
          <Button
            onClick={() => addBlock('image')}
            variant="ghost"
            size="sm"
            className="flex items-center gap-2 text-gray-600 hover:text-gray-900"
          >
            <Image className="w-4 h-4" />
            Image
          </Button>
          <Button
            onClick={() => addBlock('columns-2')}
            variant="ghost"
            size="sm"
            className="flex items-center gap-2 text-gray-600 hover:text-gray-900"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="3" y="3" width="7" height="18" rx="1"/>
              <rect x="14" y="3" width="7" height="18" rx="1"/>
            </svg>
            2 Columns
          </Button>
          <Button
            onClick={() => addBlock('columns-3')}
            variant="ghost"
            size="sm"
            className="flex items-center gap-2 text-gray-600 hover:text-gray-900"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="2" y="3" width="4" height="18" rx="1"/>
              <rect x="10" y="3" width="4" height="18" rx="1"/>
              <rect x="18" y="3" width="4" height="18" rx="1"/>
            </svg>
            3 Columns
          </Button>
          </div>
          
          {/* Undo/Redo Controls */}
          <div className="flex items-center gap-1">
            <Button
              onClick={undo}
              disabled={historyIndex <= 0}
              variant="ghost"
              size="sm"
              className="flex items-center gap-1 text-gray-600 hover:text-gray-900 disabled:opacity-30 disabled:cursor-not-allowed"
              title="Undo (Ctrl+Z)"
            >
              <Undo className="w-4 h-4" />
              <span className="text-xs hidden sm:inline">Undo</span>
            </Button>
            <Button
              onClick={redo}
              disabled={historyIndex >= history.length - 1}
              variant="ghost"
              size="sm"
              className="flex items-center gap-1 text-gray-600 hover:text-gray-900 disabled:opacity-30 disabled:cursor-not-allowed"
              title="Redo (Ctrl+Y)"
            >
              <Redo className="w-4 h-4" />
              <span className="text-xs hidden sm:inline">Redo</span>
            </Button>
          </div>
        </div>
      </div>

      <div className="flex-1 p-4">
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={handleDragEnd}
        >
          <SortableContext items={blocks.map(b => b.id)} strategy={verticalListSortingStrategy}>
            <div className="space-y-4 max-w-4xl mx-auto">
              {blocks.length === 0 ? (
                <div className="text-center py-12">
                  <p className="text-gray-400 mb-4">Start writing your content</p>
                  <p className="text-sm text-gray-400">Use the buttons above to add text, headings, or images</p>
                </div>
              ) : (
                blocks.map(block => (
                  <SortableBlock
                    key={block.id}
                    block={block}
                    onUpdate={updateBlock}
                    onDelete={deleteBlock}
                    extractedImages={extractedImages}
                    openImageSelector={openImageSelector}
                  />
                ))
              )}
            </div>
          </SortableContext>
        </DndContext>
      </div>
      
      {/* Image Selection Modal */}
      <Dialog open={showImageSelector} onOpenChange={setShowImageSelector}>
        <DialogContent className="max-w-4xl max-h-[80vh] overflow-hidden">
          <DialogHeader>
            <DialogTitle className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-semibold">Suggested images</h2>
                <p className="text-sm text-gray-600 font-normal">These images were selected because of their relevance to your narrative.</p>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowImageSelector(false)}
                className="h-8 w-8 p-0"
              >
                <X className="w-4 h-4" />
              </Button>
            </DialogTitle>
          </DialogHeader>
          
          {extractedImages && extractedImages.length > 0 && (
            <div className="space-y-6">
              {/* Main Image Carousel */}
              <div className="relative">
                <div className="aspect-video bg-gray-100 rounded-lg overflow-hidden">
                  <img
                    src={extractedImages[selectedImageIndex]?.dataUrl}
                    alt="Selected image"
                    className="w-full h-full object-cover"
                  />
                </div>
                
                {/* Carousel Controls */}
                {extractedImages.length > 1 && (
                  <>
                    <Button
                      variant="outline"
                      size="sm"
                      className="absolute left-2 top-1/2 transform -translate-y-1/2 bg-white/90 hover:bg-white shadow-lg"
                      onClick={() => setSelectedImageIndex(prev => 
                        prev > 0 ? prev - 1 : extractedImages.length - 1
                      )}
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      className="absolute right-2 top-1/2 transform -translate-y-1/2 bg-white/90 hover:bg-white shadow-lg"
                      onClick={() => setSelectedImageIndex(prev => 
                        prev < extractedImages.length - 1 ? prev + 1 : 0
                      )}
                    >
                      <ChevronRight className="w-4 h-4" />
                    </Button>
                    
                    {/* Dots Indicator */}
                    <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex gap-2">
                      {extractedImages.map((_, index) => (
                        <button
                          key={index}
                          className={`w-2 h-2 rounded-full transition-colors ${
                            index === selectedImageIndex ? 'bg-white' : 'bg-white/50'
                          }`}
                          onClick={() => setSelectedImageIndex(index)}
                        />
                      ))}
                    </div>
                  </>
                )}
              </div>
              
              {/* Thumbnail Grid */}
              <div className="grid grid-cols-6 gap-3 max-h-32 overflow-y-auto">
                {extractedImages.map((image, index) => (
                  <button
                    key={image.id}
                    className={`aspect-video rounded-lg overflow-hidden border-2 transition-all hover:scale-105 ${
                      index === selectedImageIndex 
                        ? 'border-purple-500 ring-2 ring-purple-200' 
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                    onClick={() => setSelectedImageIndex(index)}
                  >
                    <img
                      src={image.dataUrl}
                      alt={`Thumbnail ${index + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
              
              {/* Action Buttons */}
              <div className="flex justify-between gap-3 pt-4 border-t">
                <Button
                  variant="outline"
                  onClick={() => setShowImageSelector(false)}
                  className="flex-1"
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleImageSelection}
                  className="flex-1 bg-purple-600 hover:bg-purple-700 text-white"
                >
                  {pendingImageInsertion?.type === 'new' ? 'Insert image' : 'Replace image'}
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}