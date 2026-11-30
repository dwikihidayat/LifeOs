export type Priority = "High" | "Medium" | "Low";
export type TaskStatus = "todo" | "doing" | "done";

export type Task = {
  id: string;
  title: string;
  project: string;
  priority: Priority;
  due: string;
  status: TaskStatus;
  focus?: boolean;
  completedAt?: string | null;
  projectId?: string | null;
  dueDate?: string | null;
};

export type Habit = {
  id: string;
  name: string;
  streak: number;
  days: boolean[];
  goal_id?: string | null;
};

export type Note = {
  id: string;
  title: string;
  body: string;
  category: string;
  time: string;
  pinned: boolean;
  tone: ToneKey;
};

export type ToneKey = "lime" | "sand" | "butter" | "mint" | "blush" | "clay" | "forest";

export type InboxMessage = {
  id: string;
  from: string;
  email: string;
  subject: string;
  preview: string;
  body: string;
  time: string;
  unread: boolean;
  starred: boolean;
  tag: string;
  tone: ToneKey;
};

export type Project = {
  id: string;
  name: string;
  description: string;
  progress: number | null;
  tasks: number;
  due: string;
  due_date?: string | null;
  goal_id?: string | null;
  completedAt?: string | null;
  mark: string;
  tone: ToneKey;
  status: "Planned" | "Active" | "Paused" | "Completed";
  team: string[];
};

export type GoalMilestone = {
  id: string;
  goal_id: string;
  title: string;
  is_done: boolean;
};

export type Goal = {
  id: string;
  title: string;
  category: string;
  progress: number | null;
  target: string;
  deadline: string;
  tone: ToneKey;
  deadline_date?: string | null;
};

export type Transaction = {
  id: string;
  name: string;
  category: string;
  amount: number;
  date: string;
  dateKey?: string;
  type: "income" | "expense";
};

export type JournalEntry = {
  id: string;
  date: string;
  dateKey?: string;
  title: string;
  excerpt: string;
  mood: string;
  tone: ToneKey;
};

export type CalendarEvent = {
  day: number;
  time: string;
  title: string;
  tone: ToneKey;
};

export const weekDays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
export const todayIndex = 5;

export const initialTasks: Task[] = [
  {
    id: "t1",
    title: "Review Q4 product roadmap",
    project: "Personal OS",
    priority: "High",
    due: "Today · 10:30",
    status: "todo",
    focus: true,
  },
  {
    id: "t2",
    title: "Send proposal to Olivia",
    project: "Freelance",
    priority: "High",
    due: "Today · 12:00",
    status: "todo",
    focus: true,
  },
  {
    id: "t3",
    title: "Take a 30-minute walk",
    project: "Wellness",
    priority: "Medium",
    due: "Today · 14:30",
    status: "doing",
    focus: true,
  },
  {
    id: "t4",
    title: "Review monthly budget",
    project: "Personal",
    priority: "Low",
    due: "Today · 16:00",
    status: "todo",
  },
  {
    id: "t5",
    title: "Draft the studio newsletter",
    project: "wikuySpace",
    priority: "Medium",
    due: "Tomorrow",
    status: "doing",
  },
  {
    id: "t6",
    title: "Morning pages",
    project: "Journal",
    priority: "Low",
    due: "Today · 08:00",
    status: "done",
  },
  {
    id: "t7",
    title: "Book the dentist appointment",
    project: "Personal",
    priority: "Medium",
    due: "Fri, Nov 27",
    status: "done",
  },
];

export const initialHabits: Habit[] = [
  {
    id: "water",
    name: "Drink 2L of water",
    streak: 12,
    days: [true, true, true, true, true, false, false],
  },
  {
    id: "read",
    name: "Read for 20 minutes",
    streak: 6,
    days: [true, false, true, true, false, false, false],
  },
  {
    id: "move",
    name: "Move my body",
    streak: 9,
    days: [true, true, true, false, true, false, false],
  },
  {
    id: "journal",
    name: "Evening journal",
    streak: 3,
    days: [false, true, false, true, true, false, false],
  },
  {
    id: "screen",
    name: "No screens after 10pm",
    streak: 4,
    days: [true, false, true, true, false, false, false],
  },
];

export const initialNotes: Note[] = [
  {
    id: "n1",
    title: "Ideas for a slower morning",
    body: "A few thoughts on building a better routine: wake without the phone, make coffee slowly, write three pages before opening email. The goal is not efficiency, it is attention.",
    category: "Personal",
    time: "Today · 9:14 AM",
    pinned: true,
    tone: "butter",
  },
  {
    id: "n2",
    title: "Books to read this winter",
    body: "The Creative Act, Four Thousand Weeks, The Art of Noticing, A Field Guide to Getting Lost, and maybe one very long novel.",
    category: "Learning",
    time: "Yesterday",
    pinned: false,
    tone: "mint",
  },
  {
    id: "n3",
    title: "Weekend meal plan",
    body: "Simple, nourishing meals for the week. Roasted vegetables, lentil soup, sourdough toast, and something with citrus.",
    category: "Home",
    time: "Nov 18",
    pinned: false,
    tone: "sand",
  },
  {
    id: "n4",
    title: "Studio refresh moodboard",
    body: "Cream walls, forest green shelving, one loud orange chair, lots of paper, and a very large pinboard.",
    category: "wikuySpace",
    time: "Nov 16",
    pinned: true,
    tone: "lime",
  },
  {
    id: "n5",
    title: "Questions for the design sync",
    body: "What are we saying no to this quarter? Where is the friction? What would make this feel effortless?",
    category: "Work",
    time: "Nov 14",
    pinned: false,
    tone: "blush",
  },
];

export const initialInbox: InboxMessage[] = [
  {
    id: "m1",
    from: "Olivia Bennett",
    email: "olivia@northlight.co",
    subject: "Proposal review — a few thoughts",
    preview: "I read through the proposal twice and I think we are very close. The scope feels right, but I would love to talk through the timeline...",
    body: "I read through the proposal twice and I think we are very close. The scope feels right, but I would love to talk through the timeline for the discovery phase. Could we move our call to Thursday at 2pm? I have attached a few notes in the margin. Thank you for putting this together so quickly.",
    time: "9:42 AM",
    unread: true,
    starred: true,
    tag: "Client",
    tone: "butter",
  },
  {
    id: "m2",
    from: "Maya Chen",
    email: "maya@example.com",
    subject: "Design sync notes + next steps",
    preview: "Sharing the notes from this morning. The new direction feels much warmer. I have added the type pairings we discussed...",
    body: "Sharing the notes from this morning. The new direction feels much warmer. I have added the type pairings we discussed and a rough schedule for the next two sprints. Let me know if anything is missing before I send it to the wider team.",
    time: "8:15 AM",
    unread: true,
    starred: false,
    tag: "Studio",
    tone: "mint",
  },
  {
    id: "m3",
    from: "Notion",
    email: "team@notion.so",
    subject: "Your weekly digest is ready",
    preview: "You completed 18 tasks and updated 6 pages this week. Here is a quick look at what moved forward...",
    body: "You completed 18 tasks and updated 6 pages this week. Here is a quick look at what moved forward across your workspace. Open the digest to see the full breakdown.",
    time: "Yesterday",
    unread: false,
    starred: false,
    tag: "Updates",
    tone: "sand",
  },
  {
    id: "m4",
    from: "Sam Rivera",
    email: "sam@fieldnotes.io",
    subject: "Coffee next week?",
    preview: "It has been too long. I am in town Tuesday and Wednesday and would love to catch up properly...",
    body: "It has been too long. I am in town Tuesday and Wednesday and would love to catch up properly. There is a new place near the park that looks promising. Let me know what works.",
    time: "Yesterday",
    unread: false,
    starred: true,
    tag: "Personal",
    tone: "blush",
  },
  {
    id: "m5",
    from: "wikuySpace Billing",
    email: "billing@example.com",
    subject: "Invoice #2048 paid",
    preview: "Thanks! Your payment for November has been received. You can download the receipt from your account...",
    body: "Thanks! Your payment for November has been received. You can download the receipt from your account. No action is needed on your end.",
    time: "Nov 19",
    unread: false,
    starred: false,
    tag: "Billing",
    tone: "lime",
  },
];

export const projects: Project[] = [
  {
    id: "p1",
    name: "Personal Life OS",
    description: "One calm place for tasks, habits, notes, and the shape of the week.",
    progress: 75,
    tasks: 8,
    due: "Due Nov 28",
    due_date: "2026-11-28",
    mark: "P",
    tone: "butter",
    status: "Active",
    team: ["AM", "MC", "SR"],
  },
  {
    id: "p2",
    name: "Studio Refresh",
    description: "A warmer, louder visual system for the wikuySpace brand.",
    progress: 50,
    tasks: 5,
    due: "Due Dec 05",
    due_date: "2026-12-05",
    mark: "S",
    tone: "mint",
    status: "Active",
    team: ["MC", "AM"],
  },
  {
    id: "p3",
    name: "Learn Spanish",
    description: "Thirty minutes a day, one podcast, and no perfect days required.",
    progress: 31,
    tasks: 12,
    due: "Ongoing",
    due_date: null,
    mark: "L",
    tone: "blush",
    status: "Active",
    team: ["AM"],
  },
  {
    id: "p4",
    name: "Field Notes Zine",
    description: "A small printed collection of observations from the last year.",
    progress: 67,
    tasks: 3,
    due: "Due Nov 24",
    due_date: "2026-11-24",
    mark: "F",
    tone: "lime",
    status: "Active",
    team: ["AM", "SR", "OB"],
  },
  {
    id: "p5",
    name: "Home Library",
    description: "Build the shelves, sort the books, keep the good chair.",
    progress: 55,
    tasks: 4,
    due: "Due Dec 12",
    due_date: "2026-12-12",
    mark: "H",
    tone: "sand",
    status: "Paused",
    team: ["AM"],
  },
  {
    id: "p6",
    name: "Morning Routine",
    description: "A gentler start: light, water, pages, movement.",
    progress: 100,
    tasks: 6,
    due: "Completed Nov 12",
    due_date: "2026-11-12",
    mark: "M",
    tone: "forest",
    status: "Completed",
    team: ["AM"],
  },
];

export const initialGoals: Goal[] = [
  {
    id: "g1",
    title: "Publish the studio zine",
    category: "Creative",
    progress: 84,
    target: "100 copies printed",
    deadline: "Nov 30, 2026",
    tone: "clay",
  },
  {
    id: "g2",
    title: "Read 24 books",
    category: "Learning",
    progress: 62,
    target: "15 of 24 books",
    deadline: "Dec 31, 2026",
    tone: "mint",
  },
  {
    id: "g3",
    title: "Save for the Japan trip",
    category: "Finance",
    progress: 48,
    target: "Rp 3,200 of Rp 6,500",
    deadline: "Jun 01, 2027",
    tone: "butter",
  },
  {
    id: "g4",
    title: "Move 150 times this year",
    category: "Health",
    progress: 71,
    target: "107 of 150 sessions",
    deadline: "Dec 31, 2026",
    tone: "blush",
  },
  {
    id: "g5",
    title: "Learn 500 Spanish words",
    category: "Learning",
    progress: 36,
    target: "180 of 500 words",
    deadline: "Mar 01, 2027",
    tone: "lime",
  },
  {
    id: "g6",
    title: "Host one dinner a month",
    category: "Life",
    progress: 91,
    target: "10 of 11 dinners",
    deadline: "Dec 31, 2026",
    tone: "sand",
  },
];

export const initialGoalMilestones: GoalMilestone[] = [
  { id: "gm-g1-1", goal_id: "g1", title: "Write editorial essays & collect contributions", is_done: true },
  { id: "gm-g1-2", goal_id: "g1", title: "Finalize typography, layout & print proof", is_done: true },
  { id: "gm-g1-3", goal_id: "g1", title: "Send to local press for test run", is_done: true },
  { id: "gm-g1-4", goal_id: "g1", title: "Print final batch of 100 copies", is_done: false },
  { id: "gm-g2-1", goal_id: "g2", title: "Read 6 books on design & creative craft", is_done: true },
  { id: "gm-g2-2", goal_id: "g2", title: "Read 6 books on psychology & philosophy", is_done: true },
  { id: "gm-g2-3", goal_id: "g2", title: "Read 6 fiction/literature works", is_done: true },
  { id: "gm-g2-4", goal_id: "g2", title: "Read 6 business & systems books", is_done: false },
  { id: "gm-g3-1", goal_id: "g3", title: "Save flight budget allocation", is_done: true },
  { id: "gm-g3-2", goal_id: "g3", title: "Save accommodations & transport budget", is_done: true },
  { id: "gm-g3-3", goal_id: "g3", title: "Save food & activities emergency fund", is_done: false },
  { id: "gm-g3-4", goal_id: "g3", title: "Exchange yen & travel insurance", is_done: false },
  { id: "gm-g4-1", goal_id: "g4", title: "Reach 50 active movement sessions", is_done: true },
  { id: "gm-g4-2", goal_id: "g4", title: "Reach 100 active movement sessions", is_done: true },
  { id: "gm-g4-3", goal_id: "g4", title: "Reach 125 active movement sessions", is_done: true },
  { id: "gm-g4-4", goal_id: "g4", title: "Reach final 150 sessions target", is_done: false },
  { id: "gm-g5-1", goal_id: "g5", title: "Master first 150 basic conversational words", is_done: true },
  { id: "gm-g5-2", goal_id: "g5", title: "Reach 300 words with audio pronunciation", is_done: false },
  { id: "gm-g5-3", goal_id: "g5", title: "Reach 500 complete vocabulary words", is_done: false },
  { id: "gm-g6-1", goal_id: "g6", title: "Host 6 monthly friend dinners (H1)", is_done: true },
  { id: "gm-g6-2", goal_id: "g6", title: "Host 4 autumn & winter dinners (H2)", is_done: true },
  { id: "gm-g6-3", goal_id: "g6", title: "Host end-of-year holiday celebration", is_done: false },
];

export const initialTransactions: Transaction[] = [
  {
    id: "tr1",
    name: "Monthly studio rent",
    category: "Workspace",
    amount: -680,
    date: "Nov 20",
    type: "expense",
  },
  {
    id: "tr2",
    name: "Freelance invoice",
    category: "Income",
    amount: 1850,
    date: "Nov 18",
    type: "income",
  },
  {
    id: "tr3",
    name: "Groceries",
    category: "Food",
    amount: -94.4,
    date: "Nov 17",
    type: "expense",
  },
  {
    id: "tr4",
    name: "Train pass",
    category: "Transport",
    amount: -52,
    date: "Nov 15",
    type: "expense",
  },
  {
    id: "tr5",
    name: "Bookshop",
    category: "Learning",
    amount: -38.5,
    date: "Nov 13",
    type: "expense",
  },
  {
    id: "tr6",
    name: "Savings transfer",
    category: "Savings",
    amount: -250,
    date: "Nov 12",
    type: "expense",
  },
];

export const initialJournal: JournalEntry[] = [
  {
    id: "j1",
    date: "Nov 21, 2026",
    title: "A quiet Saturday, finally",
    excerpt: "Woke up before the alarm and made coffee without checking my phone. The morning felt wider than usual. I want to remember this pace.",
    mood: "Calm",
    tone: "mint",
  },
  {
    id: "j2",
    date: "Nov 20, 2026",
    title: "The proposal is out the door",
    excerpt: "Sent it at 11:58 and then went for a long walk. There is a particular relief in finishing something you were afraid to start.",
    mood: "Relieved",
    tone: "butter",
  },
  {
    id: "j3",
    date: "Nov 18, 2026",
    title: "Notes from the studio",
    excerpt: "Maya brought a new type pairing and the whole room changed. Good design does that: it makes the next decision obvious.",
    mood: "Inspired",
    tone: "lime",
  },
  {
    id: "j4",
    date: "Nov 15, 2026",
    title: "Slow Sunday",
    excerpt: "Soup, laundry, a stack of books, no plans. I used to think days like this were wasted. Now they feel like the point.",
    mood: "Grateful",
    tone: "blush",
  },
];

export type InitialMilestone = {
  id: string;
  project_id: string;
  title: string;
  is_done: boolean;
  position: number;
  due_date: string;
};

export const initialMilestones: InitialMilestone[] = [
  {
    id: "m-p1-1",
    project_id: "p1",
    title: "Setup daily task workflow & habit tracker",
    is_done: true,
    position: 0,
    due_date: "2026-11-20",
  },
  {
    id: "m-p1-2",
    project_id: "p1",
    title: "Integrate calendar timeline & schedule sync",
    is_done: false,
    position: 1,
    due_date: "2026-11-28",
  },
  {
    id: "m-p1-3",
    project_id: "p1",
    title: "Implement finance ledger & cashflow chart",
    is_done: false,
    position: 2,
    due_date: "2026-12-05",
  },
  {
    id: "m-p2-1",
    project_id: "p2",
    title: "Brand color palette and typography audit",
    is_done: true,
    position: 0,
    due_date: "2026-11-18",
  },
  {
    id: "m-p2-2",
    project_id: "p2",
    title: "New UI components & dashed design system",
    is_done: false,
    position: 1,
    due_date: "2026-12-02",
  },
  {
    id: "m-p2-3",
    project_id: "p2",
    title: "Launch interactive portfolio case studies",
    is_done: false,
    position: 2,
    due_date: "2026-12-15",
  },
  {
    id: "m-p4-1",
    project_id: "p4",
    title: "Draft essay submissions & editorial review",
    is_done: true,
    position: 0,
    due_date: "2026-11-15",
  },
  {
    id: "m-p4-2",
    project_id: "p4",
    title: "Typeset interior pages & cover print proof",
    is_done: true,
    position: 1,
    due_date: "2026-11-22",
  },
  {
    id: "m-p4-3",
    project_id: "p4",
    title: "Print run 100 copies & packaging distribution",
    is_done: false,
    position: 2,
    due_date: "2026-11-29",
  },
];

export const calendarEvents: CalendarEvent[] = [
  { day: 3, time: "09:00", title: "Weekly planning", tone: "lime" },
  { day: 5, time: "11:30", title: "Design sync with Maya", tone: "mint" },
  { day: 8, time: "14:00", title: "Focus block — roadmap", tone: "butter" },
  { day: 11, time: "16:30", title: "Dinner with Sam", tone: "blush" },
  { day: 14, time: "10:00", title: "Studio review", tone: "clay" },
  { day: 17, time: "13:00", title: "Zine print check", tone: "lime" },
  { day: 20, time: "09:30", title: "Proposal call with Olivia", tone: "mint" },
  { day: 21, time: "11:00", title: "Deep work — Personal OS", tone: "butter" },
  { day: 21, time: "17:00", title: "Evening walk", tone: "blush" },
  { day: 24, time: "15:00", title: "Monthly review", tone: "sand" },
  { day: 27, time: "10:30", title: "Dentist appointment", tone: "clay" },
];

export const toneStyles: Record<
  ToneKey,
  { bg: string; soft: string; text: string; dot: string; border?: string }
> = {
  lime: {
    bg: "bg-success-soft text-success-ink",
    soft: "bg-success-soft/60 hover:bg-success-soft",
    text: "text-success-ink font-semibold",
    dot: "bg-success",
    border: "border-success/20",
  },
  sand: {
    bg: "bg-muted text-foreground",
    soft: "bg-muted/60 hover:bg-muted",
    text: "text-foreground font-semibold",
    dot: "bg-muted-foreground",
    border: "border-border",
  },
  butter: {
    bg: "bg-brand-soft text-brand-ink",
    soft: "bg-brand-soft/60 hover:bg-brand-soft",
    text: "text-brand-ink font-semibold",
    dot: "bg-brand",
    border: "border-brand/20",
  },
  mint: {
    bg: "bg-success-soft text-success-ink",
    soft: "bg-success-soft/60 hover:bg-success-soft",
    text: "text-success-ink font-semibold",
    dot: "bg-success",
    border: "border-success/20",
  },
  blush: {
    bg: "bg-danger-soft text-danger-ink",
    soft: "bg-danger-soft/60 hover:bg-danger-soft",
    text: "text-danger-ink font-semibold",
    dot: "bg-danger",
    border: "border-danger/20",
  },
  clay: {
    bg: "bg-danger-soft text-danger-ink",
    soft: "bg-danger-soft/60 hover:bg-danger-soft",
    text: "text-danger-ink font-semibold",
    dot: "bg-danger",
    border: "border-danger/20",
  },
  forest: {
    bg: "bg-brand-soft text-brand-ink",
    soft: "bg-brand-soft/60 hover:bg-brand-soft",
    text: "text-brand-ink font-semibold",
    dot: "bg-brand",
    border: "border-brand/20",
  },
};

export const priorityStyles: Record<Priority, string> = {
  High: "bg-danger-soft text-danger-ink border border-danger/20 font-bold",
  Medium: "bg-brand-soft text-brand-ink border border-brand/20 font-bold",
  Low: "bg-success-soft text-success-ink border border-success/20 font-bold",
};

export const profileImage =
  "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?ixlib=rb-1.2.1&auto=format&fit=facearea&facepad=2&w=256&h=256&q=80";

export const heroImageLeft =
  "https://images.unsplash.com/photo-1551462147-ff29053bfc14?q=80&w=800&auto=format&fit=crop";
export const heroImageRight =
  "https://images.unsplash.com/photo-1606850780554-b55ea4dd0b70?q=80&w=800&auto=format&fit=crop";

export const featureImages = [
  "https://images.unsplash.com/photo-1596462502278-27bfdc403348?q=80&w=800&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1584916201218-f4242ceb4809?q=80&w=800&auto=format&fit=crop",
  "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?q=80&w=800&auto=format&fit=crop",
];

export const noiseSvg = "https://grainy-gradients.vercel.app/noise.svg";
