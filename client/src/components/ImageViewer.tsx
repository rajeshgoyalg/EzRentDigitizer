import { useState, useEffect, useRef } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import type { Highlight } from '../../../types/highlights';

interface ImageViewerProps {
  imageUrl: string;
  highlights?: Highlight[];
  onHighlightClick?: (fieldId: string) => void;
  isPdf?: boolean;
}

const ImageViewer = ({ imageUrl, highlights = [], onHighlightClick, isPdf = false }: ImageViewerProps) => {
  const [scale, setScale] = useState<number>(1);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [imageSize, setImageSize] = useState<{ width: number; height: number }>({ width: 0, height: 0 });
  const containerRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);

  // Filter highlights for the current page (always page 1 for images)
  const currentHighlights = highlights.filter(h => h.pageNum === 1);

  useEffect(() => {
    const updateWidth = () => {
      if (containerRef.current) {
        const containerWidth = containerRef.current.clientWidth;
        
        if (imageRef.current && imageRef.current.naturalWidth > 0) {
          // Calculate the scale to fit the image within the container
          const imageRatio = imageRef.current.naturalWidth / imageRef.current.naturalHeight;
          const containerRatio = containerWidth / containerRef.current.clientHeight;
          
          let newScale = 1;
          if (imageRatio > containerRatio) {
            // Image is wider than container (relative to height)
            newScale = containerWidth * 0.9 / imageRef.current.naturalWidth;
          } else {
            // Image is taller than container (relative to width)
            newScale = containerRef.current.clientHeight * 0.9 / imageRef.current.naturalHeight;
          }
          
          setScale(newScale);
          setImageSize({
            width: imageRef.current.naturalWidth,
            height: imageRef.current.naturalHeight
          });
        }
      }
    };

    // Update width on resize
    window.addEventListener('resize', updateWidth);
    return () => window.removeEventListener('resize', updateWidth);
  }, []);

  const handleImageLoad = () => {
    setLoading(false);
    if (containerRef.current && imageRef.current) {
      const containerWidth = containerRef.current.clientWidth;
      
      // Calculate the scale to fit the image within the container
      const imageRatio = imageRef.current.naturalWidth / imageRef.current.naturalHeight;
      const containerRatio = containerWidth / containerRef.current.clientHeight;
      
      let newScale = 1;
      if (imageRatio > containerRatio) {
        // Image is wider than container (relative to height)
        newScale = containerWidth * 0.9 / imageRef.current.naturalWidth;
      } else {
        // Image is taller than container (relative to width)
        newScale = containerRef.current.clientHeight * 0.9 / imageRef.current.naturalHeight;
      }
      
      setScale(newScale);
      setImageSize({
        width: imageRef.current.naturalWidth,
        height: imageRef.current.naturalHeight
      });
    }
  };

  const handleImageError = () => {
    setLoading(false);
    setError("Failed to load image preview");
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

  // Render loading state
  if (loading) {
    return (
      <Card className="w-full bg-white rounded-lg shadow-sm overflow-hidden flex flex-col h-full">
        <div className="flex items-center justify-between border-b p-3">
          <h3 className="font-medium">Document Preview</h3>
        </div>
        <div className="flex-grow flex justify-center items-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
          <p className="ml-3 text-gray-600">Loading image preview...</p>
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
          <p className="text-red-500 font-medium">Failed to load image preview</p>
          <p className="text-sm text-gray-600 mt-2">{error}</p>
        </div>
      </Card>
    );
  }

  return (
    <Card className="w-full bg-white rounded-lg shadow-sm overflow-hidden flex flex-col h-full">
      <div className="flex items-center justify-between border-b p-3">
        <h3 className="font-medium">
          {isPdf ? "PDF Document" : "Image Preview"}
        </h3>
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
        <div className="flex justify-center p-4">
          <div className="relative" style={{
            transform: `scale(${scale})`,
            transformOrigin: 'top center',
            transition: 'transform 0.2s'
          }}>
            {imageUrl && isPdf ? (
              <object
                data={imageUrl}
                type="application/pdf"
                width="100%"
                height="600"
                className="max-w-full shadow-lg rounded"
                style={{ opacity: loading ? 0 : 1 }}
                onLoad={() => setLoading(false)}
                onError={handleImageError}
              >
                <p>Your browser does not support PDF viewing. <a href={imageUrl} target="_blank" rel="noreferrer">Click here to download the PDF</a></p>
              </object>
            ) : imageUrl && (
              <img
                ref={imageRef}
                src={imageUrl}
                alt="Document Preview"
                className="max-w-full h-auto shadow-lg rounded"
                onLoad={handleImageLoad}
                onError={handleImageError}
                style={{ opacity: loading ? 0 : 1 }}
              />
            )}
            
            {/* Render highlights */}
            {currentHighlights.map((highlight, index) => (
              <div
                key={index}
                className="absolute border-2 border-primary bg-primary bg-opacity-10 rounded-sm cursor-pointer transition-opacity hover:opacity-70"
                style={{
                  left: highlight.rect.x,
                  top: highlight.rect.y,
                  width: highlight.rect.width,
                  height: highlight.rect.height,
                }}
                onClick={() => onHighlightClick && onHighlightClick(highlight.fieldId)}
              />
            ))}
          </div>
        </div>
      </div>
      
      <div className="border-t p-3 flex justify-center items-center bg-gray-50">
        <div className="pdf-controls bg-white rounded-full shadow-md p-1 flex items-center">
          <span className="text-sm mx-2">
            Page <span className="font-medium">1</span> of <span className="font-medium">1</span>
          </span>
        </div>
      </div>
    </Card>
  );
};

export default ImageViewer;