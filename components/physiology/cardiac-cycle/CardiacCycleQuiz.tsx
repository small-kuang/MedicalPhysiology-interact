"use client";

import { useMemo, useState } from "react";
import { LearningReference, QuizQuestion } from "@/types/physiology";
import { cn } from "@/lib/utils";

interface CardiacCycleQuizProps {
  questions: QuizQuestion[];
  references: LearningReference[];
}

export function CardiacCycleQuiz({ questions, references }: CardiacCycleQuizProps) {
  const [answers, setAnswers] = useState<Record<string, string>>({});

  const score = useMemo(() => {
    return questions.reduce((acc, question) => {
      if (answers[question.id] === question.correctOptionId) {
        return acc + 1;
      }

      return acc;
    }, 0);
  }, [answers, questions]);

  return (
    <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-[0_20px_45px_-34px_rgba(15,23,42,0.6)] sm:p-6">
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-indigo-700">
        小测试
      </p>
      <h2 className="mt-2 text-xl font-semibold text-slate-900">3 题快速自检</h2>
      <p className="mt-1 text-sm text-slate-500">
        当前得分：{score} / {questions.length}
      </p>

      <div className="mt-5 space-y-4">
        {questions.map((question, index) => {
          const selected = answers[question.id];
          const hasAnswered = Boolean(selected);
          const isCorrect = selected === question.correctOptionId;

          return (
            <article key={question.id} className="rounded-2xl border border-slate-200 p-4">
              <h3 className="text-sm font-semibold text-slate-800">
                {index + 1}. {question.question}
              </h3>
              <div className="mt-3 grid gap-2">
                {question.options.map((option) => {
                  const selectedThis = selected === option.id;
                  const correctThis = question.correctOptionId === option.id;

                  return (
                    <button
                      key={option.id}
                      type="button"
                      onClick={() =>
                        setAnswers((prev) => ({
                          ...prev,
                          [question.id]: option.id,
                        }))
                      }
                      className={cn(
                        "rounded-xl border px-3 py-2 text-left text-sm transition-colors",
                        selectedThis && correctThis && "border-emerald-300 bg-emerald-50",
                        selectedThis && !correctThis && "border-rose-300 bg-rose-50",
                        !selectedThis && "border-slate-200 hover:bg-slate-50",
                      )}
                    >
                      {option.label}
                    </button>
                  );
                })}
              </div>
              {hasAnswered && (
                <p
                  className={cn(
                    "mt-3 rounded-xl px-3 py-2 text-sm",
                    isCorrect
                      ? "bg-emerald-50 text-emerald-700"
                      : "bg-rose-50 text-rose-700",
                  )}
                >
                  {isCorrect ? "回答正确。" : "回答不正确。"}
                  {question.explanation}
                </p>
              )}
            </article>
          );
        })}
      </div>

      <div className="mt-6 rounded-2xl border border-slate-200 bg-slate-50 p-4">
        <h3 className="text-sm font-semibold text-slate-800">答案参考来源（可跳转）</h3>
        <p className="mt-1 text-xs leading-5 text-slate-500">
          下面链接用于核对阶段划分、瓣膜开闭与心音时机。点击将在新标签页打开。
        </p>
        <ul className="mt-3 space-y-2">
          {references.map((reference) => (
            <li key={reference.id} className="rounded-xl bg-white px-3 py-2">
              <a
                href={reference.url}
                target="_blank"
                rel="noreferrer"
                className="text-sm font-medium text-indigo-700 underline decoration-indigo-300 underline-offset-2"
              >
                {reference.title}
              </a>
              {reference.note && (
                <p className="mt-1 text-xs text-slate-500">{reference.note}</p>
              )}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
