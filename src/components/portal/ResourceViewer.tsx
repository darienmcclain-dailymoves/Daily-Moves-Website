import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
} from "@/components/ui/dialog";
import { AthleticButton } from "@/components/ui/AthleticButton";
import { X, Download, ZoomIn, ZoomOut, Maximize2 } from "lucide-react";
import type { Resource } from "@/types/portal";

interface ResourceViewerProps {
  resource: Resource | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ResourceViewer({ resource, open, onOpenChange }: ResourceViewerProps) {
  const [imageError, setImageError] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [zoomLevel, setZoomLevel] = useState(1);

  // Reset state when resource changes
  useEffect(() => {
    setImageError(false);
    setIsFullscreen(false);
    setZoomLevel(1);
  }, [resource?.id]);

  // Reset fullscreen when dialog closes
  useEffect(() => {
    if (!open) {
      setIsFullscreen(false);
      setZoomLevel(1);
    }
  }, [open]);

  if (!resource) return null;

  const isImage = resource.file_type === "image" || 
    /\.(jpg|jpeg|png|gif|webp|heic|bmp|svg)$/i.test(resource.file_url);
  const isVideo = resource.file_type === "video";
  const isPdf = resource.file_url.toLowerCase().endsWith(".pdf");
  const isDocument = resource.file_type === "document";

  const handleZoomIn = () => setZoomLevel(prev => Math.min(prev + 0.5, 4));
  const handleZoomOut = () => setZoomLevel(prev => Math.max(prev - 0.5, 0.5));

  const renderContent = () => {
    if (isImage && !imageError) {
      return (
        <div 
          className="flex items-center justify-center cursor-pointer group"
          onClick={() => setIsFullscreen(true)}
        >
          <div className="relative">
            <img
              src={resource.file_url}
              alt={resource.title}
              className="w-full h-auto object-contain rounded-lg"
              onError={() => setImageError(true)}
            />
            <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors rounded-lg flex items-center justify-center">
              <Maximize2 className="w-8 h-8 text-white opacity-0 group-hover:opacity-100 transition-opacity drop-shadow-lg" />
            </div>
          </div>
        </div>
      );
    }

    if (isVideo) {
      return (
        <div className="flex items-center justify-center">
          <video
            src={resource.file_url}
            controls
            className="max-w-full max-h-[70vh] rounded-lg"
            controlsList="nodownload"
          >
            Your browser does not support video playback.
          </video>
        </div>
      );
    }

    if (isPdf) {
      return (
        <div className="w-full h-[70vh]">
          <iframe
            src={resource.file_url}
            className="w-full h-full rounded-lg border border-border"
            title={resource.title}
          />
        </div>
      );
    }

    // Fallback for documents and other file types - try iframe first
    return (
      <div className="w-full h-[70vh]">
        <iframe
          src={resource.file_url}
          className="w-full h-full rounded-lg border border-border"
          title={resource.title}
        />
      </div>
    );
  };

  // Fullscreen image viewer with zoom
  if (isFullscreen && isImage) {
    return (
      <div 
        className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center"
        onClick={() => setIsFullscreen(false)}
      >
        {/* Zoom controls */}
        <div className="absolute top-4 right-4 flex items-center gap-2 z-10">
          <AthleticButton
            variant="ghost"
            size="sm"
            className="bg-white/10 hover:bg-white/20 text-white"
            onClick={(e) => { e.stopPropagation(); handleZoomOut(); }}
          >
            <ZoomOut className="w-5 h-5" />
          </AthleticButton>
          <span className="text-white text-sm min-w-[4rem] text-center">
            {Math.round(zoomLevel * 100)}%
          </span>
          <AthleticButton
            variant="ghost"
            size="sm"
            className="bg-white/10 hover:bg-white/20 text-white"
            onClick={(e) => { e.stopPropagation(); handleZoomIn(); }}
          >
            <ZoomIn className="w-5 h-5" />
          </AthleticButton>
          <AthleticButton
            variant="ghost"
            size="sm"
            className="bg-white/10 hover:bg-white/20 text-white ml-2"
            onClick={() => setIsFullscreen(false)}
          >
            <X className="w-5 h-5" />
          </AthleticButton>
        </div>

        {/* Zoomable image */}
        <div 
          className="overflow-auto max-w-full max-h-full p-4"
          onClick={(e) => e.stopPropagation()}
        >
          <img
            src={resource.file_url}
            alt={resource.title}
            className="transition-transform duration-200"
            style={{ transform: `scale(${zoomLevel})`, transformOrigin: 'center center' }}
          />
        </div>

        {/* Instructions */}
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 text-white/60 text-sm">
          Click outside to close
        </div>
      </div>
    );
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl w-[95vw] max-h-[90vh] overflow-y-auto p-0">
        {/* Header */}
        <div className="sticky top-0 z-10 bg-background/95 backdrop-blur-sm border-b border-border p-4 flex items-center justify-between">
          <div className="min-w-0 flex-1 pr-4">
            <h2 className="font-semibold truncate">{resource.title}</h2>
            {resource.description && (
              <p className="text-sm text-muted-foreground truncate">{resource.description}</p>
            )}
          </div>
          <div className="flex items-center gap-2 flex-shrink-0">
            <a href={resource.file_url} download className="inline-flex">
              <AthleticButton
                variant="ghost"
                size="sm"
              >
                <Download className="w-4 h-4" />
              </AthleticButton>
            </a>
            <AthleticButton
              variant="ghost"
              size="sm"
              onClick={() => onOpenChange(false)}
            >
              <X className="w-4 h-4" />
            </AthleticButton>
          </div>
        </div>

        {/* Content */}
        <div className="p-4">
          {renderContent()}
        </div>
      </DialogContent>
    </Dialog>
  );
}
