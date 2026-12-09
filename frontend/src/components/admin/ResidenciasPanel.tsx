import { useState, type FormEvent } from 'react';
import { Plus } from 'lucide-react';
import { crearResidencia, type Residencia, type ResidentePerfil } from '../../lib/api';

type Props = {
  residencias: Residencia[];
  residentes: ResidentePerfil[];
  onCreada: () => Promise<void>;
};

export default function ResidenciasPanel({ residencias, residentes, onCreada }: Props) {
  const [mostrarForm, setMostrarForm] = useState(false);
  const [bloque, setBloque] = useState('');
  const [casa, setCasa] = useState('');
  const [telefono, setTelefono] = useState('');
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function alGuardar(e: FormEvent) {
    e.preventDefault();
    setGuardando(true);
    setError(null);
    try {
      await crearResidencia({
        bloque_poligono: bloque,
        numero_casa: casa,
        telefono_fijo_o_emergencia: telefono || undefined,
      });
      setBloque('');
      setCasa('');
      setTelefono('');
      setMostrarForm(false);
      await onCreada();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo registrar la residencia');
    } finally {
      setGuardando(false);
    }
  }

  return (
    <section aria-label="Padrón de residencias" className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className="text-sm text-slate-600">
          Total registradas:{' '}
          <span className="font-mono font-semibold tabular-nums text-slate-900">
            {residencias.length}
          </span>
        </p>
        <button
          type="button"
          onClick={() => {
            setMostrarForm((prev) => !prev);
            setError(null);
          }}
          className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg bg-[#167A3C] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#126430]"
        >
          <Plus aria-hidden="true" className="size-4" />
          {mostrarForm ? 'Cerrar formulario' : 'Nueva residencia'}
        </button>
      </div>

      {mostrarForm && (
        <form
          onSubmit={alGuardar}
          className="grid gap-4 rounded-xl border border-slate-200 bg-white p-5 sm:grid-cols-3 sm:items-end"
        >
          <label className="block text-sm font-medium text-slate-700">
            Bloque / Polígono
            <input
              type="text"
              required
              value={bloque}
              onChange={(e) => setBloque(e.target.value)}
              placeholder="Ej. Bloque D"
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-[#167A3C] focus:outline-none"
            />
          </label>
          <label className="block text-sm font-medium text-slate-700">
            Número de casa
            <input
              type="text"
              required
              value={casa}
              onChange={(e) => setCasa(e.target.value)}
              placeholder="Ej. 15"
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-[#167A3C] focus:outline-none"
            />
          </label>
          <label className="block text-sm font-medium text-slate-700">
            Teléfono fijo o emergencia
            <input
              type="tel"
              value={telefono}
              onChange={(e) => setTelefono(e.target.value)}
              placeholder="+502 2245-0000"
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-[#167A3C] focus:outline-none"
            />
          </label>

          {error && (
            <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800 sm:col-span-3">
              {error}
            </p>
          )}

          <div className="flex justify-end gap-2 sm:col-span-3">
            <button
              type="button"
              onClick={() => setMostrarForm(false)}
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={guardando}
              className="rounded-lg bg-[#167A3C] px-4 py-2 text-sm font-semibold text-white hover:bg-[#126430] disabled:opacity-60"
            >
              {guardando ? 'Guardando...' : 'Guardar residencia'}
            </button>
          </div>
        </form>
      )}

      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
              <th className="px-5 py-3">Bloque / Polígono</th>
              <th className="px-4 py-3">Casa</th>
              <th className="px-4 py-3">Teléfono de emergencia</th>
              <th className="px-5 py-3 text-right">Residentes asignados</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {residencias.map((res) => {
              const totalRes = residentes.filter((r) => r.residencia_id === res.id).length;
              return (
                <tr key={res.id} className="hover:bg-slate-50/70">
                  <td className="px-5 py-3.5 font-semibold text-slate-900">
                    {res.bloque_poligono}
                  </td>
                  <td className="px-4 py-3.5 font-mono tabular-nums text-slate-800">
                    Casa {res.numero_casa}
                  </td>
                  <td className="px-4 py-3.5 font-mono text-xs tabular-nums text-slate-600">
                    {res.telefono_fijo_o_emergencia ?? 'Sin teléfono'}
                  </td>
                  <td className="px-5 py-3.5 text-right font-mono tabular-nums text-slate-700">
                    {totalRes}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}