import React, { useMemo, useState } from 'react';
import { Download, Search } from 'lucide-react';
import { LFPPI_ARTICLES, LFPPI_CATEGORIES, LFPPI_METADATA, RIGHT_TERM_LIMITS } from '../data/lfppiData';
import { LfppiCategory, LicenseCheckInput } from '../types';
import { triggerTextDownload } from '../utils/download';

function addYears(isoDate: string, years: number): string | null {
  if (!isoDate) return null;
  const parsed = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return null;
  parsed.setFullYear(parsed.getFullYear() + years);
  return parsed.toISOString().slice(0, 10);
}

function addMonths(isoDate: string, months: number): string | null {
  if (!isoDate) return null;
  const parsed = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return null;
  parsed.setMonth(parsed.getMonth() + months);
  return parsed.toISOString().slice(0, 10);
}

export const LfppiExplorer: React.FC = () => {
  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<LfppiCategory | 'todas'>('todas');

  const [check, setCheck] = useState<LicenseCheckInput>({
    rightType: 'patente',
    filingDate: '2026-01-15',
    grantDate: '2026-12-30',
    licenseDurationYears: 5,
    isExclusive: false,
    isFranchise: false,
    hasWrittenAgreement: true,
    hasProtectionLegend: false,
    exploitedOrImported: false,
  });

  const filteredArticles = useMemo(() => {
    const q = query.trim().toLowerCase();
    return LFPPI_ARTICLES.filter((item) => {
      if (selectedCategory !== 'todas' && item.category !== selectedCategory) return false;
      if (!q) return true;
      return (
        item.articles.toLowerCase().includes(q) ||
        item.title.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q) ||
        item.keyRules.some((r) => r.toLowerCase().includes(q)) ||
        item.neurobinNote.toLowerCase().includes(q)
      );
    });
  }, [query, selectedCategory]);

  const checkerEvaluation = useMemo(() => {
    const meta = RIGHT_TERM_LIMITS[check.rightType];
    const findings: Array<{ tone: 'ok' | 'warn' | 'error'; label: string; detail: string }> = [];

    if (!meta.licensable) {
      findings.push({
        tone: 'error',
        label: 'No licenciatable',
        detail: `${meta.label}: conforme a ${meta.article}, no puede ser objeto de licencia ni transmitirse libremente a terceros.`,
      });
    } else if (check.licenseDurationYears > meta.years) {
      findings.push({
        tone: 'error',
        label: 'Excede vigencia inicial',
        detail: `La duración propuesta (${check.licenseDurationYears} años) supera el periodo vigente de ${meta.years} años (${meta.article}). Conforme al Art. 142, no procede inscribir una licencia cuya duración exceda la vigencia del derecho${meta.renewable ? ' (sujeto a renovación oportuna)' : ''}.`,
      });
    } else {
      findings.push({
        tone: 'ok',
        label: 'Vigencia compatible',
        detail: `La licencia de ${check.licenseDurationYears} año(s) cabe dentro del periodo base de ${meta.years} años (${meta.article}).`,
      });
    }

    if (check.rightType === 'patente') {
      const plus3Grant = addYears(check.grantDate, 3);
      const plus4Filing = addYears(check.filingDate, 4);
      const compulsoryStart =
        plus3Grant && plus4Filing ? (plus3Grant > plus4Filing ? plus3Grant : plus4Filing) : plus3Grant || plus4Filing;
      if (compulsoryStart) {
        findings.push({
          tone: check.exploitedOrImported ? 'ok' : 'warn',
          label: check.exploitedOrImported ? 'Sin causal por falta de uso' : 'Riesgo licencia obligatoria',
          detail: check.exploitedOrImported
            ? `Al existir explotación o importación acreditada, no procede licencia obligatoria conforme al Art. 146 segundo párrafo.`
            : `A partir de ${compulsoryStart} (lo que ocurra más tarde entre otorgamiento + 3 años y solicitud + 4 años) podría solicitarse licencia obligatoria si no se explota ni hay causa justificada (Art. 146).`,
        });
      }
    }

    if (check.rightType === 'marca') {
      const useDeclStart = addYears(check.grantDate, 3);
      const useDeclEnd = useDeclStart ? addMonths(useDeclStart, 3) : null;
      if (useDeclStart && useDeclEnd) {
        findings.push({
          tone: 'warn',
          label: 'Declaración de uso (Art. 233)',
          detail: `Ventana obligatoria de 3 meses posteriores al tercer año de otorgamiento: del ${useDeclStart} al ${useDeclEnd}. Omitirla produce caducidad de pleno derecho.`,
        });
      }
      if (check.isFranchise) {
        findings.push({
          tone: check.hasWrittenAgreement ? 'ok' : 'error',
          label: 'Requisitos de franquicia (Arts. 245–246)',
          detail: check.hasWrittenAgreement
            ? 'Al otorgarse por escrito, recuerde entregar la información previa del estado de la empresa al menos 30 días antes de firmar el contrato y cubrir los 10 elementos del Art. 246.'
            : 'El contrato de franquicia debe constar obligatoriamente por escrito (Art. 246).',
        });
      }
    }

    if (!check.isExclusive && meta.licensable) {
      findings.push({
        tone: 'ok',
        label: 'No exclusiva por defecto',
        detail: 'Salvo pacto expreso en contrario, el titular conserva facultad de explotar el derecho y otorgar otras licencias (Art. 143).',
      });
    }

    if (!check.hasProtectionLegend) {
      findings.push({
        tone: 'warn',
        label: 'Leyenda de protección pendiente',
        detail: 'Para reclamar daños y perjuicios o acciones civiles/mercantiles/penales, el titular debe haber aplicado leyendas de protección o hecho pública dicha protección (Art. 409).',
      });
    } else {
      findings.push({
        tone: 'ok',
        label: 'Leyenda verificada (Art. 409)',
        detail: 'Recuerde usar leyendas (p. ej. ® / M.R. / Patente) únicamente cuando el derecho haya sido efectivamente otorgado (Art. 386 fracc. IV y XVI).',
      });
    }

    return findings;
  }, [check]);

  const handleExportSummary = () => {
    const payload = {
      marco_legal: LFPPI_METADATA,
      total_fichas: filteredArticles.length,
      fichas: filteredArticles,
      verificador_plazos: {
        entrada: check,
        hallazgos: checkerEvaluation,
      },
    };
    triggerTextDownload(
      JSON.stringify(payload, null, 2),
      'neurobin-lfppi-licencias-resumen.json',
      'application/json'
    );
  };

  return (
    <div className="space-y-6">
      <section className="rounded-xl border border-slate-800 bg-[#0b0f18] p-5">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-800/80 pb-4">
          <div className="space-y-1">
            <h2 className="text-lg font-semibold text-slate-100">{LFPPI_METADATA.title}</h2>
            <p className="text-xs text-slate-400">
              {LFPPI_METADATA.published} · Última reforma: {LFPPI_METADATA.lastReform} · {LFPPI_METADATA.authority}
            </p>
            <p className="max-w-3xl text-xs leading-relaxed text-slate-500">
              {LFPPI_METADATA.sourceNote}
            </p>
          </div>
          <button
            type="button"
            onClick={handleExportSummary}
            className="inline-flex items-center gap-1.5 rounded-md border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:border-slate-500 hover:text-white whitespace-nowrap shrink-0"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            Exportar referencia JSON
          </button>
        </div>

        <div className="mt-4 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="relative w-full md:max-w-sm">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" aria-hidden="true" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar artículo, regla o término (p. ej. 146, franquicia, secreto)"
              className="w-full rounded-md border border-slate-700 bg-slate-900 py-2 pl-9 pr-3 text-xs text-slate-100 placeholder:text-slate-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-900 p-1">
            {LFPPI_CATEGORIES.map((cat) => {
              const active = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    active ? 'bg-cyan-500/15 text-cyan-200 ring-1 ring-inset ring-cyan-500/40' : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-5 grid gap-4 md:grid-cols-2">
          {filteredArticles.map((art) => (
            <article
              key={art.id}
              className="flex flex-col justify-between gap-3 rounded-lg border border-slate-800 bg-[#06080f] p-4"
            >
              <div className="space-y-2">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <span className="font-mono text-xs font-semibold tabular-nums text-cyan-300">
                    {art.articles}
                  </span>
                  {art.reformTag ? (
                    <span className="text-[11px] text-amber-300">{art.reformTag}</span>
                  ) : null}
                </div>
                <h3 className="text-sm font-semibold text-slate-100">{art.title}</h3>
                <p className="text-xs leading-relaxed text-slate-400">{art.summary}</p>
                <ul className="space-y-1.5 pt-1 text-xs leading-relaxed text-slate-300">
                  {art.keyRules.map((rule, idx) => (
                    <li key={idx} className="pl-3 relative before:absolute before:left-0 before:top-2 before:h-1 before:w-1 before:rounded-full before:bg-slate-600">
                      {rule}
                    </li>
                  ))}
                </ul>
              </div>
              <p className="border-t border-slate-800/80 pt-2.5 text-[11px] leading-relaxed text-slate-400">
                <span className="font-medium text-slate-200">Aplicación a NeuroBIN: </span>
                {art.neurobinNote}
              </p>
            </article>
          ))}
        </div>

        {filteredArticles.length === 0 ? (
          <div className="mt-4 rounded-lg border border-slate-800 bg-[#06080f] p-6 text-center text-xs text-slate-400">
            No se encontraron disposiciones que coincidan con «{query}».
          </div>
        ) : null}
      </section>

      <section className="rounded-xl border border-slate-800 bg-[#0b0f18] p-5">
        <div className="border-b border-slate-800/80 pb-3">
          <h3 className="text-base font-semibold text-slate-100">
            Verificador de admisibilidad y plazos de licencia (LFPPI)
          </h3>
          <p className="mt-1 text-xs text-slate-400">
            Herramienta orientativa basada en Arts. 53, 62, 78, 87, 142–146, 178, 182, 187, 233, 245–246 y 409 de la LFPPI.
          </p>
        </div>

        <div className="mt-4 grid gap-5 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-5">
            <div className="space-y-1.5">
              <label htmlFor="check-right-type" className="block text-xs font-medium text-slate-300">
                Figura jurídica
              </label>
              <select
                id="check-right-type"
                value={check.rightType}
                onChange={(e) =>
                  setCheck((prev) => ({
                    ...prev,
                    rightType: e.target.value as LicenseCheckInput['rightType'],
                  }))
                }
                className="w-full rounded-md border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500"
              >
                {Object.entries(RIGHT_TERM_LIMITS).map(([key, info]) => (
                  <option key={key} value={key}>
                    {info.label} ({info.article})
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label htmlFor="check-filing" className="block text-xs font-medium text-slate-300">
                  Fecha de solicitud
                </label>
                <input
                  id="check-filing"
                  type="date"
                  value={check.filingDate}
                  onChange={(e) => setCheck((prev) => ({ ...prev, filingDate: e.target.value }))}
                  className="w-full rounded-md border border-slate-700 bg-slate-900 px-2.5 py-2 font-mono text-xs text-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500"
                />
              </div>
              <div className="space-y-1.5">
                <label htmlFor="check-grant" className="block text-xs font-medium text-slate-300">
                  Fecha de otorgamiento
                </label>
                <input
                  id="check-grant"
                  type="date"
                  value={check.grantDate}
                  onChange={(e) => setCheck((prev) => ({ ...prev, grantDate: e.target.value }))}
                  className="w-full rounded-md border border-slate-700 bg-slate-900 px-2.5 py-2 font-mono text-xs text-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="check-duration" className="block text-xs font-medium text-slate-300">
                Duración propuesta de la licencia (años)
              </label>
              <input
                id="check-duration"
                type="number"
                min={1}
                max={30}
                value={check.licenseDurationYears}
                onChange={(e) => {
                  const n = parseInt(e.target.value, 10);
                  if (!Number.isNaN(n) && n >= 1) {
                    setCheck((prev) => ({ ...prev, licenseDurationYears: Math.min(n, 30) }));
                  }
                }}
                className="w-full rounded-md border border-slate-700 bg-slate-900 px-3 py-2 font-mono text-sm tabular-nums text-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500"
              />
            </div>

            <div className="space-y-2 pt-1 text-xs text-slate-300">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={check.isExclusive}
                  onChange={(e) => setCheck((prev) => ({ ...prev, isExclusive: e.target.checked }))}
                  className="rounded border-slate-600 bg-slate-900 text-cyan-500"
                />
                Licencia exclusiva pactada expresamente
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={check.hasWrittenAgreement}
                  onChange={(e) => setCheck((prev) => ({ ...prev, hasWrittenAgreement: e.target.checked }))}
                  className="rounded border-slate-600 bg-slate-900 text-cyan-500"
                />
                Convenio otorgado por escrito
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={check.hasProtectionLegend}
                  onChange={(e) => setCheck((prev) => ({ ...prev, hasProtectionLegend: e.target.checked }))}
                  className="rounded border-slate-600 bg-slate-900 text-cyan-500"
                />
                Leyendas de protección aplicadas (solo derechos otorgados)
              </label>
              {check.rightType === 'patente' ? (
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={check.exploitedOrImported}
                    onChange={(e) => setCheck((prev) => ({ ...prev, exploitedOrImported: e.target.checked }))}
                    className="rounded border-slate-600 bg-slate-900 text-cyan-500"
                  />
                  Invención explotada o importada lícitamente (Art. 146)
                </label>
              ) : null}
              {check.rightType === 'marca' ? (
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={check.isFranchise}
                    onChange={(e) => setCheck((prev) => ({ ...prev, isFranchise: e.target.checked }))}
                    className="rounded border-slate-600 bg-slate-900 text-cyan-500"
                  />
                  Incluye transferencia de conocimientos / asistencia técnica (Franquicia)
                </label>
              ) : null}
            </div>
          </div>

          <div className="space-y-2.5 lg:col-span-7">
            {checkerEvaluation.map((item, idx) => (
              <div
                key={idx}
                className="rounded-lg border border-slate-800 bg-[#06080f] p-3.5"
              >
                <p
                  className={`text-xs font-semibold ${
                    item.tone === 'ok'
                      ? 'text-emerald-300'
                      : item.tone === 'warn'
                        ? 'text-amber-300'
                        : 'text-rose-300'
                  }`}
                >
                  {item.tone === 'ok' ? '● ' : item.tone === 'warn' ? '▲ ' : '✖ '}
                  {item.label}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-slate-300">{item.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
