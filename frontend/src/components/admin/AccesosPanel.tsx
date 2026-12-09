import { useState } from 'react';
import type { BitacoraAcceso, PaseVisita } from '../../lib/api';
import { formatearFechaHora } from '../../lib/formato';

type Props = {
  bitacora: BitacoraAcceso[];
  pases: PaseVisita[];
};

const ESTADO_PASE_TEXTO: Record<PaseVisita['estado'], { label: string; clase: string }> = {
  ACTIVO: { label: 'Activo', clase: 'text-emerald-700 font-semibold' },
  USADO: { label: 'Usado', clase: 'text-slate-600 font-medium' },
  REVOCADO: { label: 'Revocado', clase: 'text-red-700 font-medium' },
  VENCIDO: { label: 'Vencido', clase: 'text-amber-700 font-medium' },
};

export default function AccesosPanel({ bitacora, pases }: Props) {
  const [vista, setVista] = useState<'bitacora' | 'pases'>('bitacora');

  return (
    <section aria-label="Control de pases y bitácora de accesos" className="space-y-5">
      <div
        role="tablist"
        aria-label="Cambiar entre bitácora y pases"
        className="inline-flex items-center gap-1 rounded-lg bg-slate-100 p-1"
      >
        <button
          type="button"
          role="tab"
          aria-selected={vista === 'bitacora'}
          onClick={() => setVista('bitacora')}
          className={`whitespace-nowrap rounded-md px-3.5 py-1.5 text-sm font-medium transition-colors ${
            vista === 'bitacora'
              ? 'bg-white text-slate-900 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Bitácora de garita{' '}
          <span className="ml-1 font-mono text-xs tabular-nums text-slate-500">
            {bitacora.length}
          </span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={vista === 'pases'}
          onClick={() => setVista('pases')}
          className={`whitespace-nowrap rounded-md px-3.5 py-1.5 text-sm font-medium transition-colors ${
            vista === 'pases'
              ? 'bg-white text-slate-900 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Pases emitidos{' '}
          <span className="ml-1 font-mono text-xs tabular-nums text-slate-500">{pases.length}</span>
        </button>
      </div>

      {vista === 'bitacora' ? (
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                <th className="px-5 py-3">Visitante</th>
                <th className="px-4 py-3">Destino</th>
                <th className="px-4 py-3">PIN</th>
                <th className="px-4 py-3">Guardia</th>
                <th className="px-4 py-3">Resultado</th>
                <th className="px-5 py-3 text-right">Fecha y hora</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {bitacora.map((item) => (
                <tr key={item.id} className="hover:bg-slate-50/70">
                  <td className="px-5 py-3.5 font-medium text-slate-900">
                    {item.nombre_visitante}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3.5 text-slate-700">
                    {item.casa_destino}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3.5 font-mono text-xs tabular-nums text-slate-700">
                    {item.pin_ingresado}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3.5 text-slate-600">
                    {item.guardia_nombre}
                  </td>
                  <td
                    className={`whitespace-nowrap px-4 py-3.5 font-semibold ${
                      item.resultado === 'AUTORIZADO' ? 'text-emerald-700' : 'text-red-700'
                    }`}
                  >
                    {item.resultado === 'AUTORIZADO' ? 'Autorizado' : 'Denegado'}
                  </td>
                  <td className="whitespace-nowrap px-5 py-3.5 text-right font-mono text-xs tabular-nums text-slate-500">
                    {formatearFechaHora(item.registrado_en)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                <th className="px-5 py-3">Visitante</th>
                <th className="px-4 py-3">Emitido por</th>
                <th className="px-4 py-3">Destino</th>
                <th className="px-4 py-3">PIN</th>
                <th className="px-4 py-3">Estado</th>
                <th className="px-5 py-3 text-right">Vigencia</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {pases.map((pase) => {
                const st = ESTADO_PASE_TEXTO[pase.estado];
                return (
                  <tr key={pase.id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3.5 font-medium text-slate-900">
                      {pase.nombre_visitante}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 text-slate-700">
                      {pase.residente_nombre}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 text-slate-700">
                      {pase.casa_destino}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 font-mono text-xs font-semibold tabular-nums text-slate-900">
                      {pase.pin}
                    </td>
                    <td className={`whitespace-nowrap px-4 py-3.5 ${st.clase}`}>{st.label}</td>
                    <td className="whitespace-nowrap px-5 py-3.5 text-right font-mono text-xs tabular-nums text-slate-500">
                      {formatearFechaHora(pase.expira_en)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}