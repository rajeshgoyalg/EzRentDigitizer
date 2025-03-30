import { pdfjs } from 'react-pdf';

// Initialize PDF.js worker - using a direct link rather than CDN that might be blocked
pdfjs.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.js`;

/**
 * Converts a PDF file to a data URL
 * 
 * @param file PDF file to convert
 * @returns Promise resolving to data URL
 */
export const pdfToDataURL = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
};

/**
 * Extracts text content from a PDF file using PDF.js
 * 
 * @param file PDF file to extract text from
 * @returns Promise resolving to extracted text by page
 */
export const extractTextFromPDF = async (file: File | string): Promise<string[]> => {
  try {
    const fileData = typeof file === 'string' ? file : await pdfToDataURL(file);
    const pdf = await pdfjs.getDocument(fileData).promise;
    const pageTexts: string[] = [];
    
    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const textContent = await page.getTextContent();
      const textItems = textContent.items.map((item: any) => item.str);
      pageTexts.push(textItems.join(' '));
    }
    
    return pageTexts;
  } catch (error) {
    console.error('Error extracting text from PDF:', error);
    throw new Error('Failed to extract text from PDF');
  }
};

/**
 * Get the number of pages in a PDF file
 * 
 * @param file PDF file to get page count from
 * @returns Promise resolving to page count
 */
export const getPDFPageCount = async (file: File | string): Promise<number> => {
  try {
    const fileData = typeof file === 'string' ? file : await pdfToDataURL(file);
    const pdf = await pdfjs.getDocument(fileData).promise;
    return pdf.numPages;
  } catch (error) {
    console.error('Error getting PDF page count:', error);
    throw new Error('Failed to get PDF page count');
  }
};

export default {
  pdfToDataURL,
  extractTextFromPDF,
  getPDFPageCount
};
