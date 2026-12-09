import { supabase } from './supabase';
import type { Rol } from './roles';

function resolveApiUrl(): string {
  const configured = (import.meta.env.VITE_API_URL as string | undefined)?.trim() || '';
  if (!configured) return '';
  if (
    typeof window !== 'undefined' &&
    /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?/i.test(configured) &&
    window.location.hostname !== 'localhost' &&
    window.location.hostname !== '127.0.0.1'
  ) {
    return '';
  }
  return configured.replace(/\/+$/, '');
}

const API_URL = resolveApiUrl();

export type Usuario = {
  id: string;
  nombre_completo: string;
  rol: Rol;
};

export type Residencia = {
  id: string;
  bloque_poligono: string;
  numero_casa: string;
  telefono_fijo_o_emergencia: string | null;
};

export type ResidenciaPublica = {
  id: string;
  bloque_poligono: string;
  numero_casa: string;
};

export type ResidentePerfil = {
  id: string;
  nombre_completo: string;
  correo: string;
  rol: Rol;
  telefono: string;
  telefono_emergencia: string | null;
  placa_vehiculo: string | null;
  residencia_id: string | null;
  bloque_poligono: string | null;
  numero_casa: string | null;
  activo: boolean;
  actualizado_en: string;
};

export type EstadoSolicitud = 'PENDIENTE' | 'APROBADA' | 'RECHAZADA';

export type SolicitudRegistro = {
  id: string;
  nombre_completo: string;
  correo: string;
  telefono: string;
  documento_identidad: string;
  placa_vehiculo: string | null;
  residencia_id: string;
  bloque_poligono: string;
  numero_casa: string;
  notas: string | null;
  estado: EstadoSolicitud;
  motivo_rechazo: string | null;
  creado_en: string;
  revisado_en: string | null;
};

export type EstadoPase = 'ACTIVO' | 'USADO' | 'REVOCADO' | 'VENCIDO';

export type PaseVisita = {
  id: string;
  pin: string;
  nombre_visitante: string;
  documento_visitante: string | null;
  placa_visitante: string | null;
  residente_id: string;
  residente_nombre: string;
  residencia_id: string;
  casa_destino: string;
  estado: EstadoPase;
  creado_en: string;
  expira_en: string;
  usado_en: string | null;
};

export type BitacoraAcceso = {
  id: string;
  pase_id: string | null;
  pin_ingresado: string;
  nombre_visitante: string;
  casa_destino: string;
  guardia_nombre: string;
  resultado: 'AUTORIZADO' | 'DENEGADO';
  registrado_en: string;
};

export type ValidacionPaseResultado = {
  valido: boolean;
  nombre_visitante: string;
  casa_destino: string;
  motivo: string;
  registro: BitacoraAcceso;
};

export type ResumenAdmin = {
  solicitudes_pendientes: number;
  total_residentes: number;
  total_residencias: number;
  pases_activos: number;
  accesos_autorizados: number;
};

type RequestOptions = {
  method?: 'GET' | 'POST' | 'PATCH';
  body?: unknown;
  auth?: boolean;
};

async function apiFetch<T>(ruta: string, options: RequestOptions = {}): Promise<T> {
  const { method = 'GET', body, auth = true } = options;
  const headers: Record<string, string> = {};

  if (auth && supabase) {
    const { data } = await supabase.auth.getSession();
    const token = data.session?.access_token;
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
  }

  if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }

  const respuesta = await fetch(`${API_URL}${ruta}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  if (!respuesta.ok) {
    let mensaje = `El servidor respondió con error ${respuesta.status}`;
    try {
      const payload = (await respuesta.json()) as { error?: string };
      if (payload.error) mensaje = payload.error;
    } catch {
      // mantener mensaje por defecto
    }
    throw new Error(mensaje);
  }

  return (await respuesta.json()) as T;
}

// Auth
export async function getMe(): Promise<Usuario> {
  const json = await apiFetch<{ data: Usuario }>('/api/auth/me');
  return json.data;
}

// Solicitudes públicas de registro
export async function getResidenciasPublicas(): Promise<ResidenciaPublica[]> {
  const json = await apiFetch<{ data: ResidenciaPublica[] }>(
    '/api/solicitudes/residencias-disponibles',
    { auth: false },
  );
  return json.data;
}

export async function enviarSolicitudRegistro(input: {
  nombre_completo: string;
  correo: string;
  telefono: string;
  documento_identidad: string;
  placa_vehiculo?: string;
  residencia_id: string;
  notas?: string;
}): Promise<SolicitudRegistro> {
  const json = await apiFetch<{ data: SolicitudRegistro }>('/api/solicitudes', {
    method: 'POST',
    body: input,
    auth: false,
  });
  return json.data;
}

// Portal Web · Administrador
export async function getResumenAdmin(): Promise<ResumenAdmin> {
  const json = await apiFetch<{ data: ResumenAdmin }>('/api/admin/resumen');
  return json.data;
}

export async function getResidencias(): Promise<Residencia[]> {
  const json = await apiFetch<{ data: Residencia[] }>('/api/residencias');
  return json.data;
}

export async function crearResidencia(input: {
  bloque_poligono: string;
  numero_casa: string;
  telefono_fijo_o_emergencia?: string;
}): Promise<Residencia> {
  const json = await apiFetch<{ data: Residencia }>('/api/residencias', {
    method: 'POST',
    body: input,
  });
  return json.data;
}

export async function getResidentes(q?: string): Promise<ResidentePerfil[]> {
  const query = q?.trim() ? `?q=${encodeURIComponent(q.trim())}` : '';
  const json = await apiFetch<{ data: ResidentePerfil[] }>(`/api/admin/residentes${query}`);
  return json.data;
}

export async function getSolicitudes(estado?: string): Promise<SolicitudRegistro[]> {
  const query = estado && estado !== 'TODAS' ? `?estado=${encodeURIComponent(estado)}` : '';
  const json = await apiFetch<{ data: SolicitudRegistro[] }>(`/api/admin/solicitudes${query}`);
  return json.data;
}

export async function resolverSolicitud(
  id: string,
  decision: 'APROBADA' | 'RECHAZADA',
  motivo_rechazo?: string,
): Promise<SolicitudRegistro> {
  const json = await apiFetch<{ data: SolicitudRegistro }>(`/api/admin/solicitudes/${id}`, {
    method: 'PATCH',
    body: { decision, motivo_rechazo: motivo_rechazo || undefined },
  });
  return json.data;
}

export async function getAdminPases(): Promise<PaseVisita[]> {
  const json = await apiFetch<{ data: PaseVisita[] }>('/api/admin/pases');
  return json.data;
}

export async function getAdminBitacora(): Promise<BitacoraAcceso[]> {
  const json = await apiFetch<{ data: BitacoraAcceso[] }>('/api/admin/bitacora');
  return json.data;
}

// App Móvil · Residente
export async function getMiPerfil(): Promise<ResidentePerfil> {
  const json = await apiFetch<{ data: ResidentePerfil }>('/api/residente/perfil');
  return json.data;
}

export async function actualizarMiPerfil(input: {
  nombre_completo: string;
  telefono: string;
  telefono_emergencia?: string;
  placa_vehiculo?: string;
}): Promise<ResidentePerfil> {
  const json = await apiFetch<{ data: ResidentePerfil }>('/api/residente/perfil', {
    method: 'PATCH',
    body: input,
  });
  return json.data;
}

export async function getMisPases(): Promise<PaseVisita[]> {
  const json = await apiFetch<{ data: PaseVisita[] }>('/api/residente/pases');
  return json.data;
}

export async function crearMiPase(input: {
  nombre_visitante: string;
  documento_visitante?: string;
  placa_visitante?: string;
  horas_vigencia: number;
}): Promise<PaseVisita> {
  const json = await apiFetch<{ data: PaseVisita }>('/api/residente/pases', {
    method: 'POST',
    body: input,
  });
  return json.data;
}

export async function revocarMiPase(id: string): Promise<PaseVisita> {
  const json = await apiFetch<{ data: PaseVisita }>(`/api/residente/pases/${id}/revocar`, {
    method: 'PATCH',
  });
  return json.data;
}

// App Móvil · Guardia
export async function validarPinVisita(pin: string): Promise<ValidacionPaseResultado> {
  const json = await apiFetch<{ data: ValidacionPaseResultado }>('/api/pases/validar', {
    method: 'POST',
    body: { pin },
  });
  return json.data;
}

export async function getBitacoraGarita(): Promise<BitacoraAcceso[]> {
  const json = await apiFetch<{ data: BitacoraAcceso[] }>('/api/pases/bitacora');
  return json.data;
}