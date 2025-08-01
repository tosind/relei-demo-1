import React, { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { apiRequest } from "@/lib/queryClient";
import { BlockEditor } from "./block-editor";
import AIImageGenerator from "./ai-image-generator";
import {
  Home,
  ChevronRight,
  Eye,
  ChevronDown,
  Bold,
  Italic,
  Underline,
  AlignLeft,
  AlignCenter,
  AlignJustify,
  List,
  ListOrdered,
  Link as LinkIcon,
  Image as ImageIcon,
  MoreHorizontal,
  Trash2,
  Plus,
  Upload,
  Minus,
  X,
  ChevronLeft,
  Sparkles,
  GripVertical,
  RefreshCw,
  Columns,
} from 'lucide-react';
import type { CaseStudy } from "@shared/schema";
import { useDebouncedCallback } from 'use-debounce';

interface ExtractedImage {
  id: number;
  imageData: string;
  analysis: string;
  tags: string[];
  category: string;
  businessRelevance: string;
}

interface StructuredCaseStudyEditorProps {
  caseStudy: CaseStudy;
  onChange?: (content: string) => void;
  onSectionChange?: (sectionType: string) => void;
  extractedImages?: ExtractedImage[];
}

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
    // Image-specific styles
    maxHeight?: string;
    width?: string;
  };
}

interface StructuredSection {
  id: string;
  type: 'challenge' | 'approach' | 'solution' | 'results' | 'learnings';
  title: string;
  blocks: ContentBlock[];
  placeholder: string;
}

const STRUCTURED_SECTIONS: StructuredSection[] = [
  {
    id: 'challenge',
    type: 'challenge',
    title: 'Challenge',
    blocks: [{ id: 'challenge-text-1', type: 'text', content: '' }],
    placeholder: 'Describe the main problem, challenge, or opportunity that needed to be addressed...'
  },
  {
    id: 'approach',
    type: 'approach',
    title: 'Approach',
    blocks: [{ id: 'approach-text-1', type: 'text', content: '' }],
    placeholder: 'Explain the methodology, strategy, or approach taken to solve the problem...'
  },
  {
    id: 'solution',
    type: 'solution',
    title: 'Solution',
    blocks: [{ id: 'solution-text-1', type: 'text', content: '' }],
    placeholder: 'Detail the implemented solution and key features or components...'
  },
  {
    id: 'results',
    type: 'results',
    title: 'Results & Impact',
    blocks: [{ id: 'results-text-1', type: 'text', content: '' }],
    placeholder: 'Describe the outcomes, metrics, and impact of the solution...'
  },
  {
    id: 'learnings',
    type: 'learnings',
    title: 'Key Learnings',
    blocks: [{ id: 'learnings-text-1', type: 'text', content: '' }],
    placeholder: 'Share insights, lessons learned, and recommendations for future projects...'
  }
];

export function StructuredCaseStudyEditorAccurate({ caseStudy, onChange, onSectionChange, extractedImages = [] }: StructuredCaseStudyEditorProps) {
  
  const [sections, setSections] = useState<StructuredSection[]>([]);
  const [currentSection, setCurrentSection] = useState<string>('challenge');
  const [saveStatus, setSaveStatus] = useState<"saved" | "saving" | "error">("saved");
  const [showImageSelector, setShowImageSelector] = useState(false);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [pendingImageReplacement, setPendingImageReplacement] = useState<{ blockId: string; sectionId: string } | null>(null);
  const [userHasModified, setUserHasModified] = useState(false);
  const [selectedFont, setSelectedFont] = useState("Inter");
  const [selectedSize, setSelectedSize] = useState("16px");
  const [selectedImageTab, setSelectedImageTab] = useState<'current' | 'all'>('current');
  const [formatState, setFormatState] = useState({
    bold: false,
    italic: false,
    underline: false,
    align: 'left'
  });
  const [dragState, setDragState] = useState<{
    isDragging: boolean;
    draggedBlockId: string | null;
    draggedSectionId: string | null;
    dragOverSectionId: string | null;
  }>({
    isDragging: false,
    draggedBlockId: null,
    draggedSectionId: null,
    dragOverSectionId: null
  });
  
  // Add block dropdown state
  const [addBlockDropdownOpen, setAddBlockDropdownOpen] = useState<string | null>(null);
  
  // AI Image Generator state
  const [isImageGeneratorOpen, setIsImageGeneratorOpen] = useState(false);
  
  // Function to generate unique block IDs using crypto.randomUUID()
  const generateUniqueBlockId = (sectionId: string) => {
    return `${sectionId}-block-${crypto.randomUUID()}`;
  };
  
  // Handle clicking outside dropdown to close it
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (addBlockDropdownOpen && !(event.target as Element).closest('.add-block-dropdown')) {
        setAddBlockDropdownOpen(null);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [addBlockDropdownOpen]);
  
  // Function to ensure all blocks have unique IDs
  const ensureUniqueBlockIds = (sections: StructuredSection[]): StructuredSection[] => {
    return sections.map(section => ({
      ...section,
      blocks: section.blocks.map((block, blockIndex) => ({
        ...block,
        // Only regenerate ID if it doesn't already have a unique format
        id: block.id && block.id.includes('-block-') ? block.id : generateUniqueBlockId(section.id)
      }))
    }));
  };
  
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch all available images from the project database
  const { data: allAvailableImages, isLoading: isLoadingAllImages } = useQuery({
    queryKey: ["/api/extracted-images/all"],
    queryFn: async () => {
      const response = await fetch('/api/extracted-images/all');
      if (!response.ok) {
        throw new Error('Failed to fetch all available images');
      }
      return response.json();
    },
    staleTime: 5 * 60 * 1000, // Cache for 5 minutes
  });

  // Fetch images for the current case study
  const { data: currentCaseStudyImages, isLoading: isLoadingCurrentImages } = useQuery({
    queryKey: ["/api/case-studies", caseStudy?.id, "extracted-images"],
    queryFn: async () => {
      if (!caseStudy?.id) return [];
      const response = await fetch(`/api/case-studies/${caseStudy.id}/extracted-images`);
      if (!response.ok) {
        console.warn('Failed to fetch current case study images, using empty array');
        return [];
      }
      return response.json();
    },
    enabled: !!caseStudy?.id,
    staleTime: 5 * 60 * 1000, // Cache for 5 minutes
  });

  // Debug logging for images and content
  console.log('🖼️ StructuredEditor received images:', {
    count: currentCaseStudyImages?.length || 0,
    firstImage: currentCaseStudyImages?.[0] ? {
      id: currentCaseStudyImages[0].id,
      hasImageData: !!currentCaseStudyImages[0].imageData,
      imageDataLength: currentCaseStudyImages[0].imageData?.length,
      imageDataPrefix: currentCaseStudyImages[0].imageData?.substring(0, 50)
    } : null
  });

  console.log('📋 StructuredEditor sections:', {
    count: sections.length,
    sectionTitles: sections.map((s: StructuredSection) => s.title),
    hasImages: currentCaseStudyImages?.length > 0
  });
  
  // Debug: Log the structure of each section
  sections.forEach((section, index) => {
    console.log(`📋 Section ${index}:`, {
      id: section.id,
      title: section.title,
      blocksCount: section.blocks.length,
      blocks: section.blocks.map(block => ({
        id: block.id,
        type: block.type,
        contentLength: block.content?.length || 0,
        hasStyles: !!block.styles
      }))
    });
  });
  
  console.log('📄 StructuredEditor case study content:', {
    hasCaseStudy: !!caseStudy,
    contentType: typeof caseStudy?.content,
    contentLength: JSON.stringify(caseStudy?.content || {}).length,
    contentPreview: JSON.stringify(caseStudy?.content || {}).substring(0, 200)
  });

  // Debounced callback for saving changes
  const debouncedSave = useDebouncedCallback(async (updatedSections: StructuredSection[]) => {
    if (!caseStudy?.id) {
      console.log('💡 Debounced save: No case study ID, skipping.');
      return;
    }
    
    console.log('💾 [DEBOUNCED] Saving content...');
    setSaveStatus("saving");
    
    try {
      const structuredContent = {
        sections: updatedSections.map((section: StructuredSection) => ({
          id: section.id,
          type: section.type,
          title: section.title,
          blocks: section.blocks,
        })),
      };
      
      // Save to database
      const response = await fetch(`/api/case-studies/${caseStudy.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          content: structuredContent
        })
      });
      
      if (response.ok) {
        console.log('✅ Content saved successfully');
        setSaveStatus("saved");
        setUserHasModified(false);
        
        // Call onChange if provided
        if (onChange) {
          onChange(JSON.stringify(structuredContent));
        }
      } else {
        console.error('❌ Failed to save content:', response.status);
        setSaveStatus("error");
      }
    } catch (error) {
      console.error('❌ Error saving content:', error);
      setSaveStatus("error");
    }
  }, 1000); // Reduced to 1-second debounce delay for faster response

  // 1. Only generate AI content if caseStudy.content is empty or missing
  // 2. Remove any logic that regenerates or re-parses content on every load
  // 3. Always use the saved content from the backend as the source of truth after first save
  // 4. Add a regenerate button for each section that, when clicked, calls the AI endpoint for that section, updates only that section, and saves the new content to the backend

  useEffect(() => {
    if (!caseStudy?.content || (typeof caseStudy.content === 'string' && caseStudy.content.trim() === '')) {
      // Only generate AI content if content is empty
      generateStructuredContent();
    } else {
      // Always use the saved content from the backend
      try {
        const parsedContent = typeof caseStudy.content === 'string' 
          ? JSON.parse(caseStudy.content) 
          : caseStudy.content;
        if (parsedContent?.sections && Array.isArray(parsedContent.sections)) {
          // Check if we have proper structured sections with blocks
          const hasProperStructure = parsedContent.sections.every((section: any) => 
            section.id && section.type && section.blocks && Array.isArray(section.blocks)
          );
          
          if (hasProperStructure) {
            console.log('✅ Loading existing structured sections:', parsedContent.sections.length);
            // Ensure all blocks have unique IDs when loading from database
            const sectionsWithUniqueIds = ensureUniqueBlockIds(parsedContent.sections);
            setSections(sectionsWithUniqueIds);
          } else {
            console.log('⚠️ Found sections but missing proper structure, generating structured content');
            generateStructuredContent();
          }
        } else {
          console.log('⚠️ No structured sections found, generating structured content');
          generateStructuredContent();
        }
      } catch (error) {
        console.log('❌ Error parsing content:', error);
        console.log('⚠️ Falling back to generating structured content');
        generateStructuredContent();
      }
    }
  }, [caseStudy?.content]);

  // Fallback: if no sections are loaded after a delay, show default sections
  useEffect(() => {
    const timer = setTimeout(() => {
      if (sections.length === 0 && caseStudy) {
        console.log('⚠️ No sections loaded after delay, showing default sections');
        const defaultSectionsWithUniqueIds = ensureUniqueBlockIds(STRUCTURED_SECTIONS);
        setSections(defaultSectionsWithUniqueIds);
      }
    }, 3000); // 3 second delay

    return () => clearTimeout(timer);
  }, [sections.length, caseStudy]);

  // Generate structured content automatically
  const generateStructuredContent = async () => {
    if (!caseStudy?.id) return;
    
    try {
      console.log('🚀 Generating structured content for case study:', caseStudy.id);
      console.log('📄 Current case study content type:', typeof caseStudy?.content);
      console.log('📄 Current case study content preview:', JSON.stringify(caseStudy?.content || {}).substring(0, 200));
      setSaveStatus("saving");
      
      const response = await fetch(`/api/case-studies/${caseStudy.id}/generate-structured-content`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      });
      
      if (response.ok) {
        const result = await response.json();
        console.log('✅ Generated structured content:', result);
        console.log('📋 Generated sections count:', result.sections?.length || 0);
        console.log('📋 Generated section titles:', result.sections?.map((s: any) => s.title).join(', ') || 'None');
        
        // Process the generated sections
        if (result.sections && Array.isArray(result.sections)) {
          const generatedSections = result.sections.map((section: any, index: number) => {
            console.log('🔍 Processing section:', section.title, 'with blocks:', section.blocks);
            
            // Ensure blocks have the correct structure
            let processedBlocks = section.blocks || [];
            if (Array.isArray(processedBlocks)) {
              processedBlocks = processedBlocks.map((block: any, blockIndex: number) => {
                console.log('🔍 Processing block:', block);
                return {
                  id: generateUniqueBlockId(section.id || `section-${index}`),
                  type: block.type || 'text',
                  content: block.content || '',
                  styles: block.styles || {}
                };
              });
            } else {
              // Fallback if blocks is not an array
              processedBlocks = [{ 
                id: generateUniqueBlockId(section.id || `section-${index}`), 
                type: 'text' as const, 
                content: section.content || '',
                styles: {}
              }];
            }
            
            return {
              id: section.id || `section-${index}`,
              type: section.type || `section-${index}`,
              title: section.title || `Section ${index + 1}`,
              blocks: processedBlocks,
              placeholder: `Enter content for ${section.title || `Section ${index + 1}`}...`
            };
          });
          
          console.log('📋 Setting generated sections:', {
            count: generatedSections.length,
            titles: generatedSections.map((s: any) => s.title),
            hasContent: generatedSections.some((s: any) => s.content && s.content.length > 0)
          });
          
          setSections(generatedSections);
          setSaveStatus("saved");
          
          // Save structured content to database
          const structuredContent = {
            sections: generatedSections.map((section: StructuredSection) => ({
              id: section.id,
              type: section.type,
              title: section.title,
              blocks: section.blocks
            }))
          };
          
          // Update case study content
          const updateResponse = await fetch(`/api/case-studies/${caseStudy.id}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              content: structuredContent,
              lastModified: new Date()
            })
          });
          
          if (updateResponse.ok) {
            console.log('✅ Saved structured content to database');
            // Invalidate cache to refresh data
            await queryClient.invalidateQueries({ queryKey: ["/api/case-studies", caseStudy.id] });
          }
          
          toast({
            title: "Content organized",
            description: "Your case study has been organized into structured sections"
          });
        } else {
          throw new Error('Invalid response format');
        }
      } else {
        console.error('❌ Failed to generate structured content');
        // Use default sections as fallback with unique IDs
        const defaultSectionsWithUniqueIds = ensureUniqueBlockIds(STRUCTURED_SECTIONS);
        setSections(defaultSectionsWithUniqueIds);
        setSaveStatus("error");
        toast({
          title: "Using default structure",
          description: "Using standard case study template",
          variant: "default"
        });
      }
    } catch (error) {
      console.error('❌ Error generating structured content:', error);
      const defaultSectionsWithUniqueIds = ensureUniqueBlockIds(STRUCTURED_SECTIONS);
      setSections(defaultSectionsWithUniqueIds);
      setSaveStatus("error");
      toast({
        title: "Generation failed",
        description: "Failed to organize content. Using default template.",
        variant: "destructive"
      });
    }
  };

  const handleSectionChange = (sectionId: string, blocks: ContentBlock[]) => {
    console.log('📝 handleSectionChange called for section:', sectionId, 'with', blocks.length, 'blocks');
    
    setUserHasModified(true);
    
    const updatedSections = sections.map(section =>
      section.id === sectionId ? { ...section, blocks } : section
    );
    setSections(updatedSections);
    
    // Trigger the debounced save
    debouncedSave(updatedSections);
  };

  const handleFormatting = (command: string) => {
    // Since we're using BlockEditor, the formatting is handled within each block
    // This function is kept for UI consistency but the actual formatting
    // happens within the BlockEditor component itself
    toast({
      title: "Formatting",
      description: `Formatting command '${command}' is handled by the block editor`,
      variant: "default"
    });
  };

  // Image editing functions
  const handleReplaceImage = (blockId: string, sectionId: string) => {
    console.log('🔄 handleReplaceImage called:', { 
      blockId, 
      sectionId, 
      extractedImagesLength: extractedImages?.length,
      allAvailableImagesLength: allAvailableImages?.length 
    });
    
    // Check if we have any available images (current case study or project-wide)
    const hasImages = (currentCaseStudyImages && currentCaseStudyImages.length > 0) || (allAvailableImages && allAvailableImages.length > 0);
    
    if (hasImages) {
      console.log('✅ Setting up image replacement modal with all available images');
      setPendingImageReplacement({ blockId, sectionId });
      setSelectedImageIndex(0);
      setShowImageSelector(true);
    } else {
      console.log('⚠️ No images available, using file upload fallback');
      // Fallback to file upload if no images are available
      const input = document.createElement('input');
      input.type = 'file';
      input.accept = 'image/*';
      input.onchange = (e) => {
        const file = (e.target as HTMLInputElement).files?.[0];
        if (file) {
          const reader = new FileReader();
          reader.onload = (e) => {
            const imageData = e.target?.result as string;
            const updatedSections = sections.map(section => {
              if (section.id === sectionId) {
                const updatedBlocks = section.blocks.map(block => {
                  if (block.id === blockId) {
                    return { ...block, content: imageData };
                  }
                  return block;
                });
                return { ...section, blocks: updatedBlocks };
              }
              return section;
            });
            setSections(updatedSections);
            handleSectionChange(sectionId, updatedSections.find(s => s.id === sectionId)!.blocks);
          };
          reader.readAsDataURL(file);
        }
      };
      input.click();
    }
  };

  const handleCloseModal = () => {
    console.log('🔒 Closing modal and resetting state');
    setShowImageSelector(false);
    setPendingImageReplacement(null);
    setSelectedImageIndex(0);
  };

  const handleImageSelection = (selectedImageData?: any) => {
    console.log('🔄 handleImageSelection called:', {
      pendingImageReplacement,
      extractedImagesLength: extractedImages?.length,
      allAvailableImagesLength: allAvailableImages?.length,
      selectedImageIndex,
      hasSelectedImageData: !!selectedImageData
    });
    
    // Determine the source image - either passed directly or from the index
    let sourceImage = selectedImageData;
    
    if (!sourceImage) {
      // Combine current case study images and all available images
      const combinedImages = [
        ...(currentCaseStudyImages || []),
        ...(allAvailableImages || []).filter((img: any) => 
          // Avoid duplicates - only include images from other case studies
          img.caseStudyId !== caseStudy?.id
        )
      ];
      
      if (combinedImages[selectedImageIndex]) {
        sourceImage = combinedImages[selectedImageIndex];
      }
    }
    
    if (pendingImageReplacement && sourceImage) {
      // Ensure proper image data formatting
      let imageData = sourceImage.imageData;
      if (!imageData.startsWith('data:')) {
        imageData = `data:image/png;base64,${imageData}`;
      }
      
      console.log('🖼️ Replacing image:', {
        blockId: pendingImageReplacement.blockId,
        sectionId: pendingImageReplacement.sectionId,
        imageDataLength: imageData.length,
        imageDataPrefix: imageData.substring(0, 50),
        sourceCase: sourceImage.caseStudyTitle || 'Current Case Study'
      });
      
      const updatedSections = sections.map(section => {
        if (section.id === pendingImageReplacement.sectionId) {
          if (pendingImageReplacement.blockId === 'new') {
            // Adding new image
            const newBlock: ContentBlock = {
              id: generateUniqueBlockId(section.id),
              type: 'image',
              content: imageData,
              styles: {
                maxHeight: '300px',
                width: 'auto'
              }
            };
            const updatedBlocks = [...section.blocks, newBlock];
            return { ...section, blocks: updatedBlocks };
          } else if (pendingImageReplacement.blockId.includes('-')) {
            // This is a column item replacement
            // Format: ${block.id}-${column.id}-${item.id}
            // Block IDs are like: challenge-block-23a0c9af-1e52-4d43-b836-e9102698ee4d
            // Column IDs are like: col-1
            // Item IDs are like: item-1753468662416-msd4anzh2
            
            // Find the pattern: find the last occurrence of "-col-" to properly split
            const colPattern = /-col-\d+/;
            const colMatch = pendingImageReplacement.blockId.match(colPattern);
            
            if (colMatch) {
              const colIndex = pendingImageReplacement.blockId.indexOf(colMatch[0]);
              const blockId = pendingImageReplacement.blockId.substring(0, colIndex);
              const remainder = pendingImageReplacement.blockId.substring(colIndex + 1); // Remove the leading hyphen
              
              // Split remainder into column ID and item ID
              const remainderParts = remainder.split('-item-');
              if (remainderParts.length === 2) {
                const columnId = remainderParts[0]; // col-1
                const itemId = `item-${remainderParts[1]}`; // item-1753468662416-msd4anzh2
                
                console.log('🔄 Column item replacement:', { blockId, columnId, itemId, imageDataLength: imageData.length });
                
                const updatedBlocks = section.blocks.map(block => {
                  if (block.id === blockId && block.type === 'columns') {
                    try {
                      const columns = JSON.parse(block.content || '[]');
                      const updatedColumns = columns.map((col: any) => {
                        if (col.id === columnId) {
                          const updatedItems = col.items.map((item: any) => {
                            if (item.id === itemId) {
                              console.log('🖼️ Updating column item:', { itemId, newContentLength: imageData.length });
                              return { ...item, content: imageData };
                            }
                            return item;
                          });
                          return { ...col, items: updatedItems };
                        }
                        return col;
                      });
                      const updatedContent = JSON.stringify(updatedColumns);
                      console.log('📝 Updated column content length:', updatedContent.length);
                      return { ...block, content: updatedContent };
                    } catch (error) {
                      console.error('Error updating column image:', error);
                      return block;
                    }
                  }
                  return block;
                });
                return { ...section, blocks: updatedBlocks };
              } else {
                console.error('Invalid column item ID format in remainder:', remainder);
              }
            } else {
              console.error('Invalid column item blockId format (no col pattern found):', pendingImageReplacement.blockId);
            }
          } else {
            // Replacing existing image
            const updatedBlocks = section.blocks.map(block => {
              if (block.id === pendingImageReplacement.blockId) {
                console.log('🔄 Replacing block:', block.id, 'with new image data');
                return { ...block, content: imageData };
              }
              return block;
            });
            return { ...section, blocks: updatedBlocks };
          }
        }
        return section;
      });
      
      console.log('✅ Updated sections:', {
        sectionsCount: updatedSections.length,
        targetSection: updatedSections.find(s => s.id === pendingImageReplacement.sectionId)
      });
      
      setSections(updatedSections);
      handleSectionChange(pendingImageReplacement.sectionId, updatedSections.find(s => s.id === pendingImageReplacement.sectionId)!.blocks);
      
      const action = pendingImageReplacement.blockId === 'new' ? 'Added' : 'Replaced';
      const sourceText = sourceImage.caseStudyTitle ? ` from "${sourceImage.caseStudyTitle}"` : '';
      toast({
        title: `Image ${action}`,
        description: `${action.toLowerCase()} image${sourceText}`,
        variant: "default"
      });
      
      // Close modal immediately after successful replacement
      handleCloseModal();
    } else {
      console.log('❌ handleImageSelection failed:', {
        hasPendingReplacement: !!pendingImageReplacement,
        hasExtractedImages: !!extractedImages,
        extractedImagesLength: extractedImages?.length,
        selectedImageIndex,
        hasSelectedImage: extractedImages && extractedImages[selectedImageIndex]
      });
      
      // Close modal even if replacement failed
      handleCloseModal();
    }
  };

  const handleResizeImage = (blockId: string, sectionId: string, direction: 'larger' | 'smaller') => {
    const updatedSections = sections.map(section => {
      if (section.id === sectionId) {
        const updatedBlocks = section.blocks.map(block => {
          if (block.id === blockId) {
            const currentMaxHeight = parseInt(block.styles?.maxHeight?.replace('px', '') || '300');
            const currentWidth = block.styles?.width || 'auto';
            
            let newMaxHeight = currentMaxHeight;
            let newWidth = currentWidth;
            
            if (direction === 'larger') {
              newMaxHeight = Math.min(currentMaxHeight + 50, 800);
              if (currentWidth === 'auto') {
                newWidth = '400px';
              } else {
                const currentWidthNum = parseInt(currentWidth.replace('px', ''));
                newWidth = `${Math.min(currentWidthNum + 50, 600)}px`;
              }
            } else {
              newMaxHeight = Math.max(currentMaxHeight - 50, 100);
              if (currentWidth !== 'auto') {
                const currentWidthNum = parseInt(currentWidth.replace('px', ''));
                newWidth = `${Math.max(currentWidthNum - 50, 200)}px`;
              }
            }
            
            return {
              ...block,
              styles: {
                ...block.styles,
                maxHeight: `${newMaxHeight}px`,
                width: newWidth
              }
            };
          }
          return block;
        });
        return { ...section, blocks: updatedBlocks };
      }
      return section;
    });
    setSections(updatedSections);
    handleSectionChange(sectionId, updatedSections.find(s => s.id === sectionId)!.blocks);
  };

  // Drag and drop functions
  const handleDragStart = (e: React.DragEvent, blockId: string, sectionId: string) => {
    setDragState({
      isDragging: true,
      draggedBlockId: blockId,
      draggedSectionId: sectionId,
      dragOverSectionId: null
    });
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', `${blockId}:${sectionId}`);
  };

  const handleDragOver = (e: React.DragEvent, sectionId: string) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    setDragState(prev => ({ ...prev, dragOverSectionId: sectionId }));
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setDragState(prev => ({ ...prev, dragOverSectionId: null }));
  };

  const handleDrop = (e: React.DragEvent, targetSectionId: string) => {
    e.preventDefault();
    const data = e.dataTransfer.getData('text/plain');
    const [draggedBlockId, sourceSectionId] = data.split(':');
    
    console.log('🎯 handleDrop called:', { draggedBlockId, sourceSectionId, targetSectionId });
    
    if (draggedBlockId && sourceSectionId) {
      // Create a deep copy of sections to avoid mutation issues
      const newSections: StructuredSection[] = JSON.parse(JSON.stringify(sections));
      
      // Find the source and target sections in the new array
      const sourceSection = newSections.find((s: StructuredSection) => s.id === sourceSectionId);
      const targetSection = newSections.find((s: StructuredSection) => s.id === targetSectionId);
      
      if (sourceSection && targetSection) {
        // Find the dragged block in the source section
        const draggedBlockIndex = sourceSection.blocks.findIndex((b: ContentBlock) => b.id === draggedBlockId);
        
        if (draggedBlockIndex !== -1) {
          const draggedBlock = sourceSection.blocks[draggedBlockIndex];
          
          console.log('📦 Found dragged block:', { 
            blockId: draggedBlock.id, 
            blockIndex: draggedBlockIndex,
            sourceBlocksCount: sourceSection.blocks.length,
            targetBlocksCount: targetSection.blocks.length 
          });
          
          if (sourceSectionId === targetSectionId) {
            // Same section reordering
            // Remove the block from its current position
            const [removedBlock] = sourceSection.blocks.splice(draggedBlockIndex, 1);
            
            // Calculate drop position based on mouse position relative to blocks
            const dropTarget = e.target as HTMLElement;
            const sectionElement = dropTarget.closest('[data-section-id]') as HTMLElement;
            
            if (sectionElement) {
              const blockElements = sectionElement.querySelectorAll('[data-block-id]');
              const mouseY = e.clientY;
              let dropIndex = sourceSection.blocks.length; // Default to end
              
              for (let i = 0; i < blockElements.length; i++) {
                const blockElement = blockElements[i] as HTMLElement;
                const rect = blockElement.getBoundingClientRect();
                const blockMiddle = rect.top + rect.height / 2;
                
                if (mouseY < blockMiddle) {
                  dropIndex = i;
                  break;
                }
              }
              
              // Insert at the calculated position
              sourceSection.blocks.splice(dropIndex, 0, removedBlock);
            } else {
              // Fallback: add to the end
              sourceSection.blocks.push(removedBlock);
            }
          } else {
            // Cross-section move
            // Remove from source section
            const [removedBlock] = sourceSection.blocks.splice(draggedBlockIndex, 1);
            
            // Add to target section (at the end for now)
            targetSection.blocks.push(removedBlock);
          }
          
          console.log('🔄 Updated sections:', { 
            totalSections: newSections.length,
            sourceSectionBlocks: sourceSection.blocks.length,
            targetSectionBlocks: targetSection.blocks.length,
            sourceBlockIds: sourceSection.blocks.map(b => b.id),
            targetBlockIds: targetSection.blocks.map(b => b.id)
          });
          
          // Update state
          setSections(newSections);
          
          // Trigger saves for affected sections
          if (sourceSectionId === targetSectionId) {
            handleSectionChange(sourceSectionId, sourceSection.blocks);
          } else {
            handleSectionChange(sourceSectionId, sourceSection.blocks);
            handleSectionChange(targetSectionId, targetSection.blocks);
          }
          
          const action = sourceSectionId === targetSectionId ? "reordered" : "moved";
          const description = sourceSectionId === targetSectionId 
            ? `Block reordered in ${targetSection.title}`
            : `Block moved from ${sourceSection.title} to ${targetSection.title}`;
          
          toast({
            title: `Block ${action}`,
            description: description,
            variant: "default"
          });
        } else {
          console.error('❌ Dragged block not found in source section');
        }
      } else {
        console.error('❌ Source or target section not found');
      }
    }
    
    setDragState({
      isDragging: false,
      draggedBlockId: null,
      draggedSectionId: null,
      dragOverSectionId: null
    });
  };

  const handleDragEnd = () => {
    setDragState({
      isDragging: false,
      draggedBlockId: null,
      draggedSectionId: null,
      dragOverSectionId: null
    });
  };

  // Function to add different types of blocks
  const addBlockToSection = (sectionId: string, blockType: 'text' | 'image' | 'columns-2' | 'columns-3') => {
    const section = sections.find(s => s.id === sectionId);
    if (!section) return;

    let newBlock: ContentBlock;
    
    if (blockType === 'image') {
      // For image blocks, trigger image selection
      setPendingImageReplacement({ blockId: 'new', sectionId });
      setSelectedImageIndex(0);
      setShowImageSelector(true);
      return;
    } else if (blockType === 'columns-2') {
      newBlock = {
        id: generateUniqueBlockId(sectionId),
        type: 'columns',
        content: JSON.stringify([
          { id: 'col-1', items: [] },
          { id: 'col-2', items: [] }
        ]),
        styles: {
          columnCount: 2,
          fontFamily: selectedFont,
          fontSize: selectedSize
        }
      };
    } else if (blockType === 'columns-3') {
      newBlock = {
        id: generateUniqueBlockId(sectionId),
        type: 'columns',
        content: JSON.stringify([
          { id: 'col-1', items: [] },
          { id: 'col-2', items: [] },
          { id: 'col-3', items: [] }
        ]),
        styles: {
          columnCount: 3,
          fontFamily: selectedFont,
          fontSize: selectedSize
        }
      };
    } else {
      // Default text block
      newBlock = {
        id: generateUniqueBlockId(sectionId),
        type: 'text',
        content: '',
        styles: {
          fontFamily: selectedFont,
          fontSize: selectedSize
        }
      };
    }

    const updatedBlocks = [...section.blocks, newBlock];
    const updatedSections = sections.map(s => 
      s.id === sectionId ? { ...s, blocks: updatedBlocks } : s
    );
    setSections(updatedSections);
    handleSectionChange(sectionId, updatedBlocks);
    
    // Close dropdown
    setAddBlockDropdownOpen(null);
  };

  return (
    <div className="w-full min-h-screen bg-white">
      <div className="max-w-5xl mx-auto p-6 ml-[9.208px] mr-[9.208px]">
        {/* Editor toolbar */}
        <div className="flex items-center justify-between mb-6 border-b pb-4 -ml-6 pl-6">
          <div className="flex items-center gap-2">
            <Select value={selectedFont} onValueChange={setSelectedFont}>
            <SelectTrigger className="w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Inter">Inter</SelectItem>
              <SelectItem value="Arial">Arial</SelectItem>
              <SelectItem value="Times New Roman">Times New Roman</SelectItem>
              <SelectItem value="Georgia">Georgia</SelectItem>
              <SelectItem value="Helvetica">Helvetica</SelectItem>
            </SelectContent>
          </Select>
          
          <Select value={selectedSize} onValueChange={setSelectedSize}>
            <SelectTrigger className="w-20">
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
          
          <div className="w-px h-6 bg-gray-300 mx-1"></div>
          
          <button 
            className={`p-2 rounded hover:bg-gray-100 ${formatState.bold ? 'bg-blue-100 text-blue-600' : ''}`} 
            onClick={() => handleFormatting('bold')}
            title="Bold"
          >
            <Bold size={18} />
          </button>
          <button 
            className={`p-2 rounded hover:bg-gray-100 ${formatState.italic ? 'bg-blue-100 text-blue-600' : ''}`} 
            onClick={() => handleFormatting('italic')}
            title="Italic"
          >
            <Italic size={18} />
          </button>
          <button 
            className={`p-2 rounded hover:bg-gray-100 ${formatState.underline ? 'bg-blue-100 text-blue-600' : ''}`} 
            onClick={() => handleFormatting('underline')}
            title="Underline"
          >
            <Underline size={18} />
          </button>
          
          <div className="w-px h-6 bg-gray-300 mx-1"></div>
          
          <button className="p-2 rounded hover:bg-gray-100" onClick={() => handleFormatting('alignLeft')} title="Align Left">
            <AlignLeft size={18} />
          </button>
          <button className="p-2 rounded hover:bg-gray-100" onClick={() => handleFormatting('alignCenter')} title="Align Center">
            <AlignCenter size={18} />
          </button>
          <button className="p-2 rounded hover:bg-gray-100" onClick={() => handleFormatting('alignJustify')} title="Justify">
            <AlignJustify size={18} />
          </button>
          
          <div className="w-px h-6 bg-gray-300 mx-1"></div>
          
          <button className="p-2 rounded hover:bg-gray-100" onClick={() => handleFormatting('insertUnorderedList')} title="Bullet List">
            <List size={18} />
          </button>
          <button className="p-2 rounded hover:bg-gray-100" onClick={() => handleFormatting('insertOrderedList')} title="Numbered List">
            <ListOrdered size={18} />
          </button>
          <button className="p-2 rounded hover:bg-gray-100" onClick={() => handleFormatting('createLink')} title="Insert Link">
            <LinkIcon size={18} />
          </button>
          
          <div className="w-px h-6 bg-gray-300 mx-1"></div>
          
          <button className="p-2 rounded hover:bg-gray-100" title="Text Color">
            <div className="w-4 h-4 rounded-full bg-black"></div>
          </button>
          
          <div className="w-px h-6 bg-gray-300 mx-1"></div>
          
          <button 
            className="p-2 rounded hover:bg-purple-100 text-purple-600" 
            onClick={() => setIsImageGeneratorOpen(true)}
            title="AI Image Generator"
          >
            <Sparkles size={18} />
          </button>
          
          <button className="p-2 rounded hover:bg-gray-100" title="More Options">
            <MoreHorizontal size={18} />
          </button>
          </div>
          

        </div>

                {/* Content */}
        <div className="bg-white rounded-lg border p-6">
          {(() => {
            console.log('🔍 Rendering content:', {
              sectionsLength: sections.length,
              hasCaseStudy: !!caseStudy,
              caseStudyId: caseStudy?.id,
              caseStudyContent: caseStudy?.content ? 'has content' : 'no content'
            });
            return sections.length === 0;
          })() ? (
            <div className="text-center py-8 text-gray-500">
              Loading AI-generated sections...
              <div className="text-sm mt-2">
                Debug: sections={sections.length}, caseStudy={caseStudy?.id}
              </div>
            </div>
          ) : (
            sections.map((section, sectionIdx) => (
              <div 
                key={section.id} 
                data-section-id={section.id}
                className={`mb-6 transition-all duration-200 ${
                  dragState.dragOverSectionId === section.id 
                    ? 'bg-blue-50 border-2 border-blue-300 rounded-lg p-4' 
                    : ''
                }`}
                onDragOver={(e) => handleDragOver(e, section.id)}
                onDragLeave={handleDragLeave}
                onDrop={(e) => handleDrop(e, section.id)}
              >
                <h2 className="font-semibold text-lg mb-4">{section.title}</h2>
                <div className="space-y-4">
                  {section.blocks.map((block, blockIndex) => (
                    <div 
                      key={block.id} 
                      data-block-id={block.id}
                      className="group relative"
                      draggable
                      onDragStart={(e) => handleDragStart(e, block.id, section.id)}
                      onDragEnd={handleDragEnd}
                    >
                      <div className={`border border-transparent hover:border-gray-200 rounded-lg p-4 transition-all duration-200 ${
                        dragState.isDragging && dragState.draggedBlockId === block.id 
                          ? 'opacity-50 scale-95 shadow-lg' 
                          : ''
                      }`}>
                        {/* Drag handle */}
                        <div className="absolute top-2 left-2 opacity-0 group-hover:opacity-100 transition-opacity cursor-move">
                          <div className="w-6 h-6 bg-gray-100 hover:bg-gray-200 rounded flex items-center justify-center">
                            <GripVertical className="w-3 h-3 text-gray-500" />
                          </div>
                        </div>
                        <div className="flex items-start gap-2">
                          <div className="flex flex-col items-center gap-1 pt-2 opacity-0 group-hover:opacity-100 transition-opacity">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => {
                                const newBlocks = section.blocks.filter((_, i) => i !== blockIndex);
                                handleSectionChange(section.id, newBlocks);
                              }}
                              className="p-1 hover:bg-red-50 hover:text-red-500"
                            >
                              <Trash2 className="w-3 h-3" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={async () => {
                                console.log(`[Regenerate Block] Button clicked for block: ${block.id}`);
                                try {
                                  const response = await fetch(`/api/case-studies/${caseStudy.id}/generate-section-content`, {
                                    method: 'POST',
                                    headers: { 'Content-Type': 'application/json' },
                                    body: JSON.stringify({ 
                                      sectionId: section.id,
                                      blockId: block.id,
                                      blockType: block.type
                                    })
                                  });
                                  
                                  if (response.ok) {
                                    const result = await response.json();
                                    console.log('[Regenerate Block] API response JSON:', result);
                                    
                                    if (result.content) {
                                      const newBlocks = [...section.blocks];
                                      newBlocks[blockIndex] = { 
                                        ...block, 
                                        content: result.content,
                                        styles: { ...block.styles, ...result.styles }
                                      };
                                      handleSectionChange(section.id, newBlocks);
                                      
                                      toast({
                                        title: "Block Regenerated",
                                        description: "This block has been updated with new AI content.",
                                      });
                                    }
                                  } else {
                                    const errorData = await response.json();
                                    console.error(`[Regenerate Block] API request failed with status ${response.status}:`, errorData.error);
                                    toast({
                                      title: "Regeneration Failed",
                                      description: errorData.error || "The AI content could not be regenerated. Please try again later.",
                                      variant: "destructive",
                                    });
                                  }
                                } catch (error) {
                                  console.error('[Regenerate Block] An error occurred:', error);
                                  toast({
                                    title: "An Error Occurred",
                                    description: "Something went wrong while trying to regenerate the block.",
                                    variant: "destructive",
                                  });
                                }
                              }}
                              className="p-1 hover:bg-blue-50 hover:text-blue-500"
                              title="Regenerate with AI"
                            >
                              <RefreshCw className="w-3 h-3" />
                            </Button>
                          </div>
                          <div className="flex-1">
                            {block.type === 'text' && (
                              <div className="relative">
                                <Textarea
                                  value={block.content}
                                  onChange={(e) => {
                                    const newBlocks = [...section.blocks];
                                    newBlocks[blockIndex] = { ...block, content: e.target.value };
                                    handleSectionChange(section.id, newBlocks);
                                  }}
                                  placeholder="Enter your content..."
                                  className="w-full min-h-[120px] border-none outline-none resize-none p-0 text-base leading-relaxed focus-visible:ring-0 focus-visible:ring-offset-0"
                                  style={{
                                    fontFamily: block.styles?.fontFamily || 'Inter',
                                    fontSize: block.styles?.fontSize || '16px',
                                    fontWeight: block.styles?.fontWeight || 'normal',
                                    fontStyle: block.styles?.fontStyle || 'normal',
                                    textDecoration: block.styles?.textDecoration || 'none',
                                    textAlign: block.styles?.textAlign || 'left',
                                    color: block.styles?.color || 'inherit',
                                    backgroundColor: block.styles?.backgroundColor || 'transparent',
                                    marginTop: block.styles?.marginTop || '0',
                                    marginBottom: block.styles?.marginBottom || '0',
                                    background: 'transparent',
                                    boxShadow: 'none'
                                  }}
                                />
                                {/* Formatting toolbar on hover */}
                                <div className="absolute top-0 left-1/2 transform -translate-x-1/2 -translate-y-full opacity-0 group-hover:opacity-100 transition-all duration-200 bg-white/95 backdrop-blur-sm shadow-lg rounded-lg p-2 z-40 border border-gray-300">
                                  <div className="flex items-center gap-1">
                                    <Select 
                                      value={block.styles?.fontFamily || 'Inter'} 
                                      onValueChange={(value) => {
                                        const newBlocks = [...section.blocks];
                                        newBlocks[blockIndex] = { 
                                          ...block, 
                                          styles: { ...block.styles, fontFamily: value }
                                        };
                                        handleSectionChange(section.id, newBlocks);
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
                                    <Select 
                                      value={block.styles?.fontSize || '16px'} 
                                      onValueChange={(value) => {
                                        const newBlocks = [...section.blocks];
                                        newBlocks[blockIndex] = { 
                                          ...block, 
                                          styles: { ...block.styles, fontSize: value }
                                        };
                                        handleSectionChange(section.id, newBlocks);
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
                                    <Button
                                      variant={block.styles?.fontWeight === 'bold' ? "default" : "ghost"}
                                      size="sm"
                                      className="h-7 w-7 p-0"
                                      onClick={() => {
                                        const newBlocks = [...section.blocks];
                                        const newWeight = block.styles?.fontWeight === 'bold' ? 'normal' : 'bold';
                                        newBlocks[blockIndex] = { 
                                          ...block, 
                                          styles: { ...block.styles, fontWeight: newWeight }
                                        };
                                        handleSectionChange(section.id, newBlocks);
                                      }}
                                    >
                                      <Bold className="w-3 h-3" />
                                    </Button>
                                    <Button
                                      variant={block.styles?.fontStyle === 'italic' ? "default" : "ghost"}
                                      size="sm"
                                      className="h-7 w-7 p-0"
                                      onClick={() => {
                                        const newBlocks = [...section.blocks];
                                        const newStyle = block.styles?.fontStyle === 'italic' ? 'normal' : 'italic';
                                        newBlocks[blockIndex] = { 
                                          ...block, 
                                          styles: { ...block.styles, fontStyle: newStyle }
                                        };
                                        handleSectionChange(section.id, newBlocks);
                                      }}
                                    >
                                      <Italic className="w-3 h-3" />
                                    </Button>
                                    <Button
                                      variant={block.styles?.textDecoration === 'underline' ? "default" : "ghost"}
                                      size="sm"
                                      className="h-7 w-7 p-0"
                                      onClick={() => {
                                        const newBlocks = [...section.blocks];
                                        const newDecoration = block.styles?.textDecoration === 'underline' ? 'none' : 'underline';
                                        newBlocks[blockIndex] = { 
                                          ...block, 
                                          styles: { ...block.styles, textDecoration: newDecoration }
                                        };
                                        handleSectionChange(section.id, newBlocks);
                                      }}
                                    >
                                      <Underline className="w-3 h-3" />
                                    </Button>
                                  </div>
                                </div>
                              </div>
                            )}
                            {block.type === 'image' && (
                              <div className="group/image relative flex justify-center">
                                {block.content && block.content.trim() ? (
                                  <img
                                    src={block.content.startsWith('data:') ? block.content : `data:image/png;base64,${block.content}`}
                                    alt="Case study image"
                                    className="max-w-full h-auto rounded-lg"
                                    style={{
                                      maxHeight: block.styles?.maxHeight || '300px',
                                      width: block.styles?.width || 'auto'
                                    }}
                                    onError={(e) => {
                                      console.error('Image failed to load:', block.content?.substring(0, 50));
                                      e.currentTarget.style.display = 'none';
                                      e.currentTarget.nextElementSibling?.classList.remove('hidden');
                                    }}
                                  />
                                ) : null}
                                <div className={`w-full h-32 bg-gray-100 rounded-lg flex items-center justify-center border-2 border-dashed border-gray-300 ${block.content && block.content.trim() ? 'hidden' : ''}`}>
                                  <div className="text-center text-gray-500">
                                    <ImageIcon className="w-8 h-8 mx-auto mb-2" />
                                    <p className="text-sm">No image selected</p>
                                  </div>
                                </div>
                                {/* Replace button on hover */}
                                <div className="absolute inset-0 bg-black/0 group-hover/image:bg-black/20 transition-all duration-200 rounded-lg flex items-center justify-center opacity-0 group-hover/image:opacity-100">
                                  <Button
                                    variant="secondary"
                                    size="sm"
                                    onClick={() => handleReplaceImage(block.id, section.id)}
                                    className="bg-white/90 hover:bg-white text-gray-800 shadow-lg"
                                  >
                                    <ImageIcon className="w-4 h-4 mr-1" />
                                    Replace
                                  </Button>
                                </div>
                              </div>
                            )}
                            {block.type === 'columns' && (
                              <div className="space-y-4">
                                <div 
                                  className="grid gap-4"
                                  style={{
                                    gridTemplateColumns: `repeat(${block.styles?.columnCount || 2}, 1fr)`
                                  }}
                                >
                                  {(() => {
                                    try {
                                      const columns = JSON.parse(block.content || '[]');
                                      return columns.map((column: any, columnIndex: number) => (
                                        <div key={column.id} className="rounded-lg p-3 min-h-[120px]">
                                          {column.items && column.items.length > 0 ? (
                                            column.items.map((item: any, itemIndex: number) => (
                                              <div key={item.id} className="mb-2 group">
                                                {item.type === 'text' && (
                                                  <Textarea
                                                    value={item.content}
                                                    onChange={(e) => {
                                                      const updatedColumns = columns.map((col: any, idx: number) =>
                                                        idx === columnIndex ? {
                                                          ...col,
                                                          items: col.items.map((it: any, itIdx: number) =>
                                                            itIdx === itemIndex ? { ...it, content: e.target.value } : it
                                                          )
                                                        } : col
                                                      );
                                                      const newBlocks = [...section.blocks];
                                                      newBlocks[blockIndex] = { ...block, content: JSON.stringify(updatedColumns) };
                                                      handleSectionChange(section.id, newBlocks);
                                                    }}
                                                    placeholder="Enter column content..."
                                                    className="w-full min-h-[80px] border-none outline-none resize-none p-0 text-sm leading-relaxed focus-visible:ring-0 focus-visible:ring-offset-0"
                                                  />
                                                )}
                                                {item.type === 'image' && (
                                                  <div className="relative">
                                                    {item.content && item.content.trim() ? (
                                                      <img
                                                        src={item.content.startsWith('data:') ? item.content : `data:image/png;base64,${item.content}`}
                                                        alt="Column image"
                                                        className="max-w-full h-auto rounded"
                                                        style={{ maxHeight: '200px' }}
                                                        onError={(e) => {
                                                          console.error('Image failed to load:', item.content?.substring(0, 50));
                                                          e.currentTarget.style.display = 'none';
                                                          e.currentTarget.nextElementSibling?.classList.remove('hidden');
                                                        }}
                                                      />
                                                    ) : null}
                                                    <div className={`w-full h-32 bg-gray-100 rounded flex items-center justify-center border-2 border-dashed border-gray-300 ${item.content && item.content.trim() ? 'hidden' : ''}`}>
                                                      <div className="text-center text-gray-500">
                                                        <ImageIcon className="w-8 h-8 mx-auto mb-2" />
                                                        <p className="text-sm">No image selected</p>
                                                      </div>
                                                    </div>
                                                    <Button
                                                      variant="ghost"
                                                      size="sm"
                                                      onClick={() => {
                                                        // Handle image replacement for column items
                                                        setPendingImageReplacement({ 
                                                          blockId: `${block.id}-${column.id}-${item.id}`, 
                                                          sectionId: section.id 
                                                        });
                                                        setShowImageSelector(true);
                                                      }}
                                                      className="absolute top-1 right-1 bg-white/80 hover:bg-white text-gray-600 opacity-0 group-hover:opacity-100 transition-opacity"
                                                    >
                                                      <ImageIcon className="w-3 h-3" />
                                                    </Button>
                                                  </div>
                                                )}
                                                <Button
                                                  variant="ghost"
                                                  size="sm"
                                                  onClick={() => {
                                                    const updatedColumns = columns.map((col: any, idx: number) =>
                                                      idx === columnIndex ? {
                                                        ...col,
                                                        items: col.items.filter((it: any, itIdx: number) => itIdx !== itemIndex)
                                                      } : col
                                                    );
                                                    const newBlocks = [...section.blocks];
                                                    newBlocks[blockIndex] = { ...block, content: JSON.stringify(updatedColumns) };
                                                    handleSectionChange(section.id, newBlocks);
                                                  }}
                                                  className="mt-1 text-xs text-red-500 hover:text-red-700 opacity-0 group-hover:opacity-100 transition-opacity"
                                                >
                                                  Remove
                                                </Button>
                                              </div>
                                            ))
                                          ) : (
                                            <div className="text-gray-400 text-sm">Empty column</div>
                                          )}
                                          
                                          {/* Add Item Dropdown */}
                                          <div className="relative mt-2">
                                            <Button
                                              variant="ghost"
                                              size="sm"
                                              onClick={() => {
                                                // Toggle dropdown for this specific column
                                                const dropdownKey = `${block.id}-${column.id}`;
                                                setAddBlockDropdownOpen(addBlockDropdownOpen === dropdownKey ? null : dropdownKey);
                                              }}
                                              className="w-full text-xs"
                                            >
                                              <Plus className="w-3 h-3 mr-1" />
                                              Add Item
                                            </Button>
                                            
                                            {addBlockDropdownOpen === `${block.id}-${column.id}` && (
                                              <div className="absolute bottom-full left-0 mb-1 bg-white rounded-lg shadow-lg z-50 min-w-[120px] add-block-dropdown" style={{ backgroundColor: 'white' }}>
                                                <div className="p-1 bg-white">
                                                  <button
                                                    className="w-full px-2 py-1 text-xs text-left hover:bg-gray-50 rounded flex items-center gap-2"
                                                    onClick={() => {
                                                      const updatedColumns = columns.map((col: any, idx: number) =>
                                                        idx === columnIndex ? {
                                                          ...col,
                                                          items: [...(col.items || []), { 
                                                            id: `item-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`, 
                                                            type: 'text', 
                                                            content: '' 
                                                          }]
                                                        } : col
                                                      );
                                                      const newBlocks = [...section.blocks];
                                                      newBlocks[blockIndex] = { ...block, content: JSON.stringify(updatedColumns) };
                                                      handleSectionChange(section.id, newBlocks);
                                                      setAddBlockDropdownOpen(null);
                                                    }}
                                                  >
                                                    <div className="w-3 h-3 bg-blue-100 rounded flex items-center justify-center">
                                                      <span className="text-xs text-blue-600">T</span>
                                                    </div>
                                                    Text
                                                  </button>
                                                  <button
                                                    className="w-full px-2 py-1 text-xs text-left hover:bg-gray-50 rounded flex items-center gap-2"
                                                    onClick={() => {
                                                      const newItemId = `item-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
                                                      const updatedColumns = columns.map((col: any, idx: number) =>
                                                        idx === columnIndex ? {
                                                          ...col,
                                                          items: [...(col.items || []), { 
                                                            id: newItemId, 
                                                            type: 'image', 
                                                            content: '' 
                                                          }]
                                                        } : col
                                                      );
                                                      const newBlocks = [...section.blocks];
                                                      newBlocks[blockIndex] = { ...block, content: JSON.stringify(updatedColumns) };
                                                      handleSectionChange(section.id, newBlocks);
                                                      setAddBlockDropdownOpen(null);
                                                      
                                                      // Trigger image selector for the new item
                                                      setPendingImageReplacement({ 
                                                        blockId: `${block.id}-${column.id}-${newItemId}`, 
                                                        sectionId: section.id 
                                                      });
                                                      setShowImageSelector(true);
                                                    }}
                                                  >
                                                    <ImageIcon className="w-3 h-3 text-green-600" />
                                                    Image
                                                  </button>
                                                </div>
                                              </div>
                                            )}
                                          </div>
                                        </div>
                                      ));
                                    } catch (error) {
                                      return <div className="text-red-500">Error rendering columns</div>;
                                    }
                                  })()}
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
                
                {/* Subtle Add Block Button */}
                <div className="mt-4 flex items-center justify-center">
                  <div className="relative add-block-dropdown">
                    <button
                      className="w-8 h-8 bg-gray-100 hover:bg-gray-200 text-gray-600 rounded-full flex items-center justify-center transition-colors group"
                      onClick={() => setAddBlockDropdownOpen(addBlockDropdownOpen === section.id ? null : section.id)}
                      title="Add block"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                    
                    {/* Add Block Dropdown */}
                    {addBlockDropdownOpen === section.id && (
                      <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 bg-white rounded-lg shadow-xl z-50 min-w-[160px] add-block-dropdown" style={{ backgroundColor: 'white', opacity: 1 }}>
                        <div className="p-1 bg-[#f8fafc]" style={{ backgroundColor: 'white' }}>
                          <button
                            className="w-full px-3 py-2 text-sm text-left hover:bg-gray-50 rounded flex items-center gap-2"
                            onClick={() => addBlockToSection(section.id, 'text')}
                          >
                            <div className="w-4 h-4 bg-blue-100 rounded flex items-center justify-center">
                              <span className="text-xs text-blue-600">T</span>
                            </div>
                            Text Block
                          </button>
                          <button
                            className="w-full px-3 py-2 text-sm text-left hover:bg-gray-50 rounded flex items-center gap-2"
                            onClick={() => addBlockToSection(section.id, 'image')}
                          >
                            <ImageIcon className="w-4 h-4 text-green-600" />
                            Image
                          </button>
                          <button
                            className="w-full px-3 py-2 text-sm text-left hover:bg-gray-50 rounded flex items-center gap-2"
                            onClick={() => addBlockToSection(section.id, 'columns-2')}
                          >
                            <Columns className="w-4 h-4 text-purple-600" />
                            2 Columns
                          </button>
                          <button
                            className="w-full px-3 py-2 text-sm text-left hover:bg-gray-50 rounded flex items-center gap-2"
                            onClick={() => addBlockToSection(section.id, 'columns-3')}
                          >
                            <Columns className="w-4 h-4 text-orange-600" />
                            3 Columns
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
      {/* Image Selection Modal */}
      <Dialog open={showImageSelector} onOpenChange={setShowImageSelector}>
        <DialogContent className="max-w-4xl max-h-[80vh] overflow-hidden">
          <DialogHeader>
            <DialogTitle className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-semibold">
                  {pendingImageReplacement?.blockId === 'new' ? 'Select an image to add' : 'Select an image to replace'}
                </h2>
                <p className="text-sm text-gray-600 font-normal">Choose from the extracted images from your document.</p>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleCloseModal}
                className="h-8 w-8 p-0"
              >
                <X className="w-4 h-4" />
              </Button>
            </DialogTitle>
          </DialogHeader>
          
          {(() => {
            // Combine current case study images and all available images
            const currentImages = currentCaseStudyImages || [];
            const otherImages = (allAvailableImages || []).filter((img: any) => 
              img.caseStudyId !== caseStudy?.id
            );
            const hasAnyImages = currentImages.length > 0 || otherImages.length > 0;
            
            const activeImages = selectedImageTab === 'current' ? currentImages : otherImages;
            
            if (!hasAnyImages) {
              return (
                <div className="py-8 text-center text-gray-500">
                  <ImageIcon className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                  <p>No images available. Upload documents with images to see them here.</p>
                </div>
              );
            }
            
            return (
              <div className="space-y-6">
                {/* Tab Navigation */}
                <div className="flex space-x-1 bg-gray-100 rounded-lg p-1">
                  <button
                    onClick={() => setSelectedImageTab('current')}
                    className={`flex-1 px-4 py-2 text-sm font-medium rounded-md transition-colors ${
                      selectedImageTab === 'current'
                        ? 'bg-white text-gray-900 shadow-sm'
                        : 'text-gray-600 hover:text-gray-900'
                    }`}
                  >
                    Current Case Study ({currentImages.length})
                  </button>
                  <button
                    onClick={() => setSelectedImageTab('all')}
                    className={`flex-1 px-4 py-2 text-sm font-medium rounded-md transition-colors ${
                      selectedImageTab === 'all'
                        ? 'bg-white text-gray-900 shadow-sm'
                        : 'text-gray-600 hover:text-gray-900'
                    }`}
                  >
                    All Project Images ({otherImages.length})
                  </button>
                </div>

                {activeImages.length > 0 ? (
                  <>
                    {/* Image Grid */}
                    <div className="grid grid-cols-3 gap-4 max-h-96 overflow-y-auto">
                      {activeImages.map((image: any, index: number) => (
                        <div
                          key={image.id}
                          className="group relative cursor-pointer"
                          onClick={() => {
                            console.log('🖼️ Image selected from modal:', image.analysis || 'No analysis');
                            handleImageSelection(image);
                            handleCloseModal();
                          }}
                        >
                          <div className="aspect-video rounded-lg overflow-hidden border-2 border-gray-200 group-hover:border-purple-400 transition-all">
                            <img
                              src={image.imageData.startsWith('data:') 
                                ? image.imageData 
                                : `data:image/png;base64,${image.imageData}`}
                              alt={image.analysis || `Image ${index + 1}`}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                            />
                          </div>
                          
                          {/* Image Info Overlay */}
                          <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-40 transition-all rounded-lg flex items-end">
                            <div className="p-3 text-white opacity-0 group-hover:opacity-100 transition-opacity">
                              <p className="text-sm font-medium line-clamp-2">
                                {image.analysis || 'Extracted image'}
                              </p>
                              {image.caseStudyTitle && (
                                <p className="text-xs text-gray-300 mt-1">
                                  From: {image.caseStudyTitle}
                                </p>
                              )}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </>
                ) : (
                  <div className="py-8 text-center text-gray-500">
                    <ImageIcon className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                    <p className="text-sm">
                      {selectedImageTab === 'current' 
                        ? 'No images in current case study' 
                        : 'No images from other projects'
                      }
                    </p>
                  </div>
                )}

                {/* Action Buttons */}
                <div className="flex justify-between gap-3 pt-4 border-t">
                  <Button
                    variant="outline"
                    onClick={handleCloseModal}
                    className="flex-1"
                  >
                    Cancel
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => {
                      // File upload fallback
                      const input = document.createElement('input');
                      input.type = 'file';
                      input.accept = 'image/*';
                      input.onchange = (e) => {
                        const file = (e.target as HTMLInputElement).files?.[0];
                        if (file) {
                          const reader = new FileReader();
                          reader.onload = (e) => {
                            const imageData = e.target?.result as string;
                            if (pendingImageReplacement) {
                              const updatedSections = sections.map(section => {
                                if (section.id === pendingImageReplacement.sectionId) {
                                  const updatedBlocks = section.blocks.map(block => {
                                    if (block.id === pendingImageReplacement.blockId) {
                                      return { ...block, content: imageData };
                                    }
                                    return block;
                                  });
                                  return { ...section, blocks: updatedBlocks };
                                }
                                return section;
                              });
                              setSections(updatedSections);
                              handleSectionChange(pendingImageReplacement.sectionId, updatedSections.find(s => s.id === pendingImageReplacement.sectionId)!.blocks);
                              handleCloseModal();
                            }
                          };
                          reader.readAsDataURL(file);
                        }
                      };
                      input.click();
                    }}
                    className="flex-1"
                  >
                    <Upload className="w-4 h-4 mr-2" />
                    Upload New
                  </Button>
                </div>
              </div>
            );
          })()}
        </DialogContent>
      </Dialog>
      {/* AI Image Generator */}
      <AIImageGenerator
        isOpen={isImageGeneratorOpen}
        onClose={() => setIsImageGeneratorOpen(false)}
        contextContent={caseStudy?.content ? JSON.stringify(caseStudy.content) : ""}
        caseStudyId={caseStudy?.id?.toString()}
        onImageGenerated={(imageData) => {
          console.log('🎨 AI Image Generated:', { imageDataLength: imageData?.length, sectionsCount: sections.length });
          
          // Insert generated image into the first section that has content (or first section if all empty)
          if (sections.length > 0) {
            // Find the first section with content, or use the first section
            const targetSection = sections.find(s => s.blocks.length > 0) || sections[0];
            console.log('📝 Adding image to section:', targetSection.title, 'with', targetSection.blocks.length, 'existing blocks');
            
            const imageBlock: ContentBlock = {
              id: generateUniqueBlockId(targetSection.id),
              type: 'image',
              content: imageData,
              styles: {
                maxHeight: '400px',
                width: '100%'
              }
            };
            
            const updatedBlocks = [...targetSection.blocks, imageBlock];
            const updatedSections = sections.map(section => 
              section.id === targetSection.id 
                ? { ...section, blocks: updatedBlocks }
                : section
            );
            
            console.log('💾 Updating sections with new image block');
            setSections(updatedSections);
            handleSectionChange(targetSection.id, updatedBlocks);
            
            // Also save to database immediately
            if (caseStudy?.id) {
              const structuredContent = {
                sections: updatedSections.map((section: StructuredSection) => ({
                  id: section.id,
                  type: section.type,
                  title: section.title,
                  blocks: section.blocks,
                })),
              };
              
              fetch(`/api/case-studies/${caseStudy.id}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  content: structuredContent
                })
              }).then(() => {
                console.log('✅ Image saved to database');
              }).catch((error) => {
                console.error('❌ Failed to save image to database:', error);
              });
            }
            
            toast({
              title: "Image Generated",
              description: `AI-generated image has been added to the "${targetSection.title}" section.`,
            });
          } else {
            console.error('❌ No sections available to add image to');
            toast({
              title: "Error",
              description: "No sections available. Please try again.",
              variant: "destructive",
            });
          }
        }}
        onImageInserted={(imageData) => {
          console.log('🎨 AI Image Inserted:', { imageDataLength: imageData?.length, sectionsCount: sections.length });
          
          // Same logic as onImageGenerated for consistency
          if (sections.length > 0) {
            // Find the first section with content, or use the first section
            const targetSection = sections.find(s => s.blocks.length > 0) || sections[0];
            console.log('📝 Adding image to section:', targetSection.title, 'with', targetSection.blocks.length, 'existing blocks');
            
            const imageBlock: ContentBlock = {
              id: generateUniqueBlockId(targetSection.id),
              type: 'image',
              content: imageData,
              styles: {
                maxHeight: '400px',
                width: '100%'
              }
            };
            
            const updatedBlocks = [...targetSection.blocks, imageBlock];
            const updatedSections = sections.map(section => 
              section.id === targetSection.id 
                ? { ...section, blocks: updatedBlocks }
                : section
            );
            
            console.log('💾 Updating sections with new image block');
            setSections(updatedSections);
            handleSectionChange(targetSection.id, updatedBlocks);
            
            // Also save to database immediately
            if (caseStudy?.id) {
              const structuredContent = {
                sections: updatedSections.map((section: StructuredSection) => ({
                  id: section.id,
                  type: section.type,
                  title: section.title,
                  blocks: section.blocks,
                })),
              };
              
              fetch(`/api/case-studies/${caseStudy.id}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  content: structuredContent
                })
              }).then(() => {
                console.log('✅ Image saved to database');
              }).catch((error) => {
                console.error('❌ Failed to save image to database:', error);
              });
            }
            
            toast({
              title: "Image Inserted",
              description: `AI-generated image has been added to the "${targetSection.title}" section.`,
            });
          } else {
            console.error('❌ No sections available to add image to');
            toast({
              title: "Error",
              description: "No sections available. Please try again.",
              variant: "destructive",
            });
          }
        }}
      />
    </div>
  );
}