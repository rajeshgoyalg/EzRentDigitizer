import React, { useState, useEffect } from 'react';
import { cn } from '@/lib/utils';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ChevronLeft, ChevronRight, ZoomIn, ZoomOut, Maximize } from 'lucide-react';
import { useIsMobile } from '@/hooks/use-mobile';

interface Thumbnail {
  pageNum: number;
  path: string;
  width: number;
  height: number;
}

interface ThumbnailPDFViewerProps {
  agreementId: string;
  className?: string;
  highlights?: {
    pageNum: number;
    rect: { x: number; y: number; width: number; height: number };
    fieldId: string;
  }[];
  onHighlightClick?: (fieldId: string) => void;
}

const ThumbnailPDFViewer: React.FC<ThumbnailPDFViewerProps> = ({
  agreementId,
  className,
  highlights = [],
  onHighlightClick
}) => {
  const [thumbnails, setThumbnails] = useState<Thumbnail[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [zoomLevel, setZoomLevel] = useState(1);
  const isMobile = useIsMobile();

  useEffect(() => {
    const fetchThumbnails = async () => {
      try {
        setLoading(true);
        const response = await fetch(`/api/agreements/${agreementId}/thumbnails`);
        
        if (!response.ok) {
          throw new Error('Failed to fetch thumbnails');
        }
        
        const data = await response.json();
        if (Array.isArray(data) && data.length > 0) {
          setThumbnails(data);
        } else {
          setError('No thumbnails available');
        }
      } catch (err) {
        console.error('Error fetching thumbnails:', err);
        setError('Failed to load document thumbnails');
      } finally {
        setLoading(false);
      }
    };

    if (agreementId) {
      fetchThumbnails();
    }
  }, [agreementId]);

  const handlePrevPage = () => {
    if (currentPage > 1) {
      setCurrentPage(currentPage - 1);
    }
  };

  const handleNextPage = () => {
    if (currentPage < thumbnails.length) {
      setCurrentPage(currentPage + 1);
    }
  };

  const handleZoomIn = () => {
    setZoomLevel(prev => Math.min(prev + 0.2, 3));
  };

  const handleZoomOut = () => {
    setZoomLevel(prev => Math.max(prev - 0.2, 0.5));
  };

  const handleClickThumbnail = (pageNum: number) => {
    setCurrentPage(pageNum);
  };

  // Render the highlight overlays
  const renderHighlights = () => {
    const pageHighlights = highlights.filter(h => h.pageNum === currentPage);
    
    return pageHighlights.map((highlight, index) => {
      const { x, y, width, height } = highlight.rect;
      
      // Convert relative coordinates to pixels
      const currentThumbnail = thumbnails.find(t => t.pageNum === currentPage);
      if (!currentThumbnail) return null;
      
      const style = {
        position: 'absolute' as const,
        left: `${x * 100}%`,
        top: `${y * 100}%`,
        width: `${width * 100}%`,
        height: `${height * 100}%`,
        backgroundColor: 'rgba(255, 230, 0, 0.3)',
        border: '2px solid rgba(255, 153, 0, 0.8)',
        borderRadius: '4px',
        cursor: 'pointer',
        transition: 'background-color 0.2s'
      };
      
      return (
        <div 
          key={`highlight-${index}`}
          style={style}
          onClick={() => onHighlightClick && onHighlightClick(highlight.fieldId)}
          title={`Field: ${highlight.fieldId}`}
        />
      );
    });
  };

  if (loading) {
    return (
      <Card className={cn("flex items-center justify-center w-full h-full", className)}>
        <div className="p-8 text-center">
          <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading document...</p>
        </div>
      </Card>
    );
  }

  if (error) {
    return (
      <Card className={cn("flex items-center justify-center w-full h-full", className)}>
        <div className="p-8 text-center">
          <p className="text-destructive mb-2">{error}</p>
          <Button 
            variant="outline" 
            onClick={() => window.location.reload()}
            size="sm"
          >
            Retry
          </Button>
        </div>
      </Card>
    );
  }

  const currentThumbnail = thumbnails.find(t => t.pageNum === currentPage);

  return (
    <Card className={cn("flex flex-col w-full h-full overflow-hidden", className)}>
      <div className="flex items-center justify-between border-b p-2">
        <div className="flex items-center space-x-2">
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={handlePrevPage} 
            disabled={currentPage <= 1}
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <span className="text-sm">
            Page {currentPage} of {thumbnails.length}
          </span>
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={handleNextPage} 
            disabled={currentPage >= thumbnails.length}
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
        <div className="flex items-center space-x-1">
          <Button variant="ghost" size="icon" onClick={handleZoomOut} disabled={zoomLevel <= 0.5}>
            <ZoomOut className="h-4 w-4" />
          </Button>
          <span className="text-xs w-12 text-center">{Math.round(zoomLevel * 100)}%</span>
          <Button variant="ghost" size="icon" onClick={handleZoomIn} disabled={zoomLevel >= 3}>
            <ZoomIn className="h-4 w-4" />
          </Button>
        </div>
      </div>
      
      <div className="flex flex-1 overflow-hidden">
        {/* Thumbnails sidebar */}
        {!isMobile && (
          <div className="w-20 border-r overflow-y-auto flex-shrink-0">
            {thumbnails.map((thumb) => (
              <div 
                key={thumb.pageNum} 
                className={cn(
                  "p-2 cursor-pointer hover:bg-muted transition-colors",
                  currentPage === thumb.pageNum && "bg-accent"
                )}
                onClick={() => handleClickThumbnail(thumb.pageNum)}
              >
                <div className="relative w-full aspect-[210/297] bg-background border rounded overflow-hidden">
                  <img 
                    src={`/api/thumbnails/${thumb.path}`} 
                    alt={`Page ${thumb.pageNum}`}
                    className="w-full h-full object-contain"
                  />
                  <div className="absolute bottom-0 left-0 right-0 bg-black/50 text-white text-[10px] text-center py-0.5">
                    {thumb.pageNum}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
        
        {/* Main view */}
        <div className="flex-1 overflow-auto p-4 bg-muted/30 flex justify-center">
          {currentThumbnail && (
            <div className="relative" style={{ transform: `scale(${zoomLevel})`, transformOrigin: 'center top' }}>
              <img 
                src={`/api/thumbnails/${currentThumbnail.path}`} 
                alt={`Page ${currentPage}`}
                className="max-w-full h-auto shadow-lg"
              />
              {renderHighlights()}
            </div>
          )}
        </div>
      </div>
    </Card>
  );
};

export default ThumbnailPDFViewer;