import { cn } from "@/lib/utils";
 import logoHorizontal from "@/assets/logos/full-logo-new.png";
import logoStacked from "@/assets/logos/logo-stacked.png";
import logoIcon from "@/assets/logos/logo-icon.png";

type LogoVariant = "horizontal" | "stacked" | "icon";
type LogoSize = "sm" | "md" | "lg" | "xl";

interface LogoProps {
  variant?: LogoVariant;
  size?: LogoSize;
  className?: string;
}

const logoSources: Record<LogoVariant, string> = {
  horizontal: logoHorizontal,
  stacked: logoStacked,
  icon: logoIcon,
};

const sizeClasses: Record<LogoVariant, Record<LogoSize, string>> = {
  horizontal: {
    sm: "h-6",
    md: "h-8",
    lg: "h-10",
    xl: "h-12",
  },
  stacked: {
    sm: "h-12",
    md: "h-16",
    lg: "h-20",
    xl: "h-24",
  },
  icon: {
    sm: "h-6 w-6",
    md: "h-8 w-8",
    lg: "h-10 w-10",
    xl: "h-12 w-12",
  },
};

export function Logo({ variant = "horizontal", size = "md", className }: LogoProps) {
  return (
    <img
      src={logoSources[variant]}
      alt="Daily Moves"
      className={cn(
        "object-contain",
        sizeClasses[variant][size],
        className
      )}
    />
  );
}
