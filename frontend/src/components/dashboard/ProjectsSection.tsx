"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  ArrowDown,
  ArrowUp,
  ExternalLink,
  MousePointerClick,
  Plus,
  Save,
  Trash2,
} from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { ImageUploader } from "@/components/dashboard/ImageUploader";
import { Badge } from "@/components/ui/badge";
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
import {
  createProject,
  deleteAdminMedia,
  deleteProject,
  reorderProjects,
  updateProject,
  updateSiteContent,
} from "@/lib/api";
import type { Project, SiteContent } from "@/lib/types";

function ProjectRow({
  project,
  index,
  total,
  busy,
  onSave,
  onDelete,
  onMove,
}: {
  project: Project;
  index: number;
  total: number;
  busy: boolean;
  onSave: (patch: Partial<Project>) => Promise<void>;
  onDelete: () => Promise<void>;
  onMove: (dir: -1 | 1) => void;
}) {
  const [title, setTitle] = useState(project.title);
  const [category, setCategory] = useState(project.category);
  const [description, setDescription] = useState(project.description);
  const [link, setLink] = useState(project.link);
  const [confirming, setConfirming] = useState(false);

  useEffect(() => {
    setTitle(project.title);
    setCategory(project.category);
    setDescription(project.description);
    setLink(project.link);
  }, [project]);

  const dirty =
    title !== project.title ||
    category !== project.category ||
    description !== project.description ||
    link !== project.link;

  const saveFields = () => {
    const cleanTitle = title.trim();
    const cleanLink = link.trim();
    if (!cleanTitle) {
      toast.error("Please enter a project title");
      return;
    }
    if (cleanLink && !/^https?:\/\/\S+$/i.test(cleanLink)) {
      toast.error("Link must start with http:// or https://");
      return;
    }
    void onSave({
      title: cleanTitle,
      category: category.trim(),
      description: description.trim(),
      link: cleanLink,
    });
  };

  return (
    <Card className={!project.visible ? "opacity-70" : undefined}>
      <CardContent className="flex flex-col gap-5 p-4 lg:flex-row lg:items-start">
        <div className="space-y-2">
          <ImageUploader
            path={project.imagePath}
            prefix="project"
            label={`Thumbnail for ${project.title}`}
            className="aspect-video w-full rounded-xl lg:w-56"
            imageClassName="object-cover"
            max={1280}
            allowRemove
            onChange={(imagePath) => onSave({ imagePath })}
          />
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1">
              <MousePointerClick className="h-3.5 w-3.5 text-primary" />
              {project.clicks ?? 0} clicks
            </span>
            {project.link && (
              <a
                href={project.link}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-medium text-primary hover:underline"
              >
                Open link
                <ExternalLink className="h-3 w-3" />
              </a>
            )}
          </div>
        </div>

        <div className="min-w-0 flex-1 space-y-3">
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor={`proj-title-${project.id}`}>Project Title</Label>
              <Input
                id={`proj-title-${project.id}`}
                value={title}
                maxLength={180}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor={`proj-cat-${project.id}`}>
                Category Tag (optional)
              </Label>
              <Input
                id={`proj-cat-${project.id}`}
                value={category}
                maxLength={80}
                placeholder="e.g. Short-Form Video, Motion Design"
                onChange={(e) => setCategory(e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor={`proj-link-${project.id}`}>
              Project URL (opens in new tab)
            </Label>
            <Input
              id={`proj-link-${project.id}`}
              type="url"
              value={link}
              maxLength={500}
              placeholder="https://..."
              onChange={(e) => setLink(e.target.value)}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor={`proj-desc-${project.id}`}>
              Short Summary (optional)
            </Label>
            <Textarea
              id={`proj-desc-${project.id}`}
              rows={2}
              value={description}
              maxLength={2000}
              className="min-h-[68px]"
              placeholder="A brief summary shown on the project card..."
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-1">
            <Button
              type="button"
              size="sm"
              disabled={!dirty || busy}
              onClick={saveFields}
            >
              <Save className="h-3.5 w-3.5" />
              Save
            </Button>

            <div className="flex items-center gap-2 rounded-lg border border-border px-2.5 py-1 text-xs">
              <Switch
                checked={project.visible}
                disabled={busy}
                onCheckedChange={(visible) => void onSave({ visible })}
              />
              <span className="font-medium">
                {project.visible ? "Published" : "Hidden"}
              </span>
            </div>

            <Button
              type="button"
              size="icon"
              variant="outline"
              aria-label="Move up"
              disabled={busy || index === 0}
              onClick={() => onMove(-1)}
            >
              <ArrowUp className="h-4 w-4" />
            </Button>
            <Button
              type="button"
              size="icon"
              variant="outline"
              aria-label="Move down"
              disabled={busy || index === total - 1}
              onClick={() => onMove(1)}
            >
              <ArrowDown className="h-4 w-4" />
            </Button>

            <div className="ml-auto flex items-center gap-2">
              {confirming ? (
                <>
                  <Button
                    type="button"
                    size="sm"
                    variant="destructive"
                    disabled={busy}
                    onClick={() => void onDelete()}
                  >
                    Yes, delete
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    onClick={() => setConfirming(false)}
                  >
                    Cancel
                  </Button>
                </>
              ) : (
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  onClick={() => setConfirming(true)}
                >
                  <Trash2 className="h-4 w-4" />
                  Remove
                </Button>
              )}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export function ProjectsSection({
  content,
  projects,
}: {
  content: SiteContent;
  projects: Project[];
}) {
  const queryClient = useQueryClient();
  const [busy, setBusy] = useState(false);
  const [headerDraft, setHeaderDraft] = useState({
    showProjects: content.showProjects,
    projectsEyebrow: content.projectsEyebrow,
    projectsHeading: content.projectsHeading,
    projectLinkLabel: content.projectLinkLabel,
  });

  useEffect(() => {
    setHeaderDraft({
      showProjects: content.showProjects,
      projectsEyebrow: content.projectsEyebrow,
      projectsHeading: content.projectsHeading,
      projectLinkLabel: content.projectLinkLabel,
    });
  }, [content]);

  const headerDirty =
    headerDraft.showProjects !== content.showProjects ||
    headerDraft.projectsEyebrow !== content.projectsEyebrow ||
    headerDraft.projectsHeading !== content.projectsHeading ||
    headerDraft.projectLinkLabel !== content.projectLinkLabel;

  const refresh = async () => {
    await queryClient.invalidateQueries({ queryKey: ["admin-portfolio"] });
    await queryClient.invalidateQueries({ queryKey: ["public-portfolio"] });
    await queryClient.invalidateQueries({ queryKey: ["admin-stats"] });
  };

  const saveHeader = useMutation({
    mutationFn: () => updateSiteContent(headerDraft),
    onSuccess: async () => {
      await refresh();
      toast.success("Projects section settings saved");
    },
    onError: () => toast.error("Could not save settings"),
  });

  const run = async (fn: () => Promise<unknown>, okMsg?: string) => {
    setBusy(true);
    try {
      await fn();
      await refresh();
      if (okMsg) toast.success(okMsg);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Action failed");
    } finally {
      setBusy(false);
    }
  };

  const move = (index: number, dir: -1 | 1) => {
    const next = [...projects];
    const target = index + dir;
    if (!next[target]) return;
    [next[index], next[target]] = [next[target], next[index]];
    void run(() => reorderProjects(next.map((p) => p.id)));
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-3">
          <div>
            <CardTitle>Projects Section Header</CardTitle>
            <CardDescription>
              Customize section titles, card link copy, and visibility.
            </CardDescription>
          </div>
          <div className="flex items-center gap-2">
            <Label htmlFor="show-projects-switch" className="text-xs">
              Show section
            </Label>
            <Switch
              id="show-projects-switch"
              checked={headerDraft.showProjects}
              onCheckedChange={(v) =>
                setHeaderDraft((p) => ({ ...p, showProjects: v }))
              }
            />
          </div>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-3">
          <div className="space-y-1.5">
            <Label htmlFor="proj-eyebrow">Section Eyebrow</Label>
            <Input
              id="proj-eyebrow"
              value={headerDraft.projectsEyebrow}
              onChange={(e) =>
                setHeaderDraft((p) => ({
                  ...p,
                  projectsEyebrow: e.target.value,
                }))
              }
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="proj-heading">Section Heading</Label>
            <Input
              id="proj-heading"
              value={headerDraft.projectsHeading}
              onChange={(e) =>
                setHeaderDraft((p) => ({
                  ...p,
                  projectsHeading: e.target.value,
                }))
              }
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="proj-cta">Card Link Label</Label>
            <Input
              id="proj-cta"
              value={headerDraft.projectLinkLabel}
              onChange={(e) =>
                setHeaderDraft((p) => ({
                  ...p,
                  projectLinkLabel: e.target.value,
                }))
              }
            />
          </div>
          {headerDirty && (
            <div className="sm:col-span-3">
              <Button
                type="button"
                size="sm"
                disabled={saveHeader.isPending}
                onClick={() => saveHeader.mutate()}
              >
                <Save className="h-3.5 w-3.5" />
                Save Section Header
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <h3 className="text-base font-bold">Project Showcase Slider</h3>
          <Badge variant="secondary">{projects.length}</Badge>
        </div>
        <Button
          type="button"
          disabled={busy}
          onClick={() =>
            void run(
              () =>
                createProject({
                  title: "New Project",
                  category: "Featured",
                  description: "",
                }),
              "New project added at the bottom",
            )
          }
        >
          <Plus className="h-4 w-4" />
          Add Project
        </Button>
      </div>

      {projects.length === 0 ? (
        <Card>
          <CardContent className="p-8 text-center text-sm text-muted-foreground">
            No projects yet. Click &ldquo;Add Project&rdquo; to publish your
            work.
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {projects.map((project, idx) => (
            <ProjectRow
              key={project.id}
              project={project}
              index={idx}
              total={projects.length}
              busy={busy}
              onSave={(patch) =>
                run(() => updateProject(project.id, patch), "Project saved")
              }
              onDelete={() =>
                run(async () => {
                  await deleteProject(project.id);
                  if (project.imagePath) {
                    void deleteAdminMedia(project.imagePath).catch(
                      () => undefined,
                    );
                  }
                }, "Project removed")
              }
              onMove={(dir) => move(idx, dir)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
