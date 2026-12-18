// Result 1. The usability study as a rated checklist. Nine tasks in the order the five administrators performed them:
// one row each, a pill of five check marks (P1 to P5, all five finished every task), and two 7-segment bars, the median
// confidence and the median ease, with a small triangle at the mean. The two weakest bars, the ease of restricted sudo
// and the confidence in the audit, take the ember colour and a note from the paper. Below, the four questionnaire
// constructs on a 1 to 7 axis: a band for the interquartile range, a tick at the median, a dot at the mean and the
// top-box share. Numbers are the paper's (Usability Evaluation, the per-task table and the construct table).
import { ligar, esc, contar } from './cap-base.js';

const DIC = {
  en: {
    titA: 'Nine tasks, in the order performed', done: 'completed by', conf: 'Confidence', ease: 'Ease', medMean: 'median (mean)',
    tarefas: { user: 'Register user and SSH key', servers: 'Register servers', groups: 'Organize groups', grant: 'Grant access', apply: 'Apply changes', sudo: 'Configure restricted sudo', revoke: 'Revoke access', audit: 'Run audit', history: 'Inspect history' },
    notas: { sudo: 'Participants struggled to discover the sudo profile.', audit: 'One participant did not find the audit command at first, and another was unsure the flagged entry was outside the tool.' },
    titB: 'Four constructs, pooled over the responses', escala: '1 to 7 scale', band: 'interquartile range', tick: 'median', dot: 'mean', top: 'rated 6 or 7',
    cons: { use: 'Perceived usefulness', ease: 'Perceived ease of use', int: 'Intention to use', sec: 'Security and confidence' },
    replay: 'Play again',
    legenda: 'Filled segments are the median on the 1 to 7 scale and the triangle marks the mean. The two ember bars are the lowest medians. All five participants completed every task.',
    dicaLinha: (r) => `<b>${r.nome}.</b> <i>Confidence median ${r.c} (mean ${r.cm}), ease median ${r.e} (mean ${r.em}).${r.nota ? ' ' + r.nota : ''}</i>`,
    dicaCons: (r) => `<b>${r.nome}.</b> <i>Median ${r.med}, interquartile range ${r.lo} to ${r.hi}, ${r.top}% rated 6 or 7, mean ${r.mean} (SD ${r.sd}).</i>`,
    alt: 'A checklist of the nine tasks, in the order performed. All five administrators completed every task. Confidence has a median of 7 in seven tasks, 6 for applying changes and 5 for running the audit. Ease has a median of 6 in seven tasks, 7 for organizing groups and 5 for configuring restricted sudo. Below, usefulness, ease of use, intention to use, and security and confidence each have a median of 6 on the 7-point scale, with top-box shares of 60%, 70%, 73% and 65%.',
  },
  pt: {
    titA: 'Nove tarefas, na ordem em que foram feitas', done: 'concluída por', conf: 'Confiança', ease: 'Facilidade', medMean: 'mediana (média)',
    tarefas: { user: 'Cadastrar usuário e chave SSH', servers: 'Cadastrar servidores', groups: 'Organizar grupos', grant: 'Conceder acesso', apply: 'Aplicar mudanças', sudo: 'Configurar sudo restrito', revoke: 'Revogar acesso', audit: 'Executar a auditoria', history: 'Inspecionar o histórico' },
    notas: { sudo: 'Os participantes tiveram dificuldade em descobrir o perfil de sudo.', audit: 'Um participante não achou o comando de auditoria no início, e outro não tinha certeza de que a entrada apontada estava fora da ferramenta.' },
    titB: 'Quatro construtos, agregados sobre as respostas', escala: 'escala de 1 a 7', band: 'intervalo interquartil', tick: 'mediana', dot: 'média', top: 'notas 6 ou 7',
    cons: { use: 'Utilidade percebida', ease: 'Facilidade de uso percebida', int: 'Intenção de uso', sec: 'Segurança e confiança' },
    replay: 'Ver de novo',
    legenda: 'Os segmentos preenchidos são a mediana na escala de 1 a 7 e o triângulo marca a média. As duas barras em brasa são as menores medianas. Os cinco participantes concluíram todas as tarefas.',
    dicaLinha: (r) => `<b>${r.nome}.</b> <i>Confiança, mediana ${r.c} (média ${r.cm}); facilidade, mediana ${r.e} (média ${r.em}).${r.nota ? ' ' + r.nota : ''}</i>`,
    dicaCons: (r) => `<b>${r.nome}.</b> <i>Mediana ${r.med}, intervalo interquartil de ${r.lo} a ${r.hi}, ${r.top}% com nota 6 ou 7, média ${r.mean} (DP ${r.sd}).</i>`,
    alt: 'Uma lista das nove tarefas, na ordem em que foram feitas. Os cinco administradores concluíram todas as tarefas. A confiança tem mediana 7 em sete tarefas, 6 ao aplicar mudanças e 5 ao executar a auditoria. A facilidade tem mediana 6 em sete tarefas, 7 ao organizar grupos e 5 ao configurar o sudo restrito. Abaixo, utilidade, facilidade de uso, intenção de uso e segurança e confiança têm cada uma mediana 6 na escala de 7 pontos, com 60%, 70%, 73% e 65% de notas 6 ou 7.',
  },
  es: {
    titA: 'Nueve tareas, en el orden en que se hicieron', done: 'completada por', conf: 'Confianza', ease: 'Facilidad', medMean: 'mediana (media)',
    tarefas: { user: 'Registrar usuario y clave SSH', servers: 'Registrar servidores', groups: 'Organizar grupos', grant: 'Conceder acceso', apply: 'Aplicar cambios', sudo: 'Configurar sudo restringido', revoke: 'Revocar acceso', audit: 'Ejecutar la auditoría', history: 'Inspeccionar el historial' },
    notas: { sudo: 'Los participantes tuvieron dificultad para descubrir el perfil de sudo.', audit: 'Un participante no encontró el comando de auditoría al principio, y otro no estaba seguro de que la entrada señalada estuviera fuera de la herramienta.' },
    titB: 'Cuatro constructos, agregados sobre las respuestas', escala: 'escala de 1 a 7', band: 'rango intercuartil', tick: 'mediana', dot: 'media', top: 'notas 6 o 7',
    cons: { use: 'Utilidad percibida', ease: 'Facilidad de uso percibida', int: 'Intención de uso', sec: 'Seguridad y confianza' },
    replay: 'Ver otra vez',
    legenda: 'Los segmentos llenos son la mediana en la escala de 1 a 7 y el triángulo marca la media. Las dos barras en brasa son las medianas más bajas. Los cinco participantes completaron todas las tareas.',
    dicaLinha: (r) => `<b>${r.nome}.</b> <i>Confianza, mediana ${r.c} (media ${r.cm}); facilidad, mediana ${r.e} (media ${r.em}).${r.nota ? ' ' + r.nota : ''}</i>`,
    dicaCons: (r) => `<b>${r.nome}.</b> <i>Mediana ${r.med}, rango intercuartil de ${r.lo} a ${r.hi}, ${r.top}% con nota 6 o 7, media ${r.mean} (DE ${r.sd}).</i>`,
    alt: 'Una lista de las nueve tareas, en el orden en que se hicieron. Los cinco administradores completaron todas las tareas. La confianza tiene una mediana de 7 en siete tareas, 6 al aplicar cambios y 5 al ejecutar la auditoría. La facilidad tiene una mediana de 6 en siete tareas, 7 al organizar grupos y 5 al configurar el sudo restringido. Abajo, utilidad, facilidad de uso, intención de uso y seguridad y confianza tienen cada una una mediana de 6 en la escala de 7 puntos, con 60%, 70%, 73% y 65% de notas 6 o 7.',
  },
};

const ICONES = { user: 'user-plus', servers: 'server', groups: 'users', grant: 'key-round', apply: 'send', sudo: 'terminal', revoke: 'user-minus', audit: 'scan-search', history: 'scroll-text' };
const TRIANGULO = '<svg viewBox="0 0 10 7" width="10" height="7" aria-hidden="true" focusable="false"><path d="M0 0h10L5 7z" fill="currentColor"/></svg>';

export function iniciar(figura, site) {
  const S = site.fatos.study;
  const cfg = {
    nome: 'r1', css: ['cap-r1'], dic: DIC, classe: 'cc-placa',
    bucket: (W) => (W >= 640 ? 'largo' : 'estreito'),
    texto: ({ t }) => ({ alt: t.alt, legenda: t.legenda }),

    montar({ vista, t }) {
      const segs = (n) => Array.from({ length: 7 }, (_, k) => `<i><u${k < n ? ' class="on"' : ''}></u></i>`).join('');
      const barra = (cls, rot, med, mean) => `<span class="r1-c ${cls}" data-l="${esc(rot)}"><span class="r1-barra"><span class="r1-seg">${segs(med)}</span><span class="r1-marca" style="left:${(100 * (mean - 0.5) / 7).toFixed(2)}%">${TRIANGULO}</span></span><b class="r1-v cc-num">${site.fmt(med)}</b><em class="r1-m cc-num">(${site.fmt(mean, 1)})</em></span>`;
      const dif = (id) => (id === 'sudo' ? 'ease' : id === 'audit' ? 'conf' : '');
      const linhas = S.rows.map((r, i) => `
        <div class="r1-lin${dif(r.id) ? ' r1-dif r1-dif-' + dif(r.id) : ''}" data-i="${i}" tabindex="0">
          <span class="r1-ic">${site.icone(ICONES[r.id], 17)}</span>
          <span class="r1-nome">${esc(t.tarefas[r.id])}</span>
          <span class="r1-ok">${('<i>' + site.icone('check', 10) + '</i>').repeat(5)}</span>
          <span class="r1-barras">${barra('r1-conf', t.conf, r.conf[0], r.conf[1])}${barra('r1-ease', t.ease, r.ease[0], r.ease[1])}</span>
          ${t.notas[r.id] ? `<span class="r1-nota">${esc(t.notas[r.id])}</span>` : ''}
        </div>`).join('');
      const eixo = [1, 2, 3, 4, 5, 6, 7].map((v) => `<span style="left:${(100 * (v - 1) / 6).toFixed(2)}%">${site.fmt(v)}</span>`).join('');
      const cons = S.constructs.map((c, j) => {
        const lo = 100 * (c.iqr[0] - 1) / 6, hi = 100 * (c.iqr[1] - 1) / 6, md = 100 * (c.median - 1) / 6, mn = 100 * (c.mean - 1) / 6;
        return `
        <div class="r1-con" data-j="${j}" tabindex="0">
          <span class="r1-con-nome">${esc(t.cons[c.id])}</span>
          <span class="r1-trilho"><span class="r1-banda" style="left:${lo.toFixed(2)}%;width:${(hi - lo).toFixed(2)}%"></span><span class="r1-med" style="left:${md.toFixed(2)}%"></span><span class="r1-media" style="left:${mn.toFixed(2)}%"></span></span>
          <span class="r1-top"><b class="r1-top-n cc-num" data-v="${c.top}">${site.fmt(c.top)}%</b><span>${esc(t.top)}</span></span>
        </div>`;
      }).join('');
      vista.innerHTML = `
        <div class="r1-bloco r1-a">
          <h4 class="r1-tit">${esc(t.titA)}</h4>
          <div class="r1-cab">
            <span class="r1-cab-ok"><span class="r1-cab-t">${esc(t.done)}</span><span class="r1-cab-p"><i>P1</i><i>P2</i><i>P3</i><i>P4</i><i>P5</i></span></span>
            <span class="r1-cab-c"><b>${esc(t.conf)}</b> <span>${esc(t.medMean)}</span></span>
            <span class="r1-cab-c"><b>${esc(t.ease)}</b> <span>${esc(t.medMean)}</span></span>
          </div>
          <div class="r1-linhas">${linhas}</div>
        </div>
        <div class="r1-bloco r1-b">
          <h4 class="r1-tit">${esc(t.titB)} <span class="r1-tit-s">${esc(t.escala)}</span></h4>
          <div class="r1-eixo-l"><span class="r1-eixo">${eixo}</span></div>
          <div class="r1-cons">${cons}</div>
          <ul class="r1-leg"><li><i class="r1-leg-b"></i>${esc(t.band)}</li><li><i class="r1-leg-m"></i>${esc(t.tick)}</li><li><i class="r1-leg-d"></i>${esc(t.dot)}</li></ul>
        </div>
        <div class="cc-dica" role="tooltip" hidden></div>`;
      const refs = {
        linhas: [...vista.querySelectorAll('.r1-lin')],
        cons: [...vista.querySelectorAll('.r1-con')],
        blocos: [...vista.querySelectorAll('.r1-bloco')],
        eixo: vista.querySelector('.r1-eixo-l'),
        leg: vista.querySelector('.r1-leg'),
      };
      // tips
      const dica = vista.querySelector('.cc-dica');
      const abrir = (alvo, html) => {
        dica.innerHTML = html; dica.hidden = false;
        const q = vista.getBoundingClientRect(), a = alvo.getBoundingClientRect();
        dica.style.left = Math.min(Math.max(a.left - q.left + a.width * 0.5, 150), q.width - 150).toFixed(0) + 'px';
        dica.style.top = (a.top - q.top).toFixed(0) + 'px';
        dica.style.transform = 'translate(-50%, calc(-100% - 6px))';
      };
      refs.linhas.forEach((l, i) => {
        const r = S.rows[i];
        const mostrar = () => abrir(l, t.dicaLinha({ nome: t.tarefas[r.id], c: site.fmt(r.conf[0]), cm: site.fmt(r.conf[1], 1), e: site.fmt(r.ease[0]), em: site.fmt(r.ease[1], 1), nota: t.notas[r.id] || '' }));
        l.addEventListener('pointerenter', mostrar); l.addEventListener('focus', mostrar);
        l.addEventListener('pointerleave', () => { dica.hidden = true; }); l.addEventListener('blur', () => { dica.hidden = true; });
      });
      refs.cons.forEach((e, j) => {
        const c = S.constructs[j];
        const mostrar = () => abrir(e, t.dicaCons({ nome: t.cons[c.id], med: site.fmt(c.median), lo: site.fmt(c.iqr[0], 1), hi: site.fmt(c.iqr[1], 1), top: site.fmt(c.top), mean: site.fmt(c.mean, 2), sd: site.fmt(c.sd, 2) }));
        e.addEventListener('pointerenter', mostrar); e.addEventListener('focus', mostrar);
        e.addEventListener('pointerleave', () => { dica.hidden = true; }); e.addEventListener('blur', () => { dica.hidden = true; });
      });
      return refs;
    },

    final() {},

    animar({ gsap, refs }) {
      const tl = gsap.timeline({ paused: true });
      const { linhas, cons, blocos, eixo, leg } = refs;
      gsap.set(blocos[0].querySelector('.r1-tit'), { opacity: 0 });
      gsap.set(blocos[0].querySelector('.r1-cab'), { opacity: 0 });
      tl.to(blocos[0].querySelector('.r1-tit'), { opacity: 1, duration: 0.4 }, 0);
      tl.to(blocos[0].querySelector('.r1-cab'), { opacity: 1, duration: 0.4 }, 0.1);
      linhas.forEach((l, i) => {
        const t0 = 0.4 + i * 0.42;
        const dots = l.querySelectorAll('.r1-ok i');
        const fills = l.querySelectorAll('.r1-seg u.on');
        const marcas = l.querySelectorAll('.r1-marca');
        const vals = l.querySelectorAll('.r1-v, .r1-m');
        const nota = l.querySelector('.r1-nota');
        gsap.set(l, { opacity: 0, y: 6 });
        gsap.set(dots, { scale: 0, transformOrigin: '50% 50%' });
        gsap.set(fills, { scaleY: 0, transformOrigin: '50% 100%' });
        gsap.set([marcas, vals], { opacity: 0 });
        if (nota) gsap.set(nota, { opacity: 0 });
        tl.to(l, { opacity: 1, y: 0, duration: 0.25, ease: 'power2.out' }, t0);
        tl.to(dots, { scale: 1, duration: 0.18, ease: 'back.out(2.4)', stagger: 0.045 }, t0 + 0.1);
        tl.to(fills, { scaleY: 1, duration: 0.2, ease: 'power2.out', stagger: 0.025 }, t0 + 0.3);
        tl.to([marcas, vals], { opacity: 1, duration: 0.25 }, t0 + 0.45);
        if (nota) tl.to(nota, { opacity: 1, duration: 0.4 }, t0 + 0.7);
      });
      // the constructs
      const tB = 0.4 + linhas.length * 0.42 + 0.7;
      gsap.set(blocos[1], { opacity: 0 });
      gsap.set(blocos[1].querySelectorAll('.r1-tit, .r1-eixo-l, .r1-leg'), { opacity: 0 });
      tl.to(blocos[1], { opacity: 1, duration: 0.01 }, tB);
      tl.to(blocos[1].querySelectorAll('.r1-tit, .r1-eixo-l'), { opacity: 1, duration: 0.4 }, tB);
      cons.forEach((c, j) => {
        const banda = c.querySelector('.r1-banda'), med = c.querySelector('.r1-med'), media = c.querySelector('.r1-media');
        const n = c.querySelector('.r1-top-n');
        const k = S.constructs[j];
        const lo = 100 * (k.iqr[0] - 1) / 6, hi = 100 * (k.iqr[1] - 1) / 6, md = 100 * (k.median - 1) / 6;
        const t0 = tB + 0.3 + j * 0.28;
        gsap.set(c, { opacity: 0 });
        gsap.set(med, { opacity: 0, y: -14 });
        gsap.set(media, { opacity: 0, scale: 0, transformOrigin: '50% 50%' });
        gsap.set(n, { opacity: 0 });
        tl.to(c, { opacity: 1, duration: 0.2 }, t0);
        tl.fromTo(banda, { left: md + '%', width: '0%' }, { left: lo + '%', width: (hi - lo) + '%', duration: 0.8, ease: 'power2.out' }, t0);
        tl.to(med, { opacity: 1, y: 0, duration: 0.3, ease: 'bounce.out' }, t0 + 0.1);
        tl.to(media, { opacity: 1, scale: 1, duration: 0.3, ease: 'back.out(2.6)' }, t0 + 0.7);
        tl.to(n, { opacity: 1, duration: 0.2 }, t0 + 0.3);
        contar(tl, n, k.top, t0 + 0.3, 0.8, (v) => site.fmt(v) + '%');
      });
      tl.to(leg, { opacity: 1, duration: 0.4 }, tB + 0.3 + cons.length * 0.28 + 0.8);
      return tl;
    },
  };
  ligar(figura, site, cfg);
}
