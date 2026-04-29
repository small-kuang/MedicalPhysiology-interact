"use client";

import { PvLoopResult, PvStageId } from "@/lib/physiology/pvLoopModel";
import { cn } from "@/lib/utils";

interface PvLoopChartProps {
  loop: PvLoopResult;
  activeStageId: PvStageId;
  progress: number;
  hoveredStageId: PvStageId | null;
  onHoverStage: (stageId: PvStageId | null) => void;
}

const CHART_WIDTH = 740;
const CHART_HEIGHT = 460;
const PAD_TOP = 26;
const PAD_RIGHT = 22;
const PAD_BOTTOM = 54;
const PAD_LEFT = 68;

function clamp01(value: number) {
  if (value < 0) return 0;
  if (value > 1) return 1;
  return value;
}

function valueToX(value: number, domain: [number, number]) {
  const [min, max] = domain;
  const ratio = (value - min) / (max - min);
  return PAD_LEFT + ratio * (CHART_WIDTH - PAD_LEFT - PAD_RIGHT);
}

function valueToY(value: number, domain: [number, number]) {
  const [min, max] = domain;
  const ratio = (value - min) / (max - min);
  return CHART_HEIGHT - PAD_BOTTOM - ratio * (CHART_HEIGHT - PAD_TOP - PAD_BOTTOM);
}

function segmentPath(
  points: PvLoopResult["stages"][number]["points"],
  volumeRange: [number, number],
  pressureRange: [number, number],
) {
  return points
    .map((point, index) => {
      const x = valueToX(point.volume, volumeRange);
      const y = valueToY(point.pressure, pressureRange);
      return `${index === 0 ? "M" : "L"} ${x.toFixed(2)} ${y.toFixed(2)}`;
    })
    .join(" ");
}

function pickPointAtRatio(
  points: PvLoopResult["stages"][number]["points"],
  ratio: number,
) {
  if (points.length === 0) {
    return { volume: 0, pressure: 0 };
  }
  const idx = Math.round(clamp01(ratio) * (points.length - 1));
  return points[idx];
}

function getStageDot(
  loop: PvLoopResult,
  stageId: PvStageId,
  progress: number,
  forceMidpoint = false,
) {
  const stage = loop.stages.find((item) => item.id === stageId) ?? loop.stages[0];
  if (!stage) {
    return null;
  }

  let localProgress = 0.5;
  if (!forceMidpoint) {
    const span = stage.endProgress - stage.startProgress;
    localProgress = span > 0 ? (progress - stage.startProgress) / span : 0.5;
  }

  return pickPointAtRatio(stage.points, localProgress);
}

export function PvLoopChart({
  loop,
  activeStageId,
  progress,
  hoveredStageId,
  onHoverStage,
}: PvLoopChartProps) {
  const stageForDisplayId = hoveredStageId ?? activeStageId;
  const stageForDisplay =
    loop.stages.find((stage) => stage.id === stageForDisplayId) ?? loop.stages[0];

  const dotPoint = getStageDot(loop, stageForDisplayId, progress, Boolean(hoveredStageId));

  const xTicks = [40, 60, 80, 100, 120, 140, 160];
  const yTickStep = loop.pressureRange[1] >= 180 ? 30 : 20;
  const yTicks = Array.from(
    { length: Math.floor(loop.pressureRange[1] / yTickStep) + 1 },
    (_, idx) => idx * yTickStep,
  );

  return (
    <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-[0_18px_44px_-32px_rgba(15,23,42,0.45)] sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-blue-700">
            PV Loop 主图
          </p>
          <h2 className="mt-2 text-xl font-semibold text-slate-900">
            左心室压力-容积环（教学简化模型）
          </h2>
        </div>
        <div className="rounded-xl border border-blue-100 bg-blue-50 px-3 py-2 text-right">
          <p className="text-xs text-blue-700">当前高亮阶段</p>
          <p className="text-sm font-semibold text-blue-900">{stageForDisplay?.name}</p>
        </div>
      </div>

      <div className="mt-5 rounded-2xl border border-slate-200 bg-slate-50/80 p-3">
        <svg
          viewBox={`0 0 ${CHART_WIDTH} ${CHART_HEIGHT}`}
          className="h-[420px] w-full"
          role="img"
          aria-label="左心室压力-容积环图"
          onMouseLeave={() => onHoverStage(null)}
        >
          <rect x={0} y={0} width={CHART_WIDTH} height={CHART_HEIGHT} fill="transparent" />

          {xTicks.map((tick) => (
            <g key={`x-${tick}`}>
              <line
                x1={valueToX(tick, loop.volumeRange)}
                x2={valueToX(tick, loop.volumeRange)}
                y1={PAD_TOP}
                y2={CHART_HEIGHT - PAD_BOTTOM}
                stroke="#e2e8f0"
                strokeDasharray="3 4"
              />
              <text
                x={valueToX(tick, loop.volumeRange)}
                y={CHART_HEIGHT - PAD_BOTTOM + 22}
                className="fill-slate-500 text-[11px]"
                textAnchor="middle"
              >
                {tick}
              </text>
            </g>
          ))}

          {yTicks.map((tick) => (
            <g key={`y-${tick}`}>
              <line
                x1={PAD_LEFT}
                x2={CHART_WIDTH - PAD_RIGHT}
                y1={valueToY(tick, loop.pressureRange)}
                y2={valueToY(tick, loop.pressureRange)}
                stroke="#e2e8f0"
                strokeDasharray="3 4"
              />
              <text
                x={PAD_LEFT - 10}
                y={valueToY(tick, loop.pressureRange) + 4}
                className="fill-slate-500 text-[11px]"
                textAnchor="end"
              >
                {tick}
              </text>
            </g>
          ))}

          <line
            x1={PAD_LEFT}
            x2={PAD_LEFT}
            y1={PAD_TOP}
            y2={CHART_HEIGHT - PAD_BOTTOM}
            stroke="#334155"
            strokeWidth={1.5}
          />
          <line
            x1={PAD_LEFT}
            x2={CHART_WIDTH - PAD_RIGHT}
            y1={CHART_HEIGHT - PAD_BOTTOM}
            y2={CHART_HEIGHT - PAD_BOTTOM}
            stroke="#334155"
            strokeWidth={1.5}
          />

          <text
            x={(PAD_LEFT + CHART_WIDTH - PAD_RIGHT) / 2}
            y={CHART_HEIGHT - 14}
            className="fill-slate-700 text-[12px] font-medium"
            textAnchor="middle"
          >
            左心室容积 (mL)
          </text>
          <text
            x={18}
            y={(PAD_TOP + CHART_HEIGHT - PAD_BOTTOM) / 2}
            transform={`rotate(-90 18 ${(PAD_TOP + CHART_HEIGHT - PAD_BOTTOM) / 2})`}
            className="fill-slate-700 text-[12px] font-medium"
            textAnchor="middle"
          >
            左心室压力 (mmHg)
          </text>

          {loop.stages.map((stage) => {
            const path = segmentPath(stage.points, loop.volumeRange, loop.pressureRange);
            const isActive = stage.id === stageForDisplayId;

            return (
              <g key={stage.id}>
                <path
                  d={path}
                  fill="none"
                  stroke={stage.color}
                  strokeWidth={isActive ? 4.2 : 2.6}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className={cn(
                    "transition-all duration-300",
                    isActive ? "opacity-100" : "opacity-50",
                  )}
                />
                <path
                  d={path}
                  fill="none"
                  stroke="transparent"
                  strokeWidth={14}
                  onMouseEnter={() => onHoverStage(stage.id)}
                />
              </g>
            );
          })}

          {dotPoint && (
            <circle
              cx={valueToX(dotPoint.volume, loop.volumeRange)}
              cy={valueToY(dotPoint.pressure, loop.pressureRange)}
              r={5.2}
              fill="#0f172a"
              stroke="#ffffff"
              strokeWidth={2}
            />
          )}

          {loop.eventNodes.map((node) => {
            const x = valueToX(node.point.volume, loop.volumeRange);
            const y = valueToY(node.point.pressure, loop.pressureRange);
            const isLeft = node.id === "aortic-close" || node.id === "mitral-open";
            return (
              <g key={node.id}>
                <circle cx={x} cy={y} r={4} fill="#ffffff" stroke="#1e293b" strokeWidth={2} />
                <line
                  x1={x}
                  y1={y}
                  x2={x + (isLeft ? -48 : 48)}
                  y2={y - 20}
                  stroke="#94a3b8"
                  strokeWidth={1.2}
                />
                <text
                  x={x + (isLeft ? -52 : 52)}
                  y={y - 24}
                  className="fill-slate-600 text-[11px] font-medium"
                  textAnchor={isLeft ? "end" : "start"}
                >
                  {node.label}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <div className="mt-4 rounded-2xl border border-slate-200 bg-slate-50/80 p-4">
        <p className="text-sm font-semibold text-slate-800">{stageForDisplay?.name}</p>
        <p className="mt-1 text-sm leading-6 text-slate-600">
          {stageForDisplay?.description}
        </p>
      </div>
    </section>
  );
}
