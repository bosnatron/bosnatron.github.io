(() => {
  'use strict';
  const video = document.querySelector('#opening-player video');
  const menu = document.getElementById('subtitle-gate');
  if (!video || !menu || typeof menu.showModal !== 'function') return;
  const languages = Array.from(video.querySelectorAll('track[kind="subtitles"]'));
  if (!languages.length) return;
  const options = menu.querySelector('.subtitle-choices');
  const off = menu.querySelector('.subtitle-off');
  const apply = (selected) => {
    for (const track of languages) track.track.mode = track === selected ? 'showing' : 'disabled';
    menu.close();
    video.focus({preventScroll: true});
  };
  for (const track of languages) {
    const button = document.createElement('button');
    button.type = 'button';
    button.lang = track.srclang;
    button.dir = 'auto';
    button.textContent = track.label;
    button.addEventListener('click', () => apply(track));
    options.append(button);
  }
  off.addEventListener('click', () => apply(null));
  menu.addEventListener('cancel', event => event.preventDefault());
  const reopen = () => {
    video.pause();
    for (const track of languages) track.track.mode = 'disabled';
    if (!menu.open) menu.showModal();
  };
  window.addEventListener('pageshow', event => { if (event.persisted) reopen(); });
  reopen();
})();
