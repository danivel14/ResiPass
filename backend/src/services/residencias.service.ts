import { requireSupabase } from '../config/supabase';
import { AppError, type NuevaResidenciaInput } from '../utils/validacion';

export async function listarResidencias() {
  const client = requireSupabase();
  const { data, error } = await client
    .from('residencias')
    .select('id, bloque_poligono, numero_casa, telefono_fijo_o_emergencia')
    .order('bloque_poligono')
    .order('numero_casa')
    .limit(200);

  if (error) throw new AppError(500, 'No se pudo cargar el padrón de residencias');
  return data;
}

// Exposición mínima para el formulario público de solicitud de registro (sin teléfonos ni datos sensibles)
export async function listarResidenciasPublicas() {
  const client = requireSupabase();
  const { data, error } = await client
    .from('residencias')
    .select('id, bloque_poligono, numero_casa')
    .order('bloque_poligono')
    .order('numero_casa')
    .limit(200);

  if (error) throw new AppError(500, 'No se pudieron cargar las residencias disponibles');
  return data;
}

export async function obtenerResidenciaPorId(id: string) {
  const client = requireSupabase();
  const { data, error } = await client
    .from('residencias')
    .select('id, bloque_poligono, numero_casa, telefono_fijo_o_emergencia')
    .eq('id', id)
    .maybeSingle();

  if (error) throw new AppError(500, 'Error al consultar la residencia');
  return data;
}

export async function crearResidencia(input: NuevaResidenciaInput) {
  const client = requireSupabase();
  const { data, error } = await client
    .from('residencias')
    .insert({
      bloque_poligono: input.bloque_poligono,
      numero_casa: input.numero_casa,
      telefono_fijo_o_emergencia: input.telefono_fijo_o_emergencia,
    })
    .select('id, bloque_poligono, numero_casa, telefono_fijo_o_emergencia')
    .single();

  if (error) {
    if (error.code === '23505') {
      throw new AppError(409, 'Ya existe una residencia con ese bloque y número de casa');
    }
    throw new AppError(500, 'No se pudo crear la residencia');
  }
  return data;
}