import React, { useState } from 'react';
import { Plate, PlateContent, createPlateEditor } from '@udecode/plate-common';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { 
  Bold, 
  Italic, 
  Underline, 
  AlignLeft, 
  AlignCenter, 
  AlignRight,
  Image as ImageIcon,
  Link,
  List,
  ListOrdered
} from 'lucide-react';

interface AdvancedPlateEditorProps {
  value?: any[];
  onChange?: (value: any[]) => void;
  placeholder?: string;
  className?: string;
}

const plugins = [];

export function AdvancedPlateEditor({ 
  value = [], 
  onChange,
  placeholder = "Start writing...",
  className = ""
}: AdvancedPlateEditorProps) {
  const [editor] = useState(() => createPlateEditor({ plugins }));

  const handleValueChange = (newValue: any[]) => {
    onChange?.(newValue);
  };

  return (
    <div className={`border rounded-lg ${className}`}>
      {/* Toolbar */}
      <div className="border-b p-2 flex items-center gap-1 flex-wrap">
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="sm"
            className="h-8 w-8 p-0"
          >
            <Bold className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="h-8 w-8 p-0"
          >
            <Italic className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="h-8 w-8 p-0"
          >
            <Underline className="h-4 w-4" />
          </Button>
        </div>
        
        <Separator orientation="vertical" className="h-6" />
        
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="sm"
            className="h-8 w-8 p-0"
          >
            <AlignLeft className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="h-8 w-8 p-0"
          >
            <AlignCenter className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="h-8 w-8 p-0"
          >
            <AlignRight className="h-4 w-4" />
          </Button>
        </div>
        
        <Separator orientation="vertical" className="h-6" />
        
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="sm"
            className="h-8 w-8 p-0"
          >
            <List className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="h-8 w-8 p-0"
          >
            <ListOrdered className="h-4 w-4" />
          </Button>
        </div>
        
        <Separator orientation="vertical" className="h-6" />
        
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="sm"
            className="h-8 w-8 p-0"
          >
            <Link className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="h-8 w-8 p-0"
          >
            <ImageIcon className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Editor Content */}
      <Plate editor={editor} value={value}>
        <PlateContent
          placeholder={placeholder}
          className="min-h-[300px] p-4 prose prose-lg max-w-none focus:outline-none"
          style={{
            fontFamily: 'var(--font-family, Inter)',
            fontSize: 'var(--font-size-base, 1rem)',
            lineHeight: 'var(--line-height-normal, 1.5)',
            color: 'var(--text, #1E293B)'
          }}
        />
      </Plate>
    </div>
  );
}