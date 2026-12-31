import React, { useState } from 'react';
import { Check, Copy, Download } from 'lucide-react';
import { APACHE_2_FULL_TEXT, APACHE_2_SUMMARY, NOTICE_TEXT } from '../data/apacheLicense';
import { triggerTextDownload } from '../utils/download';

export const ApacheLicenseView: React.FC = () => {
  const [copiedTarget, setCopiedTarget] = useState<'license' | 'notice' | null>(null);

  const handleCopy = async (text: string, target: 'license' | 'notice') => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedTarget(target);
      window.setTimeout(() => setCopiedTarget(null), 1800);
    } catch {
      // Ignore clipboard failure in restricted iframe contexts
    }
  };

  return (
    <div className="space-y-6">
      <section className="rounded-xl border border-slate-800 bg-[#0b0f18] p-5">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-800/80 pb-4">
          <div>
            <h2 className="text-lg font-semibold text-slate-100">Licencia de software Apache License 2.0</h2>
            <p className="mt-1 text-xs text-slate-400">
              Aplicable al código fuente y documentación del simulador · Archivos <span className="font-mono">LICENSE</span> y <span className="font-mono">NOTICE</span> integrados en la raíz del proyecto.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => triggerTextDownload(APACHE_2_FULL_TEXT, 'LICENSE', 'text/plain;charset=utf-8')}
              className="inline-flex items-center gap-1.5 rounded-md bg-cyan-500 px-3 py-1.5 text-xs font-semibold text-slate-950 hover:bg-cyan-400 whitespace-nowrap shrink-0"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              Descargar LICENSE
            </button>
            <button
              type="button"
              onClick={() => triggerTextDownload(NOTICE_TEXT, 'NOTICE', 'text/plain;charset=utf-8')}
              className="inline-flex items-center gap-1.5 rounded-md border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-slate-500 hover:text-white whitespace-nowrap shrink-0"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              Descargar NOTICE
            </button>
          </div>
        </div>

        <div className="mt-4 grid gap-3 md:grid-cols-2 lg:grid-cols-3">
          {APACHE_2_SUMMARY.map((item) => (
            <div key={item.section} className="rounded-lg border border-slate-800 bg-[#06080f] p-3.5">
              <h3 className="text-xs font-semibold text-cyan-300">{item.section}</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-300">{item.detail}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-xl border border-slate-800 bg-[#0b0f18] p-5">
        <div className="flex items-center justify-between border-b border-slate-800/80 pb-3">
          <h3 className="text-sm font-semibold text-slate-100">Archivo NOTICE (atribución y alcance LFPPI)</h3>
          <button
            type="button"
            onClick={() => handleCopy(NOTICE_TEXT, 'notice')}
            className="inline-flex items-center gap-1.5 rounded-md border border-slate-700 px-2.5 py-1 text-xs text-slate-300 hover:border-slate-500 hover:text-white"
          >
            {copiedTarget === 'notice' ? <Check className="h-3.5 w-3.5 text-emerald-300" aria-hidden="true" /> : <Copy className="h-3.5 w-3.5" aria-hidden="true" />}
            {copiedTarget === 'notice' ? 'Copiado' : 'Copiar NOTICE'}
          </button>
        </div>
        <pre className="mt-3 overflow-x-auto rounded-lg border border-slate-800 bg-[#06080f] p-4 font-mono text-xs leading-relaxed text-slate-300">
          {NOTICE_TEXT}
        </pre>
      </section>

      <section className="rounded-xl border border-slate-800 bg-[#0b0f18] p-5">
        <div className="flex items-center justify-between border-b border-slate-800/80 pb-3">
          <h3 className="text-sm font-semibold text-slate-100">Texto completo de Apache License 2.0</h3>
          <button
            type="button"
            onClick={() => handleCopy(APACHE_2_FULL_TEXT, 'license')}
            className="inline-flex items-center gap-1.5 rounded-md border border-slate-700 px-2.5 py-1 text-xs text-slate-300 hover:border-slate-500 hover:text-white"
          >
            {copiedTarget === 'license' ? <Check className="h-3.5 w-3.5 text-emerald-300" aria-hidden="true" /> : <Copy className="h-3.5 w-3.5" aria-hidden="true" />}
            {copiedTarget === 'license' ? 'Copiado' : 'Copiar licencia'}
          </button>
        </div>
        <pre className="mt-3 max-h-[420px] overflow-auto rounded-lg border border-slate-800 bg-[#06080f] p-4 font-mono text-[11px] leading-relaxed text-slate-400">
          {APACHE_2_FULL_TEXT}
        </pre>
      </section>
    </div>
  );
};
