import { useEffect, useRef, useState } from 'react'

// Canción de fondo con un botón flotante de reproducir / pausar.
// Los navegadores no dejan sonar audio hasta que la persona toca la página,
// así que la canción empieza con el primer toque o clic y luego se controla con el botón.
export default function Musica({ src }) {
  const audio = useRef(null)
  const [sonando, setSonando] = useState(false)
  const [error, setError] = useState(false)
  const pausadaPorUsuario = useRef(false)
  const pausadaPorOcultar = useRef(false)

  useEffect(() => {
    const a = audio.current
    if (!a) return
    a.volume = 0.6

    const intentar = () => {
      if (pausadaPorUsuario.current) return
      a.play().then(quitar).catch(() => {})
    }
    const eventos = ['pointerdown', 'keydown', 'touchstart']
    const quitar = () => eventos.forEach((e) => window.removeEventListener(e, intentar))

    a.play().then(quitar).catch(() => eventos.forEach((e) => window.addEventListener(e, intentar, { passive: true })))

    // Pausa si la persona cambia de app o de pestaña, y reanuda al volver
    const visibilidad = () => {
      if (document.hidden && !a.paused) { pausadaPorOcultar.current = true; a.pause() }
      else if (!document.hidden && pausadaPorOcultar.current) { pausadaPorOcultar.current = false; a.play().catch(() => {}) }
    }
    document.addEventListener('visibilitychange', visibilidad)
    return () => { quitar(); document.removeEventListener('visibilitychange', visibilidad) }
  }, [])

  function alternar(e) {
    e.stopPropagation()
    const a = audio.current
    if (a.paused) { pausadaPorUsuario.current = false; a.play().catch(() => setError(true)) }
    else { pausadaPorUsuario.current = true; a.pause() }
  }

  if (error) return null

  return (
    <>
      <audio ref={audio} src={src} loop preload="auto"
        onPlay={() => setSonando(true)} onPause={() => setSonando(false)} onError={() => setError(true)} />
      <button type="button" className={`musica ${sonando ? 'sonando' : ''}`} onPointerDown={(e) => e.stopPropagation()}
        onClick={alternar} aria-label={sonando ? 'Pausar música' : 'Reproducir música'} aria-pressed={sonando}>
        {/* Sonando: ondas doradas y notas musicales que flotan */}
        <span className="musica-ondas" aria-hidden="true" />
        <span className="musica-ondas" aria-hidden="true" />
        <span className="musica-notas" aria-hidden="true">
          <span>♪</span><span>♫</span><span>♪</span><span>♬</span>
        </span>
        {/* En pausa: nota musical */}
        <span className="musica-nota" aria-hidden="true">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"
            strokeLinecap="round" strokeLinejoin="round">
            <path d="M9 18V5l11-2v13" /><circle cx="6" cy="18" r="3" /><circle cx="17" cy="16" r="3" />
          </svg>
        </span>
        {/* Sonando: disco de vinilo girando */}
        <span className="vinilo" aria-hidden="true">
          <span className="vinilo-surcos" />
          <span className="vinilo-brillo" />
          <span className="vinilo-etiqueta">
            <span className="vinilo-xv">XV</span>
          </span>
        </span>
        <span className="musica-pausa" aria-hidden="true">
          <svg width="10" height="10" viewBox="0 0 24 24" fill="currentColor">
            <rect x="5" y="4" width="5" height="16" rx="1" /><rect x="14" y="4" width="5" height="16" rx="1" />
          </svg>
        </span>
      </button>
    </>
  )
}