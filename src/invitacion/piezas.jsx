// Piezas básicas del lienzo. Todas las medidas son las del diseño de Figma (lienzo de 428 px de ancho);
// el lienzo completo se escala al ancho de la pantalla.

const FUENTES = {
  k: 'f-kaisei',      // Kaisei Decol Medium
  kr: 'f-kaisei-r',   // Kaisei Decol Regular
  s: 'f-script',      // Kapakana
  barra: 'f-barra',   // Libre Barcode 39 Extended Text
  allison: 'f-allison', // Allison
}

// Aumento de los textos chicos respecto al diseño, para que se lean bien en el celular.
// 1 = tamaño original de Figma. Los textos grandes (títulos) no cambian.
export const AUMENTO_TEXTO = { chico: 1.3, mediano: 1.15 }

function aumento(size) {
  if (size <= 13) return AUMENTO_TEXTO.chico
  if (size <= 20) return AUMENTO_TEXTO.mediano
  return 1
}

/** Texto posicionado. `centro` centra en x; `derecha` alinea a la derecha terminando en x; `medioY` centra en y; `arriba` hace que el texto termine en y; `justificado` alinea a ambos lados (la última línea va centrada). */
export function Texto({
  x, y, w, centro, derecha, medioY, arriba, justificado, fuente = 'k', size, color = '#000', nowrap,
  as: Tag = 'p', revelar = 'subir', className = '', style, children,
}) {
  const k = aumento(size)
  // Los textos con ancho fijo se ensanchan un poco para no partirse en demasiadas líneas
  const ancho = w && k > 1 ? w * 1.12 : w
  return (
    <Tag
      className={`pieza texto ${FUENTES[fuente]} ${className}`}
      data-revelar={revelar || undefined}
      style={{
        left: derecha ? x - ancho : x,
        top: y,
        width: ancho,
        fontSize: size * k,
        color,
        textAlign: justificado ? 'justify' : centro ? 'center' : derecha ? 'right' : undefined,
        textAlignLast: justificado ? 'center' : undefined,
        hyphens: justificado ? 'auto' : undefined,
        whiteSpace: nowrap ? 'nowrap' : undefined,
        translate: `${centro ? '-50%' : '0'} ${medioY ? '-50%' : arriba ? '-100%' : '0'}`,
        ...style,
      }}
    >
      {children}
    </Tag>
  )
}

/**
 * Imagen decorativa. (x, y, bw, bh) es la caja que ocupa en el diseño; (w, h) el tamaño de la imagen
 * antes de girarla. `crop` reproduce los recortes de Figma: { l, t, w, h } en porcentajes.
 */
export function Deco({
  src, x, y, w, h, bw = w, bh = h, rot = 0, flipX, flipY, crop, insetX, ajuste = 'cover',
  radius, revelar = 'flor', className = '',
}) {
  const transform = [
    rot ? `rotate(${rot}deg)` : '',
    flipX || flipY ? `scale(${flipX ? -1 : 1}, ${flipY ? -1 : 1})` : '',
  ].join(' ').trim()

  let estiloImg
  if (crop) estiloImg = { position: 'absolute', left: crop.l, top: crop.t, width: crop.w, height: crop.h, maxWidth: 'none' }
  else if (insetX) estiloImg = { position: 'absolute', top: 0, bottom: 0, left: insetX, right: insetX, width: 'auto', height: '100%' }
  else estiloImg = { width: '100%', height: '100%', objectFit: ajuste }

  return (
    <div
      className={`pieza ${className}`}
      data-revelar={revelar || undefined}
      aria-hidden="true"
      style={{ left: x + bw / 2 - w / 2, top: y + bh / 2 - h / 2, width: w, height: h }}
    >
      <div
        className="pieza-giro"
        style={{ transform: transform || undefined, borderRadius: radius, overflow: crop || radius ? 'hidden' : undefined }}
      >
        <img src={src} alt="" draggable="false" loading="lazy" style={estiloImg} />
      </div>
    </div>
  )
}

/** Foto recortada con una máscara SVG, igual que los "Mask group" de Figma. */
export function Enmascarada({ src, mascara, x, y, w, h, mx = 0, my = 0, mw, mh, alt = '', revelar = 'aparecer', prioridad }) {
  const m = `url("${mascara}")`
  return (
    <div
      className="pieza enmascarada"
      data-revelar={revelar || undefined}
      style={{
        left: x, top: y, width: w, height: h,
        WebkitMaskImage: m, maskImage: m,
        WebkitMaskPosition: `${mx}px ${my}px`, maskPosition: `${mx}px ${my}px`,
        WebkitMaskSize: `${mw}px ${mh}px`, maskSize: `${mw}px ${mh}px`,
      }}
    >
      <img src={src} alt={alt} loading={prioridad ? 'eager' : 'lazy'} />
    </div>
  )
}

/** Rectángulo de color sólido. */
export function Bloque({ x, y, w, h, color, radius, revelar = 'aparecer', children, className = '', style }) {
  return (
    <div
      className={`pieza ${className}`}
      data-revelar={revelar || undefined}
      style={{ left: x, top: y, width: w, height: h, background: color, borderRadius: radius, ...style }}
    >
      {children}
    </div>
  )
}