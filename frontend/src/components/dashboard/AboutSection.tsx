"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ExternalLink, RotateCcw, Save } from "lucide-react";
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
import { Input, Textarea } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { updateSiteContent } from "@/lib/api";
import type { SiteContent } from "@/lib/types";

type AboutDraft = {
  showAbout: boolean;
  aboutEyebrow: string;
  aboutHeading: string;
  aboutText: string;
  resumeLabel: string;
  resumeUrl: string;
};

function pickDraft(c: SiteContent): AboutDraft {
  return {
    showAbout: c.showAbout,
    aboutEyebrow: c.aboutEyebrow,
    aboutHeading: c.aboutHeading,
    aboutText: c.aboutText,
    resumeLabel: c.resumeLabel,
    resumeUrl: c.resumeUrl,
  };
}

export function AboutSection({ content }: { content: SiteContent }) {
  const queryClient = useQueryClient();
  const [draft, setDraft] = useState<AboutDraft>(() => pickDraft(content));

  useEffect(() => {
    setDraft(pickDraft(content));
  }, [content]);

  const saved = pickDraft(content);
  const dirty = (Object.keys(draft) as (keyof AboutDraft)[]).some(
    (k) => draft[k] !== saved[k],
  );

  const save = useMutation({
    mutationFn: () => updateSiteContent(draft),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["admin-portfolio"] });
      await queryClient.invalidateQueries({ queryKey: ["public-portfolio"] });
      toast.success("About section updated");
    },
    onError: (err) =>
      toast.error(err instanceof Error ? err.message : "Could not save"),
  });

  return (
    <form
      className="space-y-6"
      onSubmit={(e) => {
        e.preventDefault();
        save.mutate();
      }}
    >
      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-4">
          <div>
            <CardTitle>About Section Visibility</CardTitle>
            <CardDescription>
              Show or hide the About Me card and navigation link on the public
              portfolio.
            </CardDescription>
          </div>
          <Switch
            checked={draft.showAbout}
            onCheckedChange={(checked) =>
              setDraft((p) => ({ ...p, showAbout: checked }))
            }
          />
        </CardHeader>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>About Content & Résumé</CardTitle>
          <CardDescription>
            Manage the eyebrow, section heading, biography paragraphs, and
            external résumé link.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-5 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="about-eyebrow">Section Eyebrow</Label>
            <Input
              id="about-eyebrow"
              value={draft.aboutEyebrow}
              onChange={(e) =>
                setDraft((p) => ({ ...p, aboutEyebrow: e.target.value }))
              }
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="about-heading">Section Heading</Label>
            <Input
              id="about-heading"
              value={draft.aboutHeading}
              onChange={(e) =>
                setDraft((p) => ({ ...p, aboutHeading: e.target.value }))
              }
            />
          </div>

          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="about-text">Biography Text</Label>
            <Textarea
              id="about-text"
              rows={6}
              value={draft.aboutText}
              onChange={(e) =>
                setDraft((p) => ({ ...p, aboutText: e.target.value }))
              }
              placeholder="Write about your creative journey, passions, and style..."
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="resume-label">Résumé Button Label</Label>
            <Input
              id="resume-label"
              value={draft.resumeLabel}
              onChange={(e) =>
                setDraft((p) => ({ ...p, resumeLabel: e.target.value }))
              }
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="resume-url">Résumé Link URL</Label>
            <div className="flex gap-2">
              <Input
                id="resume-url"
                type="url"
                value={draft.resumeUrl}
                onChange={(e) =>
                  setDraft((p) => ({ ...p, resumeUrl: e.target.value }))
                }
                placeholder="https://..."
              />
              {draft.resumeUrl && (
                <Button asChild type="button" size="icon" variant="outline">
                  <a
                    href={draft.resumeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    title="Open résumé link"
                  >
                    <ExternalLink className="h-4 w-4" />
                  </a>
                </Button>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-card px-5 py-3.5">
        <p className="text-sm text-muted-foreground">
          {dirty ? "You have unsaved changes." : "About section is up to date."}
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
