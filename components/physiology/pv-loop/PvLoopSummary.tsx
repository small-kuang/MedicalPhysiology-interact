const summaryCards = [
  {
    title: "什么是压力-容积环",
    points: [
      "PV loop 是左心室在一个心动周期内压力与容积变化的闭合轨迹。",
      "横轴代表左心室容积（mL），纵轴代表左心室压力（mmHg）。",
      "一圈对应一次完整心动周期，可同时读出 EDV、ESV、SV、EF。",
    ],
  },
  {
    title: "各阶段如何映射到图形",
    points: [
      "等容收缩：容积不变，压力快速上升（右侧竖线向上）。",
      "射血期：容积下降，压力先高后降（上方向左弧线）。",
      "等容舒张：容积不变，压力快速下降（左侧竖线向下）。",
      "充盈期：容积上升，压力较低（下方向右曲线）。",
    ],
  },
  {
    title: "参数变化规律",
    points: [
      "前负荷升高：EDV 右移，环变宽，搏出量常增加。",
      "后负荷升高：等容收缩阶段上移延长，ESV 增加，搏出量减少。",
      "收缩性增强：ESPVR 上移/左移趋势，ESV 下降，射血更充分。",
    ],
  },
  {
    title: "易错点",
    points: [
      "前负荷与后负荷不是同一概念，前者偏“回心血量”，后者偏“射血阻力”。",
      "等容收缩和等容舒张都没有容积变化。",
      "压力更高不一定 EF 更高，后负荷升高就可能“高压低射血”。",
    ],
  },
];

export function PvLoopSummary() {
  return (
    <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-[0_18px_44px_-32px_rgba(15,23,42,0.45)] sm:p-6">
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-teal-700">
        知识点总结
      </p>
      <h3 className="mt-2 text-lg font-semibold text-slate-900">
        用四张卡片快速建立 PV Loop 框架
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
