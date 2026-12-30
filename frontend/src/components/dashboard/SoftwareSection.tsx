"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ArrowDown, ArrowUp, Plus, Save, Trash2 } from "lucide-react";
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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  createSoftware,
  deleteAdminMedia,
  deleteSoftware,
  reorderSoftware,
  updateSiteContent,
  updateSoftware,
} from "@/lib/api";
import type { SiteContent, SoftwareTool } from "@/lib/types";

function SoftwareRow({
  tool,
  index,
  total,
  busy,
  onSave,
  onDelete,
  onMove,
}: {
  tool: SoftwareTool;
  index: number;
  total: number;
  busy: boolean;
  onSave: (patch: Partial<SoftwareTool>) => Promise<void>;
  onDelete: () => Promise<void>;
  onMove: (dir: -1 | 1) => void;
}) {
  const [name, setName] = useState(tool.name);
  const [confirming, setConfirming] = useState(false);

  useEffect(() => {
    setName(tool.name);
  }, [tool.name]);

  const dirty = name !== tool.name;

  return (
    <Card className={!tool.visible ? "opacity-70" : undefined}>
      <CardContent className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center">
        <ImageUploader
          path={tool.logoPath}
          prefix="software"
          label={`Logo for ${tool.name}`}
          className="h-24 w-24 rounded-2xl"
          imageClassName="object-contain p-2"
          max={512}
          allowRemove
          onChange={(logoPath) => onSave({ logoPath })}
        />

        <div className="min-w-0 flex-1 space-y-3">
          <div className="space-y-1.5">
            <Label htmlFor={`tool-name-${tool.id}`}>Software / Tool Name</Label>
            <Input
              id={`tool-name-${tool.id}`}
              value={name}
              maxLength={120}
              onChange={(e) => setName(e.target.value)}
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              size="sm"
              disabled={!dirty || busy}
              onClick={() => {
                if (!name.trim()) {
                  toast.error("Please enter a tool name");
                  return;
                }
                void onSave({ name: name.trim() });
              }}
            >
              <Save className="h-3.5 w-3.5" />
              Save
            </Button>

            <div className="flex items-center gap-2 rounded-lg border border-border px-2.5 py-1 text-xs">
              <Switch
                checked={tool.visible}
                disabled={busy}
                onCheckedChange={(visible) => void onSave({ visible })}
              />
              <span className="font-medium">
                {tool.visible ? "Visible" : "Hidden"}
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

export function SoftwareSection({
  content,
  software,
}: {
  content: SiteContent;
  software: SoftwareTool[];
}) {
  const queryClient = useQueryClient();
  const [busy, setBusy] = useState(false);
  const [headerDraft, setHeaderDraft] = useState({
    showSoftware: content.showSoftware,
    softwareHeading: content.softwareHeading,
  });

  useEffect(() => {
    setHeaderDraft({
      showSoftware: content.showSoftware,
      softwareHeading: content.softwareHeading,
    });
  }, [content]);

  const headerDirty =
    headerDraft.showSoftware !== content.showSoftware ||
    headerDraft.softwareHeading !== content.softwareHeading;

  const refresh = async () => {
    await queryClient.invalidateQueries({ queryKey: ["admin-portfolio"] });
    await queryClient.invalidateQueries({ queryKey: ["public-portfolio"] });
    await queryClient.invalidateQueries({ queryKey: ["admin-stats"] });
  };

  const saveHeader = useMutation({
    mutationFn: () => updateSiteContent(headerDraft),
    onSuccess: async () => {
      await refresh();
      toast.success("Software heading updated");
    },
    onError: () => toast.error("Could not save heading"),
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
    const next = [...software];
    const target = index + dir;
    if (!next[target]) return;
    [next[index], next[target]] = [next[target], next[index]];
    void run(() => reorderSoftware(next.map((t) => t.id)));
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-3">
          <div>
            <CardTitle>Software Subsection</CardTitle>
            <CardDescription>
              Displayed right beneath your creative skills.
            </CardDescription>
          </div>
          <div className="flex items-center gap-2">
            <Label htmlFor="show-software-switch" className="text-xs">
              Show subsection
            </Label>
            <Switch
              id="show-software-switch"
              checked={headerDraft.showSoftware}
              onCheckedChange={(v) =>
                setHeaderDraft((p) => ({ ...p, showSoftware: v }))
              }
            />
          </div>
        </CardHeader>
        <CardContent className="flex flex-wrap items-end gap-3">
          <div className="min-w-[220px] flex-1 space-y-1.5">
            <Label htmlFor="software-heading">Subsection Heading</Label>
            <Input
              id="software-heading"
              value={headerDraft.softwareHeading}
              onChange={(e) =>
                setHeaderDraft((p) => ({
                  ...p,
                  softwareHeading: e.target.value,
                }))
              }
            />
          </div>
          {headerDirty && (
            <Button
              type="button"
              disabled={saveHeader.isPending}
              onClick={() => saveHeader.mutate()}
            >
              <Save className="h-4 w-4" />
              Save Heading
            </Button>
          )}
        </CardContent>
      </Card>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <h3 className="text-base font-bold">Tools & Apps</h3>
          <Badge variant="secondary">{software.length}</Badge>
        </div>
        <Button
          type="button"
          disabled={busy}
          onClick={() =>
            void run(() => createSoftware({ name: "New Tool" }), "New tool added")
          }
        >
          <Plus className="h-4 w-4" />
          Add Tool
        </Button>
      </div>

      {software.length === 0 ? (
        <Card>
          <CardContent className="p-8 text-center text-sm text-muted-foreground">
            No software tools yet. Click &ldquo;Add Tool&rdquo; to add one.
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {software.map((tool, idx) => (
            <SoftwareRow
              key={tool.id}
              tool={tool}
              index={idx}
              total={software.length}
              busy={busy}
              onSave={(patch) => run(() => updateSoftware(tool.id, patch), "Tool saved")}
              onDelete={() =>
                run(async () => {
                  await deleteSoftware(tool.id);
                  if (tool.logoPath) {
                    void deleteAdminMedia(tool.logoPath).catch(() => undefined);
                  }
                }, "Tool removed")
              }
              onMove={(dir) => move(idx, dir)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
