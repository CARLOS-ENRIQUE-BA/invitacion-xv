import { useEffect, useState } from 'react'
import { EVENTO } from '../config'
import { IMG } from './imagenes'

// Tipografías que deben estar listas antes de mostrar el sobre (para que "Lía" salga en cursiva)
const TIPOGRAFIAS = ['400 64px Kapakana', '500 16px "Kaisei Decol"', '400 16px "Kaisei Decol"']

/**
 * Descarga de antemano las imágenes y las tipografías, y avisa el avance (0 a 1).
 * Si algo tarda demasiado (conexión lenta), a los `limite` ms deja entrar de todos modos.
 */
export function usePrecarga(urls, limite = 15000) {
  const [avance, setAvance] = useState(0)
  const [listo, setListo] = useState(false)

  useEffect(() => {
    let vigente = true
    const lista = [...new Set(urls)]
    const total = lista.length + 1 // + tipografías
    let hechos = 0
    const sumar = () => {
      if (!vigente) return
      hechos += 1
      setAvance(hechos / total)
      if (hechos >= total) setListo(true)
    }

    lista.forEach((src) => {
      const img = new Image()
      img.onload = img.onerror = sumar
      img.src = src
    })
    if (document.fonts?.load) {
      Promise.all(TIPOGRAFIAS.map((t) => document.fonts.load(t))).then(sumar, sumar)
    } else sumar()

    const reloj = setTimeout(() => vigente && setListo(true), limite)
    return () => { vigente = false; clearTimeout(reloj) }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  return { avance, listo }
}

// Contorno irregular del sello de lacre (círculo con bordes ondulados)
const SELLO = (() => {
  const n = 60
  const pts = Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2
    const r = 31 + Math.sin(i * 1.7) * 1.4 + Math.sin(i * 0.55) * 1.1
    return `${(36 + r * Math.cos(a)).toFixed(2)} ${(36 + r * Math.sin(a)).toFixed(2)}`
  })
  return `M${pts.join(' L')} Z`
})()

function Oro() {
  return (
    <>
      <linearGradient id="oro" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#f7e7b0" />
        <stop offset=".35" stopColor="#d4b25e" />
        <stop offset=".6" stopColor="#a98236" />
        <stop offset="1" stopColor="#ecd388" />
      </linearGradient>
    </>
  )
}

/**
 * Pantalla de bienvenida con un sobre. Mientras carga muestra el avance; al terminar,
 * tocar el sello (o el botón) rompe el sello, abre la solapa y saca la tarjeta.
 * fase: 'cerrado' | 'abriendo' | 'saliendo'
 */
export default function PantallaCarga({ avance = 0, listo = false, onEntrar, fase = 'cerrado', para }) {
  const porcentaje = Math.round(avance * 100)
  const abriendo = fase !== 'cerrado'

  // Evita que la página de atrás se desplace mientras el sobre está en pantalla
  useEffect(() => {
    const antes = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = antes }
  }, [])

  const abrir = () => { if (listo && !abriendo) onEntrar?.() }

  return (
    <div className={`carga fase-${fase} ${listo ? 'listo' : ''}`} role="dialog" aria-modal="true" aria-label="Tu invitación"
      style={{ backgroundImage: `url("${IMG.fondo}")` }}>
      {/* Degradados dorados compartidos por todo el sobre */}
      <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
        <defs>
          <Oro />
          <linearGradient id="sobre-azul" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#2f6b91" />
            <stop offset="1" stopColor="#1d4a68" />
          </linearGradient>
          <linearGradient id="solapa-azul" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#245a7c" />
            <stop offset="1" stopColor="#2f6b91" />
          </linearGradient>
          <radialGradient id="lacre" cx=".38" cy=".32" r=".75">
            <stop offset="0" stopColor="#fbefc4" />
            <stop offset=".3" stopColor="#ddbb66" />
            <stop offset=".7" stopColor="#a98236" />
            <stop offset="1" stopColor="#7c5e1b" />
          </radialGradient>
          {/* Forro interior: negro con un rombo dorado muy fino */}
          <pattern id="forro" width="16" height="16" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <rect width="16" height="16" fill="#0d0d10" />
            <path d="M0 8h16 M8 0v16" stroke="#c19f4f" strokeOpacity=".22" strokeWidth=".6" />
          </pattern>
          <clipPath id="bolsillo"><path d="M0 0 L150 112 L300 0 L300 200 L0 200 Z" /></clipPath>
        </defs>
      </svg>

      <div className="carga-contenido">
        <p className="carga-aviso f-kaisei">
          {para ? <>{para},<br />tienes una invitación especial</> : 'Tienes una invitación especial'}
        </p>

        <div className="sobre">
          {/* Forro dorado del interior */}
          <svg className="sobre-trasera" viewBox="0 0 300 200" preserveAspectRatio="none" aria-hidden="true">
            <rect width="300" height="200" rx="4" fill="#1d4a68" />
            <path d="M8 8 L150 104 L292 8 Z" fill="url(#forro)" stroke="url(#oro)" strokeWidth="1" />
          </svg>

          <div className="sobre-carta" style={{ backgroundImage: `url("${IMG.fondo}")` }}>
            <div className="sobre-carta-velo">
              <p className="sobre-carta-sobre f-kaisei">MIS XV AÑOS</p>
              <p className="sobre-carta-nombre f-script">{EVENTO.quinceanera}</p>
              <span className="sobre-carta-linea" />
            </div>
          </div>

          {/* Frente del sobre con filos y adornos dorados */}
          <svg className="sobre-frente" viewBox="0 0 300 200" preserveAspectRatio="none" aria-hidden="true">
            <path d="M0 0 L150 112 L300 0 L300 200 L0 200 Z" fill="url(#sobre-azul)" />
            <g clipPath="url(#bolsillo)" fill="none" stroke="url(#oro)">
              <rect x="7" y="7" width="286" height="186" rx="2" strokeWidth="1" opacity=".8" />
              <rect x="11" y="11" width="278" height="178" rx="2" strokeWidth=".5" opacity=".6" />
            </g>
            <path d="M0 200 L128 98 M300 200 L172 98" stroke="url(#oro)" strokeWidth="1.1" fill="none" />
            {/* Filigrana en las esquinas de abajo */}
            <g fill="none" stroke="url(#oro)" strokeWidth="1" strokeLinecap="round">
              <path d="M16 184 C16 168 26 162 36 166 C44 169 42 180 34 178 C28 177 30 170 34 171" />
              <path d="M16 184 C32 184 38 174 34 166" opacity=".7" />
              <path d="M284 184 C284 168 274 162 264 166 C256 169 258 180 266 178 C272 177 270 170 266 171" />
              <path d="M284 184 C268 184 262 174 266 166" opacity=".7" />
            </g>
            <rect x=".75" y=".75" width="298.5" height="198.5" rx="4" fill="none" stroke="url(#oro)" strokeWidth="1.5" />
          </svg>

          {/* Solapa: azul por fuera, forro dorado por dentro */}
          <div className="sobre-solapa">
            <svg className="solapa-exterior" viewBox="0 0 300 120" preserveAspectRatio="none" aria-hidden="true">
              <path d="M0 0 L300 0 L150 118 Z" fill="url(#solapa-azul)" />
              <path d="M16 5 L150 106 L284 5" stroke="url(#oro)" strokeWidth=".7" fill="none" opacity=".7" />
              <path d="M1 1 L150 116.5 L299 1" stroke="url(#oro)" strokeWidth="1.6" fill="none" />
            </svg>
            <svg className="solapa-interior" viewBox="0 0 300 120" preserveAspectRatio="none" aria-hidden="true">
              <path d="M0 120 L300 120 L150 2 Z" fill="url(#forro)" />
              <path d="M1 119 L150 3.5 L299 119" stroke="url(#oro)" strokeWidth="1.6" fill="none" />
            </svg>
          </div>

          {/* Brillo dorado que recorre el sobre */}
          <span className="sobre-brillo" aria-hidden="true" />

          {/* Sello de lacre */}
          <button type="button" className="sobre-sello" onClick={abrir} disabled={!listo}
            aria-label={listo ? 'Abrir invitación' : 'Cargando invitación'}>
            <svg viewBox="0 0 72 72" aria-hidden="true">
              <path d={SELLO} fill="url(#lacre)" />
              <circle cx="36" cy="36" r="23" fill="none" stroke="#7c5e1b" strokeOpacity=".55" strokeWidth="1.2" />
              <circle cx="36" cy="36" r="20.5" fill="none" stroke="#fbefc4" strokeOpacity=".5" strokeWidth=".6" />
            </svg>
            <span className="f-script">XV</span>
          </button>
          {['d1', 'd2', 'd3', 'd4'].map((d) => <span key={d} className={`destello ${d}`} aria-hidden="true">✦</span>)}
        </div>

        <div className="carga-pie">
          {listo ? (
            <button type="button" className="carga-boton f-kaisei" onClick={abrir}>
              Abrir invitación
            </button>
          ) : (
            <>
              <div className="carga-barra" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={porcentaje}>
                <span style={{ transform: `scaleX(${Math.max(avance, 0.03)})` }} />
              </div>
              <p className="carga-texto f-kaisei-r">Preparando tu invitación… {porcentaje}%</p>
            </>
          )}
        </div>
      </div>
    </div>
  )
}