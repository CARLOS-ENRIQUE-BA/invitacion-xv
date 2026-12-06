import { useCallback, useEffect, useMemo, useState } from 'react'
import { supabase } from '../lib/supabase'
import { EVENTO, mensajeWhatsApp, urlInvitacion } from '../config'
import { formatearTelefono } from '../lib/telefono'
import { fechaCorta, sinAcentos } from '../lib/texto'
import { exportarExcel } from '../lib/excel'
import Resumen from '../components/Resumen'
import FormularioInvitado from '../components/FormularioInvitado'
import DialogoImportar from '../components/DialogoImportar'
import DialogoEnvioMasivo from '../components/DialogoEnvioMasivo'

const FILTROS = [
  { id: 'todos', nombre: 'Todos', fn: () => true },
  { id: 'pendiente', nombre: 'Pendientes', fn: (i) => i.estado === 'pendiente' },
  { id: 'confirmado', nombre: 'Confirmados', fn: (i) => i.estado === 'confirmado' },
  { id: 'no_asiste', nombre: 'No asisten', fn: (i) => i.estado === 'no_asiste' },
  { id: 'sin_enviar', nombre: 'Sin enviar', fn: (i) => !i.enviada_en },
  { id: 'sin_respuesta', nombre: 'Enviada sin respuesta', fn: (i) => i.enviada_en && i.estado === 'pendiente' },
]

const ESTADO = { pendiente: 'Pendiente', confirmado: 'Confirmó', no_asiste: 'No asiste' }

const Icono = ({ d }) => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>
)
const ICONOS = {
  whatsapp: 'M3 21l1.6-4.7A8.5 8.5 0 1 1 8 19.6L3 21zM9 9.5c0 3 2.5 5.5 5.5 5.5l1.2-1.5-2-1-1 .8c-1-.4-1.8-1.2-2.2-2.2l.8-1-1-2L9 9.5z',
  copiar: 'M9 9h10v10H9zM5 15V5h10',
  editar: 'M4 20h4L19 9l-4-4L4 16v4zM13 7l4 4',
  borrar: 'M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13',
}

export default function Panel() {
  const [invitados, setInvitados] = useState([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')
  const [busqueda, setBusqueda] = useState('')
  const [filtro, setFiltro] = useState('todos')
  const [editando, setEditando] = useState(null) // null | 'nuevo' | invitado
  const [importando, setImportando] = useState(false)
  const [envioMasivo, setEnvioMasivo] = useState(false)
  const [aviso, setAviso] = useState('')

  const cargar = useCallback(async () => {
    const { data, error } = await supabase.from('invitados').select('*').order('familia')
    if (error) setError(`No se pudo cargar la lista: ${error.message}`)
    else { setInvitados(data); setError('') }
    setCargando(false)
  }, [])

  useEffect(() => {
    cargar()
    const canal = supabase
      .channel('invitados-cambios')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'invitados' }, cargar)
      .subscribe()
    return () => { supabase.removeChannel(canal) }
  }, [cargar])

  useEffect(() => {
    if (!aviso) return
    const t = setTimeout(() => setAviso(''), 2800)
    return () => clearTimeout(t)
  }, [aviso])

  const conteos = useMemo(
    () => Object.fromEntries(FILTROS.map((f) => [f.id, invitados.filter(f.fn).length])),
    [invitados]
  )

  const visibles = useMemo(() => {
    const fn = FILTROS.find((f) => f.id === filtro).fn
    const q = sinAcentos(busqueda)
    const qDigitos = busqueda.replace(/\D/g, '')
    return invitados.filter((i) =>
      fn(i) && (!q || sinAcentos(i.familia).includes(q) || (qDigitos && i.telefono?.includes(qDigitos)))
    )
  }, [invitados, filtro, busqueda])

  async function enviarWhatsApp(inv) {
    if (!inv.telefono) return setAviso('Agrega un teléfono a esta familia para enviarle la invitación')
    const texto = mensajeWhatsApp(inv, urlInvitacion(inv.token))
    window.open(`https://wa.me/${inv.telefono}?text=${encodeURIComponent(texto)}`, '_blank', 'noopener')
    const { error } = await supabase
      .from('invitados').update({ enviada_en: new Date().toISOString() }).eq('id', inv.id)
    if (error) setAviso('Se abrió WhatsApp, pero no se pudo marcar como enviada')
  }

  async function copiarEnlace(inv) {
    try {
      await navigator.clipboard.writeText(urlInvitacion(inv.token))
      setAviso(`Enlace de ${inv.familia} copiado`)
    } catch {
      setAviso('Tu navegador no permitió copiar. Abre la invitación y copia la dirección.')
    }
  }

  async function eliminar(inv) {
    if (!window.confirm(`¿Eliminar a ${inv.familia}? Su enlace dejará de funcionar.`)) return
    const { error } = await supabase.from('invitados').delete().eq('id', inv.id)
    setAviso(error ? `No se pudo eliminar: ${error.message}` : `${inv.familia} eliminada`)
  }

  const terminar = (mensaje) => {
    setEditando(null)
    setImportando(false)
    setAviso(mensaje)
    cargar()
  }

  return (
    <div className="panel">
      <header className="panel-encabezado">
        <div>
          <p className="panel-evento">XV años de {EVENTO.quinceanera}</p>
          <h1>Invitados</h1>
        </div>
        <button className="btn btn-discreto" onClick={() => supabase.auth.signOut()}>Cerrar sesión</button>
      </header>

      {cargando ? (
        <p className="cargando">Cargando invitados…</p>
      ) : (
        <>
          {invitados.length > 0 && <Resumen invitados={invitados} />}

          <div className="herramientas">
            <input className="buscador" type="search" value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              placeholder="Buscar por nombre o teléfono" aria-label="Buscar familia" />
            <div className="herramientas-botones">
              <button className="btn" onClick={() => setImportando(true)}>Importar Excel</button>
              <button className="btn" onClick={() => setEnvioMasivo(true)} disabled={!invitados.length}>Envío masivo</button>
              <button className="btn" onClick={() => exportarExcel(invitados)} disabled={!invitados.length}>Exportar</button>
              <button className="btn btn-primario" onClick={() => setEditando('nuevo')}>Agregar familia</button>
            </div>
          </div>

          <div className="filtros" role="group" aria-label="Filtrar por estado">
            {FILTROS.map((f) => (
              <button key={f.id} aria-pressed={filtro === f.id}
                className={`chip ${filtro === f.id ? 'chip-activo' : ''}`} onClick={() => setFiltro(f.id)}>
                {f.nombre} <span className="chip-num">{conteos[f.id]}</span>
              </button>
            ))}
          </div>

          {error && <p className="error" role="alert">{error}</p>}

          {invitados.length === 0 ? (
            <div className="vacio">
              <h2>Empieza con tu lista de invitados</h2>
              <p>Importa tu Excel con nombre, teléfono y número de invitados, o agrega las familias una por una.</p>
              <button className="btn btn-primario" onClick={() => setImportando(true)}>Importar Excel</button>
            </div>
          ) : visibles.length === 0 ? (
            <p className="vacio-filtro">Ninguna familia coincide con esta búsqueda.</p>
          ) : (
            <ul className="lista" aria-label="Familias invitadas">
              <li className="fila fila-titulos" aria-hidden="true">
                <span>Familia</span><span>Teléfono</span><span>Lugares</span><span>Respuesta</span><span>Invitación</span><span />
              </li>
              {visibles.map((inv) => (
                <li key={inv.id} className="fila">
                  <div className="col-familia">
                    <strong>{inv.familia}</strong>
                    {inv.notas && <span className="nota">{inv.notas}</span>}
                  </div>
                  <div className="col-telefono">{formatearTelefono(inv.telefono)}</div>
                  <div className="col-lugares">
                    {inv.estado === 'confirmado'
                      ? <><strong>{inv.confirmados}</strong> de {inv.lugares}</>
                      : <>{inv.lugares} {inv.lugares === 1 ? 'lugar' : 'lugares'}</>}
                  </div>
                  <div className="col-estado">
                    <span className={`estado estado-${inv.estado}`}>{ESTADO[inv.estado]}</span>
                  </div>
                  <div className="col-envio">
                    {inv.enviada_en ? `Enviada ${fechaCorta(inv.enviada_en)}` : <span className="sin-enviar">Sin enviar</span>}
                  </div>
                  <div className="col-acciones">
                    <button className="btn-icono btn-whatsapp" onClick={() => enviarWhatsApp(inv)}
                      aria-label={`Enviar por WhatsApp a ${inv.familia}`} title="Enviar por WhatsApp">
                      <Icono d={ICONOS.whatsapp} />
                    </button>
                    <button className="btn-icono" onClick={() => copiarEnlace(inv)}
                      aria-label={`Copiar enlace de ${inv.familia}`} title="Copiar enlace">
                      <Icono d={ICONOS.copiar} />
                    </button>
                    <button className="btn-icono" onClick={() => setEditando(inv)}
                      aria-label={`Editar ${inv.familia}`} title="Editar">
                      <Icono d={ICONOS.editar} />
                    </button>
                    <button className="btn-icono btn-borrar" onClick={() => eliminar(inv)}
                      aria-label={`Eliminar ${inv.familia}`} title="Eliminar">
                      <Icono d={ICONOS.borrar} />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </>
      )}

      {editando && (
        <FormularioInvitado
          invitado={editando === 'nuevo' ? null : editando}
          onCerrar={() => setEditando(null)}
          onGuardado={terminar}
        />
      )}
      {envioMasivo && (
        <DialogoEnvioMasivo invitados={invitados} onCerrar={() => { setEnvioMasivo(false); cargar() }} />
      )}
      {importando && (
        <DialogoImportar invitados={invitados} onCerrar={() => setImportando(false)} onImportado={terminar} />
      )}

      <div className="aviso" role="status" aria-live="polite" data-visible={Boolean(aviso)}>{aviso}</div>
    </div>
  )
}
