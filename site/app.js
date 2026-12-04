(() => {
  'use strict';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* nav sólida ao rolar */
  const nav = document.getElementById('nav');
  const onScroll = () => nav.classList.toggle('is-solid', scrollY > 40);
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* ---------- prévia das faixas + disco ---------- */
  const audio = document.getElementById('previa');
  const disc = document.getElementById('disc');
  const deck = document.querySelector('.deck');
  const status = document.getElementById('trackStatus');
  const tracks = [...document.querySelectorAll('.track')];
  let current = null, rot = 0, speed = 0, last = performance.now();

  const stop = () => {
    audio.pause();
    tracks.forEach(t => { t.classList.remove('is-playing'); t.setAttribute('aria-pressed', 'false'); t.querySelector('.track__bar i').style.width = '0'; });
    deck.classList.remove('is-playing');
    if (current) status.textContent = 'Prévia pausada. Toque numa faixa para ouvir de novo.';
    current = null;
  };

  tracks.forEach(btn => {
    btn.setAttribute('aria-pressed', 'false');
    btn.addEventListener('click', async () => {
      if (current === btn) { stop(); return; }
      stop();
      current = btn;
      const start = parseFloat(btn.dataset.start);
      btn.classList.add('is-playing'); btn.setAttribute('aria-pressed', 'true');
      deck.classList.add('is-playing');
      status.textContent = 'Tocando a prévia de ' + btn.querySelector('.track__t').textContent + '. Toque de novo para pausar.';
      try {
        if (audio.preload === 'none') { audio.preload = 'auto'; audio.load(); }
        audio.currentTime = start;
        await audio.play();
      } catch (e) {
        status.textContent = 'Não foi possível tocar a prévia agora. Tente de novo.';
        stop();
      }
    });
  });

  audio.addEventListener('loadedmetadata', () => {
    if (current) audio.currentTime = parseFloat(current.dataset.start);
  });
  audio.addEventListener('timeupdate', () => {
    if (!current) return;
    const s = parseFloat(current.dataset.start), e = parseFloat(current.dataset.end);
    const p = Math.min(1, Math.max(0, (audio.currentTime - s) / (e - s)));
    current.querySelector('.track__bar i').style.width = (p * 100) + '%';
    if (audio.currentTime >= e - 0.05) {
      const i = tracks.indexOf(current);
      if (i < tracks.length - 1) tracks[i + 1].click(); else stop();
    }
  });
  audio.addEventListener('ended', stop);

  /* giro do disco: acelera e desacelera suave (seno), mais rápido tocando */
  const loop = (now) => {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    const target = current && !audio.paused ? 200 : (reduce ? 0 : 14); // graus/s
    speed += (target - speed) * Math.min(1, dt * 2.2);
    rot = (rot + speed * dt) % 360;
    disc.style.setProperty('--rot', rot.toFixed(2) + 'deg');
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);

  /* ---------- YouTube: carrega o player só no clique ---------- */
  document.querySelectorAll('.yt').forEach(box => {
    box.querySelector('.yt__play').addEventListener('click', () => {
      stop();
      const f = document.createElement('iframe');
      f.src = 'https://www.youtube-nocookie.com/embed/' + box.dataset.id + '?autoplay=1&rel=0';
      f.title = 'Clipe Obstáculo, de Mestre Jota';
      f.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture';
      f.allowFullscreen = true;
      box.replaceChildren(f);
    });
  });

  /* bastidores: pausa a prévia se o vídeo começar */
  const bts = document.getElementById('btsVideo');
  bts && bts.addEventListener('play', stop);

  /* ---------- WhatsApp (número montado só no clique) ---------- */
  const w = document.getElementById('whats');
  const n = ['55', '73', '9123', '5806'];
  const msg = 'Olá! Vim pelo site do Mestre Jota e quero falar sobre um show. Data: , cidade: , tipo de evento: ';
  w.addEventListener('click', ev => {
    ev.preventDefault();
    open('https://wa.me/' + n.join('') + '?text=' + encodeURIComponent(msg), '_blank', 'noopener');
  });
})();
