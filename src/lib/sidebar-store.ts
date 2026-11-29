import fs from "fs/promises";
import path from "path";

export type SidebarProfile = {
  display_name: string;
  email: string;
  bio: string;
  avatar_url: string | null;
  availability: {
    status: string;
    available: boolean;
  };
  social_links: {
    linkedin?: string;
    x?: string;
    instagram?: string;
    portfolio?: string;
    website?: string;
    email?: string;
  };
};

export type SidebarNavItem = {
  id: string;
  href: string;
  label: string;
  badge?: number;
};

export type SidebarNavGroup = {
  id: string;
  label: string;
  items: SidebarNavItem[];
};

export type SidebarConfig = {
  profile: SidebarProfile;
  navigation: SidebarNavGroup[];
};

const DEFAULT_CONFIG: SidebarConfig = {
  profile: {
    display_name: "Dwiki Hidayat",
    email: "wikuyid@gmail.com",
    bio: "Your On-Demand Design & Growth Partner 0 → 1 → ∞",
    avatar_url: null,
    availability: {
      status: "1 Spots Available",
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
  },
  navigation: [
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
  ],
};

let memoryCache: SidebarConfig = JSON.parse(JSON.stringify(DEFAULT_CONFIG));

function getFilePath(): string {
  return path.join(process.cwd(), "src", "data", "sidebar-config.json");
}

export async function getSidebarConfig(): Promise<SidebarConfig> {
  try {
    const raw = await fs.readFile(getFilePath(), "utf-8");
    const parsed = JSON.parse(raw);
    memoryCache = parsed;
    return parsed;
  } catch {
    return memoryCache;
  }
}

export async function saveSidebarConfig(config: SidebarConfig): Promise<SidebarConfig> {
  memoryCache = config;
  try {
    await fs.writeFile(getFilePath(), JSON.stringify(config, null, 2), "utf-8");
  } catch (err) {
    console.warn("Could not write sidebar config to disk, using memory cache:", err);
  }
  return memoryCache;
}

export async function getProfile(): Promise<SidebarProfile> {
  const config = await getSidebarConfig();
  return config.profile;
}

export async function updateProfile(patch: Partial<SidebarProfile>): Promise<SidebarProfile> {
  const config = await getSidebarConfig();
  config.profile = {
    ...config.profile,
    ...patch,
    availability: {
      ...config.profile.availability,
      ...(patch.availability || {}),
    },
    social_links: {
      ...config.profile.social_links,
      ...(patch.social_links || {}),
    },
  };
  await saveSidebarConfig(config);
  return config.profile;
}

export async function resetProfile(): Promise<SidebarProfile> {
  const config = await getSidebarConfig();
  config.profile = JSON.parse(JSON.stringify(DEFAULT_CONFIG.profile));
  await saveSidebarConfig(config);
  return config.profile;
}

export async function addSidebarItem(
  groupId: string,
  item: { label: string; href: string; badge?: number },
): Promise<SidebarNavItem> {
  const config = await getSidebarConfig();
  const group = config.navigation.find((g) => g.id === groupId);
  if (!group) {
    throw new Error(`Navigation group '${groupId}' not found`);
  }

  const newItem: SidebarNavItem = {
    id: item.label.toLowerCase().replace(/[^a-z0-9]/g, "-") || `item-${Date.now()}`,
    label: item.label,
    href: item.href,
    badge: item.badge,
  };

  group.items.push(newItem);
  await saveSidebarConfig(config);
  return newItem;
}

export async function updateSidebarItem(
  itemId: string,
  patch: Partial<Omit<SidebarNavItem, "id">>,
): Promise<SidebarNavItem> {
  const config = await getSidebarConfig();
  for (const group of config.navigation) {
    const item = group.items.find((i) => i.id === itemId);
    if (item) {
      Object.assign(item, patch);
      await saveSidebarConfig(config);
      return item;
    }
  }
  throw new Error(`Sidebar item '${itemId}' not found`);
}

export async function deleteSidebarItem(itemId: string): Promise<boolean> {
  const config = await getSidebarConfig();
  let found = false;
  for (const group of config.navigation) {
    const index = group.items.findIndex((i) => i.id === itemId);
    if (index !== -1) {
      group.items.splice(index, 1);
      found = true;
      break;
    }
  }
  if (found) {
    await saveSidebarConfig(config);
    return true;
  }
  return false;
}
