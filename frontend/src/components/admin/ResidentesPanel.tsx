import { useState } from 'react';
import { Search } from 'lucide-react';
import type { ResidentePerfil } from '../../lib/api';
import { formatearFechaHora } from '../../lib/formato';

type Props = {
  residentes: ResidentePerfil[];
};

export default function ResidentesPanel({ residentes }: Props) {
  const [busqueda, setBusqueda] = useState('');
  const [seleccionadoId, setSeleccionadoId] = useState<string | null>(residentes[0]?.id ?? null);

  const filtrados = residentes.filter((r) => {
    const q = busqueda.trim().toLowerCase();
    if (!q) return true;
    return (
      r.nombre_completo.toLowerCase().includes(q) ||
      r.correo.toLowerCase().includes(q) ||
      (r.bloque_poligono ?? '').toLowerCase().includes(q) ||
      (r.numero_casa ?? '').toLowerCase().includes(q) ||
      (r.placa_vehiculo ?? '').toLowerCase().includes(q) ||
      r.telefono.toLowerCase().includes(q)
    );
  });

  const activo =
    filtrados.find((r) => r.id === seleccionadoId) ?? filtrados[0] ?? null;

  return (
    <section aria-label="Directorio de residentes" className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-slate-600">
          Mostrando{' '}
          <span className="font-mono font-semibold tabular-nums text-slate-900">
            {filtrados.length}
          </span>{' '}
          residentes registrados. Los cambios de perfil enviados desde la app móvil se reflejan aquí
          automáticamente.
        </p>

        <label className="relative block w-full sm:w-80">
          <span className="sr-only">Buscar residente</span>
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-400"
          />
          <input
            type="search"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            placeholder="Buscar nombre, casa o placa..."
            className="w-full rounded-lg border border-slate-200 bg-white py-2 pr-3 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#167A3C] focus:outline-none"
          />
        </label>
      </div>

      {filtrados.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white px-6 py-12 text-center">
          <p className="text-base font-semibold text-slate-800">Sin residentes coincidentes</p>
          <p className="mt-1 text-sm text-slate-500">
            Prueba con otro término de búsqueda o aprueba solicitudes pendientes.
          </p>
        </div>
      ) : (
        <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_340px] xl:items-start">
          <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                  <th className="px-5 py-3">Residente</th>
                  <th className="px-4 py-3">Residencia</th>
                  <th className="px-4 py-3">Teléfono</th>
                  <th className="px-4 py-3">Placa</th>
                  <th className="px-5 py-3 text-right">Actualizado</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {filtrados.map((res) => {
                  const esActivo = activo?.id === res.id;
                  return (
                    <tr
                      key={res.id}
                      onClick={() => setSeleccionadoId(res.id)}
                      className={`cursor-pointer transition-colors ${
                        esActivo ? 'bg-emerald-50/60' : 'hover:bg-slate-50'
                      }`}
                    >
                      <td className="px-5 py-3.5">
                        <button
                          type="button"
                          onClick={() => setSeleccionadoId(res.id)}
                          className="text-left focus:outline-none"
                        >
                          <p className="font-semibold text-slate-900">{res.nombre_completo}</p>
                          <p className="text-xs text-slate-500">{res.correo}</p>
                        </button>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 text-slate-700">
                        {res.bloque_poligono && res.numero_casa
                          ? `${res.bloque_poligono} · Casa ${res.numero_casa}`
                          : 'Sin asignar'}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 font-mono text-xs tabular-nums text-slate-700">
                        {res.telefono || '—'}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 font-mono text-xs text-slate-700">
                        {res.placa_vehiculo ?? '—'}
                      </td>
                      <td className="whitespace-nowrap px-5 py-3.5 text-right font-mono text-xs tabular-nums text-slate-500">
                        {formatearFechaHora(res.actualizado_en)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {activo && (
            <aside
              aria-label="Detalle del perfil del residente"
              className="rounded-xl border border-slate-200 bg-white p-6"
            >
              <p className="text-xs font-medium text-slate-500">Ficha del residente</p>
              <h3 className="mt-1 text-lg font-bold text-slate-900">{activo.nombre_completo}</h3>
              <p className="text-sm text-slate-600">{activo.correo}</p>

              <dl className="mt-5 space-y-3.5 border-t border-slate-200 pt-5 text-sm">
                <div>
                  <dt className="text-xs font-medium text-slate-500">Residencia asignada</dt>
                  <dd className="mt-0.5 font-semibold text-slate-900">
                    {activo.bloque_poligono && activo.numero_casa
                      ? `${activo.bloque_poligono} · Casa ${activo.numero_casa}`
                      : 'Sin asignar'}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-medium text-slate-500">Teléfono principal</dt>
                  <dd className="mt-0.5 font-mono tabular-nums text-slate-900">
                    {activo.telefono || 'No registrado'}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-medium text-slate-500">Teléfono de emergencia</dt>
                  <dd className="mt-0.5 font-mono tabular-nums text-slate-900">
                    {activo.telefono_emergencia ?? 'No registrado'}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-medium text-slate-500">Placa vehicular</dt>
                  <dd className="mt-0.5 font-mono text-slate-900">
                    {activo.placa_vehiculo ?? 'Sin vehículo registrado'}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-medium text-slate-500">Última actualización</dt>
                  <dd className="mt-0.5 font-mono text-xs tabular-nums text-slate-600">
                    {formatearFechaHora(activo.actualizado_en)}
                  </dd>
                </div>
              </dl>
            </aside>
          )}
        </div>
      )}
    </section>
  );
}