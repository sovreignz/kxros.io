
    /* ========================================================================
       2. GLOBAL STATE & ROUTER
       ======================================================================== */
    const APP_STATE = {
      currentRoute: 'home',
      activeDomainIdx: 0,
      activeStackId: 'threejs',
      filmFilter: 'All',
      reducedMotion: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
      menuOpen: false
    };

    const ROUTES = {
      home: 'Reality Check × Studio of One',
      films: 'Films | Reality Check',
      journal: 'Journal | Reality Check',
      studio: 'Studio of One | Chase Premone',
      about: 'About Chase Premone | Reality Check'
    };

    function navigateTo(route) {
      if (!Object.hasOwn(ROUTES, route)) return;
      const hash = route === 'home' ? '#home' : '#' + route;
      if (location.hash !== hash) {
        history.pushState(null, '', hash);
      }
      renderRoute(route, true);
    }

    function renderRoute(route, focusHeading = false) {
      if (!Object.hasOwn(ROUTES, route)) route = 'home';
      if (APP_STATE.menuOpen) toggleEditorialMenu(false);
      APP_STATE.currentRoute = route;
      document.title = ROUTES[route];

      const target = document.getElementById('view-' + route);
      document.querySelectorAll('.page-view').forEach(view => view.classList.toggle('active', view === target));
      document.querySelectorAll('.nav-link').forEach(button => {
        const active = button.dataset.route === route;
        button.classList.toggle('active', active);
        if (active) button.setAttribute('aria-current', 'page');
        else button.removeAttribute('aria-current');
      });

      const isStudio = route === 'studio';
      document.body.classList.toggle('theme-light', isStudio);
      document.getElementById('navBrandText').textContent = isStudio ? 'STUDIO OF ONE' : 'REALITY CHECK';
      updateNavTheme(isStudio ? 'light' : 'dark');
      window.scrollTo({ top: 0, behavior: 'instant' });

      if (isStudio) {
        initStudioHero3D();
        initPlaygroundScene(APP_STATE.activeStackId);
      } else if (route === 'films') {
        renderFilmsArchive();
      } else if (route === 'home') {
        resizeHero3D();
        drawDomainVisual();
      }

      if (focusHeading) {
        const heading = target.querySelector('h1');
        heading.tabIndex = -1;
        heading.focus({ preventScroll: true });
      }
      observeReveals();
      handleScroll();
    }

    function navigateFromMenu(route) {
      navigateTo(route);
    }

    function toggleEditorialMenu(forceState = null) {
      APP_STATE.menuOpen = forceState ?? !APP_STATE.menuOpen;
      const menu = document.getElementById('editorialMenu');
      const button = document.getElementById('menuToggleBtn');
      menu.classList.toggle('open', APP_STATE.menuOpen);
      menu.inert = !APP_STATE.menuOpen;
      menu.setAttribute('aria-hidden', String(!APP_STATE.menuOpen));
      button.setAttribute('aria-expanded', String(APP_STATE.menuOpen));
      button.setAttribute('aria-label', APP_STATE.menuOpen ? 'Close menu' : 'Open menu');
      document.getElementById('menuToggleLabel').textContent = APP_STATE.menuOpen ? 'Close' : 'Menu';
      document.body.style.overflow = APP_STATE.menuOpen ? 'hidden' : '';
      document.querySelector('.page-view.active').inert = APP_STATE.menuOpen;
      document.getElementById('siteFooter').inert = APP_STATE.menuOpen;
      if (APP_STATE.menuOpen) menu.querySelector('button').focus({ preventScroll: true });
    }

    function updateNavTheme(theme) {
      const nav = document.getElementById('globalNav');
      nav.classList.toggle('nav-light', theme === 'light');
      nav.classList.toggle('nav-dark', theme !== 'light');
    }

    function scrollToNewsletter() {
      if (APP_STATE.menuOpen) toggleEditorialMenu(false);
      if (!['home', 'studio'].includes(APP_STATE.currentRoute)) navigateTo('home');
      const prefix = APP_STATE.currentRoute === 'studio' ? 'studio' : 'home';
      const newsletter = document.getElementById(prefix + 'NewsletterHost');
      newsletter.querySelector('a').focus({ preventScroll: true });
      newsletter.scrollIntoView({ behavior: APP_STATE.reducedMotion ? 'instant' : 'smooth' });
    }

    function createFilmCardHTML(film, useArchiveGrid = false) {
      const concept = !film.youtube;
      const imageSource = film.id === 'changi-waterfall'
        ? 'srcset="./assets/changi-720.webp 720w, ./assets/changi.webp 1600w" sizes="(max-width: 960px) 90vw, 62vw"'
        : '';
      return `
        <article class="film-card ${useArchiveGrid ? 'third' : film.layout} reveal">
          <div class="film-thumb-wrap">
            <img class="film-thumb-image" src="./assets/${film.image}" ${imageSource} alt="" loading="lazy" decoding="async" />
            <div class="film-thumb-overlay" aria-hidden="true">
              <div class="film-badge-row">
                <span class="film-pill">${film.category}</span>
                <span class="film-pill ${concept ? 'concept-pill' : ''}">${concept ? 'Film concept' : 'Released film'}</span>
              </div>
              <div class="film-play-tag">${concept ? 'Explore concept →' : 'Watch →'}</div>
            </div>
          </div>
          <div class="film-meta-body">
            <div class="meta-label">${film.location}</div>
            <h3 class="film-title"><button class="card-action" onclick="openFilmModal('${film.id}')">${film.title}</button></h3>
            <p class="film-excerpt">${film.excerpt}</p>
          </div>
        </article>
      `;
    }

    function renderHomeFilms() {
      document.getElementById('homeFilmsGrid').innerHTML = CONTENT_DATA.films
        .filter(film => film.youtube).map(film => createFilmCardHTML(film)).join('');
      document.getElementById('homeFilmConcepts').innerHTML = CONTENT_DATA.films
        .filter(film => !film.youtube).map(film => createFilmCardHTML(film)).join('');
    }

    function renderFilmsArchive() {
      const categories = ['All', ...new Set(CONTENT_DATA.films.map(film => film.category))];
      document.getElementById('filmsFilterBar').innerHTML = categories.map(category => {
        const active = APP_STATE.filmFilter === category;
        return `<button class="control-chip ${active ? 'active' : ''}" data-category="${category}" aria-pressed="${active}" onclick="setFilmFilter(this.dataset.category)">${category}</button>`;
      }).join('');

      const matching = CONTENT_DATA.films.filter(film => APP_STATE.filmFilter === 'All' || film.category === APP_STATE.filmFilter);
      const released = matching.filter(film => film.youtube);
      const concepts = matching.filter(film => !film.youtube);
      document.getElementById('filmsArchiveGrid').innerHTML = released.map(film => createFilmCardHTML(film, true)).join('');
      document.getElementById('archiveFilmConcepts').innerHTML = concepts.map(film => createFilmCardHTML(film, true)).join('');
      document.getElementById('archiveConceptSection').hidden = concepts.length === 0;
      observeReveals();
    }

    function setFilmFilter(category) {
      APP_STATE.filmFilter = category;
      renderFilmsArchive();
      document.querySelector('#filmsFilterBar [aria-pressed="true"]').focus({ preventScroll: true });
    }

    /* ========================================================================
       4. SECTION C — EXPLORE BY DOMAIN INTERACTIVE CANVAS
       ======================================================================== */
    let domainTime = 0;

    function renderDomains() {
      const list = document.getElementById('domainList');
      list.innerHTML = CONTENT_DATA.domains.map((d, idx) => `
        <button class="domain-item ${idx === APP_STATE.activeDomainIdx ? 'active' : ''}"
                aria-pressed="${idx === APP_STATE.activeDomainIdx}"
                onmouseenter="selectDomain(${idx})"
                onclick="selectDomain(${idx})">
          <span class="num">${d.num}</span>
          <span class="name">${d.name}</span>
        </button>
      `).join('');
      updateDomainInfo();
    }

    function selectDomain(idx) {
      APP_STATE.activeDomainIdx = idx;
      document.querySelectorAll('.domain-item').forEach((element, index) => {
        element.classList.toggle('active', index === idx);
        element.setAttribute('aria-pressed', String(index === idx));
      });
      updateDomainInfo();
    }

    function updateDomainInfo() {
      const d = CONTENT_DATA.domains[APP_STATE.activeDomainIdx];
      document.getElementById('domainStageCode').textContent = `DOMAIN ${d.num}`;
      document.getElementById('domainStageCoord').textContent = d.coord;
      document.getElementById('domainStageTitle').textContent = d.name;
      document.getElementById('domainStageDesc').textContent = d.desc;
    }

    function drawDomainVisual() {
      const canvas = document.getElementById('domainVisualCanvas');
      if (!canvas) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      if (rect.width === 0) return;
      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;
      const ctx = canvas.getContext('2d');
      ctx.scale(dpr, dpr);
      const w = rect.width;
      const h = rect.height;

      const d = CONTENT_DATA.domains[APP_STATE.activeDomainIdx];
      ctx.fillStyle = '#09090B';
      ctx.fillRect(0, 0, w, h);

      const t = domainTime;

      if (d.mode === 'topography') {
        // Animated topographic elevation waves
        for (let i = 0; i < 16; i++) {
          ctx.beginPath();
          const yBase = (h * 0.15) + i * (h * 0.048);
          for (let x = 0; x <= w; x += 10) {
            const z = Math.sin(x * 0.015 + t + i * 0.4) * 18 + Math.cos(x * 0.008 - i * 0.3) * 12;
            if (x === 0) ctx.moveTo(x, yBase + z);
            else ctx.lineTo(x, yBase + z);
          }
          ctx.strokeStyle = i === 7 ? '#FF541F' : `rgba(241, 239, 233, ${0.12 + (i / 28)})`;
          ctx.lineWidth = i === 7 ? 1.8 : 1;
          ctx.stroke();
        }
      } else if (d.mode === 'infrastructure') {
        // Isometric structural grid
        ctx.strokeStyle = 'rgba(241, 239, 233, 0.14)';
        for (let i = -6; i <= 12; i++) {
          ctx.beginPath();
          ctx.moveTo(i * 48, 0);
          ctx.lineTo(i * 48 + h * 0.5, h);
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(i * 48 + h * 0.5, 0);
          ctx.lineTo(i * 48, h);
          ctx.stroke();
        }
        // Moving transit pulses
        for (let p = 0; p < 5; p++) {
          const px = ((t * 60 + p * 110) % (w + 80)) - 40;
          const py = h * (0.2 + p * 0.15);
          ctx.fillStyle = '#FF541F';
          ctx.fillRect(px, py, 28, 2.5);
        }
      } else if (d.mode === 'technology') {
        // Neural / orbital compute rings
        const cx = w * 0.5, cy = h * 0.5;
        for (let r = 1; r <= 7; r++) {
          ctx.strokeStyle = r === 4 ? '#FF541F' : 'rgba(241, 239, 233, 0.18)';
          ctx.beginPath();
          ctx.arc(cx, cy, r * 24, t * (r % 2 === 0 ? 0.4 : -0.3), t * (r % 2 === 0 ? 0.4 : -0.3) + Math.PI * 1.45);
          ctx.stroke();
        }
      } else if (d.mode === 'economics') {
        // Live capital flow curves
        for (let i = 0; i < 8; i++) {
          ctx.beginPath();
          for (let x = 0; x <= w; x += 12) {
            const y = h * 0.5 + Math.sin(x * 0.012 + t * 1.1 + i * 0.55) * (h * 0.28 * (0.4 + (i / 10)));
            if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
          }
          ctx.strokeStyle = i === 0 ? '#FF541F' : 'rgba(241, 239, 233, 0.2)';
          ctx.lineWidth = i === 0 ? 2 : 1;
          ctx.stroke();
        }
      } else if (d.mode === 'culture') {
        // Interconnected human nodes
        const pts = [];
        for (let i = 0; i < 18; i++) {
          pts.push({
            x: w * 0.5 + Math.cos(i * 1.9 + t * 0.35) * (w * 0.34),
            y: h * 0.5 + Math.sin(i * 1.3 - t * 0.28) * (h * 0.34)
          });
        }
        ctx.strokeStyle = 'rgba(241, 239, 233, 0.15)';
        pts.forEach((a, i) => {
          pts.slice(i + 1).forEach(b => {
            if (Math.hypot(a.x - b.x, a.y - b.y) < 120) {
              ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
            }
          });
        });
        pts.forEach((p, i) => {
          ctx.fillStyle = i % 4 === 0 ? '#FF541F' : '#F1EFE9';
          ctx.beginPath(); ctx.arc(p.x, p.y, i % 4 === 0 ? 3.5 : 2, 0, Math.PI * 2); ctx.fill();
        });
      } else {
        // Horizon vector perspective
        const horizon = h * 0.44;
        ctx.strokeStyle = 'rgba(255, 84, 31, 0.55)';
        ctx.beginPath(); ctx.moveTo(0, horizon); ctx.lineTo(w, horizon); ctx.stroke();
        ctx.strokeStyle = 'rgba(241, 239, 233, 0.18)';
        for (let i = -8; i <= 8; i++) {
          ctx.beginPath();
          ctx.moveTo(w * 0.5 + i * 16, horizon);
          ctx.lineTo(w * 0.5 + i * 92, h);
          ctx.stroke();
        }
        for (let j = 1; j <= 8; j++) {
          const y = horizon + Math.pow((j + (t % 1)) / 9, 2) * (h - horizon);
          ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
        }
      }
    }

    /* ========================================================================
       5. SECTION A — THREE.JS CINEMATIC ORBITAL EARTH HERO
       ======================================================================== */
    let heroRenderer, heroScene, heroCamera, heroEarthGroup;
    let canRender3D = false;

    function prepare3D() {
      if (typeof THREE !== 'undefined') {
        const probe = document.createElement('canvas');
        canRender3D = Boolean(probe.getContext('webgl2') || probe.getContext('webgl'));
      }
      document.getElementById('heroCanvasHost').classList.toggle('no-globe', !canRender3D);
      document.getElementById('studioHero3DHost').classList.toggle('no-globe', !canRender3D);
      document.getElementById('studioOrbitHint').hidden = !canRender3D;
      if (canRender3D) initHero3D();
    }
    let heroMouse = { x: 0, y: 0 };

    function initHero3D() {
      const host = document.getElementById('heroCanvasHost');
      if (!host || !canRender3D) return;

      heroScene = new THREE.Scene();
      const w = host.clientWidth || window.innerWidth;
      const h = host.clientHeight || window.innerHeight;

      heroCamera = new THREE.PerspectiveCamera(42, w / h, 0.1, 1000);
      heroCamera.position.set(0, 0.25, 5.4);

      heroRenderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
      heroRenderer.setSize(w, h);
      heroRenderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      host.innerHTML = '';
      host.appendChild(heroRenderer.domElement);

      heroEarthGroup = new THREE.Group();
      heroEarthGroup.position.set(1.25, -0.15, 0);
      heroScene.add(heroEarthGroup);

      // Core obsidian sphere
      const coreGeo = new THREE.SphereGeometry(2.05, 48, 48);
      const coreMat = new THREE.MeshStandardMaterial({
        color: 0x0e1014,
        roughness: 0.85,
        metalness: 0.2
      });
      heroEarthGroup.add(new THREE.Mesh(coreGeo, coreMat));

      // Geodesic latitude/longitude wireframe shell
      const wireGeo = new THREE.SphereGeometry(2.08, 36, 24);
      const wireMat = new THREE.MeshBasicMaterial({
        color: 0xf1efe9,
        wireframe: true,
        transparent: true,
        opacity: 0.11
      });
      heroEarthGroup.add(new THREE.Mesh(wireGeo, wireMat));

      // Orbital atmospheric halo ring
      const ringGeo = new THREE.RingGeometry(2.35, 2.37, 96);
      const ringMat = new THREE.MeshBasicMaterial({
        color: 0xff541f,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.42
      });
      const ring = new THREE.Mesh(ringGeo, ringMat);
      ring.rotation.x = Math.PI * 0.42;
      ring.rotation.y = 0.28;
      heroEarthGroup.add(ring);

      // Signal nodes (global field sites)
      const pointsGeo = new THREE.BufferGeometry();
      const pointCount = 420;
      const positions = new Float32Array(pointCount * 3);
      for (let i = 0; i < pointCount; i++) {
        const phi = Math.acos(-1 + (2 * i) / pointCount);
        const theta = Math.sqrt(pointCount * Math.PI) * phi;
        const r = 2.11;
        positions[i * 3] = r * Math.cos(theta) * Math.sin(phi);
        positions[i * 3 + 1] = r * Math.sin(theta) * Math.sin(phi);
        positions[i * 3 + 2] = r * Math.cos(phi);
      }
      pointsGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      const pointsMat = new THREE.PointsMaterial({
        color: 0xf1efe9,
        size: 0.025,
        transparent: true,
        opacity: 0.55
      });
      heroEarthGroup.add(new THREE.Points(pointsGeo, pointsMat));

      // Dramatic rim lighting
      const keyLight = new THREE.DirectionalLight(0xfff4e8, 1.4);
      keyLight.position.set(5, 3, 4);
      heroScene.add(keyLight);

      const rimLight = new THREE.DirectionalLight(0xff541f, 0.9);
      rimLight.position.set(-5, -2, -3);
      heroScene.add(rimLight);

      const amb = new THREE.AmbientLight(0x404040, 0.8);
      heroScene.add(amb);

      window.addEventListener('mousemove', e => {
        heroMouse.x = (e.clientX / window.innerWidth - 0.5) * 2;
        heroMouse.y = (e.clientY / window.innerHeight - 0.5) * 2;
      });
    }

    function resizeHero3D() {
      const host = document.getElementById('heroCanvasHost');
      if (!heroRenderer || !heroCamera || !host) return;
      const w = host.clientWidth || window.innerWidth;
      const h = host.clientHeight || window.innerHeight;
      heroCamera.aspect = w / h;
      heroCamera.updateProjectionMatrix();
      heroRenderer.setSize(w, h);
    }

    /* ========================================================================
       6. SECTION D — PHILOSOPHY 3D INTERCONNECTED NETWORK
       ======================================================================== */
    const philosophyNodes = Array.from({ length: 46 }, (_, i) => ({
      lat: (Math.random() - 0.5) * Math.PI,
      lon: (i / 46) * Math.PI * 2 + Math.random() * 0.4,
      accent: i % 7 === 0
    }));

    function drawPhilosophyNetwork(t) {
      const canvas = document.getElementById('philosophyCanvas');
      if (!canvas || APP_STATE.currentRoute !== 'home') return;
      const rect = canvas.getBoundingClientRect();
      if (rect.width === 0) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      if (canvas.width !== Math.floor(rect.width * dpr)) {
        canvas.width = Math.floor(rect.width * dpr);
        canvas.height = Math.floor(rect.height * dpr);
      }
      const ctx = canvas.getContext('2d');
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const w = rect.width, h = rect.height;
      ctx.clearRect(0, 0, w, h);

      const cx = w * 0.72;
      const cy = h * 0.5;
      const radius = Math.min(w, h) * 0.38;

      const projected = philosophyNodes.map(n => {
        const lon = n.lon + t * 0.16;
        const x3 = Math.cos(n.lat) * Math.cos(lon);
        const y3 = Math.sin(n.lat);
        const z3 = Math.cos(n.lat) * Math.sin(lon);
        return {
          x: cx + x3 * radius,
          y: cy + y3 * radius,
          z: z3,
          accent: n.accent
        };
      });

      // Connections
      for (let i = 0; i < projected.length; i++) {
        for (let j = i + 1; j < projected.length; j++) {
          const a = projected[i], b = projected[j];
          const dist = Math.hypot(a.x - b.x, a.y - b.y);
          if (dist < radius * 0.52) {
            const alpha = (1 - dist / (radius * 0.52)) * 0.22 * ((a.z + b.z + 2) / 4);
            ctx.strokeStyle = (a.accent || b.accent)
              ? `rgba(255, 84, 31, ${alpha * 1.8})`
              : `rgba(241, 239, 233, ${alpha})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
      }

      // Nodes
      projected.forEach(p => {
        const alpha = 0.25 + ((p.z + 1) / 2) * 0.75;
        ctx.fillStyle = p.accent ? `rgba(255, 84, 31, ${alpha})` : `rgba(241, 239, 233, ${alpha})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.accent ? 3.2 : 1.8, 0, Math.PI * 2);
        ctx.fill();
      });
    }

    /* ========================================================================
       7. STUDIO OF ONE — 3D ARCHITECTURAL HERO COMPOSITION
       ======================================================================== */
    let studioRenderer, studioScene, studioCamera, studioGroup;
    let studioDrag = { active: false, x: 0, y: 0, rotY: 0.35, rotX: 0.15 };

    function initStudioHero3D() {
      const host = document.getElementById('studioHero3DHost');
      if (!host || !canRender3D) return;

      const w = host.clientWidth || 540;
      const h = host.clientHeight || 460;

      if (!studioRenderer) {
        studioScene = new THREE.Scene();
        studioCamera = new THREE.PerspectiveCamera(38, w / h, 0.1, 100);
        studioCamera.position.set(0, 0.3, 6.4);

        studioRenderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
        studioRenderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        host.appendChild(studioRenderer.domElement);

        studioGroup = new THREE.Group();
        studioScene.add(studioGroup);

        // 1. Carbon Black Book Monolith
        const bookMesh = new THREE.Mesh(
          new THREE.BoxGeometry(1.55, 2.2, 0.24),
          new THREE.MeshStandardMaterial({ color: 0x141414, roughness: 0.45, metalness: 0.15 })
        );
        bookMesh.position.set(-0.55, 0.1, 0.35);
        bookMesh.rotation.y = 0.25;
        studioGroup.add(bookMesh);

        // Signal orange spine strip
        const strip = new THREE.Mesh(
          new THREE.BoxGeometry(0.08, 2.22, 0.26),
          new THREE.MeshBasicMaterial({ color: 0xff541f })
        );
        strip.position.set(-1.3, 0.1, 0.35);
        strip.rotation.y = 0.25;
        studioGroup.add(strip);

        // 2. Floating Editorial Frame (Brushed Silver)
        const frameMesh = new THREE.Mesh(
          new THREE.BoxGeometry(1.8, 1.15, 0.06),
          new THREE.MeshStandardMaterial({ color: 0xb9bdc2, roughness: 0.35, metalness: 0.4 })
        );
        frameMesh.position.set(1.15, 0.75, -0.4);
        frameMesh.rotation.y = -0.35;
        studioGroup.add(frameMesh);

        // 3. Technical Wireframe Cube (3D Asset Representation)
        const wireCube = new THREE.Mesh(
          new THREE.IcosahedronGeometry(0.68, 1),
          new THREE.MeshBasicMaterial({ color: 0x101010, wireframe: true, transparent: true, opacity: 0.35 })
        );
        wireCube.position.set(1.15, -0.85, 0.55);
        studioGroup.add(wireCube);

        // 4. Warm Paper Editorial Sheet
        const sheet = new THREE.Mesh(
          new THREE.BoxGeometry(1.3, 1.75, 0.04),
          new THREE.MeshStandardMaterial({ color: 0xf8f5ee, roughness: 0.85 })
        );
        sheet.position.set(-1.35, -0.7, -0.55);
        sheet.rotation.z = -0.14;
        studioGroup.add(sheet);

        // Lighting
        const light1 = new THREE.DirectionalLight(0xffffff, 1.15);
        light1.position.set(4, 6, 5);
        studioScene.add(light1);
        studioScene.add(new THREE.AmbientLight(0xffffff, 0.7));

        // Pointer drag orbit
        host.addEventListener('mousedown', e => { studioDrag.active = true; studioDrag.x = e.clientX; studioDrag.y = e.clientY; });
        window.addEventListener('mouseup', () => { studioDrag.active = false; });
        window.addEventListener('mousemove', e => {
          if (!studioDrag.active) return;
          studioDrag.rotY += (e.clientX - studioDrag.x) * 0.008;
          studioDrag.rotX += (e.clientY - studioDrag.y) * 0.006;
          studioDrag.x = e.clientX;
          studioDrag.y = e.clientY;
        });
      }

      studioCamera.aspect = w / h;
      studioCamera.updateProjectionMatrix();
      studioRenderer.setSize(w, h);
    }

    /* ========================================================================
       8. INTERACTIVE CREATIVE TECHNOLOGY PLAYGROUND (6 LIVE DEMOS)
       ======================================================================== */
    let pgRenderer, pgScene, pgCamera, pgActiveGroup;
    let pgMode = 'threejs';
    let pgExplodeFactor = 0.65;
    let pgTempMode = 'tungsten';
    let pgMouse = { x: 0, y: 0, drag: false, rotY: 0, rotX: 0.25, lx: 0, ly: 0 };

    function renderCreativeStackTabs() {
      const host = document.getElementById('creativeStackTabs');
      host.innerHTML = CONTENT_DATA.creativeStack.map(item => `
        <button class="stack-btn ${item.id === APP_STATE.activeStackId ? 'active' : ''}" onclick="selectCreativeStack('${item.id}')">
          <div style="font-family: var(--font-display); font-size: 1.15rem; font-weight: 500; color: var(--rc-ivory);">${item.tool}</div>
          <div style="font-size: 0.82rem; color: var(--rc-muted);">${item.role}</div>
        </button>
      `).join('');
    }

    function selectCreativeStack(id) {
      APP_STATE.activeStackId = id;
      pgMode = id;
      renderCreativeStackTabs();
      initPlaygroundScene(id);
    }

    function initPlaygroundScene(id) {
      const host = document.getElementById('playgroundCanvasHost');
      const controls = document.getElementById('playgroundControls');
      const item = CONTENT_DATA.creativeStack.find(s => s.id === id);
      if (!host || !item) return;

      document.getElementById('playgroundHudLabel').textContent = item.hudLabel;
      document.getElementById('playgroundHudDesc').textContent = item.hudDesc;
      host.innerHTML = '';
      controls.innerHTML = '';

      const w = host.clientWidth || 720;
      const h = host.clientHeight || 440;

      const is3D = ['threejs', 'unreal', 'blender'].includes(id);
      if (pgRenderer) {
        pgScene.traverse(object => {
          object.geometry?.dispose();
          object.material?.dispose();
        });
        pgRenderer.dispose();
        pgRenderer.forceContextLoss();
        pgRenderer = null;
        pgActiveGroup = null;
      }
      host.classList.toggle('unavailable', is3D && !canRender3D);
      if (is3D && !canRender3D) {
        document.getElementById('playgroundHudDesc').textContent = item.role + '. Enable WebGL for the interactive view.';
        return;
      }
      if (is3D) {
        pgScene = new THREE.Scene();
        pgCamera = new THREE.PerspectiveCamera(42, w / h, 0.1, 100);
        pgCamera.position.set(0, 1.2, 5.2);

        pgRenderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
        pgRenderer.setSize(w, h);
        pgRenderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        host.appendChild(pgRenderer.domElement);

        pgActiveGroup = new THREE.Group();
        pgScene.add(pgActiveGroup);

        const dirLight = new THREE.DirectionalLight(0xffffff, 1.3);
        dirLight.position.set(5, 6, 5);
        pgScene.add(dirLight);
        pgScene.add(new THREE.AmbientLight(0x555555, 0.9));

        if (id === 'threejs') {
          // Rotating Earth with Highlighted Geographic Nodes
          const sphere = new THREE.Mesh(
            new THREE.SphereGeometry(1.75, 32, 24),
            new THREE.MeshBasicMaterial({ color: 0xf1efe9, wireframe: true, transparent: true, opacity: 0.18 })
          );
          pgActiveGroup.add(sphere);

          const inner = new THREE.Mesh(
            new THREE.SphereGeometry(1.7, 32, 32),
            new THREE.MeshStandardMaterial({ color: 0x11141a, roughness: 0.85 })
          );
          pgActiveGroup.add(inner);

          // Highlighted city pins
          const coords = [
            [0.8, 0.5, 1.45], [-0.9, 0.7, 1.3], [1.2, -0.4, 1.2], [0.2, 1.3, 1.1], [-1.3, -0.5, 1.0]
          ];
          coords.forEach(c => {
            const pin = new THREE.Mesh(
              new THREE.SphereGeometry(0.065, 12, 12),
              new THREE.MeshBasicMaterial({ color: 0xff541f })
            );
            pin.position.set(c[0], c[1], c[2]);
            pgActiveGroup.add(pin);
          });

          controls.innerHTML = `<span class="meta-label">DRAG VIEWPORT TO ORBIT GLOBE</span>`;
        } else if (id === 'unreal') {
          // Procedural Brutalist Architectural Cityscape
          const gridHelper = new THREE.GridHelper(12, 24, 0xff541f, 0x262626);
          gridHelper.position.y = -1.1;
          pgActiveGroup.add(gridHelper);

          for (let x = -3; x <= 3; x++) {
            for (let z = -3; z <= 3; z++) {
              const dist = Math.hypot(x, z);
              const bh = Math.max(0.35, (3.2 - dist * 0.65) + Math.abs(Math.sin(x * 2.1 + z)) * 1.1);
              const box = new THREE.Mesh(
                new THREE.BoxGeometry(0.55, bh, 0.55),
                new THREE.MeshStandardMaterial({
                  color: (x === 0 && z === 0) ? 0xff541f : 0x222428,
                  roughness: 0.5,
                  metalness: 0.25
                })
              );
              box.position.set(x * 0.82, -1.1 + bh / 2, z * 0.82);
              pgActiveGroup.add(box);
            }
          }
          pgCamera.position.set(0, 2.4, 5.8);
          pgCamera.lookAt(0, 0, 0);
          controls.innerHTML = `<span class="meta-label">PROCEDURAL MASSING // DRAG TO ORBIT</span>`;
        } else if (id === 'blender') {
          // Exploded 3D Mechanical Cinema Lens Diagram
          const parts = [
            { r1: 0.95, r2: 0.95, h: 0.35, color: 0x222222, baseZ: -1.4 },
            { r1: 0.85, r2: 0.85, h: 0.12, color: 0xff541f, baseZ: -0.7 },
            { r1: 0.78, r2: 0.78, h: 0.25, color: 0xb9bdc2, baseZ: 0.0 },
            { r1: 0.88, r2: 0.82, h: 0.32, color: 0x2c2c2c, baseZ: 0.7 },
            { r1: 0.96, r2: 0.96, h: 0.16, color: 0xf1efe9, baseZ: 1.4 }
          ];
          parts.forEach((p, idx) => {
            const mesh = new THREE.Mesh(
              new THREE.CylinderGeometry(p.r1, p.r2, p.h, 32, 1, idx % 2 === 1),
              new THREE.MeshStandardMaterial({ color: p.color, wireframe: idx === 4, roughness: 0.4, metalness: 0.3 })
            );
            mesh.rotation.x = Math.PI / 2;
            mesh.userData.baseZ = p.baseZ;
            mesh.position.z = p.baseZ * pgExplodeFactor;
            pgActiveGroup.add(mesh);
          });
          controls.innerHTML = `
            <button class="control-chip" onclick="toggleExplode()">Toggle Explode View</button>
          `;
        }

        // Orbit interaction on 3D host
        const dom = pgRenderer.domElement;
        dom.onmousedown = e => { pgMouse.drag = true; pgMouse.lx = e.clientX; pgMouse.ly = e.clientY; };
        dom.onmousemove = e => {
          if (!pgMouse.drag) return;
          pgMouse.rotY += (e.clientX - pgMouse.lx) * 0.008;
          pgMouse.rotX += (e.clientY - pgMouse.ly) * 0.006;
          pgMouse.lx = e.clientX; pgMouse.ly = e.clientY;
        };
        dom.onmouseleave = dom.onmouseup = () => { pgMouse.drag = false; };
      } else {
        // 2D Interactive Canvas / SVG Modes: fusion, generative, orchestration
        pgRenderer = null;
        const canvas = document.createElement('canvas');
        canvas.id = 'pg2DCanvas';
        canvas.style.width = '100%';
        canvas.style.height = '100%';
        host.appendChild(canvas);

        canvas.onmousemove = e => {
          const r = canvas.getBoundingClientRect();
          pgMouse.x = (e.clientX - r.left) / r.width - 0.5;
          pgMouse.y = (e.clientY - r.top) / r.height - 0.5;
        };

        if (id === 'generative') {
          controls.innerHTML = `
            <button class="control-chip ${pgTempMode === 'tungsten' ? 'active' : ''}" onclick="setGenTemp('tungsten')">3200K Tungsten</button>
            <button class="control-chip ${pgTempMode === 'daylight' ? 'active' : ''}" onclick="setGenTemp('daylight')">5600K Daylight</button>
            <button class="control-chip ${pgTempMode === 'sodium' ? 'active' : ''}" onclick="setGenTemp('sodium')">Sodium Vapor</button>
          `;
        } else if (id === 'fusion') {
          controls.innerHTML = `<span class="meta-label">MOVE CURSOR ACROSS CANVAS FOR 5-LAYER PARALLAX</span>`;
        } else if (id === 'orchestration') {
          controls.innerHTML = `<span class="meta-label">REAL-TIME DATA PACKETS FLOWING ACROSS 5 NODES</span>`;
        }
      }
    }

    function toggleExplode() {
      pgExplodeFactor = pgExplodeFactor < 1 ? 1.15 : 0.25;
    }

    function setGenTemp(mode) {
      pgTempMode = mode;
      initPlaygroundScene('generative');
    }

    function drawPlayground2D(t) {
      const canvas = document.getElementById('pg2DCanvas');
      if (!canvas || APP_STATE.currentRoute !== 'studio') return;
      const rect = canvas.getBoundingClientRect();
      if (rect.width === 0) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      if (canvas.width !== Math.floor(rect.width * dpr)) {
        canvas.width = Math.floor(rect.width * dpr);
        canvas.height = Math.floor(rect.height * dpr);
      }
      const ctx = canvas.getContext('2d');
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const w = rect.width, h = rect.height;
      ctx.fillStyle = '#08080A';
      ctx.fillRect(0, 0, w, h);

      if (pgMode === 'fusion') {
        // 5-layer vector landscape with cursor parallax
        for (let layer = 0; layer < 5; layer++) {
          const depth = (layer + 1) * 14;
          const ox = pgMouse.x * depth * 2.2;
          const oy = pgMouse.y * depth * 1.1;
          ctx.beginPath();
          const base = h * (0.38 + layer * 0.11) + oy;
          ctx.moveTo(-40, h + 20);
          for (let x = -40; x <= w + 40; x += 24) {
            const ridge = Math.sin((x + ox) * 0.01 + layer * 1.4) * (28 + layer * 5) + Math.cos((x + ox) * 0.025) * 10;
            ctx.lineTo(x, base + ridge);
          }
          ctx.lineTo(w + 40, h + 20);
          ctx.closePath();
          ctx.fillStyle = `rgba(${20 + layer * 10}, ${22 + layer * 9}, ${26 + layer * 8}, 0.92)`;
          ctx.fill();
          ctx.strokeStyle = layer === 2 ? '#FF541F' : 'rgba(241, 239, 233, 0.25)';
          ctx.lineWidth = layer === 2 ? 1.6 : 1;
          ctx.stroke();
        }
      } else if (pgMode === 'generative') {
        // Lighting & Atmosphere Art-Direction Matrix
        const palettes = {
          tungsten: ['#FF541F', '#5E2B18', '#0C0A09'],
          daylight: ['#A8C6DF', '#25394A', '#0A0D10'],
          sodium: ['#FFB347', '#4D3314', '#0C0A08']
        };
        const pal = palettes[pgTempMode] || palettes.tungsten;
        const gx = w * (0.5 + pgMouse.x * 0.45);
        const gy = h * (0.45 + pgMouse.y * 0.45);
        const grad = ctx.createRadialGradient(gx, gy, 12, w * 0.5, h * 0.5, w * 0.65);
        grad.addColorStop(0, pal[0]);
        grad.addColorStop(0.45, pal[1]);
        grad.addColorStop(1, pal[2]);
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, w, h);

        // Rule-of-thirds viewfinder & focal frame
        ctx.strokeStyle = 'rgba(241, 239, 233, 0.28)';
        ctx.lineWidth = 1;
        ctx.strokeRect(w * 0.14, h * 0.14, w * 0.72, h * 0.72);
        ctx.fillStyle = '#F1EFE9';
        ctx.font = '11px JetBrains Mono';
        ctx.fillText(`LOOK-DEV // ${pgTempMode.toUpperCase()} // 35MM ANAMORPHIC`, w * 0.16, h * 0.2);
      } else if (pgMode === 'orchestration') {
        // Animated Production Pipeline DAG
        const nodes = [
          { x: w * 0.14, y: h * 0.5, label: '01 RESEARCH', sub: 'Geospatial + Data' },
          { x: w * 0.34, y: h * 0.32, label: '02 STORY', sub: 'Beat Architecture' },
          { x: w * 0.34, y: h * 0.68, label: '03 VISUAL DEV', sub: 'Lighting + Style' },
          { x: w * 0.62, y: h * 0.5, label: '04 3D / FUSION', sub: 'Scene Assembly' },
          { x: w * 0.86, y: h * 0.5, label: '05 MASTER', sub: '4K Documentary' }
        ];
        const edges = [[0, 1], [0, 2], [1, 3], [2, 3], [3, 4]];

        edges.forEach(([aIdx, bIdx], i) => {
          const a = nodes[aIdx], b = nodes[bIdx];
          ctx.strokeStyle = 'rgba(241, 239, 233, 0.22)';
          ctx.lineWidth = 1.2;
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();

          // Pulsing packet
          const prog = (t * 0.45 + i * 0.23) % 1;
          const px = a.x + (b.x - a.x) * prog;
          const py = a.y + (b.y - a.y) * prog;
          ctx.fillStyle = '#FF541F';
          ctx.beginPath(); ctx.arc(px, py, 4, 0, Math.PI * 2); ctx.fill();
        });

        nodes.forEach(n => {
          ctx.fillStyle = '#141416';
          ctx.strokeStyle = 'rgba(241, 239, 233, 0.35)';
          ctx.fillRect(n.x - 62, n.y - 26, 124, 52);
          ctx.strokeRect(n.x - 62, n.y - 26, 124, 52);
          ctx.fillStyle = '#F1EFE9';
          ctx.font = '600 11px JetBrains Mono';
          ctx.fillText(n.label, n.x - 50, n.y - 4);
          ctx.fillStyle = '#858585';
          ctx.font = '10px Inter';
          ctx.fillText(n.sub, n.x - 50, n.y + 14);
        });
      }
    }

    /* ========================================================================
       9. STUDIO BOOK INTERACTIVITY, ECOSYSTEM & JOURNAL RENDERERS
       ======================================================================== */
    function renderBookComponents() {
      selectBookSpread(0);

      // TOC Accordion
      const tocHost = document.getElementById('bookTocHost');
      tocHost.innerHTML = CONTENT_DATA.bookToc.map((ch, idx) => `
        <div class="toc-item ${idx === 0 ? 'open' : ''}">
          <button class="toc-trigger" onclick="this.parentElement.classList.toggle('open')">
            <span><span class="meta-label" style="color: var(--rc-orange); margin-right: 0.75rem;">${ch.num}</span>${ch.title}</span>
            <span class="meta-label">+</span>
          </button>
          <div class="toc-content">${ch.detail}</div>
        </div>
      `).join('');

      // Ecosystem Catalog
      const ecoHost = document.getElementById('ecosystemGrid');
      ecoHost.innerHTML = CONTENT_DATA.studioEcosystem.map(p => `
        <article class="product-card">
          <div class="product-cover" style="background: ${p.bg}; color: ${p.fg};">
            <div style="display: flex; justify-content: space-between; font-family: var(--font-mono); font-size: 0.65rem; opacity: 0.72;">
              <span>${p.vol}</span>
              <span style="color: ${p.accent};">●</span>
            </div>
            <div>
              <div style="width: 24px; height: 2px; background: ${p.accent}; margin-bottom: 0.75rem;"></div>
              <div style="font-family: var(--font-display); font-size: 1.35rem; line-height: 1.05; font-weight: 600;">${p.title}</div>
            </div>
            <div style="font-family: var(--font-mono); font-size: 0.62rem; opacity: 0.65; text-transform: uppercase;">
              STUDIO OF ONE
            </div>
          </div>
          <div class="product-info">
            <span class="status-badge" style="color: ${p.flagship ? 'var(--rc-orange)' : 'var(--so-muted)'};">${p.status}</span>
            <div style="font-size: 0.92rem; color: var(--so-muted); margin-top: 0.25rem;">${p.subtitle}</div>
            <div style="margin-top: auto; padding-top: 0.85rem;">
              <button class="meta-label" style="color: var(--so-carbon); text-decoration: underline;"
                onclick="${p.flagship ? "document.getElementById('flagshipBookSection').scrollIntoView({behavior:'smooth'})" : "scrollToNewsletter()"}">
                ${p.flagship ? 'Inspect Flagship →' : 'Get studio updates →'}
              </button>
            </div>
          </div>
        </article>
      `).join('');
    }

    function selectBookSpread(idx, btnEl = null) {
      if (btnEl) {
        document.querySelectorAll('.spread-tab').forEach(b => b.classList.remove('active'));
        btnEl.classList.add('active');
      }
      const sp = CONTENT_DATA.bookSpreads[idx];
      document.getElementById('spreadContentHost').innerHTML = `
        <div style="display: flex; justify-content: space-between; margin-bottom: 1rem;">
          <span style="font-family: var(--font-display); font-weight: 600; font-size: 1.15rem;">${sp.title}</span>
          <span class="meta-label">${sp.subtitle}</span>
        </div>
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1.5rem; font-size: 0.92rem; color: #363532; border-top: 1px solid var(--so-border-light); padding-top: 1rem;">
          <p>${sp.left}</p>
          <p style="border-left: 1px solid var(--so-border-light); padding-left: 1.25rem; color: var(--so-muted);">${sp.right}</p>
        </div>
      `;
    }

    function renderJournalList() {
      const { articles } = CONTENT_DATA;
      document.getElementById('journalListHost').innerHTML = articles.filter(article => article.url).map(article => `
        <a class="journal-list-item reveal" href="${article.url}">
          <div class="meta-label">
            <div style="color: var(--rc-orange);">${article.category}</div>
            <div style="margin-top: 0.35rem;">${article.date}</div>
          </div>
          <div>
            <h2 class="display-md journal-row-title" style="margin-bottom: 0.6rem;">${article.title}</h2>
            <p style="color: var(--rc-muted); max-width: 62ch; font-size: 0.95rem;">${article.excerpt}</p>
          </div>
          <span class="meta-label" style="color: var(--rc-ivory);">Read on Substack ↗</span>
        </a>
      `).join('');
      document.getElementById('journalConcepts').innerHTML = articles.map((article, index) => article.url ? '' : `
        <article class="journal-concept-card reveal">
          <img src="./assets/${article.image}" width="1100" height="619" alt="" loading="lazy" decoding="async" />
          <div class="film-meta-body">
            <div class="meta-label" style="color: var(--rc-orange);">${article.category} · Essay concept</div>
            <h3 class="film-title"><button class="card-action" onclick="openEssayConcept(${index})">${article.title}</button></h3>
            <p class="film-excerpt">${article.excerpt}</p>
          </div>
        </article>
      `).join('');
    }

    function mountNewsletter(hostId) {
      document.getElementById(hostId).innerHTML = `
        <div class="container">
          <div class="newsletter-box reveal">
            <div>
              <div class="meta-label" style="color: var(--rc-orange); margin-bottom: 0.75rem;">The Dispatch</div>
              <h2 class="display-xl">STAY CURIOUS.</h2>
              <p style="color: var(--muted); max-width: 38ch; margin-top: 1rem;">Get new films, essays and notes on how I make them.</p>
            </div>
            <div class="publication-links">
              <a class="btn btn-accent" href="https://chasepremone.substack.com/subscribe">Subscribe on Substack ↗</a>
              <a class="btn btn-outline" href="https://chasepremone.substack.com/">Read the Dispatch ↗</a>
            </div>
          </div>
        </div>
      `;
    }

    function openModal(html) {
      const modal = document.getElementById('globalModal');
      document.getElementById('globalModalBody').innerHTML = html;
      if (!modal.open) modal.showModal();
    }

    function closeModal() {
      const modal = document.getElementById('globalModal');
      if (!modal.open) return;
      modal.close();
      document.getElementById('globalModalBody').replaceChildren();
    }

    function openFilmModal(filmId) {
      const film = CONTENT_DATA.films.find(item => item.id === filmId);
      if (!film) return;
      const media = film.youtube
        ? `<iframe class="screening-frame ${film.portrait ? 'portrait' : ''}" src="https://www.youtube-nocookie.com/embed/${film.youtube}?cc_load_policy=1&playsinline=1" title="${film.title}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>`
        : `<img class="concept-modal-image" src="./assets/${film.image}" alt="" />`;
      openModal(`
        <p class="meta-label" style="color: var(--rc-orange); margin-bottom: 0.5rem;">${film.youtube ? 'Screening room' : 'Film concept · Generated artwork'}</p>
        <h2 class="display-lg" id="modalTitle" style="margin-bottom: 1.5rem;">${film.title}</h2>
        ${media}
        <p style="margin-bottom: 1.25rem;">${film.excerpt}</p>
        ${film.youtube ? `<a class="btn btn-outline" href="https://www.youtube.com/watch?v=${film.youtube}">Watch on YouTube ↗</a>` : ''}
      `);
    }

    function openEssayConcept(index) {
      const article = CONTENT_DATA.articles[index];
      if (!article || article.url) return;
      openModal(`
        <p class="meta-label" style="color: var(--rc-orange); margin-bottom: 0.5rem;">Essay concept · Generated artwork</p>
        <h2 class="display-lg" id="modalTitle" style="margin-bottom: 1.5rem;">${article.title}</h2>
        <img class="concept-modal-image" src="./assets/${article.image}" alt="" />
        <p>${article.pitch}</p>
      `);
    }

    function openBookPreviewModal() {
      openModal(`
        <p class="meta-label" style="color: var(--rc-orange); margin-bottom: 0.5rem;">Studio of One · Chapter 01 sample</p>
        <h2 class="display-lg" id="modalTitle" style="margin-bottom: 1.25rem;">Beyond the Prompt</h2>
        <div style="padding: clamp(1rem, 4vw, 2rem); background: #F3F0E9; color: #101010; line-height: 1.75;">
          <h3 class="display-md" style="margin-bottom: 1rem;">One sentence, three pictures</h3>
          <p>The narration says, “Two routes meet before the bag reaches its gate.” A real clip can establish that the space exists and show what it feels like. A vector diagram can keep the two paths legible through the merge. A reconstructed conveyor hall can give the audience a sense of scale. Each picture performs a different job, even when the script stays the same.</p>
        </div>
      `);
    }

    let revealObserver;

    function observeReveals() {
      const els = document.querySelectorAll('.page-view.active .reveal:not(.visible)');
      if (APP_STATE.reducedMotion || !('IntersectionObserver' in window)) {
        els.forEach(el => el.classList.add('visible'));
        return;
      }
      revealObserver?.disconnect();
      revealObserver = new IntersectionObserver(entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            revealObserver.unobserve(entry.target);
          }
        });
      }, { threshold: 0.12 });
      els.forEach(el => revealObserver.observe(el));
    }

    function handleScroll() {
      const nav = document.getElementById('globalNav');
      nav.classList.toggle('scrolled', window.scrollY > 36);

      // Adaptive navigation color when scrolling over light/dark sections
      if (APP_STATE.currentRoute === 'home') {
        const trans = document.getElementById('studioTransitionSection');
        if (trans) {
          const r = trans.getBoundingClientRect();
          const inLight = r.top <= 72 && r.bottom >= 72;
          updateNavTheme(inLight ? 'light' : 'dark');
        }
      } else if (APP_STATE.currentRoute === 'studio') {
        const pg = document.getElementById('creativeStackSection');
        if (pg) {
          const r = pg.getBoundingClientRect();
          const inDark = r.top <= 72 && r.bottom >= 72;
          updateNavTheme(inDark ? 'dark' : 'light');
        }
      }
    }

    function isInViewport(id) {
      const rect = document.getElementById(id).getBoundingClientRect();
      return rect.bottom > 0 && rect.top < window.innerHeight;
    }

    function animate() {
      requestAnimationFrame(animate);
      domainTime += APP_STATE.reducedMotion ? 0 : 0.015;

      // 1. Homepage Hero 3D
      if (heroRenderer && heroEarthGroup && APP_STATE.currentRoute === 'home' && isInViewport('heroSection')) {
        if (!APP_STATE.reducedMotion) {
          heroEarthGroup.rotation.y += 0.0018;
          heroEarthGroup.rotation.x += (heroMouse.y * 0.15 - heroEarthGroup.rotation.x) * 0.03;
        }
        heroRenderer.render(heroScene, heroCamera);
      }

      // 2. Domain Visual & Philosophy Network
      if (APP_STATE.currentRoute === 'home') {
        if (isInViewport('domainVisualCanvas')) drawDomainVisual();
        if (isInViewport('philosophyCanvas')) drawPhilosophyNetwork(domainTime);
      }

      // 3. Studio of One 3D Hero & Creative Stack Playground
      if (APP_STATE.currentRoute === 'studio') {
        if (studioRenderer && studioGroup && isInViewport('studioHero3DHost')) {
          if (!studioDrag.active && !APP_STATE.reducedMotion) {
            studioDrag.rotY += 0.003;
          }
          studioGroup.rotation.y += (studioDrag.rotY - studioGroup.rotation.y) * 0.08;
          studioGroup.rotation.x += (studioDrag.rotX - studioGroup.rotation.x) * 0.08;
          studioRenderer.render(studioScene, studioCamera);
        }

        if (!isInViewport('playgroundCanvasHost')) return;
        if (pgRenderer && pgActiveGroup) {
          if (!pgMouse.drag && !APP_STATE.reducedMotion) {
            pgMouse.rotY += 0.004;
          }
          pgActiveGroup.rotation.y += (pgMouse.rotY - pgActiveGroup.rotation.y) * 0.08;
          pgActiveGroup.rotation.x += (pgMouse.rotX - pgActiveGroup.rotation.x) * 0.08;
          if (pgMode === 'blender') {
            pgActiveGroup.children.forEach(m => {
              if (m.userData.baseZ !== undefined) {
                m.position.z += (m.userData.baseZ * pgExplodeFactor - m.position.z) * 0.08;
              }
            });
          }
          pgRenderer.render(pgScene, pgCamera);
        } else {
          drawPlayground2D(domainTime);
        }
      }
    }

    /* ========================================================================
       13. BOOTSTRAP ON WINDOW LOAD
       ======================================================================== */
    renderHomeFilms();
    renderDomains();
    renderBookComponents();
    renderCreativeStackTabs();
    renderJournalList();
    mountNewsletter('homeNewsletterHost');
    mountNewsletter('studioNewsletterHost');
    prepare3D();
    renderRoute(location.hash.slice(1));
    window.addEventListener('hashchange', () => renderRoute(location.hash.slice(1), true));
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', () => {
      resizeHero3D();
      if (APP_STATE.currentRoute === 'studio') {
        initStudioHero3D();
        const host = document.getElementById('playgroundCanvasHost');
        if (pgRenderer && host.clientHeight) {
          pgCamera.aspect = host.clientWidth / host.clientHeight;
          pgCamera.updateProjectionMatrix();
          pgRenderer.setSize(host.clientWidth, host.clientHeight);
        }
      }
    });
    window.addEventListener('keydown', event => {
      if (event.key === 'Escape' && APP_STATE.menuOpen && !document.getElementById('globalModal').open) {
        toggleEditorialMenu(false);
        document.getElementById('menuToggleBtn').focus();
      }
    });
    const modal = document.getElementById('globalModal');
    modal.addEventListener('click', event => {
      if (event.target === modal) closeModal();
    });
    modal.addEventListener('cancel', event => {
      event.preventDefault();
      closeModal();
    });
    animate();
