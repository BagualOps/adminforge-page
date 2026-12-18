// Opening figure. The operator's machine and the fleet it governs. On the left a monitor holds the declared state and a
// terminal, with the local history (a hash chain) under it. On the right the managed hosts hang on three SSH cables, each
// host running only sshd. Step 1: `af preview` shows the pending change as dashed keys. Step 2: `af apply` sends it
// over SSH and the dashed keys become real. Step 3: `af apply` again changes nothing and no wire is used. Step 4:
// `af user disable alice` and `af apply` take her key off every host while the other keys stay, `af audit server`
// reads the hosts back and flags a sudoers entry planted outside the tool, and `af history verify` walks the chain.
// The three numbers are the paper's: 38.7 s (cold apply, 50 hosts, --jobs 25), under 0.3 s (unchanged apply), median 6/7.
// Schematic: twelve hosts stand for a fleet, and their order, the hashes and the command output are drawings.
import { ligar, esc, contar } from './cap-base.js';

const DIC = {
  en: {
    passos: ['Declare and preview', 'Apply over SSH', 'Apply again', 'Revoke, audit, verify'],
    esquema: 'Schematic', replay: 'Play again',
    operador: 'operator machine', frota: 'managed hosts', estado: 'declared state', historico: 'local history', cadeiaOk: 'chain intact',
    n1: 'to apply the declared state to 50 hosts in parallel, with nothing installed on them.',
    n2: 'for an unchanged re-apply, answered locally with no host contacted.',
    n3: 'median rating of usefulness, ease of use and intention to use, from five administrators.',
    legenda: 'The hosts stand for a fleet, and the terminal output and the hashes are drawings. The three numbers are the paper\u2019s.',
    dEstado: '<b>Declared state.</b> <i>The operator edits it on this machine. Nothing reaches the hosts until apply.</i>',
    dHost: '<b>Managed host.</b> <i>It needs only OpenSSH, sudo and the standard account tools. Nothing is installed on it.</i>',
    dChave: '<b>A public key the tool installed.</b> <i>Only public keys are sent. Disabling the user and applying removes it from every host.</i>',
    dOutra: '<b>Another user\u2019s key.</b> <i>An apply changes only the difference between the declared state and what was last applied.</i>',
    dCadeia: '<b>Local history.</b> <i>Each state-changing command adds one entry, linked to the one before by a SHA-256 hash. history verify checks the chain.</i>',
    dFlag: '<b>Audit finding.</b> <i>A sudoers entry added outside the tool. The audit reads each host over SSH, read-only, and reports it.</i>',
    alt: 'The operator\u2019s machine holds the declared state, a terminal and a local history. The managed hosts run only sshd. Preview shows the pending key on every host. Apply sends it over SSH, in 38.7 seconds for 50 hosts in parallel. Applying again changes nothing and is answered locally in under 0.3 seconds. Disabling a user and applying removes her key from every host while other keys stay. The audit flags a sudoers entry planted outside the tool, and the history verifies as an intact hash chain. Five administrators rated the tool at a median of 6 out of 7.',
  },
  pt: {
    passos: ['Declarar e visualizar', 'Aplicar por SSH', 'Aplicar de novo', 'Revogar, auditar, verificar'],
    esquema: 'Esquema', replay: 'Ver de novo',
    operador: 'máquina do operador', frota: 'hosts gerenciados', estado: 'estado declarado', historico: 'histórico local', cadeiaOk: 'cadeia íntegra',
    n1: 'para aplicar o estado declarado a 50 hosts em paralelo, sem instalar nada neles.',
    n2: 'para um re-apply sem mudanças, respondido localmente sem contatar nenhum host.',
    n3: 'mediana da avaliação de utilidade, facilidade de uso e intenção de uso, de cinco administradores.',
    legenda: 'Os hosts representam uma frota, e a saída do terminal e os hashes são desenhos. Os três números são os do artigo.',
    dEstado: '<b>Estado declarado.</b> <i>O operador o edita nesta máquina. Nada chega aos hosts até o apply.</i>',
    dHost: '<b>Host gerenciado.</b> <i>Precisa só de OpenSSH, sudo e das ferramentas padrão de contas. Nada é instalado nele.</i>',
    dChave: '<b>Uma chave pública instalada pela ferramenta.</b> <i>Só chaves públicas são enviadas. Desativar o usuário e aplicar a remove de todos os hosts.</i>',
    dOutra: '<b>Chave de outro usuário.</b> <i>Um apply muda só a diferença entre o estado declarado e o último estado aplicado.</i>',
    dCadeia: '<b>Histórico local.</b> <i>Cada comando que muda o estado acrescenta uma entrada, ligada à anterior por um hash SHA-256. O history verify confere a cadeia.</i>',
    dFlag: '<b>Achado da auditoria.</b> <i>Uma entrada de sudoers criada fora da ferramenta. A auditoria lê cada host por SSH, só leitura, e a relata.</i>',
    alt: 'A máquina do operador guarda o estado declarado, um terminal e um histórico local. Os hosts gerenciados rodam só o sshd. O preview mostra a chave pendente em cada host. O apply a envia por SSH, em 38,7 segundos para 50 hosts em paralelo. Aplicar de novo não muda nada e é respondido localmente em menos de 0,3 segundo. Desativar um usuário e aplicar remove a chave dela de todos os hosts, e as outras chaves ficam. A auditoria aponta uma entrada de sudoers criada fora da ferramenta, e o histórico confere como uma cadeia de hashes íntegra. Cinco administradores avaliaram a ferramenta com mediana 6 de 7.',
  },
  es: {
    passos: ['Declarar y previsualizar', 'Aplicar por SSH', 'Aplicar otra vez', 'Revocar, auditar, verificar'],
    esquema: 'Esquema', replay: 'Ver otra vez',
    operador: 'máquina del operador', frota: 'hosts gestionados', estado: 'estado declarado', historico: 'historial local', cadeiaOk: 'cadena íntegra',
    n1: 'para aplicar el estado declarado a 50 hosts en paralelo, sin instalar nada en ellos.',
    n2: 'para un re-apply sin cambios, respondido localmente sin contactar a ningún host.',
    n3: 'mediana de la calificación de utilidad, facilidad de uso e intención de uso, de cinco administradores.',
    legenda: 'Los hosts representan una flota, y la salida de la terminal y los hashes son dibujos. Los tres números son los del artículo.',
    dEstado: '<b>Estado declarado.</b> <i>El operador lo edita en esta máquina. Nada llega a los hosts hasta el apply.</i>',
    dHost: '<b>Host gestionado.</b> <i>Solo necesita OpenSSH, sudo y las herramientas estándar de cuentas. No se instala nada en él.</i>',
    dChave: '<b>Una clave pública instalada por la herramienta.</b> <i>Solo se envían claves públicas. Desactivar al usuario y aplicar la quita de todos los hosts.</i>',
    dOutra: '<b>Clave de otro usuario.</b> <i>Un apply cambia solo la diferencia entre el estado declarado y lo último aplicado.</i>',
    dCadeia: '<b>Historial local.</b> <i>Cada comando que cambia el estado añade una entrada, enlazada a la anterior por un hash SHA-256. history verify comprueba la cadena.</i>',
    dFlag: '<b>Hallazgo de la auditoría.</b> <i>Una entrada de sudoers creada fuera de la herramienta. La auditoría lee cada host por SSH, solo lectura, y la reporta.</i>',
    alt: 'La máquina del operador guarda el estado declarado, una terminal y un historial local. Los hosts gestionados ejecutan solo sshd. El preview muestra la clave pendiente en cada host. El apply la envía por SSH, en 38,7 segundos para 50 hosts en paralelo. Aplicar otra vez no cambia nada y se responde localmente en menos de 0,3 segundos. Desactivar a un usuario y aplicar quita su clave de todos los hosts, y las demás claves se quedan. La auditoría señala una entrada de sudoers creada fuera de la herramienta, y el historial se verifica como una cadena de hashes íntegra. Cinco administradores calificaron la herramienta con una mediana de 6 sobre 7.',
  },
};

const NS = 'http://www.w3.org/2000/svg';
const el = (tag, attrs, pai) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); if (pai) pai.appendChild(e); return e; };
const txt = (pai, attrs, s) => { const t = el('text', attrs, pai); t.textContent = s; return t; };
const COR = {
  tela: '#10161d', moldura: '#18202a', borda: '#3b4755', host: '#2c3744', hostBorda: '#46535f',
  dim: '#8393a4', claro: '#dbe3ea', brasa: '#f2761f', brasaClara: '#ffa464', verde: '#7fd8a6', verm: '#ff8d97', aco: '#93a5b7',
};
const HASHES = ['9a1f', 'c04e', '5b72', 'e8d3', 'b71a', '3f9c'];
const CHAVE_D = 'M7 1 A6 6 0 1 1 6.99 1 Z M7 4.8 A2.2 2.2 0 1 0 7.01 4.8 Z';
const KEY_W = 44, KEY_H = 14;

function geometria(bucket) {
  if (bucket === 'largo') {
    return {
      bucket, W: 1000, H: 404,
      mon: { x: 14, y: 40, w: 312, h: 250 }, fs: 12.5, estadoY: [46, 64, 82], estadoCab: 26, div: 96, termY0: 118, termDy: 18,
      cols: 4, hx: [440, 580, 720, 860], hy: [90, 206, 322], hw: 92, hh: 64, fim: 976, O: [326, 156], ent: 412, rotuloOp: [14, 28], rotuloFrota: [440, 28],
      cadeia: { x: 14, y: 350, link: 40, gap: 12 },
    };
  }
  return {
    bucket, W: 360, H: 626,
    mon: { x: 8, y: 30, w: 344, h: 206 }, fs: 11, estadoY: [42, 57, 72], estadoCab: 24, div: 82, termY0: 99, termDy: 15.4,
    cols: 3, hx: [42, 148, 254], hy: [312, 380, 448, 516], hw: 96, hh: 56, fim: 352, O: [24, 236], ent: 24, rotuloOp: [8, 20], rotuloFrota: [42, 268],
    cadeia: { x: 8, y: 580, link: 40, gap: 12 },
  };
}

function caminho(G, i) {
  const y = G.hy[i];
  if (G.bucket === 'largo') return `M${G.O[0]} ${G.O[1]} C${G.O[0] + 62} ${G.O[1]} ${G.ent - 62} ${y} ${G.ent} ${y} H${G.fim}`;
  return `M${G.O[0]} ${G.O[1]} V${y - 14} Q${G.O[0]} ${y} ${G.O[0] + 14} ${y} H${G.fim}`;
}

// fraction of a path at which it first reaches x (to time a host's reaction to a pulse)
function fracaoEm(path, x) {
  const L = path.getTotalLength();
  for (let k = 0; k <= 240; k++) { if (path.getPointAtLength(L * k / 240).x >= x) return k / 240; }
  return 1;
}

export function iniciar(figura, site) {
  const F = site.fatos;
  const cfg = {
    nome: 'abertura', css: ['cap-abertura'], dic: DIC, classe: 'cc-placa',
    bucket: (W) => (W >= 760 ? 'largo' : 'estreito'),
    texto: ({ t }) => ({ alt: t.alt, legenda: t.legenda }),

    montar({ vista, t, bucket }) {
      const G = geometria(bucket);
      const ICONES = ['file-text', 'send', 'circle-check', 'shield-check'];
      vista.innerHTML = `
        <ol class="ab-passos" aria-hidden="true">
          ${t.passos.map((p, i) => `<li data-p="${i}"><span class="ab-passo-ic">${site.icone(ICONES[i], 17)}</span><span>${esc(p)}</span></li>`).join('')}
        </ol>
        <div class="ab-quadro">
          <svg class="ab-svg" viewBox="0 0 ${G.W} ${G.H}" role="presentation" focusable="false"></svg>
          <span class="cc-esquema ab-esquema">${esc(t.esquema)}</span>
          <div class="cc-dica" role="tooltip" hidden></div>
        </div>
        <ul class="ab-numeros">
          <li><button type="button" class="ab-n-linha ab-n-a" data-g="a"><span class="ab-n-num"><b class="ab-n cc-num"></b><span class="ab-u">s</span></span><span class="ab-n-txt">${esc(t.n1)}</span></button></li>
          <li><button type="button" class="ab-n-linha ab-n-b" data-g="b"><span class="ab-n-num"><b class="ab-n cc-num"></b><span class="ab-u">s</span></span><span class="ab-n-txt">${esc(t.n2)}</span></button></li>
          <li><button type="button" class="ab-n-linha ab-n-c" data-g="c"><span class="ab-n-num"><b class="ab-n cc-num"></b><span class="ab-u">/7</span></span><span class="ab-meter" aria-hidden="true">${'<i></i>'.repeat(7)}</span><span class="ab-n-txt">${esc(t.n3)}</span></button></li>
        </ul>`;
      const svg = vista.querySelector('.ab-svg');

      // symbols: a key (solid and outline)
      const defs = el('defs', {}, svg);
      const sol = el('symbol', { id: 'ab-chave', viewBox: `0 0 ${KEY_W} ${KEY_H}` }, defs);
      el('path', { d: CHAVE_D, 'fill-rule': 'evenodd', fill: 'currentColor' }, sol);
      el('rect', { x: 11, y: 5.4, width: 30, height: 3.2, rx: 1.2, fill: 'currentColor' }, sol);
      el('rect', { x: 30, y: 8, width: 3.2, height: 4.6, rx: 0.8, fill: 'currentColor' }, sol);
      el('rect', { x: 36, y: 8, width: 3.2, height: 3.6, rx: 0.8, fill: 'currentColor' }, sol);
      const out = el('symbol', { id: 'ab-chave-o', viewBox: `0 0 ${KEY_W} ${KEY_H}` }, defs);
      const og = el('g', { fill: 'none', stroke: 'currentColor', 'stroke-width': 1.1, 'stroke-dasharray': '2.2 1.6', 'stroke-linejoin': 'round' }, out);
      el('path', { d: CHAVE_D, 'fill-rule': 'evenodd' }, og);
      el('rect', { x: 11, y: 5.4, width: 30, height: 3.2, rx: 1.2 }, og);
      el('rect', { x: 30, y: 8, width: 3.2, height: 4.6, rx: 0.8 }, og);
      el('rect', { x: 36, y: 8, width: 3.2, height: 3.6, rx: 0.8 }, og);
      const padrao = el('pattern', { id: 'ab-grade', width: 20, height: 20, patternUnits: 'userSpaceOnUse' }, defs);
      el('circle', { cx: 2, cy: 2, r: 1, fill: 'rgba(29, 37, 48, 0.15)' }, padrao);
      const fundo = el('rect', { x: 0, y: 0, width: G.W, height: G.H, fill: 'url(#ab-grade)', class: 'ab-fundo' }, svg);

      const usar = (pai, id, x, y, cor, w, h) => {
        const u = el('use', { href: '#' + id, x, y, width: w || KEY_W, height: h || KEY_H }, pai);
        u.style.color = cor;
        return u;
      };

      // labels
      txt(svg, { x: G.rotuloOp[0], y: G.rotuloOp[1], class: 'ab-rotulo' }, t.operador);
      txt(svg, { x: G.rotuloFrota[0], y: G.rotuloFrota[1], class: 'ab-rotulo' }, t.frota);

      // cables: one per shelf, threaded through the hosts of the row
      const gFios = el('g', { class: 'ab-fios' }, svg);
      const gPulsos = el('g', { class: 'ab-pulsos' }, svg);
      const linhas = G.hy.length;
      const fios = [], base = [], pulsos = [];
      for (let i = 0; i < linhas; i++) {
        const d = caminho(G, i);
        base.push(el('path', { d, class: 'ab-fio-base', fill: 'none' }, gFios));
        fios.push(el('path', { d, class: 'ab-fio', fill: 'none' }, gFios));
      }
      for (let i = 0; i < linhas; i++) {
        const g = el('g', { class: 'ab-pulso', opacity: 0 }, gPulsos);
        el('circle', { r: 10, class: 'ab-pulso-halo' }, g);
        el('circle', { r: 4.6, class: 'ab-pulso-ponto' }, g);
        pulsos.push(g);
      }

      // hosts
      const gHosts = el('g', { class: 'ab-hosts' }, svg);
      const hosts = [];
      for (let i = 0; i < linhas * G.cols; i++) {
        const r = Math.floor(i / G.cols), c = i % G.cols;
        const x = G.hx[c], y = G.hy[r] - G.hh / 2;
        const g = el('g', { class: 'ab-host', transform: `translate(${x} ${y})`, 'data-tip': 'host' }, gHosts);
        const gi = el('g', { class: 'ab-host-in' }, g);
        el('rect', { x: 2, y: 3, width: G.hw, height: G.hh, rx: 9, fill: 'rgba(29, 37, 48, 0.16)' }, gi);
        const corpo = el('rect', { class: 'ab-host-corpo', x: 0, y: 0, width: G.hw, height: G.hh, rx: 9, fill: COR.host, stroke: COR.hostBorda, 'stroke-width': 1.2 }, gi);
        const led = el('circle', { class: 'ab-led', cx: 13, cy: 13, r: 3.6, fill: '#5a6876' }, gi);
        txt(gi, { x: 23, y: 16.4, class: 'ab-sshd' }, 'sshd');
        const yk1 = G.hh === 64 ? 26 : 24, yk2 = G.hh === 64 ? 44 : 40;
        const outra = usar(gi, 'ab-chave', 12, yk1, COR.aco);
        outra.setAttribute('class', 'ab-chave-outra');
        outra.dataset.tip = 'outra';
        const pend = usar(gi, 'ab-chave-o', 12, yk2, COR.brasa);
        pend.setAttribute('class', 'ab-chave-pend');
        const feita = usar(gi, 'ab-chave-o', 12, yk2, COR.verm);
        feita.setAttribute('class', 'ab-chave-removida');
        const viva = usar(gi, 'ab-chave', 12, yk2, COR.brasa);
        viva.setAttribute('class', 'ab-chave-viva');
        viva.dataset.tip = 'chave';
        // audit finding on the host that has the unmanaged sudoers entry
        const flag = el('g', { class: 'ab-flag', 'data-tip': 'flag', opacity: 0 }, g);
        el('rect', { x: -4, y: -4, width: G.hw + 8, height: G.hh + 8, rx: 12, fill: 'none', stroke: 'var(--vermelho)', 'stroke-width': 2.2, 'stroke-dasharray': '5 3' }, flag);
        const bx = G.hw - 6, by = 4;
        el('circle', { cx: bx, cy: by, r: 9.5, fill: 'var(--vermelho)', stroke: 'var(--carta)', 'stroke-width': 2 }, flag);
        txt(flag, { x: bx, y: by + 4.6, 'text-anchor': 'middle', class: 'ab-flag-ex' }, '!');
        hosts.push({ g, gi, corpo, led, outra, pend, feita, viva, flag, r, c, cx: x + G.hw / 2, cy: G.hy[r] });
      }
      const sinalado = hosts[G.cols + 2];

      // operator monitor
      const m = G.mon;
      const gm = el('g', { class: 'ab-monitor', transform: `translate(${m.x} ${m.y})`, 'data-tip': 'estado' }, svg);
      el('rect', { x: 3, y: 4, width: m.w, height: m.h, rx: 14, fill: 'rgba(29, 37, 48, 0.18)' }, gm);
      const moldura = el('rect', { class: 'ab-mold', x: 0, y: 0, width: m.w, height: m.h, rx: 14, fill: COR.moldura, stroke: COR.borda, 'stroke-width': 2 }, gm);
      el('rect', { x: 8, y: 8, width: m.w - 16, height: m.h - 16, rx: 8, fill: COR.tela }, gm);
      txt(gm, { x: 20, y: G.estadoCab, class: 'ab-tela-cab' }, t.estado);
      const cw = G.fs * 0.6;
      const estado = [
        ['user', 'alice', null], ['group', 'sre', ' (alice)'], ['grant', 'sre -> app', '  sudo'],
      ];
      const estLinhas = estado.map((e, k) => {
        const g = el('g', { class: 'ab-estado-l' }, gm);
        txt(g, { x: 20, y: G.estadoY[k], class: 'ab-mono ab-mono-dim', 'font-size': G.fs }, e[0]);
        const v = txt(g, { x: 20 + cw * 7, y: G.estadoY[k], class: 'ab-mono', 'font-size': G.fs }, '');
        const a = el('tspan', { fill: k === 0 ? COR.brasaClara : COR.claro }, v); a.textContent = e[1];
        if (e[2]) { const b = el('tspan', { fill: k === 2 ? COR.brasaClara : COR.dim }, v); b.textContent = e[2]; }
        return g;
      });
      el('line', { x1: 20, x2: m.w - 20, y1: G.div, y2: G.div, stroke: '#2a3541', 'stroke-width': 1 }, gm);
      const linhasTerm = [];
      for (let k = 0; k < 7; k++) linhasTerm.push(txt(gm, { x: 20, y: G.termY0 + k * G.termDy, class: 'ab-mono ab-term', 'font-size': G.fs, fill: COR.claro }, ''));
      const termo = el('rect', { class: 'ab-term-foco', x: 12, y: G.div + 6, width: m.w - 24, height: m.h - G.div - 18, rx: 6, fill: 'none', stroke: COR.brasa, 'stroke-width': 1.6, opacity: 0 }, gm);

      // local history: a hash chain
      const ch = G.cadeia;
      const gc = el('g', { class: 'ab-cadeia', transform: `translate(${ch.x} ${ch.y})`, 'data-tip': 'cadeia' }, svg);
      txt(gc, { x: 0, y: -10, class: 'ab-rotulo' }, t.historico);
      const okTxt = txt(gc, { x: 6 * ch.link + 5 * ch.gap, y: -10, 'text-anchor': 'end', class: 'ab-rotulo ab-cadeia-ok', opacity: 0 }, t.cadeiaOk);
      const elos = [];
      for (let k = 0; k < 6; k++) {
        const g = el('g', { class: 'ab-elo', transform: `translate(${k * (ch.link + ch.gap)} 0)` }, gc);
        const lig = k > 0 ? el('rect', { class: 'ab-elo-lig', x: -ch.gap - 1, y: 11, width: ch.gap + 2, height: 4, rx: 1.5, fill: 'var(--sepia-clara)' }, g) : null;
        const rc = el('rect', { class: 'ab-elo-corpo', x: 0, y: 0, width: ch.link, height: 26, rx: 6, fill: 'var(--carta)', stroke: 'var(--nanquim)', 'stroke-width': 1.4 }, g);
        const tx = txt(g, { x: ch.link / 2, y: 17, 'text-anchor': 'middle', class: 'ab-elo-hash' }, HASHES[k]);
        elos.push({ g, rc, tx, lig });
      }

      const refs = {
        G, svg, fundo, hosts, fios, base, pulsos, sinalado, moldura, termo, estLinhas, linhasTerm, elos, okTxt,
        passos: [...vista.querySelectorAll('.ab-passos li')],
        nums: [...vista.querySelectorAll('.ab-n')],
        metro: [...vista.querySelectorAll('.ab-meter i')],
        tiles: [...vista.querySelectorAll('.ab-n-linha')],
        esquema: vista.querySelector('.ab-esquema'),
        gm, gc,
      };

      // the number rows light a part of the board
      for (const b of refs.tiles) {
        const aceso = () => vista.classList.add('ab-foco-' + b.dataset.g);
        const apagado = () => vista.classList.remove('ab-foco-' + b.dataset.g);
        b.addEventListener('mouseenter', aceso); b.addEventListener('focus', aceso);
        b.addEventListener('mouseleave', apagado); b.addEventListener('blur', apagado);
        b.addEventListener('click', () => vista.classList.toggle('ab-foco-' + b.dataset.g));
      }
      // tips
      const quadro = vista.querySelector('.ab-quadro'), dica = vista.querySelector('.cc-dica');
      const mapa = { estado: 'dEstado', host: 'dHost', chave: 'dChave', outra: 'dOutra', cadeia: 'dCadeia', flag: 'dFlag' };
      const mostrar = (ev) => {
        let alvo = ev.target.closest && ev.target.closest('[data-tip]');
        if (alvo && alvo.dataset.tip === 'host') {
          const interno = ev.target.closest('[data-tip="chave"], [data-tip="outra"]');
          if (interno) alvo = interno;
        }
        if (!alvo) { dica.hidden = true; return; }
        if (alvo.dataset.tip === 'flag' && alvo.getAttribute('opacity') === '0') { dica.hidden = true; return; }
        dica.innerHTML = t[mapa[alvo.dataset.tip]];
        dica.hidden = false;
        const q = quadro.getBoundingClientRect(), a = alvo.getBoundingClientRect();
        const x = (a.left + a.width / 2 - q.left) / q.width, y = (a.top - q.top) / q.height;
        dica.style.left = (100 * x).toFixed(2) + '%';
        dica.style.top = (100 * (y < 0.3 ? (a.bottom - q.top) / q.height : y)).toFixed(2) + '%';
        dica.style.transform = `translate(${x > 0.7 ? '-85%' : x < 0.25 ? '-15%' : '-50%'}, ${y < 0.3 ? '14px' : 'calc(-100% - 10px)'})`;
      };
      quadro.addEventListener('pointermove', mostrar);
      quadro.addEventListener('pointerdown', mostrar);
      quadro.addEventListener('pointerleave', () => { dica.hidden = true; });

      // static starting picture: the declared state is drawn, no key of alice is on any host yet
      for (const h of hosts) { h.pend.style.opacity = 0; h.feita.style.opacity = 0; h.viva.style.opacity = 0; }
      elos.forEach((e, k) => { e.g.style.opacity = k < 3 ? 1 : 0; });
      for (const f of fios) f.style.opacity = 0;
      return refs;
    },

    final({ refs }) {
      const { hosts, elos, nums, passos, linhasTerm, okTxt, sinalado, fios } = refs;
      for (const h of hosts) { h.viva.style.opacity = 0; h.feita.style.opacity = 1; h.led.setAttribute('fill', '#46b77b'); }
      sinalado.led.setAttribute('fill', '#ff6b78');
      sinalado.flag.setAttribute('opacity', 1);
      for (const f of fios) f.style.opacity = 1;
      elos.forEach((e) => { e.g.style.opacity = 1; e.rc.setAttribute('stroke', 'var(--verde)'); e.rc.setAttribute('fill', 'rgba(31, 122, 77, 0.12)'); e.tx.setAttribute('fill', 'var(--verde-escuro)'); });
      okTxt.setAttribute('opacity', 1);
      nums[0].textContent = site.fmt(F.perf.cold.par[3], 1);
      nums[1].textContent = '<' + site.fmt(0.3, 1);
      nums[2].textContent = site.fmt(F.study.constructs[0].median);
      refs.metro.forEach((i, k) => i.classList.toggle('on', k < 6));
      passos.forEach((p, i) => { p.classList.toggle('ativo', i === 3); p.classList.toggle('feito', i < 3); });
      const fim = [['$ af user disable alice', COR.claro], ['$ af apply', COR.claro], ['- alice', COR.verm], ['$ af audit server', COR.claro], ['! sudoers: not managed', COR.verm], ['$ af history verify', COR.claro], ['chain intact (last hash: 3f9c...)', COR.verde]];
      fim.forEach((l, k) => { linhasTerm[k].textContent = l[0]; linhasTerm[k].setAttribute('fill', l[1]); });
    },

    animar({ gsap, refs }) {
      const { hosts, fios, base, pulsos, sinalado, termo, moldura, linhasTerm, elos, okTxt, passos, nums, metro, estLinhas, fundo, G, gm, gc } = refs;
      const tl = gsap.timeline({ paused: true });
      const passo = (k) => passos.forEach((p, i) => { p.classList.toggle('ativo', i === k); p.classList.toggle('feito', i < k); });
      const todos = hosts.map((h) => h.gi);

      // a typed line in the terminal
      const digitar = (k, texto, cor, pos, dur) => {
        const o = { p: 0 };
        tl.call(() => { linhasTerm[k].textContent = ''; linhasTerm[k].setAttribute('fill', cor); }, null, pos);
        tl.to(o, { p: 1, duration: dur, ease: 'none', onUpdate() { linhasTerm[k].textContent = texto.slice(0, Math.round(o.p * texto.length)); } }, pos);
      };
      const mostrarLinha = (k, texto, cor, pos) => tl.call(() => { linhasTerm[k].textContent = texto; linhasTerm[k].setAttribute('fill', cor); }, null, pos);
      const limpar = (pos) => tl.call(() => linhasTerm.forEach((l) => { l.textContent = ''; }), null, pos);

      // a pulse along a cable (forward or back), with an optional callback per host when it passes
      const correr = (i, cor, pos, dur, atras) => {
        const path = fios[i], L = path.getTotalLength(), g = pulsos[i];
        const o = { p: atras ? 1 : 0 };
        const colocar = () => { const pt = path.getPointAtLength(L * o.p); g.setAttribute('transform', `translate(${pt.x.toFixed(1)} ${pt.y.toFixed(1)})`); };
        tl.call(() => { g.style.setProperty('--cor-pulso', cor); colocar(); }, null, pos);
        tl.set(g, { opacity: 1 }, pos);
        tl.to(o, { p: atras ? 0 : 1, duration: dur, ease: 'power1.inOut', onUpdate: colocar }, pos);
        tl.set(g, { opacity: 0 }, pos + dur + 0.01);
      };
      const quando = (h, pos, dur, atras) => {
        const f = fracaoEm(fios[h.r], h.cx);
        return pos + (atras ? 1 - f : f) * dur * 0.9 + (atras ? 0.05 : 0.08);
      };

      // starting state
      gsap.set(fundo, { opacity: 0 });
      gsap.set(todos, { opacity: 0, y: 14 });
      gsap.set([gm, gc], { opacity: 0 });
      gsap.set(refs.esquema, { opacity: 0 });
      gsap.set(refs.tiles, { opacity: 0, y: 10 });
      nums[0].textContent = site.fmt(0, 1); nums[1].textContent = site.fmt(0, 1); nums[2].textContent = site.fmt(0);
      tl.call(() => {
        passo(-1);
        linhasTerm.forEach((l) => { l.textContent = ''; });
        hosts.forEach((h) => { h.led.setAttribute('fill', '#5a6876'); });
        elos.forEach((e, k) => { e.rc.setAttribute('stroke', 'var(--nanquim)'); e.rc.setAttribute('fill', 'var(--carta)'); e.tx.setAttribute('fill', 'var(--nanquim)'); });
        metro.forEach((i) => i.classList.remove('on'));
        nums[0].textContent = site.fmt(0, 1); nums[1].textContent = site.fmt(0, 1); nums[2].textContent = site.fmt(0);
      }, null, 0);
      hosts.forEach((h) => { gsap.set([h.pend, h.feita, h.viva], { opacity: 0 }); gsap.set(h.viva, { x: 0 }); });
      gsap.set(sinalado.flag, { opacity: 0 });
      gsap.set(okTxt, { opacity: 0 });
      gsap.set(termo, { opacity: 0 });
      elos.forEach((e, k) => gsap.set(e.g, { opacity: k < 3 ? 0 : 0 }));
      fios.forEach((f) => { const L = f.getTotalLength(); f.style.strokeDasharray = L; f.style.strokeDashoffset = L; f.style.opacity = 1; });
      gsap.set(pulsos, { opacity: 0 });

      // intro: the board, the monitor, the hosts, the first three history entries
      tl.to(fundo, { opacity: 1, duration: 0.6 }, 0);
      tl.to([gm, gc], { opacity: 1, duration: 0.5 }, 0.1);
      tl.to(todos, { opacity: 1, y: 0, duration: 0.5, ease: 'back.out(1.6)', stagger: { each: 0.04, from: 'start' } }, 0.3);
      tl.to(refs.esquema, { opacity: 1, duration: 0.4 }, 0.8);
      tl.to(refs.tiles, { opacity: 1, y: 0, duration: 0.5, stagger: 0.1 }, 0.5);
      elos.slice(0, 3).forEach((e, k) => tl.fromTo(e.g, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.35 }, 0.7 + k * 0.12));

      // 1. declare and preview
      tl.call(() => passo(0), null, 1.1);
      estLinhas.forEach((g, k) => tl.fromTo(g, { opacity: 0.25 }, { opacity: 1, duration: 0.3 }, 1.1 + k * 0.1));
      digitar(0, '$ af preview', COR.claro, 1.5, 0.55);
      mostrarLinha(1, '+ alice  sudo  app', COR.brasaClara, 2.15);
      mostrarLinha(2, '+ alice  db-maint  db', COR.brasaClara, 2.3);
      hosts.forEach((h, i) => tl.fromTo(h.pend, { opacity: 0, scale: 0.7, transformOrigin: '30% 50%' }, { opacity: 1, scale: 1, duration: 0.35, ease: 'back.out(2)' }, 2.3 + i * 0.045));

      // 2. apply over SSH
      tl.call(() => passo(1), null, 3.7);
      tl.call(() => linhasTerm.forEach((l) => { l.textContent = ''; }), null, 3.7);
      digitar(0, '$ af apply', COR.claro, 3.8, 0.45);
      tl.to(termo, { opacity: 1, duration: 0.2 }, 3.8);
      tl.to(termo, { opacity: 0, duration: 0.4 }, 4.4);
      fios.forEach((f, i) => tl.to(f, { strokeDashoffset: 0, duration: 0.55, ease: 'power2.out' }, 4.3 + i * 0.08));
      const T2 = 4.95, D2 = 1.35;
      fios.forEach((f, i) => correr(i, '#f2761f', T2 + i * 0.06, D2, false));
      hosts.forEach((h) => {
        const tt = quando(h, T2 + h.r * 0.06, D2, false);
        tl.to(h.pend, { opacity: 0, duration: 0.15 }, tt);
        tl.fromTo(h.viva, { opacity: 0, scale: 1.5, transformOrigin: '30% 50%' }, { opacity: 1, scale: 1, duration: 0.3, ease: 'back.out(2)' }, tt);
        tl.call(() => h.led.setAttribute('fill', '#46b77b'), null, tt + 0.05);
      });
      mostrarLinha(1, 'web-01  ok', COR.verde, 5.7);
      mostrarLinha(2, 'web-02  ok', COR.verde, 5.95);
      mostrarLinha(3, 'db-03   ok', COR.verde, 6.2);
      contar(tl, nums[0], Math.round(F.perf.cold.par[3] * 10), 4.95, 1.4, (v) => site.fmt(v / 10, 1));
      tl.fromTo(elos[3].g, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.35 }, 6.2);

      // 3. apply again: nothing to change, no wire is used
      tl.call(() => passo(2), null, 7.3);
      limpar(7.3);
      digitar(0, '$ af apply', COR.claro, 7.4, 0.45);
      mostrarLinha(1, 'no changes', COR.verde, 8.0);
      tl.fromTo(moldura, { stroke: COR.borda }, { stroke: '#46b77b', duration: 0.25, yoyo: true, repeat: 1 }, 8.0);
      tl.call(() => { nums[1].textContent = '<' + site.fmt(0, 1); }, null, 8.0);
      contar(tl, nums[1], 3, 8.0, 0.55, (v) => '<' + site.fmt(v / 10, 1));

      // 4. revoke, audit, verify
      tl.call(() => passo(3), null, 9.0);
      limpar(9.0);
      digitar(0, '$ af user disable alice', COR.claro, 9.1, 0.8);
      digitar(1, '$ af apply', COR.claro, 10.0, 0.4);
      tl.fromTo(elos[4].g, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.35 }, 9.95);
      const T4 = 10.5, D4 = 1.2;
      fios.forEach((f, i) => correr(i, '#ff6b78', T4 + i * 0.06, D4, false));
      hosts.forEach((h) => {
        const tt = quando(h, T4 + h.r * 0.06, D4, false);
        tl.to(h.viva, { x: 16, opacity: 0, duration: 0.4, ease: 'power2.in' }, tt);
        tl.to(h.feita, { opacity: 1, duration: 0.3 }, tt + 0.25);
      });
      mostrarLinha(2, '- alice', COR.verm, 11.45);
      tl.fromTo(elos[5].g, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.35 }, 11.6);
      // audit: read back, read-only
      digitar(3, '$ af audit server', COR.claro, 12.1, 0.7);
      const T5 = 12.9, D5 = 1.1;
      fios.forEach((f, i) => correr(i, '#93a5b7', T5 + i * 0.05, D5, true));
      tl.fromTo(sinalado.flag, { opacity: 0, scale: 0.7, transformOrigin: '50% 50%' }, { opacity: 1, scale: 1, duration: 0.45, ease: 'back.out(2.4)' }, 13.4);
      tl.call(() => sinalado.led.setAttribute('fill', '#ff6b78'), null, 13.45);
      mostrarLinha(4, '! sudoers: not managed', COR.verm, 13.6);
      // verify the chain
      digitar(5, '$ af history verify', COR.claro, 14.3, 0.8);
      elos.forEach((e, k) => {
        const tt = 15.2 + k * 0.16;
        tl.to(e.rc, { attr: { stroke: '#1f7a4d', fill: 'rgba(31, 122, 77, 0.12)' }, duration: 0.2 }, tt);
        tl.to(e.tx, { attr: { fill: '#16603b' }, duration: 0.2 }, tt);
        tl.fromTo(e.g, { scale: 1 }, { scale: 1.1, duration: 0.12, yoyo: true, repeat: 1, transformOrigin: '50% 50%' }, tt);
      });
      mostrarLinha(6, 'chain intact (last hash: 3f9c...)', COR.verde, 16.2);
      tl.to(okTxt, { opacity: 1, duration: 0.4 }, 16.2);
      // the study
      contar(tl, nums[2], F.study.constructs[0].median, 16.5, 0.6, (v) => site.fmt(v));
      metro.forEach((i, k) => { if (k < 6) tl.call(() => i.classList.add('on'), null, 16.5 + k * 0.09); });
      tl.fromTo(refs.tiles[2], { scale: 1 }, { scale: 1.03, duration: 0.25, yoyo: true, repeat: 1, ease: 'power2.inOut', transformOrigin: '30% 60%' }, 17.1);
      return tl;
    },
  };
  ligar(figura, site, cfg);
}
