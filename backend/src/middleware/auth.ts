import { NextFunction, Request, Response } from 'express';
import { supabase } from '../config/supabase';

export type Rol = 'ADMIN' | 'RESIDENTE' | 'GUARDIA';

export type UsuarioAuth = {
  id: string;
  nombre_completo: string;
  rol: Rol;
};

declare global {
  namespace Express {
    interface Request {
      usuario?: UsuarioAuth;
    }
  }
}

// Verifica el token que envia el frontend y carga el perfil (con su rol) desde la tabla usuarios.
export async function autenticar(req: Request, res: Response, next: NextFunction) {
  try {
    const cabecera = req.headers.authorization ?? '';
    const token = cabecera.startsWith('Bearer ') ? cabecera.slice(7) : null;

    if (!token) {
      res.status(401).json({ error: 'Falta el token de acceso' });
      return;
    }

    const { data, error } = await supabase.auth.getUser(token);
    if (error || !data.user) {
      res.status(401).json({ error: 'Token invalido o vencido' });
      return;
    }

    const { data: perfil, error: errorPerfil } = await supabase
      .from('usuarios')
      .select('id, nombre_completo, rol')
      .eq('id', data.user.id)
      .single();

    if (errorPerfil || !perfil) {
      res.status(403).json({ error: 'El usuario no tiene perfil en ResiPass' });
      return;
    }

    req.usuario = perfil as UsuarioAuth;
    next();
  } catch (err) {
    next(err);
  }
}

// Permite el paso solo a los roles indicados. Siempre va despues de autenticar.
export function requerirRol(...roles: Rol[]) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.usuario || !roles.includes(req.usuario.rol)) {
      res.status(403).json({ error: 'No tienes permiso para esta accion' });
      return;
    }
    next();
  };
}
