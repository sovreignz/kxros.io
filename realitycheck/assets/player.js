const player = document.querySelector('#film-player');

if (player?.showModal) {
  const media = player.querySelector('.film-player__video');
  const watchLink = player.querySelector('.film-player__youtube');
  let opener;

  for (const link of document.querySelectorAll('[data-youtube]')) {
    link.addEventListener('click', (event) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

      event.preventDefault();
      opener = link;
      watchLink.href = link.href;
      media.classList.toggle('film-player__video--portrait', link.dataset.orientation === 'portrait');

      const frame = document.createElement('iframe');
      const url = new URL('https://www.youtube-nocookie.com/embed/' + link.dataset.youtube);
      url.search = new URLSearchParams({
        autoplay: '1',
        cc_load_policy: '1',
        playsinline: '1',
        rel: '0',
      }).toString();
      frame.title = link.dataset.filmTitle;
      frame.src = url;
      frame.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
      frame.allowFullscreen = true;
      frame.referrerPolicy = 'strict-origin-when-cross-origin';

      media.replaceChildren(frame);
      player.showModal();
    });
  }

  player.addEventListener('click', (event) => {
    if (event.target === player) player.close();
  });
  player.addEventListener('close', () => {
    media.replaceChildren();
    opener?.focus();
  });
}
