type TimestampColumns = {
  created_at: string;
  updated_at: string;
};

type InsertShape<Row, Required extends keyof Row> = Pick<Row, Required> &
  Partial<Omit<Row, Required | "id" | "created_at" | "updated_at">>;

type TableShape<Row, Required extends keyof Row> = {
  Row: Row;
  Insert: InsertShape<Row, Required>;
  Update: Partial<Omit<Row, "id" | "user_id" | "created_at" | "updated_at">>;
  Relationships: [];
};

type Tone =
  | "lime"
  | "sand"
  | "butter"
  | "mint"
  | "blush"
  | "clay"
  | "forest";

type SocialLinks = {
  linkedin?: string;
  x?: string;
  instagram?: string;
  portfolio?: string;
  website?: string;
  email?: string;
};

type ProfileRow = TimestampColumns & {
  id: string;
  display_name: string;
  avatar_url: string | null;
  bio: string;
  timezone: string;
  email: string | null;
  availability_status: string;
  availability_enabled: boolean;
  social_links: SocialLinks;
};

type UserSettingsRow = TimestampColumns & {
  user_id: string;
  accent: "Lime" | "Mint" | "Butter" | "Blush" | "Clay";
  email_notifications: boolean;
  weekly_review: boolean;
  focus_mode: boolean;
  sounds: boolean;
  reduce_motion: boolean;
  monday_start: boolean;
};

type ProjectRow = TimestampColumns & {
  id: string;
  user_id: string;
  name: string;
  description: string;
  status: "planned" | "active" | "paused" | "completed";
  progress: number;
  goal_id: string | null;
  completed_at: string | null;
  due_date: string | null;
  due_label: string;
  mark: string;
  team_labels: string[];
  tone: Tone;
};

type TaskRow = TimestampColumns & {
  id: string;
  user_id: string;
  project_id: string | null;
  project_label: string;
  title: string;
  priority: "High" | "Medium" | "Low";
  status: "todo" | "doing" | "done";
  due_at: string | null;
  due_label: string;
  focus: boolean;
  completed_at: string | null;
};

type ProjectMilestoneRow = TimestampColumns & {
  id: string;
  user_id: string;
  project_id: string;
  title: string;
  is_done: boolean;
  position: number;
  due_date: string | null;
  done_at: string | null;
};

type HabitRow = TimestampColumns & {
  id: string;
  user_id: string;
  name: string;
  goal_id: string | null;
};

type HabitCheckinRow = {
  id: string;
  user_id: string;
  habit_id: string;
  checkin_date: string;
  created_at: string;
};

type NoteRow = TimestampColumns & {
  id: string;
  user_id: string;
  title: string;
  body: string;
  category: string;
  is_pinned: boolean;
  tone: Tone;
};

type CommunicationLogRow = TimestampColumns & {
  id: string;
  user_id: string;
  channel: "email" | "call" | "meeting" | "message" | "other";
  direction: "incoming" | "outgoing" | "not_applicable";
  contact_name: string;
  contact_email: string;
  subject: string;
  notes: string;
  occurred_at: string;
};

type GoalRow = TimestampColumns & {
  id: string;
  user_id: string;
  title: string;
  category: string;
  progress: number;
  deadline: string | null;
  target_description: string;
  deadline_label: string;
  tone: Tone;
};

type TransactionRow = TimestampColumns & {
  id: string;
  user_id: string;
  name: string;
  category: string;
  amount: number;
  transaction_type: "income" | "expense";
  transaction_date: string;
};

type JournalEntryRow = TimestampColumns & {
  id: string;
  user_id: string;
  entry_date: string;
  title: string;
  excerpt: string;
  mood: string;
  tone: Tone;
};

type CalendarEventRow = TimestampColumns & {
  id: string;
  user_id: string;
  title: string;
  description: string;
  starts_at: string;
  ends_at: string | null;
  all_day: boolean;
  tone: Tone;
};

type HealthLogRow = TimestampColumns & {
  id: string;
  user_id: string;
  log_date: string;
  water_glasses: number;
  mood: string | null;
  sleep_minutes: number | null;
  steps: number | null;
  note: string;
};

type WorkoutRow = TimestampColumns & {
  id: string;
  user_id: string;
  workout_date: string;
  title: string;
  detail: string;
  duration_minutes: number | null;
  is_done: boolean;
};

export type Database = {
  public: {
    Tables: {
      profiles: TableShape<ProfileRow, "id">;
      user_settings: TableShape<UserSettingsRow, "user_id">;
      projects: TableShape<ProjectRow, "user_id" | "name">;
      tasks: TableShape<TaskRow, "user_id" | "title">;
      project_milestones: TableShape<
        ProjectMilestoneRow,
        "user_id" | "project_id" | "title"
      >;
      habits: TableShape<HabitRow, "user_id" | "name">;
      habit_checkins: {
        Row: HabitCheckinRow;
        Insert: Pick<HabitCheckinRow, "user_id" | "habit_id"> &
          Partial<Omit<HabitCheckinRow, "id" | "user_id" | "habit_id">>;
        Update: Partial<Pick<HabitCheckinRow, "checkin_date">>;
        Relationships: [];
      };
      notes: TableShape<NoteRow, "user_id" | "title">;
      communication_logs: TableShape<CommunicationLogRow, "user_id">;
      goals: TableShape<GoalRow, "user_id" | "title">;
      transactions: TableShape<
        TransactionRow,
        "user_id" | "name" | "amount" | "transaction_type"
      >;
      journal_entries: TableShape<JournalEntryRow, "user_id" | "title">;
      calendar_events: TableShape<
        CalendarEventRow,
        "user_id" | "title" | "starts_at"
      >;
      health_logs: TableShape<HealthLogRow, "user_id">;
      workouts: TableShape<WorkoutRow, "user_id" | "title">;
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};
