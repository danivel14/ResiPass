import { supabase } from './supabase';
import type { Rol } from './roles';

const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3000';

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

// Llama al backend enviando el token de la sesion actual
async function apiFetch<T>(ruta: string): Promise<T> {
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;

  const respuesta = await fetch(`${API_URL}${ruta}`, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });
  if (!respuesta.ok) {
    throw new Error(`El servidor respondio con error ${respuesta.status}`);
  }
  return (await respuesta.json()) as T;
}

export async function getMe(): Promise<Usuario> {
  const json = await apiFetch<{ data: Usuario }>('/api/auth/me');
  return json.data;
}

export async function getResidencias(): Promise<Residencia[]> {
  const json = await apiFetch<{ data: Residencia[] }>('/api/residencias');
  return json.data;
}
