import { useCallback, useEffect, useState } from 'react';
import {
  Building2,
  ClipboardCheck,
  KeyRound,
  LayoutDashboard,
  LogOut,
  Menu,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '../auth/AuthContext';
import AccesosPanel from '../components/admin/AccesosPanel';
import ResidenciasPanel from '../components/admin/ResidenciasPanel';
import ResidentesPanel from '../components/admin/ResidentesPanel';
import SolicitudesPanel from '../components/admin/SolicitudesPanel';
import {
  getAdminBitacora,
  getAdminPases,
  getResidencias,
  getResidentes,
  getResumenAdmin,
  getSolicitudes,
  type BitacoraAcceso,
  type PaseVisita,
  type Residencia,
  type ResidentePerfil,
  type ResumenAdmin,
  type SolicitudRegistro,
} from '../lib/api';
import { formatearFechaHora } from '../lib/formato';

type SeccionAdmin = 'resumen' | 'solicitudes' | 'residentes' | 'residencias' | 'accesos';

const SECCIONES: { id: SeccionAdmin; label: string; icono: typeof LayoutDashboard }[] = [
  { id: 'resumen', label: 'Resumen', icono: LayoutDashboard },
  { id: 'solicitudes', label: 'Solicitudes', icono: ClipboardCheck },
  { id: 'residentes', label: 'Residentes', icono: Users },
  { id: 'residencias', label: 'Residencias', icono: Building2 },
  { id: 'accesos', label: 'Accesos y pases', icono: KeyRound },
];

export default function Admin() {
  const { usuario, logout } = useAuth();
  const [seccion, setSeccion] = useState<SeccionAdmin>('resumen');
  const [menuMovil, setMenuMovil] = useState(false);

  const [resumen, setResumen] = useState<ResumenAdmin | null>(null);
  const [solicitudes, setSolicitudes] = useState<SolicitudRegistro[]>([]);
  const [residentes, setResidentes] = useState<ResidentePerfil[]>([]);
  const [residencias, setResidencias] = useState<Residencia[]>([]);
  const [pases, setPases] = useState<PaseVisita[]>([]);
  const [bitacora, setBitacora] = useState<BitacoraAcceso[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const cargarTodo = useCallback(async () => {
    try {
      const [resData, solData, usrData, casasData, pasesData, bitData] = await Promise.all([
        getResumenAdmin(),
        getSolicitudes(),
        getResidentes(),
        getResidencias(),
        getAdminPases(),
        getAdminBitacora(),
      ]);
      setResumen(resData);
      setSolicitudes(solData);
      setResidentes(usrData);
      setResidencias(casasData);
      setPases(pasesData);
      setBitacora(bitData);
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudo cargar la información del portal');
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    let activo = true;
    Promise.all([
      getResumenAdmin(),
      getSolicitudes(),
      getResidentes(),
      getResidencias(),
      getAdminPases(),
      getAdminBitacora(),
    ])
      .then(([resData, solData, usrData, casasData, pasesData, bitData]) => {
        if (!activo) return;
        setResumen(resData);
        setSolicitudes(solData);
        setResidentes(usrData);
        setResidencias(casasData);
        setPases(pasesData);
        setBitacora(bitData);
        setError(null);
      })
      .catch((e: unknown) => {
        if (!activo) return;
        setError(e instanceof Error ? e.message : 'No se pudo cargar la información del portal');
      })
      .finally(() => {
        if (activo) setCargando(false);
      });
    return () => {
      activo = false;
    };
  }, []);

  const pendientes = solicitudes.filter((s) => s.estado === 'PENDIENTE');
  const seccionActual = SECCIONES.find((s) => s.id === seccion) ?? SECCIONES[0];

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900">
      {/* Sidebar fijo en escritorio */}
      <aside className="hidden w-64 shrink-0 flex-col bg-[#0F2A2E] text-[#EAF1F1] lg:flex">
        <div className="flex h-16 items-center border-b border-white/10 px-6">
          <span className="text-xl font-extrabold tracking-tight whitespace-nowrap">
            Resi<span className="text-[#3DCB78]">Pass</span>
          </span>
        </div>

        <nav aria-label="Navegación del portal web" className="flex-1 space-y-1 px-3 py-5">
          {SECCIONES.map((item) => {
            const Icono = item.icono;
            const activo = seccion === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setSeccion(item.id)}
                className={`flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium transition-colors whitespace-nowrap ${
                  activo
                    ? 'bg-white/12 text-white'
                    : 'text-[#EAF1F1]/75 hover:bg-white/6 hover:text-white'
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icono aria-hidden="true" className="size-4 shrink-0" />
                  {item.label}
                </span>
                {item.id === 'solicitudes' && pendientes.length > 0 && (
                  <span className="font-mono text-xs font-semibold tabular-nums text-[#3DCB78]">
                    {pendientes.length}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="border-t border-white/10 px-6 py-4 text-xs text-[#EAF1F1]/70">
          Portal Web · Exclusivo Administración
        </div>
      </aside>

      {/* Menú móvil lateral para pantallas pequeñas */}
      {menuMovil && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="flex w-64 flex-col bg-[#0F2A2E] text-[#EAF1F1] shadow-xl">
            <div className="flex h-16 items-center justify-between border-b border-white/10 px-5">
              <span className="text-xl font-extrabold">
                Resi<span className="text-[#3DCB78]">Pass</span>
              </span>
              <button
                type="button"
                onClick={() => setMenuMovil(false)}
                aria-label="Cerrar menú"
                className="flex size-10 items-center justify-center rounded-lg hover:bg-white/10"
              >
                <X aria-hidden="true" className="size-5" />
              </button>
            </div>
            <nav className="flex-1 space-y-1 px-3 py-4">
              {SECCIONES.map((item) => {
                const Icono = item.icono;
                const activo = seccion === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setSeccion(item.id);
                      setMenuMovil(false);
                    }}
                    className={`flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium ${
                      activo ? 'bg-white/12 text-white' : 'text-[#EAF1F1]/80 hover:bg-white/6'
                    }`}
                  >
                    <span className="flex items-center gap-3">
                      <Icono aria-hidden="true" className="size-4" />
                      {item.label}
                    </span>
                    {item.id === 'solicitudes' && pendientes.length > 0 && (
                      <span className="font-mono text-xs font-semibold tabular-nums text-[#3DCB78]">
                        {pendientes.length}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
          </div>
          <button
            type="button"
            aria-label="Cerrar fondo de menú"
            onClick={() => setMenuMovil(false)}
            className="flex-1 bg-black/40"
          />
        </div>
      )}

      {/* Área principal */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-16 items-center justify-between gap-4 border-b border-slate-200 bg-white px-4 sm:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMenuMovil(true)}
              aria-label="Abrir navegación"
              className="flex size-10 items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 lg:hidden"
            >
              <Menu aria-hidden="true" className="size-5" />
            </button>
            <p className="text-sm text-slate-500">
              Portal Administrativo <span className="mx-1.5 text-slate-300">/</span>{' '}
              <span className="font-semibold text-slate-900">{seccionActual.label}</span>
            </p>
          </div>

          <div className="flex items-center gap-4">
            {usuario && (
              <span className="hidden text-sm text-slate-600 sm:inline">
                {usuario.nombre_completo}
              </span>
            )}
            <button
              type="button"
              onClick={logout}
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100"
            >
              <LogOut aria-hidden="true" className="size-4" />
              Cerrar sesión
            </button>
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-8 sm:py-8">
          <div className="mb-6">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              {seccionActual.label}
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              {seccion === 'resumen' &&
                'Vista general de solicitudes pendientes, padrón de residentes y actividad de garita.'}
              {seccion === 'solicitudes' &&
                'Revisa los datos de nuevos residentes y aprueba o rechaza su incorporación al condominio.'}
              {seccion === 'residentes' &&
                'Consulta la información actualizada de los perfiles de residentes y sus vehículos.'}
              {seccion === 'residencias' &&
                'Administra los bloques, casas y teléfonos de emergencia del circuito residencial.'}
              {seccion === 'accesos' &&
                'Supervisa las validaciones en garita y los pases temporales generados por residentes.'}
            </p>
          </div>

          {error && (
            <div
              role="alert"
              className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
            >
              {error}
            </div>
          )}

          {cargando ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {Array.from({ length: 4 }, (_, idx) => (
                <div
                  key={idx}
                  className="h-24 animate-pulse rounded-xl border border-slate-200 bg-white"
                />
              ))}
            </div>
          ) : (
            <>
              {seccion === 'resumen' && resumen && (
                <div className="space-y-8">
                  <div className="grid divide-y divide-slate-200 overflow-hidden rounded-xl border border-slate-200 bg-white sm:grid-cols-2 sm:divide-x sm:divide-y-0 lg:grid-cols-4">
                    <div className="p-5">
                      <p className="text-xs font-medium text-slate-500">Solicitudes pendientes</p>
                      <p className="mt-2 font-mono text-3xl font-bold tabular-nums text-amber-700">
                        {resumen.solicitudes_pendientes}
                      </p>
                    </div>
                    <div className="p-5">
                      <p className="text-xs font-medium text-slate-500">Residentes activos</p>
                      <p className="mt-2 font-mono text-3xl font-bold tabular-nums text-slate-900">
                        {resumen.total_residentes}
                      </p>
                    </div>
                    <div className="p-5">
                      <p className="text-xs font-medium text-slate-500">Residencias registradas</p>
                      <p className="mt-2 font-mono text-3xl font-bold tabular-nums text-slate-900">
                        {resumen.total_residencias}
                      </p>
                    </div>
                    <div className="p-5">
                      <p className="text-xs font-medium text-slate-500">Pases activos</p>
                      <p className="mt-2 font-mono text-3xl font-bold tabular-nums text-[#167A3C]">
                        {resumen.pases_activos}
                      </p>
                    </div>
                  </div>

                  <div className="grid gap-6 lg:grid-cols-2">
                    <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
                      <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
                        <h2 className="text-base font-semibold text-slate-900">
                          Solicitudes por revisar
                        </h2>
                        <button
                          type="button"
                          onClick={() => setSeccion('solicitudes')}
                          className="text-sm font-semibold text-[#167A3C] hover:underline"
                        >
                          Gestionar todas
                        </button>
                      </div>
                      {pendientes.length === 0 ? (
                        <p className="px-5 py-8 text-sm text-slate-500">
                          No hay solicitudes pendientes en este momento.
                        </p>
                      ) : (
                        <ul className="divide-y divide-slate-200">
                          {pendientes.slice(0, 4).map((sol) => (
                            <li
                              key={sol.id}
                              className="flex items-center justify-between gap-4 px-5 py-3.5"
                            >
                              <div className="min-w-0">
                                <p className="truncate font-medium text-slate-900">
                                  {sol.nombre_completo}
                                </p>
                                <p className="text-xs text-slate-500">
                                  {sol.bloque_poligono} · Casa {sol.numero_casa} ·{' '}
                                  <span className="tabular-nums">
                                    {formatearFechaHora(sol.creado_en)}
                                  </span>
                                </p>
                              </div>
                              <button
                                type="button"
                                onClick={() => setSeccion('solicitudes')}
                                className="shrink-0 text-xs font-semibold text-[#167A3C] hover:underline"
                              >
                                Revisar
                              </button>
                            </li>
                          ))}
                        </ul>
                      )}
                    </section>

                    <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
                      <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
                        <h2 className="text-base font-semibold text-slate-900">
                          Últimos movimientos en garita
                        </h2>
                        <button
                          type="button"
                          onClick={() => setSeccion('accesos')}
                          className="text-sm font-semibold text-[#167A3C] hover:underline"
                        >
                          Ver bitácora
                        </button>
                      </div>
                      {bitacora.length === 0 ? (
                        <p className="px-5 py-8 text-sm text-slate-500">
                          Aún no hay validaciones registradas.
                        </p>
                      ) : (
                        <ul className="divide-y divide-slate-200">
                          {bitacora.slice(0, 4).map((b) => (
                            <li
                              key={b.id}
                              className="flex items-center justify-between gap-4 px-5 py-3.5"
                            >
                              <div className="min-w-0">
                                <p className="truncate font-medium text-slate-900">
                                  {b.nombre_visitante}
                                </p>
                                <p className="text-xs text-slate-500">
                                  {b.casa_destino} · PIN{' '}
                                  <span className="font-mono tabular-nums">{b.pin_ingresado}</span>
                                </p>
                              </div>
                              <span
                                className={`shrink-0 text-xs font-semibold ${
                                  b.resultado === 'AUTORIZADO'
                                    ? 'text-emerald-700'
                                    : 'text-red-700'
                                }`}
                              >
                                {b.resultado === 'AUTORIZADO' ? 'Autorizado' : 'Denegado'}
                              </span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </section>
                  </div>
                </div>
              )}

              {seccion === 'solicitudes' && (
                <SolicitudesPanel solicitudes={solicitudes} onActualizado={cargarTodo} />
              )}

              {seccion === 'residentes' && <ResidentesPanel residentes={residentes} />}

              {seccion === 'residencias' && (
                <ResidenciasPanel
                  residencias={residencias}
                  residentes={residentes}
                  onCreada={cargarTodo}
                />
              )}

              {seccion === 'accesos' && <AccesosPanel bitacora={bitacora} pases={pases} />}
            </>
          )}
        </main>
      </div>
    </div>
  );
}