// Result 2. A race over a fleet of 50 hosts. Two lanes of 50 cells share one clock: the operator that reaches the hosts one
// at a time, and the operator that runs `--jobs 25`. The clock first runs to the parallel total, where the second lane is
// done and the first has barely begun, then runs on to the sequential total. Below, the totals for 5, 10, 25 and 50 hosts
// are drawn as two lines, the sequential one climbing and the parallel one almost flat. Three buttons switch the operation
// (cold apply, verify, audit), and each one replays the race. Numbers are the paper's (the cost-per-operation table, the
// per-host costs and the speedups in the appendix). Schematic: the order in which the parallel cells finish.
import { ligar, esc, semente } from './cap-base.js';

const DIC = {
  en: {
    titulo: 'One operation over a fleet of 50 hosts', ops: { cold: 'Cold apply', verify: 'Verify', audit: 'Audit' },
    seq: 'One host at a time', par: '25 hosts at once', parSub: '--jobs 25, at most 25 running',
    porHost: (v) => `about ${v} s per host`, clock: 'clock',
    grafTit: 'Total time by fleet size', xTit: 'hosts', yTit: 'seconds', speed: 'speedup', esquema: 'Schematic',
    seqLeg: 'one host at a time', parLeg: '--jobs 25',
    replay: 'Play again',
    legenda: 'Both lanes share one clock, and the cells stand for the 50 hosts. The order in which the parallel cells finish is a schematic. The totals, the five-run medians of the paper, and the speedups are the paper\u2019s.',
    dicaN: (d) => `<b>${d.n} hosts.</b> <i>${d.seq} s one host at a time, ${d.par} s with --jobs 25.</i>`,
    dicaCel: '<b>One host.</b> <i>The cost per host is constant, so the total grows with the fleet unless hosts run at once.</i>',
    alt: (d) => `A race over a fleet of 50 hosts for ${d.op}. Done one host at a time it takes ${d.seq} seconds. With --jobs 25 it takes ${d.par} seconds, so the second lane finishes while the first has barely begun. The chart shows the totals for 5, 10, 25 and 50 hosts: the sequential line climbs with the fleet and the parallel line stays almost flat. The speedup at 50 hosts is ${d.speed} times.`,
  },
  pt: {
    titulo: 'Uma operação sobre uma frota de 50 hosts', ops: { cold: 'Apply inicial', verify: 'Verify', audit: 'Audit' },
    seq: 'Um host por vez', par: '25 hosts ao mesmo tempo', parSub: '--jobs 25, no máximo 25 em execução',
    porHost: (v) => `cerca de ${v} s por host`, clock: 'relógio',
    grafTit: 'Tempo total por tamanho da frota', xTit: 'hosts', yTit: 'segundos', speed: 'ganho', esquema: 'Esquema',
    seqLeg: 'um host por vez', parLeg: '--jobs 25',
    replay: 'Ver de novo',
    legenda: 'As duas pistas compartilham um relógio, e as células representam os 50 hosts. A ordem em que as células do paralelo terminam é um esquema. Os totais, medianas de cinco execuções do artigo, e os ganhos são os do artigo.',
    dicaN: (d) => `<b>${d.n} hosts.</b> <i>${d.seq} s um host por vez, ${d.par} s com --jobs 25.</i>`,
    dicaCel: '<b>Um host.</b> <i>O custo por host é constante, então o total cresce com a frota, a menos que os hosts rodem ao mesmo tempo.</i>',
    alt: (d) => `Uma corrida sobre uma frota de 50 hosts para ${d.op}. Feita um host por vez, leva ${d.seq} segundos. Com --jobs 25, leva ${d.par} segundos, então a segunda pista termina quando a primeira mal começou. O gráfico mostra os totais para 5, 10, 25 e 50 hosts: a linha sequencial sobe com a frota e a linha paralela fica quase constante. O ganho com 50 hosts é de ${d.speed} vezes.`,
  },
  es: {
    titulo: 'Una operación sobre una flota de 50 hosts', ops: { cold: 'Apply inicial', verify: 'Verify', audit: 'Audit' },
    seq: 'Un host a la vez', par: '25 hosts a la vez', parSub: '--jobs 25, como máximo 25 en ejecución',
    porHost: (v) => `unos ${v} s por host`, clock: 'reloj',
    grafTit: 'Tiempo total por tamaño de la flota', xTit: 'hosts', yTit: 'segundos', speed: 'aceleración', esquema: 'Esquema',
    seqLeg: 'un host a la vez', parLeg: '--jobs 25',
    replay: 'Ver otra vez',
    legenda: 'Los dos carriles comparten un reloj, y las celdas representan los 50 hosts. El orden en que terminan las celdas del paralelo es un esquema. Los totales, medianas de cinco ejecuciones del artículo, y las aceleraciones son los del artículo.',
    dicaN: (d) => `<b>${d.n} hosts.</b> <i>${d.seq} s un host a la vez, ${d.par} s con --jobs 25.</i>`,
    dicaCel: '<b>Un host.</b> <i>El costo por host es constante, así que el total crece con la flota, salvo que los hosts corran a la vez.</i>',
    alt: (d) => `Una carrera sobre una flota de 50 hosts para ${d.op}. Hecha un host a la vez, tarda ${d.seq} segundos. Con --jobs 25, tarda ${d.par} segundos, así que el segundo carril termina cuando el primero apenas empezó. El gráfico muestra los totales para 5, 10, 25 y 50 hosts: la línea secuencial sube con la flota y la línea paralela se mantiene casi plana. La aceleración con 50 hosts es de ${d.speed} veces.`,
  },
};

const OPS = ['cold', 'verify', 'audit'];
const YMAX = { cold: 800, verify: 250, audit: 12 };
const NS = 'http://www.w3.org/2000/svg';
const el = (tag, attrs, pai) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); if (pai) pai.appendChild(e); return e; };
const f01 = (x) => Math.max(0, Math.min(1, x));

export function iniciar(figura, site) {
  const PF = site.fatos.perf;
  const NN = PF.n.length - 1;
  const CEL = 50, COL = 25;
  let OP = 'cold';
  const S = { u1: 1, u2: 1, g: 1, chips: 1 };
  let refs = null, ultimo = null, ultimoOp = null;

  const D = () => PF[OP];
  const Tseq = () => D().seq[NN], Tpar = () => D().par[NN];
  // the paper's precision: two decimals under one second (0.87, 0.34), one decimal above (11.6, 38.7)
  const seg = (v) => site.fmt(v, v < 1 ? 2 : 1);
  const tau = () => (S.u2 > 0 ? Tpar() + (Tseq() - Tpar()) * S.u2 : Tpar() * S.u1);

  // when each cell starts and finishes, on the shared clock
  function tempos() {
    const rnd = semente(2026);
    const r = Array.from({ length: COL }, () => rnd());
    r[Math.floor(rnd() * COL)] = 1;
    const mx = Math.max(...r);
    const h = Tpar() / 2;
    const seqT = Array.from({ length: CEL }, (_, k) => [k * Tseq() / CEL, (k + 1) * Tseq() / CEL]);
    const parT = Array.from({ length: CEL }, (_, k) => {
      const onda = Math.floor(k / COL), i = k % COL;
      return [onda * h, onda * h + h * (0.5 + 0.5 * r[i] / mx)];
    });
    return { seqT, parT };
  }

  function aplicar() {
    if (!refs) return;
    const t = tau();
    const { seqT, parT } = refs.tempos;
    const estado = (T, k) => (t >= T[k][1] - 1e-9 ? 2 : t >= T[k][0] ? 1 : 0);
    for (let k = 0; k < CEL; k++) {
      const a = estado(seqT, k), b = estado(parT, k);
      if (ultimo[0][k] !== a) { ultimo[0][k] = a; refs.celSeq[k].dataset.e = a; }
      if (ultimo[1][k] !== b) { ultimo[1][k] = b; refs.celPar[k].dataset.e = b; }
    }
    refs.relogio.textContent = seg(t) + '\u2009s';
    const ds = Math.min(t, Tseq()), dp = Math.min(t, Tpar());
    refs.tSeq.textContent = seg(ds) + '\u2009s';
    refs.tPar.textContent = seg(dp) + '\u2009s';
    refs.lanes[0].classList.toggle('fim', t >= Tseq() - 1e-9 && S.u2 >= 1);
    refs.lanes[1].classList.toggle('fim', t >= Tpar() - 1e-9);
    // chart
    const g = S.g;
    refs.linhas.forEach((ln, i) => {
      const L = ln.len;
      // a hair more than the length at g = 0, so the round cap of a zero-length dash never shows
      ln.el.style.strokeDashoffset = ((L + 0.8) * (1 - f01(g))).toFixed(1);
    });
    refs.pontos.forEach((p) => { p.el.style.opacity = f01((g - p.f) * 8 + 0.0001) > 0.01 ? 1 : 0; });
    refs.rotulosFim.forEach((r) => { r.style.opacity = f01((g - 0.92) * 12); });
    refs.vel.style.opacity = S.chips;
    refs.ann.style.opacity = f01((g - 0.45) * 5);
  }

  function desenharGrafico(t) {
    const svg = refs.graf;
    svg.innerHTML = '';
    const estreito = refs.bucket === 'estreito';
    const W = estreito ? 340 : 560, H = estreito ? 232 : 220, ML = estreito ? 40 : 52, MR = estreito ? 64 : 86, MT = 26, MB = 42;
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    const gx = (n) => ML + (n / 50) * (W - ML - MR);
    const ymax = YMAX[OP];
    const gy = (v) => MT + (1 - v / ymax) * (H - MT - MB);
    // grid and ticks
    for (const v of [0, ymax / 2, ymax]) {
      el('line', { x1: ML, x2: W - MR, y1: gy(v), y2: gy(v), class: 'r2-grade' }, svg);
      const tx = el('text', { x: ML - 8, y: gy(v) + 4, 'text-anchor': 'end', class: 'r2-eixo' }, svg); tx.textContent = site.fmt(v);
    }
    PF.n.forEach((n) => {
      el('line', { x1: gx(n), x2: gx(n), y1: H - MB, y2: H - MB + 5, class: 'r2-tique' }, svg);
      const tx = el('text', { x: gx(n), y: H - MB + 19, 'text-anchor': 'middle', class: 'r2-eixo' }, svg); tx.textContent = site.fmt(n);
    });
    const xt = el('text', { x: (ML + W - MR) / 2, y: H - 6, 'text-anchor': 'middle', class: 'r2-eixo r2-eixo-tit' }, svg); xt.textContent = t.xTit;
    const yt = el('text', { x: ML - 8, y: 7, 'text-anchor': 'end', class: 'r2-eixo r2-eixo-tit' }, svg); yt.textContent = t.yTit;
    // slabs for tips
    PF.n.forEach((n, i) => {
      const x0 = i === 0 ? ML : (gx(PF.n[i - 1]) + gx(n)) / 2, x1 = i === NN ? W - MR : (gx(n) + gx(PF.n[i + 1])) / 2;
      const r = el('rect', { x: x0, y: MT, width: x1 - x0, height: H - MT - MB, class: 'r2-laje', 'data-i': i }, svg);
      r.style.fill = 'transparent';
    });
    const dados = D();
    const mk = (serie, cls) => {
      const pts = PF.n.map((n, i) => [gx(n), gy(serie[i])]);
      const d = 'M' + pts.map((p) => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' L');
      const path = el('path', { d, class: 'r2-linha ' + cls, fill: 'none' }, svg);
      const len = path.getTotalLength();
      path.style.strokeDasharray = `${len} ${len + 24}`;
      // fraction of the line already drawn when it reaches each point
      let acc = 0;
      const fr = pts.map((p, i) => { if (i > 0) acc += Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]); return acc / len; });
      return { el: path, len, pts, fr };
    };
    const ls = mk(dados.seq, 'r2-l-seq'), lp = mk(dados.par, 'r2-l-par');
    const pontos = [];
    [[ls, 'r2-p-seq'], [lp, 'r2-p-par']].forEach(([ln, cls]) => {
      ln.pts.forEach((p, i) => {
        const c = el('circle', { cx: p[0], cy: p[1], r: i === NN ? 5.2 : 3.8, class: 'r2-ponto ' + cls }, svg);
        pontos.push({ el: c, f: ln.fr[i] });
      });
    });
    // end labels and the speedup
    const fim = [];
    const lab = (pt, texto, cls) => { const tx = el('text', { x: pt[0] + 11, y: pt[1] + 4.5, class: 'r2-rot ' + cls }, svg); tx.textContent = texto; tx.style.opacity = 0; fim.push(tx); };
    lab(ls.pts[NN], seg(dados.seq[NN]) + ' s', 'r2-rot-seq');
    lab(lp.pts[NN], seg(dados.par[NN]) + ' s', 'r2-rot-par');
    const x = gx(50) + 44, y1 = ls.pts[NN][1] + 12, y2 = lp.pts[NN][1] - 14;
    const vel = el('g', { class: 'r2-vel' }, svg);
    // the speedup sits between the two end labels, to the right of the lines
    const ym = (ls.pts[NN][1] + lp.pts[NN][1]) / 2;
    el('path', { d: `M${x} ${y1 + 2} V${y2 - 2}`, class: 'r2-seta' }, vel);
    const bx = el('text', { x: x - 6, y: ym + 4.5, 'text-anchor': 'end', class: 'r2-vel-n' }, vel); bx.textContent = site.fmt(dados.speedup, 1) + '\u00d7';
    const sub = el('text', { x: x - 6, y: ym + 19, 'text-anchor': 'end', class: 'r2-vel-t' }, vel); sub.textContent = t.speed;
    // seq-line annotation: constant cost per host
    const ann = el('text', { x: gx(25) - 8, y: gy(dados.seq[2]) - 12, 'text-anchor': 'end', class: 'r2-ann' }, svg);
    ann.textContent = t.porHost(site.fmt(dados.perHost, dados.perHost < 1 ? 2 : (Number.isInteger(dados.perHost) ? 0 : 1)));
    // legend
    const lg = el('g', { class: 'r2-leg', transform: `translate(${ML + 8} ${MT + 2})` }, svg);
    el('line', { x1: 0, x2: 22, y1: 5, y2: 5, class: 'r2-linha r2-l-seq' }, lg);
    const l1 = el('text', { x: 28, y: 9, class: 'r2-rot' }, lg); l1.textContent = t.seqLeg;
    el('line', { x1: 0, x2: 22, y1: 23, y2: 23, class: 'r2-linha r2-l-par' }, lg);
    const l2 = el('text', { x: 28, y: 27, class: 'r2-rot' }, lg); l2.textContent = t.parLeg;
    refs.linhas = [ls, lp]; refs.pontos = pontos; refs.rotulosFim = fim; refs.vel = vel; refs.ann = ann;
  }

  const cfg = {
    nome: 'r2', css: ['cap-r2'], dic: DIC, classe: 'cc-placa',
    bucket: (W) => (W >= 640 ? 'largo' : 'estreito'),
    texto: ({ t }) => ({
      alt: t.alt({ op: t.ops[OP], seq: seg(Tseq()), par: seg(Tpar()), speed: site.fmt(D().speedup, 1) }),
      legenda: t.legenda,
    }),

    montar({ vista, t, bucket }) {
      const cels = (cls) => Array.from({ length: CEL }, (_, k) => `<i class="r2-cel ${cls}" data-e="2"></i>`).join('');
      vista.innerHTML = `
        <div class="r2-cab">
          <span class="r2-titulo">${esc(t.titulo)}</span>
          <span class="r2-ops" role="group" aria-label="${esc(t.titulo)}">${OPS.map((o) => `<button type="button" class="r2-op" data-op="${o}" aria-pressed="${o === OP}">${esc(t.ops[o])}</button>`).join('')}</span>
        </div>
        <div class="r2-corrida">
          <div class="r2-relogio"><span class="cc-esquema r2-esquema">${esc(t.esquema)}</span><span class="r2-clock-t">${esc(t.clock)}</span><b class="cc-num r2-rel"></b></div>
          <div class="r2-lane r2-seq">
            <div class="r2-nome"><b>${esc(t.seq)}</b><span class="r2-sub r2-sub-seq"></span></div>
            <div class="r2-celulas r2-celulas-seq">${cels('r2-c-seq')}</div>
            <div class="r2-tempo"><b class="cc-num r2-t-seq"></b></div>
          </div>
          <div class="r2-lane r2-par">
            <div class="r2-nome"><b>${esc(t.par)}</b><span class="r2-sub">${esc(t.parSub)}</span></div>
            <div class="r2-celulas r2-celulas-par">${cels('r2-c-par')}</div>
            <div class="r2-tempo"><b class="cc-num r2-t-par"></b></div>
          </div>
        </div>
        <div class="r2-grafico">
          <h4 class="r2-graf-tit">${esc(t.grafTit)}</h4>
          <svg class="r2-graf" viewBox="0 0 560 220" role="presentation" focusable="false"></svg>
        </div>
        <div class="cc-dica" role="tooltip" hidden></div>`;
      refs = {
        t,
        celSeq: [...vista.querySelectorAll('.r2-c-seq')], celPar: [...vista.querySelectorAll('.r2-c-par')],
        relogio: vista.querySelector('.r2-rel'), tSeq: vista.querySelector('.r2-t-seq'), tPar: vista.querySelector('.r2-t-par'),
        lanes: [vista.querySelector('.r2-seq'), vista.querySelector('.r2-par')],
        subSeq: vista.querySelector('.r2-sub-seq'),
        graf: vista.querySelector('.r2-graf'),
        blocos: [vista.querySelector('.r2-cab'), vista.querySelector('.r2-corrida'), vista.querySelector('.r2-grafico')],
        esquema: vista.querySelector('.r2-esquema'),
        botoes: [...vista.querySelectorAll('.r2-op')],
        tempos: null, bucket,
      };
      const preparar = () => {
        refs.tempos = tempos();
        ultimo = [new Int8Array(CEL).fill(-1), new Int8Array(CEL).fill(-1)];
        const ph = D().perHost;
        refs.subSeq.textContent = t.porHost(site.fmt(ph, ph < 1 ? 2 : (Number.isInteger(ph) ? 0 : 1)));
        desenharGrafico(t);
      };
      preparar();
      S.u1 = 1; S.u2 = 1; S.g = 1; S.chips = 1;
      aplicar();

      refs.botoes.forEach((b) => b.addEventListener('click', () => {
        const novo = b.dataset.op;
        if (novo === OP) return;
        OP = novo;
        refs.botoes.forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.op === OP)));
        const x = cfg.texto({ t }); figura.querySelector('.cc-sr').textContent = x.alt;
        preparar();
        const tl = figura._tl;
        if (tl) { tl.timeScale(1); tl.restart(true, false); } else { S.u1 = S.u2 = S.g = S.chips = 1; aplicar(); }
      }));

      // tips
      const dica = vista.querySelector('.cc-dica');
      const abrir = (alvo, html) => {
        dica.innerHTML = html; dica.hidden = false;
        const q = vista.getBoundingClientRect(), a = alvo.getBoundingClientRect();
        dica.style.left = Math.min(Math.max(a.left - q.left + a.width / 2, 150), q.width - 150).toFixed(0) + 'px';
        dica.style.top = (a.top - q.top).toFixed(0) + 'px';
        dica.style.transform = 'translate(-50%, calc(-100% - 8px))';
      };
      vista.querySelector('.r2-graf').addEventListener('pointermove', (ev) => {
        const laje = ev.target.closest && ev.target.closest('.r2-laje');
        if (!laje) { dica.hidden = true; return; }
        const i = +laje.dataset.i;
        abrir(laje, t.dicaN({ n: site.fmt(PF.n[i]), seq: seg(D().seq[i]), par: seg(D().par[i]) }));
      });
      vista.querySelector('.r2-graf').addEventListener('pointerleave', () => { dica.hidden = true; });
      vista.querySelector('.r2-corrida').addEventListener('pointermove', (ev) => {
        const c = ev.target.closest && ev.target.closest('.r2-cel');
        if (!c) { dica.hidden = true; return; }
        abrir(c, t.dicaCel);
      });
      vista.querySelector('.r2-corrida').addEventListener('pointerleave', () => { dica.hidden = true; });
      return refs;
    },

    final() { S.u1 = 1; S.u2 = 1; S.g = 1; S.chips = 1; aplicar(); },

    animar({ gsap }) {
      S.u1 = 0; S.u2 = 0; S.g = 0; S.chips = 0;
      aplicar();
      const tl = gsap.timeline({ paused: true, onUpdate: aplicar });
      const { blocos, esquema } = refs;
      tl.call(() => { S.u1 = 0; S.u2 = 0; S.g = 0; S.chips = 0; aplicar(); }, null, 0);
      gsap.set(blocos, { opacity: 0, y: 10 });
      gsap.set(esquema, { opacity: 0 });
      tl.to(blocos, { opacity: 1, y: 0, duration: 0.5, ease: 'power2.out', stagger: 0.12 }, 0);
      tl.to(esquema, { opacity: 1, duration: 0.4 }, 0.5);
      tl.to(S, { u1: 1, duration: 2.4, ease: 'none' }, 1.0);
      tl.to(S, { u2: 1, duration: 3.2, ease: 'power2.inOut' }, 4.0);
      tl.to(S, { g: 1, duration: 2.0, ease: 'power1.inOut' }, 7.5);
      tl.to(S, { chips: 1, duration: 0.5 }, 9.3);
      return tl;
    },
  };
  ligar(figura, site, cfg);
}
