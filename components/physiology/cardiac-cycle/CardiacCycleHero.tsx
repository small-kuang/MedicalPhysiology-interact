import { Badge } from "@/components/ui/Badge";
import { Chapter, LearningModule } from "@/types/physiology";

interface CardiacCycleHeroProps {
  chapter: Chapter;
  module: LearningModule;
}

export function CardiacCycleHero({ chapter, module }: CardiacCycleHeroProps) {
  return (
    <header className="rounded-3xl border border-slate-200 bg-[linear-gradient(135deg,#f8fbff_0%,#ffffff_45%,#f7fcfb_100%)] p-7 shadow-[0_24px_52px_-38px_rgba(15,23,42,0.45)] sm:p-9">
      <div className="flex flex-wrap items-center gap-2">
        <Badge tone="interactive">交互动画模块</Badge>
        <Badge tone="intermediate">进阶难度</Badge>
        <Badge tone="ready">可学习</Badge>
      </div>

      <h1 className="mt-4 text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">
        心动周期联动演示
      </h1>

      <p className="mt-2 text-sm text-slate-500">
        所属章节：第{chapter.number}章 {chapter.title}
      </p>

      <p className="mt-4 max-w-4xl text-sm leading-7 text-slate-600 sm:text-base">
        {module.summary}
        本页以连续时间轴驱动心腔运动、瓣膜开闭、血流方向和压力/容积曲线的同步联动，帮助你在同一时刻建立完整生理图景。
      </p>

      <div className="mt-6 grid gap-3 rounded-2xl border border-slate-200/80 bg-white/75 p-5 text-sm text-slate-600 sm:grid-cols-2">
        <p>1. 主图优先：实时观察心房/心室形变与四组瓣膜状态。</p>
        <p>2. 连续循环：拖动时间轴或点击阶段均为平滑过渡。</p>
        <p>3. 趋势提示：同屏显示压力与容积的当前变化方向。</p>
        <p>4. 教学语义：右心系统蓝色、左心系统红色、开放瓣膜高亮。</p>
      </div>
    </header>
  );
}
