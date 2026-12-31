import { useState, useRef, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { ZoomIn, ZoomOut, Move } from "lucide-react";

interface AvatarCropDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  imageUrl: string;
  initialCrop?: { zoom: number; x: number; y: number };
  onSave: (crop: { zoom: number; x: number; y: number }) => void;
}

export function AvatarCropDialog({
  open,
  onOpenChange,
  imageUrl,
  initialCrop = { zoom: 1, x: 50, y: 50 },
  onSave,
}: AvatarCropDialogProps) {
  const [zoom, setZoom] = useState(initialCrop.zoom);
  const [position, setPosition] = useState({ x: initialCrop.x, y: initialCrop.y });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const containerRef = useRef<HTMLDivElement>(null);

  // Reset state when dialog opens
  useEffect(() => {
    if (open) {
      setZoom(initialCrop.zoom);
      setPosition({ x: initialCrop.x, y: initialCrop.y });
    }
  }, [open, initialCrop]);

  const handleMouseDown = (e: React.MouseEvent) => {
    e.preventDefault();
    setIsDragging(true);
    setDragStart({ x: e.clientX, y: e.clientY });
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    
    const sensitivity = 0.3 / zoom; // Adjust sensitivity based on zoom
    const deltaX = (e.clientX - dragStart.x) * sensitivity;
    const deltaY = (e.clientY - dragStart.y) * sensitivity;
    
    setPosition(prev => ({
      x: Math.max(0, Math.min(100, prev.x - deltaX)),
      y: Math.max(0, Math.min(100, prev.y - deltaY)),
    }));
    setDragStart({ x: e.clientX, y: e.clientY });
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const handleMouseLeave = () => {
    setIsDragging(false);
  };

  // Touch handlers for mobile
  const handleTouchStart = (e: React.TouchEvent) => {
    const touch = e.touches[0];
    setIsDragging(true);
    setDragStart({ x: touch.clientX, y: touch.clientY });
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!isDragging) return;
    const touch = e.touches[0];
    
    const sensitivity = 0.3 / zoom;
    const deltaX = (touch.clientX - dragStart.x) * sensitivity;
    const deltaY = (touch.clientY - dragStart.y) * sensitivity;
    
    setPosition(prev => ({
      x: Math.max(0, Math.min(100, prev.x - deltaX)),
      y: Math.max(0, Math.min(100, prev.y - deltaY)),
    }));
    setDragStart({ x: touch.clientX, y: touch.clientY });
  };

  const handleTouchEnd = () => {
    setIsDragging(false);
  };

  const handleSave = () => {
    onSave({ zoom, x: position.x, y: position.y });
    onOpenChange(false);
  };

  const handleZoomChange = (value: number[]) => {
    setZoom(value[0]);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Edit Profile Photo</DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Crop Preview Area */}
          <div className="flex justify-center">
            <div
              ref={containerRef}
              className="relative w-64 h-64 rounded-full overflow-hidden border-4 border-primary/30 cursor-move select-none"
              onMouseDown={handleMouseDown}
              onMouseMove={handleMouseMove}
              onMouseUp={handleMouseUp}
              onMouseLeave={handleMouseLeave}
              onTouchStart={handleTouchStart}
              onTouchMove={handleTouchMove}
              onTouchEnd={handleTouchEnd}
            >
              <div
                className="w-full h-full"
                style={{
                  backgroundImage: `url(${imageUrl})`,
                  backgroundSize: `${zoom * 100}%`,
                  backgroundPosition: `${position.x}% ${position.y}%`,
                  backgroundRepeat: "no-repeat",
                }}
              />
              {/* Drag indicator overlay */}
              <div className="absolute inset-0 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity bg-black/20">
                <Move className="w-8 h-8 text-white drop-shadow-lg" />
              </div>
            </div>
          </div>

          {/* Drag instruction */}
          <p className="text-center text-xs text-muted-foreground">
            Drag to reposition • Use slider to zoom
          </p>

          {/* Zoom Slider */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <div className="flex items-center gap-2 text-muted-foreground">
                <ZoomOut className="w-4 h-4" />
                <span>1x</span>
              </div>
              <span className="font-medium">{zoom.toFixed(1)}x</span>
              <div className="flex items-center gap-2 text-muted-foreground">
                <span>3x</span>
                <ZoomIn className="w-4 h-4" />
              </div>
            </div>
            <Slider
              value={[zoom]}
              onValueChange={handleZoomChange}
              min={1}
              max={3}
              step={0.1}
              className="w-full"
            />
          </div>
        </div>

        <DialogFooter className="gap-2 sm:gap-0">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={handleSave}>
            Save
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
