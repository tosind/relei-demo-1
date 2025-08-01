import { pgTable, text, serial, timestamp, json, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const caseStudies = pgTable("case_studies", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  author: text("author").notNull(),
  company: text("company").notNull(),
  date: text("date").notNull(),
  content: json("content").notNull(),
  lastModified: timestamp("last_modified").defaultNow().notNull(),
  isArchived: text("is_archived").default("false").notNull(),
  tags: text("tags").array(),
  category: text("category"),
  timelineStages: json("timeline_stages"), // Store timeline progression data
  templateId: text("template_id").default("blue-modern"),
  thumbnail: text("thumbnail"), // Base64 encoded thumbnail image
  preview: text("preview"), // Case-specific description/preview text
});

export const uploadedFiles = pgTable("uploaded_files", {
  id: serial("id").primaryKey(),
  fileName: text("file_name").notNull(),
  originalName: text("original_name").notNull(),
  fileSize: text("file_size").notNull(),
  fileType: text("file_type").notNull(),
  uploadedAt: timestamp("uploaded_at").defaultNow().notNull(),
  filePath: text("file_path"),
  extractedContent: text("extracted_content"),
  metadata: json("metadata"),
  caseStudyId: integer("case_study_id").references(() => caseStudies.id),
});

export const extractedImages = pgTable("extracted_images", {
  id: serial("id").primaryKey(),
  fileId: integer("file_id").references(() => uploadedFiles.id),
  caseStudyId: integer("case_study_id").references(() => caseStudies.id),
  imageData: text("image_data").notNull(), // base64 encoded image
  format: text("format").notNull(),
  pageNumber: integer("page_number"),
  analysis: text("analysis"),
  tags: text("tags").array(), // Human-readable tags for categorization
  category: text("category"), // content, logo, decorative, chart, screenshot, diagram
  isUseful: text("is_useful").default("true"), // true/false for filtering
  businessRelevance: text("business_relevance").default("medium"), // high/medium/low
  extractedAt: timestamp("extracted_at").defaultNow().notNull(),
  metadata: json("metadata"),
});

export const insertCaseStudySchema = createInsertSchema(caseStudies).omit({
  id: true,
  lastModified: true,
});

export const insertUploadedFileSchema = createInsertSchema(uploadedFiles).omit({
  id: true,
  uploadedAt: true,
});

export const insertExtractedImageSchema = createInsertSchema(extractedImages).omit({
  id: true,
  extractedAt: true,
});

export type InsertCaseStudy = z.infer<typeof insertCaseStudySchema>;
export type CaseStudy = typeof caseStudies.$inferSelect;
export type InsertUploadedFile = z.infer<typeof insertUploadedFileSchema>;
export type UploadedFile = typeof uploadedFiles.$inferSelect;
export type InsertExtractedImage = z.infer<typeof insertExtractedImageSchema>;
export type ExtractedImage = typeof extractedImages.$inferSelect;

// Block editor types
export interface ContentBlock {
  id: string;
  type: 'text' | 'heading' | 'list' | 'image' | 'columns';
  content: string;
  styles?: {
    fontSize?: string;
    fontWeight?: string;
    fontStyle?: string;
    textDecoration?: string;
    color?: string;
    textAlign?: 'left' | 'center' | 'right';
    fontFamily?: string;
    listType?: 'bullet' | 'numbered';
    columnCount?: number;
  };
}
