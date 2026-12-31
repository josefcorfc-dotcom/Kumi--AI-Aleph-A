import React from 'react';
import { RotateCcw } from 'lucide-react';
import { PulseEncoding, SimulationParams } from '../types';
import { DEFAULT_SIMULATION_PARAMS } from '../utils/neuro';

interface ControlPanelProps {
  params: SimulationParams;
  onParamsChange: (next: SimulationParams) => void;
}

const ENCODINGS: Array<{ value: PulseEncoding; label: string }> = [
  { value: 'PWM', label: 'PWM' },
  { value: 'NRZ', label: 'NRZ' },
  { value: 'SPIKE_TRAIN', label: 'Spikes' },
  { value: 'MANCHESTER', label: 'Manchester' },
];

interface SliderFieldProps {
  id: string;
  label: string;
  value: number;
  unit: string;
  min: number;
  max: number;
  step: number;
  decimals?: number;
  onChange: (value: number) => void;
}

function SliderField({
  id,
  label,
  value,
  unit,
  min,
  max,
  step,
  decimals = 2,
  onChange,
}: SliderFieldProps) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-baseline justify-between gap-2">
        <label htmlFor={id} className="text-xs font-medium text-slate-300">
          {label}
        </label>
        <span className="font-mono text-xs tabular-nums text-cyan-300">
          {value.toFixed(decimals)}
          {unit ? <span className="ml-1 text-slate-500">{unit}</span> : null}
        </span>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className="w-full"
      />
    </div>
  );
}

export const ControlPanel: React.FC<ControlPanelProps> = ({ params, onParamsChange }) => {
  return (
    <aside className="flex flex-col gap-5 rounded-xl border border-slate-800 bg-[#0b0f18] p-5">
      <div className="flex items-center justify-between border-b border-slate-800/80 pb-3">
        <div>
          <h2 className="text-sm font-semibold text-slate-100">Parámetros del simulador</h2>
          <p className="mt-0.5 text-xs text-slate-400">Modelo LIF y modulación binaria</p>
        </div>
        <button
          type="button"
          onClick={() => onParamsChange(DEFAULT_SIMULATION_PARAMS)}
          className="inline-flex items-center gap-1.5 rounded-md border border-slate-700 px-2.5 py-1.5 text-xs font-medium text-slate-300 transition-colors hover:border-slate-500 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500 whitespace-nowrap shrink-0"
          title="Restablecer valores por defecto"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          Reiniciar
        </button>
      </div>

      <div className="space-y-2">
        <span className="block text-xs font-medium text-slate-300">Codificación de pulso</span>
        <div className="grid grid-cols-2 gap-1 rounded-lg bg-slate-900 p-1">
          {ENCODINGS.map((item) => {
            const active = params.pulseEncoding === item.value;
            return (
              <button
                key={item.value}
                type="button"
                onClick={() => onParamsChange({ ...params, pulseEncoding: item.value })}
                className={`rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500 ${
                  active
                    ? 'bg-cyan-500/15 text-cyan-200 ring-1 ring-inset ring-cyan-500/40'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="space-y-4">
        <SliderField
          id="cantor-depth"
          label="Profundidad de Cantor (n)"
          value={params.cantorDepth}
          unit="niv"
          min={0}
          max={7}
          step={1}
          decimals={0}
          onChange={(v) => onParamsChange({ ...params, cantorDepth: Math.round(v) })}
        />

        <SliderField
          id="clock-freq"
          label="Frecuencia de reloj"
          value={params.clockFreqHz}
          unit="Hz"
          min={5}
          max={120}
          step={1}
          decimals={0}
          onChange={(v) => onParamsChange({ ...params, clockFreqHz: v })}
        />

        <SliderField
          id="coupling-strength"
          label="Acoplamiento NeuroBIN"
          value={params.couplingStrength}
          unit=""
          min={0}
          max={1}
          step={0.05}
          onChange={(v) => onParamsChange({ ...params, couplingStrength: v })}
        />

        <SliderField
          id="synaptic-noise"
          label="Ruido sináptico"
          value={params.synapticNoise}
          unit=""
          min={0}
          max={1}
          step={0.05}
          onChange={(v) => onParamsChange({ ...params, synapticNoise: v })}
        />
      </div>

      <div className="space-y-4 border-t border-slate-800/80 pt-4">
        <SliderField
          id="resting-potential"
          label="Potencial de reposo"
          value={params.restingPotentialMv}
          unit="mV"
          min={-90}
          max={-50}
          step={1}
          decimals={0}
          onChange={(v) => onParamsChange({ ...params, restingPotentialMv: v })}
        />

        <SliderField
          id="spike-threshold"
          label="Umbral de disparo"
          value={params.thresholdMv}
          unit="mV"
          min={-65}
          max={-30}
          step={1}
          decimals={0}
          onChange={(v) => onParamsChange({ ...params, thresholdMv: v })}
        />

        <SliderField
          id="refractory-period"
          label="Periodo refractario"
          value={params.refractoryPeriodMs}
          unit="ms"
          min={1}
          max={12}
          step={0.5}
          decimals={1}
          onChange={(v) => onParamsChange({ ...params, refractoryPeriodMs: v })}
        />
      </div>
    </aside>
  );
};
