import { useEffect, useState } from 'react';
import { ClipboardList, LogOut, ShieldCheck } from 'lucide-react';
import { useAuth } from '../auth/AuthContext';
import PWAInstallButton from '../components/PWAInstallButton';
import {
  getBitacoraGarita,
  validarPinVisita,
  type BitacoraAcceso,
  type ValidacionPaseResultado,
} from '../lib/api';
import { formatearFechaHora } from '../lib/formato';
import TarjetaPase from './TarjetaPase';

type TabGuardia = 'validar' | 'bitacora';

export default function Guardia() {
  const { usuario, logout } = useAuth();
  const [tab, setTab] = useState<TabGuardia>('validar');
  const [pin, setPin] = useState('');
  const [validando, setValidando] = useState(false);
  const [resultado, setResultado] = useState<ValidacionPaseResultado | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [bitacora, setBitacora] = useState<BitacoraAcceso[]>([]);

  useEffect(() => {
    let activo = true;
    getBitacoraGarita()
      .then((lista) => {
        if (activo) setBitacora(lista);
      })
      .catch(() => {
        // silencioso en carga inicial de historial
      });
    return () => {
      activo = false;
    };
  }, []);

  function agregarDigito(digito: string) {
    setPin((actual) => (actual.length < 6 ? actual + digito : actual));
    setResultado(null);
    setError(null);
  }

  function borrarDigito() {
    setPin((actual) => actual.slice(0, -1));
    setResultado(null);
    setError(null);
  }

  async function validarPin() {
    if (pin.length !== 6 || validando) return;
    setValidando(true);
    setError(null);
    try {
      const res = await validarPinVisita(pin);
      setResultado(res);
      setBitacora((prev) => [res.registro, ...prev]);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudo validar el PIN');
    } finally {
      setValidando(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 pb-20 text-slate-900 md:pb-10">
      {/* Barra superior compacta móvil (56px) */}
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-2 border-b border-slate-200 bg-[#0F2A2E] px-4 text-[#EAF1F1] sm:px-6">
        <div className="flex items-center gap-2.5">
          <span className="text-lg font-extrabold tracking-tight whitespace-nowrap">
            Resi<span className="text-[#3DCB78]">Pass</span>
          </span>
          <span className="hidden text-xs font-medium text-[#EAF1F1]/75 whitespace-nowrap sm:inline">
            App Móvil · Garita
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
        <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-sm font-medium text-[#167A3C]">
              Turno activo{usuario ? ` · ${usuario.nombre_completo}` : ''}
            </p>
            <h1 className="mt-0.5 text-2xl font-bold tracking-tight text-slate-900">
              {tab === 'validar' ? 'Validar pase de visitante' : 'Bitácora de garita'}
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              {tab === 'validar'
                ? 'Ingresa el PIN de 6 dígitos emitido por el residente para autorizar el ingreso.'
                : 'Registro en tiempo real de los últimos accesos validados y denegados.'}
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Secciones de guardia"
            className="hidden items-center gap-1 rounded-lg bg-slate-200/70 p-1 md:inline-flex"
          >
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'validar'}
              onClick={() => setTab('validar')}
              className={`whitespace-nowrap rounded-md px-4 py-2 text-sm font-semibold transition-colors ${
                tab === 'validar'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Validar PIN
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'bitacora'}
              onClick={() => setTab('bitacora')}
              className={`whitespace-nowrap rounded-md px-4 py-2 text-sm font-semibold transition-colors ${
                tab === 'bitacora'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Bitácora{' '}
              <span className="ml-1 font-mono text-xs tabular-nums text-slate-500">
                {bitacora.length}
              </span>
            </button>
          </div>
        </div>

        {tab === 'validar' && (
          <div className="grid gap-6 md:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)] md:items-start">
            <section
              aria-label="Teclado para ingresar el PIN"
              className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6"
            >
              <div className="mb-4 flex items-center justify-between">
                <h2 className="font-semibold text-slate-900">PIN de acceso</h2>
                <button
                  type="button"
                  onClick={() => {
                    setPin('');
                    setResultado(null);
                    setError(null);
                  }}
                  className="min-h-10 rounded-lg px-3 text-sm font-medium text-slate-600 hover:bg-slate-100"
                >
                  Limpiar
                </button>
              </div>

              <div
                aria-label={`${pin.length} de 6 dígitos ingresados`}
                aria-live="polite"
                className="mb-5 flex justify-center gap-2 rounded-xl bg-slate-50 px-3 py-5 sm:gap-3"
              >
                {Array.from({ length: 6 }, (_, index) => (
                  <span
                    key={index}
                    className={`flex size-11 items-center justify-center rounded-lg border-2 font-mono text-xl font-bold tabular-nums sm:size-12 ${
                      pin[index]
                        ? 'border-[#167A3C] bg-white text-slate-900'
                        : 'border-slate-200 bg-white text-slate-300'
                    }`}
                  >
                    {pin[index] ?? ''}
                  </span>
                ))}
              </div>

              <div className="grid grid-cols-3 gap-3">
                {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((digito) => (
                  <button
                    key={digito}
                    type="button"
                    onClick={() => agregarDigito(digito)}
                    aria-label={`Ingresar ${digito}`}
                    className="min-h-14 rounded-xl border border-slate-200 bg-white font-mono text-2xl font-semibold transition-colors hover:border-[#167A3C] hover:bg-emerald-50 active:bg-emerald-100"
                  >
                    {digito}
                  </button>
                ))}
                <span aria-hidden="true" />
                <button
                  type="button"
                  onClick={() => agregarDigito('0')}
                  aria-label="Ingresar 0"
                  className="min-h-14 rounded-xl border border-slate-200 bg-white font-mono text-2xl font-semibold transition-colors hover:border-[#167A3C] hover:bg-emerald-50 active:bg-emerald-100"
                >
                  0
                </button>
                <button
                  type="button"
                  onClick={borrarDigito}
                  aria-label="Borrar último dígito"
                  className="flex min-h-14 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 transition-colors hover:bg-slate-100"
                >
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    className="size-6"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 7 4 12l5 5h11V7H9Z" />
                    <path strokeLinecap="round" d="m13 10 4 4m0-4-4 4" />
                  </svg>
                </button>
              </div>

              {error && (
                <p className="mt-4 rounded-xl bg-red-50 px-3.5 py-2.5 text-sm text-red-800">
                  {error}
                </p>
              )}

              <button
                type="button"
                onClick={() => void validarPin()}
                disabled={pin.length !== 6 || validando}
                className="mt-5 min-h-14 w-full rounded-xl bg-[#167A3C] px-5 text-base font-bold text-white transition-colors hover:bg-[#126430] disabled:cursor-not-allowed disabled:bg-slate-300"
              >
                {validando ? 'Verificando...' : 'Validar'}
              </button>
            </section>

            <section
              aria-live="polite"
              aria-label="Resultado de validación"
              className={resultado !== null ? 'order-first md:order-none' : undefined}
            >
              {resultado === null ? (
                <div className="flex min-h-56 flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white p-6 text-center">
                  <ShieldCheck aria-hidden="true" className="mb-3 size-10 text-slate-400" />
                  <h2 className="font-semibold text-slate-800">Esperando validación</h2>
                  <p className="mt-1 max-w-xs text-sm text-slate-500">
                    El resultado de la verificación contra el servidor aparecerá aquí.
                  </p>
                </div>
              ) : (
                <TarjetaPase
                  nombreVisitante={resultado.nombre_visitante}
                  casaDestino={resultado.casa_destino}
                  valido={resultado.valido}
                />
              )}
            </section>
          </div>
        )}

        {tab === 'bitacora' && (
          <section
            aria-label="Historial de accesos en garita"
            className="overflow-hidden rounded-2xl border border-slate-200 bg-white"
          >
            {bitacora.length === 0 ? (
              <p className="p-8 text-center text-sm text-slate-500">
                Aún no hay movimientos registrados en este turno.
              </p>
            ) : (
              <ul className="divide-y divide-slate-200">
                {bitacora.map((item) => (
                  <li
                    key={item.id}
                    className="flex items-center justify-between gap-4 px-5 py-4"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-slate-900">
                        {item.nombre_visitante}
                      </p>
                      <p className="text-xs text-slate-500">
                        {item.casa_destino} · PIN{' '}
                        <span className="font-mono tabular-nums">{item.pin_ingresado}</span> ·{' '}
                        <span className="tabular-nums">
                          {formatearFechaHora(item.registrado_en)}
                        </span>
                      </p>
                    </div>
                    <span
                      className={`shrink-0 text-xs font-semibold ${
                        item.resultado === 'AUTORIZADO' ? 'text-emerald-700' : 'text-red-700'
                      }`}
                    >
                      {item.resultado === 'AUTORIZADO' ? 'Autorizado' : 'Denegado'}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        )}
      </main>

      {/* Barra de navegación inferior móvil (64px) */}
      <nav
        aria-label="Navegación móvil de guardia"
        className="fixed right-0 bottom-0 left-0 z-40 grid h-16 grid-cols-2 border-t border-slate-200 bg-white/95 backdrop-blur-md md:hidden"
      >
        <button
          type="button"
          onClick={() => setTab('validar')}
          className={`flex flex-col items-center justify-center gap-1 text-[11px] font-semibold ${
            tab === 'validar' ? 'text-[#167A3C]' : 'text-slate-500'
          }`}
        >
          <ShieldCheck aria-hidden="true" className="size-5" />
          Validar PIN
        </button>
        <button
          type="button"
          onClick={() => setTab('bitacora')}
          className={`flex flex-col items-center justify-center gap-1 text-[11px] font-semibold ${
            tab === 'bitacora' ? 'text-[#167A3C]' : 'text-slate-500'
          }`}
        >
          <ClipboardList aria-hidden="true" className="size-5" />
          Bitácora
        </button>
      </nav>
    </div>
  );
}