# Reality Check 3

Hosted at [kxros.io/realitycheck3/](https://kxros.io/realitycheck3/). This folder is self-contained. Serve its parent with `python3 -m http.server 8000 --bind 127.0.0.1` and visit [the local preview](http://127.0.0.1:8000/realitycheck3/). Opening the HTML directly uses the pre-rendered globe views. Use HTTP for the interactive globe and embedded players.

## Editorial updates

- Set film titles, excerpts, artwork, YouTube IDs, essay links and guide copy in `content.js`. Items with no YouTube ID or essay URL appear as concepts. Replace generated illustrations with approved release artwork when promoting a story.
- The four homepage selections follow the published film order. Each has a longitude, latitude and displayed location in `site.js`, plus a matching WebP fallback in `assets/orbit-N.webp`. The global shipping film uses the Suez Canal as a representative location. Update these and the counter when changing the film lineup.
- Published essays open on Substack. The subscription buttons go directly to the existing Substack subscription page. No email list or checkout is simulated.
- Visit `#films`, `#journal`, `#studio` or `#about` directly. Use Cmd/Ctrl K to search, the arrow keys to change the feature, and Escape to close a dialog. Drag the globe and release it to return to the selected story. The sound toggle synthesizes a quiet chord locally and fades it out during screenings.

## Artwork and implementation

The globe in `orbit.js` combines [NASA Earth Observatory Black Marble 2016](https://science.nasa.gov/earth/earth-observatory/earth-at-night/maps/) with the [Blue Marble cloud composite](https://science.nasa.gov/earth/earth-observatory/the-blue-marble-true-color-global-imagery-at-1km-resolution/). Solar illumination, orbits and motion are illustrative. The journal covers are drawn by the site. Film stills, portrait, field guide artwork and the labeled generated concept illustrations carry over from Reality Check 2. The Studio of One studies adapt the original Three.js and Canvas work. The library and font licenses are in `assets/`.
