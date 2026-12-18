import { useState, useRef, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { GlassCard } from "@/components/ui/GlassCard";
import { Headline } from "@/components/ui/Headline";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Plus, Loader2, Play, X, Upload, BookOpen, Dumbbell, PersonStanding, Target, ArrowLeft, Clock, Send, Trash2, Star, ImageIcon, Pencil, Filter, ChevronLeft, ChevronRight, FileText } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import { useVideoCompletions } from "@/hooks/useVideoCompletions";

interface VideoNote {
  id: string;
  video_id: string;
  user_id: string;
  content: string;
  video_timestamp: number;
  created_at: string;
  video_title?: string;
}

interface Video {
  id: string;
  title: string;
  description: string | null;
  video_url: string;
  thumbnail_url: string | null;
  category: string | null;
  is_public: boolean;
  created_by: string;
  created_at: string;
}

interface StarredVideo {
  id: string;
  user_id: string;
  video_id: string;
  position: number;
  created_at: string;
}

interface Category {
  id: string;
  title: string;
  icon: React.ReactNode;
  color: string;
}

const categories: Category[] = [
  {
    id: "journaling",
    title: "Journaling Exercises",
    icon: <BookOpen className="w-6 h-6" />,
    color: "text-orange-500",
  },
  {
    id: "home_workouts",
    title: "At Home Workouts",
    icon: <Dumbbell className="w-6 h-6" />,
    color: "text-green-500",
  },
  {
    id: "stretching",
    title: "Stretching Routines",
    icon: <PersonStanding className="w-6 h-6" />,
    color: "text-blue-500",
  },
  {
    id: "basketball_workouts",
    title: "At Home Basketball Workouts",
    icon: <Target className="w-6 h-6" />,
    color: "text-purple-500",
  },
];

export default function VideosPage() {
  const { user, role } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const [videos, setVideos] = useState<Video[]>([]);
  const [loading, setLoading] = useState(true);
  const [showUploadDialog, setShowUploadDialog] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [playingVideo, setPlayingVideo] = useState<Video | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [videoNotes, setVideoNotes] = useState<VideoNote[]>([]);
  const [newNoteContent, setNewNoteContent] = useState("");
  const [loadingNotes, setLoadingNotes] = useState(false);
  const [pendingSeekTime, setPendingSeekTime] = useState<number | null>(null);
  const [starredVideos, setStarredVideos] = useState<StarredVideo[]>([]);
  const [selectedThumbnail, setSelectedThumbnail] = useState<File | null>(null);
  const [thumbnailPreview, setThumbnailPreview] = useState<string | null>(null);
  const [uploadCategory, setUploadCategory] = useState<string | null>(null);
  
  // Edit video state
  const [editingVideo, setEditingVideo] = useState<Video | null>(null);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [editTitle, setEditTitle] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [editCategory, setEditCategory] = useState<string | null>(null);
  const [editThumbnail, setEditThumbnail] = useState<File | null>(null);
  const [editThumbnailPreview, setEditThumbnailPreview] = useState<string | null>(null);
  const [isSavingEdit, setIsSavingEdit] = useState(false);
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const thumbnailInputRef = useRef<HTMLInputElement>(null);
  const editThumbnailInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  // Video completions for Mentality points
  const { markVideoCompleted } = useVideoCompletions();

  // State for all user notes section
  const [allUserNotes, setAllUserNotes] = useState<VideoNote[]>([]);
  const [loadingAllNotes, setLoadingAllNotes] = useState(true);

  // Handle video ended - award Mentality points
  const handleVideoEnded = async (videoId: string) => {
    await markVideoCompleted(videoId);
  };

  const fetchVideos = async () => {
    try {
      const { data, error } = await supabase
        .from("videos")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;
      setVideos(data || []);
      return data || [];
    } catch (error) {
      console.error("Error fetching videos:", error);
      return [];
    } finally {
      setLoading(false);
    }
  };

  const fetchStarredVideos = async () => {
    if (!user) return;
    try {
      const { data, error } = await supabase
        .from("starred_videos")
        .select("*")
        .eq("user_id", user.id)
        .order("position", { ascending: true });

      if (error) throw error;
      setStarredVideos(data || []);
    } catch (error) {
      console.error("Error fetching starred videos:", error);
    }
  };

  const toggleStarVideo = async (videoId: string) => {
    if (!user) return;

    // Always fetch fresh data first to avoid stale state issues
    const { data: freshStarredVideos, error: fetchError } = await supabase
      .from("starred_videos")
      .select("*")
      .eq("user_id", user.id)
      .order("position", { ascending: true });

    if (fetchError) {
      console.error("Error fetching starred videos:", fetchError);
      toast.error("Failed to update starred videos");
      return;
    }

    const currentStarred = freshStarredVideos || [];
    setStarredVideos(currentStarred); // Sync local state

    const existingStar = currentStarred.find((sv) => sv.video_id === videoId);

    if (existingStar) {
      // Unstar the video
      try {
        const { error } = await supabase
          .from("starred_videos")
          .delete()
          .eq("id", existingStar.id);

        if (error) throw error;
        setStarredVideos((prev) => prev.filter((sv) => sv.id !== existingStar.id));
        toast.success("Video removed from starred");
      } catch (error) {
        console.error("Error unstarring video:", error);
        toast.error("Failed to unstar video");
      }
    } else {
      // Check if already have 3 starred videos
      if (currentStarred.length >= 3) {
        toast.error("You can only star up to 3 videos");
        return;
      }

      // Find next available position from fresh data
      const usedPositions = currentStarred.map((sv) => sv.position);
      let nextPosition = 1;
      while (usedPositions.includes(nextPosition) && nextPosition <= 3) {
        nextPosition++;
      }

      try {
        const { data, error } = await supabase
          .from("starred_videos")
          .insert({
            user_id: user.id,
            video_id: videoId,
            position: nextPosition,
          })
          .select()
          .single();

        if (error) throw error;
        setStarredVideos((prev) => [...prev, data]);
        toast.success("Video starred!");
      } catch (error: any) {
        console.error("Error starring video:", error);
        // Handle duplicate errors gracefully
        if (error.code === "23505") {
          toast.error("This video is already starred. Refreshing...");
          fetchStarredVideos();
        } else {
          toast.error("Failed to star video");
        }
      }
    }
  };

  const isVideoStarred = (videoId: string) => {
    return starredVideos.some((sv) => sv.video_id === videoId);
  };

  // Fetch all user notes for the notes section
  const fetchAllUserNotes = async () => {
    if (!user) return;
    
    setLoadingAllNotes(true);
    try {
      const { data: notes, error: notesError } = await supabase
        .from('video_notes')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (notesError) throw notesError;

      if (notes && notes.length > 0) {
        const videoIds = [...new Set(notes.map(n => n.video_id))];
        const { data: videosData, error: videosError } = await supabase
          .from('videos')
          .select('id, title')
          .in('id', videoIds);

        if (videosError) throw videosError;

        const videoTitleMap = new Map(videosData?.map(v => [v.id, v.title]) || []);
        
        const notesWithTitles = notes.map(note => ({
          ...note,
          video_title: videoTitleMap.get(note.video_id) || 'Unknown Video'
        }));
        
        setAllUserNotes(notesWithTitles);
      } else {
        setAllUserNotes([]);
      }
    } catch (error) {
      console.error('Error fetching all user notes:', error);
    } finally {
      setLoadingAllNotes(false);
    }
  };

  useEffect(() => {
    const init = async () => {
      const fetchedVideos = await fetchVideos();
      await fetchStarredVideos();
      await fetchAllUserNotes();
      
      // Check for URL params to open a specific video
      const videoId = searchParams.get('video');
      const timestamp = searchParams.get('t');
      
      if (videoId && fetchedVideos.length > 0) {
        const targetVideo = fetchedVideos.find(v => v.id === videoId);
        if (targetVideo) {
          // Set pending seek time before opening the video
          if (timestamp) {
            setPendingSeekTime(parseInt(timestamp, 10));
          }
          handleOpenVideo(targetVideo);
          // Clear the URL params
          setSearchParams({});
        }
      }
    };
    
    init();
  }, []);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (!file.type.startsWith("video/")) {
        toast.error("Please select a video file");
        return;
      }
      setSelectedFile(file);
      if (!title) {
        setTitle(file.name.replace(/\.[^/.]+$/, ""));
      }
    }
  };

  const handleThumbnailSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (!file.type.startsWith("image/")) {
        toast.error("Please select an image file");
        return;
      }
      setSelectedThumbnail(file);
      // Create preview URL
      const previewUrl = URL.createObjectURL(file);
      setThumbnailPreview(previewUrl);
    }
  };

  const clearThumbnail = () => {
    setSelectedThumbnail(null);
    if (thumbnailPreview) {
      URL.revokeObjectURL(thumbnailPreview);
      setThumbnailPreview(null);
    }
    if (thumbnailInputRef.current) {
      thumbnailInputRef.current.value = "";
    }
  };

  const handleUpload = async (categoryToUse?: string) => {
    const category = categoryToUse || uploadCategory || selectedCategory;
    if (!selectedFile || !title.trim() || !user || !category) return;

    setUploading(true);
    try {
      let thumbnailUrl: string | null = null;

      // Upload thumbnail if provided
      if (selectedThumbnail) {
        const thumbExt = selectedThumbnail.name.split(".").pop();
        const thumbFileName = `${user.id}/${Date.now()}-thumb.${thumbExt}`;

        const { error: thumbUploadError } = await supabase.storage
          .from("thumbnails")
          .upload(thumbFileName, selectedThumbnail);

        if (thumbUploadError) throw thumbUploadError;

        const { data: thumbUrlData } = supabase.storage
          .from("thumbnails")
          .getPublicUrl(thumbFileName);

        thumbnailUrl = thumbUrlData.publicUrl;
      }

      // Upload video file
      const fileExt = selectedFile.name.split(".").pop();
      const fileName = `${user.id}/${Date.now()}.${fileExt}`;

      const { error: uploadError } = await supabase.storage
        .from("videos")
        .upload(fileName, selectedFile);

      if (uploadError) throw uploadError;

      const { data: urlData } = supabase.storage
        .from("videos")
        .getPublicUrl(fileName);

      const { error: insertError } = await supabase.from("videos").insert({
        title: title.trim(),
        description: description.trim() || null,
        video_url: urlData.publicUrl,
        thumbnail_url: thumbnailUrl,
        created_by: user.id,
        category: category,
      });

      if (insertError) throw insertError;

      toast.success("Video uploaded successfully!");
      setShowUploadDialog(false);
      setTitle("");
      setDescription("");
      setSelectedFile(null);
      setUploadCategory(null);
      clearThumbnail();
      fetchVideos();
    } catch (error) {
      console.error("Error uploading video:", error);
      toast.error("Failed to upload video");
    } finally {
      setUploading(false);
    }
  };

  const resetUploadForm = () => {
    setTitle("");
    setDescription("");
    setSelectedFile(null);
    clearThumbnail();
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  // Edit video functions
  const handleOpenEditDialog = (video: Video, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingVideo(video);
    setEditTitle(video.title);
    setEditDescription(video.description || "");
    setEditCategory(video.category);
    setEditThumbnail(null);
    setEditThumbnailPreview(null);
    setIsEditDialogOpen(true);
  };

  const handleEditThumbnailSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (!file.type.startsWith("image/")) {
        toast.error("Please select an image file");
        return;
      }
      setEditThumbnail(file);
      const previewUrl = URL.createObjectURL(file);
      setEditThumbnailPreview(previewUrl);
    }
  };

  const clearEditThumbnail = () => {
    setEditThumbnail(null);
    if (editThumbnailPreview) {
      URL.revokeObjectURL(editThumbnailPreview);
      setEditThumbnailPreview(null);
    }
    if (editThumbnailInputRef.current) {
      editThumbnailInputRef.current.value = "";
    }
  };

  const resetEditForm = () => {
    setEditingVideo(null);
    setEditTitle("");
    setEditDescription("");
    setEditCategory(null);
    clearEditThumbnail();
  };

  const handleSaveEdit = async () => {
    if (!editingVideo || !editTitle.trim() || !editCategory || !user) return;

    setIsSavingEdit(true);
    try {
      let thumbnailUrl = editingVideo.thumbnail_url;

      // Upload new thumbnail if provided
      if (editThumbnail) {
        const thumbExt = editThumbnail.name.split(".").pop();
        const thumbFileName = `${user.id}/${Date.now()}-thumb.${thumbExt}`;

        const { error: thumbUploadError } = await supabase.storage
          .from("thumbnails")
          .upload(thumbFileName, editThumbnail);

        if (thumbUploadError) throw thumbUploadError;

        const { data: thumbUrlData } = supabase.storage
          .from("thumbnails")
          .getPublicUrl(thumbFileName);

        thumbnailUrl = thumbUrlData.publicUrl;
      }

      // Update the video record
      const { error: updateError } = await supabase
        .from("videos")
        .update({
          title: editTitle.trim(),
          description: editDescription.trim() || null,
          category: editCategory,
          thumbnail_url: thumbnailUrl,
        })
        .eq("id", editingVideo.id);

      if (updateError) throw updateError;

      toast.success("Video updated successfully!");
      setIsEditDialogOpen(false);
      resetEditForm();
      fetchVideos();
    } catch (error) {
      console.error("Error updating video:", error);
      toast.error("Failed to update video");
    } finally {
      setIsSavingEdit(false);
    }
  };

  const getVideosForCategory = (categoryId: string) => {
    return videos.filter((video) => video.category === categoryId);
  };

  const getVideoCountForCategory = (categoryId: string) => {
    return getVideosForCategory(categoryId).length;
  };

  const currentCategory = categories.find((c) => c.id === selectedCategory);

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const VIDEOS_PER_PAGE = 5;

  // Filtered videos based on selected category
  const filteredVideos = selectedCategory
    ? videos.filter((video) => video.category === selectedCategory)
    : videos;

  // Pagination calculations
  const totalPages = Math.ceil(filteredVideos.length / VIDEOS_PER_PAGE);
  const showPagination = filteredVideos.length >= VIDEOS_PER_PAGE;
  const paginatedVideos = filteredVideos.slice(
    (currentPage - 1) * VIDEOS_PER_PAGE,
    currentPage * VIDEOS_PER_PAGE
  );

  // Reset to page 1 when filter changes
  useEffect(() => {
    setCurrentPage(1);
  }, [selectedCategory]);

  // Fetch notes for the playing video
  const fetchVideoNotes = async (videoId: string) => {
    if (!user) return;
    setLoadingNotes(true);
    try {
      const { data, error } = await supabase
        .from("video_notes")
        .select("*")
        .eq("video_id", videoId)
        .order("video_timestamp", { ascending: true });

      if (error) throw error;
      setVideoNotes(data || []);
    } catch (error) {
      console.error("Error fetching video notes:", error);
    } finally {
      setLoadingNotes(false);
    }
  };

  // Handle opening a video
  const handleOpenVideo = (video: Video) => {
    setPlayingVideo(video);
    setNewNoteContent("");
    fetchVideoNotes(video.id);
  };

  // Handle closing the video modal
  const handleCloseVideo = () => {
    setPlayingVideo(null);
    setVideoNotes([]);
    setNewNoteContent("");
  };

  // Add a new note with current video timestamp
  const handleAddNote = async () => {
    if (!newNoteContent.trim() || !playingVideo || !user) return;

    const currentTime = Math.floor(videoRef.current?.currentTime || 0);

    try {
      const { error } = await supabase.from("video_notes").insert({
        video_id: playingVideo.id,
        user_id: user.id,
        content: newNoteContent.trim(),
        video_timestamp: currentTime,
      });

      if (error) throw error;

      setNewNoteContent("");
      fetchVideoNotes(playingVideo.id);
      toast.success("Note added!");
    } catch (error) {
      console.error("Error adding note:", error);
      toast.error("Failed to add note");
    }
  };

  // Delete a note
  const handleDeleteNote = async (noteId: string) => {
    try {
      const { error } = await supabase
        .from("video_notes")
        .delete()
        .eq("id", noteId);

      if (error) throw error;

      setVideoNotes((prev) => prev.filter((note) => note.id !== noteId));
      toast.success("Note deleted");
    } catch (error) {
      console.error("Error deleting note:", error);
      toast.error("Failed to delete note");
    }
  };

  // Format seconds to MM:SS
  const formatTimestamp = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  // Seek video to specific timestamp
  const seekToTimestamp = (seconds: number) => {
    if (videoRef.current) {
      videoRef.current.currentTime = seconds;
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[calc(100vh-8rem)]">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <Headline as="h1" size="xl">
          Film Study
        </Headline>
        <p className="text-muted-foreground mt-1">
          {selectedCategory
            ? `Filtering: ${currentCategory?.title}`
            : `Review ${videos.length} training videos`}
        </p>
      </div>

      {/* Video Modal with Notes */}
      {playingVideo && (
        <div
          className="fixed inset-0 z-50 bg-black/90 flex flex-col overflow-y-auto"
          onClick={handleCloseVideo}
        >
          <button
            onClick={handleCloseVideo}
            className="absolute top-4 right-4 text-white hover:text-white/80 z-10"
          >
            <X className="w-8 h-8" />
          </button>
          
          <div className="flex-1 flex flex-col items-center p-4 pt-16">
            {/* Video Title */}
            <h2 className="text-white text-xl font-semibold mb-4">{playingVideo.title}</h2>
            
            {/* Video Player */}
            <div
              className="w-full max-w-4xl aspect-video bg-black rounded-xl overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <video
                ref={videoRef}
                src={playingVideo.video_url}
                className="w-full h-full"
                controls
                autoPlay
                onLoadedData={() => {
                  if (pendingSeekTime !== null && videoRef.current) {
                    videoRef.current.currentTime = pendingSeekTime;
                    setPendingSeekTime(null);
                  }
                }}
                onEnded={() => {
                  if (playingVideo) {
                    handleVideoEnded(playingVideo.id);
                  }
                }}
              />
            </div>

            {/* Notes Section */}
            <div
              className="w-full max-w-4xl mt-6 pb-8"
              onClick={(e) => e.stopPropagation()}
            >
              <GlassCard className="bg-background/95">
                <h3 className="font-semibold mb-4 flex items-center gap-2">
                  <Clock className="w-4 h-4" />
                  Video Notes
                </h3>

                {/* Add Note Input */}
                <div className="flex gap-2 mb-4">
                  <Textarea
                    value={newNoteContent}
                    onChange={(e) => setNewNoteContent(e.target.value)}
                    placeholder="Take a note at current timestamp..."
                    className="flex-1 min-h-[60px] resize-none"
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && !e.shiftKey) {
                        e.preventDefault();
                        handleAddNote();
                      }
                    }}
                  />
                  <button
                    onClick={handleAddNote}
                    disabled={!newNoteContent.trim()}
                    className="px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed self-end"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </div>

                {/* Notes List */}
                {loadingNotes ? (
                  <div className="flex justify-center py-4">
                    <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
                  </div>
                ) : videoNotes.length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center py-4">
                    No notes yet. Add a note while watching!
                  </p>
                ) : (
                  <div className="space-y-3 max-h-[300px] overflow-y-auto">
                    {videoNotes.map((note) => (
                      <div
                        key={note.id}
                        className="flex items-start gap-3 p-3 bg-muted/50 rounded-lg group"
                      >
                        <button
                          onClick={() => seekToTimestamp(note.video_timestamp)}
                          className="flex-shrink-0 px-2 py-1 bg-primary/10 text-primary text-xs font-mono rounded hover:bg-primary/20 transition-colors"
                        >
                          {formatTimestamp(note.video_timestamp)}
                        </button>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm whitespace-pre-wrap">{note.content}</p>
                          <p className="text-xs text-muted-foreground mt-1">
                            {new Date(note.created_at).toLocaleString()}
                          </p>
                        </div>
                        <button
                          onClick={() => handleDeleteNote(note.id)}
                          className="flex-shrink-0 p-1 text-muted-foreground hover:text-destructive opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </GlassCard>
            </div>
          </div>
        </div>
      )}

      {/* Edit Video Dialog */}
      <Dialog
        open={isEditDialogOpen}
        onOpenChange={(open) => {
          setIsEditDialogOpen(open);
          if (!open) {
            resetEditForm();
          }
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Edit Video</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            {/* Current Thumbnail */}
            <div>
              <label className="text-sm font-medium mb-1.5 block">
                Current Thumbnail
              </label>
              {editingVideo?.thumbnail_url ? (
                <img
                  src={editingVideo.thumbnail_url}
                  alt="Current thumbnail"
                  className="w-full h-24 object-cover rounded-lg"
                />
              ) : (
                <div className="w-full h-24 bg-muted rounded-lg flex items-center justify-center">
                  <span className="text-sm text-muted-foreground">No thumbnail</span>
                </div>
              )}
            </div>

            {/* New Thumbnail Input */}
            <div>
              <label className="text-sm font-medium mb-1.5 block">
                New Thumbnail (optional)
              </label>
              <input
                ref={editThumbnailInputRef}
                type="file"
                accept="image/*"
                onChange={handleEditThumbnailSelect}
                className="hidden"
              />
              {editThumbnail ? (
                <div className="relative">
                  <img
                    src={editThumbnailPreview || ""}
                    alt="New thumbnail preview"
                    className="w-full h-24 object-cover rounded-lg"
                  />
                  <button
                    onClick={clearEditThumbnail}
                    className="absolute top-2 right-2 p-1 bg-black/50 text-white rounded-full hover:bg-black/70"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => editThumbnailInputRef.current?.click()}
                  className="w-full p-3 border-2 border-dashed border-border rounded-lg hover:border-primary/50 transition-colors flex items-center justify-center gap-2"
                >
                  <ImageIcon className="w-5 h-5 text-muted-foreground" />
                  <span className="text-sm text-muted-foreground">
                    Click to upload new thumbnail
                  </span>
                </button>
              )}
            </div>

            {/* Title */}
            <div>
              <label className="text-sm font-medium mb-1.5 block">Title</label>
              <Input
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
                placeholder="Video title"
              />
            </div>

            {/* Description */}
            <div>
              <label className="text-sm font-medium mb-1.5 block">
                Description (optional)
              </label>
              <Input
                value={editDescription}
                onChange={(e) => setEditDescription(e.target.value)}
                placeholder="Brief description"
              />
            </div>

            {/* Category Selection */}
            <div>
              <label className="text-sm font-medium mb-1.5 block">Category</label>
              <div className="grid grid-cols-2 gap-2">
                {categories.map((category) => (
                  <button
                    key={category.id}
                    type="button"
                    onClick={() => setEditCategory(category.id)}
                    className={`flex items-center gap-2 p-2 rounded-lg border transition-all ${
                      editCategory === category.id
                        ? "border-primary bg-primary/10"
                        : "border-border hover:border-primary/50"
                    }`}
                  >
                    <span className={category.color}>{category.icon}</span>
                    <span className="text-sm truncate">{category.title}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Save Button */}
            <button
              onClick={handleSaveEdit}
              disabled={!editTitle.trim() || !editCategory || isSavingEdit}
              className="w-full py-2.5 bg-primary text-primary-foreground rounded-lg font-medium hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {isSavingEdit ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Saving...
                </>
              ) : (
                "Save Changes"
              )}
            </button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Upload Dialog */}
      <Dialog
        open={showUploadDialog}
        onOpenChange={(open) => {
          setShowUploadDialog(open);
          if (!open) {
            resetUploadForm();
            setUploadCategory(null);
          }
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Add New Video</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            {/* File Input */}
            <div>
              <input
                ref={fileInputRef}
                type="file"
                accept="video/*"
                onChange={handleFileSelect}
                className="hidden"
              />
              {selectedFile ? (
                <div className="flex items-center gap-3 p-3 bg-muted rounded-lg">
                  <Play className="w-5 h-5 text-primary flex-shrink-0" />
                  <span className="text-sm truncate flex-1">
                    {selectedFile.name}
                  </span>
                  <button
                    onClick={() => {
                      setSelectedFile(null);
                      if (fileInputRef.current) fileInputRef.current.value = "";
                    }}
                    className="text-muted-foreground hover:text-foreground"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full p-8 border-2 border-dashed border-border rounded-lg hover:border-primary/50 transition-colors flex flex-col items-center gap-2"
                >
                  <Upload className="w-8 h-8 text-muted-foreground" />
                  <span className="text-sm text-muted-foreground">
                    Click to select a video file
                  </span>
                </button>
              )}
            </div>

            {/* Thumbnail Input */}
            <div>
              <label className="text-sm font-medium mb-1.5 block">
                Thumbnail (optional)
              </label>
              <input
                ref={thumbnailInputRef}
                type="file"
                accept="image/*"
                onChange={handleThumbnailSelect}
                className="hidden"
              />
              {selectedThumbnail ? (
                <div className="relative">
                  <img
                    src={thumbnailPreview || ""}
                    alt="Thumbnail preview"
                    className="w-full h-32 object-cover rounded-lg"
                  />
                  <button
                    onClick={clearThumbnail}
                    className="absolute top-2 right-2 p-1 bg-black/50 text-white rounded-full hover:bg-black/70"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => thumbnailInputRef.current?.click()}
                  className="w-full p-4 border-2 border-dashed border-border rounded-lg hover:border-primary/50 transition-colors flex items-center justify-center gap-2"
                >
                  <ImageIcon className="w-5 h-5 text-muted-foreground" />
                  <span className="text-sm text-muted-foreground">
                    Click to add a thumbnail image
                  </span>
                </button>
              )}
            </div>

            {/* Title */}
            <div>
              <label className="text-sm font-medium mb-1.5 block">Title</label>
              <Input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Video title"
              />
            </div>

            {/* Description */}
            <div>
              <label className="text-sm font-medium mb-1.5 block">
                Description (optional)
              </label>
              <Input
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Brief description"
              />
            </div>

            {/* Category Selection */}
            <div>
              <label className="text-sm font-medium mb-1.5 block">Category</label>
              <div className="grid grid-cols-2 gap-2">
                {categories.map((category) => (
                  <button
                    key={category.id}
                    type="button"
                    onClick={() => setUploadCategory(category.id)}
                    className={`flex items-center gap-2 p-2 rounded-lg border transition-all ${
                      uploadCategory === category.id
                        ? "border-primary bg-primary/10"
                        : "border-border hover:border-primary/50"
                    }`}
                  >
                    <span className={category.color}>{category.icon}</span>
                    <span className="text-sm truncate">{category.title}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Upload Button */}
            <button
              onClick={() => handleUpload(uploadCategory || undefined)}
              disabled={!selectedFile || !title.trim() || !uploadCategory || uploading}
              className="w-full py-2.5 bg-primary text-primary-foreground rounded-lg font-medium hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {uploading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Uploading...
                </>
              ) : (
                "Upload Video"
              )}
            </button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Filter Controls */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          {/* Filter Button with Popover */}
          <Popover>
            <PopoverTrigger asChild>
              <button className="flex items-center gap-2 px-3 py-1.5 rounded-full text-sm bg-muted hover:bg-muted/80 transition-all">
                <Filter className="w-4 h-4" />
                <span>Filter</span>
              </button>
            </PopoverTrigger>
            <PopoverContent align="start" className="w-64 p-3">
              <div className="space-y-1">
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-3">
                  Filter by Category
                </p>
                {categories.map((category) => (
                  <button
                    key={category.id}
                    onClick={() => setSelectedCategory(category.id)}
                    className={`flex items-center gap-2 w-full px-3 py-2 rounded-md text-sm hover:bg-muted transition-all text-left ${
                      selectedCategory === category.id ? "bg-muted" : ""
                    }`}
                  >
                    <span className={category.color}>{category.icon}</span>
                    <span>{category.title}</span>
                    <span className="ml-auto text-xs text-muted-foreground">
                      ({getVideoCountForCategory(category.id)})
                    </span>
                  </button>
                ))}
              </div>
            </PopoverContent>
          </Popover>

          {/* Active Filter Pill + Clear Button */}
          {selectedCategory && (
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-primary text-primary-foreground text-sm">
              <span>{categories.find(c => c.id === selectedCategory)?.icon}</span>
              <span>{categories.find(c => c.id === selectedCategory)?.title}</span>
              <button
                onClick={() => setSelectedCategory(null)}
                className="ml-1 p-0.5 rounded-full hover:bg-primary-foreground/20 transition-colors"
                title="Clear filter"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>

        {/* Pagination Controls - Only show when 5+ videos */}
        {showPagination && (
          <div className="flex items-center gap-2">
            <button
              onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="p-1.5 rounded-full bg-muted hover:bg-muted/80 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
              title="Previous page"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            
            <span className="text-sm text-muted-foreground min-w-[60px] text-center">
              {currentPage} / {totalPages}
            </span>
            
            <button
              onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="p-1.5 rounded-full bg-muted hover:bg-muted/80 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
              title="Next page"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>

      {/* Videos Grid - Always Visible */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Add New Video Card - Only for Admins */}
        {role === "admin" && (
          <GlassCard
            padding="none"
            className="overflow-hidden cursor-pointer group hover:border-primary/50 transition-colors"
            onClick={() => {
              setUploadCategory(selectedCategory);
              setShowUploadDialog(true);
            }}
          >
            <div className="aspect-video flex flex-col items-center justify-center bg-muted/30">
              <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mb-3 group-hover:bg-primary/20 transition-colors">
                <Plus className="w-8 h-8 text-primary" />
              </div>
              <p className="font-medium text-foreground">Add new video</p>
            </div>
          </GlassCard>
        )}

        {/* Video Cards */}
        {paginatedVideos.length === 0 ? (
          <div className="col-span-full flex flex-col items-center justify-center py-12 text-center">
            <Play className="w-12 h-12 text-muted-foreground/50 mb-4" />
            <p className="text-muted-foreground">
              {selectedCategory
                ? "No videos in this category yet"
                : "No videos uploaded yet"}
            </p>
          </div>
        ) : (
          paginatedVideos.map((video) => (
            <GlassCard
              key={video.id}
              padding="none"
              className="overflow-hidden group"
            >
              <div
                className="relative aspect-video bg-muted cursor-pointer"
                onClick={() => handleOpenVideo(video)}
              >
                {video.thumbnail_url ? (
                  <img
                    src={video.thumbnail_url}
                    alt={video.title}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-muted">
                    <Play className="w-12 h-12 text-muted-foreground/50" />
                  </div>
                )}
                <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                  <div className="w-16 h-16 bg-primary/90 rounded-full flex items-center justify-center">
                    <Play className="w-8 h-8 text-primary-foreground ml-1" />
                  </div>
                </div>
                {/* Category Badge */}
                {!selectedCategory && video.category && (
                  <span className={`absolute top-2 left-2 px-2 py-1 text-xs font-medium rounded-full bg-black/60 text-white`}>
                    {categories.find(c => c.id === video.category)?.title || video.category}
                  </span>
                )}
                {/* Edit Button - Admins only */}
                {role === "admin" && (
                  <button
                    onClick={(e) => handleOpenEditDialog(video, e)}
                    className="absolute top-2 right-12 p-2 rounded-full bg-black/50 text-white opacity-0 group-hover:opacity-100 hover:bg-black/70 transition-all"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                )}
                {/* Star Button */}
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleStarVideo(video.id);
                  }}
                  className={`absolute top-2 right-2 p-2 rounded-full transition-all ${
                    isVideoStarred(video.id)
                      ? "bg-yellow-500 text-white"
                      : "bg-black/50 text-white opacity-0 group-hover:opacity-100"
                  }`}
                >
                  <Star
                    className={`w-4 h-4 ${isVideoStarred(video.id) ? "fill-current" : ""}`}
                  />
                </button>
              </div>
              <div className="p-4">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-semibold line-clamp-1 flex-1">{video.title}</h3>
                  {isVideoStarred(video.id) && (
                    <Star className="w-4 h-4 text-yellow-500 fill-yellow-500 shrink-0" />
                  )}
                </div>
                {video.description && (
                  <p className="text-sm text-muted-foreground line-clamp-2 mt-1">
                    {video.description}
                  </p>
                )}
              </div>
            </GlassCard>
          ))
        )}
      </div>

      {/* My Video Notes Section */}
      <GlassCard padding="lg" className="mt-8">
        <div className="flex items-center gap-2 mb-4">
          <FileText className="w-5 h-5 text-primary" />
          <Headline as="h2" size="md">My Video Notes</Headline>
        </div>

        {loadingAllNotes ? (
          <div className="space-y-2">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-16 bg-muted/30 rounded-lg animate-pulse" />
            ))}
          </div>
        ) : allUserNotes.length === 0 ? (
          <p className="text-center text-muted-foreground py-6">
            No video notes yet. Watch videos and take notes to see them here.
          </p>
        ) : (
          <div className="space-y-2 max-h-80 overflow-y-auto">
            {allUserNotes.map((note) => (
              <button
                key={note.id}
                onClick={() => {
                  const video = videos.find(v => v.id === note.video_id);
                  if (video) {
                    setPendingSeekTime(note.video_timestamp || 0);
                    handleOpenVideo(video);
                  }
                }}
                className="w-full text-left p-3 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors group"
              >
                <div className="flex items-start gap-3">
                  <div className="flex items-center gap-1 text-xs text-primary bg-primary/10 px-2 py-1 rounded shrink-0">
                    <Clock className="w-3 h-3" />
                    {formatTimestamp(note.video_timestamp || 0)}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs text-muted-foreground mb-1 truncate">
                      {note.video_title}
                    </p>
                    <p className="text-sm line-clamp-2">{note.content}</p>
                  </div>
                  <ChevronRight className="w-4 h-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity shrink-0" />
                </div>
              </button>
            ))}
          </div>
        )}
      </GlassCard>
    </div>
  );
}
