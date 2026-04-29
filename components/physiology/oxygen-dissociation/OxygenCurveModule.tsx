"use client";

import { useMemo, useState } from "react";
import { Badge } from "@/components/ui/Badge";
import { Chapter, LearningModule } from "@/types/physiology";
import {
  OxygenCurveParams,
  DEFAULT_OXYGEN_PARAMS,
  buildOxygenCurveData,
} from "@/lib/physiology/oxygenCurveModel";
import { OxygenCurveChart } from "@/components/physiology/oxygen-dissociation/OxygenCurveChart";
import { OxygenCurveControls } from "@/components/physiology/oxygen-dissociation/OxygenCurveControls";
import { OxygenCurveMetrics } from "@/components/physiology/oxygen-dissociation/OxygenCurveMetrics";
import { OxygenCurveSummary } from "@/components/physiology/oxygen-dissociation/OxygenCurveSummary";
import { OxygenCurveQuiz } from "@/components/physiology/oxygen-dissociation/OxygenCurveQuiz";

interface OxygenCurveModuleProps {
  chapter: Chapter;
  module: LearningModule;
}

export function OxygenCurveModule({ chapter, module }: OxygenCurveModuleProps) {
  const [params, setParams] = useState<OxygenCurveParams>(DEFAULT_OXYGEN_PARAMS);
  const curve = useMemo(() => buildOxygenCurveData(params), [params]);

  return (
    <article className="space-y-6">
      <header className="rounded-3xl border border-slate-200 bg-white p-7 shadow-[0_20px_50px_-36px_rgba(15,23,42,0.6)] sm:p-9">
        <p className="text-sm font-medium text-slate-500">所属章节：{chapter.title}</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-900">
          {module.title}
        </h1>
        <p className="mt-3 max-w-4xl text-sm leading-7 text-slate-600 sm:text-base">
          这是一个教学型氧解离曲线分析器。通过调节 pH、PCO₂、温度和 2,3-DPG，
          你可以直观看到曲线左移/右移、P50 的变化，以及肺部摄氧和组织释氧趋势如何联动变化。
        </p>
        <div className="mt-5 flex flex-wrap items-center gap-2">
          <Badge tone="interactive">交互动画模块</Badge>
          <Badge tone="intermediate">参数联动</Badge>
          <Badge tone="ready">可学习</Badge>
        </div>
        <div className="mt-6 rounded-2xl bg-slate-50 p-4">
          <h2 className="text-sm font-semibold text-slate-800">学习目标</h2>
          <ul className="mt-3 space-y-2 text-sm leading-6 text-slate-600">
            {module.learningGoals.map((goal) => (
              <li key={goal}>- {goal}</li>
            ))}
            <li>- 解释 P50 升高/降低与曲线右移/左移的对应关系</li>
            <li>- 判断不同参数变化对“肺部摄氧”与“组织释氧”的相对影响</li>
            <li>- 将曲线形态与高原生理、血氧监测及 ICU 氧疗理解建立联系</li>
          </ul>
        </div>
      </header>

      <section className="grid gap-4 xl:grid-cols-[1.42fr_0.98fr]">
        <OxygenCurveChart curve={curve} />
        <OxygenCurveControls
          params={params}
          onChange={(key, value) =>
            setParams((prev) => ({
              ...prev,
              [key]: value,
            }))
          }
          onReset={() => setParams(DEFAULT_OXYGEN_PARAMS)}
        />
      </section>

      <OxygenCurveMetrics curve={curve} />

      <section className="grid gap-4 xl:grid-cols-2">
        <OxygenCurveSummary />
        <OxygenCurveQuiz />
      </section>
    </article>
  );
}
