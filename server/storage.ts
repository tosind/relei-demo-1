import { caseStudies, uploadedFiles, extractedImages, type CaseStudy, type InsertCaseStudy, type UploadedFile, type InsertUploadedFile, type ExtractedImage, type InsertExtractedImage } from "@shared/schema";
import { db } from "./db";
import { eq, desc } from "drizzle-orm";

export interface IStorage {
  getCaseStudy(id: number): Promise<CaseStudy | undefined>;
  getAllCaseStudies(): Promise<CaseStudy[]>;
  createCaseStudy(caseStudy: InsertCaseStudy): Promise<CaseStudy>;
  updateCaseStudy(id: number, updates: Partial<InsertCaseStudy>): Promise<CaseStudy | undefined>;
  deleteCaseStudy(id: number): Promise<boolean>;
  archiveCaseStudy(id: number): Promise<CaseStudy | undefined>;
  
  // File upload methods
  createUploadedFile(file: InsertUploadedFile): Promise<UploadedFile>;
  getAllUploadedFiles(): Promise<UploadedFile[]>;
  getUploadedFile(id: number): Promise<UploadedFile | undefined>;
  getUploadedFilesByCaseStudy(caseStudyId: number): Promise<UploadedFile[]>;
  deleteUploadedFile(id: number): Promise<boolean>;
  updateFileAssociation(fileId: number, caseStudyId: number): Promise<boolean>;
  updateUploadedFile(fileId: number, updates: Partial<InsertUploadedFile>): Promise<UploadedFile | undefined>;
  
  // Extracted images methods
  createExtractedImage(image: InsertExtractedImage): Promise<ExtractedImage>;
  getExtractedImagesByFile(fileId: number): Promise<ExtractedImage[]>;
  getExtractedImagesByCaseStudy(caseStudyId: number): Promise<ExtractedImage[]>;
  deleteExtractedImage(id: number): Promise<boolean>;
  
  // Raw query methods for performance
  executeQuery(query: string, params?: any[]): Promise<any>;
  
  // Update extracted image
  updateExtractedImage(id: number, updates: Partial<InsertExtractedImage>): Promise<ExtractedImage | undefined>;
}

export class DatabaseStorage implements IStorage {
  async getCaseStudy(id: number): Promise<CaseStudy | undefined> {
    const [caseStudy] = await db.select().from(caseStudies).where(eq(caseStudies.id, id));
    return caseStudy || undefined;
  }

  async getAllCaseStudies(): Promise<CaseStudy[]> {
    const results = await db.select({
      id: caseStudies.id,
      title: caseStudies.title,
      author: caseStudies.author,
      company: caseStudies.company,
      date: caseStudies.date,
      tags: caseStudies.tags,
      category: caseStudies.category,
      lastModified: caseStudies.lastModified,
      isArchived: caseStudies.isArchived,
      thumbnail: caseStudies.thumbnail,
      // Exclude content field for performance
    }).from(caseStudies).orderBy(desc(caseStudies.lastModified));
    return results as CaseStudy[];
  }

  async createCaseStudy(insertCaseStudy: InsertCaseStudy): Promise<CaseStudy> {
    const [caseStudy] = await db
      .insert(caseStudies)
      .values({
        ...insertCaseStudy,
        isArchived: insertCaseStudy.isArchived || "false"
      })
      .returning();
    return caseStudy;
  }

  async updateCaseStudy(id: number, updates: Partial<InsertCaseStudy>): Promise<CaseStudy | undefined> {
    const [updated] = await db
      .update(caseStudies)
      .set({
        ...updates,
        lastModified: new Date()
      })
      .where(eq(caseStudies.id, id))
      .returning();
    return updated || undefined;
  }

  async deleteCaseStudy(id: number): Promise<boolean> {
    try {
      console.log(`🗑️ Starting deletion process for case study ${id}`);
      
      // Check if case study exists first
      const existingCaseStudy = await this.getCaseStudy(id);
      if (!existingCaseStudy) {
        console.log(`❌ Case study ${id} not found`);
        return false;
      }
      
      // Delete in correct order to handle foreign key constraints
      // 1. Delete extracted images first
      const deletedImages = await db.delete(extractedImages).where(eq(extractedImages.caseStudyId, id));
      console.log(`✅ Deleted ${deletedImages.rowCount || 0} extracted images`);
      
      // 2. Update uploaded files to remove association (don't delete the files themselves)
      const updatedFiles = await db.update(uploadedFiles)
        .set({ caseStudyId: null })
        .where(eq(uploadedFiles.caseStudyId, id));
      console.log(`✅ Updated ${updatedFiles.rowCount || 0} uploaded file associations`);
      
      // 3. Finally delete the case study
      const result = await db.delete(caseStudies).where(eq(caseStudies.id, id));
      const success = (result.rowCount || 0) > 0;
      
      if (success) {
        console.log(`✅ Successfully deleted case study ${id}`);
      } else {
        console.log(`❌ Failed to delete case study ${id} - no rows affected`);
      }
      
      return success;
    } catch (error) {
      console.error(`❌ Error deleting case study ${id}:`, error);
      throw error; // Re-throw the original error instead of wrapping it
    }
  }

  async archiveCaseStudy(id: number): Promise<CaseStudy | undefined> {
    const [archived] = await db
      .update(caseStudies)
      .set({
        isArchived: "true",
        lastModified: new Date()
      })
      .where(eq(caseStudies.id, id))
      .returning();
    return archived || undefined;
  }

  // File upload methods
  async createUploadedFile(insertFile: InsertUploadedFile): Promise<UploadedFile> {
    const [file] = await db
      .insert(uploadedFiles)
      .values(insertFile)
      .returning();
    return file;
  }

  async getAllUploadedFiles(): Promise<UploadedFile[]> {
    try {
      const results = await db.select().from(uploadedFiles).orderBy(uploadedFiles.uploadedAt);
      return results.reverse(); // Most recent first
    } catch (error) {
      console.error('Error fetching uploaded files:', error);
      throw error;
    }
  }

  async getUploadedFile(id: number): Promise<UploadedFile | undefined> {
    const [file] = await db.select().from(uploadedFiles).where(eq(uploadedFiles.id, id));
    return file || undefined;
  }

  async getUploadedFilesByCaseStudy(caseStudyId: number): Promise<UploadedFile[]> {
    const results = await db.select().from(uploadedFiles).where(eq(uploadedFiles.caseStudyId, caseStudyId));
    return results;
  }

  async deleteUploadedFile(id: number): Promise<boolean> {
    const result = await db.delete(uploadedFiles).where(eq(uploadedFiles.id, id));
    return (result.rowCount || 0) > 0;
  }

  async updateFileAssociation(fileId: number, caseStudyId: number): Promise<boolean> {
    const result = await db
      .update(uploadedFiles)
      .set({ caseStudyId })
      .where(eq(uploadedFiles.id, fileId));
    return (result.rowCount || 0) > 0;
  }

  async updateUploadedFile(fileId: number, updates: Partial<InsertUploadedFile>): Promise<UploadedFile | undefined> {
    const [updated] = await db
      .update(uploadedFiles)
      .set(updates)
      .where(eq(uploadedFiles.id, fileId))
      .returning();
    return updated || undefined;
  }

  // Extracted images methods
  async createExtractedImage(insertImage: InsertExtractedImage): Promise<ExtractedImage> {
    const [image] = await db
      .insert(extractedImages)
      .values(insertImage)
      .returning();
    return image;
  }

  async getExtractedImagesByFile(fileId: number): Promise<ExtractedImage[]> {
    return await db.select().from(extractedImages).where(eq(extractedImages.fileId, fileId));
  }

  async getExtractedImagesByCaseStudy(caseStudyId: number): Promise<ExtractedImage[]> {
    return await db.select().from(extractedImages).where(eq(extractedImages.caseStudyId, caseStudyId));
  }

  async deleteExtractedImage(id: number): Promise<boolean> {
    const result = await db.delete(extractedImages).where(eq(extractedImages.id, id));
    return (result.rowCount || 0) > 0;
  }

  async updateExtractedImage(id: number, updates: Partial<InsertExtractedImage>): Promise<ExtractedImage | undefined> {
    const [updated] = await db
      .update(extractedImages)
      .set(updates)
      .where(eq(extractedImages.id, id))
      .returning();
    return updated || undefined;
  }
}

export const storage = new DatabaseStorage();
