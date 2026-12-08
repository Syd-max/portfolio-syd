const STROKE_COUNT = 30;
const SETTLE_MS = 1700;

const vertexSource = `
  attribute vec2 a_position;
  varying vec2 v_uv;
  void main() {
    v_uv = a_position * 0.5 + 0.5;
    gl_Position = vec4(a_position, 0.0, 1.0);
  }
`;

const fragmentSource = `
  precision highp float;
  uniform float u_aspect;
  uniform vec4 u_strokes[${STROKE_COUNT}];
  uniform vec2 u_life[${STROKE_COUNT}];
  varying vec2 v_uv;

  vec3 surface(vec2 point) {
    float height = 0.0;
    vec2 gradient = vec2(0.0);
    for (int i = 0; i < ${STROKE_COUNT}; i++) {
      float strength = u_life[i].y;
      if (strength < 0.001) continue;
      float age = u_life[i].x;
      vec2 delta = (point - u_strokes[i].xy) * vec2(u_aspect, 1.0);
      float radius = length(delta);
      float waveRadius = 0.025 + age * 0.31;
      float width = 0.048 + age * 0.045;
      if (radius > max(waveRadius + width * 2.2, 0.38)) continue;

      // A spreading wave packet, with its analytic slope for continuous lighting.
      float band = (radius - waveRadius) / width;
      float envelope = exp(-band * band * 1.6);
      float phase = (radius - waveRadius) * 62.0;
      float amplitude = strength * 0.013;
      float wave = cos(phase) * envelope * amplitude;
      float slope = (-62.0 * sin(phase) - 3.2 * band / width * cos(phase))
        * envelope * amplitude;
      height += wave;
      gradient += delta / max(radius, 0.001) * slope;

      // The moving cursor also leaves a broad wake, merging adjacent wave packets.
      vec2 velocity = u_strokes[i].zw;
      float speed = length(velocity);
      vec2 direction = velocity / max(speed, 0.0001);
      vec2 side = vec2(-direction.y, direction.x);
      vec2 extent = vec2(0.15 + min(speed, 0.12), 0.095);
      vec2 q = vec2(dot(delta, direction), dot(delta, side)) / extent;
      float wakeEnvelope = exp(-dot(q, q) * 2.0);
      float wakePhase = q.x * 4.0 - age * 4.5;
      float wake = sin(wakePhase) * wakeEnvelope * strength * 0.012;
      height += wake;
      gradient += (direction / extent.x * (4.0 * cos(wakePhase) - 4.0 * q.x * sin(wakePhase))
        - side / extent.y * 4.0 * q.y * sin(wakePhase))
        * wakeEnvelope * strength * 0.012;
    }
    return vec3(height, gradient);
  }

  void main() {
    // Only shade the water surface: the portrait is never sampled or displaced.
    vec3 water = surface(v_uv);
    float activity = smoothstep(0.012, 0.24, length(water.yz));
    if (activity <= 0.0) {
      gl_FragColor = vec4(0.0);
      return;
    }
    vec3 normal = normalize(vec3(-water.yz * 1.15, 1.0));
    vec3 reflection = reflect(vec3(0.0, 0.0, -1.0), normal);
    vec3 light = normalize(vec3(-0.4, 0.55, 0.8));
    float sunDot = max(dot(reflection, light), 0.0);
    float skyDot = max(dot(reflection, normalize(vec3(0.65, -0.2, 0.8))), 0.0);
    float sunlight = sunDot > 0.0 ? pow(sunDot, 24.0) : 0.0;
    float skylight = skyDot > 0.0 ? pow(skyDot, 9.0) : 0.0;
    float oneMinusZ = max(1.0 - normal.z, 0.0);
    float fresnel = oneMinusZ * oneMinusZ;
    float causticDot = max(0.0, dot(normal.xy, vec2(0.65, -0.76)));
    float caustic = causticDot * causticDot * causticDot;
    float highlight = sunlight * 0.95 + skylight * 0.42 + caustic * 0.44;
    float shadow = max(0.0, dot(normal.xy, vec2(-0.65, 0.76))) * 0.34;
    float alpha = clamp((highlight * 0.85 + shadow + fresnel * 0.18 + 0.035)
      * activity, 0.0, 0.76);
    vec3 reflectedLight = mix(vec3(0.7, 0.86, 0.9), vec3(1.0, 0.98, 0.9), sunlight);
    vec3 colour = mix(vec3(0.025, 0.09, 0.105), reflectedLight,
      highlight / max(highlight + shadow * 0.7 + 0.035, 0.001));
    gl_FragColor = vec4(colour * alpha, alpha);
  }

`;

type Stroke = { x: number; y: number; dx: number; dy: number; time: number };

export function attachLiquidPortrait(stage: HTMLElement, canvas: HTMLCanvasElement) {
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const pointer = window.matchMedia('(pointer: fine)');
  if (motion.matches || !pointer.matches) return;
  const gl = canvas.getContext('webgl', {
    alpha: true,
    premultipliedAlpha: true,
    antialias: false,
    depth: false,
    powerPreference: 'low-power',
  });
  if (!gl) {
    canvas.dataset.waterRenderer = 'fallback';
    return;
  }

  const shaders: WebGLShader[] = [];
  const compile = (type: number, source: string) => {
    const shader = gl.createShader(type);
    if (!shader) throw new Error('Liquid shader could not be created.');
    shaders.push(shader);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS))
      throw new Error(gl.getShaderInfoLog(shader) || 'Liquid shader compilation failed.');
    return shader;
  };
  const program = gl.createProgram();
  if (!program) return;
  try {
    gl.attachShader(program, compile(gl.VERTEX_SHADER, vertexSource));
    gl.attachShader(program, compile(gl.FRAGMENT_SHADER, fragmentSource));
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS))
      throw new Error(gl.getProgramInfoLog(program) || 'Liquid shader linking failed.');
  } catch (error) {
    canvas.dataset.waterRenderer = 'fallback';
    console.error(error);
    shaders.forEach((shader) => gl.deleteShader(shader));
    gl.deleteProgram(program);
    return;
  }
  gl.useProgram(program);
  const vertices = gl.createBuffer();
  if (!vertices) {
    shaders.forEach((shader) => gl.deleteShader(shader));
    gl.deleteProgram(program);
    return;
  }
  gl.bindBuffer(gl.ARRAY_BUFFER, vertices);
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
    gl.STATIC_DRAW,
  );
  const position = gl.getAttribLocation(program, 'a_position');
  gl.enableVertexAttribArray(position);
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
  const aspectLocation = gl.getUniformLocation(program, 'u_aspect');
  const strokeLocation = gl.getUniformLocation(program, 'u_strokes[0]');
  const lifeLocation = gl.getUniformLocation(program, 'u_life[0]');
  const values = new Float32Array(STROKE_COUNT * 4);
  const lives = new Float32Array(STROKE_COUNT * 2);
  let ready = false,
    frame = 0,
    inView = true,
    disposed = false;
  let strokes: Stroke[] = [];
  let target: { x: number; y: number; time: number } | null = null;
  let cursor: { x: number; y: number } | null = null;
  let previous: { x: number; y: number; time: number } | null = null;
  let lastFrame = 0;
  let inside = false;

  const stop = () => {
    cancelAnimationFrame(frame);
    frame = 0;
    strokes = [];
    previous = null;
    cursor = null;
    target = null;
    lastFrame = 0;
    inside = false;
    canvas.style.opacity = '0';
    canvas.dataset.waterActive = 'false';
    if (!gl.isContextLost()) {
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
    }
  };
  const rebuild = () => {
    if (disposed || gl.isContextLost()) return;
    const box = stage.getBoundingClientRect();
    if (!stage.isConnected || box.width < 1 || box.height < 1) return;
    stop();
    const scale = Math.min(window.devicePixelRatio || 1, 1.25, 1600 / box.width, 1000 / box.height);
    canvas.width = Math.max(1, Math.round(box.width * scale));
    canvas.height = Math.max(1, Math.round(box.height * scale));
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform1f(aspectLocation, box.width / box.height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    ready = true;
    canvas.dataset.waterRenderer = 'webgl-overlay';
  };
  const render = (now: number) => {
    frame = 0;
    if (disposed || !ready || !inView || motion.matches || gl.isContextLost()) {
      stop();
      return;
    }
    const dt = Math.min(50, lastFrame ? now - lastFrame : 16);
    lastFrame = now;
    if (target && cursor && previous) {
      const ease = 1 - Math.exp(-dt / 55);
      cursor.x += (target.x - cursor.x) * ease;
      cursor.y += (target.y - cursor.y) * ease;
      if (now - previous.time >= 64) {
        const dx = cursor.x - previous.x,
          dy = cursor.y - previous.y;
        const distance = Math.hypot(dx, dy);
        if (distance > 0.5) {
          const box = stage.getBoundingClientRect();
          const limit = Math.min(1, 90 / distance);
          strokes.push({
            x: cursor.x / box.width,
            y: 1 - cursor.y / box.height,
            dx: (dx * limit) / box.height,
            dy: (-dy * limit) / box.height,
            time: now,
          });
          strokes = strokes.slice(-STROKE_COUNT);
        }
        previous = { ...cursor, time: now };
      }
    }
    strokes = strokes.filter((stroke) => now - stroke.time < SETTLE_MS);
    if (strokes.length) {
      values.fill(0);
      lives.fill(0);
      strokes.forEach((stroke, index) => {
        const age = (now - stroke.time) / SETTLE_MS;
        const enter = Math.min(1, (now - stroke.time) / 95);
        const fade = enter * enter * (3 - 2 * enter) * Math.pow(1 - age, 1.6);
        const strength = Math.min(1, Math.hypot(stroke.dx, stroke.dy) * 32) * fade;
        values.set([stroke.x, stroke.y, stroke.dx, stroke.dy], index * 4);
        lives.set([age, strength], index * 2);
      });
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform4fv(strokeLocation, values);
      gl.uniform2fv(lifeLocation, lives);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
      canvas.style.opacity = '1';
    } else {
      canvas.style.opacity = '0';
    }
    if (strokes.length || (target && now - target.time < 160)) {
      canvas.dataset.waterActive = 'true';
      frame = requestAnimationFrame(render);
    } else stop();
  };
  const move = (event: PointerEvent) => {
    if (event.pointerType !== 'mouse' || !ready || !inView || motion.matches) return;
    const box = stage.getBoundingClientRect();
    const now = performance.now();
    target = { x: event.clientX - box.left, y: event.clientY - box.top, time: now };
    if (!cursor || !inside) {
      cursor = { x: target.x, y: target.y };
      previous = { ...cursor, time: now };
    }
    inside = true;
    if (!frame) frame = requestAnimationFrame(render);
  };
  const leave = () => {
    inside = false;
  };
  const onVisibility = () => {
    if (document.hidden) stop();
  };
  const onLost = (event: Event) => {
    event.preventDefault();
    ready = false;
    stop();
    canvas.dataset.waterRenderer = 'fallback';
  };
  const resize = new ResizeObserver(rebuild);
  const visibility = new IntersectionObserver((entries) => {
    inView = entries[0].isIntersecting;
    if (!inView) stop();
  });
  resize.observe(stage);
  visibility.observe(stage);
  stage.addEventListener('pointermove', move, { passive: true });
  stage.addEventListener('pointerleave', leave);
  motion.addEventListener('change', stop);
  document.addEventListener('visibilitychange', onVisibility);
  canvas.addEventListener('webglcontextlost', onLost);
  rebuild();
  return () => {
    disposed = true;
    stop();
    resize.disconnect();
    visibility.disconnect();
    stage.removeEventListener('pointermove', move);
    stage.removeEventListener('pointerleave', leave);
    motion.removeEventListener('change', stop);
    document.removeEventListener('visibilitychange', onVisibility);
    canvas.removeEventListener('webglcontextlost', onLost);
    gl.deleteBuffer(vertices);
    gl.deleteProgram(program);
    shaders.forEach((shader) => gl.deleteShader(shader));
  };
}
