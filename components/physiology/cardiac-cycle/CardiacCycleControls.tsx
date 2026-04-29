import { Button } from "@/components/ui/Button";
import { CardiacTrendSnapshot } from "@/lib/physiology/cardiacCycle";
import { CardiacCyclePoint, CardiacPhase } from "@/types/physiology";
import { cn } from "@/lib/utils";

interface CardiacCycleControlsProps {
  time: number;
  speed: number;
  isPlaying: boolean;
  phases: CardiacPhase[];
  chartData: CardiacCyclePoint[];
  currentPhaseId: string;
  currentPoint: CardiacCyclePoint;
  trendSnapshot: CardiacTrendSnapshot;
  onTogglePlay: () => void;
  onReset: () => void;
  onTimeChange: (time: number) => void;
  onSpeedChange: (speed: number) => void;
  onPhaseJump: (phaseStart: number) => void;
}

type MetricKey =
  | "leftAtrialPressure"
  | "leftVentricularPressure"
  | "aorticPressure"
  | "leftVentricularVolume";

interface MetricConfig {
  key: MetricKey;
  name: string;
  unit: string;
  color: string;
  min: number;
  max: number;
}

const speedOptions = [0.5, 1, 1.5, 2];

const METRIC_CONFIGS: MetricConfig[] = [
  {
    key: "leftAtrialPressure",
    name: "左心房压",
    unit: "mmHg",
    color: "#0ea5e9",
    min: 5,
    max: 16,
  },
  {
    key: "leftVentricularPressure",
    name: "左心室压",
    unit: "mmHg",
    color: "#ef4444",
    min: 0,
    max: 140,
  },
  {
    key: "aorticPressure",
    name: "主动脉压",
    unit: "mmHg",
    color: "#f97316",
    min: 60,
    max: 130,
  },
  {
    key: "leftVentricularVolume",
    name: "左心室容积",
    unit: "mL",
    color: "#10b981",
    min: 45,
    max: 140,
  },
];

function normalize(value: number, min: number, max: number) {
  if (max <= min) {
    return 0;
  }
  const normalized = (value - min) / (max - min);
  if (normalized < 0) return 0;
  if (normalized > 1) return 1;
  return normalized;
}

function sparklinePath(
  data: CardiacCyclePoint[],
  key: MetricKey,
  min: number,
  max: number,
  width: number,
  height: number,
) {
  if (data.length === 0) {
    return "";
  }

  return data
    .map((point, index) => {
      const x = (index / (data.length - 1)) * width;
      const y = height - normalize(point[key], min, max) * height;
      return `${index === 0 ? "M" : "L"} ${x.toFixed(2)} ${y.toFixed(2)}`;
    })
    .join(" ");
}

function trendColor(direction: "up" | "down" | "steady") {
  if (direction === "up") {
    return "text-rose-600";
  }
  if (direction === "down") {
    return "text-sky-700";
  }
  return "text-slate-500";
}

function metricTrend(metric: MetricKey, trendSnapshot: CardiacTrendSnapshot) {
  switch (metric) {
    case "leftAtrialPressure":
      return trendSnapshot.leftAtrialPressure;
    case "leftVentricularPressure":
      return trendSnapshot.leftVentricularPressure;
    case "aorticPressure":
      return trendSnapshot.aorticPressure;
    case "leftVentricularVolume":
      return trendSnapshot.leftVentricularVolume;
    default:
      return trendSnapshot.leftAtrialPressure;
  }
}

function shortPhaseLabel(name: string) {
  if (name === "舒张末过渡期") {
    return "末过渡";
  }
  return name.replace("期", "");
}

export function CardiacCycleControls({
  time,
  speed,
  isPlaying,
  phases,
  chartData,
  currentPhaseId,
  currentPoint,
  trendSnapshot,
  onTogglePlay,
  onReset,
  onTimeChange,
  onSpeedChange,
  onPhaseJump,
}: CardiacCycleControlsProps) {
  const sparklineWidth = 138;
  const sparklineHeight = 34;
  const currentPhaseIndex = Math.max(
    0,
    phases.findIndex((phase) => phase.id === currentPhaseId),
  );
  const currentPhase = phases[currentPhaseIndex] ?? phases[0];
  const prevPhase = phases[(currentPhaseIndex - 1 + phases.length) % phases.length];
  const nextPhase = phases[(currentPhaseIndex + 1) % phases.length];

  return (
    <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-[0_20px_45px_-34px_rgba(15,23,42,0.45)] sm:p-6">
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-blue-700">
        连续控制与状态
      </p>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <Button onClick={onTogglePlay}>{isPlaying ? "暂停" : "播放"}</Button>
        <Button variant="secondary" onClick={onReset}>
          重置
        </Button>
        <div className="ml-auto flex gap-2">
          {speedOptions.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => onSpeedChange(item)}
              className={cn(
                "rounded-xl border px-2.5 py-1.5 text-xs font-medium transition-colors",
                item === speed
                  ? "border-blue-300 bg-blue-50 text-blue-700"
                  : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50",
              )}
            >
              {item}x
            </button>
          ))}
        </div>
      </div>

      <div className="mt-5">
        <div className="flex items-center justify-between text-xs text-slate-500">
          <span>时间轴（0 - 1）</span>
          <span>{time.toFixed(3)}</span>
        </div>
        <input
          className="mt-2 h-2 w-full cursor-pointer appearance-none rounded-full bg-slate-200 accent-blue-600"
          type="range"
          min={0}
          max={1}
          step={0.001}
          value={time}
          onChange={(event) => onTimeChange(Number(event.target.value))}
        />
        <div className="mt-3 rounded-xl border border-slate-200 bg-slate-50 p-2">
          <div className="mb-2 flex items-center justify-between text-[11px] text-slate-500">
            <span>周期分段定位条（可点击）</span>
            <span>
              {String(currentPhaseIndex + 1).padStart(2, "0")} /{" "}
              {String(phases.length).padStart(2, "0")}
            </span>
          </div>
          <div className="relative">
            <div className="flex h-8 overflow-hidden rounded-lg border border-slate-200 bg-white">
              {phases.map((phase, index) => {
                const isActive = phase.id === currentPhaseId;
                return (
                  <button
                    key={`${phase.id}-timeline`}
                    type="button"
                    onClick={() => onPhaseJump(phase.start)}
                    className={cn(
                      "relative grid place-items-center text-[11px] font-medium transition-colors",
                      isActive
                        ? "bg-cyan-100 text-cyan-800"
                        : "bg-white text-slate-600 hover:bg-slate-100",
                    )}
                    style={{ flexBasis: `${(phase.end - phase.start) * 100}%` }}
                    title={`${index + 1}. ${phase.name}`}
                  >
                    {index + 1}
                  </button>
                );
              })}
            </div>
            <div
              className="pointer-events-none absolute -top-1 h-10 w-[2px] rounded bg-slate-900/70"
              style={{ left: `calc(${(time * 100).toFixed(2)}% - 1px)` }}
            />
          </div>
        </div>
      </div>

      <div className="mt-5">
        <p className="text-xs text-slate-500">阶段跳转（平滑过渡）</p>
        <div className="mt-2 grid gap-2 rounded-xl border border-slate-200 bg-slate-50 p-2 text-xs text-slate-600">
          <p>
            上一期：<span className="font-semibold text-slate-800">{prevPhase?.name}</span>
          </p>
          <p>
            当前期：<span className="font-semibold text-cyan-700">{currentPhase?.name}</span>
          </p>
          <p>
            下一期：<span className="font-semibold text-slate-800">{nextPhase?.name}</span>
          </p>
        </div>
        <div className="mt-2 flex flex-wrap gap-2">
          {phases.map((phase, index) => (
            <button
              key={phase.id}
              type="button"
              onClick={() => onPhaseJump(phase.start)}
              className={cn(
                "rounded-xl border px-2.5 py-1.5 text-xs font-medium transition-colors",
                phase.id === currentPhaseId
                  ? "border-cyan-300 bg-cyan-50 text-cyan-700"
                  : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50",
              )}
            >
              {String(index + 1).padStart(2, "0")} {shortPhaseLabel(phase.name)}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-6 rounded-2xl border border-slate-200 bg-slate-50/85 p-4">
        <h3 className="text-sm font-semibold text-slate-800">实时趋势卡</h3>
        <dl className="mt-3 grid gap-3">
          {METRIC_CONFIGS.map((metric) => {
            const trend = metricTrend(metric.key, trendSnapshot);
            const value = currentPoint[metric.key];
            const path = sparklinePath(
              chartData,
              metric.key,
              metric.min,
              metric.max,
              sparklineWidth,
              sparklineHeight,
            );
            const currentY =
              sparklineHeight -
              normalize(value, metric.min, metric.max) * sparklineHeight;
            const currentX = time * sparklineWidth;

            return (
              <div key={metric.key} className="rounded-xl border border-slate-200 bg-white p-2.5">
                <div className="flex items-center justify-between">
                  <dt className="text-xs text-slate-500">{metric.name}</dt>
                  <dd className="text-sm font-semibold text-slate-900">
                    {value.toFixed(1)} {metric.unit}
                  </dd>
                </div>
                <div className="mt-1 flex items-center justify-between text-xs">
                  <p className={cn("font-semibold", trendColor(trend.direction))}>
                    {trend.symbol} {trend.dynamicLabel}
                  </p>
                  <p className="text-slate-400">{trend.phaseHint}</p>
                </div>

                <svg
                  viewBox={`0 0 ${sparklineWidth} ${sparklineHeight}`}
                  className="mt-1 h-9 w-full"
                  role="img"
                  aria-label={`${metric.name}小趋势曲线`}
                >
                  <path d={path} fill="none" stroke={metric.color} strokeWidth={1.8} />
                  <line
                    x1={currentX}
                    y1={0}
                    x2={currentX}
                    y2={sparklineHeight}
                    stroke="#94a3b8"
                    strokeWidth={1}
                    strokeDasharray="3 2"
                  />
                  <circle
                    cx={currentX}
                    cy={currentY}
                    r={3.2}
                    fill={metric.color}
                    stroke="#ffffff"
                    strokeWidth={1}
                  />
                </svg>
              </div>
            );
          })}
        </dl>
      </div>
    </section>
  );
}
