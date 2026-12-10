import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import {
  doc,
  Firestore,
  getDocFromServer,
  getFirestore,
  initializeFirestore,
  persistentLocalCache,
  persistentMultipleTabManager,
} from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';

const app = initializeApp(firebaseConfig);
const databaseId =
  firebaseConfig.firestoreDatabaseId && firebaseConfig.firestoreDatabaseId !== '(default)'
    ? firebaseConfig.firestoreDatabaseId
    : undefined;

// Caché persistente (IndexedDB): si se corta internet mientras se guarda una ficha,
// el cambio queda en el dispositivo y se envía solo cuando vuelve la conexión,
// en lugar de perderse al recargar la página.
function createDb(): Firestore {
  try {
    const settings = {
      localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }),
    };
    return databaseId
      ? initializeFirestore(app, settings, databaseId)
      : initializeFirestore(app, settings);
  } catch (err) {
    console.warn('No se pudo activar la caché persistente de Firestore; se usa la caché en memoria.', err);
    return databaseId ? getFirestore(app, databaseId) : getFirestore(app);
  }
}

export const db = createDb();
export const auth = getAuth(app);

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error:', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export function formatFirestoreErrorMessage(error: unknown): string {
  const raw = error instanceof Error ? error.message : String(error);
  let inner = raw;
  try {
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === 'object' && 'error' in parsed) {
      inner = String(parsed.error);
    }
  } catch {
    // not JSON
  }

  const lower = inner.toLowerCase();
  if (lower.includes('missing or insufficient permissions') || lower.includes('permission-denied')) {
    return 'No se pudo guardar por permisos insuficientes en Firestore. Verifica que hayas publicado las reglas de firestore.rules en Firebase Console y que estés usando una cuenta de Google verificada.';
  }
  if (lower.includes('not-found') || lower.includes('does not exist') || lower.includes('database')) {
    return `No se encontró la base de datos Firestore "${firebaseConfig.firestoreDatabaseId || '(default)'}" en el proyecto ${firebaseConfig.projectId}. Verifica en Firebase Console que Firestore esté creado.`;
  }
  if (lower.includes('client is offline') || lower.includes('unavailable') || lower.includes('network')) {
    return 'No hay conexión con el servidor de Firestore. Verifica tu internet y que Firestore esté habilitado en Firebase Console.';
  }
  return inner || 'Ocurrió un error al guardar en la base de datos.';
}

type ConnectionListener = (issue: string | null) => void;
let latestConnectionIssue: string | null = null;
const connectionListeners = new Set<ConnectionListener>();

export function subscribeConnectionIssue(listener: ConnectionListener): () => void {
  connectionListeners.add(listener);
  listener(latestConnectionIssue);
  return () => {
    connectionListeners.delete(listener);
  };
}

export function notifyConnectionIssue(issue: string | null) {
  latestConnectionIssue = issue;
  connectionListeners.forEach((cb) => cb(issue));
}

async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
    notifyConnectionIssue(null);
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error);
    const lower = msg.toLowerCase();
    // Las reglas no permiten leer /test/connection: un "permission-denied" significa
    // que el servidor SÍ respondió, o sea que la conexión funciona.
    if (lower.includes('missing or insufficient permissions') || lower.includes('permission-denied')) {
      notifyConnectionIssue(null);
      return;
    }
    if (lower.includes('the client is offline')) {
      console.error('Error de conexión con Firebase Firestore. Verifica la configuración.');
      notifyConnectionIssue(
        'No se pudo conectar con Firestore (cliente sin conexión o base de datos no creada). Verifica tu proyecto en Firebase Console.'
      );
    } else if (lower.includes('not-found') || lower.includes('does not exist')) {
      notifyConnectionIssue(
        `La base de datos Firestore (${firebaseConfig.firestoreDatabaseId || '(default)'}) aún no existe en este proyecto.`
      );
    }
  }
}

void testConnection();
