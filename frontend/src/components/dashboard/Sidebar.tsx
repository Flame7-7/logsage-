"use client";

import {
  Activity,
  AlertTriangle,
  BarChart3,
  Layers3,
  Radio,
  Upload,
  Zap,
} from "lucide-react";
import { clsx } from "clsx";

type Tab = "overview" | "incidents" | "clusters" | "live" | "upload";

interface Props {
  activeTab: Tab;
  onTabChange: (tab: Tab) => void;
}

const NAV_ITEMS: { id: Tab; icon: React.ElementType; label: string }[] = [
  { id: "overview", icon: BarChart3, label: "Overview" },
  { id: "incidents", icon: AlertTriangle, label: "Incidents" },
  { id: "clusters", icon: Layers3, label: "Clusters" },
  { id: "live", icon: Radio, label: "Live feed" },
  { id: "upload", icon: Upload, label: "Ingest logs" },
];

export default function Sidebar({ activeTab, onTabChange }: Props) {
  return (
    <aside className="z-20 flex h-screen w-[72px] shrink-0 flex-col border-r border-white/[0.07] bg-[#0b141d] md:w-[232px]">
      <div className="flex h-[76px] items-center gap-3 border-b border-white/[0.07] px-3 md:px-5">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-teal-300/20 bg-teal-300/[0.09] text-teal-200 shadow-[0_0_28px_rgba(45,212,191,0.08)]">
          <Zap className="h-[18px] w-[18px]" strokeWidth={2.2} />
        </div>
        <div className="hidden min-w-0 md:block">
          <div className="text-[15px] font-semibold tracking-[-0.03em] text-slate-100">LogSage</div>
          <div className="mt-0.5 text-[9px] font-semibold uppercase tracking-[0.18em] text-slate-500">Log intelligence</div>
        </div>
      </div>

      <nav aria-label="Main navigation" className="flex-1 px-2 py-6 md:px-3">
        <p className="mb-2 hidden px-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-600 md:block">Workspace</p>
        <div className="space-y-1">
          {NAV_ITEMS.map(({ id, icon: Icon, label }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                aria-label={label}
                aria-current={active ? "page" : undefined}
                onClick={() => onTabChange(id)}
                className={clsx(
                  "group relative flex w-full items-center justify-center gap-3 rounded-xl px-2 py-3 text-left text-[13px] font-medium transition-colors md:justify-start md:px-3",
                  active
                    ? "bg-teal-300/[0.09] text-teal-100"
                    : "text-slate-400 hover:bg-white/[0.045] hover:text-slate-100"
                )}
              >
                {active && <span className="absolute inset-y-2 left-0 w-[2px] rounded-full bg-teal-300" />}
                <Icon className={clsx("h-[17px] w-[17px] shrink-0", active ? "text-teal-200" : "text-slate-500 group-hover:text-slate-300")} strokeWidth={1.8} />
                <span className="hidden md:block">{label}</span>
                {id === "live" && (
                  <span className="ml-auto hidden h-1.5 w-1.5 rounded-full bg-slate-600 md:block" />
                )}
              </button>
            );
          })}
        </div>
      </nav>

      <div className="border-t border-white/[0.07] p-3 md:p-4">
        <div className="flex items-center justify-center gap-3 rounded-xl bg-white/[0.025] px-2 py-3 md:justify-start md:px-3">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/[0.07] bg-slate-900 text-slate-400">
            <Activity className="h-4 w-4" strokeWidth={1.8} />
          </div>
          <div className="hidden min-w-0 md:block">
            <p className="text-[11px] font-medium text-slate-300">Local workspace</p>
            <p className="mt-0.5 text-[10px] text-slate-600">LogSage · v1.0.0</p>
          </div>
        </div>
      </div>
    </aside>
  );
}
