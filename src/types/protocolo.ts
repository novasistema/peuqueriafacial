export const MOTIVOS_CONSULTA = [
  'Hidratación',
  'Rejuvenecimiento',
  'Manchas',
  'Flacidez',
  'Acné',
  'Sensibilidad',
  'Otro',
] as const;

export type MotivoConsulta = (typeof MOTIVOS_CONSULTA)[number];

export const ANTECEDENTES_OPCIONES = [
  'Alergias',
  'Medicación',
  'Embarazo/lactancia',
  'Tratamientos estéticos previos',
  'Enfermedades de piel',
] as const;

export type AntecedenteOpcion = (typeof ANTECEDENTES_OPCIONES)[number];

export const TIPOS_PIEL = ['Normal', 'Seca', 'Grasa', 'Mixta', 'Sensible'] as const;
export type TipoPiel = (typeof TIPOS_PIEL)[number];

export const FOTOTIPOS = ['I', 'II', 'III', 'IV', 'V', 'VI'] as const;
export type Fototipo = (typeof FOTOTIPOS)[number];

export const ESCALA_GLOW_OPCIONES = [
  { code: 'G0', label: 'Excelente luminosidad', severity: 'Óptimo', colorClass: 'text-teal-700 bg-teal-50 border-teal-200' },
  { code: 'G1', label: 'Buena luminosidad', severity: 'Favorable', colorClass: 'text-emerald-700 bg-emerald-50 border-emerald-200' },
  { code: 'G2', label: 'Piel apagada leve', severity: 'Leve', colorClass: 'text-amber-700 bg-amber-50 border-amber-200' },
  { code: 'G3', label: 'Piel opaca y deshidratada', severity: 'Moderado', colorClass: 'text-orange-700 bg-orange-50 border-orange-200' },
  { code: 'G4', label: 'Piel muy apagada y envejecida', severity: 'Avanzado', colorClass: 'text-rose-700 bg-rose-50 border-rose-200' },
] as const;
export type EscalaGlow = (typeof ESCALA_GLOW_OPCIONES)[number]['code'];

export const ESCALA_RUBI_OPCIONES = [
  { code: 'R0', label: 'Piel saludable', severity: 'Óptimo', colorClass: 'text-teal-700 bg-teal-50 border-teal-200' },
  { code: 'R1', label: 'Alteraciones leves', severity: 'Leve', colorClass: 'text-emerald-700 bg-emerald-50 border-emerald-200' },
  { code: 'R2', label: 'Alteraciones moderadas', severity: 'Moderado', colorClass: 'text-amber-700 bg-amber-50 border-amber-200' },
  { code: 'R3', label: 'Daño avanzado', severity: 'Avanzado', colorClass: 'text-orange-700 bg-orange-50 border-orange-200' },
  { code: 'R4', label: 'Daño severo', severity: 'Severo', colorClass: 'text-rose-700 bg-rose-50 border-rose-200' },
] as const;
export type EscalaRubi = (typeof ESCALA_RUBI_OPCIONES)[number]['code'];

export const ESCALA_MERZ_OPCIONES = [
  { code: '0', label: 'Sin signos visibles', severity: 'Grado 0', colorClass: 'text-teal-700 bg-teal-50 border-teal-200' },
  { code: '1', label: 'Cambios leves', severity: 'Grado 1', colorClass: 'text-emerald-700 bg-emerald-50 border-emerald-200' },
  { code: '2', label: 'Cambios moderados', severity: 'Grado 2', colorClass: 'text-amber-700 bg-amber-50 border-amber-200' },
  { code: '3', label: 'Cambios avanzados', severity: 'Grado 3', colorClass: 'text-orange-700 bg-orange-50 border-orange-200' },
  { code: '4', label: 'Cambios severos', severity: 'Grado 4', colorClass: 'text-rose-700 bg-rose-50 border-rose-200' },
] as const;
export type EscalaMerz = (typeof ESCALA_MERZ_OPCIONES)[number]['code'];

export const ARRUGAS_OPCIONES = ['Sin signos', 'Finas', 'Moderadas', 'Profundas'] as const;
export type ArrugasNivel = (typeof ARRUGAS_OPCIONES)[number];

export const MANCHAS_OPCIONES = ['No', 'Leves', 'Moderadas', 'Marcadas'] as const;
export type ManchasNivel = (typeof MANCHAS_OPCIONES)[number];

export const FLACIDEZ_OPCIONES = ['No', 'Leve', 'Moderada', 'Avanzada'] as const;
export type FlacidezNivel = (typeof FLACIDEZ_OPCIONES)[number];

export const POROS_OPCIONES = ['Cerrados', 'Medios', 'Dilatados'] as const;
export type PorosNivel = (typeof POROS_OPCIONES)[number];

export const SENSIBILIDAD_OPCIONES = ['Baja', 'Media', 'Alta'] as const;
export type SensibilidadNivel = (typeof SENSIBILIDAD_OPCIONES)[number];

export const LAMPARA_WOOD_OPCIONES = [
  'Deshidratación',
  'Seborrea',
  'Pigmentación',
  'Sensibilidad',
  'Alteraciones varias',
] as const;
export type LamparaWoodHallazgo = (typeof LAMPARA_WOOD_OPCIONES)[number];

export const TRATAMIENTOS_BASE = [
  'Higiene profunda',
  'Hidratación',
  'Peeling',
  'Radiofrecuencia',
  'Dermapen',
  'Alta frecuencia',
  'Espátula ultrasónica',
  'Meso roller',
] as const;

export const APARATOLOGIA_OPCIONES = [
  'Aparatología',
  'Plasma Pen',
  'Mini HIFU',
  'Electroporador',
  'Punta de diamante',
] as const;

export const TRATAMIENTOS_OPCIONES = [
  ...TRATAMIENTOS_BASE,
  ...APARATOLOGIA_OPCIONES,
] as const;
export type TratamientoOpcion = (typeof TRATAMIENTOS_OPCIONES)[number];

export const FOTOTIPO_DETALLE: Record<
  Fototipo,
  { nombre: string; piel: string; reaccionSolar: string; swatchHex: string }
> = {
  I: {
    nombre: 'Fototipo I',
    piel: 'Muy pálida / pecosa',
    reaccionSolar: 'Siempre se quema, nunca se broncea',
    swatchHex: '#F9E4D4',
  },
  II: {
    nombre: 'Fototipo II',
    piel: 'Clara',
    reaccionSolar: 'Se quema con facilidad, broncea mínimamente',
    swatchHex: '#F2D0B6',
  },
  III: {
    nombre: 'Fototipo III',
    piel: 'Intermedia / oliva clara',
    reaccionSolar: 'Quema moderadamente, broncea gradualmente',
    swatchHex: '#DFB18D',
  },
  IV: {
    nombre: 'Fototipo IV',
    piel: 'Morena clara / oliva',
    reaccionSolar: 'Se quema mínimamente, broncea bien',
    swatchHex: '#BA8560',
  },
  V: {
    nombre: 'Fototipo V',
    piel: 'Morena oscura',
    reaccionSolar: 'Rara vez se quema, broncea intensamente',
    swatchHex: '#8C593B',
  },
  VI: {
    nombre: 'Fototipo VI',
    piel: 'Muy oscura / negra',
    reaccionSolar: 'No se quema, pigmentación profunda',
    swatchHex: '#513121',
  },
};

export const WOOD_FLUORESCENCE_GUIDE = [
  { hallazgo: 'Deshidratación', color: 'Violeta tenue o púrpura oscuro', nota: 'Zonas con déficit hídrico epidérmico y capa córnea delgada.' },
  { hallazgo: 'Seborrea', color: 'Naranja / coral fluorescente', nota: 'Presencia de porfirinas bacterianas (Cutibacterium acnes) o exceso lipídico.' },
  { hallazgo: 'Pigmentación', color: 'Marrón oscuro definido', nota: 'Melasma epidérmico o léntigos solares con contraste marcado.' },
  { hallazgo: 'Sensibilidad', color: 'Rosado pálido o eritema difuso', nota: 'Reactividad vascular superficial y barrera cutánea comprometida.' },
  { hallazgo: 'Alteraciones varias', color: 'Blanco brillante / amarillento', nota: 'Hiperqueratosis, células muertas acumuladas o miliums.' },
];

// Blueprint validation constants (synchronized verbatim with firebase-blueprint.json & firestore.rules)
export const FIELD_LIMITS = {
  idPattern: /^[a-zA-Z0-9_-]+$/,
  idMax: 128,
  nombreMax: 120,
  telefonoMax: 40,
  fechaMax: 20,
  notasGeneralesMax: 1000,
  motivoOtroMax: 200,
  observacionesMax: 2000,
  resultadoMax: 120,
  objetivoMax: 1000,
  activosMax: 1000,
  sesionesMax: 60,
  cuidadosMax: 2000,
  firmaSvgMax: 25000,
} as const;

export interface ClientRecord {
  id: string;
  ownerId: string;
  nombreApellido: string;
  edad: number;
  telefono: string;
  ultimaSesion: string;
  notasGenerales: string;
  createdAtMs: number;
  updatedAtMs: number;
}

export interface ClientFormInput {
  nombreApellido: string;
  edad: number;
  telefono: string;
  ultimaSesion: string;
  notasGenerales: string;
}

export type DiagnosticEstado = 'activa' | 'archivada';

export interface DiagnosticRecord {
  id: string;
  ownerId: string;
  clientId: string;
  clientNombre: string;
  clientEdad: number;
  clientTelefono: string;
  fecha: string;
  fechaUltimaSesion: string;
  motivosConsulta: MotivoConsulta[];
  motivoOtro: string;
  antecedentes: AntecedenteOpcion[];
  observacionesAnamnesis: string;
  tipoPiel: TipoPiel;
  fototipo: Fototipo;
  escalaGlow: EscalaGlow;
  escalaGlowResultado: string;
  escalaRubi: EscalaRubi;
  escalaRubiResultado: string;
  escalaMerz: EscalaMerz;
  escalaMerzResultado: string;
  arrugas: ArrugasNivel;
  manchas: ManchasNivel;
  flacidez: FlacidezNivel;
  poros: PorosNivel;
  sensibilidad: SensibilidadNivel;
  lamparaWood: LamparaWoodHallazgo[];
  observacionesWood: string;
  objetivo: string;
  tratamientos: TratamientoOpcion[];
  activosUtilizados: string;
  cantidadSesiones: string;
  cuidadosDomiciliarios: string;
  firmaProfesionalNombre: string;
  firmaProfesionalSvg: string;
  firmaClientaNombre: string;
  firmaClientaSvg: string;
  estado: DiagnosticEstado;
  createdAtMs: number;
  updatedAtMs: number;
}

export type DiagnosticFormInput = Omit<
  DiagnosticRecord,
  'id' | 'ownerId' | 'estado' | 'createdAtMs' | 'updatedAtMs'
>;
