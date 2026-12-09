import { useMemo, useState } from 'react';
import { FilePlus2, Pencil, Search, UserPlus } from 'lucide-react';
import { ClientRecord, DiagnosticRecord, TIPOS_PIEL, TipoPiel } from '../types/protocolo';

interface ClientsDirectoryViewProps {
  clients: ClientRecord[];
  diagnostics: DiagnosticRecord[];
  onNewClient: () => void;
  onEditClient: (client: ClientRecord) => void;
  onSelectClient: (clientId: string) => void;
  onNewDiagnosticForClient: (clientId: string) => void;
}

export function ClientsDirectoryView({
  clients,
  diagnostics,
  onNewClient,
  onEditClient,
  onSelectClient,
  onNewDiagnosticForClient,
}: ClientsDirectoryViewProps) {
  const [search, setSearch] = useState('');
  const [skinFilter, setSkinFilter] = useState<'Todas' | TipoPiel>('Todas');

  const clientStatsMap = useMemo(() => {
    const map = new Map<
      string,
      { count: number; latestDiagnostic: DiagnosticRecord | null }
    >();
    diagnostics.forEach((diag) => {
      const existing = map.get(diag.clientId);
      if (!existing) {
        map.set(diag.clientId, { count: 1, latestDiagnostic: diag });
      } else {
        existing.count += 1;
        if (diag.fecha > (existing.latestDiagnostic?.fecha ?? '')) {
          existing.latestDiagnostic = diag;
        }
      }
    });
    return map;
  }, [diagnostics]);

  const filteredClients = clients.filter((c) => {
    const stats = clientStatsMap.get(c.id);
    if (skinFilter !== 'Todas') {
      if (stats?.latestDiagnostic?.tipoPiel !== skinFilter) return false;
    }
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      c.nombreApellido.toLowerCase().includes(q) ||
      c.telefono.toLowerCase().includes(q) ||
      c.notasGenerales.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Directorio de Clientas</h1>
          <p className="text-sm text-slate-600 mt-1">
            Administra los expedientes individuales, última sesión y fichas históricas.
          </p>
        </div>
        <button
          type="button"
          onClick={onNewClient}
          className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <UserPlus className="w-4 h-4" />
          Nueva clienta
        </button>
      </div>

      {/* Filters Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="relative w-full lg:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por nombre, teléfono o nota..."
            className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600 focus:border-teal-600"
          />
        </div>

        <div className="flex items-center gap-1 p-1 bg-slate-100 border border-slate-200 rounded-lg overflow-x-auto">
          <button
            type="button"
            onClick={() => setSkinFilter('Todas')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              skinFilter === 'Todas'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Todas ({clients.length})
          </button>
          {TIPOS_PIEL.map((tipo) => (
            <button
              key={tipo}
              type="button"
              onClick={() => setSkinFilter(tipo)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                skinFilter === tipo
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tipo}
            </button>
          ))}
        </div>
      </div>

      {/* Clients Table */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        {filteredClients.length === 0 ? (
          <div className="p-10 text-center space-y-3">
            <p className="text-sm font-medium text-slate-800">
              {clients.length === 0
                ? 'Aún no hay clientas registradas.'
                : 'No hay clientas que coincidan con los filtros.'}
            </p>
            {clients.length === 0 && (
              <button
                type="button"
                onClick={onNewClient}
                className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded-lg transition-colors cursor-pointer"
              >
                <UserPlus className="w-4 h-4" />
                Registrar primera clienta
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                  <th className="py-3 px-5">Clienta</th>
                  <th className="py-3 px-4">Edad</th>
                  <th className="py-3 px-4">Teléfono</th>
                  <th className="py-3 px-4">Última sesión</th>
                  <th className="py-3 px-4">Evaluación actual</th>
                  <th className="py-3 px-4 text-right">Fichas</th>
                  <th className="py-3 px-5 text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-sm">
                {filteredClients.map((client) => {
                  const stats = clientStatsMap.get(client.id);
                  const latest = stats?.latestDiagnostic;
                  return (
                    <tr
                      key={client.id}
                      onClick={() => onSelectClient(client.id)}
                      className="hover:bg-slate-50 cursor-pointer transition-colors"
                    >
                      <td className="py-3 px-5">
                        <div className="font-semibold text-slate-900">
                          {client.nombreApellido}
                        </div>
                        {client.notasGenerales && (
                          <div className="text-xs text-slate-500 max-w-xs truncate">
                            {client.notasGenerales}
                          </div>
                        )}
                      </td>
                      <td className="py-3 px-4 font-mono-tabular text-slate-700 whitespace-nowrap">
                        {client.edad} años
                      </td>
                      <td className="py-3 px-4 font-mono-tabular text-slate-700 whitespace-nowrap">
                        {client.telefono || '—'}
                      </td>
                      <td className="py-3 px-4 font-mono-tabular text-slate-700 whitespace-nowrap">
                        {client.ultimaSesion || 'Sin sesión'}
                      </td>
                      <td className="py-3 px-4 text-xs text-slate-600 whitespace-nowrap">
                        {latest
                          ? `${latest.tipoPiel} · Fit. ${latest.fototipo} · ${latest.escalaGlow} / ${latest.escalaRubi} / M${latest.escalaMerz}`
                          : 'Pendiente de ficha'}
                      </td>
                      <td className="py-3 px-4 text-right font-mono-tabular font-semibold text-slate-900">
                        {stats?.count ?? 0}
                      </td>
                      <td className="py-3 px-5 text-right whitespace-nowrap">
                        <div
                          className="inline-flex items-center gap-2"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <button
                            type="button"
                            onClick={() => onNewDiagnosticForClient(client.id)}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-teal-800 bg-teal-50 hover:bg-teal-100 border border-teal-200 rounded-md transition-colors cursor-pointer whitespace-nowrap"
                          >
                            <FilePlus2 className="w-3.5 h-3.5" />
                            Nueva ficha
                          </button>
                          <button
                            type="button"
                            onClick={() => onEditClient(client)}
                            aria-label={`Editar a ${client.nombreApellido}`}
                            className="p-1.5 text-slate-500 hover:text-slate-900 border border-slate-200 rounded-md transition-colors cursor-pointer"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
