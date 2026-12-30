import {
  Brush,
  Camera,
  Clapperboard,
  Film,
  Globe,
  Image,
  Instagram,
  Layers,
  Megaphone,
  Mic,
  Monitor,
  Music,
  Palette,
  PenLine,
  Scissors,
  Share2,
  Sparkles,
  Type,
  Users,
  Video,
  Youtube,
  type LucideIcon,
} from "lucide-react";

export const SKILL_ICONS: Record<string, { label: string; icon: LucideIcon }> = {
  video: { label: "Video camera", icon: Video },
  palette: { label: "Palette", icon: Palette },
  camera: { label: "Camera", icon: Camera },
  share: { label: "Share", icon: Share2 },
  pen: { label: "Pen", icon: PenLine },
  mic: { label: "Microphone", icon: Mic },
  users: { label: "People", icon: Users },
  film: { label: "Film", icon: Film },
  clapperboard: { label: "Clapperboard", icon: Clapperboard },
  scissors: { label: "Editing cut", icon: Scissors },
  layers: { label: "Motion layers", icon: Layers },
  brush: { label: "Brush", icon: Brush },
  image: { label: "Picture", icon: Image },
  music: { label: "Music", icon: Music },
  megaphone: { label: "Megaphone", icon: Megaphone },
  monitor: { label: "Screen", icon: Monitor },
  type: { label: "Text", icon: Type },
  sparkles: { label: "Sparkles", icon: Sparkles },
};

export function skillIcon(name: string): LucideIcon {
  return SKILL_ICONS[name]?.icon ?? Sparkles;
}

export const SOCIAL_PLATFORM_OPTIONS = [
  { value: "tiktok", label: "TikTok" },
  { value: "linkedin", label: "LinkedIn" },
  { value: "instagram", label: "Instagram" },
  { value: "youtube", label: "YouTube" },
  { value: "facebook", label: "Facebook" },
  { value: "x", label: "X (Twitter)" },
  { value: "behance", label: "Behance" },
  { value: "website", label: "Website" },
] as const;

export function SocialIcon({
  platform,
  className = "h-5 w-5",
}: {
  platform: string;
  className?: string;
}) {
  switch (platform.toLowerCase()) {
    case "tiktok":
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.88-2.89 2.89 2.89 0 0 1 2.88-2.89c.27 0 .53.04.78.11V9.16a6.37 6.37 0 0 0-.78-.05A6.34 6.34 0 0 0 3.05 15.45a6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.34-6.34V8.73a8.17 8.17 0 0 0 4.77 1.53V6.81a4.85 4.85 0 0 1-.91-.12z" />
        </svg>
      );
    case "linkedin":
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" />
        </svg>
      );
    case "instagram":
      return <Instagram className={className} aria-hidden="true" />;
    case "youtube":
      return <Youtube className={className} aria-hidden="true" />;
    case "facebook":
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <path d="M22 12.07C22 6.48 17.52 2 11.93 2 6.35 2 1.87 6.48 1.87 12.07c0 4.99 3.64 9.13 8.4 9.93v-7.03H7.74v-2.9h2.53V9.85c0-2.5 1.49-3.88 3.77-3.88 1.09 0 2.23.19 2.23.19v2.46h-1.26c-1.24 0-1.62.77-1.62 1.56v1.89h2.76l-.44 2.9h-2.32V22c4.76-.8 8.41-4.94 8.41-9.93z" />
        </svg>
      );
    case "x":
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
        </svg>
      );
    case "behance":
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <path d="M22 7h-7V5h7v2zm1.726 10c-.442 1.297-2.029 3-5.101 3-3.074 0-5.564-1.729-5.564-5.675 0-3.91 2.325-5.92 5.466-5.92 3.082 0 4.964 1.782 5.375 4.426.078.506.109 1.188.095 2.14H15.97c.13 3.211 3.483 3.312 4.588 2.029h3.168zm-7.686-4h4.965c-.105-1.547-1.136-2.219-2.477-2.219-1.466 0-2.277.768-2.488 2.219zm-9.574 6.988H0V5.021h6.953c5.476.081 5.58 5.444 2.72 6.906 3.461 1.26 3.577 8.061-3.207 8.061zM3 11h3.584c2.508 0 2.906-3-.312-3H3v3zm3.391 3H3v3.016h3.341c3.055 0 2.868-3.016.05-3.016z" />
        </svg>
      );
    default:
      return <Globe className={className} aria-hidden="true" />;
  }
}
