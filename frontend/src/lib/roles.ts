export type Rol = 'ADMIN' | 'RESIDENTE' | 'GUARDIA';

export function rutaPorRol(rol: Rol): string {
  if (rol === 'ADMIN') return '/admin';
  if (rol === 'GUARDIA') return '/guardia';
  return '/residente';
}
