import type { NextFunction, Request, Response } from 'express';
import { requireSupabase } from '../config/supabase';
import type { Rol, UsuarioAuth } from '../types/resipass';

export type { Rol, UsuarioAuth };

declare global {
  namespace Express {
    interface Request {
      usuario?: UsuarioAuth;
    }
  }
}

// Verifica el token que envía el frontend y carga el perfil (con su rol) desde la tabla usuarios en Supabase.
export async function autenticar(req: Request, res: Response, next: NextFunction) {
  try {
    const cabecera = req.headers.authorization ?? '';
    const token = cabecera.startsWith('Bearer ') ? cabecera.slice(7) : null;

    if (!token) {
      res.status(401).json({ error: 'Falta el token de acceso' });
      return;
    }

    const client = requireSupabase();
    const { data, error } = await client.auth.getUser(token);
    if (error || !data.user) {
      res.status(401).json({ error: 'Token inválido o vencido' });
      return;
    }

    const { data: perfil, error: errorPerfil } = await client
      .from('usuarios')
      .select('id, nombre_completo, rol, activo')
      .eq('id', data.user.id)
      .single();

    if (errorPerfil || !perfil || perfil.activo === false) {
      res.status(403).json({ error: 'El usuario no tiene un perfil activo en ResiPass' });
      return;
    }

    req.usuario = {
      id: perfil.id,
      nombre_completo: perfil.nombre_completo,
      rol: perfil.rol as Rol,
    };
    next();
  } catch (err) {
    next(err);
  }
}

// Permite el paso solo a los roles indicados. Siempre va después de autenticar.
export function requerirRol(...roles: Rol[]) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.usuario || !roles.includes(req.usuario.rol)) {
      res.status(403).json({ error: 'No tienes permiso para esta acción' });
      return;
    }
    next();
  };
}
