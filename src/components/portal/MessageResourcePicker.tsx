import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import { Input } from '@/components/ui/input';
import { FileText, Video, Image, File, Loader2, Search } from 'lucide-react';
import { cn } from '@/lib/utils';

interface Resource {
  id: string;
  title: string;
  description: string | null;
  file_type: string;
  file_url: string;
}

interface MessageResourcePickerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSelectResource: (resource: Resource) => void;
}

const FILE_TYPE_ICONS: Record<string, typeof FileText> = {
  pdf: FileText,
  doc: FileText,
  docx: FileText,
  video: Video,
  mp4: Video,
  mov: Video,
  image: Image,
  jpg: Image,
  jpeg: Image,
  png: Image,
};

export function MessageResourcePicker({ open, onOpenChange, onSelectResource }: MessageResourcePickerProps) {
  const [resources, setResources] = useState<Resource[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const { user } = useAuth();

  useEffect(() => {
    if (open && user) {
      fetchResources();
    }
  }, [open, user]);

  const fetchResources = async () => {
    if (!user) return;

    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('resources')
        .select('id, title, description, file_type, file_url')
        .or(`visibility.eq.public,for_user_id.eq.${user.id}`)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setResources(data || []);
    } catch (error) {
      console.error('Error fetching resources:', error);
    } finally {
      setLoading(false);
    }
  };

  const getIcon = (fileType: string) => {
    const Icon = FILE_TYPE_ICONS[fileType.toLowerCase()] || File;
    return Icon;
  };

  const filteredResources = resources.filter(r =>
    r.title.toLowerCase().includes(search.toLowerCase()) ||
    r.description?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="bottom" className="h-[70vh] rounded-t-xl">
        <SheetHeader className="pb-4">
          <SheetTitle>Attach Resource from Playbook</SheetTitle>
        </SheetHeader>

        <div className="relative mb-4">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search resources..."
            className="pl-9"
          />
        </div>

        <div className="overflow-y-auto h-[calc(100%-100px)] space-y-2">
          {loading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="w-6 h-6 animate-spin text-primary" />
            </div>
          ) : filteredResources.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <File className="w-8 h-8 mx-auto mb-2 opacity-50" />
              <p>No resources found</p>
            </div>
          ) : (
            filteredResources.map((resource) => {
              const Icon = getIcon(resource.file_type);
              return (
                <button
                  key={resource.id}
                  onClick={() => {
                    onSelectResource(resource);
                    onOpenChange(false);
                  }}
                  className={cn(
                    "w-full p-3 flex items-center gap-3 rounded-lg",
                    "hover:bg-muted/50 transition-colors text-left",
                    "border border-border"
                  )}
                >
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <Icon className="w-5 h-5 text-primary" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-foreground truncate">{resource.title}</p>
                    {resource.description && (
                      <p className="text-sm text-muted-foreground truncate">{resource.description}</p>
                    )}
                  </div>
                </button>
              );
            })
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
