import Link from "next/link";
import { Badge } from "@/components/ui/Badge";
import {
  badgeToneByDifficulty,
  badgeToneByModuleType,
  badgeToneByStatus,
  moduleDifficultyLabel,
  moduleStatusLabel,
  moduleTypeLabel,
} from "@/lib/utils";
import { LearningModule } from "@/types/physiology";

interface ModuleCardProps {
  module: LearningModule;
}

export function ModuleCard({ module }: ModuleCardProps) {
  return (
    <article className="flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_16px_45px_-34px_rgba(15,23,42,0.6)]">
      <div className="flex flex-wrap items-center gap-2">
        <Badge tone={badgeToneByModuleType[module.type]}>
          {moduleTypeLabel[module.type]}
        </Badge>
        <Badge tone={badgeToneByDifficulty[module.difficulty]}>
          {moduleDifficultyLabel[module.difficulty]}
        </Badge>
        <Badge tone={badgeToneByStatus[module.status]}>
          {moduleStatusLabel[module.status]}
        </Badge>
      </div>
      <h3 className="mt-4 text-lg font-semibold text-slate-900">{module.title}</h3>
      <p className="mt-2 flex-1 text-sm leading-6 text-slate-600">
        {module.summary}
      </p>
      <div className="mt-4">
        <Link
          href={`/modules/${module.id}`}
          className="inline-flex items-center rounded-xl border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
        >
          查看模块详情
        </Link>
      </div>
    </article>
  );
}
