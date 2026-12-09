import { useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, CheckCircle2 } from 'lucide-react';
import {
  enviarSolicitudRegistro,
  getResidenciasPublicas,
  type ResidenciaPublica,
} from '../lib/api';

export default function Registro() {
  const [residencias, setResidencias] = useState<ResidenciaPublica[]>([]);
  const [nombre, setNombre] = useState('');
  const [correo, setCorreo] = useState('');
  const [telefono, setTelefono] = useState('');
  const [documento, setDocumento] = useState('');
  const [placa, setPlaca] = useState('');
  const [residenciaId, setResidenciaId] = useState('');
  const [notas, setNotas] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [enviada, setEnviada] = useState(false);

  useEffect(() => {
    getResidenciasPublicas()
      .then((lista) => {
        setResidencias(lista);
        if (lista[0]) setResidenciaId(lista[0].id);
      })
      .catch(() => setError('No se pudieron cargar las residencias disponibles'));
  }, []);

  async function alEnviar(e: FormEvent) {
    e.preventDefault();
    setEnviando(true);
    setError(null);
    try {
      await enviarSolicitudRegistro({
        nombre_completo: nombre,
        correo,
        telefono,
        documento_identidad: documento,
        placa_vehiculo: placa || undefined,
        residencia_id: residenciaId,
        notas: notas || undefined,
      });
      setEnviada(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo enviar la solicitud');
    } finally {
      setEnviando(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#0F2A2E] p-4 sm:p-6">
      <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl sm:p-8">
        <Link
          to="/login"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft aria-hidden="true" className="size-4" />
          Volver al inicio de sesión
        </Link>

        <h1 className="mt-4 text-2xl font-extrabold tracking-tight text-[#0F2A2E]">
          Solicitar registro en Resi<span className="text-[#167A3C]">Pass</span>
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Completa tus datos de residente. El administrador revisará tu solicitud desde el portal
          web para aprobar tu acceso móvil.
        </p>

        {enviada ? (
          <div className="mt-6 space-y-4 rounded-xl border border-emerald-200 bg-emerald-50 p-5 text-emerald-900">
            <div className="flex items-start gap-3">
              <CheckCircle2 aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-emerald-700" />
              <div>
                <h2 className="font-bold">Solicitud enviada correctamente</h2>
                <p className="mt-1 text-sm">
                  Tu solicitud quedó registrada en estado pendiente. Una vez que el administrador la
                  apruebe, podrás acceder desde la vista móvil de residente.
                </p>
              </div>
            </div>
            <Link
              to="/login"
              className="inline-flex min-h-11 w-full items-center justify-center rounded-lg bg-[#167A3C] px-4 text-sm font-semibold text-white hover:bg-[#126430]"
            >
              Regresar a iniciar sesión
            </Link>
          </div>
        ) : (
          <form onSubmit={alEnviar} className="mt-6 space-y-4">
            <label className="block text-sm font-medium text-slate-700">
              Nombre completo
              <input
                type="text"
                required
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                placeholder="Ej. María José Paredes"
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-[#167A3C] focus:outline-none"
              />
            </label>

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block text-sm font-medium text-slate-700">
                Correo electrónico
                <input
                  type="email"
                  required
                  value={correo}
                  onChange={(e) => setCorreo(e.target.value)}
                  placeholder="nombre@correo.com"
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-[#167A3C] focus:outline-none"
                />
              </label>

              <label className="block text-sm font-medium text-slate-700">
                Teléfono
                <input
                  type="tel"
                  required
                  value={telefono}
                  onChange={(e) => setTelefono(e.target.value)}
                  placeholder="+502 5555-1234"
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-[#167A3C] focus:outline-none"
                />
              </label>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block text-sm font-medium text-slate-700">
                Documento de identidad (DPI)
                <input
                  type="text"
                  required
                  value={documento}
                  onChange={(e) => setDocumento(e.target.value)}
                  placeholder="2948 51023 0101"
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-[#167A3C] focus:outline-none"
                />
              </label>

              <label className="block text-sm font-medium text-slate-700">
                Placa vehicular (opcional)
                <input
                  type="text"
                  value={placa}
                  onChange={(e) => setPlaca(e.target.value)}
                  placeholder="P-456ABC"
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm uppercase text-slate-900 focus:border-[#167A3C] focus:outline-none"
                />
              </label>
            </div>

            <label className="block text-sm font-medium text-slate-700">
              Residencia solicitada
              <select
                required
                value={residenciaId}
                onChange={(e) => setResidenciaId(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-[#167A3C] focus:outline-none"
              >
                {residencias.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.bloque_poligono} · Casa {r.numero_casa}
                  </option>
                ))}
              </select>
            </label>

            <label className="block text-sm font-medium text-slate-700">
              Notas para administración (opcional)
              <textarea
                rows={2}
                value={notas}
                onChange={(e) => setNotas(e.target.value)}
                placeholder="Propietario titular, inquilino o familiar..."
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-[#167A3C] focus:outline-none"
              />
            </label>

            {error && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-800">{error}</p>}

            <button
              type="submit"
              disabled={enviando || !residenciaId}
              className="min-h-11 w-full rounded-lg bg-[#167A3C] py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#126430] disabled:opacity-60"
            >
              {enviando ? 'Enviando solicitud...' : 'Enviar solicitud de registro'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}