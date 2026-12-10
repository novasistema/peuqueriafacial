import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  db,
  formatFirestoreErrorMessage,
  handleFirestoreError,
  notifyConnectionIssue,
  OperationType,
} from '../firebase';
import {
  ANTECEDENTES_OPCIONES,
  ClientFormInput,
  ClientRecord,
  DiagnosticFormInput,
  DiagnosticRecord,
  FIELD_LIMITS,
  LAMPARA_WOOD_OPCIONES,
  MOTIVOS_CONSULTA,
  TRATAMIENTOS_OPCIONES,
} from '../types/protocolo';

function generateSafeId(prefix: string): string {
  const randomPart =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID().replace(/[^a-zA-Z0-9_-]/g, '')
      : `${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
  return `${prefix}_${randomPart}`.slice(0, FIELD_LIMITS.idMax);
}

// Firestore solo resuelve setDoc/updateDoc cuando el servidor confirma. Sin conexión
// la promesa no termina nunca y el botón queda en "Guardando..." para siempre.
// Esperamos un tiempo razonable; si no hay respuesta, el cambio ya quedó guardado en el
// dispositivo (caché persistente) y se sincroniza solo cuando vuelve internet.
const WRITE_TIMEOUT_MS = 12000;
const PENDING_SYNC_MESSAGE =
  'Sin conexión con el servidor: los últimos cambios quedaron guardados en este dispositivo y se enviarán automáticamente cuando vuelva internet. No cierres la sesión ni los vuelvas a cargar.';

async function commitWrite(write: Promise<void>, operation: OperationType, path: string): Promise<void> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<'pending'>((resolve) => {
    timer = setTimeout(() => resolve('pending'), WRITE_TIMEOUT_MS);
  });

  try {
    const outcome = await Promise.race([write.then(() => 'synced' as const), timeout]);
    if (outcome === 'pending') {
      notifyConnectionIssue(PENDING_SYNC_MESSAGE);
      write.then(
        () => notifyConnectionIssue(null),
        (err) => {
          console.error('Firestore rechazó un cambio pendiente:', path, err);
          notifyConnectionIssue(
            `Un cambio guardado sin conexión fue rechazado por el servidor y no se guardó (${path}): ${formatFirestoreErrorMessage(err)}`
          );
        }
      );
    }
  } catch (error) {
    handleFirestoreError(error, operation, path);
  } finally {
    if (timer) clearTimeout(timer);
  }
}

function fitSignatureSvg(svg: string | undefined | null, max: number): string {
  const value = svg ?? '';
  if (value.length <= max) return value;
  // Nunca cortar el texto del SVG a la mitad (queda una firma rota): se descartan trazos
  // completos del final hasta que entre en el límite permitido por las reglas.
  const paths = [...value.matchAll(/<path [^>]*\/>/g)].map((m) => m[0]);
  const open = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 110">';
  while (paths.length > 0) {
    const candidate = `${open}${paths.join('')}</svg>`;
    if (candidate.length <= max) return candidate;
    paths.pop();
  }
  return '';
}

function clampString(value: string | undefined | null, max: number): string {
  return (value ?? '').trim().slice(0, max);
}

function clampAge(value: number): number {
  const num = Math.round(Number(value));
  if (!Number.isFinite(num) || num < 1) return 18;
  if (num > 120) return 120;
  return num;
}

function toMillis(ts: unknown): number {
  if (ts instanceof Timestamp) {
    return ts.toMillis();
  }
  if (ts && typeof ts === 'object' && 'toMillis' in ts && typeof (ts as Timestamp).toMillis === 'function') {
    return (ts as Timestamp).toMillis();
  }
  return Date.now();
}

export function subscribeClients(
  uid: string,
  onData: (clients: ClientRecord[]) => void,
  onError: (err: Error) => void
): () => void {
  const path = 'clients';
  const q = query(collection(db, path), where('ownerId', '==', uid));

  return onSnapshot(
    q,
    (snapshot) => {
      const items: ClientRecord[] = snapshot.docs.map((docSnap) => {
        const d = docSnap.data();
        return {
          id: docSnap.id,
          ownerId: String(d.ownerId ?? ''),
          nombreApellido: String(d.nombreApellido ?? ''),
          edad: Number(d.edad ?? 0),
          telefono: String(d.telefono ?? ''),
          ultimaSesion: String(d.ultimaSesion ?? ''),
          notasGenerales: String(d.notasGenerales ?? ''),
          createdAtMs: toMillis(d.createdAt),
          updatedAtMs: toMillis(d.updatedAt),
        };
      });
      items.sort((a, b) => a.nombreApellido.localeCompare(b.nombreApellido, 'es'));
      onData(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    }
  );
}

export function subscribeDiagnostics(
  uid: string,
  onData: (diagnostics: DiagnosticRecord[]) => void,
  onError: (err: Error) => void
): () => void {
  const path = 'diagnostics';
  const q = query(collection(db, path), where('ownerId', '==', uid));

  return onSnapshot(
    q,
    (snapshot) => {
      const items: DiagnosticRecord[] = snapshot.docs.map((docSnap) => {
        const d = docSnap.data();
        return {
          id: docSnap.id,
          ownerId: String(d.ownerId ?? ''),
          clientId: String(d.clientId ?? ''),
          clientNombre: String(d.clientNombre ?? ''),
          clientEdad: Number(d.clientEdad ?? 0),
          clientTelefono: String(d.clientTelefono ?? ''),
          fecha: String(d.fecha ?? ''),
          fechaUltimaSesion: String(d.fechaUltimaSesion ?? ''),
          motivosConsulta: Array.isArray(d.motivosConsulta) ? d.motivosConsulta : [],
          motivoOtro: String(d.motivoOtro ?? ''),
          antecedentes: Array.isArray(d.antecedentes) ? d.antecedentes : [],
          observacionesAnamnesis: String(d.observacionesAnamnesis ?? ''),
          tipoPiel: d.tipoPiel ?? 'Normal',
          fototipo: d.fototipo ?? 'III',
          escalaGlow: d.escalaGlow ?? 'G1',
          escalaGlowResultado: String(d.escalaGlowResultado ?? ''),
          escalaRubi: d.escalaRubi ?? 'R1',
          escalaRubiResultado: String(d.escalaRubiResultado ?? ''),
          escalaMerz: d.escalaMerz ?? '1',
          escalaMerzResultado: String(d.escalaMerzResultado ?? ''),
          arrugas: d.arrugas ?? 'Sin signos',
          manchas: d.manchas ?? 'No',
          flacidez: d.flacidez ?? 'No',
          poros: d.poros ?? 'Medios',
          sensibilidad: d.sensibilidad ?? 'Baja',
          lamparaWood: Array.isArray(d.lamparaWood) ? d.lamparaWood : [],
          observacionesWood: String(d.observacionesWood ?? ''),
          objetivo: String(d.objetivo ?? ''),
          tratamientos: Array.isArray(d.tratamientos) ? d.tratamientos : [],
          activosUtilizados: String(d.activosUtilizados ?? ''),
          cantidadSesiones: String(d.cantidadSesiones ?? ''),
          cuidadosDomiciliarios: String(d.cuidadosDomiciliarios ?? ''),
          firmaProfesionalNombre: String(d.firmaProfesionalNombre ?? ''),
          firmaProfesionalSvg: String(d.firmaProfesionalSvg ?? ''),
          firmaClientaNombre: String(d.firmaClientaNombre ?? ''),
          firmaClientaSvg: String(d.firmaClientaSvg ?? ''),
          estado: d.estado === 'archivada' ? 'archivada' : 'activa',
          createdAtMs: toMillis(d.createdAt),
          updatedAtMs: toMillis(d.updatedAt),
        };
      });
      items.sort((a, b) => {
        if (b.fecha !== a.fecha) return b.fecha.localeCompare(a.fecha);
        return b.createdAtMs - a.createdAtMs;
      });
      onData(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        onError(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    }
  );
}

export async function createClient(uid: string, input: ClientFormInput): Promise<string> {
  const clientId = generateSafeId('cli');
  const path = `clients/${clientId}`;
  const nombre = clampString(input.nombreApellido, FIELD_LIMITS.nombreMax);
  if (!nombre) {
    throw new Error('El nombre y apellido de la clienta es obligatorio.');
  }

  await commitWrite(
    setDoc(doc(db, 'clients', clientId), {
      ownerId: uid,
      nombreApellido: nombre,
      edad: clampAge(input.edad),
      telefono: clampString(input.telefono, FIELD_LIMITS.telefonoMax),
      ultimaSesion: clampString(input.ultimaSesion, FIELD_LIMITS.fechaMax),
      notasGenerales: clampString(input.notasGenerales, FIELD_LIMITS.notasGeneralesMax),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    }),
    OperationType.CREATE,
    path
  );
  return clientId;
}

export async function updateClient(clientId: string, input: ClientFormInput): Promise<void> {
  const path = `clients/${clientId}`;
  const nombre = clampString(input.nombreApellido, FIELD_LIMITS.nombreMax);
  if (!nombre) {
    throw new Error('El nombre y apellido de la clienta es obligatorio.');
  }

  await commitWrite(
    updateDoc(doc(db, 'clients', clientId), {
      nombreApellido: nombre,
      edad: clampAge(input.edad),
      telefono: clampString(input.telefono, FIELD_LIMITS.telefonoMax),
      ultimaSesion: clampString(input.ultimaSesion, FIELD_LIMITS.fechaMax),
      notasGenerales: clampString(input.notasGenerales, FIELD_LIMITS.notasGeneralesMax),
      updatedAt: serverTimestamp(),
    }),
    OperationType.UPDATE,
    path
  );
}

export async function deleteClientWithDiagnostics(
  clientId: string,
  relatedDiagnosticIds: string[]
): Promise<void> {
  const path = `clients/${clientId}`;
  const batch = writeBatch(db);
  for (const diagId of relatedDiagnosticIds) {
    batch.delete(doc(db, 'diagnostics', diagId));
  }
  batch.delete(doc(db, 'clients', clientId));
  await commitWrite(batch.commit(), OperationType.DELETE, path);
}

function sanitizeDiagnosticPayload(input: DiagnosticFormInput) {
  const motivos = input.motivosConsulta.filter((m) => MOTIVOS_CONSULTA.includes(m)).slice(0, 7);
  const antecedentes = input.antecedentes.filter((a) => ANTECEDENTES_OPCIONES.includes(a)).slice(0, 5);
  const wood = input.lamparaWood.filter((w) => LAMPARA_WOOD_OPCIONES.includes(w)).slice(0, 5);
  const tratamientos = input.tratamientos.filter((t) => TRATAMIENTOS_OPCIONES.includes(t)).slice(0, 13);

  return {
    clientNombre: clampString(input.clientNombre, FIELD_LIMITS.nombreMax) || 'Clienta',
    clientEdad: clampAge(input.clientEdad),
    clientTelefono: clampString(input.clientTelefono, FIELD_LIMITS.telefonoMax),
    fecha: clampString(input.fecha, FIELD_LIMITS.fechaMax) || new Date().toISOString().slice(0, 10),
    fechaUltimaSesion: clampString(input.fechaUltimaSesion, FIELD_LIMITS.fechaMax),
    motivosConsulta: motivos,
    motivoOtro: clampString(input.motivoOtro, FIELD_LIMITS.motivoOtroMax),
    antecedentes,
    observacionesAnamnesis: clampString(input.observacionesAnamnesis, FIELD_LIMITS.observacionesMax),
    tipoPiel: input.tipoPiel,
    fototipo: input.fototipo,
    escalaGlow: input.escalaGlow,
    escalaGlowResultado: clampString(input.escalaGlowResultado, FIELD_LIMITS.resultadoMax),
    escalaRubi: input.escalaRubi,
    escalaRubiResultado: clampString(input.escalaRubiResultado, FIELD_LIMITS.resultadoMax),
    escalaMerz: input.escalaMerz,
    escalaMerzResultado: clampString(input.escalaMerzResultado, FIELD_LIMITS.resultadoMax),
    arrugas: input.arrugas,
    manchas: input.manchas,
    flacidez: input.flacidez,
    poros: input.poros,
    sensibilidad: input.sensibilidad,
    lamparaWood: wood,
    observacionesWood: clampString(input.observacionesWood, FIELD_LIMITS.observacionesMax),
    objetivo: clampString(input.objetivo, FIELD_LIMITS.objetivoMax),
    tratamientos,
    activosUtilizados: clampString(input.activosUtilizados, FIELD_LIMITS.activosMax),
    cantidadSesiones: clampString(input.cantidadSesiones, FIELD_LIMITS.sesionesMax),
    cuidadosDomiciliarios: clampString(input.cuidadosDomiciliarios, FIELD_LIMITS.cuidadosMax),
    firmaProfesionalNombre: clampString(input.firmaProfesionalNombre, FIELD_LIMITS.nombreMax),
    firmaProfesionalSvg: fitSignatureSvg(input.firmaProfesionalSvg, FIELD_LIMITS.firmaSvgMax),
    firmaClientaNombre: clampString(input.firmaClientaNombre, FIELD_LIMITS.nombreMax),
    firmaClientaSvg: fitSignatureSvg(input.firmaClientaSvg, FIELD_LIMITS.firmaSvgMax),
  };
}

export async function createDiagnostic(
  uid: string,
  input: DiagnosticFormInput,
  currentClientUltimaSesion: string
): Promise<string> {
  const diagnosticId = generateSafeId('diag');
  const path = `diagnostics/${diagnosticId}`;
  const sanitized = sanitizeDiagnosticPayload(input);

  await commitWrite(
    setDoc(doc(db, 'diagnostics', diagnosticId), {
      ownerId: uid,
      clientId: input.clientId,
      ...sanitized,
      estado: 'activa',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    }),
    OperationType.CREATE,
    path
  );

  // La ficha ya quedó guardada. Actualizar la "última sesión" de la clienta es secundario:
  // si falla no hay que mostrar error, porque la profesional volvería a guardar y se
  // duplicaría la ficha.
  if (!currentClientUltimaSesion || sanitized.fecha >= currentClientUltimaSesion) {
    try {
      await commitWrite(
        updateDoc(doc(db, 'clients', input.clientId), {
          ultimaSesion: sanitized.fecha,
          updatedAt: serverTimestamp(),
        }),
        OperationType.UPDATE,
        `clients/${input.clientId}`
      );
    } catch (error) {
      console.warn('No se pudo actualizar la última sesión de la clienta.', error);
    }
  }

  return diagnosticId;
}

export async function updateDiagnostic(
  diagnosticId: string,
  input: DiagnosticFormInput
): Promise<void> {
  const path = `diagnostics/${diagnosticId}`;
  const sanitized = sanitizeDiagnosticPayload(input);

  await commitWrite(
    updateDoc(doc(db, 'diagnostics', diagnosticId), {
      ...sanitized,
      updatedAt: serverTimestamp(),
    }),
    OperationType.UPDATE,
    path
  );
}

export async function archiveDiagnostic(diagnosticId: string): Promise<void> {
  const path = `diagnostics/${diagnosticId}`;
  await commitWrite(
    updateDoc(doc(db, 'diagnostics', diagnosticId), {
      estado: 'archivada',
      updatedAt: serverTimestamp(),
    }),
    OperationType.UPDATE,
    path
  );
}

export async function deleteDiagnostic(diagnosticId: string): Promise<void> {
  const path = `diagnostics/${diagnosticId}`;
  await commitWrite(deleteDoc(doc(db, 'diagnostics', diagnosticId)), OperationType.DELETE, path);
}

export async function seedSampleClinicData(uid: string, professionalName: string): Promise<void> {
  const today = new Date().toISOString().slice(0, 10);
  const lastMonthDate = new Date(Date.now() - 28 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
  const twoWeeksDate = new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);

  const client1Id = generateSafeId('cli_demo1');
  const client2Id = generateSafeId('cli_demo2');
  const client3Id = generateSafeId('cli_demo3');

  {
    const batch = writeBatch(db);

    batch.set(doc(db, 'clients', client1Id), {
      ownerId: uid,
      nombreApellido: 'Valentina Morales',
      edad: 34,
      telefono: '+54 9 11 4521-8890',
      ultimaSesion: today,
      notasGenerales: 'Prefiere horarios de mañana. Piel reactiva al ácido glicólico en altas concentraciones.',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    batch.set(doc(db, 'clients', client2Id), {
      ownerId: uid,
      nombreApellido: 'Camila Benítez',
      edad: 42,
      telefono: '+54 9 11 6204-3112',
      ultimaSesion: twoWeeksDate,
      notasGenerales: 'Plan trimestral de rejuvenecimiento y firmeza facial.',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    batch.set(doc(db, 'clients', client3Id), {
      ownerId: uid,
      nombreApellido: 'Lucía Fernández',
      edad: 27,
      telefono: '+54 9 11 5893-1044',
      ultimaSesion: lastMonthDate,
      notasGenerales: 'Control de seborrea en zona T y marcas post-acné en mejillas.',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    await commitWrite(batch.commit(), OperationType.WRITE, 'clients/seed');

    const diagBatch = writeBatch(db);
    const diag1Id = generateSafeId('diag_demo1');
    const diag2Id = generateSafeId('diag_demo2');
    const diag3Id = generateSafeId('diag_demo3');

    diagBatch.set(doc(db, 'diagnostics', diag1Id), {
      ownerId: uid,
      clientId: client1Id,
      clientNombre: 'Valentina Morales',
      clientEdad: 34,
      clientTelefono: '+54 9 11 4521-8890',
      fecha: today,
      fechaUltimaSesion: lastMonthDate,
      motivosConsulta: ['Hidratación', 'Sensibilidad'],
      motivoOtro: '',
      antecedentes: ['Tratamientos estéticos previos'],
      observacionesAnamnesis: 'Refiere tirantez luego de la limpieza habitual y leve enrojecimiento en pómulos.',
      tipoPiel: 'Sensible',
      fototipo: 'II',
      escalaGlow: 'G2',
      escalaGlowResultado: 'G2 – Piel apagada leve por déficit hídrico',
      escalaRubi: 'R1',
      escalaRubiResultado: 'R1 – Alteraciones leves de barrera',
      escalaMerz: '1',
      escalaMerzResultado: '1 – Líneas finas de expresión perioculares',
      arrugas: 'Finas',
      manchas: 'Leves',
      flacidez: 'No',
      poros: 'Cerrados',
      sensibilidad: 'Alta',
      lamparaWood: ['Deshidratación', 'Sensibilidad'],
      observacionesWood: 'Fluorescencia violeta tenue en mejillas y frente; sin signos de seborrea.',
      objetivo: 'Restaurar la función barrera, calmar eritema superficial y recuperar hidratación profunda.',
      tratamientos: ['Higiene profunda', 'Hidratación', 'Espátula ultrasónica'],
      activosUtilizados: 'Ácido hialurónico de bajo y alto peso molecular, pantenol 5%, niacinamida 4% y ceramidas.',
      cantidadSesiones: '4 sesiones (cada 15 días)',
      cuidadosDomiciliarios: 'Limpiador syndet sin fragancia, sérum de hialurónico + B5 mañana y noche, protector solar FPS 50+.',
      firmaProfesionalNombre: clampString(professionalName, FIELD_LIMITS.nombreMax) || 'Profesional a cargo',
      firmaProfesionalSvg: '',
      firmaClientaNombre: 'Valentina Morales',
      firmaClientaSvg: '',
      estado: 'activa',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    diagBatch.set(doc(db, 'diagnostics', diag2Id), {
      ownerId: uid,
      clientId: client2Id,
      clientNombre: 'Camila Benítez',
      clientEdad: 42,
      clientTelefono: '+54 9 11 6204-3112',
      fecha: twoWeeksDate,
      fechaUltimaSesion: lastMonthDate,
      motivosConsulta: ['Rejuvenecimiento', 'Flacidez', 'Manchas'],
      motivoOtro: '',
      antecedentes: ['Tratamientos estéticos previos'],
      observacionesAnamnesis: 'Busca mejorar firmeza en óvalo facial y atenuar pigmentación solar en mejillas.',
      tipoPiel: 'Mixta',
      fototipo: 'III',
      escalaGlow: 'G2',
      escalaGlowResultado: 'G2 – Luminosidad media con tono irregular',
      escalaRubi: 'R2',
      escalaRubiResultado: 'R2 – Alteraciones moderadas por fotoenvejecimiento',
      escalaMerz: '2',
      escalaMerzResultado: '2 – Cambios moderados en surco nasogeniano',
      arrugas: 'Moderadas',
      manchas: 'Moderadas',
      flacidez: 'Moderada',
      poros: 'Medios',
      sensibilidad: 'Baja',
      lamparaWood: ['Pigmentación', 'Deshidratación'],
      observacionesWood: 'Manchas marrones bien delimitadas en región malar compatibles con pigmentación epidérmica.',
      objetivo: 'Estimular neocolagénesis, unificar tono cutáneo y mejorar la tensión del tercio inferior.',
      tratamientos: ['Higiene profunda', 'Peeling', 'Radiofrecuencia', 'Dermapen'],
      activosUtilizados: 'Ácido mandélico 20%, vitamina C estabilizada 15%, silicio orgánico y péptidos biomiméticos.',
      cantidadSesiones: '6 sesiones (alternando RF y Dermapen)',
      cuidadosDomiciliarios: 'Vitamina C antioxidante AM, crema renovadora nocturna con retinol 0.3% días alternos, FPS 50+ reaplicado.',
      firmaProfesionalNombre: clampString(professionalName, FIELD_LIMITS.nombreMax) || 'Profesional a cargo',
      firmaProfesionalSvg: '',
      firmaClientaNombre: 'Camila Benítez',
      firmaClientaSvg: '',
      estado: 'activa',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    diagBatch.set(doc(db, 'diagnostics', diag3Id), {
      ownerId: uid,
      clientId: client3Id,
      clientNombre: 'Lucía Fernández',
      clientEdad: 27,
      clientTelefono: '+54 9 11 5893-1044',
      fecha: lastMonthDate,
      fechaUltimaSesion: '',
      motivosConsulta: ['Acné', 'Manchas'],
      motivoOtro: 'Poros dilatados en zona T',
      antecedentes: ['Medicación'],
      observacionesAnamnesis: 'Usa protector solar oil-free diario. Refiere brotes cíclicos en mentón.',
      tipoPiel: 'Grasa',
      fototipo: 'IV',
      escalaGlow: 'G1',
      escalaGlowResultado: 'G1 – Buena luminosidad con brillo en zona T',
      escalaRubi: 'R1',
      escalaRubiResultado: 'R1 – Lesiones inflamatorias aisladas y comedones',
      escalaMerz: '0',
      escalaMerzResultado: '0 – Sin signos visibles de envejecimiento',
      arrugas: 'Sin signos',
      manchas: 'Leves',
      flacidez: 'No',
      poros: 'Dilatados',
      sensibilidad: 'Media',
      lamparaWood: ['Seborrea', 'Pigmentación'],
      observacionesWood: 'Fluorescencia coral en aletas nasales y mentón indicando hiperproducción sebácea.',
      objetivo: 'Seborregular, desincrustar comedones y prevenir hiperpigmentación post-inflamatoria.',
      tratamientos: ['Higiene profunda', 'Peeling', 'Alta frecuencia', 'Espátula ultrasónica'],
      activosUtilizados: 'Ácido salicílico 2%, ácido azelaico 10%, zinc PCA y té verde.',
      cantidadSesiones: '4 sesiones (cada 21 días)',
      cuidadosDomiciliarios: 'Gel limpiador con ácido salicílico suave, hidratante oil-free con niacinamida, FPS 50 toque seco.',
      firmaProfesionalNombre: clampString(professionalName, FIELD_LIMITS.nombreMax) || 'Profesional a cargo',
      firmaProfesionalSvg: '',
      firmaClientaNombre: 'Lucía Fernández',
      firmaClientaSvg: '',
      estado: 'activa',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    await commitWrite(diagBatch.commit(), OperationType.WRITE, 'diagnostics/seed');
  }
}
