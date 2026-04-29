"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Badge } from "@/components/ui/Badge";
import { Chapter, LearningModule } from "@/types/physiology";
import {
  buildPvLoop,
  DEFAULT_PV_PARAMS,
  getPvStageAtProgress,
  PvLoopParams,
  PvStageId,
} from "@/lib/physiology/pvLoopModel";
import { PvLoopChart } from "@/components/physiology/pv-loop/PvLoopChart";
import { PvLoopControls } from "@/components/physiology/pv-loop/PvLoopControls";
import { PvLoopMetrics } from "@/components/physiology/pv-loop/PvLoopMetrics";
import { PvLoopSummary } from "@/components/physiology/pv-loop/PvLoopSummary";
import { PvLoopQuiz } from "@/components/physiology/pv-loop/PvLoopQuiz";

interface PvLoopModuleProps {
  chapter: Chapter;
  module: LearningModule;
}

const CYCLE_SECONDS = 9;

function lerp(current: number, target: number, factor: number) {
  return current + (target - current) * factor;
}

function near(a: number, b: number, epsilon = 0.05) {
  return Math.abs(a - b) <= epsilon;
}

export function PvLoopModule({ chapter, module }: PvLoopModuleProps) {
  const [params, setParams] = useState<PvLoopParams>(DEFAULT_PV_PARAMS);
  const [displayedParams, setDisplayedParams] = useState<PvLoopParams>(DEFAULT_PV_PARAMS);
  const [isPlaying, setIsPlaying] = useState(true);
  const [progress, setProgress] = useState(0);
  const [hoveredStageId, setHoveredStageId] = useState<PvStageId | null>(null);

  const frameRef = useRef<number | null>(null);
  const smoothRef = useRef<number | null>(null);

  useEffect(() => {
    let previous = performance.now();
    if (!isPlaying) {
      return;
    }

    const tick = (now: number) => {
      const delta = (now - previous) / 1000;
      previous = now;
      setProgress((prev) => (prev + delta / CYCLE_SECONDS) % 1);
      frameRef.current = requestAnimationFrame(tick);
    };

    frameRef.current = requestAnimationFrame(tick);

    return () => {
      if (frameRef.current !== null) {
        cancelAnimationFrame(frameRef.current);
      }
    };
  }, [isPlaying]);

  useEffect(() => {
    const smooth = () => {
      setDisplayedParams((prev) => {
        const next = {
          preload: lerp(prev.preload, params.preload, 0.16),
          afterload: lerp(prev.afterload, params.afterload, 0.16),
          contractility: lerp(prev.contractility, params.contractility, 0.16),
        };

        if (
          near(next.preload, params.preload) &&
          near(next.afterload, params.afterload) &&
          near(next.contractility, params.contractility)
        ) {
          return params;
        }

        smoothRef.current = requestAnimationFrame(smooth);
        return next;
      });
    };

    smoothRef.current = requestAnimationFrame(smooth);

    return () => {
      if (smoothRef.current !== null) {
        cancelAnimationFrame(smoothRef.current);
      }
    };
  }, [params]);

  const loop = useMemo(() => buildPvLoop(displayedParams), [displayedParams]);
  const activeStageId = getPvStageAtProgress(progress);

  return (
    <article className="space-y-6">
      <header className="rounded-3xl border border-slate-200 bg-white p-7 shadow-[0_20px_50px_-36px_rgba(15,23,42,0.6)] sm:p-9">
        <p className="text-sm font-medium text-slate-500">所属章节：{chapter.title}</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-900">
          {module.title}
        </h1>
        <p className="mt-3 max-w-4xl text-sm leading-7 text-slate-600 sm:text-base">
          这是一个教学型 PV loop 交互分析器。你可以拖拽前负荷、后负荷与收缩性参数，
          观察左心室压力-容积环的形态变化，并将图形变化与搏出量、射血分数及关键瓣膜事件对应起来。
        </p>
        <div className="mt-5 flex flex-wrap items-center gap-2">
          <Badge tone="interactive">交互动画模块</Badge>
          <Badge tone="intermediate">机制推演</Badge>
          <Badge tone="ready">可学习</Badge>
        </div>
        <div className="mt-6 rounded-2xl bg-slate-50 p-4">
          <h2 className="text-sm font-semibold text-slate-800">学习目标</h2>
          <ul className="mt-3 space-y-2 text-sm leading-6 text-slate-600">
            {module.learningGoals.map((goal) => (
              <li key={goal}>- {goal}</li>
            ))}
            <li>- 解释后负荷升高导致“高压低射血”的典型 PV loop 变化</li>
            <li>- 解释前负荷增加与 Starling 机制对应的环宽变化</li>
            <li>- 解释收缩性增强时 ESV 下降与射血更充分的关系</li>
          </ul>
        </div>
      </header>

      <section className="grid gap-4 xl:grid-cols-[1.45fr_0.95fr]">
        <PvLoopChart
          loop={loop}
          activeStageId={activeStageId}
          progress={progress}
          hoveredStageId={hoveredStageId}
          onHoverStage={setHoveredStageId}
        />
        <PvLoopControls
          params={params}
          isPlaying={isPlaying}
          progress={progress}
          activeStageId={activeStageId}
          stages={loop.stages}
          onTogglePlay={() => setIsPlaying((prev) => !prev)}
          onProgressChange={(value) => {
            setIsPlaying(false);
            setProgress(value);
          }}
          onChangeParam={(key, value) =>
            setParams((prev) => ({
              ...prev,
              [key]: value,
            }))
          }
          onResetParam={(key) =>
            setParams((prev) => ({
              ...prev,
              [key]: 100,
            }))
          }
          onResetAll={() => setParams(DEFAULT_PV_PARAMS)}
        />
      </section>

      <PvLoopMetrics metrics={loop.metrics} />

      <section className="grid gap-4 xl:grid-cols-2">
        <PvLoopSummary />
        <PvLoopQuiz />
      </section>
    </article>
  );
}
