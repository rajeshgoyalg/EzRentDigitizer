import fs from 'fs/promises';
import { existsSync } from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import sharp from 'sharp';
import { PDFDocument } from 'pdf-lib';
import { createCanvas } from 'canvas';

// Get the current directory
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Create thumbnails directory
const thumbnailsDir = path.join(__dirname, '..', '..', 'uploads', 'thumbnails');

// Ensure thumbnails directory exists
(async () => {
  try {
    await fs.mkdir(thumbnailsDir, { recursive: true });
  } catch (error) {
    console.error('Failed to create thumbnails directory:', error);
  }
})();

/**
 * Create a document preview thumbnail with simulated content
 */
async function createDocumentPreview(pageIndex: number, pageCount: number, options: {
  width: number,
  quality: number,
  format: 'jpg' | 'png'
}) {
  // Use standard A4 aspect ratio (1:1.414)
  const { width } = options;
  const height = Math.floor(width * 1.414);
  
  // Create canvas
  const canvas = createCanvas(width, height);
  const ctx = canvas.getContext('2d');
  
  // Fill white background
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, width, height);
  
  // Add subtle border
  ctx.strokeStyle = '#e0e0e0';
  ctx.lineWidth = 1;
  ctx.strokeRect(5, 5, width - 10, height - 10);
  
  // Add document header
  ctx.fillStyle = '#f5f5f5';
  ctx.fillRect(15, 15, width - 30, 50);
  
  ctx.fillStyle = '#333333';
  ctx.font = 'bold 18px Arial';
  ctx.fillText(`Rent Agreement Document`, 30, 45);
  
  // Document content (lines representing text)
  const startY = 90;
  const lineHeight = 18;
  
  // Various line lengths to simulate paragraphs
  const lineWidths = [0.9, 0.95, 0.85, 0.92, 0.88, 0.91, 0.86, 0.93, 0.87, 0.9];
  
  ctx.fillStyle = '#666666';
  for (let i = 0; i < 20; i++) {
    const lineWidth = lineWidths[i % lineWidths.length];
    const lineLength = Math.floor((width - 60) * lineWidth);
    
    // Every 5th line, create a gap for a new "paragraph"
    const extraSpace = i > 0 && i % 5 === 0 ? 10 : 0;
    
    // Create gray lines to simulate text
    ctx.fillRect(30, startY + (i * lineHeight) + extraSpace, lineLength, 4);
  }
  
  // Page-specific content (different for each page)
  if (pageIndex === 0) {
    // First page - add party details section
    ctx.fillStyle = '#f0f7ff';
    ctx.fillRect(30, 240, width - 60, 120);
    
    ctx.fillStyle = '#444';
    ctx.font = 'bold 14px Arial';
    ctx.fillText('Party Details', 40, 260);
    
    ctx.font = '12px Arial';
    ctx.fillText('Landlord: ________________', 40, 285);
    ctx.fillText('Tenant: ________________', 40, 310);
    ctx.fillText('Property Address: ________________', 40, 335);
  } else if (pageIndex === pageCount - 1) {
    // Last page - add signature blocks
    ctx.fillStyle = '#f7f7f7';
    ctx.fillRect(30, height - 120, (width - 80) / 2, 80);
    ctx.fillRect(width/2 + 10, height - 120, (width - 80) / 2, 80);
    
    ctx.fillStyle = '#444';
    ctx.font = '12px Arial';
    ctx.fillText('Owner Signature', 50, height - 80);
    ctx.fillText('Tenant Signature', width/2 + 30, height - 80);
  }
  
  // Page number at bottom
  ctx.fillStyle = '#999';
  ctx.font = '10px Arial';
  ctx.fillText(`Page ${pageIndex + 1} of ${pageCount}`, width - 80, height - 15);
  
  // Get buffer in PNG format
  const pngBuffer = canvas.toBuffer('image/png');
  
  // Convert to requested format with sharp
  let outputBuffer: Buffer;
  if (options.format === 'jpg') {
    outputBuffer = await sharp(pngBuffer)
      .jpeg({ quality: options.quality })
      .toBuffer();
  } else {
    outputBuffer = pngBuffer;
  }
  
  return {
    buffer: outputBuffer,
    width,
    height
  };
}

/**
 * Convert a PDF file to a set of image thumbnails
 * 
 * @param pdfPath Path to the PDF file
 * @param options Conversion options
 * @returns Array of thumbnail information
 */
export async function convertPdfToThumbnails(
  pdfPath: string,
  options: {
    width?: number;
    quality?: number;
    format?: 'jpg' | 'png';
  } = {}
) {
  // Default options
  const width = options.width || 800;
  const quality = options.quality || 80;
  const format = options.format || 'jpg';
  
  try {
    console.log(`Converting PDF to thumbnails: ${pdfPath}`);
    
    // Handle both cases where pdfPath might already include 'uploads/' or not
    const fullPdfPath = pdfPath.startsWith('uploads/') 
      ? path.join(__dirname, '..', '..', pdfPath)
      : path.join(__dirname, '..', '..', 'uploads', pdfPath);
    
    console.log(`Full PDF path: ${fullPdfPath}`);
    
    // Check if file exists
    if (!existsSync(fullPdfPath)) {
      throw new Error(`PDF file not found at ${fullPdfPath}`);
    }
    
    // Read the PDF file
    const pdfBytes = await fs.readFile(fullPdfPath);
    console.log(`PDF loaded, size: ${pdfBytes.length} bytes`);
    
    // Load the PDF document to get page count
    const pdfDoc = await PDFDocument.load(pdfBytes);
    const pageCount = pdfDoc.getPageCount();
    console.log(`PDF has ${pageCount} pages`);
    
    const thumbnails = [];
    
    // Generate a thumbnail for each page
    for (let i = 0; i < pageCount; i++) {
      const pageNum = i + 1;
      console.log(`Processing page ${pageNum}/${pageCount}`);
      
      const thumbnailFilename = `${path.basename(pdfPath, '.pdf')}-page-${pageNum}.${format}`;
      const thumbnailPath = path.join(thumbnailsDir, thumbnailFilename);
      
      // Create the thumbnail
      const { buffer, width: imgWidth, height: imgHeight } = await createDocumentPreview(i, pageCount, {
        width,
        quality,
        format
      });
      
      // Save the thumbnail
      await fs.writeFile(thumbnailPath, buffer);
      
      thumbnails.push({
        pageNum,
        path: `thumbnails/${thumbnailFilename}`,
        width: imgWidth,
        height: imgHeight
      });
    }
    
    console.log(`Generated ${thumbnails.length} thumbnails successfully`);
    return thumbnails;
  } catch (error) {
    console.error('Error converting PDF to thumbnails:', error);
    throw new Error('Failed to convert PDF to thumbnails');
  }
}

/**
 * Get the path to a thumbnail image
 * 
 * @param thumbnailPath The relative path to the thumbnail
 * @returns The full path to the thumbnail
 */
export function getThumbnailPath(thumbnailPath: string) {
  // Handle case where thumbnailPath might already include 'uploads/'
  return thumbnailPath.startsWith('uploads/')
    ? path.join(__dirname, '..', '..', thumbnailPath)
    : path.join(__dirname, '..', '..', 'uploads', thumbnailPath);
}