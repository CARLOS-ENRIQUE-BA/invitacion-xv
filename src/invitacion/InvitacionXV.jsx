import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { EVENTO } from '../config'
import { IMG, GALERIA } from './imagenes'
import { Bloque, Deco, Enmascarada, Texto } from './piezas'
import CuentaRegresiva from './CuentaRegresiva'
import Carrusel from './Carrusel'
import Confirmacion from './Confirmacion'
import Musica from './Musica'
import PantallaCarga, { usePrecarga } from './PantallaCarga'
import './invitacion.css'

const ANCHO = 428
const ALTO = 8283
const AZUL = '#326e92'
const MARINO = '#112e66'

// Recortes de Figma que se repiten
const CROP_ESQUINA = { l: '-0.09%', t: '0', w: '100.17%', h: '110.74%' }
const CROP_ARREGLO = { l: '0', t: '-0.05%', w: '195.66%', h: '131.2%' }
const CROP_RAMA = { l: '0', t: '0', w: '358.76%', h: '165.24%' }

/** Escala el lienzo de 428 px al ancho de la pantalla (máximo 540 px en computadora). */
function useEscala() {
  const [k, setK] = useState(1)
  useLayoutEffect(() => {
    const medir = () => setK(Math.min(document.documentElement.clientWidth, 540) / ANCHO)
    medir()
    window.addEventListener('resize', medir)
    return () => window.removeEventListener('resize', medir)
  }, [])
  return k
}

/**
 * Arma un mosaico 2×2 del mármol en espejo (original, volteado a lo ancho, a lo alto y en ambos)
 * para que al repetirse los bordes coincidan y no se noten cortes. Conserva la resolución original.
 */
function useFondoEspejo(src) {
  const [fondo, setFondo] = useState({ url: src, espejo: false })
  useEffect(() => {
    let url
    let vigente = true
    const img = new Image()
    img.onload = () => {
      const w = img.naturalWidth
      const h = img.naturalHeight
      const c = document.createElement('canvas')
      c.width = w * 2
      c.height = h * 2
      const g = c.getContext('2d')
      const pintar = (sx, sy, dx, dy) => {
        g.save()
        g.translate(dx + (sx < 0 ? w : 0), dy + (sy < 0 ? h : 0))
        g.scale(sx, sy)
        g.drawImage(img, 0, 0)
        g.restore()
      }
      pintar(1, 1, 0, 0)
      pintar(-1, 1, w, 0)
      pintar(1, -1, 0, h)
      pintar(-1, -1, w, h)
      c.toBlob((b) => {
        if (!b || !vigente) return
        url = URL.createObjectURL(b)
        setFondo({ url, espejo: true })
      }, 'image/jpeg', 0.92)
    }
    img.src = src
    return () => { vigente = false; if (url) URL.revokeObjectURL(url) }
  }, [src])
  return fondo
}

/** Muestra con animación cada elemento marcado con data-revelar cuando entra en pantalla. */
function useRevelar(ref, activo = true) {
  useEffect(() => {
    const raiz = ref.current
    if (!raiz || !('IntersectionObserver' in window)) return
    if (!activo) { raiz.classList.add('con-animaciones'); return }
    raiz.classList.add('con-animaciones')
    const obs = new IntersectionObserver((entradas) => {
      for (const e of entradas) {
        if (e.isIntersecting) { e.target.classList.add('revelado'); obs.unobserve(e.target) }
      }
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 })
    raiz.querySelectorAll('[data-revelar]').forEach((el) => obs.observe(el))
    return () => obs.disconnect()
  }, [ref, activo])
}

function BotonUbicacion({ x, y, href, pinX }) {
  return (
    <a className="pieza boton-ubicacion f-kaisei" href={href} target="_blank" rel="noopener noreferrer"
      style={{ left: x - 12, top: y - 2 }} data-revelar="aparecer">
      <img src={IMG.pin} alt="" width="9" height="12" style={{ left: pinX }} />
      <span>Ver ubicación</span>
    </a>
  )
}

// Flores de la esquina derecha (portada y recepción) y de la izquierda (cuenta regresiva e itinerario)
function RamilleteDerecho({ dx = 0, dy = 0 }) {
  return (
    <>
      <Deco src={IMG.hoja} x={361.44 + dx} y={660.3 + dy} bw={99.509} bh={97.295} w={63.737} h={76.485} rot={127.95} flipY />
      <Deco src={IMG.hoja} x={385.21 + dx} y={617.09 + dy} bw={84.31} bh={92.477} w={63.737} h={76.485} rot={-161.94} flipY />
      <Deco src={IMG.hoja} x={364.55 + dx} y={706.6 + dy} bw={97.07} bh={91.488} w={63.737} h={76.485} rot={63.04} flipY />
      <Deco src={IMG.florRamo} x={345 + dx} y={592 + dy} bw={125.027} bh={135.113} w={90.899} h={109.079} rot={-21.9} />
      <Deco src={IMG.florRamo} x={351.52 + dx} y={733.7 + dy} bw={137.169} bh={141.535} w={90.899} h={109.079} rot={-144.78} />
      <Deco src={IMG.rama} x={353 + dx} y={639 + dy} bw={141.977} bh={200.881} w={102.518} h={182.057} rot={13.42} flipY />
      <Deco src={IMG.florAbierta} x={346 + dx} y={654 + dy} bw={124.2} bh={124.2} w={100.256} h={100.256} rot={-73.84} />
    </>
  )
}

function RamilleteIzquierdo({ dx = 0, dy = 0, conRama = true }) {
  return (
    <>
      <Deco src={IMG.hoja} x={-22.95 + dx} y={3310.3 + dy} bw={99.509} bh={97.295} w={63.737} h={76.485} rot={52.05} />
      <Deco src={IMG.hoja} x={-31.52 + dx} y={3267.09 + dy} bw={84.31} bh={92.477} w={63.737} h={76.485} rot={-18.06} />
      <Deco src={IMG.hoja} x={-23.62 + dx} y={3356.6 + dy} bw={97.07} bh={91.488} w={63.737} h={76.485} rot={116.96} />
      <Deco src={IMG.florRamo} x={-32.03 + dx} y={3242 + dy} bw={125.027} bh={135.113} w={90.899} h={109.079} rot={-158.1} flipY />
      <Deco src={IMG.florRamo} x={-50.68 + dx} y={3383.7 + dy} bw={137.169} bh={141.535} w={90.899} h={109.079} rot={-35.22} flipY />
      {conRama && <Deco src={IMG.rama} x={-56.98 + dx} y={3289 + dy} bw={141.977} bh={200.881} w={102.518} h={182.057} rot={166.58} />}
      <Deco src={IMG.florAbierta} x={-32.2 + dx} y={3304 + dy} bw={124.2} bh={124.2} w={100.256} h={100.256} rot={-106.16} flipY />
    </>
  )
}

const MESES = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre']

/** Calendario del mes del evento (Group 14 de Figma); el corazón marca el día de la fiesta. */
function Calendario({ inicioISO }) {
  const [anio, mes, dia] = inicioISO.slice(0, 10).split('-').map(Number)
  const primero = new Date(anio, mes - 1, 1).getDay() // 0 = domingo
  const totalDias = new Date(anio, mes, 0).getDate()
  const X = 82
  const Y = 2747
  const celda = (n) => ({ col: (primero + n - 1) % 7, fila: Math.floor((primero + n - 1) / 7) })
  const evento = celda(dia)

  return (
    <>
      <Texto x={X} y={2693} nowrap size={14} color="#fff" className="f-roboto calendario-mes">{MESES[mes - 1]}</Texto>
      <div className="pieza calendario" data-revelar="aparecer" style={{ left: X, top: 2721, width: 264 }} aria-hidden="true">
        {['DOM', 'LUN', 'MAR', 'MIE', 'JUE', 'VIE', 'SAB'].map((d, i) => (
          <span key={d} className="calendario-semana" style={{ left: i * 38 }}>{d}</span>
        ))}
        {Array.from({ length: totalDias }, (_, k) => k + 1).map((n) => {
          const { col, fila } = celda(n)
          return (
            <span key={n} className="calendario-dia" style={{ left: col * 38, top: Y - 2721 + fila * 36 }}>{n}</span>
          )
        })}
      </div>
      <Deco src={IMG.corazon} x={X + evento.col * 38 + 18 - 17.25} y={Y + evento.fila * 36 + 18 - 15.25}
        w={34.5} h={30.5} ajuste="fill" revelar="flor" />
    </>
  )
}

// Itinerario: `y` es el centro del nombre del momento en el diseño; `hora` es opcional.
const ITINERARIO = [
  { hora: '17:00 H', titulo: 'Misa', lugar: 'Parroquia de la Santa Cruz de Terán', x: 238, y: 4906.5 },
  { hora: '18:30 H', titulo: 'Recepción', lugar: 'Galas del sol', x: 194, y: 5001.5, izq: true },
  { hora: '19:30 H', titulo: 'Entrada de la quinceañera', lugar: 'Pista de baile', x: 238, y: 5101 },
  { titulo: 'Cena', lugar: 'Comedor', x: 189, y: 5185.5, izq: true },
  { titulo: 'Baile moderno', lugar: 'Pista de baile', x: 234, y: 5267.5 },
  { titulo: 'Regalo sorpresa', lugar: 'Galas del sol', x: 189, y: 5347.5, izq: true },
  { titulo: 'La hora loca', lugar: 'Pista de baile', x: 234, y: 5433.5 },
]

export default function InvitacionXV({ inv, onResponder }) {
  const k = useEscala()
  const lienzo = useRef(null)
  // Pantalla de carga: espera las imágenes antes de mostrar la invitación
  const { avance, listo } = usePrecarga([...Object.values(IMG), ...GALERIA.map((g) => g.src)])
  const [fase, setFase] = useState('cerrado') // cerrado | abriendo | saliendo | abierta
  function entrar() {
    window.scrollTo(0, 0)
    const rapido = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    setFase('abriendo')
    setTimeout(() => setFase('saliendo'), rapido ? 50 : 2000)
    setTimeout(() => setFase('abierta'), rapido ? 700 : 2900)
  }
  useRevelar(lienzo, fase === 'saliendo' || fase === 'abierta')
  const f = EVENTO.fechaTarjeta
  const fondo = useFondoEspejo(IMG.fondo)
  const tamFondo = fondo.espejo ? '856px 1521.26px' : '428px 760.63px'
  // Espacio extra cuando se muestra a la abuela
  const dyAbuela = EVENTO.abuela ? 85 : 0

  return (
    <div className="xv-pagina">
      {/* Fondo fijo de los lados: se queda quieto mientras la invitación se desplaza */}
      <div className="xv-fondo-fijo" aria-hidden="true" style={{ backgroundImage: `url("${IMG.fondo}")` }} />
      <main
        ref={lienzo}
        className="xv-lienzo"
        style={{ width: ANCHO, height: ALTO, zoom: k, backgroundImage: `url("${fondo.url}")`, backgroundSize: tamFondo }}
      >
        {/* Velos blancos difuminados para que los textos resalten sobre el mármol (Rectangle 20 y compañía) */}
        <div className="pieza velo-blanco" style={{ left: 87, top: 4874, width: 277, height: 613, opacity: 0.53, filter: 'blur(12.5px)' }} />
        <div className="pieza velo-blanco" style={{ left: 5, top: 6627, width: 418, height: 264, opacity: 0.53, filter: 'blur(12.5px)' }} />
        <div className="pieza velo-blanco" style={{ left: 0, top: 0, width: 428, height: ALTO, opacity: 0.52, filter: 'blur(15px)' }} />

        {/* Capas de fondo de vestimenta y retrato */}
        <Deco src={IMG.acuarela} x={-35} y={6152} w={480} h={319} revelar="aparecer" />
        <Deco src={IMG.marcoHexagonos} x={-54.41} y={5451.77} w={536.827} h={646.464} ajuste="fill" revelar="aparecer" />
        <Deco src={IMG.florRamo} x={187} y={4325} bw={77.982} bh={66.894} w={60.868} h={73.042} rot={94.91} />

        {/* Botón de ubicación de la misa y tarjeta de la fecha */}
        <BotonUbicacion x={175} y={3548} href={EVENTO.misa.mapa} pinX={11} />
        <Bloque x={15} y={2407} w={400} h={602} color={AZUL} radius="200px 200px 10px 10px" />

        {/* Portada */}
        <Deco src={IMG.floresEsquina} x={349} y={589} w={149} h={270} crop={CROP_ESQUINA} />
        <Texto x={116} y={486} nowrap size={28} as="h2">MIS XV AÑOS</Texto>
        <Texto x={214} y={639} w={258} centro justificado size={12} className="interlineado">{EVENTO.dedicatoria}</Texto>
        <Texto x={214} y={536} centro nowrap fuente="s" size={94} color={MARINO} as="h1">{EVENTO.quinceanera}</Texto>
        <RamilleteDerecho />

        {/* Dedicatoria a mamá y padrinos */}
        <Texto x={214} y={1205} centro nowrap size={16}>
          Con la bendición de Dios<br />{EVENTO.abuela ? 'y el amor de mi madre y mi abuela.' : 'y el amor de mi madre.'}
        </Texto>
        <Texto x={213.5} y={1282} centro nowrap size={16}>Mi madre:</Texto>
        <Texto x={213} y={1315} centro nowrap fuente="s" size={34} color={MARINO}>{EVENTO.madre}</Texto>
        {EVENTO.abuela && (
          <>
            <Texto x={213.5} y={1372} centro nowrap size={16}>Mi abuela:</Texto>
            <Texto x={213} y={1405} centro nowrap fuente="s" size={34} color={MARINO}>{EVENTO.abuela}</Texto>
          </>
        )}
        <Texto x={214} y={1377 + dyAbuela} centro nowrap size={16}>Y la compañía de mis padrinos</Texto>
        <Texto x={214} y={1433 + dyAbuela} centro nowrap fuente="s" size={34} color={MARINO}>{EVENTO.padrinos[0]}</Texto>
        <Texto x={213.5} y={1477 + dyAbuela} centro nowrap size={16}>&amp;</Texto>
        <Texto x={214} y={1510 + dyAbuela} centro nowrap fuente="s" size={34} color={MARINO}>{EVENTO.padrinos[1]}</Texto>
        <Texto x={214} y={1566 + dyAbuela} centro nowrap size={16}>Tengo el honor de invitarte<br />a celebrar mis<br />XV AÑOS</Texto>

        {/* Tarjeta de la fecha */}
        <Texto x={179} y={2475} nowrap size={19} color="#fff">{f.mes}</Texto>

        {/* ¿Dónde? (misa) */}
        <Texto x={227.5} y={3224} w={263} centro size={18}>{EVENTO.misa.lugar[0]}<br />{EVENTO.misa.lugar[1]}</Texto>
        <Texto x={226.5} y={3486} w={290} centro fuente="kr" size={10}>{EVENTO.misa.direccion}</Texto>
        <Texto x={226.5} y={3198} w={263} centro size={18}>{EVENTO.misa.hora}</Texto>

        <Texto x={102} y={2613} nowrap fuente="s" size={56} color="#fff">Mi Gran Día</Texto>
        <Texto x={224.5} y={3664} centro nowrap fuente="s" size={47} color={MARINO} as="h2">Faltan</Texto>
        <CuentaRegresiva inicioISO={EVENTO.inicioISO} />
        <Texto x={119} y={2544} centro nowrap size={16} color="#fff">{f.diaSemana}</Texto>
        <Texto x={310.5} y={2542} centro nowrap size={19} color="#fff">{f.anio}</Texto>
        <Texto x={213} y={2525} centro nowrap fuente="s" size={77} color="#fff">{f.dia}</Texto>
        {[[79, 2574], [79, 2540], [270, 2574], [270, 2540]].map(([x, y]) => (
          <Deco key={`${x}-${y}`} src={IMG.lineaFecha} x={x} y={y - 1} w={80} h={1} ajuste="fill" revelar="aparecer" />
        ))}

        <Deco src={IMG.floresArreglo} x={209} y={1127} bw={218.79} bh={202} w={202} h={218.79} rot={-90} radius="100px 0 0 0"
          crop={{ l: '-75.84%', t: '-8.19%', w: '175.84%', h: '108.23%' }} />
        <Deco src={IMG.floresArreglo} x={-10} y={1529 + dyAbuela} bw={192.879} bh={194} w={194} h={192.879} rot={-90} crop={CROP_ARREGLO} />

        <Deco src={IMG.flor36} x={303} y={2403} bw={187.046} bh={209.426} w={103} h={183} rot={-33.59} />
        <Deco src={IMG.florRamo} x={-63} y={2849} bw={176.252} bh={184.918} w={120.059} h={144.071} rot={30.22} />
        <Deco src={IMG.flor28} x={263} y={2849} bw={190.677} bh={190.677} w={155.662} h={155.662} rot={15.02} />
        <Deco src={IMG.iconoMisa} x={185} y={3073} w={86} h={86} revelar="aparecer" />

        {/* Recepción */}
        <BotonUbicacion x={176} y={4742} href={EVENTO.recepcion.mapa} pinX={11} />
        <Texto x={228.5} y={4394} w={263} centro size={18}>{EVENTO.recepcion.lugar}</Texto>
        <Texto x={228.5} y={4684} w={310} centro fuente="kr" size={10}>{EVENTO.recepcion.direccion}</Texto>

        {/* Itinerario: cada momento es un bloque apilado (hora, nombre, lugar) */}
        {ITINERARIO.map((p) => (
          <div key={p.titulo} className={`pieza itinerario-paso ${p.izq ? 'izq' : ''}`} data-revelar="subir"
            style={{ left: p.izq ? p.x - 150 : p.x, top: p.y - (p.hora ? 36.5 : 16.5), width: 150 }}>
            {p.hora && <p className="itinerario-hora f-kaisei-r">{p.hora}</p>}
            <h3 className="itinerario-titulo f-script">{p.titulo}</h3>
            <p className="itinerario-lugar f-kaisei-r">{p.lugar}</p>
          </div>
        ))}

        <Texto x={228.5} y={4368} w={263} centro size={18}>{EVENTO.recepcion.hora}</Texto>
        <Texto x={220.5} y={5611} centro nowrap size={18}>de</Texto>
        <Deco src={IMG.fotoRecepcion} x={125} y={4432} w={207} h={240} radius={3} revelar="aparecer" />

        <Deco src={IMG.floresEsquina} x={-60} y={3475} w={149} h={270} rot={180} flipY crop={CROP_ESQUINA} />
        <RamilleteIzquierdo dy={236} />
        <Deco src={IMG.iconoRecepcion} x={186} y={4240} w={86} h={86} revelar="aparecer" />
        <Deco src={IMG.ramaLarga} x={364} y={4236} w={66} h={254} rot={180} flipY crop={CROP_RAMA} />
        <Deco src={IMG.flor52} x={348} y={4230} w={90} h={90} rot={180} flipY />
        <Deco src={IMG.florRamo} x={188} y={3151} bw={77.982} bh={66.894} w={60.868} h={73.042} rot={94.91} />

        <Texto x={227} y={3151} centro nowrap fuente="s" size={47} color={MARINO} as="h2">¿Dónde?</Texto>
        <Texto x={228.5} y={4324} centro nowrap fuente="s" size={47} color={MARINO} as="h2">Recepción</Texto>
        <Texto x={213.5} y={4808} centro nowrap fuente="s" size={47} color={MARINO} as="h2">Itinerario</Texto>
        <Texto x={163} y={5585} centro nowrap fuente="s" size={47} color={MARINO} as="h2">Código</Texto>
        <Texto x={286} y={5624} centro nowrap fuente="s" size={47} color={MARINO}>vestimenta</Texto>

        <Deco src={IMG.floresEsquina} x={359} y={4213} w={149} h={270} crop={CROP_ESQUINA} />
        <RamilleteDerecho dx={10} dy={3624} />
        <Deco src={IMG.ramaLarga} x={5} y={4566} w={66} h={254} crop={CROP_RAMA} />
        <Deco src={IMG.flor52} x={-3} y={4560} w={90} h={90} />
        <Deco src={IMG.floresEsquina} x={-73} y={4543} w={149} h={270} rot={180} flipY crop={CROP_ESQUINA} />
        <RamilleteIzquierdo dx={-13} dy={1304} conRama={false} />
        <Deco src={IMG.flor57} x={-122} y={4141} bw={126.84} bh={126.84} w={98} h={98} rot={111.23} />
        <Deco src={IMG.hoja} x={-45} y={4646} w={110} h={132} flipY />
        <Deco src={IMG.rama} x={-77} y={4572} bw={141.977} bh={200.881} w={102.518} h={182.057} rot={166.58} />

        {/* Código de vestimenta */}
        <Texto x={214} y={5667} w={98} centro size={20}>FORMAL</Texto>
        <Texto x={213.5} y={5857} w={230} centro justificado size={15}>{EVENTO.vestimenta}</Texto>
        <Deco src={IMG.vestido} x={149} y={5706} w={132} h={147} crop={{ l: '-0.28%', t: '-34.4%', w: '100.55%', h: '160%' }} revelar="aparecer" />

        <Enmascarada src={IMG.fotoDedicatoria} mascara={IMG.mascaraDedicatoria} x={-0.67} y={1755.14} w={438.193} h={584.258}
          mx={-26.327} my={-92.145} mw={482.895} mh={776.648} />
        <Enmascarada src={IMG.fotoVestido} mascara={IMG.mascaraVestido} x={-63} y={3829.99} w={558} h={370} mx={26} my={-0.994} mw={501} mh={374} />

        {/* Carrusel de recuerdos */}
        <Carrusel fotos={GALERIA} />

        {/* Sugerencia de regalo */}
        <Texto x={214.5} y={6627} centro nowrap fuente="s" size={47} color={MARINO} as="h2">Sugerencia de regalo</Texto>
        <Texto x={213.5} y={6685} w={321} centro justificado size={16}>{EVENTO.regaloTexto}</Texto>
        <Texto x={126} y={6774} centro nowrap fuente="s" size={32} as="h3">Lluvia de sobres</Texto>
        <Texto x={330.5} y={6774} centro nowrap fuente="s" size={32} as="h3">Obsequios</Texto>
        <Deco src={IMG.iconoLluviaSobres} x={77} y={6815} w={85} h={85} revelar="aparecer" />
        <Deco src={IMG.iconoRegalo} x={298} y={6840} bw={63.445} bh={65.141} w={47.416} h={50.622} rot={-23.04} revelar="aparecer" />
        <Deco src={IMG.iconoRegalo} x={341.85} y={6840.07} bw={43.151} bh={43.26} w={29.574} h={31.574} rot={-42.78} revelar="aparecer" />
        <Deco src={IMG.iconoRegalo} x={291.92} y={6807} w={40.057} h={42.766} revelar="aparecer" />

        {/* Confirmación */}
        <Texto x={214} y={7659} centro nowrap size={16}>Será un honor compartir<br />esta noche tan especial contigo.</Texto>
        <Texto x={213.5} y={7776} w={265} centro justificado size={16}>
          Por organización, les agradeceremos confirmar su asistencia <strong>antes del {EVENTO.fechaLimite}</strong>
        </Texto>
        {EVENTO.fraseFinal && <Texto x={213.5} y={7943} w={265} centro justificado size={16}>{EVENTO.fraseFinal}</Texto>}
        <Texto x={213.5} y={7562} centro nowrap fuente="s" size={80} color={MARINO} as="h2">Confirmación</Texto>

        <Enmascarada src={IMG.fotoRetrato} mascara={IMG.mascaraRetrato} x={42} y={6057} w={343} h={504} mx={0} my={54} mw={343} mh={395}
          alt={`${EVENTO.quinceanera} con su vestido de XV años`} />
        <Deco src={IMG.floresArreglo} x={-35} y={6544} w={194} h={192.879} crop={CROP_ARREGLO} />
        <Deco src={IMG.floresArreglo} x={233} y={8090} w={194} h={192.879} rot={180} crop={CROP_ARREGLO} />

        {/* Pase de acceso y confirmación */}
        <Confirmacion inv={inv} onResponder={onResponder} />

        {/* Íconos y línea del itinerario */}
        <Deco src={IMG.iconoMisa} x={112} y={4849} w={100} h={100} revelar="aparecer" />
        <Deco src={IMG.iconoRecepcion} x={216} y={4962} w={85} h={85} revelar="aparecer" />
        <Deco src={IMG.iconoBaile} x={118} y={5236} w={87} h={87} revelar="aparecer" />
        {/* La línea va del primer corazón al último */}
        <Deco src={IMG.lineaItinerario} x={211} y={ITINERARIO[0].y} bw={0} bh={ITINERARIO.at(-1).y - ITINERARIO[0].y}
          w={ITINERARIO.at(-1).y - ITINERARIO[0].y} h={2} rot={90} ajuste="fill" revelar="linea" />
        {ITINERARIO.map((p) => (
          <Deco key={p.titulo} src={IMG.puntoItinerario} x={211 - 5.07} y={p.y - 4.6} w={10.14} h={9.24} ajuste="fill" revelar="aparecer" />
        ))}
        <Deco src={IMG.iconoCena} x={234} y={5160} w={67} h={67} revelar="aparecer" />
        <Deco src={IMG.iconoVals} x={107} y={5062} w={87} h={87} revelar="aparecer" />
        <Deco src={IMG.iconoHoraLoca} x={137} y={5413} w={49} h={50} revelar="aparecer" />
        <Deco src={IMG.iconoRegalo} x={242} y={5331} w={52} h={56} revelar="aparecer" />
        <Calendario inicioISO={EVENTO.inicioISO} />
        <Deco src={IMG.fotoParroquia} x={78} y={3328} w={297} h={146} radius={3} revelar="aparecer" />

        {/* Foto de portada (va encima de todo) */}
        <Enmascarada src={IMG.fotoPortada} mascara={IMG.mascaraPortada} x={-125} y={0} w={678} h={452} mw={678} mh={452}
          alt={`${EVENTO.quinceanera} en su sesión de XV años`} revelar="portada" prioridad />
      </main>
      <Musica src={EVENTO.cancion} />
      {fase !== 'abierta' && <PantallaCarga avance={avance} listo={listo} onEntrar={entrar} fase={fase} para={inv?.familia} />}
    </div>
  )
}
