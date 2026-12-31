import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Download, Pause, Play, Save } from 'lucide-react';
import { PulseDataPoint, SimulationParams } from '../types';
import { computeMagnitudeSpectrum } from '../utils/fft';
import { SIMULATION_DT_MS } from '../utils/neuro';

interface PulseOscilloscopeProps {
  params: SimulationParams;
  dataPoints: PulseDataPoint[];
  isRunning: boolean;
  onToggleRunning: () => void;
  onExportCsv: () => void;
  onSaveSnapshot: () => void;
}

export const PulseOscilloscope: React.FC<PulseOscilloscopeProps> = ({
  params,
  dataPoints,
  isRunning,
  onToggleRunning,
  onExportCsv,
  onSaveSnapshot,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [showNeuro, setShowNeuro] = useState(true);
  const [showBin, setShowBin] = useState(true);
  const [showUnified, setShowUnified] = useState(true);
  const [viewMode, setViewMode] = useState<'time' | 'fft'>('time');
  const [probe, setProbe] = useState<{ index: number; point: PulseDataPoint } | null>(null);

  const sampleRateHz = 1000 / SIMULATION_DT_MS;

  const spectrum = useMemo(() => {
    if (viewMode !== 'fft') return [];
    const values = dataPoints.map((pt) => pt.unifiedNeuroBin);
    return computeMagnitudeSpectrum(values, sampleRateHz);
  }, [dataPoints, sampleRateHz, viewMode]);

  useEffect(() => {
    if (viewMode !== 'time') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    const width = Math.max(300, rect.width);
    const height = Math.max(240, rect.height);
    if (canvas.width !== Math.round(width * dpr) || canvas.height !== Math.round(height * dpr)) {
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
    }

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = '#06080f';
    ctx.fillRect(0, 0, width, height);

    const hSection = height / 3;

    // Hairline oscilloscope grid
    ctx.strokeStyle = '#141c2c';
    ctx.lineWidth = 1;
    for (let i = 1; i < 6; i++) {
      const y = (i / 6) * height;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }
    for (let i = 1; i < 10; i++) {
      const x = (i / 10) * width;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }

    // Channel divider lines
    ctx.strokeStyle = '#1f2b42';
    for (let c = 1; c < 3; c++) {
      ctx.beginPath();
      ctx.moveTo(0, hSection * c);
      ctx.lineTo(width, hSection * c);
      ctx.stroke();
    }

    const pts = dataPoints;
    const resting = params.restingPotentialMv;

    if (pts.length > 1) {
      const xFor = (i: number) => (i / Math.max(1, pts.length - 1)) * width;

      // Subtle Cantor-set shading along the bottom of channel 2
      ctx.fillStyle = 'rgba(6, 182, 212, 0.06)';
      for (let i = 0; i < pts.length; i++) {
        if (pts[i].inCantorSet) {
          const x = xFor(i);
          const segW = Math.max(1.5, width / pts.length);
          ctx.fillRect(x, hSection, segW, hSection);
        }
      }

      if (showNeuro) {
        ctx.strokeStyle = '#10b981';
        ctx.lineWidth = 2;
        ctx.beginPath();
        pts.forEach((pt, i) => {
          const x = xFor(i);
          const normV = (pt.neuroVoltageMv - resting) / 105;
          const y = hSection * 0.78 - normV * (hSection * 0.62);
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        });
        ctx.stroke();
      }

      if (showBin) {
        ctx.strokeStyle = '#f59e0b';
        ctx.lineWidth = 1.75;
        ctx.beginPath();
        pts.forEach((pt, i) => {
          const x = xFor(i);
          const y = hSection + hSection * 0.76 - pt.binSignal * (hSection * 0.5);
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        });
        ctx.stroke();
      }

      if (showUnified) {
        ctx.strokeStyle = '#06b6d4';
        ctx.lineWidth = 2.25;
        ctx.beginPath();
        pts.forEach((pt, i) => {
          const x = xFor(i);
          const normUV = (pt.unifiedNeuroBin - resting) / 105;
          const y = hSection * 2 + hSection * 0.78 - normUV * (hSection * 0.62);
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        });
        ctx.stroke();
      }

      if (probe && probe.index < pts.length) {
        const px = xFor(probe.index);
        ctx.strokeStyle = 'rgba(226, 232, 240, 0.35)';
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(px, 0);
        ctx.lineTo(px, height);
        ctx.stroke();
        ctx.setLineDash([]);
      }
    }

    // Channel labels
    ctx.font = '500 11px "IBM Plex Mono", monospace';
    ctx.fillStyle = '#34d399';
    ctx.fillText('Ch1 · Potencial neuronal (mV)', 12, 18);
    ctx.fillStyle = '#fbbf24';
    ctx.fillText(`Ch2 · Pulso binario (${params.pulseEncoding})`, 12, hSection + 18);
    ctx.fillStyle = '#22d3ee';
    ctx.fillText('Ch3 · Señal acoplada NeuroBIN', 12, hSection * 2 + 18);
  }, [dataPoints, params.pulseEncoding, params.restingPotentialMv, probe, showBin, showNeuro, showUnified, viewMode]);

  const handleCanvasMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (dataPoints.length === 0) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const idx = Math.round(ratio * (dataPoints.length - 1));
    setProbe({ index: idx, point: dataPoints[idx] });
  };

  const maxMagnitude = spectrum.reduce((m, bin) => Math.max(m, bin.magnitude), 1);
  const spikeCount = dataPoints.filter((d) => d.isSpike).length;
  const latest = dataPoints[dataPoints.length - 1];

  return (
    <section className="flex flex-col gap-4 rounded-xl border border-slate-800 bg-[#0b0f18] p-5">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-800/80 pb-4">
        <div>
          <h2 className="text-base font-semibold text-slate-100">
            Osciloscopio bio-digital
          </h2>
          <p className="mt-1 text-xs text-slate-400">
            Integración en tiempo real de potencial de acción neuronal y codificación binaria modulada por Cantor.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onToggleRunning}
            className="inline-flex items-center gap-1.5 rounded-md bg-cyan-500 px-3 py-1.5 text-xs font-semibold text-slate-950 transition-colors hover:bg-cyan-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300 whitespace-nowrap shrink-0"
          >
            {isRunning ? <Pause className="h-3.5 w-3.5" aria-hidden="true" /> : <Play className="h-3.5 w-3.5" aria-hidden="true" />}
            {isRunning ? 'Pausar' : 'Reanudar'}
          </button>

          <button
            type="button"
            onClick={onExportCsv}
            className="inline-flex items-center gap-1.5 rounded-md border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:border-slate-500 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500 whitespace-nowrap shrink-0"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            Download CSV
          </button>

          <button
            type="button"
            onClick={onSaveSnapshot}
            className="inline-flex items-center gap-1.5 rounded-md border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:border-slate-500 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500 whitespace-nowrap shrink-0"
          >
            <Save className="h-3.5 w-3.5" aria-hidden="true" />
            Save Session Snapshot
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-900 p-1">
          <button
            type="button"
            onClick={() => setViewMode('time')}
            className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              viewMode === 'time' ? 'bg-slate-800 text-slate-100' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Dominio del tiempo
          </button>
          <button
            type="button"
            onClick={() => setViewMode('fft')}
            className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              viewMode === 'fft' ? 'bg-slate-800 text-slate-100' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Espectro armónico (DFT)
          </button>
        </div>

        {viewMode === 'time' ? (
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <button
              type="button"
              onClick={() => setShowNeuro((v) => !v)}
              className={`rounded-md border px-2.5 py-1 font-medium transition-colors whitespace-nowrap shrink-0 ${
                showNeuro
                  ? 'border-emerald-500/50 bg-emerald-500/10 text-emerald-300'
                  : 'border-slate-800 text-slate-500 hover:text-slate-300'
              }`}
            >
              Ch1 Neuro
            </button>
            <button
              type="button"
              onClick={() => setShowBin((v) => !v)}
              className={`rounded-md border px-2.5 py-1 font-medium transition-colors whitespace-nowrap shrink-0 ${
                showBin
                  ? 'border-amber-500/50 bg-amber-500/10 text-amber-300'
                  : 'border-slate-800 text-slate-500 hover:text-slate-300'
              }`}
            >
              Ch2 Binario
            </button>
            <button
              type="button"
              onClick={() => setShowUnified((v) => !v)}
              className={`rounded-md border px-2.5 py-1 font-medium transition-colors whitespace-nowrap shrink-0 ${
                showUnified
                  ? 'border-cyan-500/50 bg-cyan-500/10 text-cyan-300'
                  : 'border-slate-800 text-slate-500 hover:text-slate-300'
              }`}
            >
              Ch3 Acoplada
            </button>
          </div>
        ) : (
          <span className="font-mono text-xs tabular-nums text-slate-400">
            Muestreo: {sampleRateHz.toFixed(0)} Hz · Ventana Hann ({dataPoints.length} muestras)
          </span>
        )}
      </div>

      {viewMode === 'time' ? (
        <div className="relative overflow-hidden rounded-lg border border-slate-800 bg-[#06080f]">
          <canvas
            ref={canvasRef}
            onMouseMove={handleCanvasMove}
            onMouseLeave={() => setProbe(null)}
            className="h-[340px] w-full cursor-crosshair block"
          />
          {probe ? (
            <div className="pointer-events-none absolute right-3 top-3 rounded-md border border-slate-700 bg-[#0b0f18]/95 px-2.5 py-1.5 font-mono text-[11px] tabular-nums text-slate-200">
              <span>t={probe.point.timeMs.toFixed(1)} ms</span>
              <span className="mx-1.5 text-slate-600">·</span>
              <span className="text-emerald-300">{probe.point.neuroVoltageMv.toFixed(1)} mV</span>
              <span className="mx-1.5 text-slate-600">·</span>
              <span className="text-amber-300">BIN={probe.point.binSignal}</span>
              <span className="mx-1.5 text-slate-600">·</span>
              <span className="text-cyan-300">U={probe.point.unifiedNeuroBin.toFixed(1)} mV</span>
            </div>
          ) : null}
        </div>
      ) : (
        <div className="flex h-[340px] flex-col justify-between rounded-lg border border-slate-800 bg-[#06080f] p-4">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Magnitud espectral de Ch3 (señal acoplada NeuroBIN)</span>
            <span className="font-mono tabular-nums">Pico máx: {maxMagnitude.toFixed(2)} mV</span>
          </div>
          {spectrum.length > 0 ? (
            <svg viewBox="0 0 640 240" className="h-[245px] w-full" role="img" aria-label="Espectro armónico DFT">
              {[0.25, 0.5, 0.75, 1].map((g) => (
                <line
                  key={g}
                  x1={0}
                  x2={640}
                  y1={220 - g * 195}
                  y2={220 - g * 195}
                  stroke="#141c2c"
                  strokeWidth={1}
                />
              ))}
              {spectrum.map((bin, i) => {
                const barW = 640 / spectrum.length - 2;
                const h = Math.max(2, (bin.magnitude / maxMagnitude) * 195);
                const x = i * (640 / spectrum.length) + 1;
                return (
                  <rect
                    key={bin.freqHz}
                    x={x}
                    y={220 - h}
                    width={Math.max(2, barW)}
                    height={h}
                    rx={1}
                    fill="#06b6d4"
                    fillOpacity={0.8}
                  >
                    <title>
                      {bin.freqHz.toFixed(1)} Hz: {bin.magnitude.toFixed(2)} mV
                    </title>
                  </rect>
                );
              })}
              <text x={4} y={236} fill="#64748b" fontSize={10} fontFamily="IBM Plex Mono, monospace">
                {spectrum[0]?.freqHz.toFixed(1)} Hz
              </text>
              <text x={595} y={236} fill="#64748b" fontSize={10} fontFamily="IBM Plex Mono, monospace">
                {spectrum[spectrum.length - 1]?.freqHz.toFixed(0)} Hz
              </text>
            </svg>
          ) : (
            <div className="flex flex-1 items-center justify-center text-xs text-slate-500">
              Recolectando muestras para calcular el espectro…
            </div>
          )}
        </div>
      )}

      <div className="grid grid-cols-2 gap-4 border-t border-slate-800/80 pt-3 sm:grid-cols-4">
        <div>
          <p className="text-xs text-slate-400">Muestras en búfer</p>
          <p className="mt-0.5 font-mono text-lg font-semibold tabular-nums text-slate-100">
            {dataPoints.length}
          </p>
        </div>
        <div>
          <p className="text-xs text-slate-400">Potencial actual</p>
          <p className="mt-0.5 font-mono text-lg font-semibold tabular-nums text-emerald-300">
            {latest ? `${latest.neuroVoltageMv.toFixed(1)}` : '—'}
            <span className="ml-1 text-xs font-normal text-slate-500">mV</span>
          </p>
        </div>
        <div>
          <p className="text-xs text-slate-400">Disparos en ventana</p>
          <p className="mt-0.5 font-mono text-lg font-semibold tabular-nums text-cyan-300">
            {spikeCount}
          </p>
        </div>
        <div>
          <p className="text-xs text-slate-400">Conjunto de Cantor</p>
          <p className="mt-0.5 font-mono text-lg font-semibold tabular-nums text-slate-100">
            {latest ? (latest.inCantorSet ? 'Dentro' : 'Brecha') : '—'}
          </p>
        </div>
      </div>
    </section>
  );
};
