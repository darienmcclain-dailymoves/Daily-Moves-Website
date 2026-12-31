import { useState, useEffect, useRef } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { GlassCard } from "@/components/ui/GlassCard";
import { Headline } from "@/components/ui/Headline";
import { AthleticButton } from "@/components/ui/AthleticButton";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { 
  Plus, 
  FileText, 
  Video, 
  Image, 
  Folder,
  Upload,
  X,
  Loader2,
  Trash2,
  Calendar,
  ChevronDown,
  Pencil,
  BookOpen,
  Target,
  Trophy,
  Dumbbell,
  Brain,
  Heart,
  Star,
  Zap,
  Flame,
  Shield,
  Flag,
  type LucideIcon,
} from "lucide-react";
import { format } from "date-fns";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { ResourceViewer } from "@/components/portal/ResourceViewer";
import type { Resource, ResourceFolder } from "@/types/portal";

const FOLDER_OPTIONS = [
  { value: 'journal', label: 'Journal' },
  { value: 'guided_self_discovery', label: 'Guided Self Discovery' },
  { value: 'personal_development', label: 'Personal Development' },
] as const;

const ICON_MAP: Record<string, LucideIcon> = {
  "file-text": FileText,
  "video": Video,
  "image": Image,
  "book-open": BookOpen,
  "target": Target,
  "trophy": Trophy,
  "dumbbell": Dumbbell,
  "brain": Brain,
  "heart": Heart,
  "star": Star,
  "zap": Zap,
  "flame": Flame,
  "shield": Shield,
  "flag": Flag,
  "folder": Folder,
};

const ICON_CHOICES = Object.keys(ICON_MAP);

export default function ResourcesPage() {
  const { user, role } = useAuth();
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [resources, setResources] = useState<Resource[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isUploading, setIsUploading] = useState(false);
  const [showUploadDialog, setShowUploadDialog] = useState(false);
  
  // Upload form state
  const [uploadTitle, setUploadTitle] = useState("");
  const [uploadDescription, setUploadDescription] = useState("");
  const [uploadFileType, setUploadFileType] = useState<"document" | "video" | "image">("document");
  const [uploadVisibility, setUploadVisibility] = useState<"all_members" | "private">("all_members");
  const [uploadFolder, setUploadFolder] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  
  // Folder collapse state
  const [openFolders, setOpenFolders] = useState<Record<string, boolean>>({
    journal: false,
    guided_self_discovery: false,
    personal_development: false,
    uncategorized: false,
  });
  
  // Resource viewer state
  const [viewerOpen, setViewerOpen] = useState(false);
  const [viewingResource, setViewingResource] = useState<Resource | null>(null);

  const isAdmin = role === "admin";
  
  const handleViewResource = (resource: Resource) => {
    setViewingResource(resource);
    setViewerOpen(true);
  };

  useEffect(() => {
    fetchResources();
  }, []);

  const fetchResources = async () => {
    try {
      const { data, error } = await supabase
        .from("resources")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) {
        console.error("Error fetching resources:", error);
        return;
      }

      setResources(data as Resource[] || []);
    } catch (error) {
      console.error("Error:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      // Auto-detect file type
      if (file.type.startsWith("video/")) {
        setUploadFileType("video");
      } else if (file.type.startsWith("image/")) {
        setUploadFileType("image");
      } else {
        setUploadFileType("document");
      }
    }
  };

  const handleUpload = async () => {
    if (!selectedFile || !uploadTitle || !user) {
      toast({
        title: "Missing information",
        description: "Please provide a title and select a file.",
        variant: "destructive",
      });
      return;
    }

    setIsUploading(true);

    try {
      // Determine the storage path based on role
      const folder = isAdmin && uploadVisibility === "all_members" ? "public" : user.id;
      const filePath = `${folder}/${Date.now()}-${selectedFile.name}`;

      // Upload file to storage
      const { error: uploadError } = await supabase.storage
        .from("resources")
        .upload(filePath, selectedFile);

      if (uploadError) {
        throw uploadError;
      }

      // Get the public URL
      const { data: urlData } = supabase.storage
        .from("resources")
        .getPublicUrl(filePath);

      // Create resource record
      const { error: insertError } = await supabase
        .from("resources")
        .insert({
          title: uploadTitle,
          description: uploadDescription || null,
          file_url: urlData.publicUrl,
          file_type: uploadFileType,
          uploaded_by: user.id,
          visibility: isAdmin ? uploadVisibility : "private",
          folder: isAdmin && uploadVisibility === "all_members" ? uploadFolder : null,
        });

      if (insertError) {
        throw insertError;
      }

      toast({
        title: "Resource uploaded",
        description: "Your file has been uploaded successfully.",
      });

      // Reset form and refresh
      setShowUploadDialog(false);
      setUploadTitle("");
      setUploadDescription("");
      setSelectedFile(null);
      setUploadVisibility("all_members");
      setUploadFolder(null);
      fetchResources();
    } catch (error) {
      console.error("Upload error:", error);
      toast({
        title: "Upload failed",
        description: "There was an error uploading your file.",
        variant: "destructive",
      });
    } finally {
      setIsUploading(false);
    }
  };

  const handleDelete = async (resource: Resource) => {
    try {
      // Delete from database
      const { error } = await supabase
        .from("resources")
        .delete()
        .eq("id", resource.id);

      if (error) {
        throw error;
      }

      toast({
        title: "Resource deleted",
        description: "The resource has been removed.",
      });

      fetchResources();
    } catch (error) {
      console.error("Delete error:", error);
      toast({
        title: "Delete failed",
        description: "There was an error deleting the resource.",
        variant: "destructive",
      });
    }
  };

  const handleUpdateIcon = async (resourceId: string, iconName: string) => {
    try {
      const { error } = await supabase
        .from("resources")
        .update({ icon: iconName } as any)
        .eq("id", resourceId);

      if (error) throw error;

      setResources(prev => prev.map(r => r.id === resourceId ? { ...r, icon: iconName } : r));
      toast({ title: "Icon updated" });
    } catch (error) {
      console.error("Icon update error:", error);
      toast({ title: "Failed to update icon", variant: "destructive" });
    }
  };

  const getResourceIcon = (resource: Resource): LucideIcon => {
    if (resource.icon && ICON_MAP[resource.icon]) {
      return ICON_MAP[resource.icon];
    }
    return getFileIcon(resource.file_type);
  };

  const getFileIcon = (fileType: string) => {
    switch (fileType) {
      case "video":
        return Video;
      case "image":
        return Image;
      default:
        return FileText;
    }
  };

  // Group resources by type for display
  const coachResources = resources.filter((r) => r.visibility === "all_members");
  const myResources = resources.filter((r) => r.uploaded_by === user?.id && r.visibility === "private" && !r.for_user_id);
  const assignedToMe = resources.filter((r) => r.for_user_id === user?.id);
  
  // Group coach resources by folder
  const groupedResources = {
    journal: coachResources.filter(r => r.folder === 'journal'),
    guided_self_discovery: coachResources.filter(r => r.folder === 'guided_self_discovery'),
    personal_development: coachResources.filter(r => r.folder === 'personal_development'),
    uncategorized: coachResources.filter(r => !r.folder),
  };
  
  const toggleFolder = (folder: string) => {
    setOpenFolders(prev => ({ ...prev, [folder]: !prev[folder] }));
  };
  
  const renderResourceCard = (resource: Resource) => {
    const Icon = getResourceIcon(resource);
    return (
      <GlassCard key={resource.id} padding="md">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center relative group">
            <Icon className="w-5 h-5 text-primary" />
            {isAdmin && (
              <Popover>
                <PopoverTrigger asChild>
                  <button className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-muted border border-border flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                    <Pencil className="w-3 h-3 text-muted-foreground" />
                  </button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-3" align="start">
                  <p className="text-xs font-medium text-muted-foreground mb-2">Choose icon</p>
                  <div className="grid grid-cols-5 gap-1.5">
                    {ICON_CHOICES.map((iconName) => {
                      const ChoiceIcon = ICON_MAP[iconName];
                      return (
                        <button
                          key={iconName}
                          onClick={() => handleUpdateIcon(resource.id, iconName)}
                          className={`w-8 h-8 rounded-md flex items-center justify-center transition-colors ${
                            resource.icon === iconName ? 'bg-primary/20 text-primary' : 'hover:bg-muted text-muted-foreground hover:text-foreground'
                          }`}
                          title={iconName}
                        >
                          <ChoiceIcon className="w-4 h-4" />
                        </button>
                      );
                    })}
                  </div>
                </PopoverContent>
              </Popover>
            )}
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-medium truncate">{resource.title}</p>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              {resource.description && (
                <span className="truncate">{resource.description}</span>
              )}
              {resource.description && <span>•</span>}
              <span className="flex items-center gap-1 shrink-0">
                <Calendar className="w-3 h-3" />
                {format(new Date(resource.created_at), "MMM d, yyyy")}
              </span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => handleViewResource(resource)}
              className="text-primary hover:underline text-sm"
            >
              View
            </button>
            {isAdmin && resource.uploaded_by === user?.id && (
              <button
                onClick={() => handleDelete(resource)}
                className="p-1 text-muted-foreground hover:text-destructive transition-colors"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </GlassCard>
    );
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div>
        <Headline as="h1" size="xl">
          Playbook
        </Headline>
        <p className="text-muted-foreground mt-1">
          {isAdmin 
            ? "Manage training resources and game plans for your athletes" 
            : "Access your training files and game plans"
          }
        </p>
      </div>

      {/* Quick Actions - Admin only */}
      {isAdmin && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {/* Add Files Card */}
          <button 
            className="group"
            onClick={() => setShowUploadDialog(true)}
          >
            <GlassCard padding="lg" className="h-full hover:border-primary/50 transition-colors flex flex-col items-center justify-center text-center min-h-[140px]">
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mb-3 group-hover:bg-primary/20 transition-colors">
                <Plus className="w-6 h-6 text-primary" />
              </div>
              <span className="font-medium">Add Files</span>
            </GlassCard>
          </button>

          {/* Quick Stats */}
          <GlassCard padding="lg" className="flex flex-col items-center justify-center text-center min-h-[140px]">
            <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center mb-3">
              <Folder className="w-6 h-6 text-muted-foreground" />
            </div>
            <span className="font-medium">{resources.length}</span>
            <span className="text-sm text-muted-foreground">Total Files</span>
          </GlassCard>
        </div>
      )}

      {/* Coach Resources - Always show all 4 folder cards */}
      <div className="space-y-4">
        <Headline as="h2" size="md">
          {isAdmin ? "Shared with All Members" : "Coach Resources"}
        </Headline>
        
        {/* Always render all folders */}
        {FOLDER_OPTIONS.map((folder) => {
          const folderResources = groupedResources[folder.value as keyof typeof groupedResources];
          
          return (
            <Collapsible
              key={folder.value}
              open={openFolders[folder.value]}
              onOpenChange={() => toggleFolder(folder.value)}
            >
              <CollapsibleTrigger className="w-full">
                <GlassCard padding="md" className="hover:border-primary/30 transition-colors">
                  <div className="flex items-center gap-3">
                    <Folder className="w-5 h-5 text-primary" />
                    <span className="font-medium flex-1 text-left">{folder.label}</span>
                    <span className="text-sm text-muted-foreground">{folderResources.length} files</span>
                    <ChevronDown className={`w-5 h-5 text-muted-foreground transition-transform ${openFolders[folder.value] ? 'rotate-180' : ''}`} />
                  </div>
                </GlassCard>
              </CollapsibleTrigger>
              <CollapsibleContent>
                <div className="grid gap-2 mt-2 pl-4 border-l-2 border-primary/20">
                  {folderResources.length > 0 ? (
                    folderResources.map(renderResourceCard)
                  ) : (
                    <p className="text-sm text-muted-foreground py-3">No files in this folder yet</p>
                  )}
                </div>
              </CollapsibleContent>
            </Collapsible>
          );
        })}
        
        {/* Other Resources (uncategorized) - Always show */}
        <Collapsible
          open={openFolders.uncategorized}
          onOpenChange={() => toggleFolder('uncategorized')}
        >
          <CollapsibleTrigger className="w-full">
            <GlassCard padding="md" className="hover:border-primary/30 transition-colors">
              <div className="flex items-center gap-3">
                <Folder className="w-5 h-5 text-muted-foreground" />
                <span className="font-medium flex-1 text-left">Other Resources</span>
                <span className="text-sm text-muted-foreground">{groupedResources.uncategorized.length} files</span>
                <ChevronDown className={`w-5 h-5 text-muted-foreground transition-transform ${openFolders.uncategorized ? 'rotate-180' : ''}`} />
              </div>
            </GlassCard>
          </CollapsibleTrigger>
          <CollapsibleContent>
            <div className="grid gap-2 mt-2 pl-4 border-l-2 border-muted">
              {groupedResources.uncategorized.length > 0 ? (
                groupedResources.uncategorized.map(renderResourceCard)
              ) : (
                <p className="text-sm text-muted-foreground py-3">No files in this folder yet</p>
              )}
            </div>
          </CollapsibleContent>
        </Collapsible>
      </div>

      {/* Assigned to Me (for members) */}
      {!isAdmin && assignedToMe.length > 0 && (
        <div>
          <Headline as="h2" size="md" className="mb-4">
            Assigned to Me
          </Headline>
          <div className="grid gap-3">
            {assignedToMe.map((resource) => {
              const Icon = getFileIcon(resource.file_type);
              return (
                <GlassCard key={resource.id} padding="md">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                      <Icon className="w-5 h-5 text-primary" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium truncate">{resource.title}</p>
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        {resource.description && (
                          <span className="truncate">{resource.description}</span>
                        )}
                        {resource.description && <span>•</span>}
                        <span className="flex items-center gap-1 shrink-0">
                          <Calendar className="w-3 h-3" />
                          {format(new Date(resource.created_at), "MMM d, yyyy")}
                        </span>
                      </div>
                    </div>
                    <button
                      onClick={() => handleViewResource(resource)}
                      className="text-primary hover:underline text-sm"
                    >
                      View
                    </button>
                  </div>
                </GlassCard>
              );
            })}
          </div>
        </div>
      )}

      {/* My Resources (private) - Admin only */}
      {isAdmin && myResources.length > 0 && (
        <div>
          <Headline as="h2" size="md" className="mb-4">
            My Uploads
          </Headline>
          <div className="grid gap-3">
            {myResources.map((resource) => {
              const Icon = getFileIcon(resource.file_type);
              return (
                <GlassCard key={resource.id} padding="md">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-lg bg-muted flex items-center justify-center">
                      <Icon className="w-5 h-5 text-muted-foreground" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium truncate">{resource.title}</p>
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        {resource.description && (
                          <span className="truncate">{resource.description}</span>
                        )}
                        {resource.description && <span>•</span>}
                        <span className="flex items-center gap-1 shrink-0">
                          <Calendar className="w-3 h-3" />
                          {format(new Date(resource.created_at), "MMM d, yyyy")}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleViewResource(resource)}
                        className="text-primary hover:underline text-sm"
                      >
                        View
                      </button>
                      <button
                        onClick={() => handleDelete(resource)}
                        className="p-1 text-muted-foreground hover:text-destructive transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </GlassCard>
              );
            })}
          </div>
        </div>
      )}

      {/* Empty state */}
      {resources.length === 0 && (
        <GlassCard padding="lg" className="text-center">
          <Folder className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
          <p className="text-muted-foreground mb-4">
            {isAdmin 
              ? "No resources yet. Upload your first file to get started."
              : "No resources available yet. Check back soon!"
            }
          </p>
          {isAdmin && (
            <AthleticButton onClick={() => setShowUploadDialog(true)}>
              <Upload className="w-4 h-4" />
              Upload File
            </AthleticButton>
          )}
        </GlassCard>
      )}

      {/* Upload Dialog */}
      <Dialog open={showUploadDialog} onOpenChange={setShowUploadDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Upload Resource</DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            {/* File Input */}
            <div>
              <Label>File</Label>
              <input
                ref={fileInputRef}
                type="file"
                onChange={handleFileSelect}
                className="hidden"
              />
              {selectedFile ? (
                <div className="mt-2 flex items-center gap-2 p-3 bg-muted rounded-lg">
                  <FileText className="w-5 h-5 text-muted-foreground" />
                  <span className="flex-1 truncate text-sm">{selectedFile.name}</span>
                  <button
                    onClick={() => setSelectedFile(null)}
                    className="text-muted-foreground hover:text-foreground"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="mt-2 w-full p-8 border-2 border-dashed border-border rounded-lg hover:border-primary/50 transition-colors"
                >
                  <Upload className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
                  <p className="text-sm text-muted-foreground">
                    Click to select a file
                  </p>
                </button>
              )}
            </div>

            {/* Title */}
            <div>
              <Label htmlFor="title">Title</Label>
              <Input
                id="title"
                value={uploadTitle}
                onChange={(e) => setUploadTitle(e.target.value)}
                placeholder="Resource title"
              />
            </div>

            {/* Description */}
            <div>
              <Label htmlFor="description">Description (optional)</Label>
              <Textarea
                id="description"
                value={uploadDescription}
                onChange={(e) => setUploadDescription(e.target.value)}
                placeholder="Brief description..."
                rows={2}
              />
            </div>

            {/* File Type */}
            <div>
              <Label>File Type</Label>
              <Select
                value={uploadFileType}
                onValueChange={(value: "document" | "video" | "image") => setUploadFileType(value)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="document">Document</SelectItem>
                  <SelectItem value="video">Video</SelectItem>
                  <SelectItem value="image">Image</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Visibility (admin only) */}
            {isAdmin && (
              <div>
                <Label>Visibility</Label>
                <Select
                  value={uploadVisibility}
                  onValueChange={(value: "all_members" | "private") => setUploadVisibility(value)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all_members">Share with all members</SelectItem>
                    <SelectItem value="private">Private (only me)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            )}

            {/* Folder (admin only, when sharing with all members) */}
            {isAdmin && uploadVisibility === "all_members" && (
              <div>
                <Label>Folder</Label>
                <Select
                  value={uploadFolder || "none"}
                  onValueChange={(value) => setUploadFolder(value === "none" ? null : value)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select a folder" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">No folder</SelectItem>
                    {FOLDER_OPTIONS.map((folder) => (
                      <SelectItem key={folder.value} value={folder.value}>
                        {folder.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            {/* Actions */}
            <div className="flex gap-2 pt-4">
              <AthleticButton
                variant="outline"
                onClick={() => setShowUploadDialog(false)}
                className="flex-1"
              >
                Cancel
              </AthleticButton>
              <AthleticButton
                onClick={handleUpload}
                disabled={isUploading || !selectedFile || !uploadTitle}
                className="flex-1"
              >
                {isUploading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Uploading...
                  </>
                ) : (
                  <>
                    <Upload className="w-4 h-4" />
                    Upload
                  </>
                )}
              </AthleticButton>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Resource Viewer Modal */}
      <ResourceViewer
        resource={viewingResource}
        open={viewerOpen}
        onOpenChange={setViewerOpen}
      />
    </div>
  );
}
