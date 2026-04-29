import {
  CardiacCyclePoint,
  CardiacPhase,
  LearningReference,
  QuizQuestion,
} from "@/types/physiology";

type TrendDirection = "up" | "down" | "steady";
type MetricKey =
  | "leftAtrialPressure"
  | "leftVentricularPressure"
  | "aorticPressure"
  | "leftVentricularVolume";

interface TrendMetricState {
  direction: TrendDirection;
  symbol: "↑" | "↓" | "→";
  dynamicLabel: string;
  phaseHint: string;
}

export interface CardiacTrendSnapshot {
  phase: CardiacPhase;
  leftAtrialPressure: TrendMetricState;
  leftVentricularPressure: TrendMetricState;
  aorticPressure: TrendMetricState;
  leftVentricularVolume: TrendMetricState;
}

export interface CardiacAnimationState {
  phase: CardiacPhase;
  point: CardiacCyclePoint;
  atrialContraction: number;
  ventricularContraction: number;
  ventricularTension: number;
  ventricularExpansion: number;
  valveOpen: {
    tricuspid: number;
    mitral: number;
    pulmonary: number;
    aortic: number;
  };
  flowIntensity: {
    venousReturn: number;
    atrioventricular: number;
    outflow: number;
  };
}

export const CARDIAC_CYCLE_PHASES: CardiacPhase[] = [
  {
    id: "atrial-systole",
    name: "心房收缩期",
    start: 0,
    end: 0.08,
    mitralValve: "open",
    aorticValve: "closed",
    flowDirection: "atrium_to_ventricle",
    flowDescription: "静脉回流进入心房，房室瓣开放，血液补充进入心室。",
    explanation: "心房轻度收缩，完成心室舒张末期充盈。",
    trendSummary: "左房压上升，左室压轻升，左室容积继续增加。",
    detailedTrends: {
      leftAtrialPressure: "上升",
      leftVentricularPressure: "轻度上升",
      aorticPressure: "轻度下降",
      leftVentricularVolume: "上升",
    },
    optionalHeartSound: null,
  },
  {
    id: "isovolumic-contraction",
    name: "等容收缩期",
    start: 0.08,
    end: 0.16,
    mitralValve: "closed",
    aorticValve: "closed",
    flowDirection: "no_forward_flow",
    flowDescription: "房室瓣与半月瓣同时关闭，几乎无前向血流。",
    explanation: "心室张力迅速增加，但容积基本不变。",
    trendSummary: "左室压陡升，左室容积平台，出现第一心音 S1。",
    detailedTrends: {
      leftAtrialPressure: "下降后趋稳",
      leftVentricularPressure: "快速上升",
      aorticPressure: "轻度下降",
      leftVentricularVolume: "不变",
    },
    optionalHeartSound: "S1",
  },
  {
    id: "rapid-ejection",
    name: "快速射血期",
    start: 0.16,
    end: 0.3,
    mitralValve: "closed",
    aorticValve: "open",
    flowDirection: "ventricle_to_aorta",
    flowDescription: "半月瓣开放，血液快速由心室射入主动脉与肺动脉。",
    explanation: "心室明显收缩，产生本周期最强前向血流。",
    trendSummary: "左室压与主动脉压同步上升，左室容积快速下降。",
    detailedTrends: {
      leftAtrialPressure: "缓降",
      leftVentricularPressure: "上升至峰值",
      aorticPressure: "快速上升",
      leftVentricularVolume: "快速下降",
    },
    optionalHeartSound: null,
  },
  {
    id: "reduced-ejection",
    name: "减慢射血期",
    start: 0.3,
    end: 0.45,
    mitralValve: "closed",
    aorticValve: "open",
    flowDirection: "ventricle_to_aorta",
    flowDescription: "仍有前向射血，但流速明显减慢。",
    explanation: "心室收缩逐渐减弱，射血进入尾段。",
    trendSummary: "左室压回落，主动脉压进入缓降，左室容积继续下降。",
    detailedTrends: {
      leftAtrialPressure: "回升",
      leftVentricularPressure: "下降",
      aorticPressure: "缓降",
      leftVentricularVolume: "持续下降",
    },
    optionalHeartSound: null,
  },
  {
    id: "isovolumic-relaxation",
    name: "等容舒张期",
    start: 0.45,
    end: 0.53,
    mitralValve: "closed",
    aorticValve: "closed",
    flowDirection: "no_forward_flow",
    flowDescription: "半月瓣关闭后，短时间内两组瓣膜均关闭。",
    explanation: "心室快速放松，但容积在短时段保持不变。",
    trendSummary: "左室压快速下降，左室容积平台，出现第二心音 S2。",
    detailedTrends: {
      leftAtrialPressure: "高位小幅波动",
      leftVentricularPressure: "快速下降",
      aorticPressure: "缓降",
      leftVentricularVolume: "不变",
    },
    optionalHeartSound: "S2",
  },
  {
    id: "rapid-filling",
    name: "快速充盈期",
    start: 0.53,
    end: 0.68,
    mitralValve: "open",
    aorticValve: "closed",
    flowDirection: "atrium_to_ventricle",
    flowDescription: "房室瓣开放，血液快速从心房流入心室。",
    explanation: "心室明显扩张，早期舒张充盈速度最高。",
    trendSummary: "左房压下降，左室容积快速上升，主动脉压缓降。",
    detailedTrends: {
      leftAtrialPressure: "下降",
      leftVentricularPressure: "低位或轻降",
      aorticPressure: "下降",
      leftVentricularVolume: "快速上升",
    },
    optionalHeartSound: null,
  },
  {
    id: "reduced-filling",
    name: "减慢充盈期",
    start: 0.68,
    end: 0.9,
    mitralValve: "open",
    aorticValve: "closed",
    flowDirection: "venous_to_atrium",
    flowDescription: "静脉回流持续，房室压差减小，充盈速度放缓。",
    explanation: "心室扩张速度减慢，进入舒张中后段。",
    trendSummary: "各压力变化平缓，左室容积缓慢上升。",
    detailedTrends: {
      leftAtrialPressure: "轻升",
      leftVentricularPressure: "轻升",
      aorticPressure: "缓降",
      leftVentricularVolume: "缓慢上升",
    },
    optionalHeartSound: null,
  },
  {
    id: "late-diastolic-transition",
    name: "舒张末过渡期",
    start: 0.9,
    end: 1,
    mitralValve: "open",
    aorticValve: "closed",
    flowDirection: "venous_to_atrium",
    flowDescription: "进入下一次心房收缩前的末段过渡。",
    explanation: "各参数逐步回到周期开端，准备下一次心房收缩。",
    trendSummary: "左房压与左室压接近基线，左室容积趋稳。",
    detailedTrends: {
      leftAtrialPressure: "趋稳",
      leftVentricularPressure: "轻升至基线",
      aorticPressure: "低速下降",
      leftVentricularVolume: "接近平台",
    },
    optionalHeartSound: null,
  },
];

export const CARDIAC_CYCLE_QUIZ: QuizQuestion[] = [
  {
    id: "q1",
    question: "等容收缩期时，二尖瓣和主动脉瓣的状态是：",
    options: [
      { id: "a", label: "二尖瓣关闭，主动脉瓣关闭" },
      { id: "b", label: "二尖瓣开放，主动脉瓣关闭" },
      { id: "c", label: "二尖瓣关闭，主动脉瓣开放" },
    ],
    correctOptionId: "a",
    explanation: "等容收缩期两组瓣膜均关闭，因此心室容积不变而压力快速上升。",
  },
  {
    id: "q2",
    question: "第一心音（S1）最常出现于哪个时刻？",
    options: [
      { id: "a", label: "快速射血期开始" },
      { id: "b", label: "等容收缩期开始（房室瓣关闭）" },
      { id: "c", label: "等容舒张期开始（半月瓣关闭）" },
    ],
    correctOptionId: "b",
    explanation: "S1 主要由房室瓣关闭形成，对应心室收缩早期。",
  },
  {
    id: "q3",
    question: "快速充盈期内，左心室容积变化趋势是：",
    options: [
      { id: "a", label: "快速下降" },
      { id: "b", label: "基本不变" },
      { id: "c", label: "快速上升" },
    ],
    correctOptionId: "c",
    explanation: "房室瓣开放后，血液快速进入左心室，容积上升最明显。",
  },
];

export const CARDIAC_CYCLE_SUMMARY = [
  {
    title: "四条联动主线",
    content:
      "学习心动周期时建议同步观察心腔运动、瓣膜开关、血流方向、压力与容积曲线。四条主线放在同一时刻理解，记忆效果最好。",
  },
  {
    title: "核心阶段顺序",
    content:
      "心房收缩 → 等容收缩 → 快速射血 → 减慢射血 → 等容舒张 → 快速充盈 → 减慢充盈 → 舒张末过渡。",
  },
  {
    title: "瓣膜事件定位",
    content:
      "房室瓣关闭对应等容收缩起点（S1），半月瓣关闭对应等容舒张起点（S2）。主动脉瓣开启进入射血，房室瓣开启进入充盈。",
  },
  {
    title: "曲线解读建议",
    content:
      "左室压与主动脉压在射血早期共同升高；左室容积在射血期快速下降、在充盈期上升；等容期可用“压变容不变”快速定位。",
  },
] as const;

export const CARDIAC_CYCLE_REFERENCES: LearningReference[] = [
  {
    id: "ref-openstax-cardiac-cycle",
    title: "OpenStax Anatomy & Physiology 2e - Cardiac Cycle",
    url: "https://openstax.org/books/anatomy-and-physiology-2e/pages/19-3-cardiac-cycle",
    note: "用于核对阶段定义、瓣膜事件和压力-容积变化。",
  },
  {
    id: "ref-ncbi-statpearls-cardiac-cycle",
    title: "NCBI Bookshelf (StatPearls) - Physiology, Cardiac Cycle",
    url: "https://www.ncbi.nlm.nih.gov/books/NBK459327/",
    note: "用于核对等容期与射血期机制。",
  },
  {
    id: "ref-ncbi-heart-sounds",
    title: "NCBI Bookshelf (StatPearls) - Physiology, Heart Sounds",
    url: "https://www.ncbi.nlm.nih.gov/sites/books/NBK541010/",
    note: "用于核对 S1/S2 与瓣膜事件。",
  },
];

function clamp01(value: number) {
  if (value < 0) return 0;
  if (value > 1) return 1;
  return value;
}

function wrapTime01(value: number) {
  const wrapped = value % 1;
  return wrapped < 0 ? wrapped + 1 : wrapped;
}

function lerp(start: number, end: number, progress: number) {
  return start + (end - start) * progress;
}

function smoothstep(start: number, end: number, value: number) {
  const x = clamp01((value - start) / (end - start));
  return x * x * (3 - 2 * x);
}

function smoothPulse(time: number, start: number, end: number, feather = 0.02) {
  const rise = smoothstep(start - feather, start + feather, time);
  const fall = smoothstep(end - feather, end + feather, time);
  return clamp01(rise - fall);
}

function normalize(value: number, min: number, max: number) {
  if (max <= min) return 0;
  return clamp01((value - min) / (max - min));
}

function inRange(time: number, start: number, end: number) {
  if (end === 1) {
    return time >= start && time <= end;
  }

  return time >= start && time < end;
}

export function getCardiacPhaseAtTime(time: number) {
  const normalized = clamp01(time);
  return (
    CARDIAC_CYCLE_PHASES.find((phase) =>
      inRange(normalized, phase.start, phase.end),
    ) ?? CARDIAC_CYCLE_PHASES[0]
  );
}

function interpolateByPhase(time: number, start: number, end: number) {
  return clamp01((time - start) / (end - start));
}

function easeOutCubic(x: number) {
  return 1 - Math.pow(1 - x, 3);
}

function easeInOutSine(x: number) {
  return -(Math.cos(Math.PI * x) - 1) / 2;
}

export function computeCardiacCyclePoint(time: number): CardiacCyclePoint {
  const t = clamp01(time);
  const phase = getCardiacPhaseAtTime(t);
  const progress = interpolateByPhase(t, phase.start, phase.end);

  let leftAtrialPressure = 9;
  let leftVentricularPressure = 10;
  let aorticPressure = 85;
  let leftVentricularVolume = 115;

  switch (phase.id) {
    case "atrial-systole":
      leftAtrialPressure = lerp(9, 12, progress);
      leftVentricularPressure = lerp(10, 12, progress);
      aorticPressure = lerp(85, 82, progress);
      leftVentricularVolume = lerp(115, 130, easeOutCubic(progress));
      break;
    case "isovolumic-contraction":
      leftAtrialPressure = lerp(12, 10, progress);
      leftVentricularPressure = lerp(12, 90, easeOutCubic(progress));
      aorticPressure = lerp(82, 80, progress);
      leftVentricularVolume = 130;
      break;
    case "rapid-ejection":
      leftAtrialPressure = lerp(10, 8.5, progress);
      leftVentricularPressure = lerp(90, 125, easeOutCubic(progress));
      aorticPressure = lerp(80, 120, easeOutCubic(progress));
      leftVentricularVolume = lerp(130, 78, easeOutCubic(progress));
      break;
    case "reduced-ejection":
      leftAtrialPressure = lerp(8.5, 12, progress);
      leftVentricularPressure = lerp(125, 100, easeInOutSine(progress));
      aorticPressure = lerp(120, 102, easeInOutSine(progress));
      leftVentricularVolume = lerp(78, 60, easeInOutSine(progress));
      break;
    case "isovolumic-relaxation":
      leftAtrialPressure = lerp(12, 11, progress);
      leftVentricularPressure = lerp(100, 10, easeOutCubic(progress));
      aorticPressure = lerp(102, 95, progress);
      leftVentricularVolume = 60;
      break;
    case "rapid-filling":
      leftAtrialPressure = lerp(11, 8, easeOutCubic(progress));
      leftVentricularPressure = lerp(10, 8, progress);
      aorticPressure = lerp(95, 88, progress);
      leftVentricularVolume = lerp(60, 106, easeOutCubic(progress));
      break;
    case "reduced-filling":
      leftAtrialPressure = lerp(8, 9, progress);
      leftVentricularPressure = lerp(8, 9, progress);
      aorticPressure = lerp(88, 85, progress);
      leftVentricularVolume = lerp(106, 115, easeInOutSine(progress));
      break;
    case "late-diastolic-transition":
      leftAtrialPressure = lerp(9, 9, progress);
      leftVentricularPressure = lerp(9, 10, progress);
      aorticPressure = lerp(85, 85, progress);
      leftVentricularVolume = lerp(115, 115, progress);
      break;
    default:
      break;
  }

  return {
    t: Number(t.toFixed(4)),
    leftAtrialPressure: Number(leftAtrialPressure.toFixed(2)),
    leftVentricularPressure: Number(leftVentricularPressure.toFixed(2)),
    aorticPressure: Number(aorticPressure.toFixed(2)),
    leftVentricularVolume: Number(leftVentricularVolume.toFixed(2)),
    phaseId: phase.id,
  };
}

export function generateCardiacCycleData(pointCount = 240): CardiacCyclePoint[] {
  const data: CardiacCyclePoint[] = [];

  for (let i = 0; i <= pointCount; i += 1) {
    const t = i / pointCount;
    data.push(computeCardiacCyclePoint(t));
  }

  return data;
}

function phaseDeltaAt(time: number, metric: MetricKey, offset = 0.008) {
  const prev = computeCardiacCyclePoint(wrapTime01(time - offset))[metric];
  const next = computeCardiacCyclePoint(wrapTime01(time + offset))[metric];
  return next - prev;
}

function trendByDelta(
  metric: MetricKey,
  delta: number,
  current: number,
  phaseHint: string,
): TrendMetricState {
  const absDelta = Math.abs(delta);

  if (metric === "leftVentricularPressure" && current >= 122 && absDelta < 0.25) {
    return {
      direction: "up",
      symbol: "↑",
      dynamicLabel: "峰值平台",
      phaseHint,
    };
  }

  if (metric === "aorticPressure" && current >= 118 && absDelta < 0.25) {
    return {
      direction: "up",
      symbol: "↑",
      dynamicLabel: "峰值平台",
      phaseHint,
    };
  }

  const fastThreshold =
    metric === "leftVentricularVolume"
      ? 1.2
      : metric === "leftAtrialPressure"
        ? 0.2
        : 0.45;
  const slowThreshold =
    metric === "leftVentricularVolume"
      ? 0.25
      : metric === "leftAtrialPressure"
        ? 0.08
        : 0.12;

  if (delta >= fastThreshold) {
    return {
      direction: "up",
      symbol: "↑",
      dynamicLabel: "快速上升",
      phaseHint,
    };
  }

  if (delta > slowThreshold) {
    return {
      direction: "up",
      symbol: "↑",
      dynamicLabel: "上升",
      phaseHint,
    };
  }

  if (delta <= -fastThreshold) {
    return {
      direction: "down",
      symbol: "↓",
      dynamicLabel: "快速下降",
      phaseHint,
    };
  }

  if (delta < -slowThreshold) {
    return {
      direction: "down",
      symbol: "↓",
      dynamicLabel: "下降",
      phaseHint,
    };
  }

  return {
    direction: "steady",
    symbol: "→",
    dynamicLabel: "基本平稳",
    phaseHint,
  };
}

export function getCardiacTrendSnapshot(time: number): CardiacTrendSnapshot {
  const phase = getCardiacPhaseAtTime(clamp01(time));
  const point = computeCardiacCyclePoint(time);

  return {
    phase,
    leftAtrialPressure: trendByDelta(
      "leftAtrialPressure",
      phaseDeltaAt(time, "leftAtrialPressure"),
      point.leftAtrialPressure,
      phase.detailedTrends.leftAtrialPressure,
    ),
    leftVentricularPressure: trendByDelta(
      "leftVentricularPressure",
      phaseDeltaAt(time, "leftVentricularPressure"),
      point.leftVentricularPressure,
      phase.detailedTrends.leftVentricularPressure,
    ),
    aorticPressure: trendByDelta(
      "aorticPressure",
      phaseDeltaAt(time, "aorticPressure"),
      point.aorticPressure,
      phase.detailedTrends.aorticPressure,
    ),
    leftVentricularVolume: trendByDelta(
      "leftVentricularVolume",
      phaseDeltaAt(time, "leftVentricularVolume"),
      point.leftVentricularVolume,
      phase.detailedTrends.leftVentricularVolume,
    ),
  };
}

function mitralOpenFraction(time: number, blend = 0.02) {
  const opening = smoothstep(0.53 - blend, 0.53 + blend, time);
  const closing = smoothstep(0.08 - blend, 0.08 + blend, time);
  return clamp01(1 - closing + opening);
}

function aorticOpenFraction(time: number, blend = 0.02) {
  const opening = smoothstep(0.16 - blend, 0.16 + blend, time);
  const closing = smoothstep(0.45 - blend, 0.45 + blend, time);
  return clamp01(opening - closing);
}

export function computeCardiacAnimationState(time: number): CardiacAnimationState {
  const t = clamp01(time);
  const phase = getCardiacPhaseAtTime(t);
  const point = computeCardiacCyclePoint(t);

  const pressureNorm = normalize(point.leftVentricularPressure, 8, 130);
  const emptyingNorm = normalize(130 - point.leftVentricularVolume, 0, 70);
  const atrialKick = smoothPulse(t, 0, 0.08, 0.018);
  const fillingDrive = smoothPulse(t, 0.53, 1, 0.05);
  const isovolumicDrive = smoothPulse(t, 0.08, 0.16, 0.02);
  const ejectionDrive = smoothPulse(t, 0.16, 0.45, 0.03);

  const ventricularContraction = clamp01(0.58 * pressureNorm + 0.42 * emptyingNorm);
  const ventricularTension = clamp01(0.68 * isovolumicDrive + 0.32 * ejectionDrive);
  const ventricularExpansion = clamp01(
    0.2 + 0.58 * (1 - ventricularContraction) + 0.22 * fillingDrive,
  );

  const mitral = mitralOpenFraction(t);
  const aortic = aorticOpenFraction(t);

  const atrioventricular = clamp01(
    mitral * clamp01((point.leftAtrialPressure - point.leftVentricularPressure + 6) / 9),
  );
  const outflow = clamp01(
    aortic * clamp01((point.leftVentricularPressure - point.aorticPressure + 30) / 45),
  );
  const venousReturn = clamp01(0.25 + 0.45 * fillingDrive + 0.22 * (1 - atrialKick));

  return {
    phase,
    point,
    atrialContraction: atrialKick,
    ventricularContraction,
    ventricularTension,
    ventricularExpansion,
    valveOpen: {
      tricuspid: mitral,
      mitral,
      pulmonary: aortic,
      aortic,
    },
    flowIntensity: {
      venousReturn,
      atrioventricular,
      outflow,
    },
  };
}
