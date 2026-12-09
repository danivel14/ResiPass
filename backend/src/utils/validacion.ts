export class AppError extends Error {
  readonly statusCode: number;

  constructor(statusCode: number, message: string) {
    super(message);
    this.statusCode = statusCode;
    this.name = 'AppError';
  }
}

export type PerfilResidenteUpdate = {
  nombre_completo: string;
  telefono: string;
  telefono_emergencia: string | null;
  placa_vehiculo: string | null;
};

export type NuevaSolicitudInput = {
  nombre_completo: string;
  correo: string;
  telefono: string;
  documento_identidad: string;
  placa_vehiculo: string | null;
  residencia_id: string;
  notas: string | null;
};

export type NuevaResidenciaInput = {
  bloque_poligono: string;
  numero_casa: string;
  telefono_fijo_o_emergencia: string | null;
};

export type NuevoPaseInput = {
  nombre_visitante: string;
  documento_visitante: string | null;
  placa_visitante: string | null;
  horas_vigencia: number;
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_RE = /^[0-9+\-()\s]{7,25}$/;
const PIN_RE = /^[0-9]{6}$/;

function cleanString(value: unknown, field: string, min: number, max: number): string {
  if (typeof value !== 'string') {
    throw new AppError(400, `El campo "${field}" es obligatorio`);
  }
  const trimmed = value.trim().replace(/\s+/g, ' ');
  if (trimmed.length < min || trimmed.length > max) {
    throw new AppError(400, `El campo "${field}" debe tener entre ${min} y ${max} caracteres`);
  }
  return trimmed;
}

function cleanOptionalString(value: unknown, field: string, max: number): string | null {
  if (value === undefined || value === null || value === '') return null;
  if (typeof value !== 'string') {
    throw new AppError(400, `El campo "${field}" debe ser texto válido`);
  }
  const trimmed = value.trim().replace(/\s+/g, ' ');
  if (!trimmed) return null;
  if (trimmed.length > max) {
    throw new AppError(400, `El campo "${field}" no puede exceder ${max} caracteres`);
  }
  return trimmed;
}

export function validarActualizacionPerfil(body: unknown): PerfilResidenteUpdate {
  if (!body || typeof body !== 'object') {
    throw new AppError(400, 'Cuerpo de solicitud inválido');
  }
  const data = body as Record<string, unknown>;
  const nombre_completo = cleanString(data.nombre_completo, 'nombre completo', 2, 120);
  const telefono = cleanString(data.telefono, 'teléfono', 7, 25);
  if (!PHONE_RE.test(telefono)) {
    throw new AppError(400, 'El teléfono contiene caracteres no válidos');
  }

  const telefono_emergencia = cleanOptionalString(
    data.telefono_emergencia,
    'teléfono de emergencia',
    25,
  );
  if (telefono_emergencia && !PHONE_RE.test(telefono_emergencia)) {
    throw new AppError(400, 'El teléfono de emergencia contiene caracteres no válidos');
  }

  const placaRaw = cleanOptionalString(data.placa_vehiculo, 'placa de vehículo', 20);
  const placa_vehiculo = placaRaw ? placaRaw.toUpperCase() : null;

  return {
    nombre_completo,
    telefono,
    telefono_emergencia,
    placa_vehiculo,
  };
}

export function validarNuevaSolicitud(body: unknown): NuevaSolicitudInput {
  if (!body || typeof body !== 'object') {
    throw new AppError(400, 'Cuerpo de solicitud inválido');
  }
  const data = body as Record<string, unknown>;
  const nombre_completo = cleanString(data.nombre_completo, 'nombre completo', 3, 120);
  const correo = cleanString(data.correo, 'correo', 5, 160).toLowerCase();
  if (!EMAIL_RE.test(correo)) {
    throw new AppError(400, 'Ingresa un correo electrónico válido');
  }
  const telefono = cleanString(data.telefono, 'teléfono', 7, 25);
  if (!PHONE_RE.test(telefono)) {
    throw new AppError(400, 'Ingresa un número de teléfono válido');
  }
  const documento_identidad = cleanString(data.documento_identidad, 'documento de identidad', 5, 40);
  const residencia_id = cleanString(data.residencia_id, 'residencia', 2, 80);
  const placaRaw = cleanOptionalString(data.placa_vehiculo, 'placa de vehículo', 20);
  const notas = cleanOptionalString(data.notas, 'notas', 300);

  return {
    nombre_completo,
    correo,
    telefono,
    documento_identidad,
    placa_vehiculo: placaRaw ? placaRaw.toUpperCase() : null,
    residencia_id,
    notas,
  };
}

export function validarResolucionSolicitud(body: unknown): {
  decision: 'APROBADA' | 'RECHAZADA';
  motivo_rechazo: string | null;
} {
  if (!body || typeof body !== 'object') {
    throw new AppError(400, 'Cuerpo de solicitud inválido');
  }
  const data = body as Record<string, unknown>;
  const decision = data.decision;
  if (decision !== 'APROBADA' && decision !== 'RECHAZADA') {
    throw new AppError(400, 'La decisión debe ser APROBADA o RECHAZADA');
  }
  const motivo_rechazo = cleanOptionalString(data.motivo_rechazo, 'motivo de rechazo', 240);
  return { decision, motivo_rechazo };
}

export function validarNuevaResidencia(body: unknown): NuevaResidenciaInput {
  if (!body || typeof body !== 'object') {
    throw new AppError(400, 'Cuerpo de solicitud inválido');
  }
  const data = body as Record<string, unknown>;
  const bloque_poligono = cleanString(data.bloque_poligono, 'bloque o polígono', 1, 60);
  const numero_casa = cleanString(data.numero_casa, 'número de casa', 1, 30);
  const telefono_fijo_o_emergencia = cleanOptionalString(
    data.telefono_fijo_o_emergencia,
    'teléfono de emergencia',
    25,
  );
  if (telefono_fijo_o_emergencia && !PHONE_RE.test(telefono_fijo_o_emergencia)) {
    throw new AppError(400, 'El teléfono de emergencia contiene caracteres no válidos');
  }
  return { bloque_poligono, numero_casa, telefono_fijo_o_emergencia };
}

export function validarNuevoPase(body: unknown): NuevoPaseInput {
  if (!body || typeof body !== 'object') {
    throw new AppError(400, 'Cuerpo de solicitud inválido');
  }
  const data = body as Record<string, unknown>;
  const nombre_visitante = cleanString(data.nombre_visitante, 'nombre del visitante', 2, 120);
  const documento_visitante = cleanOptionalString(
    data.documento_visitante,
    'documento del visitante',
    40,
  );
  const placaRaw = cleanOptionalString(data.placa_visitante, 'placa del visitante', 20);
  const horasRaw = data.horas_vigencia === undefined ? 24 : Number(data.horas_vigencia);
  if (!Number.isFinite(horasRaw) || horasRaw < 1 || horasRaw > 72) {
    throw new AppError(400, 'La vigencia del pase debe estar entre 1 y 72 horas');
  }
  return {
    nombre_visitante,
    documento_visitante,
    placa_visitante: placaRaw ? placaRaw.toUpperCase() : null,
    horas_vigencia: Math.round(horasRaw),
  };
}

export function validarPin(body: unknown): string {
  if (!body || typeof body !== 'object') {
    throw new AppError(400, 'Cuerpo de solicitud inválido');
  }
  const pin = (body as Record<string, unknown>).pin;
  if (typeof pin !== 'string' || !PIN_RE.test(pin.trim())) {
    throw new AppError(400, 'El PIN debe contener exactamente 6 dígitos numéricos');
  }
  return pin.trim();
}