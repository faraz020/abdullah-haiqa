(() => {
  'use strict';
  const dialog = document.querySelector('#letter-dialog');
  const song = document.querySelector('#song');
  const soundButton = document.querySelector('#sound-button');
  const status = document.querySelector('#audio-status');
  const openers = document.querySelectorAll('[data-open-letter]');
  let lastOpener = openers[0];
  let started = false;
  soundButton.hidden = false;
  const letterSound = soundButton.cloneNode(true);
  letterSound.removeAttribute('id');
  letterSound.classList.add('letter-sound');
  document.querySelector('.letter-paper').prepend(letterSound);
  const soundButtons = [soundButton, letterSound];
  song.volume = .55;
  function syncSound() {
    soundButtons.forEach(button => {
      button.setAttribute('aria-pressed', String(!song.paused));
      button.setAttribute('aria-label', song.paused ? 'Play music' : 'Pause music');
    });
  }
  function playSong() {
    if (!started) { song.currentTime = 20; started = true; }
    song.play().then(() => { status.textContent = ''; }).catch(() => {
      status.textContent = 'Music is paused. Use the sound button to play it.';
      syncSound();
    });
  }
  song.addEventListener('play', syncSound);
  song.addEventListener('pause', syncSound);
  song.addEventListener('ended', () => { song.currentTime = 20; playSong(); });
  soundButtons.forEach(button => button.addEventListener('click', () => song.paused ? playSong() : song.pause()));
  if (typeof dialog.showModal !== 'function') return;
  document.body.classList.add('js-ready');
  openers.forEach(opener => opener.addEventListener('click', event => {
    event.preventDefault();
    lastOpener = opener;
    dialog.showModal();
    document.body.classList.add('letter-open');
    document.querySelector('#letter-heading').focus();
    if (!started) playSong();
  }));
  document.querySelector('.close-letter').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const r = dialog.getBoundingClientRect();
    if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) dialog.close();
  });
  dialog.addEventListener('close', () => {
    document.body.classList.remove('letter-open');
    lastOpener.focus({preventScroll:true});
  });
})();
