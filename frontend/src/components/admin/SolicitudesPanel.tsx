import { useState } from 'react';
import { Check, Search, X } from 'lucide-react';
import { resolverSolicitud, type EstadoSolicitud, type SolicitudRegistro } from '../../lib/api';
import { formatearFechaHora } from '../../lib/formato';

type Props = {
  solicitudes: SolicitudRegistro[];
  onActualizado: () => Promise<void>;
};

const FILTROS: { id: 'TODAS' | EstadoSolicitud; label: string }[] = [
  { id: 'TODAS', label: 'Todas' },
  { id: 'PENDIENTE', label: 'Pendientes' },
  { id: 'APROBADA', label: 'Aprobadas' },
  { id: 'RECHAZADA', label: 'Rechazadas' },
];

const ESTADO_ESTILO: Record<EstadoSolicitud, { label: string; clase: string }> = {
  PENDIENTE: { label: 'Pendiente', clase: 'text-amber-700 font-semibold' },
  APROBADA: { label: 'Aprobada', clase: 'text-emerald-700 font-semibold' },
  RECHAZADA: { label: 'Rechazada', clase: 'text-red-700 font-semibold' },
};

export default function SolicitudesPanel({ solicitudes, onActualizado }: Props) {
  const [filtro, setFiltro] = useState<'TODAS' | EstadoSolicitud>('PENDIENTE');
  const [busqueda, setBusqueda] = useState('');
  const [rechazandoId, setRechazandoId] = useState<string | null>(null);
  const [motivoRechazo, setMotivoRechazo] = useState('');
  const [procesandoId, setProcesandoId] = useState<string | null>(null);
  const [mensaje, setMensaje] = useState<{ tipo: 'ok' | 'error'; texto: string } | null>(null);

  const filtradas = solicitudes.filter((s) => {
    if (filtro !== 'TODAS' && s.estado !== filtro) return false;
    const q = busqueda.trim().toLowerCase();
    if (!q) return true;
    return (
      s.nombre_completo.toLowerCase().includes(q) ||
      s.correo.toLowerCase().includes(q) ||
      s.documento_identidad.toLowerCase().includes(q) ||
      `${s.bloque_poligono} ${s.numero_casa}`.toLowerCase().includes(q)
    );
  });

  async function manejarDecision(
    solicitud: SolicitudRegistro,
    decision: 'APROBADA' | 'RECHAZADA',
    motivo?: string,
  ) {
    setProcesandoId(solicitud.id);
    setMensaje(null);
    try {
      await resolverSolicitud(solicitud.id, decision, motivo);
      setRechazandoId(null);
      setMotivoRechazo('');
      await onActualizado();
      setMensaje({
        tipo: 'ok',
        texto:
          decision === 'APROBADA'
            ? `Solicitud de ${solicitud.nombre_completo} aprobada y agregada al padrón de residentes.`
            : `Solicitud de ${solicitud.nombre_completo} rechazada.`,
      });
    } catch (err) {
      setMensaje({
        tipo: 'error',
        texto: err instanceof Error ? err.message : 'No se pudo procesar la solicitud',
      });
    } finally {
      setProcesandoId(null);
    }
  }

  return (
    <section aria-label="Gestión de solicitudes de registro" className="space-y-5">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div
          role="tablist"
          aria-label="Filtrar solicitudes por estado"
          className="inline-flex items-center gap-1 rounded-lg bg-slate-100 p-1"
        >
          {FILTROS.map((item) => {
            const count =
              item.id === 'TODAS'
                ? solicitudes.length
                : solicitudes.filter((s) => s.estado === item.id).length;
            const activo = filtro === item.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={activo}
                onClick={() => setFiltro(item.id)}
                className={`whitespace-nowrap shrink-0 rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
                  activo
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {item.label}{' '}
                <span className="ml-1 font-mono text-xs tabular-nums text-slate-500">
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        <label className="relative block w-full lg:w-72">
          <span className="sr-only">Buscar solicitud</span>
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-400"
          />
          <input
            type="search"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            placeholder="Buscar nombre, correo o casa..."
            className="w-full rounded-lg border border-slate-200 bg-white py-2 pr-3 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#167A3C] focus:outline-none"
          />
        </label>
      </div>

      {mensaje && (
        <div
          role="status"
          className={`rounded-lg border px-4 py-3 text-sm ${
            mensaje.tipo === 'ok'
              ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
              : 'border-red-200 bg-red-50 text-red-800'
          }`}
        >
          {mensaje.texto}
        </div>
      )}

      {filtradas.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white px-6 py-12 text-center">
          <p className="text-base font-semibold text-slate-800">
            No hay solicitudes en esta vista
          </p>
          <p className="mt-1 text-sm text-slate-500">
            Cambia el filtro de estado o espera nuevas solicitudes desde el formulario de registro.
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          <ul className="divide-y divide-slate-200">
            {filtradas.map((sol) => {
              const estiloEstado = ESTADO_ESTILO[sol.estado];
              const enRechazo = rechazandoId === sol.id;
              const cargando = procesandoId === sol.id;

              return (
                <li key={sol.id} className="px-6 py-5 transition-colors hover:bg-slate-50/70">
                  <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                    <div className="min-w-0 space-y-1.5">
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                        <h3 className="text-base font-semibold text-slate-900">
                          {sol.nombre_completo}
                        </h3>
                        <span aria-hidden="true" className="text-slate-300">
                          ·
                        </span>
                        <span className={`text-sm ${estiloEstado.clase}`}>
                          {estiloEstado.label}
                        </span>
                      </div>

                      <p className="text-sm text-slate-600">
                        {sol.bloque_poligono} · Casa {sol.numero_casa}
                        <span aria-hidden="true" className="mx-2 text-slate-300">
                          /
                        </span>
                        {sol.correo}
                        <span aria-hidden="true" className="mx-2 text-slate-300">
                          /
                        </span>
                        <span className="tabular-nums">{sol.telefono}</span>
                      </p>

                      <p className="text-xs text-slate-500">
                        Documento:{' '}
                        <span className="font-mono tabular-nums text-slate-700">
                          {sol.documento_identidad}
                        </span>
                        {sol.placa_vehiculo && (
                          <>
                            <span aria-hidden="true" className="mx-2 text-slate-300">
                              ·
                            </span>
                            Placa:{' '}
                            <span className="font-mono text-slate-700">{sol.placa_vehiculo}</span>
                          </>
                        )}
                        <span aria-hidden="true" className="mx-2 text-slate-300">
                          ·
                        </span>
                        Enviada:{' '}
                        <span className="tabular-nums">{formatearFechaHora(sol.creado_en)}</span>
                      </p>

                      {sol.notas && (
                        <p className="pt-1 text-sm text-slate-700">Nota: {sol.notas}</p>
                      )}

                      {sol.motivo_rechazo && (
                        <p className="pt-1 text-sm text-red-700">
                          Motivo de rechazo: {sol.motivo_rechazo}
                        </p>
                      )}
                    </div>

                    {sol.estado === 'PENDIENTE' && !enRechazo && (
                      <div className="flex shrink-0 items-center gap-2">
                        <button
                          type="button"
                          disabled={cargando}
                          onClick={() => void manejarDecision(sol, 'APROBADA')}
                          aria-label={`Aprobar solicitud de ${sol.nombre_completo}`}
                          className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg bg-[#167A3C] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#126430] disabled:opacity-60"
                        >
                          <Check aria-hidden="true" className="size-4" />
                          Aprobar
                        </button>
                        <button
                          type="button"
                          disabled={cargando}
                          onClick={() => {
                            setRechazandoId(sol.id);
                            setMotivoRechazo('');
                          }}
                          aria-label={`Rechazar solicitud de ${sol.nombre_completo}`}
                          className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition-colors hover:border-red-300 hover:bg-red-50 hover:text-red-700 disabled:opacity-60"
                        >
                          <X aria-hidden="true" className="size-4" />
                          Rechazar
                        </button>
                      </div>
                    )}
                  </div>

                  {enRechazo && (
                    <div className="mt-4 flex flex-col gap-3 border-t border-slate-200 pt-4 sm:flex-row sm:items-end">
                      <label className="block flex-1 text-sm font-medium text-slate-700">
                        Motivo del rechazo (opcional)
                        <input
                          type="text"
                          value={motivoRechazo}
                          onChange={(e) => setMotivoRechazo(e.target.value)}
                          placeholder="Ej. Falta verificación de propietario titular"
                          className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-red-500 focus:outline-none"
                        />
                      </label>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          disabled={cargando}
                          onClick={() => void manejarDecision(sol, 'RECHAZADA', motivoRechazo)}
                          className="whitespace-nowrap rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-60"
                        >
                          Confirmar rechazo
                        </button>
                        <button
                          type="button"
                          disabled={cargando}
                          onClick={() => setRechazandoId(null)}
                          className="whitespace-nowrap rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
                        >
                          Cancelar
                        </button>
                      </div>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </section>
  );
}