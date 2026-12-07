import { useState } from 'react';
import Encabezado from '../components/Encabezado';
import TarjetaPase from './TarjetaPase';

const PIN_DEMO_VALIDO = '123456';

export default function Guardia() {
  const [pin, setPin] = useState('');
  const [resultado, setResultado] = useState<boolean | null>(null);

  function agregarDigito(digito: string) {
    setPin((actual) => (actual.length < 6 ? actual + digito : actual));
    setResultado(null);
  }

  function borrarDigito() {
    setPin((actual) => actual.slice(0, -1));
    setResultado(null);
  }

  function validarPin() {
    if (pin.length === 6) {
      setResultado(pin === PIN_DEMO_VALIDO);
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Encabezado />
      <main className="mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-10">
        <div className="mb-6">
          <p className="text-sm font-semibold uppercase tracking-wider text-emerald-700">
            Control de acceso
          </p>
          <h2 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">Validar pase</h2>
          <p className="mt-2 text-slate-600">Ingresa el PIN de 6 dígitos del visitante.</p>
        </div>

        <div className="grid gap-6 md:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)] md:items-start">
          <section
            aria-label="Teclado para ingresar el PIN"
            className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6"
          >
            <div className="mb-5 flex items-center justify-between">
              <h3 className="font-semibold">PIN de acceso</h3>
              <button
                type="button"
                onClick={() => {
                  setPin('');
                  setResultado(null);
                }}
                className="rounded-lg px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
              >
                Limpiar
              </button>
            </div>

            <div
              aria-label={`${pin.length} de 6 dígitos ingresados`}
              aria-live="polite"
              className="mb-5 flex justify-center gap-2 rounded-xl bg-slate-50 px-3 py-5 sm:gap-3 sm:py-6"
            >
              {Array.from({ length: 6 }, (_, index) => (
                <span
                  key={index}
                  className={`flex size-10 items-center justify-center rounded-lg border-2 text-xl font-bold sm:size-12 ${
                    pin[index]
                      ? 'border-emerald-600 bg-white text-slate-900'
                      : 'border-slate-200 bg-white text-slate-300'
                  }`}
                >
                  {pin[index] ? '•' : ''}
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
                  className="min-h-14 rounded-xl border border-slate-200 bg-white text-2xl font-semibold shadow-sm transition hover:border-emerald-500 hover:bg-emerald-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 active:bg-emerald-100"
                >
                  {digito}
                </button>
              ))}
              <span aria-hidden="true" />
              <button
                type="button"
                onClick={() => agregarDigito('0')}
                aria-label="Ingresar 0"
                className="min-h-14 rounded-xl border border-slate-200 bg-white text-2xl font-semibold shadow-sm transition hover:border-emerald-500 hover:bg-emerald-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 active:bg-emerald-100"
              >
                0
              </button>
              <button
                type="button"
                onClick={borrarDigito}
                aria-label="Borrar último dígito"
                className="flex min-h-14 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 shadow-sm transition hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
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

            <button
              type="button"
              onClick={validarPin}
              disabled={pin.length !== 6}
              className="mt-5 min-h-14 w-full rounded-xl bg-emerald-700 px-5 text-lg font-bold text-white shadow-sm transition hover:bg-emerald-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 disabled:cursor-not-allowed disabled:bg-slate-300"
            >
              Validar
            </button>
            <p className="mt-3 text-center text-xs text-slate-500">
              PIN de prueba válido: <span className="font-semibold">123456</span>
            </p>
          </section>

          <section aria-live="polite" aria-label="Resultado de validación">
            {resultado === null ? (
              <div className="flex min-h-48 flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-white p-6 text-center sm:min-h-64">
                <span className="mb-3 flex size-12 items-center justify-center rounded-full bg-slate-100 text-slate-500">
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    className="size-6"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4m0 4h.01M4.93 19h14.14a1.5 1.5 0 0 0 1.3-2.25L13.3 4.5a1.5 1.5 0 0 0-2.6 0L3.63 16.75A1.5 1.5 0 0 0 4.93 19Z" />
                  </svg>
                </span>
                <h3 className="font-semibold text-slate-800">Esperando validación</h3>
                <p className="mt-1 max-w-xs text-sm text-slate-500">
                  El resultado del pase aparecerá aquí.
                </p>
              </div>
            ) : (
              <TarjetaPase
                nombreVisitante={resultado ? 'María Fernanda López' : 'Visitante no registrado'}
                casaDestino={resultado ? 'Bloque B · Casa 24' : 'Destino no disponible'}
                valido={resultado}
              />
            )}
          </section>
        </div>
      </main>
    </div>
  );
}
