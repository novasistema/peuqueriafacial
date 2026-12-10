import React, { useState } from 'react';
import { X } from 'lucide-react';
import { formatFirestoreErrorMessage } from '../firebase';
import { ClientFormInput, ClientRecord, FIELD_LIMITS } from '../types/protocolo';

interface ClientModalProps {
  initialClient?: ClientRecord | null;
  onClose: () => void;
  onSave: (input: ClientFormInput) => Promise<void>;
}

export function ClientModal({ initialClient, onClose, onSave }: ClientModalProps) {
  const [nombreApellido, setNombreApellido] = useState(initialClient?.nombreApellido ?? '');
  const [edad, setEdad] = useState<string>(initialClient ? String(initialClient.edad) : '30');
  const [telefono, setTelefono] = useState(initialClient?.telefono ?? '');
  const [ultimaSesion, setUltimaSesion] = useState(initialClient?.ultimaSesion ?? '');
  const [notasGenerales, setNotasGenerales] = useState(initialClient?.notasGenerales ?? '');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (!nombreApellido.trim()) {
      setErrorMsg('Ingresa el nombre y apellido de la clienta.');
      return;
    }
    const parsedAge = Number(edad);
    if (!Number.isFinite(parsedAge) || parsedAge < 1 || parsedAge > 120) {
      setErrorMsg('Ingresa una edad válida entre 1 y 120 años.');
      return;
    }

    setSubmitting(true);
    try {
      await onSave({
        nombreApellido: nombreApellido.trim(),
        edad: Math.round(parsedAge),
        telefono: telefono.trim(),
        ultimaSesion,
        notasGenerales: notasGenerales.trim(),
      });
      onClose();
    } catch (err) {
      setErrorMsg(formatFirestoreErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-[2px] flex items-center justify-center p-4">
      <div className="bg-white border border-slate-200 rounded-xl w-full max-w-lg overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
          <h2 className="text-lg font-semibold text-slate-900">
            {initialClient ? 'Editar datos de la clienta' : 'Registrar nueva clienta'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar"
            className="p-2 text-slate-400 hover:text-slate-700 rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {errorMsg && (
            <div className="p-3 text-sm text-rose-800 bg-rose-50 border border-rose-200 rounded-lg">
              {errorMsg}
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              Nombre y apellido *
            </label>
            <input
              type="text"
              required
              maxLength={FIELD_LIMITS.nombreMax}
              value={nombreApellido}
              onChange={(e) => setNombreApellido(e.target.value)}
              placeholder="Ej. María Laura Gómez"
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600 focus:border-teal-600"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                Edad (años) *
              </label>
              <input
                type="number"
                min={1}
                max={120}
                required
                value={edad}
                onChange={(e) => setEdad(e.target.value)}
                className="w-full px-3 py-2 text-sm font-mono-tabular border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600 focus:border-teal-600"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                Teléfono
              </label>
              <input
                type="tel"
                maxLength={FIELD_LIMITS.telefonoMax}
                value={telefono}
                onChange={(e) => setTelefono(e.target.value)}
                placeholder="Ej. +54 9 11 5555-1234"
                className="w-full px-3 py-2 text-sm font-mono-tabular border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600 focus:border-teal-600"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              Fecha de última sesión
            </label>
            <input
              type="date"
              value={ultimaSesion}
              onChange={(e) => setUltimaSesion(e.target.value)}
              className="w-full px-3 py-2 text-sm font-mono-tabular border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600 focus:border-teal-600"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              Notas generales de cabina
            </label>
            <textarea
              rows={3}
              maxLength={FIELD_LIMITS.notasGeneralesMax}
              value={notasGenerales}
              onChange={(e) => setNotasGenerales(e.target.value)}
              placeholder="Preferencias, disponibilidad horaria, sensibilidades conocidas..."
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600 focus:border-teal-600"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 border border-slate-300 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-4 py-2 text-sm font-semibold text-white bg-teal-700 hover:bg-teal-800 disabled:opacity-60 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
            >
              {submitting ? 'Guardando...' : initialClient ? 'Guardar cambios' : 'Registrar clienta'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
