import { useEffect, useState } from 'react';
import {
  BookOpen,
  FilePlus2,
  LayoutDashboard,
  LogOut,
  Menu,
  Users,
  X,
} from 'lucide-react';
import { AuthScreen } from './components/AuthScreen';
import { ClientModal } from './components/ClientModal';
import { ClientProfileView } from './components/ClientProfileView';
import { ClientsDirectoryView } from './components/ClientsDirectoryView';
import { DashboardView } from './components/DashboardView';
import { DiagnosticFormView } from './components/DiagnosticFormView';
import { DiagnosticPrintView } from './components/DiagnosticPrintView';
import { ErrorBoundary } from './components/ErrorBoundary';
import { ScalesGuideView } from './components/ScalesGuideView';
import { AuthProvider, useAuth } from './context/AuthContext';
import { subscribeConnectionIssue } from './firebase';
import {
  archiveDiagnostic,
  createClient,
  createDiagnostic,
  deleteClientWithDiagnostics,
  deleteDiagnostic,
  seedSampleClinicData,
  subscribeClients,
  subscribeDiagnostics,
  updateClient,
  updateDiagnostic,
} from './services/firestoreService';
import {
  ClientFormInput,
  ClientRecord,
  DiagnosticFormInput,
  DiagnosticRecord,
} from './types/protocolo';

type ActiveRoute =
  | { view: 'dashboard' }
  | { view: 'clients' }
  | { view: 'client-profile'; clientId: string }
  | { view: 'diagnostic-form'; clientId?: string | null; editingDiagnostic?: DiagnosticRecord | null }
  | { view: 'diagnostic-print'; diagnosticId: string }
  | { view: 'guide' };

function AppWorkspace() {
  const { user, authReady, signOutUser } = useAuth();
  const [route, setRoute] = useState<ActiveRoute>({ view: 'dashboard' });
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const [clients, setClients] = useState<ClientRecord[]>([]);
  const [diagnostics, setDiagnostics] = useState<DiagnosticRecord[]>([]);
  const [loadingData, setLoadingData] = useState(true);
  const [dataError, setDataError] = useState<Error | null>(null);

  const [clientModalOpen, setClientModalOpen] = useState(false);
  const [editingClient, setEditingClient] = useState<ClientRecord | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [connectionIssue, setConnectionIssue] = useState<string | null>(null);

  if (dataError) {
    throw dataError;
  }

  useEffect(() => {
    return subscribeConnectionIssue(setConnectionIssue);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = setTimeout(() => setToastMessage(null), 3500);
    return () => clearTimeout(timer);
  }, [toastMessage]);

  useEffect(() => {
    if (!authReady || !user?.uid) {
      setClients([]);
      setDiagnostics([]);
      setLoadingData(false);
      return;
    }

    setLoadingData(true);
    let clientsLoaded = false;
    let diagnosticsLoaded = false;

    const unsubClients = subscribeClients(
      user.uid,
      (items) => {
        setClients(items);
        clientsLoaded = true;
        if (clientsLoaded && diagnosticsLoaded) setLoadingData(false);
      },
      (err) => setDataError(err)
    );

    const unsubDiagnostics = subscribeDiagnostics(
      user.uid,
      (items) => {
        setDiagnostics(items);
        diagnosticsLoaded = true;
        if (clientsLoaded && diagnosticsLoaded) setLoadingData(false);
      },
      (err) => setDataError(err)
    );

    return () => {
      unsubClients();
      unsubDiagnostics();
    };
  }, [authReady, user?.uid]);

  if (!authReady) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-sm font-medium text-slate-600">Cargando entorno clínico...</div>
      </div>
    );
  }

  if (!user) {
    return <AuthScreen />;
  }

  const uid = user.uid;

  const handleSaveClientModal = async (input: ClientFormInput) => {
    if (editingClient) {
      await updateClient(editingClient.id, input);
      setToastMessage('Datos de la clienta actualizados.');
    } else {
      const newId = await createClient(uid, input);
      setToastMessage('Clienta registrada correctamente.');
      setRoute({ view: 'client-profile', clientId: newId });
    }
  };

  const handleCreateInlineClient = async (input: ClientFormInput): Promise<string> => {
    const newId = await createClient(uid, input);
    return newId;
  };

  const handleSaveDiagnostic = async (
    payload: DiagnosticFormInput,
    options: { editingId?: string; printAfterSave: boolean; currentClientUltimaSesion: string }
  ): Promise<string> => {
    let diagId = options.editingId;
    if (diagId) {
      await updateDiagnostic(diagId, payload);
      setToastMessage('Ficha Protocolo GO actualizada.');
    } else {
      diagId = await createDiagnostic(uid, payload, options.currentClientUltimaSesion);
      setToastMessage('Ficha Protocolo GO guardada correctamente.');
    }

    setRoute({ view: 'diagnostic-print', diagnosticId: diagId });
    if (options.printAfterSave) {
      setTimeout(() => window.print(), 350);
    }
    return diagId;
  };

  const handleSeedSamples = async () => {
    await seedSampleClinicData(uid, user.displayName ?? 'Profesional a cargo');
    setToastMessage('Se cargaron 3 clientas y fichas de ejemplo.');
  };

  const selectedClient =
    route.view === 'client-profile'
      ? clients.find((c) => c.id === route.clientId) ?? null
      : null;

  const selectedDiagnostic =
    route.view === 'diagnostic-print'
      ? diagnostics.find((d) => d.id === route.diagnosticId) ?? null
      : null;

  const breadcrumbLabel = (() => {
    switch (route.view) {
      case 'dashboard':
        return 'Panel General';
      case 'clients':
        return 'Directorio de Clientas';
      case 'client-profile':
        return `Clientas / ${selectedClient?.nombreApellido ?? 'Expediente'}`;
      case 'diagnostic-form':
        return route.editingDiagnostic
          ? `Editar Ficha / ${route.editingDiagnostic.clientNombre}`
          : 'Nueva Ficha Protocolo GO';
      case 'diagnostic-print':
        return `Ficha Protocolo GO / ${selectedDiagnostic?.clientNombre ?? 'Detalle'}`;
      case 'guide':
        return 'Guía de Escalas Clínicas';
    }
  })();

  const navigate = (next: ActiveRoute) => {
    setRoute(next);
    setMobileNavOpen(false);
  };

  const navItems: {
    id: string;
    label: string;
    icon: typeof LayoutDashboard;
    active: boolean;
    onClick: () => void;
  }[] = [
    {
      id: 'dashboard',
      label: 'Panel General',
      icon: LayoutDashboard,
      active: route.view === 'dashboard',
      onClick: () => navigate({ view: 'dashboard' }),
    },
    {
      id: 'clients',
      label: 'Clientas',
      icon: Users,
      active: route.view === 'clients' || route.view === 'client-profile',
      onClick: () => navigate({ view: 'clients' }),
    },
    {
      id: 'new-diagnostic',
      label: 'Nueva Ficha GO',
      icon: FilePlus2,
      active: route.view === 'diagnostic-form',
      onClick: () => navigate({ view: 'diagnostic-form', clientId: null, editingDiagnostic: null }),
    },
    {
      id: 'guide',
      label: 'Guía de Escalas',
      icon: BookOpen,
      active: route.view === 'guide',
      onClick: () => navigate({ view: 'guide' }),
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Desktop Sidebar */}
      <aside className="no-print hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 bg-white border-r border-slate-200 z-30">
        <div className="h-16 px-6 flex items-center border-b border-slate-200">
          <button
            type="button"
            onClick={() => navigate({ view: 'dashboard' })}
            className="text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 cursor-pointer"
          >
            Protocolo GO
          </button>
        </div>

        <nav className="flex-1 p-4 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={item.onClick}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 text-sm font-medium rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                  item.active
                    ? 'bg-teal-50 text-teal-900'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <Icon className={`w-4 h-4 shrink-0 ${item.active ? 'text-teal-700' : 'text-slate-400'}`} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-200 space-y-3">
          <div className="min-w-0">
            <div className="text-xs font-semibold text-slate-900 truncate">
              {user.displayName || 'Profesional'}
            </div>
            <div className="text-xs text-slate-500 truncate">{user.email}</div>
          </div>
          <button
            type="button"
            onClick={signOutUser}
            className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 text-xs font-medium text-slate-700 hover:text-slate-900 hover:bg-slate-100 border border-slate-200 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
          >
            <LogOut className="w-3.5 h-3.5" />
            Cerrar sesión
          </button>
        </div>
      </aside>

      {/* Mobile Drawer Overlay */}
      {mobileNavOpen && (
        <div className="no-print fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/40"
            onClick={() => setMobileNavOpen(false)}
          />
          <aside className="relative w-72 max-w-[85vw] bg-white h-full border-r border-slate-200 flex flex-col z-10">
            <div className="h-16 px-5 flex items-center justify-between border-b border-slate-200">
              <span className="text-lg font-bold text-slate-900">Protocolo GO</span>
              <button
                type="button"
                onClick={() => setMobileNavOpen(false)}
                aria-label="Cerrar menú"
                className="p-2 text-slate-500 hover:text-slate-900 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 p-4 space-y-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={item.onClick}
                    className={`w-full flex items-center gap-3 px-3.5 py-3 text-sm font-medium rounded-lg transition-colors cursor-pointer ${
                      item.active
                        ? 'bg-teal-50 text-teal-900'
                        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
            <div className="p-4 border-t border-slate-200 space-y-3">
              <div className="text-xs text-slate-600 truncate">{user.email}</div>
              <button
                type="button"
                onClick={signOutUser}
                className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 text-xs font-medium text-slate-700 border border-slate-200 rounded-lg cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                Cerrar sesión
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className="no-print h-16 bg-white border-b border-slate-200 px-4 sm:px-8 flex items-center justify-between gap-8 sticky top-0 z-20">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Abrir menú"
              className="lg:hidden p-2 -ml-2 text-slate-600 hover:text-slate-900 rounded-lg cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
            <span className="text-sm font-medium text-slate-600 truncate">
              {breadcrumbLabel}
            </span>
          </div>

          <div className="shrink-0">
            {route.view !== 'diagnostic-form' && (
              <button
                type="button"
                onClick={() =>
                  navigate({
                    view: 'diagnostic-form',
                    clientId: route.view === 'client-profile' ? route.clientId : null,
                    editingDiagnostic: null,
                  })
                }
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <FilePlus2 className="w-4 h-4" />
                Nueva ficha GO
              </button>
            )}
          </div>
        </header>

        {/* Feedback Toast */}
        {toastMessage && (
          <div className="no-print fixed bottom-5 right-5 z-40 bg-slate-900 text-white text-sm font-medium px-4 py-3 rounded-lg shadow-lg">
            {toastMessage}
          </div>
        )}

        {/* Viewport */}
        <main className="flex-1 p-4 sm:p-8 max-w-[1360px] w-full mx-auto">
          {connectionIssue && (
            <div className="no-print mb-6 p-4 bg-amber-50 border border-amber-300 rounded-xl text-sm text-amber-950">
              {connectionIssue}
            </div>
          )}
          {!user.emailVerified && (
            <div className="no-print mb-6 p-4 bg-rose-50 border border-rose-200 rounded-xl text-sm text-rose-900">
              Tu cuenta de correo no figura como verificada; por seguridad, Firestore solo permite guardar datos con una cuenta de Google verificada.
            </div>
          )}
          {route.view === 'dashboard' && (
            <DashboardView
              clients={clients}
              diagnostics={diagnostics}
              loading={loadingData}
              onNewDiagnostic={() =>
                navigate({ view: 'diagnostic-form', clientId: null, editingDiagnostic: null })
              }
              onNewClient={() => {
                setEditingClient(null);
                setClientModalOpen(true);
              }}
              onSelectClient={(clientId) => navigate({ view: 'client-profile', clientId })}
              onSelectDiagnostic={(diagnosticId) =>
                navigate({ view: 'diagnostic-print', diagnosticId })
              }
              onSeedSampleData={handleSeedSamples}
            />
          )}

          {route.view === 'clients' && (
            <ClientsDirectoryView
              clients={clients}
              diagnostics={diagnostics}
              onNewClient={() => {
                setEditingClient(null);
                setClientModalOpen(true);
              }}
              onEditClient={(client) => {
                setEditingClient(client);
                setClientModalOpen(true);
              }}
              onSelectClient={(clientId) => navigate({ view: 'client-profile', clientId })}
              onNewDiagnosticForClient={(clientId) =>
                navigate({ view: 'diagnostic-form', clientId, editingDiagnostic: null })
              }
            />
          )}

          {route.view === 'client-profile' && (
            selectedClient ? (
              <ClientProfileView
                client={selectedClient}
                diagnostics={diagnostics}
                onBack={() => navigate({ view: 'clients' })}
                onEditClient={() => {
                  setEditingClient(selectedClient);
                  setClientModalOpen(true);
                }}
                onDeleteClient={async (clientId, relatedIds) => {
                  await deleteClientWithDiagnostics(clientId, relatedIds);
                  setToastMessage('Expediente eliminado.');
                }}
                onNewDiagnostic={() =>
                  navigate({
                    view: 'diagnostic-form',
                    clientId: selectedClient.id,
                    editingDiagnostic: null,
                  })
                }
                onViewDiagnostic={(diagnosticId) =>
                  navigate({ view: 'diagnostic-print', diagnosticId })
                }
                onEditDiagnostic={(diag) =>
                  navigate({
                    view: 'diagnostic-form',
                    clientId: selectedClient.id,
                    editingDiagnostic: diag,
                  })
                }
              />
            ) : (
              <div className="bg-white border border-slate-200 rounded-xl p-8 text-center space-y-3">
                <p className="text-sm text-slate-600">
                  No se encontró la clienta seleccionada.
                </p>
                <button
                  type="button"
                  onClick={() => navigate({ view: 'clients' })}
                  className="px-4 py-2 text-sm font-medium text-teal-800 bg-teal-50 rounded-lg cursor-pointer"
                >
                  Ir al directorio
                </button>
              </div>
            )
          )}

          {route.view === 'diagnostic-form' && (
            <DiagnosticFormView
              clients={clients}
              initialClientId={route.clientId}
              editingDiagnostic={route.editingDiagnostic}
              defaultProfessionalName={user.displayName ?? ''}
              onCancel={() =>
                route.clientId
                  ? navigate({ view: 'client-profile', clientId: route.clientId })
                  : navigate({ view: 'dashboard' })
              }
              onCreateInlineClient={handleCreateInlineClient}
              onSaveDiagnostic={handleSaveDiagnostic}
            />
          )}

          {route.view === 'diagnostic-print' && (
            selectedDiagnostic ? (
              <DiagnosticPrintView
                diagnostic={selectedDiagnostic}
                onBack={() =>
                  navigate({
                    view: 'client-profile',
                    clientId: selectedDiagnostic.clientId,
                  })
                }
                onEdit={() =>
                  navigate({
                    view: 'diagnostic-form',
                    clientId: selectedDiagnostic.clientId,
                    editingDiagnostic: selectedDiagnostic,
                  })
                }
                onArchive={async (id) => {
                  await archiveDiagnostic(id);
                  setToastMessage('Ficha archivada en modo solo lectura.');
                }}
                onDelete={async (id) => {
                  await deleteDiagnostic(id);
                  setToastMessage('Ficha eliminada.');
                }}
                onOpenClient={(clientId) => navigate({ view: 'client-profile', clientId })}
              />
            ) : (
              <div className="bg-white border border-slate-200 rounded-xl p-8 text-center space-y-3">
                <p className="text-sm text-slate-600">No se encontró la ficha solicitada.</p>
                <button
                  type="button"
                  onClick={() => navigate({ view: 'dashboard' })}
                  className="px-4 py-2 text-sm font-medium text-teal-800 bg-teal-50 rounded-lg cursor-pointer"
                >
                  Volver al panel
                </button>
              </div>
            )
          )}

          {route.view === 'guide' && <ScalesGuideView />}
        </main>
      </div>

      {clientModalOpen && (
        <ClientModal
          initialClient={editingClient}
          onClose={() => {
            setClientModalOpen(false);
            setEditingClient(null);
          }}
          onSave={handleSaveClientModal}
        />
      )}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <AppWorkspace />
      </AuthProvider>
    </ErrorBoundary>
  );
}
