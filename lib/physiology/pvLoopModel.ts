export interface PvLoopParams {
  preload: number;
  afterload: number;
  contractility: number;
}

export type PvStageId =
  | "rapid-filling"
  | "reduced-filling"
  | "atrial-systole"
  | "isovolumic-contraction"
  | "rapid-ejection"
  | "reduced-ejection"
  | "isovolumic-relaxation";

export interface PvPoint {
  volume: number;
  pressure: number;
}

export interface PvStageSegment {
  id: PvStageId;
  name: string;
  shortName: string;
  description: string;
  color: string;
  points: PvPoint[];
  startProgress: number;
  endProgress: number;
}

export interface PvEventNode {
  id: "mitral-close" | "aortic-open" | "aortic-close" | "mitral-open";
  label: string;
  point: PvPoint;
}

export interface PvLoopMetrics {
  edv: number;
  esv: number;
  sv: number;
  ef: number;
  peakPressure: number;
}

export interface PvLoopResult {
  params: PvLoopParams;
  metrics: PvLoopMetrics;
  stages: PvStageSegment[];
  eventNodes: PvEventNode[];
  volumeRange: [number, number];
  pressureRange: [number, number];
}

const STAGE_META: Array<
  Omit<PvStageSegment, "points" | "startProgress" | "endProgress">
> = [
  {
    id: "rapid-filling",
    name: "快速充盈期",
    shortName: "快速充盈",
    description: "二尖瓣开放后血液快速入室，容积迅速上升，压力仍较低。",
    color: "#0ea5e9",
  },
  {
    id: "reduced-filling",
    name: "减慢充盈期",
    shortName: "减慢充盈",
    description: "充盈仍在继续，但流入速度下降，容积缓慢增加。",
    color: "#14b8a6",
  },
  {
    id: "atrial-systole",
    name: "心房收缩期",
    shortName: "心房收缩",
    description: "心房收缩完成最后充盈，压力有轻度上升。",
    color: "#22c55e",
  },
  {
    id: "isovolumic-contraction",
    name: "等容收缩期",
    shortName: "等容收缩",
    description: "二尖瓣关闭后压力快速升高，容积保持不变。",
    color: "#f59e0b",
  },
  {
    id: "rapid-ejection",
    name: "快速射血期",
    shortName: "快速射血",
    description: "主动脉瓣开放后快速射血，容积明显下降。",
    color: "#ef4444",
  },
  {
    id: "reduced-ejection",
    name: "减慢射血期",
    shortName: "减慢射血",
    description: "射血继续但速度下降，压力与容积逐步回落。",
    color: "#f97316",
  },
  {
    id: "isovolumic-relaxation",
    name: "等容舒张期",
    shortName: "等容舒张",
    description: "主动脉瓣关闭后压力快速下降，容积维持在 ESV。",
    color: "#6366f1",
  },
];

const STAGE_DURATIONS = [0.16, 0.12, 0.08, 0.14, 0.2, 0.14, 0.16];

export const DEFAULT_PV_PARAMS: PvLoopParams = {
  preload: 100,
  afterload: 100,
  contractility: 100,
};

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function samplePoints(
  count: number,
  generator: (t: number, index: number) => PvPoint,
) {
  return Array.from({ length: count }, (_, index) =>
    generator(index / (count - 1), index),
  );
}

function quadraticBezier(a: number, b: number, c: number, t: number) {
  const i = 1 - t;
  return i * i * a + 2 * i * t * b + t * t * c;
}

function createStageWithTimeline(
  index: number,
  points: PvPoint[],
): PvStageSegment {
  const startProgress = STAGE_DURATIONS
    .slice(0, index)
    .reduce((sum, item) => sum + item, 0);
  const endProgress = startProgress + STAGE_DURATIONS[index];

  return {
    ...STAGE_META[index],
    points,
    startProgress,
    endProgress,
  };
}

export function buildPvLoop(params: PvLoopParams): PvLoopResult {
  const preloadDelta = params.preload - 100;
  const afterloadDelta = params.afterload - 100;
  const contractilityDelta = params.contractility - 100;

  const edv = clamp(120 + preloadDelta * 0.72 + afterloadDelta * 0.08, 90, 170);
  const esvRaw =
    50 +
    afterloadDelta * 0.55 -
    contractilityDelta * 0.65 -
    preloadDelta * 0.1;
  const esv = clamp(esvRaw, 25, edv - 15);

  const sv = edv - esv;
  const ef = (sv / edv) * 100;

  const peakPressure = clamp(
    120 + afterloadDelta * 0.8 + contractilityDelta * 0.45 + preloadDelta * 0.06,
    95,
    220,
  );
  const aorticOpenPressure = clamp(80 + afterloadDelta * 0.75, 60, 150);
  const endEjectionPressure = clamp(
    100 + afterloadDelta * 0.45 + contractilityDelta * 0.2 - preloadDelta * 0.08,
    70,
    180,
  );
  const mitralOpenPressure = clamp(
    8 + preloadDelta * 0.12 - contractilityDelta * 0.06,
    4,
    20,
  );
  const endDiastolicPressure = clamp(
    12 + preloadDelta * 0.18 + afterloadDelta * 0.06,
    6,
    28,
  );
  const atrialKickPressure = clamp(endDiastolicPressure + 3.2, 8, 35);

  const fillRapidEndV = esv + sv * 0.58;
  const fillSlowEndV = esv + sv * 0.87;
  const rapidEjectEndV = esv + sv * 0.45;
  const rapidEjectEndP = peakPressure * 0.86;

  const rapidFilling = samplePoints(22, (t) => ({
    volume: esv + (fillRapidEndV - esv) * t,
    pressure: quadraticBezier(
      mitralOpenPressure,
      mitralOpenPressure - 1.2,
      mitralOpenPressure + 2.8,
      t,
    ),
  }));

  const reducedFilling = samplePoints(18, (t) => ({
    volume: fillRapidEndV + (fillSlowEndV - fillRapidEndV) * t,
    pressure: quadraticBezier(
      mitralOpenPressure + 2.8,
      endDiastolicPressure - 2.4,
      endDiastolicPressure - 1.2,
      t,
    ),
  }));

  const atrialSystole = samplePoints(14, (t) => ({
    volume: fillSlowEndV + (edv - fillSlowEndV) * t,
    pressure: quadraticBezier(
      endDiastolicPressure - 1.2,
      atrialKickPressure + 1.2,
      atrialKickPressure,
      t,
    ),
  }));

  const isovolumicContraction = samplePoints(18, (t) => ({
    volume: edv,
    pressure: atrialKickPressure + (aorticOpenPressure - atrialKickPressure) * t,
  }));

  const rapidEjection = samplePoints(24, (t) => ({
    volume:
      edv -
      (edv - rapidEjectEndV) * (0.62 * t + 0.38 * t * t),
    pressure: quadraticBezier(
      aorticOpenPressure,
      peakPressure,
      rapidEjectEndP,
      t,
    ),
  }));

  const reducedEjection = samplePoints(20, (t) => ({
    volume: rapidEjectEndV + (esv - rapidEjectEndV) * t,
    pressure: quadraticBezier(
      rapidEjectEndP,
      endEjectionPressure + 7,
      endEjectionPressure,
      t,
    ),
  }));

  const isovolumicRelaxation = samplePoints(18, (t) => ({
    volume: esv,
    pressure: endEjectionPressure + (mitralOpenPressure - endEjectionPressure) * t,
  }));

  const stages = [
    rapidFilling,
    reducedFilling,
    atrialSystole,
    isovolumicContraction,
    rapidEjection,
    reducedEjection,
    isovolumicRelaxation,
  ].map((points, index) => createStageWithTimeline(index, points));

  const eventNodes: PvEventNode[] = [
    {
      id: "mitral-close",
      label: "二尖瓣关闭",
      point: { volume: edv, pressure: atrialKickPressure },
    },
    {
      id: "aortic-open",
      label: "主动脉瓣开放",
      point: { volume: edv, pressure: aorticOpenPressure },
    },
    {
      id: "aortic-close",
      label: "主动脉瓣关闭",
      point: { volume: esv, pressure: endEjectionPressure },
    },
    {
      id: "mitral-open",
      label: "二尖瓣开放",
      point: { volume: esv, pressure: mitralOpenPressure },
    },
  ];

  return {
    params,
    metrics: {
      edv: Number(edv.toFixed(1)),
      esv: Number(esv.toFixed(1)),
      sv: Number(sv.toFixed(1)),
      ef: Number(ef.toFixed(1)),
      peakPressure: Number(peakPressure.toFixed(1)),
    },
    stages,
    eventNodes,
    volumeRange: [
      Math.floor(Math.min(40, esv - 20)),
      Math.ceil(Math.max(170, edv + 20)),
    ],
    pressureRange: [0, Math.ceil(Math.max(140, peakPressure + 20))],
  };
}

export function getPvStageAtProgress(progress: number): PvStageId {
  const p = ((progress % 1) + 1) % 1;
  let cursor = 0;

  for (let i = 0; i < STAGE_DURATIONS.length; i += 1) {
    cursor += STAGE_DURATIONS[i];
    if (p <= cursor) {
      return STAGE_META[i].id;
    }
  }

  return STAGE_META[STAGE_META.length - 1].id;
}

export function getStageProgressRange(stageId: PvStageId): [number, number] {
  const index = STAGE_META.findIndex((stage) => stage.id === stageId);
  if (index < 0) {
    return [0, 0];
  }

  const start = STAGE_DURATIONS.slice(0, index).reduce((sum, item) => sum + item, 0);
  return [start, start + STAGE_DURATIONS[index]];
}
