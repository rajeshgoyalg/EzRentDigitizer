
import { cn } from "@/lib/utils";

export type Step = {
  id: string;
  label: string;
  icon: string;
  status: 'completed' | 'current' | 'upcoming';
};

interface ProgressStepperProps {
  steps: Step[];
  currentStep: number;
  progress?: number;
}

const ProgressStepper = ({ steps, currentStep, progress }: ProgressStepperProps) => {
  return (
    <div className="bg-white rounded-lg shadow-sm p-1 mb-2">
      <div className="flex items-center justify-between mb-1">
        <h2 className="text-sm font-medium">Rent Agreement Processing</h2>
        <div className="flex items-center text-xs text-gray-500">
          <span className="material-icons text-sm mr-1">schedule</span>
          <span>Last updated: {new Date().toLocaleTimeString()}</span>
        </div>
      </div>
      
      <div className="relative">
        <div className="flex items-center justify-between">
          {steps.map((step, index) => (
            <div key={step.id} className="flex flex-col items-center relative z-10">
              <div 
                className={cn(
                  "w-6 h-6 rounded-full flex items-center justify-center",
                  step.status === 'completed' && "bg-primary text-white",
                  step.status === 'current' && "bg-primary text-white",
                  step.status === 'upcoming' && "border-2 border-gray-300 bg-white text-gray-500"
                )}
              >
                <span className="material-icons text-xs">
                  {step.status === 'completed' ? 'check' : step.icon}
                </span>
              </div>
              <p className={cn(
                "text-xs mt-1 font-medium",
                step.status === 'upcoming' && "text-gray-500"
              )}>
                {step.label}
              </p>
            </div>
          ))}
          
          {/* Progress bar connecting the steps */}
          <div className="absolute left-0 top-3 transform -translate-y-1/2 h-0.5 bg-gray-300 w-full z-0"></div>
          <div 
            className="absolute left-0 top-3 transform -translate-y-1/2 h-0.5 bg-primary z-0" 
            style={{ width: `${(currentStep / (steps.length - 1)) * 100}%` }}
          ></div>
        </div>
      </div>
      
      {/* OCR Processing Indication */}
      {currentStep === 1 && progress !== undefined && (
        <div className="bg-gray-50 p-2 rounded-md flex items-center mt-1">
          <span className="material-icons text-primary animate-pulse text-sm mr-2">autorenew</span>
          <div className="flex-grow">
            <div className="text-xs font-medium mb-0.5">OCR Processing</div>
            <div className="w-full h-1 bg-gray-200 rounded-full overflow-hidden">
              <div 
                className="bg-primary h-full transition-all duration-300 ease-in-out" 
                style={{ width: `${progress}%` }}
              ></div>
            </div>
          </div>
          <div className="text-xs font-medium text-primary ml-2">{progress}%</div>
        </div>
      )}
    </div>
  );
};

export default ProgressStepper;
