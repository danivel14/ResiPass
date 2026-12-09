import { useEffect, useState } from 'react';
import { Download, Share, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { obtenerModoInstalacionPWA } from '../lib/pwa';

interface PWAInstallButtonProps {
  variante?: 'header' | 'card';
  mostrarGuiaManual?: boolean;
}

export default function PWAInstallButton({
  variante = 'header',
  mostrarGuiaManual = false,
}: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [guiaAbierta, setGuiaAbierta] = useState(false);

  const modo = obtenerModoInstalacionPWA({
    isInstalled,
    isInstallable,
    isIOS,
    mostrarGuiaManual,
  });

  useEffect(() => {
    if (!guiaAbierta) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setGuiaAbierta(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [guiaAbierta]);

  if (modo === 'oculto') return null;

  async function manejarClick() {
    if (modo === 'nativo') {
      await install();
      return;
    }
    setGuiaAbierta(true);
  }

  const claseBoton =
    variante === 'header'
      ? 'inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-[#3DCB78]/45 bg-[#167A3C]/25 px-2.5 text-xs font-semibold text-[#EAF1F1] transition-colors hover:bg-[#167A3C]/45 sm:px-3'
      : 'inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg border border-slate-300 bg-slate-50 px-3 text-sm font-semibold text-[#0F2A2E] transition-colors hover:border-[#167A3C] hover:bg-emerald-50/60';

  return (
    <>
      <button
        type="button"
        onClick={() => void manejarClick()}
        aria-label="Instalar aplicación ResiPass"
        className={claseBoton}
      >
        <Download aria-hidden="true" className="size-3.5 shrink-0" />
        <span>{variante === 'header' ? 'Instalar' : 'Instalar app en celular'}</span>
      </button>

      {guiaAbierta && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/60 p-4 backdrop-blur-xs sm:items-center"
          onClick={() => setGuiaAbierta(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="titulo-instalar-pwa"
            className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 text-left text-slate-900 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="flex size-10 items-center justify-center rounded-xl bg-[#0F2A2E] text-[#3DCB78]">
                  <Smartphone aria-hidden="true" className="size-5" />
                </span>
                <div>
                  <h2 id="titulo-instalar-pwa" className="text-base font-bold text-slate-900">
                    Instalar ResiPass en tu teléfono
                  </h2>
                  <p className="text-xs text-slate-500">
                    Acceso directo en pantalla de inicio sin tiendas ni apps extra.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setGuiaAbierta(false)}
                aria-label="Cerrar instrucciones de instalación"
                className="flex size-9 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900"
              >
                <X aria-hidden="true" className="size-4" />
              </button>
            </div>

            <div className="mt-5 space-y-4 text-sm text-slate-700">
              {modo === 'guia-ios' ? (
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                  <p className="flex items-center gap-1.5 font-semibold text-[#0F2A2E]">
                    <Share aria-hidden="true" className="size-4 text-[#167A3C]" />
                    En iPhone / iPad (Safari)
                  </p>
                  <ol className="mt-2 list-decimal space-y-1.5 pl-5 text-xs leading-relaxed text-slate-600">
                    <li>
                      Toca el botón <strong>Compartir</strong> en la barra inferior de Safari.
                    </li>
                    <li>
                      Desliza y selecciona <strong>Agregar a inicio</strong>.
                    </li>
                    <li>
                      Confirma tocando <strong>Agregar</strong> en la esquina superior derecha.
                    </li>
                  </ol>
                </div>
              ) : (
                <>
                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                    <p className="font-semibold text-[#0F2A2E]">En Android (Chrome)</p>
                    <ol className="mt-2 list-decimal space-y-1.5 pl-5 text-xs leading-relaxed text-slate-600">
                      <li>Abre el enlace de ResiPass en Google Chrome.</li>
                      <li>
                        Toca el menú <strong>⋮</strong> (arriba a la derecha) y elige{' '}
                        <strong>Instalar app</strong> o <strong>Agregar a la pantalla principal</strong>.
                      </li>
                    </ol>
                  </div>

                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                    <p className="flex items-center gap-1.5 font-semibold text-[#0F2A2E]">
                      <Share aria-hidden="true" className="size-4 text-[#167A3C]" />
                      En iPhone / iPad (Safari)
                    </p>
                    <ol className="mt-2 list-decimal space-y-1.5 pl-5 text-xs leading-relaxed text-slate-600">
                      <li>Abre el enlace en Safari y toca <strong>Compartir</strong>.</li>
                      <li>
                        Selecciona <strong>Agregar a inicio</strong> y confirma con{' '}
                        <strong>Agregar</strong>.
                      </li>
                    </ol>
                  </div>
                </>
              )}
            </div>

            <button
              type="button"
              onClick={() => setGuiaAbierta(false)}
              className="mt-5 min-h-11 w-full rounded-xl bg-[#0F2A2E] text-sm font-semibold text-white transition-colors hover:bg-[#163a40]"
            >
              Entendido
            </button>
          </div>
        </div>
      )}
    </>
  );
}