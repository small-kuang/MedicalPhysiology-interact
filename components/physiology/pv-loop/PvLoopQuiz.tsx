"use client";

import { useMemo, useState } from "react";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  answerIndex: number;
  explanation: string;
}

const QUESTIONS: QuizQuestion[] = [
  {
    id: "q1",
    question: "PV loop 中哪一段最能表示“等容收缩”？",
    options: [
      "下方向右的充盈段",
      "右侧几乎垂直向上的压力上升段",
      "上方向左的射血段",
      "左侧几乎垂直向下的压力下降段",
    ],
    answerIndex: 1,
    explanation: "等容收缩时容积不变、压力快速上升，因此是右侧近垂直上升段。",
  },
  {
    id: "q2",
    question: "后负荷升高后，搏出量（SV）通常怎样变化？",
    options: ["增加", "基本不变", "减少", "先降后升"],
    answerIndex: 2,
    explanation:
      "后负荷升高意味着射血阻力更大，ESV 往往增大，SV 常减少。",
  },
  {
    id: "q3",
    question: "前负荷增加时，最先明显变化的量通常是：",
    options: ["EDV 增加", "主动脉压立即下降", "ESV 必然增加", "EF 必然下降"],
    answerIndex: 0,
    explanation: "前负荷本质是舒张末充盈相关因素，首先表现为 EDV 上升。",
  },
  {
    id: "q4",
    question: "收缩性增强时，ESV 一般如何变化？",
    options: ["升高", "降低", "不变", "先升后降"],
    answerIndex: 1,
    explanation: "收缩性增强时心室射血更充分，收缩末残余容积（ESV）常下降。",
  },
];

export function PvLoopQuiz() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});

  const currentQuestion = QUESTIONS[currentIndex];
  const selected = selectedAnswers[currentQuestion.id];
  const hasAnswered = selected !== undefined;
  const isCorrect = hasAnswered && selected === currentQuestion.answerIndex;

  const score = useMemo(() => {
    return QUESTIONS.reduce((sum, question) => {
      if (selectedAnswers[question.id] === question.answerIndex) {
        return sum + 1;
      }
      return sum;
    }, 0);
  }, [selectedAnswers]);

  return (
    <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-[0_18px_44px_-32px_rgba(15,23,42,0.45)] sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-violet-700">
            小测试
          </p>
          <h3 className="mt-2 text-lg font-semibold text-slate-900">
            PV Loop 理解检查（4 题）
          </h3>
        </div>
        <div className="rounded-xl border border-violet-100 bg-violet-50 px-3 py-2 text-xs font-semibold text-violet-700">
          得分：{score} / {QUESTIONS.length}
        </div>
      </div>

      <div className="mt-4 rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
        <p className="text-xs text-slate-500">
          第 {currentIndex + 1} 题 / 共 {QUESTIONS.length} 题
        </p>
        <p className="mt-2 text-base font-semibold leading-7 text-slate-900">
          {currentQuestion.question}
        </p>

        <div className="mt-3 space-y-2">
          {currentQuestion.options.map((option, index) => {
            const isSelected = selected === index;
            const shouldMarkCorrect =
              hasAnswered && index === currentQuestion.answerIndex;
            const shouldMarkWrong =
              hasAnswered && isSelected && index !== currentQuestion.answerIndex;

            return (
              <button
                key={`${currentQuestion.id}-${option}`}
                type="button"
                disabled={hasAnswered}
                onClick={() =>
                  setSelectedAnswers((prev) => ({ ...prev, [currentQuestion.id]: index }))
                }
                className={cn(
                  "w-full rounded-xl border px-3 py-2 text-left text-sm transition-colors",
                  "disabled:cursor-default",
                  isSelected
                    ? "border-blue-300 bg-blue-50 text-blue-900"
                    : "border-slate-200 bg-white text-slate-700 hover:bg-slate-100",
                  shouldMarkCorrect && "border-emerald-300 bg-emerald-50 text-emerald-800",
                  shouldMarkWrong && "border-rose-300 bg-rose-50 text-rose-800",
                )}
              >
                {String.fromCharCode(65 + index)}. {option}
              </button>
            );
          })}
        </div>

        {hasAnswered && (
          <div
            className={cn(
              "mt-3 rounded-xl border px-3 py-2 text-sm",
              isCorrect
                ? "border-emerald-300 bg-emerald-50 text-emerald-800"
                : "border-rose-300 bg-rose-50 text-rose-800",
            )}
          >
            <p className="font-semibold">{isCorrect ? "回答正确" : "回答错误"}</p>
            <p className="mt-1">{currentQuestion.explanation}</p>
          </div>
        )}
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <Button
          variant="secondary"
          onClick={() =>
            setCurrentIndex((prev) => Math.max(0, prev - 1))
          }
          disabled={currentIndex === 0}
        >
          上一题
        </Button>
        <Button
          onClick={() =>
            setCurrentIndex((prev) => Math.min(QUESTIONS.length - 1, prev + 1))
          }
          disabled={!hasAnswered || currentIndex === QUESTIONS.length - 1}
        >
          下一题
        </Button>
        <Button
          variant="secondary"
          onClick={() => {
            setCurrentIndex(0);
            setSelectedAnswers({});
          }}
        >
          重新作答
        </Button>
      </div>
    </section>
  );
}
