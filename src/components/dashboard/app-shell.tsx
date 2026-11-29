"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import * as React from "react";
import { useTheme } from "next-themes";
import type { Priority } from "@/lib/dashboard-data";
import { getTodayJakarta, toDateKey } from "@/lib/date";
import { useDashboard } from "@/components/dashboard/store";
import { Icon, iconForHref } from "@/components/dashboard/icons";
import { createClient } from "@/lib/supabase/client";
import {
  Avatar,
  ConfirmModal,
  Modal,
  NotificationToast,
  ErrorState,
  SkeletonCard,
  inputClass,
  selectClass,
  textareaClass,
} from "@/components/dashboard/ui";

type NavItem = {
  id?: string;
  href: string;
  label: string;
  badge?: number;
};

type NavGroup = {
  id?: string;
  label: string;
  items: NavItem[];
};

const navigation: NavGroup[] = [
  {
    label: "Workspace",
    items: [
      { href: "/", label: "Overview" },
      { href: "/tasks", label: "Tasks" },
      { href: "/projects", label: "Projects" },
      { href: "/calendar", label: "Calendar" },
    ],
  },
  {
    label: "Life Management",
    items: [
      { href: "/habits", label: "Habits" },
      { href: "/goals", label: "Goals" },
      { href: "/finance", label: "Finance" },
      { href: "/health", label: "Health & Wellness" },
    ],
  },
  {
    label: "Personal Space",
    items: [
      { href: "/notes", label: "Notes" },
      { href: "/journal", label: "Journal" },
      { href: "/analytics", label: "Analytics" },
    ],
  },
];

const utilityNav: NavItem = {
  href: "/settings",
  label: "Settings",
};

const allNav = [...navigation.flatMap((group) => group.items), utilityNav];

function dateInputValue(offsetDays = 0) {
  const date = getTodayJakarta();
  date.setDate(date.getDate() + offsetDays);
  return toDateKey(date);
}

function SidebarBody({
  collapsed = false,
  onNavigate,
}: {
  collapsed?: boolean;
  onNavigate?: () => void;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { profile, userEmail, sidebarNav, sidebarProfile, tasks, habits } = useDashboard();
  const [signOutError, setSignOutError] = React.useState<string | null>(null);
  const [signingOut, setSigningOut] = React.useState(false);
  const [signOutConfirmOpen, setSignOutConfirmOpen] = React.useState(false);

  const displayName =
    sidebarProfile?.display_name ||
    (profile?.display_name && profile.display_name !== "New user" ? profile.display_name : "") ||
    "User";
  const displayEmail =
    sidebarProfile?.email ||
    profile?.email ||
    userEmail ||
    "user@example.com";
  const displayBio =
    sidebarProfile?.bio ||
    profile?.bio ||
    "";
  const avatarSrc =
    sidebarProfile?.avatar_url ||
    profile?.avatar_url ||
    null;

  async function signOut() {
    setSigningOut(true);
    setSignOutError(null);
    try {
      const { error } = await createClient().auth.signOut();
      if (error) throw error;
      router.replace("/login");
      router.refresh();
    } catch (caught) {
      console.error("Could not sign out.", caught);
      setSignOutError(
        caught instanceof Error ? caught.message : "Could not sign out.",
      );
    } finally {
      setSigningOut(false);
    }
  }

  const navGroups = sidebarNav && sidebarNav.length > 0 ? sidebarNav : navigation;
  const pendingTasks = tasks.filter((task) => task.status !== "done").length;
  const bestStreak = habits.reduce(
    (best, habit) => Math.max(best, habit.streak),
    0,
  );

  return (
    <div className="flex h-full flex-col font-sans">
      <Link
        href="/"
        aria-label="Life OS - Beranda"
        title="Life OS"
        className={`mb-4 flex h-10 items-center ${collapsed ? "justify-center" : "gap-3 px-2"}`}
      >
        <span className="h-10 w-10 shrink-0 overflow-hidden rounded-xl bg-[var(--sidebar-logo-surface)] p-1">
          <Image
            src="/logo.png"
            alt=""
            width={1536}
            height={1024}
            sizes="40px"
            className="h-full w-full object-cover"
          />
        </span>
        {!collapsed ? (
          <span className="text-[16px] font-semibold tracking-tight text-[var(--sidebar-foreground)]">
            Life OS
          </span>
        ) : null}
      </Link>

      {/* Top Profile Header */}
      {!collapsed ? (
        <div className="pb-4 border-b border-border/50" suppressHydrationWarning>
          <div className="flex items-start justify-between gap-2">
            {/* Profile Avatar */}
            <Link
              href="/settings"
              onClick={onNavigate}
              className="group relative h-14 w-14 sm:h-16 sm:w-16 shrink-0 overflow-hidden shadow-xs transition-transform hover:scale-[1.02] rounded-xl"
              title="Edit Profile"
              suppressHydrationWarning
            >
              <Avatar
                name={displayName}
                src={avatarSrc}
                className="h-full w-full rounded-xl text-base font-bold"
              />
            </Link>
          </div>

          {/* User Name & Availability Indicator */}
          <div className="mt-3 flex items-center gap-1.5 flex-wrap" suppressHydrationWarning>
            <Link
              href="/settings"
              onClick={onNavigate}
              className="font-semibold text-[14px] sm:text-[16px] tracking-tight text-[var(--sidebar-foreground)]"
              suppressHydrationWarning
            >
              {displayName}
            </Link>
          </div>

          {/* User Email */}
          <p className="mt-0.5 truncate text-[12px] font-medium text-[var(--sidebar-foreground)]/60" suppressHydrationWarning>
            {displayEmail}
          </p>

          {/* Bio / Tagline */}
          <p className="mt-1 text-[12px] leading-snug text-[var(--sidebar-foreground)]/60 line-clamp-2" suppressHydrationWarning>
            {displayBio}
          </p>

        </div>
      ) : (
        <div className="flex flex-col items-center pb-3 border-b border-border/50">
          <Link
            href="/settings"
            onClick={onNavigate}
            title={`${displayName} (${displayEmail})`}
            className="group relative h-9 w-9 shrink-0 overflow-hidden shadow-xs transition-transform hover:scale-105 rounded-xl"
          >
            <Avatar
              name={displayName}
              src={avatarSrc}
              className="h-full w-full rounded-xl text-xs font-bold"
            />
          </Link>
        </div>
      )}

      <nav className="no-scrollbar mt-4 flex-1 space-y-5 overflow-y-auto pr-1">
        {navGroups.map((group) => (
          <div key={group.id || group.label}>
            {!collapsed ? (
              <p className="mb-2 px-2.5 text-[12px] font-medium tracking-[0.08em] text-[var(--sidebar-foreground)]/60">
                {group.label}
              </p>
            ) : null}
            <div className="space-y-0.5">
              {group.items.map((item) => {
                const active = pathname === item.href;
                const badge = item.badge ?? 0;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={onNavigate}
                    title={collapsed ? item.label : undefined}
                    aria-current={active ? "page" : undefined}
                    className={`group flex h-11 items-center justify-between gap-2.5 rounded-full px-3 text-[13px] transition-[background-color,color] duration-150 ${
                      active
                        ? "bg-[var(--sidebar-primary)] text-[var(--sidebar-primary-foreground)] font-semibold"
                        : "text-[var(--sidebar-foreground)]/70 hover:bg-[var(--sidebar-accent)] hover:text-[var(--sidebar-foreground)] font-medium"
                    } ${collapsed ? "justify-center" : ""}`}
                  >
                    <span className={`flex min-w-0 items-center gap-2.5 ${collapsed ? "justify-center" : ""}`}>
                      <Icon
                        name={iconForHref(item.href)}
                        size={15}
                        className="shrink-0"
                      />
                      {!collapsed ? <span className="truncate">{item.label}</span> : null}
                    </span>
                    {badge > 0 && !collapsed ? (
                      <span
                        className={`flex h-4 min-w-4 items-center justify-center rounded-full px-1.5 text-[9px] font-bold ${
                          active
                            ? "bg-[var(--lime)] text-[var(--lime-ink)]"
                            : "bg-[var(--lime)] text-[var(--lime-ink)]"
                        }`}
                      >
                        {badge}
                      </span>
                    ) : null}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {!collapsed ? (
        <div className="mb-3 rounded-[24px] bg-[var(--lime)] p-4 text-[var(--lime-ink)]">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-[12px] font-medium opacity-70">Ringkasan hari ini</p>
              <p className="mt-1 text-[28px] font-medium leading-none tabular-nums">
                {pendingTasks}
              </p>
              <p className="mt-1 text-[13px] font-medium">
                tugas aktif · streak {bestStreak} hari
              </p>
            </div>
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[14px] bg-[var(--ink)] text-[var(--lime)]">
              <Icon name="goals" size={18} />
            </span>
          </div>
          <Link
            href="/tasks"
            onClick={onNavigate}
            className="mt-4 flex h-10 items-center justify-center rounded-full bg-[var(--ink)] px-4 text-[13px] font-semibold text-white"
          >
            Lihat prioritas
          </Link>
        </div>
      ) : null}

      <div className="mt-auto space-y-1 border-t border-[var(--sidebar-border)] pt-3">
        <Link
          href={utilityNav.href}
          onClick={onNavigate}
          title={collapsed ? "Settings" : undefined}
          className={`flex h-11 items-center gap-2.5 rounded-full px-3 text-[13px] transition-colors ${
            pathname === utilityNav.href
              ? "bg-[var(--sidebar-primary)] text-[var(--sidebar-primary-foreground)] font-semibold"
              : "text-[var(--sidebar-foreground)]/70 hover:bg-[var(--sidebar-accent)] hover:text-[var(--sidebar-foreground)] font-medium"
          } ${collapsed ? "justify-center" : ""}`}
        >
          <Icon name="settings" size={15} className="shrink-0" />
          {!collapsed ? <span>Settings</span> : null}
        </Link>

        <button
          type="button"
          onClick={() => setSignOutConfirmOpen(true)}
          disabled={signingOut}
          title="Keluar"
          aria-label="Keluar"
          className={`flex h-11 w-full items-center gap-2.5 rounded-full px-3 text-[13px] font-medium text-[var(--sidebar-foreground)]/70 transition-colors hover:bg-[var(--sidebar-accent)] hover:text-[var(--sidebar-foreground)] ${
            collapsed ? "justify-center" : ""
          }`}
        >
          <Icon name="logout" size={15} className="shrink-0" />
          {!collapsed ? <span>{signingOut ? "Keluar..." : "Keluar"}</span> : null}
        </button>

        {signOutError ? (
          <p role="alert" className="px-2 text-[10px] text-destructive">
            {signOutError}
          </p>
        ) : null}

        <ConfirmModal
          open={signOutConfirmOpen}
          onClose={() => setSignOutConfirmOpen(false)}
          onConfirm={() => void signOut()}
          title="Sign Out?"
          description="Are you sure you want to end your Life OS dashboard session?"
          confirmLabel={signingOut ? "Signing out..." : "Yes, Sign Out"}
          cancelLabel="Cancel"
          variant="danger"
          icon="logout"
        />
      </div>
    </div>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { theme, setTheme } = useTheme();
  const mounted = React.useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
  const [collapsed, setCollapsed] = React.useState(false);
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const [searchOpen, setSearchOpen] = React.useState(false);
  const [headerScrolled, setHeaderScrolled] = React.useState(false);
  const [query, setQuery] = React.useState("");

  const {
    tasks,
    profile,
    sidebarProfile,
    sidebarNav,
    addTask,
    addNote,
    addTransaction,
    quickAddOpen,
    setQuickAddOpen,
    loading,
    error,
    reload,
  } = useDashboard();

  const userDisplayName =
    sidebarProfile?.display_name ||
    profile?.display_name ||
    "User";
  const userAvatarSrc =
    sidebarProfile?.avatar_url ||
    profile?.avatar_url ||
    null;

  const [quickAddType, setQuickAddType] = React.useState<"task" | "note" | "transaction">("task");
  const [taskTitle, setTaskTitle] = React.useState("");
  const [taskProject, setTaskProject] = React.useState("Personal OS");
  const [taskPriority, setTaskPriority] = React.useState<Priority>("Medium");
  const [taskDue, setTaskDue] = React.useState(() => dateInputValue(0));

  const [noteTitle, setNoteTitle] = React.useState("");
  const [noteBody, setNoteBody] = React.useState("");
  const [noteCategory, setNoteCategory] = React.useState("Ideas");

  const [txName, setTxName] = React.useState("");
  const [txAmount, setTxAmount] = React.useState("");
  const [txType, setTxType] = React.useState<"expense" | "income">("expense");
  const [txCategory, setTxCategory] = React.useState("General");

  const [shellToast, setShellToast] = React.useState<string | null>(null);

  const allCurrentNav = [
    ...(sidebarNav || navigation).flatMap((group) => group.items),
    utilityNav,
  ];
  const currentPage =
    allCurrentNav.find((item) => item.href === pathname)?.label ?? "Overview";

  React.useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setSearchOpen((open) => !open);
      }
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "b") {
        event.preventDefault();
        setCollapsed((open) => !open);
      }
      if (event.key === "Escape") {
        setSearchOpen(false);
        setMobileOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  React.useEffect(() => {
    const updateHeaderScrollState = () => {
      setHeaderScrolled(window.scrollY > 0);
    };

    updateHeaderScrollState();
    window.addEventListener("scroll", updateHeaderScrollState, { passive: true });
    return () => window.removeEventListener("scroll", updateHeaderScrollState);
  }, []);

  React.useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  const navResults = query.trim()
    ? allNav.filter((item) =>
        item.label.toLowerCase().includes(query.trim().toLowerCase()),
      )
    : allNav;

  const taskResults = query.trim()
    ? tasks.filter((task) =>
        task.title.toLowerCase().includes(query.trim().toLowerCase()),
      )
    : [];

  function closeSearch() {
    setSearchOpen(false);
    setQuery("");
  }

  function submitQuickAdd(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (quickAddType === "task") {
      if (!taskTitle.trim()) return;
      const title = taskTitle.trim();
      addTask({
        title,
        project: taskProject.trim() || "General",
        priority: taskPriority,
        due: taskDue || "Today",
      });
      setShellToast(`Task "${title}" added.`);
      setTaskTitle("");
      setTaskPriority("Medium");
      setTaskDue(dateInputValue(0));
      setQuickAddOpen(false);
    } else if (quickAddType === "note") {
      if (!noteTitle.trim()) return;
      const title = noteTitle.trim();
      addNote({
        title,
        body: noteBody.trim() || "No content.",
        category: noteCategory.trim() || "Quick Note",
      });
      setShellToast(`Note "${title}" created.`);
      setNoteTitle("");
      setNoteBody("");
      setQuickAddOpen(false);
    } else if (quickAddType === "transaction") {
      if (!txName.trim()) return;
      const num = parseFloat(txAmount) || 0;
      addTransaction({
        name: txName.trim(),
        category: txCategory.trim() || "General",
        amount: num,
        type: txType,
      });
      setShellToast(`Transaction "${txName}" recorded.`);
      setTxName("");
      setTxAmount("");
      setQuickAddOpen(false);
    }
  }

  function toggleTheme() {
    if (!mounted) return;
    setTheme(theme === "dark" ? "light" : "dark");
  }

  const sidebarWidthClass = collapsed ? "w-[72px]" : "w-[264px]";
  const mainMarginClass = collapsed ? "lg:pl-[72px] xl:pl-[92px]" : "lg:pl-[264px] xl:pl-[284px]";

  return (
    <div className="min-h-screen bg-[var(--app-frame-bg)] text-[var(--foreground)] flex flex-col font-sans xl:p-5">
      {/* Desktop Persistent Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 hidden p-2 transition-all duration-200 lg:flex xl:left-5 xl:top-5 xl:bottom-5 ${sidebarWidthClass}`}
      >
        <div className="flex h-full w-full flex-col overflow-hidden border border-[var(--ink-border)] bg-[var(--sidebar)] px-3 py-4 text-[var(--sidebar-foreground)] rounded-[32px]">
          <SidebarBody collapsed={collapsed} />
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen ? (
        <div className="fixed inset-0 z-[60] lg:hidden">
          <button
            type="button"
            aria-label="Close navigation"
            className="absolute inset-0 bg-black/50 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="absolute inset-y-0 left-0 w-[84%] max-w-[292px] p-2">
            <div className="flex h-full flex-col overflow-y-auto bg-[var(--sidebar)] p-4 text-[var(--sidebar-foreground)] rounded-[32px]">
              <SidebarBody onNavigate={() => setMobileOpen(false)} />
            </div>
          </aside>
        </div>
      ) : null}

      {/* Main App Container */}
      <div className={`relative min-h-screen flex flex-col overflow-clip bg-[var(--canvas)] transition-all duration-200 lg:rounded-[32px] xl:min-h-[calc(100vh-40px)] ${mainMarginClass}`}>
        {/* Topbar */}
        <header
          className={`sticky top-0 z-50 flex h-16 w-full shrink-0 items-center border-b px-4 sm:px-6 lg:px-8 xl:px-10 ${
            headerScrolled
              ? "border-[var(--border)]/70"
              : "border-transparent"
          } bg-[var(--canvas)]`}
        >
          <div className="mx-auto flex w-full max-w-[1440px] items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-2">
              <button
                type="button"
                onClick={() => setCollapsed(!collapsed)}
                aria-label={collapsed ? "Buka sidebar" : "Tutup sidebar"}
                title={collapsed ? "Buka sidebar (⌘B)" : "Tutup sidebar (⌘B)"}
                className="hidden h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface)] text-[var(--text-secondary)] lg:flex"
              >
                <Icon name="panelLeft" size={17} />
              </button>
              <button
                type="button"
                aria-label="Buka navigasi"
                onClick={() => setMobileOpen(true)}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface)] text-[var(--text-secondary)] lg:hidden"
              >
                <Icon name="menu" size={18} />
              </button>
              <Link href="/settings" aria-label="Pengaturan profil" className="flex min-w-0 items-center gap-2">
                <Avatar
                  name={userDisplayName}
                  src={userAvatarSrc}
                  className="h-10 w-10 shrink-0 rounded-full"
                />
                <div className="min-w-0 max-w-[100px] sm:max-w-[180px]">
                  <p className="truncate text-[13px] font-semibold text-[var(--foreground)]">{userDisplayName}</p>
                  <p className="truncate text-[12px] text-[var(--text-tertiary)]">{currentPage}</p>
                </div>
              </Link>
            </div>

            <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
              <button
                type="button"
                onClick={() => setSearchOpen(true)}
                aria-label="Buka pencarian"
                title="Cari Life OS"
                className="flex h-10 min-w-10 items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)] px-2.5 text-[13px] text-[var(--text-secondary)] sm:min-w-[220px] sm:px-3"
              >
                <Icon name="search" size={17} />
                <span className="hidden sm:inline">Cari Life OS</span>
                <kbd className="ml-auto hidden rounded-full bg-[var(--surface-muted)] px-2 py-1 text-[11px] md:inline">⌘K</kbd>
              </button>
              <button
                type="button"
                aria-label="Notifikasi"
                title="Notifikasi"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface)] text-[var(--foreground)]"
              >
                <Icon name="bell" size={17} />
              </button>
              <button
                type="button"
                onClick={toggleTheme}
                aria-label="Ganti tema"
                title={mounted && theme === "dark" ? "Mode terang" : "Mode gelap"}
                className="flex h-10 w-10 items-center justify-center rounded-full bg-[var(--ink)] text-[var(--lime)]"
              >
                <Icon name={mounted && theme === "dark" ? "sun" : "moon"} size={17} />
              </button>
            </div>
          </div>
        </header>

        {/* Main Content Area - Balanced max-width and responsive breathing room */}
        <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 pt-4 pb-24 sm:px-6 sm:pt-8 lg:px-8 lg:pt-8 xl:px-10">
          {error ? (
            <div className="mb-6">
              <ErrorState
                title="Tidak dapat sinkron dengan Supabase"
                description={error}
                onRetry={() => void reload()}
              />
            </div>
          ) : null}

          {loading ? (
            <div className="grid gap-5 lg:grid-cols-3" aria-label="Memuat dashboard">
              <SkeletonCard />
              <SkeletonCard />
              <SkeletonCard />
            </div>
          ) : (
            children
          )}
        </main>

        {/* Mobile Sticky Bottom Navigation Bar (Thumb-friendly 44px+ tap targets) */}
        <nav
          aria-label="Mobile Navigation"
          className="fixed bottom-0 inset-x-0 z-40 flex h-16 items-center justify-around border-t border-[var(--border)] bg-[var(--surface)] px-2 lg:hidden"
        >
          {[
            { href: "/", label: "Overview", icon: "dashboard" as const },
            { href: "/tasks", label: "Tasks", icon: "tasks" as const },
            { href: "/notes", label: "Notes", icon: "notes" as const },
            { href: "/habits", label: "Habits", icon: "habits" as const },
          ].map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex h-11 min-w-[54px] flex-col items-center justify-center gap-0.5 rounded-xl px-2.5 text-[10px] font-semibold transition-colors ${
                  active
                    ? "bg-[var(--lime)] text-[var(--lime-ink)]"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <Icon
                  name={item.icon}
                  size={18}
                  className={active ? "text-[var(--lime-ink)]" : "text-[var(--text-secondary)]"}
                />
                <span className="truncate">{item.label}</span>
              </Link>
            );
          })}
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            className="flex h-12 min-w-[54px] flex-col items-center justify-center gap-0.5 rounded-lg px-2 text-[10px] font-semibold text-muted-foreground hover:text-foreground transition-colors"
          >
            <Icon name="menu" size={18} />
            <span>More</span>
          </button>
        </nav>
      </div>

      {/* Quick Add Modal */}
      <Modal
        open={quickAddOpen}
        onClose={() => setQuickAddOpen(false)}
        title="Quick Add"
      >
        <div className="mb-4 flex items-center gap-1 rounded-lg border border-border/80 bg-muted/40 p-1">
          <button
            type="button"
            onClick={() => setQuickAddType("task")}
            className={`flex-1 rounded-md py-1.5 text-xs font-bold transition-all ${
              quickAddType === "task"
                ? "bg-card text-foreground shadow-xs border border-border/60"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            Task
          </button>
          <button
            type="button"
            onClick={() => setQuickAddType("note")}
            className={`flex-1 rounded-md py-1.5 text-xs font-bold transition-all ${
              quickAddType === "note"
                ? "bg-card text-foreground shadow-xs border border-border/60"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            Note
          </button>
          <button
            type="button"
            onClick={() => setQuickAddType("transaction")}
            className={`flex-1 rounded-md py-1.5 text-xs font-bold transition-all ${
              quickAddType === "transaction"
                ? "bg-card text-foreground shadow-xs border border-border/60"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            Transaction
          </button>
        </div>

        <form onSubmit={submitQuickAdd} className="space-y-4">
          {quickAddType === "task" ? (
            <>
              <div>
                <label
                  htmlFor="quick-title"
                  className="mb-1 block text-xs font-bold text-foreground"
                >
                  Task Title
                </label>
                <input
                  id="quick-title"
                  autoFocus
                  value={taskTitle}
                  onChange={(event) => setTaskTitle(event.target.value)}
                  placeholder="e.g., Finalize quarterly review"
                  className={inputClass}
                />
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="quick-project"
                    className="mb-1 block text-xs font-bold text-foreground"
                  >
                    Project
                  </label>
                  <input
                    id="quick-project"
                    value={taskProject}
                    onChange={(event) => setTaskProject(event.target.value)}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label
                    htmlFor="quick-priority"
                    className="mb-1 block text-xs font-bold text-foreground"
                  >
                    Priority
                  </label>
                  <select
                    id="quick-priority"
                    value={taskPriority}
                    onChange={(event) =>
                      setTaskPriority(event.target.value as Priority)
                    }
                    className={selectClass}
                  >
                    <option value="High">High</option>
                    <option value="Medium">Medium</option>
                    <option value="Low">Low</option>
                  </select>
                </div>
              </div>
              <div>
                <label
                  htmlFor="quick-due"
                  className="mb-1 block text-xs font-bold text-foreground"
                >
                  Due Date
                </label>
                <div className="mb-1.5 flex flex-wrap gap-1.5">
                  {[
                    { label: "Today", offset: 0 },
                    { label: "Tomorrow", offset: 1 },
                    { label: "Next Week", offset: 7 },
                  ].map((preset) => (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => setTaskDue(dateInputValue(preset.offset))}
                      className={`rounded-md border px-2 py-1 text-[10px] font-bold transition-colors ${
                        taskDue === dateInputValue(preset.offset)
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-border/80 bg-card text-muted-foreground hover:text-foreground hover:bg-muted"
                      }`}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
                <input
                  id="quick-due"
                  type="date"
                  value={taskDue}
                  onChange={(event) => setTaskDue(event.target.value)}
                  className={inputClass}
                />
              </div>
            </>
          ) : quickAddType === "note" ? (
            <>
              <div>
                <label
                  htmlFor="quick-note-title"
                  className="mb-1 block text-xs font-bold text-foreground"
                >
                  Note Title
                </label>
                <input
                  id="quick-note-title"
                  autoFocus
                  value={noteTitle}
                  onChange={(event) => setNoteTitle(event.target.value)}
                  placeholder="e.g., Architectural principles"
                  className={inputClass}
                />
              </div>
              <div>
                <label
                  htmlFor="quick-note-category"
                  className="mb-1 block text-xs font-bold text-foreground"
                >
                  Category
                </label>
                <input
                  id="quick-note-category"
                  value={noteCategory}
                  onChange={(event) => setNoteCategory(event.target.value)}
                  placeholder="e.g., Ideas, Work, Personal"
                  className={inputClass}
                />
              </div>
              <div>
                <label
                  htmlFor="quick-note-body"
                  className="mb-1 block text-xs font-bold text-foreground"
                >
                  Content
                </label>
                <textarea
                  id="quick-note-body"
                  rows={3}
                  value={noteBody}
                  onChange={(event) => setNoteBody(event.target.value)}
                  placeholder="Write your note here..."
                  className={textareaClass}
                />
              </div>
            </>
          ) : (
            <>
              <div>
                <label
                  htmlFor="quick-tx-name"
                  className="mb-1 block text-xs font-bold text-foreground"
                >
                  Transaction Name
                </label>
                <input
                  id="quick-tx-name"
                  autoFocus
                  value={txName}
                  onChange={(event) => setTxName(event.target.value)}
                  placeholder="e.g., Cloud subscription"
                  className={inputClass}
                />
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="quick-tx-amount"
                    className="mb-1 block text-xs font-bold text-foreground"
                  >
                    Amount
                  </label>
                  <input
                    id="quick-tx-amount"
                    type="number"
                    step="any"
                    value={txAmount}
                    onChange={(event) => setTxAmount(event.target.value)}
                    placeholder="0"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label
                    htmlFor="quick-tx-type"
                    className="mb-1 block text-xs font-bold text-foreground"
                  >
                    Type
                  </label>
                  <select
                    id="quick-tx-type"
                    value={txType}
                    onChange={(event) =>
                      setTxType(event.target.value as "expense" | "income")
                    }
                    className={selectClass}
                  >
                    <option value="expense">Expense</option>
                    <option value="income">Income</option>
                  </select>
                </div>
              </div>
              <div>
                <label
                  htmlFor="quick-tx-category"
                  className="mb-1 block text-xs font-bold text-foreground"
                >
                  Category
                </label>
                <input
                  id="quick-tx-category"
                  value={txCategory}
                  onChange={(event) => setTxCategory(event.target.value)}
                  placeholder="e.g., Software, Food, Salary"
                  className={inputClass}
                />
              </div>
            </>
          )}

          <div className="flex justify-end gap-2 pt-2 border-t border-dashed border-border/60">
            <button
              type="button"
              onClick={() => setQuickAddOpen(false)}
              className="border border-border/80 px-3.5 py-2 text-xs font-semibold text-foreground hover:bg-muted hover:border-foreground/30 transition-colors rounded-lg"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-xs font-bold text-primary-foreground hover:bg-primary/90 transition-colors shadow-xs"
            >
              <Icon name="plus" size={14} />
              {quickAddType === "task"
                ? "Create Task"
                : quickAddType === "note"
                  ? "Save Note"
                  : "Record Transaction"}
            </button>
          </div>
        </form>
      </Modal>

      {/* Global Search Dialog */}
      {searchOpen ? (
        <div
          className="fixed inset-0 z-[80] flex items-start justify-center bg-black/45 p-4 pt-[15vh] backdrop-blur-sm animate-in fade-in duration-200"
          onClick={closeSearch}
        >
          <div
            className="w-full max-w-xl border border-dashed border-border/80 bg-card p-3 shadow-2xl text-card-foreground rounded-2xl animate-in fade-in zoom-in-95 duration-200"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-center gap-2.5 px-3 py-2 border-b border-dashed border-border/60">
              <Icon name="search" size={15} className="text-muted-foreground shrink-0" />
              <input
                autoFocus
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search navigation or tasks..."
                className="h-8 w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground/60 text-foreground"
              />
              <kbd className="border border-dashed border-border bg-muted px-1.5 py-0.5 text-[10px] font-semibold text-muted-foreground rounded-md">
                Esc
              </kbd>
            </div>

            <div className="no-scrollbar max-h-[50vh] overflow-y-auto p-2">
              <p className="px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                Navigation
              </p>
              <div className="space-y-0.5">
                {navResults.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={closeSearch}
                    className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-xs text-foreground hover:bg-muted transition-colors font-medium"
                  >
                    <span className="flex-1 font-semibold">{item.label}</span>
                  </Link>
                ))}
              </div>

              {taskResults.length > 0 ? (
                <>
                  <p className="mt-3 px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                    Tasks
                  </p>
                  <div className="space-y-0.5">
                    {taskResults.slice(0, 5).map((task) => (
                      <Link
                        key={task.id}
                        href="/tasks"
                        onClick={closeSearch}
                        className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-xs text-foreground hover:bg-muted transition-colors"
                      >
                        <div className="min-w-0 flex-1">
                          <p className="truncate font-semibold text-foreground">
                            {task.title}
                          </p>
                          <p className="text-[10px] text-muted-foreground">
                            {task.project} · {task.priority}
                          </p>
                        </div>
                      </Link>
                    ))}
                  </div>
                </>
              ) : null}

              {query.trim() &&
              navResults.length === 0 &&
              taskResults.length === 0 ? (
                <p className="py-6 text-center text-xs text-muted-foreground">
                  No results found for &ldquo;{query}&rdquo;.
                </p>
              ) : null}
            </div>
          </div>
        </div>
      ) : null}

      <NotificationToast
        message={shellToast}
        onClose={() => setShellToast(null)}
      />
    </div>
  );
}
