export function calcularResumen(invitados) {
  const r = {
    familias: invitados.length,
    lugares: 0,
    personasConfirmadas: 0,
    lugaresLiberados: 0,
    lugaresPendientes: 0,
    familias_confirmado: 0,
    familias_pendiente: 0,
    familias_no_asiste: 0,
    sinEnviar: 0,
  }
  for (const i of invitados) {
    r.lugares += i.lugares
    r[`familias_${i.estado}`] += 1
    if (!i.enviada_en) r.sinEnviar += 1
    if (i.estado === 'confirmado') {
      r.personasConfirmadas += i.confirmados
      r.lugaresLiberados += i.lugares - i.confirmados
    } else if (i.estado === 'no_asiste') {
      r.lugaresLiberados += i.lugares
    } else {
      r.lugaresPendientes += i.lugares
    }
  }
  return r
}

const pct = (n, total) => (total ? `${(n / total) * 100}%` : '0%')

export default function Resumen({ invitados }) {
  const r = calcularResumen(invitados)

  return (
    <section className="resumen" aria-label="Resumen de confirmaciones">
      <div className="resumen-cifra">
        <p className="resumen-grande">
          {r.personasConfirmadas}
          <span> de {r.lugares}</span>
        </p>
        <p className="resumen-sub">personas confirmadas</p>
      </div>

      <div className="resumen-detalle">
        <div className="barra" role="img"
          aria-label={`${r.personasConfirmadas} confirmados, ${r.lugaresPendientes} pendientes, ${r.lugaresLiberados} liberados`}>
          <span className="barra-confirmados" style={{ width: pct(r.personasConfirmadas, r.lugares) }} />
          <span className="barra-pendientes" style={{ width: pct(r.lugaresPendientes, r.lugares) }} />
          <span className="barra-liberados" style={{ width: pct(r.lugaresLiberados, r.lugares) }} />
        </div>

        <dl className="leyenda">
          <div>
            <dt><i className="punto punto-confirmados" />Confirmaron</dt>
            <dd>{r.familias_confirmado} familias</dd>
          </div>
          <div>
            <dt><i className="punto punto-pendientes" />Pendientes</dt>
            <dd>{r.familias_pendiente} familias, {r.lugaresPendientes} lugares</dd>
          </div>
          <div>
            <dt><i className="punto punto-liberados" />Lugares liberados</dt>
            <dd>{r.lugaresLiberados} ({r.familias_no_asiste} familias no asisten)</dd>
          </div>
          <div>
            <dt>Invitaciones sin enviar</dt>
            <dd>{r.sinEnviar} de {r.familias}</dd>
          </div>
        </dl>
      </div>
    </section>
  )
}
