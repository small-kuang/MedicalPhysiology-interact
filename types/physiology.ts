export type ChapterTheme =
  | "cyan"
  | "sky"
  | "teal"
  | "blue"
  | "indigo"
  | "emerald"
  | "slate";

export interface Chapter {
  id: string;
  number: string;
  title: string;
  shortDescription: string;
  themeColor: ChapterTheme;
  plannedModuleCount: number;
  learningAdvice: string;
}

export type ModuleType = "interactive" | "summary" | "quiz";
export type ModuleDifficulty = "basic" | "intermediate" | "advanced";
export type ModuleStatus = "planned" | "building" | "ready";

export interface LearningModule {
  id: string;
  chapterId: Chapter["id"];
  title: string;
  summary: string;
  type: ModuleType;
  difficulty: ModuleDifficulty;
  status: ModuleStatus;
  learningGoals: string[];
}
