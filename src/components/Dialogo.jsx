import { useEffect, useRef } from 'react'

// Usa <dialog> nativo: maneja foco, tecla Escape y fondo oscurecido.
export default function Dialogo({ titulo, onCerrar, ancho = 520, children }) {
  const ref = useRef(null)
  const cerrarRef = useRef(onCerrar)
  cerrarRef.current = onCerrar

  useEffect(() => {
    const d = ref.current
    if (!d.open) d.showModal()
    const cerrar = (e) => { e.preventDefault(); cerrarRef.current() }
    d.addEventListener('cancel', cerrar)
    return () => d.removeEventListener('cancel', cerrar)
  }, [])

  return (
    <dialog ref={ref} className="dialogo" style={{ maxWidth: ancho }}
      onClick={(e) => { if (e.target === ref.current) onCerrar() }}>
      <div className="dialogo-cuerpo">
        <header className="dialogo-encabezado">
          <h2>{titulo}</h2>
          <button className="btn-icono" onClick={onCerrar} aria-label="Cerrar">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="M6 6l12 12M18 6L6 18" /></svg>
          </button>
        </header>
        {children}
      </div>
    </dialog>
  )
}
