import { useState } from 'react';
import FileUpload from '@/components/FileUpload';
import { Card, CardContent } from '@/components/ui/card';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'wouter';

const Home = () => {
  return (
    <div className="max-w-7xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Welcome to EZPG</h1>
        <p className="text-gray-600">Upload and process rent agreements to extract structured data</p>
      </div>

      {/* Recent agreements */}
      <RecentAgreements />

      {/* Upload section */}
      <div className="mt-10">
        <h2 className="text-xl font-semibold mb-4">Upload New Agreement</h2>
        <FileUpload />
      </div>

      {/* Features section */}
      <div className="mt-12">
        <h2 className="text-xl font-semibold mb-4">Features</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <FeatureCard 
            icon="document_scanner"
            title="Automated Extraction"
            description="OCR technology extracts key information from rent agreements automatically"
          />
          <FeatureCard 
            icon="edit_note"
            title="Validation Interface"
            description="Review and edit extracted data with our side-by-side validation tool"
          />
          <FeatureCard 
            icon="storage"
            title="Data Organization"
            description="Store all your agreements data in a structured, searchable format"
          />
        </div>
      </div>
    </div>
  );
};

const RecentAgreements = () => {
  const { data: agreements, isLoading } = useQuery({
    queryKey: ['/api/agreements/recent'],
    queryFn: async () => {
      const response = await fetch('/api/agreements/recent', {
        headers: {
          'Cache-Control': 'no-cache',
          'Pragma': 'no-cache'
        }
      });
      if (!response.ok) {
        throw new Error('Failed to fetch agreements');
      }
      const data = await response.json();
      return Array.isArray(data) ? data : [];
    },
    refetchOnMount: true,
    staleTime: 0
  });

  if (isLoading) {
    return (
      <div className="mt-6">
        <h2 className="text-xl font-semibold mb-4">Recent Agreements</h2>
        <Card>
          <CardContent className="p-6">
            <div className="h-16 flex items-center justify-center">
              <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-primary"></div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="mt-6">
        <h2 className="text-xl font-semibold mb-4">Recent Agreements</h2>
        <Card>
          <CardContent className="p-6">
            <div className="h-16 flex items-center justify-center">
              <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-primary"></div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  console.log('Agreements data:', agreements); // Debug log
  if (!agreements || !Array.isArray(agreements) || agreements.length === 0) {
    return (
      <div className="mt-6">
        <h2 className="text-xl font-semibold mb-4">Recent Agreements</h2>
        <Card>
          <CardContent className="p-6 text-center">
            <span className="material-icons text-4xl text-gray-300 mb-2">folder_open</span>
            <h3 className="text-lg font-medium mb-1">No agreements yet</h3>
            <p className="text-gray-500">Upload your first rent agreement to get started</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="mt-6">
      <h2 className="text-xl font-semibold mb-4">Recent Agreements</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {agreements.map((agreement: any) => (
          <div key={agreement.id} className="block">
            <Link href={`/ocr/${agreement.id}`}>
              <Card className="hover:shadow-md transition-shadow">
                <CardContent className="p-4">
                  <div className="flex items-center">
                    <span className="material-icons text-primary mr-3">description</span>
                    <div className="overflow-hidden">
                      <h3 className="font-medium truncate">{agreement.fileName}</h3>
                      <div className="flex text-xs text-gray-500 mt-1">
                        <span className="material-icons text-xs mr-1">calendar_today</span>
                        <span>{new Date(agreement.uploadedAt).toLocaleDateString()}</span>
                        <span className="mx-2">•</span>
                        <span className="material-icons text-xs mr-1">person</span>
                        <span className="truncate">{agreement.extractedData?.tenantName || 'Unknown tenant'}</span>
                      </div>
                      <div className="flex items-center mt-2">
                        <span className={`text-xs px-2 py-0.5 rounded-full ${
                          agreement.status === 'completed' ? 'bg-green-100 text-green-800' :
                          agreement.status === 'processing' ? 'bg-blue-100 text-blue-800' :
                          'bg-yellow-100 text-yellow-800'
                        }`}>
                          {agreement.status === 'completed' ? 'Completed' :
                           agreement.status === 'processing' ? 'Processing' : 'Pending Validation'}
                        </span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
};

const FeatureCard = ({ icon, title, description }: { icon: string, title: string, description: string }) => {
  return (
    <Card>
      <CardContent className="p-6">
        <div className="rounded-full bg-primary bg-opacity-10 w-12 h-12 flex items-center justify-center mb-4">
          <span className="material-icons text-primary">{icon}</span>
        </div>
        <h3 className="text-lg font-medium mb-2">{title}</h3>
        <p className="text-gray-600">{description}</p>
      </CardContent>
    </Card>
  );
};

export default Home;