import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { format } from "date-fns";
import { toast } from "sonner";

export interface Appointment {
  id: string;
  user_id: string;
  title: string;
  description: string | null;
  appointment_date: string;
  start_time: string | null;
  end_time: string | null;
  appointment_type: string;
  created_at: string;
  updated_at: string;
  // Calendly integration fields
  calendly_event_uri?: string | null;
  calendly_invitee_uri?: string | null;
  invitee_email?: string | null;
  source?: string | null;
}

export interface AppointmentInput {
  title: string;
  description?: string;
  appointment_date: string;
  start_time?: string;
  end_time?: string;
  appointment_type?: string;
}

export function useAppointments(date?: Date) {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [allAppointments, setAllAppointments] = useState<Appointment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  const fetchAppointments = useCallback(async () => {
    if (!user?.id) return;

    setIsLoading(true);
    try {
      // Fetch appointments for the specific date
      if (date) {
        const dateStr = format(date, "yyyy-MM-dd");
        const { data, error } = await supabase
          .from("appointments")
          .select("*")
          .eq("user_id", user.id)
          .eq("appointment_date", dateStr)
          .order("start_time", { ascending: true });

        if (error) throw error;
        setAppointments(data || []);
      }

      // Also fetch all appointments for the current month (for dot indicators)
      const startOfMonth = date ? new Date(date.getFullYear(), date.getMonth(), 1) : new Date();
      const endOfMonth = date ? new Date(date.getFullYear(), date.getMonth() + 1, 0) : new Date();

      const { data: monthData, error: monthError } = await supabase
        .from("appointments")
        .select("*")
        .eq("user_id", user.id)
        .gte("appointment_date", format(startOfMonth, "yyyy-MM-dd"))
        .lte("appointment_date", format(endOfMonth, "yyyy-MM-dd"));

      if (monthError) throw monthError;
      setAllAppointments(monthData || []);
    } catch (error) {
      console.error("Error fetching appointments:", error);
      toast.error("Failed to load appointments");
    } finally {
      setIsLoading(false);
    }
  }, [user?.id, date]);

  useEffect(() => {
    fetchAppointments();
  }, [fetchAppointments]);

  const addAppointment = async (input: AppointmentInput) => {
    if (!user?.id) return null;

    setIsSaving(true);
    try {
      const { data, error } = await supabase
        .from("appointments")
        .insert({
          user_id: user.id,
          title: input.title,
          description: input.description || null,
          appointment_date: input.appointment_date,
          start_time: input.start_time || null,
          end_time: input.end_time || null,
          appointment_type: input.appointment_type || "training",
        })
        .select()
        .single();

      if (error) throw error;

      toast.success("Appointment created");
      await fetchAppointments();
      return data;
    } catch (error) {
      console.error("Error creating appointment:", error);
      toast.error("Failed to create appointment");
      return null;
    } finally {
      setIsSaving(false);
    }
  };

  const updateAppointment = async (id: string, input: Partial<AppointmentInput>) => {
    if (!user?.id) return false;

    setIsSaving(true);
    try {
      const { error } = await supabase
        .from("appointments")
        .update({
          ...input,
          updated_at: new Date().toISOString(),
        })
        .eq("id", id)
        .eq("user_id", user.id);

      if (error) throw error;

      toast.success("Appointment updated");
      await fetchAppointments();
      return true;
    } catch (error) {
      console.error("Error updating appointment:", error);
      toast.error("Failed to update appointment");
      return false;
    } finally {
      setIsSaving(false);
    }
  };

  const deleteAppointment = async (id: string) => {
    if (!user?.id) return false;

    setIsSaving(true);
    try {
      const { error } = await supabase
        .from("appointments")
        .delete()
        .eq("id", id)
        .eq("user_id", user.id);

      if (error) throw error;

      toast.success("Appointment deleted");
      await fetchAppointments();
      return true;
    } catch (error) {
      console.error("Error deleting appointment:", error);
      toast.error("Failed to delete appointment");
      return false;
    } finally {
      setIsSaving(false);
    }
  };

  const getAppointmentDates = useCallback(() => {
    return allAppointments.map((apt) => apt.appointment_date);
  }, [allAppointments]);

  return {
    appointments,
    allAppointments,
    isLoading,
    isSaving,
    addAppointment,
    updateAppointment,
    deleteAppointment,
    getAppointmentDates,
    refetch: fetchAppointments,
  };
}
