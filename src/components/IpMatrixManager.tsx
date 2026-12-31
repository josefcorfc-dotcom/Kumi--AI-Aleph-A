import React, { useState } from 'react';
import { Download, Plus, Trash2 } from 'lucide-react';
import { DEFAULT_IP_ASSETS, PROPONENT_PROFILE } from '../data/lfppiData';
import { AssetLegalStatus, AssetLicenseKind, IpAssetRecord } from '../types';
import { triggerTextDownload } from '../utils/download';

const STORAGE_KEY = 'neurobin_ip_matrix_v1';

const STATUS_LABELS: Record<AssetLegalStatus, { text: string; color: string }> = {
  declarado_local: { text: '● Declarado en repo', color: 'text-emerald-300' },
  borrador_revision: { text: '▲ Borrador en revisión', color: 'text-amber-300' },
  pendiente_busqueda_impi: { text: '▲ Búsqueda IMPI pendiente', color: 'text-amber-300' },
  en_evaluacion: { text: '▲ En evaluación técnica', color: 'text-cyan-300' },
  no_registrado: { text: '○ Sin registro público', color: 'text-slate-300' },
};

const KIND_OPTIONS: Array<{ value: AssetLicenseKind; label: string }> = [
  { value: 'software_apache2', label: 'Software (Apache-2.0)' },
  { value: 'concept_draft', label: 'Propuesta conceptual' },
  { value: 'math_spec', label: 'Especificación matemática' },
  { value: 'trade_secret', label: 'Secreto industrial / NDA' },
  { value: 'trademark_pending', label: 'Marca / Signo distintivo' },
  { value: 'patent_excluded_review', label: 'Revisión patentabilidad' },
];

function loadInitialRecords(): IpAssetRecord[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as IpAssetRecord[];
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    // Fallback to defaults if storage is unavailable
  }
  return DEFAULT_IP_ASSETS;
}

export const IpMatrixManager: React.FC = () => {
  const [records, setRecords] = useState<IpAssetRecord[]>(loadInitialRecords);
  const [showForm, setShowForm] = useState(false);

  const [assetName, setAssetName] = useState('');
  const [assetType, setAssetType] = useState('Módulo de software');
  const [licenseKind, setLicenseKind] = useState<AssetLicenseKind>('software_apache2');
  const [licenseLabel, setLicenseLabel] = useState('Apache License 2.0');
  const [holder, setHolder] = useState('José Francisco Cantoriano Leyva');
  const [lfppiBasis, setLfppiBasis] = useState('Art. 47 fracc. V LFPPI');
  const [status, setStatus] = useState<AssetLegalStatus>('en_evaluacion');
  const [notes, setNotes] = useState('');

  const persist = (next: IpAssetRecord[]) => {
    setRecords(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore quota errors
    }
  };

  const handleAddRecord = (e: React.FormEvent) => {
    e.preventDefault();
    if (!assetName.trim()) return;
    const entry: IpAssetRecord = {
      id: `asset-${Date.now()}`,
      assetName: assetName.trim(),
      assetType: assetType.trim() || 'Activo técnico',
      licenseKind,
      licenseLabel: licenseLabel.trim() || 'Por definir',
      holder: holder.trim() || 'Por confirmar',
      orcidOrRef: 'Registro local — sin expediente IMPI adjunto',
      lfppiBasis: lfppiBasis.trim() || 'Pendiente de clasificación LFPPI',
      status,
      termNote: 'Editable localmente por el proponente',
      notes: notes.trim() || 'Sin observaciones adicionales.',
      updatedAt: new Date().toISOString().slice(0, 10),
    };
    persist([entry, ...records]);
    setAssetName('');
    setNotes('');
    setShowForm(false);
  };

  const handleDelete = (id: string) => {
    persist(records.filter((r) => r.id !== id));
  };

  const handleReset = () => {
    persist(DEFAULT_IP_ASSETS);
  };

  const handleExportCsv = () => {
    const header = [
      'id',
      'activo',
      'tipo',
      'licencia',
      'titular',
      'referencia',
      'fundamento_lfppi',
      'estado',
      'actualizado',
      'notas',
    ];
    const escape = (v: string) => `"${v.replace(/"/g, '""')}"`;
    const rows = records.map((r) =>
      [
        r.id,
        r.assetName,
        r.assetType,
        r.licenseLabel,
        r.holder,
        r.orcidOrRef,
        r.lfppiBasis,
        r.status,
        r.updatedAt,
        r.notes,
      ]
        .map(escape)
        .join(',')
    );
    triggerTextDownload([header.join(','), ...rows].join('\n'), 'neurobin-matriz-licencias-lfppi.csv', 'text/csv;charset=utf-8');
  };

  const handleExportJson = () => {
    triggerTextDownload(
      JSON.stringify(
        {
          proyecto: 'NeuroBIN - Cantor Recursion Bio-Digital Simulator',
          marco_normativo: 'LFPPI (DOF 01-07-2020, última reforma DOF 15-01-2026)',
          generado: new Date().toISOString(),
          registros: records,
        },
        null,
        2
      ),
      'neurobin-matriz-licencias-lfppi.json',
      'application/json'
    );
  };

  return (
    <section className="space-y-5 rounded-xl border border-slate-800 bg-[#0b0f18] p-5">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-800/80 pb-4">
        <div>
          <h2 className="text-lg font-semibold text-slate-100">Matriz de activos y licencias NeuroBIN</h2>
          <p className="mt-1 max-w-2xl text-xs leading-relaxed text-slate-400">
            Registro local editable que distingue entre licencias de software (Apache-2.0) y figuras de propiedad industrial reguladas por la LFPPI. No representa títulos otorgados por el IMPI.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowForm((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-md bg-cyan-500 px-3 py-1.5 text-xs font-semibold text-slate-950 transition-colors hover:bg-cyan-400 whitespace-nowrap shrink-0"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            {showForm ? 'Cerrar formulario' : 'Agregar activo'}
          </button>
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 rounded-md border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-slate-500 hover:text-white whitespace-nowrap shrink-0"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            CSV
          </button>
          <button
            type="button"
            onClick={handleExportJson}
            className="inline-flex items-center gap-1.5 rounded-md border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-slate-500 hover:text-white whitespace-nowrap shrink-0"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            JSON
          </button>
        </div>
      </div>

      <div className="grid gap-4 rounded-lg border border-slate-800 bg-[#06080f] p-4 md:grid-cols-3">
        <div className="space-y-1">
          <p className="text-[11px] font-medium text-slate-400">Proponente / Autor</p>
          <p className="text-xs font-semibold text-slate-100">{PROPONENT_PROFILE.fullName}</p>
          <p className="font-mono text-[11px] text-cyan-300">
            <a
              href={PROPONENT_PROFILE.orcidUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="underline underline-offset-2 hover:text-cyan-200"
            >
              ORCID {PROPONENT_PROFILE.orcid}
            </a>
          </p>
        </div>

        <div className="space-y-1">
          <p className="text-[11px] font-medium text-slate-400">Identificación fiscal (SAT — SHCP)</p>
          <p className="font-mono text-xs font-semibold text-slate-100">RFC {PROPONENT_PROFILE.rfc}</p>
          <p className="text-[11px] leading-relaxed text-slate-400">{PROPONENT_PROFILE.taxDocStatus}</p>
          <p className="text-[11px] leading-relaxed text-amber-300/90">{PROPONENT_PROFILE.taxRedactionNote}</p>
        </div>

        <div className="space-y-1">
          <p className="text-[11px] font-medium text-slate-400">Conectividad de referencia y resguardo</p>
          <p className="text-xs font-semibold text-slate-100">{PROPONENT_PROFILE.networkProvider}</p>
          <p className="text-[11px] leading-relaxed text-amber-300/90">{PROPONENT_PROFILE.networkRedactionNote}</p>
          <p className="text-[11px] leading-relaxed text-slate-500">{PROPONENT_PROFILE.verificationNote}</p>
        </div>
      </div>

      {showForm ? (
        <form onSubmit={handleAddRecord} className="grid gap-4 rounded-lg border border-slate-800 bg-[#06080f] p-4 md:grid-cols-2">
          <div className="space-y-1.5">
            <label htmlFor="ip-name" className="block text-xs font-medium text-slate-300">
              Nombre del activo
            </label>
            <input
              id="ip-name"
              required
              value={assetName}
              onChange={(e) => setAssetName(e.target.value)}
              placeholder="Ej. Módulo FFT en TypeScript"
              className="w-full rounded-md border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="ip-type" className="block text-xs font-medium text-slate-300">
              Tipo de activo
            </label>
            <input
              id="ip-type"
              value={assetType}
              onChange={(e) => setAssetType(e.target.value)}
              className="w-full rounded-md border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="ip-kind" className="block text-xs font-medium text-slate-300">
              Categoría de licencia
            </label>
            <select
              id="ip-kind"
              value={licenseKind}
              onChange={(e) => setLicenseKind(e.target.value as AssetLicenseKind)}
              className="w-full rounded-md border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500"
            >
              {KIND_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="ip-label" className="block text-xs font-medium text-slate-300">
              Licencia o régimen declarado
            </label>
            <input
              id="ip-label"
              value={licenseLabel}
              onChange={(e) => setLicenseLabel(e.target.value)}
              className="w-full rounded-md border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="ip-holder" className="block text-xs font-medium text-slate-300">
              Titular / Proponente
            </label>
            <input
              id="ip-holder"
              value={holder}
              onChange={(e) => setHolder(e.target.value)}
              className="w-full rounded-md border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="ip-status" className="block text-xs font-medium text-slate-300">
              Estado documental
            </label>
            <select
              id="ip-status"
              value={status}
              onChange={(e) => setStatus(e.target.value as AssetLegalStatus)}
              className="w-full rounded-md border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500"
            >
              {Object.entries(STATUS_LABELS).map(([k, v]) => (
                <option key={k} value={k}>
                  {v.text.replace(/^[●▲○]\s*/, '')}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5 md:col-span-2">
            <label htmlFor="ip-basis" className="block text-xs font-medium text-slate-300">
              Fundamento LFPPI aplicable
            </label>
            <input
              id="ip-basis"
              value={lfppiBasis}
              onChange={(e) => setLfppiBasis(e.target.value)}
              className="w-full rounded-md border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500"
            />
          </div>

          <div className="space-y-1.5 md:col-span-2">
            <label htmlFor="ip-notes" className="block text-xs font-medium text-slate-300">
              Notas de alcance y cumplimiento
            </label>
            <textarea
              id="ip-notes"
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Indique restricciones, pendientes o aclaraciones de confidencialidad."
              className="w-full rounded-md border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500"
            />
          </div>

          <div className="flex items-center justify-end gap-2 md:col-span-2">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="rounded-md border border-slate-700 px-3 py-1.5 text-xs text-slate-300 hover:text-white"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="rounded-md bg-cyan-500 px-3 py-1.5 text-xs font-semibold text-slate-950 hover:bg-cyan-400"
            >
              Guardar en matriz local
            </button>
          </div>
        </form>
      ) : null}

      <div className="overflow-x-auto rounded-lg border border-slate-800 bg-[#06080f]">
        <table className="w-full min-w-[760px] text-left text-xs">
          <thead>
            <tr className="border-b border-slate-800 text-slate-400">
              <th className="px-4 py-3 font-medium">Activo / Tipo</th>
              <th className="px-4 py-3 font-medium">Licencia o régimen</th>
              <th className="px-4 py-3 font-medium">Fundamento LFPPI</th>
              <th className="px-4 py-3 font-medium">Estado</th>
              <th className="px-4 py-3 font-medium text-right">Fecha</th>
              <th className="px-4 py-3 font-medium text-right">Acción</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/70">
            {records.map((rec) => {
              const st = STATUS_LABELS[rec.status];
              return (
                <tr key={rec.id} className="align-top hover:bg-slate-900/40">
                  <td className="px-4 py-3">
                    <p className="font-medium text-slate-100">{rec.assetName}</p>
                    <p className="mt-0.5 text-[11px] text-slate-400">
                      {rec.assetType} · {rec.holder}
                    </p>
                    <p className="mt-1 max-w-sm text-[11px] leading-relaxed text-slate-500">
                      {rec.notes}
                    </p>
                  </td>
                  <td className="px-4 py-3 text-slate-200">
                    <p>{rec.licenseLabel}</p>
                    <p className="mt-0.5 text-[11px] text-slate-500">{rec.termNote}</p>
                  </td>
                  <td className="px-4 py-3 text-[11px] leading-relaxed text-slate-300 max-w-[230px]">
                    {rec.lfppiBasis}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <span className={`font-medium ${st.color}`}>{st.text}</span>
                  </td>
                  <td className="px-4 py-3 text-right font-mono tabular-nums text-slate-400 whitespace-nowrap">
                    {rec.updatedAt}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => handleDelete(rec.id)}
                      title="Eliminar registro"
                      className="inline-flex rounded p-1 text-slate-500 transition-colors hover:bg-slate-800 hover:text-rose-300"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
        <span>Guardado localmente en este navegador ({records.length} activos).</span>
        <button
          type="button"
          onClick={handleReset}
          className="text-slate-400 underline underline-offset-4 hover:text-slate-200"
        >
          Restaurar registros base
        </button>
      </div>
    </section>
  );
};
