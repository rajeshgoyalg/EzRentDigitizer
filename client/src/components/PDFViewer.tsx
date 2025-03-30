import { useState, useEffect, useRef } from 'react';
import { Document, Page, pdfjs } from 'react-pdf';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import 'react-pdf/dist/esm/Page/AnnotationLayer.css';
import 'react-pdf/dist/esm/Page/TextLayer.css';

// Set the PDF.js worker
pdfjs.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.js`;

interface PDFViewerProps {
  file: string | Uint8Array | ArrayBuffer | null;
  highlights?: {
    pageNum: number;
    rect: { x: number; y: number; width: number; height: number };
    fieldId: string;
  }[];
  onHighlightClick?: (fieldId: string) => void;
}

const PDFViewer = ({ file, highlights = [], onHighlightClick }: PDFViewerProps) => {
  const [numPages, setNumPages] = useState<number | null>(null);
  const [pageNumber, setPageNumber] = useState<number>(1);
  const [scale, setScale] = useState<number>(1);
  const [width, setWidth] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Use the file directly if it's an ArrayBuffer
  const pdfData = file instanceof ArrayBuffer ? file : null;
  
  // Log PDF.js version and worker source
  useEffect(() => {
    console.log("PDF.js version:", pdfjs.version);
    console.log("Worker source:", pdfjs.GlobalWorkerOptions.workerSrc);
  }, []);
  
  // We don't need to fetch the PDF data since it's passed directly from the parent
  useEffect(() => {
    if (file === null) {
      setLoading(false);
    } else if (file instanceof ArrayBuffer) {
      console.log("Using provided ArrayBuffer PDF data, size:", file.byteLength);
      setLoading(false);
    } else {
      // We shouldn't reach here as we're handling loading in the parent component
      setError("Unexpected file type. Expected ArrayBuffer.");
      setLoading(false);
    }
  }, [file]);

  useEffect(() => {
    const updateWidth = () => {
      if (containerRef.current) {
        setWidth(containerRef.current.clientWidth);
      }
    };

    // Initial width
    updateWidth();

    // Update width on resize
    window.addEventListener('resize', updateWidth);
    return () => window.removeEventListener('resize', updateWidth);
  }, []);

  const onDocumentLoadSuccess = ({ numPages }: { numPages: number }) => {
    console.log("PDF document loaded successfully with", numPages, "pages");
    setNumPages(numPages);
  };

  const prevPage = () => {
    setPageNumber(prev => Math.max(prev - 1, 1));
  };

  const nextPage = () => {
    if (numPages) {
      setPageNumber(prev => Math.min(prev + 1, numPages));
    }
  };

  const zoomIn = () => {
    setScale(prev => Math.min(prev + 0.2, 2.5));
  };

  const zoomOut = () => {
    setScale(prev => Math.max(prev - 0.2, 0.6));
  };

  const toggleFullscreen = () => {
    if (containerRef.current) {
      if (!document.fullscreenElement) {
        containerRef.current.requestFullscreen().catch(err => {
          console.error(`Error attempting to enable fullscreen: ${err.message}`);
        });
      } else {
        document.exitFullscreen();
      }
    }
  };

  // Filter highlights for the current page
  const currentPageHighlights = highlights.filter(h => h.pageNum === pageNumber);

  // Render loading state
  if (loading) {
    return (
      <Card className="w-full bg-white rounded-lg shadow-sm overflow-hidden flex flex-col h-full">
        <div className="flex items-center justify-between border-b p-3">
          <h3 className="font-medium">Document Preview</h3>
        </div>
        <div className="flex-grow flex justify-center items-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
          <p className="ml-3 text-gray-600">Loading document...</p>
        </div>
      </Card>
    );
  }

  // Render error state
  if (error) {
    return (
      <Card className="w-full bg-white rounded-lg shadow-sm overflow-hidden flex flex-col h-full">
        <div className="flex items-center justify-between border-b p-3">
          <h3 className="font-medium">Document Preview</h3>
        </div>
        <div className="flex-grow flex flex-col justify-center items-center">
          <span className="material-icons text-5xl text-red-500 mb-2">error_outline</span>
          <p className="text-red-500 font-medium">Failed to load PDF document</p>
          <p className="text-sm text-gray-600 mt-2">{error}</p>
        </div>
      </Card>
    );
  }

  return (
    <Card className="w-full bg-white rounded-lg shadow-sm overflow-hidden flex flex-col h-full">
      <div className="flex items-center justify-between border-b p-3">
        <h3 className="font-medium">Document Preview</h3>
        <div className="flex items-center space-x-1">
          <Button variant="ghost" size="icon" onClick={zoomOut}>
            <span className="material-icons text-gray-700">zoom_out</span>
          </Button>
          <span className="text-sm mx-1">{Math.round(scale * 100)}%</span>
          <Button variant="ghost" size="icon" onClick={zoomIn}>
            <span className="material-icons text-gray-700">zoom_in</span>
          </Button>
          <Button variant="ghost" size="icon" onClick={toggleFullscreen} className="ml-2">
            <span className="material-icons text-gray-700">fullscreen</span>
          </Button>
        </div>
      </div>
      
      <div ref={containerRef} className="relative flex-grow overflow-auto custom-scrollbar">
        {pdfData ? (
          <div className="flex justify-center">
            <Document
              file={{ data: pdfData }}
              onLoadSuccess={onDocumentLoadSuccess}
              options={{
                cMapUrl: 'https://unpkg.com/pdfjs-dist@3.4.120/cmaps/',
                cMapPacked: true,
              }}
              loading={
                <div className="flex justify-center items-center h-full w-full pt-20">
                  <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
                </div>
              }
              error={
                <div className="flex flex-col justify-center items-center h-full w-full text-red-500 pt-20">
                  <span className="material-icons text-5xl mb-2">error_outline</span>
                  <p>Failed to render PDF document</p>
                </div>
              }
            >
              <Page 
                pageNumber={pageNumber} 
                scale={scale}
                width={width * 0.9} // 90% of container width
                renderTextLayer={true}
                renderAnnotationLayer={true}
                className="relative"
              >
                {/* Render highlights */}
                {currentPageHighlights.map((highlight, index) => (
                  <div
                    key={index}
                    className="absolute border-2 border-primary bg-primary bg-opacity-10 rounded-sm cursor-pointer transition-opacity hover:opacity-70"
                    style={{
                      left: highlight.rect.x * scale,
                      top: highlight.rect.y * scale,
                      width: highlight.rect.width * scale,
                      height: highlight.rect.height * scale,
                    }}
                    onClick={() => onHighlightClick && onHighlightClick(highlight.fieldId)}
                  />
                ))}
              </Page>
            </Document>
          </div>
        ) : (
          <div className="flex flex-col justify-center items-center h-full">
            <span className="material-icons text-5xl text-gray-300 mb-2">description</span>
            <p className="text-gray-500">No document loaded</p>
          </div>
        )}
      </div>
      
      {pdfData && numPages && (
        <div className="border-t p-3 flex justify-center items-center bg-gray-50">
          <div className="pdf-controls bg-white rounded-full shadow-md p-1 flex items-center">
            <Button variant="ghost" size="icon" onClick={prevPage} disabled={pageNumber <= 1}>
              <span className="material-icons">navigate_before</span>
            </Button>
            <span className="text-sm mx-2">
              Page <span className="font-medium">{pageNumber}</span> of <span className="font-medium">{numPages}</span>
            </span>
            <Button variant="ghost" size="icon" onClick={nextPage} disabled={pageNumber >= numPages}>
              <span className="material-icons">navigate_next</span>
            </Button>
          </div>
        </div>
      )}
    </Card>
  );
};

export default PDFViewer;
