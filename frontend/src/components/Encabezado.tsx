import { useAuth } from '../auth/AuthContext';

export default function Encabezado() {
  const { usuario, logout } = useAuth();

  return (
    <header className="flex items-center justify-between bg-[#0F2A2E] px-6 py-4">
      <h1 className="text-2xl font-extrabold text-[#EAF1F1]">
        Resi<span className="text-[#3DCB78]">Pass</span>
      </h1>
      {usuario && (
        <div className="flex items-center gap-4 text-[#EAF1F1]">
          <span className="text-sm">
            {usuario.nombre_completo} · {usuario.rol}
          </span>
          <button
            onClick={logout}
            className="rounded-lg border border-[#EAF1F1]/40 px-3 py-1 text-sm hover:bg-white/10"
          >
            Cerrar sesión
          </button>
        </div>
      )}
    </header>
  );
}
