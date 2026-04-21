export function SiteFooter() {
  return (
    <footer className="border-t border-slate-200/80 bg-white/90">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-4 text-sm text-slate-500 sm:px-6 lg:px-8">
        <p>医学生理学交互学习平台 · 教学与交互并重</p>
        <p>{new Date().getFullYear()} Next.js + TypeScript</p>
      </div>
    </footer>
  );
}
