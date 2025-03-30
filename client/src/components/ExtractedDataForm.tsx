import { useState } from 'react';
import ValidationForm from './forms/ValidationForm';
import DocumentViewer from './DocumentViewer';
import { RentAgreementData, FieldConfidence } from '@shared/schema';
import { apiRequest } from '@/lib/queryClient';
import { queryClient } from '@/lib/queryClient';
import type { Highlight } from '../../../types/highlights';

interface ExtractedDataFormProps {
  agreementId: string;
  pdfUrl: string;
  extractedData: Partial<RentAgreementData>;
  confidenceScores: Record<string, FieldConfidence>;
  highlights: Highlight[];
  suggestions: Record<string, string[]>;
}

const ExtractedDataForm: React.FC<ExtractedDataFormProps> = ({
  agreementId,
  pdfUrl,
  extractedData,
  confidenceScores,
  highlights,
  suggestions
}) => {
  const [data, setData] = useState<Partial<RentAgreementData>>(extractedData);
  const [focusedField, setFocusedField] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleFieldUpdate = (fieldId: string, value: string) => {
    setData(prev => ({
      ...prev,
      [fieldId]: value
    }));
  };

  const handleFieldFocus = (fieldId: string) => {
    setFocusedField(fieldId);
  };

  const handleHighlightClick = (fieldId: string) => {
    // Find the form element and focus it
    const element = document.getElementById(fieldId);
    if (element) {
      element.focus();
      setFocusedField(fieldId);
    }
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    try {
      await apiRequest('PUT', `/api/agreements/${agreementId}/validate`, data);
      queryClient.invalidateQueries({ queryKey: [`/api/agreements/${agreementId}`] });
    } finally {
      setSubmitting(false);
    }
  };

  const handleAcceptSuggestion = (fieldId: string, value: string) => {
    handleFieldUpdate(fieldId, value);
  };

  // Filter highlights to only show the one for the focused field
  const filteredHighlights = focusedField
    ? highlights.filter(h => h.fieldId === focusedField)
    : [];
  
  return (
    <div className="main-container flex flex-col md:flex-row gap-4">
      <div className="pdf-viewer w-full md:w-1/3 overflow-auto">
        <DocumentViewer 
          agreementId={agreementId}
          highlights={filteredHighlights}
          onHighlightClick={handleHighlightClick}
        />
      </div>
      
      <div className="form-container w-full md:w-2/3 flex-grow">
        <ValidationForm 
          data={data}
          confidence={confidenceScores}
          suggestions={suggestions}
          onFieldFocus={handleFieldFocus}
          onUpdate={handleFieldUpdate}
          onSubmit={handleSubmit}
          onAcceptSuggestion={handleAcceptSuggestion}
          submitting={submitting}
        />
      </div>
    </div>
  );
};

export default ExtractedDataForm;
