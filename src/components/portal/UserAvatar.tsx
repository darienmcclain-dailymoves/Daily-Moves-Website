import { useMemo } from 'react';
import { cn } from '@/lib/utils';

interface UserAvatarProps {
  avatarUrl?: string | null;
  avatarCrop?: string | null;
  fullName?: string | null;
  className?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
}

const sizeClasses = {
  xs: 'w-6 h-6',
  sm: 'w-8 h-8',
  md: 'w-10 h-10',
  lg: 'w-16 h-16',
  xl: 'w-24 h-24',
};

const textSizeClasses = {
  xs: 'text-[10px]',
  sm: 'text-xs',
  md: 'text-sm',
  lg: 'text-xl',
  xl: 'text-2xl',
};

export function UserAvatar({ 
  avatarUrl, 
  avatarCrop, 
  fullName, 
  className,
  size = 'md' 
}: UserAvatarProps) {
  // Parse crop settings from JSON string
  const crop = useMemo(() => {
    if (avatarCrop) {
      try {
        return JSON.parse(avatarCrop) as { zoom: number; x: number; y: number };
      } catch {
        return { zoom: 1, x: 50, y: 50 };
      }
    }
    return { zoom: 1, x: 50, y: 50 };
  }, [avatarCrop]);

  const initials = fullName?.[0]?.toUpperCase() || '?';

  if (avatarUrl) {
    return (
      <div 
        className={cn(
          "rounded-full overflow-hidden flex-shrink-0",
          sizeClasses[size],
          className
        )}
        style={{
          backgroundImage: `url(${avatarUrl})`,
          backgroundSize: `${crop.zoom * 100}%`,
          backgroundPosition: `${crop.x}% ${crop.y}%`,
          backgroundRepeat: 'no-repeat',
        }}
        role="img"
        aria-label={fullName || 'User avatar'}
      />
    );
  }

  // Fallback to initials
  return (
    <div 
      className={cn(
        "rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0",
        sizeClasses[size],
        className
      )}
      role="img"
      aria-label={fullName || 'User avatar'}
    >
      <span className={cn("text-primary font-semibold", textSizeClasses[size])}>
        {initials}
      </span>
    </div>
  );
}
