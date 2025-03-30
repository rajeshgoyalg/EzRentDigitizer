
import { render, screen, waitFor } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import DocumentViewer from '../components/DocumentViewer';

describe('DocumentViewer Image Preview', () => {
  const mockAgreementId = 123;
  const mockHighlights = [];
  const mockOnHighlightClick = vi.fn();

  it('should show loading state initially', () => {
    render(
      <DocumentViewer 
        agreementId={mockAgreementId}
        highlights={mockHighlights}
        onHighlightClick={mockOnHighlightClick}
      />
    );
    
    expect(screen.getByText('Loading preview...')).toBeInTheDocument();
  });

  it('should display image when preview URL is valid', async () => {
    global.fetch = vi.fn().mockImplementation(() => 
      Promise.resolve({
        ok: true,
      })
    );

    render(
      <DocumentViewer 
        agreementId={mockAgreementId}
        highlights={mockHighlights}
        onHighlightClick={mockOnHighlightClick}
      />
    );

    await waitFor(() => {
      const img = screen.getByAltText('Document Preview');
      expect(img).toBeInTheDocument();
      expect(img.getAttribute('src')).toBe(`/api/agreements/${mockAgreementId}/image-preview`);
    });
  });

  it('should show error message when image fails to load', async () => {
    global.fetch = vi.fn().mockImplementation(() => 
      Promise.resolve({
        ok: false,
      })
    );

    render(
      <DocumentViewer 
        agreementId={mockAgreementId}
        highlights={mockHighlights}
        onHighlightClick={mockOnHighlightClick}
      />
    );

    await waitFor(() => {
      expect(screen.getByText('Failed to load image preview')).toBeInTheDocument();
    });
  });

  it('should show no preview message when no image URL is provided', () => {
    render(
      <DocumentViewer 
        agreementId={undefined}
        highlights={mockHighlights}
        onHighlightClick={mockOnHighlightClick}
      />
    );

    expect(screen.getByText('No preview available')).toBeInTheDocument();
  });
});
