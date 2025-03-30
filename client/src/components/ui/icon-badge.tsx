import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const iconBadgeVariants = cva(
  "inline-flex items-center justify-center rounded-full",
  {
    variants: {
      variant: {
        default: "bg-primary text-white",
        secondary: "bg-secondary text-white",
        success: "bg-green-500 text-white",
        warning: "bg-yellow-500 text-white",
        error: "bg-red-500 text-white",
        outline: "bg-transparent border border-gray-300 text-gray-700",
      },
      size: {
        default: "h-10 w-10",
        sm: "h-8 w-8",
        xs: "h-6 w-6",
        lg: "h-12 w-12",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

export interface IconBadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof iconBadgeVariants> {
  icon: string;
}

const IconBadge = React.forwardRef<HTMLDivElement, IconBadgeProps>(
  ({ className, variant, size, icon, ...props }, ref) => {
    return (
      <div
        className={cn(iconBadgeVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      >
        <span className="material-icons" style={{ fontSize: size === "xs" ? "16px" : size === "sm" ? "18px" : size === "lg" ? "24px" : "20px" }}>
          {icon}
        </span>
      </div>
    );
  }
);

IconBadge.displayName = "IconBadge";

export { IconBadge, iconBadgeVariants };
