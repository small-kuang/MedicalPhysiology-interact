import { ChapterCard } from "@/components/ui/ChapterCard";
import { SectionTitle } from "@/components/ui/SectionTitle";
import { chapters } from "@/data/chapters";
import { learningModules } from "@/data/modules";
import { chapterDevelopmentStatus } from "@/lib/utils";

export default function ChaptersPage() {
  return (
    <div className="space-y-8">
      <SectionTitle
        eyebrow="章节总览"
        title="从总论到系统生理，逐章推进"
        description="每章以模块化方式组织学习内容，后续会持续补齐交互动画、知识点总结与小测试。"
      />
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {chapters.map((chapter) => {
          const statuses = learningModules
            .filter((module) => module.chapterId === chapter.id)
            .map((module) => module.status);

          return (
            <ChapterCard
              key={chapter.id}
              chapter={chapter}
              developmentStatus={chapterDevelopmentStatus(statuses)}
            />
          );
        })}
      </div>
    </div>
  );
}
