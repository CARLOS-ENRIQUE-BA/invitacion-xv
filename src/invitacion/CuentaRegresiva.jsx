import { useEffect, useState } from 'react'
import { Texto } from './piezas'

const dos = (n) => String(n).padStart(2, '0')

function calcular(destino) {
  const ms = Math.max(0, destino - Date.now())
  const s = Math.floor(ms / 1000)
  return { dias: Math.floor(s / 86400), horas: Math.floor((s % 86400) / 3600), min: Math.floor((s % 3600) / 60), seg: s % 60 }
}

export default function CuentaRegresiva({ inicioISO }) {
  const destino = new Date(inicioISO).getTime()
  const [t, setT] = useState(() => calcular(destino))

  useEffect(() => {
    const id = setInterval(() => setT(calcular(destino)), 1000)
    return () => clearInterval(id)
  }, [destino])

  const etiqueta = `Faltan ${t.dias} días, ${t.horas} horas y ${t.min} minutos`

  return (
    <>
      <Texto x={226.5} y={3717} centro nowrap fuente="s" size={70} className="cuenta-numeros" revelar="aparecer">
        <span aria-hidden="true">{dos(t.dias)}:{dos(t.horas)}:{dos(t.min)}:{dos(t.seg)}</span>
        <span className="solo-lectores">{etiqueta}</span>
      </Texto>
      {[['Días', 92.5], ['Horas', 174.5], ['Minutos', 261], ['Segundos', 354.5]].map(([txt, x]) => (
        <Texto key={txt} x={x} y={3774} centro nowrap fuente="s" size={30} color="#112e66" revelar="aparecer">
          <span aria-hidden="true">{txt}</span>
        </Texto>
      ))}
    </>
  )
}
