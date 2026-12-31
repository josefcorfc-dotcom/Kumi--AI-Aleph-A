import { useCallback, useEffect, useRef, useState } from 'react';
import { Save } from 'lucide-react';
import { ApacheLicenseView } from './components/ApacheLicenseView';
import { CantorVisualizer } from './components/CantorVisualizer';
import { ControlPanel } from './components/ControlPanel';
import { IpMatrixManager } from './components/IpMatrixManager';
import { LfppiExplorer } from './components/LfppiExplorer';
import { PulseOscilloscope } from './components/PulseOscilloscope';
import { SignalCodex } from './components/SignalCodex';
import { LFPPI_METADATA } from './data/lfppiData';
import { AppSection, PulseDataPoint, SimulationParams } from './types';
import { triggerTextDownload } from './utils/download';
import {
  DEFAULT_SIMULATION_PARAMS,
  SIMULATION_DT_MS,
  createBioDigitalSimulator,
} from './utils/neuro';

const BUFFER_LIMIT = 240;

const NAV_ITEMS: Array<{ id: AppSection; label: string }> = [
  { id: 'simulator', label: 'Simulador' },
  { id: 'cantor', label: 'Cantor' },
  { id: 'lfppi', label: 'Licencias LFPPI' },
  { id: 'matrix', label: 'Matriz IP' },
  { id: 'apache', label: 'Apache 2.0' },
];

export default function App() {
  const [activeSection, setActiveSection] = useState<AppSection>('lfppi');
  const [params, setParams] = useState<SimulationParams>(DEFAULT_SIMULATION_PARAMS);
  const [isRunning, setIsRunning] = useState(true);
  const [dataPoints, setDataPoints] = useState<PulseDataPoint[]>([]);

  const simulatorRef = useRef<(timeMs: number) => PulseDataPoint>(
    createBioDigitalSimulator(DEFAULT_SIMULATION_PARAMS)
  );
  const timeRef = useRef(0);

  const handleParamsChange = useCallback((next: SimulationParams) => {
    setParams(next);
    simulatorRef.current = createBioDigitalSimulator(next);
    timeRef.current = 0;
    const warmStart: PulseDataPoint[] = [];
    for (let i = 0; i < 80; i++) {
      timeRef.current += SIMULATION_DT_MS;
      warmStart.push(simulatorRef.current(timeRef.current));
    }
    setDataPoints(warmStart);
  }, []);

  // Seed initial buffer once on mount so oscilloscope and exports always have real computed points.
  useEffect(() => {
    const initial: PulseDataPoint[] = [];
    for (let i = 0; i < 120; i++) {
      timeRef.current += SIMULATION_DT_MS;
      initial.push(simulatorRef.current(timeRef.current));
    }
    setDataPoints(initial);
  }, []);

  useEffect(() => {
    if (!isRunning) return;
    const timer = window.setInterval(() => {
      const batch: PulseDataPoint[] = [];
      for (let i = 0; i < 6; i++) {
        timeRef.current += SIMULATION_DT_MS;
        batch.push(simulatorRef.current(timeRef.current));
      }
      setDataPoints((prev) => [...prev, ...batch].slice(-BUFFER_LIMIT));
    }, 50);

    return () => window.clearInterval(timer);
  }, [isRunning]);

  const handleExportCsv = useCallback(() => {
    const header = 'time_ms,neuro_voltage_mv,bin_signal,unified_neurobin_mv,is_spike,in_cantor_set';
    const rows = dataPoints.map((pt) =>
      [
        pt.timeMs.toFixed(2),
        pt.neuroVoltageMv.toFixed(4),
        pt.binSignal,
        pt.unifiedNeuroBin.toFixed(4),
        pt.isSpike ? 1 : 0,
        pt.inCantorSet ? 1 : 0,
      ].join(',')
    );
    triggerTextDownload(
      [header, ...rows].join('\n'),
      `neurobin-pulses-${Date.now()}.csv`,
      'text/csv;charset=utf-8'
    );
  }, [dataPoints]);

  const handleSaveSnapshot = useCallback(() => {
    const snapshot = {
      project: 'NeuroBIN - Cantor Recursion Bio-Digital Simulator',
      author: 'José Francisco Cantoriano Leyva',
      orcid: 'https://orcid.org/0009-0007-6963-1205',
      softwareLicense: 'Apache-2.0',
      industrialPropertyReference: {
        law: LFPPI_METADATA.title,
        published: LFPPI_METADATA.published,
        lastReform: LFPPI_METADATA.lastReform,
        note: LFPPI_METADATA.sourceNote,
      },
      capturedAt: new Date().toISOString(),
      parameters: params,
      sampleCount: dataPoints.length,
      pulseData: dataPoints,
    };
    triggerTextDownload(
      JSON.stringify(snapshot, null, 2),
      `neurobin-session-snapshot-${Date.now()}.json`,
      'application/json'
    );
  }, [dataPoints, params]);

  return (
    <div className="min-h-screen flex flex-col bg-[#07090e] text-slate-100">
      <header className="sticky top-0 z-20 border-b border-slate-800/90 bg-[#07090e]/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-[1360px] items-center justify-between gap-8 px-6 py-3.5">
          {/* Zone 1: Single-line brand wordmark */}
          <button
            type="button"
            onClick={() => setActiveSection('simulator')}
            className="text-lg font-bold tracking-tight text-slate-100 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500 rounded"
          >
            NeuroBIN
          </button>

          {/* Zone 2: Concise single-line navigation links */}
          <nav
            aria-label="Navegación principal"
            className="flex items-center gap-5 overflow-x-auto text-sm font-medium"
          >
            {NAV_ITEMS.map((item) => {
              const active = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveSection(item.id)}
                  className={`border-b-2 py-1 text-xs sm:text-sm transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500 rounded-t ${
                    active
                      ? 'border-cyan-400 text-slate-100'
                      : 'border-transparent text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Single primary action */}
          <button
            type="button"
            onClick={handleSaveSnapshot}
            className="inline-flex items-center gap-1.5 rounded-md bg-cyan-500 px-3.5 py-2 text-xs font-semibold text-slate-950 transition-colors hover:bg-cyan-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300 whitespace-nowrap shrink-0"
          >
            <Save className="h-3.5 w-3.5" aria-hidden="true" />
            Exportar Snapshot
          </button>
        </div>
      </header>

      <main className="mx-auto w-full max-w-[1360px] flex-1 px-6 py-8">
        <div className="mb-8 flex flex-col gap-2 border-b border-slate-800/80 pb-6 md:flex-row md:items-end md:justify-between">
          <div className="max-w-3xl space-y-1.5">
            <h1 className="text-2xl font-bold tracking-tight text-slate-100 sm:text-3xl [text-wrap:balance]">
              {activeSection === 'simulator' && 'Simulador bio-digital de recursión de Cantor'}
              {activeSection === 'cantor' && 'Construcción finita de Cantor y cotas de Hamming'}
              {activeSection === 'lfppi' && 'Licencias y propiedad industrial (LFPPI)'}
              {activeSection === 'matrix' && 'Matriz de licencias y estado de activos'}
              {activeSection === 'apache' && 'Licencia de código abierto Apache 2.0'}
            </h1>
            <p className="text-sm text-slate-400">
              {activeSection === 'simulator' &&
                'Acoplamiento entre un modelo neuronal leaky integrate-and-fire y señales binarias moduladas por niveles de Cantor.'}
              {activeSection === 'cantor' &&
                'Inspección interactiva de intervalos finitos y límites enteros exactos para los umbrales de referencia H = 0.9998 y ε = 0.9940.'}
              {activeSection === 'lfppi' &&
                'Disposiciones de licencias, secretos industriales, franquicias, sanciones y reformas recientes (DOF 15-01-2026) con verificador de plazos.'}
              {activeSection === 'matrix' &&
                'Distinción documental entre código abierto (Apache-2.0), propuesta conceptual en revisión y derechos regulados por el IMPI.'}
              {activeSection === 'apache' &&
                'Términos, archivo NOTICE y alcance de protección de software para el proyecto NeuroBIN.'}
            </p>
          </div>

          <div className="text-xs text-slate-400 font-mono tabular-nums whitespace-nowrap">
            ∞ − n = NeuroBIN · Apache-2.0
          </div>
        </div>

        {activeSection === 'simulator' && (
          <div className="space-y-6">
            <div className="grid gap-6 lg:grid-cols-12 items-start">
              <div className="lg:col-span-4 xl:col-span-3">
                <ControlPanel params={params} onParamsChange={handleParamsChange} />
              </div>
              <div className="lg:col-span-8 xl:col-span-9">
                <PulseOscilloscope
                  params={params}
                  dataPoints={dataPoints}
                  isRunning={isRunning}
                  onToggleRunning={() => setIsRunning((v) => !v)}
                  onExportCsv={handleExportCsv}
                  onSaveSnapshot={handleSaveSnapshot}
                />
              </div>
            </div>
            <SignalCodex />
          </div>
        )}

        {activeSection === 'cantor' && (
          <CantorVisualizer
            depth={params.cantorDepth}
            onDepthChange={(depth) => handleParamsChange({ ...params, cantorDepth: depth })}
          />
        )}

        {activeSection === 'lfppi' && <LfppiExplorer />}

        {activeSection === 'matrix' && <IpMatrixManager />}

        {activeSection === 'apache' && <ApacheLicenseView />}
      </main>

      <footer className="border-t border-slate-800/80 bg-[#07090e]">
        <div className="mx-auto flex max-w-[1360px] flex-wrap items-center justify-between gap-4 px-6 py-5 text-xs text-slate-500">
          <div>
            José Francisco Cantoriano Leyva ·{' '}
            <a
              href="https://orcid.org/0009-0007-6963-1205"
              target="_blank"
              rel="noopener noreferrer"
              className="text-slate-400 underline underline-offset-4 hover:text-slate-200"
            >
              ORCID 0009-0007-6963-1205
            </a>
          </div>
          <div>
            Software bajo Apache-2.0 · Marco de referencia: LFPPI ({LFPPI_METADATA.lastReform})
          </div>
        </div>
      </footer>
    </div>
  );
}
