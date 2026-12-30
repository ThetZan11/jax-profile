"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Moon, RotateCcw, Save, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { updateSiteContent } from "@/lib/api";
import {
  DEFAULT_BODY_FONT,
  DEFAULT_HEADING_FONT,
  SITE_FONTS,
  fontStack,
  fontsHref,
  resolveFont,
} from "@/lib/fonts";
import type { SiteContent } from "@/lib/types";

type AppearanceDraft = {
  headingFont: string;
  bodyFont: string;
  defaultTheme: "light" | "dark" | "system";
  showAbout: boolean;
  showSkills: boolean;
  showSoftware: boolean;
  showProjects: boolean;
  showContact: boolean;
  showQrCard: boolean;
};

function pickDraft(c: SiteContent): AppearanceDraft {
  return {
    headingFont: c.headingFont,
    bodyFont: c.bodyFont,
    defaultTheme: c.defaultTheme,
    showAbout: c.showAbout,
    showSkills: c.showSkills,
    showSoftware: c.showSoftware,
    showProjects: c.showProjects,
    showContact: c.showContact,
    showQrCard: c.showQrCard,
  };
}

export function AppearanceSection({ content }: { content: SiteContent }) {
  const queryClient = useQueryClient();
  const { resolvedTheme, setTheme } = useTheme();
  const [draft, setDraft] = useState<AppearanceDraft>(() => pickDraft(content));

  useEffect(() => {
    setDraft(pickDraft(content));
  }, [content]);

  const headingFont = resolveFont(draft.headingFont, DEFAULT_HEADING_FONT);
  const bodyFont = resolveFont(draft.bodyFont, DEFAULT_BODY_FONT);

  // Dynamically load preview fonts inside the dashboard
  useEffect(() => {
    const id = "jax-preview-fonts";
    let link = document.getElementById(id) as HTMLLinkElement | null;
    if (!link) {
      link = document.createElement("link");
      link.id = id;
      link.rel = "stylesheet";
      document.head.appendChild(link);
    }
    link.href = fontsHref([headingFont, bodyFont]);
  }, [headingFont, bodyFont]);

  const saved = pickDraft(content);
  const dirty = (Object.keys(draft) as (keyof AppearanceDraft)[]).some(
    (k) => draft[k] !== saved[k],
  );

  const save = useMutation({
    mutationFn: () => updateSiteContent(draft),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["admin-portfolio"] });
      await queryClient.invalidateQueries({ queryKey: ["public-portfolio"] });
      toast.success("Appearance & typography saved");
    },
    onError: (err) =>
      toast.error(err instanceof Error ? err.message : "Could not save"),
  });

  const sections: {
    key: keyof Pick<
      AppearanceDraft,
      | "showAbout"
      | "showSkills"
      | "showSoftware"
      | "showProjects"
      | "showContact"
      | "showQrCard"
    >;
    title: string;
    desc: string;
  }[] = [
    { key: "showAbout", title: "About Me Section", desc: "Biography & résumé button" },
    { key: "showSkills", title: "Skills Grid", desc: "Creative skills glass cards" },
    { key: "showSoftware", title: "Software Logos", desc: "Tools subsection beneath skills" },
    { key: "showProjects", title: "Projects Carousel", desc: "Interactive project showcase slider" },
    { key: "showContact", title: "Contact Section", desc: "Contact card & direct message modal" },
    { key: "showQrCard", title: "Scan-to-Call QR Card", desc: "QR card inside Contact section" },
  ];

  return (
    <form
      className="space-y-6"
      onSubmit={(e) => {
        e.preventDefault();
        save.mutate();
      }}
    >
      {/* Live Theme Switcher */}
      <Card>
        <CardHeader>
          <CardTitle>Light & Dark Theme</CardTitle>
          <CardDescription>
            Both the public sunset portfolio and this dashboard support full
            light and dark themes. Switch below to preview instantly.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant={resolvedTheme !== "dark" ? "default" : "outline"}
              onClick={() => setTheme("light")}
            >
              <Sun className="h-4 w-4" />
              Light Mode
            </Button>
            <Button
              type="button"
              variant={resolvedTheme === "dark" ? "default" : "outline"}
              onClick={() => setTheme("dark")}
            >
              <Moon className="h-4 w-4" />
              Dark Mode
            </Button>
          </div>

          <div className="flex items-center gap-3">
            <Label htmlFor="default-theme-select" className="text-xs text-muted-foreground">
              Default for new visitors
            </Label>
            <Select
              value={draft.defaultTheme}
              onValueChange={(v) =>
                setDraft((p) => ({
                  ...p,
                  defaultTheme: v as "light" | "dark" | "system",
                }))
              }
            >
              <SelectTrigger id="default-theme-select" className="w-36">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="light">Light Sunset</SelectItem>
                <SelectItem value="dark">Dark Dusk</SelectItem>
                <SelectItem value="system">System Auto</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Typography + Live Preview */}
      <Card>
        <CardHeader>
          <CardTitle>Portfolio Typography</CardTitle>
          <CardDescription>
            Choose Google Fonts for headings and body text across your public
            portfolio.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid gap-5 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="font-heading">Headings & Display Name</Label>
              <Select
                value={draft.headingFont}
                onValueChange={(headingFont) =>
                  setDraft((p) => ({ ...p, headingFont }))
                }
              >
                <SelectTrigger id="font-heading">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {SITE_FONTS.map((font) => (
                    <SelectItem key={font.name} value={font.name}>
                      {font.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="font-body">Paragraphs & UI Labels</Label>
              <Select
                value={draft.bodyFont}
                onValueChange={(bodyFont) =>
                  setDraft((p) => ({ ...p, bodyFont }))
                }
              >
                <SelectTrigger id="font-body">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {SITE_FONTS.map((font) => (
                    <SelectItem key={font.name} value={font.name}>
                      {font.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Live Sunset Glass Typography Preview */}
          <div
            className="overflow-hidden rounded-3xl p-6 text-white shadow-lg sm:p-8"
            style={{
              background:
                "linear-gradient(135deg, var(--sunset-top), var(--sunset-middle), var(--sunset-bottom))",
            }}
          >
            <div className="rounded-2xl border border-white/30 bg-white/15 p-6 backdrop-blur-xl">
              <p
                className="text-xs font-semibold uppercase tracking-[0.2em] text-white/85"
                style={{ fontFamily: fontStack(bodyFont) }}
              >
                {content.eyebrow || "Content Creator · Video Editor"}
              </p>
              <h3
                className="mt-2 text-4xl leading-tight sm:text-5xl"
                style={{
                  fontFamily: fontStack(headingFont),
                  fontWeight: headingFont.headingWeight,
                }}
              >
                {content.greeting} {content.displayName}
                <span className="text-[var(--sunset-muted)]">.</span>
              </h3>
              <p
                className="mt-3 max-w-lg text-base text-white/90"
                style={{ fontFamily: fontStack(bodyFont) }}
              >
                {content.taglineLine1} {content.taglineLine2}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Master Section Visibility */}
      <Card>
        <CardHeader>
          <CardTitle>Section Visibility Control</CardTitle>
          <CardDescription>
            Quickly toggle any section on or off across your portfolio.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-3 sm:grid-cols-2">
          {sections.map((sec) => (
            <div
              key={sec.key}
              className="flex items-center justify-between gap-4 rounded-xl border border-border bg-background/60 p-4"
            >
              <div>
                <p className="text-sm font-semibold">{sec.title}</p>
                <p className="text-xs text-muted-foreground">{sec.desc}</p>
              </div>
              <Switch
                checked={draft[sec.key]}
                onCheckedChange={(checked) =>
                  setDraft((p) => ({ ...p, [sec.key]: checked }))
                }
              />
            </div>
          ))}
        </CardContent>
      </Card>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-card px-5 py-3.5">
        <p className="text-sm text-muted-foreground">
          {dirty ? "You have unsaved appearance changes." : "Appearance settings saved."}
        </p>
        <div className="flex items-center gap-2">
          {dirty && (
            <Button
              type="button"
              variant="ghost"
              onClick={() => setDraft(saved)}
            >
              <RotateCcw className="h-4 w-4" />
              Reset
            </Button>
          )}
          <Button type="submit" disabled={!dirty || save.isPending}>
            <Save className="h-4 w-4" />
            {save.isPending ? "Saving..." : "Save Changes"}
          </Button>
        </div>
      </div>
    </form>
  );
}
