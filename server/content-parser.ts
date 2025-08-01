/**
 * Clean, simple content parsing to fix corruption and double-serialization issues
 */

export function cleanAndValidateContent(content: string): string {
  if (!content || typeof content !== 'string') {
    return 'Content extraction failed. Please add content manually.';
  }

  // Remove control characters and clean up encoding
  let cleanContent = content
    .replace(/\0/g, '') // Remove null bytes
    .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '') // Remove control characters
    .replace(/[^\x20-\x7E\t\n\r\u00A0-\uFFFF]/g, ' ') // Replace non-printable chars
    .replace(/\s+/g, ' ') // Normalize whitespace
    .trim();

  // Check for corruption patterns
  const totalChars = cleanContent.length;
  if (totalChars === 0) {
    return 'No content extracted. Please add content manually.';
  }

  const corruptionIndicators = [
    cleanContent.includes('$ u}'), 
    cleanContent.includes('dck &'), 
    cleanContent.includes('ZT{|'),
    cleanContent.includes('\\x3'),
    cleanContent.includes('"[{\\"'), // Double-encoded JSON
    cleanContent.includes('tsndvd2'), // New corruption pattern from logs
    cleanContent.includes('DAGuU'), // Another corruption pattern
    cleanContent.includes('BABmxdu0nAQ'), // PDF metadata corruption
    (cleanContent.match(/[\$\{\}\[\]\\~\|`\^]/g) || []).length > totalChars * 0.08, // Increased threshold
    (cleanContent.match(/[^\w\s\.\,\;\:\!\?\-\(\)]/g) || []).length > totalChars * 0.4, // Special chars
    // Check for excessive random single characters
    (cleanContent.match(/\b[a-zA-Z]\b/g) || []).length > totalChars * 0.1
  ];
  
  if (corruptionIndicators.some(indicator => indicator)) {
    console.log(`🚨 Corrupted content detected (${totalChars} chars)`);
    return 'Content extraction encountered issues due to PDF formatting. Please paste your content manually for best results.';
  }

  return cleanContent;
}

export function createSimpleBlocks(content: string, sectionIndex: number): any[] {
  const cleanContent = cleanAndValidateContent(content);
  
  // For corrupted content, return a single fallback block
  if (cleanContent.includes('Content extraction')) {
    return [{
      id: `fallback-block-${Date.now()}-${sectionIndex}`,
      type: 'text',
      content: cleanContent,
      styles: { fontSize: '16px', textAlign: 'left', color: '#dc2626' }
    }];
  }

  // Split into simple paragraphs - avoid complex parsing
  const paragraphs = cleanContent
    .split(/\n\s*\n/)
    .filter(p => p.trim().length > 20)
    .slice(0, 3); // Limit to 3 blocks to prevent UI overload

  if (paragraphs.length === 0) {
    return [{
      id: `empty-block-${Date.now()}-${sectionIndex}`,
      type: 'text',
      content: 'Please add content for this section.',
      styles: { fontSize: '16px', textAlign: 'left', color: '#666' }
    }];
  }

  return paragraphs.map((paragraph, index) => ({
    id: `text-block-${Date.now()}-${sectionIndex}-${index}`,
    type: 'text',
    content: paragraph.trim(),
    styles: { fontSize: '16px', textAlign: 'left' }
  }));
}