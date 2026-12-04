(() => {
  'use strict';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- vídeo de fundo ---------- */
  const fundo = document.getElementById('fundo');
  const pausa = document.getElementById('pausaFundo');
  const setPaused = (p) => {
    p ? fundo.pause() : fundo.play().catch(() => {});
    pausa.textContent = p ? 'Continuar vídeo' : 'Pausar vídeo';
    pausa.setAttribute('aria-pressed', String(p));
  };
  if (reduce) setPaused(true);
  pausa.addEventListener('click', () => setPaused(!fundo.paused));
  // economiza bateria: pausa quando o topo sai da tela
  new IntersectionObserver(([e]) => {
    if (pausa.getAttribute('aria-pressed') === 'true') return;
    e.isIntersecting ? fundo.play().catch(() => {}) : fundo.pause();
  }).observe(fundo);

  /* ---------- índice lateral: marca a seção visível ---------- */
  const links = [...document.querySelectorAll('.index a')];
  const map = new Map(links.map(a => [a.getAttribute('href').slice(1), a]));
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        links.forEach(a => a.classList.remove('is-active'));
        const a = map.get(e.target.id); a && a.classList.add('is-active');
      }
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  map.forEach((_, id) => { const s = document.getElementById(id); s && io.observe(s); });

  /* ---------- prévia das faixas ---------- */
  const audio = document.getElementById('previa');
  const album = document.querySelector('.album');
  const status = document.getElementById('trackStatus');
  const tracks = [...document.querySelectorAll('.track')];
  let current = null;

  const stop = (msg) => {
    audio.pause();
    tracks.forEach(t => { t.classList.remove('is-playing'); t.setAttribute('aria-pressed', 'false'); t.querySelector('.track__bar i').style.width = '0'; });
    album.classList.remove('is-playing');
    if (current) status.textContent = msg || 'Prévia pausada. Escolha uma faixa para ouvir de novo.';
    current = null;
  };

  tracks.forEach(btn => {
    btn.setAttribute('aria-pressed', 'false');
    btn.addEventListener('click', async () => {
      if (current === btn) { stop(); return; }
      stop();
      current = btn;
      btn.classList.add('is-playing'); btn.setAttribute('aria-pressed', 'true');
      album.classList.add('is-playing');
      status.textContent = 'Tocando a prévia de ' + btn.querySelector('.track__name').textContent + '. Toque de novo para pausar.';
      try {
        if (audio.preload === 'none') { audio.preload = 'auto'; audio.load(); }
        audio.currentTime = parseFloat(btn.dataset.start);
        await audio.play();
      } catch (e) {
        stop('Não foi possível tocar a prévia agora. Tente de novo.');
      }
    });
  });
  audio.addEventListener('loadedmetadata', () => { if (current) audio.currentTime = parseFloat(current.dataset.start); });
  audio.addEventListener('timeupdate', () => {
    if (!current) return;
    const s = parseFloat(current.dataset.start), e = parseFloat(current.dataset.end);
    current.querySelector('.track__bar i').style.width = (Math.min(1, Math.max(0, (audio.currentTime - s) / (e - s))) * 100) + '%';
    if (audio.currentTime >= e - 0.05) {
      const i = tracks.indexOf(current);
      i < tracks.length - 1 ? tracks[i + 1].click() : stop('Fim da prévia. Ouça o álbum completo no Spotify.');
    }
  });

  /* bastidores e prévia não tocam juntos */
  const bts = document.getElementById('btsVideo');
  bts.addEventListener('play', () => stop());
  audio.addEventListener('play', () => bts.pause());

  /* ---------- WhatsApp (número montado só no clique) ---------- */
  const n = ['55', '73', '9123', '5806'];
  const msg = 'Olá! Vim pelo site do Mestre Jota e quero falar sobre um show. Data: , cidade: , tipo de evento: ';
  document.getElementById('whats').addEventListener('click', ev => {
    ev.preventDefault();
    open('https://wa.me/' + n.join('') + '?text=' + encodeURIComponent(msg), '_blank', 'noopener');
  });
})();
