// Portal Types - Using real Supabase auth and database

export interface User {
  id: string;
  email: string;
  full_name: string;
  handle?: string;
  avatar_url?: string;
  avatar_crop?: string; // JSON string: { zoom: number, x: number, y: number }
  sport?: string;
  goals?: string;
  bio?: string;
  created_at: string;
  updated_at: string;
}

export type AppRole = 'admin' | 'coach' | 'member' | 'user' | 'free';

export interface UserRole {
  id: string;
  user_id: string;
  role: AppRole;
}

export type ResourceFolder = 'journal' | 'guided_self_discovery' | 'personal_development' | null;

export interface Resource {
  id: string;
  title: string;
  description?: string;
  file_url: string;
  file_type: 'document' | 'video' | 'image';
  uploaded_by: string;
  visibility: 'all_members' | 'private';
  for_user_id?: string | null;
  folder?: ResourceFolder;
  icon?: string | null;
  created_at: string;
  // Joined data
  uploader?: User;
}

export interface TrainingProgram {
  id: string;
  title: string;
  description: string;
  content: ProgramContent;
  created_by: string;
  created_at: string;
  updated_at: string;
}

export interface ProgramContent {
  weeks: ProgramWeek[];
}

export interface ProgramWeek {
  week_number: number;
  title: string;
  workouts: Workout[];
}

export interface Workout {
  id: string;
  day: number;
  title: string;
  exercises: Exercise[];
}

export interface Exercise {
  id: string;
  name: string;
  sets?: number;
  reps?: string;
  duration?: string;
  notes?: string;
}

export interface AthleteProgram {
  id: string;
  athlete_id: string;
  program_id: string;
  program?: TrainingProgram;
  assigned_at: string;
  status: 'active' | 'completed' | 'paused';
}

export interface ProgressLog {
  id: string;
  athlete_id: string;
  program_id: string;
  workout_date: string;
  notes?: string;
  metrics: ProgressMetrics;
  created_at: string;
}

export interface ProgressMetrics {
  completed_exercises: string[];
  weights?: Record<string, number>;
  reps?: Record<string, number>;
  duration_minutes?: number;
  rating?: number;
}

export interface Message {
  id: string;
  sender_id: string;
  receiver_id: string;
  content: string;
  is_read: boolean;
  created_at: string;
}

export interface Video {
  id: string;
  title: string;
  description: string;
  video_url: string;
  thumbnail_url: string;
  category: string;
  is_public: boolean;
  created_by: string;
  created_at: string;
}

export interface AuthState {
  user: User | null;
  role: AppRole | null;
  isLoading: boolean;
  isAuthenticated: boolean;
}
