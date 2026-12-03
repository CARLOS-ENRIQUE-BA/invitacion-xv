import { useCallback, useEffect, useRef, useState } from 'react'
import { IMG } from './imagenes'

// Carrusel 3D en abanico (coverflow): la foto activa al frente y las demás giradas en perspectiva.
// Avanza solo, con las flechas, tocando una foto lateral o deslizando el dedo.
const ANCHO = 140
const ALTO = 187
const X = 28          // zona del carrusel en el diseño
const Y = 869
const ZONA = 372
const VISIBLES = 2    // fotos a cada lado del centro

export default function Carrusel({ fotos }) {
  const n = fotos.length
  const [activa, setActiva] = useState(0)
  const pausaHasta = useRef(0)
  const inicioX = useRef(null)

  const ir = useCallback((destino, manual) => {
    if (manual) pausaHasta.current = Date.now() + 8000
    setActiva(((destino % n) + n) % n)
  }, [n])

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const id = setInterval(() => {
      if (Date.now() > pausaHasta.current && !document.hidden) setActiva((a) => (a + 1) % n)
    }, 4000)
    return () => clearInterval(id)
  }, [n])

  // Distancia circular de cada foto a la activa: -2, -1, 0, 1, 2…
  const distancia = (i) => {
    let d = i - activa
    if (d > n / 2) d -= n
    if (d < -n / 2) d += n
    return d
  }

  return (
    <>
      <div
        className="pieza coverflow"
        data-revelar="aparecer"
        style={{ left: X, top: Y, width: ZONA, height: ALTO }}
        onPointerDown={(e) => { inicioX.current = e.clientX }}
        onPointerUp={(e) => {
          if (inicioX.current === null) return
          const dx = e.clientX - inicioX.current
          inicioX.current = null
          if (Math.abs(dx) > 40) ir(activa + (dx < 0 ? 1 : -1), true)
        }}
        aria-roledescription="carrusel"
        aria-label="Fotos de mis recuerdos"
      >
        {fotos.map((f, i) => {
          const d = distancia(i)
          const lejos = Math.abs(d) > VISIBLES
          const lado = Math.sign(d)
          return (
            <button
              type="button"
              key={f.src + i}
              className={`coverflow-foto ${d === 0 ? 'activa' : ''}`}
              style={{
                left: ZONA / 2 - ANCHO / 2,
                width: ANCHO,
                height: ALTO,
                zIndex: 10 - Math.abs(d),
                opacity: lejos ? 0 : 1,
                pointerEvents: lejos ? 'none' : undefined,
                transform: d === 0
                  ? 'translateZ(30px) scale(1.08)'
                  : `translateX(${lado * (120 + (Math.abs(d) - 1) * 62)}px) translateZ(${-Math.abs(d) * 70}px) rotateY(${-lado * 50}deg)`,
              }}
              onClick={() => d !== 0 && ir(i, true)}
              tabIndex={d === 0 ? -1 : 0}
              aria-label={d === 0 ? `Foto ${i + 1} de ${n}` : `Ver foto ${i + 1}`}
            >
              <img src={f.src} alt="" draggable="false" loading="lazy" style={f.espejo ? { transform: 'scaleX(-1)' } : undefined} />
            </button>
          )
        })}
      </div>
      <button type="button" className="pieza carrusel-flecha" style={{ left: -6.5, top: 957 }}
        onClick={() => ir(activa - 1, true)} aria-label="Foto anterior">
        <img src={IMG.flechaIzq} alt="" width="7" height="20" />
      </button>
      <button type="button" className="pieza carrusel-flecha" style={{ left: 390.5, top: 957 }}
        onClick={() => ir(activa + 1, true)} aria-label="Foto siguiente">
        <img src={IMG.flechaDer} alt="" width="7" height="20" style={{ transform: 'scaleX(-1)' }} />
      </button>
    </>
  )
}
