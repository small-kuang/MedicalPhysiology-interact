"use client";

import { Button } from "@/components/ui/Button";
import { OxygenCurveParams } from "@/lib/physiology/oxygenCurveModel";

interface OxygenCurveControlsProps {
  params: OxygenCurveParams;
  onChange: (key: keyof OxygenCurveParams, value: number) => void;
  onReset: () => void;
}

interface ControlMeta {
  key: keyof OxygenCurveParams;
  label: string;
  min: number;
  max: number;
  step: number;
  unit: string;
  formatter?: (value: number) => string;
}

const CONTROLS: ControlMeta[] = [
  {
    key: "pH",
    label: "pH",
    min: 7.1,
    max: 7.7,
    step: 0.01,
    unit: "",
    formatter: (value) => value.toFixed(2),
  },
  {
    key: "pco2",
    label: "PCO₂",
    min: 20,
    max: 70,
    step: 1,
    unit: "mmHg",
  },
  {
    key: "temperature",
    label: "温度",
    min: 34,
    max: 40,
    step: 0.1,
    unit: "℃",
    formatter: (value) => value.toFixed(1),
  },
  {
    key: "dpg",
    label: "2,3-DPG",
    min: 0.6,
    max: 1.6,
    step: 0.01,
    unit: "x",
    formatter: (value) => value.toFixed(2),
  },
];

export function OxygenCurveControls({
  params,
  onChange,
  onReset,
}: OxygenCurveControlsProps) {
  return (
    <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-[0_18px_44px_-32px_rgba(15,23,42,0.45)] sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-indigo-700">
            参数控制
          </p>
          <h3 className="mt-1 text-lg font-semibold text-slate-900">四参数调节</h3>
        </div>
        <Button variant="secondary" onClick={onReset}>
          恢复默认
        </Button>
      </div>

      <div className="mt-4 space-y-4">
        {CONTROLS.map((item) => {
          const value = params[item.key];
          const display = item.formatter ? item.formatter(value) : value.toFixed(0);

          return (
            <div key={item.key} className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
              <div className="flex items-center justify-between">
                <p className="text-sm font-semibold text-slate-900">{item.label}</p>
                <p className="text-xs font-semibold text-slate-700">
                  {display} {item.unit}
                </p>
              </div>
              <input
                type="range"
                min={item.min}
                max={item.max}
                step={item.step}
                value={value}
                onChange={(event) => onChange(item.key, Number(event.target.value))}
                className="mt-2 h-2 w-full cursor-pointer appearance-none rounded-full bg-slate-200 accent-blue-600"
              />
              <div className="mt-1 flex justify-between text-[11px] text-slate-500">
                <span>{item.min}</span>
                <span>{item.max}</span>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
