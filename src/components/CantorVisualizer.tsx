import React, { useMemo, useState } from 'react';
import {
  CANTOR_FRACTAL_DIMENSION,
  CONCEPT_EPSILON,
  CONCEPT_H,
  computeHammingBounds,
  generateCantorIntervals,
} from '../utils/cantor';

interface CantorVisualizerProps {
  depth: number;
  onDepthChange: (depth: number) => void;
}

export const CantorVisualizer: React.FC<CantorVisualizerProps> = ({ depth, onDepthChange }) => {
  const [selectedCode, setSelectedCode] = useState<string | null>(null);
  const [vectorLengthM, setVectorLengthM] = useState<number>(1000);

  const levels = useMemo(() => {
    const safe = Math.max(0, Math.min(depth, 7));
    return Array.from({ length: safe + 1 }, (_, d) => ({
      level: d,
      intervals: generateCantorIntervals(d),
    }));
  }, [depth]);

  const hamming = useMemo(
    () => computeHammingBounds(vectorLengthM, CONCEPT_H, CONCEPT_EPSILON),
    [vectorLengthM]
  );

  const selectedInterval = useMemo(() => {
    if (!selectedCode) return null;
    for (let i = levels.length - 1; i >= 0; i--) {
      const match = levels[i].intervals.find((inv) => inv.binaryCode === selectedCode);
      if (match) return match;
    }
    return null;
  }, [levels, selectedCode]);

  const currentCount = Math.pow(2, depth);
  const currentDenom = Math.pow(3, depth);

  return (
    <div className="space-y-6">
      <section className="rounded-xl border border-slate-800 bg-[#0b0f18] p-5">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-800/80 pb-4">
          <div>
            <h2 className="text-base font-semibold text-slate-100">
              Mapa fractal de Cantor (construcción finita)
            </h2>
            <p className="mt-1 max-w-2xl text-xs leading-relaxed text-slate-400">
              Expresión conceptual de referencia: <span className="font-mono text-slate-200">∞ − n = NeuroBIN</span>.
              Cada paso retira el tercio central abierto, dejando <span className="font-mono tabular-nums text-slate-200">2^{depth} = {currentCount}</span> intervalos cerrados de longitud <span className="font-mono tabular-nums text-slate-200">1/{currentDenom}</span>.
            </p>
          </div>
          <div className="text-right">
            <p className="text-xs text-slate-400">Dimensión de Hausdorff</p>
            <p className="font-mono text-lg font-semibold tabular-nums text-cyan-300">
              {CANTOR_FRACTAL_DIMENSION.toFixed(5)}
            </p>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-4">
          <label htmlFor="cantor-map-depth" className="text-xs font-medium text-slate-300 whitespace-nowrap">
            Recursión n = <span className="font-mono tabular-nums text-cyan-300">{depth}</span>
          </label>
          <input
            id="cantor-map-depth"
            type="range"
            min={0}
            max={7}
            step={1}
            value={depth}
            onChange={(e) => onDepthChange(parseInt(e.target.value, 10))}
            className="flex-1 min-w-[160px]"
          />
        </div>

        <div className="mt-5 space-y-3 rounded-lg border border-slate-800 bg-[#06080f] p-4">
          {levels.map(({ level, intervals }) => (
            <div key={level} className="space-y-1">
              <div className="flex items-center justify-between text-[11px] font-mono tabular-nums text-slate-400">
                <span>Nivel n = {level}</span>
                <span>
                  {intervals.length} {intervals.length === 1 ? 'intervalo' : 'intervalos'} · long. {intervals[0]?.lengthLabel}
                </span>
              </div>
              <div className="relative h-7 w-full overflow-hidden rounded bg-slate-900/90">
                {intervals.map((inv) => {
                  const isSelected = selectedCode === inv.binaryCode;
                  const widthPct = Math.max((inv.end - inv.start) * 100, 0.25);
                  return (
                    <button
                      key={`${level}-${inv.binaryCode}`}
                      type="button"
                      onClick={() => setSelectedCode(inv.binaryCode)}
                      title={`Código ${inv.binaryCode} · [${inv.start.toFixed(4)}, ${inv.end.toFixed(4)}]`}
                      style={{
                        left: `${inv.start * 100}%`,
                        width: `${widthPct}%`,
                      }}
                      className={`absolute top-0 bottom-0 transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-white ${
                        isSelected
                          ? 'bg-amber-400'
                          : level % 2 === 0
                            ? 'bg-cyan-500/85 hover:bg-cyan-400'
                            : 'bg-sky-500/75 hover:bg-sky-400'
                      }`}
                    />
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
          {selectedInterval ? (
            <span className="font-mono tabular-nums text-slate-200">
              Seleccionado: código {selectedInterval.binaryCode} · nivel {selectedInterval.depth} · [{selectedInterval.start.toFixed(5)}, {selectedInterval.end.toFixed(5)}] · longitud {selectedInterval.lengthLabel}
            </span>
          ) : (
            <span>Haga clic en cualquier segmento para inspeccionar su codificación binaria y rango en [0, 1].</span>
          )}
        </div>
      </section>

      <section className="rounded-xl border border-slate-800 bg-[#0b0f18] p-5">
        <div className="border-b border-slate-800/80 pb-3">
          <h3 className="text-sm font-semibold text-slate-100">
            Cotas exactas de semejanza de Hamming (nota técnica)
          </h3>
          <p className="mt-1 text-xs text-slate-400">
            Para vectores binarios de longitud <span className="font-mono">m ≥ 1</span> y distancia de Hamming <span className="font-mono">d</span>, con <span className="font-mono">β = 1 − d/m</span>, un enlace cumple <span className="font-mono">β ≥ t</span> exactamente cuando <span className="font-mono">d ≤ ⌊m(1 − t)⌋</span>.
          </p>
        </div>

        <div className="mt-4 grid gap-4 md:grid-cols-4">
          <div className="space-y-1.5">
            <label htmlFor="vector-m" className="block text-xs font-medium text-slate-300">
              Longitud del vector (m)
            </label>
            <input
              id="vector-m"
              type="number"
              min={1}
              max={100000}
              value={vectorLengthM}
              onChange={(e) => {
                const parsed = parseInt(e.target.value, 10);
                if (!Number.isNaN(parsed) && parsed >= 1) setVectorLengthM(Math.min(parsed, 100000));
              }}
              className="w-full rounded-md border border-slate-700 bg-slate-900 px-3 py-2 font-mono text-sm tabular-nums text-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500"
            />
            <div className="flex flex-wrap gap-1.5 pt-1 text-[11px]">
              {[167, 1000, 5000].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setVectorLengthM(preset)}
                  className="rounded border border-slate-700 px-2 py-0.5 font-mono tabular-nums text-slate-300 hover:border-cyan-500 hover:text-cyan-200"
                >
                  m={preset}
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-lg border border-slate-800 bg-[#06080f] p-3.5">
            <p className="text-xs text-slate-400">Núcleo H = {CONCEPT_H.toFixed(4)} (⌊m/5000⌋)</p>
            <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-emerald-300">
              {hamming.maxMismatchH}
              <span className="ml-1.5 text-xs font-normal text-slate-500">discrepancias máx.</span>
            </p>
            <p className="mt-1 font-mono text-[11px] tabular-nums text-slate-500">
              β mín. efectivo: {hamming.minBetaH.toFixed(6)}
            </p>
          </div>

          <div className="rounded-lg border border-slate-800 bg-[#06080f] p-3.5">
            <p className="text-xs text-slate-400">Umbral ε = {CONCEPT_EPSILON.toFixed(4)} (⌊3m/500⌋)</p>
            <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-amber-300">
              {hamming.maxMismatchEpsilon}
              <span className="ml-1.5 text-xs font-normal text-slate-500">discrepancias máx.</span>
            </p>
            <p className="mt-1 font-mono text-[11px] tabular-nums text-slate-500">
              β mín. efectivo: {hamming.minBetaEpsilon.toFixed(6)}
            </p>
          </div>

          <div className="rounded-lg border border-slate-800 bg-[#06080f] p-3.5">
            <p className="text-xs text-slate-400">Diferencia entre cotas</p>
            <p className="mt-1 font-mono text-2xl font-semibold tabular-nums text-cyan-300">
              {hamming.maxMismatchEpsilon - hamming.maxMismatchH}
            </p>
            <p className="mt-1 text-[11px] text-slate-500">
              {hamming.differs
                ? 'Cotación diferenciada (primera diferencia en m = 167).'
                : 'Sin diferencia de cota entera para este valor de m.'}
            </p>
          </div>
        </div>

        <p className="mt-4 text-xs text-slate-500">
          Alcance honesto: estas definiciones aritméticas permiten evaluar coherencia computacional; no demuestran por sí solas una identidad matemática general ni constituyen un mecanismo certificado de seguridad o protección de datos.
        </p>
      </section>
    </div>
  );
};
