import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { format } from "date-fns";
import { Appointment, AppointmentInput } from "@/hooks/useAppointments";
import { Loader2, Trash2 } from "lucide-react";

interface AppointmentDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  selectedDate: Date;
  appointment?: Appointment | null;
  onSave: (input: AppointmentInput) => Promise<unknown>;
  onDelete?: (id: string) => Promise<boolean>;
  isSaving?: boolean;
}

const APPOINTMENT_TYPES = [
  { value: "training", label: "Training" },
  { value: "game", label: "Game" },
  { value: "meeting", label: "Meeting" },
  { value: "personal", label: "Personal" },
];

export function AppointmentDialog({
  open,
  onOpenChange,
  selectedDate,
  appointment,
  onSave,
  onDelete,
  isSaving = false,
}: AppointmentDialogProps) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [appointmentType, setAppointmentType] = useState("training");
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");

  const isEditing = !!appointment;

  useEffect(() => {
    if (appointment) {
      setTitle(appointment.title);
      setDescription(appointment.description || "");
      setAppointmentType(appointment.appointment_type);
      setStartTime(appointment.start_time?.slice(0, 5) || "");
      setEndTime(appointment.end_time?.slice(0, 5) || "");
    } else {
      setTitle("");
      setDescription("");
      setAppointmentType("training");
      setStartTime("");
      setEndTime("");
    }
  }, [appointment, open]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!title.trim()) return;

    const input: AppointmentInput = {
      title: title.trim(),
      description: description.trim() || undefined,
      appointment_date: format(selectedDate, "yyyy-MM-dd"),
      start_time: startTime || undefined,
      end_time: endTime || undefined,
      appointment_type: appointmentType,
    };

    await onSave(input);
    onOpenChange(false);
  };

  const handleDelete = async () => {
    if (appointment && onDelete) {
      const success = await onDelete(appointment.id);
      if (success) {
        onOpenChange(false);
      }
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>
            {isEditing ? "Edit Appointment" : "Book Appointment"}
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="title">Title</Label>
            <Input
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Speed Training"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="type">Type</Label>
            <Select value={appointmentType} onValueChange={setAppointmentType}>
              <SelectTrigger>
                <SelectValue placeholder="Select type" />
              </SelectTrigger>
              <SelectContent>
                {APPOINTMENT_TYPES.map((type) => (
                  <SelectItem key={type.value} value={type.value}>
                    {type.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>Date</Label>
            <Input
              value={format(selectedDate, "EEEE, MMMM d, yyyy")}
              disabled
              className="bg-muted"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="startTime">Start Time</Label>
              <Input
                id="startTime"
                type="time"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="endTime">End Time</Label>
              <Input
                id="endTime"
                type="time"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description (optional)</Label>
            <Textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Add any notes..."
              rows={3}
            />
          </div>

          <DialogFooter className="flex gap-2">
            {isEditing && onDelete && (
              <Button
                type="button"
                variant="destructive"
                onClick={handleDelete}
                disabled={isSaving}
                className="mr-auto"
              >
                <Trash2 className="h-4 w-4 mr-1" />
                Delete
              </Button>
            )}
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={isSaving || !title.trim()}>
              {isSaving && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              {isEditing ? "Update" : "Save"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
