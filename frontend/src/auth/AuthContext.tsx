import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import type { Session } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';
import { getMe, type Usuario } from '../lib/api';

type AuthState = {
  cargando: boolean;
  usuario: Usuario | null;
  login: (email: string, password: string) => Promise<string | null>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [sesionLista, setSesionLista] = useState(false);
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [cargando, setCargando] = useState(true);

  // 1. Leer la sesion guardada y escuchar cambios (login, logout)
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setSesionLista(true);
    });
    const { data } = supabase.auth.onAuthStateChange((_evento, nuevaSesion) => {
      setSession(nuevaSesion);
    });
    return () => data.subscription.unsubscribe();
  }, []);

  // 2. Cuando hay sesion, pedir al backend el perfil y el rol
  useEffect(() => {
    if (!sesionLista) return;
    if (!session) {
      setUsuario(null);
      setCargando(false);
      return;
    }
    setCargando(true);
    getMe()
      .then(setUsuario)
      .catch(() => setUsuario(null))
      .finally(() => setCargando(false));
  }, [session, sesionLista]);

  async function login(email: string, password: string): Promise<string | null> {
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
    await supabase.auth.signOut();
  }

  return (
    <AuthContext.Provider value={{ cargando, usuario, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthState {
  const contexto = useContext(AuthContext);
  if (!contexto) throw new Error('useAuth debe usarse dentro de AuthProvider');
  return contexto;
}
