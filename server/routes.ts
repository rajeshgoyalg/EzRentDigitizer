import type { Express, Request, Response } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import multer from "multer";
import path from "path";
import { fileURLToPath } from "url";
import { rentAgreementDataSchema } from "@shared/schema";
import { processRentAgreement } from "./lib/ocrParser";
import fs from "fs/promises";
import { convertPdfToThumbnails, getThumbnailPath } from "./lib/pdfImageConverter";
import { existsSync } from "fs";

// Configure multer for memory storage
const upload = multer({ 
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    // Accept PDF and image files
    if (file.mimetype === 'application/pdf' || 
        file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only PDF or image files are allowed'));
    }
  }
});

export async function registerRoutes(app: Express): Promise<Server> {
  // API routes
  
  // Get all rent agreements
  app.get('/api/agreements', async (req: Request, res: Response) => {
    try {
      const agreements = await storage.getAllRentAgreements();
      res.json(agreements);
    } catch (error) {
      console.error('Error fetching agreements:', error);
      res.status(500).json({ error: 'Failed to fetch agreements' });
    }
  });

  // Get recent rent agreements
  app.get('/api/agreements/recent', async (req: Request, res: Response) => {
    try {
      const agreements = await storage.getRecentRentAgreements();
      res.json(agreements);
    } catch (error) {
      console.error('Error fetching recent agreements:', error);
      res.status(500).json({ error: 'Failed to fetch recent agreements' });
    }
  });
  
  // Upload a new rent agreement PDF
  app.post('/api/agreements/upload', upload.fields([
    { name: 'pdfFile', maxCount: 1 },
    { name: 'imageFile', maxCount: 1 }
  ]), async (req: Request, res: Response) => {
    try {
      const files = req.files as { [fieldname: string]: Express.Multer.File[] };
      
      // Check if PDF file was uploaded (required)
      if (!files.pdfFile || !files.pdfFile[0]) {
        return res.status(400).json({ error: 'No PDF file uploaded' });
      }
      
      // Save the PDF file
      const pdfFile = files.pdfFile[0];
      const filePath = await storage.saveUploadedFile(pdfFile);
      
      // Save the image file if provided
      let imagePreviewPath = undefined;
      if (files.imageFile && files.imageFile[0]) {
        imagePreviewPath = await storage.saveUploadedFile(files.imageFile[0]);
      }
      
      // Create a new rent agreement record
      const newAgreement = await storage.createRentAgreement({
        fileName: pdfFile.originalname,
        filePath,
        imagePreviewPath,
        status: 'processing'
      });
      
      // Start processing the document asynchronously
      processRentAgreement(newAgreement.id, filePath)
        .then(async (result) => {
          if (result) {
            await storage.updateExtractedData(
              newAgreement.id,
              result.extractedData,
              result.confidenceScores,
              result.textPositions,
              result.suggestions
            );
          }
          
          // Using uploaded image preview instead of generated thumbnails
          console.log(`Using uploaded image preview for agreement ${newAgreement.id}`);
        })
        .catch(err => {
          console.error('Error processing rent agreement:', err);
          storage.updateRentAgreementStatus(newAgreement.id, 'error');
        });
      
      res.status(201).json({ 
        id: newAgreement.id, 
        message: 'File uploaded successfully and processing started'
      });
    } catch (error) {
      console.error('Error uploading file:', error);
      res.status(500).json({ 
        error: error instanceof Error ? error.message : 'Failed to upload file' 
      });
    }
  });
  
  // Get a specific rent agreement
  app.get('/api/agreements/:id', async (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ error: 'Invalid agreement ID' });
      }
      
      const agreement = await storage.getRentAgreement(id);
      if (!agreement) {
        return res.status(404).json({ error: 'Agreement not found' });
      }
      
      res.json(agreement);
    } catch (error) {
      console.error('Error fetching agreement:', error);
      res.status(500).json({ error: 'Failed to fetch agreement' });
    }
  });
  
  // Get the PDF file for a specific rent agreement
  app.get('/api/agreements/:id/pdf', async (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ error: 'Invalid agreement ID' });
      }
      
      const agreement = await storage.getRentAgreement(id);
      if (!agreement) {
        return res.status(404).json({ error: 'Agreement not found' });
      }
      
      // Read the file
      const fileData = await storage.readUploadedFile(agreement.filePath);
      
      // Set the appropriate headers
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `inline; filename="${agreement.fileName}"`);
      res.setHeader('Content-Length', fileData.length);
      
      // Send the file
      res.send(fileData);
    } catch (error) {
      console.error('Error fetching PDF:', error);
      res.status(500).json({ error: 'Failed to fetch PDF file' });
    }
  });
  
  // Get the image preview for a specific rent agreement
  app.get('/api/agreements/:id/image-preview', async (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ error: 'Invalid agreement ID' });
      }
      
      const agreement = await storage.getRentAgreement(id);
      if (!agreement) {
        return res.status(404).json({ error: 'Agreement not found' });
      }
      
      // Check if image preview exists
      if (!agreement.imagePreviewPath) {
        return res.status(404).json({ error: 'Image preview not available for this agreement' });
      }
      
      // Read the image file
      const fileData = await storage.readUploadedFile(agreement.imagePreviewPath);
      
      // Determine content type based on file extension
      const ext = path.extname(agreement.imagePreviewPath).toLowerCase();
      const contentType = ext === '.png' ? 'image/png' : 'image/jpeg';
      
      // Set response headers for proper image handling
      res.setHeader('Content-Type', contentType);
      res.setHeader('Content-Length', fileData.length);
      res.setHeader('Cache-Control', 'public, max-age=31536000');
      res.setHeader('Access-Control-Allow-Origin', '*');
      res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
      res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
      
      // Send the file as a buffer
      res.send(fileData);
    } catch (error) {
      console.error('Error fetching image preview:', error);
      res.status(500).json({ error: 'Failed to fetch image preview' });
    }
  });
  
  // Save OCR results (note: this is for client-side OCR, normally server would handle this)
  app.post('/api/agreements/:id/ocr-results', async (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ error: 'Invalid agreement ID' });
      }
      
      const agreement = await storage.getRentAgreement(id);
      if (!agreement) {
        return res.status(404).json({ error: 'Agreement not found' });
      }
      
      // In a real implementation, we would process the OCR results here
      // and extract structured data based on the OCR results
      
      res.json({ message: 'OCR results received and processing' });
    } catch (error) {
      console.error('Error processing OCR results:', error);
      res.status(500).json({ error: 'Failed to process OCR results' });
    }
  });
  
  // Validate and save the extracted data
  app.put('/api/agreements/:id/validate', async (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ error: 'Invalid agreement ID' });
      }
      
      const agreement = await storage.getRentAgreement(id);
      if (!agreement) {
        return res.status(404).json({ error: 'Agreement not found' });
      }
      
      // Validate the request body
      const validationResult = rentAgreementDataSchema.safeParse(req.body);
      if (!validationResult.success) {
        return res.status(400).json({ 
          error: 'Invalid data format',
          details: validationResult.error.format() 
        });
      }
      
      // Update the agreement with validated data
      const updatedAgreement = await storage.validateRentAgreement(id, validationResult.data);
      
      res.json({
        message: 'Agreement data validated and saved successfully',
        agreement: updatedAgreement
      });
    } catch (error) {
      console.error('Error validating agreement data:', error);
      res.status(500).json({ error: 'Failed to validate agreement data' });
    }
  });

  // Thumbnails endpoints removed as we're using uploaded image preview instead

  const httpServer = createServer(app);

  return httpServer;
}
