"use client";

import { useMemo, useState } from "react";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";
import { OxygenQuizQuestion } from "@/lib/physiology/oxygenCurveModel";

const QUESTIONS: OxygenQuizQuestion[] = [
  {
    id: "q1",
    question: "P50 升高通常提示什么？",
    options: ["Hb 对 O₂ 亲和力升高", "Hb 对 O₂ 亲和力下降", "肺泡 PO₂ 升高", "动脉血氧分压必然下降"],
    answerIndex: 1,
    explanation: "P50 升高意味着达到 50% 饱和度需要更高 PO₂，提示亲和力下降、曲线右移。",
  },
  {
    id: "q2",
    question: "以下哪种变化最可能使氧解离曲线右移？",
    options: ["pH 升高", "PCO₂ 降低", "温度升高", "2,3-DPG 降低"],
    answerIndex: 2,
    explanation: "温度升高推动右移，通常更利于组织端释氧。",
  },
  {
    id: "q3",
    question: "曲线左移后，肺部摄氧和组织释氧的趋势分别是：",
    options: ["摄氧更有利，释氧相对不利", "摄氧相对不利，释氧更有利", "两者都增强", "两者都减弱"],
    answerIndex: 0,
    explanation: "左移提高亲和力，肺部更易结合氧，但组织释放氧相对减少。",
  },
  {
    id: "q4",
    question: "2,3-DPG 升高通常带来什么趋势？",
    options: ["P50 降低并左移", "P50 升高并右移", "P50 不变", "只影响肺泡通气不影响曲线"],
    answerIndex: 1,
    explanation: "2,3-DPG 升高会降低 Hb 亲和力，推动右移并升高 P50。",
  },
];

export function OxygenCurveQuiz() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});

  const currentQuestion = QUESTIONS[currentIndex];
  const selected = selectedAnswers[currentQuestion.id];
  const hasAnswered = selected !== undefined;
  const isCorrect = hasAnswered && selected === currentQuestion.answerIndex;

  const score = useMemo(
    () =>
      QUESTIONS.reduce((sum, question) => {
        if (selectedAnswers[question.id] === question.answerIndex) {
          return sum + 1;
        }
        return sum;
      }, 0),
    [selectedAnswers],
  );

  return (
    <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-[0_18px_44px_-32px_rgba(15,23,42,0.45)] sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-violet-700">
            小测试
          </p>
          <h3 className="mt-2 text-lg font-semibold text-slate-900">
            氧解离曲线理解检查（4 题）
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
          onClick={() => setCurrentIndex((prev) => Math.max(0, prev - 1))}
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
