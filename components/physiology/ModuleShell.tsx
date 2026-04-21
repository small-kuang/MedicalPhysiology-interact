import { Badge } from "@/components/ui/Badge";
import {
  badgeToneByDifficulty,
  badgeToneByModuleType,
  badgeToneByStatus,
  moduleDifficultyLabel,
  moduleStatusLabel,
  moduleTypeLabel,
} from "@/lib/utils";
import { Chapter, LearningModule } from "@/types/physiology";

interface ModuleShellProps {
  module: LearningModule;
  chapter: Chapter;
}

export function ModuleShell({ module, chapter }: ModuleShellProps) {
  return (
    <article className="space-y-6">
      <header className="rounded-3xl border border-slate-200 bg-white p-7 shadow-[0_20px_50px_-36px_rgba(15,23,42,0.6)] sm:p-9">
        <p className="text-sm font-medium text-slate-500">所属章节：{chapter.title}</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-900">
          {module.title}
        </h1>
        <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-600 sm:text-base">
          {module.summary}
        </p>
        <div className="mt-5 flex flex-wrap items-center gap-2">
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
        <div className="mt-6 rounded-2xl bg-slate-50 p-4">
          <h2 className="text-sm font-semibold text-slate-800">学习目标</h2>
          <ul className="mt-3 space-y-2 text-sm leading-6 text-slate-600">
            {module.learningGoals.map((goal) => (
              <li key={goal}>- {goal}</li>
            ))}
          </ul>
        </div>
      </header>

      {/* 三段式结构先固定下来，后续可以替换为真实交互与题库组件。 */}
      <section className="grid gap-4 lg:grid-cols-3">
        <div className="rounded-2xl border border-dashed border-sky-300 bg-sky-50/60 p-5">
          <h3 className="text-base font-semibold text-sky-900">动画演示区占位</h3>
          <p className="mt-2 text-sm leading-6 text-sky-800/85">
            未来用于承载参数可调的交互动画、机制流程演示与动态曲线。
          </p>
        </div>
        <div className="rounded-2xl border border-dashed border-emerald-300 bg-emerald-50/60 p-5">
          <h3 className="text-base font-semibold text-emerald-900">知识点总结区占位</h3>
          <p className="mt-2 text-sm leading-6 text-emerald-800/85">
            未来用于承载结构化知识点、图示解释与高频易错点。
          </p>
        </div>
        <div className="rounded-2xl border border-dashed border-indigo-300 bg-indigo-50/60 p-5">
          <h3 className="text-base font-semibold text-indigo-900">小测试区占位</h3>
          <p className="mt-2 text-sm leading-6 text-indigo-800/85">
            未来用于承载章节小测、即时反馈与学习路径建议。
          </p>
        </div>
      </section>
    </article>
  );
}
