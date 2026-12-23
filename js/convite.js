/* Motor comum dos convites de exemplo: abertura, contagem, mapa, agenda,
   presença, presentes e pix. Nada aqui chama pessoas ou lugares reais. */
(function () {
  'use strict';
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // Convite de cliente: existe um dados.js com window.DADOS. Sem ele, é demonstração.
  const D = window.DADOS;
  const real = !!D;
  const F = Object.assign({}, window.FESTA, D);
  const zap = real ? String(D.whatsapp || '').replace(/\D/g, '') : '';

  // Próxima ocorrência de dia/mês com pelo menos 20 dias de folga: a contagem nunca "vence".
  const inicio = (() => {
    if (real) return new Date(D.data);
    const [mes, dia, hora, min] = F.quando;
    const limite = Date.now() + 20 * 864e5;
    let ano = new Date().getFullYear();
    let d = new Date(ano, mes - 1, dia, hora, min);
    while (d < limite) d = new Date(++ano, mes - 1, dia, hora, min);
    return d;
  })();
  const fim = new Date(+inicio + (F.duracao || 4) * 36e5);

  const fmt = (o) => inicio.toLocaleDateString('pt-BR', o);
  const textos = {
    longa: fmt({ weekday: 'long', day: 'numeric', month: 'long' }),
    curta: fmt({ day: 'numeric', month: 'long' }),
    numero: fmt({ day: '2-digit', month: '2-digit', year: 'numeric' }),
    dia: String(inicio.getDate()),
    mes: fmt({ month: 'long' }),
    semana: fmt({ weekday: 'long' }),
    ano: String(inicio.getFullYear()),
    hora: inicio.getHours() + 'h' + (inicio.getMinutes() ? String(inicio.getMinutes()).padStart(2, '0') : '')
  };
  $$('[data-data]').forEach((e) => { e.textContent = textos[e.dataset.data]; });

  /* ---------- contagem regressiva ---------- */
  const alvos = $$('[data-count]');
  function contar() {
    let s = Math.max(0, Math.floor((inicio - Date.now()) / 1000));
    const v = { d: Math.floor(s / 86400), h: Math.floor((s % 86400) / 3600), m: Math.floor((s % 3600) / 60), s: s % 60 };
    alvos.forEach((e) => {
      const k = e.dataset.count;
      const t = k === 'd' ? String(v.d) : String(v[k]).padStart(2, '0');
      if (e.textContent !== t) {
        e.textContent = t;
        if (!calmo && e.animate) e.animate([{ transform: 'translateY(-35%)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 260, easing: 'cubic-bezier(.23,1,.32,1)' });
      }
    });
    document.dispatchEvent(new CustomEvent('contagem', { detail: v }));
  }
  contar();
  setInterval(contar, 1000);

  /* ---------- janela de demonstração ---------- */
  const janela = document.createElement('dialog');
  janela.className = 'demo';
  janela.setAttribute('aria-labelledby', 'demo-t');
  janela.innerHTML = '<div class="demo-in"><p class="demo-selo">Demonstração</p><h2 id="demo-t"></h2><p class="demo-txt"></p><p class="demo-msg"></p><button type="button" class="demo-ok">Entendi</button></div>';
  document.body.append(janela);
  $('.demo-ok', janela).onclick = () => janela.close();
  janela.addEventListener('click', (e) => { if (e.target === janela) janela.close(); });
  function demo(titulo, texto, msg) {
    $('h2', janela).textContent = titulo;
    $('.demo-txt', janela).textContent = texto;
    const m = $('.demo-msg', janela);
    m.textContent = msg || '';
    m.hidden = !msg;
    janela.showModal();
  }

  /* ---------- mapa ---------- */
  $$('[data-mapa]').forEach((b) => {
    b.addEventListener('click', () => {
      const app = b.dataset.mapa === 'waze' ? 'Waze' : 'Google Maps';
      if (real) {
        const q = encodeURIComponent(F.local + ', ' + F.endereco);
        window.open(app === 'Waze' ? 'https://waze.com/ul?navigate=yes&q=' + q : 'https://www.google.com/maps/search/?api=1&query=' + q, '_blank', 'noopener');
        return;
      }
      demo('Rota pelo ' + app, 'No convite de verdade, este botão abre o ' + app + ' com a rota até o local da festa. Aqui o endereço é inventado, por isso nada é aberto.', F.local + ', ' + F.endereco);
    });
  });

  /* ---------- agenda (.ics com dados fictícios) ---------- */
  const carimbo = (d) => d.toISOString().replace(/[-:]|\.\d{3}/g, '');
  const esc = (t) => String(t).replace(/([,;\\])/g, '\\$1').replace(/\n/g, '\\n');
  $$('[data-agenda]').forEach((b) => {
    b.addEventListener('click', () => {
      const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Convite de exemplo//PT-BR', 'BEGIN:VEVENT',
        'UID:' + F.slug + '-' + inicio.getTime() + '@exemplo.invalid', 'DTSTAMP:' + carimbo(new Date()),
        'DTSTART:' + carimbo(inicio), 'DTEND:' + carimbo(fim),
        'SUMMARY:' + esc((real ? '' : '(Exemplo) ') + F.titulo), 'LOCATION:' + esc(F.local + ', ' + F.endereco),
        'DESCRIPTION:' + esc(real ? F.titulo : 'Convite de demonstração, com dados fictícios.'),
        'BEGIN:VALARM', 'TRIGGER:-P1D', 'ACTION:DISPLAY', 'DESCRIPTION:Amanhã tem festa', 'END:VALARM',
        'END:VEVENT', 'END:VCALENDAR', ''].join('\r\n');
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar;charset=utf-8' }));
      a.download = F.slug + '.ics';
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 2000);
      avisar('Abra o arquivo para salvar. Se nada acontecer, abra o convite no Chrome ou Safari.');
    });
  });

  /* ---------- aviso curto ---------- */
  const aviso = document.createElement('p');
  aviso.className = 'aviso';
  aviso.setAttribute('role', 'status');
  document.body.append(aviso);
  let t;
  function avisar(msg) {
    aviso.textContent = msg;
    aviso.classList.add('on');
    clearTimeout(t);
    t = setTimeout(() => aviso.classList.remove('on'), 3200);
  }

  /* ---------- contadores ---------- */
  $$('[data-step]').forEach((g) => {
    const out = $('output', g);
    const min = +g.dataset.min || 0;
    const botoes = $$('button[data-d]', g);
    const pintar = () => { botoes[0].disabled = +out.textContent <= min; };
    botoes.forEach((b) => b.addEventListener('click', () => {
      out.textContent = Math.min(12, Math.max(min, +out.textContent + +b.dataset.d));
      pintar();
    }));
    pintar();
  });

  /* ---------- confirmação ---------- */
  const form = $('form[data-rsvp]');
  if (form) {
    const erro = $('.erro', form);
    let pendente = false;
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (pendente) return;
      const nome = form.elements.nome.value.trim();
      if (!nome) { erro.textContent = 'Escreva seu nome para confirmar.'; form.elements.nome.focus(); return; }
      erro.textContent = '';
      const vai = form.elements.vai.value === 'sim';
      let msg = 'Oi! Aqui é ' + nome + '. ';
      if (vai) {
        const qtd = $$('[data-step] output', form).map((o) => o.textContent + ' ' + (o.dataset.campo));
        msg += 'Confirmo presença em "' + F.titulo + '" (' + textos.curta + '): ' + qtd.join(' e ') + '.';
      } else {
        msg += 'Infelizmente não vou poder ir em "' + F.titulo + '".';
      }
      const extra = form.elements.recado && form.elements.recado.value.trim();
      if (extra && (vai || form.elements.recado.type !== 'hidden')) msg += '\nRecado: ' + extra;
      form.dispatchEvent(new CustomEvent('confirmado', { detail: { vai } }));
      pendente = true;
      setTimeout(() => { pendente = false;
        if (real) {
          if (zap) location.href = 'https://wa.me/' + zap + '?text=' + encodeURIComponent(msg);
          else demo('WhatsApp não configurado', 'Preencha o número no arquivo dados.js.', msg);
          return;
        }
        demo('Mensagem pronta', 'No convite de verdade, o WhatsApp do anfitrião abre com este texto:', msg); }, vai && !calmo ? 900 : 0);
    });
    const quem = $('.quantos', form);
    $$('input[name="vai"]', form).forEach((r) => r.addEventListener('change', () => { if (quem) quem.hidden = form.elements.vai.value !== 'sim'; }));
  }

  /* ---------- pix ---------- */
  const chave = real ? String(D.pix || '') : 'CHAVE-PIX-FICTICIA-DE-EXEMPLO';
  if (real) $('.demo-selo', janela).hidden = true;
  $$('[data-pix]').forEach((b) => {
    b.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(chave);
        avisar(real ? 'Chave pix copiada.' : 'Chave de exemplo copiada. Ela não recebe dinheiro.');
      } catch (_) {
        demo('Copiar chave pix', real ? 'Toque e segure na chave para copiar.' : 'No convite de verdade, a chave é copiada com um toque. Esta é fictícia.', chave);
      }
    });
  });

  /* ---------- barra do portfólio ---------- */
  const barra = document.createElement('nav');
  barra.className = 'barra';
  barra.setAttribute('aria-label', 'Portfólio');
  barra.innerHTML = '<a href="../index.html#modelos">Voltar</a><span>Exemplo fictício</span><a class="quero" href="../index.html?tipo=' + encodeURIComponent(F.tipo) + '#orcamento">Quero um assim</a>';
  if (!real) document.body.append(barra);

  /* ---------- abertura ---------- */
  const capa = $('#abertura');
  const resto = $('#convite');
  resto.inert = true;
  document.documentElement.classList.add('lacrado');
  let aberto = false;
  function abrir(instantaneo) {
    if (aberto) return;
    aberto = true;
    const ms = instantaneo || calmo ? 0 : +capa.dataset.ms || 1600;
    capa.classList.add('abrindo');
    setTimeout(() => {
      document.documentElement.classList.remove('lacrado');
      document.documentElement.classList.add('aberto');
      resto.inert = false;
      capa.classList.add('foi');
      const h = $('h1', resto);
      if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); }
      setTimeout(() => { capa.hidden = true; }, ms ? 600 : 0);
    }, ms);
  }
  $$('[data-abrir]').forEach((b) => b.addEventListener('click', () => abrir(false)));
  if (/[?&]aberto\b/.test(location.search)) abrir(true);

  /* ---------- revelar desenhos ao rolar (o conteúdo já vem visível) ---------- */
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('visto'); io.unobserve(e.target); } }), { threshold: 0.3 });
    $$('[data-ver]').forEach((e) => io.observe(e));
  }

  window.Convite = { abrir, avisar, demo, calmo, inicio };
})();
