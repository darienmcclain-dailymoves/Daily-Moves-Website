export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.1"
  }
  public: {
    Tables: {
      admin_notification_settings: {
        Row: {
          created_at: string
          enabled: boolean
          id: string
          notification_type: string
          role: Database["public"]["Enums"]["app_role"]
          updated_at: string
        }
        Insert: {
          created_at?: string
          enabled?: boolean
          id?: string
          notification_type: string
          role: Database["public"]["Enums"]["app_role"]
          updated_at?: string
        }
        Update: {
          created_at?: string
          enabled?: boolean
          id?: string
          notification_type?: string
          role?: Database["public"]["Enums"]["app_role"]
          updated_at?: string
        }
        Relationships: []
      }
      app_settings: {
        Row: {
          id: string
          key: string
          updated_at: string
          value: string
        }
        Insert: {
          id?: string
          key: string
          updated_at?: string
          value: string
        }
        Update: {
          id?: string
          key?: string
          updated_at?: string
          value?: string
        }
        Relationships: []
      }
      appointments: {
        Row: {
          appointment_date: string
          appointment_type: string | null
          calendly_event_uri: string | null
          calendly_invitee_uri: string | null
          created_at: string | null
          description: string | null
          end_time: string | null
          id: string
          invitee_email: string | null
          source: string | null
          start_time: string | null
          title: string
          updated_at: string | null
          user_id: string
        }
        Insert: {
          appointment_date: string
          appointment_type?: string | null
          calendly_event_uri?: string | null
          calendly_invitee_uri?: string | null
          created_at?: string | null
          description?: string | null
          end_time?: string | null
          id?: string
          invitee_email?: string | null
          source?: string | null
          start_time?: string | null
          title: string
          updated_at?: string | null
          user_id: string
        }
        Update: {
          appointment_date?: string
          appointment_type?: string | null
          calendly_event_uri?: string | null
          calendly_invitee_uri?: string | null
          created_at?: string | null
          description?: string | null
          end_time?: string | null
          id?: string
          invitee_email?: string | null
          source?: string | null
          start_time?: string | null
          title?: string
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      blocked_users: {
        Row: {
          blocked_at: string
          blocked_by: string
          id: string
          reason: string | null
          user_id: string
        }
        Insert: {
          blocked_at?: string
          blocked_by: string
          id?: string
          reason?: string | null
          user_id: string
        }
        Update: {
          blocked_at?: string
          blocked_by?: string
          id?: string
          reason?: string | null
          user_id?: string
        }
        Relationships: []
      }
      breathing_exercise_logs: {
        Row: {
          created_at: string
          exercise_date: string
          id: string
          points_awarded_at: string | null
          rounds_completed: number
          technique: string
          user_id: string
        }
        Insert: {
          created_at?: string
          exercise_date: string
          id?: string
          points_awarded_at?: string | null
          rounds_completed?: number
          technique: string
          user_id: string
        }
        Update: {
          created_at?: string
          exercise_date?: string
          id?: string
          points_awarded_at?: string | null
          rounds_completed?: number
          technique?: string
          user_id?: string
        }
        Relationships: []
      }
      community_post_views: {
        Row: {
          id: string
          post_id: string
          user_id: string
          viewed_at: string
        }
        Insert: {
          id?: string
          post_id: string
          user_id: string
          viewed_at?: string
        }
        Update: {
          id?: string
          post_id?: string
          user_id?: string
          viewed_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "community_post_views_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "community_posts"
            referencedColumns: ["id"]
          },
        ]
      }
      community_posts: {
        Row: {
          author_id: string
          content: string
          created_at: string
          id: string
          is_pinned: boolean
          post_type: string
          updated_at: string
        }
        Insert: {
          author_id: string
          content: string
          created_at?: string
          id?: string
          is_pinned?: boolean
          post_type?: string
          updated_at?: string
        }
        Update: {
          author_id?: string
          content?: string
          created_at?: string
          id?: string
          is_pinned?: boolean
          post_type?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "community_posts_author_id_fkey"
            columns: ["author_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      daily_entries: {
        Row: {
          created_at: string
          entry_date: string
          id: string
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          entry_date: string
          id?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          entry_date?: string
          id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      daily_gratitude: {
        Row: {
          content: string
          created_at: string
          entry_id: string
          id: string
          position: number
          user_id: string
        }
        Insert: {
          content: string
          created_at?: string
          entry_id: string
          id?: string
          position?: number
          user_id: string
        }
        Update: {
          content?: string
          created_at?: string
          entry_id?: string
          id?: string
          position?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "daily_gratitude_entry_id_fkey"
            columns: ["entry_id"]
            isOneToOne: false
            referencedRelation: "daily_entries"
            referencedColumns: ["id"]
          },
        ]
      }
      daily_notes: {
        Row: {
          content: string
          created_at: string
          entry_id: string
          id: string
          position: number
          user_id: string
        }
        Insert: {
          content: string
          created_at?: string
          entry_id: string
          id?: string
          position?: number
          user_id: string
        }
        Update: {
          content?: string
          created_at?: string
          entry_id?: string
          id?: string
          position?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "daily_notes_entry_id_fkey"
            columns: ["entry_id"]
            isOneToOne: false
            referencedRelation: "daily_entries"
            referencedColumns: ["id"]
          },
        ]
      }
      daily_tasks: {
        Row: {
          content: string
          created_at: string
          entry_id: string
          id: string
          is_completed: boolean
          position: number
          user_id: string
        }
        Insert: {
          content: string
          created_at?: string
          entry_id: string
          id?: string
          is_completed?: boolean
          position?: number
          user_id: string
        }
        Update: {
          content?: string
          created_at?: string
          entry_id?: string
          id?: string
          is_completed?: boolean
          position?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "daily_tasks_entry_id_fkey"
            columns: ["entry_id"]
            isOneToOne: false
            referencedRelation: "daily_entries"
            referencedColumns: ["id"]
          },
        ]
      }
      game_play_logs: {
        Row: {
          created_at: string
          game_type: string
          id: string
          play_count: number
          play_date: string
          points_awarded_at: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          game_type?: string
          id?: string
          play_count?: number
          play_date?: string
          points_awarded_at?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          game_type?: string
          id?: string
          play_count?: number
          play_date?: string
          points_awarded_at?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      game_scores: {
        Row: {
          created_at: string | null
          game_type: string
          id: string
          level: number
          score_ms: number
          user_id: string
        }
        Insert: {
          created_at?: string | null
          game_type?: string
          id?: string
          level: number
          score_ms: number
          user_id: string
        }
        Update: {
          created_at?: string | null
          game_type?: string
          id?: string
          level?: number
          score_ms?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "game_scores_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      habit_completions: {
        Row: {
          completed_date: string
          created_at: string
          habit_id: string
          id: string
          user_id: string
        }
        Insert: {
          completed_date: string
          created_at?: string
          habit_id: string
          id?: string
          user_id: string
        }
        Update: {
          completed_date?: string
          created_at?: string
          habit_id?: string
          id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "habit_completions_habit_id_fkey"
            columns: ["habit_id"]
            isOneToOne: false
            referencedRelation: "habits"
            referencedColumns: ["id"]
          },
        ]
      }
      habits: {
        Row: {
          created_at: string
          goal: number
          id: string
          name: string
          user_id: string
        }
        Insert: {
          created_at?: string
          goal?: number
          id?: string
          name: string
          user_id: string
        }
        Update: {
          created_at?: string
          goal?: number
          id?: string
          name?: string
          user_id?: string
        }
        Relationships: []
      }
      initiative_milestones: {
        Row: {
          completed_at: string | null
          created_at: string
          id: string
          initiative_id: string
          is_completed: boolean
          phase: number
          position: number
          title: string
          user_id: string
        }
        Insert: {
          completed_at?: string | null
          created_at?: string
          id?: string
          initiative_id: string
          is_completed?: boolean
          phase?: number
          position?: number
          title: string
          user_id: string
        }
        Update: {
          completed_at?: string | null
          created_at?: string
          id?: string
          initiative_id?: string
          is_completed?: boolean
          phase?: number
          position?: number
          title?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "initiative_milestones_initiative_id_fkey"
            columns: ["initiative_id"]
            isOneToOne: false
            referencedRelation: "initiatives"
            referencedColumns: ["id"]
          },
        ]
      }
      initiatives: {
        Row: {
          created_at: string
          current_phase: number
          description: string | null
          id: string
          position: number
          status: string
          target_end_date: string | null
          title: string
          total_phases: number
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          current_phase?: number
          description?: string | null
          id?: string
          position?: number
          status?: string
          target_end_date?: string | null
          title: string
          total_phases?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          current_phase?: number
          description?: string | null
          id?: string
          position?: number
          status?: string
          target_end_date?: string | null
          title?: string
          total_phases?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      member_streaks: {
        Row: {
          current_streak: number
          id: string
          last_activity_date: string | null
          level: number
          longest_streak: number
          total_wins: number
          updated_at: string
          user_id: string
        }
        Insert: {
          current_streak?: number
          id?: string
          last_activity_date?: string | null
          level?: number
          longest_streak?: number
          total_wins?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          current_streak?: number
          id?: string
          last_activity_date?: string | null
          level?: number
          longest_streak?: number
          total_wins?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "member_streaks_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      messages: {
        Row: {
          content: string
          created_at: string
          id: string
          is_read: boolean
          receiver_id: string
          resource_id: string | null
          sender_id: string
        }
        Insert: {
          content: string
          created_at?: string
          id?: string
          is_read?: boolean
          receiver_id: string
          resource_id?: string | null
          sender_id: string
        }
        Update: {
          content?: string
          created_at?: string
          id?: string
          is_read?: boolean
          receiver_id?: string
          resource_id?: string | null
          sender_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "messages_resource_id_fkey"
            columns: ["resource_id"]
            isOneToOne: false
            referencedRelation: "resources"
            referencedColumns: ["id"]
          },
        ]
      }
      notification_preferences: {
        Row: {
          created_at: string
          daily_goals_reminder: boolean
          id: string
          meeting_reminder: boolean
          monthly_goals_reminder: boolean
          reminder_time: string | null
          updated_at: string
          user_id: string
          weekly_goals_reminder: boolean
          yearly_goals_reminder: boolean
        }
        Insert: {
          created_at?: string
          daily_goals_reminder?: boolean
          id?: string
          meeting_reminder?: boolean
          monthly_goals_reminder?: boolean
          reminder_time?: string | null
          updated_at?: string
          user_id: string
          weekly_goals_reminder?: boolean
          yearly_goals_reminder?: boolean
        }
        Update: {
          created_at?: string
          daily_goals_reminder?: boolean
          id?: string
          meeting_reminder?: boolean
          monthly_goals_reminder?: boolean
          reminder_time?: string | null
          updated_at?: string
          user_id?: string
          weekly_goals_reminder?: boolean
          yearly_goals_reminder?: boolean
        }
        Relationships: []
      }
      notifications: {
        Row: {
          action_url: string | null
          created_at: string
          id: string
          is_read: boolean
          message: string
          title: string
          type: string
          user_id: string
        }
        Insert: {
          action_url?: string | null
          created_at?: string
          id?: string
          is_read?: boolean
          message: string
          title: string
          type: string
          user_id: string
        }
        Update: {
          action_url?: string | null
          created_at?: string
          id?: string
          is_read?: boolean
          message?: string
          title?: string
          type?: string
          user_id?: string
        }
        Relationships: []
      }
      physical_exercise_logs: {
        Row: {
          created_at: string
          exercise_date: string
          id: string
          points_awarded_at: string | null
          routine_name: string
          routine_type: string
          user_id: string
        }
        Insert: {
          created_at?: string
          exercise_date: string
          id?: string
          points_awarded_at?: string | null
          routine_name: string
          routine_type: string
          user_id: string
        }
        Update: {
          created_at?: string
          exercise_date?: string
          id?: string
          points_awarded_at?: string | null
          routine_name?: string
          routine_type?: string
          user_id?: string
        }
        Relationships: []
      }
      player_progress: {
        Row: {
          created_at: string | null
          credits: number | null
          id: string
          level: number | null
          player_id: string
          tournament_wins: number | null
          updated_at: string | null
          xp: number | null
        }
        Insert: {
          created_at?: string | null
          credits?: number | null
          id?: string
          level?: number | null
          player_id: string
          tournament_wins?: number | null
          updated_at?: string | null
          xp?: number | null
        }
        Update: {
          created_at?: string | null
          credits?: number | null
          id?: string
          level?: number | null
          player_id?: string
          tournament_wins?: number | null
          updated_at?: string | null
          xp?: number | null
        }
        Relationships: []
      }
      player_stats: {
        Row: {
          consistency: number | null
          created_at: string | null
          id: string
          mentality: number | null
          player_id: string
          recovery: number | null
          reflexes: number | null
          skill: number | null
          strength: number | null
          updated_at: string | null
        }
        Insert: {
          consistency?: number | null
          created_at?: string | null
          id?: string
          mentality?: number | null
          player_id: string
          recovery?: number | null
          reflexes?: number | null
          skill?: number | null
          strength?: number | null
          updated_at?: string | null
        }
        Update: {
          consistency?: number | null
          created_at?: string | null
          id?: string
          mentality?: number | null
          player_id?: string
          recovery?: number | null
          reflexes?: number | null
          skill?: number | null
          strength?: number | null
          updated_at?: string | null
        }
        Relationships: []
      }
      players: {
        Row: {
          age_group: string | null
          created_at: string | null
          goals: string[] | null
          hair_color: string | null
          handle: string | null
          id: string
          jersey_color: string | null
          jersey_number: string | null
          onboarding_complete: boolean | null
          position: string | null
          skill_level: string | null
          skin_tone: string | null
          sport: string | null
        }
        Insert: {
          age_group?: string | null
          created_at?: string | null
          goals?: string[] | null
          hair_color?: string | null
          handle?: string | null
          id: string
          jersey_color?: string | null
          jersey_number?: string | null
          onboarding_complete?: boolean | null
          position?: string | null
          skill_level?: string | null
          skin_tone?: string | null
          sport?: string | null
        }
        Update: {
          age_group?: string | null
          created_at?: string | null
          goals?: string[] | null
          hair_color?: string | null
          handle?: string | null
          id?: string
          jersey_color?: string | null
          jersey_number?: string | null
          onboarding_complete?: boolean | null
          position?: string | null
          skill_level?: string | null
          skin_tone?: string | null
          sport?: string | null
        }
        Relationships: []
      }
      post_comments: {
        Row: {
          author_id: string
          content: string
          created_at: string
          id: string
          post_id: string
        }
        Insert: {
          author_id: string
          content: string
          created_at?: string
          id?: string
          post_id: string
        }
        Update: {
          author_id?: string
          content?: string
          created_at?: string
          id?: string
          post_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "post_comments_author_id_fkey"
            columns: ["author_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "post_comments_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "community_posts"
            referencedColumns: ["id"]
          },
        ]
      }
      post_reactions: {
        Row: {
          created_at: string
          id: string
          post_id: string
          reaction_type: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          post_id: string
          reaction_type: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          post_id?: string
          reaction_type?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "post_reactions_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "community_posts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "post_reactions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_crop: string | null
          avatar_size: string | null
          avatar_url: string | null
          bio: string | null
          created_at: string
          email: string
          full_name: string
          goals: string | null
          handle: string | null
          id: string
          phone: string | null
          sport: string | null
          updated_at: string
        }
        Insert: {
          avatar_crop?: string | null
          avatar_size?: string | null
          avatar_url?: string | null
          bio?: string | null
          created_at?: string
          email: string
          full_name: string
          goals?: string | null
          handle?: string | null
          id: string
          phone?: string | null
          sport?: string | null
          updated_at?: string
        }
        Update: {
          avatar_crop?: string | null
          avatar_size?: string | null
          avatar_url?: string | null
          bio?: string | null
          created_at?: string
          email?: string
          full_name?: string
          goals?: string | null
          handle?: string | null
          id?: string
          phone?: string | null
          sport?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      push_subscriptions: {
        Row: {
          auth: string
          created_at: string
          endpoint: string
          id: string
          p256dh: string
          user_id: string
        }
        Insert: {
          auth: string
          created_at?: string
          endpoint: string
          id?: string
          p256dh: string
          user_id: string
        }
        Update: {
          auth?: string
          created_at?: string
          endpoint?: string
          id?: string
          p256dh?: string
          user_id?: string
        }
        Relationships: []
      }
      resources: {
        Row: {
          created_at: string
          description: string | null
          file_type: string
          file_url: string
          folder: string | null
          for_user_id: string | null
          icon: string | null
          id: string
          title: string
          uploaded_by: string
          visibility: string
        }
        Insert: {
          created_at?: string
          description?: string | null
          file_type: string
          file_url: string
          folder?: string | null
          for_user_id?: string | null
          icon?: string | null
          id?: string
          title: string
          uploaded_by: string
          visibility?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          file_type?: string
          file_url?: string
          folder?: string | null
          for_user_id?: string | null
          icon?: string | null
          id?: string
          title?: string
          uploaded_by?: string
          visibility?: string
        }
        Relationships: []
      }
      shirt_rewards: {
        Row: {
          claimed_at: string | null
          created_at: string | null
          id: string
          notes: string | null
          shipping_address: string
          shipping_city: string
          shipping_country: string | null
          shipping_name: string
          shipping_state: string
          shipping_zip: string
          shirt_size: string
          status: string | null
          updated_at: string | null
          user_id: string
        }
        Insert: {
          claimed_at?: string | null
          created_at?: string | null
          id?: string
          notes?: string | null
          shipping_address: string
          shipping_city: string
          shipping_country?: string | null
          shipping_name: string
          shipping_state: string
          shipping_zip: string
          shirt_size: string
          status?: string | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          claimed_at?: string | null
          created_at?: string | null
          id?: string
          notes?: string | null
          shipping_address?: string
          shipping_city?: string
          shipping_country?: string | null
          shipping_name?: string
          shipping_state?: string
          shipping_zip?: string
          shirt_size?: string
          status?: string | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      skill_quests: {
        Row: {
          category: string
          completed_at: string | null
          created_at: string | null
          description: string | null
          expires_at: string
          id: string
          points_reward: number
          status: string | null
          title: string
          user_id: string
          week_number: number
          year: number
        }
        Insert: {
          category: string
          completed_at?: string | null
          created_at?: string | null
          description?: string | null
          expires_at: string
          id?: string
          points_reward?: number
          status?: string | null
          title: string
          user_id: string
          week_number: number
          year: number
        }
        Update: {
          category?: string
          completed_at?: string | null
          created_at?: string | null
          description?: string | null
          expires_at?: string
          id?: string
          points_reward?: number
          status?: string | null
          title?: string
          user_id?: string
          week_number?: number
          year?: number
        }
        Relationships: []
      }
      skill_scores: {
        Row: {
          category: string
          created_at: string | null
          id: string
          points: number | null
          updated_at: string | null
          user_id: string
        }
        Insert: {
          category: string
          created_at?: string | null
          id?: string
          points?: number | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          category?: string
          created_at?: string | null
          id?: string
          points?: number | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "skill_scores_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      starred_videos: {
        Row: {
          created_at: string
          id: string
          position: number
          user_id: string
          video_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          position: number
          user_id: string
          video_id: string
        }
        Update: {
          created_at?: string
          id?: string
          position?: number
          user_id?: string
          video_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "starred_videos_video_id_fkey"
            columns: ["video_id"]
            isOneToOne: false
            referencedRelation: "videos"
            referencedColumns: ["id"]
          },
        ]
      }
      subscriptions: {
        Row: {
          cancel_at_period_end: boolean | null
          created_at: string
          current_period_end: string | null
          current_period_start: string | null
          id: string
          status: string
          stripe_customer_id: string
          stripe_price_id: string | null
          stripe_subscription_id: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          cancel_at_period_end?: boolean | null
          created_at?: string
          current_period_end?: string | null
          current_period_start?: string | null
          id?: string
          status?: string
          stripe_customer_id: string
          stripe_price_id?: string | null
          stripe_subscription_id?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          cancel_at_period_end?: boolean | null
          created_at?: string
          current_period_end?: string | null
          current_period_start?: string | null
          id?: string
          status?: string
          stripe_customer_id?: string
          stripe_price_id?: string | null
          stripe_subscription_id?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      trust_point_awards: {
        Row: {
          award_date: string
          created_at: string
          id: string
          points_awarded: number
          user_id: string
        }
        Insert: {
          award_date: string
          created_at?: string
          id?: string
          points_awarded?: number
          user_id: string
        }
        Update: {
          award_date?: string
          created_at?: string
          id?: string
          points_awarded?: number
          user_id?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          admin_override: boolean | null
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          admin_override?: boolean | null
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          admin_override?: boolean | null
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      video_completions: {
        Row: {
          completed_at: string
          id: string
          points_awarded: boolean
          user_id: string
          video_id: string
        }
        Insert: {
          completed_at?: string
          id?: string
          points_awarded?: boolean
          user_id: string
          video_id: string
        }
        Update: {
          completed_at?: string
          id?: string
          points_awarded?: boolean
          user_id?: string
          video_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "video_completions_video_id_fkey"
            columns: ["video_id"]
            isOneToOne: false
            referencedRelation: "videos"
            referencedColumns: ["id"]
          },
        ]
      }
      video_notes: {
        Row: {
          content: string
          created_at: string
          id: string
          user_id: string
          video_id: string
          video_timestamp: number | null
        }
        Insert: {
          content: string
          created_at?: string
          id?: string
          user_id: string
          video_id: string
          video_timestamp?: number | null
        }
        Update: {
          content?: string
          created_at?: string
          id?: string
          user_id?: string
          video_id?: string
          video_timestamp?: number | null
        }
        Relationships: []
      }
      videos: {
        Row: {
          category: string | null
          created_at: string
          created_by: string
          description: string | null
          id: string
          is_public: boolean | null
          thumbnail_url: string | null
          title: string
          updated_at: string
          video_url: string
        }
        Insert: {
          category?: string | null
          created_at?: string
          created_by: string
          description?: string | null
          id?: string
          is_public?: boolean | null
          thumbnail_url?: string | null
          title: string
          updated_at?: string
          video_url: string
        }
        Update: {
          category?: string | null
          created_at?: string
          created_by?: string
          description?: string | null
          id?: string
          is_public?: boolean | null
          thumbnail_url?: string | null
          title?: string
          updated_at?: string
          video_url?: string
        }
        Relationships: []
      }
      vision_goals: {
        Row: {
          content: string
          created_at: string
          id: string
          is_completed: boolean
          position: number
          updated_at: string
          user_id: string
          year: number
        }
        Insert: {
          content: string
          created_at?: string
          id?: string
          is_completed?: boolean
          position?: number
          updated_at?: string
          user_id: string
          year: number
        }
        Update: {
          content?: string
          created_at?: string
          id?: string
          is_completed?: boolean
          position?: number
          updated_at?: string
          user_id?: string
          year?: number
        }
        Relationships: []
      }
      weekly_goals: {
        Row: {
          content: string
          created_at: string
          id: string
          is_completed: boolean
          position: number
          updated_at: string
          user_id: string
          week_start: string
        }
        Insert: {
          content: string
          created_at?: string
          id?: string
          is_completed?: boolean
          position?: number
          updated_at?: string
          user_id: string
          week_start: string
        }
        Update: {
          content?: string
          created_at?: string
          id?: string
          is_completed?: boolean
          position?: number
          updated_at?: string
          user_id?: string
          week_start?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      get_admin_user_id: { Args: never; Returns: string }
      get_public_profile: {
        Args: { profile_id: string }
        Returns: {
          avatar_url: string
          email: string
          full_name: string
          id: string
        }[]
      }
      get_user_role: {
        Args: { _user_id: string }
        Returns: Database["public"]["Enums"]["app_role"]
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "admin" | "member" | "coach" | "user" | "free"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin", "member", "coach", "user", "free"],
    },
  },
} as const
