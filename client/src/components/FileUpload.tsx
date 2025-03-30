import { useState, useCallback } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useLocation } from "wouter";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const FileUpload = () => {
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const { toast } = useToast();
  const [, setLocation] = useLocation();

  const handleDragOver = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setDragging(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setDragging(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const file = e.dataTransfer.files[0];
      if (file.type === "application/pdf") {
        setPdfFile(file);
      } else if (file.type.startsWith("image/")) {
        setImageFile(file);
      } else {
        toast({
          title: "Invalid file format",
          description: "Please upload a PDF file or an image file.",
          variant: "destructive"
        });
      }
    }
  }, [toast]);

  const handlePdfChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];
      if (file.type === "application/pdf") {
        setPdfFile(file);
      } else {
        toast({
          title: "Invalid file format",
          description: "Please upload a PDF file.",
          variant: "destructive"
        });
      }
    }
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];
      if (file.type.startsWith("image/")) {
        setImageFile(file);
      } else {
        toast({
          title: "Invalid file format",
          description: "Please upload an image file (JPG, PNG, etc.).",
          variant: "destructive"
        });
      }
    }
  };

  const handleUpload = async () => {
    if (!pdfFile) {
      toast({
        title: "Missing Required File",
        description: "Please upload a PDF file of the rent agreement for OCR processing.",
        variant: "destructive"
      });
      return;
    }

    setUploading(true);
    
    try {
      const formData = new FormData();
      formData.append("pdfFile", pdfFile);
      
      // Add image file if available
      if (imageFile) {
        formData.append("imageFile", imageFile);
      }

      const response = await fetch("/api/agreements/upload", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        throw new Error("Failed to upload file");
      }

      const data = await response.json();
      
      toast({
        title: "Upload Successful",
        description: "Your files have been uploaded and OCR processing has started.",
      });

      setLocation(`/ocr/${data.id}`);
    } catch (error) {
      toast({
        title: "Upload Failed",
        description: error instanceof Error ? error.message : "An error occurred during upload",
        variant: "destructive"
      });
    } finally {
      setUploading(false);
    }
  };

  return (
    <Card className="w-full max-w-4xl mx-auto">
      <CardContent className="p-6">
        <h2 className="text-2xl font-bold mb-6 text-center">Upload Rent Agreement</h2>
        
        <Tabs defaultValue="document" className="w-full">
          <TabsList className="grid w-full grid-cols-2 mb-6">
            <TabsTrigger value="document">
              <span className="material-icons mr-2">description</span>
              PDF Document (Required)
            </TabsTrigger>
            <TabsTrigger value="image">
              <span className="material-icons mr-2">image</span>
              Image Preview (Optional)
            </TabsTrigger>
          </TabsList>
          
          <TabsContent value="document">
            <div 
              className={`border-2 border-dashed rounded-lg p-8 text-center ${dragging ? 'border-primary bg-blue-50' : 'border-gray-300'}`}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
            >
              <span className="material-icons text-4xl text-gray-400 mb-2">description</span>
              <h3 className="text-lg font-medium mb-2">Drag & Drop PDF Document</h3>
              <p className="text-sm text-gray-500 mb-4">Upload the PDF file for OCR processing</p>
              
              <input
                id="pdf-upload"
                type="file"
                accept=".pdf"
                className="hidden"
                onChange={handlePdfChange}
              />
              
              <Button 
                variant="outline" 
                className="mb-4"
                onClick={() => document.getElementById('pdf-upload')?.click()}
              >
                <span className="material-icons mr-2 text-sm">upload_file</span>
                Browse PDF Files
              </Button>
              
              {pdfFile && (
                <div className="mt-4">
                  <div className="flex items-center bg-gray-100 p-3 rounded">
                    <span className="material-icons text-primary mr-2">description</span>
                    <div className="flex-1 truncate text-left">
                      <p className="font-medium truncate">{pdfFile.name}</p>
                      <p className="text-xs text-gray-500">{(pdfFile.size / 1024).toFixed(2)} KB</p>
                    </div>
                    <button 
                      className="text-gray-500 hover:text-red-500"
                      onClick={() => setPdfFile(null)}
                    >
                      <span className="material-icons">close</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </TabsContent>
          
          <TabsContent value="image">
            <div 
              className={`border-2 border-dashed rounded-lg p-8 text-center ${dragging ? 'border-primary bg-blue-50' : 'border-gray-300'}`}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
            >
              <span className="material-icons text-4xl text-gray-400 mb-2">image</span>
              <h3 className="text-lg font-medium mb-2">Drag & Drop Image</h3>
              <p className="text-sm text-gray-500 mb-4">Upload an image for clearer document preview</p>
              
              <input
                id="image-upload"
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleImageChange}
              />
              
              <Button 
                variant="outline" 
                className="mb-4"
                onClick={() => document.getElementById('image-upload')?.click()}
              >
                <span className="material-icons mr-2 text-sm">upload_file</span>
                Browse Image Files
              </Button>
              
              {imageFile && (
                <div className="mt-4">
                  <div className="flex items-center bg-gray-100 p-3 rounded">
                    <span className="material-icons text-primary mr-2">image</span>
                    <div className="flex-1 truncate text-left">
                      <p className="font-medium truncate">{imageFile.name}</p>
                      <p className="text-xs text-gray-500">{(imageFile.size / 1024).toFixed(2)} KB</p>
                    </div>
                    <button 
                      className="text-gray-500 hover:text-red-500"
                      onClick={() => setImageFile(null)}
                    >
                      <span className="material-icons">close</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </TabsContent>
        </Tabs>
        
        <div className="mt-6 border-t pt-6">
          <div className="bg-gray-50 p-4 rounded-lg mb-4">
            <h4 className="font-medium mb-2 flex items-center">
              <span className="material-icons text-primary mr-2">info</span>
              Why upload both files?
            </h4>
            <p className="text-sm text-gray-600">
              The PDF is required for OCR data extraction, while the optional image file provides a clearer preview 
              when validating and editing the extracted data. For best results, upload both.
            </p>
          </div>
          
          <Button 
            className="w-full"
            size="lg"
            onClick={handleUpload}
            disabled={uploading || !pdfFile}
          >
            {uploading ? (
              <>
                <span className="material-icons animate-spin mr-2">autorenew</span>
                Uploading and Processing...
              </>
            ) : (
              <>
                <span className="material-icons mr-2">flash_on</span>
                {pdfFile ? "Start OCR Processing" : "Please Upload PDF File"}
              </>
            )}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

export default FileUpload;
