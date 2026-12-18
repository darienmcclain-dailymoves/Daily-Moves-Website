import { useState, useEffect, useRef } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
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
  User, 
  Mail, 
  Calendar,
  ArrowLeft,
  Loader2,
  FileText,
  Video,
  Image,
  MessageCircle,
  Plus,
  Upload,
  X
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ResourceViewer } from "@/components/portal/ResourceViewer";
import type { User as UserType, Resource } from "@/types/portal";

export default function UserDetailPage() {
  const { userId } = useParams<{ userId: string }>();
  const navigate = useNavigate();
  const { user: currentUser } = useAuth();
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [user, setUser] = useState<UserType | null>(null);
  const [uploadedByMember, setUploadedByMember] = useState<Resource[]>([]);
  const [assignedToMember, setAssignedToMember] = useState<Resource[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Upload dialog state
  const [showUploadDialog, setShowUploadDialog] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadTitle, setUploadTitle] = useState("");
  const [uploadDescription, setUploadDescription] = useState("");
  const [uploadFileType, setUploadFileType] = useState<"document" | "video" | "image">("document");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  // Resource viewer state
  const [viewerOpen, setViewerOpen] = useState(false);
  const [viewingResource, setViewingResource] = useState<Resource | null>(null);
  
  const handleViewResource = (resource: Resource) => {
    setViewingResource(resource);
    setViewerOpen(true);
  };

  useEffect(() => {
    if (userId) {
      fetchUserData();
    }
  }, [userId]);

  const fetchUserData = async () => {
    if (!userId) return;

    try {
      // Fetch user profile
      const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", userId)
        .single();

      if (profileError) {
        console.error("Error fetching user:", profileError);
        navigate("/portal/users");
        return;
      }

      const mappedUser: UserType = {
        id: profile.id,
        email: profile.email,
        full_name: profile.full_name,
        avatar_url: profile.avatar_url,
        sport: profile.sport,
        goals: profile.goals,
        bio: profile.bio,
        created_at: profile.created_at,
        updated_at: profile.updated_at,
      };

      setUser(mappedUser);

      // Fetch resources uploaded BY this member
      const { data: uploadedData, error: uploadedError } = await supabase
        .from("resources")
        .select("*")
        .eq("uploaded_by", userId)
        .order("created_at", { ascending: false });

      if (uploadedError) {
        console.error("Error fetching uploaded resources:", uploadedError);
      } else {
        setUploadedByMember(uploadedData as Resource[] || []);
      }

      // Fetch resources assigned TO this member
      const { data: assignedData, error: assignedError } = await supabase
        .from("resources")
        .select("*")
        .eq("for_user_id", userId)
        .order("created_at", { ascending: false });

      if (assignedError) {
        console.error("Error fetching assigned resources:", assignedError);
      } else {
        setAssignedToMember(assignedData as Resource[] || []);
      }
    } catch (error) {
      console.error("Error:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      month: "long",
      day: "numeric",
      year: "numeric",
    });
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

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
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
    if (!selectedFile || !uploadTitle || !currentUser || !userId) {
      toast({
        title: "Missing information",
        description: "Please provide a title and select a file.",
        variant: "destructive",
      });
      return;
    }

    setIsUploading(true);

    try {
      // Upload to the member's folder since it's for them
      const filePath = `${userId}/${Date.now()}-${selectedFile.name}`;

      const { error: uploadError } = await supabase.storage
        .from("resources")
        .upload(filePath, selectedFile);

      if (uploadError) {
        throw uploadError;
      }

      const { data: urlData } = supabase.storage
        .from("resources")
        .getPublicUrl(filePath);

      // Create resource record with for_user_id set to this member
      const { error: insertError } = await supabase
        .from("resources")
        .insert({
          title: uploadTitle,
          description: uploadDescription || null,
          file_url: urlData.publicUrl,
          file_type: uploadFileType,
          uploaded_by: currentUser.id,
          visibility: "private",
          for_user_id: userId,
        });

      if (insertError) {
        throw insertError;
      }

      toast({
        title: "Resource uploaded",
        description: `File has been uploaded for ${user?.full_name}.`,
      });

      // Reset form and refresh
      setShowUploadDialog(false);
      setUploadTitle("");
      setUploadDescription("");
      setSelectedFile(null);
      fetchUserData();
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

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">User not found</p>
        <Link to="/portal/users" className="text-primary hover:underline mt-2 inline-block">
          Back to members
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Back Button */}
      <Link
        to="/portal/users"
        className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to members
      </Link>

      {/* Profile Header */}
      <GlassCard padding="lg">
        <div className="flex flex-col md:flex-row items-start md:items-center gap-6">
          {/* Avatar */}
          <div className="w-24 h-24 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
            {user.avatar_url ? (
              <img
                src={user.avatar_url}
                alt={user.full_name}
                className="w-24 h-24 rounded-full object-cover"
              />
            ) : (
              <User className="w-12 h-12 text-primary" />
            )}
          </div>

          {/* Info */}
          <div className="flex-1">
            <Headline as="h1" size="lg">
              {user.full_name}
            </Headline>
            <div className="flex flex-wrap items-center gap-4 text-muted-foreground mt-2">
              <span className="flex items-center gap-2">
                <Mail className="w-4 h-4" />
                {user.email}
              </span>
              <span className="flex items-center gap-2">
                <Calendar className="w-4 h-4" />
                Joined {formatDate(user.created_at)}
              </span>
            </div>
            {user.sport && (
              <p className="mt-2 text-sm">
                <span className="text-muted-foreground">Sport:</span> {user.sport}
              </p>
            )}
          </div>

          {/* Actions */}
          <div className="flex gap-2">
            <AthleticButton variant="outline" size="sm">
              <MessageCircle className="w-4 h-4" />
              Message
            </AthleticButton>
            <AthleticButton size="sm" onClick={() => setShowUploadDialog(true)}>
              <Plus className="w-4 h-4" />
              Add Resource
            </AthleticButton>
          </div>
        </div>

        {/* Bio & Goals */}
        {(user.bio || user.goals) && (
          <div className="mt-6 pt-6 border-t border-border grid gap-4 md:grid-cols-2">
            {user.bio && (
              <div>
                <p className="text-sm font-medium text-muted-foreground mb-1">Bio</p>
                <p className="text-sm">{user.bio}</p>
              </div>
            )}
            {user.goals && (
              <div>
                <p className="text-sm font-medium text-muted-foreground mb-1">Goals</p>
                <p className="text-sm">{user.goals}</p>
              </div>
            )}
          </div>
        )}
      </GlassCard>

      {/* Resources Assigned to this Member */}
      <div>
        <Headline as="h2" size="md" className="mb-4">
          Assigned Resources
        </Headline>

        {assignedToMember.length === 0 ? (
          <GlassCard padding="lg" className="text-center">
            <FileText className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
            <p className="text-muted-foreground mb-4">
              No resources assigned to this member yet
            </p>
            <AthleticButton size="sm" onClick={() => setShowUploadDialog(true)}>
              <Plus className="w-4 h-4" />
              Upload Resource
            </AthleticButton>
          </GlassCard>
        ) : (
          <div className="grid gap-3">
            {assignedToMember.map((resource) => {
              const Icon = getFileIcon(resource.file_type);
              return (
                <GlassCard key={resource.id} padding="md">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                      <Icon className="w-5 h-5 text-primary" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium truncate">{resource.title}</p>
                      {resource.description && (
                        <p className="text-sm text-muted-foreground truncate">
                          {resource.description}
                        </p>
                      )}
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-sm text-muted-foreground">
                        {formatDate(resource.created_at)}
                      </span>
                      <button
                        onClick={() => handleViewResource(resource)}
                        className="text-primary hover:underline text-sm"
                      >
                        View
                      </button>
                    </div>
                  </div>
                </GlassCard>
              );
            })}
          </div>
        )}
      </div>

      {/* User's Own Uploads */}
      {uploadedByMember.length > 0 && (
        <div>
          <Headline as="h2" size="md" className="mb-4">
            Member's Uploads
          </Headline>
          <div className="grid gap-3">
            {uploadedByMember.map((resource) => {
              const Icon = getFileIcon(resource.file_type);
              return (
                <GlassCard key={resource.id} padding="md">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-lg bg-muted flex items-center justify-center">
                      <Icon className="w-5 h-5 text-muted-foreground" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium truncate">{resource.title}</p>
                      {resource.description && (
                        <p className="text-sm text-muted-foreground truncate">
                          {resource.description}
                        </p>
                      )}
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-sm text-muted-foreground">
                        {formatDate(resource.created_at)}
                      </span>
                      <button
                        onClick={() => handleViewResource(resource)}
                        className="text-primary hover:underline text-sm"
                      >
                        View
                      </button>
                    </div>
                  </div>
                </GlassCard>
              );
            })}
          </div>
        </div>
      )}

      {/* Upload Dialog */}
      <Dialog open={showUploadDialog} onOpenChange={setShowUploadDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Upload Resource for {user.full_name}</DialogTitle>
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
