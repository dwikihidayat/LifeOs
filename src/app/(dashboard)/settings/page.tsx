"use client";

import * as React from "react";
import { useTheme } from "next-themes";
import {
  Avatar,
  ConfirmModal,
  Modal,
  NotificationToast,
  PageHeader,
  SectionTitle,
  Toggle,
  inputClass,
  selectClass,
  textareaClass,
} from "@/components/dashboard/ui";
import { FluxButton } from "@/components/dashboard/flux";
import { Icon } from "@/components/dashboard/icons";
import { useDashboard } from "@/components/dashboard/store";
import type { SidebarNavItem } from "@/lib/sidebar-store";

export default function SettingsPage() {
  const {
    profile,
    settings,
    userEmail,
    sidebarProfile,
    saveAccount,
    uploadAvatar,
    clearAvatar,
  } = useDashboard();

  return (
    <SettingsContent
      key={[
        profile?.id ?? "local",
        profile?.display_name ?? sidebarProfile?.display_name ?? "",
        profile?.email ?? sidebarProfile?.email ?? userEmail,
        profile?.bio ?? sidebarProfile?.bio ?? "",
        profile?.timezone ?? "",
        profile?.avatar_url ? "has-avatar" : "no-avatar",
        sidebarProfile?.avatar_url ? "has-sb-avatar" : "no-sb-avatar",
        sidebarProfile?.availability?.status ?? "",
        sidebarProfile?.availability?.available ? "true" : "false",
        settings?.updated_at ?? "",
      ].join("|")}
      profile={profile}
      settings={settings}
      userEmail={userEmail}
      saveAccount={saveAccount}
      uploadAvatar={uploadAvatar}
      clearAvatar={clearAvatar}
    />
  );
}

function SettingsContent({
  profile,
  settings,
  userEmail,
  saveAccount,
  uploadAvatar,
  clearAvatar,
}: {
  profile: ReturnType<typeof useDashboard>["profile"];
  settings: ReturnType<typeof useDashboard>["settings"];
  userEmail: string;
  saveAccount: ReturnType<typeof useDashboard>["saveAccount"];
  uploadAvatar: ReturnType<typeof useDashboard>["uploadAvatar"];
  clearAvatar: ReturnType<typeof useDashboard>["clearAvatar"];
}) {
  const { theme, setTheme } = useTheme();
  const mounted = React.useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );

  const {
    sidebarNav,
    sidebarProfile,
    addSidebarNavigationItem,
    deleteSidebarNavigationItem,
    updateSidebarProfileInfo,
  } = useDashboard();

  const initialName =
    profile?.display_name ||
    sidebarProfile?.display_name ||
    "User";

  const [name, setName] = React.useState(initialName);
  const [email, setEmail] = React.useState(
    profile?.email || sidebarProfile?.email || userEmail || "user@example.com",
  );
  const [timezone, setTimezone] = React.useState(profile?.timezone ?? "Asia/Jakarta");
  const [bio, setBio] = React.useState(
    profile?.bio || sidebarProfile?.bio || "",
  );
  const [saved, setSaved] = React.useState(false);
  const [photo, setPhoto] = React.useState<string | null>(
    profile?.avatar_url || sidebarProfile?.avatar_url || null,
  );
  const photoInputRef = React.useRef<HTMLInputElement>(null);

  // Confirmation & notification states
  const [clearPhotoConfirmOpen, setClearPhotoConfirmOpen] = React.useState(false);
  const [navItemToDelete, setNavItemToDelete] = React.useState<SidebarNavItem | null>(null);
  const [toastMessage, setToastMessage] = React.useState<string | null>(null);

  const [availStatus, setAvailStatus] = React.useState(
    sidebarProfile?.availability?.status || "1 Spots Available",
  );
  const [availActive, setAvailActive] = React.useState(
    sidebarProfile?.availability?.available ?? true,
  );
  const [socialLinkedin, setSocialLinkedin] = React.useState(
    sidebarProfile?.social_links?.linkedin || "https://linkedin.com",
  );
  const [socialX, setSocialX] = React.useState(
    sidebarProfile?.social_links?.x || "https://x.com",
  );
  const [socialInstagram, setSocialInstagram] = React.useState(
    sidebarProfile?.social_links?.instagram || "https://instagram.com",
  );
  const [socialWebsite, setSocialWebsite] = React.useState(
    sidebarProfile?.social_links?.website || "https://example.com",
  );

  const [addLinkOpen, setAddLinkOpen] = React.useState(false);
  const [newLinkGroup, setNewLinkGroup] = React.useState("workspace");
  const [newLinkLabel, setNewLinkLabel] = React.useState("");
  const [newLinkHref, setNewLinkHref] = React.useState("");

  const [prefs, setPrefs] = React.useState({
    emailNotifications: settings?.email_notifications ?? true,
    weeklyReview: settings?.weekly_review ?? true,
    focusMode: settings?.focus_mode ?? false,
    sounds: settings?.sounds ?? true,
    reduceMotion: settings?.reduce_motion ?? false,
    mondayStart: settings?.monday_start ?? true,
  });

  React.useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("reduce-motion", prefs.reduceMotion);
    return () => root.classList.remove("reduce-motion");
  }, [prefs.reduceMotion]);

  function saveSidebarProfile(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    void updateSidebarProfileInfo({
      display_name: name.trim(),
      email: email.trim(),
      bio: bio.trim(),
      avatar_url: photo,
      availability: {
        status: availStatus.trim() || "1 Spots Available",
        available: availActive,
      },
      social_links: {
        linkedin: socialLinkedin.trim(),
        x: socialX.trim(),
        instagram: socialInstagram.trim(),
        website: socialWebsite.trim(),
        email: email.trim(),
      },
    });
    setSaved(true);
    setToastMessage("Sidebar profile & availability updated.");
    window.setTimeout(() => setSaved(false), 2400);
  }

  function togglePref(key: keyof typeof prefs) {
    setPrefs((current) => ({ ...current, [key]: !current[key] }));
    setSaved(false);
  }

  function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    saveAccount({
      profile: {
        display_name: name.trim(),
        bio: bio.trim(),
        timezone,
        email: email.trim(),
        avatar_url: photo,
      },
      settings: {
        accent: "Lime",
        email_notifications: prefs.emailNotifications,
        weekly_review: prefs.weeklyReview,
        focus_mode: prefs.focusMode,
        sounds: prefs.sounds,
        reduce_motion: prefs.reduceMotion,
        monday_start: prefs.mondayStart,
      },
    });
    void updateSidebarProfileInfo({
      display_name: name.trim(),
      email: email.trim(),
      bio: bio.trim(),
      avatar_url: photo,
      availability: {
        status: availStatus.trim() || "1 Spots Available",
        available: availActive,
      },
      social_links: {
        linkedin: socialLinkedin.trim(),
        x: socialX.trim(),
        instagram: socialInstagram.trim(),
        website: socialWebsite.trim(),
        email: email.trim(),
      },
    });
    setSaved(true);
    setToastMessage("Settings and account profile saved successfully.");
    window.setTimeout(() => setSaved(false), 2400);
  }

  function pickPhoto(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setPhoto(reader.result as string);
    };
    reader.readAsDataURL(file);
    uploadAvatar(file);
    setSaved(true);
    setToastMessage("Profile photo uploaded successfully.");
    window.setTimeout(() => setSaved(false), 2400);
  }

  function clearPhoto() {
    setPhoto(null);
    clearAvatar();
    setSaved(true);
    setToastMessage("Profile photo removed.");
    window.setTimeout(() => setSaved(false), 2400);
  }

  function reset() {
    setName(initialName);
    setEmail(profile?.email || sidebarProfile?.email || userEmail || "user@example.com");
    setTimezone(profile?.timezone ?? "Asia/Jakarta");
    setBio(profile?.bio || sidebarProfile?.bio || "");
    setPhoto(profile?.avatar_url || sidebarProfile?.avatar_url || null);
    setPrefs({
      emailNotifications: settings?.email_notifications ?? true,
      weeklyReview: settings?.weekly_review ?? true,
      focusMode: settings?.focus_mode ?? false,
      sounds: settings?.sounds ?? true,
      reduceMotion: settings?.reduce_motion ?? false,
      mondayStart: settings?.monday_start ?? true,
    });
    setSaved(false);
  }

  return (
    <div className="w-full space-y-4">
      <PageHeader
        title="Settings & Preferences"
        accent=""
        description="Manage your appearance mode, profile information, and productivity workspace options."
      >
        <FluxButton
          variant="secondary"
          type="button"
          onClick={reset}
          className="inline-flex items-center gap-1.5 border border-dashed border-border/80 bg-card px-3 py-1.5 text-xs font-bold text-foreground hover:bg-muted transition-colors shadow-xs rounded-lg"
        >
          <Icon name="reset" size={14} />
          <span>Reset</span>
        </FluxButton>
        <FluxButton
          variant="lime"
          type="submit"
          form="settings-form"
          className="inline-flex items-center gap-1.5 border border-transparent bg-primary px-3.5 py-1.5 text-xs font-bold text-primary-foreground hover:bg-primary/90 transition-colors shadow-xs rounded-lg"
        >
          <Icon name="save" size={14} />
          <span>{saved ? "Saved" : "Save Changes"}</span>
        </FluxButton>
      </PageHeader>

      {saved ? (
        <div className="flex items-center gap-2 border border-success/30 bg-success-soft p-3.5 text-xs font-bold text-success-ink shadow-xs rounded-xl">
          <span>Your settings have been saved successfully.</span>
        </div>
      ) : null}

      <div className="grid gap-5 xl:grid-cols-12">
        <form
          id="settings-form"
          onSubmit={save}
          className="space-y-5 xl:col-span-8"
        >
          {/* Appearance Section */}
          <section className="border border-border/60 bg-card/90 p-5 sm:p-6 shadow-xs rounded-2xl">
            <SectionTitle title="Theme & Display" />
            <div className="mt-3 flex flex-wrap gap-2.5">
              {[
                { id: "light", label: "Light Mode" },
                { id: "dark", label: "Dark Mode" },
                { id: "system", label: "System Default" },
              ].map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => mounted && setTheme(item.id)}
                  className={`flex items-center gap-2 border px-3.5 py-2 text-xs font-bold transition-all rounded-lg ${
                    mounted && theme === item.id
                      ? "border-primary bg-primary text-primary-foreground shadow-xs"
                      : "border-border/80 bg-card text-muted-foreground hover:text-foreground hover:bg-muted"
                  }`}
                >
                  <Icon name={item.id === "light" ? "sun" : item.id === "dark" ? "moon" : "monitor"} size={14} />
                  <span>{item.label}</span>
                </button>
              ))}
            </div>
          </section>

          {/* Profile Section */}
          <section className="border border-border/60 bg-card/90 p-5 sm:p-6 shadow-xs rounded-2xl">
            <SectionTitle title="User Profile" />
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
              <Avatar
                name={name}
                src={photo ?? undefined}
                className="h-16 w-16 rounded-xl border border-border/80"
              />
              <div className="flex flex-wrap gap-2">
                <input
                  ref={photoInputRef}
                  type="file"
                  accept="image/*"
                  onChange={pickPhoto}
                  className="sr-only"
                />
                <button
                  type="button"
                  onClick={() => photoInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 border border-border/80 bg-card px-3 py-1.5 text-xs font-bold text-foreground hover:bg-muted rounded-lg"
                >
                  <Icon name="camera" size={14} />
                  <span>Change Photo</span>
                </button>
                <button
                  type="button"
                  onClick={() => setClearPhotoConfirmOpen(true)}
                  disabled={!photo}
                  className="inline-flex items-center gap-1.5 border border-border/80 px-3 py-1.5 text-xs font-bold text-muted-foreground hover:text-destructive hover:border-destructive/30 disabled:opacity-40 rounded-lg"
                >
                  <Icon name="trash" size={14} />
                  <span>Remove</span>
                </button>
              </div>
            </div>

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="settings-name"
                  className="mb-1 block text-xs font-bold text-foreground"
                >
                  Full Name
                </label>
                <input
                  id="settings-name"
                  value={name}
                  onChange={(event) => {
                    setName(event.target.value);
                    setSaved(false);
                  }}
                  className={inputClass}
                />
              </div>
              <div>
                <label
                  htmlFor="settings-email"
                  className="mb-1 block text-xs font-bold text-foreground"
                >
                  Email Address
                </label>
                <input
                  id="settings-email"
                  type="email"
                  value={email}
                  onChange={(event) => {
                    setEmail(event.target.value);
                    setSaved(false);
                  }}
                  className={inputClass}
                  placeholder="your.email@example.com"
                />
              </div>
              <div className="sm:col-span-2">
                <label
                  htmlFor="settings-timezone"
                  className="mb-1 block text-xs font-bold text-foreground"
                >
                  Timezone
                </label>
                <select
                  id="settings-timezone"
                  value={timezone}
                  onChange={(event) => {
                    setTimezone(event.target.value);
                    setSaved(false);
                  }}
                  className={selectClass}
                >
                  <option value="Asia/Jakarta">GMT+7 · Jakarta / Bangkok</option>
                  <option value="Asia/Singapore">GMT+8 · Singapore / Hong Kong</option>
                  <option value="Asia/Tokyo">GMT+9 · Tokyo / Seoul</option>
                  <option value="Europe/London">GMT+0 · London / UTC</option>
                  <option value="America/New_York">GMT-5 · New York / Toronto</option>
                </select>
              </div>
              <div className="sm:col-span-2">
                <label
                  htmlFor="settings-bio"
                  className="mb-1 block text-xs font-bold text-foreground"
                >
                  About / Bio
                </label>
                <textarea
                  id="settings-bio"
                  value={bio}
                  onChange={(event) => {
                    setBio(event.target.value);
                    setSaved(false);
                  }}
                  placeholder="A short note about yourself..."
                  className={`${textareaClass} min-h-20`}
                />
              </div>
            </div>
          </section>

          {/* Preferences Section */}
          <section className="border border-border/60 bg-card/90 p-5 sm:p-6 shadow-xs rounded-2xl">
            <SectionTitle title="Workspace Preferences" />
            <div className="divide-y divide-border/50">
              {[
                {
                  key: "emailNotifications" as const,
                  title: "Email Notifications",
                  detail: "Receive daily summary highlights at 8am.",
                },
                {
                  key: "weeklyReview" as const,
                  title: "Weekly Review Reminder",
                  detail: "Sunday reminder prompt to plan the upcoming week.",
                },
                {
                  key: "focusMode" as const,
                  title: "Focus Mode Default",
                  detail: "Reduce peripheral indicators during active work blocks.",
                },
                {
                  key: "sounds" as const,
                  title: "Audio Feedback",
                  detail: "Subtle sound effects when tasks and habits are checked off.",
                },
                {
                  key: "mondayStart" as const,
                  title: "Start Weeks on Monday",
                  detail: "Applies to calendar, week grids, and agenda timelines.",
                },
              ].map((item) => (
                <div
                  key={item.key}
                  className="flex items-center justify-between gap-4 py-3 first:pt-0 last:pb-0"
                >
                  <div>
                    <p className="text-xs font-bold text-foreground">
                      {item.title}
                    </p>
                    <p className="text-[11px] text-muted-foreground">
                      {item.detail}
                    </p>
                  </div>
                  <Toggle
                    checked={prefs[item.key]}
                    onChange={() => togglePref(item.key)}
                    label={item.title}
                  />
                </div>
              ))}
            </div>
          </section>
        </form>

        {/* Sidebar & Profile (CRUD) Management */}
        <section className="border border-border/60 bg-card/90 p-5 sm:p-6 shadow-xs xl:col-span-12 space-y-6 rounded-2xl">
          <form onSubmit={saveSidebarProfile} className="space-y-4">
            <SectionTitle
              title="Availability Status & Social Links"
            />
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-foreground">
                  Availability Status Text
                </label>
                <input
                  type="text"
                  value={availStatus}
                  onChange={(e) => setAvailStatus(e.target.value)}
                  placeholder="e.g. 1 Spots Available"
                  className={inputClass}
                />
              </div>
              <div className="flex flex-col justify-end">
                <div className="flex items-center justify-between border border-dashed border-border/70 bg-muted/30 px-3 py-2 rounded-lg">
                  <span className="text-xs font-semibold text-foreground">
                    Show Availability Indicator
                  </span>
                  <Toggle
                    checked={availActive}
                    onChange={setAvailActive}
                    label="Show Availability Indicator"
                  />
                </div>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-foreground">
                  LinkedIn URL
                </label>
                <input
                  type="url"
                  value={socialLinkedin}
                  onChange={(e) => setSocialLinkedin(e.target.value)}
                  placeholder="https://linkedin.com/in/username"
                  className={inputClass}
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-foreground">
                  X / Twitter URL
                </label>
                <input
                  type="url"
                  value={socialX}
                  onChange={(e) => setSocialX(e.target.value)}
                  placeholder="https://x.com/username"
                  className={inputClass}
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-foreground">
                  Instagram URL
                </label>
                <input
                  type="url"
                  value={socialInstagram}
                  onChange={(e) => setSocialInstagram(e.target.value)}
                  placeholder="https://instagram.com/username"
                  className={inputClass}
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-foreground">
                  Website / Portfolio URL
                </label>
                <input
                  type="url"
                  value={socialWebsite}
                  onChange={(e) => setSocialWebsite(e.target.value)}
                  placeholder="https://yourportfolio.com"
                  className={inputClass}
                />
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 border border-transparent bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground hover:bg-primary/90 transition-colors shadow-xs rounded-lg"
              >
                <Icon name="save" size={14} />
                <span>Save Sidebar Socials &amp; Availability</span>
              </button>
            </div>
          </form>

          {/* Navigation Links Management */}
          <div className="border-t border-dashed border-border/70 pt-6">
            <SectionTitle
              title="Manage Sidebar Navigation Links"
              action="+ Add Navigation Link"
              onAction={() => setAddLinkOpen(true)}
            />

            <div className="space-y-4 mt-3">
              {(sidebarNav && sidebarNav.length > 0 ? sidebarNav : []).map((group) => (
                <div key={group.id} className="border border-dashed border-border/70 bg-muted/20 p-4 rounded-xl">
                  <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-3">
                    {group.label} Group
                  </p>
                  <div className="space-y-2">
                    {group.items.map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center justify-between border border-dashed border-border/70 bg-card px-3 py-2 text-xs shadow-xs rounded-lg"
                      >
                        <div className="min-w-0">
                          <span className="font-semibold text-foreground">{item.label}</span>
                          <span className="ml-2 font-mono text-[10px] text-muted-foreground">
                            {item.href}
                          </span>
                        </div>

                        <button
                          type="button"
                          onClick={() => setNavItemToDelete(item)}
                          title={`Delete ${item.label}`}
                          className="flex h-7 shrink-0 items-center justify-center gap-1 rounded-lg px-2 text-[10px] font-bold text-muted-foreground hover:bg-destructive/10 hover:text-destructive border border-dashed border-transparent hover:border-destructive/30 transition-colors"
                        >
                          <Icon name="trash" size={12} />
                          <span>Delete</span>
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Modal for adding a new sidebar navigation link */}
        <Modal
          open={addLinkOpen}
          onClose={() => setAddLinkOpen(false)}
          title="Add Sidebar Navigation Link"
        >
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!newLinkLabel.trim() || !newLinkHref.trim()) return;
              const linkTitle = newLinkLabel.trim();
              void addSidebarNavigationItem(newLinkGroup, {
                label: linkTitle,
                href: newLinkHref.trim(),
              });
              setToastMessage(`Navigation link "${linkTitle}" added to sidebar.`);
              setNewLinkLabel("");
              setNewLinkHref("");
              setAddLinkOpen(false);
            }}
            className="space-y-4 pt-2"
          >
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-foreground">
                Navigation Group
              </label>
              <select
                value={newLinkGroup}
                onChange={(e) => setNewLinkGroup(e.target.value)}
                className={selectClass}
              >
                <option value="workspace">Workspace</option>
                <option value="life-management">Life Management</option>
                <option value="personal-space">Personal Space</option>
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-foreground">
                Link Title / Label
              </label>
              <input
                type="text"
                value={newLinkLabel}
                onChange={(e) => setNewLinkLabel(e.target.value)}
                placeholder="e.g. Portfolio, Time Tracker"
                required
                className={inputClass}
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-foreground">
                Path / URL
              </label>
              <input
                type="text"
                value={newLinkHref}
                onChange={(e) => setNewLinkHref(e.target.value)}
                placeholder="e.g. /portfolio or https://example.com"
                required
                className={inputClass}
              />
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-dashed border-border/70">
              <button
                type="button"
                onClick={() => setAddLinkOpen(false)}
                className="border border-dashed border-border/80 px-3.5 py-1.5 text-xs font-semibold text-muted-foreground hover:bg-muted rounded-lg"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-lg border border-transparent bg-primary px-4 py-1.5 text-xs font-semibold text-primary-foreground hover:bg-primary/90 shadow-xs"
              >
                <Icon name="plus" size={14} />
                <span>Add Link</span>
              </button>
            </div>
          </form>
        </Modal>

        {/* Sidebar Help & Shortcuts */}
        <aside className="space-y-4 xl:col-span-4">
          <section className="border border-border/60 bg-card/90 p-5 shadow-xs rounded-2xl" suppressHydrationWarning>
            <div className="flex items-center gap-3">
              <Avatar
                name={name}
                src={photo ?? undefined}
                className="h-12 w-12 rounded-xl border border-border/60"
              />
              <div className="min-w-0">
                <p className="truncate text-sm font-bold text-foreground" suppressHydrationWarning>
                  {name || "Your Name"}
                </p>
                <p className="truncate text-xs text-muted-foreground" suppressHydrationWarning>
                  {profile?.email || userEmail || "email@example.com"}
                </p>
              </div>
            </div>
            <p className="mt-3 text-xs leading-relaxed text-muted-foreground" suppressHydrationWarning>
              {bio || "Set your bio in profile settings."}
            </p>
          </section>

          <section className="border border-border/60 bg-card/90 p-5 shadow-xs rounded-2xl">
            <SectionTitle title="Keyboard Shortcuts" />
            <div className="space-y-2 mt-2">
              {[
                ["Open Search", "⌘ + K"],
                ["Quick Add", "⌘ + K (in app)"],
                ["Toggle Sidebar", "Button in header"],
                ["Close Dialogs", "Esc"],
              ].map(([label, key]) => (
                <div
                  key={label}
                  className="flex items-center justify-between border border-border/50 bg-muted/30 px-3 py-2 text-xs rounded-lg"
                >
                  <span className="font-semibold text-foreground">
                    {label}
                  </span>
                  <kbd className="border border-border/60 bg-card px-1.5 py-0.5 text-[10px] font-bold text-muted-foreground rounded-md">
                    {key}
                  </kbd>
                </div>
              ))}
            </div>
          </section>
        </aside>
      </div>

      {/* Remove Photo Confirmation Modal */}
      <ConfirmModal
        open={clearPhotoConfirmOpen}
        onClose={() => setClearPhotoConfirmOpen(false)}
        onConfirm={() => {
          clearPhoto();
          setClearPhotoConfirmOpen(false);
        }}
        title="Remove Profile Photo"
        description="Are you sure you want to remove your profile photo? Your avatar will revert to your name initials."
        confirmLabel="Remove Photo"
        variant="danger"
        icon="trash"
      />

      {/* Delete Navigation Item Confirmation Modal */}
      <ConfirmModal
        open={Boolean(navItemToDelete)}
        onClose={() => setNavItemToDelete(null)}
        onConfirm={() => {
          if (navItemToDelete) {
            void deleteSidebarNavigationItem(navItemToDelete.id);
            setToastMessage(`Navigation link "${navItemToDelete.label}" deleted.`);
            setNavItemToDelete(null);
          }
        }}
        title="Delete Navigation Link"
        description={`Are you sure you want to delete "${navItemToDelete?.label}" from the sidebar navigation?`}
        confirmLabel="Delete Link"
        variant="danger"
        icon="trash"
      />

      <NotificationToast
        message={toastMessage}
        onClose={() => setToastMessage(null)}
      />
    </div>
  );
}
