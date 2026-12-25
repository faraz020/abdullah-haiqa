(() => {
  'use strict';

  const dialog = document.querySelector('#letter-dialog');
  const opener = document.querySelector('#open-letter');
  const motionButton = document.querySelector('#motion-button');
  const canvas = document.querySelector('#flowers');
  const song = document.querySelector('#song');
  const soundButton = document.querySelector('#sound-button');
  const audioStatus = document.querySelector('#audio-status');
  let audioStarted = false;
  soundButton.hidden = false;
  const letterSoundButton = soundButton.cloneNode(true);
  letterSoundButton.removeAttribute('id');
  letterSoundButton.classList.add('letter-sound');
  document.querySelector('.letter-paper').prepend(letterSoundButton);
  const soundButtons = [soundButton, letterSoundButton];
  song.volume = .55;
  function syncSound() {
    soundButtons.forEach(button => {
      button.setAttribute('aria-pressed', String(!song.paused));
      button.setAttribute('aria-label', song.paused ? 'Play music' : 'Pause music');
    });
  }
  function playSong() {
    if (!audioStarted) { song.currentTime = 20; audioStarted = true; }
    song.play().then(() => { audioStatus.textContent = ''; }).catch(() => {
      audioStatus.textContent = 'Music is paused. Use the sound button below the flowers to play it.';
      syncSound();
    });
  }
  song.addEventListener('play', syncSound);
  song.addEventListener('pause', syncSound);
  song.addEventListener('ended', () => { song.currentTime = 20; playSong(); });
  soundButtons.forEach(button => button.addEventListener('click', () => { if (song.paused) playSong(); else song.pause(); }));
  const ctx = canvas.getContext('2d');
  const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');
  let paused = motionPreference.matches;
  let frame = 0;
  let lastTime = 0;

  if (typeof dialog.showModal === 'function') {
    document.body.classList.add('js-ready');
    opener.addEventListener('click', (event) => {
      event.preventDefault();
      dialog.showModal();
      document.body.classList.add('letter-open');
      document.querySelector('#letter-heading').focus();
      if (!audioStarted) playSong();
    });
    document.querySelector('.close-letter').addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', (event) => {
      if (event.target !== dialog) return;
      const rect = dialog.getBoundingClientRect();
      if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
    });
    dialog.addEventListener('close', () => {
      document.body.classList.remove('letter-open');
      opener.focus({ preventScroll: true });
    });
  }

  if (!ctx) return;
  motionButton.hidden = false;

  // Fixed seed keeps the original illustration consistent on every visit.
  let seed = 2007;
  function random() {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  function surface() {
    const result = document.createElement('canvas');
    result.width = 1200;
    result.height = 1440;
    const context = result.getContext('2d');
    context.scale(2, 2);
    return [result, context];
  }
  const [background, bg] = surface();
  const [painting, art] = surface();
  const base = bg.createLinearGradient(0, 0, 600, 720);
  base.addColorStop(0, '#241b22');
  base.addColorStop(.55, '#291e25');
  base.addColorStop(1, '#181a19');
  bg.fillStyle = base;
  bg.fillRect(0, 0, 600, 720);
  const halo = bg.createRadialGradient(315, 320, 20, 315, 320, 360);
  halo.addColorStop(0, '#a1607020');
  halo.addColorStop(.65, '#6f495811');
  halo.addColorStop(1, '#21191e00');
  bg.fillStyle = halo;
  bg.fillRect(0, 0, 600, 720);
  for (let i = 0; i < 100; i++) {
    const x = random() * 600, y = random() * 650;
    bg.fillStyle = `rgba(233,206,188,${random() * .19})`;
    bg.beginPath();
    bg.arc(x, y, random() * .85 + .2, 0, Math.PI * 2);
    bg.fill();
  }

  function stem(x, y, bend) {
    for (let i = 0; i < 8; i++) {
      const offset = (i - 4) * .75;
      art.beginPath();
      art.moveTo(305 + offset, 704);
      art.bezierCurveTo(315 + bend + offset, 560, x + bend * .6 + offset, y + 105, x + offset, y);
      art.strokeStyle = `rgba(170,184,137,${i === 3 ? .58 : .12})`;
      art.lineWidth = i === 3 ? 1.2 : .55;
      art.stroke();
    }
  }

  function leaf(x, y, size, rotation, flip = 1) {
    art.save();
    art.translate(x, y);
    art.rotate(rotation);
    art.scale(flip, 1);
    const g = art.createLinearGradient(0, 0, size, -size * .4);
    g.addColorStop(0, '#89987310');
    g.addColorStop(.55, '#91a47d32');
    g.addColorStop(1, '#c2c39a12');
    art.fillStyle = g;
    art.strokeStyle = '#b9bd9270';
    art.lineWidth = .7;
    art.beginPath();
    art.moveTo(0, 0);
    art.bezierCurveTo(size * .18, -size * .39, size * .63, -size * .51, size, -size * .44);
    art.bezierCurveTo(size * .79, -size * .13, size * .4, size * .11, 0, 0);
    art.fill();
    art.stroke();
    art.beginPath();
    art.moveTo(0, 0);
    art.quadraticCurveTo(size * .5, -size * .11, size, -size * .44);
    art.stroke();
    art.strokeStyle = '#aebe8d35';
    art.lineWidth = .45;
    for (let n = 1; n < 10; n++) {
      const t = n / 11;
      art.beginPath();
      art.moveTo(size * t, -size * .44 * t * t);
      art.quadraticCurveTo(size * (t + .05), -size * (.18 + t * .15), size * (t + .03), -size * (.23 + Math.sin(t * Math.PI) * .2));
      art.stroke();
      art.beginPath();
      art.moveTo(size * t, -size * .44 * t * t);
      art.quadraticCurveTo(size * (t + .16), -size * .44 * t * t + size * .02, size * (t + .17), -size * .44 * t * t - size * .02);
      art.stroke();
    }
    art.restore();
  }
  stem(300, 220, -32);
  stem(166, 352, -42);
  stem(438, 322, 45);
  leaf(301, 612, 158, -.28);
  leaf(305, 650, 150, .22, -1);
  leaf(292, 530, 145, .24, -1);
  leaf(351, 491, 127, -.3);
  leaf(237, 458, 116, .34, -1);
  leaf(286, 440, 89, -.7);
  leaf(371, 420, 75, -.49);
  leaf(308, 583, 86, -.8);

  function petal(context, radius, width, angle, layer) {
    context.save();
    context.rotate(angle);
    const length = radius * (.88 + random() * .19);
    const wobble = (random() - .5) * width * .25;
    const g = context.createLinearGradient(0, 0, 0, -length);
    g.addColorStop(0, `rgba(109,45,66,${.35 + layer * .025})`);
    g.addColorStop(.48, 'rgba(193,116,140,.13)');
    g.addColorStop(1, `rgba(245,188,200,${.12 + layer * .015})`);
    context.fillStyle = g;
    context.strokeStyle = `rgba(250,184,203,${.38 + layer * .045})`;
    context.lineWidth = .75;
    context.beginPath();
    context.moveTo(-width * .09, -length * .05);
    context.bezierCurveTo(-width * .45, -length * .28, -width * .62, -length * .76, -width * .4, -length * .93);
    context.bezierCurveTo(-width * .31, -length * 1.06, -width * .12, -length * 1.01, wobble, -length);
    context.bezierCurveTo(width * .2, -length * 1.05, width * .43, -length * 1.08, width * .49, -length * .9);
    context.bezierCurveTo(width * .66, -length * .65, width * .36, -length * .21, width * .08, -length * .04);
    context.closePath();
    context.fill();
    context.stroke();
    // Fine translucent fibers give each petal the reference's light-thread feel.
    for (let i = 0; i < 16; i++) {
      const spread = (i / 15 - .5) * width * .83;
      context.beginPath();
      context.moveTo(spread * .1, -length * .06);
      context.bezierCurveTo(spread * .7, -length * .4, spread * 1.14, -length * .77, spread + wobble * .3, -length * (.94 + .035 * Math.sin(i)));
      context.strokeStyle = `rgba(255,201,216,${.04 + random() * .13})`;
      context.lineWidth = .38;
      context.stroke();
    }
    context.restore();
  }
  function peony(x, y, radius, tilt) {
    art.save();
    art.translate(x, y);
    art.rotate(tilt);
    art.scale(1, .79);
    const glow = art.createRadialGradient(0, 0, radius * .2, 0, 0, radius * 1.5);
    glow.addColorStop(0, '#d6809630');
    glow.addColorStop(1, '#d6809600');
    art.fillStyle = glow;
    art.fillRect(-radius * 1.5, -radius * 1.5, radius * 3, radius * 3);
    for (let ring = 0; ring < 5; ring++) {
      const r = radius * (1 - ring * .155);
      const count = ring === 4 ? 7 : 11 + ring;
      for (let i = 0; i < count; i++) {
        const a = i / count * Math.PI * 2 + ring * .37 + (random() - .5) * .14;
        petal(art, r, r * (.54 + random() * .17), a, ring);
      }
    }
    for (let i = 0; i < 33; i++) {
      const a = random() * Math.PI * 2;
      const r = Math.sqrt(random()) * radius * .16;
      art.beginPath();
      art.arc(Math.cos(a) * r, Math.sin(a) * r, .5 + random() * .8, 0, Math.PI * 2);
      art.fillStyle = `rgba(244,210,156,${.3 + random() * .55})`;
      art.fill();
    }
    art.restore();
  }
  peony(166, 352, 91, -.35);
  peony(438, 322, 83, .25);
  peony(300, 220, 117, -.09);

  function draw(time = 0) {
    const w = canvas.width, h = canvas.height;
    ctx.clearRect(0, 0, w, h);
    ctx.drawImage(background, 0, 0, w, h);
    ctx.save();
    ctx.translate(w * .5, h * .96);
    ctx.rotate(paused ? 0 : Math.sin(time / 4300) * .005);
    ctx.translate(-w * .5, -h * .96);
    ctx.drawImage(painting, 0, 0, w, h);
    ctx.restore();
  }
  function resize() {
    const bounds = canvas.getBoundingClientRect();
    const dpr = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round(bounds.width * dpr);
    canvas.height = Math.round(bounds.height * dpr);
    draw();
  }
  function animate(time) {
    if (paused || document.hidden) { frame = 0; return; }
    if (time - lastTime > 32) { draw(time); lastTime = time; }
    frame = requestAnimationFrame(animate);
  }
  function syncMotion() {
    motionButton.setAttribute('aria-pressed', String(paused));
    motionButton.setAttribute('aria-label', paused ? 'Play flower animation' : 'Pause flower animation');
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    draw();
    if (!paused && !document.hidden) frame = requestAnimationFrame(animate);
  }
  motionButton.addEventListener('click', () => { paused = !paused; syncMotion(); });
  motionPreference.addEventListener('change', event => { paused = event.matches; syncMotion(); });
  document.addEventListener('visibilitychange', syncMotion);
  new ResizeObserver(resize).observe(canvas);
  resize();
  syncMotion();
})();
