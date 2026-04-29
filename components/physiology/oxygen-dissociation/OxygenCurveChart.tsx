"use client";

import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  OxygenCurvePoint,
  OxygenCurveResult,
  ShiftDirection,
  getTeachingHintByPo2,
} from "@/lib/physiology/oxygenCurveModel";

interface OxygenCurveChartProps {
  curve: OxygenCurveResult;
}

interface TooltipPayloadItem {
  value?: number;
  dataKey?: string;
  color?: string;
}

interface TooltipProps {
  active?: boolean;
  payload?: TooltipPayloadItem[];
  label?: number;
}

function shiftLabel(shift: ShiftDirection) {
  if (shift === "left") return "左移";
  if (shift === "right") return "右移";
  return "基本不变";
}

function CustomTooltip({
  active,
  payload,
  label,
  shiftDirection,
}: TooltipProps & { shiftDirection: ShiftDirection }) {
  if (!active || !payload?.length || label === undefined) {
    return null;
  }

  const baseline = payload.find((item) => item.dataKey === "baselineSaturation")?.value ?? 0;
  const interactive =
    payload.find((item) => item.dataKey === "interactiveSaturation")?.value ?? 0;
  const hint = getTeachingHintByPo2(Number(label), shiftDirection);

  return (
    <div className="rounded-xl border border-slate-200 bg-white/95 p-3 text-xs shadow-md">
      <p className="font-semibold text-slate-900">PO₂：{Number(label).toFixed(0)} mmHg</p>
      <p className="mt-1 text-slate-600">基线饱和度：{Number(baseline).toFixed(1)}%</p>
      <p className="text-blue-700">当前饱和度：{Number(interactive).toFixed(1)}%</p>
      <p className="mt-1 text-slate-500">{hint}</p>
    </div>
  );
}

export function OxygenCurveChart({ curve }: OxygenCurveChartProps) {
  return (
    <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-[0_18px_44px_-32px_rgba(15,23,42,0.45)] sm:p-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-blue-700">
            交互图表
          </p>
          <h3 className="mt-2 text-xl font-semibold text-slate-900">
            Hb-O₂ 解离曲线（教学近似模型）
          </h3>
        </div>
        <div className="rounded-xl border border-blue-100 bg-blue-50 px-3 py-2 text-xs">
          <p className="text-blue-700">当前方向：{shiftLabel(curve.shiftDirection)}</p>
          <p className="font-semibold text-blue-900">P50：{curve.effectiveP50.toFixed(2)} mmHg</p>
        </div>
      </div>

      <div className="mt-5 h-[420px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={curve.points as OxygenCurvePoint[]} margin={{ top: 10, right: 18, left: 8, bottom: 10 }}>
            <CartesianGrid stroke="#e2e8f0" strokeDasharray="4 4" />
            <XAxis
              type="number"
              dataKey="po2"
              domain={[0, 120]}
              tick={{ fill: "#64748b", fontSize: 12 }}
              label={{
                value: "PO₂ (mmHg)",
                position: "insideBottom",
                offset: -3,
                fill: "#64748b",
                fontSize: 12,
              }}
            />
            <YAxis
              domain={[0, 100]}
              tick={{ fill: "#64748b", fontSize: 12 }}
              label={{
                value: "Hb 氧饱和度 (%)",
                angle: -90,
                position: "insideLeft",
                fill: "#64748b",
                fontSize: 12,
              }}
            />
            <Tooltip content={<CustomTooltip shiftDirection={curve.shiftDirection} />} />
            <Legend />

            <ReferenceLine
              y={50}
              stroke="#94a3b8"
              strokeDasharray="4 4"
              label={{ value: "50% 饱和度", fill: "#64748b", fontSize: 11 }}
            />
            <ReferenceLine
              x={curve.baselineP50}
              stroke="#60a5fa"
              strokeDasharray="4 4"
              label={{ value: "基线 P50", fill: "#1d4ed8", fontSize: 11, position: "insideTopLeft" }}
            />
            <ReferenceLine
              x={curve.effectiveP50}
              stroke="#ef4444"
              strokeDasharray="4 4"
              label={{ value: "当前 P50", fill: "#b91c1c", fontSize: 11, position: "insideTopRight" }}
            />

            <Line
              type="monotone"
              dataKey="baselineSaturation"
              name="基线曲线"
              stroke="#64748b"
              strokeWidth={2.2}
              strokeDasharray="6 4"
              dot={false}
              isAnimationActive={false}
            />
            <Line
              type="monotone"
              dataKey="interactiveSaturation"
              name="当前曲线"
              stroke="#2563eb"
              strokeWidth={3}
              dot={false}
              animationDuration={320}
              animationEasing="ease-in-out"
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}
