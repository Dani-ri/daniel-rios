// Fórmulas y tablas grandes en pantallas estrechas.
//
// Una fórmula en bloque que no cabe en la columna se reduce primero un poco.
// Si con eso no basta, se parte en varias líneas, de mejor a peor sitio:
//   1. por sus separaciones naturales (\quad y \qquad),
//   2. después de un signo de relación (=, ≤, ⟹),
//   3. después de un signo de operación (+, −), fuera de paréntesis,
//   4. y solo como último recurso, dentro de un paréntesis.
// En cada paso se prueba a reducir un poco antes de pasar al siguiente.
// Una tabla que no cabe se reduce hasta que quepa (con un mínimo).
// En pantallas anchas no se toca nada.

const REDUCCIONES = [0.88, 0.8, 0.74, 0.7, 0.6]; // la última es el mínimo
const TABLA_MINIMA = 10; // px de letra como mínimo en una tabla

const cabe = (d: HTMLElement) => d.scrollWidth <= d.clientWidth + 1;

const atomos = (base: Element) =>
  [...base.children].filter((c) => !c.classList.contains('mspace') && !c.classList.contains('strut'));

// \quad y \qquad: KaTeX los dibuja como un hueco con margen de 1em o 2em
function esSeparador(el: Element): boolean {
  if (!el.classList.contains('mspace')) return false;
  const m = (el as HTMLElement).style.marginRight;
  return m.endsWith('em') && parseFloat(m) >= 0.9;
}

function ultimo(base: Element): Element | undefined {
  const a = atomos(base);
  return a[a.length - 1];
}

// +1 si el átomo abre un paréntesis, −1 si lo cierra. \big( y \Big[ no llevan
// la clase mopen, así que también se mira el carácter.
function delimitador(a: Element): number {
  if (a.classList.contains('mopen')) return 1;
  if (a.classList.contains('mclose')) return -1;
  if (!a.querySelector(':scope > .delimsizing')) return 0;
  const t = (a.textContent || '').trim();
  if ('([{⟨⌊⌈'.includes(t)) return 1;
  if (')]}⟩⌋⌉'.includes(t)) return -1;
  return 0;
}

const span = (clase: string, padre: Element) => {
  const s = document.createElement('span');
  s.className = clase;
  padre.appendChild(s);
  return s;
};

// Reorganiza la fórmula en grupos (entre \quad o \qquad), subgrupos (entre
// signos de relación) y trozos (entre + o − fuera de paréntesis). Sin la clase
// .partida se ve exactamente igual que antes.
function preparar(html: HTMLElement) {
  if (html.dataset.preparada) return;
  const bases = [...html.children].filter((e) => e.classList.contains('base'));
  if (!bases.length) return;
  const otros = [...html.children].filter((e) => !e.classList.contains('base'));

  // KaTeX ya parte la fórmula en bases después de cada signo de relación o de
  // operación. Aquí además se separa cada base por sus \quad y \qquad.
  const piezas: Element[] = []; // bases y separadores
  for (const base of bases) {
    const hijos = [...base.children];
    const strut = hijos.find((c) => c.classList.contains('strut'));
    const nueva = () => {
      const b = base.cloneNode(false) as Element;
      if (strut) b.appendChild(strut.cloneNode(true));
      return b;
    };
    let actual = nueva();
    let llena = false;
    for (const hijo of hijos) {
      if (hijo === strut) continue;
      if (esSeparador(hijo)) {
        if (llena) piezas.push(actual);
        piezas.push(hijo);
        actual = nueva();
        llena = false;
      } else {
        actual.appendChild(hijo);
        llena = true;
      }
    }
    if (llena) piezas.push(actual);
  }

  html.textContent = '';
  let nivel = 0; // paréntesis abiertos
  let grupo: HTMLElement | null = null;
  let sub: HTMLElement | null = null;
  let trozo: HTMLElement | null = null;
  for (const p of piezas) {
    if (esSeparador(p)) {
      span('sep', html).appendChild(p);
      grupo = sub = trozo = null;
      continue;
    }
    grupo ??= span('grupo', html);
    sub ??= span('sub', grupo);
    trozo ??= span('trozo', sub);
    trozo.appendChild(p);
    for (const a of atomos(p)) nivel = Math.max(0, nivel + delimitador(a));
    const u = ultimo(p);
    const fuera = nivel === 0;
    const producto = !!u && u.classList.contains('mbin') && /[⋅·×]/.test(u.textContent || '');
    if (fuera && u?.classList.contains('mrel')) sub = trozo = null;
    else if (fuera && !producto) trozo = null;
  }
  otros.forEach((o) => html.appendChild(o));
  html.dataset.preparada = '1';
}

function reducir(d: HTMLElement, k: HTMLElement, tam: number, minimo: number): boolean {
  for (let s = 0.98; !cabe(d) && s >= minimo - 1e-9; s -= 0.02) {
    k.style.fontSize = `${tam * s}px`;
  }
  return cabe(d);
}

function ajustar(d: HTMLElement) {
  const k = d.querySelector<HTMLElement>(':scope > .katex');
  const html = k?.querySelector<HTMLElement>(':scope > .katex-html');
  if (!k || !html) return;

  d.classList.remove('partida');
  k.style.fontSize = '';
  html.querySelectorAll('.abre').forEach((e) => e.classList.remove('abre'));
  if (cabe(d)) return;

  const tam = parseFloat(getComputedStyle(k).fontSize);
  if (reducir(d, k, tam, REDUCCIONES[0])) return;
  k.style.fontSize = '';

  preparar(html);
  d.classList.add('partida');
  const pasos = [':scope > .grupo', ':scope > .grupo.abre > .sub', ':scope > .grupo.abre > .sub.abre > .trozo'];
  pasos.forEach((selector, i) => {
    if (cabe(d)) return;
    html.querySelectorAll<HTMLElement>(selector).forEach((e) => {
      if (e.scrollWidth > d.clientWidth + 1) e.classList.add('abre');
    });
    reducir(d, k, tam, REDUCCIONES[i + 1]);
  });
  reducir(d, k, tam, REDUCCIONES[REDUCCIONES.length - 1]);
}

function ajustarTabla(t: HTMLElement) {
  t.style.fontSize = '';
  if (cabe(t)) return;
  const tam = parseFloat(getComputedStyle(t).fontSize);
  for (let s = 0.96; !cabe(t) && tam * s >= TABLA_MINIMA; s -= 0.04) {
    t.style.fontSize = `${tam * s}px`;
  }
}

export function encajar() {
  document.querySelectorAll<HTMLElement>('.katex-display').forEach(ajustar);
  document.querySelectorAll<HTMLElement>('.prose table').forEach(ajustarTabla);
}

export function vigilar() {
  if (!document.querySelector('.katex-display, .prose table')) return;
  const ahora = () => encajar();
  ahora();
  document.fonts?.ready.then(ahora);
  window.addEventListener('load', ahora);
  let espera = 0;
  let anchoPrevio = window.innerWidth;
  window.addEventListener('resize', () => {
    if (window.innerWidth === anchoPrevio) return; // en el móvil, la barra de direcciones cambia solo el alto
    anchoPrevio = window.innerWidth;
    clearTimeout(espera);
    espera = window.setTimeout(ahora, 150);
  });
}
