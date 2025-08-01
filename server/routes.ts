import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertCaseStudySchema, insertUploadedFileSchema, uploadedFiles, extractedImages, caseStudies } from "@shared/schema";
import { db } from "./db";
import { eq, isNull, inArray } from "drizzle-orm";
import multer from "multer";
import path from "path";
import fs from "fs/promises";
import { existsSync, createReadStream, mkdirSync } from "fs";
import mammoth from "mammoth";
import { StructuredContentGenerator } from "./structured-content-generator.js";
import OpenAI from 'openai';

// OCR helper function for text extraction from images
async function performOCROnImages(imageContent: any[]): Promise<string> {
  const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  const ocrResults: string[] = [];
  
  console.log(`📸 Starting OCR on ${imageContent.length} images`);
  
  // Process first 3 images to avoid overwhelming the API
  const imagesToProcess = imageContent.slice(0, 3);
  
  for (const image of imagesToProcess) {
    try {
      if (!image.content || !image.content.startsWith('data:image/')) {
        continue;
      }
      
      const response = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: [{
          role: "user",
          content: [
            {
              type: "text",
              text: "Extract all readable text from this image. Return only the text content, no descriptions or analysis."
            },
            {
              type: "image_url",
              image_url: {
                url: image.content
              }
            }
          ]
        }],
        max_tokens: 1000
      });
      
      const extractedText = response.choices[0]?.message?.content?.trim();
      if (extractedText && extractedText.length > 10) {
        ocrResults.push(extractedText);
        console.log(`✅ OCR extracted ${extractedText.length} characters from image`);
      }
    } catch (error: any) {
      console.log(`⚠️ OCR failed for image:`, error.message);
    }
  }
  
  const combinedText = ocrResults.join('\n\n');
  console.log(`📸 OCR complete: ${combinedText.length} total characters from ${ocrResults.length} images`);
  
  return combinedText;
}

// Content filtering function to remove unwanted text
function isUnwantedContent(text: string): boolean {
  const lowerText = text.toLowerCase();
  
  // Copyright and legal notices
  const unwantedPatterns = [
    /©\s*\d{4}\s*[^.]*\.?\s*all\s*rights\s*reserved/i,
    /confidential/i,
    /proprietary/i,
    /internal\s*use\s*only/i,
    /do\s*not\s*distribute/i,
    /page\s*\d+\s*of\s*\d+/i,
    /document\s*generated\s*on/i,
    /this\s*document\s*contains\s*confidential/i,
    /service\s*now/i,
    /salesforce/i,
    /microsoft/i,
    /adobe/i,
    /oracle/i,
    /ibm/i,
    /sap/i,
    /workday/i,
    /servicenow,\s*inc/i,
    /salesforce,\s*inc/i,
    /microsoft\s*corporation/i,
    /adobe\s*inc/i,
    /oracle\s*corporation/i,
    /ibm\s*corporation/i,
    /sap\s*se/i,
    /workday,\s*inc/i
  ];
  
  // Check if text matches any unwanted pattern
  for (const pattern of unwantedPatterns) {
    if (pattern.test(text)) {
      return true;
    }
  }
  
  // Check for very short legal text
  if (text.length < 100 && (
    lowerText.includes('rights reserved') ||
    lowerText.includes('confidential') ||
    lowerText.includes('proprietary') ||
    lowerText.includes('internal use only')
  )) {
    return true;
  }
  
  // Check for repeated company names (likely headers/footers)
  const companyNames = ['servicenow', 'salesforce', 'microsoft', 'adobe', 'oracle', 'ibm', 'sap', 'workday'];
  const companyNameCount = companyNames.reduce((count: number, name: string) => {
    return count + (lowerText.match(new RegExp(name, 'g')) || []).length;
  }, 0);
  
  if (companyNameCount > 2) {
    return true;
  }
  
  return false;
}

// Configure multer for file uploads
const storage_multer = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = path.join(process.cwd(), 'uploads');
    if (!existsSync(uploadDir)) {
      mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ 
  storage: storage_multer,
  limits: {
    fileSize: 200 * 1024 * 1024 // 200MB limit
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = /\.(pdf|ppt|pptx|doc|docx|txt|jpg|jpeg|png)$/i;
    if (allowedTypes.test(file.originalname)) {
      cb(null, true);
    } else {
      cb(new Error('Only PDF, PPT, DOC, TXT, and image files are allowed'));
    }
  }
});

/**
 * Content extraction utility function
 * Improved to use streams for large files and proper error handling
 */
async function extractContentFromFile(filePath: string, mimeType: string): Promise<string | null> {
  // Validate file exists before processing
  try {
    await fs.access(filePath);
  } catch (error) {
    console.error(`File access error for ${filePath}:`, error);
    return `[File access error for: ${path.basename(filePath)}]`;
  }

  try {
    switch (mimeType) {
      case 'application/pdf':
        try {
          // Use require for better module resolution
          const pdfParse = require('pdf-parse');
          const pdfBuffer = await fs.readFile(filePath);
          const pdfData = await pdfParse(pdfBuffer);
          console.log(`✅ PDF extraction successful: ${pdfData.text.length} characters`);
          return pdfData.text;
        } catch (pdfError: any) {
          console.error('PDF parsing error:', pdfError);
          return `[PDF content could not be extracted from file: ${path.basename(filePath)}]`;
        }
        
      case 'application/vnd.openxmlformats-officedocument.wordprocessingml.document':
        try {
          const docxResult = await mammoth.extractRawText({ path: filePath });
          console.log(`✅ DOCX extraction successful: ${docxResult.value.length} characters`);
          return docxResult.value;
        } catch (docxError: any) {
          console.error('DOCX parsing error:', docxError);
          return `[DOCX content could not be extracted from file: ${path.basename(filePath)}]`;
        }
        
      case 'text/plain':
        try {
          const content = await fs.readFile(filePath, 'utf-8');
          console.log(`✅ Text file extraction successful: ${content.length} characters`);
          return content;
        } catch (txtError: any) {
          console.error('Text file reading error:', txtError);
          return `[Text content could not be extracted from file: ${path.basename(filePath)}]`;
        }
        
      default:
        // For unsupported file types, return filename as content reference
        return `[Content from file: ${path.basename(filePath)} - ${mimeType}]`;
    }
  } catch (error: any) {
    console.error('Content extraction error for', filePath, ':', error);
    return `[Could not extract content from: ${path.basename(filePath)}]`;
  }
}

/**
 * Check if content shows signs of corruption (final safety check)
 */
function isContentCorrupted(content: string): boolean {
  if (!content || content.length < 50) return false;
  
  // Known corruption patterns from PDF extraction failures
  const corruptionPatterns = [
    'tsndvd2', 'DAGuU', 'BABmxdu0nAQ', '$ u}', 'dck &', 
    'D:20250727', 'Canva Canva', '+w_ _^', 'loH S >h',
    'N? fL #S d FG', 'gB `~ d 7i', 'ZOAYX B@', '=O=(K :M'
  ];
  
  // Check for corruption patterns
  const hasPatterns = corruptionPatterns.some(pattern => content.includes(pattern));
  
  // Calculate ratios of problematic characters
  const specialCharRatio = (content.match(/[\$\{\}\[\]\\~\|`\^%#@&=<>]/g) || []).length / content.length;
  const singleCharWordRatio = (content.match(/\b[a-zA-Z]\b/g) || []).length / content.length;
  const nonAlphaNumRatio = (content.match(/[^\w\s\.\,\!\?\;\:\-\(\)]/g) || []).length / content.length;
  
  // More aggressive detection - if any corruption patterns or high ratios
  return hasPatterns || specialCharRatio > 0.05 || singleCharWordRatio > 0.1 || nonAlphaNumRatio > 0.2;
}

export async function registerRoutes(app: Express): Promise<Server> {
  // Get all case studies (ultra-fast homepage loading)
  app.get("/api/case-studies", async (req, res) => {
    try {
      const includeContent = req.query.includeContent === 'true';
      const limit = Math.min(parseInt(req.query.limit as string) || 50, 100);
      const offset = Math.max(parseInt(req.query.offset as string) || 0, 0);
      
      // Add caching headers for better performance
      res.set({
        'Cache-Control': includeContent ? 'no-cache' : 'public, max-age=300', // 5 minutes for list, no cache for full content
        'ETag': `case-studies-${includeContent ? 'full' : 'list'}-${limit}-${offset}`,
        'Vary': 'Accept, Accept-Encoding'
      });
      
      if (includeContent) {
        // Full content for individual pages
        const caseStudies = await storage.getAllCaseStudies();
        res.json(caseStudies);
      } else {
        // Ultra-fast homepage loading - exclude content field entirely
        const caseStudies = await storage.getAllCaseStudies();
        const lightweightCaseStudies = caseStudies
          .slice(offset, offset + limit)
          .map(cs => ({
            id: cs.id,
            title: cs.title,
            author: cs.author,
            company: cs.company,
            date: cs.date,
            tags: cs.tags,
            category: cs.category,
            lastModified: cs.lastModified,
            isArchived: cs.isArchived,
            preview: 'Professional case study with detailed analysis and strategic insights',
            thumbnail: cs.thumbnail || null
          }));
        
        res.json(lightweightCaseStudies);
      }
    } catch (error) {
      console.error('Error fetching case studies:', error);
      res.status(500).json({ message: 'Failed to fetch case studies' });
    }
  });

  // Get single case study
  app.get("/api/case-studies/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      
      // Validate ID
      if (isNaN(id)) {
        return res.status(400).json({ message: "Invalid case study ID" });
      }
      
      const caseStudy = await storage.getCaseStudy(id);
      
      if (!caseStudy) {
        return res.status(404).json({ message: "Case study not found" });
      }
      
      // Add caching headers for individual case studies
      res.set({
        'Cache-Control': 'public, max-age=600', // 10 minutes
        'ETag': `case-study-${id}-${caseStudy.lastModified}`,
        'Vary': 'Accept, Accept-Encoding'
      });
      
      res.json(caseStudy);
    } catch (error) {
      console.error('Error fetching case study:', error);
      res.status(500).json({ message: "Failed to fetch case study" });
    }
  });

  // Create new case study
  app.post("/api/case-studies", async (req, res) => {
    try {
      // Validate incoming data
      const validatedData = insertCaseStudySchema.parse(req.body);
      const caseStudy = await storage.createCaseStudy(validatedData);
      res.status(201).json(caseStudy);
    } catch (error) {
      console.error('Error creating case study:', error);
      res.status(400).json({ message: "Invalid case study data", error: error instanceof Error ? error.message : String(error) });
    }
  });

  // Update case study
  app.patch("/api/case-studies/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      
      // Validate ID
      if (isNaN(id)) {
        return res.status(400).json({ message: "Invalid case study ID" });
      }
      
      const updates = req.body;
      const caseStudy = await storage.updateCaseStudy(id, updates);
      
      if (!caseStudy) {
        return res.status(404).json({ message: "Case study not found" });
      }
      
      res.json(caseStudy);
    } catch (error) {
      console.error('Error updating case study:', error);
      res.status(500).json({ message: "Failed to update case study" });
    }
  });

  // Delete case study
  app.delete("/api/case-studies/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      
      if (isNaN(id)) {
        console.error(`❌ Invalid case study ID: ${req.params.id}`);
        return res.status(400).json({ message: "Invalid case study ID" });
      }
      
      console.log(`🗑️ Attempting to delete case study ${id}`);
      
      // First check if the case study exists
      const existingCaseStudy = await storage.getCaseStudy(id);
      if (!existingCaseStudy) {
        console.log(`❌ Case study ${id} not found for deletion`);
        return res.status(404).json({ message: "Case study not found" });
      }
      
      const deleted = await storage.deleteCaseStudy(id);
      
      if (!deleted) {
        console.log(`❌ Failed to delete case study ${id} - deletion returned false`);
        return res.status(500).json({ message: "Failed to delete case study" });
      }
      
      console.log(`✅ Successfully deleted case study ${id}`);
      res.status(204).send();
    } catch (error) {
      console.error(`❌ Failed to delete case study ${req.params.id}:`, error);
      res.status(500).json({ 
        message: "Failed to delete case study",
        error: error instanceof Error ? error.message : String(error)
      });
    }
  });

  // Duplicate case study
  app.post("/api/case-studies/:id/duplicate", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      
      if (isNaN(id)) {
        return res.status(400).json({ message: "Invalid case study ID" });
      }
      
      const originalCaseStudy = await storage.getCaseStudy(id);
      if (!originalCaseStudy) {
        return res.status(404).json({ message: "Case study not found" });
      }
      
      // Create duplicate data without id and lastModified
      const { id: _, lastModified: __, ...duplicateData } = originalCaseStudy;
      
      // Add "(Copy)" to the title and ensure proper typing
      const newCaseStudyData = {
        title: `${duplicateData.title} (Copy)`,
        author: duplicateData.author,
        company: duplicateData.company,
        date: duplicateData.date,
        content: duplicateData.content as any, // Cast to Json type
        isArchived: duplicateData.isArchived,
        tags: duplicateData.tags,
        category: duplicateData.category,
        timelineStages: duplicateData.timelineStages as any,
        templateId: duplicateData.templateId,
        thumbnail: duplicateData.thumbnail,
        preview: duplicateData.preview
      };
      
      const duplicatedCaseStudy = await storage.createCaseStudy(newCaseStudyData);
      
      console.log(`✅ Successfully duplicated case study ${id} to ${duplicatedCaseStudy.id}`);
      res.status(201).json(duplicatedCaseStudy);
    } catch (error) {
      console.error('Error duplicating case study:', error);
      res.status(500).json({ message: "Failed to duplicate case study" });
    }
  });

  // Single image upload endpoint for slide editing
  app.post("/api/upload-image", upload.single('file'), async (req, res) => {
    try {
      const file = req.file;
      if (!file) {
        return res.status(400).json({ error: 'No file uploaded' });
      }

      // Check if it's an image file
      if (!file.mimetype.startsWith('image/')) {
        return res.status(400).json({ error: 'Only image files are allowed' });
      }

      // Generate a unique filename
      const fileExtension = path.extname(file.originalname);
      const uniqueFilename = `slide-image-${Date.now()}-${Math.random().toString(36).substring(2)}${fileExtension}`;
      const newPath = path.join(path.dirname(file.path), uniqueFilename);
      
      // Rename the file
      await fs.rename(file.path, newPath);

      // Create a base64 data URL for immediate use
      const fileBuffer = await fs.readFile(newPath);
      const base64Data = fileBuffer.toString('base64');
      const dataUrl = `data:${file.mimetype};base64,${base64Data}`;

      res.json({
        url: dataUrl,
        filename: uniqueFilename,
        originalName: file.originalname,
        mimeType: file.mimetype,
        size: file.size
      });

    } catch (error: any) {
      console.error('Image upload error:', error);
      res.status(500).json({ error: 'Failed to upload image' });
    }
  });

  // Get uploaded files for a case study
  app.get("/api/uploads", async (req, res) => {
    try {
      const { caseStudyId } = req.query;
      
      if (caseStudyId) {
        // Get files for specific case study
        const caseStudyIdNum = parseInt(caseStudyId as string);
        if (isNaN(caseStudyIdNum)) {
        return res.status(400).json({ message: "Invalid case study ID" });
      }
      
        const files = await storage.getUploadedFilesByCaseStudy(caseStudyIdNum);
        console.log(`📋 Found ${files.length} uploaded files for case study ${caseStudyIdNum}`);
        res.json(files || []);
      } else {
        // Get all uploaded files
        const files = await storage.getAllUploadedFiles();
        res.json(files || []);
      }
    } catch (error) {
      console.error('Error fetching uploaded files:', error);
      res.status(500).json({ message: "Failed to fetch uploaded files" });
    }
  });

  // Get single uploaded file
  app.get("/api/uploads/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      
      // Validate ID
      if (isNaN(id)) {
        return res.status(400).json({ message: "Invalid file ID" });
      }
      
      const file = await storage.getUploadedFile(id);
      
      if (!file) {
        return res.status(404).json({ message: "File not found" });
      }
      
      res.json(file);
    } catch (error) {
      console.error('Error fetching file:', error);
      res.status(500).json({ message: "Failed to fetch file" });
    }
  });

  // Memory storage for custom processor testing
  const memoryUpload = multer({ 
    storage: multer.memoryStorage(),
    limits: { fileSize: 200 * 1024 * 1024 },
    fileFilter: (req, file, cb) => {
      const allowedTypes = /\.(pdf|ppt|pptx|doc|docx|txt|jpg|jpeg|png)$/i;
      if (allowedTypes.test(file.originalname)) {
        cb(null, true);
      } else {
        cb(new Error('Only PDF, PPT, DOC, TXT, and image files are allowed'));
      }
    }
  });

  // Custom processor test endpoint
  app.post("/api/upload-custom", memoryUpload.array('files'), async (req, res) => {
    try {
      const files = req.files as Express.Multer.File[];
      if (!files || files.length === 0) {
        return res.status(400).json({ error: 'No files uploaded' });
      }

      console.log(`🔧 Testing custom processor with ${files.length} files...`);
      
      const { CustomDocumentProcessor } = await import('./custom-document-processor');
      const customProcessor = new CustomDocumentProcessor();
      
      const results = [];
      
      for (const file of files) {
        console.log(`🔧 Custom processing: ${file.originalname}`);
        console.log(`🔧 File object keys: ${Object.keys(file)}`);
        console.log(`🔧 File buffer: ${typeof file.buffer}, size: ${file.buffer?.length || 'undefined'}`);
        console.log(`🔧 File path: ${file.path || 'undefined'}`);
        console.log(`🔧 File filename: ${file.filename || 'undefined'}`);
        
        const startTime = Date.now();
        
        try {
          // Read buffer from file path since multer uses disk storage
          let fileBuffer = file.buffer;
          if (!fileBuffer) {
            const fs = await import('fs');
            const filePath = file.path || path.join(process.cwd(), 'uploads', file.filename);
            console.log(`🔧 Attempting to read from path: ${filePath}`);
            
            if (fs.existsSync(filePath)) {
              fileBuffer = fs.readFileSync(filePath);
              console.log(`🔧 Successfully read buffer from path: ${fileBuffer.length} bytes`);
            } else {
              throw new Error(`File not found at path: ${filePath}`);
            }
          }
          
          if (!fileBuffer) {
            throw new Error(`Could not read file buffer for ${file.originalname}`);
          }
          
          // Test the custom processor directly
          const blocks = await customProcessor.processFile(fileBuffer, file.originalname, {
            extractText: true,
            extractImages: true,
            renderPages: false // Disable page rendering for embedded image focus
          });
          
          const processingTime = Date.now() - startTime;
          
          results.push({
            fileName: file.originalname,
            processingTime,
            blocksCount: blocks.length,
            textBlocks: blocks.filter(b => b.type === 'text').length,
            imageBlocks: blocks.filter(b => b.type === 'image').length,
            blocks: blocks.slice(0, 5) // Return first 5 blocks for preview
          });
          
          console.log(`✅ Custom processor: ${file.originalname} completed in ${processingTime}ms`);
          console.log(`📊 Extracted ${blocks.length} blocks (${blocks.filter(b => b.type === 'text').length} text, ${blocks.filter(b => b.type === 'image').length} images)`);
          
        } catch (error: any) {
          console.error(`❌ Custom processing failed for ${file.originalname}:`, error.message);
          results.push({
            fileName: file.originalname,
            error: error.message,
            processingTime: Date.now() - startTime
          });
        }
      }
      
      res.json({ 
        message: 'Custom processing complete',
        results 
      });
      
    } catch (error: any) {
      console.error('Custom upload processing error:', error);
      res.status(500).json({ error: error.message });
    }
  });

  // Enhanced file upload route with Advanced Document Processor
  app.post("/api/uploads", upload.array('files'), async (req, res) => {
    // Increase timeout for large file processing (10 minutes)
    req.setTimeout(600000); // 10 minutes
    res.setTimeout(600000); // 10 minutes
    
    try {
      const startTime = Date.now();
      
      if (!req.files || !Array.isArray(req.files) || req.files.length === 0) {
        return res.status(400).json({ message: "No files uploaded" });
      }

      console.log(`📥 Processing ${req.files.length} uploaded files with robust processor...`);
      const uploadedFiles: any[] = [];

      // Initialize robust processor for comprehensive extraction
      const { RobustDocumentProcessor } = await import('./robust-document-processor');
      const robustProcessor = new RobustDocumentProcessor(true); // Enable max image extraction

      // Process each file with simplified, reliable approach
      for (const file of req.files) {
        console.log(`🔍 Processing: ${file.originalname} (${file.mimetype})`);
        
        let extractedContent = '';
        let processingResult: any = null;
        let extractedImages: any[] = [];
        
        try {
          // Use Robust Document Processor for comprehensive extraction
          console.log(`🚀 Using RobustDocumentProcessor for: ${file.originalname}`);
          processingResult = await robustProcessor.processDocument(file.path, file.originalname);
          
          console.log(`📊 Processing result:`, {
            textBlocks: processingResult?.textContent?.length || 0,
            imageBlocks: processingResult?.imageContent?.length || 0,
            confidence: processingResult?.confidence || 0,
            method: processingResult?.processingMethod || 'unknown'
          });
          
          // Extract text content reliably
          if (processingResult?.textContent && processingResult.textContent.length > 0) {
              const textBlocks = processingResult.textContent
              .map((block: any) => block.content?.trim())
              .filter((content: string) => content && content.length > 10); // Minimum 10 chars
              
              extractedContent = textBlocks.join('\n\n');
            console.log(`✅ Extracted ${extractedContent.length} characters of text`);
          }
          
          // Handle case where no text was extracted
          if (!extractedContent || extractedContent.length < 50) {
            console.log(`⚠️ Minimal text extracted (${extractedContent?.length || 0} chars), attempting fallback extraction`);
            
            // Try direct PDF parsing as fallback
            if (file.mimetype === 'application/pdf') {
              try {
                const pdfParse = require('pdf-parse');
                if (file.path && typeof file.path === 'string') {
                  const pdfBuffer = await fs.readFile(file.path);
                  const pdfData = await pdfParse(pdfBuffer);
                  
                  if (pdfData.text && pdfData.text.length > 100) {
                    extractedContent = pdfData.text;
                    console.log(`✅ Fallback PDF extraction: ${extractedContent.length} characters`);
                  }
                }
              } catch (pdfError: any) {
                console.log(`⚠️ Fallback PDF extraction failed: ${(pdfError as Error).message}`);
              }
            }
            
            // If still no text, try OCR on images
            if ((!extractedContent || extractedContent.length < 50) && processingResult?.imageContent?.length > 0) {
              console.log(`📸 Attempting OCR on ${processingResult.imageContent.length} images`);
                try {
                  const ocrResults = await performOCROnImages(processingResult.imageContent);
                if (ocrResults && ocrResults.length > 50) {
                    extractedContent = ocrResults;
                  console.log(`✅ OCR extraction: ${extractedContent.length} characters`);
                }
              } catch (ocrError: any) {
                console.log(`⚠️ OCR failed: ${ocrError.message}`);
              }
            }
          }
          
          // Ensure we have some content
          if (!extractedContent || extractedContent.length < 20) {
            extractedContent = `Document processing completed for ${file.originalname}. Content extraction yielded minimal text.`;
            console.log(`⚠️ Using fallback content message`);
          }
          
          // Store file with extracted content
          const savedFile = await storage.createUploadedFile({
            fileName: file.filename,
            originalName: file.originalname,
            fileType: file.mimetype,
            fileSize: file.size.toString(),
            filePath: file.path,
            extractedContent: extractedContent,
            metadata: {
              processingMethod: processingResult?.processingMethod || 'robust-processor',
              confidence: processingResult?.confidence || 0.5,
              hasImages: processingResult?.totalImageBlocks > 0,
              imageCount: processingResult?.totalImageBlocks || 0,
              textBlocks: processingResult?.totalTextBlocks || 0,
              extractionSummary: processingResult?.extractionSummary || 'Standard processing completed'
            }
          });

          console.log(`✅ File stored: ${file.originalname} (ID: ${savedFile.id})`);
          
          // Save extracted images to database if any were found  
          if (processingResult?.imageContent && processingResult.imageContent.length > 0) {
            console.log(`💾 Saving ${processingResult.imageContent.length} extracted images...`);
            
            for (let index = 0; index < processingResult.imageContent.length; index++) {
              const imageContent = processingResult.imageContent[index];
              try {
                const extractedImage = await storage.createExtractedImage({
                  fileId: savedFile.id,
                  caseStudyId: null, // Will be set when case study is created
                  imageData: imageContent.content,
                  format: 'png',
                  pageNumber: index + 1,
                  analysis: imageContent.visionExtractedText || `Image ${index + 1} from ${file.originalname}`,
                  tags: ['extracted'],
                  category: 'content',
                  isUseful: 'true',
                  businessRelevance: 'medium',
                  metadata: {
                    extractionMethod: imageContent.extractionMethod || 'document-native',
                    source: imageContent.source || file.originalname,
                    confidence: imageContent.confidence || 0.8
                  }
                });
                
                extractedImages.push(extractedImage);
                console.log(`✅ Saved image ${index + 1}/${processingResult.imageContent.length}`);
              } catch (imageError) {
                console.error(`❌ Failed to save image ${index + 1}:`, imageError);
              }
            }
          }
          
          uploadedFiles.push({
            ...savedFile, 
            processingResult,
            extractedImages
          });
          
        } catch (processingError: any) {
          console.error(`❌ Processing failed for ${file.originalname}:`, processingError);
          
          // Create file record even if processing failed
          const savedFile = await storage.createUploadedFile({
            fileName: file.filename,
            originalName: file.originalname,
            fileType: file.mimetype,
            fileSize: file.size.toString(),
            filePath: file.path,
            extractedContent: `Processing failed for ${file.originalname}: ${processingError.message}`,
            metadata: {
              processingMethod: 'failed',
              confidence: 0,
              error: processingError.message
            }
          });
          
          uploadedFiles.push(savedFile);
        }
      }

      const endTime = Date.now();
      console.log(`⚡ Processing completed in ${endTime - startTime}ms for ${uploadedFiles.length} files`);
      
      // Return immediately if no auto-generation is requested
      if (req.query.skipAutoGeneration === 'true') {
        return res.status(201).json({ 
          files: uploadedFiles.map(({processingResult, extractedImages, ...file}) => file)
        });
      }
      
        // AI Enhancement endpoint for slides
  app.post("/api/slides/enhance", async (req, res) => {
    try {
      const { slides, caseStudyId, enhancementType } = req.body;
      
      if (!process.env.OPENAI_API_KEY) {
        return res.status(400).json({ error: "OpenAI API key not configured" });
      }

      const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
      
      // Get case study content for context
      const caseStudy = await storage.getCaseStudy(caseStudyId);
      if (!caseStudy) {
        return res.status(404).json({ error: "Case study not found" });
      }

      const content = caseStudy.content as any;
      const sections = content?.sections || [];
      
      // Create enhancement prompt based on type
      let enhancementPrompt = "";
      switch (enhancementType) {
        case 'content':
          enhancementPrompt = `Enhance the slide content to be more engaging and professional. Make it more concise, impactful, and presentation-ready.`;
          break;
        case 'layout':
          enhancementPrompt = `Suggest better layouts and visual organization for these slides. Consider the content type and flow.`;
          break;
        case 'design':
          enhancementPrompt = `Improve the visual design and styling of these slides. Suggest better themes, colors, and typography.`;
          break;
        default:
          enhancementPrompt = `Enhance these slides to be more professional, engaging, and presentation-ready.`;
      }

      const prompt = `You are a professional presentation expert. ${enhancementPrompt}

IMPORTANT: Avoid bullet points unless absolutely necessary. Use paragraphs and flowing text instead.

Case Study Context:
Title: ${caseStudy.title}
Sections: ${sections.map((s: any) => `${s.title}: ${s.content?.substring(0, 200)}...`).join('\n')}

Current Slides:
${slides.map((slide: any, index: number) => `
Slide ${index + 1}: ${slide.title}
Layout: ${slide.layout}
Content: ${slide.content?.join(', ')}
Theme: ${slide.theme}
`).join('\n')}

Enhance the slides by:
1. Improving content clarity and impact - use paragraphs, not bullet points
2. Suggesting better layouts for each slide
3. Recommending professional themes and styling
4. Adding engaging visual elements where appropriate
5. Ensuring images are full-height and properly integrated

Respond with JSON:
{
  "enhancedSlides": [
    {
      "id": "slide_id",
      "title": "Enhanced title",
      "content": ["paragraph 1", "paragraph 2"],
      "layout": "suggested_layout",
      "theme": "suggested_theme",
      "suggestions": ["suggestion 1", "suggestion 2"]
    }
  ]
}`;

      const response = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: [
          {
            role: "system",
            content: "You are a professional presentation designer and content strategist. Provide specific, actionable enhancements for slides."
          },
          {
            role: "user",
            content: prompt
          }
        ],
        response_format: { type: "json_object" },
        max_tokens: 2000,
        temperature: 0.7
      });

      const result = JSON.parse(response.choices[0].message.content || '{"enhancedSlides": []}');
      
      res.json(result);
    } catch (error) {
      console.error("AI slide enhancement error:", error);
      res.status(500).json({ error: "Failed to enhance slides" });
    }
  });

  // Create case study with raw content blocks for immediate editing
  const firstFile = uploadedFiles[0];
  const quickTitle = firstFile?.originalName?.replace(/\.[^/.]+$/, "") || `Case Study - ${new Date().toLocaleDateString()}`;
      
      console.log(`🚀 Creating case study: "${quickTitle}"`);
      
      // Create blocks from extracted content for raw editor
      const allBlocks = [];
      
      // Add text blocks from extracted content
      const textBlocks: any[] = [];
      if (firstFile?.extractedContent) {
        const paragraphs = firstFile.extractedContent
        .split(/\n\s*\n/)
        .map((p: any) => p.trim())
          .filter((p: any) => p.length > 20) // Minimum 20 chars per paragraph
          .filter((p: any) => !isUnwantedContent(p)); // Filter out unwanted content
      
      paragraphs.forEach((paragraph: any, index: any) => {
          textBlocks.push({
          id: `text-${Date.now()}-${index}`,
          type: 'text',
          content: paragraph,
          styles: { fontSize: '16px', textAlign: 'left' }
        });
      });
      }
      
      // Add image blocks from extracted images
      const imageBlocks: any[] = [];
      const allExtractedImages = uploadedFiles.flatMap(file => file.extractedImages || []);
      
      allExtractedImages.forEach((image, index) => {
        console.log(`🖼️ Adding image block ${index + 1}`);
        imageBlocks.push({
          id: `image-${Date.now()}-${index}`,
          type: 'image',
          content: image.imageData,
          styles: { maxWidth: '100%', height: 'auto' },
          metadata: {
            source: image.metadata?.source || 'extracted',
            pageNumber: image.pageNumber
          }
        });
      });
      
      // Intelligently combine text and image blocks for better visual flow
      const textBlockCount = textBlocks.length;
      const imageBlockCount = imageBlocks.length;
      
      if (imageBlockCount === 0) {
        // No images, just use text blocks
        allBlocks.push(...textBlocks);
      } else if (textBlockCount === 0) {
        // No text, just use image blocks
        allBlocks.push(...imageBlocks);
      } else {
        // Interleave images between text blocks for better visual flow
        const maxBlocks = Math.max(textBlockCount, imageBlockCount);
        const textInterval = Math.max(1, Math.floor(textBlockCount / imageBlockCount));
        
        let textIndex = 0;
        let imageIndex = 0;
        
        for (let i = 0; i < maxBlocks; i++) {
          // Add text block if available
          if (textIndex < textBlockCount) {
            allBlocks.push(textBlocks[textIndex]);
            textIndex++;
          }
          
          // Add image block if available and it's time for an image
          if (imageIndex < imageBlockCount && 
              (textIndex % textInterval === 0 || textIndex >= textBlockCount)) {
            allBlocks.push(imageBlocks[imageIndex]);
            imageIndex++;
          }
        }
        
        // Add any remaining blocks
        while (textIndex < textBlockCount) {
          allBlocks.push(textBlocks[textIndex]);
          textIndex++;
        }
        
        while (imageIndex < imageBlockCount) {
          allBlocks.push(imageBlocks[imageIndex]);
          imageIndex++;
        }
      }
      
      // Ensure at least one block exists
      if (allBlocks.length === 0) {
        allBlocks.push({
          id: `text-${Date.now()}`,
          type: 'text',
          content: firstFile?.extractedContent || 'No content extracted',
          styles: { fontSize: '16px', textAlign: 'left' }
        });
      }
      
      console.log(`📦 Created ${allBlocks.length} intelligently interleaved blocks (${textBlockCount} text, ${imageBlockCount} images)`);
      
      // Create case study with blocks structure
      const quickCaseStudy = await storage.createCaseStudy({
        title: quickTitle,
        author: "Document Processor",
        company: "Generated from Upload", 
        date: new Date().toISOString(),
        content: {
          blocks: allBlocks,
          metadata: {
            processingMethod: firstFile?.metadata?.processingMethod || 'basic',
            confidence: firstFile?.metadata?.confidence || 0.5,
            totalBlocks: allBlocks.length,
            textBlocks: allBlocks.filter(b => b.type === 'text').length,
            imageBlocks: allBlocks.filter(b => b.type === 'image').length
          }
        }
      });
      
      // Associate files and link extracted images to case study
      for (const file of uploadedFiles) {
        await storage.updateUploadedFile(file.id, { caseStudyId: quickCaseStudy.id });
        
        // Link extracted images to the case study
        if (file.extractedImages) {
          for (const image of file.extractedImages) {
          await storage.updateExtractedImage(image.id, { caseStudyId: quickCaseStudy.id });
          }
        }
      }
      
      console.log(`✅ Case study created - ID: ${quickCaseStudy.id}`);
      
      // Send response with case study ID
      const response = {
        files: uploadedFiles.map(({processingResult, extractedImages, ...file}) => file),
        caseStudy: {
          id: quickCaseStudy.id,
          title: quickCaseStudy.title,
          autoGenerated: true,
          processingMethod: 'robust',
          hasImages: allExtractedImages.length > 0,
          totalBlocks: allBlocks.length
        }
      };
      
      res.status(201).json(response);
      console.log('📤 Sent response with case study ID:', quickCaseStudy.id);
      
    } catch (error) {
      console.error("Upload processing error:", error);
      res.status(500).json({ 
        message: "Failed to process files", 
        error: error instanceof Error ? error.message : String(error)
      });
    }
  });

  // Create case study from uploaded files
  app.post("/api/case-studies/from-upload", async (req, res) => {
    try {
      const { fileIds, caseStudyData } = req.body;
      
      if (!fileIds || !Array.isArray(fileIds) || fileIds.length === 0) {
        return res.status(400).json({ message: "File IDs are required" });
      }

      // Get uploaded files
      const files = [];
      for (const fileId of fileIds) {
        try {
          const uploadedFile = await storage.getUploadedFile(parseInt(fileId));
          if (uploadedFile) {
            files.push(uploadedFile);
          }
        } catch (error) {
          console.error(`Error fetching file ${fileId}:`, error);
        }
      }

      if (files.length === 0) {
        return res.status(404).json({ message: "No valid files found" });
      }

      // Re-extract content from the file if needed
      let extractedContent = '';
      try {
        const uploadedFile = files[0]; // Use first file
        
        switch (uploadedFile.fileType) {
          case 'application/pdf':
            try {
              const pdfParse = require('pdf-parse');
              if (uploadedFile.filePath && typeof uploadedFile.filePath === 'string') {
                const pdfBuffer = await fs.readFile(uploadedFile.filePath);
                const pdfData = await pdfParse(pdfBuffer);
                extractedContent = pdfData.text;
                console.log(`✅ PDF reprocessing successful: ${extractedContent.length} characters`);
              }
            } catch (pdfError: any) {
              console.error('PDF parsing error:', pdfError);
              extractedContent = `[PDF content could not be extracted: ${(pdfError as Error).message}]`;
            }
            break;
            
          case 'text/plain':
            if (uploadedFile.filePath && typeof uploadedFile.filePath === 'string') {
              extractedContent = await fs.readFile(uploadedFile.filePath, 'utf-8');
            }
            break;
            
          case 'application/vnd.openxmlformats-officedocument.wordprocessingml.document':
            try {
              const mammoth = require('mammoth');
              if (uploadedFile.filePath && typeof uploadedFile.filePath === 'string') {
                const docBuffer = await fs.readFile(uploadedFile.filePath);
                const docxResult = await mammoth.extractRawText({ path: uploadedFile.filePath });
                extractedContent = docxResult.value;
                console.log(`✅ DOCX reprocessing successful: ${extractedContent.length} characters`);
              }
            } catch (docError: any) {
              console.error('DOCX parsing error:', docError);
              extractedContent = `[DOCX content could not be extracted: ${(docError as Error).message}]`;
            }
            break;
            
          default:
            // Use existing extracted content
            extractedContent = uploadedFile.extractedContent || '';
        }
      } catch (error) {
        console.error('Error re-extracting content:', error);
        extractedContent = files[0].extractedContent || '';
      }

      // Create case study with extracted content
      const title = caseStudyData?.title || files[0].originalName.replace(/\.[^/.]+$/, "") || "Generated Case Study";

      const caseStudy = await storage.createCaseStudy({
        title,
        author: caseStudyData?.author || "System Generated",
        company: caseStudyData?.company || "Document Analysis",
        date: new Date().toISOString(),
        content: {
          sections: [
            {
              id: "challenge",
              type: "challenge",
              title: "Challenge",
              content: extractedContent,
              blocks: [{
                id: "challenge-text-1",
                type: "text",
                content: extractedContent
              }]
            },
            {
              id: "approach",
              type: "approach", 
              title: "Approach",
              content: "",
              blocks: [{
                id: "approach-text-1",
                type: "text",
                content: ""
              }]
            },
            {
              id: "solution",
              type: "solution",
              title: "Solution", 
              content: "",
              blocks: [{
                id: "solution-text-1",
                type: "text",
                content: ""
              }]
            },
            {
              id: "results",
              type: "results",
              title: "Results & Impact",
              content: "",
              blocks: [{
                id: "results-text-1",
                type: "text",
                content: ""
              }]
            },
            {
              id: "learnings",
              type: "learnings",
              title: "Key Learnings",
              content: "",
              blocks: [{
                id: "learnings-text-1",
                type: "text",
                content: ""
              }]
            }
          ]
        },
        tags: caseStudyData?.tags || ["generated"],
        category: caseStudyData?.category || "Document Analysis"
      });

      // Associate files with the new case study
      for (const file of files) {
        await storage.updateUploadedFile(file.id, { caseStudyId: caseStudy.id });
      }

      console.log(`✅ Case study created from files: ${title} (ID: ${caseStudy.id})`);
      res.status(201).json(caseStudy);
    } catch (error) {
      console.error("Error creating case study from upload:", error);
      res.status(500).json({ 
        message: "Failed to create case study from files", 
        error: error instanceof Error ? error.message : String(error) 
      });
    }
  });

  // Get extracted images for a case study
  app.get("/api/case-studies/:id/extracted-images", async (req, res) => {
    try {
      const caseStudyId = parseInt(req.params.id);
      
      if (isNaN(caseStudyId)) {
        return res.status(400).json({ message: "Invalid case study ID" });
      }
      
      const images = await storage.getExtractedImagesByCaseStudy(caseStudyId);
      
      // Add caching headers for images
      res.set({
        'Cache-Control': 'public, max-age=3600', // 1 hour cache for images
        'ETag': `images-${caseStudyId}-${images.length}`,
        'Vary': 'Accept, Accept-Encoding'
      });
      
      res.json(images || []);
    } catch (error) {
      console.error('Error fetching extracted images:', error);
      res.status(500).json({ message: "Failed to fetch extracted images" });
    }
  });

  // Get extracted images for an uploaded file
  app.get("/api/uploads/:id/extracted-images", async (req, res) => {
    try {
      const fileId = parseInt(req.params.id);
      
      if (isNaN(fileId)) {
        return res.status(400).json({ message: "Invalid file ID" });
      }
      
      const images = await storage.getExtractedImagesByFile(fileId);
      console.log(`📋 Found ${images.length} extracted images for file ${fileId}`);
      res.json(images || []);
    } catch (error) {
      console.error('Error fetching extracted images for file:', error);
      res.status(500).json({ message: "Failed to fetch extracted images" });
    }
  });

  // Get all available images from all case studies
  app.get("/api/extracted-images/all", async (req, res) => {
    try {
      const images = await db
        .select({
          id: extractedImages.id,
          imageData: extractedImages.imageData,
          analysis: extractedImages.analysis,
          tags: extractedImages.tags,
          category: extractedImages.category,
          businessRelevance: extractedImages.businessRelevance,
          caseStudyId: extractedImages.caseStudyId,
          pageNumber: extractedImages.pageNumber,
          caseStudyTitle: caseStudies.title
        })
        .from(extractedImages)
        .leftJoin(caseStudies, eq(extractedImages.caseStudyId, caseStudies.id))
        .where(eq(extractedImages.isUseful, 'true'))
        .orderBy(extractedImages.caseStudyId, extractedImages.pageNumber);

      console.log(`🖼️ Found ${images.length} total extracted images from all case studies`);
      res.json(images);
    } catch (error) {
      console.error('Error fetching all extracted images:', error);
      res.status(500).json({ message: "Failed to fetch all extracted images" });
    }
  });

  // Generate content for a single section
  app.post("/api/case-studies/:id/generate-section-content", async (req, res) => {
    const caseStudyId = req.params.id;
    const { sectionId } = req.body;
    if (!caseStudyId || !sectionId) {
      return res.status(400).json({ error: 'Missing caseStudyId or sectionId' });
    }
    try {
      const caseStudyArr = await db.select().from(caseStudies).where(eq(caseStudies.id, Number(caseStudyId)));
      const caseStudy = caseStudyArr[0];
      if (!caseStudy) {
        return res.status(404).json({ error: 'Case study not found' });
      }
      const { generateSectionContentAI } = await import('./ai');
      const aiResult = await generateSectionContentAI(caseStudy, sectionId);
      return res.json(aiResult);
    } catch (error) {
      console.error('Error generating section content:', error);
      return res.status(500).json({ error: 'Failed to generate section content' });
    }
  });

  // Generate structured content for a case study
  app.post("/api/case-studies/:id/generate-structured", async (req, res) => {
    let lockKey = '';
    try {
      const caseStudyId = parseInt(req.params.id);
      
      if (isNaN(caseStudyId)) {
        return res.status(400).json({ message: "Invalid case study ID" });
      }

      // Simple lock mechanism to prevent multiple simultaneous generations
      lockKey = `generating-structured-${caseStudyId}`;
      if ((global as any)[lockKey]) {
        return res.status(429).json({ 
          message: "Structured content generation already in progress for this case study. Please wait." 
        });
      }
      
      (global as any)[lockKey] = true;

      // Get the case study and its raw content
      const caseStudy = await storage.getCaseStudy(caseStudyId);
      if (!caseStudy) {
        return res.status(404).json({ message: "Case study not found" });
      }

      console.log(`🏗️ Generating structured content for case study ${caseStudyId}: "${caseStudy.title}"`);

        // Extract raw content from the case study blocks
        let rawContent: any[] = [];
        
        if (caseStudy.content && typeof caseStudy.content === 'object') {
          if ((caseStudy.content as any).blocks && Array.isArray((caseStudy.content as any).blocks)) {
            // Handle blocks format (from raw editor)
            ((caseStudy.content as any).blocks as any[]).forEach((block: any) => {
              rawContent.push({
                type: block.type || 'text',
                content: block.content || '',
                source: block.metadata?.source || 'raw-editor',
                visionExtractedText: block.metadata?.visionExtractedText
              });
            });
          } else if ((caseStudy.content as any).sections && Array.isArray((caseStudy.content as any).sections)) {
            // Handle sections format (from structured editor)
            ((caseStudy.content as any).sections as any[]).forEach((section: any) => {
              if (section.content) {
                try {
                  // Try to parse as JSON blocks
                  const blocks = JSON.parse(section.content);
                  if (Array.isArray(blocks)) {
                    rawContent.push(...blocks.map(block => ({
                      type: block.type || 'text',
                      content: block.content || '',
                      source: block.source || section.title,
                      visionExtractedText: block.visionExtractedText
                    })));
                  }
                } catch {
                  // Fallback: treat as plain text
                  rawContent.push({
                    type: 'text',
                    content: section.content,
                    source: section.title || 'Unknown',
                    visionExtractedText: undefined
                  });
                }
              }
            });
          }
        }

        // If no content from case study, try uploaded files
        if (rawContent.length === 0) {
          console.log(`📄 No content in case study, checking uploaded files...`);
          try {
            const files = await storage.getUploadedFilesByCaseStudy(caseStudyId);
            if (files.length > 0 && files[0].extractedContent) {
              // Create text blocks from extracted content
              const paragraphs = files[0].extractedContent
                .split(/\n\s*\n/)
                .map((p: any) => p.trim())
                .filter((p: any) => p.length > 20);
              
              rawContent = paragraphs.map((paragraph: any, index: any) => ({
                type: 'text',
                content: paragraph,
                source: `Uploaded file: ${files[0].originalName}`,
                visionExtractedText: undefined
              })).filter(item => !isUnwantedContent(item.content)); // Filter out unwanted content
              
              console.log(`📄 Created ${rawContent.length} text blocks from uploaded file`);
            }
          } catch (fileError: any) {
            console.log(`⚠️ Could not get uploaded files:`, (fileError as Error).message);
          }
        }

        console.log(`📊 Extracted ${rawContent.length} content blocks for structured generation:`, {
        textBlocks: rawContent.filter(b => b.type === 'text').length,
        imageBlocks: rawContent.filter(b => b.type === 'image').length,
        totalContent: rawContent.reduce((sum: any, b: any) => sum + (b.content?.length || 0), 0)
      });

        // Check content size before AI generation
        const contentSizeMB = Buffer.byteLength(JSON.stringify(rawContent), 'utf8') / (1024 * 1024);
        console.log(`📏 Content size for AI generation: ${contentSizeMB.toFixed(2)}MB`);
        
        // If content is too large, create a lightweight version for AI
        if (contentSizeMB > 5) { // Reduced from 10MB to 5MB
          console.log(`⚠️ Content too large for AI (${contentSizeMB.toFixed(2)}MB), creating lightweight version`);
          
          // Keep only text content and limit image data
          const lightweightContent = rawContent
            .filter(item => item.type === 'text' || (item.type === 'image' && item.content?.length < 25000)) // Reduced from 50KB to 25KB
            .map(item => ({
              ...item,
              content: item.type === 'image' ? item.content.substring(0, 25000) : item.content // Truncate large images
            }))
            .slice(0, 25); // Reduced from 50 to 25 items
          
          console.log(`📦 Created lightweight content: ${lightweightContent.length} items`);
          rawContent = lightweightContent;
        }

      // Generate structured content
      const generator = new StructuredContentGenerator(storage);
      const sections = await generator.generateStructuredContent(rawContent, caseStudy.title, caseStudyId);

        console.log(`✅ Generated ${sections.length} structured sections`);

        // Check final content size before saving
      const sectionsJson = JSON.stringify({ sections });
        const finalSizeMB = Buffer.byteLength(sectionsJson, 'utf8') / (1024 * 1024);
      
        console.log(`📏 Final structured content size: ${finalSizeMB.toFixed(2)}MB`);
      
        if (finalSizeMB > 25) { // Reduced from 50MB to 25MB
          console.warn(`⚠️ Final content too large (${finalSizeMB.toFixed(2)}MB), creating lightweight version for database`);
        
          // Create lightweight sections without embedded image data for database storage
        const lightweightSections = sections.map(section => ({
          ...section,
          images: section.images.map(img => ({
            id: img.id,
              content: '', // Remove base64 data for database
            source: img.source,
              visionExtractedText: img.visionExtractedText?.substring(0, 200) || '' // Reduced from 500 to 200
          }))
        }));
        
          // Save lightweight version to database
        await storage.updateCaseStudy(caseStudyId, {
          content: { sections: lightweightSections }
        });
        
          console.log(`💾 Saved lightweight structured content to database (${lightweightSections.length} sections)`);
        
        // Return full sections to frontend (with images) for immediate use
        res.json({ sections });
      } else {
        // Save full content if within limits
        await storage.updateCaseStudy(caseStudyId, {
          content: { sections },
        });
        
        console.log(`💾 Saved full structured content to database:`, sections.map(s => ({ 
          id: s.id, 
          title: s.title, 
          contentLength: s.content.length,
          imageCount: s.images?.length || 0
        })));
        
        res.json({ sections });
      }
    } catch (error) {
      console.error('Error generating structured content:', error);
      res.status(500).json({ 
        message: "Failed to generate structured content", 
        error: error instanceof Error ? error.message : String(error) 
      });
    } finally {
      if (lockKey) {
        delete (global as any)[lockKey];
      }
    }
  });

  // Convert raw content to structured blocks format
  app.post("/api/case-studies/:id/convert-to-blocks", async (req, res) => {
    try {
      const caseStudyId = parseInt(req.params.id);
      
      if (isNaN(caseStudyId)) {
        return res.status(400).json({ message: "Invalid case study ID" });
      }

      // Get the case study
      const caseStudy = await storage.getCaseStudy(caseStudyId);
      if (!caseStudy) {
        return res.status(404).json({ message: "Case study not found" });
      }

      console.log(`🔄 Converting raw content to structured blocks for case study ${caseStudyId}`);

      // Extract raw content
      let rawContent: any[] = [];
      
      if (caseStudy.content && typeof caseStudy.content === 'object') {
        if ((caseStudy.content as any).blocks && Array.isArray((caseStudy.content as any).blocks)) {
          // Handle blocks format (from raw editor)
          ((caseStudy.content as any).blocks as any[]).forEach((block: any) => {
            rawContent.push({
              type: block.type || 'text',
              content: block.content || '',
              source: block.metadata?.source || 'raw-editor',
              visionExtractedText: block.metadata?.visionExtractedText
            });
          });
        } else if ((caseStudy.content as any).sections && Array.isArray((caseStudy.content as any).sections)) {
          // Handle sections format (from structured editor)
          ((caseStudy.content as any).sections as any[]).forEach((section: any) => {
            if (section.content) {
              try {
                // Try to parse as JSON blocks
                const blocks = JSON.parse(section.content);
                if (Array.isArray(blocks)) {
                  rawContent.push(...blocks.map(block => ({
                    type: block.type || 'text',
                    content: block.content || '',
                    source: block.source || section.title,
                    visionExtractedText: block.visionExtractedText
                  })));
                }
              } catch {
                // Fallback: treat as plain text
                rawContent.push({
                  type: 'text',
                  content: section.content,
                  source: section.title || 'Unknown',
                  visionExtractedText: undefined
                });
              }
            }
          });
        }
      }

      // If no content from case study, try uploaded files
      if (rawContent.length === 0) {
        console.log(`📄 No content in case study, checking uploaded files...`);
        try {
          const files = await storage.getUploadedFilesByCaseStudy(caseStudyId);
          if (files.length > 0 && files[0].extractedContent) {
            // Create text blocks from extracted content
            const paragraphs = files[0].extractedContent
              .split(/\n\s*\n/)
              .map((p: any) => p.trim())
              .filter((p: any) => p.length > 20);
            
            rawContent = paragraphs.map((paragraph: any, index: any) => ({
              type: 'text',
              content: paragraph,
              source: `Uploaded file: ${files[0].originalName}`,
              visionExtractedText: undefined
            })).filter(item => !isUnwantedContent(item.content));
            
            console.log(`📄 Created ${rawContent.length} text blocks from uploaded file`);
          }
        } catch (fileError: any) {
          console.log(`⚠️ Could not get uploaded files:`, (fileError as Error).message);
        }
      }

      // Convert to structured blocks
      const generator = new StructuredContentGenerator(storage);
      const blocks = await generator.convertToStructuredBlocks(rawContent, caseStudy.title, caseStudyId);

      console.log(`✅ Converted to ${blocks.length} structured blocks`);

      // Save the structured blocks to the case study
      await storage.updateCaseStudy(caseStudyId, {
        content: { 
          sections: [{
            id: 'main-content',
            title: 'Main Content',
            content: JSON.stringify(blocks),
            images: [],
            isUserEditable: true,
            isGenerated: true
          }],
          hasStructuredContent: true,
          lastStructuredUpdate: new Date().toISOString()
        }
      });

      res.json({ 
        success: true, 
        blocks,
        message: `Successfully converted ${blocks.length} content blocks` 
      });

    } catch (error) {
      console.error('Error converting to structured blocks:', error);
      res.status(500).json({ 
        message: "Failed to convert content to structured blocks", 
        error: error instanceof Error ? error.message : String(error) 
      });
    }
  });

  // Update a structured section's content
  app.patch("/api/case-studies/:id/structured-sections/:sectionId", async (req, res) => {
    try {
      const caseStudyId = parseInt(req.params.id);
      const { sectionId } = req.params;
      const { content } = req.body;
      
      if (isNaN(caseStudyId)) {
        return res.status(400).json({ message: "Invalid case study ID" });
      }

      console.log(`📝 Updating structured section ${sectionId} for case study ${caseStudyId}`);

      // Get the current case study to update its content
      const currentCaseStudy = await storage.getCaseStudy(caseStudyId);
      if (!currentCaseStudy) {
        return res.status(404).json({ message: "Case study not found" });
      }

      // Update the specific section in the case study content
      let updatedContent = currentCaseStudy.content;
      
      if (typeof updatedContent === 'object' && updatedContent && 'sections' in updatedContent) {
        // Find and update the specific section
        const sections = Array.isArray((updatedContent as any).sections) ? (updatedContent as any).sections : [];
        const sectionIndex = sections.findIndex((s: any) => s.id === sectionId);
        
        if (sectionIndex >= 0) {
          sections[sectionIndex] = {
            ...sections[sectionIndex],
            content: content
          };
          updatedContent = { ...updatedContent, sections };
        } else {
          // Add new section if not found
          sections.push({
            id: sectionId,
            title: sectionId.charAt(0).toUpperCase() + sectionId.slice(1),
            content: content,
            type: sectionId
          });
          updatedContent = { ...updatedContent, sections };
        }
      } else {
        // Create new structured content format
        updatedContent = {
          sections: [{
            id: sectionId,
            title: sectionId.charAt(0).toUpperCase() + sectionId.slice(1),
            content: content,
            type: sectionId
          }]
        };
      }

      // Save the updated case study
      await storage.updateCaseStudy(caseStudyId, {
        content: updatedContent as any
      });

      console.log(`✅ Successfully updated section ${sectionId} for case study ${caseStudyId}`);
      res.json({ message: "Section updated successfully" });
    } catch (error) {
      console.error('Error updating structured section:', error);
      res.status(500).json({ 
        message: "Failed to update section", 
        error: error instanceof Error ? error.message : String(error) 
      });
    }
  });

  // Generate LinkedIn post for case study
  app.post('/api/case-studies/:id/generate-linkedin', async (req, res) => {
    try {
      const caseStudyId = parseInt(req.params.id);
      
      if (isNaN(caseStudyId)) {
        return res.status(400).json({ message: "Invalid case study ID" });
      }

      console.log(`📱 Generating LinkedIn post for case study ${caseStudyId}`);

      // Fetch the case study
      const caseStudy = await storage.getCaseStudy(caseStudyId);
      if (!caseStudy) {
        return res.status(404).json({ message: "Case study not found" });
      }

      // Extract content from structured sections
      const content = caseStudy.content as any;
      const sections = content?.sections || [];
      
      // Find key sections
      const challengeSection = sections.find((s: any) => s.id === 'challenge');
      const approachSection = sections.find((s: any) => s.id === 'approach');
      const solutionSection = sections.find((s: any) => s.id === 'solution');
      const resultsSection = sections.find((s: any) => s.id === 'results');

      // Extract text from blocks helper function
      const extractTextFromBlocks = (section: any, maxLength: number = 120) => {
        if (!section) return '';
        
        let text = '';
        if (section.blocks && Array.isArray(section.blocks)) {
          text = section.blocks
            .filter((block: any) => block.type === 'text' || block.type === 'heading')
            .map((block: any) => block.content)
            .join(' ');
        } else if (section.content) {
          try {
            const blocks = JSON.parse(section.content);
            if (Array.isArray(blocks)) {
              text = blocks
                .filter((block: any) => block.type === 'text' || block.type === 'heading')
                .map((block: any) => block.content)
                .join(' ');
            } else {
              text = section.content;
            }
          } catch {
            text = section.content;
          }
        }
        
        return text.length > maxLength ? text.slice(0, maxLength) + '...' : text;
      };

      const challengeText = extractTextFromBlocks(challengeSection, 100);
      const approachText = extractTextFromBlocks(approachSection, 120);
      const solutionText = extractTextFromBlocks(solutionSection, 100);
      const resultsText = extractTextFromBlocks(resultsSection, 100);

      // Generate professional LinkedIn post
      const linkedinPost = `🚀 Just wrapped up an incredible project: ${caseStudy.title}

🎯 THE CHALLENGE
${challengeText}${challengeText.length >= 100 ? '...' : ''}

💡 OUR APPROACH  
${approachText}${approachText.length >= 120 ? '...' : ''}

🔧 THE SOLUTION
${solutionText}${solutionText.length >= 100 ? '...' : ''}

📈 THE RESULTS
${resultsText}${resultsText.length >= 100 ? '...' : ''}

This project showcased the power of strategic thinking and execution. Proud of what we accomplished! 💪

What challenges are you tackling in your organization? Would love to hear your thoughts! 👇

#CaseStudy #BusinessSolution #Innovation #Strategy #Results`;

      console.log(`✅ Generated LinkedIn post for case study ${caseStudyId}`);
      res.json({ 
        success: true,
        post: linkedinPost
      });

    } catch (error) {
      console.error('Error generating LinkedIn post:', error);
      res.status(500).json({ 
        message: "Failed to generate LinkedIn post", 
        error: error instanceof Error ? error.message : String(error) 
      });
    }
  });

  // Generate slides for case study
  app.post('/api/case-studies/:id/generate-slides', async (req, res) => {
    try {
      const caseStudyId = parseInt(req.params.id);
      const { useAdvanced } = req.body;
      
      if (isNaN(caseStudyId)) {
        return res.status(400).json({ message: "Invalid case study ID" });
      }

      console.log(`🎯 Generating ${useAdvanced ? 'advanced' : 'basic'} slides for case study ${caseStudyId}`);

      // Fetch the case study
      const caseStudy = await storage.getCaseStudy(caseStudyId);
      if (!caseStudy) {
        return res.status(404).json({ message: "Case study not found" });
      }

      // Fetch extracted images for the case study
      const extractedImages = await storage.getExtractedImagesByCaseStudy(caseStudyId);

      if (useAdvanced) {
        // Use AdvancedSlideGenerator for AI-powered slide generation
        const { AdvancedSlideGenerator } = await import('./advanced-slide-generator');
        const generator = new AdvancedSlideGenerator();
        const result = await generator.generateAdvancedSlidesDeck(caseStudy, extractedImages || []);
        const slides = result.slides;
        
        console.log(`✅ Generated ${slides.length} advanced slides for case study ${caseStudyId}`);
        
        res.json({ 
          slides, 
          slideCount: slides.length,
          hasImages: extractedImages && extractedImages.length > 0
        });
      } else {
        // Use basic AI slide generation
        const { generateSlideContent } = await import('./ai');
        
        // Extract content for slide generation
        let contentText = '';
        if (caseStudy.content) {
          if (typeof caseStudy.content === 'object') {
            if ('sections' in caseStudy.content && Array.isArray(caseStudy.content.sections)) {
              contentText = caseStudy.content.sections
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
              contentText = JSON.stringify(caseStudy.content);
            }
          } else {
            contentText = String(caseStudy.content);
          }
        }

        const slideResult = await generateSlideContent(contentText, caseStudy.title);
        
        // Format slides for the editor
        const formattedSlides = slideResult.slides.map((slide: any, index: number) => ({
          id: `slide-${index + 1}`,
          title: slide.title,
          content: slide.bulletPoints || [slide.content],
          layout: 'content',
          theme: 'modern',
          animation: 'fade',
          speakerNotes: `Key points: ${slide.bulletPoints?.join(', ') || slide.content}`
        }));

        console.log(`✅ Generated ${formattedSlides.length} basic slides for case study ${caseStudyId}`);
        
        res.json({ 
          slides: formattedSlides, 
          slideCount: formattedSlides.length,
          hasImages: extractedImages && extractedImages.length > 0
        });
      }
    } catch (error) {
      console.error('Error generating slides:', error);
      res.status(500).json({ 
        message: "Failed to generate slides", 
        error: error instanceof Error ? error.message : String(error) 
      });
    }
  });

  // Generate AI summary for case study
  app.post('/api/case-studies/:id/generate-summary', async (req, res) => {
    try {
      const caseStudyId = parseInt(req.params.id);
      
      if (isNaN(caseStudyId)) {
        return res.status(400).json({ message: "Invalid case study ID" });
      }

      // Fetch the case study
      const caseStudy = await storage.getCaseStudy(caseStudyId);
      if (!caseStudy) {
        return res.status(404).json({ message: "Case study not found" });
      }

      // Extract content for AI summary
      let contentText = '';
      if (caseStudy.content) {
        if (typeof caseStudy.content === 'object') {
          // Handle structured content with sections
          if ('sections' in caseStudy.content && Array.isArray(caseStudy.content.sections)) {
            contentText = caseStudy.content.sections
              .map((section: any) => {
                if (typeof section.content === 'string') {
                  // Try to extract text from JSON blocks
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
          } else if ('blocks' in caseStudy.content && Array.isArray(caseStudy.content.blocks)) {
            // Handle block-based content
            contentText = caseStudy.content.blocks
              .filter((block: any) => block.type === 'text')
              .map((block: any) => block.content)
              .join('\n\n');
          } else {
            contentText = JSON.stringify(caseStudy.content);
          }
        } else {
          contentText = String(caseStudy.content);
        }
      }

      // Import AI function and generate summary
      const { generateAISummary } = await import('./ai');
      const summary = await generateAISummary({
        title: caseStudy.title,
        company: caseStudy.company || caseStudy.author || 'Unknown Company',
        content: contentText
      });

      console.log(`✅ Generated AI summary for case study ${caseStudyId}: ${summary.length} characters`);
      res.json({ summary });
    } catch (error) {
      console.error('Error generating AI summary:', error);
      res.status(500).json({ 
        message: "Failed to generate AI summary", 
        error: error instanceof Error ? error.message : String(error) 
      });
    }
  });

  // Generate preview/description for case study
  app.post('/api/case-studies/:id/generate-preview', async (req, res) => {
    try {
      const caseStudyId = parseInt(req.params.id);
      
      if (isNaN(caseStudyId)) {
        return res.status(400).json({ message: "Invalid case study ID" });
      }

      const caseStudy = await storage.getCaseStudy(caseStudyId);
      if (!caseStudy) {
        return res.status(404).json({ message: "Case study not found" });
      }

      // Extract content for preview generation (first few sections only)
      let contentText = '';
      if (caseStudy.content && typeof caseStudy.content === 'object') {
        if ('sections' in caseStudy.content && Array.isArray(caseStudy.content.sections)) {
          // Use first 2-3 sections for preview
          const sectionsToUse = caseStudy.content.sections.slice(0, 3);
          contentText = sectionsToUse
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
            .join(' ');
        }
      }

      // If no content from sections, try uploaded files
      if (!contentText.trim()) {
        try {
          const files = await storage.getUploadedFilesByCaseStudy(caseStudyId);
          if (files.length > 0 && files[0].extractedContent) {
            contentText = files[0].extractedContent.slice(0, 800);
          }
        } catch (error) {
          console.warn('Could not fetch uploaded files for preview:', error);
        }
      }

      // Import AI function and generate preview
      const { generateAIPreview } = await import('./ai');
      const preview = await generateAIPreview({
        title: caseStudy.title,
        company: caseStudy.company || caseStudy.author || 'Unknown Company',
        content: contentText
      });

      // Update the case study with the generated preview
      await storage.updateCaseStudy(caseStudyId, { preview });

      console.log(`✅ Generated preview for case study ${caseStudyId}: ${preview.length} characters`);
      res.json({ preview });
    } catch (error) {
      console.error('Error generating preview:', error);
      res.status(500).json({ 
        message: "Failed to generate preview", 
        error: error instanceof Error ? error.message : String(error) 
      });
    }
  });

  // Thumbnail generation endpoints
  app.post('/api/case-studies/:id/generate-thumbnail', async (req, res) => {
    try {
      const caseStudyId = parseInt(req.params.id);
      
      if (isNaN(caseStudyId)) {
        return res.status(400).json({ error: 'Invalid case study ID' });
      }

      console.log(`📡 API: Generating thumbnail for case study ${caseStudyId}`);
      
      // Import thumbnail generator dynamically to avoid circular imports
      const { thumbnailGenerator } = await import('./thumbnail-generator');
      const thumbnail = await thumbnailGenerator.generateCaseStudyThumbnail(caseStudyId);
      
      if (thumbnail) {
        console.log('🖼️ Thumbnail generated successfully:', {
          length: thumbnail.length,
          type: thumbnail.startsWith('data:image/') ? 'base64_with_header' : 'unknown',
          preview: thumbnail.substring(0, 100) + '...'
        });
        
        // Store thumbnail in database
        try {
          await db.update(caseStudies)
            .set({ thumbnail })
            .where(eq(caseStudies.id, caseStudyId));
          console.log('✅ Thumbnail stored in database via API route');
        } catch (dbError) {
          console.error('❌ Failed to store thumbnail in database via API route:', dbError);
        }
        
        res.json({ thumbnail });
      } else {
        console.log('❌ No thumbnail generated');
        res.status(500).json({ error: 'Failed to generate thumbnail' });
      }
    } catch (error) {
      console.error('Error in thumbnail generation API:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  });

  // Clear thumbnail cache endpoint
  app.delete('/api/thumbnails/cache', async (req, res) => {
    try {
      const { caseStudyId } = req.query;
      const { thumbnailGenerator } = await import('./thumbnail-generator');
      
      if (caseStudyId) {
        const id = parseInt(caseStudyId as string);
        if (isNaN(id)) {
          return res.status(400).json({ error: 'Invalid case study ID' });
        }
        thumbnailGenerator.clearCache(id);
        res.json({ message: `Cleared thumbnail cache for case study ${id}` });
      } else {
        thumbnailGenerator.clearCache();
        res.json({ message: 'Cleared all thumbnail cache' });
      }
    } catch (error) {
      console.error('Error clearing thumbnail cache:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  });

  // Get thumbnail cache stats
  app.get('/api/thumbnails/cache/stats', async (req, res) => {
    try {
      const { thumbnailGenerator } = await import('./thumbnail-generator');
      const stats = thumbnailGenerator.getCacheStats();
      res.json(stats);
    } catch (error) {
      console.error('Error getting thumbnail cache stats:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  });

  // Register AI content routes
  const aiContentRoutes = await import('./ai-content-routes');
  app.use('/api/ai', aiContentRoutes.default);

  // Register structured content routes
  const { registerStructuredContentRoutes } = await import('./routes/structured-content');
  registerStructuredContentRoutes(app);

  // Save slides for case study
  app.put('/api/case-studies/:id/slides', async (req, res) => {
    try {
      const caseStudyId = parseInt(req.params.id);
      
      if (isNaN(caseStudyId)) {
        return res.status(400).json({ message: "Invalid case study ID" });
      }

      const { slides, lastModified, slideCount } = req.body;

      if (!slides || !Array.isArray(slides)) {
        return res.status(400).json({ message: "Invalid slides data" });
      }

      // Fetch the current case study
      const caseStudy = await storage.getCaseStudy(caseStudyId);
      if (!caseStudy) {
        return res.status(404).json({ message: "Case study not found" });
      }

      // Update the case study content to include slides
      const updatedContent = {
        ...(caseStudy.content as any),
        slides: slides,
        slideCount: slideCount || slides.length,
        slidesLastModified: lastModified || new Date().toISOString()
      };

      // Update the case study
      await storage.updateCaseStudy(caseStudyId, { 
        content: updatedContent
      });

      console.log(`✅ Saved ${slides.length} slides for case study ${caseStudyId}`);
      res.json({ 
        message: "Slides saved successfully",
        slideCount: slides.length,
        lastModified: lastModified || new Date().toISOString()
      });
    } catch (error) {
      console.error('Error saving slides:', error);
      res.status(500).json({ 
        message: "Failed to save slides", 
        error: error instanceof Error ? error.message : String(error) 
      });
    }
  });

  return app as unknown as Server;
}