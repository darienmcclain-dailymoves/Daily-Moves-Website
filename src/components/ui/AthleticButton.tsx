import { cn } from "@/lib/utils";
import { ButtonHTMLAttributes, forwardRef } from "react";

interface AthleticButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "outline" | "ghost";
  size?: "sm" | "md" | "lg";
}

const AthleticButton = forwardRef<HTMLButtonElement, AthleticButtonProps>(
  ({ className, variant = "primary", size = "md", children, ...props }, ref) => {
    const baseStyles = "inline-flex items-center justify-center gap-2 font-semibold uppercase tracking-wide transition-all duration-200 active:scale-95 disabled:opacity-50 disabled:pointer-events-none";
    
    const variants = {
      primary: "bg-primary text-primary-foreground hover:scale-105 hover:shadow-lg",
      outline: "bg-transparent text-foreground border-2 border-foreground hover:bg-foreground hover:text-background",
      ghost: "bg-transparent text-foreground hover:bg-muted",
    };
    
    const sizes = {
      sm: "px-4 py-2 text-xs rounded-full",
      md: "px-6 py-3 text-sm rounded-full",
      lg: "px-8 py-4 text-base rounded-full",
    };

    return (
      <button
        ref={ref}
        className={cn(baseStyles, variants[variant], sizes[size], className)}
        {...props}
      >
        {children}
      </button>
    );
  }
);

AthleticButton.displayName = "AthleticButton";

export { AthleticButton };
