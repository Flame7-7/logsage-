"use client";

import { useState } from "react";
import { CircleAlert, CircleCheck, FileUp, LoaderCircle } from "lucide-react";
import Sidebar from "@/components/dashboard/Sidebar";
import IncidentPanel from "@/components/incidents/IncidentPanel";
import ClusterPanel from "@/components/incidents/ClusterPanel";
import LiveFeed from "@/components/logs/LiveFeed";
import UploadPanel from "@/components/logs/UploadPanel";
import AlertBanner from "@/components/dashboard/AlertBanner";
import ChartsPanel from "@/components/dashboard/ChartsPanel";
import { useMetrics } from "@/lib/api";
import { clsx } from "clsx";

type Tab = "overview" | "incidents" | "clusters" | "live" | "upload";

const PAGE_COPY: Record<Tab, { title: string; description: string }> = {
  overview: { title: "Overview", description: "A clear view of log health across your services." },
  incidents: { title: "Incidents", description: "Investigate issues and follow them through resolution." },
  clusters: { title: "Clusters", description: "Explore related events grouped by their patterns." },
  live: { title: "Live feed", description: "Watch incoming log events as they arrive." },
  upload: { title: "Ingest logs", description: "Bring in a log file or create a sample dataset." },
};

function ApiStatus() {
  const { data, error, isLoading } = useMetrics();
  const connected = Boolean(data);
  const label = connected ? "API connected" : isLoading ? "Connecting" : error ? "API offline" : "Waiting for API";

  return (
    <div className={clsx(
      "hidden items-center gap-2 rounded-full border px-3 py-1.5 text-[11px] font-medium sm:flex",
      connected ? "border-emerald-400/15 bg-emerald-400/[0.07] text-emerald-200" :
        error ? "border-amber-300/15 bg-amber-300/[0.06] text-amber-100" :
          "border-white/[0.08] bg-white/[0.03] text-slate-400"
    )}>
      {connected ? <CircleCheck className="h-3.5 w-3.5" /> : error ? <CircleAlert className="h-3.5 w-3.5" /> : <LoaderCircle className="h-3.5 w-3.5 animate-spin" />}
      {label}
    </div>
  );
}

export default function Home() {
  const [activeTab, setActiveTab] = useState<Tab>("overview");
  const copy = PAGE_COPY[activeTab];

  return (
    <div className="app-shell flex min-h-screen text-slate-100">
      <Sidebar activeTab={activeTab} onTabChange={setActiveTab} />

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-10 flex min-h-[76px] items-center justify-between gap-4 border-b border-white/[0.07] bg-[#0a131c]/90 px-4 backdrop-blur-xl sm:px-6 lg:px-9">
          <div className="min-w-0">
            <p className="mb-1 hidden text-[9px] font-semibold uppercase tracking-[0.19em] text-slate-600 sm:block">LogSage <span className="px-1 text-slate-700">/</span> Workspace</p>
            <div className="flex items-center gap-3">
              <h1 className="truncate text-[18px] font-semibold tracking-[-0.035em] text-slate-100 sm:text-[20px]">{copy.title}</h1>
              {activeTab === "overview" && <ApiStatus />}
            </div>
          </div>
          <button
            type="button"
            onClick={() => setActiveTab("upload")}
            className="inline-flex shrink-0 items-center gap-2 rounded-xl border border-teal-200/20 bg-teal-200/[0.09] px-3 py-2.5 text-xs font-semibold text-teal-100 transition hover:border-teal-200/35 hover:bg-teal-200/[0.14] sm:px-4 sm:text-[13px]"
          >
            <FileUp className="h-4 w-4" />
            <span className="hidden sm:inline">Ingest logs</span>
          </button>
        </header>

        <AlertBanner />

        <main className="page-canvas min-h-0 flex-1 overflow-y-auto p-4 sm:p-6 lg:p-9">
          <div className="mx-auto w-full max-w-[1440px] animate-fade-in">
            {activeTab !== "overview" && (
              <p className="mb-6 max-w-2xl text-[13px] leading-6 text-slate-500">{copy.description}</p>
            )}
            {activeTab === "overview" && <ChartsPanel onIngest={() => setActiveTab("upload")} />}
            {activeTab === "incidents" && <IncidentPanel />}
            {activeTab === "clusters" && <ClusterPanel />}
            {activeTab === "live" && <LiveFeed />}
            {activeTab === "upload" && <UploadPanel />}
          </div>
        </main>
      </div>
    </div>
  );
}
