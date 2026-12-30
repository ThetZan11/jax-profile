"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  ArrowDown,
  ArrowUp,
  Plus,
  QrCode,
  RotateCcw,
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import {
  createSocial,
  deleteSocial,
  generateQrImage,
  reorderSocials,
  updateSiteContent,
  updateSocial,
} from "@/lib/api";
import { SOCIAL_PLATFORM_OPTIONS, SocialIcon } from "@/lib/icons";
import type { SiteContent, SocialLink } from "@/lib/types";

type ContactDraft = {
  showContact: boolean;
  contactEyebrow: string;
  contactHeading: string;
  contactIntro: string;
  email: string;
  instagram: string;
  phoneDisplay: string;
  showQrCard: boolean;
  qrCaption: string;
  footerText: string;
};

function pickDraft(c: SiteContent): ContactDraft {
  return {
    showContact: c.showContact,
    contactEyebrow: c.contactEyebrow,
    contactHeading: c.contactHeading,
    contactIntro: c.contactIntro,
    email: c.email,
    instagram: c.instagram,
    phoneDisplay: c.phoneDisplay,
    showQrCard: c.showQrCard,
    qrCaption: c.qrCaption,
    footerText: c.footerText,
  };
}

function SocialRow({
  social,
  index,
  total,
  busy,
  onSave,
  onDelete,
  onMove,
}: {
  social: SocialLink;
  index: number;
  total: number;
  busy: boolean;
  onSave: (patch: Partial<SocialLink>) => Promise<void>;
  onDelete: () => Promise<void>;
  onMove: (dir: -1 | 1) => void;
}) {
  const [label, setLabel] = useState(social.label);
  const [url, setUrl] = useState(social.url);
  const [confirming, setConfirming] = useState(false);

  useEffect(() => {
    setLabel(social.label);
    setUrl(social.url);
  }, [social.label, social.url]);

  const dirty = label !== social.label || url !== social.url;

  return (
    <Card className={!social.visible ? "opacity-70" : undefined}>
      <CardContent className="flex flex-col gap-4 p-4 sm:flex-row sm:items-start">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
          <SocialIcon platform={social.platform} className="h-5 w-5" />
        </div>

        <div className="min-w-0 flex-1 space-y-3">
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="space-y-1.5">
              <Label>Platform</Label>
              <Select
                value={social.platform}
                onValueChange={(platform) => {
                  const opt = SOCIAL_PLATFORM_OPTIONS.find(
                    (o) => o.value === platform,
                  );
                  void onSave({
                    platform,
                    label: opt ? opt.label : social.label,
                  });
                }}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {SOCIAL_PLATFORM_OPTIONS.map((opt) => (
                    <SelectItem key={opt.value} value={opt.value}>
                      <span className="flex items-center gap-2">
                        <SocialIcon platform={opt.value} className="h-4 w-4" />
                        {opt.label}
                      </span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label>Label</Label>
              <Input
                value={label}
                maxLength={100}
                onChange={(e) => setLabel(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label>Profile URL</Label>
              <Input
                type="url"
                value={url}
                maxLength={500}
                placeholder="https://..."
                onChange={(e) => setUrl(e.target.value)}
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              size="sm"
              disabled={!dirty || busy}
              onClick={() => {
                if (!label.trim() || !/^https?:\/\/\S+$/i.test(url.trim())) {
                  toast.error("Enter a label and valid http(s):// URL");
                  return;
                }
                void onSave({ label: label.trim(), url: url.trim() });
              }}
            >
              <Save className="h-3.5 w-3.5" />
              Save
            </Button>

            <div className="flex items-center gap-2 rounded-lg border border-border px-2.5 py-1 text-xs">
              <Switch
                checked={social.visible}
                disabled={busy}
                onCheckedChange={(visible) => void onSave({ visible })}
              />
              <span className="font-medium">
                {social.visible ? "Visible" : "Hidden"}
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

export function ContactSocialsSection({
  content,
  socials,
}: {
  content: SiteContent;
  socials: SocialLink[];
}) {
  const queryClient = useQueryClient();
  const [draft, setDraft] = useState<ContactDraft>(() => pickDraft(content));
  const [busySocial, setBusySocial] = useState(false);

  useEffect(() => {
    setDraft(pickDraft(content));
  }, [content]);

  const saved = pickDraft(content);
  const dirty = (Object.keys(draft) as (keyof ContactDraft)[]).some(
    (k) => draft[k] !== saved[k],
  );

  const refresh = async () => {
    await queryClient.invalidateQueries({ queryKey: ["admin-portfolio"] });
    await queryClient.invalidateQueries({ queryKey: ["public-portfolio"] });
  };

  const saveContact = useMutation({
    mutationFn: () => updateSiteContent(draft),
    onSuccess: async () => {
      await refresh();
      toast.success("Contact & footer settings saved");
    },
    onError: (err) =>
      toast.error(err instanceof Error ? err.message : "Could not save"),
  });

  const genQr = useMutation({
    mutationFn: async () => {
      const digits = draft.phoneDisplay.replace(/[^+\d]/g, "");
      if (!digits) {
        throw new Error("Enter a phone number first");
      }
      const res = await generateQrImage(`tel:${digits}`);
      await updateSiteContent({ qrImagePath: res.path });
      return res;
    },
    onSuccess: async () => {
      await refresh();
      toast.success("New scannable QR code generated from phone number");
    },
    onError: (err) =>
      toast.error(err instanceof Error ? err.message : "Could not generate QR"),
  });

  const runSocial = async (fn: () => Promise<unknown>, okMsg?: string) => {
    setBusySocial(true);
    try {
      await fn();
      await refresh();
      if (okMsg) toast.success(okMsg);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Action failed");
    } finally {
      setBusySocial(false);
    }
  };

  const moveSocial = (index: number, dir: -1 | 1) => {
    const next = [...socials];
    const target = index + dir;
    if (!next[target]) return;
    [next[index], next[target]] = [next[target], next[index]];
    void runSocial(() => reorderSocials(next.map((s) => s.id)));
  };

  return (
    <div className="space-y-8">
      <form
        className="space-y-6"
        onSubmit={(e) => {
          e.preventDefault();
          saveContact.mutate();
        }}
      >
        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-4">
            <div>
              <CardTitle>Contact Details & Section</CardTitle>
              <CardDescription>
                Used by the hero Email button, Contact card, and call links.
              </CardDescription>
            </div>
            <div className="flex items-center gap-2">
              <Label htmlFor="show-contact-switch" className="text-xs">
                Show section
              </Label>
              <Switch
                id="show-contact-switch"
                checked={draft.showContact}
                onCheckedChange={(v) =>
                  setDraft((p) => ({ ...p, showContact: v }))
                }
              />
            </div>
          </CardHeader>

          <CardContent className="grid gap-5 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="contact-eyebrow">Section Eyebrow</Label>
              <Input
                id="contact-eyebrow"
                value={draft.contactEyebrow}
                onChange={(e) =>
                  setDraft((p) => ({ ...p, contactEyebrow: e.target.value }))
                }
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="contact-heading">Section Heading</Label>
              <Input
                id="contact-heading"
                value={draft.contactHeading}
                onChange={(e) =>
                  setDraft((p) => ({ ...p, contactHeading: e.target.value }))
                }
              />
            </div>

            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="contact-intro">Intro Line</Label>
              <Textarea
                id="contact-intro"
                rows={2}
                className="min-h-[72px]"
                value={draft.contactIntro}
                onChange={(e) =>
                  setDraft((p) => ({ ...p, contactIntro: e.target.value }))
                }
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="contact-email">Email Address</Label>
              <Input
                id="contact-email"
                type="email"
                value={draft.email}
                onChange={(e) =>
                  setDraft((p) => ({ ...p, email: e.target.value }))
                }
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="contact-ig">Instagram Username</Label>
              <Input
                id="contact-ig"
                value={draft.instagram}
                onChange={(e) =>
                  setDraft((p) => ({
                    ...p,
                    instagram: e.target.value.replace(/^@+/, ""),
                  }))
                }
                placeholder="without @"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="contact-phone">Phone Number</Label>
              <Input
                id="contact-phone"
                value={draft.phoneDisplay}
                onChange={(e) =>
                  setDraft((p) => ({ ...p, phoneDisplay: e.target.value }))
                }
                placeholder="+95 996 737 4114"
              />
              <p className="text-xs text-muted-foreground">
                Shown as typed; tap-to-call automatically strips spaces.
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="footer-text">Footer Copyright / Line</Label>
              <Input
                id="footer-text"
                value={draft.footerText}
                onChange={(e) =>
                  setDraft((p) => ({ ...p, footerText: e.target.value }))
                }
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-4">
            <div>
              <CardTitle>Scan-to-Call QR Card</CardTitle>
              <CardDescription>
                Upload a custom QR image or auto-generate one directly from your
                phone number.
              </CardDescription>
            </div>
            <div className="flex items-center gap-2">
              <Label htmlFor="show-qr-switch" className="text-xs">
                Show QR card
              </Label>
              <Switch
                id="show-qr-switch"
                checked={draft.showQrCard}
                onCheckedChange={(v) =>
                  setDraft((p) => ({ ...p, showQrCard: v }))
                }
              />
            </div>
          </CardHeader>

          <CardContent className="flex flex-wrap items-center gap-6">
            <ImageUploader
              path={content.qrImagePath}
              prefix="qr"
              label="Change QR code image"
              className="h-40 w-40 rounded-2xl bg-white"
              imageClassName="object-contain p-2"
              max={800}
              allowRemove
              onChange={async (qrImagePath) => {
                await updateSiteContent({ qrImagePath });
                await refresh();
              }}
            />
            <div className="min-w-[220px] flex-1 space-y-4">
              <div className="space-y-2">
                <Label htmlFor="qr-caption">QR Caption Text</Label>
                <Input
                  id="qr-caption"
                  value={draft.qrCaption}
                  onChange={(e) =>
                    setDraft((p) => ({ ...p, qrCaption: e.target.value }))
                  }
                  placeholder="Scan to call Zayyar"
                />
              </div>

              <Button
                type="button"
                variant="outline"
                disabled={genQr.isPending}
                onClick={() => genQr.mutate()}
              >
                <QrCode className="h-4 w-4" />
                {genQr.isPending
                  ? "Generating..."
                  : "Auto-Generate QR from Phone"}
              </Button>
            </div>
          </CardContent>
        </Card>

        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-card px-5 py-3.5">
          <p className="text-sm text-muted-foreground">
            {dirty
              ? "You have unsaved contact/footer changes."
              : "Contact & footer settings saved."}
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
            <Button type="submit" disabled={!dirty || saveContact.isPending}>
              <Save className="h-4 w-4" />
              {saveContact.isPending ? "Saving..." : "Save Changes"}
            </Button>
          </div>
        </div>
      </form>

      {/* Social Links Manager */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <h3 className="text-base font-bold">Footer Social Links</h3>
            <Badge variant="secondary">{socials.length}</Badge>
          </div>
          <Button
            type="button"
            disabled={busySocial}
            onClick={() =>
              void runSocial(
                () =>
                  createSocial({
                    platform: "youtube",
                    label: "YouTube",
                    url: "https://youtube.com",
                  }),
                "Social link added",
              )
            }
          >
            <Plus className="h-4 w-4" />
            Add Social Link
          </Button>
        </div>

        {socials.length === 0 ? (
          <Card>
            <CardContent className="p-8 text-center text-sm text-muted-foreground">
              No social links configured yet.
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {socials.map((social, idx) => (
              <SocialRow
                key={social.id}
                social={social}
                index={idx}
                total={socials.length}
                busy={busySocial}
                onSave={(patch) =>
                  runSocial(() => updateSocial(social.id, patch), "Social saved")
                }
                onDelete={() =>
                  runSocial(() => deleteSocial(social.id), "Social link removed")
                }
                onMove={(dir) => moveSocial(idx, dir)}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
