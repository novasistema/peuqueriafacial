import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Check, Printer, Save, UserPlus } from 'lucide-react';
import { formatFirestoreErrorMessage } from '../firebase';
import {
  ANTECEDENTES_OPCIONES,
  AntecedenteOpcion,
  APARATOLOGIA_OPCIONES,
  ARRUGAS_OPCIONES,
  ArrugasNivel,
  ClientFormInput,
  ClientRecord,
  DiagnosticFormInput,
  DiagnosticRecord,
  ESCALA_GLOW_OPCIONES,
  ESCALA_MERZ_OPCIONES,
  ESCALA_RUBI_OPCIONES,
  EscalaGlow,
  EscalaMerz,
  EscalaRubi,
  FIELD_LIMITS,
  FLACIDEZ_OPCIONES,
  FlacidezNivel,
  FOTOTIPO_DETALLE,
  FOTOTIPOS,
  Fototipo,
  LAMPARA_WOOD_OPCIONES,
  LamparaWoodHallazgo,
  MANCHAS_OPCIONES,
  ManchasNivel,
  MOTIVOS_CONSULTA,
  MotivoConsulta,
  POROS_OPCIONES,
  PorosNivel,
  SENSIBILIDAD_OPCIONES,
  SensibilidadNivel,
  TIPOS_PIEL,
  TipoPiel,
  TRATAMIENTOS_BASE,
  TratamientoOpcion,
} from '../types/protocolo';
import { SignaturePad } from './SignaturePad';

interface DiagnosticFormViewProps {
  clients: ClientRecord[];
  initialClientId?: string | null;
  editingDiagnostic?: DiagnosticRecord | null;
  defaultProfessionalName: string;
  onCancel: () => void;
  onCreateInlineClient: (input: ClientFormInput) => Promise<string>;
  onSaveDiagnostic: (
    payload: DiagnosticFormInput,
    options: { editingId?: string; printAfterSave: boolean; currentClientUltimaSesion: string }
  ) => Promise<string>;
}

export function DiagnosticFormView({
  clients,
  initialClientId,
  editingDiagnostic,
  defaultProfessionalName,
  onCancel,
  onCreateInlineClient,
  onSaveDiagnostic,
}: DiagnosticFormViewProps) {
  const today = new Date().toISOString().slice(0, 10);

  const [clientMode, setClientMode] = useState<'existing' | 'new'>(
    editingDiagnostic ? 'existing' : initialClientId || clients.length > 0 ? 'existing' : 'new'
  );
  const [selectedClientId, setSelectedClientId] = useState<string>(
    editingDiagnostic?.clientId ?? initialClientId ?? clients[0]?.id ?? ''
  );

  // Client fields (synced with selected client or new client)
  const [clientNombre, setClientNombre] = useState(editingDiagnostic?.clientNombre ?? '');
  const [clientEdad, setClientEdad] = useState<string>(
    editingDiagnostic ? String(editingDiagnostic.clientEdad) : '30'
  );
  const [clientTelefono, setClientTelefono] = useState(editingDiagnostic?.clientTelefono ?? '');
  const [fecha, setFecha] = useState(editingDiagnostic?.fecha ?? today);
  const [fechaUltimaSesion, setFechaUltimaSesion] = useState(
    editingDiagnostic?.fechaUltimaSesion ?? ''
  );

  // Anamnesis
  const [motivosConsulta, setMotivosConsulta] = useState<MotivoConsulta[]>(
    editingDiagnostic?.motivosConsulta ?? []
  );
  const [motivoOtro, setMotivoOtro] = useState(editingDiagnostic?.motivoOtro ?? '');
  const [antecedentes, setAntecedentes] = useState<AntecedenteOpcion[]>(
    editingDiagnostic?.antecedentes ?? []
  );
  const [observacionesAnamnesis, setObservacionesAnamnesis] = useState(
    editingDiagnostic?.observacionesAnamnesis ?? ''
  );

  // Evaluación de la piel
  const [tipoPiel, setTipoPiel] = useState<TipoPiel>(editingDiagnostic?.tipoPiel ?? 'Normal');
  const [fototipo, setFototipo] = useState<Fototipo>(editingDiagnostic?.fototipo ?? 'III');

  // Escalas de valoración
  const [escalaGlow, setEscalaGlow] = useState<EscalaGlow>(editingDiagnostic?.escalaGlow ?? 'G1');
  const [escalaGlowResultado, setEscalaGlowResultado] = useState(
    editingDiagnostic?.escalaGlowResultado ?? 'G1 – Buena luminosidad'
  );
  const [escalaRubi, setEscalaRubi] = useState<EscalaRubi>(editingDiagnostic?.escalaRubi ?? 'R1');
  const [escalaRubiResultado, setEscalaRubiResultado] = useState(
    editingDiagnostic?.escalaRubiResultado ?? 'R1 – Alteraciones leves'
  );
  const [escalaMerz, setEscalaMerz] = useState<EscalaMerz>(editingDiagnostic?.escalaMerz ?? '1');
  const [escalaMerzResultado, setEscalaMerzResultado] = useState(
    editingDiagnostic?.escalaMerzResultado ?? '1 – Cambios leves'
  );

  // Observación facial
  const [arrugas, setArrugas] = useState<ArrugasNivel>(editingDiagnostic?.arrugas ?? 'Sin signos');
  const [manchas, setManchas] = useState<ManchasNivel>(editingDiagnostic?.manchas ?? 'No');
  const [flacidez, setFlacidez] = useState<FlacidezNivel>(editingDiagnostic?.flacidez ?? 'No');
  const [poros, setPoros] = useState<PorosNivel>(editingDiagnostic?.poros ?? 'Medios');
  const [sensibilidad, setSensibilidad] = useState<SensibilidadNivel>(
    editingDiagnostic?.sensibilidad ?? 'Baja'
  );

  // Lámpara de Wood
  const [lamparaWood, setLamparaWood] = useState<LamparaWoodHallazgo[]>(
    editingDiagnostic?.lamparaWood ?? []
  );
  const [observacionesWood, setObservacionesWood] = useState(
    editingDiagnostic?.observacionesWood ?? ''
  );

  // Protocolo recomendado
  const [objetivo, setObjetivo] = useState(editingDiagnostic?.objetivo ?? '');
  const [tratamientos, setTratamientos] = useState<TratamientoOpcion[]>(
    editingDiagnostic?.tratamientos ?? []
  );
  const [activosUtilizados, setActivosUtilizados] = useState(
    editingDiagnostic?.activosUtilizados ?? ''
  );
  const [cantidadSesiones, setCantidadSesiones] = useState(
    editingDiagnostic?.cantidadSesiones ?? ''
  );
  const [cuidadosDomiciliarios, setCuidadosDomiciliarios] = useState(
    editingDiagnostic?.cuidadosDomiciliarios ?? ''
  );

  // Firmas
  const [firmaProfesionalNombre, setFirmaProfesionalNombre] = useState(
    editingDiagnostic?.firmaProfesionalNombre ?? defaultProfessionalName
  );
  const [firmaProfesionalSvg, setFirmaProfesionalSvg] = useState(
    editingDiagnostic?.firmaProfesionalSvg ?? ''
  );
  const [firmaClientaNombre, setFirmaClientaNombre] = useState(
    editingDiagnostic?.firmaClientaNombre ?? ''
  );
  const [firmaClientaSvg, setFirmaClientaSvg] = useState(
    editingDiagnostic?.firmaClientaSvg ?? ''
  );

  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const lastPopulatedClientIdRef = useRef<string | null>(null);

  // Populate client fields only when selecting a different existing client
  useEffect(() => {
    if (editingDiagnostic) return;
    if (clientMode === 'existing' && selectedClientId) {
      if (lastPopulatedClientIdRef.current === selectedClientId) return;
      const found = clients.find((c) => c.id === selectedClientId);
      if (found) {
        lastPopulatedClientIdRef.current = selectedClientId;
        setClientNombre(found.nombreApellido);
        setClientEdad(String(found.edad));
        setClientTelefono(found.telefono);
        setFechaUltimaSesion(found.ultimaSesion);
        setFirmaClientaNombre((prev) => prev || found.nombreApellido);
      }
    } else if (clientMode === 'new') {
      lastPopulatedClientIdRef.current = null;
    }
  }, [clientMode, selectedClientId, clients, editingDiagnostic]);

  const toggleItem = <T extends string>(list: T[], item: T, setter: (next: T[]) => void) => {
    if (list.includes(item)) {
      setter(list.filter((i) => i !== item));
    } else {
      setter([...list, item]);
    }
  };

  const handleSelectGlow = (code: EscalaGlow, label: string) => {
    setEscalaGlow(code);
    setEscalaGlowResultado(`${code} – ${label}`);
  };

  const handleSelectRubi = (code: EscalaRubi, label: string) => {
    setEscalaRubi(code);
    setEscalaRubiResultado(`${code} – ${label}`);
  };

  const handleSelectMerz = (code: EscalaMerz, label: string) => {
    setEscalaMerz(code);
    setEscalaMerzResultado(`${code} – ${label}`);
  };

  const handleSubmit = async (printAfterSave: boolean) => {
    setErrorMsg(null);
    if (!clientNombre.trim()) {
      setErrorMsg('El nombre y apellido de la clienta es obligatorio.');
      return;
    }
    const parsedEdad = Number(clientEdad);
    if (!Number.isFinite(parsedEdad) || parsedEdad < 1 || parsedEdad > 120) {
      setErrorMsg('Ingresa una edad válida entre 1 y 120 años.');
      return;
    }
    if (!fecha) {
      setErrorMsg('La fecha del diagnóstico es obligatoria.');
      return;
    }

    setSaving(true);
    try {
      let targetClientId = selectedClientId;
      let prevUltimaSesion = fechaUltimaSesion;

      if (clientMode === 'new' && !editingDiagnostic) {
        targetClientId = await onCreateInlineClient({
          nombreApellido: clientNombre.trim(),
          edad: Math.round(parsedEdad),
          telefono: clientTelefono.trim(),
          ultimaSesion: fecha,
          notasGenerales: '',
        });
        prevUltimaSesion = fecha;
        lastPopulatedClientIdRef.current = targetClientId;
        setSelectedClientId(targetClientId);
        setClientMode('existing');
      } else {
        const existingClient = clients.find((c) => c.id === targetClientId);
        prevUltimaSesion = existingClient?.ultimaSesion ?? fechaUltimaSesion;
      }

      if (!targetClientId) {
        setErrorMsg('Selecciona o registra una clienta antes de guardar.');
        setSaving(false);
        return;
      }

      await onSaveDiagnostic(
        {
          clientId: targetClientId,
          clientNombre: clientNombre.trim(),
          clientEdad: Math.round(parsedEdad),
          clientTelefono: clientTelefono.trim(),
          fecha,
          fechaUltimaSesion,
          motivosConsulta,
          motivoOtro: motivoOtro.trim(),
          antecedentes,
          observacionesAnamnesis: observacionesAnamnesis.trim(),
          tipoPiel,
          fototipo,
          escalaGlow,
          escalaGlowResultado: escalaGlowResultado.trim(),
          escalaRubi,
          escalaRubiResultado: escalaRubiResultado.trim(),
          escalaMerz,
          escalaMerzResultado: escalaMerzResultado.trim(),
          arrugas,
          manchas,
          flacidez,
          poros,
          sensibilidad,
          lamparaWood,
          observacionesWood: observacionesWood.trim(),
          objetivo: objetivo.trim(),
          tratamientos,
          activosUtilizados: activosUtilizados.trim(),
          cantidadSesiones: cantidadSesiones.trim(),
          cuidadosDomiciliarios: cuidadosDomiciliarios.trim(),
          firmaProfesionalNombre: firmaProfesionalNombre.trim(),
          firmaProfesionalSvg,
          firmaClientaNombre: (firmaClientaNombre || clientNombre).trim(),
          firmaClientaSvg,
        },
        {
          editingId: editingDiagnostic?.id,
          printAfterSave,
          currentClientUltimaSesion: prevUltimaSesion,
        }
      );
    } catch (err) {
      setErrorMsg(formatFirestoreErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-200 pb-5">
        <div className="space-y-1">
          <button
            type="button"
            onClick={onCancel}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-900 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Volver sin guardar
          </button>
          <h1 className="text-2xl font-bold text-slate-900">
            {editingDiagnostic
              ? 'Editar Ficha de Diagnóstico Facial – Protocolo GO'
              : 'Ficha de Diagnóstico Facial – Protocolo GO'}
          </h1>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            disabled={saving}
            onClick={() => handleSubmit(false)}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-700 bg-white hover:bg-slate-50 border border-slate-300 rounded-lg transition-colors cursor-pointer whitespace-nowrap disabled:opacity-60"
          >
            <Save className="w-4 h-4" />
            {saving ? 'Guardando...' : 'Guardar ficha'}
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={() => handleSubmit(true)}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded-lg transition-colors cursor-pointer whitespace-nowrap disabled:opacity-60"
          >
            <Printer className="w-4 h-4" />
            Guardar e imprimir
          </button>
        </div>
      </div>

      {errorMsg && (
        <div className="p-4 bg-rose-50 border border-rose-200 rounded-xl text-sm text-rose-800">
          {errorMsg}
        </div>
      )}

      {/* 1. DATOS DE LA CLIENTA */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-3">
          <div>
            <h2 className="text-base font-bold text-slate-900">01. Datos de la Clienta</h2>
            <p className="text-xs text-slate-500">
              Identificación y registro de fecha de consulta
            </p>
          </div>
          {!editingDiagnostic && (
            <div className="flex items-center gap-1 p-1 bg-slate-100 border border-slate-200 rounded-lg self-start">
              <button
                type="button"
                onClick={() => setClientMode('existing')}
                disabled={clients.length === 0}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap disabled:opacity-40 ${
                  clientMode === 'existing'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Clienta existente
              </button>
              <button
                type="button"
                onClick={() => {
                  setClientMode('new');
                  setClientNombre('');
                  setClientEdad('30');
                  setClientTelefono('');
                  setFechaUltimaSesion('');
                }}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                  clientMode === 'new'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <UserPlus className="w-3.5 h-3.5" />
                Clienta nueva
              </button>
            </div>
          )}
        </div>

        {clientMode === 'existing' && !editingDiagnostic && (
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              Seleccionar clienta del directorio
            </label>
            <select
              value={selectedClientId}
              onChange={(e) => setSelectedClientId(e.target.value)}
              className="w-full px-3 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
            >
              {clients.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nombreApellido} ({c.edad} años · {c.telefono || 'Sin tel.'})
                </option>
              ))}
            </select>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Nombre y apellido *
            </label>
            <input
              type="text"
              required
              maxLength={FIELD_LIMITS.nombreMax}
              value={clientNombre}
              onChange={(e) => {
                setClientNombre(e.target.value);
                if (!firmaClientaNombre) setFirmaClientaNombre(e.target.value);
              }}
              placeholder="Nombre completo"
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Fecha *</label>
            <input
              type="date"
              required
              value={fecha}
              onChange={(e) => setFecha(e.target.value)}
              className="w-full px-3 py-2 text-sm font-mono-tabular border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Edad *</label>
            <input
              type="number"
              min={1}
              max={120}
              required
              value={clientEdad}
              onChange={(e) => setClientEdad(e.target.value)}
              className="w-full px-3 py-2 text-sm font-mono-tabular border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Teléfono</label>
            <input
              type="tel"
              maxLength={FIELD_LIMITS.telefonoMax}
              value={clientTelefono}
              onChange={(e) => setClientTelefono(e.target.value)}
              placeholder="+54 9 11..."
              className="w-full px-3 py-2 text-sm font-mono-tabular border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
            />
          </div>
        </div>

        <div className="max-w-xs">
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
            Fecha de última sesión previa
          </label>
          <input
            type="date"
            value={fechaUltimaSesion}
            onChange={(e) => setFechaUltimaSesion(e.target.value)}
            className="w-full px-3 py-2 text-sm font-mono-tabular border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
          />
        </div>
      </section>

      {/* 2. ANAMNESIS */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-6">
        <div className="border-b border-slate-200 pb-3">
          <h2 className="text-base font-bold text-slate-900">02. Anamnesis</h2>
          <p className="text-xs text-slate-500">
            Motivo de consulta, antecedentes clínicos relevantes y observaciones iniciales
          </p>
        </div>

        <div className="space-y-3">
          <div className="text-sm font-semibold text-slate-800">Motivo de consulta</div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {MOTIVOS_CONSULTA.map((motivo) => {
              const selected = motivosConsulta.includes(motivo);
              return (
                <button
                  key={motivo}
                  type="button"
                  onClick={() => toggleItem(motivosConsulta, motivo, setMotivosConsulta)}
                  className={`flex items-center gap-2.5 px-3 py-2.5 min-h-[40px] text-sm rounded-lg border text-left transition-colors cursor-pointer ${
                    selected
                      ? 'bg-teal-50 border-teal-700 text-teal-900 font-medium'
                      : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <span
                    className={`w-4 h-4 rounded border flex items-center justify-center shrink-0 ${
                      selected
                        ? 'bg-teal-700 border-teal-700 text-white'
                        : 'border-slate-300 bg-white'
                    }`}
                  >
                    {selected && <Check className="w-3 h-3" />}
                  </span>
                  <span className="truncate">{motivo}</span>
                </button>
              );
            })}
          </div>
          {motivosConsulta.includes('Otro') && (
            <input
              type="text"
              maxLength={FIELD_LIMITS.motivoOtroMax}
              value={motivoOtro}
              onChange={(e) => setMotivoOtro(e.target.value)}
              placeholder="Especificar otro motivo de consulta..."
              className="w-full max-w-md px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
            />
          )}
        </div>

        <div className="space-y-3 pt-2 border-t border-slate-100">
          <div className="text-sm font-semibold text-slate-800">Antecedentes</div>
          <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
            {ANTECEDENTES_OPCIONES.map((ant) => {
              const selected = antecedentes.includes(ant);
              return (
                <button
                  key={ant}
                  type="button"
                  onClick={() => toggleItem(antecedentes, ant, setAntecedentes)}
                  className={`flex items-center gap-2.5 px-3 py-2.5 min-h-[40px] text-sm rounded-lg border text-left transition-colors cursor-pointer ${
                    selected
                      ? 'bg-amber-50 border-amber-600 text-amber-950 font-medium'
                      : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <span
                    className={`w-4 h-4 rounded border flex items-center justify-center shrink-0 ${
                      selected
                        ? 'bg-amber-600 border-amber-600 text-white'
                        : 'border-slate-300 bg-white'
                    }`}
                  >
                    {selected && <Check className="w-3 h-3" />}
                  </span>
                  <span className="leading-snug">{ant}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <label className="block text-sm font-semibold text-slate-800 mb-1.5">
            Observaciones de anamnesis
          </label>
          <textarea
            rows={3}
            maxLength={FIELD_LIMITS.observacionesMax}
            value={observacionesAnamnesis}
            onChange={(e) => setObservacionesAnamnesis(e.target.value)}
            placeholder="Detalle de alergias, medicación actual, rutina cosmética previa..."
            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
          />
        </div>
      </section>

      {/* 3. EVALUACIÓN DE LA PIEL */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-6">
        <div className="border-b border-slate-200 pb-3">
          <h2 className="text-base font-bold text-slate-900">03. Evaluación de la Piel</h2>
          <p className="text-xs text-slate-500">Biotipo cutáneo y fototipo según Fitzpatrick</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="space-y-2.5">
            <div className="text-sm font-semibold text-slate-800">Tipo de piel</div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {TIPOS_PIEL.map((tipo) => (
                <button
                  key={tipo}
                  type="button"
                  onClick={() => setTipoPiel(tipo)}
                  className={`px-3 py-2.5 min-h-[40px] text-sm font-medium rounded-lg border transition-colors cursor-pointer ${
                    tipoPiel === tipo
                      ? 'bg-teal-700 border-teal-700 text-white'
                      : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {tipo}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2.5">
            <div className="text-sm font-semibold text-slate-800">Fototipo (Fitzpatrick)</div>
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
              {FOTOTIPOS.map((f) => {
                const info = FOTOTIPO_DETALLE[f];
                const active = fototipo === f;
                return (
                  <button
                    key={f}
                    type="button"
                    onClick={() => setFototipo(f)}
                    title={`${info.nombre}: ${info.piel}`}
                    className={`flex flex-col items-center justify-center gap-1.5 py-2 px-2 min-h-[54px] rounded-lg border transition-colors cursor-pointer ${
                      active
                        ? 'bg-teal-50 border-teal-700 ring-1 ring-teal-700'
                        : 'bg-white border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <span
                      className="w-5 h-5 rounded-full border border-slate-300"
                      style={{ backgroundColor: info.swatchHex }}
                    />
                    <span className="text-xs font-mono-tabular font-bold text-slate-900">{f}</span>
                  </button>
                );
              })}
            </div>
            <p className="text-xs text-slate-500">
              {FOTOTIPO_DETALLE[fototipo].nombre} · {FOTOTIPO_DETALLE[fototipo].piel} —{' '}
              {FOTOTIPO_DETALLE[fototipo].reaccionSolar}
            </p>
          </div>
        </div>
      </section>

      {/* 4. ESCALAS DE VALORACIÓN */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-6">
        <div className="border-b border-slate-200 pb-3">
          <h2 className="text-base font-bold text-slate-900">04. Escalas de Valoración</h2>
          <p className="text-xs text-slate-500">
            Selección clínica de puntaje en Escala Glow, Rubí y Merz
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* ESCALA GLOW */}
          <div className="space-y-3 border border-slate-200 rounded-xl p-4">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Escala Glow · Luminosidad</h3>
            </div>
            <div className="space-y-1.5">
              {ESCALA_GLOW_OPCIONES.map((item) => {
                const active = escalaGlow === item.code;
                return (
                  <button
                    key={item.code}
                    type="button"
                    onClick={() => handleSelectGlow(item.code, item.label)}
                    className={`w-full flex items-center justify-between gap-2 px-3 py-2 text-left text-xs rounded-lg border transition-colors cursor-pointer ${
                      active
                        ? 'bg-teal-50 border-teal-700 text-teal-950 font-semibold'
                        : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <span>
                      <span className="font-mono-tabular font-bold mr-1.5">{item.code}</span>
                      {item.label}
                    </span>
                  </button>
                );
              })}
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Resultado Glow
              </label>
              <input
                type="text"
                maxLength={FIELD_LIMITS.resultadoMax}
                value={escalaGlowResultado}
                onChange={(e) => setEscalaGlowResultado(e.target.value)}
                className="w-full px-2.5 py-1.5 text-xs font-mono-tabular border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-600"
              />
            </div>
          </div>

          {/* ESCALA RUBÍ */}
          <div className="space-y-3 border border-slate-200 rounded-xl p-4">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Escala Rubí · Calidad cutánea</h3>
            </div>
            <div className="space-y-1.5">
              {ESCALA_RUBI_OPCIONES.map((item) => {
                const active = escalaRubi === item.code;
                return (
                  <button
                    key={item.code}
                    type="button"
                    onClick={() => handleSelectRubi(item.code, item.label)}
                    className={`w-full flex items-center justify-between gap-2 px-3 py-2 text-left text-xs rounded-lg border transition-colors cursor-pointer ${
                      active
                        ? 'bg-teal-50 border-teal-700 text-teal-950 font-semibold'
                        : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <span>
                      <span className="font-mono-tabular font-bold mr-1.5">{item.code}</span>
                      {item.label}
                    </span>
                  </button>
                );
              })}
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Resultado Rubí
              </label>
              <input
                type="text"
                maxLength={FIELD_LIMITS.resultadoMax}
                value={escalaRubiResultado}
                onChange={(e) => setEscalaRubiResultado(e.target.value)}
                className="w-full px-2.5 py-1.5 text-xs font-mono-tabular border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-600"
              />
            </div>
          </div>

          {/* ESCALA MERZ */}
          <div className="space-y-3 border border-slate-200 rounded-xl p-4">
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                Escala Merz · Envejecimiento facial
              </h3>
            </div>
            <div className="space-y-1.5">
              {ESCALA_MERZ_OPCIONES.map((item) => {
                const active = escalaMerz === item.code;
                return (
                  <button
                    key={item.code}
                    type="button"
                    onClick={() => handleSelectMerz(item.code, item.label)}
                    className={`w-full flex items-center justify-between gap-2 px-3 py-2 text-left text-xs rounded-lg border transition-colors cursor-pointer ${
                      active
                        ? 'bg-teal-50 border-teal-700 text-teal-950 font-semibold'
                        : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <span>
                      <span className="font-mono-tabular font-bold mr-1.5">{item.code}</span>
                      {item.label}
                    </span>
                  </button>
                );
              })}
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Resultado Merz
              </label>
              <input
                type="text"
                maxLength={FIELD_LIMITS.resultadoMax}
                value={escalaMerzResultado}
                onChange={(e) => setEscalaMerzResultado(e.target.value)}
                className="w-full px-2.5 py-1.5 text-xs font-mono-tabular border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-600"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 5. OBSERVACIÓN FACIAL */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
        <div className="border-b border-slate-200 pb-3">
          <h2 className="text-base font-bold text-slate-900">05. Observación Facial</h2>
          <p className="text-xs text-slate-500">Valoración clínica visual y táctil por parámetro</p>
        </div>

        <div className="divide-y divide-slate-100">
          <div className="py-3 grid grid-cols-1 sm:grid-cols-12 items-center gap-3">
            <div className="sm:col-span-3 text-sm font-semibold text-slate-800">Arrugas</div>
            <div className="sm:col-span-9 flex flex-wrap gap-2">
              {ARRUGAS_OPCIONES.map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setArrugas(opt)}
                  className={`px-3.5 py-2 min-h-[38px] text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                    arrugas === opt
                      ? 'bg-teal-700 border-teal-700 text-white'
                      : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>

          <div className="py-3 grid grid-cols-1 sm:grid-cols-12 items-center gap-3">
            <div className="sm:col-span-3 text-sm font-semibold text-slate-800">Manchas</div>
            <div className="sm:col-span-9 flex flex-wrap gap-2">
              {MANCHAS_OPCIONES.map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setManchas(opt)}
                  className={`px-3.5 py-2 min-h-[38px] text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                    manchas === opt
                      ? 'bg-teal-700 border-teal-700 text-white'
                      : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>

          <div className="py-3 grid grid-cols-1 sm:grid-cols-12 items-center gap-3">
            <div className="sm:col-span-3 text-sm font-semibold text-slate-800">Flacidez</div>
            <div className="sm:col-span-9 flex flex-wrap gap-2">
              {FLACIDEZ_OPCIONES.map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setFlacidez(opt)}
                  className={`px-3.5 py-2 min-h-[38px] text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                    flacidez === opt
                      ? 'bg-teal-700 border-teal-700 text-white'
                      : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>

          <div className="py-3 grid grid-cols-1 sm:grid-cols-12 items-center gap-3">
            <div className="sm:col-span-3 text-sm font-semibold text-slate-800">Poros</div>
            <div className="sm:col-span-9 flex flex-wrap gap-2">
              {POROS_OPCIONES.map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setPoros(opt)}
                  className={`px-3.5 py-2 min-h-[38px] text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                    poros === opt
                      ? 'bg-teal-700 border-teal-700 text-white'
                      : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>

          <div className="py-3 grid grid-cols-1 sm:grid-cols-12 items-center gap-3">
            <div className="sm:col-span-3 text-sm font-semibold text-slate-800">Sensibilidad</div>
            <div className="sm:col-span-9 flex flex-wrap gap-2">
              {SENSIBILIDAD_OPCIONES.map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setSensibilidad(opt)}
                  className={`px-3.5 py-2 min-h-[38px] text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                    sensibilidad === opt
                      ? 'bg-teal-700 border-teal-700 text-white'
                      : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 6. EVALUACIÓN CON LÁMPARA WOOD */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
        <div className="border-b border-slate-200 pb-3">
          <h2 className="text-base font-bold text-slate-900">
            06. Evaluación con Lámpara Wood
          </h2>
          <p className="text-xs text-slate-500">
            Hallazgos bajo luz ultravioleta de diagnóstico facial
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
          {LAMPARA_WOOD_OPCIONES.map((item) => {
            const selected = lamparaWood.includes(item);
            return (
              <button
                key={item}
                type="button"
                onClick={() => toggleItem(lamparaWood, item, setLamparaWood)}
                className={`flex items-center gap-2.5 px-3 py-2.5 min-h-[40px] text-sm rounded-lg border text-left transition-colors cursor-pointer ${
                  selected
                    ? 'bg-teal-50 border-teal-700 text-teal-900 font-medium'
                    : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
              >
                <span
                  className={`w-4 h-4 rounded border flex items-center justify-center shrink-0 ${
                    selected
                      ? 'bg-teal-700 border-teal-700 text-white'
                      : 'border-slate-300 bg-white'
                  }`}
                >
                  {selected && <Check className="w-3 h-3" />}
                </span>
                <span>{item}</span>
              </button>
            );
          })}
        </div>

        <div>
          <label className="block text-sm font-semibold text-slate-800 mb-1.5">
            Observaciones con Lámpara de Wood
          </label>
          <textarea
            rows={2}
            maxLength={FIELD_LIMITS.observacionesMax}
            value={observacionesWood}
            onChange={(e) => setObservacionesWood(e.target.value)}
            placeholder="Zonas faciales con fluorescencia violeta, coral o pigmentación localizada..."
            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
          />
        </div>
      </section>

      {/* 7. PROTOCOLO RECOMENDADO & FIRMAS */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-6">
        <div className="border-b border-slate-200 pb-3">
          <h2 className="text-base font-bold text-slate-900">07. Protocolo Recomendado</h2>
          <p className="text-xs text-slate-500">
            Objetivo terapéutico, aparatología, activos, sesiones, rutina domiciliaria y firmas
          </p>
        </div>

        <div>
          <label className="block text-sm font-semibold text-slate-800 mb-1.5">Objetivo</label>
          <textarea
            rows={2}
            maxLength={FIELD_LIMITS.objetivoMax}
            value={objetivo}
            onChange={(e) => setObjetivo(e.target.value)}
            placeholder="Ej. Restaurar función barrera, atenuar manchas epidérmicas y mejorar luminosidad..."
            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
          />
        </div>

        <div className="space-y-2.5">
          <div className="text-sm font-semibold text-slate-800">Tratamiento</div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {TRATAMIENTOS_BASE.map((trat) => {
              const selected = tratamientos.includes(trat);
              return (
                <button
                  key={trat}
                  type="button"
                  onClick={() => toggleItem(tratamientos, trat, setTratamientos)}
                  className={`flex items-center gap-2.5 px-3 py-2.5 min-h-[40px] text-sm rounded-lg border text-left transition-colors cursor-pointer ${
                    selected
                      ? 'bg-teal-50 border-teal-700 text-teal-900 font-medium'
                      : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <span
                    className={`w-4 h-4 rounded border flex items-center justify-center shrink-0 ${
                      selected
                        ? 'bg-teal-700 border-teal-700 text-white'
                        : 'border-slate-300 bg-white'
                    }`}
                  >
                    {selected && <Check className="w-3 h-3" />}
                  </span>
                  <span>{trat}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-2.5 pt-2 border-t border-slate-100">
          <div className="text-sm font-semibold text-slate-800">Aparatología</div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
            {APARATOLOGIA_OPCIONES.map((item) => {
              const selected = tratamientos.includes(item);
              return (
                <button
                  key={item}
                  type="button"
                  onClick={() => toggleItem(tratamientos, item, setTratamientos)}
                  className={`flex items-center gap-2.5 px-3 py-2.5 min-h-[40px] text-sm rounded-lg border text-left transition-colors cursor-pointer ${
                    selected
                      ? 'bg-teal-50 border-teal-700 text-teal-900 font-medium'
                      : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <span
                    className={`w-4 h-4 rounded border flex items-center justify-center shrink-0 ${
                      selected
                        ? 'bg-teal-700 border-teal-700 text-white'
                        : 'border-slate-300 bg-white'
                    }`}
                  >
                    {selected && <Check className="w-3 h-3" />}
                  </span>
                  <span>{item}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="md:col-span-2">
            <label className="block text-sm font-semibold text-slate-800 mb-1.5">
              Activos utilizados
            </label>
            <textarea
              rows={2}
              maxLength={FIELD_LIMITS.activosMax}
              value={activosUtilizados}
              onChange={(e) => setActivosUtilizados(e.target.value)}
              placeholder="Ej. Ácido hialurónico, niacinamida 5%, vitamina C estabilizada, mandélico..."
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-slate-800 mb-1.5">
              Cantidad de sesiones sugeridas
            </label>
            <input
              type="text"
              maxLength={FIELD_LIMITS.sesionesMax}
              value={cantidadSesiones}
              onChange={(e) => setCantidadSesiones(e.target.value)}
              placeholder="Ej. 6 sesiones cada 15 días"
              className="w-full px-3 py-2 text-sm font-mono-tabular border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-semibold text-slate-800 mb-1.5">
            Cuidados domiciliarios
          </label>
          <textarea
            rows={3}
            maxLength={FIELD_LIMITS.cuidadosMax}
            value={cuidadosDomiciliarios}
            onChange={(e) => setCuidadosDomiciliarios(e.target.value)}
            placeholder="Indicaciones de limpieza, hidratación, activos nocturnos y protección solar..."
            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-slate-200">
          <SignaturePad
            label="Firma profesional"
            signerName={firmaProfesionalNombre}
            onSignerNameChange={setFirmaProfesionalNombre}
            svgValue={firmaProfesionalSvg}
            onSvgChange={setFirmaProfesionalSvg}
            placeholderName="Cosmetóloga / Esteticista"
          />
          <SignaturePad
            label="Firma clienta"
            signerName={firmaClientaNombre}
            onSignerNameChange={setFirmaClientaNombre}
            svgValue={firmaClientaSvg}
            onSvgChange={setFirmaClientaSvg}
            placeholderName="Conformidad de la clienta"
          />
        </div>
      </section>

      {errorMsg && (
        <div className="p-4 bg-rose-50 border border-rose-200 rounded-xl text-sm text-rose-800">
          {errorMsg}
        </div>
      )}

      {/* Bottom Save Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-end gap-3 pt-2">
        <button
          type="button"
          onClick={onCancel}
          className="px-4 py-2.5 text-sm font-medium text-slate-700 bg-white hover:bg-slate-50 border border-slate-300 rounded-lg transition-colors cursor-pointer"
        >
          Cancelar
        </button>
        <button
          type="button"
          disabled={saving}
          onClick={() => handleSubmit(false)}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-medium text-slate-800 bg-white hover:bg-slate-50 border border-slate-300 rounded-lg transition-colors cursor-pointer disabled:opacity-60"
        >
          <Save className="w-4 h-4" />
          {saving ? 'Guardando...' : 'Guardar ficha'}
        </button>
        <button
          type="button"
          disabled={saving}
          onClick={() => handleSubmit(true)}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded-lg transition-colors cursor-pointer disabled:opacity-60"
        >
          <Printer className="w-4 h-4" />
          {saving ? 'Guardando...' : 'Guardar e imprimir ficha'}
        </button>
      </div>
    </div>
  );
}
