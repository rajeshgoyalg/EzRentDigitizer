import { extractTextFromPDF, getPDFPageCount } from './pdfUtils';
import { pdfjs } from 'react-pdf';

interface OCRResult {
  text: string;
  confidence: number;
  bbox: {
    x0: number;
    y0: number;
    x1: number;
    y1: number;
  };
  pageNum: number;
}

interface OCRProgressCallback {
  (progress: number): void;
}

/**
 * Performs text extraction from a PDF file using PDF.js
 * 
 * @param pdfFile The PDF file as a File or Blob
 * @param progressCallback Callback for tracking extraction progress
 * @returns Promise resolving to extracted text results
 */
export const performOCR = async (
  pdfFile: File | Blob,
  progressCallback?: OCRProgressCallback
): Promise<OCRResult[]> => {
  const results: OCRResult[] = [];
  
  try {
    // Use PDF.js to extract text directly
    if (progressCallback) progressCallback(10);
    
    // Convert the file to a data URL
    const dataUrl = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(pdfFile);
    });
    
    if (progressCallback) progressCallback(20);
    
    // Get PDF document
    const pdf = await pdfjs.getDocument(dataUrl).promise;
    const totalPages = pdf.numPages;
    
    if (progressCallback) progressCallback(30);
    
    // Process each page
    for (let pageNum = 1; pageNum <= totalPages; pageNum++) {
      // Update progress based on page processing
      if (progressCallback) {
        const pageProgress = 30 + (pageNum / totalPages) * 60;
        progressCallback(pageProgress);
      }
      
      const page = await pdf.getPage(pageNum);
      const viewport = page.getViewport({ scale: 1.0 });
      const textContent = await page.getTextContent();
      
      // Process text items
      for (const item of textContent.items) {
        const text = (item as any).str || '';
        if (!text.trim()) continue;
        
        // Get position
        const transform = (item as any).transform || [1, 0, 0, 1, 0, 0];
        const x = transform[4] || 0;
        const y = transform[5] || 0;
        const width = text.length * ((item as any).width / text.length || 10); // Estimate width
        const height = (item as any).height || 12; // Default font height
        
        results.push({
          text,
          confidence: 90, // High confidence since it's direct text extraction
          bbox: {
            x0: x,
            y0: y,
            x1: x + width,
            y1: y + height
          },
          pageNum
        });
      }
    }
    
    if (progressCallback) progressCallback(95);
    
    return results;
  } catch (error) {
    console.error('PDF text extraction error:', error);
    throw new Error('Failed to extract text from the document');
  }
};

export default performOCR;
