import React, { useMemo, useRef, useState } from 'react';
import { Square, Volume2 } from 'lucide-react';
import { playBinaryPulseTrain } from '../utils/audio';

export const SignalCodex: React.FC = () => {
  const [inputText, setInputText] = useState('NeuroBIN');
  const [isPlaying, setIsPlaying] = useState(false);
  const [activeBitIndex, setActiveBitIndex] = useState<number | null>(null);
  const stopRef = useRef(false);

  const binaryStr = useMemo(() => {
    return inputText
      .split('')
      .map((ch) => ch.charCodeAt(0).toString(2).padStart(8, '0'))
      .join('');
  }, [inputText]);

  const handleTogglePlay = async () => {
    if (isPlaying) {
      stopRef.current = true;
      setIsPlaying(false);
      setActiveBitIndex(null);
      return;
    }
    if (!binaryStr) return;
    stopRef.current = false;
    setIsPlaying(true);
    await playBinaryPulseTrain(
      binaryStr,
      (idx) => setActiveBitIndex(idx),
      () => stopRef.current
    );
    setIsPlaying(false);
    setActiveBitIndex(null);
  };

  return (
    <section className="rounded-xl border border-slate-800 bg-[#0b0f18] p-5">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800/80 pb-4">
        <div>
          <h2 className="text-base font-semibold text-slate-100">Codex de señales ASCII a pulsos binarios</h2>
          <p className="mt-0.5 text-xs text-slate-400">
            Codifica texto a flujo binario de 8 bits por carácter y sintetiza una secuencia audible de pulsos.
          </p>
        </div>

        <button
          type="button"
          onClick={handleTogglePlay}
          className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 ${
            isPlaying
              ? 'border border-amber-500/50 bg-amber-500/15 text-amber-200 hover:bg-amber-500/25'
              : 'bg-cyan-500 text-slate-950 hover:bg-cyan-400'
          }`}
        >
          {isPlaying ? <Square className="h-3.5 w-3.5" aria-hidden="true" /> : <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />}
          {isPlaying ? 'Detener' : 'Reproducir tren de pulsos'}
        </button>
      </div>

      <div className="mt-4 space-y-4">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="codex-input" className="text-xs font-medium text-slate-300">
            Mensaje de entrada (máx. 24 caracteres)
          </label>
          <input
            id="codex-input"
            type="text"
            maxLength={24}
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Escriba texto para convertir a binario"
            className="w-full rounded-md border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500"
          />
        </div>

        <div className="rounded-lg border border-slate-800 bg-[#06080f] p-4">
          <div className="mb-3 flex items-center justify-between text-xs text-slate-400">
            <span className="font-mono tabular-nums">
              Flujo binario: {binaryStr.length} bits
            </span>
            <span className="font-mono tabular-nums text-emerald-300">
              {inputText.length} {inputText.length === 1 ? 'carácter' : 'caracteres'}
            </span>
          </div>
          {binaryStr ? (
            <div className="flex flex-wrap gap-1">
              {binaryStr.split('').map((bit, idx) => {
                const isOne = bit === '1';
                const isCurrent = activeBitIndex === idx;
                return (
                  <span
                    key={`${idx}-${bit}`}
                    className={`inline-flex h-6 w-5 items-center justify-center rounded font-mono text-[11px] tabular-nums transition-colors ${
                      isCurrent
                        ? 'bg-cyan-400 text-slate-950 font-semibold'
                        : isOne
                          ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                          : 'bg-slate-900 text-slate-500 border border-slate-800'
                    }`}
                  >
                    {bit}
                  </span>
                );
              })}
            </div>
          ) : (
            <p className="text-xs text-slate-500">Ingrese al menos un carácter para generar pulsos binarios.</p>
          )}
        </div>
      </div>
    </section>
  );
};
