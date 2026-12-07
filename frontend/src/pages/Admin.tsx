import { useEffect, useState } from 'react';
import Encabezado from '../components/Encabezado';
import { getResidencias, type Residencia } from '../lib/api';

export default function Admin() {
  const [casas, setCasas] = useState<Residencia[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getResidencias()
      .then(setCasas)
      .catch((e: Error) => setError(e.message))
      .finally(() => setCargando(false));
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Encabezado />
      <main className="mx-auto max-w-3xl p-6">
        <h2 className="mb-4 text-xl font-semibold">Panel de administración · Residencias</h2>

        {cargando && <p>Cargando...</p>}
        {error && <p className="rounded-lg bg-red-50 p-4 text-red-800">No se pudo cargar: {error}</p>}

        <ul className="grid gap-3 sm:grid-cols-2">
          {casas.map((c) => (
            <li key={c.id} className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
              <p className="font-semibold text-[#167A3C]">
                {c.bloque_poligono} - Casa {c.numero_casa}
              </p>
              <p className="text-sm text-slate-600">
                Contacto: {c.telefono_fijo_o_emergencia ?? 'Sin teléfono'}
              </p>
            </li>
          ))}
        </ul>
      </main>
    </div>
  );
}
