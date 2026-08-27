"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { Navbar } from "@/components/Navbar";
import { CONFIG } from "@/lib/config";
import { cn } from "@/lib/utils";
import {
  AlertTriangle,
  Clock,
  CheckCircle2,
  FileText,
  MapPin,
  Building2,
  Copy,
  ChevronDown,
  Activity,
  TrendingUp,
  LayoutDashboard,
  Filter,
} from "lucide-react";

/* ────────────────────────────────────────────
   Animated Counter Hook
   ──────────────────────────────────────────── */
function useAnimatedCounter(target: number, duration = 1500) {
  const [count, setCount] = useState(0);
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    const start = performance.now();
    function easeOutExpo(t: number) {
      return t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
    }
    function tick(now: number) {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      setCount(Math.round(easeOutExpo(progress) * target));
      if (progress < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }, [target, duration]);

  return count;
}

/* ────────────────────────────────────────────
   Demo Data
   ──────────────────────────────────────────── */
const DEMO_COMPLAINTS = [
  {
    id: "CMP-482917",
    summary: "Frequent power cuts in Indiranagar 12th Main since Monday morning",
    issue_type: "electricity",
    location: "Indiranagar, Bengaluru",
    department: "BESCOM",
    priority: "critical",
    status: "in_progress",
    phone: "98XXX-XX412",
    created_at: "2026-07-01T14:30:00+05:30",
    duplicate_count: 4,
  },
  {
    id: "CMP-482916",
    summary: "Overflowing garbage bins near Koramangala BDA Complex for 3 days",
    issue_type: "sanitation",
    location: "Koramangala, Bengaluru",
    department: "BBMP Waste Mgmt",
    priority: "high",
    status: "submitted",
    phone: "87XXX-XX903",
    created_at: "2026-07-01T12:15:00+05:30",
    duplicate_count: 2,
  },
  {
    id: "CMP-482915",
    summary: "Large pothole on Outer Ring Road near Marathahalli bridge causing accidents",
    issue_type: "roads",
    location: "Marathahalli, Bengaluru",
    department: "BBMP Roads",
    priority: "critical",
    status: "pending_review",
    phone: "99XXX-XX118",
    created_at: "2026-07-01T10:00:00+05:30",
    duplicate_count: 5,
  },
  {
    id: "CMP-482914",
    summary: "No water supply in HSR Layout Sector 2 since yesterday evening",
    issue_type: "water",
    location: "HSR Layout, Bengaluru",
    department: "BWSSB",
    priority: "high",
    status: "in_progress",
    phone: "77XXX-XX561",
    created_at: "2026-07-01T08:45:00+05:30",
    duplicate_count: 3,
  },
  {
    id: "CMP-482913",
    summary: "Street lights not working on MG Road stretch from Trinity to Brigade",
    issue_type: "electricity",
    location: "MG Road, Bengaluru",
    department: "BESCOM",
    priority: "medium",
    status: "submitted",
    phone: "90XXX-XX227",
    created_at: "2026-06-30T22:30:00+05:30",
    duplicate_count: 1,
  },
  {
    id: "CMP-482912",
    summary: "Sewage overflow on residential street in JP Nagar 6th Phase",
    issue_type: "sanitation",
    location: "JP Nagar, Bengaluru",
    department: "BWSSB",
    priority: "critical",
    status: "in_progress",
    phone: "81XXX-XX890",
    created_at: "2026-06-30T20:00:00+05:30",
    duplicate_count: 0,
  },
  {
    id: "CMP-482911",
    summary: "Request for speed breaker installation near Whitefield school zone",
    issue_type: "roads",
    location: "Whitefield, Bengaluru",
    department: "BBMP Roads",
    priority: "medium",
    status: "pending_review",
    phone: "70XXX-XX345",
    created_at: "2026-06-30T17:30:00+05:30",
    duplicate_count: 0,
  },
  {
    id: "CMP-482910",
    summary: "Contaminated water supply in Rajajinagar causing health issues",
    issue_type: "water",
    location: "Rajajinagar, Bengaluru",
    department: "BWSSB",
    priority: "critical",
    status: "submitted",
    phone: "96XXX-XX782",
    created_at: "2026-06-30T15:00:00+05:30",
    duplicate_count: 2,
  },
  {
    id: "CMP-482909",
    summary: "Illegal dumping of construction debris on Bannerghatta Road footpath",
    issue_type: "sanitation",
    location: "Bannerghatta Road, Bengaluru",
    department: "BBMP Waste Mgmt",
    priority: "low",
    status: "resolved",
    phone: "85XXX-XX614",
    created_at: "2026-06-30T11:00:00+05:30",
    duplicate_count: 0,
  },
  {
    id: "CMP-482908",
    summary: "Broken electric pole leaning dangerously in Jayanagar 4th Block",
    issue_type: "electricity",
    location: "Jayanagar, Bengaluru",
    department: "BESCOM",
    priority: "critical",
    status: "in_progress",
    phone: "92XXX-XX156",
    created_at: "2026-06-30T09:20:00+05:30",
    duplicate_count: 1,
  },
  {
    id: "CMP-482907",
    summary: "Road cave-in near BTM Layout water tank due to pipeline leak",
    issue_type: "roads",
    location: "BTM Layout, Bengaluru",
    department: "BBMP Roads",
    priority: "high",
    status: "in_progress",
    phone: "88XXX-XX442",
    created_at: "2026-06-29T23:15:00+05:30",
    duplicate_count: 3,
  },
  {
    id: "CMP-482906",
    summary: "Request for public toilet facility near Majestic bus station",
    issue_type: "other",
    location: "Majestic, Bengaluru",
    department: "BBMP Projects",
    priority: "low",
    status: "pending_review",
    phone: "73XXX-XX801",
    created_at: "2026-06-29T18:00:00+05:30",
    duplicate_count: 0,
  },
  {
    id: "CMP-482905",
    summary: "Low water pressure in Yelahanka New Town making daily use impossible",
    issue_type: "water",
    location: "Yelahanka, Bengaluru",
    department: "BWSSB",
    priority: "medium",
    status: "submitted",
    phone: "91XXX-XX330",
    created_at: "2026-06-29T14:40:00+05:30",
    duplicate_count: 0,
  },
  {
    id: "CMP-482904",
    summary: "Uncleared garbage near Lalbagh West Gate creating stench",
    issue_type: "sanitation",
    location: "Lalbagh, Bengaluru",
    department: "BBMP Waste Mgmt",
    priority: "medium",
    status: "resolved",
    phone: "80XXX-XX199",
    created_at: "2026-06-29T10:00:00+05:30",
    duplicate_count: 1,
  },
  {
    id: "CMP-482903",
    summary: "Transformer explosion in Electronic City Phase 1 — entire block without power",
    issue_type: "electricity",
    location: "Electronic City, Bengaluru",
    department: "BESCOM",
    priority: "critical",
    status: "resolved",
    phone: "94XXX-XX567",
    created_at: "2026-06-28T21:00:00+05:30",
    duplicate_count: 5,
  },
  {
    id: "CMP-482902",
    summary: "Potholes and waterlogging on Sarjapur Road after recent rains",
    issue_type: "roads",
    location: "Sarjapur Road, Bengaluru",
    department: "BBMP Roads",
    priority: "high",
    status: "resolved",
    phone: "86XXX-XX021",
    created_at: "2026-06-28T16:30:00+05:30",
    duplicate_count: 4,
  },
  {
    id: "CMP-482901",
    summary: "Complaint about unauthorized billboard blocking road visibility in Hebbal",
    issue_type: "other",
    location: "Hebbal, Bengaluru",
    department: "BBMP Advertising",
    priority: "low",
    status: "resolved",
    phone: "78XXX-XX488",
    created_at: "2026-06-27T12:00:00+05:30",
    duplicate_count: 0,
  },
  {
    id: "CMP-482900",
    summary: "Burst water main flooding basement parking in Domlur residential complex",
    issue_type: "water",
    location: "Domlur, Bengaluru",
    department: "BWSSB",
    priority: "high",
    status: "resolved",
    phone: "93XXX-XX753",
    created_at: "2026-06-26T07:00:00+05:30",
    duplicate_count: 2,
  },
];

/* ────────────────────────────────────────────
   Helpers
   ──────────────────────────────────────────── */
function relativeTime(iso: string): string {
  const now = new Date();
  const then = new Date(iso);
  const diffMs = now.getTime() - then.getTime();
  const diffMin = Math.floor(diffMs / 60000);
  if (diffMin < 1) return "just now";
  if (diffMin < 60) return diffMin + "m ago";
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return diffHr + "h ago";
  if (diffHr < 48) return "yesterday";
  return Math.floor(diffHr / 24) + " days ago";
}

/* ────────────────────────────────────────────
   Stat Card
   ──────────────────────────────────────────── */
function StatCard({
  icon,
  label,
  value,
  change,
  accentColor,
  delay,
}: {
  icon: React.ReactNode;
  label: string;
  value: number;
  change?: string;
  accentColor: string;
  delay: number;
}) {
  const animatedVal = useAnimatedCounter(value);

  return (
    <div
      className="glass p-6 animate-fade-up"
      style={{ animationDelay: delay + "ms" }}
    >
      <div className="flex items-start justify-between">
        <div
          className="w-12 h-12 rounded-xl flex items-center justify-center text-xl"
          style={{ background: accentColor + "22", color: accentColor }}
        >
          {icon}
        </div>
        {change && (
          <span
            className="text-xs font-semibold px-2.5 py-1 rounded-full"
            style={{ background: accentColor + "18", color: accentColor }}
          >
            {change}
          </span>
        )}
      </div>
      <div className="mt-4">
        <p
          className="text-3xl font-bold tracking-tight"
          style={{ color: accentColor }}
        >
          {animatedVal}
        </p>
        <p className="text-sm text-zinc-400 mt-1">{label}</p>
      </div>
    </div>
  );
}

/* ────────────────────────────────────────────
   Donut Chart (pure CSS)
   ──────────────────────────────────────────── */
function DonutChart() {
  const typeCounts: Record<string, number> = {};
  DEMO_COMPLAINTS.forEach((c) => {
    typeCounts[c.issue_type] = (typeCounts[c.issue_type] || 0) + 1;
  });
  const total = DEMO_COMPLAINTS.length;
  const entries = Object.entries(typeCounts);

  // Build conic-gradient segments
  let accumulated = 0;
  const gradientParts: string[] = [];
  entries.forEach(([type, count]) => {
    const pct = (count / total) * 100;
    const color = CONFIG.ISSUE_TYPES[type]?.color || "#888";
    gradientParts.push(color + " " + accumulated + "% " + (accumulated + pct) + "%");
    accumulated += pct;
  });

  const conicGradient = "conic-gradient(" + gradientParts.join(", ") + ")";

  return (
    <div
      className="glass p-6 animate-fade-up"
      style={{ animationDelay: "400ms" }}
    >
      <h3 className="text-lg font-semibold text-white mb-6 flex items-center gap-2">
        <Activity className="w-5 h-5 text-orange-400" />
        Complaints by Type
      </h3>

      {/* Donut */}
      <div className="flex justify-center mb-6">
        <div className="relative w-[200px] h-[200px]">
          <div
            className="w-full h-full rounded-full"
            style={{ background: conicGradient }}
          />
          {/* Inner white hole */}
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-[120px] h-[120px] rounded-full bg-[#030712] flex flex-col items-center justify-center border border-white/5">
              <span className="text-2xl font-bold text-white">{total}</span>
              <span className="text-[10px] uppercase tracking-widest text-zinc-500">
                Total
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Legend */}
      <div className="space-y-2.5">
        {entries.map(([type, count]) => {
          const info = CONFIG.ISSUE_TYPES[type];
          return (
            <div
              key={type}
              className="flex items-center justify-between text-sm"
            >
              <div className="flex items-center gap-2.5">
                <div
                  className="w-3 h-3 rounded-full shrink-0"
                  style={{ background: info?.color }}
                />
                <span className="text-zinc-300">
                  {info?.icon} {info?.label}
                </span>
              </div>
              <span className="font-semibold text-white">{count}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ────────────────────────────────────────────
   Bar Chart (pure CSS, animated)
   ──────────────────────────────────────────── */
function PriorityBarChart() {
  const [animated, setAnimated] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setAnimated(true), 300);
    return () => clearTimeout(timer);
  }, []);

  const priorityCounts: Record<string, number> = {};
  DEMO_COMPLAINTS.forEach((c) => {
    priorityCounts[c.priority] = (priorityCounts[c.priority] || 0) + 1;
  });
  const maxCount = Math.max(...Object.values(priorityCounts), 1);

  const order = ["critical", "high", "medium", "low"];

  return (
    <div
      className="glass p-6 animate-fade-up"
      style={{ animationDelay: "500ms" }}
    >
      <h3 className="text-lg font-semibold text-white mb-6 flex items-center gap-2">
        <TrendingUp className="w-5 h-5 text-orange-400" />
        Complaints by Priority
      </h3>

      <div className="space-y-4">
        {order.map((prio) => {
          const count = priorityCounts[prio] || 0;
          const pctWidth = (count / maxCount) * 100;
          const info = CONFIG.PRIORITIES[prio];
          return (
            <div key={prio}>
              <div className="flex justify-between text-sm mb-1.5">
                <span className="text-zinc-300 font-medium">
                  {info?.label}
                </span>
                <span className="text-zinc-500">{count}</span>
              </div>
              <div className="h-8 rounded-lg overflow-hidden bg-white/5">
                <div
                  className="h-full rounded-lg flex items-center justify-end pr-3 text-xs font-bold transition-all duration-1000 ease-out"
                  style={{
                    width: animated ? pctWidth + "%" : "0%",
                    background: "linear-gradient(90deg, " + info?.color + "33, " + info?.color + "cc)",
                    color: info?.color,
                    minWidth: animated && count > 0 ? "36px" : "0px",
                  }}
                >
                  {animated && count > 0 ? count : ""}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ────────────────────────────────────────────
   Filter Chip
   ──────────────────────────────────────────── */
function Chip({
  label,
  active,
  onClick,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "px-3.5 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition-all duration-200",
        active
          ? "bg-orange-500/20 text-orange-300 border border-orange-500/40"
          : "text-zinc-400 hover:text-white hover:bg-white/5 border border-white/5"
      )}
    >
      {label}
    </button>
  );
}

/* ────────────────────────────────────────────
   Dropdown Select
   ──────────────────────────────────────────── */
function Dropdown({
  value,
  onChange,
  options,
}: {
  value: string;
  onChange: (v: string) => void;
  options: { value: string; label: string }[];
}) {
  return (
    <div className="relative">
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="appearance-none bg-white/5 border border-white/10 text-sm text-zinc-300 pl-3 pr-8 py-1.5 rounded-lg focus:outline-none focus:border-orange-500/50 transition-colors cursor-pointer"
      >
        {options.map((o) => (
          <option key={o.value} value={o.value} className="bg-gray-900">
            {o.label}
          </option>
        ))}
      </select>
      <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-zinc-500 pointer-events-none" />
    </div>
  );
}

/* ────────────────────────────────────────────
   Complaint Card
   ──────────────────────────────────────────── */
function ComplaintCard({
  complaint,
  index,
}: {
  complaint: (typeof DEMO_COMPLAINTS)[0];
  index: number;
}) {
  const typeInfo = CONFIG.ISSUE_TYPES[complaint.issue_type];
  const prioInfo = CONFIG.PRIORITIES[complaint.priority];
  const statusInfo = CONFIG.STATUSES[complaint.status];
  const statusClass = "badge-" + complaint.status.replace("_", "-");

  return (
    <div
      className="glass-subtle p-5 hover:border-white/15 transition-all duration-200 animate-fade-up group"
      style={{ animationDelay: index * 50 + "ms" }}
    >
      {/* Header: ID + Priority */}
      <div className="flex items-center justify-between mb-3">
        <span className="font-mono text-sm font-semibold text-orange-400">
          {complaint.id}
        </span>
        <span
          className={cn("badge", "badge-" + complaint.priority)}
        >
          {prioInfo?.label}
        </span>
      </div>

      {/* Summary */}
      <p className="text-[15px] text-zinc-200 leading-relaxed mb-3 group-hover:text-white transition-colors">
        {complaint.summary}
      </p>

      {/* Meta Row */}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-zinc-500 mb-3">
        <span className="flex items-center gap-1">
          <span>{typeInfo?.icon}</span>
          {typeInfo?.label}
        </span>
        <span className="flex items-center gap-1">
          <MapPin className="w-3 h-3" />
          {complaint.location}
        </span>
        <span className="flex items-center gap-1">
          <Clock className="w-3 h-3" />
          {relativeTime(complaint.created_at)}
        </span>
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between pt-3 border-t border-white/5">
        <div className="flex items-center gap-3">
          <span className={cn("badge", statusClass)}>
            <span className="badge-dot" />
            {statusInfo?.label}
          </span>
          <span className="text-xs text-zinc-500 flex items-center gap-1">
            <Building2 className="w-3 h-3" />
            {complaint.department}
          </span>
        </div>
        {complaint.duplicate_count > 0 && (
          <span className="text-xs text-zinc-500 flex items-center gap-1">
            <Copy className="w-3 h-3" />
            {complaint.duplicate_count} duplicates
          </span>
        )}
      </div>
    </div>
  );
}

/* ════════════════════════════════════════════
   PAGE COMPONENT
   ════════════════════════════════════════════ */
export default function DashboardPage() {
  const [typeFilter, setTypeFilter] = useState("all");
  const [priorityFilter, setPriorityFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  const typeChips = [
    { key: "all", label: "All" },
    { key: "electricity", label: "⚡ Electricity" },
    { key: "water", label: "💧 Water" },
    { key: "roads", label: "🛣️ Roads" },
    { key: "sanitation", label: "🗑️ Sanitation" },
    { key: "other", label: "📋 Other" },
  ];

  const priorityOptions = [
    { value: "all", label: "All Priorities" },
    { value: "critical", label: "Critical" },
    { value: "high", label: "High" },
    { value: "medium", label: "Medium" },
    { value: "low", label: "Low" },
  ];

  const statusOptions = [
    { value: "all", label: "All Statuses" },
    { value: "submitted", label: "Submitted" },
    { value: "in_progress", label: "In Progress" },
    { value: "pending_review", label: "Pending Review" },
    { value: "resolved", label: "Resolved" },
  ];

  const filtered = DEMO_COMPLAINTS.filter((c) => {
    if (typeFilter !== "all" && c.issue_type !== typeFilter) return false;
    if (priorityFilter !== "all" && c.priority !== priorityFilter) return false;
    if (statusFilter !== "all" && c.status !== statusFilter) return false;
    return true;
  });

  return (
    <div className="min-h-screen">
      {/* BG Effects */}
      <div className="page-bg" />
      <div className="page-bg-orb" />

      {/* Navbar */}
      <Navbar />

      {/* Content */}
      <main className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* ── Header ───────────────────────── */}
        <div className="mb-8 animate-fade-up">
          <div className="flex items-center gap-3 mb-2">
            <LayoutDashboard className="w-7 h-7 text-orange-400" />
            <h1 className="text-3xl sm:text-4xl font-bold gradient-text font-[Outfit]">
              Operations Dashboard
            </h1>
          </div>
          <p className="text-zinc-400 text-lg ml-10">
            Real-time civic complaint monitoring and analytics
          </p>
        </div>

        {/* ── Stats Row ────────────────────── */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
          <StatCard
            icon={<FileText className="w-6 h-6" />}
            label="Total Complaints"
            value={156}
            change="+12 today"
            accentColor="#6366f1"
            delay={0}
          />
          <StatCard
            icon={<AlertTriangle className="w-6 h-6" />}
            label="Pending"
            value={23}
            accentColor="#f59e0b"
            delay={80}
          />
          <StatCard
            icon={<Clock className="w-6 h-6" />}
            label="In Progress"
            value={45}
            accentColor="#3b82f6"
            delay={160}
          />
          <StatCard
            icon={<CheckCircle2 className="w-6 h-6" />}
            label="Resolved"
            value={88}
            change="94% rate"
            accentColor="#22c55e"
            delay={240}
          />
        </div>

        {/* ── Main Content Grid ────────────── */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* ── Left Column: Complaint Feed ── */}
          <div className="lg:col-span-2 space-y-5">
            {/* Feed Header */}
            <div
              className="glass p-6 animate-fade-up"
              style={{ animationDelay: "300ms" }}
            >
              <div className="flex items-center justify-between mb-5">
                <h2 className="text-xl font-semibold text-white flex items-center gap-2">
                  <Filter className="w-5 h-5 text-orange-400" />
                  Recent Complaints
                </h2>
                <span className="text-sm text-zinc-400 bg-white/5 px-3 py-1 rounded-full">
                  Showing {filtered.length} of {DEMO_COMPLAINTS.length}
                </span>
              </div>

              {/* Type Chips */}
              <div className="flex flex-wrap gap-2 mb-4">
                {typeChips.map((chip) => (
                  <Chip
                    key={chip.key}
                    label={chip.label}
                    active={typeFilter === chip.key}
                    onClick={() => setTypeFilter(chip.key)}
                  />
                ))}
              </div>

              {/* Dropdown Filters */}
              <div className="flex flex-wrap gap-3">
                <Dropdown
                  value={priorityFilter}
                  onChange={setPriorityFilter}
                  options={priorityOptions}
                />
                <Dropdown
                  value={statusFilter}
                  onChange={setStatusFilter}
                  options={statusOptions}
                />
              </div>
            </div>

            {/* Complaint Cards */}
            <div className="space-y-3">
              {filtered.length === 0 && (
                <div className="glass-subtle p-10 text-center">
                  <p className="text-zinc-500 text-lg">
                    No complaints match the selected filters.
                  </p>
                </div>
              )}
              {filtered.map((complaint, i) => (
                <ComplaintCard
                  key={complaint.id}
                  complaint={complaint}
                  index={i}
                />
              ))}
            </div>
          </div>

          {/* ── Sidebar ────────────────────── */}
          <div className="space-y-6">
            <DonutChart />
            <PriorityBarChart />
          </div>
        </div>

        {/* ── Footer ───────────────────────── */}
        <footer
          className="mt-16 mb-8 text-center animate-fade-up"
          style={{ animationDelay: "600ms" }}
        >
          <div className="glass-subtle inline-flex items-center gap-2 px-6 py-3 text-sm text-zinc-500">
            <span>🤖</span>
            Built with AI for TakeOver&apos;26 Hackathon
          </div>
        </footer>
      </main>
    </div>
  );
}
