"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Chapter, LearningModule } from "@/types/physiology";
import { CardiacCycleChart } from "@/components/physiology/cardiac-cycle/CardiacCycleChart";
import { CardiacCycleControls } from "@/components/physiology/cardiac-cycle/CardiacCycleControls";
import { CardiacCycleDiagram } from "@/components/physiology/cardiac-cycle/CardiacCycleDiagram";
import { CardiacCycleHero } from "@/components/physiology/cardiac-cycle/CardiacCycleHero";
import { CardiacCycleQuiz } from "@/components/physiology/cardiac-cycle/CardiacCycleQuiz";
import { CardiacCycleSummary } from "@/components/physiology/cardiac-cycle/CardiacCycleSummary";
import {
  CARDIAC_CYCLE_PHASES,
  CARDIAC_CYCLE_QUIZ,
  CARDIAC_CYCLE_REFERENCES,
  CARDIAC_CYCLE_SUMMARY,
  computeCardiacAnimationState,
  generateCardiacCycleData,
  getCardiacTrendSnapshot,
} from "@/lib/physiology/cardiacCycle";

interface CardiacCycleModuleProps {
  chapter: Chapter;
  module: LearningModule;
}

const BASE_CYCLE_SECONDS = 8;
const PHASE_JUMP_DURATION_MS = 720;

function wrapTime(value: number) {
  if (value < 0) {
    return 0;
  }

  if (value >= 1) {
    return value % 1;
  }

  return value;
}

function easeInOutCubic(x: number) {
  if (x < 0.5) {
    return 4 * x * x * x;
  }

  return 1 - Math.pow(-2 * x + 2, 3) / 2;
}

function forwardDistance(from: number, to: number) {
  return to >= from ? to - from : 1 - from + to;
}

export function CardiacCycleModule({ chapter, module }: CardiacCycleModuleProps) {
  const [time, setTime] = useState(0);
  const [speed, setSpeed] = useState(1);
  const [isPlaying, setIsPlaying] = useState(false);

  const chartData = useMemo(() => generateCardiacCycleData(300), []);
  const animationState = useMemo(() => computeCardiacAnimationState(time), [time]);
  const trendSnapshot = useMemo(() => getCardiacTrendSnapshot(time), [time]);
  const currentPhase = animationState.phase;
  const currentPoint = animationState.point;

  const playFrameRef = useRef<number | null>(null);
  const phaseJumpFrameRef = useRef<number | null>(null);
  const timeRef = useRef(time);
  const isPlayingRef = useRef(isPlaying);

  useEffect(() => {
    timeRef.current = time;
  }, [time]);

  useEffect(() => {
    isPlayingRef.current = isPlaying;
  }, [isPlaying]);

  const stopPhaseJump = useCallback(() => {
    if (phaseJumpFrameRef.current !== null) {
      cancelAnimationFrame(phaseJumpFrameRef.current);
      phaseJumpFrameRef.current = null;
    }
  }, []);

  const animateToTime = useCallback(
    (target: number, durationMs = PHASE_JUMP_DURATION_MS) => {
      stopPhaseJump();

      const start = timeRef.current;
      const normalizedTarget = wrapTime(target);
      const delta = forwardDistance(start, normalizedTarget);

      if (delta < 0.0001) {
        setTime(normalizedTarget);
        return;
      }

      const shouldResumePlay = isPlayingRef.current;
      setIsPlaying(false);

      const startAt = performance.now();

      const tick = (now: number) => {
        const progress = Math.min((now - startAt) / durationMs, 1);
        const eased = easeInOutCubic(progress);
        const nextTime = wrapTime(start + delta * eased);
        setTime(nextTime);

        if (progress < 1) {
          phaseJumpFrameRef.current = requestAnimationFrame(tick);
          return;
        }

        phaseJumpFrameRef.current = null;
        if (shouldResumePlay) {
          setIsPlaying(true);
        }
      };

      phaseJumpFrameRef.current = requestAnimationFrame(tick);
    },
    [stopPhaseJump],
  );

  useEffect(() => {
    if (!isPlaying) {
      if (playFrameRef.current !== null) {
        cancelAnimationFrame(playFrameRef.current);
        playFrameRef.current = null;
      }
      return;
    }

    let previous = performance.now();

    const tick = (now: number) => {
      const deltaSeconds = (now - previous) / 1000;
      previous = now;

      setTime((prev) => wrapTime(prev + (deltaSeconds / BASE_CYCLE_SECONDS) * speed));
      playFrameRef.current = requestAnimationFrame(tick);
    };

    playFrameRef.current = requestAnimationFrame(tick);

    return () => {
      if (playFrameRef.current !== null) {
        cancelAnimationFrame(playFrameRef.current);
        playFrameRef.current = null;
      }
    };
  }, [isPlaying, speed]);

  useEffect(() => {
    return () => {
      if (playFrameRef.current !== null) {
        cancelAnimationFrame(playFrameRef.current);
      }
      stopPhaseJump();
    };
  }, [stopPhaseJump]);

  return (
    <div className="space-y-7">
      <CardiacCycleHero chapter={chapter} module={module} />

      <section className="grid gap-4 xl:grid-cols-[1.4fr_0.9fr]">
        <CardiacCycleDiagram
          time={time}
          animationState={animationState}
          trendSnapshot={trendSnapshot}
        />
        <CardiacCycleControls
          time={time}
          speed={speed}
          isPlaying={isPlaying}
          phases={CARDIAC_CYCLE_PHASES}
          chartData={chartData}
          currentPhaseId={currentPhase.id}
          currentPoint={currentPoint}
          trendSnapshot={trendSnapshot}
          onTogglePlay={() => setIsPlaying((prev) => !prev)}
          onReset={() => {
            stopPhaseJump();
            setIsPlaying(false);
            setTime(0);
          }}
          onTimeChange={(value) => {
            stopPhaseJump();
            setTime(wrapTime(value));
          }}
          onSpeedChange={(nextSpeed) => setSpeed(nextSpeed)}
          onPhaseJump={(phaseStart) => animateToTime(phaseStart)}
        />
      </section>

      <CardiacCycleChart
        data={chartData}
        currentTime={time}
        currentPoint={currentPoint}
        phases={CARDIAC_CYCLE_PHASES}
      />

      <section className="grid gap-4 xl:grid-cols-2">
        <CardiacCycleSummary items={[...CARDIAC_CYCLE_SUMMARY]} />
        <CardiacCycleQuiz
          questions={CARDIAC_CYCLE_QUIZ}
          references={CARDIAC_CYCLE_REFERENCES}
        />
      </section>
    </div>
  );
}
