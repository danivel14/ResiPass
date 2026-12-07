import type { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { rutaPorRol, type Rol } from '../lib/roles';

export default function RutaProtegida({ roles, children }: { roles: Rol[]; children: ReactNode }) {
  const { usuario, cargando } = useAuth();

  if (cargando) return <p className="p-6">Cargando...</p>;
  if (!usuario) return <Navigate to="/login" replace />;
  if (!roles.includes(usuario.rol)) return <Navigate to={rutaPorRol(usuario.rol)} replace />;

  return <>{children}</>;
}
