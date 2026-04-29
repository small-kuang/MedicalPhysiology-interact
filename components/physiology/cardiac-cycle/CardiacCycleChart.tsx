"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Area,
  CartesianGrid,
  Label,
  Line,
  LineChart,
  ReferenceArea,
  ReferenceDot,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { cn } from "@/lib/utils";
import { CardiacCyclePoint, CardiacPhase } from "@/types/physiology";

interface CardiacCycleChartProps {
  data: CardiacCyclePoint[];
  currentTime: number;
  currentPoint: CardiacCyclePoint;
  phases: CardiacPhase[];
}

type SeriesKey =
  | "leftAtrialPressure"
  | "leftVentricularPressure"
  | "aorticPressure"
  | "leftVentricularVolume";

interface SeriesConfig {
  key: SeriesKey;
  name: string;
  color: string;
  yAxisId: "pressure" | "volume";
}

const SERIES_CONFIG: SeriesConfig[] = [
  {
    key: "leftAtrialPressure",
    name: "左心房压",
    color: "#0ea5e9",
    yAxisId: "pressure",
  },
  {
    key: "leftVentricularPressure",
    name: "左心室压",
    color: "#ef4444",
    yAxisId: "pressure",
  },
  {
    key: "aorticPressure",
    name: "主动脉压",
    color: "#f97316",
    yAxisId: "pressure",
  },
  {
    key: "leftVentricularVolume",
    name: "左心室容积",
    color: "#10b981",
    yAxisId: "volume",
  },
];

function shortPhaseName(name: string) {
  const map: Record<string, string> = {
    心房收缩期: "房缩",
    等容收缩期: "等容收缩",
    快速射血期: "快射血",
    减慢射血期: "慢射血",
    等容舒张期: "等容舒张",
    快速充盈期: "快充盈",
    减慢充盈期: "慢充盈",
    舒张末过渡期: "末过渡",
  };

  return map[name] ?? name;
}

export function CardiacCycleChart({
  data,
  currentTime,
  currentPoint,
  phases,
}: CardiacCycleChartProps) {
  const [mounted, setMounted] = useState(false);
  const [activeSeries, setActiveSeries] = useState<SeriesKey | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  const xTicks = useMemo(() => [...phases.map((phase) => phase.start), 1], [phases]);

  const startLabelMap = useMemo(() => {
    const map = new Map<number, string>();
    phases.forEach((phase) => map.set(phase.start, shortPhaseName(phase.name)));
    map.set(1, "1.00");
    return map;
  }, [phases]);

  const activeConfig = useMemo(
    () => SERIES_CONFIG.find((series) => series.key === activeSeries) ?? null,
    [activeSeries],
  );

  const highlightData = useMemo(() => {
    if (!activeConfig) {
      return data;
    }

    return data.map((point) => ({
      ...point,
      activeAreaValue: point.t <= currentTime ? point[activeConfig.key] : null,
    }));
  }, [activeConfig, currentTime, data]);

  return (
    <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-[0_20px_45px_-34px_rgba(15,23,42,0.45)] sm:p-6">
      <div className="flex items-end justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-indigo-700">
            压力-容积同步曲线
          </p>
          <h2 className="mt-2 text-xl font-semibold text-slate-900">
            当前时刻与全周期曲线联动
          </h2>
        </div>
        <p className="text-xs text-slate-500">当前时间：{currentTime.toFixed(3)}</p>
      </div>

      <div className="mt-5 h-[430px] w-full">
        {mounted ? (
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={highlightData} margin={{ left: 8, right: 16, top: 12, bottom: 80 }}>
              <CartesianGrid stroke="#e2e8f0" strokeDasharray="4 4" />

              {phases.map((phase, index) => (
                <ReferenceArea
                  key={phase.id}
                  x1={phase.start}
                  x2={phase.end}
                  fill={index % 2 === 0 ? "#f8fafc" : "#f1f5f9"}
                  fillOpacity={0.22}
                  ifOverflow="extendDomain"
                />
              ))}

              <XAxis
                type="number"
                dataKey="t"
                domain={[0, 1]}
                ticks={xTicks}
                interval={0}
                angle={-28}
                textAnchor="end"
                height={70}
                tick={{ fill: "#64748b", fontSize: 11 }}
                tickFormatter={(value: number) =>
                  startLabelMap.get(Number(value.toFixed(2))) ?? Number(value).toFixed(2)
                }
              >
                <Label
                  value="心动周期过程（归一化时间）"
                  offset={12}
                  position="insideBottom"
                  style={{ fill: "#64748b", fontSize: 12 }}
                />
              </XAxis>

              <YAxis
                yAxisId="pressure"
                domain={[0, 140]}
                tick={{ fill: "#64748b", fontSize: 12 }}
                label={{
                  value: "压力 (mmHg)",
                  angle: -90,
                  position: "insideLeft",
                  fill: "#64748b",
                  fontSize: 12,
                }}
              />
              <YAxis
                yAxisId="volume"
                orientation="right"
                domain={[40, 140]}
                tick={{ fill: "#64748b", fontSize: 12 }}
                label={{
                  value: "容积 (mL)",
                  angle: 90,
                  position: "insideRight",
                  fill: "#64748b",
                  fontSize: 12,
                }}
              />

              <Tooltip
                contentStyle={{
                  borderRadius: 12,
                  borderColor: "#cbd5e1",
                  fontSize: 12,
                }}
                labelFormatter={(label) => `t = ${Number(label).toFixed(3)}`}
              />

              {phases.slice(1).map((phase) => (
                <ReferenceLine
                  key={`${phase.id}-line`}
                  x={phase.start}
                  stroke="#cbd5e1"
                  strokeDasharray="3 3"
                />
              ))}
              <ReferenceLine x={currentTime} stroke="#0f172a" strokeWidth={1.6} />

              {activeConfig && (
                <Area
                  yAxisId={activeConfig.yAxisId}
                  dataKey="activeAreaValue"
                  stroke="none"
                  fill={activeConfig.color}
                  fillOpacity={0.16}
                  isAnimationActive={false}
                />
              )}

              {SERIES_CONFIG.map((series) => {
                const dimmed = activeSeries !== null && activeSeries !== series.key;
                return (
                  <Line
                    key={series.key}
                    yAxisId={series.yAxisId}
                    type="monotone"
                    dataKey={series.key}
                    name={series.name}
                    stroke={series.color}
                    strokeWidth={dimmed ? 1.7 : 2.5}
                    strokeOpacity={dimmed ? 0.25 : 1}
                    dot={false}
                    isAnimationActive={false}
                  />
                );
              })}

              {SERIES_CONFIG.map((series) => (
                <ReferenceDot
                  key={`dot-${series.key}`}
                  yAxisId={series.yAxisId}
                  x={currentPoint.t}
                  y={currentPoint[series.key]}
                  fill={series.color}
                  stroke="#ffffff"
                  strokeWidth={1.5}
                  r={4.3}
                />
              ))}
            </LineChart>
          </ResponsiveContainer>
        ) : (
          <div className="grid h-full place-items-center rounded-2xl border border-slate-200 bg-slate-50 text-sm text-slate-500">
            正在加载曲线图...
          </div>
        )}
      </div>

      <div className="mt-2 rounded-2xl border border-slate-200 bg-slate-50/85 p-3">
        <p className="text-xs font-semibold text-slate-500">曲线聚焦</p>
        <div className="mt-2 flex flex-wrap gap-2">
          <button
            type="button"
            className={cn(
              "rounded-full border px-3 py-1.5 text-xs font-medium transition-colors",
              activeSeries === null
                ? "border-slate-400 bg-slate-200 text-slate-700"
                : "border-slate-200 bg-white text-slate-600 hover:bg-slate-100",
            )}
            onClick={() => setActiveSeries(null)}
          >
            全部显示
          </button>
          {SERIES_CONFIG.map((series) => (
            <button
              key={series.key}
              type="button"
              className={cn(
                "rounded-full border px-3 py-1.5 text-xs font-medium transition-colors",
                activeSeries === series.key
                  ? "border-transparent text-white"
                  : "border-slate-200 bg-white text-slate-600 hover:bg-slate-100",
              )}
              style={activeSeries === series.key ? { backgroundColor: series.color } : undefined}
              onClick={() => setActiveSeries(series.key)}
            >
              {series.name}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
