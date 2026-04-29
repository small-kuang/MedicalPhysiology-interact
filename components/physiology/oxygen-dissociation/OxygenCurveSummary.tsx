const summaryCards = [
  {
    title: "什么是氧解离曲线",
    points: [
      "氧解离曲线描述 PO₂ 与 Hb 氧饱和度的关系。",
      "曲线呈 S 形，反映 Hb 结合氧的协同效应。",
      "P50 指 Hb 饱和度达到 50% 时的 PO₂，是亲和力的常用指标。",
    ],
  },
  {
    title: "左移与右移",
    points: [
      "左移：P50 下降，Hb 对氧亲和力升高，更利于肺部摄氧。",
      "右移：P50 升高，Hb 对氧亲和力下降，更利于组织释氧。",
      "同一 PO₂ 下，右移曲线饱和度更低，提示释放氧更多。",
    ],
  },
  {
    title: "影响因素",
    points: [
      "pH 下降（酸中毒趋势）可使曲线右移。",
      "PCO₂ 升高、温度升高、2,3-DPG 升高均推动右移。",
      "上述因素反向变化时，曲线倾向左移。",
    ],
  },
  {
    title: "工程/临床联系",
    points: [
      "血氧监测中，SpO₂ 高并不等于组织供氧一定充足。",
      "高原适应可伴随 2,3-DPG 调整，影响释氧能力。",
      "ICU 氧疗评估需结合血流动力学与组织灌注，不只看饱和度。",
    ],
  },
];

export function OxygenCurveSummary() {
  return (
    <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-[0_18px_44px_-32px_rgba(15,23,42,0.45)] sm:p-6">
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-teal-700">
        知识点总结
      </p>
      <h3 className="mt-2 text-lg font-semibold text-slate-900">
        四张卡片快速搭建“氧解离曲线”框架
      </h3>

      <div className="mt-4 grid gap-3 lg:grid-cols-2">
        {summaryCards.map((card) => (
          <article
            key={card.title}
            className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4"
          >
            <h4 className="text-sm font-semibold text-slate-900">{card.title}</h4>
            <ul className="mt-2 space-y-1.5 text-sm leading-6 text-slate-600">
              {card.points.map((point) => (
                <li key={point}>- {point}</li>
              ))}
            </ul>
          </article>
        ))}
      </div>
    </section>
  );
}
