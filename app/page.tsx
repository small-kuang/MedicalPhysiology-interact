import { FeatureCard } from "@/components/ui/FeatureCard";
import { ModuleCard } from "@/components/ui/ModuleCard";
import { SectionTitle } from "@/components/ui/SectionTitle";
import { Button } from "@/components/ui/Button";
import { learningModules } from "@/data/modules";

const featuredModules = learningModules
  .filter((module) => module.status !== "planned")
  .slice(0, 3);

export default function HomePage() {
  return (
    <div className="space-y-14">
      <section className="grid gap-6 rounded-3xl border border-sky-100/80 bg-white/95 p-8 shadow-[0_20px_55px_-35px_rgba(15,23,42,0.55)] sm:p-10 lg:grid-cols-[1.15fr_0.85fr]">
        <div className="space-y-6">
          <p className="inline-flex items-center rounded-full bg-sky-50 px-3 py-1 text-xs font-semibold tracking-wide text-sky-700">
            Medical Physiology Interactive Learning
          </p>
          <h1 className="text-3xl font-semibold leading-tight tracking-tight text-slate-900 sm:text-4xl">
            医学生理学交互学习平台
          </h1>
          <p className="max-w-2xl text-base leading-7 text-slate-600 sm:text-lg">
            面向医学生与生物医学工程学生，围绕动态过程、参数联动与机制推演构建学习体验。
            这里不是电子课本，而是帮助你“看懂变化、串起机制、完成自检”的交互式学习空间。
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <Button
              href="/chapters"
              variant="secondary"
              className="!border-cyan-300 !bg-cyan-50 !text-cyan-900 hover:!bg-cyan-100 focus-visible:!outline-cyan-500"
            >
              进入章节总览
            </Button>
            <Button href="/chapters/intro" variant="secondary">
              从绪论开始
            </Button>
          </div>
        </div>

        <aside className="rounded-2xl border border-slate-200 bg-slate-50/80 p-6">
          <h2 className="text-sm font-semibold tracking-wide text-slate-800">平台定位</h2>
          <p className="mt-3 text-sm leading-6 text-slate-600">
            采用“交互动画 + 知识点总结 + 小测试”的统一模块结构，支持章节持续扩展，并保持教学逻辑一致。
          </p>
          <dl className="mt-6 space-y-3 text-sm">
            <div className="flex items-center justify-between rounded-xl bg-white px-3 py-2">
              <dt className="text-slate-500">已规划章节</dt>
              <dd className="font-semibold text-slate-900">7</dd>
            </div>
            <div className="flex items-center justify-between rounded-xl bg-white px-3 py-2">
              <dt className="text-slate-500">模块结构</dt>
              <dd className="font-semibold text-slate-900">可复用</dd>
            </div>
            <div className="flex items-center justify-between rounded-xl bg-white px-3 py-2">
              <dt className="text-slate-500">适合用途</dt>
              <dd className="font-semibold text-slate-900">学习 + 作品集</dd>
            </div>
          </dl>
        </aside>
      </section>

      <section className="space-y-5">
        <SectionTitle
          eyebrow="推荐模块"
          title="优先开始这三类学习任务"
          description="先用可视化建立机制框架，再通过总结巩固，最后用测试检查理解盲区。"
        />
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {featuredModules.map((module) => (
            <ModuleCard key={module.id} module={module} />
          ))}
        </div>
      </section>

      <section className="space-y-5">
        <SectionTitle
          eyebrow="学习特色"
          title="围绕机制理解的三段式学习"
          description="每个模块采用统一教学节奏，方便你在不同章节之间迁移学习方法。"
        />
        <div className="grid gap-4 md:grid-cols-3">
          <FeatureCard
            icon="A"
            title="交互动画"
            description="把抽象机制变成可观察过程，帮助理解变量如何随时间变化。"
          />
          <FeatureCard
            icon="S"
            title="知识点总结"
            description="用结构化要点归纳核心概念、关键图示与常见混淆点。"
          />
          <FeatureCard
            icon="Q"
            title="小测试"
            description="通过即时题目与反馈，快速定位薄弱环节并形成闭环学习。"
          />
        </div>
      </section>
    </div>
  );
}
