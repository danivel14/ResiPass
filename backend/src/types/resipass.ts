export type Rol = 'ADMIN' | 'RESIDENTE' | 'GUARDIA';

export type UsuarioAuth = {
  id: string;
  nombre_completo: string;
  rol: Rol;
};

export type ResidenciaRecord = {
  id: string;
  bloque_poligono: string;
  numero_casa: string;
  telefono_fijo_o_emergencia: string | null;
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