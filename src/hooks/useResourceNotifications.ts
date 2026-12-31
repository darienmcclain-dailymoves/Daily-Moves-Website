import { useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";

export function useResourceNotifications() {
  const { user, role } = useAuth();

  const fetchUploaderName = useCallback(async (uploaderId: string): Promise<string> => {
    try {
      const { data } = await supabase.rpc("get_public_profile", { profile_id: uploaderId });
      if (data && data.length > 0) {
        return data[0].full_name || "A member";
      }
    } catch (error) {
      console.error("Error fetching uploader profile:", error);
    }
    return "A member";
  }, []);

  useEffect(() => {
    // Only subscribe for admin users
    if (!user || role !== "admin") return;

    const channel = supabase
      .channel("resources-notifications")
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "resources",
        },
        async (payload) => {
          const newResource = payload.new as {
            id: string;
            title: string;
            uploaded_by: string;
            file_type: string;
          };

          // Don't notify for own uploads
          if (newResource.uploaded_by === user.id) return;

          // Fetch the uploader's name
          const uploaderName = await fetchUploaderName(newResource.uploaded_by);

          // Show toast notification
          toast.success(`New upload from ${uploaderName}`, {
            description: newResource.title,
            duration: 5000,
            action: {
              label: "View",
              onClick: () => {
                window.location.href = "/portal/resources";
              },
            },
          });
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user, role, fetchUploaderName]);
}
