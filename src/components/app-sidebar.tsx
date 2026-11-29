"use client";

import { useState } from "react";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarSeparator,
  SidebarTrigger,
  useSidebar,
} from "@/components/ui/sidebar";
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

type NavigationItem = {
  id: string;
  label: string;
  href: string;
};

const navigationGroups: { label: string; items: NavigationItem[] }[] = [
  {
    label: "Workspace",
    items: [
      { id: "overview", label: "Overview", href: "#overview" },
      { id: "inbox", label: "Inbox", href: "#today-tasks" },
      { id: "tasks", label: "Tasks", href: "#today-tasks" },
      { id: "projects", label: "Projects", href: "#projects" },
      { id: "calendar", label: "Calendar", href: "#schedule" },
    ],
  },
  {
    label: "Life management",
    items: [
      { id: "habits", label: "Habits", href: "#habits" },
      { id: "goals", label: "Goals", href: "#daily-focus" },
      { id: "finance", label: "Finance", href: "#finance" },
      { id: "health", label: "Health & wellness", href: "#habits" },
    ],
  },
  {
    label: "Personal space",
    items: [
      { id: "notes", label: "Notes", href: "#notes" },
      { id: "journal", label: "Journal", href: "#notes" },
      { id: "analytics", label: "Analytics", href: "#finance" },
    ],
  },
];

const profileImage =
  "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?ixlib=rb-1.2.1&auto=format&fit=facearea&facepad=2&w=256&h=256&q=80";

export function AppSidebar() {
  const [activeItem, setActiveItem] = useState("overview");
  const { setOpenMobile, state } = useSidebar();

  return (
    <Sidebar collapsible="icon" variant="sidebar">
      <SidebarHeader className="px-3 py-4">
        <div className="flex items-center justify-between gap-2">
          <a
            href="#overview"
            className="flex min-w-0 items-center gap-3 rounded-md outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring"
            aria-label="Life OS overview"
            onClick={() => setActiveItem("overview")}
          >
            <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-sidebar-primary text-sidebar-primary-foreground" />
            <span className="min-w-0 group-data-[collapsible=icon]:hidden">
              <span className="block truncate text-sm font-semibold tracking-tight">
                Life OS
              </span>
              <span className="block truncate text-xs text-sidebar-foreground/60">
                Personal workspace
              </span>
            </span>
          </a>
          <SidebarTrigger
            className="shrink-0 text-sidebar-foreground/70"
          aria-label={state === "expanded" ? "Collapse sidebar" : "Expand sidebar"}
          />
        </div>
      </SidebarHeader>

      <SidebarSeparator />

      <SidebarContent className="px-2 py-2">
        {navigationGroups.map((group) => (
          <SidebarGroup key={group.label} className="px-0 py-1">
            <SidebarGroupLabel className="px-2 uppercase tracking-[0.12em]">
              {group.label}
            </SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {group.items.map((item) => {
                  return (
                    <SidebarMenuItem key={item.id}>
                      <SidebarMenuButton
                        asChild
                        isActive={activeItem === item.id}
                        tooltip={item.label}
                      >
                        <a
                          href={item.href}
                          onClick={() => {
                            setActiveItem(item.id);
                            setOpenMobile(false);
                          }}
                          aria-current={
                            activeItem === item.id ? "page" : undefined
                          }
                        >
                          <span>{item.label}</span>
                        </a>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  );
                })}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
      </SidebarContent>

      <SidebarFooter className="gap-1 px-2 pb-3">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton asChild tooltip="Settings">
              <a
                href="#overview"
                onClick={() => {
                  setActiveItem("settings");
                  setOpenMobile(false);
                }}
              >
                <span>Settings</span>
              </a>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
        <SidebarSeparator className="mx-0 my-1" />
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button className="flex w-full items-center gap-3 rounded-lg p-2 text-left outline-none transition-colors hover:bg-sidebar-accent focus-visible:ring-2 focus-visible:ring-sidebar-ring group-data-[collapsible=icon]:justify-center">
              <Avatar className="size-8">
                <AvatarImage src={profileImage} alt="" />
                <AvatarFallback>AM</AvatarFallback>
              </Avatar>
              <span className="min-w-0 flex-1 group-data-[collapsible=icon]:hidden">
                <span className="block truncate text-sm font-medium">
                  Alex Morgan
                </span>
                <span className="block truncate text-xs text-sidebar-foreground/60">
                  Personal account
                </span>
              </span>
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent side="top" align="start" className="w-56">
            <DropdownMenuLabel>Alex Morgan</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem>Account settings</DropdownMenuItem>
            <DropdownMenuItem>Manage workspace</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
