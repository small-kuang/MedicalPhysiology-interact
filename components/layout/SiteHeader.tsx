import Link from "next/link";
import { Button } from "@/components/ui/Button";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-30 border-b border-white/70 bg-white/80 backdrop-blur">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-3">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-sky-100 text-sm font-semibold text-sky-700">
            MP
          </span>
          <div>
            <p className="text-sm font-semibold text-slate-900">医学生理学交互学习平台</p>
            <p className="text-xs text-slate-500">Interactive Physiology Lab</p>
          </div>
        </Link>
        <nav className="flex items-center gap-2">
          <Button href="/" variant="secondary" size="sm">
            首页
          </Button>
          <Button
            href="/chapters"
            size="sm"
            variant="secondary"
            className="!border-cyan-300 !bg-cyan-50 !text-cyan-900 hover:!bg-cyan-100 focus-visible:!outline-cyan-500"
          >
            章节
          </Button>
        </nav>
      </div>
    </header>
  );
}
