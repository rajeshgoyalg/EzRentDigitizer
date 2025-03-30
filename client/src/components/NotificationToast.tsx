import { useState, useEffect } from 'react';
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const notificationVariants = cva(
  "fixed bottom-4 right-4 p-4 rounded-lg shadow-lg flex items-center z-50",
  {
    variants: {
      variant: {
        success: "bg-green-500 text-white",
        error: "bg-red-500 text-white",
        warning: "bg-yellow-500 text-white",
        info: "bg-blue-500 text-white",
      }
    },
    defaultVariants: {
      variant: "info",
    },
  }
);

interface NotificationToastProps extends VariantProps<typeof notificationVariants> {
  title: string;
  message: string;
  icon?: string;
  duration?: number;
  onClose?: () => void;
  visible: boolean;
}

const NotificationToast = ({
  title,
  message,
  icon = "info",
  variant = "info",
  duration = 5000,
  onClose,
  visible
}: NotificationToastProps) => {
  const [isVisible, setIsVisible] = useState(visible);

  useEffect(() => {
    setIsVisible(visible);
    
    if (visible && duration > 0) {
      const timer = setTimeout(() => {
        setIsVisible(false);
        if (onClose) onClose();
      }, duration);
      
      return () => clearTimeout(timer);
    }
  }, [visible, duration, onClose]);

  if (!isVisible) return null;

  return (
    <div className={cn(notificationVariants({ variant }))}>
      <span className="material-icons mr-2">{icon}</span>
      <div>
        <div className="font-medium">{title}</div>
        <div className="text-sm">{message}</div>
      </div>
      <button 
        className="ml-4 text-white" 
        onClick={() => {
          setIsVisible(false);
          if (onClose) onClose();
        }}
      >
        <span className="material-icons">close</span>
      </button>
    </div>
  );
};

export default NotificationToast;
