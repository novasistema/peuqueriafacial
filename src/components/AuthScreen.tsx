import { useState } from 'react';
import { ArrowRight, Check, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export function AuthScreen() {
  const { signInWithGoogle, signingIn, authError } = useAuth();
  const [imageFailed, setImageFailed] = useState(false);

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center py-8 px-4 sm:px-8">
      <div className="max-w-5xl w-full mx-auto bg-white border border-slate-200 rounded-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
        <div className="lg:col-span-7 p-8 sm:p-12 flex flex-col justify-between gap-8">
          <div className="space-y-6">
            <div className="text-sm font-semibold tracking-tight text-teal-800">
              Protocolo GO · Centro Estético
            </div>

            <div className="space-y-4">
              <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 leading-tight">
                Organiza cada ficha de diagnóstico facial en un solo lugar
              </h1>
              <p className="text-base text-slate-600 leading-relaxed max-w-xl">
                Centraliza el historial de tus clientas, anamnesis, evaluación con lámpara de Wood,
                escalas Glow, Rubí y Merz, protocolos recomendados y firmas digitales.
              </p>
            </div>

            <ul className="space-y-3 pt-2 text-sm text-slate-700">
              <li className="flex items-start gap-3">
                <Check className="w-4 h-4 text-teal-700 shrink-0 mt-0.5" />
                <span>Historial completo por clienta con evolución entre sesiones</span>
              </li>
              <li className="flex items-start gap-3">
                <Check className="w-4 h-4 text-teal-700 shrink-0 mt-0.5" />
                <span>Escalas clínicas Glow, Rubí, Merz y fototipo Fitzpatrick integradas</span>
              </li>
              <li className="flex items-start gap-3">
                <Check className="w-4 h-4 text-teal-700 shrink-0 mt-0.5" />
                <span>Firma digital en pantalla y ficha lista para imprimir o guardar en PDF</span>
              </li>
            </ul>
          </div>

          <div className="space-y-4 pt-4 border-t border-slate-200">
            {authError && (
              <div className="p-3 bg-rose-50 border border-rose-200 rounded-lg text-sm text-rose-800">
                {authError}
              </div>
            )}

            <div className="flex flex-col sm:flex-row sm:items-center gap-4">
              <button
                type="button"
                onClick={signInWithGoogle}
                disabled={signingIn}
                className="inline-flex items-center justify-center gap-3 px-6 py-3 text-sm font-semibold text-white bg-teal-700 hover:bg-teal-800 disabled:opacity-60 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <span>{signingIn ? 'Conectando...' : 'Iniciar sesión con Google'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <div className="flex items-center gap-2 text-xs text-slate-500">
                <ShieldCheck className="w-4 h-4 text-slate-400 shrink-0" />
                <span>Acceso privado y exclusivo para tu centro estético</span>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 relative min-h-[260px] lg:min-h-full bg-slate-100 border-t lg:border-t-0 lg:border-l border-slate-200">
          {!imageFailed ? (
            <img
              src="/src/assets/images/clinic_facial_consultation_1796852871315.jpg"
              alt="Cabina de estética facial con luz natural y productos dermatológicos"
              referrerPolicy="no-referrer"
              onError={() => setImageFailed(true)}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center bg-gradient-to-br from-slate-100 to-teal-50">
              <p className="font-display text-lg font-semibold text-slate-800">
                Protocolo GO
              </p>
              <p className="text-sm text-slate-500 mt-1">
                Diagnóstico Facial & Seguimiento Clínico
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
