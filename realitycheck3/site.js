const $ = (s) => document.querySelector(s),
  $$ = (s) => Array.from(document.querySelectorAll(s));
const icons = {
  search: '<circle cx="10.5" cy="10.5" r="7.4"/><path d="m16 16 5 5"/>',
  play: '<path d="M5 4Q5 2 7 3L21 11Q22 12 21 13L7 21Q5 22 5 20Z" fill="currentColor" stroke="none"/>',
  external: '<path d="M5 19 19 5M6 5h13v13"/>',
  left: '<path d="M21 12H3m8-8-8 8 8 8"/>',
  right: '<path d="M3 12h18m-8-8 8 8-8 8"/>',
  down: '<path d="M12 3v18M4 13l8 8 8-8"/>',
  plus: '<path d="M4 12h16M12 4v16"/>',
  close: '<path d="m5 5 14 14M5 19 19 5"/>',
  book: '<path d="M2 5q5-2 10 1 5-3 10-1v14q-5-2-10 1-5-3-10-1zm10 1v14"/>',
  menu: '<path d="M2 8h20M2 16h20"/>',
};
const icon = (name) =>
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
  icons[name] +
  '</svg>';
$$('[data-i]').forEach((el) => (el.innerHTML = icon(el.dataset.i)));
const { films, articles, bookToc, bookSpreads, studioEcosystem } = CONTENT_DATA;
const locations = [
  { city: 'Singapore', point: [103.99, 1.36], coords: '1.36° N  103.99° E' },
  { city: 'Suez Canal', point: [32.34, 30.58], coords: '30.58° N  32.34° E' },
  { city: 'Manaus', point: [-59.9, -3.14], coords: '3.14° S  59.90° W' },
  { city: 'Bangkok', point: [100.5, 13.75], coords: '13.75° N  100.50° E' },
];
Orbit.mount(locations);
let current = 0;
const releases = films.filter((f) => f.youtube);
$('.meter').innerHTML = releases
  .map((f, i) => `<button aria-label="Feature ${f.title}" data-slide="${i}"></button>`)
  .join('');
function select(i) {
  current = (i + releases.length) % releases.length;
  const film = releases[current],
    place = locations[current];
  $('#feature strong').textContent = film.title;
  $('.still img').src = 'assets/' + film.image;
  $('#number').textContent = String(current + 1).padStart(2, '0');
  $('#city').textContent = place.city;
  $('#coords').textContent = place.coords;
  $$('.meter button').forEach((el, n) => {
    el.classList.toggle('active', n === current);
    el.setAttribute('aria-pressed', n === current);
  });
  Orbit.focus(current);
}
select(0);
$$('[data-dir]').forEach((el) => (el.onclick = () => select(current + Number(el.dataset.dir))));
$$('[data-slide]').forEach((el) => (el.onclick = () => select(Number(el.dataset.slide))));

const dialog = $('dialog'),
  inside = $('#inside'),
  menu = $('#menu');
let onDismiss = null;
function setMenu(open) {
  document.body.classList.toggle('menuOpen', open);
  menu.setAttribute('aria-expanded', open);
  menu.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  menu.innerHTML = icon(open ? 'close' : 'menu');
}
menu.onclick = () => setMenu(!document.body.classList.contains('menuOpen'));
$$('header a').forEach((link) => link.addEventListener('click', () => setMenu(false)));
window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && document.body.classList.contains('menuOpen')) setMenu(false);
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault();
    search();
  }
  if (!dialog.open && scrollY < 100 && ['ArrowLeft', 'ArrowRight'].includes(e.key))
    select(current + (e.key === 'ArrowLeft' ? -1 : 1));
});
const sections = $$('main>section');
function updateNav() {
  document.body.classList.toggle('scrolled', scrollY > 25);
  const id =
    sections.filter((el) => el.getBoundingClientRect().top < innerHeight * 0.35).at(-1)?.id || 'home';
  $$('nav a').forEach((a) =>
    a.hash === '#' + id ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'),
  );
}
addEventListener('scroll', updateNav, { passive: true });
addEventListener('resize', () => {
  if (innerWidth > 900) setMenu(false);
  updateNav();
});
updateNav();
function show(type, html) {
  setMenu(false);
  if (onDismiss) {
    onDismiss();
    onDismiss = null;
  }
  dialog.className = type;
  inside.innerHTML = html;
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
  $('.close').focus({ preventScroll: true });
}
$('.close').onclick = () => dialog.close();
dialog.addEventListener('click', (e) => {
  if (e.target === dialog) dialog.close();
});
dialog.onclose = () => {
  onDismiss?.();
  onDismiss = null;
  inside.replaceChildren();
  mix();
};
const link = (url, text, style = 'outline') =>
  `<a href="${url}" target="_blank" rel="noopener" class="pill ${style}">${text}${icon('external')}</a>`;
function openItem(item) {
  if (item.youtube) {
    show(
      'cinema',
      `<div class="screen">
      <iframe allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin" src="https://www.youtube-nocookie.com/embed/${item.youtube}?autoplay=1&playsinline=1&rel=0" title="${item.title}"></iframe>
      <div><div class="eyebrow">${item.category} / ${item.location}</div>
      <h2 id="dialogtitle">${item.title}</h2><p>${item.excerpt}</p>
      <div class="actions">${link('https://www.youtube.com/watch?v=' + item.youtube, 'Watch on YouTube')}
      <button class="pill primary" id="next">Next film ${icon('right')}</button></div></div></div>`,
    );
    mix();
    $('#next').onclick = () => {
      select(releases.indexOf(item) + 1);
      openItem(releases[current]);
    };
  } else if (item.url) {
    window.open(item.url, '_blank', 'noopener');
  } else {
    show(
      'pitch',
      `<img src="assets/${item.image}" alt=""><div class="padding"><div class="eyebrow">${item.id ? 'Film' : 'Essay'} concept · Generated artwork</div><h2 id="dialogtitle">${item.title}</h2>
    <p>${item.pitch || item.excerpt}</p><div class="actions">${link('https://chasepremone.substack.com/subscribe', 'Get field notes')}</div></div>`,
    );
  }
}
$$('#feature,#watch,#beacon').forEach((el) => (el.onclick = () => openItem(releases[current])));
function cards(host, items) {
  host.innerHTML = items
    .map(
      (item) => `<button class="card ${item.youtube ? 'movie' : ''}">
   <span class="preview"><img loading="lazy" alt="" src="assets/${item.image}"><i>${icon(item.youtube ? 'play' : 'plus')}</i></span>
   <span class="eyebrow">${item.youtube ? item.location : 'Concept · ' + item.category}</span><strong>${item.title}</strong>
 </button>`,
    )
    .join('');
  Array.from(host.children).forEach((el, i) => (el.onclick = () => openItem(items[i])));
}
const filterNames = ['All', ...new Set(films.map((f) => f.category))];
$('.filters').innerHTML = filterNames.map((n) => '<button>' + n + '</button>').join('');
function filter(name) {
  $$('.filters button').forEach((b) => b.setAttribute('aria-pressed', b.textContent === name));
  const match = (f) => name === 'All' || f.category === name;
  cards($('#released'), releases.filter(match));
  const ideas = films.filter((f) => !f.youtube && match(f));
  $('#films details').hidden = !ideas.length;
  $('#films summary small').textContent = String(ideas.length).padStart(2, '0');
  cards($('#films .ideas'), ideas);
}
$$('.filters button').forEach((b) => (b.onclick = () => filter(b.textContent)));
filter('All');
const concepts = articles.filter((a) => !a.url);
$('#journal summary small').textContent = String(concepts.length).padStart(2, '0');
cards($('#journal .ideas'), concepts);
$('#essays').innerHTML = articles
  .filter((a) => a.url)
  .map(
    (
      a,
      i,
    ) => `<a href="${a.url}" class="essay" target="_blank" rel="noopener"><canvas width="680" height="390" aria-hidden="true"></canvas>
  <div><div class="eyebrow">${a.category} &nbsp;/&nbsp; ${a.date}</div><h3>${a.title}</h3><p>${a.excerpt}</p></div><span class="circle icon">${icon('external')}</span></a>`,
  )
  .join('');
// Original covers for the two published journal entries.
function printCover(canvas, n) {
  const g = canvas.getContext('2d'),
    w = canvas.width,
    h = canvas.height;
  g.fillStyle = n ? '#dcd9cd' : '#1b1716';
  g.fillRect(0, 0, w, h);
  if (!n) {
    for (let j = 0; j < 90; j++) {
      g.beginPath();
      for (let i = 0; i <= w; i += 2) {
        const y =
          (j - 42) * 5 +
          205 +
          Math.sin((i + j * 1.8) / 91) * 110 * Math.cos((i - j * 11) / 189) +
          40 * Math.sin(i / 55 - j * 0.04);
        g.lineTo(i, y);
      }
      g.strokeStyle = j % 8 ? '#ff652bd9' : '#ffd198';
      g.lineWidth = 1.7;
      g.stroke();
    }
  } else {
    for (let i = -1; i <= 1; i += 2) {
      for (let j = 0; j < 60; j++) {
        g.beginPath();
        g.ellipse(340 + i * j * 2.4, 195, 180 - j * 1.55, 169, j * 0.006 * i, 0, Math.PI * 2);
        g.lineWidth = 1.65;
        g.strokeStyle = i > 0 ? '#f24e16' : '#131415';
        g.stroke();
      }
    }
  }
}
$$('.essay canvas').forEach(printCover);
function search() {
  show(
    'searchPanel',
    `<div class="padding"><h2 id="dialogtitle">Search</h2><div class="query">${icon('search')}<input type="search" aria-label="Search Reality Check" placeholder="Film, essay, place or topic…" autocomplete="off"></div><div id="matches"></div></div>`,
  );
  const input = $('.query input'),
    host = $('#matches');
  const data = [
    ...releases,
    ...articles.filter((a) => a.url),
    ...films.filter((f) => !f.youtube),
    ...concepts,
  ];
  function find() {
    const terms = input.value.toLowerCase().trim().split(/\s+/);
    const items = data.filter((item) =>
      terms.every((word) =>
        [item.title, item.category, item.location, item.excerpt, locations[releases.indexOf(item)]?.city]
          .join(' ')
          .toLowerCase()
          .includes(word),
      ),
    );
    host.innerHTML =
      items
        .map(
          (item) =>
            `<button class="row"><span><small>${item.youtube ? 'Film' : item.url ? 'Essay' : item.id ? 'Film concept' : 'Essay concept'} · ${item.category}</small>${item.title}</span>${icon(item.url ? 'external' : 'right')}</button>`,
        )
        .join('') || '<p>No matches. Try a location or a topic like geography.</p>';
    Array.from(host.children).forEach((el, i) => (el.onclick = () => openItem(items[i])));
  }
  input.oninput = find;
  input.onkeydown = (e) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      dialog.close();
    }
    if (e.key === 'Enter') host.querySelector('button')?.click();
  };
  find();
  input.focus();
}
$('[data-search]').onclick = search;
$('[data-credit]').onclick = () =>
  show(
    'credits',
    `<div class="padding"><h2 id="dialogtitle">Credits</h2>
 <p>Films, essays and creative direction by Chase Premone. Concept artwork is AI-generated. The journal covers are original drawings made with code.</p>
 <p>Globe imagery from NASA Earth Observatory’s <a href="https://science.nasa.gov/earth/earth-observatory/earth-at-night/maps/">Black Marble (2016)</a> and <a href="https://science.nasa.gov/earth/earth-observatory/the-blue-marble-true-color-global-imagery-at-1km-resolution/">Blue Marble cloud composite</a>. The lighting and orbits are artistic interpretations. For the global shipping story, the map highlights the Suez Canal.</p>
 <p>Type by Archivo, Inter and JetBrains Mono. Interactive studio studies use Three.js.</p></div>`,
  );

// A soft, slow-changing chord made in the browser. Only starts after a click.
let audio,
  gain,
  enabled = false;
function mix() {
  if (!audio) return;
  const audible = enabled && !document.hidden && !(dialog.open && dialog.className === 'cinema');
  gain.gain.setTargetAtTime(audible ? 0.065 : 0, audio.currentTime, 0.32);
}
$('#sound').onclick = () => {
  if (!audio) {
    audio = new AudioContext();
    gain = audio.createGain();
    gain.gain.value = 0;
    gain.connect(audio.destination);
    [65.41, 98, 130.81, 196.3, 246.94, 293.66, 392.2].forEach((hz, i) => {
      const o = audio.createOscillator(),
        v = audio.createGain(),
        l = audio.createOscillator(),
        m = audio.createGain();
      o.frequency.value = hz;
      v.gain.value = 0.56 / (1 + i * 0.34);
      l.frequency.value = 0.021 + i * 0.013;
      m.gain.value = v.gain.value * 0.88;
      l.connect(m).connect(v.gain);
      o.connect(v).connect(gain);
      l.start();
      o.start();
    });
  }
  audio.resume();
  enabled = !enabled;
  mix();
  $('#sound').setAttribute('aria-pressed', enabled);
  $('#sound small').textContent = enabled ? 'Sound on' : 'Sound off';
};
document.addEventListener('visibilitychange', mix);

function book() {
  show(
    'guide',
    `<div class="padding"><div class="eyebrow">Studio of One · First edition preview</div>
  <h2 id="dialogtitle">Beyond the Prompt</h2>
  <p>A field guide to directing AI-assisted documentary production.</p>
  <div class="samples">${bookSpreads.map((b, i) => `<button data-page="${i}">${b.subtitle}</button>`).join('')}</div><article aria-live="polite"></article>
  <details><summary>Contents ${icon('plus')}</summary>${bookToc.map((b) => `<div class="entry"><small>${b.num}</small><div><b>${b.title}</b><p>${b.detail}</p></div></div>`).join('')}</details><div class="actions">${link('https://chasepremone.substack.com/subscribe', 'Get studio updates', 'ink')}</div></div>`,
  );
  const buttons = $$('.samples button');
  function spread(n) {
    buttons.forEach((btn, i) => btn.setAttribute('aria-pressed', n === i));
    const b = bookSpreads[n];
    $('.guide article').innerHTML = `<h3>${b.title}</h3><div><p>${b.left}</p><p>${b.right}</p></div>`;
  }
  buttons.forEach((b, i) => (b.onclick = () => spread(i)));
  spread(0);
}
$$('[data-book]').forEach((b) => (b.onclick = book));
$('#library').innerHTML = studioEcosystem
  .map(
    (item) =>
      `<div class="entry"><small>${item.vol}</small><div><b>${item.title}</b><p>${item.subtitle}</p></div>${item.flagship ? '<button class="pill ink">Preview</button>' : '<small>Concept</small>'}</div>`,
  )
  .join('');
$('#library button').onclick = book;
function load(src) {
  return new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = src;
    script.onload = resolve;
    script.onerror = reject;
    document.body.appendChild(script);
  });
}
let labReady;
$('[data-lab]').onclick = async () => {
  show(
    'lab',
    `<div class="padding"><div class="eyebrow">Studio of One · Interactive studies</div><h2 id="dialogtitle">Creative tools</h2>
 <div class="workspace"><div id="creativeStackTabs"></div>
 <div><div id="playgroundCanvasHost"></div><div id="playgroundControls"></div><small id="playgroundHudLabel"></small><p id="playgroundHudDesc">Loading studies…</p></div></div></div>`,
  );
  try {
    await (labReady ??= Promise.all([load('assets/three-r128.min.js'), load('lab.js')]));
    if ($('#playgroundCanvasHost')) onDismiss = startLab();
  } catch (e) {
    labReady = null;
    if ($('#playgroundHudDesc'))
      $('#playgroundHudDesc').textContent = 'Unable to load the interactive studies. Reopen to retry.';
  }
};
