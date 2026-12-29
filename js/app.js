// Mitología Infinita
{
const $ = (s, d = document) => d.querySelector(s), $$ = (s, d = document) => [...d.querySelectorAll(s)];
const MI = window.MI, esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const md = (s) => esc(s).replace(/\*([^*]+)\*/g, '<i>$1</i>');
const liso = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

// ---------- cambiar de sección
const vistas = Object.fromEntries($$('.vista').map((v) => [v.dataset.v, v]));
const alturas = {};
let actual = 'inicio', porClic = false;
const panel = $('#panel'), abrir = $('.abrir');
function menu(si) { panel.hidden = !si; abrir.setAttribute('aria-expanded', si); abrir.textContent = si ? 'Cerrar' : 'Menú'; document.documentElement.style.overflow = si ? 'hidden' : ''; }
abrir.addEventListener('click', () => menu(panel.hidden));
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !panel.hidden) { menu(false); abrir.focus(); } });
const madre = (v) => (v.startsWith('relato-') ? 'relatos' : MI.culturas[v] ? 'mitologias' : v);
function ir(v, inicio) {
  if (!vistas[v]) v = 'inicio';
  const cambia = v !== actual;
  if (cambia) alturas[actual] = window.scrollY;
  for (const k in vistas) vistas[k].classList.toggle('activa', k === v);
  $$('.menu a, .panel nav a').forEach((a) => (a.hash === '#' + madre(v) ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')));
  menu(false);
  actual = v;
  if (inicio) return;
  window.scrollTo(0, porClic ? 0 : alturas[v] || 0);
  if (porClic && cambia) $('#contenido').focus({ preventScroll: true });
  porClic = false;
}
document.addEventListener('click', (e) => {
  const a = e.target.closest('a[href^="#"]');
  if (!a) return;
  porClic = true;
  if (a.hash === location.hash || (a.hash === '#inicio' && !location.hash)) { e.preventDefault(); ir(a.hash.slice(1)); }
});
window.addEventListener('hashchange', () => ir(location.hash.slice(1) || 'inicio'));

// ---------- estreno: cuando pasa la fecha cambia solo
{
  const h = new Date(), hoy = `${h.getFullYear()}-${String(h.getMonth() + 1).padStart(2, '0')}-${String(h.getDate()).padStart(2, '0')}`;
  if (hoy > MI.estreno.fecha) {
    $('[data-estreno-largo]').textContent = 'Ya está en YouTube';
    $('[data-estreno-boton]').textContent = 'Ver el video';
    $$('[data-estreno]').forEach((x) => (x.textContent = 'Nuevo'));
  } else if (hoy === MI.estreno.fecha) {
    $('[data-estreno-largo]').textContent = 'Se estrena hoy en YouTube';
    $$('[data-estreno]').forEach((x) => (x.textContent = 'Hoy'));
  }
}

// ---------- hoy es…
{ const d = MI.semana[new Date().getDay()]; $('#hoy-dia').textContent = d.dia; $('#hoy-txt').innerHTML = md(d.p); }

// ---------- trueno
const tf = $$('.tf');
function truena(i) { tf.forEach((b, k) => b.setAttribute('aria-pressed', k === i)); $$('.td').forEach((p, k) => (p.hidden = k !== i)); }
tf.forEach((b, i) => b.addEventListener('click', () => { truena(i); b.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' }); }));

// ---------- la imagen que acompaña a la lista de relatos
{ const f = $$('.rl-img span'), pon = (a) => f.forEach((x) => x.classList.toggle('si', x.dataset.i === a.dataset.i)); $$('.rl a').forEach((a) => { a.addEventListener('mouseenter', () => pon(a)); a.addEventListener('focus', () => pon(a)); }); }

// ---------- filmoteca
const filtro = { c: '', q: '' };
function filma() {
  let n = 0; const q = liso(filtro.q.trim());
  $$('#v-lista .cartel').forEach((v) => { const si = (!filtro.c || v.dataset.c.split(' ').includes(filtro.c)) && (!q || liso(v.dataset.b).includes(q)); v.hidden = !si; n += si; });
  $('#v-vacio').hidden = n > 0;
  $$('#v-videos .ficha').forEach((b) => b.setAttribute('aria-pressed', b.dataset.f === filtro.c));
}
$$('#v-videos .ficha').forEach((b) => b.addEventListener('click', () => { filtro.c = b.dataset.f; filma(); }));
$('#v-busca').addEventListener('input', (e) => { filtro.q = e.target.value; filma(); });

// ---------- muro de los nombres
let tema = '';
function muro() { $$('.nm').forEach((b) => b.classList.toggle('no', !!tema && !b.dataset.d.split(' ').includes(tema))); $$('#v-dioses .ficha').forEach((b) => b.setAttribute('aria-pressed', b.dataset.f === tema)); }
$$('#v-dioses .ficha').forEach((b) => b.addEventListener('click', () => { tema = b.dataset.f; muro(); }));
const dg = $('#dg');
$$('.nm').forEach((b) => b.addEventListener('click', () => {
  const d = MI.dioses[b.dataset.i];
  dg.className = 'dg c-' + d.c;
  const i = $('#dg-i'); i.className = 'dg-i ' + (d.k || ''); i.style.background = d.f || '';
  i.innerHTML = d.img ? `<img src="img/${d.img}.webp" alt="" width="${d.m[0]}" height="${d.m[1]}"${d.o ? ` style="object-position:${d.o}"` : ''}>` : '';
  $('#dg-c').textContent = MI.culturas[d.c] + ', ' + d.t; $('#dg-n').textContent = d.n; $('#dg-p').innerHTML = md(d.p);
  $('#dg-a').innerHTML = (d.v ? `<a class="tabla" href="https://www.youtube.com/watch?v=${d.v}" target="_blank" rel="noopener">Ver el video</a>` : '') + `<a class="tabla" href="#${d.c}">Mitología ${MI.culturas[d.c].toLowerCase()}</a>`;
  dg.showModal(); dg.scrollTop = 0;
}));
$('.dg-x').addEventListener('click', () => dg.close());
dg.addEventListener('click', (e) => { if (e.target === dg || e.target.closest('a[href^="#"]')) dg.close(); });

// ---------- comparador
let preg = 'trueno';
function compara(p) { preg = p; $$('.resp').forEach((r) => (r.hidden = r.id !== 'p-' + p)); $$('#v-comparar .ficha').forEach((b) => b.setAttribute('aria-pressed', b.dataset.p === p)); }
$$('#v-comparar .ficha').forEach((b) => b.addEventListener('click', () => compara(b.dataset.p)));

// ---------- runas
const ANT = { a: 'ᚨ', b: 'ᛒ', d: 'ᛞ', e: 'ᛖ', f: 'ᚠ', g: 'ᚷ', h: 'ᚺ', i: 'ᛁ', j: 'ᛃ', k: 'ᚲ', l: 'ᛚ', m: 'ᛗ', n: 'ᚾ', o: 'ᛟ', p: 'ᛈ', r: 'ᚱ', s: 'ᛋ', t: 'ᛏ', u: 'ᚢ', v: 'ᚹ', w: 'ᚹ', '0': 'ᚦ', ' ': '᛫' };
const JOV = { a: 'ᛅ', b: 'ᛒ', d: 'ᛏ', e: 'ᛁ', f: 'ᚠ', g: 'ᚴ', h: 'ᚼ', i: 'ᛁ', j: 'ᛁ', k: 'ᚴ', l: 'ᛚ', m: 'ᛘ', n: 'ᚾ', o: 'ᚢ', p: 'ᛒ', r: 'ᚱ', s: 'ᛋ', t: 'ᛏ', u: 'ᚢ', v: 'ᚢ', w: 'ᚢ', '0': 'ᚦ', ' ': '᛫' };
const NOM = { 'ᚨ': ['ansuz', 'un dios'], 'ᛒ': ['berkanan', 'abedul'], 'ᛞ': ['dagaz', 'día'], 'ᛖ': ['ehwaz', 'caballo'], 'ᚠ': ['fehu', 'ganado, riqueza'], 'ᚷ': ['gebo', 'regalo'], 'ᚺ': ['hagalaz', 'granizo'], 'ᛁ': ['isaz', 'hielo'], 'ᛃ': ['jera', 'año, cosecha'], 'ᚲ': ['kaunan', 'antorcha'], 'ᛚ': ['laguz', 'agua'], 'ᛗ': ['mannaz', 'persona'], 'ᚾ': ['naudiz', 'necesidad'], 'ᛟ': ['othala', 'herencia'], 'ᛈ': ['perth', 'nadie sabe'], 'ᚱ': ['raido', 'viaje a caballo'], 'ᛋ': ['sowilo', 'sol'], 'ᛏ': ['tiwaz', 'el dios Tyr'], 'ᚢ': ['uruz', 'uro, un toro salvaje'], 'ᚹ': ['wunjo', 'alegría'], 'ᚦ': ['thurisaz', 'gigante'] };
const NOMJ = { 'ᛅ': ['ár', 'buena cosecha'], 'ᛒ': ['bjarkan', 'abedul'], 'ᛏ': ['Týr', 'el dios Tyr'], 'ᛁ': ['íss', 'hielo'], 'ᚠ': ['fé', 'riqueza'], 'ᚴ': ['kaun', 'llaga'], 'ᚼ': ['hagall', 'granizo'], 'ᛚ': ['lögr', 'agua'], 'ᛘ': ['maðr', 'persona'], 'ᚾ': ['nauðr', 'necesidad'], 'ᚢ': ['úr', 'llovizna'], 'ᚱ': ['reið', 'viaje a caballo'], 'ᛋ': ['sól', 'sol'], 'ᚦ': ['þurs', 'gigante'] };
// de letras a sonidos (español de América), y de sonidos a runas
function sonidos(t) {
  let s = liso(t.replace(/[ñÑ]/g, '~')).replace(/[^a-z~ ]/g, '').replace(/\s+/g, ' ').trim();
  s = s.replace(/th/g, '0').replace(/ch/g, '¢').replace(/sh/g, 's').replace(/ph/g, 'f').replace(/ll/g, 'ÿ').replace(/h/g, '')
    .replace(/qu(?=[ei])/g, 'k').replace(/gu(?=[ei])/g, 'g').replace(/q/g, 'k').replace(/g(?=[ei])/g, 'H').replace(/j/g, 'H')
    .replace(/c(?=[ei])/g, 's').replace(/c/g, 'k').replace(/z/g, 's').replace(/x/g, 'ks').replace(/y(?=[aeiou])/g, 'j').replace(/y/g, 'i').replace(/ÿ/g, 'j').replace(/¢/g, 'tj').replace(/~/g, 'nj').replace(/H/g, 'h');
  return s.replace(/(.)\1+/g, '$1');
}
const runas = (t, m) => [...sonidos(t)].map((x) => m[x] ?? '').join('').replace(/(.)\1+/g, '$1');

// La banda de la piedra es una línea quebrada: las runas se reparten por tramos rectos y nunca quedan montadas en una esquina
const VIA = [[100, 560], [100, 262], [206, 104], [396, 104], [500, 262], [500, 590], [442, 648]];
const TRAMOS = VIA.slice(1).map((q, i) => {
  const p = VIA[i], n = Math.hypot(q[0] - p[0], q[1] - p[1]);
  return { p, x: (q[0] - p[0]) / n, y: (q[1] - p[1]) / n, g: (Math.atan2(q[1] - p[1], q[0] - p[0]) * 180) / Math.PI, a: i ? 17 : 2, b: n - (i === 5 ? 0 : 17) };
});
const ancho = (r) => MI.ancho[r] ?? 0.45;
const suma = (l) => l.reduce((a, r) => a + ancho(r), 0);
function reparte(t) {
  const l = [...t];
  for (let S = 58; S >= 18; S -= 2) {
    const an = l.map((r) => ancho(r) * S);
    const cabe = (e) => {
      let k = 0;
      const o = TRAMOS.map((s) => { const f = []; let d = s.a; while (k < l.length && d + an[k] <= s.b) { f.push(k); d += an[k] + e; k++; } return f; });
      return k === l.length ? o : null;
    };
    let lo = S * 0.16, hi = 60;
    if (!cabe(lo)) continue;
    for (let i = 0; i < 18; i++) { const m = (lo + hi) / 2; if (cabe(m)) lo = m; else hi = m; }
    return cabe(lo).map((f, i) => {
      const s = TRAMOS[i], w = f.reduce((a, k) => a + an[k], 0), e = f.length > 1 ? (s.b - s.a - w) / (f.length - 1) : 0;
      let d = s.a + (f.length > 1 ? 0 : (s.b - s.a - w) / 2);
      return f.map((k) => {
        const c = d + an[k] / 2; d += an[k] + e;
        return `<text transform="translate(${(s.p[0] + s.x * c).toFixed(1)} ${(s.p[1] + s.y * c).toFixed(1)}) rotate(${s.g.toFixed(1)})" y="${(S * 0.35).toFixed(1)}" font-size="${S}">${l[k]}</text>`;
      }).join('');
    }).join('');
  }
  return '';
}
// El nombre, en el centro: se prueban varias formas de partirlo y gana la que queda más grande sin tocar la serpiente
function centro(t) {
  const parte = (r, n) => {
    const l = [...r], total = suma(l), f = [[]]; let w = 0;
    for (const x of l) { if (w + ancho(x) / 2 > total / n && f.length < n && w > 0) { f.push([]); w = 0; } f[f.length - 1].push(x); w += ancho(x); }
    return f.map((x) => x.join('').replace(/^᛫+|᛫+$/g, '')).filter(Boolean);
  };
  // arriba la piedra se angosta: cada línea tiene su propio ancho disponible
  const mide = (lin) => { for (let S = 190; S > 24; S -= 2) { const y0 = 336 - lin.length * S * 0.42; if (y0 > 180 && lin.every((x, i) => suma([...x]) * S <= Math.min(292, 124 + (y0 + i * S * 0.84 + S * 0.05 - 142) * 1.33))) return S; } return 24; };
  const formas = [1, 2, 3, 4].map((n) => [parte(t, n), 1 - n / 40]), pal = t.split('᛫').filter(Boolean);
  if (pal.length > 1) for (const k of [99, 6]) formas.push([pal.flatMap((x) => parte(x, [...x].length > k ? 2 : 1)), 1.4]);
  const [lin] = formas.filter(([x]) => x.length && x.length < 6).map(([x, p]) => [x, mide(x) * p]).sort((a, b) => b[1] - a[1])[0];
  const S = mide(lin), h = lin.length * S * 0.84, y0 = 336 - h / 2;
  return { abajo: y0 + h, svg: lin.map((x, i) => `<text x="300" y="${(y0 + S * 0.76 + i * S * 0.84).toFixed(1)}" font-size="${S}">${x}</text>`).join('') };
}
let alfa = 'joven', nombre = '', copia = '';
const inN = $('#ru-n');
function talla() {
  const n = runas(nombre, JOV) ? nombre.trim() : 'Lucía', r = runas(n, alfa === 'joven' ? JOV : ANT), c = centro(r), a = alfa === 'joven' ? 'ᛅ' : 'ᚨ';
  copia = r;
  $('#ru-gr').innerHTML = c.svg;
  $('#ru-lat').textContent = n; $('#ru-lat').setAttribute('y', (c.abajo + 44).toFixed(1)); $('#ru-lat').style.fontSize = Math.min(27, 530 / n.length) + 'px'; $('#ru-frase').textContent = n;
  $('#ru-banda').innerHTML = reparte(`${r}᛫ᛚᛁᛏ᛫ᚱ${a}ᛁᛋ${a}᛫ᛋᛏ${a}ᛁᚾ᛫ᚦᛁᚾ${a}`);
  $('#ru-x').innerHTML = alfa === 'joven' ? 'Son las que se usaban en la época vikinga, del siglo VIII al XI. Con dieciséis alcanzaba: la misma runa servía para la K y la G, o para la U y la O. Quien leía, adivinaba.' : 'Son las más viejas, de los siglos II al VIII. Tienen una runa para casi cada sonido y son las que suelen verse en collares y tatuajes. Los vikingos ya no las usaban.';
  $('#ru-letras').innerHTML = [...new Set([...r])].filter((x) => x !== '᛫').map((x) => { const q = (alfa === 'joven' ? NOMJ : NOM)[x] || ['', '']; return `<li><b>${x}</b><span lang="non">${q[0]}</span><small>${q[1]}</small></li>`; }).join('');
  $$('#v-runas .ficha').forEach((b) => b.setAttribute('aria-pressed', b.dataset.a === alfa));
  $('#ru-ok').textContent = '';
}
inN.addEventListener('input', () => { nombre = inN.value; talla(); });
$('#ru-f').addEventListener('submit', (e) => { e.preventDefault(); inN.blur(); });
$$('#v-runas .ficha').forEach((b) => b.addEventListener('click', () => { alfa = b.dataset.a; talla(); }));
$('#ru-c').addEventListener('click', async () => {
  const ok = $('#ru-ok');
  try { await navigator.clipboard.writeText(copia); ok.textContent = 'Copiado: ' + copia; }
  catch { ok.textContent = copia; const r = document.createRange(); r.selectNodeContents(ok); const s = getSelection(); s.removeAllRanges(); s.addRange(r); }
});
const rtN = $('#rt-n');
rtN.addEventListener('input', () => { $('#rt-runas').textContent = runas(rtN.value, JOV) || 'ᛚᚢᛋᛁᛅ'; });
$('#rt-f').addEventListener('submit', (e) => { e.preventDefault(); nombre = rtN.value; inN.value = nombre; talla(); porClic = true; if (location.hash === '#runas') ir('runas'); else location.hash = 'runas'; });

// ---------- trivia
const mezcla = (a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const orden = (i) => mezcla(MI.trivia[i].o.map((_, k) => k));
const opciones = (x, h) => {
  const q = MI.trivia[x.i];
  return `<${h} class="tr-q" tabindex="-1">${esc(q.q)}</${h}><div class="tr-o">${x.o.map((k) => `<button type="button" data-k="${k}">${esc(q.o[k])}</button>`).join('')}</div><div class="tr-p" aria-live="polite"></div>`;
};
function marca(caja, x, k, sigue) {
  const q = MI.trivia[x.i];
  x.e = k;
  $$('.tr-o button', caja).forEach((b) => { const j = +b.dataset.k; b.setAttribute('aria-disabled', 'true'); if (j === q.r) b.classList.add('bien'); else if (j === k) b.classList.add('mal'); });
  $('.tr-p', caja).innerHTML = `<p><b>${k === q.r ? 'Bien.' : 'No. Era: ' + esc(q.o[q.r]) + '.'}</b> ${md(q.p)}</p><p class="tablas">${sigue}</p>`;
}
const tr = $('#tr');
let ronda = null;
function nueva(foco) {
  const antes = ronda ? ronda.p.map((x) => x.i) : [];
  ronda = { p: mezcla(MI.trivia.map((_, i) => i).filter((i) => !antes.includes(i) && i !== hoyP?.i)).slice(0, 6).map((i) => ({ i, o: orden(i), e: null })), n: 0 };
  pregunta(foco);
}
const boton = () => `<button type="button" class="tabla" id="tr-sig">${ronda.n === ronda.p.length - 1 ? 'Ver el resultado' : 'Siguiente'}</button>`;
function pregunta(foco) {
  const { p, n } = ronda;
  if (n >= p.length) cierre();
  else {
    tr.innerHTML = `<p class="tr-n">Pregunta ${n + 1} de ${p.length}</p>` + opciones(p[n], 'h1');
    if (p[n].e !== null) marca(tr, p[n], p[n].e, boton());
  }
  if (foco) { $('.tr-q', tr).focus({ preventScroll: true }); window.scrollTo(0, 0); }
}
function cierre() {
  const n = ronda.p.filter((x) => x.e === MI.trivia[x.i].r).length;
  const t = n === 6 ? 'Todas. Odín te cambia el otro ojo por tu memoria.' : n >= 4 ? 'Te dejarían entrar en Tara sin preguntar qué sabes hacer.' : n >= 2 ? 'Como Izanagi: ibas bien hasta que miraste.' : 'Peor le fue a Tyr con el lobo.';
  tr.innerHTML = `<h1 class="tr-q" tabindex="-1">${n} de ${ronda.p.length}</h1><p class="grande">${t}</p><p class="tablas"><button type="button" class="tabla" id="tr-ya">Otras seis</button><a class="tabla cal" href="#relatos">Leer un relato</a></p>`;
}
tr.addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  if (b.id === 'tr-ya') nueva(true);
  else if (b.id === 'tr-sig') { ronda.n++; pregunta(true); }
  else if (b.dataset.k !== undefined && ronda.p[ronda.n].e === null) marca(tr, ronda.p[ronda.n], +b.dataset.k, boton());
});

// ---------- la pregunta de hoy, en la portada: cambia cada día
const paso = $('#paso'), aTrivia = '<a class="tabla" href="#trivia">Seis preguntas más</a>';
let hoyP = null;
function deHoy(x) {
  const h = new Date(), dia = Math.floor(Date.UTC(h.getFullYear(), h.getMonth(), h.getDate()) / 864e5) % MI.trivia.length;
  hoyP = x && x.i === dia ? x : { i: dia, o: orden(dia), e: null };
  paso.innerHTML = opciones(hoyP, 'h2');
  if (hoyP.e !== null) marca(paso, hoyP, hoyP.e, aTrivia);
}
paso.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b && hoyP.e === null) marca(paso, hoyP, +b.dataset.k, aTrivia); });

// ---------- arranque, y memoria para cuando la página se actualiza sola
const estado = () => ({ v: actual, y: window.scrollY, filtro, tema, preg, alfa, nombre, ronda, hoyP });
function empieza(e = {}) {
  e = e || {};
  if (e.filtro) { Object.assign(filtro, e.filtro); $('#v-busca').value = filtro.q; }
  if (typeof e.tema === 'string') tema = e.tema;
  if (e.alfa) alfa = e.alfa;
  if (e.nombre) { nombre = e.nombre; inN.value = nombre; }
  filma(); muro(); compara(e.preg || preg); talla(); deHoy(e.hoyP);
  if (e.ronda && e.ronda.p.every((x) => MI.trivia[x.i])) { ronda = e.ronda; pregunta(false); } else nueva(false);
  ir(location.hash.slice(1) || e.v || 'inicio', true);
  if (e.y) requestAnimationFrame(() => window.scrollTo(0, e.y));
}
window.claude?.hot?.snapshot?.(estado);
if (window.claude?.hot?.ready) window.claude.hot.ready(empieza); else empieza(window.claude?.hot?.data ?? {});
}
