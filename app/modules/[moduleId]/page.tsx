import { notFound } from "next/navigation";
import { ModuleShell } from "@/components/physiology/ModuleShell";
import { PvLoopModule } from "@/components/physiology/pv-loop/PvLoopModule";
import { OxygenCurveModule } from "@/components/physiology/oxygen-dissociation/OxygenCurveModule";
import { chapters } from "@/data/chapters";
import { learningModules } from "@/data/modules";

interface ModuleDetailPageProps {
  params: Promise<{ moduleId: string }>;
}

export default async function ModuleDetailPage({ params }: ModuleDetailPageProps) {
  const { moduleId } = await params;
  const module = learningModules.find((item) => item.id === moduleId);

  if (!module) {
    notFound();
  }

  const chapter = chapters.find((item) => item.id === module.chapterId);

  if (!chapter) {
    notFound();
  }

  if (module.id === "circulation-pressure-volume-loop") {
    return <PvLoopModule module={module} chapter={chapter} />;
  }

  if (module.id === "respiration-o2-dissociation-curve") {
    return <OxygenCurveModule module={module} chapter={chapter} />;
  }

  return <ModuleShell module={module} chapter={chapter} />;
}
