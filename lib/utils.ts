import {
  ChapterTheme,
  ModuleDifficulty,
  ModuleStatus,
  ModuleType,
} from "@/types/physiology";

export function cn(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

export const moduleTypeLabel: Record<ModuleType, string> = {
  interactive: "交互动画",
  summary: "知识总结",
  quiz: "小测试",
};

export const moduleDifficultyLabel: Record<ModuleDifficulty, string> = {
  basic: "基础",
  intermediate: "进阶",
  advanced: "挑战",
};

export const moduleStatusLabel: Record<ModuleStatus, string> = {
  planned: "规划中",
  building: "开发中",
  ready: "已上线",
};

export const badgeToneByModuleType: Record<ModuleType, BadgeTone> = {
  interactive: "interactive",
  summary: "summary",
  quiz: "quiz",
};

export const badgeToneByDifficulty: Record<ModuleDifficulty, BadgeTone> = {
  basic: "basic",
  intermediate: "intermediate",
  advanced: "advanced",
};

export const badgeToneByStatus: Record<ModuleStatus, BadgeTone> = {
  planned: "planned",
  building: "building",
  ready: "ready",
};

export type BadgeTone =
  | "neutral"
  | "interactive"
  | "summary"
  | "quiz"
  | "basic"
  | "intermediate"
  | "advanced"
  | "planned"
  | "building"
  | "ready";

export const chapterThemeStyle: Record<
  ChapterTheme,
  { chip: string; panel: string; dot: string }
> = {
  cyan: {
    chip: "bg-cyan-50 text-cyan-700",
    panel: "border-cyan-200/70",
    dot: "bg-cyan-500",
  },
  sky: {
    chip: "bg-sky-50 text-sky-700",
    panel: "border-sky-200/70",
    dot: "bg-sky-500",
  },
  teal: {
    chip: "bg-teal-50 text-teal-700",
    panel: "border-teal-200/70",
    dot: "bg-teal-500",
  },
  blue: {
    chip: "bg-blue-50 text-blue-700",
    panel: "border-blue-200/70",
    dot: "bg-blue-500",
  },
  indigo: {
    chip: "bg-indigo-50 text-indigo-700",
    panel: "border-indigo-200/70",
    dot: "bg-indigo-500",
  },
  emerald: {
    chip: "bg-emerald-50 text-emerald-700",
    panel: "border-emerald-200/70",
    dot: "bg-emerald-500",
  },
  slate: {
    chip: "bg-slate-100 text-slate-700",
    panel: "border-slate-200/70",
    dot: "bg-slate-500",
  },
};

export function chapterDevelopmentStatus(statuses: ModuleStatus[]) {
  if (statuses.every((status) => status === "planned")) {
    return "规划中";
  }

  if (statuses.some((status) => status === "ready")) {
    return "部分上线";
  }

  return "开发中";
}
