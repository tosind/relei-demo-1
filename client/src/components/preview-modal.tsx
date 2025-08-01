import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useLocation } from 'wouter';
import type { CaseStudy } from "@shared/schema";

// HTML sanitization function to prevent XSS attacks
function sanitizeHTML(html: string): string {
  if (!html) return '';
  
  // Remove script tags and event handlers
  let sanitized = html
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    .replace(/<iframe\b[^<]*(?:(?!<\/iframe>)<[^<]*)*<\/iframe>/gi, '')
    .replace(/<object\b[^<]*(?:(?!<\/object>)<[^<]*)*<\/object>/gi, '')
    .replace(/<embed\b[^<]*(?:(?!<\/embed>)<[^<]*)*<\/embed>/gi, '')
    .replace(/on\w+\s*=\s*["'][^"']*["']/gi, '')
    .replace(/javascript:/gi, '')
    .replace(/vbscript:/gi, '')
    .replace(/data:/gi, '')
    .replace(/<link\b[^<]*(?:(?!<\/link>)<[^<]*)*<\/link>/gi, '');
  
  // Allow only safe HTML tags and attributes
  const allowedTags = ['p', 'div', 'span', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'br', 'hr', 'ul', 'ol', 'li', 'strong', 'b', 'em', 'i', 'u', 's', 'blockquote', 'pre', 'code', 'img', 'a', 'table', 'thead', 'tbody', 'tr', 'td', 'th'];
  const allowedAttributes = ['href', 'src', 'alt', 'title', 'class', 'style', 'id', 'target'];
  
  // Basic tag filtering (this is a simplified version - in production, use a proper HTML sanitizer library)
  const tagRegex = /<(\/?)([a-zA-Z][a-zA-Z0-9]*)([^>]*)>/g;
  sanitized = sanitized.replace(tagRegex, (match, slash, tagName, attributes) => {
    const lowerTagName = tagName.toLowerCase();
    if (!allowedTags.includes(lowerTagName)) {
      return ''; // Remove disallowed tags
    }
    
    // Filter attributes
    const attrRegex = /(\w+)\s*=\s*["']([^"']*)["']/g;
    let filteredAttributes = '';
    let attrMatch;
    while ((attrMatch = attrRegex.exec(attributes)) !== null) {
      const [fullMatch, attrName, attrValue] = attrMatch;
      const lowerAttrName = attrName.toLowerCase();
      if (allowedAttributes.includes(lowerAttrName)) {
        // Additional security checks for specific attributes
        if (lowerAttrName === 'href' && !attrValue.startsWith('http') && !attrValue.startsWith('mailto:') && !attrValue.startsWith('tel:')) {
          continue; // Skip potentially dangerous href values
        }
        if (lowerAttrName === 'src' && !attrValue.startsWith('http') && !attrValue.startsWith('data:image/')) {
          continue; // Skip potentially dangerous src values
        }
        filteredAttributes += ` ${attrName}="${attrValue}"`;
      }
    }
    
    return `<${slash}${tagName}${filteredAttributes}>`;
  });
  
  return sanitized;
}

interface PreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  caseStudy?: CaseStudy;
}

export default function PreviewModal({ isOpen, onClose, caseStudy }: PreviewModalProps) {
  const [, setLocation] = useLocation();
  
  if (!caseStudy) return null;

  const sections = (caseStudy.content as any)?.sections || [];

  // Function to render content - handles both HTML and JSON blocks
  const renderSectionContent = (content: any) => {
    if (!content) return null;

    // Handle already-parsed arrays (content is already blocks)
    if (Array.isArray(content)) {
      return (
        <div className="space-y-4">
          {content.map((block: any, index: number) => {
            // Ensure content is string, not object
            const blockContent = typeof block.content === 'string' ? block.content : String(block.content || '');
            
            switch (block.type) {
              case 'heading':
                return (
                  <h3 key={index} className="text-lg font-semibold text-slate-800">
                    {blockContent}
                  </h3>
                );
              case 'text':
                return (
                  <p key={index} className="text-slate-700 leading-relaxed">
                    {blockContent}
                  </p>
                );
              case 'image':
                return (
                  <div key={index} className="my-4">
                    <img 
                      src={blockContent} 
                      alt={block.alt || 'Case study image'} 
                      className="max-w-full h-auto rounded-lg shadow-sm"
                    />
                    {block.caption && (
                      <p className="text-sm text-slate-600 mt-2 text-center italic">
                        {block.caption}
                      </p>
                    )}
                  </div>
                );
              case 'list':
                const items = blockContent.split('\n').filter((item: string) => item.trim());
                return (
                  <ul key={index} className="list-disc list-inside space-y-1">
                    {items.map((item: string, i: number) => (
                      <li key={i} className="text-slate-700">
                        {item.replace(/^[•\-\*]\s*/, '').trim()}
                      </li>
                    ))}
                  </ul>
                );
              default:
                return (
                  <p key={index} className="text-slate-700 leading-relaxed">
                    {blockContent}
                  </p>
                );
            }
          })}
        </div>
      );
    }

    // Handle string content
    if (typeof content === 'string') {
      // Try to parse as JSON blocks
      try {
        const blocks = JSON.parse(content);
        if (Array.isArray(blocks)) {
          return renderSectionContent(blocks); // Recursive call with parsed array
        }
      } catch (e) {
        // Not JSON, render as HTML if it contains HTML tags
        if (content.includes('<') && content.includes('>')) {
          return <div dangerouslySetInnerHTML={{ __html: sanitizeHTML(content) }} />;
        }
        // Fallback to plain text
        return <div className="whitespace-pre-wrap">{content}</div>;
      }
    }

    // Fallback for any other type
    return <div className="whitespace-pre-wrap">{String(content)}</div>;
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-6xl w-full max-h-[90vh]" aria-describedby="preview-modal-description">
        <DialogHeader className="border-b border-slate-200 pb-4">
          <DialogTitle className="text-lg font-semibold text-slate-800">
            {caseStudy.title}
          </DialogTitle>
          <div id="preview-modal-description" className="text-sm text-slate-600">
            By {caseStudy.author} • {caseStudy.company} • {caseStudy.date}
          </div>
        </DialogHeader>
        
        <ScrollArea className="max-h-[70vh] pr-4">
          <div className="max-w-none prose prose-slate">
            {/* Clean Content Display */}
            {caseStudy.content?.sections?.map((section: any) => (
              <div key={section.id} className="mb-8">
                <h2 className="text-xl font-semibold text-slate-800 mb-4 capitalize">
                  {section.title || section.id}
                </h2>
                
                <div className="space-y-4">
                  {section.blocks?.map((block: any, blockIndex: number) => (
                    <div key={block.id || blockIndex}>
                      {block.type === 'image' && block.content ? (
                        <div className="w-full my-6">
                          <img 
                            src={block.content} 
                            alt={`${section.title} image`}
                            className="w-full h-auto rounded-lg shadow-sm"
                            onError={(e) => {
                              console.error('Preview image failed to load:', e);
                              e.currentTarget.style.display = 'none';
                            }}
                          />
                        </div>
                      ) : block.type === 'text' ? (
                        <div className="text-slate-700 leading-relaxed mb-4">
                          {block.content}
                        </div>
                      ) : block.type === 'heading' ? (
                        <h3 className="font-semibold text-lg text-slate-800 mb-3">
                          {block.content}
                        </h3>
                      ) : null}
                    </div>
                  ))}
                </div>
              </div>
            ))}
            
            {/* Legacy content fallback */}
            {(!caseStudy.content?.sections || caseStudy.content.sections.length === 0) && sections.length > 0 && (
              <div className="space-y-6">
                <div className="text-sm text-slate-500 mb-4 p-3 bg-yellow-50 border border-yellow-200 rounded">
                  Displaying legacy format content
                </div>
                {sections.map((section: any) => (
                  <div key={section.id} className="mb-6">
                    <h2 className="text-xl font-semibold mb-3 text-slate-800">
                      {section.title}
                    </h2>
                    <div className="text-slate-700 leading-relaxed">
                      {renderSectionContent(section.content)}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </ScrollArea>
        
        <div className="flex justify-end space-x-3 pt-4 border-t border-slate-200">
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
          <Button 
            className="bg-primary hover:bg-[#6b47c4] text-white"
            onClick={() => {
              onClose();
              setLocation(`/case-study/${caseStudy.id}/structured-editor`);
            }}
          >
            Open in Editor
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
