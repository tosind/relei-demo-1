import { Express } from 'express';
import { createServer, Server } from 'http';
import { storage } from './storage';

export async function registerRoutes(app: Express): Promise<Server> {
  try {
    // Basic health check route
    app.get('/api/health', (req, res) => {
      res.json({ status: 'ok', timestamp: new Date().toISOString() });
    });

    // Get all case studies
    app.get('/api/case-studies', async (req, res) => {
      try {
        const caseStudies = await storage.getAllCaseStudies();
        res.json(caseStudies);
      } catch (error) {
        console.error('Error fetching case studies:', error);
        res.status(500).json({ message: 'Failed to fetch case studies' });
      }
    });

    // Get single case study
    app.get('/api/case-studies/:id', async (req, res) => {
      try {
        const id = parseInt(req.params.id);
        const caseStudy = await storage.getCaseStudy(id);
        
        if (!caseStudy) {
          return res.status(404).json({ message: 'Case study not found' });
        }
        
        res.json(caseStudy);
      } catch (error) {
        console.error('Error fetching case study:', error);
        res.status(500).json({ message: 'Failed to fetch case study' });
      }
    });

    // Create HTTP server
    const httpServer = createServer(app);
    return httpServer;
    
  } catch (error) {
    console.error('Error in registerRoutes:', error);
    throw error;
  }
}