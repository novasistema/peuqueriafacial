import {
  ESCALA_GLOW_OPCIONES,
  ESCALA_MERZ_OPCIONES,
  ESCALA_RUBI_OPCIONES,
  FOTOTIPO_DETALLE,
  FOTOTIPOS,
  WOOD_FLUORESCENCE_GUIDE,
} from '../types/protocolo';

export function ScalesGuideView() {
  return (
    <div className="space-y-8">
      <div className="border-b border-slate-200 pb-5">
        <h1 className="text-2xl font-bold text-slate-900">
          Guía Clínica de Escalas y Lámpara de Wood
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Referencia rápida para estandarizar criterios de evaluación facial durante la consulta Protocolo GO.
        </p>
      </div>

      <section className="space-y-4">
        <h2 className="text-lg font-semibold text-slate-900">
          Fototipo Cutáneo (Escala de Fitzpatrick)
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {FOTOTIPOS.map((f) => {
            const info = FOTOTIPO_DETALLE[f];
            return (
              <div
                key={f}
                className="bg-white border border-slate-200 rounded-xl p-4 flex items-start gap-3.5"
              >
                <div
                  className="w-9 h-9 rounded-lg border border-slate-300 shrink-0 mt-0.5"
                  style={{ backgroundColor: info.swatchHex }}
                  aria-hidden="true"
                />
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-slate-900 font-mono-tabular">
                    {info.nombre} · {info.piel}
                  </div>
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                    {info.reaccionSolar}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
          <div className="border-b border-slate-200 pb-3">
            <h3 className="text-base font-semibold text-slate-900">Escala Glow · Luminosidad</h3>
            <p className="text-xs text-slate-500 mt-0.5">Grado de uniformidad óptica e hidratación superficial</p>
          </div>
          <div className="divide-y divide-slate-100">
            {ESCALA_GLOW_OPCIONES.map((item) => (
              <div key={item.code} className="py-2.5 flex items-baseline justify-between gap-3">
                <div className="text-sm text-slate-800">
                  <span className="font-mono-tabular font-semibold text-slate-900 mr-2">
                    {item.code}
                  </span>
                  {item.label}
                </div>
                <span className="text-xs text-slate-500 shrink-0">{item.severity}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
          <div className="border-b border-slate-200 pb-3">
            <h3 className="text-base font-semibold text-slate-900">Escala Rubí · Calidad cutánea</h3>
            <p className="text-xs text-slate-500 mt-0.5">Integridad de barrera, textura y alteraciones</p>
          </div>
          <div className="divide-y divide-slate-100">
            {ESCALA_RUBI_OPCIONES.map((item) => (
              <div key={item.code} className="py-2.5 flex items-baseline justify-between gap-3">
                <div className="text-sm text-slate-800">
                  <span className="font-mono-tabular font-semibold text-slate-900 mr-2">
                    {item.code}
                  </span>
                  {item.label}
                </div>
                <span className="text-xs text-slate-500 shrink-0">{item.severity}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
          <div className="border-b border-slate-200 pb-3">
            <h3 className="text-base font-semibold text-slate-900">Escala Merz · Envejecimiento</h3>
            <p className="text-xs text-slate-500 mt-0.5">Evaluación de arrugas, surcos y pérdida de volumen</p>
          </div>
          <div className="divide-y divide-slate-100">
            {ESCALA_MERZ_OPCIONES.map((item) => (
              <div key={item.code} className="py-2.5 flex items-baseline justify-between gap-3">
                <div className="text-sm text-slate-800">
                  <span className="font-mono-tabular font-semibold text-slate-900 mr-2">
                    {item.code}
                  </span>
                  {item.label}
                </div>
                <span className="text-xs text-slate-500 shrink-0">{item.severity}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200">
          <h2 className="text-base font-semibold text-slate-900">
            Interpretación con Lámpara de Wood
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Patrones de fluorescencia bajo luz ultravioleta de onda larga (365 nm)
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                <th className="py-3 px-5">Hallazgo</th>
                <th className="py-3 px-5">Fluorescencia observada</th>
                <th className="py-3 px-5">Criterio clínico</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-sm">
              {WOOD_FLUORESCENCE_GUIDE.map((row) => (
                <tr key={row.hallazgo} className="hover:bg-slate-50/70">
                  <td className="py-3 px-5 font-medium text-slate-900 whitespace-nowrap">
                    {row.hallazgo}
                  </td>
                  <td className="py-3 px-5 text-slate-700">{row.color}</td>
                  <td className="py-3 px-5 text-slate-600">{row.nota}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
