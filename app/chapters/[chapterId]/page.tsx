import { notFound } from "next/navigation";
import { ModuleCard } from "@/components/ui/ModuleCard";
import { Button } from "@/components/ui/Button";
import { SectionTitle } from "@/components/ui/SectionTitle";
import { chapters } from "@/data/chapters";
import { learningModules } from "@/data/modules";
import { chapterThemeStyle } from "@/lib/utils";

interface ChapterDetailPageProps {
  params: Promise<{ chapterId: string }>;
}

export default async function ChapterDetailPage({
  params,
}: ChapterDetailPageProps) {
  const { chapterId } = await params;
  const chapter = chapters.find((item) => item.id === chapterId);

  if (!chapter) {
    notFound();
  }

  const modules = learningModules.filter((module) => module.chapterId === chapter.id);
  const theme = chapterThemeStyle[chapter.themeColor];

  return (
    <div className="space-y-8">
      <section
        className={`rounded-3xl border bg-white p-7 shadow-[0_20px_50px_-36px_rgba(15,23,42,0.6)] sm:p-9 ${theme.panel}`}
      >
        <p className={`inline-flex rounded-full px-3 py-1 text-xs font-medium ${theme.chip}`}>
          Chapter {chapter.number}
        </p>
        <h1 className="mt-4 text-3xl font-semibold tracking-tight text-slate-900">
          {chapter.title}
        </h1>
        <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-600 sm:text-base">
          {chapter.shortDescription}
        </p>
        <div className="mt-5 rounded-2xl bg-slate-50 p-4">
          <h2 className="text-sm font-semibold text-slate-800">学习建议</h2>
          <p className="mt-2 text-sm leading-6 text-slate-600">{chapter.learningAdvice}</p>
        </div>
        <div className="mt-6">
          <Button href="/chapters" variant="secondary">
            返回章节总览
          </Button>
        </div>
      </section>

      <section className="space-y-5">
        <SectionTitle
          eyebrow="模块列表"
          title={`${chapter.title} · 学习模块`}
          description="每个模块都预留了交互动画、知识总结与测验结构，方便后续分阶段迭代。"
        />
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {modules.map((module) => (
            <ModuleCard key={module.id} module={module} />
          ))}
        </div>
      </section>
    </div>
  );
}
