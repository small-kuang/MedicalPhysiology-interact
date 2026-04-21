import Link from "next/link";
import { Chapter } from "@/types/physiology";
import { chapterThemeStyle, cn } from "@/lib/utils";

interface ChapterCardProps {
  chapter: Chapter;
  developmentStatus: string;
}

export function ChapterCard({ chapter, developmentStatus }: ChapterCardProps) {
  const theme = chapterThemeStyle[chapter.themeColor];

  return (
    <Link
      href={`/chapters/${chapter.id}`}
      className={cn(
        "group block rounded-2xl border bg-white p-5 shadow-[0_18px_45px_-35px_rgba(15,23,42,0.6)] transition-all hover:-translate-y-0.5 hover:shadow-[0_22px_45px_-30px_rgba(15,23,42,0.7)]",
        theme.panel,
      )}
    >
      <div className="flex items-start justify-between gap-4">
        <span className={cn("rounded-full px-2.5 py-1 text-xs font-medium", theme.chip)}>
          Chapter {chapter.number}
        </span>
        <span className="text-xs text-slate-500">{developmentStatus}</span>
      </div>
      <h3 className="mt-4 text-lg font-semibold text-slate-900 group-hover:text-slate-800">
        {chapter.title}
      </h3>
      <p className="mt-2 text-sm leading-6 text-slate-600">
        {chapter.shortDescription}
      </p>
      <div className="mt-5 flex items-center justify-between text-sm">
        <span className="text-slate-500">规划模块数</span>
        <span className="inline-flex items-center gap-2 font-medium text-slate-800">
          <span className={cn("h-2.5 w-2.5 rounded-full", theme.dot)} />
          {chapter.plannedModuleCount}
        </span>
      </div>
    </Link>
  );
}
