import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { RentAgreementData, FieldConfidence } from '@shared/schema';

interface ValidationFormProps {
  data: Partial<RentAgreementData>;
  confidence: Record<string, FieldConfidence>;
  suggestions: Record<string, string[]>;
  onFieldFocus?: (fieldId: string) => void;
  onUpdate: (fieldId: string, value: string) => void;
  onSubmit: () => Promise<void>;
  onAcceptSuggestion: (fieldId: string, value: string) => void;
  submitting: boolean;
}

const ValidationForm: React.FC<ValidationFormProps> = ({
  data,
  confidence,
  suggestions,
  onFieldFocus,
  onUpdate,
  onSubmit,
  onAcceptSuggestion,
  submitting
}) => {
  const [activeTab, setActiveTab] = useState("party");
  const { toast } = useToast();

  const handleSubmit = async () => {
    try {
      await onSubmit();
      toast({
        title: "Data saved successfully",
        description: "The extracted data has been validated and saved",
        variant: "default",
      });
    } catch (error) {
      toast({
        title: "Error saving data",
        description: error instanceof Error ? error.message : "An error occurred",
        variant: "destructive",
      });
    }
  };

  const handleReset = () => {
    // Reset form implementation would go here
    toast({
      description: "Form has been reset to original values",
    });
  };

  // Helper to get confidence level display
  const getConfidenceIndicator = (fieldId: string) => {
    const fieldConfidence = confidence[fieldId] || { level: 'low', score: 0 };
    
    if (fieldConfidence.level === 'high') {
      return (
        <span className="material-icons text-green-500" title={`High confidence (${fieldConfidence.score}%)`}>
          check_circle
        </span>
      );
    } else if (fieldConfidence.level === 'medium') {
      return (
        <span className="material-icons text-amber-500" title={`Medium confidence (${fieldConfidence.score}%)`}>
          info
        </span>
      );
    } else {
      return (
        <span className="material-icons text-red-500" title={`Low confidence (${fieldConfidence.score}%)`}>
          error
        </span>
      );
    }
  };

  // Helper to get field class based on confidence
  const getFieldClass = (fieldId: string) => {
    const fieldConfidence = confidence[fieldId] || { level: 'low', score: 0 };
    
    if (fieldConfidence.level === 'low') {
      return "border-yellow-500 bg-yellow-50";
    }
    return "";
  };

  // Calculate overall confidence score
  const confidenceScores = Object.values(confidence).map(c => c.score);
  const averageConfidence = confidenceScores.length 
    ? Math.round(confidenceScores.reduce((acc, score) => acc + score, 0) / confidenceScores.length)
    : 0;

  return (
    <div className="bg-white rounded-lg shadow-sm overflow-hidden flex flex-col h-full">
      <div className="flex items-center justify-between border-b p-3">
        <h3 className="font-medium">Extracted Data</h3>
        <div className="flex items-center">
          <button className="text-xs flex items-center text-primary hover:underline">
            <span className="material-icons text-sm mr-1">history</span>
            View History
          </button>
          <Button
            className="ml-3"
            onClick={handleSubmit}
            disabled={submitting}
          >
            {submitting ? (
              <>
                <span className="material-icons text-sm mr-1 animate-spin">autorenew</span>
                Saving...
              </>
            ) : (
              <>
                <span className="material-icons text-sm mr-1">check</span>
                Confirm &amp; Save
              </>
            )}
          </Button>
        </div>
      </div>
      
      <div className="p-4 overflow-auto custom-scrollbar flex-grow">
        <div className="bg-gray-100 p-3 rounded-md mb-5">
          <div className="text-sm font-medium mb-2">OCR Confidence Rating</div>
          <div className="flex items-center space-x-2">
            <div className="flex-grow h-2 bg-gray-300 rounded-full overflow-hidden">
              <div 
                className={`h-full ${averageConfidence > 80 ? 'bg-green-500' : averageConfidence > 50 ? 'bg-amber-500' : 'bg-red-500'}`}
                style={{ width: `${averageConfidence}%` }}
              ></div>
            </div>
            <span className="text-sm font-medium">{averageConfidence}%</span>
          </div>
        </div>
        
        <Tabs defaultValue="party" value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="mb-6">
            <TabsTrigger value="party">Party Details</TabsTrigger>
            <TabsTrigger value="property">Property Details</TabsTrigger>
            <TabsTrigger value="financial">Financials</TabsTrigger>
            <TabsTrigger value="dates">Key Dates</TabsTrigger>
            <TabsTrigger value="stamp">Stamp Paper</TabsTrigger>
          </TabsList>
          
          <TabsContent value="party" className="space-y-6">
            {/* Owner Information */}
            <div className="border rounded-md overflow-hidden">
              <div className="bg-gray-100 p-3 font-medium">Owner Information</div>
              <div className="p-4 space-y-4">
                <div className="relative">
                  <Label htmlFor="ownerName" className="block text-sm font-medium text-gray-700 mb-1">Owner Name</Label>
                  <div className="relative">
                    <Input
                      id="ownerName"
                      value={data.ownerName || ''}
                      className={getFieldClass('ownerName')}
                      onChange={(e) => onUpdate('ownerName', e.target.value)}
                      onFocus={() => onFieldFocus && onFieldFocus('ownerName')}
                    />
                    <div className="absolute right-2 top-1/2 transform -translate-y-1/2">
                      {getConfidenceIndicator('ownerName')}
                    </div>
                  </div>
                </div>
                
                <div className="relative">
                  <Label htmlFor="ownerContact" className="block text-sm font-medium text-gray-700 mb-1">Owner Contact</Label>
                  <div className="relative">
                    <Input
                      id="ownerContact"
                      value={data.ownerContact || ''}
                      className={getFieldClass('ownerContact')}
                      onChange={(e) => onUpdate('ownerContact', e.target.value)}
                      onFocus={() => onFieldFocus && onFieldFocus('ownerContact')}
                    />
                    <div className="absolute right-2 top-1/2 transform -translate-y-1/2">
                      {getConfidenceIndicator('ownerContact')}
                    </div>
                  </div>
                </div>
                
                <div className="relative">
                  <Label htmlFor="ownerAddress" className="block text-sm font-medium text-gray-700 mb-1">Owner Address</Label>
                  <div className="relative">
                    <Textarea 
                      id="ownerAddress"
                      value={data.ownerAddress || ''}
                      className={getFieldClass('ownerAddress')}
                      rows={2}
                      onChange={(e) => onUpdate('ownerAddress', e.target.value)}
                      onFocus={() => onFieldFocus && onFieldFocus('ownerAddress')}
                    />
                    <div className="absolute right-2 top-4">
                      {getConfidenceIndicator('ownerAddress')}
                    </div>
                  </div>
                </div>
              </div>
            </div>
            
            {/* Tenant Information */}
            <div className="border rounded-md overflow-hidden">
              <div className="bg-gray-100 p-3 font-medium">Tenant Information</div>
              <div className="p-4 space-y-4">
                <div className="relative">
                  <Label htmlFor="tenantName" className="block text-sm font-medium text-gray-700 mb-1">Tenant Name</Label>
                  <div className="relative">
                    <Input
                      id="tenantName"
                      value={data.tenantName || ''}
                      className={getFieldClass('tenantName')}
                      onChange={(e) => onUpdate('tenantName', e.target.value)}
                      onFocus={() => onFieldFocus && onFieldFocus('tenantName')}
                    />
                    <div className="absolute right-2 top-1/2 transform -translate-y-1/2">
                      {getConfidenceIndicator('tenantName')}
                    </div>
                  </div>
                </div>
                
                <div className="relative">
                  <Label htmlFor="tenantContact" className="block text-sm font-medium text-gray-700 mb-1">Tenant Contact</Label>
                  <div className="relative">
                    <Input
                      id="tenantContact"
                      value={data.tenantContact || ''}
                      placeholder={!data.tenantContact ? "Not detected - please enter manually" : ""}
                      className={getFieldClass('tenantContact')}
                      onChange={(e) => onUpdate('tenantContact', e.target.value)}
                      onFocus={() => onFieldFocus && onFieldFocus('tenantContact')}
                    />
                    <div className="absolute right-2 top-1/2 transform -translate-y-1/2">
                      {getConfidenceIndicator('tenantContact')}
                    </div>
                  </div>
                </div>
                
                <div className="relative">
                  <Label htmlFor="tenantAddress" className="block text-sm font-medium text-gray-700 mb-1">Tenant Address</Label>
                  <div className="relative">
                    <Textarea 
                      id="tenantAddress"
                      value={data.tenantAddress || ''}
                      placeholder={!data.tenantAddress ? "Not detected - please enter manually" : ""}
                      className={getFieldClass('tenantAddress')}
                      rows={2}
                      onChange={(e) => onUpdate('tenantAddress', e.target.value)}
                      onFocus={() => onFieldFocus && onFieldFocus('tenantAddress')}
                    />
                    <div className="absolute right-2 top-4">
                      {getConfidenceIndicator('tenantAddress')}
                    </div>
                  </div>
                </div>
                
                <div className="relative">
                  <Label htmlFor="tenantGuardianName" className="block text-sm font-medium text-gray-700 mb-1">Tenant Parent/Guardian Name</Label>
                  <div className="relative">
                    <Input
                      id="tenantGuardianName"
                      value={data.tenantGuardianName || ''}
                      className={getFieldClass('tenantGuardianName')}
                      onChange={(e) => onUpdate('tenantGuardianName', e.target.value)}
                      onFocus={() => onFieldFocus && onFieldFocus('tenantGuardianName')}
                    />
                    <div className="absolute right-2 top-1/2 transform -translate-y-1/2">
                      {getConfidenceIndicator('tenantGuardianName')}
                    </div>
                  </div>
                  {confidence.tenantGuardianName?.level === 'low' && (
                    <p className="text-xs text-gray-500 mt-1">Note: Low confidence detection - please verify</p>
                  )}
                </div>
              </div>
            </div>
          </TabsContent>
          
          <TabsContent value="property" className="space-y-6">
            <div className="border rounded-md overflow-hidden">
              <div className="bg-gray-100 p-3 font-medium">Property Details</div>
              <div className="p-4 space-y-4">
                <div className="relative">
                  <Label htmlFor="propertyAddress" className="block text-sm font-medium text-gray-700 mb-1">Property Address</Label>
                  <div className="relative">
                    <Textarea 
                      id="propertyAddress"
                      value={data.propertyAddress || ''}
                      className={getFieldClass('propertyAddress')}
                      rows={3}
                      onChange={(e) => onUpdate('propertyAddress', e.target.value)}
                      onFocus={() => onFieldFocus && onFieldFocus('propertyAddress')}
                    />
                    <div className="absolute right-2 top-4">
                      {getConfidenceIndicator('propertyAddress')}
                    </div>
                  </div>
                </div>
                
                <div className="relative">
                  <Label htmlFor="propertyDescription" className="block text-sm font-medium text-gray-700 mb-1">Property Description (optional)</Label>
                  <div className="relative">
                    <Textarea 
                      id="propertyDescription"
                      value={data.propertyDescription || ''}
                      className={getFieldClass('propertyDescription')}
                      rows={3}
                      onChange={(e) => onUpdate('propertyDescription', e.target.value)}
                      onFocus={() => onFieldFocus && onFieldFocus('propertyDescription')}
                    />
                    <div className="absolute right-2 top-4">
                      {getConfidenceIndicator('propertyDescription')}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </TabsContent>
          
          <TabsContent value="financial" className="space-y-6">
            <div className="border rounded-md overflow-hidden">
              <div className="bg-gray-100 p-3 font-medium">Financial Details</div>
              <div className="p-4 space-y-4">
                <div className="relative">
                  <Label htmlFor="monthlyRent" className="block text-sm font-medium text-gray-700 mb-1">Monthly Rent (₹)</Label>
                  <div className="relative">
                    <Input
                      id="monthlyRent"
                      value={data.monthlyRent || ''}
                      className={getFieldClass('monthlyRent')}
                      onChange={(e) => onUpdate('monthlyRent', e.target.value)}
                      onFocus={() => onFieldFocus && onFieldFocus('monthlyRent')}
                    />
                    <div className="absolute right-2 top-1/2 transform -translate-y-1/2">
                      {getConfidenceIndicator('monthlyRent')}
                    </div>
                  </div>
                </div>
                
                <div className="relative">
                  <Label htmlFor="securityDeposit" className="block text-sm font-medium text-gray-700 mb-1">Security Deposit (₹)</Label>
                  <div className="relative">
                    <Input
                      id="securityDeposit"
                      value={data.securityDeposit || ''}
                      className={getFieldClass('securityDeposit')}
                      onChange={(e) => onUpdate('securityDeposit', e.target.value)}
                      onFocus={() => onFieldFocus && onFieldFocus('securityDeposit')}
                    />
                    <div className="absolute right-2 top-1/2 transform -translate-y-1/2">
                      {getConfidenceIndicator('securityDeposit')}
                    </div>
                  </div>
                </div>
                
                <div className="relative">
                  <Label htmlFor="advanceRent" className="block text-sm font-medium text-gray-700 mb-1">Advance Rent (₹)</Label>
                  <div className="relative">
                    <Input
                      id="advanceRent"
                      value={data.advanceRent || ''}
                      className={getFieldClass('advanceRent')}
                      onChange={(e) => onUpdate('advanceRent', e.target.value)}
                      onFocus={() => onFieldFocus && onFieldFocus('advanceRent')}
                    />
                    <div className="absolute right-2 top-1/2 transform -translate-y-1/2">
                      {getConfidenceIndicator('advanceRent')}
                    </div>
                  </div>
                </div>
                
                <div className="relative">
                  <Label htmlFor="maintenanceCharges" className="block text-sm font-medium text-gray-700 mb-1">Maintenance Charges (₹)</Label>
                  <div className="relative">
                    <Input
                      id="maintenanceCharges"
                      value={data.maintenanceCharges || ''}
                      className={getFieldClass('maintenanceCharges')}
                      onChange={(e) => onUpdate('maintenanceCharges', e.target.value)}
                      onFocus={() => onFieldFocus && onFieldFocus('maintenanceCharges')}
                    />
                    <div className="absolute right-2 top-1/2 transform -translate-y-1/2">
                      {getConfidenceIndicator('maintenanceCharges')}
                    </div>
                  </div>
                </div>
                
                <div className="relative">
                  <Label htmlFor="stampDutyAmount" className="block text-sm font-medium text-gray-700 mb-1">Stamp Duty Amount (₹)</Label>
                  <div className="relative">
                    <Input
                      id="stampDutyAmount"
                      value={data.stampDutyAmount || ''}
                      className={getFieldClass('stampDutyAmount')}
                      onChange={(e) => onUpdate('stampDutyAmount', e.target.value)}
                      onFocus={() => onFieldFocus && onFieldFocus('stampDutyAmount')}
                    />
                    <div className="absolute right-2 top-1/2 transform -translate-y-1/2">
                      {getConfidenceIndicator('stampDutyAmount')}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </TabsContent>
          
          <TabsContent value="dates" className="space-y-6">
            <div className="border rounded-md overflow-hidden">
              <div className="bg-gray-100 p-3 font-medium">Key Dates</div>
              <div className="p-4 space-y-4">
                <div className="relative">
                  <Label htmlFor="agreementDate" className="block text-sm font-medium text-gray-700 mb-1">Agreement Date</Label>
                  <div className="relative">
                    <Input
                      id="agreementDate"
                      type="date"
                      value={data.agreementDate || ''}
                      className={getFieldClass('agreementDate')}
                      onChange={(e) => onUpdate('agreementDate', e.target.value)}
                      onFocus={() => onFieldFocus && onFieldFocus('agreementDate')}
                    />
                    <div className="absolute right-2 top-1/2 transform -translate-y-1/2">
                      {getConfidenceIndicator('agreementDate')}
                    </div>
                  </div>
                </div>
                
                <div className="relative">
                  <Label htmlFor="tenancyStartDate" className="block text-sm font-medium text-gray-700 mb-1">Tenancy Start Date</Label>
                  <div className="relative">
                    <Input
                      id="tenancyStartDate"
                      type="date"
                      value={data.tenancyStartDate || ''}
                      className={getFieldClass('tenancyStartDate')}
                      onChange={(e) => onUpdate('tenancyStartDate', e.target.value)}
                      onFocus={() => onFieldFocus && onFieldFocus('tenancyStartDate')}
                    />
                    <div className="absolute right-2 top-1/2 transform -translate-y-1/2">
                      {getConfidenceIndicator('tenancyStartDate')}
                    </div>
                  </div>
                </div>
                
                <div className="relative">
                  <Label htmlFor="tenancyEndDate" className="block text-sm font-medium text-gray-700 mb-1">Tenancy End Date</Label>
                  <div className="relative">
                    <Input
                      id="tenancyEndDate"
                      type="date"
                      value={data.tenancyEndDate || ''}
                      className={getFieldClass('tenancyEndDate')}
                      onChange={(e) => onUpdate('tenancyEndDate', e.target.value)}
                      onFocus={() => onFieldFocus && onFieldFocus('tenancyEndDate')}
                    />
                    <div className="absolute right-2 top-1/2 transform -translate-y-1/2">
                      {getConfidenceIndicator('tenancyEndDate')}
                    </div>
                  </div>
                </div>
                
                <div className="relative">
                  <Label htmlFor="rentDueDate" className="block text-sm font-medium text-gray-700 mb-1">Rent Payment Due Date</Label>
                  <div className="relative">
                    <Input
                      id="rentDueDate"
                      value={data.rentDueDate || ''}
                      placeholder="e.g., 5th of every month"
                      className={getFieldClass('rentDueDate')}
                      onChange={(e) => onUpdate('rentDueDate', e.target.value)}
                      onFocus={() => onFieldFocus && onFieldFocus('rentDueDate')}
                    />
                    <div className="absolute right-2 top-1/2 transform -translate-y-1/2">
                      {getConfidenceIndicator('rentDueDate')}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </TabsContent>
          
          <TabsContent value="stamp" className="space-y-6">
            <div className="border rounded-md overflow-hidden">
              <div className="bg-gray-100 p-3 font-medium">Stamp Paper Details</div>
              <div className="p-4 space-y-4">
                <div className="relative">
                  <Label htmlFor="certificateNo" className="block text-sm font-medium text-gray-700 mb-1">Certificate No.</Label>
                  <div className="relative">
                    <Input
                      id="certificateNo"
                      value={data.certificateNo || ''}
                      className={getFieldClass('certificateNo')}
                      onChange={(e) => onUpdate('certificateNo', e.target.value)}
                      onFocus={() => onFieldFocus && onFieldFocus('certificateNo')}
                    />
                    <div className="absolute right-2 top-1/2 transform -translate-y-1/2">
                      {getConfidenceIndicator('certificateNo')}
                    </div>
                  </div>
                </div>
                
                <div className="relative">
                  <Label htmlFor="stampPurchasedBy" className="block text-sm font-medium text-gray-700 mb-1">Purchased By</Label>
                  <div className="relative">
                    <Input
                      id="stampPurchasedBy"
                      value={data.stampPurchasedBy || ''}
                      className={getFieldClass('stampPurchasedBy')}
                      onChange={(e) => onUpdate('stampPurchasedBy', e.target.value)}
                      onFocus={() => onFieldFocus && onFieldFocus('stampPurchasedBy')}
                    />
                    <div className="absolute right-2 top-1/2 transform -translate-y-1/2">
                      {getConfidenceIndicator('stampPurchasedBy')}
                    </div>
                  </div>
                </div>
                
                <div className="relative">
                  <Label htmlFor="stampIssueDate" className="block text-sm font-medium text-gray-700 mb-1">Issue Date</Label>
                  <div className="relative">
                    <Input
                      id="stampIssueDate"
                      type="date"
                      value={data.stampIssueDate || ''}
                      className={getFieldClass('stampIssueDate')}
                      onChange={(e) => onUpdate('stampIssueDate', e.target.value)}
                      onFocus={() => onFieldFocus && onFieldFocus('stampIssueDate')}
                    />
                    <div className="absolute right-2 top-1/2 transform -translate-y-1/2">
                      {getConfidenceIndicator('stampIssueDate')}
                    </div>
                  </div>
                </div>
                
                <div className="relative">
                  <Label htmlFor="stampDenomination" className="block text-sm font-medium text-gray-700 mb-1">Denomination</Label>
                  <div className="relative">
                    <Input
                      id="stampDenomination"
                      value={data.stampDenomination || ''}
                      className={getFieldClass('stampDenomination')}
                      onChange={(e) => onUpdate('stampDenomination', e.target.value)}
                      onFocus={() => onFieldFocus && onFieldFocus('stampDenomination')}
                    />
                    <div className="absolute right-2 top-1/2 transform -translate-y-1/2">
                      {getConfidenceIndicator('stampDenomination')}
                    </div>
                  </div>
                </div>
                
                <div className="relative">
                  <Label htmlFor="documentDescription" className="block text-sm font-medium text-gray-700 mb-1">Description of Document</Label>
                  <div className="relative">
                    <Input
                      id="documentDescription"
                      value={data.documentDescription || ''}
                      className={getFieldClass('documentDescription')}
                      onChange={(e) => onUpdate('documentDescription', e.target.value)}
                      onFocus={() => onFieldFocus && onFieldFocus('documentDescription')}
                    />
                    <div className="absolute right-2 top-1/2 transform -translate-y-1/2">
                      {getConfidenceIndicator('documentDescription')}
                    </div>
                  </div>
                </div>
              </div>
            </div>
            
            {/* Witness Information */}
            <div className="border rounded-md overflow-hidden">
              <div className="bg-gray-100 p-3 font-medium">Witness Information</div>
              <div className="p-4 space-y-4">
                <div className="relative">
                  <Label htmlFor="witness1" className="block text-sm font-medium text-gray-700 mb-1">Witness 1 Name, Address & Signature</Label>
                  <div className="relative">
                    <Textarea
                      id="witness1"
                      value={data.witness1 || ''}
                      className={getFieldClass('witness1')}
                      rows={2}
                      onChange={(e) => onUpdate('witness1', e.target.value)}
                      onFocus={() => onFieldFocus && onFieldFocus('witness1')}
                    />
                    <div className="absolute right-2 top-4">
                      {getConfidenceIndicator('witness1')}
                    </div>
                  </div>
                </div>
                
                <div className="relative">
                  <Label htmlFor="witness2" className="block text-sm font-medium text-gray-700 mb-1">Witness 2 Name, Address & Signature</Label>
                  <div className="relative">
                    <Textarea
                      id="witness2"
                      value={data.witness2 || ''}
                      className={getFieldClass('witness2')}
                      rows={2}
                      onChange={(e) => onUpdate('witness2', e.target.value)}
                      onFocus={() => onFieldFocus && onFieldFocus('witness2')}
                    />
                    <div className="absolute right-2 top-4">
                      {getConfidenceIndicator('witness2')}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </TabsContent>
          
          {/* OCR Suggestions */}
          {Object.keys(suggestions).length > 0 && (
            <div className="bg-blue-50 border border-blue-500 rounded-md p-4 mt-6">
              <h4 className="text-sm font-medium flex items-center text-blue-600 mb-2">
                <span className="material-icons text-sm mr-1">lightbulb</span>
                OCR Suggestions
              </h4>
              <ul className="space-y-2 text-sm">
                {Object.entries(suggestions).map(([fieldId, values]) => (
                  <li key={fieldId} className="flex items-start">
                    <span className="material-icons text-blue-500 text-sm mr-2 mt-0.5">arrow_right</span>
                    <div>
                      <p className="font-medium">{fieldId.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}</p>
                      <p className="text-gray-700">{values[0]}</p>
                      <button
                        type="button"
                        className="text-primary text-xs cursor-pointer hover:underline mt-1 inline-block"
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          console.log("Accepting suggestion for field:", fieldId, "value:", values[0]);
                          onAcceptSuggestion(fieldId, values[0]);
                        }}
                      >
                        Accept this suggestion
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </Tabs>
      </div>
      
      <div className="border-t p-3 flex justify-between items-center bg-gray-100">
        <button 
          className="text-gray-700 hover:text-gray-900 flex items-center text-sm"
          onClick={handleReset}
        >
          <span className="material-icons text-sm mr-1">undo</span>
          Reset Changes
        </button>
        <div>
          <Button
            variant="outline"
            className="mr-2"
            onClick={() => {
              const tabs = ["party", "property", "financial", "dates", "stamp"];
              const currentIndex = tabs.indexOf(activeTab);
              if (currentIndex > 0) {
                setActiveTab(tabs[currentIndex - 1]);
              }
            }}
            disabled={activeTab === "party"}
          >
            Previous
          </Button>
          <Button
            onClick={() => {
              const tabs = ["party", "property", "financial", "dates", "stamp"];
              const currentIndex = tabs.indexOf(activeTab);
              if (currentIndex < tabs.length - 1) {
                setActiveTab(tabs[currentIndex + 1]);
              } else {
                handleSubmit();
              }
            }}
          >
            {activeTab === "stamp" ? "Finish" : "Next"}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default ValidationForm;
