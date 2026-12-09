import { useEffect, useState, type FormEvent } from 'react';
import { KeyRound, LogOut, PlusCircle, UserRound } from 'lucide-react';
import { useAuth } from '../auth/AuthContext';
import PWAInstallButton from '../components/PWAInstallButton';
import {
  actualizarMiPerfil,
  crearMiPase,
  getMiPerfil,
  getMisPases,
  revocarMiPase,
  type PaseVisita,
  type ResidentePerfil,
} from '../lib/api';
import { formatearFechaHora } from '../lib/formato';

type TabResidente = 'pases' | 'nuevo' | 'perfil';

const ESTADO_PASE: Record<PaseVisita['estado'], { label: string; clase: string }> = {
  ACTIVO: { label: 'Activo', clase: 'text-emerald-700 font-semibold' },
  USADO: { label: 'Usado', clase: 'text-slate-600 font-medium' },
  REVOCADO: { label: 'Revocado', clase: 'text-red-700 font-medium' },
  VENCIDO: { label: 'Vencido', clase: 'text-amber-700 font-medium' },
};

export default function Residente() {
  const { logout, recargarUsuario } = useAuth();
  const [tab, setTab] = useState<TabResidente>('pases');
  const [perfil, setPerfil] = useState<ResidentePerfil | null>(null);
  const [pases, setPases] = useState<PaseVisita[]>([]);
  const [cargando, setCargando] = useState(true);
  const [errorGeneral, setErrorGeneral] = useState<string | null>(null);

  // Estado formulario de perfil
  const [nombre, setNombre] = useState('');
  const [telefono, setTelefono] = useState('');
  const [telefonoEmergencia, setTelefonoEmergencia] = useState('');
  const [placaVehiculo, setPlacaVehiculo] = useState('');
  const [guardandoPerfil, setGuardandoPerfil] = useState(false);
  const [mensajePerfil, setMensajePerfil] = useState<{ tipo: 'ok' | 'error'; texto: string } | null>(
    null,
  );

  // Estado formulario de nuevo pase
  const [visitante, setVisitante] = useState('');
  const [docVisitante, setDocVisitante] = useState('');
  const [placaVisitante, setPlacaVisitante] = useState('');
  const [horasVigencia, setHorasVigencia] = useState(24);
  const [creandoPase, setCreandoPase] = useState(false);
  const [paseRecienCreado, setPaseRecienCreado] = useState<PaseVisita | null>(null);
  const [errorPase, setErrorPase] = useState<string | null>(null);

  useEffect(() => {
    let activo = true;
    Promise.all([getMiPerfil(), getMisPases()])
      .then(([perfilData, pasesData]) => {
        if (!activo) return;
        setPerfil(perfilData);
        setNombre(perfilData.nombre_completo);
        setTelefono(perfilData.telefono);
        setTelefonoEmergencia(perfilData.telefono_emergencia ?? '');
        setPlacaVehiculo(perfilData.placa_vehiculo ?? '');
        setPases(pasesData);
        setErrorGeneral(null);
      })
      .catch((e: unknown) => {
        if (!activo) return;
        setErrorGeneral(e instanceof Error ? e.message : 'No se pudo cargar tu información');
      })
      .finally(() => {
        if (activo) setCargando(false);
      });
    return () => {
      activo = false;
    };
  }, []);

  async function guardarPerfil(e: FormEvent) {
    e.preventDefault();
    setGuardandoPerfil(true);
    setMensajePerfil(null);
    try {
      const actualizado = await actualizarMiPerfil({
        nombre_completo: nombre,
        telefono,
        telefono_emergencia: telefonoEmergencia || undefined,
        placa_vehiculo: placaVehiculo || undefined,
      });
      setPerfil(actualizado);
      await recargarUsuario();
      setMensajePerfil({
        tipo: 'ok',
        texto: 'Perfil actualizado. Tus nuevos datos ya son visibles para la administración.',
      });
    } catch (err) {
      setMensajePerfil({
        tipo: 'error',
        texto: err instanceof Error ? err.message : 'No se pudieron guardar los cambios',
      });
    } finally {
      setGuardandoPerfil(false);
    }
  }

  async function generarPase(e: FormEvent) {
    e.preventDefault();
    setCreandoPase(true);
    setErrorPase(null);
    try {
      const creado = await crearMiPase({
        nombre_visitante: visitante,
        documento_visitante: docVisitante || undefined,
        placa_visitante: placaVisitante || undefined,
        horas_vigencia: horasVigencia,
      });
      setPaseRecienCreado(creado);
      setPases((prev) => [creado, ...prev]);
      setVisitante('');
      setDocVisitante('');
      setPlacaVisitante('');
      setHorasVigencia(24);
    } catch (err) {
      setErrorPase(err instanceof Error ? err.message : 'No se pudo generar el pase');
    } finally {
      setCreandoPase(false);
    }
  }

  async function manejarRevocar(paseId: string) {
    try {
      const actualizado = await revocarMiPase(paseId);
      setPases((prev) => prev.map((p) => (p.id === paseId ? actualizado : p)));
    } catch (err) {
      setErrorGeneral(err instanceof Error ? err.message : 'No se pudo revocar el pase');
    }
  }

  const pasesActivos = pases.filter((p) => p.estado === 'ACTIVO').length;

  return (
    <div className="min-h-screen bg-slate-50 pb-20 text-slate-900 md:pb-10">
      {/* Barra superior compacta (56px) */}
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-2 border-b border-slate-200 bg-[#0F2A2E] px-4 text-[#EAF1F1] sm:px-6">
        <div className="flex items-center gap-2.5">
          <span className="text-lg font-extrabold tracking-tight whitespace-nowrap">
            Resi<span className="text-[#3DCB78]">Pass</span>
          </span>
          <span className="hidden text-xs font-medium text-[#EAF1F1]/75 whitespace-nowrap sm:inline">
            App Móvil · Residente
          </span>
        </div>
        <div className="flex items-center gap-2">
          <PWAInstallButton variante="header" mostrarGuiaManual />
          <button
            type="button"
            onClick={logout}
            aria-label="Cerrar sesión"
            className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-white/25 px-3 text-xs font-semibold text-[#EAF1F1] transition-colors hover:bg-white/10"
          >
            <LogOut aria-hidden="true" className="size-3.5" />
            Salir
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-5 sm:px-6 sm:py-8">
        {/* Resumen de vivienda + tabs de escritorio */}
        <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-sm font-medium text-[#167A3C]">
              {perfil?.bloque_poligono && perfil?.numero_casa
                ? `${perfil.bloque_poligono} · Casa ${perfil.numero_casa}`
                : 'Cuenta de residente'}
            </p>
            <h1 className="mt-0.5 text-2xl font-bold tracking-tight text-slate-900">
              {perfil ? `Hola, ${perfil.nombre_completo}` : 'Mi acceso residencial'}
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Pases activos:{' '}
              <span className="font-mono font-semibold tabular-nums text-slate-900">
                {pasesActivos}
              </span>
              {perfil?.placa_vehiculo && (
                <>
                  <span aria-hidden="true" className="mx-2 text-slate-300">
                    ·
                  </span>
                  Vehículo: <span className="font-mono text-slate-800">{perfil.placa_vehiculo}</span>
                </>
              )}
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Secciones de residente"
            className="hidden items-center gap-1 rounded-lg bg-slate-200/70 p-1 md:inline-flex"
          >
            {(
              [
                { id: 'pases', label: 'Mis pases' },
                { id: 'nuevo', label: 'Nuevo pase' },
                { id: 'perfil', label: 'Mi perfil' },
              ] as const
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={tab === item.id}
                onClick={() => setTab(item.id)}
                className={`whitespace-nowrap rounded-md px-4 py-2 text-sm font-semibold transition-colors ${
                  tab === item.id
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        {errorGeneral && (
          <div
            role="alert"
            className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
          >
            {errorGeneral}
          </div>
        )}

        {cargando ? (
          <div className="space-y-3">
            <div className="h-28 animate-pulse rounded-2xl border border-slate-200 bg-white" />
            <div className="h-28 animate-pulse rounded-2xl border border-slate-200 bg-white" />
          </div>
        ) : (
          <>
            {tab === 'pases' && (
              <section aria-label="Listado de pases de visita" className="space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-semibold text-slate-900">Mis pases de visita</h2>
                  <button
                    type="button"
                    onClick={() => {
                      setPaseRecienCreado(null);
                      setTab('nuevo');
                    }}
                    className="inline-flex min-h-11 items-center gap-1.5 rounded-xl bg-[#167A3C] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#126430]"
                  >
                    <PlusCircle aria-hidden="true" className="size-4" />
                    Generar pase
                  </button>
                </div>

                {pases.length === 0 ? (
                  <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center">
                    <p className="font-semibold text-slate-800">Aún no has creado pases</p>
                    <p className="mt-1 text-sm text-slate-500">
                      Genera un PIN temporal de 6 dígitos para autorizar el ingreso de tus visitas.
                    </p>
                  </div>
                ) : (
                  <ul className="grid gap-4 md:grid-cols-2">
                    {pases.map((pase) => {
                      const st = ESTADO_PASE[pase.estado];
                      return (
                        <li
                          key={pase.id}
                          className="rounded-2xl border border-slate-200 bg-white p-5"
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div className="min-w-0">
                              <p className={`text-xs ${st.clase}`}>{st.label}</p>
                              <h3 className="mt-0.5 truncate text-base font-bold text-slate-900">
                                {pase.nombre_visitante}
                              </h3>
                              <p className="text-xs text-slate-500">
                                {pase.casa_destino} · Vence{' '}
                                <span className="tabular-nums">
                                  {formatearFechaHora(pase.expira_en)}
                                </span>
                              </p>
                            </div>
                            <div className="text-right">
                              <p className="text-xs text-slate-500">PIN</p>
                              <p className="font-mono text-2xl font-bold tracking-widest tabular-nums text-[#0F2A2E]">
                                {pase.pin}
                              </p>
                            </div>
                          </div>

                          {(pase.documento_visitante || pase.placa_visitante) && (
                            <p className="mt-3 border-t border-slate-100 pt-3 text-xs text-slate-600">
                              {pase.documento_visitante && (
                                <span>
                                  Doc:{' '}
                                  <span className="font-mono">{pase.documento_visitante}</span>
                                </span>
                              )}
                              {pase.documento_visitante && pase.placa_visitante && (
                                <span aria-hidden="true" className="mx-2 text-slate-300">
                                  ·
                                </span>
                              )}
                              {pase.placa_visitante && (
                                <span>
                                  Placa: <span className="font-mono">{pase.placa_visitante}</span>
                                </span>
                              )}
                            </p>
                          )}

                          {pase.estado === 'ACTIVO' && (
                            <div className="mt-4 flex justify-end border-t border-slate-100 pt-3">
                              <button
                                type="button"
                                onClick={() => void manejarRevocar(pase.id)}
                                className="min-h-10 rounded-lg px-3 text-xs font-semibold text-red-700 hover:bg-red-50"
                              >
                                Revocar pase
                              </button>
                            </div>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                )}
              </section>
            )}

            {tab === 'nuevo' && (
              <section
                aria-label="Generar nuevo pase de visita"
                className="grid gap-6 md:grid-cols-[minmax(0,1fr)_minmax(0,0.85fr)] md:items-start"
              >
                <form
                  onSubmit={generarPase}
                  className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6"
                >
                  <div>
                    <h2 className="text-lg font-bold text-slate-900">Nuevo pase de visita</h2>
                    <p className="mt-1 text-sm text-slate-600">
                      El PIN generado será validado en garita por el guardia de turno.
                    </p>
                  </div>

                  <label className="block text-sm font-medium text-slate-700">
                    Nombre del visitante
                    <input
                      type="text"
                      required
                      value={visitante}
                      onChange={(e) => setVisitante(e.target.value)}
                      placeholder="Ej. María Fernanda López"
                      className="mt-1.5 min-h-11 w-full rounded-xl border border-slate-300 px-3.5 text-sm text-slate-900 focus:border-[#167A3C] focus:outline-none"
                    />
                  </label>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <label className="block text-sm font-medium text-slate-700">
                      Documento (opcional)
                      <input
                        type="text"
                        value={docVisitante}
                        onChange={(e) => setDocVisitante(e.target.value)}
                        placeholder="DPI / Licencia"
                        className="mt-1.5 min-h-11 w-full rounded-xl border border-slate-300 px-3.5 text-sm text-slate-900 focus:border-[#167A3C] focus:outline-none"
                      />
                    </label>
                    <label className="block text-sm font-medium text-slate-700">
                      Placa vehículo (opcional)
                      <input
                        type="text"
                        value={placaVisitante}
                        onChange={(e) => setPlacaVisitante(e.target.value)}
                        placeholder="P-123ABC"
                        className="mt-1.5 min-h-11 w-full rounded-xl border border-slate-300 px-3.5 text-sm uppercase text-slate-900 focus:border-[#167A3C] focus:outline-none"
                      />
                    </label>
                  </div>

                  <label className="block text-sm font-medium text-slate-700">
                    Vigencia del pase
                    <select
                      value={horasVigencia}
                      onChange={(e) => setHorasVigencia(Number(e.target.value))}
                      className="mt-1.5 min-h-11 w-full rounded-xl border border-slate-300 bg-white px-3.5 text-sm text-slate-900 focus:border-[#167A3C] focus:outline-none"
                    >
                      <option value={4}>4 horas</option>
                      <option value={12}>12 horas</option>
                      <option value={24}>24 horas</option>
                      <option value={48}>48 horas</option>
                    </select>
                  </label>

                  {errorPase && (
                    <p className="rounded-xl bg-red-50 px-3.5 py-2.5 text-sm text-red-800">
                      {errorPase}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={creandoPase}
                    className="min-h-12 w-full rounded-xl bg-[#167A3C] px-4 text-sm font-bold text-white transition-colors hover:bg-[#126430] disabled:opacity-60"
                  >
                    {creandoPase ? 'Generando PIN...' : 'Generar PIN de acceso'}
                  </button>
                </form>

                <div className="rounded-2xl border border-slate-200 bg-white p-6">
                  {paseRecienCreado ? (
                    <div className="space-y-4 text-center">
                      <p className="text-xs font-semibold text-emerald-700">
                        Pase generado correctamente
                      </p>
                      <p
                        data-testid="pin-generado"
                        className="font-mono text-4xl font-extrabold tracking-[0.2em] tabular-nums text-[#0F2A2E]"
                      >
                        {paseRecienCreado.pin}
                      </p>
                      <p className="text-sm font-semibold text-slate-900">
                        {paseRecienCreado.nombre_visitante}
                      </p>
                      <p className="text-xs text-slate-500">
                        Comparte este PIN de 6 dígitos con tu visitante. Vence el{' '}
                        {formatearFechaHora(paseRecienCreado.expira_en)}.
                      </p>
                      <button
                        type="button"
                        onClick={() => setTab('pases')}
                        className="min-h-11 w-full rounded-xl border border-slate-300 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                      >
                        Ver todos mis pases
                      </button>
                    </div>
                  ) : (
                    <div className="py-6 text-center">
                      <p className="font-semibold text-slate-800">PIN listo al instante</p>
                      <p className="mt-1 text-sm text-slate-500">
                        Al completar el formulario aparecerá aquí el código numérico de 6 dígitos
                        para entregar en garita.
                      </p>
                    </div>
                  )}
                </div>
              </section>
            )}

            {tab === 'perfil' && perfil && (
              <section
                aria-label="Perfil e información del residente"
                className="grid gap-6 md:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] md:items-start"
              >
                <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
                  <h2 className="text-base font-bold text-slate-900">Información asignada</h2>
                  <p className="mt-1 text-xs text-slate-500">
                    Estos datos son administrados por la junta del condominio.
                  </p>

                  <dl className="mt-5 space-y-4 border-t border-slate-100 pt-4 text-sm">
                    <div>
                      <dt className="text-xs text-slate-500">Residencia</dt>
                      <dd className="mt-0.5 font-semibold text-slate-900">
                        {perfil.bloque_poligono && perfil.numero_casa
                          ? `${perfil.bloque_poligono} · Casa ${perfil.numero_casa}`
                          : 'Sin asignar'}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-slate-500">Correo registrado</dt>
                      <dd className="mt-0.5 text-slate-800">{perfil.correo}</dd>
                    </div>
                    <div>
                      <dt className="text-xs text-slate-500">Última actualización</dt>
                      <dd className="mt-0.5 font-mono text-xs tabular-nums text-slate-600">
                        {formatearFechaHora(perfil.actualizado_en)}
                      </dd>
                    </div>
                  </dl>
                </div>

                <form
                  onSubmit={guardarPerfil}
                  className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6"
                >
                  <div>
                    <h2 className="text-base font-bold text-slate-900">Actualizar mis datos</h2>
                    <p className="mt-1 text-sm text-slate-600">
                      Mantén tu teléfono y placa al día; el administrador verá los cambios al
                      instante.
                    </p>
                  </div>

                  <label className="block text-sm font-medium text-slate-700">
                    Nombre completo
                    <input
                      type="text"
                      required
                      value={nombre}
                      onChange={(e) => setNombre(e.target.value)}
                      className="mt-1.5 min-h-11 w-full rounded-xl border border-slate-300 px-3.5 text-sm text-slate-900 focus:border-[#167A3C] focus:outline-none"
                    />
                  </label>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <label className="block text-sm font-medium text-slate-700">
                      Teléfono principal
                      <input
                        type="tel"
                        required
                        value={telefono}
                        onChange={(e) => setTelefono(e.target.value)}
                        className="mt-1.5 min-h-11 w-full rounded-xl border border-slate-300 px-3.5 font-mono text-sm text-slate-900 focus:border-[#167A3C] focus:outline-none"
                      />
                    </label>

                    <label className="block text-sm font-medium text-slate-700">
                      Teléfono de emergencia
                      <input
                        type="tel"
                        value={telefonoEmergencia}
                        onChange={(e) => setTelefonoEmergencia(e.target.value)}
                        placeholder="+502 2245-0000"
                        className="mt-1.5 min-h-11 w-full rounded-xl border border-slate-300 px-3.5 font-mono text-sm text-slate-900 focus:border-[#167A3C] focus:outline-none"
                      />
                    </label>
                  </div>

                  <label className="block text-sm font-medium text-slate-700">
                    Placa de vehículo
                    <input
                      type="text"
                      value={placaVehiculo}
                      onChange={(e) => setPlacaVehiculo(e.target.value)}
                      placeholder="Ej. P-482JKL"
                      className="mt-1.5 min-h-11 w-full rounded-xl border border-slate-300 px-3.5 font-mono text-sm uppercase text-slate-900 focus:border-[#167A3C] focus:outline-none"
                    />
                  </label>

                  {mensajePerfil && (
                    <div
                      role="status"
                      className={`rounded-xl border px-3.5 py-2.5 text-sm ${
                        mensajePerfil.tipo === 'ok'
                          ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                          : 'border-red-200 bg-red-50 text-red-800'
                      }`}
                    >
                      {mensajePerfil.texto}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={guardandoPerfil}
                    className="min-h-12 w-full rounded-xl bg-[#167A3C] px-4 text-sm font-bold text-white transition-colors hover:bg-[#126430] disabled:opacity-60"
                  >
                    {guardandoPerfil ? 'Guardando cambios...' : 'Guardar cambios'}
                  </button>
                </form>
              </section>
            )}
          </>
        )}
      </main>

      {/* Barra de navegación inferior móvil (64px) */}
      <nav
        aria-label="Navegación móvil de residente"
        className="fixed right-0 bottom-0 left-0 z-40 grid h-16 grid-cols-3 border-t border-slate-200 bg-white/95 backdrop-blur-md md:hidden"
      >
        <button
          type="button"
          onClick={() => setTab('pases')}
          className={`flex flex-col items-center justify-center gap-1 text-[11px] font-semibold ${
            tab === 'pases' ? 'text-[#167A3C]' : 'text-slate-500'
          }`}
        >
          <KeyRound aria-hidden="true" className="size-5" />
          Mis pases
        </button>
        <button
          type="button"
          onClick={() => setTab('nuevo')}
          className={`flex flex-col items-center justify-center gap-1 text-[11px] font-semibold ${
            tab === 'nuevo' ? 'text-[#167A3C]' : 'text-slate-500'
          }`}
        >
          <PlusCircle aria-hidden="true" className="size-5" />
          Nuevo pase
        </button>
        <button
          type="button"
          onClick={() => setTab('perfil')}
          className={`flex flex-col items-center justify-center gap-1 text-[11px] font-semibold ${
            tab === 'perfil' ? 'text-[#167A3C]' : 'text-slate-500'
          }`}
        >
          <UserRound aria-hidden="true" className="size-5" />
          Mi perfil
        </button>
      </nav>
    </div>
  );
}