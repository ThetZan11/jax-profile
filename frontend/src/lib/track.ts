import { sendAnalyticsEvent } from "./api";

function getVisitorId(): string {
  try {
    const saved = localStorage.getItem("jax_visitor_id");
    if (saved && saved.length >= 8) return saved;
    const id = crypto.randomUUID();
    localStorage.setItem("jax_visitor_id", id);
    return id;
  } catch {
    return `v-${Math.random().toString(36).slice(2, 12)}`;
  }
}

export function trackVisit(): void {
  try {
    if (sessionStorage.getItem("jax_visit_tracked")) return;
    sessionStorage.setItem("jax_visit_tracked", "1");
  } catch {
    // ignore storage errors in private browsing
  }

  void sendAnalyticsEvent({
    kind: "visit",
    visitorId: getVisitorId(),
  }).catch(() => undefined);
}

export function trackProjectClick(projectId: string): void {
  void sendAnalyticsEvent({
    kind: "project_click",
    projectId,
    visitorId: getVisitorId(),
  }).catch(() => undefined);
}
