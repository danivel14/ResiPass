type TarjetaPaseProps = {
  nombreVisitante: string;
  casaDestino: string;
  valido: boolean;
};

export default function TarjetaPase({
  nombreVisitante,
  casaDestino,
  valido,
}: TarjetaPaseProps) {
  const estilos = valido
    ? {
        contenedor: 'border-emerald-200 bg-emerald-50',
        icono: 'bg-emerald-100 text-emerald-700',
        etiqueta: 'text-emerald-800',
        titulo: 'Acceso autorizado',
        estado: 'VÁLIDO',
        descripcion: 'El visitante puede ingresar.',
      }
    : {
        contenedor: 'border-red-200 bg-red-50',
        icono: 'bg-red-100 text-red-700',
        etiqueta: 'text-red-800',
        titulo: 'Acceso denegado',
        estado: 'DENEGADO',
        descripcion: 'No se encontró un pase válido para este PIN.',
      };

  return (
    <article
      className={`overflow-hidden rounded-2xl border shadow-sm ${estilos.contenedor}`}
      aria-label={`Pase ${valido ? 'válido' : 'denegado'}`}
    >
      <div className="flex items-start gap-4 p-5 sm:p-6">
        <span className={`flex size-12 shrink-0 items-center justify-center rounded-full ${estilos.icono}`}>
          {valido ? (
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              className="size-6"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="m5 12 4 4L19 6" />
            </svg>
          ) : (
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              className="size-6"
            >
              <path strokeLinecap="round" d="m7 7 10 10M17 7 7 17" />
            </svg>
          )}
        </span>
        <div className="min-w-0 flex-1">
          <p className={`text-xs font-bold tracking-widest ${estilos.etiqueta}`}>{estilos.estado}</p>
          <h3 className={`mt-1 text-xl font-bold ${estilos.etiqueta}`}>{estilos.titulo}</h3>
          <p className="mt-1 text-sm text-slate-600">{estilos.descripcion}</p>
        </div>
      </div>

      <dl className="grid gap-4 border-t border-current/10 bg-white/70 px-5 py-5 sm:px-6">
        <div>
          <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Visitante
          </dt>
          <dd className="mt-1 break-words font-semibold text-slate-900">{nombreVisitante}</dd>
        </div>
        <div>
          <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Casa de destino
          </dt>
          <dd className="mt-1 font-semibold text-slate-900">{casaDestino}</dd>
        </div>
      </dl>
    </article>
  );
}