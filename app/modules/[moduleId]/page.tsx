import { notFound } from "next/navigation";
import { ModuleShell } from "@/components/physiology/ModuleShell";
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

  return <ModuleShell module={module} chapter={chapter} />;
}
