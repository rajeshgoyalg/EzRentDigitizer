import { useState, useEffect, useRef } from 'react';
import { Card } from '@/components/ui/card';

interface Props {
  agreementId?: number;
  highlights?: Array<{
    fieldId: string;
    rect: { x: number; y: number; width: number; height: number };
  }>;
  onHighlightClick?: (fieldId: string) => void;
}

const DocumentViewer = ({ agreementId, highlights = [], onHighlightClick }: Props) => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const imageRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    if (!agreementId) {
      setError('No preview available');
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    const previewUrl = `/api/agreements/${agreementId}/image-preview`;
    setImageUrl(previewUrl);

    // Create new Image object to handle load/error
    const img = new Image();
    img.src = previewUrl;

    img.onload = () => {
      setLoading(false);
    };

    img.onerror = () => {
      setError('Failed to load image preview');
      setLoading(false);
      setImageUrl(null);
    };

    return () => {
      img.onload = null;
      img.onerror = null;
    };
  }, [agreementId]);

  if (loading) {
    return (
      <Card className="w-full bg-white rounded-lg shadow-sm overflow-hidden flex flex-col h-full">
        <div className="flex items-center justify-between border-b p-3">
          <h3 className="font-medium">Document Preview</h3>
        </div>
        <div className="flex-grow flex justify-center items-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
          <p className="ml-3 text-gray-600">Loading preview...</p>
        </div>
      </Card>
    );
  }

  if (error) {
    return (
      <Card className="w-full bg-white rounded-lg shadow-sm overflow-hidden flex flex-col h-full">
        <div className="flex items-center justify-between border-b p-3">
          <h3 className="font-medium">Document Preview</h3>
        </div>
        <div className="flex-grow flex flex-col justify-center items-center">
          <span className="material-icons text-5xl text-red-500 mb-2">error_outline</span>
          <p className="text-red-500 font-medium">{error}</p>
        </div>
      </Card>
    );
  }

  return (
    <Card className="w-full bg-white rounded-lg shadow-sm overflow-hidden flex flex-col h-full">
      <div className="flex items-center justify-between border-b p-3">
        <h3 className="font-medium">Document Preview</h3>
      </div>
      <div className="flex-grow relative">
        <div className="absolute inset-0 overflow-auto">
          <div className="relative inline-block min-w-full">
            {imageUrl && (
              <img
                ref={imageRef}
                src={imageUrl}
                alt="Document Preview"
                className="max-w-full h-auto shadow-lg"
                crossOrigin="anonymous"
              />
            )}
            {highlights.map((highlight, index) => (
              <div
                key={index}
                className="absolute border-2 border-primary bg-primary bg-opacity-10 rounded-sm cursor-pointer transition-opacity hover:opacity-70"
                style={{
                  left: highlight.rect.x,
                  top: highlight.rect.y,
                  width: highlight.rect.width,
                  height: highlight.rect.height,
                }}
                onClick={() => onHighlightClick?.(highlight.fieldId)}
              />
            ))}
          </div>
        </div>
      </div>
    </Card>
  );
};

export default DocumentViewer;