"use client";

import { PvLoopMetrics as Metrics } from "@/lib/physiology/pvLoopModel";

interface PvLoopMetricsProps {
  metrics: Metrics;
}

const metricItems = [
  {
    key: "edv",
    label: "EDV",
    unit: "mL",
    hint: "舒张末期容积",
  },
  {
    key: "esv",
    label: "ESV",
    unit: "mL",
    hint: "收缩末期容积",
  },
  {
    key: "sv",
    label: "SV",
    unit: "mL",
    hint: "搏出量",
  },
  {
    key: "ef",
    label: "EF",
    unit: "%",
    hint: "射血分数",
  },
  {
    key: "peakPressure",
    label: "Peak Pressure",
    unit: "mmHg",
    hint: "峰值压力",
  },
] as const;

export function PvLoopMetrics({ metrics }: PvLoopMetricsProps) {
  return (
    <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-[0_18px_44px_-32px_rgba(15,23,42,0.45)] sm:p-6">
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-emerald-700">
        基础数值
      </p>
      <h3 className="mt-2 text-lg font-semibold text-slate-900">PV Loop 关键指标</h3>

      <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
        {metricItems.map((item) => {
          const value = metrics[item.key];
          return (
            <article
              key={item.key}
              className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 transition-all duration-300"
            >
              <p className="text-xs text-slate-500">{item.label}</p>
              <p className="mt-1 text-2xl font-semibold tracking-tight text-slate-900">
                {value.toFixed(1)}
                <span className="ml-1 text-sm font-medium text-slate-500">{item.unit}</span>
              </p>
              <p className="mt-1 text-xs text-slate-500">{item.hint}</p>
            </article>
          );
        })}
      </div>
    </section>
  );
}
