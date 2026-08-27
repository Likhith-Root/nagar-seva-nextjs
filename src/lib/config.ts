// ── NagarSeva Configuration ─────────────────────
// n8n webhook integration + visual constants

export const CONFIG = {
  // API calls go through Next.js API route which proxies to n8n
  API_BASE: "/api/webhook",

  ENDPOINTS: {
    SUBMIT_TEXT: "/complaint-intake-text",
    SUBMIT_VOICE: "/complaint-intake-voice",
    CHECK_STATUS: "/complaint-status",
  },

  ISSUE_TYPES: {
    electricity: { icon: "⚡", label: "Electricity", color: "#facc15" },
    water: { icon: "💧", label: "Water", color: "#38bdf8" },
    roads: { icon: "🛣️", label: "Roads", color: "#fb923c" },
    sanitation: { icon: "🗑️", label: "Sanitation", color: "#4ade80" },
    other: { icon: "📋", label: "Other", color: "#a78bfa" },
  } as Record<string, { icon: string; label: string; color: string }>,

  PRIORITIES: {
    critical: { label: "Critical", color: "#ef4444", bg: "rgba(239,68,68,0.15)" },
    high: { label: "High", color: "#f97316", bg: "rgba(249,115,22,0.15)" },
    medium: { label: "Medium", color: "#f59e0b", bg: "rgba(245,158,11,0.15)" },
    low: { label: "Low", color: "#22c55e", bg: "rgba(34,197,94,0.15)" },
  } as Record<string, { label: string; color: string; bg: string }>,

  STATUSES: {
    submitted: { label: "Submitted", color: "#818cf8" },
    in_progress: { label: "In Progress", color: "#3b82f6" },
    pending_review: { label: "Pending Review", color: "#f59e0b" },
    resolved: { label: "Resolved", color: "#22c55e" },
    rejected: { label: "Rejected", color: "#ef4444" },
  } as Record<string, { label: string; color: string }>,
};

export function apiUrl(endpoint: keyof typeof CONFIG.ENDPOINTS): string {
  return CONFIG.API_BASE + CONFIG.ENDPOINTS[endpoint];
}
