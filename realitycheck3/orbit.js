// Orthographic globe. The shader and the locator share a tilted geographic camera.
const Orbit = (() => {
  const sphere = document.querySelector('#sphere'),
    earth = document.querySelector('#earth');
  const routes = document.querySelector('#routes'),
    stars = document.querySelector('#stars');
  const pin = document.querySelector('#beacon'),
    sky = document.querySelector('#sky');
  const ctx = routes.getContext('2d');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const rad = Math.PI / 180,
    tilt = -13 * rad,
    c = Math.cos(tilt),
    s = Math.sin(tilt);
  const fragment = `
    precision highp float;
    varying vec2 pos;
    uniform sampler2D night,cloud;
    uniform vec2 camera;

    const float pi = 3.14159265;
    float noise(vec2 p) {
      vec3 a=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
      a+=dot(a,a.yzx+33.33);
      return fract((a.x+a.y)*a.z);
    }
    void main(){
      vec2 p=pos*1.26;
      float r=length(p);
      vec2 dir=p/max(.001,r);
      vec2 sun=normalize(vec2(-.68,.74));
      float exposure=max(0.,dot(dir,sun));
      float incidence=pow(exposure,9.);
      float h=abs(1.-r);
      vec2 flare=p-sun;
      float d=length(flare);
      float z=sqrt(max(0.,1.-r*r));
      vec3 amber=vec3(1.,.312,.068);
      vec3 gold=vec3(1.,.66,.32);
      vec3 blue=vec3(.28,.52,1.);
      vec3 col=vec3(0.);
      float alpha=1.;
      float grain=noise(gl_FragCoord.xy);
      if(r<1.){
        // Undo the roll and camera latitude to recover the map coordinates.
        vec2 q=mat2(.97437,-.224951,.224951,.97437)*p;
        float ca=cos(camera.y),sa=sin(camera.y);
        float lat=asin(clamp(q.y*ca+z*sa,-1.,1.));
        float lon=atan(q.x,z*ca-q.y*sa)+camera.x;
        vec2 uv=vec2(lon/(2.*pi)+.5,.5-lat/pi);
        vec3 data=texture2D(night,uv).rgb;
        float coast=smoothstep(.065,.24,data.b);
        float lamps=max(0.,data.r-.052-coast*.064);
        float structure=clamp((data.b-.073)*5.4,0.,1.);
        float mist=texture2D(cloud,uv).r;
        float wisps=texture2D(cloud,uv*vec2(2.9,3.4)+.2).r;
        float clouds=pow(mist,1.5)*(.46+.94*wisps);
        float light=max(0.,dot(p,sun));
        float day=smoothstep(.21,1.,light);
        float twilight=smoothstep(.58,1.,light);
        float horizon=pow(1.-z,3.);
        vec3 sea=vec3(.009,.026,.047);
        vec3 land=vec3(.07,.105,.15)*structure;
        col=(sea+land)*(.62+day*1.48);
        col+=vec3(.49,.64,.86)*clouds*(.16+.78*day);
        col+=vec3(.24,.46,.81)*pow(light,3.)*(.16+clouds*.36);
        col+=mix(amber,vec3(1.,.74,.41),smoothstep(.0,.56,lamps))*
          (2.12*pow(lamps,1.05)+.3*sqrt(lamps))*(1.-twilight*.85)*(1.-.34*clouds);
        col+=blue*(.135+.42*exposure)*horizon;
        col+=vec3(.58,.8,1.)*exp(-h*100.)*(.14+.82*exposure);
        col+=gold*(.05+clouds)*twilight*.66;
        col+=vec3(grain-.5)*(.022+.05*day);
      } else {
        float k=.16+.84*exposure;
        col=blue*(.42*exp(-h*65.)+.15*exp(-h*20.))*k;
        col+=amber*incidence*(.7*exp(-h*17.)+.28*exp(-h*6.));
        alpha=exp(-h*80.);
      }
      col+=vec3(.9,.98,1.)*(.18+exposure*.56)*exp(-h*330.);
      col+=incidence*(amber*1.34*exp(-h*42.)+gold*1.5*exp(-h*145.));
      col+=amber*.36*exp(-d*6.)+gold*.63*exp(-d*15.)+vec3(1.,.95,.8)*3.6*exp(-d*65.);
      col+=vec3(1.,.68,.38)*(.46*exp(-abs(flare.y)*450.)+.055*exp(-abs(flare.y)*45.))*exp(-abs(flare.x)*4.);
      col+=vec3(max(0.,1.-d*3.))*(grain-.5)*.04;
      float edge=1.-smoothstep(1.20,1.26,max(abs(p.x),abs(p.y)));
      gl_FragColor=vec4(col,alpha)*edge;
    }`;
  let gl,
    program,
    camera,
    ready = false,
    moving = false,
    active = true;
  let angle = 0,
    latitude = 0,
    index = 0,
    targetLon,
    targetLat,
    size = 0,
    ratio = 1,
    tick = 0;
  const cameraFor = (point) => [point[0] + 10, point[1] - 10];
  function drawGlobe() {
    if (!ready) return;
    gl.uniform2f(camera, angle * rad, latitude * rad);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  async function init() {
    if (location.protocol === 'file:') return;
    gl = earth.getContext('webgl', {
      alpha: true,
      antialias: false,
      depth: false,
      preserveDrawingBuffer: true,
    });
    if (!gl || gl.getParameter(gl.MAX_TEXTURE_SIZE) < 8192) return;
    program = gl.createProgram();
    function shader(type, source) {
      const sh = gl.createShader(type);
      gl.shaderSource(sh, source);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(sh));
      gl.attachShader(program, sh);
    }
    shader(
      gl.VERTEX_SHADER,
      'attribute vec2 vertex; varying vec2 pos; void main(){pos=vertex;gl_Position=vec4(vertex,0.,1.);}',
    );
    shader(gl.FRAGMENT_SHADER, fragment);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);
    const attr = gl.getAttribLocation(program, 'vertex');
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(attr);
    gl.vertexAttribPointer(attr, 2, gl.FLOAT, false, 0, 0);
    camera = gl.getUniformLocation(program, 'camera');
    await Promise.all(
      ['night.webp', 'clouds.jpg'].map(async (file, i) => {
        const img = new Image();
        img.src = 'assets/' + file;
        await img.decode();
        gl.activeTexture(gl.TEXTURE0 + i);
        gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
        gl.generateMipmap(gl.TEXTURE_2D);
        gl.uniform1i(gl.getUniformLocation(program, i ? 'cloud' : 'night'), i);
      }),
    );
    ready = true;
    sky.parentNode.classList.add('interactive');
    gl.viewport(0, 0, earth.width, earth.height);
    drawGlobe();
    sphere.classList.add('rendered');
    earth.addEventListener('webglcontextlost', () => {
      ready = false;
      sphere.classList.remove('rendered');
    });
  }
  function project([lon, lat]) {
    const a = (lon - angle) * rad,
      l = lat * rad,
      b = latitude * rad;
    const x = Math.cos(l) * Math.sin(a),
      y = Math.cos(b) * Math.sin(l) - Math.sin(b) * Math.cos(l) * Math.cos(a);
    return [
      c * x + s * y,
      s * x - c * y,
      Math.sin(b) * Math.sin(l) + Math.cos(b) * Math.cos(l) * Math.cos(a),
    ];
  }
  function resize() {
    size = sphere.clientWidth;
    ratio = Math.min(devicePixelRatio, 2, 2304 / size);
    routes.width = routes.height = earth.width = earth.height = Math.round(size * ratio);
    if (ready) {
      gl.viewport(0, 0, earth.width, earth.height);
      drawGlobe();
    }
    const w = sky.clientWidth,
      h = sky.clientHeight,
      sc = stars.getContext('2d');
    stars.width = w * 2;
    stars.height = h * 2;
    sc.scale(2, 2);
    let seed = 240;
    const rand = () => (seed = Math.imul(16807, seed) >>> 0) / 4294967296;
    for (let i = 0; i < (w * h) / 630; i++) {
      const x = rand() * w,
        y = rand() * h,
        b = rand() ** 6;
      sc.beginPath();
      sc.fillStyle = 'rgba(221,233,255,' + (0.13 + b * 0.76) + ')';
      sc.arc(x, y, 0.28 + rand() * 0.47 + b * 0.23, 0, 7);
      sc.fill();
    }
    paint();
  }
  function light(x, y, r, color) {
    ctx.fillStyle = color;
    ctx.shadowBlur = 7 * ratio;
    ctx.shadowColor = color;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, 7);
    ctx.fill();
    ctx.shadowBlur = 0;
  }
  function paint() {
    const R = size / 2.52;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.clearRect(0, 0, size, size);
    ctx.translate(size / 2, size / 2);
    const [x, y, z] = project(places[index].point);
    pin.style.left = sphere.offsetLeft + size / 2 + R * x + 'px';
    pin.style.top = sphere.offsetTop + size / 2 + R * y + 'px';
    pin.classList.toggle('away', z < 0.6 || moving || !!drag);
    // Inclined orbit tracks. Hide the far half whenever it passes behind Earth.
    function arc(i, rot, a, b, off, start, color) {
      const pt = (t) => {
        const u = a * Math.cos(t),
          v = b * Math.sin(t) + off;
        return [
          u * Math.cos(rot) - v * Math.sin(rot),
          u * Math.sin(rot) + v * Math.cos(rot),
          Math.sin(t),
        ];
      };
      ctx.beginPath();
      let last = false;
      for (let j = 0; j <= 480; j++) {
        const [u, v, k] = pt((j * Math.PI) / 240);
        if (k < 0 && u * u + v * v < 1) {
          last = false;
          continue;
        }
        if (last) ctx.lineTo(u * R, v * R);
        else ctx.moveTo(u * R, v * R);
        last = true;
      }
      ctx.lineWidth = i === 0 ? 1 : 0.78;
      ctx.strokeStyle = color;
      ctx.stroke();
      const [u, v, k] = pt(start + tick * (i % 2 ? -0.043 : 0.062));
      if (k >= 0 || u * u + v * v >= 1)
        light(u * R, v * R, i === 0 ? 2.9 : 2.2, i === 0 ? '#ff642d' : '#fff4df');
    }
    arc(0, -0.47, 1.19, 0.34, -0.304, 2.72, '#ff762cc9');
    arc(1, -0.54, 1.13, 0.23, -0.29, 3.06, '#e3eaff69');
    arc(2, 0.64, 1.15, 0.38, -0.46, 2.33, '#fff5ea77');
    arc(3, -1.11, 1.2, 0.35, -0.74, 1.64, '#cdcfd651');
  }
  let last = 0,
    start = 0,
    from,
    raf;
  function loop(now) {
    raf = 0;
    if (!active) return;
    if (moving || (!reduced.matches && now - last > 32)) {
      tick += Math.min(0.06, (now - last) / 1000);
      last = now;
      if (moving) {
        const t = Math.min(1, (now - start) / 1250),
          k = t * t * t * (10 + t * (-15 + 6 * t));
        angle = from[0] + (targetLon - from[0]) * k;
        latitude = from[1] + (targetLat - from[1]) * k;
        moving = t < 1;
        drawGlobe();
      }
      paint();
    }
    if (!reduced.matches || moving) raf = requestAnimationFrame(loop);
  }
  function resume() {
    if (!raf) raf = requestAnimationFrame(loop);
  }
  let places;
  // Grab the planet to explore. Releasing returns to the selected film location.
  const handle = document.createElement('div');
  handle.className = 'drag-area';
  handle.setAttribute('aria-hidden', 'true');
  pin.before(handle);
  let drag = null,
    dirty = false;
  handle.onpointerdown = (e) => {
    if (!ready || drag || e.button !== 0) return;
    handle.setPointerCapture(e.pointerId);
    drag = { x: e.clientX, y: e.clientY, angle, latitude, id: e.pointerId };
    moving = false;
  };
  handle.onpointermove = (e) => {
    if (drag?.id !== e.pointerId) return;
    angle = drag.angle - ((e.clientX - drag.x) * 180) / size;
    latitude = Math.max(-78, Math.min(78, drag.latitude + ((e.clientY - drag.y) * 150) / size));
    if (!dirty) {
      dirty = true;
      requestAnimationFrame(() => {
        dirty = false;
        drawGlobe();
        paint();
      });
    }
  };
  handle.onlostpointercapture = (e) => {
    if (drag?.id !== e.pointerId) return;
    drag = null;
    focus(index);
  };
  function focus(i) {
    index = i;
    const [lon, lat] = cameraFor(places[index].point);
    sphere.style.setProperty('--poster', 'url("assets/orbit-' + i + '.webp")');
    targetLon = lon + 360 * Math.round((angle - lon) / 360);
    targetLat = lat;
    moving = ready && !reduced.matches && active;
    if (moving) {
      from = [angle, latitude];
      start = performance.now();
      resume();
    } else {
      angle = targetLon;
      latitude = lat;
      drawGlobe();
      paint();
    }
  }
  function mount(list) {
    places = list;
    focus(0);
    resize();
    init().catch(console.warn);
    new ResizeObserver(resize).observe(sky);
    new IntersectionObserver(([entry]) => {
      active = entry.isIntersecting;
      if (active) resume();
    }).observe(sky);
    reduced.addEventListener('change', resume);
    resume();
  }
  return { mount, focus };
})();
