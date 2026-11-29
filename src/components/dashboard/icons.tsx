"use client";

import {
  Activity,
  ArrowLeft,
  ArrowRight,
  Bell,
  Bold,
  BookOpen,
  CalendarDays,
  Camera,
  Check,
  CheckCheck,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Download,
  Droplets,
  Dumbbell,
  ExternalLink,
  Eye,
  FileText,
  Filter,
  Flame,
  FolderKanban,
  Globe,
  Heading,
  HeartPulse,
  House,
  Inbox,
  Info,
  Italic,
  LayoutDashboard,
  List,
  ListChecks,
  ListOrdered,
  ListTodo,
  LogOut,
  Mail,
  Menu,
  MessageSquare,
  Monitor,
  Moon,
  PanelLeftClose,
  PenLine,
  Pin,
  PinOff,
  Plus,
  RotateCcw,
  Save,
  Search,
  Send,
  Settings,
  Sparkles,
  Star,
  StickyNote,
  Sun,
  Target,
  TrendingUp,
  Trash2,
  Users,
  Wallet,
  X,
  type LucideIcon,
} from "lucide-react";

const iconMap = {
  activity: Activity,
  analytics: TrendingUp,
  arrowLeft: ArrowLeft,
  arrowRight: ArrowRight,
  bell: Bell,
  bold: Bold,
  bookOpen: BookOpen,
  calendar: CalendarDays,
  camera: Camera,
  check: Check,
  checkAll: CheckCheck,
  checkCircle: CheckCircle2,
  chevronLeft: ChevronLeft,
  chevronRight: ChevronRight,
  clock: Clock,
  close: X,
  dashboard: LayoutDashboard,
  download: Download,
  droplets: Droplets,
  dumbbell: Dumbbell,
  externalLink: ExternalLink,
  eye: Eye,
  fileText: FileText,
  filter: Filter,
  finance: Wallet,
  flame: Flame,
  globe: Globe,
  goals: Target,
  habits: Flame,
  heading: Heading,
  health: HeartPulse,
  home: House,
  inbox: Inbox,
  info: Info,
  italic: Italic,
  journal: BookOpen,
  list: List,
  checklist: ListChecks,
  listOrdered: ListOrdered,
  logout: LogOut,
  mail: Mail,
  menu: Menu,
  message: MessageSquare,
  monitor: Monitor,
  moon: Moon,
  notes: StickyNote,
  panelLeft: PanelLeftClose,
  pen: PenLine,
  pencil: PenLine,
  pin: Pin,
  pinOff: PinOff,
  plus: Plus,
  projects: FolderKanban,
  reset: RotateCcw,
  save: Save,
  search: Search,
  send: Send,
  settings: Settings,
  sparkles: Sparkles,
  star: Star,
  sun: Sun,
  tasks: ListTodo,
  trash: Trash2,
  trendingUp: TrendingUp,
  users: Users,
  wallet: Wallet,
} satisfies Record<string, LucideIcon>;

export type IconName = keyof typeof iconMap;

const hrefIcons: Record<string, IconName> = {
  "/": "dashboard",
  "/tasks": "tasks",
  "/projects": "projects",
  "/calendar": "calendar",
  "/habits": "habits",
  "/goals": "goals",
  "/finance": "finance",
  "/health": "health",
  "/notes": "notes",
  "/journal": "journal",
  "/analytics": "analytics",
  "/settings": "settings",
};

export function iconForHref(href: string): IconName {
  const path = href.split("?")[0].replace(/\/$/, "") || "/";
  if (hrefIcons[path]) return hrefIcons[path];
  const match = Object.keys(hrefIcons)
    .filter((key) => key !== "/" && path.startsWith(`${key}/`))
    .sort((a, b) => b.length - a.length)[0];
  return match ? hrefIcons[match] : "sparkles";
}

export function Icon({
  name,
  size = 16,
  strokeWidth = 1.75,
  className,
}: {
  name: IconName;
  size?: number;
  strokeWidth?: number;
  className?: string;
}) {
  const Component = iconMap[name] || Sparkles;
  return (
    <Component
      size={size}
      strokeWidth={strokeWidth}
      className={className}
      aria-hidden="true"
    />
  );
}
