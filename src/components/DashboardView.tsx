import { useState } from 'react';
import { FilePlus2, Search, UserPlus, Sparkles } from 'lucide-react';
import { formatFirestoreErrorMessage } from '../firebase';
import {
  ClientRecord,
  DiagnosticRecord,
  MOTIVOS_CONSULTA,
  TIPOS_PIEL,
} from '../types/protocolo';

interface DashboardViewProps {
  clients: ClientRecord[];
  diagnostics: DiagnosticRecord[];
  loading: boolean;
  onNewDiagnostic: () => void;
  onNewClient: () => void;
  onSelectClient: (clientId: string) => void;
  onSelectDiagnostic: (diagnosticId: string) => void;
  onSeedSampleData: () => Promise<void>;
}

export function DashboardView({
  clients,
  diagnostics,
  loading,
  onNewDiagnostic,
  onNewClient,
  onSelectClient,
  onSelectDiagnostic,
  onSeedSampleData,
}: DashboardViewProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [seeding, setSeeding] = useState(false);
  const [seedError, setSeedError] = useState<string | null>(null);

  const currentMonthPrefix = new Date().toISOString().slice(0, 7);
  const diagnosticsThisMonth = diagnostics.filter((d) =>
    d.fecha.startsWith(currentMonthPrefix)
  ).length;

  const activeDiagnostics = diagnostics.filter((d) => d.estado === 'activa').length;

  // Most indicated treatment across diagnostics
  const treatmentCounts = new Map<string, number>();
  diagnostics.forEach((d) => {
    d.tratamientos.forEach((t) => {
      treatmentCounts.set(t, (treatmentCounts.get(t) ?? 0) + 1);
    });
  });
  let topTreatment = 'Sin registros';
  let topTreatmentCount = 0;
  treatmentCounts.forEach((count, name) => {
    if (count > topTreatmentCount) {
      topTreatmentCount = count;
      topTreatment = name;
    }
  });

  // Skin type distribution
  const skinTypeCounts = TIPOS_PIEL.map((tipo) => ({
    tipo,
    count: diagnostics.filter((d) => d.tipoPiel === tipo).length,
  }));

  // Motivos distribution
  const motivoCounts = MOTIVOS_CONSULTA.map((motivo) => ({
    motivo,
    count: diagnostics.filter((d) => d.motivosConsulta.includes(motivo)).length,
  })).sort((a, b) => b.count - a.count);

  const filteredRecent = diagnostics
    .filter((d) => {
      if (!searchTerm.trim()) return true;
      const q = searchTerm.toLowerCase();
      return (
        d.clientNombre.toLowerCase().includes(q) ||
        d.clientTelefono.toLowerCase().includes(q) ||
        d.tipoPiel.toLowerCase().includes(q) ||
        d.tratamientos.some((t) => t.toLowerCase().includes(q))
      );
    })
    .slice(0, 12);

  const handleSeed = async () => {
    setSeeding(true);
    setSeedError(null);
    try {
      await onSeedSampleData();
    } catch (err) {
      setSeedError(formatFirestoreErrorMessage(err));
    } finally {
      setSeeding(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-64 bg-slate-200 rounded animate-pulse" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="h-24 bg-white border border-slate-200 rounded-xl animate-pulse" />
          ))}
        </div>
        <div className="h-72 bg-white border border-slate-200 rounded-xl animate-pulse" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Panel General de Cabina</h1>
          <p className="text-sm text-slate-600 mt-1">
            Resumen clínico de clientas, diagnósticos Protocolo GO y protocolos activos.
          </p>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onNewClient}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-700 bg-white hover:bg-slate-50 border border-slate-300 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <UserPlus className="w-4 h-4" />
            Nueva clienta
          </button>
          <button
            type="button"
            onClick={onNewDiagnostic}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <FilePlus2 className="w-4 h-4" />
            Nueva ficha GO
          </button>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 bg-white border border-slate-200 rounded-xl divide-y sm:divide-y-0 sm:divide-x divide-slate-200">
        <div className="p-5">
          <div className="text-xs font-medium text-slate-500">Clientas registradas</div>
          <div className="mt-2 text-3xl font-bold text-slate-900 font-mono-tabular">
            {clients.length}
          </div>
          <div className="mt-1 text-xs text-slate-500">En directorio activo</div>
        </div>
        <div className="p-5">
          <div className="text-xs font-medium text-slate-500">Fichas Protocolo GO</div>
          <div className="mt-2 text-3xl font-bold text-slate-900 font-mono-tabular">
            {diagnostics.length}
          </div>
          <div className="mt-1 text-xs text-slate-500 font-mono-tabular">
            {activeDiagnostics} activas en seguimiento
          </div>
        </div>
        <div className="p-5">
          <div className="text-xs font-medium text-slate-500">Sesiones este mes</div>
          <div className="mt-2 text-3xl font-bold text-slate-900 font-mono-tabular">
            {diagnosticsThisMonth}
          </div>
          <div className="mt-1 text-xs text-slate-500 font-mono-tabular">
            Mes {currentMonthPrefix}
          </div>
        </div>
        <div className="p-5">
          <div className="text-xs font-medium text-slate-500">Tratamiento más indicado</div>
          <div className="mt-2 text-lg font-semibold text-slate-900 truncate" title={topTreatment}>
            {topTreatment}
          </div>
          <div className="mt-1 text-xs text-slate-500 font-mono-tabular">
            {topTreatmentCount > 0 ? `${topTreatmentCount} indicaciones` : 'Aún sin datos'}
          </div>
        </div>
      </div>

      {clients.length === 0 && diagnostics.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center max-w-2xl mx-auto space-y-4">
          <h2 className="text-lg font-semibold text-slate-900">
            Tu centro estético aún no tiene fichas registradas
          </h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            Comienza registrando a tu primera clienta y completando su Ficha de Diagnóstico Facial
            Protocolo GO, o carga 3 casos de ejemplo para explorar cómo se organizan los historiales.
          </p>
          {seedError && (
            <div className="p-3 bg-rose-50 border border-rose-200 rounded-lg text-sm text-rose-800 text-left">
              {seedError}
            </div>
          )}
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={onNewDiagnostic}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
            >
              <FilePlus2 className="w-4 h-4" />
              Crear primera ficha GO
            </button>
            <button
              type="button"
              onClick={handleSeed}
              disabled={seeding}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-slate-700 bg-white hover:bg-slate-50 border border-slate-300 rounded-lg transition-colors cursor-pointer whitespace-nowrap disabled:opacity-60"
            >
              <Sparkles className="w-4 h-4 text-teal-700" />
              {seeding ? 'Cargando ejemplos...' : 'Cargar 3 clientas de ejemplo'}
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Recent Diagnostics Table */}
          <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div>
                <h2 className="text-base font-semibold text-slate-900">
                  Últimas fichas de diagnóstico
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Haz clic en una fila para ver la ficha completa o imprimirla.
                </p>
              </div>
              <div className="relative w-full sm:w-64">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Buscar clienta o tratamiento..."
                  className="w-full pl-9 pr-3 py-1.5 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600 focus:bg-white"
                />
              </div>
            </div>

            {filteredRecent.length === 0 ? (
              <div className="p-8 text-center text-sm text-slate-500">
                No se encontraron fichas con ese criterio de búsqueda.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-semibold text-slate-600">
                      <th className="py-2.5 px-4">Fecha</th>
                      <th className="py-2.5 px-4">Clienta</th>
                      <th className="py-2.5 px-4">Piel / Fototipo</th>
                      <th className="py-2.5 px-4">Escalas</th>
                      <th className="py-2.5 px-4">Tratamiento</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 text-sm">
                    {filteredRecent.map((diag) => (
                      <tr
                        key={diag.id}
                        onClick={() => onSelectDiagnostic(diag.id)}
                        className="hover:bg-slate-50 cursor-pointer transition-colors"
                      >
                        <td className="py-3 px-4 font-mono-tabular text-xs text-slate-600 whitespace-nowrap">
                          {diag.fecha}
                        </td>
                        <td className="py-3 px-4">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onSelectClient(diag.clientId);
                            }}
                            className="font-medium text-slate-900 hover:text-teal-700 text-left cursor-pointer"
                          >
                            {diag.clientNombre}
                          </button>
                          <div className="text-xs text-slate-500 font-mono-tabular">
                            {diag.clientEdad} años · {diag.clientTelefono || 'Sin teléfono'}
                          </div>
                        </td>
                        <td className="py-3 px-4 text-slate-700 whitespace-nowrap">
                          {diag.tipoPiel} · Fit. {diag.fototipo}
                        </td>
                        <td className="py-3 px-4 font-mono-tabular text-xs text-slate-700 whitespace-nowrap">
                          {diag.escalaGlow} · {diag.escalaRubi} · M{diag.escalaMerz}
                        </td>
                        <td className="py-3 px-4 text-xs text-slate-600 max-w-[220px] truncate">
                          {diag.tratamientos.length > 0
                            ? diag.tratamientos.join(' · ')
                            : 'Sin especificar'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Clinical Breakdown */}
          <div className="lg:col-span-4 space-y-6">
            <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
              <h3 className="text-sm font-semibold text-slate-900">
                Distribución por tipo de piel
              </h3>
              <div className="space-y-3">
                {skinTypeCounts.map(({ tipo, count }) => {
                  const pct = diagnostics.length > 0 ? Math.round((count / diagnostics.length) * 100) : 0;
                  return (
                    <div key={tipo} className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-medium text-slate-700">{tipo}</span>
                        <span className="font-mono-tabular text-slate-500">
                          {count} ({pct}%)
                        </span>
                      </div>
                      <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-teal-700 rounded-full"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
              <h3 className="text-sm font-semibold text-slate-900">
                Motivos de consulta frecuentes
              </h3>
              <div className="divide-y divide-slate-100">
                {motivoCounts.slice(0, 5).map(({ motivo, count }) => (
                  <div key={motivo} className="py-2 flex items-center justify-between text-xs">
                    <span className="text-slate-700">{motivo}</span>
                    <span className="font-mono-tabular font-medium text-slate-900">
                      {count}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
