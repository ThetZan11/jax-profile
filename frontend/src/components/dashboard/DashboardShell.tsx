"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  BarChart3,
  ExternalLink,
  FolderKanban,
  LogOut,
  Mail,
  Menu,
  Palette,
  Phone,
  ShieldCheck,
  Sparkles,
  User,
  UserSquare2,
  Wrench,
  X,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { ThemeToggle } from "@/components/ThemeToggle";
import { AboutSection } from "@/components/dashboard/AboutSection";
import { AccountSection } from "@/components/dashboard/AccountSection";
import { AppearanceSection } from "@/components/dashboard/AppearanceSection";
import { ContactSocialsSection } from "@/components/dashboard/ContactSocialsSection";
import { HeroBrandSection } from "@/components/dashboard/HeroBrandSection";
import { MessagesSection } from "@/components/dashboard/MessagesSection";
import { OverviewSection } from "@/components/dashboard/OverviewSection";
import { ProjectsSection } from "@/components/dashboard/ProjectsSection";
import { SkillsSection } from "@/components/dashboard/SkillsSection";
import { SoftwareSection } from "@/components/dashboard/SoftwareSection";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  fetchAdminMessages,
  fetchAdminPortfolio,
  fetchMe,
  logoutOwner,
} from "@/lib/api";
import { cn } from "@/lib/utils";

type NavItem = {
  id: string;
  label: string;
  group: "Monitor" | "Portfolio Content" | "Settings";
  icon: React.ComponentType<{ className?: string }>;
};

const NAV_ITEMS: NavItem[] = [
  { id: "overview", label: "Overview", group: "Monitor", icon: BarChart3 },
  { id: "messages", label: "Messages", group: "Monitor", icon: Mail },
  { id: "hero", label: "Hero & Brand", group: "Portfolio Content", icon: UserSquare2 },
  { id: "about", label: "About & Résumé", group: "Portfolio Content", icon: User },
  { id: "skills", label: "Skills", group: "Portfolio Content", icon: Sparkles },
  { id: "software", label: "Software", group: "Portfolio Content", icon: Wrench },
  { id: "projects", label: "Projects", group: "Portfolio Content", icon: FolderKanban },
  { id: "contact", label: "Contact & Socials", group: "Portfolio Content", icon: Phone },
  { id: "appearance", label: "Theme & Fonts", group: "Settings", icon: Palette },
  { id: "account", label: "Account & Security", group: "Settings", icon: ShieldCheck },
];

const GROUPS: NavItem["group"][] = ["Monitor", "Portfolio Content", "Settings"];

export function DashboardShell() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [active, setActive] = useState("overview");
  const [mobileOpen, setMobileOpen] = useState(false);

  const meQuery = useQuery({
    queryKey: ["auth-me"],
    queryFn: fetchMe,
    retry: false,
    staleTime: 0,
  });

  const authenticated = !!meQuery.data;

  useEffect(() => {
    if (!meQuery.isPending && !authenticated) {
      router.replace("/dashboard/login");
    }
  }, [meQuery.isPending, authenticated, router]);

  const portfolioQuery = useQuery({
    queryKey: ["admin-portfolio"],
    queryFn: fetchAdminPortfolio,
    enabled: authenticated,
  });

  const messagesQuery = useQuery({
    queryKey: ["admin-messages", "all", ""],
    queryFn: () => fetchAdminMessages("all", ""),
    enabled: authenticated,
  });

  const logoutMutation = useMutation({
    mutationFn: logoutOwner,
    onSuccess: () => {
      queryClient.clear();
      toast.success("Signed out");
      router.replace("/dashboard/login");
    },
  });

  if (meQuery.isPending || !authenticated || !meQuery.data) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background font-baloo text-muted-foreground">
        {meQuery.isPending ? "Checking session..." : "Redirecting to sign in..."}
      </div>
    );
  }

  const user = meQuery.data;
  const unreadCount =
    messagesQuery.data?.filter((m) => !m.isRead).length ?? 0;
  const currentNav = NAV_ITEMS.find((i) => i.id === active) ?? NAV_ITEMS[0];

  const SidebarContent = (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between border-b border-sidebar-border px-5 py-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm">
            <Sparkles className="h-4.5 w-4.5" />
          </div>
          <div>
            <p className="text-base font-bold leading-tight">
              Jax CMS<span className="text-primary">.</span>
            </p>
            <p className="text-[11px] text-muted-foreground">Portfolio Studio</p>
          </div>
        </div>
        <button
          type="button"
          className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg hover:bg-sidebar-accent lg:hidden"
          onClick={() => setMobileOpen(false)}
          aria-label="Close sidebar"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-4">
        {GROUPS.map((group) => (
          <div key={group} className="space-y-1">
            <p className="px-3 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              {group}
            </p>
            {NAV_ITEMS.filter((item) => item.group === group).map((item) => {
              const Icon = item.icon;
              const isActive = active === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setActive(item.id);
                    setMobileOpen(false);
                  }}
                  className={cn(
                    "flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors",
                    isActive
                      ? "bg-primary text-primary-foreground shadow-xs"
                      : "text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
                  )}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon className="h-4 w-4 shrink-0" />
                    {item.label}
                  </span>
                  {item.id === "messages" && unreadCount > 0 && (
                    <Badge
                      variant={isActive ? "secondary" : "default"}
                      className="px-1.5 py-0 text-[11px]"
                    >
                      {unreadCount}
                    </Badge>
                  )}
                </button>
              );
            })}
          </div>
        ))}
      </nav>

      <div className="border-t border-sidebar-border p-3">
        <div className="flex items-center justify-between gap-2 rounded-xl bg-sidebar-accent/70 px-3 py-2.5">
          <div className="min-w-0">
            <p className="truncate text-xs font-bold">{user.name}</p>
            <p className="truncate text-[11px] text-muted-foreground">
              {user.email}
            </p>
          </div>
          <Button
            type="button"
            size="icon"
            variant="ghost"
            title="Sign out"
            onClick={() => logoutMutation.mutate()}
          >
            <LogOut className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-background font-baloo text-foreground">
      {/* Desktop Sidebar */}
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 border-r border-sidebar-border bg-sidebar lg:block">
        {SidebarContent}
      </aside>

      {/* Mobile Sidebar Overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 h-full w-72 max-w-[85vw] border-r border-sidebar-border bg-sidebar shadow-2xl">
            {SidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 border-b border-border bg-card/85 backdrop-blur-md">
          <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                aria-label="Open menu"
                className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-border hover:bg-accent lg:hidden"
              >
                <Menu className="h-5 w-5" />
              </button>
              <div>
                <h1 className="text-lg font-bold leading-tight sm:text-xl">
                  {currentNav.label}
                </h1>
                <p className="hidden text-xs text-muted-foreground sm:block">
                  Manage every section of your portfolio live
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Button asChild size="sm" variant="outline">
                <Link href="/" target="_blank">
                  View Live Site
                  <ExternalLink className="h-3.5 w-3.5" />
                </Link>
              </Button>
              <ThemeToggle
                showLabel
                className="h-9 border border-border bg-background hover:bg-accent"
              />
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-6 sm:px-6">
          {active === "overview" && (
            <OverviewSection onNavigate={(sec) => setActive(sec)} />
          )}

          {active === "messages" && <MessagesSection />}

          {active === "account" && <AccountSection user={user} />}

          {active !== "overview" &&
            active !== "messages" &&
            active !== "account" && (
              <>
                {portfolioQuery.isPending && (
                  <p className="text-sm text-muted-foreground">
                    Loading portfolio content...
                  </p>
                )}
                {portfolioQuery.isError && (
                  <p className="text-sm text-destructive">
                    Could not load portfolio content. Please refresh.
                  </p>
                )}
                {portfolioQuery.data && (
                  <>
                    {active === "hero" && (
                      <HeroBrandSection content={portfolioQuery.data.content} />
                    )}
                    {active === "about" && (
                      <AboutSection content={portfolioQuery.data.content} />
                    )}
                    {active === "skills" && (
                      <SkillsSection
                        content={portfolioQuery.data.content}
                        skills={portfolioQuery.data.skills}
                      />
                    )}
                    {active === "software" && (
                      <SoftwareSection
                        content={portfolioQuery.data.content}
                        software={portfolioQuery.data.software}
                      />
                    )}
                    {active === "projects" && (
                      <ProjectsSection
                        content={portfolioQuery.data.content}
                        projects={portfolioQuery.data.projects}
                      />
                    )}
                    {active === "contact" && (
                      <ContactSocialsSection
                        content={portfolioQuery.data.content}
                        socials={portfolioQuery.data.socials}
                      />
                    )}
                    {active === "appearance" && (
                      <AppearanceSection
                        content={portfolioQuery.data.content}
                      />
                    )}
                  </>
                )}
              </>
            )}
        </main>
      </div>
    </div>
  );
}
