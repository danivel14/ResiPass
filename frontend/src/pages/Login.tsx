import { useState, type FormEvent } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { rutaPorRol } from '../lib/roles';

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
      <form onSubmit={alEnviar} className="w-full max-w-sm space-y-4 rounded-2xl bg-white p-8 shadow-xl">
        <h1 className="text-center text-3xl font-extrabold text-[#0F2A2E]">
          Resi<span className="text-[#167A3C]">Pass</span>
        </h1>
        <p className="text-center text-sm text-slate-600">Inicia sesión para continuar</p>

        <label className="block text-sm font-medium">
          Correo
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
          />
        </label>
        <label className="block text-sm font-medium">
          Contraseña
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
          />
        </label>

        {error && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-800">{error}</p>}

        <button
          type="submit"
          disabled={enviando}
          className="w-full rounded-lg bg-[#167A3C] py-2 font-semibold text-white hover:bg-[#126a33] disabled:opacity-60"
        >
          {enviando ? 'Entrando...' : 'Entrar'}
        </button>
      </form>
    </div>
  );
}
