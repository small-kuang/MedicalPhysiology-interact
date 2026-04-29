export interface OxygenCurveParams {
  pH: number;
  pco2: number;
  temperature: number;
  dpg: number;
}

export interface OxygenCurvePoint {
  po2: number;
  baselineSaturation: number;
  interactiveSaturation: number;
}

export type ShiftDirection = "left" | "neutral" | "right";

export interface OxygenCurveResult {
  points: OxygenCurvePoint[];
  baselineP50: number;
  effectiveP50: number;
  shiftDirection: ShiftDirection;
  deltaP50: number;
}

export interface OxygenQuizQuestion {
  id: string;
  question: string;
  options: string[];
  answerIndex: number;
  explanation: string;
}

export const BASELINE_P50 = 26.6;
const HILL_COEFFICIENT = 2.7;

export const DEFAULT_OXYGEN_PARAMS: OxygenCurveParams = {
  pH: 7.4,
  pco2: 40,
  temperature: 37,
  dpg: 1.0,
};

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

export function saturationFromPo2(po2: number, p50: number) {
  if (po2 <= 0) {
    return 0;
  }

  const po2Pow = Math.pow(po2, HILL_COEFFICIENT);
  const p50Pow = Math.pow(p50, HILL_COEFFICIENT);
  return (po2Pow / (po2Pow + p50Pow)) * 100;
}

// 教学型近似：四个参数共同作用于有效 P50，强调趋势而非临床拟合。
export function calculateEffectiveP50(params: OxygenCurveParams) {
  const phContribution = (7.4 - params.pH) * 22;
  const pco2Contribution = (params.pco2 - 40) * 0.2;
  const temperatureContribution = (params.temperature - 37) * 0.55;
  const dpgContribution = (params.dpg - 1.0) * 16;

  return clamp(
    BASELINE_P50 +
      phContribution +
      pco2Contribution +
      temperatureContribution +
      dpgContribution,
    18,
    45,
  );
}

export function getShiftDirection(deltaP50: number): ShiftDirection {
  if (deltaP50 > 1.2) {
    return "right";
  }
  if (deltaP50 < -1.2) {
    return "left";
  }
  return "neutral";
}

export function buildOxygenCurveData(params: OxygenCurveParams): OxygenCurveResult {
  const effectiveP50 = calculateEffectiveP50(params);
  const deltaP50 = effectiveP50 - BASELINE_P50;
  const shiftDirection = getShiftDirection(deltaP50);

  const points: OxygenCurvePoint[] = [];
  for (let po2 = 0; po2 <= 120; po2 += 2) {
    points.push({
      po2,
      baselineSaturation: Number(saturationFromPo2(po2, BASELINE_P50).toFixed(2)),
      interactiveSaturation: Number(saturationFromPo2(po2, effectiveP50).toFixed(2)),
    });
  }

  return {
    points,
    baselineP50: BASELINE_P50,
    effectiveP50: Number(effectiveP50.toFixed(2)),
    shiftDirection,
    deltaP50: Number(deltaP50.toFixed(2)),
  };
}

export function getOxygenTrendByShift(shift: ShiftDirection) {
  if (shift === "left") {
    return {
      lungUptake: "更有利",
      tissueRelease: "相对不利",
    };
  }
  if (shift === "right") {
    return {
      lungUptake: "相对不利",
      tissueRelease: "更有利",
    };
  }
  return {
    lungUptake: "接近基线",
    tissueRelease: "接近基线",
  };
}

export function getTeachingHintByPo2(po2: number, shift: ShiftDirection) {
  if (po2 >= 60) {
    if (shift === "left") return "肺部摄氧窗口：当前更有利于结合氧。";
    if (shift === "right") return "肺部摄氧窗口：当前结合氧倾向略减。";
    return "肺部摄氧窗口：与基线接近。";
  }

  if (po2 >= 20) {
    if (shift === "right") return "组织释氧窗口：当前更有利于释放氧。";
    if (shift === "left") return "组织释氧窗口：当前释放氧相对减少。";
    return "组织释氧窗口：与基线接近。";
  }

  return "低氧窗口：优先关注组织供氧风险评估。";
}
