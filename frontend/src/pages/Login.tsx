import { useState, type FormEvent } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { rutaPorRol } from '../lib/roles';
import { isSupabaseConfigured } from '../lib/supabase';
import PWAInstallButton from '../components/PWAInstallButton';

export default function Login() {
  const { usuario, cargando, login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  if (!cargando && usuario) return <Navigate to={rutaPorRol(usuario.rol)} replace />;

  async function alEnviar(e: FormEvent) {
    e.preventDefault();
    setEnviando(true);
    setError(await login(email, password));
    setEnviando(false);
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#0F2A2E] p-6">
      <form
        onSubmit={alEnviar}
        className="w-full max-w-sm space-y-4 rounded-2xl bg-white p-8 shadow-xl"
      >
        <div className="text-center">
          <h1 className="text-3xl font-extrabold text-[#0F2A2E]">
            Resi<span className="text-[#167A3C]">Pass</span>
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Portal web exclusivo para administración y accesos móviles para residentes y garita
          </p>
        </div>

        <label className="block text-sm font-medium text-slate-700">
          Correo
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-[#167A3C] focus:outline-none"
          />
        </label>
        <label className="block text-sm font-medium text-slate-700">
          Contraseña
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-[#167A3C] focus:outline-none"
          />
        </label>

        {error && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-800">{error}</p>}

        <button
          type="submit"
          disabled={enviando}
          className="min-h-11 w-full rounded-lg bg-[#167A3C] py-2 text-sm font-semibold text-white transition-colors hover:bg-[#126a33] disabled:opacity-60"
        >
          {enviando ? 'Entrando...' : 'Entrar'}
        </button>

        <div className="border-t border-slate-200 pt-4 text-center">
          <Link
            to="/registro"
            className="text-sm font-semibold text-[#167A3C] hover:underline"
          >
            ¿Eres residente nuevo? Solicitar registro
          </Link>
        </div>

        {!isSupabaseConfigured && (
          <p className="text-center text-xs leading-relaxed text-amber-800">
            Configura las variables de Supabase en tu archivo <span className="font-mono">.env</span>{' '}
            para iniciar sesión.
          </p>
        )}
      </form>
      <div className="space-y-3 border-t border-slate-200 pt-4 text-center">
        <PWAInstallButton variante="card" mostrarGuiaManual />
          <Link
            to="/registro"
            className="inline-block text-sm font-semibold text-[#167A3C] hover:underline"
            >
               ¿Eres residente nuevo? Solicitar registro
          </Link>
      </div>
    </div>
  );
}
