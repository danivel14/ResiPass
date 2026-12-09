import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import type { Session } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';
import { getMe, type Usuario } from '../lib/api';

type AuthState = {
  cargando: boolean;
  usuario: Usuario | null;
  login: (email: string, password: string) => Promise<string | null>;
  logout: () => Promise<void>;
  recargarUsuario: () => Promise<void>;
};

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [cargando, setCargando] = useState(() => Boolean(supabase));

  useEffect(() => {
    if (!supabase) return;

    let activo = true;

    async function cargarPerfil(sesion: Session | null) {
      if (!sesion) {
        if (activo) {
          setUsuario(null);
          setCargando(false);
        }
        return;
      }
      if (activo) setCargando(true);
      try {
        const perfil = await getMe();
        if (activo) setUsuario(perfil);
      } catch {
        if (activo) setUsuario(null);
      } finally {
        if (activo) setCargando(false);
      }
    }

    supabase.auth.getSession().then(({ data }) => {
      void cargarPerfil(data.session);
    });

    const { data } = supabase.auth.onAuthStateChange((_evento, nuevaSesion) => {
      void cargarPerfil(nuevaSesion);
    });

    return () => {
      activo = false;
      data.subscription.unsubscribe();
    };
  }, []);

  async function recargarUsuario() {
    if (!supabase) return;
    try {
      const perfil = await getMe();
      setUsuario(perfil);
    } catch {
      // mantener estado actual si falla
    }
  }

  async function login(email: string, password: string): Promise<string | null> {
    if (!supabase) {
      return 'Configura VITE_SUPABASE_URL y VITE_SUPABASE_PUBLISHABLE_KEY en tu archivo .env para iniciar sesión.';
    }
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      return error ? 'Correo o contraseña incorrectos' : null;
    } catch (error) {
      console.error('Error al iniciar sesión:', error);
      return 'No se pudo iniciar sesión. Verifica tu conexión e intenta nuevamente';
    }
  }

  async function logout() {
    if (!supabase) return;
    await supabase.auth.signOut();
  }

  return (
    <AuthContext.Provider value={{ cargando, usuario, login, logout, recargarUsuario }}>
      {children}
    </AuthContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth(): AuthState {
  const contexto = useContext(AuthContext);
  if (!contexto) throw new Error('useAuth debe usarse dentro de AuthProvider');
  return contexto;
}