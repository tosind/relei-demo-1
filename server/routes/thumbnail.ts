import type { Express } from "express";
import { thumbnailGenerator } from "../thumbnail-generator";

export function registerThumbnailRoutes(app: Express) {
  // Generate thumbnail for a specific case study
  app.post('/api/case-studies/:id/generate-thumbnail', async (req, res) => {
    try {
      const caseStudyId = parseInt(req.params.id);
      
      if (isNaN(caseStudyId)) {
        return res.status(400).json({ error: 'Invalid case study ID' });
      }

      console.log(`📡 API: Generating thumbnail for case study ${caseStudyId}`);
      const thumbnail = await thumbnailGenerator.generateCaseStudyThumbnail(caseStudyId);
      
      if (thumbnail) {
        res.json({ thumbnail });
      } else {
        res.status(500).json({ error: 'Failed to generate thumbnail' });
      }
    } catch (error) {
      console.error('Error in thumbnail generation API:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  });

  // Bulk generate thumbnails for all case studies
  app.post('/api/case-studies/generate-all-thumbnails', async (req, res) => {
    try {
      console.log('📡 API: Starting bulk thumbnail generation');
      await thumbnailGenerator.updateAllCaseStudyThumbnails();
      res.json({ message: 'Thumbnail generation completed successfully' });
    } catch (error) {
      console.error('Error in bulk thumbnail generation:', error);
      res.status(500).json({ error: 'Failed to generate thumbnails' });
    }
  });
}