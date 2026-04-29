"use client";

import {
  OxygenCurveResult,
  getOxygenTrendByShift,
} from "@/lib/physiology/oxygenCurveModel";
import { cn } from "@/lib/utils";

interface OxygenCurveMetricsProps {
  curve: OxygenCurveResult;
}

function shiftLabel(direction: OxygenCurveResult["shiftDirection"]) {
  if (direction === "left") return "左移";
  if (direction === "right") return "右移";
  return "基本不变";
}

export function OxygenCurveMetrics({ curve }: OxygenCurveMetricsProps) {
  const trend = getOxygenTrendByShift(curve.shiftDirection);
  const delta = curve.deltaP50;
  const deltaLabel = delta === 0 ? "0.00" : `${delta > 0 ? "+" : ""}${delta.toFixed(2)}`;

  return (
    <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-[0_18px_44px_-32px_rgba(15,23,42,0.45)] sm:p-6">
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-emerald-700">
        关键读数
      </p>
      <h3 className="mt-2 text-lg font-semibold text-slate-900">P50 与氧合趋势</h3>

      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        <article className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 transition-all duration-300">
          <p className="text-xs text-slate-500">当前 P50</p>
          <p className="mt-1 text-2xl font-semibold text-slate-900">
            {curve.effectiveP50.toFixed(2)}
            <span className="ml-1 text-sm font-medium text-slate-500">mmHg</span>
          </p>
        </article>
        <article className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 transition-all duration-300">
          <p className="text-xs text-slate-500">相对基线变化</p>
          <p
            className={cn(
              "mt-1 text-2xl font-semibold",
              delta > 0 ? "text-rose-700" : delta < 0 ? "text-blue-700" : "text-slate-900",
            )}
          >
            {deltaLabel}
            <span className="ml-1 text-sm font-medium text-slate-500">mmHg</span>
          </p>
        </article>
        <article className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 transition-all duration-300">
          <p className="text-xs text-slate-500">曲线方向</p>
          <p className="mt-1 text-2xl font-semibold text-slate-900">{shiftLabel(curve.shiftDirection)}</p>
        </article>
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <article className="rounded-2xl border border-blue-200 bg-blue-50 p-4">
          <p className="text-xs font-semibold text-blue-700">肺部摄氧趋势</p>
          <p className="mt-1 text-lg font-semibold text-blue-900">{trend.lungUptake}</p>
          <p className="mt-1 text-xs text-blue-800/85">高 PO₂ 环境下 Hb 结合氧能力提示。</p>
        </article>
        <article className="rounded-2xl border border-rose-200 bg-rose-50 p-4">
          <p className="text-xs font-semibold text-rose-700">组织释氧趋势</p>
          <p className="mt-1 text-lg font-semibold text-rose-900">{trend.tissueRelease}</p>
          <p className="mt-1 text-xs text-rose-800/85">低 PO₂ 组织端释放氧能力提示。</p>
        </article>
      </div>
    </section>
  );
}
