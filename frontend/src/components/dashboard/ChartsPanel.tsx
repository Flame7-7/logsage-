"use client";

import { format } from "date-fns";
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  Database,
  Layers3,
  RefreshCw,
  UploadCloud,
} from "lucide-react";
import { clsx } from "clsx";
import { useDashboard } from "@/lib/api";
import type { IncidentSeverity } from "@/types";

const DAYS = [
  { day: 1, label: "Mon" },
  { day: 2, label: "Tue" },
  { day: 3, label: "Wed" },
  { day: 4, label: "Thu" },
  { day: 5, label: "Fri" },
  { day: 6, label: "Sat" },
  { day: 0, label: "Sun" },
];

const SEVERITY_STYLES: Record<IncidentSeverity, string> = {
  critical: "border-rose-300/15 bg-rose-300/[0.07] text-rose-200",
  high: "border-orange-300/15 bg-orange-300/[0.07] text-orange-200",
  medium: "border-amber-300/15 bg-amber-300/[0.07] text-amber-100",
  low: "border-sky-300/15 bg-sky-300/[0.07] text-sky-200",
};

const HEAT_COLORS = [
  "bg-slate-800/70",
  "bg-teal-950",
  "bg-teal-800",
  "bg-teal-600",
  "bg-emerald-400",
];

function MetricCard({
  label,
  value,
  unit,
  note,
  icon: Icon,
  tone,
}: {
  label: string;
  value: string;
  unit: string;
  note: string;
  icon: React.ElementType;
  tone: "mint" | "amber" | "blue" | "rose";
}) {
  const tones = {
    mint: "border-teal-200/15 bg-teal-200/[0.07] text-teal-100",
    amber: "border-amber-200/15 bg-amber-200/[0.07] text-amber-100",
    blue: "border-sky-200/15 bg-sky-200/[0.07] text-sky-100",
    rose: "border-rose-200/15 bg-rose-200/[0.07] text-rose-100",
  };

  return (
    <article className="panel relative min-w-0 overflow-hidden p-4 sm:p-5">
      <div className="absolute -right-7 -top-8 h-24 w-24 rounded-full bg-white/[0.025] blur-2xl" />
      <div className="relative flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[11px] font-medium text-slate-500">{label}</p>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="truncate text-[27px] font-semibold tracking-[-0.05em] text-slate-100 tabular-nums sm:text-[30px]">{value}</span>
            <span className="shrink-0 text-[10px] text-slate-500">{unit}</span>
          </div>
          <p className="mt-2 truncate text-[10px] text-slate-600">{note}</p>
        </div>
        <div className={clsx("flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border", tones[tone])}>
          <Icon className="h-[17px] w-[17px]" strokeWidth={1.8} />
        </div>
      </div>
    </article>
  );
}

function PanelHeading({ title, detail }: { title: string; detail: string }) {
  return (
    <div className="flex items-start justify-between gap-4">
      <div>
        <h3 className="text-[13px] font-semibold tracking-[-0.01em] text-slate-200">{title}</h3>
        <p className="mt-1 text-[11px] text-slate-500">{detail}</p>
      </div>
    </div>
  );
}

export default function ChartsPanel({ onIngest }: { onIngest: () => void }) {
  const { data, isLoading, error, mutate } = useDashboard();
  const metrics = data?.metrics;
  const heatmap = data?.error_heatmap ?? [];
  const clusters = data?.top_clusters ?? [];
  const incidents = data?.recent_incidents ?? [];
  const heatByHour = new Map(heatmap.map((point) => [`${point.day}:${point.hour}`, point.count]));
  const maxHeat = Math.max(1, ...heatmap.map((point) => point.count));

  const heatColor = (count: number) => {
    if (!count) return HEAT_COLORS[0];
    const ratio = count / maxHeat;
    if (ratio < 0.25) return HEAT_COLORS[1];
    if (ratio < 0.5) return HEAT_COLORS[2];
    if (ratio < 0.75) return HEAT_COLORS[3];
    return HEAT_COLORS[4];
  };

  return (
    <section className="space-y-5 sm:space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-teal-200/70">System health</p>
          <h2 className="mt-2 text-[21px] font-semibold tracking-[-0.04em] text-slate-100 sm:text-[24px]">Log activity at a glance</h2>
          <p className="mt-1.5 max-w-xl text-[12px] leading-5 text-slate-500">Throughput, error patterns, and incidents from the last seven days.</p>
        </div>
        <button
          type="button"
          onClick={() => void mutate()}
          aria-label="Refresh dashboard"
          className="inline-flex h-9 items-center gap-2 rounded-lg border border-white/[0.08] bg-white/[0.025] px-3 text-[11px] font-medium text-slate-400 transition hover:border-white/[0.14] hover:bg-white/[0.05] hover:text-slate-100"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Refresh
        </button>
      </div>

      {error && (
        <div role="status" className="flex flex-col gap-4 rounded-2xl border border-amber-200/15 bg-amber-200/[0.045] p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <div className="flex items-start gap-3">
            <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-amber-200/15 bg-amber-200/[0.07] text-amber-100">
              <Database className="h-4 w-4" />
            </div>
            <div>
              <p className="text-[12px] font-semibold text-amber-50">Waiting for the LogSage API</p>
              <p className="mt-1 text-[11px] leading-5 text-amber-100/60">Start the services from the project folder; dashboard data will appear here automatically.</p>
              <code className="mt-2 inline-flex rounded-md border border-amber-100/10 bg-black/20 px-2 py-1 font-mono text-[10px] text-amber-100/75">docker compose up -d</code>
            </div>
          </div>
          <button type="button" onClick={() => void mutate()} className="inline-flex h-9 shrink-0 items-center justify-center gap-2 rounded-lg border border-amber-100/15 px-3 text-[11px] font-medium text-amber-50/80 transition hover:bg-amber-100/[0.06]">
            Retry connection <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          label="Log volume"
          value={metrics ? metrics.total_log_count.toLocaleString() : "—"}
          unit="events"
          note={metrics ? "All ingested log entries" : isLoading ? "Connecting to API…" : "Awaiting data"}
          icon={Database}
          tone="blue"
        />
        <MetricCard
          label="Ingest rate"
          value={metrics ? metrics.events_per_second.toFixed(1) : "—"}
          unit="events / sec"
          note={metrics ? "Current processing throughput" : "Awaiting data"}
          icon={Activity}
          tone="mint"
        />
        <MetricCard
          label="Open incidents"
          value={metrics ? metrics.open_incident_count.toLocaleString() : "—"}
          unit={metrics?.critical_incident_count ? `${metrics.critical_incident_count} critical` : "active"}
          note={metrics ? "Needs investigation" : "Awaiting data"}
          icon={AlertTriangle}
          tone={metrics?.critical_incident_count ? "rose" : "amber"}
        />
        <MetricCard
          label="Error rate"
          value={metrics ? `${(metrics.error_rate * 100).toFixed(1)}%` : "—"}
          unit="last 5 min"
          note={metrics ? `${metrics.anomaly_count} anomalies detected` : "Awaiting data"}
          icon={Layers3}
          tone="rose"
        />
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1.45fr)_minmax(320px,0.9fr)]">
        <section className="panel min-w-0 p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <PanelHeading title="Error activity" detail="Hourly error events over the past 7 days" />
            <span className="rounded-full border border-white/[0.07] bg-white/[0.025] px-2.5 py-1 text-[9px] font-medium uppercase tracking-[0.12em] text-slate-500">UTC · 7 days</span>
          </div>

          {heatmap.length > 0 ? (
            <div className="mt-6 overflow-x-auto pb-1">
              <div className="min-w-[570px]">
                <div className="mb-2 grid grid-cols-[34px_repeat(24,minmax(0,1fr))] gap-1">
                  <span />
                  {Array.from({ length: 24 }, (_, hour) => (
                    <span key={hour} className="text-center font-mono text-[8px] text-slate-600">{hour % 3 === 0 ? String(hour).padStart(2, "0") : ""}</span>
                  ))}
                </div>
                <div className="space-y-1.5">
                  {DAYS.map(({ day, label }) => (
                    <div key={day} className="grid grid-cols-[34px_repeat(24,minmax(0,1fr))] items-center gap-1">
                      <span className="text-[9px] font-medium text-slate-500">{label}</span>
                      {Array.from({ length: 24 }, (_, hour) => {
                        const count = heatByHour.get(`${day}:${hour}`) ?? 0;
                        return (
                          <span
                            key={hour}
                            title={`${label} ${String(hour).padStart(2, "0")}:00 · ${count} errors`}
                            aria-label={`${label} at ${hour}:00: ${count} errors`}
                            className={clsx("h-4 rounded-[3px] transition-colors", heatColor(count))}
                          />
                        );
                      })}
                    </div>
                  ))}
                </div>
              </div>
              <div className="mt-4 flex items-center justify-end gap-1.5 text-[9px] text-slate-600">
                <span>Fewer</span>
                {HEAT_COLORS.map((color) => <span key={color} className={clsx("h-2.5 w-2.5 rounded-[3px]", color)} />)}
                <span>More</span>
              </div>
            </div>
          ) : (
            <div className="mt-5 flex min-h-[198px] flex-col items-center justify-center rounded-xl border border-dashed border-white/[0.08] bg-black/10 px-6 text-center">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/[0.07] bg-white/[0.025] text-slate-500">
                <Activity className="h-[18px] w-[18px]" />
              </div>
              <p className="mt-3 text-[12px] font-medium text-slate-300">No error activity yet</p>
              <p className="mt-1 max-w-xs text-[10px] leading-5 text-slate-600">When error logs arrive, their hourly pattern will show up here.</p>
            </div>
          )}
        </section>

        <section className="panel min-w-0 p-4 sm:p-5">
          <div className="flex items-center justify-between gap-4">
            <PanelHeading title="Noisiest clusters" detail="Groups with the most log events" />
            <button type="button" onClick={() => void mutate()} aria-label="Refresh clusters" className="rounded-lg p-2 text-slate-600 transition hover:bg-white/[0.05] hover:text-slate-300">
              <RefreshCw className="h-3.5 w-3.5" />
            </button>
          </div>
          {clusters.length ? (
            <div className="mt-5 space-y-1">
              {clusters.slice(0, 5).map((cluster, index) => {
                const maxCount = Math.max(...clusters.map((item) => item.log_count), 1);
                return (
                  <div key={cluster.id} className="rounded-xl px-2.5 py-3 transition hover:bg-white/[0.025]">
                    <div className="flex items-center gap-2.5">
                      <span className="w-4 shrink-0 font-mono text-[9px] text-slate-600">{String(index + 1).padStart(2, "0")}</span>
                      <span className="min-w-0 flex-1 truncate text-[11px] font-medium text-slate-300">{cluster.name}</span>
                      <span className={clsx("rounded-full border px-2 py-0.5 text-[8px] font-semibold uppercase tracking-[0.08em]", SEVERITY_STYLES[cluster.severity])}>{cluster.severity}</span>
                    </div>
                    <div className="ml-[26px] mt-2 flex items-center gap-2">
                      <div className="h-1 flex-1 overflow-hidden rounded-full bg-white/[0.06]">
                        <div className="h-full rounded-full bg-gradient-to-r from-teal-600 to-teal-300" style={{ width: `${Math.max(4, (cluster.log_count / maxCount) * 100)}%` }} />
                      </div>
                      <span className="w-14 text-right font-mono text-[9px] text-slate-500">{cluster.log_count.toLocaleString()}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="mt-5 flex min-h-[198px] flex-col items-center justify-center rounded-xl border border-dashed border-white/[0.08] bg-black/10 px-6 text-center">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/[0.07] bg-white/[0.025] text-slate-500">
                <Layers3 className="h-[18px] w-[18px]" />
              </div>
              <p className="mt-3 text-[12px] font-medium text-slate-300">Clusters appear as patterns emerge</p>
              <p className="mt-1 max-w-xs text-[10px] leading-5 text-slate-600">Ingest logs to group related events and see the busiest services.</p>
            </div>
          )}
        </section>
      </div>

      <section className="panel overflow-hidden">
        <div className="flex items-center justify-between gap-4 border-b border-white/[0.06] px-4 py-4 sm:px-5">
          <PanelHeading title="Recent incidents" detail="The latest issues detected across your services" />
          <span className="rounded-full border border-white/[0.07] bg-white/[0.025] px-2.5 py-1 text-[9px] font-medium text-slate-500">{incidents.length} shown</span>
        </div>
        {incidents.length ? (
          <div className="divide-y divide-white/[0.045]">
            {incidents.map((incident) => (
              <div key={incident.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3.5 transition hover:bg-white/[0.02] sm:px-5">
                <span className={clsx("h-2 w-2 shrink-0 rounded-full", incident.severity === "critical" ? "bg-rose-300" : incident.severity === "high" ? "bg-orange-300" : incident.severity === "medium" ? "bg-amber-200" : "bg-sky-300")} />
                <div className="min-w-[180px] flex-1">
                  <p className="truncate text-[11px] font-medium text-slate-200">{incident.title}</p>
                  <p className="mt-1 text-[9px] text-slate-600">{format(new Date(incident.detected_at), "MMM d, HH:mm")} <span className="px-1">·</span> {incident.log_count.toLocaleString()} logs</p>
                </div>
                <span className={clsx("rounded-full border px-2 py-1 text-[8px] font-semibold uppercase tracking-[0.08em]", SEVERITY_STYLES[incident.severity])}>{incident.severity}</span>
                <span className="min-w-[80px] text-right text-[9px] capitalize text-slate-500">{incident.status.replace("_", " ")}</span>
              </div>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center px-5 py-9 text-center">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/[0.07] bg-white/[0.025] text-slate-500">
              <AlertTriangle className="h-[18px] w-[18px]" />
            </div>
            <p className="mt-3 text-[12px] font-medium text-slate-300">No incidents detected</p>
            <p className="mt-1 text-[10px] text-slate-600">Your incident timeline will build as logs are analyzed.</p>
            <button type="button" onClick={onIngest} className="mt-4 inline-flex items-center gap-2 text-[10px] font-semibold text-teal-200 transition hover:text-teal-100">
              <UploadCloud className="h-3.5 w-3.5" /> Ingest your first logs <ArrowRight className="h-3 w-3" />
            </button>
          </div>
        )}
        {isLoading && !data && <div className="px-5 py-3 text-[10px] text-slate-600">Loading dashboard…</div>}
      </section>

      <p className="pb-2 text-center text-[9px] text-slate-700">Data refreshes automatically while the API is connected.</p>
    </section>
  );
}
