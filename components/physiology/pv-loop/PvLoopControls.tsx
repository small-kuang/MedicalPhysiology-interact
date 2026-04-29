"use client";

import { Button } from "@/components/ui/Button";
import { PvLoopParams, PvStageId, PvStageSegment } from "@/lib/physiology/pvLoopModel";
import { cn } from "@/lib/utils";

interface PvLoopControlsProps {
  params: PvLoopParams;
  isPlaying: boolean;
  progress: number;
  activeStageId: PvStageId;
  stages: PvStageSegment[];
  onTogglePlay: () => void;
  onProgressChange: (value: number) => void;
  onChangeParam: (key: keyof PvLoopParams, value: number) => void;
  onResetParam: (key: keyof PvLoopParams) => void;
  onResetAll: () => void;
}

interface ControlMeta {
  key: keyof PvLoopParams;
  label: string;
  helper: string;
}

const CONTROLS: ControlMeta[] = [
  {
    key: "preload",
    label: "前负荷 preload",
    helper: "主要影响 EDV（舒张末容积）与环宽度",
  },
  {
    key: "afterload",
    label: "后负荷 afterload",
    helper: "主要影响等容收缩压力与 ESV",
  },
  {
    key: "contractility",
    label: "收缩性 contractility",
    helper: "主要影响 ESPVR 趋势与射血充分程度",
  },
];

export function PvLoopControls({
  params,
  isPlaying,
  progress,
  activeStageId,
  stages,
  onTogglePlay,
  onProgressChange,
  onChangeParam,
  onResetParam,
  onResetAll,
}: PvLoopControlsProps) {
  const activeStage = stages.find((stage) => stage.id === activeStageId) ?? stages[0];

  return (
    <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-[0_18px_44px_-32px_rgba(15,23,42,0.45)] sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-indigo-700">
            参数控制
          </p>
          <h3 className="mt-1 text-lg font-semibold text-slate-900">教学参数滑块</h3>
        </div>
        <Button variant="secondary" onClick={onResetAll}>
          全部重置
        </Button>
      </div>

      <div className="mt-4 rounded-2xl border border-slate-200 bg-slate-50/80 p-4">
        <div className="flex items-center justify-between">
          <p className="text-xs text-slate-500">周期播放</p>
          <button
            type="button"
            onClick={onTogglePlay}
            className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100"
          >
            {isPlaying ? "暂停" : "播放"}
          </button>
        </div>
        <input
          type="range"
          min={0}
          max={1}
          step={0.001}
          value={progress}
          onChange={(event) => onProgressChange(Number(event.target.value))}
          className="mt-3 h-2 w-full cursor-pointer appearance-none rounded-full bg-slate-200 accent-indigo-600"
        />
        <div className="mt-2 flex items-center justify-between text-xs text-slate-500">
          <span>当前阶段</span>
          <span className="font-semibold text-indigo-700">{activeStage?.name}</span>
        </div>
      </div>

      <div className="mt-4 space-y-4">
        {CONTROLS.map((item) => {
          const value = params[item.key];
          const delta = value - 100;
          return (
            <div key={item.key} className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-slate-900">{item.label}</p>
                  <p className="text-xs text-slate-500">{item.helper}</p>
                </div>
                <button
                  type="button"
                  onClick={() => onResetParam(item.key)}
                  className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-100"
                >
                  重置
                </button>
              </div>
              <div className="mt-3 flex items-center gap-3">
                <input
                  type="range"
                  min={70}
                  max={130}
                  step={1}
                  value={value}
                  onChange={(event) => onChangeParam(item.key, Number(event.target.value))}
                  className="h-2 w-full cursor-pointer appearance-none rounded-full bg-slate-200 accent-blue-600"
                />
                <div
                  className={cn(
                    "w-[92px] rounded-lg border px-2 py-1 text-right text-xs font-semibold",
                    delta > 0
                      ? "border-rose-200 bg-rose-50 text-rose-700"
                      : delta < 0
                        ? "border-sky-200 bg-sky-50 text-sky-700"
                        : "border-slate-200 bg-white text-slate-700",
                  )}
                >
                  {value}%
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
