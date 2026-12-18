// Mock data for frontend-first development
import type { User, TrainingProgram, AthleteProgram, ProgressLog, Message, Video } from "@/types/portal";

export const mockCoach: User = {
  id: "coach-001",
  email: "coach@dailymoves.com",
  full_name: "Coach Marcus",
  avatar_url: "/placeholder.svg",
  sport: "Athletic Performance",
  bio: "Head coach at Daily Moves. 15+ years experience in athletic performance training.",
  created_at: "2024-01-01T00:00:00Z",
  updated_at: "2024-01-01T00:00:00Z",
};

export const mockAthlete: User = {
  id: "athlete-001",
  email: "athlete@example.com",
  full_name: "Alex Johnson",
  avatar_url: "/placeholder.svg",
  sport: "Track & Field",
  goals: "Improve 100m sprint time by 0.3 seconds this season",
  bio: "College athlete focused on speed and agility training.",
  created_at: "2024-06-01T00:00:00Z",
  updated_at: "2024-06-01T00:00:00Z",
};

export const mockAthletes: User[] = [
  mockAthlete,
  {
    id: "athlete-002",
    email: "sarah@example.com",
    full_name: "Sarah Williams",
    avatar_url: "/placeholder.svg",
    sport: "Soccer",
    goals: "Increase endurance and leg strength",
    bio: "Professional soccer player looking to enhance performance.",
    created_at: "2024-05-15T00:00:00Z",
    updated_at: "2024-05-15T00:00:00Z",
  },
  {
    id: "athlete-003",
    email: "mike@example.com",
    full_name: "Mike Chen",
    avatar_url: "/placeholder.svg",
    sport: "Basketball",
    goals: "Improve vertical jump and court speed",
    bio: "High school basketball player preparing for college tryouts.",
    created_at: "2024-04-20T00:00:00Z",
    updated_at: "2024-04-20T00:00:00Z",
  },
];

export const mockPrograms: TrainingProgram[] = [
  {
    id: "program-001",
    title: "Speed & Agility Foundation",
    description: "8-week program focused on developing explosive speed and quick direction changes.",
    content: {
      weeks: [
        {
          week_number: 1,
          title: "Foundation Building",
          workouts: [
            {
              id: "w1-d1",
              day: 1,
              title: "Sprint Mechanics",
              exercises: [
                { id: "e1", name: "A-Skips", sets: 3, reps: "20 meters" },
                { id: "e2", name: "B-Skips", sets: 3, reps: "20 meters" },
                { id: "e3", name: "High Knees", sets: 3, reps: "20 meters" },
                { id: "e4", name: "Acceleration Sprints", sets: 4, reps: "30 meters" },
              ],
            },
            {
              id: "w1-d2",
              day: 3,
              title: "Agility Drills",
              exercises: [
                { id: "e5", name: "Ladder Drills", duration: "10 minutes" },
                { id: "e6", name: "Cone Shuffles", sets: 4, reps: "30 seconds" },
                { id: "e7", name: "T-Drill", sets: 4, reps: "1 rep" },
              ],
            },
            {
              id: "w1-d3",
              day: 5,
              title: "Speed Endurance",
              exercises: [
                { id: "e8", name: "150m Sprints", sets: 4, reps: "1 rep", notes: "90% effort" },
                { id: "e9", name: "Walking Recovery", duration: "3 minutes between sets" },
              ],
            },
          ],
        },
      ],
    },
    created_by: "coach-001",
    created_at: "2024-01-15T00:00:00Z",
    updated_at: "2024-01-15T00:00:00Z",
  },
  {
    id: "program-002",
    title: "Strength & Power",
    description: "12-week progressive strength program for athletic performance.",
    content: {
      weeks: [
        {
          week_number: 1,
          title: "Base Strength",
          workouts: [
            {
              id: "w1-d1",
              day: 1,
              title: "Lower Body",
              exercises: [
                { id: "e1", name: "Squats", sets: 4, reps: "8" },
                { id: "e2", name: "Romanian Deadlifts", sets: 3, reps: "10" },
                { id: "e3", name: "Walking Lunges", sets: 3, reps: "12 each leg" },
                { id: "e4", name: "Calf Raises", sets: 3, reps: "15" },
              ],
            },
            {
              id: "w1-d2",
              day: 3,
              title: "Upper Body",
              exercises: [
                { id: "e5", name: "Bench Press", sets: 4, reps: "8" },
                { id: "e6", name: "Pull-ups", sets: 3, reps: "Max" },
                { id: "e7", name: "Shoulder Press", sets: 3, reps: "10" },
              ],
            },
          ],
        },
      ],
    },
    created_by: "coach-001",
    created_at: "2024-02-01T00:00:00Z",
    updated_at: "2024-02-01T00:00:00Z",
  },
];

export const mockAthletePrograms: AthleteProgram[] = [
  {
    id: "ap-001",
    athlete_id: "athlete-001",
    program_id: "program-001",
    program: mockPrograms[0],
    assigned_at: "2024-06-01T00:00:00Z",
    status: "active",
  },
];

export const mockProgressLogs: ProgressLog[] = [
  {
    id: "pl-001",
    athlete_id: "athlete-001",
    program_id: "program-001",
    workout_date: "2024-06-03",
    notes: "Felt strong today, good form on sprints",
    metrics: {
      completed_exercises: ["e1", "e2", "e3", "e4"],
      duration_minutes: 45,
      rating: 4,
    },
    created_at: "2024-06-03T10:00:00Z",
  },
  {
    id: "pl-002",
    athlete_id: "athlete-001",
    program_id: "program-001",
    workout_date: "2024-06-05",
    notes: "Agility work was challenging but completed all sets",
    metrics: {
      completed_exercises: ["e5", "e6", "e7"],
      duration_minutes: 40,
      rating: 3,
    },
    created_at: "2024-06-05T10:00:00Z",
  },
  {
    id: "pl-003",
    athlete_id: "athlete-001",
    program_id: "program-001",
    workout_date: "2024-06-07",
    notes: "Great speed endurance session",
    metrics: {
      completed_exercises: ["e8", "e9"],
      duration_minutes: 35,
      rating: 5,
    },
    created_at: "2024-06-07T10:00:00Z",
  },
];

export const mockMessages: Message[] = [
  {
    id: "msg-001",
    sender_id: "coach-001",
    receiver_id: "athlete-001",
    content: "Welcome to your new training program! Let me know if you have any questions about the workouts.",
    is_read: true,
    created_at: "2024-06-01T09:00:00Z",
  },
  {
    id: "msg-002",
    sender_id: "athlete-001",
    receiver_id: "coach-001",
    content: "Thanks Coach! Quick question - should I warm up before the sprint mechanics drill?",
    is_read: true,
    created_at: "2024-06-01T10:30:00Z",
  },
  {
    id: "msg-003",
    sender_id: "coach-001",
    receiver_id: "athlete-001",
    content: "Absolutely! Do a 5-10 minute light jog and dynamic stretching before every session. I'll add that to the program notes.",
    is_read: true,
    created_at: "2024-06-01T11:00:00Z",
  },
  {
    id: "msg-004",
    sender_id: "coach-001",
    receiver_id: "athlete-001",
    content: "Great work on your first week! Your progress logs look solid. Keep up the consistency! 💪",
    is_read: false,
    created_at: "2024-06-08T08:00:00Z",
  },
];

export const mockVideos: Video[] = [
  {
    id: "vid-001",
    title: "Sprint Mechanics Breakdown",
    description: "Learn the fundamentals of proper sprint form including arm drive, knee lift, and foot strike.",
    video_url: "https://www.youtube.com/embed/dQw4w9WgXcQ",
    thumbnail_url: "/placeholder.svg",
    category: "Speed Training",
    is_public: false,
    created_by: "coach-001",
    created_at: "2024-01-10T00:00:00Z",
  },
  {
    id: "vid-002",
    title: "Agility Ladder Fundamentals",
    description: "Master the most effective ladder drills for improving foot speed and coordination.",
    video_url: "https://www.youtube.com/embed/dQw4w9WgXcQ",
    thumbnail_url: "/placeholder.svg",
    category: "Agility",
    is_public: false,
    created_by: "coach-001",
    created_at: "2024-01-15T00:00:00Z",
  },
  {
    id: "vid-003",
    title: "Proper Warm-Up Routine",
    description: "A complete dynamic warm-up to prepare your body for intense training.",
    video_url: "https://www.youtube.com/embed/dQw4w9WgXcQ",
    thumbnail_url: "/placeholder.svg",
    category: "Warm-Up",
    is_public: true,
    created_by: "coach-001",
    created_at: "2024-01-20T00:00:00Z",
  },
  {
    id: "vid-004",
    title: "Recovery & Stretching",
    description: "Essential post-workout stretches and recovery techniques for optimal performance.",
    video_url: "https://www.youtube.com/embed/dQw4w9WgXcQ",
    thumbnail_url: "/placeholder.svg",
    category: "Recovery",
    is_public: false,
    created_by: "coach-001",
    created_at: "2024-02-01T00:00:00Z",
  },
];

export const videoCategories = ["All", "Speed Training", "Agility", "Strength", "Warm-Up", "Recovery"];
