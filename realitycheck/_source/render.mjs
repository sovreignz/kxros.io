const entities = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const html = (value) => String(value ?? '').replace(/[&<>"']/g, (character) => entities[character]);

const arrow = '<span class="arrow" aria-hidden="true">↗</span>';
const right = '<span class="arrow" aria-hidden="true">→</span>';
const play = '<span class="play" aria-hidden="true"></span>';

function published(story) {
  return story.status === 'published' && /^https:\/\/\S+$/.test(story.url ?? '');
}

function featured(items, featuredId) {
  return items.find((item) => item.id === featuredId) ?? items[0];
}

function image(picture, asset, { hero = false } = {}) {
  if (!picture?.src) return '';

  const primary = html(asset(picture.src));
  const responsive = picture.small
    ? ` srcset="${html(asset(picture.small))} ${picture.smallWidth}w, ${primary} ${picture.width}w" sizes="(max-width: 640px) 100vw, (max-width: 1320px) 94vw, 1280px"`
    : '';

  return `<img src="${primary}"${responsive} width="${html(picture.width)}" height="${html(picture.height)}" alt="${html(picture.alt)}" ${hero ? 'fetchpriority="high"' : 'loading="lazy" decoding="async"'}>`;
}

function wordmark(home) {
  return `<a class="wordmark" href="${home}" aria-label="Reality Check home"><span class="checkmark" aria-hidden="true"></span><span>Reality<span class="wordmark__check">Check</span></span></a>`;
}

function anchor(label, url, { primary = false, external = false } = {}) {
  return `<a class="${primary ? 'button button--primary' : 'link'}" href="${html(url)}">${html(label)} ${external ? arrow : right}</a>`;
}

function cover(product, { heading = false } = {}) {
  return `<div class="cover-scene${heading ? ' cover-scene--hero' : ''}" aria-hidden="true">
    <div class="cover">
      <div class="cover__mast"><span class="checkmark"></span> Reality Check</div>
      <div class="cover__title">${(product.coverTitle ?? [product.title]).map((line) => `<span>${html(line)}</span>`).join('')}</div>
      <div class="cover__diagram"><i></i><i></i><i></i><i></i><i></i></div>
      <div class="cover__foot"><span>Chase Premone</span><span>I — V</span></div>
    </div>
  </div>`;
}

function hero(lead, site, asset, watchOnHero) {
  const film = lead?.format === 'film';
  const url = lead?.url ?? site.publicationUrl;
  const canEmbed = film && /^[\w-]{11}$/.test(lead.youtubeId ?? '');
  const title = lead?.title ?? site.name;
  const action = film ? 'Watch the film' : lead ? 'Read the story' : 'Explore the publication';
  const actionData = canEmbed
    ? ` data-youtube="${html(lead.youtubeId)}" data-film-title="${html(title)}" data-orientation="${html(lead.orientation)}"`
    : '';

  return `<section class="hero${lead?.image ? ' hero--photo' : ' hero--type'} shell"${watchOnHero ? ' id="watch"' : ''} aria-labelledby="lead-title">
    <div class="hero__frame">
      <div class="hero__media">${image(lead?.image, asset, { hero: true })}</div>
      <div class="hero__content">
        ${lead ? `<p class="eyebrow hero__label"><span class="status-light"></span>${film ? 'Featured film' : 'Featured story'}${lead.runtime ? `<span class="hero__runtime">${html(lead.runtime)}</span>` : ''}</p>` : ''}
        <h1 id="lead-title">${html(title)}</h1>
        <p class="hero__intro">${html(lead?.teaser ?? site.description)}</p>
        <div class="hero__actions">
          <a class="button button--primary" href="${html(url)}"${actionData}>${film ? play : ''}${action}${film ? '' : arrow}</a>
          ${film && new URL(url).hostname.match(/(?:^|\.)(?:youtube\.com|youtu\.be)$/) ? `<a class="link hero__youtube" href="${html(url)}">Watch on YouTube ${arrow}</a>` : ''}
        </div>
      </div>
      ${lead?.location && lead.image ? `<p class="hero__location eyebrow">${html(lead.location)}</p>` : ''}
    </div>
  </section>`;
}

function watchShelf(films, asset) {
  if (!films.length) return '';

  return `<section class="shell section watch" id="watch" aria-labelledby="watch-title">
    <div class="section-heading"><h2 id="watch-title">Watch</h2><span class="section-heading__rule"></span></div>
    <div class="film-grid">
      ${films.map((story) => `<article class="film">
        <a class="film__link" href="${html(story.url)}">
          <div class="film__image">
            ${image(story.image, asset)}
            <span class="film__play" aria-hidden="true">${play}</span>
            ${story.runtime ? `<span class="film__duration">${html(story.runtime)}</span>` : ''}
          </div>
          <h3>${html(story.title)} <span aria-hidden="true">↗</span></h3>
        </a>
        <p>${html(story.teaser)}</p>
      </article>`).join('')}
    </div>
  </section>`;
}

function reading(articles, site) {
  return `<section class="reading" id="read" aria-labelledby="read-title">
    <div class="shell section">
      <div class="section-heading"><h2 id="read-title">Read</h2><span class="section-heading__rule"></span>${articles.length ? anchor('All articles', site.publicationUrl, { external: true }) : ''}</div>
      ${articles.length ? `<div class="article-grid">${articles.map((story) => `<article class="article">
        <a class="article__link" href="${html(story.url)}"><h3>${html(story.title)}</h3><span class="article__arrow" aria-hidden="true">↗</span></a>
        <p>${html(story.teaser)}</p>
      </article>`).join('')}</div>` : `<p class="reading__intro">Read the essays and field notes behind Reality Check.</p>${anchor('Read on Substack', site.publicationUrl, { external: true })}`}
    </div>
  </section>`;
}

function subscribe(site) {
  return `<section class="shell section subscribe" id="subscribe" aria-labelledby="subscribe-title">
    <div class="subscribe__panel">
      <div><h2 id="subscribe-title">The Dispatch</h2>
      <p>Get my field notes, new films, and the research that didn’t fit on screen.</p></div>
      <div class="subscribe__action">
        ${site.subscribeEmbedUrl ? `<iframe title="Subscribe to Reality Check on Substack" src="${html(site.subscribeEmbedUrl)}" width="480" height="150" loading="lazy"></iframe>` : ''}
        ${anchor('Subscribe on Substack', site.subscribeUrl, { primary: true, external: true })}
      </div>
    </div>
  </section>`;
}

function workbookTeaser(product, shop) {
  return `<section class="shell section workbook-teaser" aria-labelledby="preview-title">
    ${cover(product)}
    <div class="workbook-teaser__text">
      <p class="eyebrow product-status"><span class="status-light"></span>${html(product.status)}</p>
      <h2 id="preview-title">${html(product.title)}</h2>
      <p>${html(product.description)}</p>
      ${anchor('Preview the workbook', shop + '#' + product.anchor)}
    </div>
  </section>`;
}

function about(site, asset) {
  return `<section class="shell section about${site.portrait ? ' about--portrait' : ''}" id="about" aria-labelledby="about-title">
    ${image(site.portrait, asset)}
    <div class="about__copy">
      <h2 id="about-title">About Chase</h2>
      ${site.about.map((paragraph) => `<p>${html(paragraph)}</p>`).join('')}
    </div>
  </section>`;
}

function workbookPage(products, home) {
  const [first] = products;

  return `<section class="shell shop-heading"><a class="link back" href="${home}"><span class="arrow" aria-hidden="true">←</span> Back to Reality Check</a><h1>Shop</h1></section>
    ${products.map((product, index) => `<section class="shell product${index === 0 ? ' product--featured' : ''}" id="${html(product.anchor)}" aria-labelledby="${html(product.anchor)}-title">
      ${cover(product, { heading: true })}
      <div class="product__text">
        <p class="eyebrow product-status"><span class="status-light"></span>${html(product.format)} <span aria-hidden="true">·</span> ${html(product.status)}</p>
        <h2 id="${html(product.anchor)}-title">${html(product.title)}</h2>
        <p class="product__promise">${html(product.description)}</p>
        <p>${html(product.audience)}</p>
        <ul class="product__details">${product.details.map((detail) => `<li>${html(detail)}</li>`).join('')}</ul>
        ${index === 0 ? `<a href="#${html(first.anchor)}-exercise" class="link product__jump">Try the exercise <span aria-hidden="true">↓</span></a>` : ''}
      </div>
    </section>
    <section class="exercise" id="${html(product.anchor)}-exercise" aria-labelledby="${html(product.anchor)}-exercise-title">
      <div class="shell section exercise__inner">
        <div><p class="eyebrow">Sample exercise</p><h2 id="${html(product.anchor)}-exercise-title">${html(product.exercise.title)}</h2></div>
        <ol>${product.exercise.prompts.map((prompt) => `<li>${html(prompt)}</li>`).join('')}</ol>
      </div>
    </section>
    <section class="shell section shop-updates">
      <p>Subscribe to Chase’s publication for films, field notes, and project updates.</p>
      ${anchor('Get Reality Check updates', product.updatesUrl, { primary: true, external: true })}
    </section>`).join('')}`;
}

function dialog() {
  return `<dialog class="film-player" id="film-player" aria-label="Film player">
    <div class="film-player__top"><a class="link film-player__youtube">Watch on YouTube ${arrow}</a>
    <form method="dialog"><button class="film-player__close" autofocus aria-label="Close film">×</button></form></div>
    <div class="film-player__video"></div>
  </dialog>`;
}

export function renderSite(content, { origin, mount }) {
  const { site, stories, featuredStoryId, products } = content;
  const films = stories.filter((story) => published(story) && story.format === 'film');
  const articles = stories.filter((story) => published(story) && story.format === 'article');
  const lead = featured(films, featuredStoryId) ?? featured(articles, featuredStoryId);
  const shelf = films.filter(({ id }) => id !== lead?.id).slice(0, 3);
  const readingList = articles.filter(({ id }) => id !== lead?.id).slice(0, 2);
  const showReadSection = Boolean(lead || readingList.length);
  const [product] = products;
  const home = mount + '/';
  const shop = home + 'shop/';
  const asset = (filename) => home + 'assets/' + filename;
  const hasPlayer = lead?.format === 'film' && /^[\w-]{11}$/.test(lead.youtubeId ?? '');

  function page(kind, body) {
    const isHome = kind === 'home';
    const title = isHome ? 'Reality Check by Chase Premone' : 'Shop | Reality Check';
    const description = isHome ? site.description : product.description + ' Preview the Five-Act Storytelling Workbook.';
    const canonical = origin + (isHome ? home : shop);
    const shareImage = isHome ? (lead?.shareImage ?? lead?.image?.src ?? site.shareImage) : (product.shareImage ?? site.shareImage);
    const shareAlt = isHome ? (lead?.image?.alt ?? site.shareImageAlt) : (product.shareImageAlt ?? site.shareImageAlt);

    return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#121211">
  <title>${html(title)}</title>
  <meta name="description" content="${html(description)}">
  <link rel="canonical" href="${html(canonical)}">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="${html(site.name)}">
  <meta property="og:title" content="${html(title)}">
  <meta property="og:description" content="${html(description)}">
  <meta property="og:url" content="${html(canonical)}">
  <meta name="twitter:card" content="${shareImage ? 'summary_large_image' : 'summary'}">
  ${shareImage ? `<meta property="og:image" content="${html(origin + asset(shareImage))}">${shareAlt ? `\n  <meta property="og:image:alt" content="${html(shareAlt)}">` : ''}` : ''}
  <link rel="icon" type="image/png" href="${asset('favicon.png')}">
  <link rel="preload" href="${asset('barlow-condensed-800.woff2')}" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="${asset('site.css')}">
  ${isHome && hasPlayer ? `<script src="${asset('player.js')}" defer></script>` : ''}
</head>
<body class="rc">
  <a class="skip" href="#main">Skip to content</a>
  <header class="site-header">
    <div class="shell masthead">
      ${wordmark(home)}
      <nav class="masthead__nav" aria-label="Main">
        ${films.length ? `<a href="${home}#watch">Watch</a>` : ''}
        <a href="${html(showReadSection ? home + '#read' : site.publicationUrl)}">Read</a>
        <a href="${home}#about">About</a>
        <a href="${shop}"${isHome ? '' : ' aria-current="page"'}>Shop</a>
        <a class="masthead__subscribe" href="${home}#subscribe">Subscribe ${right}</a>
      </nav>
    </div>
  </header>
  <main id="main" tabindex="-1">${body}</main>
  <footer class="site-footer">
    <div class="shell footer">
      ${wordmark(home)}
      <nav aria-label="Footer"><a href="${home}">Home</a><a href="${shop}">Shop</a><a href="${html(site.publicationUrl)}">Substack ${arrow}</a>${(site.socials ?? []).map((social) => `<a href="${html(social.url)}">${html(social.label)} ${arrow}</a>`).join('')}</nav>
      <p>By Chase Premone</p>
    </div>
  </footer>
  ${isHome && hasPlayer ? dialog() : ''}
</body>
</html>
`;
  }

  return {
    'index.html': page('home', hero(lead, site, asset, Boolean(films.length && !shelf.length)) +
      watchShelf(shelf, asset) + (showReadSection ? reading(readingList, site) : '') +
      subscribe(site) + workbookTeaser(product, shop) + about(site, asset)),
    'shop/index.html': page('shop', workbookPage(products, home)),
  };
}
