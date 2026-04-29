interface SummaryItem {
  title: string;
  content: string;
}

interface CardiacCycleSummaryProps {
  items: SummaryItem[];
}

export function CardiacCycleSummary({ items }: CardiacCycleSummaryProps) {
  return (
    <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-[0_20px_45px_-34px_rgba(15,23,42,0.6)] sm:p-6">
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-emerald-700">
        知识点总结
      </p>
      <h2 className="mt-2 text-xl font-semibold text-slate-900">心动周期重点结构化梳理</h2>
      <p className="mt-1 text-xs text-slate-500">
        基于《第4章 血液循环》课件中的“心动周期小结”与本模块曲线/动图联动整理。
      </p>
      <div className="mt-4 rounded-2xl border border-emerald-200 bg-emerald-50/60 p-4">
        <h3 className="text-sm font-semibold text-emerald-800">总体介绍</h3>
        <p className="mt-2 text-sm leading-6 text-emerald-900/85">
          心动周期可理解为“充盈 → 收缩射血 → 舒张再充盈”的重复过程。建议结合上方曲线图，
          按阶段观察瓣膜状态、压力变化和左室容积变化，建立三者联动认知。
        </p>
      </div>
      <div className="mt-5 grid gap-3">
        {items.map((item, index) => (
          <article
            key={item.title}
            className="rounded-2xl border border-slate-200 bg-slate-50/75 p-4"
          >
            <h3 className="text-sm font-semibold text-slate-800">
              {index + 1}. {item.title}
            </h3>
            <p className="mt-2 text-sm leading-6 text-slate-600">{item.content}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
