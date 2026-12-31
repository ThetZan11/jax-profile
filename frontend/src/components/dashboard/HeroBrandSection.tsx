"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { RotateCcw, Save } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { ImageUploader } from "@/components/dashboard/ImageUploader";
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

type HeroDraft = {
  eyebrow: string;
  greeting: string;
  displayName: string;
  taglineLine1: string;
  taglineLine2: string;
  photoCaption: string;
  showPhotoCaption: boolean;
  heroPrimaryCtaLabel: string;
  heroSecondaryCtaLabel: string;
  heroScrollLabel: string;
  seoTitle: string;
  seoDescription: string;
};

function pickDraft(c: SiteContent): HeroDraft {
  return {
    eyebrow: c.eyebrow,
    greeting: c.greeting,
    displayName: c.displayName,
    taglineLine1: c.taglineLine1,
    taglineLine2: c.taglineLine2,
    photoCaption: c.photoCaption,
    showPhotoCaption: c.showPhotoCaption ?? true,
    heroPrimaryCtaLabel: c.heroPrimaryCtaLabel,
    heroSecondaryCtaLabel: c.heroSecondaryCtaLabel,
    heroScrollLabel: c.heroScrollLabel,
    seoTitle: c.seoTitle,
    seoDescription: c.seoDescription,
  };
}

export function HeroBrandSection({ content }: { content: SiteContent }) {
  const queryClient = useQueryClient();
  const [draft, setDraft] = useState<HeroDraft>(() => pickDraft(content));

  useEffect(() => {
    setDraft(pickDraft(content));
  }, [content]);

  const saved = pickDraft(content);
  const dirty = (Object.keys(draft) as (keyof HeroDraft)[]).some(
    (k) => draft[k] !== saved[k],
  );

  const refresh = async () => {
    await queryClient.invalidateQueries({ queryKey: ["admin-portfolio"] });
    await queryClient.invalidateQueries({ queryKey: ["public-portfolio"] });
  };

  const save = useMutation({
    mutationFn: () => updateSiteContent(draft),
    onSuccess: async () => {
      await refresh();
      toast.success("Hero & brand content updated");
    },
    onError: (err) =>
      toast.error(err instanceof Error ? err.message : "Could not save"),
  });

  const savePhoto = async (newPath: string) => {
    await updateSiteContent({ profilePhotoPath: newPath });
    await refresh();
  };

  return (
    <form
      className="space-y-6"
      onSubmit={(e) => {
        e.preventDefault();
        save.mutate();
      }}
    >
      <Card>
        <CardHeader>
          <CardTitle>Profile Portrait</CardTitle>
          <CardDescription>
            Displayed inside the floating morphing hero frame. Changes publish
            immediately.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap items-center gap-6">
          <ImageUploader
            path={content.profilePhotoPath}
            prefix="profile"
            label="Change profile photo"
            className="h-44 w-40 rounded-3xl"
            imageClassName="object-cover object-top"
            max={1400}
            allowRemove
            onChange={savePhoto}
          />
          <div className="max-w-sm space-y-2 text-sm text-muted-foreground">
            <p className="font-semibold text-foreground">Tips for best look</p>
            <p>
              Use a portrait or square studio photo. Images are automatically
              resized and optimized to WebP on upload.
            </p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Hero Headline & Intro</CardTitle>
          <CardDescription>
            The very first section visitors see when opening your portfolio.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-5 sm:grid-cols-2">
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="hero-eyebrow">Eyebrow / Role Line</Label>
            <Input
              id="hero-eyebrow"
              value={draft.eyebrow}
              onChange={(e) =>
                setDraft((p) => ({ ...p, eyebrow: e.target.value }))
              }
              placeholder="Content Creator · Video Editor · Designer"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="hero-greeting">Greeting Prefix</Label>
            <Input
              id="hero-greeting"
              value={draft.greeting}
              onChange={(e) =>
                setDraft((p) => ({ ...p, greeting: e.target.value }))
              }
              placeholder="Hi, I’m"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="hero-displayName">Display Name</Label>
            <Input
              id="hero-displayName"
              value={draft.displayName}
              onChange={(e) =>
                setDraft((p) => ({ ...p, displayName: e.target.value }))
              }
              placeholder="Zayyar"
            />
            <p className="text-xs text-muted-foreground">
              Shown in the top navbar and hero heading.
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="hero-tagline1">Tagline — Line 1</Label>
            <Input
              id="hero-tagline1"
              value={draft.taglineLine1}
              onChange={(e) =>
                setDraft((p) => ({ ...p, taglineLine1: e.target.value }))
              }
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="hero-tagline2">Tagline — Line 2</Label>
            <Input
              id="hero-tagline2"
              value={draft.taglineLine2}
              onChange={(e) =>
                setDraft((p) => ({ ...p, taglineLine2: e.target.value }))
              }
            />
          </div>

          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="hero-caption">Floating Photo Caption Badge</Label>
            <div className="flex flex-wrap items-center gap-3 sm:flex-nowrap">
              <Input
                id="hero-caption"
                value={draft.photoCaption}
                disabled={!draft.showPhotoCaption}
                onChange={(e) =>
                  setDraft((p) => ({ ...p, photoCaption: e.target.value }))
                }
                placeholder="A creative mind. A storyteller at heart."
                className="flex-1"
              />
              <div className="flex h-10 shrink-0 items-center gap-2 rounded-lg border border-border bg-background px-3">
                <Switch
                  id="show-photo-caption"
                  checked={draft.showPhotoCaption}
                  onCheckedChange={(checked) =>
                    setDraft((p) => ({ ...p, showPhotoCaption: checked }))
                  }
                  aria-label="Toggle floating photo caption badge visibility"
                />
                <Label
                  htmlFor="show-photo-caption"
                  className="cursor-pointer text-xs font-medium"
                >
                  {draft.showPhotoCaption ? "Visible" : "Hidden"}
                </Label>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Hero Buttons & Scroll Cue</CardTitle>
          <CardDescription>
            Customize every button label in the hero section.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-5 sm:grid-cols-3">
          <div className="space-y-2">
            <Label htmlFor="hero-cta1">Primary CTA (Email)</Label>
            <Input
              id="hero-cta1"
              value={draft.heroPrimaryCtaLabel}
              onChange={(e) =>
                setDraft((p) => ({ ...p, heroPrimaryCtaLabel: e.target.value }))
              }
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="hero-cta2">Secondary CTA (Message)</Label>
            <Input
              id="hero-cta2"
              value={draft.heroSecondaryCtaLabel}
              onChange={(e) =>
                setDraft((p) => ({
                  ...p,
                  heroSecondaryCtaLabel: e.target.value,
                }))
              }
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="hero-scroll">Scroll Down Link</Label>
            <Input
              id="hero-scroll"
              value={draft.heroScrollLabel}
              onChange={(e) =>
                setDraft((p) => ({ ...p, heroScrollLabel: e.target.value }))
              }
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>SEO & Browser Tab Metadata</CardTitle>
          <CardDescription>
            Controls the page title and search preview description.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="seo-title">Browser / SEO Title</Label>
            <Input
              id="seo-title"
              value={draft.seoTitle}
              onChange={(e) =>
                setDraft((p) => ({ ...p, seoTitle: e.target.value }))
              }
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="seo-desc">Meta Description</Label>
            <Textarea
              id="seo-desc"
              rows={3}
              value={draft.seoDescription}
              onChange={(e) =>
                setDraft((p) => ({ ...p, seoDescription: e.target.value }))
              }
            />
          </div>
        </CardContent>
      </Card>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-card px-5 py-3.5">
        <p className="text-sm text-muted-foreground">
          {dirty ? "You have unsaved changes." : "All Hero & Brand settings are saved."}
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
