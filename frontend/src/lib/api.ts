import type {
  AdminUser,
  ContactMessage,
  PortfolioData,
  Project,
  SiteContent,
  SiteStats,
  Skill,
  SocialLink,
  SoftwareTool,
  UploadedMediaItem,
} from "./types";

export const PUBLIC_API_URL = (
  process.env.NEXT_PUBLIC_API_URL || ""
).replace(/\/$/, "");

function apiBase() {
  if (typeof window === "undefined") {
    return (
      process.env.API_INTERNAL_URL ||
      process.env.BACKEND_URL ||
      PUBLIC_API_URL ||
      "http://127.0.0.1:4001"
    ).replace(/\/$/, "");
  }
  // Empty string uses same-origin `/api/v1/*` proxied by Next.js rewrites (first-party cookies)
  return PUBLIC_API_URL;
}

export function mediaUrl(path: string | null | undefined): string {
  if (!path) return "";
  if (/^https?:\/\//i.test(path) || path.startsWith("data:")) return path;
  // Seed assets live in frontend/public/seed/ (served directly from Vercel Edge CDN)
  if (path.startsWith("/seed/")) return path;
  if (path.startsWith("/uploads/seed/")) {
    return path.replace(/^\/uploads\/seed\//, "/seed/");
  }
  if (path.startsWith("/uploads/")) {
    return PUBLIC_API_URL ? `${PUBLIC_API_URL}${path}` : path;
  }
  if (path.startsWith("uploads/")) {
    return PUBLIC_API_URL ? `${PUBLIC_API_URL}/${path}` : `/${path}`;
  }
  return PUBLIC_API_URL ? `${PUBLIC_API_URL}/uploads/${path}` : `/uploads/${path}`;
}

export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

async function request<T>(
  endpoint: string,
  init: RequestInit = {},
): Promise<T> {
  const url = `${apiBase()}/api/v1${endpoint}`;
  const isFormData =
    typeof FormData !== "undefined" && init.body instanceof FormData;

  const headers: Record<string, string> = {};
  if (!isFormData && init.body) {
    headers["Content-Type"] = "application/json";
  }

  const response = await fetch(url, {
    ...init,
    credentials: "include",
    headers: {
      ...headers,
      ...(init.headers as Record<string, string> | undefined),
    },
  });

  if (!response.ok) {
    let msg = `Request failed (${response.status})`;
    try {
      const body = await response.json();
      if (Array.isArray(body?.message)) {
        msg = body.message.join(", ");
      } else if (typeof body?.message === "string") {
        msg = body.message;
      }
    } catch {
      // ignore json parse failure
    }
    throw new ApiError(msg, response.status);
  }

  if (response.status === 204) return undefined as T;
  return response.json() as Promise<T>;
}

// ---- Public endpoints ----
export function fetchPublicPortfolio(): Promise<PortfolioData> {
  return request<PortfolioData>("/portfolio", { cache: "no-store" });
}

export function submitContactMessage(payload: {
  name: string;
  email: string;
  message: string;
  trap?: string;
}): Promise<{ ok: boolean; id?: string }> {
  return request("/messages", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function sendAnalyticsEvent(payload: {
  kind: "visit" | "project_click";
  visitorId: string;
  projectId?: string;
}): Promise<{ ok: boolean }> {
  return request("/analytics/event", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

// ---- Auth endpoints ----
export function loginOwner(payload: {
  email: string;
  password: string;
}): Promise<{ accessToken: string; user: AdminUser }> {
  return request("/auth/login", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function logoutOwner(): Promise<{ ok: boolean }> {
  return request("/auth/logout", { method: "POST" });
}

export function fetchMe(): Promise<AdminUser> {
  return request("/auth/me", { cache: "no-store" });
}

export function updateOwnerProfile(payload: {
  name: string;
  email: string;
}): Promise<AdminUser> {
  return request("/auth/profile", {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}

export function changeOwnerPassword(payload: {
  currentPassword: string;
  newPassword: string;
}): Promise<{ ok: boolean }> {
  return request("/auth/password", {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}

// ---- Admin Portfolio & Content ----
export function fetchAdminPortfolio(): Promise<PortfolioData> {
  return request("/admin/portfolio", { cache: "no-store" });
}

export function updateSiteContent(
  patch: Partial<SiteContent>,
): Promise<SiteContent> {
  return request("/admin/content", {
    method: "PATCH",
    body: JSON.stringify(patch),
  });
}

// ---- Admin Skills ----
export function createSkill(payload: Partial<Skill>): Promise<Skill> {
  return request("/admin/skills", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function updateSkill(
  id: string,
  payload: Partial<Skill>,
): Promise<Skill> {
  return request(`/admin/skills/${id}`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}

export function reorderSkills(ids: string[]): Promise<Skill[]> {
  return request("/admin/skills/reorder", {
    method: "PATCH",
    body: JSON.stringify({ ids }),
  });
}

export function deleteSkill(id: string): Promise<{ ok: boolean }> {
  return request(`/admin/skills/${id}`, { method: "DELETE" });
}

// ---- Admin Software ----
export function createSoftware(
  payload: Partial<SoftwareTool>,
): Promise<SoftwareTool> {
  return request("/admin/software", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function updateSoftware(
  id: string,
  payload: Partial<SoftwareTool>,
): Promise<SoftwareTool> {
  return request(`/admin/software/${id}`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}

export function reorderSoftware(ids: string[]): Promise<SoftwareTool[]> {
  return request("/admin/software/reorder", {
    method: "PATCH",
    body: JSON.stringify({ ids }),
  });
}

export function deleteSoftware(id: string): Promise<{ ok: boolean }> {
  return request(`/admin/software/${id}`, { method: "DELETE" });
}

// ---- Admin Projects ----
export function createProject(payload: Partial<Project>): Promise<Project> {
  return request("/admin/projects", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function updateProject(
  id: string,
  payload: Partial<Project>,
): Promise<Project> {
  return request(`/admin/projects/${id}`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}

export function reorderProjects(ids: string[]): Promise<Project[]> {
  return request("/admin/projects/reorder", {
    method: "PATCH",
    body: JSON.stringify({ ids }),
  });
}

export function deleteProject(id: string): Promise<{ ok: boolean }> {
  return request(`/admin/projects/${id}`, { method: "DELETE" });
}

// ---- Admin Social Links ----
export function createSocial(
  payload: Partial<SocialLink>,
): Promise<SocialLink> {
  return request("/admin/socials", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function updateSocial(
  id: string,
  payload: Partial<SocialLink>,
): Promise<SocialLink> {
  return request(`/admin/socials/${id}`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}

export function reorderSocials(ids: string[]): Promise<SocialLink[]> {
  return request("/admin/socials/reorder", {
    method: "PATCH",
    body: JSON.stringify({ ids }),
  });
}

export function deleteSocial(id: string): Promise<{ ok: boolean }> {
  return request(`/admin/socials/${id}`, { method: "DELETE" });
}

// ---- Admin Messages ----
export function fetchAdminMessages(
  filter: "all" | "unread" | "read" = "all",
  search = "",
): Promise<ContactMessage[]> {
  const params = new URLSearchParams();
  if (filter !== "all") params.set("filter", filter);
  if (search.trim()) params.set("search", search.trim());
  const q = params.toString();
  return request(`/admin/messages${q ? `?${q}` : ""}`, { cache: "no-store" });
}

export function updateAdminMessage(
  id: string,
  payload: { isRead?: boolean; adminNote?: string },
): Promise<ContactMessage> {
  return request(`/admin/messages/${id}`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}

export function markAllMessagesRead(): Promise<{ ok: boolean }> {
  return request("/admin/messages/mark-all-read", { method: "PATCH" });
}

export function deleteAdminMessage(id: string): Promise<{ ok: boolean }> {
  return request(`/admin/messages/${id}`, { method: "DELETE" });
}

// ---- Admin Analytics ----
export function fetchAdminStats(): Promise<SiteStats> {
  return request("/admin/analytics/stats", { cache: "no-store" });
}

export function resetAdminStats(): Promise<{ ok: boolean }> {
  return request("/admin/analytics/reset", { method: "DELETE" });
}

// ---- Admin Media ----
export function uploadAdminImage(
  file: File,
  prefix = "img",
  max = 1600,
): Promise<{ path: string }> {
  const form = new FormData();
  form.append("file", file);
  return request(`/admin/media/upload?prefix=${encodeURIComponent(prefix)}&max=${max}`, {
    method: "POST",
    body: form,
  });
}

export function generateQrImage(value: string): Promise<{ path: string }> {
  return request("/admin/media/generate-qr", {
    method: "POST",
    body: JSON.stringify({ value }),
  });
}

export function listAdminMedia(): Promise<UploadedMediaItem[]> {
  return request("/admin/media", { cache: "no-store" });
}

export function deleteAdminMedia(path: string): Promise<{ ok: boolean }> {
  return request("/admin/media", {
    method: "DELETE",
    body: JSON.stringify({ path }),
  });
}
