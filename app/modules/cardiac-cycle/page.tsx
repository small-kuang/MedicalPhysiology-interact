import { notFound } from "next/navigation";
import { CardiacCycleModule } from "@/components/physiology/cardiac-cycle/CardiacCycleModule";
import { chapters } from "@/data/chapters";
import { learningModules } from "@/data/modules";

export default function CardiacCyclePage() {
  const module = learningModules.find((item) => item.id === "cardiac-cycle");
  const chapter = chapters.find((item) => item.id === "circulation");

  if (!module || !chapter) {
    notFound();
  }

  return <CardiacCycleModule module={module} chapter={chapter} />;
}
