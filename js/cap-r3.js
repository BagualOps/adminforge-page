// Result 3. "Is anything pending?" asked two ways at 50 hosts. On the left an Ansible re-run: it keeps no record of what it
// applied, so it dials every host, 25 at a time, and the clock runs to 57.4 s. On the right an unchanged AdminForge
// apply: it reads its local record and answers in 0.27 s without a packet leaving the operator, so no host is contacted.
// Below, a log time axis from 0.1 s to 100 s puts the numbers side by side: the first run (Ansible 59.4 s, AdminForge
// 38.7 s) and the pending check (Ansible 57.4 s, AdminForge no-change apply 0.27 s, parallel audit 0.87 s, parallel
// verify 13.2 s, all left of the Ansible re-run). A last strip counts what it takes to write the same state at 10 hosts:
// three Ansible files with 78 YAML lines against 29 AdminForge commands. Numbers are the paper's (Performance
// Evaluation, "Comparison with Ansible" and the cost table). Schematic: the host dots, the packets and how the 78 lines
// are split among the three files.
import { ligar, esc, semente } from './cap-base.js';

const DIC = {
  en: {
    ansTit: 'Ansible re-run', ansSub: 'keeps no record, so it connects to every host',
    afTit: 'AdminForge, nothing changed', afSub: 'reads its local record, so no host is contacted',
    reguaTit: 'Time at 50 hosts, on a log axis', s: 's',
    f1: 'First run', f1a: 'Ansible', f1b: 'AdminForge',
    f2: 'Is anything pending?', f2a: 'Ansible re-run', f2b: 'no-change apply', f2c: 'audit, parallel', f2d: 'verify, parallel',
    escrita: 'Writing the same state at 10 hosts', escA: 'Ansible', escAu: 'YAML lines', escAf: 'in three files', escF: 'AdminForge', escFu: 'commands',
    esquema: 'Schematic', replay: 'Play again',
    legenda: 'The host dots, the packets and the split of the 78 lines among the files are a schematic. The times, the counts and the log axis are the paper\u2019s. The three AdminForge points are all to the left of the Ansible re-run.',
    dica: (d) => `<b>${d.nome}.</b> <i>${d.v} s at 50 hosts.</i>`,
    alt: 'Two ways of asking whether anything is pending at 50 hosts. An Ansible re-run keeps no record, so it connects to every host, 25 at a time, and takes 57.4 seconds. An unchanged AdminForge apply reads its local record and answers in 0.27 seconds without contacting a host. On a log time axis, the first run takes 59.4 seconds in Ansible and 38.7 in AdminForge. For the pending check, AdminForge\u2019s no-change apply (0.27 s), parallel audit (0.87 s) and parallel verify (13.2 s) all come in below the Ansible re-run (57.4 s). Writing the same state at 10 hosts took three Ansible files with 78 YAML lines, against 29 AdminForge commands.',
  },
  pt: {
    ansTit: 'Reexecução do Ansible', ansSub: 'não guarda registro, então conecta a todos os hosts',
    afTit: 'AdminForge, nada mudou', afSub: 'lê o registro local, então nenhum host é contatado',
    reguaTit: 'Tempo com 50 hosts, em eixo logarítmico', s: 's',
    f1: 'Primeira execução', f1a: 'Ansible', f1b: 'AdminForge',
    f2: 'Há algo pendente?', f2a: 'Reexecução do Ansible', f2b: 'apply sem mudanças', f2c: 'audit, paralelo', f2d: 'verify, paralelo',
    escrita: 'Escrever o mesmo estado com 10 hosts', escA: 'Ansible', escAu: 'linhas de YAML', escAf: 'em três arquivos', escF: 'AdminForge', escFu: 'comandos',
    esquema: 'Esquema', replay: 'Ver de novo',
    legenda: 'Os pontos dos hosts, os pacotes e a divisão das 78 linhas entre os arquivos são um esquema. Os tempos, as contagens e o eixo logarítmico são os do artigo. Os três pontos do AdminForge ficam todos à esquerda da reexecução do Ansible.',
    dica: (d) => `<b>${d.nome}.</b> <i>${d.v} s com 50 hosts.</i>`,
    alt: 'Duas formas de perguntar se há algo pendente com 50 hosts. Uma reexecução do Ansible não guarda registro, então conecta a todos os hosts, 25 por vez, e leva 57,4 segundos. Um apply do AdminForge sem mudanças lê o registro local e responde em 0,27 segundo sem contatar nenhum host. Em um eixo de tempo logarítmico, a primeira execução leva 59,4 segundos no Ansible e 38,7 no AdminForge. Para a checagem de pendências, o apply sem mudanças do AdminForge (0,27 s), o audit em paralelo (0,87 s) e o verify em paralelo (13,2 s) ficam todos abaixo da reexecução do Ansible (57,4 s). Escrever o mesmo estado com 10 hosts exigiu três arquivos do Ansible com 78 linhas de YAML, contra 29 comandos do AdminForge.',
  },
  es: {
    ansTit: 'Reejecución de Ansible', ansSub: 'no guarda registro, así que se conecta a todos los hosts',
    afTit: 'AdminForge, nada cambió', afSub: 'lee su registro local, así que no se contacta a ningún host',
    reguaTit: 'Tiempo con 50 hosts, en eje logarítmico', s: 's',
    f1: 'Primera ejecución', f1a: 'Ansible', f1b: 'AdminForge',
    f2: '¿Hay algo pendiente?', f2a: 'Reejecución de Ansible', f2b: 'apply sin cambios', f2c: 'audit, en paralelo', f2d: 'verify, en paralelo',
    escrita: 'Escribir el mismo estado con 10 hosts', escA: 'Ansible', escAu: 'líneas de YAML', escAf: 'en tres archivos', escF: 'AdminForge', escFu: 'comandos',
    esquema: 'Esquema', replay: 'Ver otra vez',
    legenda: 'Los puntos de los hosts, los paquetes y el reparto de las 78 líneas entre los archivos son un esquema. Los tiempos, los conteos y el eje logarítmico son los del artículo. Los tres puntos de AdminForge quedan todos a la izquierda de la reejecución de Ansible.',
    dica: (d) => `<b>${d.nome}.</b> <i>${d.v} s con 50 hosts.</i>`,
    alt: 'Dos formas de preguntar si hay algo pendiente con 50 hosts. Una reejecución de Ansible no guarda registro, así que se conecta a todos los hosts, 25 a la vez, y tarda 57,4 segundos. Un apply de AdminForge sin cambios lee el registro local y responde en 0,27 segundos sin contactar a ningún host. En un eje de tiempo logarítmico, la primera ejecución tarda 59,4 segundos en Ansible y 38,7 en AdminForge. Para la comprobación de pendientes, el apply sin cambios de AdminForge (0,27 s), el audit en paralelo (0,87 s) y el verify en paralelo (13,2 s) quedan todos por debajo de la reejecución de Ansible (57,4 s). Escribir el mismo estado con 10 hosts requirió tres archivos de Ansible con 78 líneas de YAML, frente a 29 comandos de AdminForge.',
  },
};

const NS = 'http://www.w3.org/2000/svg';
const el = (tag, attrs, pai) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); if (pai) pai.appendChild(e); return e; };
const LOGMIN = 0.1, LOGMAX = 100;
const logx = (v) => 100 * (Math.log10(v) - Math.log10(LOGMIN)) / (Math.log10(LOGMAX) - Math.log10(LOGMIN));

// a monitor in the scene, with an optional chain of records under it
function monitor(svg, x, y, comCadeia) {
  const g = el('g', { transform: `translate(${x} ${y})` }, svg);
  el('rect', { x: 2, y: 3, width: 92, height: 62, rx: 9, fill: 'rgba(29, 37, 48, 0.16)' }, g);
  el('rect', { x: 0, y: 0, width: 92, height: 62, rx: 9, fill: '#18202a', stroke: '#3b4755', 'stroke-width': 1.6 }, g);
  el('rect', { x: 6, y: 6, width: 80, height: 50, rx: 5, fill: '#10161d' }, g);
  const t = el('text', { x: 14, y: 24, class: 'r3-mono', fill: '#dbe3ea' }, g); t.textContent = comCadeia ? '$ af apply' : '$ ansible';
  if (comCadeia) {
    for (let k = 0; k < 4; k++) {
      el('rect', { x: 14 + k * 17, y: 36, width: 13, height: 10, rx: 3, fill: 'none', stroke: '#7fd8a6', 'stroke-width': 1.3 }, g);
      if (k > 0) el('rect', { x: 11 + k * 17, y: 40, width: 3, height: 2, fill: '#7fd8a6' }, g);
    }
  }
  return g;
}

export function iniciar(figura, site) {
  const F = site.fatos, PF = F.perf, AN = F.ansible;
  const S = { u: 1, regua: 1, esc: 1 };
  let refs = null;
  const tAns = AN.rerun.n50, tAf = PF.noChange[3];

  const cfg = {
    nome: 'r3', css: ['cap-r3'], dic: DIC, classe: 'cc-placa',
    bucket: (W) => (W >= 640 ? 'largo' : 'estreito'),
    texto: ({ t }) => ({ alt: t.alt, legenda: t.legenda }),

    montar({ vista, t }) {
      const nomes = { f1a: [t.f1a, AN.firstRun.ansible, 'ans'], f1b: [t.f1b, AN.firstRun.adminforge, 'af'], f2a: [t.f2a, AN.rerun.n50, 'ans'], f2b: [t.f2b, PF.noChange[3], 'af'], f2c: [t.f2c, PF.audit.par[3], 'af'], f2d: [t.f2d, PF.verify.par[3], 'af'] };
      const ponto = (k) => {
        const [nome, v, cl] = nomes[k];
        const x = logx(v).toFixed(2);
        return `<div class="r3-lol r3-lol-${cl}" data-k="${k}" tabindex="0"><span class="r3-lol-nome">${esc(nome)}</span><div class="r3-lol-trilho"><i class="r3-haste" style="width:${x}%"></i><i class="r3-ponto" style="left:${x}%"></i><b class="r3-lol-v cc-num" style="left:calc(${x}% + 13px)">${site.fmt(v, v < 1 ? 2 : 1)}\u2009${esc(t.s)}</b></div></div>`;
      };
      const eixo = [0.1, 1, 10, 100].map((v) => `<span style="left:${logx(v).toFixed(2)}%">${site.fmt(v, v < 1 ? 1 : 0)}\u2009${esc(t.s)}</span>`).join('');
      const pagina = (n) => `<span class="r3-pag">${'<i></i>'.repeat(n)}</span>`;
      vista.innerHTML = `
        <div class="r3-cenas">
          <div class="r3-cena r3-c-ans">
            <h4 class="r3-tit">${esc(t.ansTit)}</h4>
            <p class="r3-sub">${esc(t.ansSub)}</p>
            <svg class="r3-svg" viewBox="0 0 400 172" role="presentation" focusable="false"></svg>
            <div class="r3-rel"><span class="cc-esquema r3-esquema">${esc(t.esquema)}</span><b class="cc-num r3-t r3-t-ans"></b></div>
          </div>
          <div class="r3-cena r3-c-af">
            <h4 class="r3-tit">${esc(t.afTit)}</h4>
            <p class="r3-sub">${esc(t.afSub)}</p>
            <svg class="r3-svg" viewBox="0 0 400 172" role="presentation" focusable="false"></svg>
            <div class="r3-rel"><b class="cc-num r3-t r3-t-af"></b></div>
          </div>
        </div>
        <div class="r3-regua">
          <h4 class="r3-tit">${esc(t.reguaTit)}</h4>
          <div class="r3-grupo r3-g1"><h5 class="r3-g-tit">${esc(t.f1)}</h5>${ponto('f1a')}${ponto('f1b')}</div>
          <div class="r3-grupo r3-g2" style="--lim:${logx(AN.rerun.n50).toFixed(2)}%"><h5 class="r3-g-tit">${esc(t.f2)}</h5>${ponto('f2a')}${ponto('f2b')}${ponto('f2c')}${ponto('f2d')}</div>
          <div class="r3-lol r3-eixo-f"><span class="r3-lol-nome"></span><div class="r3-eixo">${eixo}</div></div>
        </div>
        <div class="r3-escrita">
          <h4 class="r3-tit">${esc(t.escrita)}</h4>
          <div class="r3-esc-corpo">
            <div class="r3-esc r3-esc-a"><div class="r3-pags">${pagina(AN.yamlLines / 3)}${pagina(AN.yamlLines / 3)}${pagina(AN.yamlLines / 3)}</div><div class="r3-esc-t"><b>${esc(t.escA)}</b><span><b class="cc-num r3-n-yaml">${site.fmt(AN.yamlLines)}</b> ${esc(t.escAu)}</span><em>${esc(t.escAf)}</em></div></div>
            <div class="r3-esc r3-esc-f"><div class="r3-pags"><span class="r3-pag r3-pag-f">${'<i></i>'.repeat(AN.commands)}</span></div><div class="r3-esc-t"><b>${esc(t.escF)}</b><span><b class="cc-num r3-n-cmd">${site.fmt(AN.commands)}</b> ${esc(t.escFu)}</span></div></div>
          </div>
        </div>
        <div class="cc-dica" role="tooltip" hidden></div>`;

      const svgs = [...vista.querySelectorAll('.r3-svg')];
      // scene scaffolding: operator, hosts, and (Ansible only) the fan of connections
      const COLS = 10, ROWS = 5, X0 = 196, Y0 = 52, P = 19.5;
      const cena = (svg, ans) => {
        const defs = el('defs', {}, svg);
        const pat = el('pattern', { id: 'r3-g-' + (ans ? 'a' : 'f'), width: 20, height: 20, patternUnits: 'userSpaceOnUse' }, defs);
        el('circle', { cx: 2, cy: 2, r: 1, fill: 'rgba(29, 37, 48, 0.14)' }, pat);
        el('rect', { x: 0, y: 0, width: 400, height: 172, fill: `url(#r3-g-${ans ? 'a' : 'f'})` }, svg);
        const O = [104, 94];
        const gLin = el('g', { class: 'r3-fios' }, svg);
        const gPac = el('g', { class: 'r3-pacotes' }, svg);
        const hosts = [], lin = [], pac = [];
        for (let i = 0; i < COLS * ROWS; i++) {
          const c = i % COLS, r = Math.floor(i / COLS);
          const x = X0 + c * P, y = Y0 + r * P;
          if (ans) {
            const l = el('line', { x1: O[0], y1: O[1], x2: x, y2: y, class: 'r3-fio' }, gLin);
            lin.push(l);
            const p = el('circle', { r: 3.6, class: 'r3-pacote', cx: O[0], cy: O[1], opacity: 0 }, gPac);
            pac.push(p);
          }
          hosts.push(el('circle', { cx: x, cy: y, r: 6.2, class: 'r3-host' }, svg));
        }
        const mon = monitor(svg, 12, 63, !ans);
        return { hosts, lin, pac, O, mon, svg };
      };
      const A = cena(svgs[0], true), B = cena(svgs[1], false);
      // the answer chip of each scene
      const chip = (svg, cls) => {
        const g = el('g', { class: 'r3-chip ' + cls, opacity: 0 }, svg);
        el('circle', { cx: 0, cy: 0, r: 13, fill: cls === 'r3-chip-af' ? 'var(--verde)' : 'var(--nanquim)' }, g);
        el('path', { d: 'M-5.6 0.4 L-1.6 4.4 L5.6 -3.6', fill: 'none', stroke: '#fff', 'stroke-width': 2.6, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, g);
        g.setAttribute('transform', 'translate(58 150)');
        return g;
      };
      A.chip = chip(A.svg, 'r3-chip-ans'); B.chip = chip(B.svg, 'r3-chip-af');
      // a ring on the AdminForge operator: the record is read in place
      B.anel = el('circle', { cx: 58, cy: 94, r: 54, class: 'r3-anel', opacity: 0 }, B.svg);

      refs = {
        t, A, B,
        tAns: vista.querySelector('.r3-t-ans'), tAf: vista.querySelector('.r3-t-af'),
        cenas: [...vista.querySelectorAll('.r3-cena')],
        regua: vista.querySelector('.r3-regua'), pts: [...vista.querySelectorAll('.r3-lol[data-k]')], g2: vista.querySelector('.r3-g2'),
        escrita: vista.querySelector('.r3-escrita'),
        pagA: [...vista.querySelectorAll('.r3-esc-a .r3-pag i')], pagF: [...vista.querySelectorAll('.r3-esc-f .r3-pag i')],
        nYaml: vista.querySelector('.r3-n-yaml'), nCmd: vista.querySelector('.r3-n-cmd'),
        esquema: vista.querySelector('.r3-esquema'),
      };
      // line widths of the schematic pages
      const rnd = semente(4242);
      [...refs.pagA, ...refs.pagF].forEach((i) => { i.style.width = (38 + rnd() * 56).toFixed(0) + '%'; });
      // tips
      const dica = vista.querySelector('.cc-dica');
      refs.pts.forEach((p) => {
        const [nome, v] = nomes[p.dataset.k];
        const mostrar = () => {
          dica.innerHTML = t.dica({ nome, v: site.fmt(v, v < 1 ? 2 : 1) });
          dica.hidden = false;
          const q = vista.getBoundingClientRect(), a = p.querySelector('.r3-ponto').getBoundingClientRect();
          dica.style.left = Math.min(Math.max(a.left - q.left + a.width / 2, 120), q.width - 120).toFixed(0) + 'px';
          dica.style.top = (a.top - q.top).toFixed(0) + 'px';
          dica.style.transform = 'translate(-50%, calc(-100% - 10px))';
        };
        p.addEventListener('pointerenter', mostrar); p.addEventListener('focus', mostrar);
        p.addEventListener('pointerleave', () => { dica.hidden = true; }); p.addEventListener('blur', () => { dica.hidden = true; });
      });
      // static final picture
      A.hosts.forEach((h) => h.classList.add('r3-feito'));
      refs.tAns.textContent = site.fmt(tAns, 1) + '\u2009' + t.s;
      refs.tAf.textContent = site.fmt(tAf, 2) + '\u2009' + t.s;
      A.chip.setAttribute('opacity', 1); B.chip.setAttribute('opacity', 1);
      return refs;
    },

    final() {},

    animar({ gsap, refs }) {
      const { A, B, t } = refs;
      const tl = gsap.timeline({ paused: true });
      const rnd = semente(99);
      const feito = new Array(A.hosts.length).fill(false);
      const clock = { v: 0 };
      const mostrarRelogio = () => { refs.tAns.textContent = site.fmt(clock.v * tAns, 1) + '\u2009' + t.s; };

      // starting state
      gsap.set(refs.cenas, { opacity: 0, y: 10 });
      gsap.set(refs.regua, { opacity: 0 });
      gsap.set(refs.escrita, { opacity: 0 });
      gsap.set(refs.esquema, { opacity: 0 });
      gsap.set(refs.pts, { opacity: 0, y: 6 });
      gsap.set(refs.pts.map((p) => p.querySelector('.r3-haste')), { scaleX: 0, transformOrigin: '0% 50%' });
      gsap.set(refs.pts.map((p) => p.querySelector('.r3-ponto')), { scale: 0 });
      gsap.set(refs.g2, { '--lim-o': 0 });
      gsap.set([A.chip, B.chip], { opacity: 0 });
      gsap.set(B.anel, { opacity: 0 });
      tl.call(() => {
        A.hosts.forEach((h) => h.classList.remove('r3-feito'));
        refs.tAns.textContent = site.fmt(0, 1) + '\u2009' + t.s;
        refs.tAf.textContent = site.fmt(0, 2) + '\u2009' + t.s;
        refs.nYaml.textContent = site.fmt(0); refs.nCmd.textContent = site.fmt(0);
      }, null, 0);
      gsap.set(refs.pagA.concat(refs.pagF), { opacity: 0, scaleX: 0, transformOrigin: '0% 50%' });
      A.lin.forEach((l) => { l.style.opacity = 0.0; });

      tl.to(refs.cenas, { opacity: 1, y: 0, duration: 0.5, ease: 'power2.out', stagger: 0.1 }, 0);
      tl.to(refs.esquema, { opacity: 1, duration: 0.4 }, 0.5);

      // both start together at t0
      const t0 = 1.0, dur = 4.6;
      // AdminForge answers at once: a ring on the operator, the clock stops at 0.27 s, the check appears
      tl.fromTo(B.anel, { opacity: 0.9, attr: { r: 30 } }, { opacity: 0, attr: { r: 62 }, duration: 0.55, ease: 'power2.out' }, t0);
      tl.fromTo(B.anel, { opacity: 0.9, attr: { r: 30 } }, { opacity: 0, attr: { r: 62 }, duration: 0.55, ease: 'power2.out' }, t0 + 0.3);
      const afo = { v: 0 };
      tl.to(afo, { v: 1, duration: 0.18, ease: 'none', onUpdate() { refs.tAf.textContent = site.fmt(afo.v * tAf, 2) + '\u2009' + t.s; } }, t0);
      tl.fromTo(B.chip, { opacity: 0, scale: 0.4, transformOrigin: '50% 50%' }, { opacity: 1, scale: 1, duration: 0.35, ease: 'back.out(2.6)' }, t0 + 0.18);

      // Ansible: the clock runs and 25 connections are open at a time
      tl.to(clock, { v: 1, duration: dur, ease: 'none', onUpdate: mostrarRelogio }, t0);
      A.hosts.forEach((h, i) => {
        const onda = i < 25 ? 0 : 1;
        const ini = t0 + onda * (dur / 2) + rnd() * (dur / 2 - 1.05);
        const lin = A.lin[i], pac = A.pac[i];
        const [x2, y2] = [+lin.getAttribute('x2'), +lin.getAttribute('y2')];
        const o = { p: 0 };
        tl.set(lin, { opacity: 0.9 }, ini);
        tl.set(pac, { opacity: 1 }, ini);
        tl.to(o, {
          p: 1, duration: 0.5, ease: 'power1.inOut', repeat: 1, yoyo: true,
          onUpdate() { pac.setAttribute('cx', A.O[0] + (x2 - A.O[0]) * o.p); pac.setAttribute('cy', A.O[1] + (y2 - A.O[1]) * o.p); },
        }, ini);
        tl.call(() => { h.classList.add('r3-feito'); }, null, ini + 0.5);
        tl.set(pac, { opacity: 0 }, ini + 1.01);
        tl.to(lin, { opacity: 0.16, duration: 0.3 }, ini + 1.0);
      });
      tl.fromTo(A.chip, { opacity: 0, scale: 0.4, transformOrigin: '50% 50%' }, { opacity: 1, scale: 1, duration: 0.35, ease: 'back.out(2.6)' }, t0 + dur + 0.05);

      // the log axis
      const t1 = t0 + dur + 0.9;
      tl.to(refs.regua, { opacity: 1, duration: 0.4 }, t1);
      const ordem = ['f1a', 'f1b', 'f2a', 'f2b', 'f2c', 'f2d'];
      ordem.forEach((k, j) => {
        const p = refs.pts.find((x) => x.dataset.k === k);
        const ta = t1 + 0.3 + j * 0.3;
        tl.to(p, { opacity: 1, y: 0, duration: 0.3 }, ta);
        tl.to(p.querySelector('.r3-haste'), { scaleX: 1, duration: 0.7, ease: 'power2.out' }, ta);
        tl.to(p.querySelector('.r3-ponto'), { scale: 1, duration: 0.35, ease: 'back.out(2.4)' }, ta + 0.55);
      });
      tl.to(refs.g2, { '--lim-o': 1, duration: 0.5 }, t1 + 0.3 + 2 * 0.3 + 0.9);

      // writing the same state
      const t2 = t1 + 0.3 + 6 * 0.3 + 1.0;
      tl.to(refs.escrita, { opacity: 1, duration: 0.4 }, t2);
      tl.to(refs.pagA, { opacity: 1, scaleX: 1, duration: 0.2, stagger: { each: 0.012 } }, t2 + 0.2);
      tl.to(refs.pagF, { opacity: 1, scaleX: 1, duration: 0.2, stagger: { each: 0.03 } }, t2 + 0.2);
      const y = { v: 0 }, c = { v: 0 };
      tl.to(y, { v: 78, duration: 1.0, ease: 'none', onUpdate() { refs.nYaml.textContent = site.fmt(Math.round(y.v)); } }, t2 + 0.2);
      tl.to(c, { v: 29, duration: 0.9, ease: 'none', onUpdate() { refs.nCmd.textContent = site.fmt(Math.round(c.v)); } }, t2 + 0.2);
      return tl;
    },
  };
  ligar(figura, site, cfg);
}
