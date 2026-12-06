import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Bloque, Deco, Texto } from './piezas'
import { IMG } from './imagenes'

// Pase de acceso + botones de confirmar / rechazar, conectados a la base de datos.
// Sin `inv` (la página principal, sin enlace personal) muestra un pase general sin botones.
export default function Confirmacion({ inv, onResponder }) {
  return inv ? <ConfirmacionPersonal inv={inv} onResponder={onResponder} /> : <PaseGeneral />
}

function PaseFijo() {
  return (
    <>
      <Deco src={IMG.boleto} x={97} y={6959} bw={233} bh={556} w={556} h={233} rot={90} revelar="aparecer" />
      <Texto x={210} y={7002} w={206} centro fuente="allison" size={46} color="#c19f4f" className="interlineado">
        PASE DE ACCESO
      </Texto>
      <Texto x={214} y={7445.5} w={212} centro medioY fuente="barra" size={47} color="#c19f4f">
        <span aria-hidden="true">MisXV</span>
      </Texto>
    </>
  )
}

function PaseGeneral() {
  return (
    <>
      <PaseFijo />
      <Texto x={213.5} y={7160} w={153} centro size={16} color="#fff">Tu pase personal</Texto>
      <Texto x={213.5} y={7274.5} centro medioY nowrap fuente="s" size={60} color="#c19f4f">XV</Texto>
      <Texto x={213.5} y={7740} w={280} centro size={13} color="#326e92">
        Para confirmar tu asistencia, abre el enlace personal que te envié por WhatsApp.
      </Texto>
    </>
  )
}

function ConfirmacionPersonal({ inv, onResponder }) {
  const [paso, setPaso] = useState(null) // null | 'elegir' | 'rechazar' | 'gracias'
  const [cuantos, setCuantos] = useState(inv.lugares)
  const [enviando, setEnviando] = useState(false)
  const [error, setError] = useState('')
  const [editando, setEditando] = useState(false)

  const respondio = inv.estado !== 'pendiente' && !editando
  const numero = inv.estado === 'confirmado' && !editando ? inv.confirmados : inv.lugares

  function abrirConfirmar() {
    setError('')
    setCuantos(inv.lugares)
    setPaso('elegir')
  }

  async function enviar(n) {
    setEnviando(true)
    setError('')
    try {
      await onResponder(n)
      setEditando(false)
      setPaso('gracias')
    } catch {
      setError('No se pudo guardar tu respuesta. Revisa tu conexión e intenta de nuevo.')
    } finally {
      setEnviando(false)
    }
  }

  return (
    <>
      <PaseFijo />
      <Texto x={213.5} y={7274.5} centro medioY nowrap fuente="k" size={50} color="#c19f4f" className="pase-numero">
        {numero}
      </Texto>
      <Texto x={213.5} y={7135} w={153} centro size={16} color="#fff">{inv.familia}</Texto>
      <Texto x={213.5} y={7201} centro nowrap size={16} color="#fff">
        {inv.estado === 'confirmado' && !editando ? 'Confirmados' : 'Pase para'}
      </Texto>

      {respondio ? (
        <>
          <Bloque x={81} y={7744} w={265} h={37} color="#326e92" radius={10} className="estado-respuesta" revelar={false}>
            {inv.estado === 'confirmado'
              ? `Asistencia confirmada · ${inv.confirmados} ${inv.confirmados === 1 ? 'lugar' : 'lugares'}`
              : 'Registramos que no podrán asistir'}
          </Bloque>
          <button type="button" className="pieza enlace-cambiar f-kaisei" style={{ left: 213.5, top: 7785 }}
            onClick={() => setEditando(true)}>
            Cambiar mi respuesta
          </button>
        </>
      ) : (
        <>
          <button type="button" className="pieza boton-respuesta f-kaisei" style={{ left: 81, top: 7744 }}
            onClick={() => { setError(''); setPaso('rechazar') }}>
            <img src={IMG.iconoX} alt="" width="13" height="13" style={{ left: 15, top: 13 }} />
            <span style={{ left: 69.5 }}>RECHAZAR</span>
          </button>
          <button type="button" className="pieza boton-respuesta f-kaisei" style={{ left: 233, top: 7744 }}
            onClick={abrirConfirmar}>
            <img src={IMG.iconoCheck} alt="" width="19" height="22" style={{ left: 12, top: 8 }} />
            <span style={{ left: 69.5 }}>CONFIRMAR</span>
          </button>
        </>
      )}

      {paso && createPortal(
        <Dialogo onCerrar={() => !enviando && setPaso(null)}>
          {paso === 'elegir' && (
            <>
              <h2 className="dialogo-titulo">¿Cuántos me acompañarán?</h2>
              <p>He reservado {inv.lugares} {inv.lugares === 1 ? 'lugar' : 'lugares'} para {inv.familia}.</p>
              <div className="dialogo-opciones" role="group" aria-label="Número de asistentes">
                {Array.from({ length: inv.lugares }, (_, k) => k + 1).map((n) => (
                  <button key={n} type="button" aria-pressed={cuantos === n}
                    className={cuantos === n ? 'activo' : ''} onClick={() => setCuantos(n)}>{n}</button>
                ))}
              </div>
              {error && <p className="dialogo-error" role="alert">{error}</p>}
              <button type="button" className="dialogo-principal" disabled={enviando} onClick={() => enviar(cuantos)}>
                {enviando ? 'Enviando…' : 'Confirmar asistencia'}
              </button>
              <button type="button" className="dialogo-secundario" onClick={() => setPaso(null)}>Cancelar</button>
            </>
          )}
          {paso === 'rechazar' && (
            <>
              <h2 className="dialogo-titulo">¿No podrán acompañarme?</h2>
              <p>Si cambias de opinión antes de la fiesta, puedes volver a esta invitación y confirmar.</p>
              {error && <p className="dialogo-error" role="alert">{error}</p>}
              <button type="button" className="dialogo-principal" disabled={enviando} onClick={() => enviar(0)}>
                {enviando ? 'Enviando…' : 'No podremos asistir'}
              </button>
              <button type="button" className="dialogo-secundario" onClick={() => setPaso(null)}>Volver</button>
            </>
          )}
          {paso === 'gracias' && (
            <>
              <h2 className="dialogo-titulo">¡Gracias!</h2>
              <p>
                {inv.estado === 'confirmado'
                  ? 'Gracias por confirmar. Te espero con mucha ilusión para celebrar juntos.'
                  : 'Gracias por avisarme. Lamento que no puedan acompañarme; los tendré presentes en mi noche especial.'}
              </p>
              <button type="button" className="dialogo-principal" onClick={() => setPaso(null)}>Cerrar</button>
            </>
          )}
        </Dialogo>,
        document.body
      )}
    </>
  )
}

function Dialogo({ onCerrar, children }) {
  const ref = useRef(null)
  const cerrarRef = useRef(onCerrar)
  cerrarRef.current = onCerrar

  useEffect(() => {
    const d = ref.current
    if (!d.open) d.showModal()
    const cancelar = (e) => { e.preventDefault(); cerrarRef.current() }
    d.addEventListener('cancel', cancelar)
    return () => d.removeEventListener('cancel', cancelar)
  }, [])

  return (
    <dialog ref={ref} className="dialogo-xv" onClick={(e) => { if (e.target === ref.current) onCerrar() }}>
      <div className="dialogo-xv-cuerpo">{children}</div>
    </dialog>
  )
}
