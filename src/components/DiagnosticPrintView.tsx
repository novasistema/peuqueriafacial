import { useState } from 'react';
import { Archive, ArrowLeft, Pencil, Printer, Trash2 } from 'lucide-react';
import {
  ANTECEDENTES_OPCIONES,
  APARATOLOGIA_OPCIONES,
  DiagnosticRecord,
  ESCALA_GLOW_OPCIONES,
  ESCALA_MERZ_OPCIONES,
  ESCALA_RUBI_OPCIONES,
  FOTOTIPOS,
  LAMPARA_WOOD_OPCIONES,
  MOTIVOS_CONSULTA,
  TIPOS_PIEL,
  TRATAMIENTOS_BASE,
} from '../types/protocolo';

interface DiagnosticPrintViewProps {
  diagnostic: DiagnosticRecord;
  onBack: () => void;
  onEdit: () => void;
  onArchive: (id: string) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
  onOpenClient: (clientId: string) => void;
}

function SafeSignaturePreview({ svgString }: { svgString: string }) {
  if (!svgString) {
    return (
      <div className="h-20 flex items-end justify-center pb-2 text-xs text-slate-400">
        Sin firma registrada
      </div>
    );
  }
  const paths = [...svgString.matchAll(/d="([^"]+)"/g)].map((m) => m[1]);
  if (paths.length === 0) {
    return (
      <div className="h-20 flex items-end justify-center pb-2 text-xs text-slate-400">
        Sin firma registrada
      </div>
    );
  }
  return (
    <svg viewBox="0 0 360 110" className="w-full h-20 block">
      {paths.map((d, idx) => (
        <path
          key={idx}
          d={d}
          fill="none"
          stroke="#0f172a"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ))}
    </svg>
  );
}

function PrintCheck({ checked, label }: { checked: boolean; label: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 text-xs text-slate-800 mr-4 mb-1.5">
      <span
        className={`inline-flex items-center justify-center w-3.5 h-3.5 border text-[10px] font-bold leading-none ${
          checked
            ? 'bg-slate-900 border-slate-900 text-white'
            : 'bg-white border-slate-400 text-transparent'
        }`}
      >
        ✓
      </span>
      <span className={checked ? 'font-semibold text-slate-900' : 'text-slate-600'}>
        {label}
      </span>
    </span>
  );
}

export function DiagnosticPrintView({
  diagnostic,
  onBack,
  onEdit,
  onArchive,
  onDelete,
  onOpenClient,
}: DiagnosticPrintViewProps) {
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [confirmArchive, setConfirmArchive] = useState(false);
  const [busy, setBusy] = useState(false);

  const handlePrint = () => {
    window.print();
  };

  const handleArchive = async () => {
    setBusy(true);
    try {
      await onArchive(diagnostic.id);
      setConfirmArchive(false);
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async () => {
    setBusy(true);
    try {
      await onDelete(diagnostic.id);
      onBack();
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-12">
      {/* Screen Toolbar (hidden when printing) */}
      <div className="no-print flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            Volver
          </button>
          <span className="text-slate-300">|</span>
          <button
            type="button"
            onClick={() => onOpenClient(diagnostic.clientId)}
            className="text-xs font-medium text-teal-700 hover:underline cursor-pointer"
          >
            Ver expediente de {diagnostic.clientNombre}
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {diagnostic.estado !== 'archivada' && (
            <button
              type="button"
              onClick={onEdit}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-white hover:bg-slate-50 border border-slate-300 rounded-lg cursor-pointer whitespace-nowrap"
            >
              <Pencil className="w-3.5 h-3.5" />
              Editar ficha
            </button>
          )}

          {diagnostic.estado !== 'archivada' && !confirmArchive && (
            <button
              type="button"
              onClick={() => setConfirmArchive(true)}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-white hover:bg-slate-50 border border-slate-300 rounded-lg cursor-pointer whitespace-nowrap"
            >
              <Archive className="w-3.5 h-3.5" />
              Finalizar / Archivar
            </button>
          )}

          {confirmArchive && (
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-amber-50 border border-amber-200 rounded-lg text-xs">
              <span className="text-amber-900 font-medium">¿Cerrar edición?</span>
              <button
                type="button"
                disabled={busy}
                onClick={handleArchive}
                className="px-2 py-1 bg-amber-700 text-white rounded font-medium cursor-pointer"
              >
                Sí
              </button>
              <button
                type="button"
                onClick={() => setConfirmArchive(false)}
                className="px-2 py-1 text-slate-600 cursor-pointer"
              >
                No
              </button>
            </div>
          )}

          {!confirmDelete ? (
            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-rose-700 bg-white hover:bg-rose-50 border border-rose-200 rounded-lg cursor-pointer whitespace-nowrap"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Eliminar
            </button>
          ) : (
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-rose-50 border border-rose-200 rounded-lg text-xs">
              <span className="text-rose-900 font-medium">¿Eliminar ficha?</span>
              <button
                type="button"
                disabled={busy}
                onClick={handleDelete}
                className="px-2 py-1 bg-rose-700 text-white rounded font-medium cursor-pointer"
              >
                Confirmar
              </button>
              <button
                type="button"
                onClick={() => setConfirmDelete(false)}
                className="px-2 py-1 text-slate-600 cursor-pointer"
              >
                Cancelar
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded-lg cursor-pointer whitespace-nowrap"
          >
            <Printer className="w-3.5 h-3.5" />
            Imprimir / PDF
          </button>
        </div>
      </div>

      {/* Printable Official Clinical Sheet */}
      <article className="print-sheet bg-white border border-slate-200 rounded-xl p-6 sm:p-10 space-y-6">
        <header className="border-b-2 border-slate-900 pb-4 flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <h1 className="text-xl font-bold tracking-tight text-slate-900">
              FICHA DE DIAGNÓSTICO FACIAL – PROTOCOLO GO
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Registro clínico estético ·{' '}
              {diagnostic.estado === 'archivada' ? 'Ficha archivada' : 'Ficha activa'}
            </p>
          </div>
          <div className="text-xs font-mono-tabular text-slate-600">
            Fecha: <strong className="text-slate-900">{diagnostic.fecha}</strong>
          </div>
        </header>

        {/* Datos de la clienta */}
        <section className="space-y-2.5 print-break-inside-avoid">
          <h2 className="text-xs font-bold tracking-wide text-slate-900 border-b border-slate-200 pb-1">
            DATOS DE LA CLIENTA
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <div className="sm:col-span-2">
              <span className="text-slate-500 block">Nombre y apellido</span>
              <span className="font-semibold text-slate-900">{diagnostic.clientNombre}</span>
            </div>
            <div>
              <span className="text-slate-500 block">Edad</span>
              <span className="font-mono-tabular font-semibold text-slate-900">
                {diagnostic.clientEdad} años
              </span>
            </div>
            <div>
              <span className="text-slate-500 block">Teléfono</span>
              <span className="font-mono-tabular font-semibold text-slate-900">
                {diagnostic.clientTelefono || '—'}
              </span>
            </div>
            <div className="sm:col-span-2">
              <span className="text-slate-500 block">Fecha de última sesión previa</span>
              <span className="font-mono-tabular font-semibold text-slate-900">
                {diagnostic.fechaUltimaSesion || 'Primera consulta / Sin registro'}
              </span>
            </div>
          </div>
        </section>

        {/* Anamnesis */}
        <section className="space-y-3 print-break-inside-avoid">
          <h2 className="text-xs font-bold tracking-wide text-slate-900 border-b border-slate-200 pb-1">
            ANAMNESIS
          </h2>
          <div>
            <div className="text-xs font-semibold text-slate-700 mb-1">Motivo de consulta:</div>
            <div className="flex flex-wrap">
              {MOTIVOS_CONSULTA.map((m) => (
                <PrintCheck
                  key={m}
                  checked={diagnostic.motivosConsulta.includes(m)}
                  label={
                    m === 'Otro' && diagnostic.motivoOtro
                      ? `Otro: ${diagnostic.motivoOtro}`
                      : m
                  }
                />
              ))}
            </div>
          </div>

          <div>
            <div className="text-xs font-semibold text-slate-700 mb-1">Antecedentes:</div>
            <div className="flex flex-wrap">
              {ANTECEDENTES_OPCIONES.map((a) => (
                <PrintCheck key={a} checked={diagnostic.antecedentes.includes(a)} label={a} />
              ))}
            </div>
          </div>

          <div className="text-xs">
            <span className="font-semibold text-slate-700">Observaciones: </span>
            <span className="text-slate-800 whitespace-pre-wrap">
              {diagnostic.observacionesAnamnesis || 'Sin observaciones adicionales.'}
            </span>
          </div>
        </section>

        {/* Evaluación de la piel */}
        <section className="space-y-3 print-break-inside-avoid">
          <h2 className="text-xs font-bold tracking-wide text-slate-900 border-b border-slate-200 pb-1">
            EVALUACIÓN DE LA PIEL
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <div className="text-xs font-semibold text-slate-700 mb-1">Tipo de piel:</div>
              <div className="flex flex-wrap">
                {TIPOS_PIEL.map((t) => (
                  <PrintCheck key={t} checked={diagnostic.tipoPiel === t} label={t} />
                ))}
              </div>
            </div>
            <div>
              <div className="text-xs font-semibold text-slate-700 mb-1">
                Fototipo (Fitzpatrick):
              </div>
              <div className="flex flex-wrap">
                {FOTOTIPOS.map((f) => (
                  <PrintCheck key={f} checked={diagnostic.fototipo === f} label={f} />
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Escalas de valoración */}
        <section className="space-y-3 print-break-inside-avoid">
          <h2 className="text-xs font-bold tracking-wide text-slate-900 border-b border-slate-200 pb-1">
            ESCALAS DE VALORACIÓN
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="border border-slate-200 rounded-lg p-3 space-y-1.5">
              <div className="text-xs font-bold text-slate-900">ESCALA GLOW – Luminosidad</div>
              <div className="flex flex-col">
                {ESCALA_GLOW_OPCIONES.map((o) => (
                  <PrintCheck
                    key={o.code}
                    checked={diagnostic.escalaGlow === o.code}
                    label={`${o.code} ${o.label}`}
                  />
                ))}
              </div>
              <div className="text-xs pt-1 border-t border-slate-100 font-mono-tabular">
                <span className="text-slate-500">Resultado: </span>
                <strong className="text-slate-900">{diagnostic.escalaGlowResultado || diagnostic.escalaGlow}</strong>
              </div>
            </div>

            <div className="border border-slate-200 rounded-lg p-3 space-y-1.5">
              <div className="text-xs font-bold text-slate-900">ESCALA RUBÍ – Calidad cutánea</div>
              <div className="flex flex-col">
                {ESCALA_RUBI_OPCIONES.map((o) => (
                  <PrintCheck
                    key={o.code}
                    checked={diagnostic.escalaRubi === o.code}
                    label={`${o.code} ${o.label}`}
                  />
                ))}
              </div>
              <div className="text-xs pt-1 border-t border-slate-100 font-mono-tabular">
                <span className="text-slate-500">Resultado: </span>
                <strong className="text-slate-900">{diagnostic.escalaRubiResultado || diagnostic.escalaRubi}</strong>
              </div>
            </div>

            <div className="border border-slate-200 rounded-lg p-3 space-y-1.5">
              <div className="text-xs font-bold text-slate-900">
                ESCALA MERZ – Envejecimiento facial
              </div>
              <div className="flex flex-col">
                {ESCALA_MERZ_OPCIONES.map((o) => (
                  <PrintCheck
                    key={o.code}
                    checked={diagnostic.escalaMerz === o.code}
                    label={`${o.code} ${o.label}`}
                  />
                ))}
              </div>
              <div className="text-xs pt-1 border-t border-slate-100 font-mono-tabular">
                <span className="text-slate-500">Resultado: </span>
                <strong className="text-slate-900">{diagnostic.escalaMerzResultado || diagnostic.escalaMerz}</strong>
              </div>
            </div>
          </div>
        </section>

        {/* Observación facial & Lámpara de Wood */}
        <section className="grid grid-cols-1 sm:grid-cols-2 gap-6 print-break-inside-avoid">
          <div className="space-y-2">
            <h2 className="text-xs font-bold tracking-wide text-slate-900 border-b border-slate-200 pb-1">
              OBSERVACIÓN FACIAL
            </h2>
            <dl className="grid grid-cols-2 gap-y-1.5 text-xs">
              <dt className="text-slate-500">Arrugas:</dt>
              <dd className="font-semibold text-slate-900">{diagnostic.arrugas}</dd>
              <dt className="text-slate-500">Manchas:</dt>
              <dd className="font-semibold text-slate-900">{diagnostic.manchas}</dd>
              <dt className="text-slate-500">Flacidez:</dt>
              <dd className="font-semibold text-slate-900">{diagnostic.flacidez}</dd>
              <dt className="text-slate-500">Poros:</dt>
              <dd className="font-semibold text-slate-900">{diagnostic.poros}</dd>
              <dt className="text-slate-500">Sensibilidad:</dt>
              <dd className="font-semibold text-slate-900">{diagnostic.sensibilidad}</dd>
            </dl>
          </div>

          <div className="space-y-2">
            <h2 className="text-xs font-bold tracking-wide text-slate-900 border-b border-slate-200 pb-1">
              EVALUACIÓN CON LÁMPARA WOOD
            </h2>
            <div className="flex flex-wrap">
              {LAMPARA_WOOD_OPCIONES.map((w) => (
                <PrintCheck key={w} checked={diagnostic.lamparaWood.includes(w)} label={w} />
              ))}
            </div>
            <div className="text-xs">
              <span className="font-semibold text-slate-700">Observaciones: </span>
              <span className="text-slate-800 whitespace-pre-wrap">
                {diagnostic.observacionesWood || 'Sin hallazgos adicionales.'}
              </span>
            </div>
          </div>
        </section>

        {/* Protocolo recomendado */}
        <section className="space-y-3 print-break-inside-avoid">
          <h2 className="text-xs font-bold tracking-wide text-slate-900 border-b border-slate-200 pb-1">
            PROTOCOLO RECOMENDADO
          </h2>

          <div className="text-xs">
            <span className="font-semibold text-slate-700">Objetivo: </span>
            <span className="text-slate-900 whitespace-pre-wrap">
              {diagnostic.objetivo || '—'}
            </span>
          </div>

          <div>
            <div className="text-xs font-semibold text-slate-700 mb-1">Tratamiento:</div>
            <div className="flex flex-wrap">
              {TRATAMIENTOS_BASE.map((t) => (
                <PrintCheck key={t} checked={diagnostic.tratamientos.includes(t)} label={t} />
              ))}
            </div>
          </div>

          <div>
            <div className="text-xs font-semibold text-slate-700 mb-1">Aparatología:</div>
            <div className="flex flex-wrap">
              {APARATOLOGIA_OPCIONES.map((a) => (
                <PrintCheck key={a} checked={diagnostic.tratamientos.includes(a)} label={a} />
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            <div className="sm:col-span-2">
              <span className="font-semibold text-slate-700 block">Activos utilizados:</span>
              <span className="text-slate-900 whitespace-pre-wrap">
                {diagnostic.activosUtilizados || '—'}
              </span>
            </div>
            <div>
              <span className="font-semibold text-slate-700 block">
                Cantidad de sesiones sugeridas:
              </span>
              <span className="font-mono-tabular font-semibold text-slate-900">
                {diagnostic.cantidadSesiones || '—'}
              </span>
            </div>
          </div>

          <div className="text-xs">
            <span className="font-semibold text-slate-700 block">Cuidados domiciliarios:</span>
            <span className="text-slate-900 whitespace-pre-wrap">
              {diagnostic.cuidadosDomiciliarios || '—'}
            </span>
          </div>
        </section>

        {/* Firmas */}
        <section className="grid grid-cols-2 gap-8 pt-6 border-t border-slate-200 print-break-inside-avoid">
          <div className="space-y-1 text-center">
            <SafeSignaturePreview svgString={diagnostic.firmaProfesionalSvg} />
            <div className="border-t border-slate-400 pt-1.5 text-xs">
              <div className="font-semibold text-slate-900">
                {diagnostic.firmaProfesionalNombre || 'Profesional'}
              </div>
              <div className="text-slate-500">Firma profesional</div>
            </div>
          </div>

          <div className="space-y-1 text-center">
            <SafeSignaturePreview svgString={diagnostic.firmaClientaSvg} />
            <div className="border-t border-slate-400 pt-1.5 text-xs">
              <div className="font-semibold text-slate-900">
                {diagnostic.firmaClientaNombre || diagnostic.clientNombre}
              </div>
              <div className="text-slate-500">Firma clienta</div>
            </div>
          </div>
        </section>
      </article>
    </div>
  );
}
