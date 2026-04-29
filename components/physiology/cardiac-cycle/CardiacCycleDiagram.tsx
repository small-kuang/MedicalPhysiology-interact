import {
  CardiacAnimationState,
  CardiacTrendSnapshot,
  CARDIAC_CYCLE_PHASES,
} from "@/lib/physiology/cardiacCycle";
import { cn } from "@/lib/utils";

interface CardiacCycleDiagramProps {
  time: number;
  animationState: CardiacAnimationState;
  trendSnapshot: CardiacTrendSnapshot;
}

type Point = [number, number];

interface FlowPathConfig {
  id: string;
  points: Point[];
  color: string;
  intensity: number;
  particles: number;
  speed: number;
}

function clamp01(value: number) {
  if (value < 0) return 0;
  if (value > 1) return 1;
  return value;
}

function buildPolylinePath(points: Point[]) {
  return points
    .map(([x, y], index) => `${index === 0 ? "M" : "L"} ${x} ${y}`)
    .join(" ");
}

function getTotalLength(points: Point[]) {
  let total = 0;
  for (let i = 1; i < points.length; i += 1) {
    const [x1, y1] = points[i - 1];
    const [x2, y2] = points[i];
    total += Math.hypot(x2 - x1, y2 - y1);
  }
  return total;
}

function getPointOnPolyline(points: Point[], progress: number): Point {
  if (points.length === 0) {
    return [0, 0];
  }
  if (points.length === 1) {
    return points[0];
  }

  const totalLength = getTotalLength(points);
  const target = clamp01(progress) * totalLength;

  let traveled = 0;
  for (let i = 1; i < points.length; i += 1) {
    const [x1, y1] = points[i - 1];
    const [x2, y2] = points[i];
    const segmentLength = Math.hypot(x2 - x1, y2 - y1);

    if (traveled + segmentLength >= target) {
      const local = (target - traveled) / segmentLength;
      return [x1 + (x2 - x1) * local, y1 + (y2 - y1) * local];
    }

    traveled += segmentLength;
  }

  return points[points.length - 1];
}

function getAngleOnPolyline(points: Point[], progress: number) {
  const [x1, y1] = getPointOnPolyline(points, clamp01(progress));
  const [x2, y2] = getPointOnPolyline(points, clamp01(progress + 0.02));
  return (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI;
}

function scaleAround(cx: number, cy: number, sx: number, sy: number) {
  return `translate(${cx} ${cy}) scale(${sx} ${sy}) translate(${-cx} ${-cy})`;
}

function valveTone(openRatio: number) {
  if (openRatio > 0.55) {
    return {
      stroke: "#16a34a",
      glow: "drop-shadow-[0_0_6px_rgba(22,163,74,0.45)]",
      label: "开放",
    };
  }

  return {
    stroke: "#64748b",
    glow: "",
    label: "关闭",
  };
}

function trendTone(direction: "up" | "down" | "steady") {
  if (direction === "up") {
    return "text-rose-600";
  }
  if (direction === "down") {
    return "text-sky-700";
  }
  return "text-slate-500";
}

function shortPhaseLabel(name: string) {
  if (name === "舒张末过渡期") {
    return "末过渡";
  }
  return name.replace("期", "");
}

function ValveGlyph({
  x,
  y,
  orientation,
  openRatio,
  label,
  active,
}: {
  x: number;
  y: number;
  orientation: number;
  openRatio: number;
  label: string;
  active: boolean;
}) {
  const state = valveTone(openRatio);
  const closedAngle = 14;
  const openAngle = 52;
  const spread = closedAngle + (openAngle - closedAngle) * openRatio;
  const leafletLength = 16;

  return (
    <g transform={`translate(${x} ${y}) rotate(${orientation})`}>
      <g className={cn("transition-all duration-300", active && state.glow)}>
        <line
          x1={0}
          y1={0}
          x2={leafletLength}
          y2={0}
          transform={`rotate(${-spread})`}
          stroke={state.stroke}
          strokeWidth={3}
          strokeLinecap="round"
        />
        <line
          x1={0}
          y1={0}
          x2={leafletLength}
          y2={0}
          transform={`rotate(${spread})`}
          stroke={state.stroke}
          strokeWidth={3}
          strokeLinecap="round"
        />
        <circle cx={0} cy={0} r={3.2} fill={state.stroke} />
      </g>
      <text
        x={-20}
        y={-12}
        transform={`rotate(${-orientation})`}
        className="fill-slate-700 text-[11px] font-medium"
      >
        {label}
      </text>
    </g>
  );
}

function FlowLayer({ flow, time }: { flow: FlowPathConfig; time: number }) {
  const path = buildPolylinePath(flow.points);
  const opacity = 0.18 + flow.intensity * 0.82;

  return (
    <g opacity={opacity}>
      <path
        d={path}
        stroke={flow.color}
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
        strokeOpacity={0.5}
      />

      {Array.from({ length: flow.particles }).map((_, index) => {
        const progress = (time * flow.speed + index / flow.particles) % 1;
        const [x, y] = getPointOnPolyline(flow.points, progress);
        const angle = getAngleOnPolyline(flow.points, progress);
        const particleOpacity = 0.25 + flow.intensity * 0.75;
        const radius = 1.5 + flow.intensity * 1.3;

        return (
          <g key={`${flow.id}-particle-${index}`} transform={`translate(${x} ${y})`}>
            <circle r={radius} fill={flow.color} fillOpacity={particleOpacity} />
            {index % 3 === 0 && (
              <polygon
                points="0,-2.5 4,0 0,2.5"
                transform={`translate(5 0) rotate(${angle})`}
                fill={flow.color}
                fillOpacity={particleOpacity * 0.8}
              />
            )}
          </g>
        );
      })}
    </g>
  );
}

export function CardiacCycleDiagram({
  time,
  animationState,
  trendSnapshot,
}: CardiacCycleDiagramProps) {
  const { phase, point, valveOpen, atrialContraction, ventricularContraction } =
    animationState;

  const atrialScale = 1 - atrialContraction * 0.08;
  const rvContract = ventricularContraction * 0.68 + animationState.ventricularTension * 0.2;
  const lvContract = ventricularContraction * 0.92 + animationState.ventricularTension * 0.14;
  const expansionBoost = animationState.ventricularExpansion;

  const rvScaleX = 1 + expansionBoost * 0.05 - rvContract * 0.11;
  const rvScaleY = 1 + expansionBoost * 0.09 - rvContract * 0.16;
  const lvScaleX = 1 + expansionBoost * 0.04 - lvContract * 0.12;
  const lvScaleY = 1 + expansionBoost * 0.1 - lvContract * 0.19;

  const flowPaths: FlowPathConfig[] = [
    {
      id: "svc",
      points: [
        [180, 78],
        [220, 112],
        [250, 150],
      ],
      color: "#38bdf8",
      intensity: animationState.flowIntensity.venousReturn,
      particles: 7,
      speed: 1.35,
    },
    {
      id: "ivc",
      points: [
        [185, 430],
        [225, 386],
        [254, 340],
      ],
      color: "#38bdf8",
      intensity: animationState.flowIntensity.venousReturn,
      particles: 7,
      speed: 1.35,
    },
    {
      id: "pulmonary-vein",
      points: [
        [760, 282],
        [700, 255],
        [640, 226],
        [592, 192],
      ],
      color: "#fb7185",
      intensity: animationState.flowIntensity.venousReturn * 0.86,
      particles: 7,
      speed: 1.25,
    },
    {
      id: "tricuspid-flow",
      points: [
        [280, 206],
        [287, 248],
        [295, 282],
      ],
      color: "#0ea5e9",
      intensity: animationState.flowIntensity.atrioventricular,
      particles: 6,
      speed: 1.6,
    },
    {
      id: "mitral-flow",
      points: [
        [560, 206],
        [555, 246],
        [547, 284],
      ],
      color: "#f43f5e",
      intensity: animationState.flowIntensity.atrioventricular,
      particles: 6,
      speed: 1.6,
    },
    {
      id: "pulmonary-out",
      points: [
        [320, 300],
        [400, 245],
        [536, 188],
        [700, 148],
        [760, 130],
      ],
      color: "#0284c7",
      intensity: animationState.flowIntensity.outflow * 0.9,
      particles: 9,
      speed: 1.9,
    },
    {
      id: "aortic-out",
      points: [
        [548, 294],
        [600, 236],
        [656, 168],
        [724, 93],
        [780, 68],
      ],
      color: "#ef4444",
      intensity: animationState.flowIntensity.outflow,
      particles: 9,
      speed: 1.95,
    },
  ];

  const valveItems = [
    { name: "三尖瓣", open: valveOpen.tricuspid },
    { name: "二尖瓣", open: valveOpen.mitral },
    { name: "肺动脉瓣", open: valveOpen.pulmonary },
    { name: "主动脉瓣", open: valveOpen.aortic },
  ];
  const currentPhaseIndex = Math.max(
    0,
    CARDIAC_CYCLE_PHASES.findIndex((item) => item.id === phase.id),
  );
  const prevPhase =
    CARDIAC_CYCLE_PHASES[
      (currentPhaseIndex - 1 + CARDIAC_CYCLE_PHASES.length) %
        CARDIAC_CYCLE_PHASES.length
    ];
  const nextPhase =
    CARDIAC_CYCLE_PHASES[(currentPhaseIndex + 1) % CARDIAC_CYCLE_PHASES.length];

  return (
    <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-[0_20px_45px_-34px_rgba(15,23,42,0.45)] sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-cyan-700">
            心动周期主动画
          </p>
          <h2 className="mt-2 text-xl font-semibold text-slate-900">{phase.name}</h2>
          <p className="mt-1 text-sm text-slate-600">{phase.explanation}</p>
        </div>
        <div className="text-right">
          <p className="text-xs text-slate-500">归一化时间</p>
          <p className="text-lg font-semibold text-slate-900">{time.toFixed(3)}</p>
          {phase.optionalHeartSound && (
            <span className="mt-1 inline-flex rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700">
              心音：{phase.optionalHeartSound}
            </span>
          )}
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {CARDIAC_CYCLE_PHASES.map((item) => (
          <span
            key={item.id}
            className={cn(
              "rounded-full border px-2.5 py-1 text-xs font-medium transition-colors",
              item.id === phase.id
                ? "border-cyan-300 bg-cyan-50 text-cyan-700"
                : "border-slate-200 bg-white text-slate-500",
            )}
          >
            {item.name}
          </span>
        ))}
      </div>

      <div className="mt-3 rounded-2xl border border-slate-200 bg-slate-50 p-3">
        <div className="mb-2 flex items-center justify-between text-[11px] text-slate-500">
          <span>周期分段定位</span>
          <span>
            {String(currentPhaseIndex + 1).padStart(2, "0")} /{" "}
            {String(CARDIAC_CYCLE_PHASES.length).padStart(2, "0")}
          </span>
        </div>
        <div className="relative">
          <div className="flex h-8 overflow-hidden rounded-lg border border-slate-200 bg-white">
            {CARDIAC_CYCLE_PHASES.map((item, index) => {
              const isActive = item.id === phase.id;
              return (
                <div
                  key={`${item.id}-strip`}
                  className={cn(
                    "grid place-items-center border-r border-slate-100 text-[11px] font-medium last:border-r-0",
                    isActive ? "bg-cyan-100 text-cyan-800" : "text-slate-600",
                  )}
                  style={{ flexBasis: `${(item.end - item.start) * 100}%` }}
                  title={`${index + 1}. ${item.name}`}
                >
                  {index + 1}
                </div>
              );
            })}
          </div>
          <div
            className="pointer-events-none absolute -top-1 h-10 w-[2px] rounded bg-slate-900/70"
            style={{ left: `calc(${(time * 100).toFixed(2)}% - 1px)` }}
          />
        </div>
        <div className="mt-2 grid gap-1 text-xs text-slate-600 sm:grid-cols-3">
          <p>
            上一期：<span className="font-semibold">{shortPhaseLabel(prevPhase.name)}</span>
          </p>
          <p>
            当前期：
            <span className="font-semibold text-cyan-700">
              {String(currentPhaseIndex + 1).padStart(2, "0")} {shortPhaseLabel(phase.name)}
            </span>
          </p>
          <p>
            下一期：<span className="font-semibold">{shortPhaseLabel(nextPhase.name)}</span>
          </p>
        </div>
      </div>

      <div className="mt-5 rounded-2xl border border-slate-200 bg-[linear-gradient(180deg,#f8fcff_0%,#ffffff_42%,#fcfefe_100%)] p-3">
        <svg
          viewBox="0 0 860 500"
          className="h-[420px] w-full rounded-xl"
          role="img"
          aria-label="心动周期联动动画：心腔运动、瓣膜开闭与血流路径"
        >
          <defs>
            <linearGradient id="rightHeartFill" x1="0%" x2="100%" y1="0%" y2="100%">
              <stop offset="0%" stopColor="#dbeafe" />
              <stop offset="100%" stopColor="#bfdbfe" />
            </linearGradient>
            <linearGradient id="leftHeartFill" x1="0%" x2="100%" y1="0%" y2="100%">
              <stop offset="0%" stopColor="#fecdd3" />
              <stop offset="100%" stopColor="#fda4af" />
            </linearGradient>
            <filter id="chamberGlow" x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow
                dx="0"
                dy="0"
                stdDeviation="5"
                floodOpacity="0.25"
                floodColor="#334155"
              />
            </filter>
          </defs>

          <path
            d="M240 96 C240 54 304 32 352 62 C388 34 468 34 500 74 C560 42 628 74 640 138 C651 191 642 272 614 340 C578 420 505 464 432 457 C347 449 282 402 251 333 C226 275 224 198 238 142 C242 127 243 110 240 96 Z"
            fill="#f8fafc"
            stroke="#cbd5e1"
            strokeWidth={2}
          />

          <path d="M170 60 L250 148" stroke="#8aa2bc" strokeWidth={10} strokeLinecap="round" fill="none" />
          <path d="M176 444 L256 344" stroke="#8aa2bc" strokeWidth={10} strokeLinecap="round" fill="none" />
          <path d="M770 286 L594 198" stroke="#b9a7b4" strokeWidth={10} strokeLinecap="round" fill="none" />
          <path d="M760 130 C688 145 608 173 520 230" stroke="#8aa2bc" strokeWidth={10} strokeLinecap="round" fill="none" />
          <path d="M780 68 C708 90 637 165 585 250" stroke="#bf8f99" strokeWidth={10} strokeLinecap="round" fill="none" />

          {flowPaths.map((flow) => (
            <FlowLayer key={flow.id} flow={flow} time={time} />
          ))}

          <g
            transform={scaleAround(280, 170, atrialScale, 1 - atrialContraction * 0.05)}
            filter="url(#chamberGlow)"
          >
            <path
              d="M232 154 C232 124 253 104 282 102 C315 100 338 123 338 158 C338 194 314 216 282 218 C250 220 232 196 232 154 Z"
              fill="url(#rightHeartFill)"
              stroke="#60a5fa"
              strokeWidth={2.2}
            />
          </g>
          <g
            transform={scaleAround(560, 170, atrialScale, 1 - atrialContraction * 0.05)}
            filter="url(#chamberGlow)"
          >
            <path
              d="M514 154 C514 122 535 102 565 101 C597 100 622 123 622 158 C622 194 598 216 565 218 C533 220 514 197 514 154 Z"
              fill="url(#leftHeartFill)"
              stroke="#fb7185"
              strokeWidth={2.2}
            />
          </g>

          <g transform={scaleAround(300, 320, rvScaleX, rvScaleY)} filter="url(#chamberGlow)">
            <path
              d="M242 304 C242 262 274 238 314 241 C355 244 383 275 384 321 C385 372 355 411 317 420 C271 431 236 396 231 346 C229 333 229 317 242 304 Z"
              fill="url(#rightHeartFill)"
              stroke="#3b82f6"
              strokeWidth={2.4}
            />
          </g>
          <g transform={scaleAround(540, 320, lvScaleX, lvScaleY)} filter="url(#chamberGlow)">
            <path
              d="M472 300 C474 258 505 235 547 239 C590 243 618 274 619 323 C621 376 593 422 548 441 C506 424 470 377 468 330 C468 319 469 310 472 300 Z"
              fill="url(#leftHeartFill)"
              stroke="#ef4444"
              strokeWidth={2.4}
            />
          </g>

          <text x="264" y="166" className="fill-slate-700 text-[13px] font-semibold">
            右心房
          </text>
          <text x="542" y="166" className="fill-slate-700 text-[13px] font-semibold">
            左心房
          </text>
          <text x="282" y="325" className="fill-slate-700 text-[13px] font-semibold">
            右心室
          </text>
          <text x="523" y="325" className="fill-slate-700 text-[13px] font-semibold">
            左心室
          </text>

          <ValveGlyph
            x={292}
            y={228}
            orientation={90}
            openRatio={valveOpen.tricuspid}
            label="三尖瓣"
            active={valveOpen.tricuspid > 0.4}
          />
          <ValveGlyph
            x={554}
            y={228}
            orientation={90}
            openRatio={valveOpen.mitral}
            label="二尖瓣"
            active={valveOpen.mitral > 0.4}
          />
          <ValveGlyph
            x={358}
            y={268}
            orientation={-30}
            openRatio={valveOpen.pulmonary}
            label="肺动脉瓣"
            active={valveOpen.pulmonary > 0.4}
          />
          <ValveGlyph
            x={584}
            y={254}
            orientation={-46}
            openRatio={valveOpen.aortic}
            label="主动脉瓣"
            active={valveOpen.aortic > 0.4}
          />

          <text x="126" y="58" className="fill-slate-500 text-[12px]">
            上腔静脉
          </text>
          <text x="126" y="456" className="fill-slate-500 text-[12px]">
            下腔静脉
          </text>
          <text x="744" y="302" className="fill-slate-500 text-[12px]">
            肺静脉
          </text>
          <text x="752" y="136" className="fill-slate-500 text-[12px]">
            肺动脉
          </text>
          <text x="762" y="66" className="fill-slate-500 text-[12px]">
            主动脉
          </text>
        </svg>
      </div>

      <div className="mt-4 grid gap-3 lg:grid-cols-[1.1fr_1fr]">
        <div className="rounded-2xl border border-slate-200 bg-slate-50/85 p-4">
          <p className="text-sm font-semibold text-slate-800">阶段机制</p>
          <p className="mt-2 text-sm leading-6 text-slate-600">{phase.explanation}</p>
          <p className="mt-2 text-sm leading-6 text-slate-500">{phase.flowDescription}</p>
          <p className="mt-2 text-xs text-slate-500">血流与机械联动：{phase.trendSummary}</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-slate-50/85 p-4">
          <p className="text-sm font-semibold text-slate-800">瓣膜与趋势联动</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {valveItems.map((item) => {
              const state = valveTone(item.open);
              return (
                <span
                  key={item.name}
                  className={cn(
                    "rounded-full border px-2.5 py-1 text-xs font-medium",
                    item.open > 0.55
                      ? "border-emerald-300 bg-emerald-50 text-emerald-700"
                      : "border-slate-300 bg-slate-100 text-slate-600",
                  )}
                >
                  {item.name}：{state.label}
                </span>
              );
            })}
          </div>
          <dl className="mt-3 grid gap-1 text-xs">
            <div className="flex justify-between">
              <dt className="text-slate-500">左房压</dt>
              <dd className={trendTone(trendSnapshot.leftAtrialPressure.direction)}>
                {trendSnapshot.leftAtrialPressure.symbol}{" "}
                {trendSnapshot.leftAtrialPressure.dynamicLabel}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-500">左室压</dt>
              <dd className={trendTone(trendSnapshot.leftVentricularPressure.direction)}>
                {trendSnapshot.leftVentricularPressure.symbol}{" "}
                {trendSnapshot.leftVentricularPressure.dynamicLabel}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-500">主动脉压</dt>
              <dd className={trendTone(trendSnapshot.aorticPressure.direction)}>
                {trendSnapshot.aorticPressure.symbol} {trendSnapshot.aorticPressure.dynamicLabel}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-500">左室容积</dt>
              <dd className={trendTone(trendSnapshot.leftVentricularVolume.direction)}>
                {trendSnapshot.leftVentricularVolume.symbol}{" "}
                {trendSnapshot.leftVentricularVolume.dynamicLabel}
              </dd>
            </div>
          </dl>
          <p className="mt-2 text-xs text-slate-500">
            当前数值：LAP {point.leftAtrialPressure.toFixed(1)} / LVP{" "}
            {point.leftVentricularPressure.toFixed(1)} / AOP {point.aorticPressure.toFixed(1)} /
            LVV {point.leftVentricularVolume.toFixed(1)}
          </p>
        </div>
      </div>
    </section>
  );
}
