import { useState } from 'react';
import {
  ArrowLeft,
  FilePlus2,
  Pencil,
  Printer,
  Trash2,
} from 'lucide-react';
import { ClientRecord, DiagnosticRecord } from '../types/protocolo';

interface ClientProfileViewProps {
  client: ClientRecord;
  diagnostics: DiagnosticRecord[];
  onBack: () => void;
  onEditClient: () => void;
  onDeleteClient: (clientId: string, relatedDiagnosticIds: string[]) => Promise<void>;
  onNewDiagnostic: () => void;
  onViewDiagnostic: (diagnosticId: string) => void;
  onEditDiagnostic: (diagnostic: DiagnosticRecord) => void;
}

export function ClientProfileView({
  client,
  diagnostics,
  onBack,
  onEditClient,
  onDeleteClient,
  onNewDiagnostic,
  onViewDiagnostic,
  onEditDiagnostic,
}: ClientProfileViewProps) {
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const clientDiagnostics = diagnostics
    .filter((d) => d.clientId === client.id)
    .sort((a, b) => b.fecha.localeCompare(a.fecha));

  const handleConfirmDelete = async () => {
    setDeleting(true);
    try {
      await onDeleteClient(
        client.id,
        clientDiagnostics.map((d) => d.id)
      );
      onBack();
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-200 pb-5">
        <div className="space-y-1">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-900 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Volver al directorio de clientas
          </button>
          <h1 className="text-2xl font-bold text-slate-900">{client.nombreApellido}</h1>
          <div className="text-xs text-slate-600 font-mono-tabular">
            {client.edad} años · Tel: {client.telefono || 'No registrado'} · Última sesión:{' '}
            {client.ultimaSesion || 'Sin registrar'}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onEditClient}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-sm font-medium text-slate-700 bg-white hover:bg-slate-50 border border-slate-300 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
          >
            <Pencil className="w-4 h-4" />
            Editar datos
          </button>
          <button
            type="button"
            onClick={onNewDiagnostic}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
          >
            <FilePlus2 className="w-4 h-4" />
            Nueva ficha GO
          </button>
        </div>
      </div>

      {/* Client Clinical Notes & Safe Delete */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="text-xs font-semibold text-slate-500">Notas generales de cabina</div>
          <p className="text-sm text-slate-700">
            {client.notasGenerales || 'Sin notas generales registradas para esta clienta.'}
          </p>
        </div>

        <div className="shrink-0">
          {!confirmDelete ? (
            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-rose-700 hover:bg-rose-50 border border-rose-200 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Eliminar expediente
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <span className="text-xs text-rose-700 font-medium">
                ¿Eliminar clienta y {clientDiagnostics.length} fichas?
              </span>
              <button
                type="button"
                onClick={handleConfirmDelete}
                disabled={deleting}
                className="px-3 py-1.5 text-xs font-semibold text-white bg-rose-700 hover:bg-rose-800 rounded-md cursor-pointer"
              >
                {deleting ? 'Eliminando...' : 'Confirmar'}
              </button>
              <button
                type="button"
                onClick={() => setConfirmDelete(false)}
                className="px-2.5 py-1.5 text-xs text-slate-600 hover:text-slate-900 border border-slate-200 rounded-md cursor-pointer"
              >
                Cancelar
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Longitudinal Scales Evolution */}
      {clientDiagnostics.length > 0 && (
        <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200">
            <h2 className="text-base font-semibold text-slate-900">
              Evolución de Escalas (Glow · Rubí · Merz)
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Comparativa cronológica de la calidad cutánea entre sesiones.
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                  <th className="py-2.5 px-5">Fecha</th>
                  <th className="py-2.5 px-4">Tipo de piel</th>
                  <th className="py-2.5 px-4">Escala Glow</th>
                  <th className="py-2.5 px-4">Escala Rubí</th>
                  <th className="py-2.5 px-4">Escala Merz</th>
                  <th className="py-2.5 px-5">Protocolo indicado</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-sm">
                {clientDiagnostics.map((d) => (
                  <tr key={d.id} className="hover:bg-slate-50/70">
                    <td className="py-3 px-5 font-mono-tabular text-xs text-slate-700 whitespace-nowrap">
                      {d.fecha}
                    </td>
                    <td className="py-3 px-4 text-slate-800 whitespace-nowrap">
                      {d.tipoPiel} · Fit. {d.fototipo}
                    </td>
                    <td className="py-3 px-4 font-mono-tabular font-semibold text-slate-900 whitespace-nowrap">
                      {d.escalaGlow}
                    </td>
                    <td className="py-3 px-4 font-mono-tabular font-semibold text-slate-900 whitespace-nowrap">
                      {d.escalaRubi}
                    </td>
                    <td className="py-3 px-4 font-mono-tabular font-semibold text-slate-900 whitespace-nowrap">
                      Grado {d.escalaMerz}
                    </td>
                    <td className="py-3 px-5 text-xs text-slate-600 max-w-sm truncate">
                      {d.tratamientos.length > 0 ? d.tratamientos.join(' · ') : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Diagnostic Sessions List */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-slate-900">
            Historial de Fichas Protocolo GO ({clientDiagnostics.length})
          </h2>
        </div>

        {clientDiagnostics.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-xl p-8 text-center space-y-3">
            <p className="text-sm text-slate-600">
              Esta clienta aún no tiene fichas de diagnóstico facial registradas.
            </p>
            <button
              type="button"
              onClick={onNewDiagnostic}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded-lg cursor-pointer"
            >
              <FilePlus2 className="w-4 h-4" />
              Completar primera ficha GO
            </button>
          </div>
        ) : (
          <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-200">
            {clientDiagnostics.map((diag) => (
              <div
                key={diag.id}
                className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-slate-50/50 transition-colors"
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 font-mono-tabular">
                    <span className="font-semibold text-slate-900">{diag.fecha}</span>
                    <span aria-hidden="true">·</span>
                    <span>
                      {diag.estado === 'archivada' ? 'Archivada (solo lectura)' : 'Activa'}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>
                      Glow {diag.escalaGlow} / Rubí {diag.escalaRubi} / Merz {diag.escalaMerz}
                    </span>
                  </div>

                  <div className="text-sm font-semibold text-slate-900">
                    {diag.objetivo || 'Diagnóstico facial Protocolo GO'}
                  </div>

                  <div className="text-xs text-slate-600">
                    Motivos:{' '}
                    {diag.motivosConsulta.length > 0
                      ? diag.motivosConsulta.join(' · ')
                      : 'No especificado'}
                    {'  |  '}
                    Tratamientos:{' '}
                    {diag.tratamientos.length > 0
                      ? diag.tratamientos.join(' · ')
                      : 'No especificado'}
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => onViewDiagnostic(diag.id)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white hover:bg-slate-50 border border-slate-300 rounded-lg cursor-pointer whitespace-nowrap"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    Ver / Imprimir
                  </button>
                  {diag.estado !== 'archivada' && (
                    <button
                      type="button"
                      onClick={() => onEditDiagnostic(diag)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-teal-800 bg-teal-50 hover:bg-teal-100 border border-teal-200 rounded-lg cursor-pointer whitespace-nowrap"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                      Editar
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
