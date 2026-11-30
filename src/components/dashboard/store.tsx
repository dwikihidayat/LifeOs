"use client";

import * as React from "react";
import { createClient } from "@/lib/supabase/client";
import type { Database } from "@/lib/supabase/database.types";
import type {
  SidebarNavGroup,
  SidebarNavItem,
  SidebarProfile,
} from "@/lib/sidebar-store";
import type {
  Goal,
  GoalMilestone,
  Habit,
  JournalEntry,
  Note,
  Priority,
  Project,
  Task,
  TaskStatus,
  ToneKey,
  Transaction,
} from "@/lib/dashboard-data";
import {
  addDays,
  getTodayJakarta,
  getWeekDateKeys,
  toDateKey,
} from "@/lib/date";
import {
  getGoalProgress,
  getHabitStreak,
  getProjectProgress,
} from "@/lib/flow";
import {
  initialTasks,
  initialHabits,
  initialNotes,
  initialMilestones,
  initialGoalMilestones,
  initialGoals,
  calendarEvents as initialCalendarEvents,
  projects as initialProjects,
} from "@/lib/dashboard-data";

type Tables = Database["public"]["Tables"];
type ProfileRow = Tables["profiles"]["Row"];
type SettingsRow = Tables["user_settings"]["Row"];
type ProjectRow = Tables["projects"]["Row"];
type TaskRow = Tables["tasks"]["Row"];
type MilestoneRow = Tables["project_milestones"]["Row"];
type HabitRow = Tables["habits"]["Row"];
type HabitCheckinRow = Tables["habit_checkins"]["Row"];
type NoteRow = Tables["notes"]["Row"];
type GoalRow = Tables["goals"]["Row"];
type TransactionRow = Tables["transactions"]["Row"];
type JournalRow = Tables["journal_entries"]["Row"];
type CalendarRow = Tables["calendar_events"]["Row"];
type HealthRow = Tables["health_logs"]["Row"];
type WorkoutRow = Tables["workouts"]["Row"];

export type ProjectMilestone = MilestoneRow & {
  due_date?: string | null;
};
export type CalendarEvent = CalendarRow & {
  day: number;
  month: number;
  year: number;
  time: string;
};

type HealthInput = {
  waterGlasses: number;
  mood: string | null;
  sleepMinutes?: number | null;
  steps?: number | null;
  note?: string;
};

type DashboardContextValue = {
  ready: boolean;
  loading: boolean;
  error: string | null;
  clearError: () => void;
  reload: () => void;
  userId: string | null;
  userEmail: string;
  profile: ProfileRow | null;
  settings: SettingsRow | null;
  saveAccount: (input: {
    profile: Pick<ProfileRow, "display_name" | "bio" | "timezone"> & {
      email?: string;
      avatar_url?: string | null;
    };
    settings: Pick<
      SettingsRow,
      | "accent"
      | "email_notifications"
      | "weekly_review"
      | "focus_mode"
      | "sounds"
      | "reduce_motion"
      | "monday_start"
    >;
  }) => void;
  sidebarNav: SidebarNavGroup[];
  sidebarProfile: SidebarProfile;
  addSidebarNavigationItem: (
    groupId: string,
    item: { label: string; href: string },
  ) => Promise<void>;
  deleteSidebarNavigationItem: (id: string) => Promise<void>;
  updateSidebarProfileInfo: (patch: Partial<SidebarProfile>) => Promise<void>;
  saveProfile: (input: Pick<ProfileRow, "display_name" | "bio" | "timezone">) => void;
  saveSettings: (input: Pick<
    SettingsRow,
    | "accent"
    | "email_notifications"
    | "weekly_review"
    | "focus_mode"
    | "sounds"
    | "reduce_motion"
    | "monday_start"
  >) => void;
  uploadAvatar: (file: File) => void;
  clearAvatar: () => void;
  tasks: Task[];
  addTask: (input: {
    title: string;
    project?: string;
    projectId?: string | null;
    priority?: Priority;
    due?: string;
    dueDate?: string | null;
    status?: TaskStatus;
  }) => void;
  updateTask: (
    id: string,
    input: { projectId?: string | null; dueDate?: string | null },
  ) => Promise<boolean>;
  toggleTask: (id: string) => void;
  setTaskStatus: (id: string, status: TaskStatus) => void;
  deleteTask: (id: string) => Promise<boolean>;
  deleteTasks: (ids: string[]) => Promise<boolean>;
  restoreTasks: (tasks: Task[]) => Promise<boolean>;
  toggleFocus: (id: string) => void;
  habits: Habit[];
  todayIndex: number;
  habitCheckinDates: string[];
  toggleHabit: (id: string, dayIndex: number) => void;
  addHabit: (name: string) => void;
  notes: Note[];
  addNote: (input: {
    title: string;
    body: string;
    category: string;
    tone?: ToneKey;
  }) => void;
  updateNote: (
    id: string,
    input: { title?: string; body?: string; category?: string },
  ) => void;
  deleteNote: (id: string) => void;
  togglePin: (id: string) => void;
  goals: Goal[];
  goalMilestones: GoalMilestone[];
  addGoalMilestone: (goalId: string, title: string) => void;
  toggleGoalMilestone: (id: string) => void;
  deleteGoalMilestone: (id: string) => void;
  bumpGoal: (id: string, amount: number) => void;
  deleteGoal: (id: string) => void;
  updateGoal: (
    id: string,
    updates: Partial<{
      title: string;
      category: string;
      target: string;
      progress: number;
    }>,
  ) => void;
  addGoal: (input: {
    title: string;
    category: string;
    target: string;
    tone?: ToneKey;
    milestones?: string[];
  }) => void;
  transactions: Transaction[];
  addTransaction: (input: {
    name: string;
    category: string;
    amount: number;
    type: "income" | "expense";
  }) => void;
  deleteTransaction: (id: string) => void;
  journal: JournalEntry[];
  addJournal: (input: {
    title: string;
    excerpt: string;
    mood: string;
    tone?: ToneKey;
  }) => void;
  updateJournal: (
    id: string,
    input: { title?: string; excerpt?: string; mood?: string },
  ) => void;
  deleteJournal: (id: string) => void;
  projects: Project[];
  addProject: (input: {
    name: string;
    description: string;
    tone: ToneKey;
    status?: "planned" | "active" | "paused" | "completed";
    progress?: number;
    dueLabel?: string;
    dueDate?: string | null;
  }) => void;
  updateProject: (
    id: string,
    input: {
      name?: string;
      description?: string;
      tone?: ToneKey;
      status?: "planned" | "active" | "paused" | "completed";
      progress?: number;
      dueLabel?: string;
      dueDate?: string | null;
    },
  ) => void;
  deleteProject: (id: string) => void;
  projectMilestones: ProjectMilestone[];
  addProjectMilestone: (
    projectId: string,
    title: string,
    dueDate?: string,
  ) => void;
  toggleProjectMilestone: (id: string) => void;
  deleteProjectMilestone: (id: string) => void;
  calendarEvents: CalendarEvent[];
  addCalendarEvent: (input: {
    title: string;
    date: string;
    time: string;
    tone: ToneKey;
  }) => void;
  deleteCalendarEvent: (id: string) => void;
  healthLogs: HealthRow[];
  saveHealthLog: (input: HealthInput) => void;
  workouts: WorkoutRow[];
  addWorkout: (input: {
    title: string;
    detail: string;
    durationMinutes?: number;
  }) => void;
  toggleWorkout: (id: string) => void;
  completeWorkouts: () => void;
  quickAddOpen: boolean;
  setQuickAddOpen: (open: boolean) => void;
};

const DashboardContext = React.createContext<DashboardContextValue | null>(null);

function messageFromError(error: unknown) {
  return error instanceof Error
    ? error.message
      : "Something went wrong while saving data to Supabase.";
}

function localDateKey(date: Date) {
  return toDateKey(date);
}

function makeWeekDates() {
  return getWeekDateKeys(getTodayJakarta());
}

function formatShortDate(value: string) {
  return new Date(`${value.slice(0, 10)}T12:00:00`).toLocaleDateString(
    "en-US",
    { month: "short", day: "numeric" },
  );
}

function formatDate(value: string) {
  return new Date(`${value.slice(0, 10)}T12:00:00`).toLocaleDateString(
    "en-US",
    { month: "short", day: "numeric", year: "numeric" },
  );
}

function formatTime(value: string) {
  return new Date(value).toLocaleTimeString("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function parseDateLabel(value: string) {
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? null : localDateKey(parsed);
}

function mapProjects(rows: ProjectRow[], taskRows: TaskRow[]): Project[] {
  return rows.map((row) => ({
    id: row.id,
    name: row.name,
    description: row.description,
    progress: row.progress,
    tasks: taskRows.filter((task) => task.project_id === row.id).length,
    due: row.due_label,
    due_date: row.due_date,
    goal_id: row.goal_id,
    completedAt: row.completed_at,
    mark: row.mark || row.name.slice(0, 1).toUpperCase(),
    tone: row.tone,
    status:
      row.status === "active"
        ? "Active"
        : row.status === "paused"
          ? "Paused"
          : row.status === "completed"
            ? "Completed"
            : "Planned",
    team: row.team_labels,
  }));
}

function mapTasks(rows: TaskRow[]): Task[] {
  return rows.map((row) => ({
    id: row.id,
    title: row.title,
    project: row.project_id ? row.project_label : "Tanpa proyek",
    projectId: row.project_id,
    priority: row.priority,
    due: row.due_label,
    dueDate: row.due_at,
    status: row.status,
    focus: row.focus,
    completedAt: row.completed_at,
  }));
}

function mapHabits(rows: HabitRow[], checkins: HabitCheckinRow[], week: string[]): Habit[] {
  return rows.map((row) => {
    const habitCheckins = checkins.filter((item) => item.habit_id === row.id);
    const checkedDates = new Set(habitCheckins.map((item) => item.checkin_date));
    return {
      id: row.id,
      name: row.name,
      streak: getHabitStreak(row.id, checkins, toDateKey(getTodayJakarta())),
      days: week.map((date) => checkedDates.has(date)),
      goal_id: row.goal_id,
    };
  });
}

function mapNotes(rows: NoteRow[]): Note[] {
  return rows.map((row) => ({
    id: row.id,
    title: row.title,
    body: row.body,
    category: row.category,
    time: formatShortDate(row.updated_at),
    pinned: row.is_pinned,
    tone: row.tone,
  }));
}

function mapGoals(rows: GoalRow[]): Goal[] {
  return rows.map((row) => ({
    id: row.id,
    title: row.title,
    category: row.category,
    progress: row.progress,
    target: row.target_description,
    deadline: row.deadline_label,
    tone: row.tone,
    deadline_date: row.deadline,
  }));
}

function mapTransactions(rows: TransactionRow[]): Transaction[] {
  return rows.map((row) => ({
    id: row.id,
    name: row.name,
    category: row.category,
    amount:
      row.transaction_type === "income"
        ? Math.abs(row.amount)
        : -Math.abs(row.amount),
    date: formatShortDate(row.transaction_date),
    dateKey: row.transaction_date,
    type: row.transaction_type,
  }));
}

function mapJournal(rows: JournalRow[]): JournalEntry[] {
  return rows.map((row) => ({
    id: row.id,
    date: formatDate(row.entry_date),
    dateKey: row.entry_date,
    title: row.title,
    excerpt: row.excerpt,
    mood: row.mood,
    tone: row.tone,
  }));
}

function mapCalendarEvents(rows: CalendarRow[]): CalendarEvent[] {
  return rows.map((row) => {
    const date = new Date(row.starts_at);
    return {
      ...row,
      day: date.getDate(),
      month: date.getMonth(),
      year: date.getFullYear(),
      time: row.all_day ? "All day" : formatTime(row.starts_at),
    };
  });
}

const DEFAULT_PROFILE: ProfileRow = {
  id: "local-user",
  display_name: "Dwiki Hidayat",
  bio: "Your On-Demand Design & Growth Partner 0 → 1 → ∞",
  avatar_url: null,
  timezone: "Asia/Jakarta",
  email: "wikuyid@gmail.com",
  availability_status: "1 slot tersedia",
  availability_enabled: true,
  social_links: {},
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString(),
};

const DEFAULT_EMAIL = "wikuyid@gmail.com";

const DEFAULT_SIDEBAR_NAV: SidebarNavGroup[] = [
  {
    id: "workspace",
    label: "Workspace",
    items: [
      { id: "overview", href: "/", label: "Overview" },
      { id: "tasks", href: "/tasks", label: "Tasks" },
      { id: "projects", href: "/projects", label: "Projects" },
      { id: "calendar", href: "/calendar", label: "Calendar" },
    ],
  },
  {
    id: "life-management",
    label: "Life Management",
    items: [
      { id: "habits", href: "/habits", label: "Habits" },
      { id: "goals", href: "/goals", label: "Goals" },
      { id: "finance", href: "/finance", label: "Finance" },
      { id: "health", href: "/health", label: "Health & Wellness" },
    ],
  },
  {
    id: "personal-space",
    label: "Personal Space",
    items: [
      { id: "notes", href: "/notes", label: "Notes" },
      { id: "journal", href: "/journal", label: "Journal" },
      { id: "analytics", href: "/analytics", label: "Analytics" },
    ],
  },
];

const DEFAULT_SIDEBAR_PROFILE: SidebarProfile = {
  display_name: "Dwiki Hidayat",
  email: "wikuyid@gmail.com",
  bio: "Your On-Demand Design & Growth Partner 0 → 1 → ∞",
  avatar_url: null,
  availability: {
    status: "1 slot tersedia",
    available: true,
  },
  social_links: {
    linkedin: "https://linkedin.com",
    x: "https://x.com",
    instagram: "https://instagram.com",
    portfolio: "https://portfolio.com",
    website: "https://example.com",
    email: "wikuyid@gmail.com",
  },
};

export function DashboardProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [userId, setUserId] = React.useState<string | null>(null);
  const [userEmail, setUserEmail] = React.useState<string>(DEFAULT_EMAIL);
  const [profile, setProfile] = React.useState<ProfileRow | null>(DEFAULT_PROFILE);
  const [settings, setSettings] = React.useState<SettingsRow | null>(null);
  const [tasks, setTasks] = React.useState<Task[]>(initialTasks);
  const [taskRows, setTaskRows] = React.useState<TaskRow[]>([]);
  const [habits, setHabits] = React.useState<Habit[]>(initialHabits);
  const [habitCheckins, setHabitCheckins] = React.useState<HabitCheckinRow[]>([]);
  const [habitCheckinDates, setHabitCheckinDates] = React.useState<string[]>([]);
  const [weekDates, setWeekDates] = React.useState<string[]>([]);
  const [todayIndex, setTodayIndex] = React.useState(5);
  const [notes, setNotes] = React.useState<Note[]>(initialNotes);
  const [goals, setGoals] = React.useState<Goal[]>(() => {
    if (typeof window !== "undefined") {
      try {
        const saved = window.localStorage.getItem("life_os_goals");
        if (saved) {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed) && parsed.length > 0) return parsed;
        }
      } catch {}
    }
    return initialGoals;
  });
  const [goalMilestones, setGoalMilestones] = React.useState<GoalMilestone[]>(() => {
    if (typeof window !== "undefined") {
      try {
        const saved = window.localStorage.getItem("life_os_goal_milestones");
        if (saved) {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed)) return parsed;
        }
      } catch {}
    }
    return initialGoalMilestones;
  });
  const [transactions, setTransactions] = React.useState<Transaction[]>([]);
  const [journal, setJournal] = React.useState<JournalEntry[]>([]);
  const [projects, setProjects] = React.useState<Project[]>(() => {
    if (typeof window !== "undefined") {
      try {
        const saved = window.localStorage.getItem("life_os_projects");
        if (saved) {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed) && parsed.length > 0) return parsed;
        }
      } catch {}
    }
    return initialProjects;
  });
  const [projectMilestones, setProjectMilestones] = React.useState<
    ProjectMilestone[]
  >(() => {
    if (typeof window !== "undefined") {
      try {
        const saved = window.localStorage.getItem("life_os_milestones");
        if (saved) return JSON.parse(saved);
      } catch {}
    }
    return initialMilestones.map((m) => ({
      id: m.id,
      user_id: "local-user",
      project_id: m.project_id,
      title: m.title,
      is_done: m.is_done,
      position: m.position,
      due_date: m.due_date,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    }));
  });
  const [calendarEvents, setCalendarEvents] = React.useState<CalendarEvent[]>(() => {
    if (typeof window !== "undefined") {
      try {
        const saved = window.localStorage.getItem("life_os_calendar_events");
        if (saved) {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed) && parsed.length > 0) return parsed;
        }
      } catch {}
    }
    const today = new Date();
    const currentYear = today.getFullYear();
    const currentMonth = today.getMonth();

    const baseEvents: CalendarEvent[] = initialCalendarEvents.map((e, idx) => {
      const startsAt = new Date(currentYear, currentMonth, e.day, 9, 0, 0);
      return {
        id: `cal-init-${idx}`,
        user_id: "local-user",
        title: e.title,
        description: "",
        starts_at: startsAt.toISOString(),
        ends_at: null,
        all_day: false,
        tone: e.tone,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        day: e.day,
        month: currentMonth,
        year: currentYear,
        time: e.time,
      };
    });

    const milestoneEvents: CalendarEvent[] = initialMilestones
      .filter((m) => m.due_date)
      .map((m, idx) => {
        const parsed = new Date(m.due_date);
        const project = initialProjects.find((p) => p.id === m.project_id);
        return {
          id: `cal-m-init-${idx}`,
          user_id: "local-user",
          title: `[${project?.name || "Milestone"}] ${m.title}`,
          description: "",
          starts_at: parsed.toISOString(),
          ends_at: null,
          all_day: false,
          tone: project?.tone || "lime",
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
          day: parsed.getDate(),
          month: parsed.getMonth(),
          year: parsed.getFullYear(),
          time: "09:00",
        };
      });

    const projectDueEvents: CalendarEvent[] = initialProjects
      .filter((p) => p.due_date)
      .map((p) => {
        const parsed = new Date(`${p.due_date!}T09:00:00`);
        return {
          id: `cal-proj-${p.id}`,
          user_id: "local-user",
          title: `[Project Due] ${p.name}`,
          description: `Target deadline for ${p.name}`,
          starts_at: parsed.toISOString(),
          ends_at: null,
          all_day: false,
          tone: p.tone,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
          day: parsed.getDate(),
          month: parsed.getMonth(),
          year: parsed.getFullYear(),
          time: "09:00",
        };
      });

    return [...baseEvents, ...milestoneEvents, ...projectDueEvents];
  });
  const [healthLogs, setHealthLogs] = React.useState<HealthRow[]>([]);
  const [workouts, setWorkouts] = React.useState<WorkoutRow[]>([]);
  const [quickAddOpen, setQuickAddOpen] = React.useState(false);
  const [sidebarNav, setSidebarNav] = React.useState<SidebarNavGroup[]>(DEFAULT_SIDEBAR_NAV);
  const [sidebarProfile, setSidebarProfile] = React.useState<SidebarProfile>(DEFAULT_SIDEBAR_PROFILE);

  React.useEffect(() => {
    if (typeof window !== "undefined") {
      void Promise.resolve().then(() => {
        try {
          const savedEmail = window.localStorage.getItem("life_os_email");
          if (savedEmail) setUserEmail(savedEmail);

          const savedProfile = window.localStorage.getItem("life_os_profile");
          if (savedProfile) {
            const parsed = JSON.parse(savedProfile);
            if (
              parsed.avatar_url &&
              parsed.avatar_url.includes("isnscgngbvupzzswzafy.supabase.co")
            ) {
              parsed.avatar_url = null;
              window.localStorage.setItem("life_os_profile", JSON.stringify(parsed));
            }
            setProfile(parsed);
          }

          const savedSidebar = window.localStorage.getItem("life_os_sidebar_profile");
          if (savedSidebar) {
            const parsed = JSON.parse(savedSidebar);
            if (
              parsed.avatar_url &&
              parsed.avatar_url.includes("isnscgngbvupzzswzafy.supabase.co")
            ) {
              parsed.avatar_url = null;
              window.localStorage.setItem(
                "life_os_sidebar_profile",
                JSON.stringify(parsed),
              );
            }
            setSidebarProfile(parsed);
          }

          const savedSettings = window.localStorage.getItem("life_os_settings");
          if (savedSettings) setSettings(JSON.parse(savedSettings));
        } catch {}
      });
    }

    fetch("/api/sidebar")
      .then((res) => res.json())
      .then((res) => {
        if (res.success && res.data) {
          if (res.data.navigation) setSidebarNav(res.data.navigation);
          if (res.data.profile) {
            const p = res.data.profile;
            if (
              p.avatar_url &&
              p.avatar_url.includes("isnscgngbvupzzswzafy.supabase.co")
            ) {
              p.avatar_url = null;
            }
            setSidebarProfile(p);
            setProfile((prev) => ({
              ...(prev || DEFAULT_PROFILE),
              display_name: p.display_name,
              email: p.email,
              bio: p.bio,
              avatar_url: p.avatar_url,
              availability_status: p.availability?.status ?? "1 Spots Available",
              availability_enabled: p.availability?.available ?? true,
              social_links: p.social_links ?? {},
              updated_at: new Date().toISOString(),
            }));
            if (p.email) {
              setUserEmail(p.email);
            }
            try {
              if (typeof window !== "undefined") {
                window.localStorage.setItem("life_os_sidebar_profile", JSON.stringify(p));
                if (p.email) window.localStorage.setItem("life_os_email", p.email);
              }
            } catch {}
          }
        }
      })
      .catch(() => {});
  }, []);

  const addSidebarNavigationItem = React.useCallback(
    async (groupId: string, item: { label: string; href: string }) => {
      const newItem: SidebarNavItem = {
        id: item.label.toLowerCase().replace(/[^a-z0-9]/g, "-") || `item-${Date.now()}`,
        label: item.label,
        href: item.href,
      };
      setSidebarNav((prev) =>
        prev.map((g) => (g.id === groupId ? { ...g, items: [...g.items, newItem] } : g))
      );
      try {
        await fetch("/api/sidebar/items", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ groupId, item }),
        });
      } catch (err) {
        console.error("Could not persist new sidebar item:", err);
      }
    },
    [],
  );

  const deleteSidebarNavigationItem = React.useCallback(
    async (id: string) => {
      setSidebarNav((prev) =>
        prev.map((g) => ({
          ...g,
          items: g.items.filter((item) => item.id !== id),
        }))
      );
      try {
        await fetch(`/api/sidebar/items?id=${encodeURIComponent(id)}`, {
          method: "DELETE",
        });
      } catch (err) {
        console.error("Could not delete sidebar item:", err);
      }
    },
    [],
  );

  const updateSidebarProfileInfo = React.useCallback(
    async (patch: Partial<SidebarProfile>) => {
      setSidebarProfile((prev) => {
        const next: SidebarProfile = {
          ...prev,
          ...patch,
          availability: { ...prev.availability, ...(patch.availability || {}) },
          social_links: { ...prev.social_links, ...(patch.social_links || {}) },
        };
        try {
          if (typeof window !== "undefined") {
            window.localStorage.setItem("life_os_sidebar_profile", JSON.stringify(next));
          }
        } catch {}
        return next;
      });

      setProfile((prev) =>
        prev
          ? {
              ...prev,
              display_name: patch.display_name ?? prev.display_name,
              email: patch.email ?? prev.email,
              bio: patch.bio ?? prev.bio,
              avatar_url: patch.avatar_url !== undefined ? patch.avatar_url : prev.avatar_url,
              availability_status:
                patch.availability?.status ?? prev.availability_status,
              availability_enabled:
                patch.availability?.available ?? prev.availability_enabled,
              social_links: patch.social_links
                ? { ...prev.social_links, ...patch.social_links }
                : prev.social_links,
              updated_at: new Date().toISOString(),
            }
          : prev,
      );

      if (patch.email) {
        setUserEmail(patch.email);
        try {
          if (typeof window !== "undefined") {
            window.localStorage.setItem("life_os_email", patch.email);
          }
        } catch {}
      }

      // Persist to server config via /api/profile
      try {
        await fetch("/api/profile", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(patch),
        });
      } catch (err) {
        console.warn("Could not save to /api/profile:", err);
      }

      if (!userId) return;

      void (async () => {
        try {
          const { error } = await createClient()
            .from("profiles")
            .upsert({
              id: userId,
              ...(patch.display_name ? { display_name: patch.display_name } : {}),
              ...(patch.bio ? { bio: patch.bio } : {}),
              ...(patch.email ? { email: patch.email } : {}),
              ...(patch.avatar_url !== undefined ? { avatar_url: patch.avatar_url } : {}),
              ...(patch.availability
                ? {
                    availability_status: patch.availability.status,
                    availability_enabled: patch.availability.available,
                  }
                : {}),
              ...(patch.social_links
                ? { social_links: patch.social_links }
                : {}),
            });
          if (error) throw error;
        } catch (err) {
          console.error("Could not update sidebar profile:", err);
        }
      })();
    },
    [userId],
  );

  const loadDashboard = React.useCallback(async () => {
    try {
      const supabase = createClient();
      const { data: userData, error: userError } = await supabase.auth.getUser();
      if (userError) throw userError;
      if (!userData.user) throw new Error("Sesi tidak ditemukan. Silakan masuk lagi.");

      const currentWeek = makeWeekDates();
      const today = getTodayJakarta();
      const checkinStart = addDays(today, -370);
      const recentStart = addDays(today, -90);
      const [profileResult, settingsResult, projectResult, taskResult,
        milestoneResult, habitResult, checkinResult, noteResult,
        goalResult, transactionResult, journalResult, calendarResult, healthResult,
        workoutResult] = await Promise.all([
        supabase.from("profiles").select("*").eq("id", userData.user.id).maybeSingle(),
        supabase.from("user_settings").select("*").eq("user_id", userData.user.id).maybeSingle(),
        supabase.from("projects").select("*").eq("user_id", userData.user.id).order("created_at", { ascending: false }),
        supabase.from("tasks").select("*").eq("user_id", userData.user.id).order("created_at", { ascending: false }),
        supabase.from("project_milestones").select("*").eq("user_id", userData.user.id).order("position"),
        supabase.from("habits").select("*").eq("user_id", userData.user.id).order("created_at"),
        supabase.from("habit_checkins").select("*").eq("user_id", userData.user.id).gte("checkin_date", localDateKey(checkinStart)),
        supabase.from("notes").select("*").eq("user_id", userData.user.id).order("updated_at", { ascending: false }),
        supabase.from("goals").select("*").eq("user_id", userData.user.id).order("created_at"),
        supabase.from("transactions").select("*").eq("user_id", userData.user.id).order("transaction_date", { ascending: false }),
        supabase.from("journal_entries").select("*").eq("user_id", userData.user.id).order("entry_date", { ascending: false }),
        supabase.from("calendar_events").select("*").eq("user_id", userData.user.id).order("starts_at"),
        supabase.from("health_logs").select("*").eq("user_id", userData.user.id).gte("log_date", localDateKey(recentStart)).order("log_date", { ascending: false }),
        supabase.from("workouts").select("*").eq("user_id", userData.user.id).gte("workout_date", localDateKey(recentStart)).order("workout_date", { ascending: false }),
      ] as const);

      const failedResult = [
        profileResult,
        settingsResult,
        projectResult,
        taskResult,
        milestoneResult,
        habitResult,
        checkinResult,
        noteResult,
        goalResult,
        transactionResult,
        journalResult,
        calendarResult,
        healthResult,
        workoutResult,
      ].find((result) => result.error);
      if (failedResult?.error) throw failedResult.error;

      const loadedTasks = taskResult.data ?? [];
      const loadedCheckins = checkinResult.data ?? [];
      setUserId(userData.user.id);
      setUserEmail(userData.user.email ?? "");
      setProfile(profileResult.data);
      if (profileResult.data) {
        const loadedProfile = profileResult.data;
        setSidebarProfile((prev) => ({
          ...prev,
          display_name: loadedProfile.display_name,
          email:
            loadedProfile.email ?? userData.user.email ?? prev.email,
          bio: loadedProfile.bio,
          avatar_url: loadedProfile.avatar_url,
          availability: {
            status: loadedProfile.availability_status,
            available: loadedProfile.availability_enabled,
          },
          social_links: loadedProfile.social_links ?? {},
        }));
      }
      setSettings(settingsResult.data);
      setTaskRows(loadedTasks);
      setTasks(mapTasks(loadedTasks));
      setHabitCheckins(loadedCheckins);
      setHabitCheckinDates(
        loadedCheckins.map((checkin) => checkin.checkin_date),
      );
      setWeekDates(currentWeek);
      const jakartaToday = getTodayJakarta();
      setTodayIndex((jakartaToday.getDay() + 6) % 7);
      setHabits(mapHabits(habitResult.data ?? [], loadedCheckins, currentWeek));
      setNotes(mapNotes(noteResult.data ?? []));
      setGoals(mapGoals(goalResult.data ?? []));
      setTransactions(mapTransactions(transactionResult.data ?? []));
      setJournal(mapJournal(journalResult.data ?? []));
      setProjects(mapProjects(projectResult.data ?? [], loadedTasks));
      setProjectMilestones(milestoneResult.data ?? []);
      setCalendarEvents(mapCalendarEvents(calendarResult.data ?? []));
      setHealthLogs(healthResult.data ?? []);
      setWorkouts(workoutResult.data ?? []);
    } catch (caught) {
      const message = messageFromError(caught);
      console.error("Could not load dashboard data:", caught);
      setError(message);
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    let active = true;
    void Promise.resolve().then(() => {
      if (active) void loadDashboard();
    });
    return () => {
      active = false;
    };
  }, [loadDashboard]);

  const reloadDashboard = React.useCallback(() => {
    setLoading(true);
    setError(null);
    void loadDashboard();
  }, [loadDashboard]);

  const mutate = React.useCallback(
    async (operation: () => Promise<void>, reloadAfter = true) => {
      setError(null);
      if (!userId) {
        console.warn("Offline/local mode: skipping Supabase sync.");
        return false;
      }
      try {
        await operation();
        if (reloadAfter) await loadDashboard();
        return true;
      } catch (caught) {
        const msg = messageFromError(caught);
        console.warn("Could not save dashboard data to Supabase:", msg);
        setError(msg);
        return false;
      }
    },
    [loadDashboard, userId],
  );

  const requireUserId = React.useCallback(() => {
    if (!userId) throw new Error("Session is not ready. Try reloading the page.");
    return userId;
  }, [userId]);

  const addTask = React.useCallback(
    (input: {
      title: string;
      project?: string;
      projectId?: string | null;
      priority?: Priority;
      due?: string;
      dueDate?: string | null;
      status?: TaskStatus;
    }) => {
      const title = input.title.trim();
      if (!title) return;
      void mutate(async () => {
        const supabase = createClient();
        const user_id = requireUserId();
        const project = input.projectId
          ? projects.find((item) => item.id === input.projectId)
          : projects.find((item) => item.name === input.project);
        const rawDue = input.due?.trim() || "";
        const dueDate =
          input.dueDate !== undefined
            ? input.dueDate
            : /^\d{4}-\d{2}-\d{2}$/.test(rawDue)
              ? rawDue
              : parseDateLabel(rawDue);
        const dueLabel = dueDate
          ? formatShortDate(dueDate)
          : rawDue && !parseDateLabel(rawDue)
            ? rawDue
            : "Tanpa tenggat";
        const projectLabel = project?.name ?? "Tanpa proyek";
        const { error } = await supabase.from("tasks").insert({
          user_id,
          title,
          project_id: project?.id ?? null,
          project_label: projectLabel,
          priority: input.priority ?? "Medium",
          status: input.status ?? "todo",
          due_label: dueLabel,
          due_at: dueDate ? new Date(`${dueDate}T12:00:00+07:00`).toISOString() : null,
        });
        if (error) throw error;

        if (dueDate) {
          const startsAt = new Date(`${dueDate}T09:00:00+07:00`);
          const { error: calendarError } = await supabase
            .from("calendar_events")
            .insert({
              user_id,
              title: `Task: ${title}`,
              starts_at: startsAt.toISOString(),
              tone: "lime",
            });
          if (calendarError) {
            console.warn("Could not sync task to calendar:", calendarError);
          }
        }
      });
    },
    [mutate, projects, requireUserId],
  );

  const updateTask = React.useCallback(
    async (
      id: string,
      input: { projectId?: string | null; dueDate?: string | null },
    ) => {
      const task = taskRows.find((item) => item.id === id);
      if (!task) return false;

      const projectId =
        input.projectId !== undefined ? input.projectId : task.project_id;
      const project = projectId
        ? projects.find((item) => item.id === projectId)
        : null;
      const dueDate = input.dueDate !== undefined
        ? input.dueDate
        : task.due_at;
      const dueInstant = dueDate
        ? /^\d{4}-\d{2}-\d{2}$/.test(dueDate)
          ? new Date(`${dueDate}T12:00:00+07:00`).toISOString()
          : dueDate
        : null;
      const dueDateKey = dueDate?.slice(0, 10) ?? null;
      const changes: {
        project_id?: string | null;
        project_label?: string;
        due_at?: string | null;
        due_label?: string;
      } = {};

      if (input.projectId !== undefined) {
        changes.project_id = project?.id ?? null;
        changes.project_label = project?.name ?? "Tanpa proyek";
      }
      if (input.dueDate !== undefined) {
        changes.due_at = dueInstant;
        changes.due_label = dueDateKey ? formatShortDate(dueDateKey) : "Tanpa tenggat";
      }

      return mutate(async () => {
        const { error } = await createClient()
          .from("tasks")
          .update(changes)
          .eq("id", id);
        if (error) throw error;
      });
    },
    [mutate, projects, taskRows],
  );

  const toggleTask = React.useCallback(
    (id: string) => {
      const row = taskRows.find((task) => task.id === id);
      if (!row) return;
      const status = row.status === "done" ? "todo" : "done";
      const completedAt = status === "done" ? new Date().toISOString() : null;
      setTaskRows((previous) =>
        previous.map((item) =>
          item.id === id ? { ...item, status, completed_at: completedAt } : item,
        ),
      );
      setTasks((previous) =>
        previous.map((item) =>
          item.id === id
            ? { ...item, status, completedAt }
            : item,
        ),
      );
      void mutate(async () => {
        const { error } = await createClient()
          .from("tasks")
          .update({
            status,
            completed_at: completedAt,
          })
          .eq("id", id);
        if (error) throw error;
      }, false).then((success) => {
        if (success) return;
        setTaskRows((previous) =>
          previous.map((item) =>
            item.id === id ? { ...item, status: row.status, completed_at: row.completed_at } : item,
          ),
        );
        setTasks((previous) =>
          previous.map((item) =>
            item.id === id
              ? { ...item, status: row.status, completedAt: row.completed_at }
              : item,
          ),
        );
      });
    },
    [mutate, taskRows],
  );

  const setTaskStatus = React.useCallback(
    (id: string, status: TaskStatus) => {
      void mutate(async () => {
        const { error } = await createClient()
          .from("tasks")
          .update({
            status,
            completed_at: status === "done" ? new Date().toISOString() : null,
          })
          .eq("id", id);
        if (error) throw error;
      });
    },
    [mutate],
  );

  const deleteTasks = React.useCallback(
    async (ids: string[]) => {
      if (ids.length === 0) return true;
      return mutate(async () => {
        const { error } = await createClient()
          .from("tasks")
          .delete()
          .in("id", ids);
        if (error) throw error;
      });
    },
    [mutate],
  );

  const deleteTask = React.useCallback(
    (id: string) => {
      return deleteTasks([id]);
    },
    [deleteTasks],
  );

  const restoreTasks = React.useCallback(
    async (deletedTasks: Task[]) => {
      if (deletedTasks.length === 0) return true;
      return mutate(async () => {
        const user_id = requireUserId();
        const rows = deletedTasks.map((task) => {
          const project = task.projectId
            ? projects.find((item) => item.id === task.projectId)
            : null;
          return {
            user_id,
            title: task.title,
            project_id: project?.id ?? null,
            project_label: project?.name ?? "Tanpa proyek",
            priority: task.priority,
            status: task.status,
            due_at: task.dueDate ?? null,
            due_label: task.due || "Tanpa tenggat",
            focus: task.focus ?? false,
            completed_at: task.completedAt ?? null,
          };
        });
        const { error } = await createClient().from("tasks").insert(rows);
        if (error) throw error;
      });
    },
    [mutate, projects, requireUserId],
  );

  const toggleFocus = React.useCallback(
    (id: string) => {
      const row = taskRows.find((task) => task.id === id);
      if (!row) return;
      void mutate(async () => {
        const { error } = await createClient()
          .from("tasks")
          .update({ focus: !row.focus })
          .eq("id", id);
        if (error) throw error;
      });
    },
    [mutate, taskRows],
  );

  const addHabit = React.useCallback(
    (name: string) => {
      const clean = name.trim();
      if (!clean) return;
      void mutate(async () => {
        const { error } = await createClient().from("habits").insert({
          user_id: requireUserId(),
          name: clean,
        });
        if (error) throw error;
      });
    },
    [mutate, requireUserId],
  );

  const toggleHabit = React.useCallback(
    (id: string, dayIndex: number) => {
      const date = weekDates[dayIndex];
      if (!date) return;
      const checkin = habitCheckins.find(
        (item) => item.habit_id === id && item.checkin_date === date,
      );
      setHabits((previous) =>
        previous.map((habit) =>
          habit.id === id
            ? {
                ...habit,
                days: habit.days.map((done, index) =>
                  index === dayIndex ? !done : done,
                ),
              }
            : habit,
        ),
      );
      setHabitCheckins((previous) =>
        checkin
          ? previous.filter((item) => item.id !== checkin.id)
          : [
              ...previous,
              {
                id: `optimistic-${id}-${date}`,
                habit_id: id,
                checkin_date: date,
              } as HabitCheckinRow,
            ],
      );
      void mutate(async () => {
        const supabase = createClient();
        const result = checkin
          ? await supabase
              .from("habit_checkins")
              .delete()
              .eq("id", checkin.id)
          : await supabase.from("habit_checkins").insert({
              user_id: requireUserId(),
              habit_id: id,
              checkin_date: date,
            });
        if (result.error) throw result.error;
      }, false).then((success) => {
        if (success) return;
        setHabits((previous) =>
          previous.map((habit) =>
            habit.id === id
              ? {
                  ...habit,
                  days: habit.days.map((done, index) =>
                    index === dayIndex ? !done : done,
                  ),
                }
              : habit,
          ),
        );
        setHabitCheckins((previous) =>
          checkin
            ? [...previous, checkin]
            : previous.filter((item) => item.id !== `optimistic-${id}-${date}`),
        );
      });
    },
    [habitCheckins, mutate, requireUserId, weekDates],
  );

  const addNote = React.useCallback(
    (input: { title: string; body: string; category: string; tone?: ToneKey }) => {
      const title = input.title.trim();
      if (!title) return;
      void mutate(async () => {
        const { error } = await createClient().from("notes").insert({
          user_id: requireUserId(),
          title,
          body: input.body.trim(),
          category: input.category.trim() || "Personal",
          tone: input.tone ?? "butter",
        });
        if (error) throw error;
      });
    },
    [mutate, requireUserId],
  );

  const updateNote = React.useCallback(
    (
      id: string,
      input: { title?: string; body?: string; category?: string },
    ) => {
      void mutate(async () => {
        const payload: { title?: string; body?: string; category?: string } = {};
        if (input.title !== undefined) payload.title = input.title.trim();
        if (input.body !== undefined) payload.body = input.body.trim();
        if (input.category !== undefined) {
          payload.category = input.category.trim() || "Personal";
        }
        if (Object.keys(payload).length === 0) return;
        const { error } = await createClient()
          .from("notes")
          .update(payload)
          .eq("id", id);
        if (error) throw error;
      });
    },
    [mutate],
  );

  const deleteNote = React.useCallback(
    (id: string) => {
      void mutate(async () => {
        const { error } = await createClient().from("notes").delete().eq("id", id);
        if (error) throw error;
      });
    },
    [mutate],
  );

  const togglePin = React.useCallback(
    (id: string) => {
      const note = notes.find((item) => item.id === id);
      if (!note) return;
      void mutate(async () => {
        const { error } = await createClient()
          .from("notes")
          .update({ is_pinned: !note.pinned })
          .eq("id", id);
        if (error) throw error;
      });
    },
    [mutate, notes],
  );

  const addGoal = React.useCallback(
    (input: {
      title: string;
      category: string;
      target: string;
      tone?: ToneKey;
      milestones?: string[];
    }) => {
      const title = input.title.trim();
      if (!title) return;
      const cleanMilestones = (input.milestones ?? [])
        .map((m) => m.trim())
        .filter(Boolean);

      if (!userId) {
        const newId = `g-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
        const newGoal: Goal = {
          id: newId,
          title,
          category: input.category.trim() || "Personal",
          progress: 0,
          target: input.target.trim() || "New goal",
          deadline: "No deadline",
          tone: input.tone ?? "lime",
        };
        setGoals((prev) => {
          const next = [...prev, newGoal];
          try {
            if (typeof window !== "undefined") {
              window.localStorage.setItem("life_os_goals", JSON.stringify(next));
            }
          } catch {}
          return next;
        });
        if (cleanMilestones.length > 0) {
          setGoalMilestones((prev) => {
            const added: GoalMilestone[] = cleanMilestones.map((mTitle, idx) => ({
              id: `gm-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 6)}`,
              goal_id: newId,
              title: mTitle,
              is_done: false,
            }));
            const next = [...prev, ...added];
            try {
              if (typeof window !== "undefined") {
                window.localStorage.setItem("life_os_goal_milestones", JSON.stringify(next));
              }
            } catch {}
            return next;
          });
        }
        return;
      }

      void mutate(async () => {
        const { data, error } = await createClient()
          .from("goals")
          .insert({
            user_id: requireUserId(),
            title,
            category: input.category.trim() || "Personal",
            target_description: input.target.trim() || "New goal",
            deadline_label: "No deadline",
            tone: input.tone ?? "lime",
            progress: 0,
          })
          .select("id")
          .single();
        if (error) throw error;
        if (data?.id && cleanMilestones.length > 0) {
          setGoalMilestones((prev) => {
            const added: GoalMilestone[] = cleanMilestones.map((mTitle, idx) => ({
              id: `gm-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 6)}`,
              goal_id: data.id,
              title: mTitle,
              is_done: false,
            }));
            const next = [...prev, ...added];
            try {
              if (typeof window !== "undefined") {
                window.localStorage.setItem("life_os_goal_milestones", JSON.stringify(next));
              }
            } catch {}
            return next;
          });
        }
      });
    },
    [mutate, requireUserId, userId],
  );

  const bumpGoal = React.useCallback(
    (id: string, amount: number) => {
      const goal = goals.find((item) => item.id === id);
      if (!goal) return;
      const nextProgress = Math.min(100, Math.max(0, (goal.progress ?? 0) + amount));
      setGoals((prev) =>
        prev.map((item) => (item.id === id ? { ...item, progress: nextProgress } : item)),
      );
      void mutate(async () => {
        const { error } = await createClient()
          .from("goals")
          .update({ progress: nextProgress })
          .eq("id", id);
        if (error) throw error;
      });
    },
    [goals, mutate],
  );

  const deleteGoal = React.useCallback(
    (id: string) => {
      setGoals((prev) => prev.filter((item) => item.id !== id));
      setGoalMilestones((prev) => {
        const next = prev.filter((m) => m.goal_id !== id);
        try {
          if (typeof window !== "undefined") {
            window.localStorage.setItem("life_os_goal_milestones", JSON.stringify(next));
          }
        } catch {}
        return next;
      });
      void mutate(async () => {
        const { error } = await createClient().from("goals").delete().eq("id", id);
        if (error) throw error;
      });
    },
    [mutate],
  );

  const updateGoal = React.useCallback(
    (
      id: string,
      updates: Partial<{
        title: string;
        category: string;
        target: string;
        progress: number;
      }>,
    ) => {
      setGoals((prev) =>
        prev.map((item) => {
          if (item.id !== id) return item;
          return {
            ...item,
            ...(updates.title !== undefined ? { title: updates.title } : {}),
            ...(updates.category !== undefined ? { category: updates.category } : {}),
            ...(updates.target !== undefined ? { target: updates.target } : {}),
            ...(updates.progress !== undefined ? { progress: updates.progress } : {}),
          };
        }),
      );
      void mutate(async () => {
        const payload: Tables["goals"]["Update"] = {};
        if (updates.title !== undefined) payload.title = updates.title;
        if (updates.category !== undefined) payload.category = updates.category;
        if (updates.target !== undefined) payload.target_description = updates.target;
        if (updates.progress !== undefined) payload.progress = updates.progress;
        const { error } = await createClient().from("goals").update(payload).eq("id", id);
        if (error) throw error;
      });
    },
    [mutate],
  );

  const syncGoalProgressFromMilestones = React.useCallback(
    (goalId: string, nextMilestones: GoalMilestone[]) => {
      const gMilestones = nextMilestones.filter((m) => m.goal_id === goalId);
      const done = gMilestones.filter((m) => m.is_done).length;
      const progress = gMilestones.length > 0 ? Math.round((done / gMilestones.length) * 100) : 0;
      setGoals((prev) => {
        const next = prev.map((item) => (item.id === goalId ? { ...item, progress } : item));
        if (!userId) {
          try {
            if (typeof window !== "undefined") {
              window.localStorage.setItem("life_os_goals", JSON.stringify(next));
            }
          } catch {}
        }
        return next;
      });
      if (userId) {
        void (async () => {
          try {
            await createClient()
              .from("goals")
              .update({ progress })
              .eq("id", goalId);
          } catch (e) {
            console.warn("Could not sync goal progress to Supabase:", e);
          }
        })();
      }
    },
    [userId],
  );

  const addGoalMilestone = React.useCallback(
    (goalId: string, title: string) => {
      const clean = title.trim();
      if (!clean) return;
      const newMilestone: GoalMilestone = {
        id: `gm-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        goal_id: goalId,
        title: clean,
        is_done: false,
      };
      setGoalMilestones((prev) => {
        const next = [...prev, newMilestone];
        try {
          if (typeof window !== "undefined") {
            window.localStorage.setItem("life_os_goal_milestones", JSON.stringify(next));
          }
        } catch {}
        syncGoalProgressFromMilestones(goalId, next);
        return next;
      });
    },
    [syncGoalProgressFromMilestones],
  );

  const toggleGoalMilestone = React.useCallback(
    (id: string) => {
      setGoalMilestones((prev) => {
        const target = prev.find((m) => m.id === id);
        const next = prev.map((m) => (m.id === id ? { ...m, is_done: !m.is_done } : m));
        try {
          if (typeof window !== "undefined") {
            window.localStorage.setItem("life_os_goal_milestones", JSON.stringify(next));
          }
        } catch {}
        if (target) {
          syncGoalProgressFromMilestones(target.goal_id, next);
        }
        return next;
      });
    },
    [syncGoalProgressFromMilestones],
  );

  const deleteGoalMilestone = React.useCallback(
    (id: string) => {
      setGoalMilestones((prev) => {
        const target = prev.find((m) => m.id === id);
        const next = prev.filter((m) => m.id !== id);
        try {
          if (typeof window !== "undefined") {
            window.localStorage.setItem("life_os_goal_milestones", JSON.stringify(next));
          }
        } catch {}
        if (target) {
          syncGoalProgressFromMilestones(target.goal_id, next);
        }
        return next;
      });
    },
    [syncGoalProgressFromMilestones],
  );

  const addTransaction = React.useCallback(
    (input: {
      name: string;
      category: string;
      amount: number;
      type: "income" | "expense";
    }) => {
      const name = input.name.trim();
      if (!name || !Number.isFinite(input.amount)) return;
      void mutate(async () => {
        const { error } = await createClient().from("transactions").insert({
          user_id: requireUserId(),
          name,
          category: input.category.trim() || "Other",
          amount: Math.abs(input.amount),
          transaction_type: input.type,
        });
        if (error) throw error;
      });
    },
    [mutate, requireUserId],
  );

  const deleteTransaction = React.useCallback(
    (id: string) => {
      void mutate(async () => {
        const { error } = await createClient()
          .from("transactions")
          .delete()
          .eq("id", id);
        if (error) throw error;
      });
    },
    [mutate],
  );

  const addJournal = React.useCallback(
    (input: {
      title: string;
      excerpt: string;
      mood: string;
      tone?: ToneKey;
    }) => {
      const title = input.title.trim();
      if (!title) return;
      void mutate(async () => {
        const { error } = await createClient()
          .from("journal_entries")
          .insert({
            user_id: requireUserId(),
            title,
            excerpt: input.excerpt.trim(),
            mood: input.mood,
            tone: input.tone ?? "mint",
          });
        if (error) throw error;
      });
    },
    [mutate, requireUserId],
  );

  const updateJournal = React.useCallback(
    (id: string, input: { title?: string; excerpt?: string; mood?: string }) => {
      void mutate(async () => {
        const payload: { title?: string; excerpt?: string; mood?: string } = {};
        if (input.title !== undefined) payload.title = input.title.trim();
        if (input.excerpt !== undefined) payload.excerpt = input.excerpt.trim();
        if (input.mood !== undefined) payload.mood = input.mood;
        if (Object.keys(payload).length === 0) return;
        const { error } = await createClient()
          .from("journal_entries")
          .update(payload)
          .eq("id", id);
        if (error) throw error;
      });
    },
    [mutate],
  );

  const deleteJournal = React.useCallback(
    (id: string) => {
      void mutate(async () => {
        const { error } = await createClient()
          .from("journal_entries")
          .delete()
          .eq("id", id);
        if (error) throw error;
      });
    },
    [mutate],
  );

  const addCalendarEvent = React.useCallback(
    (input: { title: string; date: string; time: string; tone: ToneKey }) => {
      const title = input.title.trim();
      if (!title) return;
      const startsAt = new Date(`${input.date}T${input.time}:00`);
      if (Number.isNaN(startsAt.getTime())) {
        setError("The calendar date or time is invalid.");
        return;
      }

      const newEvent: CalendarEvent = {
        id: `cal-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        user_id: userId || "local-user",
        title,
        description: "",
        starts_at: startsAt.toISOString(),
        ends_at: null,
        all_day: false,
        tone: input.tone,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        day: startsAt.getDate(),
        month: startsAt.getMonth(),
        year: startsAt.getFullYear(),
        time: input.time,
      };

      setCalendarEvents((prev) => {
        const next = [...prev, newEvent];
        try {
          if (typeof window !== "undefined") {
            window.localStorage.setItem("life_os_calendar_events", JSON.stringify(next));
          }
        } catch {}
        return next;
      });

      if (userId) {
        void (async () => {
          try {
            await createClient().from("calendar_events").insert({
              user_id: userId,
              title,
              starts_at: startsAt.toISOString(),
              tone: input.tone,
            });
          } catch (e) {
            console.warn("Could not sync calendar event to Supabase:", e);
          }
        })();
      }
    },
    [userId],
  );

  const deleteCalendarEvent = React.useCallback(
    (id: string) => {
      setCalendarEvents((prev) => {
        const next = prev.filter((item) => item.id !== id);
        try {
          if (typeof window !== "undefined") {
            window.localStorage.setItem("life_os_calendar_events", JSON.stringify(next));
          }
        } catch {}
        return next;
      });

      if (userId) {
        void (async () => {
          try {
            await createClient().from("calendar_events").delete().eq("id", id);
          } catch (e) {
            console.warn("Could not delete calendar event from Supabase:", e);
          }
        })();
      }
    },
    [userId],
  );

  const addProject = React.useCallback(
    (input: {
      name: string;
      description: string;
      tone: ToneKey;
      status?: "planned" | "active" | "paused" | "completed";
      progress?: number;
      dueLabel?: string;
      dueDate?: string | null;
    }) => {
      const name = input.name.trim();
      if (!name) return;
      const newId = `p-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      const statusMap: Record<string, "Planned" | "Active" | "Paused" | "Completed"> = {
        planned: "Planned",
        active: "Active",
        paused: "Paused",
        completed: "Completed",
      };
      const formattedStatus = statusMap[input.status ?? "active"] ?? "Active";
      const formattedDue =
        input.dueLabel?.trim() ||
        (input.dueDate
          ? `Due ${new Date(`${input.dueDate}T12:00:00`).toLocaleDateString("en-US", { month: "short", day: "numeric" })}`
          : "No due date");

      const newProject: Project = {
        id: newId,
        name,
        description: input.description.trim(),
        progress: input.progress ?? 0,
        tasks: 0,
        due: formattedDue,
        due_date: input.dueDate || null,
        mark: name.slice(0, 1).toUpperCase(),
        tone: input.tone,
        status: formattedStatus,
        team: ["ME"],
      };

      setProjects((prev) => {
        const next = [newProject, ...prev];
        try {
          if (typeof window !== "undefined") {
            window.localStorage.setItem("life_os_projects", JSON.stringify(next));
          }
        } catch {}
        return next;
      });

      // Automatically register project deadline into Schedule / Calendar
      if (input.dueDate) {
        const startsAt = new Date(`${input.dueDate}T09:00:00`);
        if (!Number.isNaN(startsAt.getTime())) {
          addCalendarEvent({
            title: `[Project Due] ${name}`,
            date: input.dueDate,
            time: "09:00",
            tone: input.tone,
          });
        }
      }

      if (userId) {
        void (async () => {
          try {
            await createClient().from("projects").insert({
              user_id: userId,
              name,
              description: input.description.trim(),
              tone: input.tone,
              mark: name.slice(0, 1).toUpperCase(),
              status: (input.status ?? "active") as Tables["projects"]["Insert"]["status"],
              progress: input.progress ?? 0,
              due_label: formattedDue,
              due_date: input.dueDate || null,
            });
          } catch (e) {
            console.warn("Could not sync project to Supabase:", e);
          }
        })();
      }
    },
    [addCalendarEvent, userId],
  );

  const updateProject = React.useCallback(
    (
      id: string,
      input: {
        name?: string;
        description?: string;
        tone?: ToneKey;
        status?: "planned" | "active" | "paused" | "completed";
        progress?: number;
        dueLabel?: string;
        dueDate?: string | null;
      },
    ) => {
      let updatedProject: Project | null = null;
      let oldProject: Project | null = null;

      setProjects((prev) => {
        const next = prev.map((p) => {
          if (p.id !== id) return p;
          oldProject = p;
          const statusMap: Record<string, "Planned" | "Active" | "Paused" | "Completed"> = {
            planned: "Planned",
            active: "Active",
            paused: "Paused",
            completed: "Completed",
          };
          const nextStatus = input.status ? (statusMap[input.status] ?? p.status) : p.status;
          const nextName = input.name !== undefined ? input.name.trim() || p.name : p.name;
          const nextDueDate = input.dueDate !== undefined ? input.dueDate : p.due_date;
          const nextDue =
            input.dueLabel !== undefined
              ? input.dueLabel.trim() ||
                (nextDueDate
                  ? `Due ${new Date(`${nextDueDate}T12:00:00`).toLocaleDateString("en-US", { month: "short", day: "numeric" })}`
                  : "No due date")
              : nextDueDate
                ? `Due ${new Date(`${nextDueDate}T12:00:00`).toLocaleDateString("en-US", { month: "short", day: "numeric" })}`
                : p.due;

          updatedProject = {
            ...p,
            name: nextName,
            mark: nextName.slice(0, 1).toUpperCase(),
            description: input.description !== undefined ? input.description.trim() : p.description,
            tone: input.tone ?? p.tone,
            status: nextStatus,
            progress:
              input.progress !== undefined
                ? Math.max(0, Math.min(100, Math.round(input.progress)))
                : p.progress,
            due: nextDue,
            due_date: nextDueDate,
          };
          return updatedProject;
        });

        try {
          if (typeof window !== "undefined") {
            window.localStorage.setItem("life_os_projects", JSON.stringify(next));
          }
        } catch {}
        return next;
      });

      // Sync project deadline with Calendar schedule
      const effectiveDueDate =
        input.dueDate !== undefined ? input.dueDate : (updatedProject as Project | null)?.due_date;
      const effectiveName =
        input.name !== undefined ? input.name.trim() : (updatedProject as Project | null)?.name;
      const effectiveTone = input.tone ?? (updatedProject as Project | null)?.tone ?? "lime";

      if (effectiveDueDate) {
        setCalendarEvents((prev) => {
          const filtered = prev.filter((e) => {
            if (e.id === `cal-proj-${id}`) return false;
            if (oldProject?.name && e.title.startsWith(`[Project Due] ${oldProject.name}`)) return false;
            return true;
          });
          const startsAt = new Date(`${effectiveDueDate}T09:00:00`);
          if (Number.isNaN(startsAt.getTime())) return filtered;

          const newCalEvent: CalendarEvent = {
            id: `cal-proj-${id}`,
            user_id: userId || "local-user",
            title: `[Project Due] ${effectiveName || "Project"}`,
            description: `Target deadline for ${effectiveName || "Project"}`,
            starts_at: startsAt.toISOString(),
            ends_at: null,
            all_day: false,
            tone: effectiveTone,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
            day: startsAt.getDate(),
            month: startsAt.getMonth(),
            year: startsAt.getFullYear(),
            time: "09:00",
          };
          const next = [...filtered, newCalEvent];
          try {
            if (typeof window !== "undefined") {
              window.localStorage.setItem("life_os_calendar_events", JSON.stringify(next));
            }
          } catch {}
          return next;
        });
      } else if (input.dueDate === null) {
        setCalendarEvents((prev) => {
          const next = prev.filter((e) => {
            if (e.id === `cal-proj-${id}`) return false;
            if (oldProject?.name && e.title.startsWith(`[Project Due] ${oldProject.name}`)) return false;
            return true;
          });
          try {
            if (typeof window !== "undefined") {
              window.localStorage.setItem("life_os_calendar_events", JSON.stringify(next));
            }
          } catch {}
          return next;
        });
      }

      if (userId) {
        void (async () => {
          try {
            const payload: Tables["projects"]["Update"] = {};
            if (input.name !== undefined) {
              payload.name = input.name.trim();
              payload.mark = input.name.slice(0, 1).toUpperCase();
            }
            if (input.description !== undefined) payload.description = input.description.trim();
            if (input.tone !== undefined) payload.tone = input.tone;
            if (input.status !== undefined) payload.status = input.status;
            if (input.progress !== undefined)
              payload.progress = Math.max(0, Math.min(100, Math.round(input.progress)));
            if (input.dueLabel !== undefined)
              payload.due_label = input.dueLabel.trim() || "No due date";

            await createClient()
              .from("projects")
              .update(payload)
              .eq("id", id)
              .eq("user_id", userId);
          } catch (e) {
            console.warn("Could not sync project update to Supabase:", e);
          }
        })();
      }
    },
    [userId],
  );

  const deleteProject = React.useCallback(
    (id: string) => {
      const target = projects.find((p) => p.id === id);
      const targetName = target?.name;

      setProjects((prev) => {
        const next = prev.filter((p) => p.id !== id);
        try {
          if (typeof window !== "undefined") {
            window.localStorage.setItem("life_os_projects", JSON.stringify(next));
          }
        } catch {}
        return next;
      });

      setProjectMilestones((prev) => {
        const next = prev.filter((m) => m.project_id !== id);
        try {
          if (typeof window !== "undefined") {
            window.localStorage.setItem("life_os_milestones", JSON.stringify(next));
          }
        } catch {}
        return next;
      });

      setCalendarEvents((prev) => {
        const next = prev.filter((event) => {
          if (event.id === `cal-proj-${id}`) return false;
          if (targetName) {
            if (event.title.startsWith(`[Project Due] ${targetName}`)) return false;
            if (event.title.startsWith(`[${targetName}]`)) return false;
          }
          return true;
        });
        try {
          if (typeof window !== "undefined") {
            window.localStorage.setItem("life_os_calendar_events", JSON.stringify(next));
          }
        } catch {}
        return next;
      });

      if (userId) {
        void (async () => {
          try {
            await createClient().from("projects").delete().eq("id", id).eq("user_id", userId);
          } catch (e) {
            console.warn("Could not delete project from Supabase:", e);
          }
        })();
      }
    },
    [projects, userId],
  );

  const addProjectMilestone = React.useCallback(
    (projectId: string, title: string, dueDate?: string) => {
      const clean = title.trim();
      if (!clean) return;

      const newMilestone: ProjectMilestone = {
        id: `m-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        user_id: userId || "local-user",
        project_id: projectId,
        title: clean,
        is_done: false,
        position: projectMilestones.filter((item) => item.project_id === projectId).length,
        due_date: dueDate || null,
        done_at: null,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };

      setProjectMilestones((prev) => {
        const next = [...prev, newMilestone];
        try {
          if (typeof window !== "undefined") {
            window.localStorage.setItem("life_os_milestones", JSON.stringify(next));
          }
        } catch {}
        return next;
      });

      // Automatically add to calendar if due date is provided
      if (dueDate) {
        const project = projects.find((p) => p.id === projectId);
        addCalendarEvent({
          title: `[${project?.name || "Milestone"}] ${clean}`,
          date: dueDate,
          time: "09:00",
          tone: project?.tone || "lime",
        });
      }

      if (userId) {
        void (async () => {
          try {
            await createClient().from("project_milestones").insert({
              user_id: userId,
              project_id: projectId,
              title: clean,
              position: projectMilestones.filter((item) => item.project_id === projectId).length,
            });
          } catch (e) {
            console.warn("Could not sync milestone to Supabase:", e);
          }
        })();
      }
    },
    [addCalendarEvent, projectMilestones, projects, userId],
  );

  const toggleProjectMilestone = React.useCallback(
    (id: string) => {
      setProjectMilestones((prev) => {
        const next = prev.map((item) =>
          item.id === id ? { ...item, is_done: !item.is_done } : item,
        );
        try {
          if (typeof window !== "undefined") {
            window.localStorage.setItem("life_os_milestones", JSON.stringify(next));
          }
        } catch {}
        return next;
      });

      if (userId) {
        const milestone = projectMilestones.find((item) => item.id === id);
        if (milestone) {
          void (async () => {
            try {
              await createClient()
                .from("project_milestones")
                .update({ is_done: !milestone.is_done })
                .eq("id", id);
            } catch (e) {
              console.warn("Could not sync milestone toggle to Supabase:", e);
            }
          })();
        }
      }
    },
    [projectMilestones, userId],
  );

  const deleteProjectMilestone = React.useCallback(
    (id: string) => {
      setProjectMilestones((prev) => {
        const next = prev.filter((item) => item.id !== id);
        try {
          if (typeof window !== "undefined") {
            window.localStorage.setItem("life_os_milestones", JSON.stringify(next));
          }
        } catch {}
        return next;
      });

      if (userId) {
        void (async () => {
          try {
            await createClient().from("project_milestones").delete().eq("id", id);
          } catch (e) {
            console.warn("Could not delete milestone from Supabase:", e);
          }
        })();
      }
    },
    [userId],
  );

  const saveHealthLog = React.useCallback(
    (input: HealthInput) => {
      const date = toDateKey(getTodayJakarta());
      const previousLog = healthLogs.find((log) => log.log_date === date);
      setHealthLogs((previous) =>
        previousLog
          ? previous.map((log) =>
              log.log_date === date
                ? {
                    ...log,
                    water_glasses: input.waterGlasses,
                    mood: input.mood,
                    sleep_minutes: input.sleepMinutes ?? null,
                    steps: input.steps ?? null,
                    note: input.note ?? "",
                  }
                : log,
            )
          : [
              {
                id: `optimistic-health-${date}`,
                user_id: userId ?? "",
                log_date: date,
                water_glasses: input.waterGlasses,
                mood: input.mood,
                sleep_minutes: input.sleepMinutes ?? null,
                steps: input.steps ?? null,
                note: input.note ?? "",
              } as HealthRow,
              ...previous,
            ],
      );
      void mutate(async () => {
        const user_id = requireUserId();
        const { error } = await createClient().from("health_logs").upsert(
          {
            user_id,
            log_date: date,
            water_glasses: input.waterGlasses,
            mood: input.mood,
            sleep_minutes: input.sleepMinutes ?? null,
            steps: input.steps ?? null,
            note: input.note ?? "",
          },
          { onConflict: "user_id,log_date" },
        );
        if (error) throw error;
      }, false).then((success) => {
        if (success) return;
        setHealthLogs((previous) =>
          previousLog
            ? previous.map((log) => (log.log_date === date ? previousLog : log))
            : previous.filter((log) => log.id !== `optimistic-health-${date}`),
        );
      });
    },
    [healthLogs, mutate, requireUserId, userId],
  );

  const addWorkout = React.useCallback(
    (input: {
      title: string;
      detail: string;
      durationMinutes?: number;
    }) => {
      if (!input.title.trim()) return;
      void mutate(async () => {
        const { error } = await createClient().from("workouts").insert({
          user_id: requireUserId(),
          title: input.title.trim(),
          detail: input.detail.trim(),
          duration_minutes: input.durationMinutes ?? null,
        });
        if (error) throw error;
      });
    },
    [mutate, requireUserId],
  );

  const toggleWorkout = React.useCallback(
    (id: string) => {
      const workout = workouts.find((item) => item.id === id);
      if (!workout) return;
      void mutate(async () => {
        const { error } = await createClient()
          .from("workouts")
          .update({ is_done: !workout.is_done })
          .eq("id", id);
        if (error) throw error;
      });
    },
    [mutate, workouts],
  );

  const completeWorkouts = React.useCallback(() => {
    void mutate(async () => {
      const { error } = await createClient()
        .from("workouts")
        .update({ is_done: true })
        .eq("user_id", requireUserId())
        .eq("workout_date", toDateKey(getTodayJakarta()));
      if (error) throw error;
    });
  }, [mutate, requireUserId]);

  const saveProfile = React.useCallback(
    (input: Pick<ProfileRow, "display_name" | "bio" | "timezone">) => {
      void mutate(async () => {
        const { error } = await createClient().from("profiles").upsert({
          id: requireUserId(),
          ...input,
        });
        if (error) throw error;
      });
    },
    [mutate, requireUserId],
  );

  const saveAccount = React.useCallback(
    (input: {
      profile: Pick<ProfileRow, "display_name" | "bio" | "timezone"> & {
        email?: string;
        avatar_url?: string | null;
      };
      settings: Pick<
        SettingsRow,
        | "accent"
        | "email_notifications"
        | "weekly_review"
        | "focus_mode"
        | "sounds"
        | "reduce_motion"
        | "monday_start"
      >;
    }) => {
      // 1. Instantly update local profile state & localStorage
      setProfile((prev) => {
        const next: ProfileRow = {
          ...(prev || DEFAULT_PROFILE),
          ...input.profile,
          updated_at: new Date().toISOString(),
        };
        try {
          if (typeof window !== "undefined") {
            window.localStorage.setItem("life_os_profile", JSON.stringify(next));
          }
        } catch {}
        return next;
      });

      setSidebarProfile((prev) => {
        const next = {
          ...prev,
          display_name: input.profile.display_name,
          email: input.profile.email || prev.email,
          bio: input.profile.bio,
          avatar_url:
            input.profile.avatar_url !== undefined
              ? input.profile.avatar_url
              : prev.avatar_url,
        };
        try {
          if (typeof window !== "undefined") {
            window.localStorage.setItem("life_os_sidebar_profile", JSON.stringify(next));
          }
        } catch {}
        return next;
      });

      // 2. Persist to /api/profile endpoint so server json is always in sync
      void (async () => {
        try {
          await fetch("/api/profile", {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              display_name: input.profile.display_name,
              email: input.profile.email,
              bio: input.profile.bio,
              avatar_url: input.profile.avatar_url,
            }),
          });
        } catch (e) {
          console.warn("API profile sync failed:", e);
        }
      })();

      // 2. Instantly update local email
      if (input.profile.email) {
        setUserEmail(input.profile.email);
        try {
          if (typeof window !== "undefined") {
            window.localStorage.setItem("life_os_email", input.profile.email);
          }
        } catch {}
      }

      // 3. Instantly update local settings
      if (input.settings) {
        setSettings((prev) => {
          const next: SettingsRow = {
            ...(prev || {
              user_id: userId || "local-user",
              created_at: new Date().toISOString(),
              updated_at: new Date().toISOString(),
              accent: "Lime",
              email_notifications: true,
              weekly_review: true,
              focus_mode: false,
              sounds: true,
              reduce_motion: false,
              monday_start: true,
            }),
            ...input.settings,
            updated_at: new Date().toISOString(),
          };
          try {
            if (typeof window !== "undefined") {
              window.localStorage.setItem("life_os_settings", JSON.stringify(next));
            }
          } catch {}
          return next;
        });
      }

      // 4. Background sync if Supabase session exists
      if (userId) {
        void (async () => {
          try {
            const supabase = createClient();
            const profilePayload: Tables["profiles"]["Insert"] = {
              id: userId,
              display_name: input.profile.display_name,
              bio: input.profile.bio,
              timezone: input.profile.timezone,
            };
            if (input.profile.email !== undefined) {
              profilePayload.email = input.profile.email;
            }
            if (input.profile.avatar_url !== undefined) {
              profilePayload.avatar_url = input.profile.avatar_url;
            }
            await Promise.all([
              supabase.from("profiles").upsert(profilePayload),
              supabase.from("user_settings").upsert({
                user_id: userId,
                ...input.settings,
              }),
            ]);
          } catch (e) {
            console.warn("Background sync failed:", e);
          }
        })();
      }
    },
    [userId],
  );

  const saveSettings = React.useCallback(
    (
      input: Pick<
        SettingsRow,
        | "accent"
        | "email_notifications"
        | "weekly_review"
        | "focus_mode"
        | "sounds"
        | "reduce_motion"
        | "monday_start"
      >,
    ) => {
      setSettings((prev) => {
        const next: SettingsRow = {
          ...(prev || {
            user_id: userId || "local-user",
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
            accent: "Lime",
            email_notifications: true,
            weekly_review: true,
            focus_mode: false,
            sounds: true,
            reduce_motion: false,
            monday_start: true,
          }),
          ...input,
          updated_at: new Date().toISOString(),
        };
        try {
          if (typeof window !== "undefined") {
            window.localStorage.setItem("life_os_settings", JSON.stringify(next));
          }
        } catch {}
        return next;
      });

      if (userId) {
        void mutate(async () => {
          const { error } = await createClient().from("user_settings").upsert({
            user_id: requireUserId(),
            ...input,
          });
          if (error) throw error;
        });
      }
    },
    [mutate, requireUserId, userId],
  );

  const uploadAvatar = React.useCallback(
    (file: File) => {
      // Instant base64 conversion & local storage persistence
      const reader = new FileReader();
      reader.onload = () => {
        const dataUrl = reader.result as string;
        setProfile((prev) => {
          const next: ProfileRow = {
            ...(prev || DEFAULT_PROFILE),
            avatar_url: dataUrl,
            updated_at: new Date().toISOString(),
          };
          try {
            if (typeof window !== "undefined") {
              window.localStorage.setItem("life_os_profile", JSON.stringify(next));
            }
          } catch {}
          return next;
        });

        setSidebarProfile((prev) => {
          const next = { ...prev, avatar_url: dataUrl };
          try {
            if (typeof window !== "undefined") {
              window.localStorage.setItem("life_os_sidebar_profile", JSON.stringify(next));
            }
          } catch {}
          return next;
        });

        // Persist to server config via /api/profile
        void fetch("/api/profile", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ avatar_url: dataUrl }),
        }).catch((err) => console.warn("Could not save avatar to /api/profile:", err));
      };
      reader.readAsDataURL(file);

      // Background upload to Supabase storage if session exists
      if (userId) {
        void (async () => {
          try {
            const supabase = createClient();
            const extension = file.name.split(".").pop()?.toLowerCase() || "jpg";
            const path = `${userId}/avatar.${extension}`;
            const { error: uploadError } = await supabase.storage
              .from("avatars")
              .upload(path, file, { upsert: true, contentType: file.type });
            if (uploadError) {
              console.warn("Avatar upload failed:", uploadError);
              return;
            }
            const { data } = supabase.storage.from("avatars").getPublicUrl(path);
            const publicUrl = data.publicUrl;
            setProfile((prev) => {
              const next: ProfileRow = {
                ...(prev || DEFAULT_PROFILE),
                avatar_url: publicUrl,
                updated_at: new Date().toISOString(),
              };
              try {
                if (typeof window !== "undefined") {
                  window.localStorage.setItem(
                    "life_os_profile",
                    JSON.stringify(next),
                  );
                }
              } catch {}
              return next;
            });
            setSidebarProfile((prev) => ({ ...prev, avatar_url: publicUrl }));
            await supabase
              .from("profiles")
              .update({ avatar_url: publicUrl })
              .eq("id", userId);
          } catch (e) {
            console.warn("Background avatar upload failed:", e);
          }
        })();
      }
    },
    [userId],
  );

  const clearAvatar = React.useCallback(() => {
    setProfile((prev) => {
      const next: ProfileRow = {
        ...(prev || DEFAULT_PROFILE),
        avatar_url: null,
        updated_at: new Date().toISOString(),
      };
      try {
        if (typeof window !== "undefined") {
          window.localStorage.setItem("life_os_profile", JSON.stringify(next));
        }
      } catch {}
      return next;
    });
    setSidebarProfile((prev) => {
      const next = { ...prev, avatar_url: null };
      try {
        if (typeof window !== "undefined") {
          window.localStorage.setItem("life_os_sidebar_profile", JSON.stringify(next));
        }
      } catch {}
      return next;
    });

    // Persist to server config via /api/profile
    void fetch("/api/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ avatar_url: null }),
    }).catch((err) => console.warn("Could not clear avatar in /api/profile:", err));

    if (userId) {
      void (async () => {
        try {
          const supabase = createClient();
          const { data: files } = await supabase.storage
            .from("avatars")
            .list(userId);
          if (files && files.length > 0) {
            await supabase.storage
              .from("avatars")
              .remove(files.map((file) => `${userId}/${file.name}`));
          }
          await supabase
            .from("profiles")
            .update({ avatar_url: null })
            .eq("id", userId);
        } catch {}
      })();
    }
  }, [userId]);

  React.useEffect(() => {
    projects.forEach((p) => {
      if (p.due_date) {
        setCalendarEvents((prev) => {
          const hasEvent = prev.some(
            (e) =>
              e.id === `cal-proj-${p.id}` ||
              e.title === `[Project Due] ${p.name}`,
          );
          if (hasEvent) return prev;
          const parsed = new Date(`${p.due_date}T09:00:00`);
          if (Number.isNaN(parsed.getTime())) return prev;
          const newEv: CalendarEvent = {
            id: `cal-proj-${p.id}`,
            user_id: userId || "local-user",
            title: `[Project Due] ${p.name}`,
            description: `Target deadline for ${p.name}`,
            starts_at: parsed.toISOString(),
            ends_at: null,
            all_day: false,
            tone: p.tone,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
            day: parsed.getDate(),
            month: parsed.getMonth(),
            year: parsed.getFullYear(),
            time: "09:00",
          };
          const next = [...prev, newEv];
          try {
            if (typeof window !== "undefined") {
              window.localStorage.setItem("life_os_calendar_events", JSON.stringify(next));
            }
          } catch {}
          return next;
        });
      }
    });
  }, [projects, userId]);

  const goalsWithProgress = React.useMemo(() => {
    return goals.map((g) => {
      const progress = getGoalProgress(g, {
        projects,
        tasks: taskRows,
        milestones: projectMilestones,
        habits,
        habitCheckins,
        checklistItems: goalMilestones,
        todayKey: toDateKey(getTodayJakarta()),
      });
      return { ...g, progress: progress.percent };
    });
  }, [goals, projects, taskRows, projectMilestones, habits, habitCheckins, goalMilestones]);

  const projectsWithProgress = React.useMemo(() => {
    return projects.map((p) => {
      const progress = getProjectProgress(p, taskRows, projectMilestones);
      return {
        ...p,
        progress: progress.percent,
        tasks: taskRows.filter((task) => task.project_id === p.id).length,
      };
    });
  }, [projects, taskRows, projectMilestones]);

  const value = React.useMemo<DashboardContextValue>(
    () => ({
      ready: !loading && !error,
      loading,
      error,
      clearError: () => setError(null),
      reload: reloadDashboard,
      userId,
      userEmail,
      profile,
      settings,
      saveAccount,
      saveProfile,
      saveSettings,
      uploadAvatar,
      clearAvatar,
      tasks,
      addTask,
      updateTask,
      toggleTask,
      setTaskStatus,
      deleteTask,
      deleteTasks,
      restoreTasks,
      toggleFocus,
      habits,
      todayIndex,
      habitCheckinDates,
      toggleHabit,
      addHabit,
      notes,
      addNote,
      updateNote,
      deleteNote,
      togglePin,
      goals: goalsWithProgress,
      goalMilestones,
      addGoalMilestone,
      toggleGoalMilestone,
      deleteGoalMilestone,
      bumpGoal,
      deleteGoal,
      updateGoal,
      addGoal,
      transactions,
      addTransaction,
      deleteTransaction,
      journal,
      addJournal,
      updateJournal,
      deleteJournal,
      projects: projectsWithProgress,
      addProject,
      updateProject,
      deleteProject,
      projectMilestones,
      addProjectMilestone,
      toggleProjectMilestone,
      deleteProjectMilestone,
      calendarEvents,
      addCalendarEvent,
      deleteCalendarEvent,
      healthLogs,
      saveHealthLog,
      workouts,
      addWorkout,
      toggleWorkout,
      completeWorkouts,
      quickAddOpen,
      setQuickAddOpen,
      sidebarNav,
      sidebarProfile,
      addSidebarNavigationItem,
      deleteSidebarNavigationItem,
      updateSidebarProfileInfo,
    }),
    [
      loading,
      error,
      reloadDashboard,
      userId,
      userEmail,
      profile,
      settings,
      saveAccount,
      saveProfile,
      saveSettings,
      uploadAvatar,
      clearAvatar,
      tasks,
      addTask,
      updateTask,
      toggleTask,
      setTaskStatus,
      deleteTask,
      deleteTasks,
      restoreTasks,
      toggleFocus,
      habits,
      todayIndex,
      habitCheckinDates,
      toggleHabit,
      addHabit,
      notes,
      addNote,
      updateNote,
      deleteNote,
      togglePin,
      goalsWithProgress,
      goalMilestones,
      addGoalMilestone,
      toggleGoalMilestone,
      deleteGoalMilestone,
      bumpGoal,
      deleteGoal,
      updateGoal,
      addGoal,
      transactions,
      addTransaction,
      deleteTransaction,
      journal,
      addJournal,
      updateJournal,
      deleteJournal,
      projectsWithProgress,
      addProject,
      updateProject,
      deleteProject,
      projectMilestones,
      addProjectMilestone,
      toggleProjectMilestone,
      deleteProjectMilestone,
      calendarEvents,
      addCalendarEvent,
      deleteCalendarEvent,
      healthLogs,
      saveHealthLog,
      workouts,
      addWorkout,
      toggleWorkout,
      completeWorkouts,
      quickAddOpen,
      sidebarNav,
      sidebarProfile,
      addSidebarNavigationItem,
      deleteSidebarNavigationItem,
      updateSidebarProfileInfo,
    ],
  );

  return (
    <DashboardContext.Provider value={value}>
      {children}
    </DashboardContext.Provider>
  );
}

export function useDashboard() {
  const context = React.useContext(DashboardContext);
  if (!context) {
    throw new Error("useDashboard must be used within DashboardProvider");
  }
  return context;
}
