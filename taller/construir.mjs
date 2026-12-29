// Arma sitio/index.html y sitio/js/datos.js con lo que hay en contenido/
// Uso:  node construir.mjs
import fs from 'node:fs';
import { culturas } from './contenido/culturas.mjs';
import { dioses, temas } from './contenido/dioses.mjs';
import { preguntas } from './contenido/comparador.mjs';
import { semana } from './contenido/semana.mjs';
import { relatos } from './contenido/relatos.mjs';
import { largos, cortos, series, canal, estreno } from './contenido/videos.mjs';
import { palabras, marcas, cine, curiosidades } from './contenido/curiosidades.mjs';
import { historias, linea } from './contenido/historias.mjs';
import { arte, museo, fuentes, datos, met } from './contenido/creditos.mjs';

const raiz = new URL('.', import.meta.url).pathname;
const anchos = JSON.parse(fs.readFileSync(raiz + 'contenido/anchos.json', 'utf8'));
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const md = (s) => esc(s).replace(/\*([^*]+)\*/g, '<i>$1</i>').replace(/« /g, '«').replace(/ »/g, '»');
const plano = (s) => String(s).replace(/\*/g, '');
const cul = Object.fromEntries(culturas.map((c) => [c.id, c]));
const nombreC = (id) => cul[id]?.nombre ?? 'Otros';

// ---------- medidas de imagen (para que la página no salte al cargar)
const memo = {};
function medida(n) {
  if (memo[n]) return memo[n];
  const b = fs.readFileSync(`${raiz}sitio/img/${n}.webp`), t = b.toString('latin1', 12, 16);
  let w, h;
  if (t === 'VP8X') { w = 1 + b.readUIntLE(24, 3); h = 1 + b.readUIntLE(27, 3); }
  else if (t === 'VP8 ') { w = b.readUInt16LE(26) & 0x3fff; h = b.readUInt16LE(28) & 0x3fff; }
  else { const v = b.readUInt32LE(21); w = 1 + (v & 0x3fff); h = 1 + ((v >> 14) & 0x3fff); }
  return (memo[n] = [w, h]);
}
// qué parte de la lámina no se puede cortar
const FOCO = { freyja: '50% 100%', gorgonas: '50% 6%', pandora: '50% 6%', wukong: '50% 0%', inmortales: '50% 6%', izanagi: '50% 12%', 'oisin-viejo': '50% 92%', leon: '24% 50%' };
const img = (n, alt = '', cls = '', pronto = false) => {
  const foco = FOCO[n];
  const [w, h] = medida(n);
  return `<img src="img/${n}.webp" alt="${esc(alt)}" width="${w}" height="${h}"${cls ? ` class="${cls}"` : ''}${foco ? ` style="object-position:${foco}"` : ''}${pronto ? '' : ' loading="lazy"'} decoding="async">`;
};
// láminas completas (con su fondo); todo lo demás son figuras recortadas
const LAMINAS = new Set(['persefone', 'gorgonas', 'quimera', 'hela', 'freyja', 'manannan', 'change', 'wukong', 'caronte', 'pandora', 'midas', 'atlas', 'r-valquiria', 'r-fafnir', 'lobos', 'lir', 'midir', 'xiwangmu', 'inmortales', 'ishtar', 'enki', 'sol-luna']);
const ancha = (n, k) => medida(n)[0] > medida(n)[1] * k;
const imgR = (r) => img(r.img, '', r.tinta ? 'tin' : r.figura ? 'fig' + (ancha(r.img, 1.4) ? ' larga' : '') : 'lam');

// ---------- títulos apilados: cada línea ocupa todo el ancho, como en un cartel de imprenta
const mide = (t) => [...t].reduce((a, ch) => a + (anchos[ch] ?? 0.5), 0) + 0.02;
function parte(t, n) {
  const p = t.split(' ');
  if (n <= 1 || p.length === 1) return [t];
  let mejor = null;
  const prueba = (i, resto, lineas) => {
    if (resto === 1) {
      const l = [...lineas, p.slice(i).join(' ')], a = l.map(mide), r = Math.max(...a) / Math.min(...a);
      if (!mejor || r < mejor.r) mejor = { r, l };
      return;
    }
    for (let j = i + 1; j <= p.length - (resto - 1); j++) prueba(j, resto - 1, [...lineas, p.slice(i, j).join(' ')]);
  };
  prueba(0, Math.min(n, p.length), []);
  return mejor.l;
}
const alto = (l) => l.reduce((a, x) => a + 0.84 / mide(x), 0);
function lineas(t, max = 3, tope = 1.15) {
  if (Array.isArray(t)) return t;
  let mejor = null;
  for (let n = 1; n <= max; n++) {
    const l = parte(t, n), a = l.map(mide), r = Math.max(...a) / Math.min(...a), h = alto(l);
    if (h > tope && mejor) continue;
    const nota = r * 0.55 - h * 1.6 + (Math.max(...a) > 7 ? 1.2 : 0);
    if (!mejor || nota < mejor.nota) mejor = { nota, l };
  }
  return mejor.l;
}
const bloque = (t, o = {}) => {
  const l = lineas(t, o.max ?? 3, o.tope ?? 1.15);
  return `<span class="bl">${l.map((x) => `<span class="ln${/[ÁÉÍÓÚÑáéíóúñ]/.test(x) ? ' ac' : ''}" style="--w:${mide(x).toFixed(3)}">${esc(x)}</span>`).join(' ')}</span>`;
};

const yt = (id) => `https://www.youtube.com/watch?v=${id}`;
const fuera = 'target="_blank" rel="noopener"';
const itch = 'https://mitologia-infinita.itch.io/mitologa-infinita-desafo-de-los-dioses';
const tabla = (href, txt, cls = '', ext = false) => `<a class="tabla ${cls}" href="${href}"${ext ? ' ' + fuera : ''}>${txt}</a>`;

// ---------- piezas
function cartel(v) {
  const c = v.c === 'otros' ? 'celta' : v.c, arteCls = v.figura ? 'fig' + (v.cerca ? ' cerca' : '') : v.tinta ? 'tin' : v.moneda ? 'mon' : v.foto ? 'fot' : 'lam';
  const dato = v.estreno ? `<span class="dur" data-estreno>Estreno ${estreno.dia.replace(' de diciembre', ' dic')}</span>` : `<span class="dur">${v.dur}</span>`;
  const pieza = v.img ? img(v.img, '', arteCls) : `<span class="runas-fondo" aria-hidden="true">${llena(aRunas(v.tema))}</span>`;
  return `<a class="cartel c-${c} ${arteCls}-c" href="${yt(v.id)}" ${fuera} data-c="${v.c}${v.c2 ? ' ' + v.c2 : ''}" data-b="${esc((v.tema + ' ' + v.t + ' ' + nombreC(v.c)).toLowerCase())}">
<span class="arte">${pieza}</span>${dato}<b>${bloque(v.tema, { max: 3, tope: 0.62 })}</b><span class="sub">${esc(v.t)}</span></a>`;
}
const joven = { a: 'ᛅ', b: 'ᛒ', c: 'ᚴ', d: 'ᛏ', e: 'ᛁ', f: 'ᚠ', g: 'ᚴ', h: 'ᚼ', i: 'ᛁ', j: 'ᚼ', k: 'ᚴ', l: 'ᛚ', m: 'ᛘ', n: 'ᚾ', o: 'ᚢ', p: 'ᛒ', q: 'ᚴ', r: 'ᚱ', s: 'ᛋ', t: 'ᛏ', u: 'ᚢ', v: 'ᚢ', w: 'ᚢ', y: 'ᛁ', z: 'ᛋ' };
const aRunas = (t) => [...t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')].map((x) => (x === ' ' ? '᛫' : joven[x] ?? '')).join('').replace(/(.)\1+/g, '$1');

const llena = (r) => { let s = r; while ([...s].length < 90) s += '᛫' + r; return s; };

const friso = (cls = '') => `<div class="friso ${cls}" aria-hidden="true"><i></i></div>`;
const lamina = (n, alt, pie, cls = '') => `<figure class="lamina ${cls}">${img(n, alt)}<figcaption>${md(pie)}</figcaption></figure>`;

// una casilla del índice de relatos o de historias
const indice = (r, pre) => `<a class="ind c-${r.c}" href="#${pre}-${r.id}"><span class="in-t">${bloque(r.titulo, { max: 3, tope: 0.6 })}<span class="in-g">${esc(r.gancho)}</span><small>${nombreC(r.c)}</small></span>${imgR(r)}</a>`;

// ================= PORTADA
const ordenMuro = ['HAJcaYyGLJ0', 'J01R7OBv2Fg', 'XCTp17nUomU', 'CODvmy8CoPI', 'tv6TpqJ9BVA', 'IjC9aE1cG1E', 'FjvapnPfrAs', 'NF-uGWNzqQo', 'zyZE5rWwiyo', 'bgwgpTtCMLE'];
const vId = Object.fromEntries(largos.map((v) => [v.id, v]));
const trueno = preguntas[0];

const inicio = `
<section class="heroe" aria-label="Portada"><div class="escena">
<h1><span class="t1">Mitología</span> <span class="t2">Infinita</span></h1>
${img('leigong', 'Lei Gong, dios chino del trueno', 'lei', true)}${img('isis', 'Isis, diosa egipcia', 'isi', true)}${img('quetzalcoatl', 'Quetzalcóatl, dios mexica', 'que', true)}${img('perseo', 'Perseo con la cabeza de Medusa', 'per', true)}${img('thor', 'Thor levanta el puño en la tormenta', 'tho', true)}
</div></section>
${friso()}
<section class="entrada"><div class="ancho">
<p class="grande">Videos, relatos y rarezas de diez mitologías. Están Thor y Zeus, claro. También un dios chino con alas de murciélago y un monstruo mexica con una mano en la cola.</p>
<p class="tablas">${tabla('#videos', 'Ver los videos')}${tabla('#mitologias', 'Elegir una mitología', 'cal')}${tabla('#historia', 'Leer la historia real', 'cal')}</p>
</div></section>

<section class="estreno"><a class="est-lamina" href="#relato-granada">${img('persefone', 'Perséfone en el palacio de Hades rechaza una fruta')}</a>
<div class="est-texto"><p class="est-fecha" data-estreno-largo>Se estrena el ${estreno.dia} en YouTube</p>
<h2>${bloque(['Perséfone'])}</h2>
<p class="grande">La reina que decidía quién volvía de la muerte. La historia completa: el rapto, la granada y una madre que dejó al mundo sin comida.</p>
<p class="tablas">${tabla(yt(estreno.id), '<span data-estreno-boton>Ir al estreno</span>', '', true)}${tabla('#relato-granada', 'Leer el relato', 'cal')}</p></div></section>

<section class="diez"><div class="ancho"><h2 class="frase">En el Yggdrasil cabían nueve mundos. Aquí hay diez.</h2></div>
<div class="puertas">${culturas.map((c) => `<a class="puerta c-${c.id} p-${c.id}" href="#${c.id}"><span class="pn" style="--w:${mide(c.nombre).toFixed(2)}">${c.nombre}</span>${img(c.figura, '')}</a>`).join('')}</div></section>

<section class="muro-c cal-f"><div class="ancho"><div class="cabeza"><h2>${bloque('Los videos', { max: 1 })}</h2><a class="mas" href="#videos">Ver todos</a></div>
<div class="carteles">${ordenMuro.map((i) => cartel(vId[i])).join('\n')}</div></div></section>

<section class="trueno"><div class="ancho"><h2>${bloque(['¿Quién hace', 'el trueno?'])}</h2></div>
<div class="fila" role="group" aria-label="Dioses del trueno">${trueno.figuras.map(([f, n, c], i) => `<button type="button" class="tf tf-${f}" data-i="${i}" aria-pressed="${i === 0}">${img(f, '')}<span>${n}</span></button>`).join('')}</div>
<div class="suelo"><div class="ancho" aria-live="polite">${trueno.figuras.map(([f, n, c], i) => `<p class="td" data-i="${i}"${i ? ' hidden' : ''}><b>${esc(nombreC(c))}.</b> ${md(trueno.r[c][1])}</p>`).join('')}<a class="mas" href="#comparar">Comparar las diez mitologías</a></div></div></section>

<section class="rel-lista"><div class="ancho"><h2>${bloque(['Para leer', 'en dos minutos'])}</h2>
<div class="rl"><ul>${relatos.slice(0, 10).map((r, i) => `<li><a href="#relato-${r.id}" data-i="${i}"><b>${esc(r.titulo)}</b><span>${nombreC(r.c)}</span></a></li>`).join('')}</ul>
<div class="rl-img" aria-hidden="true">${relatos.slice(0, 10).map((r, i) => `<span class="c-${r.c}${i ? '' : ' si'}" data-i="${i}">${imgR(r)}</span>`).join('')}</div></div><a class="mas" href="#relatos">Ver los ${relatos.length} relatos</a></div></section>

<section class="hoy"><div class="ancho hoy-g"><div><p class="hoy-es">Hoy es</p><p class="hoy-dia" id="hoy-dia">jueves</p></div><p class="grande" id="hoy-txt">Júpiter tira rayos; Thor, también. El cambio era fácil. <i>Thursday</i> es el día de Thor.</p></div></section>

<section class="palabras cal-f"><div class="ancho"><h2>${bloque(['Dioses que nombras', 'sin darte cuenta'])}</h2>
<dl>${palabras.slice(0, 6).map(([p, d, t]) => `<div><dt>${p}</dt><dd><b>${esc(d)}.</b> ${md(t)}</dd></div>`).join('')}</dl><a class="mas" href="#curiosidades">Más palabras y curiosidades</a></div></section>

<section class="his-p"><div class="ancho"><h2>${bloque(['Lo que pasó', 'de verdad'])}</h2><p class="grande">Los mitos también tienen historia: quién los escribió, quién los quemó y quién los encontró debajo de una plaza.</p></div>
<div class="indice">${['mani', 'troya', 'huesos', 'viento'].map((k) => indice(historias.find((h) => h.id === k), 'historia')).join('')}</div><div class="ancho"><a class="mas" href="#historia">Ver las ${historias.length} historias y la línea de tiempo</a></div></section>

<section class="runa-t"><div class="ancho rt-g"><div><h2>${bloque(['Tu nombre', 'en una piedra'])}</h2><p class="grande">Los vikingos escribían con dieciséis runas y las pintaban de rojo. Escribe el tuyo y mira cómo quedaría tallado.</p>
<form class="rt-f" id="rt-f"><label for="rt-n">Tu nombre</label><span><input id="rt-n" name="n" maxlength="24" autocomplete="off" autocapitalize="words" spellcheck="false" placeholder="Por ejemplo, Lucía"><button class="tabla" type="submit">Tallar</button></span></form></div>
<p class="rt-runas" id="rt-runas" aria-hidden="true">ᛚᚢᛋᛁᛅ</p></div></section>

<section class="series"><div class="ancho"><h2>${bloque(['Historias largas', 'en capítulos cortos'])}</h2></div>
${series.map((s) => `<div class="serie c-${s.c}"><h3>${esc(s.nombre)}</h3><ol>${s.caps.map(([id, t]) => `<li><a href="${yt(id)}" ${fuera}><span>${esc(t)}</span></a></li>`).join('')}</ol></div>`).join('')}</section>

<section class="juego-t"><div class="ancho jt-g"><div>${'<h2>' + bloque(['El juego'], { max: 1 }) + '</h2>'}<p class="grande">Desafío de los Dioses: mitos griegos con preguntas, cartas, objetos escondidos y 51 relatos. Ya se puede descargar para Android.</p><p class="tablas">${tabla(itch, 'Descargar el juego', '', true)}${tabla('#juego', 'Ver más', 'cal')}</p></div>${img('atenea', 'Atenea con una lechuza en la mano')}</div></section>
`;

// ================= VIDEOS
const usadas = [...new Set(largos.map((v) => v.c))].filter((c) => c !== 'otros');
const vVideos = `
<header class="cab cal-f"><div class="ancho"><h1>${bloque(['La filmoteca'])}</h1>
<div class="filtros"><div class="fichas" role="group" aria-label="Filtrar por mitología"><button type="button" class="ficha" data-f="" aria-pressed="true">Todos</button>${[...usadas, 'japonesa'].map((c) => `<button type="button" class="ficha" data-f="${c}" aria-pressed="false">${nombreC(c)}</button>`).join('')}</div>
<label class="busca"><span>Buscar</span><input type="search" id="v-busca" placeholder="Medusa, Odín, Troya…" autocomplete="off"></label></div></div></header>
<section class="cal-f abajo"><div class="ancho"><div class="carteles" id="v-lista">${largos.map(cartel).join('\n')}</div><p class="vacio" id="v-vacio" hidden>No hay videos con esa búsqueda.</p></div></section>
<section class="series"><div class="ancho"><h2>${bloque(['En capítulos cortos'])}</h2></div>
${series.map((s) => `<div class="serie c-${s.c}"><h3>${esc(s.nombre)}</h3><ol>${s.caps.map(([id, t]) => `<li><a href="${yt(id)}" ${fuera}><span>${esc(t)}</span></a></li>`).join('')}</ol></div>`).join('')}</section>
<section class="sueltos"><div class="ancho"><h2>${bloque(['Cortos sueltos'])}</h2><ul>${cortos.map((v) => `<li><a href="${yt(v.id)}" ${fuera}>${esc(v.t)}</a></li>`).join('')}</ul>
<p class="tablas">${tabla(canal.youtube, 'Suscribirme en YouTube', 'cal', true)}${tabla(canal.facebook, 'Seguir en Facebook', 'cal', true)}</p></div></section>`;

// ================= MITOLOGÍAS
const vMitologias = `<div class="franjas"><h1 class="oculto">Diez mitologías</h1>${culturas.map((c) => `<a class="franja c-${c.id} p-${c.id}" href="#${c.id}"><span class="fn">${bloque([c.nombre])}</span><span class="fd">${esc(c.donde)}</span>${img(c.figura, '')}</a>`).join('')}</div>`;

function vCultura(c, i) {
  const suyos = dioses.filter((d) => d.c === c.id), vids = largos.filter((v) => v.c === c.id || v.c2 === c.id), cur = curiosidades.filter((x) => x.c === c.id && !x.lugar), r = relatos.find((x) => x.id === c.relato);
  const sig = culturas[(i + 1) % culturas.length];
  const pl = c.recorte || c.tinta ? 'libre' : '', repetidas = new Set([c.figura, c.lamina, r.img]);
  let lado = 0;
  const otros = ['HAJcaYyGLJ0', 'XCTp17nUomU', 'tv6TpqJ9BVA', 'FjvapnPfrAs', 'CODvmy8CoPI', 'IjC9aE1cG1E'].map((k) => vId[k]);
  const verTodos = (t) => `<a class="mas" href="#videos">${t}</a>`;
  return `
<header class="cult-h c-${c.id} p-${c.id}"><h1>${bloque([c.nombre])}</h1>${img(c.figura, c.alt)}</header>
${friso()}
<section class="cult-o c-${c.id}"><div class="ancho co-g${c.ancha ? ' ancha' : ''}"><div class="co-t"><p class="datos"><b>Dónde</b> ${esc(c.donde)}.<br><b>Cuándo</b> ${esc(c.cuando)}${/\.$/.test(c.cuando) ? '' : '.'}</p>
<h2>${bloque(c.origenTitulo, { max: 2, tope: 0.7 })}</h2>${c.origen.map((p) => `<p>${md(p)}</p>`).join('')}</div>${lamina(c.lamina, c.laminaAlt, c.laminaPie, pl + (c.tinta ? ' tin' : ''))}</div></section>
<section class="cult-d"><div class="ancho"><h2 class="oculto">Dioses y criaturas</h2><ul class="gente c-${c.id}">${suyos.map((d) => {
    const im = d.img && !repetidas.has(d.img) ? d.img : null;   // en su propia página no se repite una imagen
    if (im) lado++;
    return `<li class="${im ? (lado % 2 ? '' : 'iz') : 'sola'}"><h3>${esc(d.n)}</h3>${im ? `<span class="ge ${LAMINAS.has(im) || (d.tinta && ancha(im, 1.2)) ? 'gl' : 'gf'}${d.tinta || d.losa ? ' gt' : ''}">${img(im, '')}</span>` : ''}<div class="gp"><p>${md(d.p)}</p>${d.v ? `<a class="mas" href="${yt(d.v)}" ${fuera}>Ver el video</a>` : ''}</div></li>`;
  }).join('')}</ul></div></section>
<section class="cult-l c-${c.id}"><div class="ancho cl-g"><div><p class="datos"><b>Un lugar que puedes pisar</b></p><h2>${bloque(c.lugar, { max: 3, tope: 0.75 })}</h2><p class="grande">${md(c.lugarTexto)}</p></div>
<div class="leer"><p class="datos"><b>Para seguir leyendo</b></p>${c.leer.map(([t, p]) => `<h3>${esc(t)}</h3><p>${md(p)}</p>`).join('')}</div></div></section>
${cur.length ? `<section class="cult-c c-${c.id}"><div class="ancho">${cur.map((x) => `<div><h3>${esc(x.t)}</h3><p>${md(x.p)}</p></div>`).join('')}</div></section>` : ''}
<section class="cult-r c-${r.c}"><a href="#relato-${r.id}"><span class="cr-t"><small>Relato</small>${bloque(r.titulo, { max: 3, tope: 0.8 })}<span class="cr-g">${esc(r.gancho)}</span></span>${imgR(r)}</a></section>
<div class="par">${[[relatos.find((x) => x.c === c.id && x.id !== c.relato), 'relato', 'Otro relato'], [historias.find((x) => x.c === c.id), 'historia', 'Historia real']].map(([x, p, t]) => `<a class="c-${c.id}" href="#${p}-${x.id}"><small>${t}</small><b>${esc(x.titulo)}</b><span>${esc(x.gancho)}</span></a>`).join('')}</div>
<section class="cal-f arriba abajo"><div class="ancho">${vids.length > 4 ? `<div class="cabeza"><h2>${bloque(['En video'])}</h2></div><div class="carteles">${vids.slice(0, 10).map(cartel).join('\n')}</div>${vids.length > 10 ? verTodos('Ver todos los videos') : ''}` : vids.length ? `<div class="carteles junto n${vids.length}"><div class="jt"><h2>${bloque(['En video'])}</h2>${verTodos('Ver todos los videos')}</div>${vids.map(cartel).join('\n')}</div>` : `<div class="cabeza"><h2>${bloque(['Mientras tanto,', 'en el canal'])}</h2>${verTodos('Ver todos')}</div><div class="carteles seis">${otros.map(cartel).join('\n')}</div>`}</div></section>
<a class="siguiente c-${sig.id} p-${sig.id}" href="#${sig.id}"><small>Sigue</small>${bloque([sig.nombre])}${img(sig.figura, '')}</a>`;
}

// ================= DIOSES (el muro)
const vDioses = `<section class="muro"><div class="ancho"><h1>${bloque(['El muro de los nombres'], { max: 1 })}</h1>
<p class="muro-i">Son ${dioses.length}. Toca uno.</p>
<div class="fichas osc" role="group" aria-label="Filtrar por tema"><button type="button" class="ficha" data-f="" aria-pressed="true">Todos</button>${Object.entries(temas).map(([k, t]) => `<button type="button" class="ficha" data-f="${k}" aria-pressed="false">${t}</button>`).join('')}</div>
<p class="nombres">${dioses.map((d, i) => `<button type="button" class="nm c-${d.c}" data-i="${i}" data-d="${d.d.join(' ')}"><span>${esc(d.n)}</span></button>`).join(' ')}</p>
<p class="leyenda">${culturas.map((c) => `<span class="c-${c.id}">${c.nombre}</span>`).join(' ')}</p></div></section>`;

// ================= COMPARAR
const vComparar = `<section class="comp"><div class="ancho"><h1>${bloque(['La misma pregunta,', 'diez respuestas'])}</h1>
<div class="fichas gr" role="group" aria-label="Elegir pregunta">${preguntas.map((p, i) => `<button type="button" class="ficha" data-p="${p.id}" aria-pressed="${i === 0}">${p.corta}</button>`).join('')}</div></div>
${preguntas.map((p, i) => `<div class="resp" id="p-${p.id}"${i ? ' hidden' : ''}><h2 class="ancho">${esc(p.larga)}</h2>${culturas.map((c) => `<div class="fr c-${c.id}"><div class="ancho"><a href="#${c.id}">${c.nombre}</a><b>${esc(p.r[c.id][0])}</b><p>${md(p.r[c.id][1])}</p></div></div>`).join('')}</div>`).join('')}</section>`;

// ================= RELATOS
const vRelatos = `<h1 class="oculto">Relatos</h1><div class="indice">${relatos.map((r) => indice(r, 'relato')).join('')}</div>`;
const vHistoria = `<header class="his-h"><div class="ancho"><h1>${bloque(['La historia', 'detrás del mito'])}</h1><p class="grande">Nada de esto es leyenda. Hubo un fraile, un incendio, un tesoro perdido y un libro que cruzó el mar con escolta.</p></div></header>
<div class="indice">${historias.map((h) => indice(h, 'historia')).join('')}</div>
<section class="linea"><div class="ancho"><h2>${bloque(['Cinco mil años', 'en una lista'])}</h2><ol>${linea.map(([t, c, p, k]) => `<li class="c-${c}"><b>${esc(t)}</b><p>${md(p)}</p><a class="mas" href="#${k}">${/^(relato|historia)-/.test(k) ? 'Leer' : nombreC(k)}</a></li>`).join('')}</ol></div></section>`;
function vRelato(r, i, lista = relatos, pre = 'relato') {
  const s = lista[(i + 1) % lista.length], min = Math.max(2, Math.round(r.texto.join(' ').split(' ').length / 130));
  return `<article class="relato c-${r.c}"><div class="ancho re-g${ancha(r.img, 2) ? ' fri' : ''}"><div class="re-i">${lamina(r.img, r.alt, r.pie, (r.tinta ? 'tin ' : '') + (r.figura || r.recorte || r.tinta ? 'libre' : ''))}</div>
<div class="re-t"><p class="datos"><a href="#${r.c}">Mitología ${nombreC(r.c).toLowerCase()}</a>, ${pre === 'historia' ? 'historia real, ' : ''}${min} minutos</p><h1>${bloque(r.titulo, { max: 4, tope: 0.95 })}</h1>${r.texto.map((p) => `<p>${md(p)}</p>`).join('')}
<p class="re-f"><b>De dónde sale.</b> ${md(r.fuente)}</p>${r.video ? `<p class="tablas">${tabla(yt(r.video), 'Ver el video', '', true)}</p>` : ''}</div></div></article>
<a class="siguiente rs c-${s.c}" href="#${pre}-${s.id}"><small>${pre === 'historia' ? 'Otra historia real' : 'Otro relato'}</small>${bloque(s.titulo, { max: 2, tope: 0.4 })}</a>`;
}

// ================= CURIOSIDADES
const vCuriosidades = `<section class="curi"><div class="ancho"><h1>${bloque(['Cosas raras', 'pero ciertas'])}</h1><div class="cu-g">${curiosidades.map((x) => `<div><h2>${esc(x.t)}</h2>${x.img ? `<span class="cu-i">${img(x.img, '')}</span>` : ''}<p>${md(x.p)}</p><a class="mas" href="#${x.c}">${nombreC(x.c)}</a></div>`).join('')}</div></div></section>
<section class="cine"><div class="ancho"><h2>${bloque(['En la pantalla', 'y en el mito'])}</h2></div>${cine.map((x) => `<div class="ci"><div class="ci-f"><h3>${esc(x.obra)}</h3><p>${md(x.film)}</p></div><div class="ci-m"><p>${md(x.mito)}</p></div></div>`).join('')}</section>
<section class="palabras cal-f"><div class="ancho"><h2>${bloque(['Dioses que nombras', 'sin darte cuenta'])}</h2><dl>${palabras.map(([p, d, t]) => `<div><dt>${p}</dt><dd><b>${esc(d)}.</b> ${md(t)}</dd></div>`).join('')}</dl></div></section>
<section class="marcas"><div class="ancho"><h2>${bloque(['Dioses con tienda'])}</h2><dl>${marcas.map(([m, t]) => `<div><dt>${m}</dt><dd>${md(t)}</dd></div>`).join('')}</dl></div></section>`;

// ================= RUNAS
const vRunas = `<section class="runas"><div class="ancho ru-g"><div><h1>${bloque(['Tu nombre', 'en runas'])}</h1>
<form id="ru-f" class="rt-f"><label for="ru-n">Escribe un nombre</label><span><input id="ru-n" maxlength="24" autocomplete="off" autocapitalize="words" spellcheck="false" placeholder="Por ejemplo, Lucía"></span></form>
<div class="fichas osc" role="group" aria-label="Alfabeto"><button type="button" class="ficha" data-a="joven" aria-pressed="true">Vikingas, 16 runas</button><button type="button" class="ficha" data-a="antiguo" aria-pressed="false">Antiguas, 24 runas</button></div>
<p class="ru-x" id="ru-x"></p><p class="tablas"><button type="button" class="tabla" id="ru-c">Copiar las runas</button></p><p class="ru-ok" id="ru-ok" aria-live="polite"></p></div>
<figure class="piedra"><svg viewBox="0 0 600 740" role="img" aria-labelledby="ru-tit"><title id="ru-tit">Piedra rúnica con tu nombre</title>${fs.readFileSync(raiz + 'fuente/piedra.svg', 'utf8')}<g class="rb" id="ru-banda" text-anchor="middle"></g><g class="pg" id="ru-gr" text-anchor="middle"></g><text class="pn2" id="ru-lat" x="300" y="520" text-anchor="middle"></text></svg>
<figcaption>En la banda dice: «<span id="ru-frase"></span> hizo levantar esta piedra». Es la fórmula que se repite en las piedras rúnicas de Suecia.</figcaption></figure></div></section>
<section class="ru-tb"><div class="ancho"><h2>${bloque(['Letra por letra'])}</h2><ol id="ru-letras"></ol><p>Las runas escriben sonidos, no letras. Por eso la H muda no se talla, la C de «Cecilia» suena como S, y las letras repetidas se escriben una sola vez, como hacían ellos.</p></div></section>`;

// ================= JUEGO, CRÉDITOS
const modos = [
  ['ocre', 'Preguntas', 'Respondes sobre cada personaje, y las vidas se acaban.', ['juego-atenea']],
  ['turq', 'Cartas', 'Un juego de memoria: volteas las cartas y buscas las parejas.', ['m-persefone', 'm-persefone']],
  ['rojo', 'La Forja de Hefesto', 'Hay reliquias escondidas en cada escena. Tienes que encontrarlas.', ['m-hefesto']],
  ['azul', 'Relatos', 'Son 51 mitos contados con imágenes y narración.', ['quimera']],
  ['verde', 'Árbol', 'Tu colección de personajes, y quién es pariente de quién.', ['atenea']],
];
const vJuego = `<section class="juego"><div class="ancho ju-g"><div><h1>${bloque(['Desafío', 'de los Dioses'])}</h1><p class="grande">El juego de Mitología Infinita, para descubrir los mitos griegos con preguntas, cartas, objetos escondidos e historias.</p><p>Para Android, en español, inglés y portugués.</p>
<p class="tablas">${tabla(itch, 'Descargar el juego', '', true)}</p></div><div class="ju-c">${img('juego-menu', 'Menú del juego, con sus cinco modos', '', true)}${img('juego-cartas', 'Tablero de cartas con una pareja descubierta', '', true)}</div></div></section>
<section class="modos"><h2 class="ancho">Cinco formas de jugar</h2>${modos.map(([c, t, p, im]) => `<div class="modo mo-${c}"><div class="ancho mo-g"><div><h3>${esc(t)}</h3><p>${esc(p)}</p></div><div class="mo-i">${im.map((n) => img(n, '')).join('')}</div></div></div>`).join('')}<div class="ancho mo-f"><div><h3>Un regalo por día</h3><p class="grande">Cada día te dan monedas y una carta distinta para el álbum. Son 50.</p><p class="grande">Mientras juegas vas desbloqueando relatos y personajes.</p></div>${img('juego-regalo', 'Cofre del regalo diario')}</div></section>
<section class="instala"><div class="ancho"><h2>Cómo instalarlo</h2><ol><li>Desde tu celular, toca <b>Descargar el juego</b> y baja el archivo en itch.io. Si te ofrece apoyar con dinero, puedes seguir sin pagar.</li><li>Abre el archivo descargado. Android avisará que no viene de Google Play y te pedirá permiso para instalar apps de tu navegador. Acéptalo.</li><li>Toca <b>Instalar</b>. Después puedes volver a quitar ese permiso.</li></ol><p>Bájalo solo desde aquí. Si lo ves en otra web, no lo subimos nosotros.</p><p class="tablas">${tabla(itch, 'Descargar el juego', '', true)}</p></div></section>`;
const vCreditos = `<section class="cred cal-f"><div class="ancho"><h1>${bloque(['Quién hizo qué'])}</h1><p class="grande">Las ilustraciones son obras reales, casi todas de hace más de cien años y libres de derechos. Las recortamos y les pusimos color de fondo. Las capturas del juego son de Desafío de los Dioses.</p>
<dl>${arte.map(([a, t]) => `<div><dt>${esc(a)}</dt><dd>${md(t)}</dd></div>`).join('')}<div><dt>Museo Metropolitano, Nueva York</dt><dd>${museo.map(([t, id]) => `<a href="${met(id)}" ${fuera}>${esc(t)}</a>`).join('. ')}. Fotos de dominio público (CC0).</dd></div>
<div><dt>Letras y adornos</dt><dd>La letra de los títulos, la serpiente y la trenza se dibujaron para esta página, a partir de las runas y la talla en madera vikinga. El texto está en Piazzolla, de Juan Pablo del Peral.</dd></div>
<div><dt>Las historias</dt><dd>${fuentes.map(md).join('. ')}.</dd></div>
<div><dt>Los datos sueltos</dt><dd>Fechas, lugares y costumbres se pueden comprobar aquí: ${datos.map(([t, u]) => `<a href="${u}" ${fuera}>${esc(t)}</a>`).join('. ')}.</dd></div></dl></div></section>`;

// ================= PÁGINA
const menu = [['videos', 'Videos'], ['mitologias', 'Mitologías'], ['dioses', 'Dioses'], ['relatos', 'Relatos'], ['historia', 'Historia'], ['comparar', 'Comparar'], ['curiosidades', 'Curiosidades'], ['runas', 'Runas'], ['juego', 'Juego']];
const vista = (id, html, activa) => `<div class="vista${activa ? ' activa' : ''}" id="v-${id}" data-v="${id}">${html}</div>`;
const simple = fs.readFileSync(raiz + 'sitio/img/serpiente-simple.svg', 'utf8').replace(/<\?xml[^>]*>/, '').replace('<svg', '<svg aria-hidden="true" focusable="false"');
const grande = fs.readFileSync(raiz + 'sitio/img/serpiente.svg', 'utf8').replace(/<\?xml[^>]*>/, '').replace('<svg', '<svg role="img" aria-label="Serpiente en forma de infinito con «mitología infinita» en runas"');

const html = `<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Mitología Infinita</title>
<meta name="claude:search" content="Sitio de Mitología Infinita, canal de mitología en español: videos con filtros, diez mitologías (nórdica, griega, egipcia, celta, mesopotámica, china, japonesa, mexica, maya e inca), ${dioses.length} dioses y criaturas, ${relatos.length} relatos, historia real con línea de tiempo, comparador, curiosidades, cine contra mito, tu nombre en runas y Desafío de los Dioses, el juego para Android.">
<meta name="description" content="Videos, relatos, historia y curiosidades de diez mitologías.">
<link rel="canonical" href="https://mitologiainfinita.github.io/">
<meta property="og:type" content="website">
<meta property="og:locale" content="es_LA">
<meta property="og:url" content="https://mitologiainfinita.github.io/">
<meta property="og:title" content="Mitología Infinita">
<meta property="og:description" content="Videos, relatos, historia y curiosidades de diez mitologías.">
<meta property="og:image" content="https://mitologiainfinita.github.io/img/vista-previa.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#17110E">
<link rel="icon" href="img/icono.svg" type="image/svg+xml">
<link rel="preload" href="fuentes/InfinitaRuna.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="css/estilo.css">
<script>document.documentElement.classList.add('js')</script>
</head>
<body>
<header class="barra"><a class="marca" href="#inicio" aria-label="Mitología Infinita, inicio">${simple}<span>Mitología Infinita</span></a>
<nav class="menu" aria-label="Secciones">${menu.map(([h, t]) => `<a href="#${h}">${t}</a>`).join('')}</nav>
<button type="button" class="abrir" aria-expanded="false" aria-controls="panel">Menú</button></header>
<div class="panel" id="panel" hidden><nav aria-label="Menú">${menu.map(([h, t]) => `<a href="#${h}">${t}</a>`).join('')}</nav><p><a href="${canal.youtube}" ${fuera}>YouTube</a> <a href="${canal.facebook}" ${fuera}>Facebook</a></p></div>
<main id="contenido" tabindex="-1">
${vista('inicio', inicio, true)}
${vista('videos', vVideos)}
${vista('mitologias', vMitologias)}
${culturas.map((c, i) => vista(c.id, vCultura(c, i))).join('\n')}
${vista('dioses', vDioses)}
${vista('comparar', vComparar)}
${vista('relatos', vRelatos)}
${relatos.map((r, i) => vista('relato-' + r.id, vRelato(r, i))).join('\n')}
${vista('historia', vHistoria)}
${historias.map((h, i) => vista('historia-' + h.id, vRelato(h, i, historias, 'historia'))).join('\n')}
${vista('curiosidades', vCuriosidades)}
${vista('runas', vRunas)}
${vista('juego', vJuego)}
${vista('creditos', vCreditos)}
</main>
${friso()}
<footer class="pie"><div class="ancho pie-g"><div class="pie-m">${grande}</div><nav aria-label="Pie">${menu.map(([h, t]) => `<a href="#${h}">${t}</a>`).join('')}<a href="#creditos">Créditos y fuentes</a></nav><p class="pie-s"><a href="${canal.youtube}" ${fuera}>YouTube</a><a href="${canal.facebook}" ${fuera}>Facebook</a></p></div></footer>
<dialog class="dg" id="dg" aria-labelledby="dg-n"><button type="button" class="dg-x" aria-label="Cerrar">Cerrar</button><div class="dg-i" id="dg-i"></div><div class="dg-t"><p class="datos" id="dg-c"></p><h2 id="dg-n"></h2><p id="dg-p"></p><p class="tablas" id="dg-a"></p></div></dialog>
<script src="js/datos.js"></script>
<script src="js/app.js"></script>
</body>
</html>
`;
fs.writeFileSync(raiz + 'sitio/index.html', html);
const med = (n) => (n ? medida(n) : null);
fs.writeFileSync(raiz + 'sitio/js/datos.js', `// Generado por construir.mjs\nwindow.MI = ${JSON.stringify({
  estreno, semana,
  culturas: Object.fromEntries(culturas.map((c) => [c.id, c.nombre])),
  dioses: dioses.map((d) => ({ n: d.n, c: d.c, t: d.t, p: d.p, img: d.img, m: med(d.img), k: d.img ? (LAMINAS.has(d.img) ? 'lam' : d.tinta ? 'tin' : 'fig') : undefined, f: d.f, o: FOCO[d.img], v: d.v })),
  ancho: Object.fromEntries(Object.entries(anchos).filter(([k]) => k.codePointAt(0) >= 0x16a0 && k.codePointAt(0) <= 0x16ff)),
}, null, 1)};\n`);
const usados = new Set([...html.matchAll(/img\/([\w-]+)\.(webp|svg)/g)].map((m) => m[1] + '.' + m[2]).concat(dioses.filter((d) => d.img).map((d) => d.img + '.webp'), ['friso.svg']));
const hay = fs.readdirSync(raiz + 'sitio/img');
console.log('index.html', Math.round(html.length / 1024), 'KB; imágenes usadas', usados.size, 'de', hay.length);
console.log('sin usar:', hay.filter((f) => !usados.has(f)).join(' '));
console.log('faltan:', [...usados].filter((f) => !hay.includes(f)).join(' '));
