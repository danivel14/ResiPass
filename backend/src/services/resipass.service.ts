import crypto from 'node:crypto';
import { requireSupabase } from '../config/supabase';
import type {
  BitacoraAcceso,
  PaseVisita,
  ResidentePerfil,
  ResumenAdmin,
  SolicitudRegistro,
  ValidacionPaseResultado,
} from '../types/resipass';
import {
  AppError,
  type NuevaSolicitudInput,
  type NuevoPaseInput,
  type PerfilResidenteUpdate,
} from '../utils/validacion';

type ResidenciaRel =
  | { bloque_poligono: string; numero_casa: string }
  | { bloque_poligono: string; numero_casa: string }[]
  | null
  | undefined;

type UsuarioRel =
  | { nombre_completo: string }
  | { nombre_completo: string }[]
  | null
  | undefined;

function unwrapOne<T>(rel: T | T[] | null | undefined): T | null {
  if (!rel) return null;
  return Array.isArray(rel) ? (rel[0] ?? null) : rel;
}

function sanitizeSearchFilter(raw: string): string {
  return raw.trim().replace(/[,()%*\\]/g, '').slice(0, 80);
}

async function generarPinUnico(): Promise<string> {
  const client = requireSupabase();
  for (let intento = 0; intento < 15; intento++) {
    const pin = String(crypto.randomInt(100000, 1000000));
    const { data } = await client
      .from('pases_visita')
      .select('id')
      .eq('pin', pin)
      .eq('estado', 'ACTIVO')
      .maybeSingle();
    if (!data) return pin;
  }
  throw new AppError(500, 'No se pudo generar un código PIN único, intenta nuevamente');
}

export async function obtenerResumenAdmin(): Promise<ResumenAdmin> {
  const client = requireSupabase();

  const [pendientes, residentes, residenciasRes, pasesActivos, accesos] = await Promise.all([
    client
      .from('solicitudes_registro')
      .select('id', { count: 'exact', head: true })
      .eq('estado', 'PENDIENTE'),
    client
      .from('usuarios')
      .select('id', { count: 'exact', head: true })
      .eq('rol', 'RESIDENTE')
      .eq('activo', true),
    client.from('residencias').select('id', { count: 'exact', head: true }),
    client
      .from('pases_visita')
      .select('id', { count: 'exact', head: true })
      .eq('estado', 'ACTIVO'),
    client
      .from('bitacora_accesos')
      .select('id', { count: 'exact', head: true })
      .eq('resultado', 'AUTORIZADO'),
  ]);

  return {
    solicitudes_pendientes: pendientes.count ?? 0,
    total_residentes: residentes.count ?? 0,
    total_residencias: residenciasRes.count ?? 0,
    pases_activos: pasesActivos.count ?? 0,
    accesos_autorizados: accesos.count ?? 0,
  };
}

async function cargarMapaResidencias(
  ids: (string | null | undefined)[],
): Promise<Map<string, { bloque_poligono: string; numero_casa: string }>> {
  const unicos = Array.from(new Set(ids.filter((id): id is string => Boolean(id))));
  const mapa = new Map<string, { bloque_poligono: string; numero_casa: string }>();
  if (unicos.length === 0) return mapa;

  const client = requireSupabase();
  const { data } = await client
    .from('residencias')
    .select('id, bloque_poligono, numero_casa')
    .in('id', unicos);

  for (const row of data ?? []) {
    mapa.set(row.id, {
      bloque_poligono: row.bloque_poligono,
      numero_casa: row.numero_casa,
    });
  }
  return mapa;
}

export async function obtenerPerfilResidente(userId: string): Promise<ResidentePerfil> {
  const client = requireSupabase();
  const { data, error } = await client
    .from('usuarios')
    .select(
      'id, nombre_completo, correo, rol, telefono, telefono_emergencia, placa_vehiculo, residencia_id, activo, actualizado_en',
    )
    .eq('id', userId)
    .single();

  if (error || !data) {
    throw new AppError(404, 'Perfil de residente no encontrado');
  }

  const residenciasMap = await cargarMapaResidencias([data.residencia_id]);
  const res = data.residencia_id ? residenciasMap.get(data.residencia_id) ?? null : null;

  return {
    id: data.id,
    nombre_completo: data.nombre_completo,
    correo: data.correo ?? '',
    rol: data.rol,
    telefono: data.telefono ?? '',
    telefono_emergencia: data.telefono_emergencia ?? null,
    placa_vehiculo: data.placa_vehiculo ?? null,
    residencia_id: data.residencia_id ?? null,
    bloque_poligono: res?.bloque_poligono ?? null,
    numero_casa: res?.numero_casa ?? null,
    activo: data.activo ?? true,
    actualizado_en: data.actualizado_en ?? new Date().toISOString(),
  };
}

export async function actualizarPerfilResidente(
  userId: string,
  input: PerfilResidenteUpdate,
): Promise<ResidentePerfil> {
  const client = requireSupabase();

  // Solo permite actualizar campos explícitos del perfil propio (nunca rol, id ni residencia_id)
  const { error } = await client
    .from('usuarios')
    .update({
      nombre_completo: input.nombre_completo,
      telefono: input.telefono,
      telefono_emergencia: input.telefono_emergencia,
      placa_vehiculo: input.placa_vehiculo,
      actualizado_en: new Date().toISOString(),
    })
    .eq('id', userId)
    .eq('rol', 'RESIDENTE');

  if (error) {
    throw new AppError(500, 'No se pudo actualizar el perfil');
  }

  return obtenerPerfilResidente(userId);
}

export async function listarResidentes(q?: string): Promise<ResidentePerfil[]> {
  const client = requireSupabase();

  let query = client
    .from('usuarios')
    .select(
      'id, nombre_completo, correo, rol, telefono, telefono_emergencia, placa_vehiculo, residencia_id, activo, actualizado_en',
    )
    .eq('rol', 'RESIDENTE')
    .order('actualizado_en', { ascending: false })
    .limit(100);

  if (q && q.trim()) {
    const clean = sanitizeSearchFilter(q);
    if (clean) {
      query = query.or(
        `nombre_completo.ilike.%${clean}%,correo.ilike.%${clean}%,placa_vehiculo.ilike.%${clean}%`,
      );
    }
  }

  const { data, error } = await query;
  if (error) throw new AppError(500, 'Error al consultar el padrón de residentes');

  const rows = data ?? [];
  const residenciasMap = await cargarMapaResidencias(rows.map((row) => row.residencia_id));

  return rows.map((row) => {
    const res = row.residencia_id ? residenciasMap.get(row.residencia_id) ?? null : null;
    return {
      id: row.id,
      nombre_completo: row.nombre_completo,
      correo: row.correo ?? '',
      rol: row.rol,
      telefono: row.telefono ?? '',
      telefono_emergencia: row.telefono_emergencia ?? null,
      placa_vehiculo: row.placa_vehiculo ?? null,
      residencia_id: row.residencia_id ?? null,
      bloque_poligono: res?.bloque_poligono ?? null,
      numero_casa: res?.numero_casa ?? null,
      activo: row.activo ?? true,
      actualizado_en: row.actualizado_en ?? new Date().toISOString(),
    };
  });
}

export async function listarSolicitudes(estado?: string): Promise<SolicitudRegistro[]> {
  const client = requireSupabase();

  let query = client
    .from('solicitudes_registro')
    .select(
      'id, nombre_completo, correo, telefono, documento_identidad, placa_vehiculo, residencia_id, notas, estado, motivo_rechazo, creado_en, revisado_en, residencias(bloque_poligono, numero_casa)',
    )
    .order('creado_en', { ascending: false })
    .limit(100);

  const filtro = estado?.toUpperCase();
  if (filtro === 'PENDIENTE' || filtro === 'APROBADA' || filtro === 'RECHAZADA') {
    query = query.eq('estado', filtro);
  }

  const { data, error } = await query;
  if (error) throw new AppError(500, 'Error al consultar solicitudes de registro');

  return (data ?? []).map((row) => {
    const res = unwrapOne(row.residencias as ResidenciaRel);
    return {
      id: row.id,
      nombre_completo: row.nombre_completo,
      correo: row.correo,
      telefono: row.telefono,
      documento_identidad: row.documento_identidad,
      placa_vehiculo: row.placa_vehiculo ?? null,
      residencia_id: row.residencia_id,
      bloque_poligono: res?.bloque_poligono ?? '',
      numero_casa: res?.numero_casa ?? '',
      notas: row.notas ?? null,
      estado: row.estado,
      motivo_rechazo: row.motivo_rechazo ?? null,
      creado_en: row.creado_en,
      revisado_en: row.revisado_en ?? null,
    };
  });
}

export async function crearSolicitud(input: NuevaSolicitudInput): Promise<SolicitudRegistro> {
  const client = requireSupabase();

  const { data: existeRes } = await client
    .from('residencias')
    .select('id, bloque_poligono, numero_casa')
    .eq('id', input.residencia_id)
    .maybeSingle();

  if (!existeRes) {
    throw new AppError(400, 'La residencia seleccionada no existe');
  }

  const { data: duplicada } = await client
    .from('solicitudes_registro')
    .select('id')
    .eq('correo', input.correo)
    .eq('estado', 'PENDIENTE')
    .maybeSingle();

  if (duplicada) {
    throw new AppError(409, 'Ya existe una solicitud pendiente para este correo');
  }

  const { data, error } = await client
    .from('solicitudes_registro')
    .insert({
      nombre_completo: input.nombre_completo,
      correo: input.correo,
      telefono: input.telefono,
      documento_identidad: input.documento_identidad,
      placa_vehiculo: input.placa_vehiculo,
      residencia_id: input.residencia_id,
      notas: input.notas,
      estado: 'PENDIENTE',
    })
    .select(
      'id, nombre_completo, correo, telefono, documento_identidad, placa_vehiculo, residencia_id, notas, estado, motivo_rechazo, creado_en, revisado_en',
    )
    .single();

  if (error || !data) {
    throw new AppError(500, 'No se pudo registrar la solicitud');
  }

  return {
    ...data,
    bloque_poligono: existeRes.bloque_poligono,
    numero_casa: existeRes.numero_casa,
  };
}

export async function resolverSolicitud(
  id: string,
  adminId: string,
  decision: 'APROBADA' | 'RECHAZADA',
  motivoRechazo: string | null,
): Promise<SolicitudRegistro> {
  const client = requireSupabase();

  const { data: actual, error: errBuscar } = await client
    .from('solicitudes_registro')
    .select(
      'id, nombre_completo, correo, telefono, documento_identidad, placa_vehiculo, residencia_id, notas, estado, residencias(bloque_poligono, numero_casa)',
    )
    .eq('id', id)
    .maybeSingle();

  if (errBuscar || !actual) {
    throw new AppError(404, 'Solicitud no encontrada');
  }
  if (actual.estado !== 'PENDIENTE') {
    throw new AppError(409, 'Esta solicitud ya fue resuelta previamente');
  }

  const revisado_en = new Date().toISOString();
  const { data: actualizada, error: errUpdate } = await client
    .from('solicitudes_registro')
    .update({
      estado: decision,
      motivo_rechazo: decision === 'RECHAZADA' ? motivoRechazo : null,
      revisado_por: adminId,
      revisado_en,
    })
    .eq('id', id)
    .eq('estado', 'PENDIENTE')
    .select(
      'id, nombre_completo, correo, telefono, documento_identidad, placa_vehiculo, residencia_id, notas, estado, motivo_rechazo, creado_en, revisado_en',
    )
    .single();

  if (errUpdate || !actualizada) {
    throw new AppError(500, 'No se pudo actualizar la solicitud');
  }

  if (decision === 'APROBADA') {
    const { data: creado } = await client.auth.admin.inviteUserByEmail(actual.correo);
    if (creado?.user?.id) {
      await client.from('usuarios').upsert({
        id: creado.user.id,
        nombre_completo: actual.nombre_completo,
        correo: actual.correo,
        rol: 'RESIDENTE',
        telefono: actual.telefono,
        placa_vehiculo: actual.placa_vehiculo,
        residencia_id: actual.residencia_id,
        activo: true,
        actualizado_en: revisado_en,
      });
    }
  }

  const res = unwrapOne(actual.residencias as ResidenciaRel);
  return {
    ...actualizada,
    bloque_poligono: res?.bloque_poligono ?? '',
    numero_casa: res?.numero_casa ?? '',
  };
}

export async function listarPasesPorResidente(residenteId: string): Promise<PaseVisita[]> {
  const client = requireSupabase();
  const { data, error } = await client
    .from('pases_visita')
    .select(
      'id, pin, nombre_visitante, documento_visitante, placa_visitante, residente_id, residencia_id, estado, creado_en, expira_en, usado_en, residencias(bloque_poligono, numero_casa), usuarios(nombre_completo)',
    )
    .eq('residente_id', residenteId)
    .order('creado_en', { ascending: false })
    .limit(50);

  if (error) throw new AppError(500, 'No se pudieron cargar los pases');

  return (data ?? []).map((row) => {
    const res = unwrapOne(row.residencias as ResidenciaRel);
    const usr = unwrapOne(row.usuarios as UsuarioRel);
    return {
      id: row.id,
      pin: row.pin,
      nombre_visitante: row.nombre_visitante,
      documento_visitante: row.documento_visitante ?? null,
      placa_visitante: row.placa_visitante ?? null,
      residente_id: row.residente_id,
      residente_nombre: usr?.nombre_completo ?? '',
      residencia_id: row.residencia_id,
      casa_destino: res ? `${res.bloque_poligono} · Casa ${res.numero_casa}` : '',
      estado: row.estado,
      creado_en: row.creado_en,
      expira_en: row.expira_en,
      usado_en: row.usado_en ?? null,
    };
  });
}

export async function listarTodosPases(): Promise<PaseVisita[]> {
  const client = requireSupabase();
  const { data, error } = await client
    .from('pases_visita')
    .select(
      'id, pin, nombre_visitante, documento_visitante, placa_visitante, residente_id, residencia_id, estado, creado_en, expira_en, usado_en, residencias(bloque_poligono, numero_casa), usuarios(nombre_completo)',
    )
    .order('creado_en', { ascending: false })
    .limit(100);

  if (error) throw new AppError(500, 'No se pudieron cargar los pases');

  return (data ?? []).map((row) => {
    const res = unwrapOne(row.residencias as ResidenciaRel);
    const usr = unwrapOne(row.usuarios as UsuarioRel);
    return {
      id: row.id,
      pin: row.pin,
      nombre_visitante: row.nombre_visitante,
      documento_visitante: row.documento_visitante ?? null,
      placa_visitante: row.placa_visitante ?? null,
      residente_id: row.residente_id,
      residente_nombre: usr?.nombre_completo ?? '',
      residencia_id: row.residencia_id,
      casa_destino: res ? `${res.bloque_poligono} · Casa ${res.numero_casa}` : '',
      estado: row.estado,
      creado_en: row.creado_en,
      expira_en: row.expira_en,
      usado_en: row.usado_en ?? null,
    };
  });
}

export async function crearPase(residenteId: string, input: NuevoPaseInput): Promise<PaseVisita> {
  const client = requireSupabase();
  const perfil = await obtenerPerfilResidente(residenteId);
  if (!perfil.residencia_id) {
    throw new AppError(400, 'Tu perfil aún no tiene una residencia asignada');
  }

  const pin = await generarPinUnico();
  const expira_en = new Date(Date.now() + input.horas_vigencia * 3600 * 1000).toISOString();

  const { data, error } = await client
    .from('pases_visita')
    .insert({
      pin,
      nombre_visitante: input.nombre_visitante,
      documento_visitante: input.documento_visitante,
      placa_visitante: input.placa_visitante,
      residente_id: residenteId,
      residencia_id: perfil.residencia_id,
      estado: 'ACTIVO',
      expira_en,
    })
    .select(
      'id, pin, nombre_visitante, documento_visitante, placa_visitante, residente_id, residencia_id, estado, creado_en, expira_en, usado_en',
    )
    .single();

  if (error || !data) {
    throw new AppError(500, 'No se pudo generar el pase de visita');
  }

  return {
    ...data,
    residente_nombre: perfil.nombre_completo,
    casa_destino:
      perfil.bloque_poligono && perfil.numero_casa
        ? `${perfil.bloque_poligono} · Casa ${perfil.numero_casa}`
        : '',
  };
}

export async function revocarPase(paseId: string, residenteId: string): Promise<PaseVisita> {
  const client = requireSupabase();
  const { data, error } = await client
    .from('pases_visita')
    .update({ estado: 'REVOCADO' })
    .eq('id', paseId)
    .eq('residente_id', residenteId)
    .eq('estado', 'ACTIVO')
    .select(
      'id, pin, nombre_visitante, documento_visitante, placa_visitante, residente_id, residencia_id, estado, creado_en, expira_en, usado_en',
    )
    .maybeSingle();

  if (error || !data) {
    throw new AppError(404, 'No se encontró un pase activo para revocar');
  }

  const perfil = await obtenerPerfilResidente(residenteId);
  return {
    ...data,
    residente_nombre: perfil.nombre_completo,
    casa_destino:
      perfil.bloque_poligono && perfil.numero_casa
        ? `${perfil.bloque_poligono} · Casa ${perfil.numero_casa}`
        : '',
  };
}

export async function validarPinAcceso(
  pin: string,
  guardiaId: string,
  guardiaNombre: string,
): Promise<ValidacionPaseResultado> {
  const client = requireSupabase();
  const nowIso = new Date().toISOString();

  const { data: pase } = await client
    .from('pases_visita')
    .select('id, pin, nombre_visitante, expira_en, residencias(bloque_poligono, numero_casa)')
    .eq('pin', pin)
    .eq('estado', 'ACTIVO')
    .gte('expira_en', nowIso)
    .maybeSingle();

  const res = unwrapOne(pase?.residencias as ResidenciaRel);
  const valido = Boolean(pase);
  const nombre_visitante = pase?.nombre_visitante ?? 'Visitante no registrado';
  const casa_destino = res
    ? `${res.bloque_poligono} · Casa ${res.numero_casa}`
    : 'Destino no disponible';

  if (pase) {
    await client
      .from('pases_visita')
      .update({ estado: 'USADO', usado_en: nowIso })
      .eq('id', pase.id);
  }

  const { data: registro } = await client
    .from('bitacora_accesos')
    .insert({
      pase_id: pase?.id ?? null,
      pin_ingresado: pin,
      nombre_visitante,
      casa_destino,
      guardia_id: guardiaId,
      resultado: valido ? 'AUTORIZADO' : 'DENEGADO',
    })
    .select('id, pase_id, pin_ingresado, nombre_visitante, casa_destino, resultado, registrado_en')
    .single();

  return {
    valido,
    nombre_visitante,
    casa_destino,
    motivo: valido
      ? 'Pase verificado y marcado como utilizado.'
      : 'No se encontró un pase activo vigente para este PIN.',
    registro: {
      id: registro?.id ?? crypto.randomUUID(),
      pase_id: registro?.pase_id ?? null,
      pin_ingresado: pin,
      nombre_visitante,
      casa_destino,
      guardia_nombre: guardiaNombre,
      resultado: valido ? 'AUTORIZADO' : 'DENEGADO',
      registrado_en: registro?.registrado_en ?? nowIso,
    },
  };
}

export async function listarBitacora(limit = 50): Promise<BitacoraAcceso[]> {
  const client = requireSupabase();
  const { data, error } = await client
    .from('bitacora_accesos')
    .select(
      'id, pase_id, pin_ingresado, nombre_visitante, casa_destino, resultado, registrado_en, usuarios(nombre_completo)',
    )
    .order('registrado_en', { ascending: false })
    .limit(limit);

  if (error) throw new AppError(500, 'No se pudo cargar la bitácora de accesos');

  return (data ?? []).map((row) => {
    const usr = unwrapOne(row.usuarios as UsuarioRel);
    return {
      id: row.id,
      pase_id: row.pase_id ?? null,
      pin_ingresado: row.pin_ingresado,
      nombre_visitante: row.nombre_visitante,
      casa_destino: row.casa_destino,
      guardia_nombre: usr?.nombre_completo ?? 'Garita',
      resultado: row.resultado,
      registrado_en: row.registrado_en,
    };
  });
}