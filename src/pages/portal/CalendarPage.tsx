import { useState, useMemo, useEffect } from "react";
import { Calendar } from "@/components/ui/calendar";
import { GlassCard } from "@/components/ui/GlassCard";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { format } from "date-fns";
import { useAppointments, Appointment, AppointmentInput } from "@/hooks/useAppointments";
import { useDailyEntry } from "@/hooks/useDailyEntry";
import { AppointmentDialog } from "@/components/portal/AppointmentDialog";
import { CalendlyEmbed } from "@/components/portal/CalendlyEmbed";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import {
  Plus,
  Dumbbell,
  Trophy,
  Users,
  User,
  Clock,
  ChevronRight,
  Loader2,
  CalendarCheck,
} from "lucide-react";

const TYPE_CONFIG: Record<string, { icon: typeof Dumbbell; color: string }> = {
  training: { icon: Dumbbell, color: "text-orange-500" },
  game: { icon: Trophy, color: "text-green-500" },
  meeting: { icon: Users, color: "text-blue-500" },
  personal: { icon: User, color: "text-purple-500" },
};

export default function CalendarPage() {
  const { role } = useAuth();
  const navigate = useNavigate();
  const [date, setDate] = useState<Date | undefined>(new Date());
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingAppointment, setEditingAppointment] = useState<Appointment | null>(null);

  const {
    appointments,
    allAppointments,
    isLoading: appointmentsLoading,
    isSaving,
    addAppointment,
    updateAppointment,
    deleteAppointment,
    getAppointmentDates,
    refetch,
  } = useAppointments(date);

  const { entry, isLoading: tasksLoading, toggleTask } = useDailyEntry(date || new Date());

  // Get dates that have appointments for dot indicators
  const appointmentDates = useMemo(() => {
    return new Set(getAppointmentDates());
  }, [getAppointmentDates]);

  // Get dates that have tasks
  const taskDates = useMemo(() => {
    // For now, we only show tasks for the selected date
    // Could be expanded to fetch tasks for the whole month
    return new Set<string>();
  }, []);

  // Redirect users without access
  useEffect(() => {
    if (role === "user") {
      navigate("/portal");
    }
  }, [role, navigate]);

  // Early return if user role (will redirect)
  if (role === "user") {
    return null;
  }

  const handleOpenNewAppointment = () => {
    setEditingAppointment(null);
    setDialogOpen(true);
  };

  const handleEditAppointment = (apt: Appointment) => {
    setEditingAppointment(apt);
    setDialogOpen(true);
  };

  const handleSaveAppointment = async (input: AppointmentInput) => {
    if (editingAppointment) {
      return updateAppointment(editingAppointment.id, input);
    }
    return addAppointment(input);
  };

  const formatTime = (time: string | null) => {
    if (!time) return null;
    const [hours, minutes] = time.split(":");
    const h = parseInt(hours, 10);
    const ampm = h >= 12 ? "PM" : "AM";
    const displayHour = h % 12 || 12;
    return `${displayHour}:${minutes} ${ampm}`;
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl md:text-4xl uppercase tracking-tight">
          Training Calendar
        </h1>
        <p className="text-muted-foreground mt-1">
          Track your schedule and upcoming sessions
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Calendar Card */}
        <GlassCard className="p-6">
          <h2 className="font-display text-xl uppercase mb-4">Select Date</h2>
          <Calendar
            mode="single"
            selected={date}
            onSelect={setDate}
            className="w-full"
            classNames={{
              months: "w-full",
              month: "w-full space-y-4",
              caption: "flex justify-center pt-1 relative items-center mb-4",
              caption_label: "text-lg font-medium",
              nav_button:
                "h-9 w-9 bg-transparent p-0 opacity-50 hover:opacity-100 rounded-full border border-border",
              nav_button_previous: "absolute left-1",
              nav_button_next: "absolute right-1",
              table: "w-full border-collapse",
              head_row: "flex w-full",
              head_cell:
                "text-muted-foreground rounded-md flex-1 font-normal text-sm py-2",
              row: "flex w-full mt-2",
              cell: "flex-1 aspect-square text-center text-base p-1 relative",
              day: "w-full h-full rounded-full flex items-center justify-center hover:bg-accent transition-colors",
              day_selected: "bg-primary text-primary-foreground hover:bg-primary",
              day_today: "bg-orange-500 text-white",
              day_outside: "text-muted-foreground opacity-50",
              day_disabled: "text-muted-foreground opacity-50",
            }}
            modifiers={{
              hasAppointment: (day) =>
                appointmentDates.has(format(day, "yyyy-MM-dd")),
            }}
            modifiersClassNames={{
              hasAppointment: "relative after:absolute after:bottom-1 after:left-1/2 after:-translate-x-1/2 after:w-1.5 after:h-1.5 after:bg-orange-500 after:rounded-full",
            }}
          />
        </GlassCard>

        {/* Details Card */}
        <GlassCard className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-display text-xl uppercase">
              {date ? format(date, "EEEE, MMMM d") : "Select a date"}
            </h2>
            <Button onClick={handleOpenNewAppointment} size="sm">
              <Plus className="h-4 w-4 mr-1" />
              Book
            </Button>
          </div>

          <div className="space-y-6">
            {/* Appointments Section */}
            <div>
              <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wide mb-3">
                Scheduled Sessions
              </h3>
              {appointmentsLoading ? (
                <div className="flex items-center justify-center py-4">
                  <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
                </div>
              ) : appointments.length === 0 ? (
                <p className="text-muted-foreground text-sm py-2">
                  No sessions scheduled
                </p>
              ) : (
                <div className="space-y-2">
                  {appointments.map((apt) => {
                    const config = TYPE_CONFIG[apt.appointment_type] || TYPE_CONFIG.personal;
                    const Icon = config.icon;
                    return (
                      <button
                        key={apt.id}
                        onClick={() => handleEditAppointment(apt)}
                        className="w-full flex items-center gap-3 p-3 rounded-lg bg-card/50 hover:bg-card transition-colors text-left"
                      >
                        <div className={`${config.color}`}>
                          <Icon className="h-5 w-5" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <p className="font-medium truncate">{apt.title}</p>
                            {apt.source === 'calendly' && (
                              <span className="text-xs bg-primary/20 text-primary px-2 py-0.5 rounded flex items-center gap-1">
                                <CalendarCheck className="h-3 w-3" />
                                Calendly
                              </span>
                            )}
                          </div>
                          {apt.start_time && (
                            <p className="text-sm text-muted-foreground flex items-center gap-1">
                              <Clock className="h-3 w-3" />
                              {formatTime(apt.start_time)}
                              {apt.end_time && ` - ${formatTime(apt.end_time)}`}
                            </p>
                          )}
                        </div>
                        <ChevronRight className="h-4 w-4 text-muted-foreground" />
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Daily Tasks Section */}
            <div>
              <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wide mb-3">
                Focus Projects
              </h3>
              {tasksLoading ? (
                <div className="flex items-center justify-center py-4">
                  <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
                </div>
              ) : !entry?.tasks || entry.tasks.length === 0 ? (
                <p className="text-muted-foreground text-sm py-2">
                  No tasks for this day
                </p>
              ) : (
                <div className="space-y-2">
                  {entry.tasks.slice(0, 3).map((task) => (
                    <div
                      key={task.id}
                      className="flex items-center gap-3 p-2 rounded-lg hover:bg-card/50 transition-colors"
                    >
                      <Checkbox
                        checked={task.is_completed}
                        onCheckedChange={() => toggleTask(task.id)}
                        className="h-5 w-5"
                      />
                      <span
                        className={`flex-1 ${
                          task.is_completed
                            ? "line-through text-muted-foreground"
                            : ""
                        }`}
                      >
                        {task.content}
                      </span>
                    </div>
                  ))}
                  {entry.tasks.length > 3 && (
                    <Link
                      to="/portal/targets/daily"
                      className="flex items-center gap-1 text-sm text-primary hover:underline mt-2"
                    >
                      View all {entry.tasks.length} tasks
                      <ChevronRight className="h-4 w-4" />
                    </Link>
                  )}
                </div>
              )}
            </div>
          </div>
        </GlassCard>
      </div>

      {/* Calendly Booking Section */}
      <GlassCard className="p-6">
        <div className="flex items-center gap-2 mb-4">
          <CalendarCheck className="h-5 w-5 text-primary" />
          <h2 className="font-display text-xl uppercase">
            Book a Session with Coach
          </h2>
        </div>
        <p className="text-muted-foreground text-sm mb-4">
          Select an available time slot to schedule your training session
        </p>
        <CalendlyEmbed 
          url="https://calendly.com/daily-moves/locker-room"
          onEventScheduled={() => refetch()}
        />
      </GlassCard>
      {/* Appointment Dialog */}
      <AppointmentDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        selectedDate={date || new Date()}
        appointment={editingAppointment}
        onSave={handleSaveAppointment}
        onDelete={deleteAppointment}
        isSaving={isSaving}
      />
    </div>
  );
}
