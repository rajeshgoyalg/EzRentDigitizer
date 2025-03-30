import { useState, useCallback } from 'react';
import { performOCR } from '@/lib/ocr';
import { extractTextFromPDF } from '@/lib/pdfUtils';
import { apiRequest } from '@/lib/queryClient';

interface UseOCRExtractionReturn {
  loading: boolean;
  progress: number;
  error: string | null;
  startExtraction: (file: File) => Promise<string>;
}

/**
 * Hook for handling OCR extraction flow
 */
export const useOCRExtraction = (): UseOCRExtractionReturn => {
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const startExtraction = useCallback(async (file: File): Promise<string> => {
    setLoading(true);
    setProgress(0);
    setError(null);

    try {
      // Validate file type
      if (!file.type.includes('pdf')) {
        throw new Error('Only PDF files are supported');
      }

      // Validate file size (limit to 10MB)
      const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
      if (file.size > MAX_FILE_SIZE) {
        throw new Error('File size exceeds the 10MB limit');
      }

      // Upload file first
      const formData = new FormData();
      formData.append('file', file);

      setProgress(5);
      console.log('Uploading file...');
      
      try {
        const response = await fetch('/api/agreements/upload', {
          method: 'POST',
          body: formData,
        });

        if (!response.ok) {
          const errorData = await response.json().catch(() => ({}));
          throw new Error(errorData.message || `Upload failed with status: ${response.status}`);
        }

        const data = await response.json();
        const agreementId = data.id;
        
        console.log('File uploaded successfully, ID:', agreementId);
        setProgress(15);

        // Start text extraction from PDF
        console.log('Starting text extraction...');
        try {
          const ocrResults = await performOCR(file, (p) => {
            // Map progress (0-100) to overall progress (15-85)
            setProgress(15 + p * 0.7);
          });

          setProgress(85);
          console.log('Text extraction complete, sending results to server...');

          // Send OCR results to server for processing
          try {
            await apiRequest('POST', `/api/agreements/${agreementId}/ocr-results`, {
              results: ocrResults
            });
            
            console.log('OCR results processed on server');
            setProgress(100);
            return agreementId;
          } catch (apiError) {
            console.error('Error processing OCR results:', apiError);
            throw new Error('Failed to process extracted data on the server');
          }
        } catch (ocrError) {
          console.error('Text extraction error:', ocrError);
          throw new Error('Failed to extract text from the PDF document');
        }
      } catch (uploadError) {
        console.error('Upload error:', uploadError);
        throw uploadError;
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An unknown error occurred';
      console.error('OCR extraction error:', errorMessage);
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  return { loading, progress, error, startExtraction };
};

export default useOCRExtraction;
