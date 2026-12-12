let pgRenderer, pgScene, pgCamera, pgActiveGroup;
let pgMode = 'threejs';
let pgExplodeFactor = 0.65;
let pgTempMode = 'tungsten';
let pgMouse = { x: 0, y: 0, drag: false, rotY: 0, rotX: 0.25, lx: 0, ly: 0 };

function renderCreativeStackTabs() {
  const host = document.getElementById('creativeStackTabs');
  host.innerHTML = CONTENT_DATA.creativeStack
    .map(
      (item) => `
        <button class="stack-btn ${item.id === pgMode ? 'active' : ''}" onclick="selectCreativeStack('${item.id}')">
          <div style="font-family: var(--font-display); font-size: 1.15rem; font-weight: 500; color: var(--rc-ivory);">${item.tool}</div>
          <div style="font-size: 0.82rem; color: var(--rc-muted);">${item.role}</div>
        </button>
      `,
    )
    .join('');
}

function selectCreativeStack(id) {
  pgMode = id;
  if (!document.querySelector('.stack-btn')) renderCreativeStackTabs();
  document.querySelectorAll('.stack-btn').forEach((button, i) => {
    const chosen = CONTENT_DATA.creativeStack[i].id === id;
    button.classList.toggle('active', chosen);
    button.setAttribute('aria-pressed', chosen);
  });
  initPlaygroundScene(id);
}

function initPlaygroundScene(id) {
  const host = document.getElementById('playgroundCanvasHost');
  const controls = document.getElementById('playgroundControls');
  const item = CONTENT_DATA.creativeStack.find((s) => s.id === id);
  if (!host || !item) return;

  document.getElementById('playgroundHudLabel').textContent = item.hudLabel;
  document.getElementById('playgroundHudDesc').textContent = item.hudDesc;
  host.innerHTML = '';
  controls.innerHTML = '';

  const w = host.clientWidth || 720;
  const h = host.clientHeight || 440;

  const is3D = ['threejs', 'unreal', 'blender'].includes(id);
  if (pgRenderer) {
    pgScene.traverse((object) => {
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
    document.getElementById('playgroundHudDesc').textContent =
      item.role + '. Enable WebGL for the interactive view.';
    return;
  }
  if (is3D) {
    pgScene = new THREE.Scene();
    pgCamera = new THREE.PerspectiveCamera(42, w / h, 0.1, 100);
    pgCamera.position.set(0, 0, 5.8);
    pgMouse.rotY = id === 'blender' ? -1.06 : 0.4;
    pgMouse.rotX = id === 'blender' ? -0.26 : 0.13;
    pgExplodeFactor = 1.16;

    pgRenderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    pgRenderer.setSize(w, h);
    pgRenderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    host.appendChild(pgRenderer.domElement);

    pgActiveGroup = new THREE.Group();
    pgScene.add(pgActiveGroup);
    pgCamera.zoom = Math.min(1, pgCamera.aspect * 0.95);
    pgCamera.updateProjectionMatrix();

    const dirLight = new THREE.DirectionalLight(0xffffff, 1.3);
    dirLight.position.set(5, 6, 5);
    pgScene.add(dirLight);
    pgScene.add(new THREE.AmbientLight(0x555555, 0.9));

    if (id === 'threejs') {
      // Rotating Earth with Highlighted Geographic Nodes
      const sphere = new THREE.Mesh(
        new THREE.SphereGeometry(1.75, 32, 24),
        new THREE.MeshBasicMaterial({
          color: 0xf1efe9,
          wireframe: true,
          transparent: true,
          opacity: 0.18,
        }),
      );
      pgActiveGroup.add(sphere);

      const inner = new THREE.Mesh(
        new THREE.SphereGeometry(1.7, 32, 32),
        new THREE.MeshStandardMaterial({ color: 0x11141a, roughness: 0.85 }),
      );
      pgActiveGroup.add(inner);

      // Highlighted city pins
      const coords = [
        [0.8, 0.5, 1.45],
        [-0.9, 0.7, 1.3],
        [1.2, -0.4, 1.2],
        [0.2, 1.3, 1.1],
        [-1.3, -0.5, 1.0],
      ];
      coords.forEach((c) => {
        const pin = new THREE.Mesh(
          new THREE.SphereGeometry(0.065, 12, 12),
          new THREE.MeshBasicMaterial({ color: 0xff541f }),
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
          const bh = Math.max(0.35, 3.2 - dist * 0.65 + Math.abs(Math.sin(x * 2.1 + z)) * 1.1);
          const box = new THREE.Mesh(
            new THREE.BoxGeometry(0.55, bh, 0.55),
            new THREE.MeshStandardMaterial({
              color: x === 0 && z === 0 ? 0xff541f : 0x222428,
              roughness: 0.5,
              metalness: 0.25,
            }),
          );
          box.position.set(x * 0.82, -1.1 + bh / 2, z * 0.82);
          pgActiveGroup.add(box);
        }
      }
      pgCamera.position.set(0, 4.3, 9.6);
      pgCamera.lookAt(0, 0, 0);
      controls.innerHTML = `<span class="meta-label">PROCEDURAL MASSING // DRAG TO ORBIT</span>`;
    } else if (id === 'blender') {
      // Exploded 3D Mechanical Cinema Lens Diagram
      const rim = new THREE.DirectionalLight(0xb2deff, 1.75);
      rim.position.set(-4, 3, -4);
      pgScene.add(rim);
      const front = new THREE.DirectionalLight(0xffffff, 0.75);
      front.position.set(1, -2, 3);
      pgScene.add(front);
      for (let i = -3; i <= 3; i++) {
        const group = new THREE.Group();
        group.userData.baseZ = i * 0.55;
        group.position.z = group.userData.baseZ * pgExplodeFactor;
        const radius = [0.72, 0.86, 0.78, 0.75, 0.81, 0.89, 0.99][i + 3];
        const isGlass = i === 1 || i === -1;
        const metal = new THREE.MeshStandardMaterial({
          color: i === -2 ? 0xff531b : 0x575d62,
          roughness: 0.36,
          metalness: 0.61,
        });
        const ring = new THREE.Mesh(new THREE.TorusGeometry(radius, 0.055, 16, 96), metal);
        group.add(ring);
        if (isGlass) {
          const glass = new THREE.Mesh(
            new THREE.SphereGeometry(radius, 64, 20),
            new THREE.MeshPhongMaterial({
              color: 0x385d7a,
              specular: 0xabdfef,
              shininess: 14,
              transparent: true,
              opacity: 0.76,
            }),
          );
          glass.scale.z = 0.22;
          group.add(glass);
        } else {
          const barrel = new THREE.Mesh(
            new THREE.CylinderGeometry(radius, radius, 0.2, 96, 1, true),
            new THREE.MeshStandardMaterial({ color: 0x373a3e, side: THREE.DoubleSide, roughness: 0.62 }),
          );
          barrel.rotation.x = Math.PI / 2;
          barrel.position.z = -0.1;
          group.add(barrel);
          const back = ring.clone();
          back.position.z = -0.2;
          group.add(back);
          if (i === 3 || i === -3) {
            const edges = new THREE.EdgesGeometry(
              new THREE.CylinderGeometry(radius + 0.015, radius + 0.015, 0.13, 80, 1, true),
              1,
            );
            const marks = new THREE.LineSegments(edges, new THREE.LineBasicMaterial({ color: 0xbfc1bd }));
            marks.rotation.x = Math.PI / 2;
            marks.position.z = -0.1;
            group.add(marks);
          }
        }
        pgActiveGroup.add(group);
      }
      controls.innerHTML = `
            <button class="control-chip" onclick="toggleExplode()">Assemble lens</button>
          `;
    }

    // Orbit interaction on 3D host
    const dom = pgRenderer.domElement;
    dom.onpointerdown = (e) => {
      pgMouse.drag = true;
      pgMouse.lx = e.clientX;
      pgMouse.ly = e.clientY;
    };
    dom.onpointermove = (e) => {
      if (!pgMouse.drag) return;
      pgMouse.rotY += (e.clientX - pgMouse.lx) * 0.008;
      pgMouse.rotX += (e.clientY - pgMouse.ly) * 0.006;
      pgMouse.lx = e.clientX;
      pgMouse.ly = e.clientY;
    };
    dom.onpointerleave = dom.onpointerup = () => {
      pgMouse.drag = false;
    };
  } else {
    // 2D Interactive Canvas / SVG Modes: fusion, generative, orchestration
    pgRenderer = null;
    const canvas = document.createElement('canvas');
    canvas.id = 'pg2DCanvas';
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    host.appendChild(canvas);

    canvas.onpointermove = (e) => {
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
  pgExplodeFactor = pgExplodeFactor < 1 ? 1.16 : 0.54;
  document.querySelector('#playgroundControls button').textContent =
    pgExplodeFactor < 1 ? 'Separate elements' : 'Assemble lens';
}

function setGenTemp(mode) {
  pgTempMode = mode;
  initPlaygroundScene('generative');
}

function drawPlayground2D(t) {
  const canvas = document.getElementById('pg2DCanvas');
  if (!canvas) return;
  const rect = canvas.getBoundingClientRect();
  if (rect.width === 0) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  if (canvas.width !== Math.floor(rect.width * dpr) || canvas.height !== Math.floor(rect.height * dpr)) {
    canvas.width = Math.floor(rect.width * dpr);
    canvas.height = Math.floor(rect.height * dpr);
  }
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const w = rect.width,
    h = rect.height;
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
        const ridge =
          Math.sin((x + ox) * 0.01 + layer * 1.4) * (28 + layer * 5) + Math.cos((x + ox) * 0.025) * 10;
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
      sodium: ['#FFB347', '#4D3314', '#0C0A08'],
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
    ctx.font = '11px Mono';
    ctx.fillText(`LOOK-DEV // ${pgTempMode.toUpperCase()} // 35MM ANAMORPHIC`, w * 0.1, h * 0.2, w * 0.8);
  } else if (pgMode === 'orchestration') {
    // Animated Production Pipeline DAG
    const nodes = [
      { x: w * 0.14, y: h * 0.5, label: '01 RESEARCH', sub: 'Geospatial + Data' },
      { x: w * 0.34, y: h * 0.32, label: '02 STORY', sub: 'Beat Architecture' },
      { x: w * 0.34, y: h * 0.68, label: '03 VISUAL DEV', sub: 'Lighting + Style' },
      { x: w * 0.62, y: h * 0.5, label: '04 3D / FUSION', sub: 'Scene Assembly' },
      { x: w * 0.86, y: h * 0.5, label: '05 MASTER', sub: '4K Documentary' },
    ];
    if (w < 585) {
      const positions = [
        [0.5, 0.12],
        [0.25, 0.38],
        [0.75, 0.38],
        [0.5, 0.64],
        [0.5, 0.89],
      ];
      nodes.forEach((n, i) => {
        n.x = w * positions[i][0];
        n.y = h * positions[i][1];
      });
    }
    const edges = [
      [0, 1],
      [0, 2],
      [1, 3],
      [2, 3],
      [3, 4],
    ];

    edges.forEach(([aIdx, bIdx], i) => {
      const a = nodes[aIdx],
        b = nodes[bIdx];
      ctx.strokeStyle = 'rgba(241, 239, 233, 0.22)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();

      // Pulsing packet
      const prog = (t * 0.45 + i * 0.23) % 1;
      const px = a.x + (b.x - a.x) * prog;
      const py = a.y + (b.y - a.y) * prog;
      ctx.fillStyle = '#FF541F';
      ctx.beginPath();
      ctx.arc(px, py, 4, 0, Math.PI * 2);
      ctx.fill();
    });

    nodes.forEach((n) => {
      ctx.fillStyle = '#141416';
      ctx.strokeStyle = 'rgba(241, 239, 233, 0.35)';
      ctx.fillRect(n.x - 62, n.y - 26, 124, 52);
      ctx.strokeRect(n.x - 62, n.y - 26, 124, 52);
      ctx.fillStyle = '#F1EFE9';
      ctx.font = '600 11px Mono';
      ctx.fillText(n.label, n.x - 50, n.y - 4);
      ctx.fillStyle = '#858585';
      ctx.font = '10px Inter';
      ctx.fillText(n.sub, n.x - 50, n.y + 14);
    });
  }
}

let canRender3D;
function startLab() {
  canRender3D = Boolean(document.createElement('canvas').getContext('webgl'));
  selectCreativeStack(canRender3D ? 'blender' : 'fusion');
  const host = document.getElementById('playgroundCanvasHost');
  const watchSize = new ResizeObserver(() => {
    if (!pgRenderer || !host.clientHeight) return;
    pgCamera.aspect = host.clientWidth / host.clientHeight;
    pgCamera.zoom = Math.min(1, pgCamera.aspect * 0.95);
    pgCamera.updateProjectionMatrix();
    pgRenderer.setSize(host.clientWidth, host.clientHeight);
  });
  watchSize.observe(host);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  let frame,
    t = 0;
  function draw() {
    if (!host.isConnected) return;
    frame = requestAnimationFrame(draw);
    if (!reduce.matches) t += 0.015;
    if (!pgRenderer) return drawPlayground2D(t);
    if (!pgMouse.drag && !reduce.matches) pgMouse.rotY += 0.004;
    const a = reduce.matches ? 1 : 0.08;
    pgActiveGroup.rotation.y += (pgMouse.rotY - pgActiveGroup.rotation.y) * a;
    pgActiveGroup.rotation.x += (pgMouse.rotX - pgActiveGroup.rotation.x) * a;
    if (pgMode === 'blender')
      pgActiveGroup.children.forEach((o) => {
        o.position.z += (o.userData.baseZ * pgExplodeFactor - o.position.z) * a;
      });
    pgRenderer.render(pgScene, pgCamera);
  }
  draw();
  return () => {
    cancelAnimationFrame(frame);
    watchSize.disconnect();
    if (pgRenderer) {
      pgScene.traverse((o) => {
        o.geometry?.dispose();
        o.material?.dispose();
      });
      pgRenderer.dispose();
      pgRenderer.forceContextLoss();
    }
    pgRenderer = pgActiveGroup = pgScene = pgCamera = null;
  };
}
