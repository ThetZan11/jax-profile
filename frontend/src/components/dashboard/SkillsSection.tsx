"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ArrowDown, ArrowUp, Plus, Save, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import {
  createSkill,
  deleteSkill,
  reorderSkills,
  updateSiteContent,
  updateSkill,
} from "@/lib/api";
import { SKILL_ICONS, skillIcon } from "@/lib/icons";
import type { SiteContent, Skill } from "@/lib/types";

function SkillRow({
  skill,
  index,
  total,
  busy,
  onSave,
  onDelete,
  onMove,
}: {
  skill: Skill;
  index: number;
  total: number;
  busy: boolean;
  onSave: (patch: Partial<Skill>) => Promise<void>;
  onDelete: () => Promise<void>;
  onMove: (dir: -1 | 1) => void;
}) {
  const [name, setName] = useState(skill.name);
  const [description, setDescription] = useState(skill.description);
  const [confirming, setConfirming] = useState(false);

  useEffect(() => {
    setName(skill.name);
    setDescription(skill.description);
  }, [skill.name, skill.description]);

  const dirty = name !== skill.name || description !== skill.description;
  const Icon = skillIcon(skill.icon);

  return (
    <Card className={!skill.visible ? "opacity-70" : undefined}>
      <CardContent className="flex flex-col gap-4 p-4 sm:flex-row sm:items-start">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <Icon className="h-6 w-6" />
        </div>

        <div className="min-w-0 flex-1 space-y-3">
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor={`skill-name-${skill.id}`}>Skill Name</Label>
              <Input
                id={`skill-name-${skill.id}`}
                value={name}
                maxLength={120}
                onChange={(e) => setName(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor={`skill-icon-${skill.id}`}>Icon</Label>
              <Select
                value={SKILL_ICONS[skill.icon] ? skill.icon : "sparkles"}
                onValueChange={(icon) => void onSave({ icon })}
              >
                <SelectTrigger id={`skill-icon-${skill.id}`}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(SKILL_ICONS).map(([key, entry]) => (
                    <SelectItem key={key} value={key}>
                      <span className="flex items-center gap-2">
                        <entry.icon className="h-4 w-4" />
                        {entry.label}
                      </span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor={`skill-desc-${skill.id}`}>
              Short Subtitle (optional)
            </Label>
            <Input
              id={`skill-desc-${skill.id}`}
              value={description}
              maxLength={300}
              placeholder="Brief highlight shown under the skill title..."
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-1">
            <Button
              type="button"
              size="sm"
              disabled={!dirty || busy}
              onClick={() => {
                if (!name.trim()) {
                  toast.error("Please enter a skill name");
                  return;
                }
                void onSave({
                  name: name.trim(),
                  description: description.trim(),
                });
              }}
            >
              <Save className="h-3.5 w-3.5" />
              Save
            </Button>

            <div className="flex items-center gap-2 rounded-lg border border-border px-2.5 py-1 text-xs">
              <Switch
                checked={skill.visible}
                disabled={busy}
                onCheckedChange={(visible) => void onSave({ visible })}
              />
              <span className="font-medium">
                {skill.visible ? "Visible" : "Hidden"}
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

export function SkillsSection({
  content,
  skills,
}: {
  content: SiteContent;
  skills: Skill[];
}) {
  const queryClient = useQueryClient();
  const [busy, setBusy] = useState(false);
  const [headerDraft, setHeaderDraft] = useState({
    showSkills: content.showSkills,
    skillsEyebrow: content.skillsEyebrow,
    skillsHeading: content.skillsHeading,
  });

  useEffect(() => {
    setHeaderDraft({
      showSkills: content.showSkills,
      skillsEyebrow: content.skillsEyebrow,
      skillsHeading: content.skillsHeading,
    });
  }, [content]);

  const headerDirty =
    headerDraft.showSkills !== content.showSkills ||
    headerDraft.skillsEyebrow !== content.skillsEyebrow ||
    headerDraft.skillsHeading !== content.skillsHeading;

  const refresh = async () => {
    await queryClient.invalidateQueries({ queryKey: ["admin-portfolio"] });
    await queryClient.invalidateQueries({ queryKey: ["public-portfolio"] });
    await queryClient.invalidateQueries({ queryKey: ["admin-stats"] });
  };

  const saveHeader = useMutation({
    mutationFn: () => updateSiteContent(headerDraft),
    onSuccess: async () => {
      await refresh();
      toast.success("Skills section header saved");
    },
    onError: () => toast.error("Could not save section header"),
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
    const next = [...skills];
    const target = index + dir;
    if (!next[target]) return;
    [next[index], next[target]] = [next[target], next[index]];
    void run(() => reorderSkills(next.map((s) => s.id)));
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-3">
          <div>
            <CardTitle>Skills Section Header</CardTitle>
            <CardDescription>
              Edit the section eyebrow, heading, and visibility on your site.
            </CardDescription>
          </div>
          <div className="flex items-center gap-2">
            <Label htmlFor="show-skills-switch" className="text-xs">
              Show section
            </Label>
            <Switch
              id="show-skills-switch"
              checked={headerDraft.showSkills}
              onCheckedChange={(v) =>
                setHeaderDraft((p) => ({ ...p, showSkills: v }))
              }
            />
          </div>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="skills-eyebrow">Section Eyebrow</Label>
            <Input
              id="skills-eyebrow"
              value={headerDraft.skillsEyebrow}
              onChange={(e) =>
                setHeaderDraft((p) => ({ ...p, skillsEyebrow: e.target.value }))
              }
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="skills-heading">Section Heading</Label>
            <Input
              id="skills-heading"
              value={headerDraft.skillsHeading}
              onChange={(e) =>
                setHeaderDraft((p) => ({ ...p, skillsHeading: e.target.value }))
              }
            />
          </div>
          {headerDirty && (
            <div className="sm:col-span-2">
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
          <h3 className="text-base font-bold">Skill Cards</h3>
          <Badge variant="secondary">{skills.length}</Badge>
        </div>
        <Button
          type="button"
          disabled={busy}
          onClick={() =>
            void run(
              () => createSkill({ name: "New Skill", icon: "sparkles" }),
              "New skill added",
            )
          }
        >
          <Plus className="h-4 w-4" />
          Add Skill
        </Button>
      </div>

      {skills.length === 0 ? (
        <Card>
          <CardContent className="p-8 text-center text-sm text-muted-foreground">
            No skills added yet. Click &ldquo;Add Skill&rdquo; to create your
            first card.
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {skills.map((skill, idx) => (
            <SkillRow
              key={skill.id}
              skill={skill}
              index={idx}
              total={skills.length}
              busy={busy}
              onSave={(patch) => run(() => updateSkill(skill.id, patch), "Skill saved")}
              onDelete={() => run(() => deleteSkill(skill.id), "Skill removed")}
              onMove={(dir) => move(idx, dir)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
