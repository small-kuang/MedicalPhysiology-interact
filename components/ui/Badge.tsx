import type { ReactNode } from "react";
import { BadgeTone, cn } from "@/lib/utils";

interface BadgeProps {
  children: ReactNode;
  tone?: BadgeTone;
  className?: string;
}

const toneClass: Record<BadgeTone, string> = {
  neutral: "bg-slate-100 text-slate-700",
  interactive: "bg-cyan-50 text-cyan-700",
  summary: "bg-emerald-50 text-emerald-700",
  quiz: "bg-indigo-50 text-indigo-700",
  basic: "bg-sky-50 text-sky-700",
  intermediate: "bg-blue-50 text-blue-700",
  advanced: "bg-violet-50 text-violet-700",
  planned: "bg-slate-100 text-slate-700",
  building: "bg-amber-50 text-amber-700",
  ready: "bg-teal-50 text-teal-700",
};

export function Badge({ children, tone = "neutral", className }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium",
        toneClass[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}
