import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useParams, useLocation } from 'wouter';
import ProgressStepper from '@/components/ProgressStepper';
import ExtractedDataForm from '@/components/ExtractedDataForm';
import NotificationToast from '@/components/NotificationToast';
import { Step } from '@/components/ProgressStepper';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { apiRequest } from '@/lib/queryClient';

const OCRValidation = () => {
  const { id } = useParams();
  const [, setLocation] = useLocation();
  const [ocrProgress, setOcrProgress] = useState(0);
  const [toastVisible, setToastVisible] = useState(false);
  const [toastInfo, setToastInfo] = useState({ title: '', message: '', variant: 'info' as 'success' | 'error' | 'warning' | 'info' });

  const { data: agreement, isLoading, error } = useQuery({
    queryKey: [`/api/agreements/${id}`],
    refetchInterval: (data) => {
      // If the agreement is still processing, refetch every 2 seconds
      if (data?.status === 'processing') return 2000;
      return false;
    },
  });

  useEffect(() => {
    if (agreement?.status === 'processing') {
      const interval = setInterval(() => {
        setOcrProgress(prev => {
          if (prev >= 95) return prev;
          return prev + 5;
        });
      }, 2000);
      
      return () => clearInterval(interval);
    } else if (agreement?.status === 'extraction_completed') {
      setOcrProgress(100);
      setToastInfo({
        title: 'OCR Processing Complete',
        message: 'Data has been extracted. Please review and validate.',
        variant: 'success'
      });
      setToastVisible(true);
    }
  }, [agreement?.status]);

  const getSteps = (): Step[] => {
    const status = agreement?.status || 'processing';
    
    return [
      {
        id: 'upload',
        label: 'Upload',
        icon: 'upload_file',
        status: 'completed'
      },
      {
        id: 'ocr',
        label: 'OCR Processing',
        icon: 'flash_on',
        status: status === 'processing' ? 'current' : 'completed'
      },
      {
        id: 'validation',
        label: 'Validation',
        icon: 'edit',
        status: status === 'extraction_completed' || status === 'validating' ? 'current' : 
                status === 'completed' ? 'completed' : 'upcoming'
      },
      {
        id: 'save',
        label: 'Save Data',
        icon: 'save',
        status: status === 'completed' ? 'completed' : 'upcoming'
      }
    ];
  };

  const getCurrentStep = (): number => {
    const status = agreement?.status || 'processing';
    
    switch (status) {
      case 'processing': return 1;
      case 'extraction_completed': 
      case 'validating': return 2;
      case 'completed': return 3;
      default: return 0;
    }
  };

  const handleBack = () => {
    setLocation('/');
  };

  if (isLoading) {
    return (
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <nav className="mb-5">
            <ol className="flex text-sm">
              <li className="flex items-center">
                <a href="/" className="text-primary hover:underline">Dashboard</a>
                <span className="material-icons text-gray-500 mx-1 text-sm">chevron_right</span>
              </li>
              <li>
                <span className="text-gray-700">Rent Agreement OCR</span>
              </li>
            </ol>
          </nav>
          <Button variant="outline" onClick={handleBack}>
            <span className="material-icons mr-1 text-sm">arrow_back</span>
            Back to Dashboard
          </Button>
        </div>
        
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
        </div>
      </div>
    );
  }

  if (error || !agreement) {
    return (
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <nav className="mb-5">
            <ol className="flex text-sm">
              <li className="flex items-center">
                <a href="/" className="text-primary hover:underline">Dashboard</a>
                <span className="material-icons text-gray-500 mx-1 text-sm">chevron_right</span>
              </li>
              <li>
                <span className="text-gray-700">Error</span>
              </li>
            </ol>
          </nav>
          <Button variant="outline" onClick={handleBack}>
            <span className="material-icons mr-1 text-sm">arrow_back</span>
            Back to Dashboard
          </Button>
        </div>
        
        <Card>
          <CardContent className="p-6 text-center">
            <span className="material-icons text-5xl text-red-500 mb-2">error_outline</span>
            <h2 className="text-xl font-bold mb-2">Error Loading Agreement</h2>
            <p className="text-gray-600 mb-4">
              {error instanceof Error ? error.message : "We couldn't load the agreement data. Please try again."}
            </p>
            <Button onClick={handleBack}>Return to Dashboard</Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <nav className="mb-5">
          <ol className="flex text-sm">
            <li className="flex items-center">
              <a href="/" className="text-primary hover:underline">Dashboard</a>
              <span className="material-icons text-gray-500 mx-1 text-sm">chevron_right</span>
            </li>
            <li>
              <span className="text-gray-700">Rent Agreement OCR</span>
            </li>
          </ol>
        </nav>
        <Button variant="outline" onClick={handleBack}>
          <span className="material-icons mr-1 text-sm">arrow_back</span>
          Back to Dashboard
        </Button>
      </div>
      
      <ProgressStepper 
        steps={getSteps()} 
        currentStep={getCurrentStep()}
        progress={agreement.status === 'processing' ? ocrProgress : undefined}
      />
      
      {agreement.status === 'processing' && (
        <Card>
          <CardContent className="p-10 text-center">
            <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-primary mx-auto mb-6"></div>
            <h2 className="text-xl font-bold mb-2">Processing Your Document</h2>
            <p className="text-gray-600 mb-4">
              We're using OCR to extract data from your rent agreement. This may take a minute...
            </p>
            <div className="w-full max-w-md mx-auto bg-gray-200 rounded-full h-2.5 mb-4">
              <div 
                className="bg-primary h-2.5 rounded-full" 
                style={{ width: `${ocrProgress}%` }}
              ></div>
            </div>
            <p className="text-sm text-gray-500">Processing: {ocrProgress}% complete</p>
          </CardContent>
        </Card>
      )}
      
      {(agreement.status === 'extraction_completed' || agreement.status === 'validating' || agreement.status === 'completed') && (
        <ExtractedDataForm 
          agreementId={id!}
          pdfUrl={`/api/agreements/${id}/pdf`}
          extractedData={agreement.extractedData}
          confidenceScores={agreement.confidenceScores}
          highlights={agreement.textPositions || []}
          suggestions={agreement.suggestions || {}}
        />
      )}
      
      <NotificationToast
        visible={toastVisible}
        title={toastInfo.title}
        message={toastInfo.message}
        variant={toastInfo.variant}
        icon={toastInfo.variant === 'success' ? 'check_circle' : 
              toastInfo.variant === 'error' ? 'error' : 
              toastInfo.variant === 'warning' ? 'warning' : 'info'}
        onClose={() => setToastVisible(false)}
      />
    </div>
  );
};

export default OCRValidation;
