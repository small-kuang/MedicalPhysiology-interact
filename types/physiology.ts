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

export type ValveState = "open" | "closed";
export type HeartSound = "S1" | "S2" | null;

export type CardiacFlowDirection =
  | "atrium_to_ventricle"
  | "ventricle_to_aorta"
  | "venous_to_atrium"
  | "no_forward_flow";

export interface CardiacPhase {
  id: string;
  name: string;
  start: number;
  end: number;
  mitralValve: ValveState;
  aorticValve: ValveState;
  flowDirection: CardiacFlowDirection;
  flowDescription: string;
  explanation: string;
  trendSummary: string;
  detailedTrends: {
    leftAtrialPressure: string;
    leftVentricularPressure: string;
    aorticPressure: string;
    leftVentricularVolume: string;
  };
  optionalHeartSound: HeartSound;
}

export interface CardiacCyclePoint {
  t: number;
  leftAtrialPressure: number;
  leftVentricularPressure: number;
  aorticPressure: number;
  leftVentricularVolume: number;
  phaseId: CardiacPhase["id"];
}

export interface QuizOption {
  id: string;
  label: string;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: QuizOption[];
  correctOptionId: string;
  explanation: string;
}

export interface LearningReference {
  id: string;
  title: string;
  url: string;
  note?: string;
}
