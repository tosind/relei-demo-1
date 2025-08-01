/**
 * Clean, simple content parsing for frontend to avoid corruption issues
 */

export function parseContentToBlocks(content: string | any[]): any[] {
  console.log('🔍 Parsing content to blocks, content type:', typeof content);
  
  // If already blocks, return limited set
  if (Array.isArray(content)) {
    console.log('✅ Content is already blocks array:', content.length);
    return content.slice(0, 10);
  }
  
  // Handle invalid content
  if (!content || typeof content !== 'string') {
    console.log('⚠️ Invalid content, returning placeholder');
    return [{
      id: `placeholder-${Date.now()}`,
      type: 'text',
      content: 'Please add content for this section.',
      styles: { fontSize: '16px', textAlign: 'left', color: '#666' }
    }];
  }

  // Handle null/undefined content safely
  if (content === null || content === undefined) {
    console.log('⚠️ Null/undefined content, returning placeholder');
    return [{
      id: `placeholder-${Date.now()}`,
      type: 'text',
      content: 'Please add content for this section.',
      styles: { fontSize: '16px', textAlign: 'left', color: '#666' }
    }];
  }

  const contentStr = content.toString().trim();
  console.log('📄 Content length:', contentStr.length, 'Preview:', contentStr.slice(0, 100));
  
  // Check for extraction error messages and display them with instruction to add content
  if (contentStr.includes('[No content extracted from:') || 
      contentStr.includes('[All extraction methods failed') || 
      contentStr.includes('[Manual PPTX processing completed but no readable text') ||
      contentStr.includes('[Document processing failed for') ||
      contentStr.includes('[Content extraction had issues') ||
      (contentStr.includes('Content processing completed for') && contentStr.includes('but no readable text was found'))) {
    console.log('🔧 Processing message detected, showing user-friendly instructions');
    console.log('🔍 Content string that triggered this:', contentStr.slice(0, 200));
    
    // Determine appropriate message based on content
    let userMessage = 'The document was processed but no readable text content was found. ';
    
    if (contentStr.includes('images were extracted for AI analysis')) {
      userMessage += 'However, images were successfully extracted and can be analyzed with AI vision. ';
    }
    
    userMessage += 'Please add your content manually by editing this section, or upload a different document format.';
    
    return [{
      id: `processing-info-${Date.now()}`,
      type: 'text',
      content: userMessage,
      styles: { fontSize: '16px', textAlign: 'left', color: '#2563eb' }
    }];
  }
  
  // Simple corruption detection for garbled text
  const isCorrupted = contentStr.includes('$ u}') || 
                     contentStr.includes('dck &') || 
                     contentStr.includes('ZT{|') ||
                     contentStr.includes('\\x3') ||
                     (contentStr.match(/[\$\{\}\[\]\\~\|`\^]/g) || []).length > contentStr.length * 0.05;
  
  if (isCorrupted) {
    console.log('🚨 Corrupted content detected');
    return [{
      id: `corrupted-${Date.now()}`,
      type: 'text',
      content: 'Content extraction had issues. Please edit this section manually.',
      styles: { fontSize: '16px', textAlign: 'left', color: '#dc2626' }
    }];
  }

  // Check if content is JSON string
  if (contentStr.startsWith('[{') && contentStr.endsWith('}]')) {
    try {
      const parsed = JSON.parse(contentStr);
      if (Array.isArray(parsed)) {
        console.log('✅ Parsed JSON blocks:', parsed.length);
        
        // Extract and flatten nested blocks, especially image blocks
        const flattenedBlocks: any[] = [];
        
        for (const block of parsed) {
          if (block.type === 'text' && block.content && typeof block.content === 'string') {
            // Check if this text block contains nested JSON blocks
            if (block.content.startsWith('[{') && block.content.includes('"type":"image"')) {
              try {
                const nestedBlocks = JSON.parse(block.content);
                if (Array.isArray(nestedBlocks)) {
                  // Add all nested blocks, especially images
                  for (const nestedBlock of nestedBlocks) {
                    if (nestedBlock.type === 'image') {
                      // Image blocks need to be connected to extracted images, don't add content here
                      flattenedBlocks.push({
                        id: nestedBlock.id || `img-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
                        type: 'image',
                        content: '', // Leave empty - will be populated by BlockEditor from extractedImages
                        alt: nestedBlock.alt || 'Extracted image',
                        caption: nestedBlock.caption || '',
                        source: nestedBlock.source || 'Document',
                        metadata: {
                          originalId: nestedBlock.id,
                          description: nestedBlock.alt || nestedBlock.caption || 'Extracted image'
                        }
                      });
                    } else if (nestedBlock.type === 'text' && nestedBlock.content && nestedBlock.content.length > 20) {
                      flattenedBlocks.push(nestedBlock);
                    }
                  }
                } else {
                  flattenedBlocks.push(block);
                }
              } catch {
                flattenedBlocks.push(block);
              }
            } else {
              flattenedBlocks.push(block);
            }
          } else {
            flattenedBlocks.push(block);
          }
        }
        
        console.log(`🔄 Flattened ${parsed.length} blocks into ${flattenedBlocks.length} blocks:`, {
          textBlocks: flattenedBlocks.filter(b => b.type === 'text').length,
          imageBlocks: flattenedBlocks.filter(b => b.type === 'image').length,
          otherBlocks: flattenedBlocks.filter(b => b.type !== 'text' && b.type !== 'image').length
        });
        
        return flattenedBlocks.slice(0, 15); // Allow more blocks since we're extracting images
      }
    } catch (e) {
      console.log('⚠️ Failed to parse JSON, using text parsing');
    }
  }

  // Simple text parsing - convert raw text into editable blocks
  const blocks: any[] = [];
  
  // First, split into paragraphs by double line breaks
  const paragraphs = contentStr
    .split(/\n\s*\n/)
    .map(p => p.trim())
    .filter(p => p.length > 0)
    .slice(0, 20); // Allow more paragraphs

  if (paragraphs.length === 0) {
    // Single block of text - split by single line breaks
    const lines = contentStr.split('\n')
      .map(line => line.trim())
      .filter(line => line.length > 0)
      .slice(0, 15);
      
    if (lines.length > 0) {
      lines.forEach((line, index) => {
        blocks.push({
          id: `text-${Date.now()}-${index}`,
          type: 'text',
          content: line,
          styles: { fontSize: '16px', textAlign: 'left' }
        });
      });
    } else if (contentStr.length > 0) {
      // Fallback: create single block with all content
      blocks.push({
        id: `text-${Date.now()}`,
        type: 'text',
        content: contentStr,
        styles: { fontSize: '16px', textAlign: 'left' }
      });
    }
  } else {
    // Multiple paragraphs - create a block for each
    paragraphs.forEach((paragraph, index) => {
      blocks.push({
        id: `text-${Date.now()}-${index}`,
        type: 'text',
        content: paragraph.trim(),
        styles: { fontSize: '16px', textAlign: 'left' }
      });
    });
  }

  console.log(`✅ Created ${blocks.length} blocks from content`);
  return blocks;
}