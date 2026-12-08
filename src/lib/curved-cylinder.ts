export type CylinderSlotDraw = {
  slotIndex: number;
  centerAngle: number;
  textureIndex: number;
};

const VERTEX_SHADER = `
  attribute vec2 a_uv;
  uniform float u_centerAngle;
  uniform float u_halfAngle;
  uniform float u_slotAngle;
  uniform float u_widthScale;
  uniform float u_heightScale;
  uniform float u_velocity;
  varying vec2 v_uv;
  varying float v_angle;
  varying float v_focus;

  void main() {
    v_uv = a_uv;
    float u = a_uv.x * 2.0 - 1.0;
    float v = 1.0 - a_uv.y * 2.0;
    float theta = u_centerAngle + u * u_halfAngle;
    v_angle = theta;

    // Single continuous C1 ribbon curve across all slots: flat across the center
    // showcase zone, then curving smoothly into depth with zero steps or seams.
    float tFocus = clamp(abs(u_centerAngle) / max(u_slotAngle, 0.2), 0.0, 1.0);
    v_focus = 1.0 - tFocus * tFocus * (3.0 - 2.0 * tFocus);

    float velAmt = min(abs(u_velocity), 0.85);
    float velPinch = 1.0 - velAmt * 0.04;

    float cylX = (theta / (0.35 + 0.76 * abs(theta))) * u_widthScale;
    float curveDrop = max(abs(theta) - 0.22, 0.0);
    float cylY = v * (0.94 / (1.0 + 1.45 * curveDrop * curveDrop)) * u_heightScale * velPinch;

    float ndcX = cylX + u_velocity * 0.012 * v;
    float ndcY = cylY;

    gl_Position = vec4(ndcX, ndcY, 0.0, 1.0);
  }
`;

const FRAGMENT_SHADER = `
  precision highp float;
  uniform sampler2D u_tex;
  uniform float u_isDay;
  uniform float u_velocity;
  varying vec2 v_uv;
  varying float v_angle;
  varying float v_focus;

  vec3 spectralPalette(float t) {
    // Smooth cosine rainbow palette (violet -> cyan -> emerald -> amber -> magenta)
    vec3 a = vec3(0.55, 0.52, 0.58);
    vec3 b = vec3(0.45, 0.44, 0.42);
    vec3 c = vec3(1.0, 1.0, 1.0);
    vec3 d = vec3(0.00, 0.33, 0.67);
    return a + b * cos(6.28318 * (c * t + d));
  }

  vec3 sampleBlurred(vec2 uv, float rx, float ry) {
    vec2 c = clamp(uv, 0.002, 0.998);
    vec3 acc = vec3(0.0);
    float totalW = 0.0;
    for (int ix = -2; ix <= 2; ix++) {
      float fx = float(ix);
      float wx = exp(-(fx * fx) * 0.35);
      for (int iy = -2; iy <= 2; iy++) {
        float fy = float(iy);
        float w = wx * exp(-(fy * fy) * 0.35);
        vec2 off = vec2(fx * rx * 0.5, fy * ry * 0.5);
        acc += texture2D(u_tex, clamp(c + off, 0.002, 0.998)).rgb * w;
        totalW += w;
      }
    }
    return acc / totalW;
  }

  vec3 sampleChromaticMotion(vec2 uv, float shift, float blurX, float blurY) {
    // Split R / G / B horizontally along swipe direction with smooth Gaussian blur
    float r = sampleBlurred(uv + vec2(shift * 1.25, 0.0), blurX, blurY).r;
    float g = sampleBlurred(uv, blurX, blurY).g;
    float b = sampleBlurred(uv - vec2(shift * 1.25, 0.0), blurX, blurY).b;
    return vec3(r, g, b);
  }

  void main() {
    float angleAbs = abs(v_angle);
    float velAbs = min(abs(u_velocity), 1.0);
    float unfocused = clamp(1.0 - v_focus, 0.0, 1.0);

    // Every card not currently in focus automatically blurs smoothly into depth;
    // fast swiping adds directional horizontal blur + prismatic rainbow trails.
    float dofBlur = unfocused * (0.015 + smoothstep(0.30, 1.45, angleAbs) * 0.016);
    float motionBlur = velAbs * 0.024;
    float rx = dofBlur + motionBlur;
    float ry = dofBlur * 0.85 + velAbs * 0.004;

    vec3 sharp = texture2D(u_tex, v_uv).rgb;
    vec3 baseColor;
    if (velAbs > 0.015) {
      float prismShift = u_velocity * (0.022 + angleAbs * 0.012);
      vec3 dispersed = sampleChromaticMotion(v_uv, prismShift, rx, ry);
      float motionMix = smoothstep(0.015, 0.35, velAbs);
      vec3 restColor = (dofBlur > 0.0005) ? mix(sharp, sampleBlurred(v_uv, dofBlur, dofBlur * 0.85), unfocused) : sharp;
      baseColor = mix(restColor, dispersed, motionMix);
    } else if (unfocused > 0.005) {
      float lensShift = (v_angle >= 0.0 ? 1.0 : -1.0) * unfocused * (0.004 + angleAbs * 0.004);
      vec3 blurred = sampleChromaticMotion(v_uv, lensShift, rx, ry);
      baseColor = mix(sharp, blurred, smoothstep(0.0, 0.55, unfocused));
    } else {
      baseColor = sharp;
    }

    // Blurry rainbow light bloom triggered during swipe/drag
    float motionGlow = smoothstep(0.02, 0.55, velAbs);
    if (motionGlow > 0.001) {
      vec3 bloomSample = sampleBlurred(v_uv, 0.022 + motionBlur, 0.020);
      float luma = dot(bloomSample, vec3(0.299, 0.587, 0.114));
      vec3 rainbow = spectralPalette(v_uv.x * 1.35 + v_angle * 0.75 - u_velocity * 1.4);
      float edgeHighlight = smoothstep(0.0, 0.16, min(v_uv.x, 1.0 - v_uv.x));
      float seamGlow = (1.0 - edgeHighlight);
      vec3 rainbowHalo = rainbow * (luma * 0.36 + seamGlow * 0.55 + 0.12) * motionGlow * mix(0.36, 0.22, u_isDay);
      baseColor += bloomSample * mix(0.04 + velAbs * 0.10, 0.02 + velAbs * 0.05, u_isDay) + rainbowHalo;
    }

    // Subtle 1px dark hairline between connected cards (no gap)
    float seamDist = min(v_uv.x, 1.0 - v_uv.x);
    float seamShade = smoothstep(0.0, 0.003, seamDist);
    baseColor *= mix(0.62, 1.0, seamShade);

    // Gentle depth vignette on the outer receding wings
    float shade = mix(1.0, 0.22, smoothstep(0.32, 1.65, angleAbs));
    float dayLift = mix(shade, mix(1.0, 0.55, smoothstep(0.32, 1.65, angleAbs)), u_isDay);
    vec3 color = baseColor * dayLift;

    gl_FragColor = vec4(color, 1.0);
  }
`;

export function projectConvexDrumNdcX(
  theta: number,
  _centerAngle: number,
  _slotAngle: number,
  _halfAngle: number,
  _uLocal: number,
  widthScale: number,
) {
  return (theta / (0.35 + 0.76 * Math.abs(theta))) * widthScale;
}

export class CurvedCylinderRenderer {
  private gl: WebGLRenderingContext;
  private program: WebGLProgram;
  private buffer: WebGLBuffer;
  private vertexCount: number;
  private textures: WebGLTexture[] = [];
  private disposed = false;

  private locCenterAngle: WebGLUniformLocation | null;
  private locHalfAngle: WebGLUniformLocation | null;
  private locSlotAngle: WebGLUniformLocation | null;
  private locWidthScale: WebGLUniformLocation | null;
  private locHeightScale: WebGLUniformLocation | null;
  private locVelocity: WebGLUniformLocation | null;
  private locIsDay: WebGLUniformLocation | null;
  private locTex: WebGLUniformLocation | null;

  constructor(private canvas: HTMLCanvasElement) {
    const gl = canvas.getContext('webgl', {
      alpha: true,
      premultipliedAlpha: true,
      antialias: true,
      depth: false,
      powerPreference: 'high-performance',
    });
    if (!gl) throw new Error('WebGL unavailable');
    this.gl = gl;

    const vs = this.compile(gl.VERTEX_SHADER, VERTEX_SHADER);
    const fs = this.compile(gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
    const program = gl.createProgram();
    if (!program) throw new Error('Program creation failed');
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      throw new Error(gl.getProgramInfoLog(program) || 'Program link failed');
    }
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    this.program = program;
    gl.useProgram(program);

    const cols = 36;
    const rows = 12;
    const verts: number[] = [];
    for (let r = 0; r < rows; r++) {
      const v0 = r / rows;
      const v1 = (r + 1) / rows;
      for (let c = 0; c < cols; c++) {
        const u0 = c / cols;
        const u1 = (c + 1) / cols;
        verts.push(u0, v0, u1, v0, u0, v1, u0, v1, u1, v0, u1, v1);
      }
    }
    this.vertexCount = verts.length / 2;

    const buffer = gl.createBuffer();
    if (!buffer) throw new Error('Buffer creation failed');
    this.buffer = buffer;
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(verts), gl.STATIC_DRAW);

    const aUv = gl.getAttribLocation(program, 'a_uv');
    gl.enableVertexAttribArray(aUv);
    gl.vertexAttribPointer(aUv, 2, gl.FLOAT, false, 0, 0);

    this.locCenterAngle = gl.getUniformLocation(program, 'u_centerAngle');
    this.locHalfAngle = gl.getUniformLocation(program, 'u_halfAngle');
    this.locSlotAngle = gl.getUniformLocation(program, 'u_slotAngle');
    this.locWidthScale = gl.getUniformLocation(program, 'u_widthScale');
    this.locHeightScale = gl.getUniformLocation(program, 'u_heightScale');
    this.locVelocity = gl.getUniformLocation(program, 'u_velocity');
    this.locIsDay = gl.getUniformLocation(program, 'u_isDay');
    this.locTex = gl.getUniformLocation(program, 'u_tex');

    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.clearColor(0, 0, 0, 0);
  }

  private compile(type: number, source: string) {
    const shader = this.gl.createShader(type);
    if (!shader) throw new Error('Shader creation failed');
    this.gl.shaderSource(shader, source);
    this.gl.compileShader(shader);
    if (!this.gl.getShaderParameter(shader, this.gl.COMPILE_STATUS)) {
      throw new Error(this.gl.getShaderInfoLog(shader) || 'Shader compile failed');
    }
    return shader;
  }

  private configureAndUploadTexture(tex: WebGLTexture, src: HTMLCanvasElement) {
    const gl = this.gl;
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 0);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);

    const isPot =
      src.width > 0 &&
      src.height > 0 &&
      (src.width & (src.width - 1)) === 0 &&
      (src.height & (src.height - 1)) === 0;
    if (isPot) {
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      const aniso =
        gl.getExtension('EXT_texture_filter_anisotropic') ||
        gl.getExtension('WEBKIT_EXT_texture_filter_anisotropic');
      if (aniso) {
        const maxAniso = gl.getParameter(aniso.MAX_TEXTURE_MAX_ANISOTROPY_EXT) || 1;
        gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(8, maxAniso));
      }
    } else {
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    }
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  }

  getMaxTextureSize(): number {
    return this.gl.getParameter(this.gl.MAX_TEXTURE_SIZE) || 2048;
  }

  setTextures(canvases: HTMLCanvasElement[]) {
    if (this.disposed) return;
    const gl = this.gl;
    this.textures.forEach((t) => gl.deleteTexture(t));
    this.textures = canvases.map((src) => {
      const tex = gl.createTexture()!;
      this.configureAndUploadTexture(tex, src);
      return tex;
    });
  }

  updateTexture(index: number, src: HTMLCanvasElement) {
    if (this.disposed || !this.textures[index]) return;
    this.configureAndUploadTexture(this.textures[index], src);
  }

  resize(width: number, height: number) {
    if (this.disposed || width < 1 || height < 1) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 3);
    const pw = Math.round(width * dpr);
    const ph = Math.round(height * dpr);
    if (this.canvas.width !== pw || this.canvas.height !== ph) {
      this.canvas.width = pw;
      this.canvas.height = ph;
    }
    this.gl.viewport(0, 0, pw, ph);
  }

  render(
    slots: CylinderSlotDraw[],
    params: {
      halfAngle: number;
      slotAngle: number;
      widthScale: number;
      heightScale: number;
      velocity: number;
      isDay: boolean;
    },
  ) {
    if (this.disposed || this.gl.isContextLost()) return;
    const gl = this.gl;
    gl.clear(gl.COLOR_BUFFER_BIT);
    if (!this.textures.length) return;

    gl.useProgram(this.program);
    gl.uniform1f(this.locHalfAngle, params.halfAngle);
    gl.uniform1f(this.locSlotAngle, params.slotAngle);
    gl.uniform1f(this.locWidthScale, params.widthScale);
    gl.uniform1f(this.locHeightScale, params.heightScale);
    gl.uniform1f(this.locVelocity, params.velocity);
    gl.uniform1f(this.locIsDay, params.isDay ? 1 : 0);
    gl.uniform1i(this.locTex, 0);

    const ordered = [...slots].sort(
      (a, b) => Math.abs(b.centerAngle) - Math.abs(a.centerAngle),
    );

    gl.activeTexture(gl.TEXTURE0);
    for (const slot of ordered) {
      const tex = this.textures[slot.textureIndex];
      if (!tex) continue;
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.uniform1f(this.locCenterAngle, slot.centerAngle);
      gl.drawArrays(gl.TRIANGLES, 0, this.vertexCount);
    }
  }

  dispose() {
    if (this.disposed) return;
    this.disposed = true;
    const gl = this.gl;
    this.textures.forEach((t) => gl.deleteTexture(t));
    this.textures = [];
    gl.deleteBuffer(this.buffer);
    gl.deleteProgram(this.program);
  }
}
