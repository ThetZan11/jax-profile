"use client";

import { ImagePlus, Loader2, Trash2 } from "lucide-react";
import { useId, useState } from "react";
import { toast } from "sonner";
import { deleteAdminMedia, mediaUrl, uploadAdminImage } from "@/lib/api";
import { cn } from "@/lib/utils";

type Props = {
  path: string;
  prefix: string;
  label: string;
  onChange: (newPath: string) => Promise<void>;
  className?: string;
  imageClassName?: string;
  max?: number;
  allowRemove?: boolean;
};

/**
 * Resizes and compresses raster images client-side into WebP so uploads stay well
 * below Vercel Serverless Functions' 4.5 MB request body limit and upload quickly.
 */
async function compressImageForUpload(file: File, maxDim: number): Promise<File> {
  if (file.type === "image/svg+xml" || file.type === "image/gif") {
    return file;
  }
  if (typeof createImageBitmap === "undefined") {
    return file;
  }

  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, maxDim / Math.max(bitmap.width, bitmap.height));
    const width = Math.max(1, Math.round(bitmap.width * scale));
    const height = Math.max(1, Math.round(bitmap.height * scale));

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      bitmap.close();
      return file;
    }

    ctx.drawImage(bitmap, 0, 0, width, height);
    bitmap.close();

    let quality = 0.86;
    let blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, "image/webp", quality),
    );

    // Step down quality if still close to Vercel's 4.5 MB payload cap
    while (blob && blob.size > 3.5 * 1024 * 1024 && quality > 0.5) {
      quality -= 0.12;
      blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, "image/webp", quality),
      );
    }

    if (!blob) return file;
    const baseName = file.name.replace(/\.[^.]+$/, "") || "image";
    return new File([blob], `${baseName}.webp`, { type: "image/webp" });
  } catch {
    return file;
  }
}

export function ImageUploader({
  path,
  prefix,
  label,
  onChange,
  className = "h-28 w-28 rounded-2xl",
  imageClassName = "object-cover",
  max = 1600,
  allowRemove = false,
}: Props) {
  const id = useId();
  const [busy, setBusy] = useState(false);

  const handleFile = async (file: File) => {
    setBusy(true);
    try {
      const prepared = await compressImageForUpload(file, max);
      if (prepared.size > 4.2 * 1024 * 1024) {
        throw new Error(
          "Image is still larger than 4.2 MB after compression. Please pick a smaller image.",
        );
      }

      const uploaded = await uploadAdminImage(prepared, prefix, max);
      const oldPath = path;
      await onChange(uploaded.path);
      if (oldPath && oldPath !== uploaded.path) {
        void deleteAdminMedia(oldPath).catch(() => undefined);
      }
      toast.success("Picture updated");
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not upload picture",
      );
    } finally {
      setBusy(false);
    }
  };

  const handleRemove = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setBusy(true);
    try {
      const oldPath = path;
      await onChange("");
      if (oldPath) {
        void deleteAdminMedia(oldPath).catch(() => undefined);
      }
      toast.success("Picture removed");
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not remove picture",
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="relative inline-block">
      <label
        htmlFor={id}
        className={cn(
          "group relative flex shrink-0 cursor-pointer items-center justify-center overflow-hidden border border-border bg-muted/70 transition-colors hover:border-primary/60",
          className,
        )}
      >
        {path ? (
          <img
            src={mediaUrl(path)}
            alt={label}
            className={cn("h-full w-full", imageClassName)}
          />
        ) : (
          <div className="flex flex-col items-center gap-1.5 text-muted-foreground">
            <ImagePlus className="h-6 w-6" aria-hidden="true" />
            <span className="text-[11px] font-medium">Upload</span>
          </div>
        )}

        <span className="absolute inset-x-0 bottom-0 bg-foreground/75 px-2 py-1 text-center text-[11px] font-semibold text-background transition-opacity group-hover:bg-foreground/90">
          {busy ? "Uploading..." : path ? "Change" : "Add photo"}
        </span>

        {busy && (
          <span className="absolute inset-0 flex items-center justify-center bg-background/70">
            <Loader2 className="h-5 w-5 animate-spin text-primary" />
          </span>
        )}

        <input
          id={id}
          type="file"
          accept="image/*"
          className="sr-only"
          aria-label={label}
          disabled={busy}
          onChange={(e) => {
            const file = e.target.files?.[0];
            e.target.value = "";
            if (file) void handleFile(file);
          }}
        />
      </label>

      {allowRemove && path && !busy && (
        <button
          type="button"
          onClick={handleRemove}
          title="Remove picture"
          aria-label="Remove picture"
          className="absolute -right-2 -top-2 flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-border bg-card text-muted-foreground shadow-sm transition-colors hover:bg-destructive hover:text-destructive-foreground"
        >
          <Trash2 className="h-3.5 w-3.5" />
        </button>
      )}
    </div>
  );
}
