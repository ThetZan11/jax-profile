"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  BarChart3,
  Eye,
  FolderKanban,
  Mail,
  MousePointerClick,
  RotateCcw,
  Sparkles,
  Users,
  Wrench,
} from "lucide-react";
import { useState } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { fetchAdminStats, resetAdminStats } from "@/lib/api";

function StatCard({
  label,
  value,
  hint,
  icon: Icon,
}: {
  label: string;
  value: number;
  hint?: string;
  icon: React.ComponentType<{ className?: string }>;
}) {
  return (
    <Card>
      <CardContent className="flex items-start justify-between gap-3 p-5">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            {label}
          </p>
          <p className="mt-2 text-3xl font-bold tabular-nums">
            {value.toLocaleString()}
          </p>
          {hint && (
            <p className="mt-1 text-xs text-muted-foreground">{hint}</p>
          )}
        </div>
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <Icon className="h-5 w-5" />
        </div>
      </CardContent>
    </Card>
  );
}

export function OverviewSection({
  onNavigate,
}: {
  onNavigate: (section: string) => void;
}) {
  const queryClient = useQueryClient();
  const [confirmReset, setConfirmReset] = useState(false);

  const statsQuery = useQuery({
    queryKey: ["admin-stats"],
    queryFn: fetchAdminStats,
  });

  const resetMutation = useMutation({
    mutationFn: resetAdminStats,
    onSuccess: async () => {
      setConfirmReset(false);
      await queryClient.invalidateQueries({ queryKey: ["admin-stats"] });
      await queryClient.invalidateQueries({ queryKey: ["admin-portfolio"] });
      toast.success("Analytics counters reset");
    },
    onError: () => toast.error("Could not reset analytics"),
  });

  if (statsQuery.isPending) {
    return (
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[1, 2, 3, 4].map((i) => (
          <Card key={i} className="h-32 animate-pulse bg-muted/40" />
        ))}
      </div>
    );
  }

  if (statsQuery.isError || !statsQuery.data) {
    return (
      <Card>
        <CardContent className="p-6 text-sm text-destructive">
          Visitor analytics could not be loaded. Check the backend server and
          reload.
        </CardContent>
      </Card>
    );
  }

  const data = statsQuery.data;
  const topClicks = Math.max(1, ...data.projectClicks.map((p) => p.clicks));
  const chartData = data.daily.map((d) => ({
    ...d,
    label: d.day.slice(5), // MM-DD
  }));

  return (
    <div className="space-y-6">
      {/* KPI cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Visits Today"
          value={data.visitsToday}
          hint="Anonymous page visits"
          icon={Eye}
        />
        <StatCard
          label="Last 7 Days"
          value={data.visits7d}
          hint={`${data.visitors7d.toLocaleString()} unique visitors`}
          icon={Users}
        />
        <StatCard
          label="All-Time Visits"
          value={data.visitsTotal}
          hint={`${data.visitorsTotal.toLocaleString()} unique visitors`}
          icon={BarChart3}
        />
        <StatCard
          label="Project Clicks"
          value={data.clicksTotal}
          hint={`${data.projectsCount} portfolio projects`}
          icon={MousePointerClick}
        />
      </div>

      {/* Quick Content Inventory */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <button
          type="button"
          onClick={() => onNavigate("messages")}
          className="flex cursor-pointer items-center justify-between rounded-2xl border border-border bg-card p-4 text-left transition-colors hover:border-primary/50 hover:bg-accent/50"
        >
          <div className="flex items-center gap-3">
            <Mail className="h-4 w-4 text-primary" />
            <span className="text-sm font-semibold">Inbox</span>
          </div>
          <Badge variant={data.unreadMessages > 0 ? "default" : "secondary"}>
            {data.unreadMessages > 0
              ? `${data.unreadMessages} new`
              : `${data.totalMessages} total`}
          </Badge>
        </button>

        <button
          type="button"
          onClick={() => onNavigate("skills")}
          className="flex cursor-pointer items-center justify-between rounded-2xl border border-border bg-card p-4 text-left transition-colors hover:border-primary/50 hover:bg-accent/50"
        >
          <div className="flex items-center gap-3">
            <Sparkles className="h-4 w-4 text-primary" />
            <span className="text-sm font-semibold">Skills</span>
          </div>
          <Badge variant="secondary">{data.skillsCount}</Badge>
        </button>

        <button
          type="button"
          onClick={() => onNavigate("software")}
          className="flex cursor-pointer items-center justify-between rounded-2xl border border-border bg-card p-4 text-left transition-colors hover:border-primary/50 hover:bg-accent/50"
        >
          <div className="flex items-center gap-3">
            <Wrench className="h-4 w-4 text-primary" />
            <span className="text-sm font-semibold">Software</span>
          </div>
          <Badge variant="secondary">{data.softwareCount}</Badge>
        </button>

        <button
          type="button"
          onClick={() => onNavigate("projects")}
          className="flex cursor-pointer items-center justify-between rounded-2xl border border-border bg-card p-4 text-left transition-colors hover:border-primary/50 hover:bg-accent/50"
        >
          <div className="flex items-center gap-3">
            <FolderKanban className="h-4 w-4 text-primary" />
            <span className="text-sm font-semibold">Projects</span>
          </div>
          <Badge variant="secondary">{data.projectsCount}</Badge>
        </button>
      </div>

      {/* 14-day traffic chart */}
      <Card>
        <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-3">
          <div>
            <CardTitle>Traffic — Last 14 Days</CardTitle>
            <CardDescription>
              Daily visits and unique visitors. Your own views while signed in
              are excluded.
            </CardDescription>
          </div>

          {confirmReset ? (
            <div className="flex items-center gap-2">
              <Button
                size="sm"
                variant="destructive"
                disabled={resetMutation.isPending}
                onClick={() => resetMutation.mutate()}
              >
                Confirm Reset
              </Button>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => setConfirmReset(false)}
              >
                Cancel
              </Button>
            </div>
          ) : (
            <Button
              size="sm"
              variant="outline"
              onClick={() => setConfirmReset(true)}
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset stats
            </Button>
          )}
        </CardHeader>

        <CardContent>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={chartData}
                margin={{ top: 8, right: 12, left: -16, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="visitFill" x1="0" y1="0" x2="0" y2="1">
                    <stop
                      offset="5%"
                      stopColor="var(--chart-1)"
                      stopOpacity={0.42}
                    />
                    <stop
                      offset="95%"
                      stopColor="var(--chart-1)"
                      stopOpacity={0.02}
                    />
                  </linearGradient>
                  <linearGradient id="visitorFill" x1="0" y1="0" x2="0" y2="1">
                    <stop
                      offset="5%"
                      stopColor="var(--chart-2)"
                      stopOpacity={0.35}
                    />
                    <stop
                      offset="95%"
                      stopColor="var(--chart-2)"
                      stopOpacity={0.02}
                    />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="var(--border)"
                  vertical={false}
                />
                <XAxis
                  dataKey="label"
                  tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "var(--popover)",
                    borderColor: "var(--border)",
                    borderRadius: "0.75rem",
                    color: "var(--popover-foreground)",
                    fontSize: "12px",
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="visits"
                  name="Visits"
                  stroke="var(--chart-1)"
                  strokeWidth={2.5}
                  fill="url(#visitFill)"
                />
                <Area
                  type="monotone"
                  dataKey="visitors"
                  name="Unique Visitors"
                  stroke="var(--chart-2)"
                  strokeWidth={2}
                  fill="url(#visitorFill)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Project Clicks Breakdown */}
      <Card>
        <CardHeader>
          <CardTitle>Most Clicked Projects</CardTitle>
          <CardDescription>
            Tracks how often visitors open each project link from the slider.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {data.projectClicks.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No projects added yet.
            </p>
          ) : (
            data.projectClicks.map((project) => (
              <div key={project.projectId}>
                <div className="flex items-center justify-between gap-3 text-sm">
                  <div className="flex min-w-0 items-center gap-2">
                    <span className="truncate font-semibold">
                      {project.title}
                    </span>
                    {!project.visible && (
                      <Badge variant="outline" className="text-[10px]">
                        Hidden
                      </Badge>
                    )}
                  </div>
                  <span className="shrink-0 font-semibold tabular-nums text-muted-foreground">
                    {project.clicks}
                  </span>
                </div>
                <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-muted">
                  <div
                    className="h-full rounded-full bg-primary transition-all duration-500"
                    style={{
                      width: `${Math.max(project.clicks > 0 ? 4 : 0, (project.clicks / topClicks) * 100)}%`,
                    }}
                  />
                </div>
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}
