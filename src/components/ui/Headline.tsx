import { cn } from "@/lib/utils";
import { HTMLAttributes, forwardRef } from "react";

type HeadlineLevel = "h1" | "h2" | "h3" | "h4";

interface HeadlineProps extends HTMLAttributes<HTMLHeadingElement> {
  as?: HeadlineLevel;
  size?: "xs" | "sm" | "md" | "lg" | "xl" | "2xl";
}

const sizeClasses = {
  xs: "text-lg",
  sm: "text-xl",
  md: "text-2xl",
  lg: "text-3xl md:text-4xl",
  xl: "text-4xl md:text-5xl",
  "2xl": "text-5xl md:text-6xl lg:text-7xl",
};

const Headline = forwardRef<HTMLHeadingElement, HeadlineProps>(
  ({ as: Component = "h2", size = "lg", className, children, ...props }, ref) => {
    return (
      <Component
        ref={ref}
        className={cn(
          "font-display tracking-wide",
          sizeClasses[size],
          className
        )}
        {...props}
      >
        {children}
      </Component>
    );
  }
);

Headline.displayName = "Headline";

export { Headline };
