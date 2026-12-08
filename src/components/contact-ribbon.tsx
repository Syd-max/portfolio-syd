'use client';

import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import styles from './contact-ribbon.module.css';

type RibbonTile = {
  key:
    | 'react'
    | 'nextjs'
    | 'typescript'
    | 'python'
    | 'sql'
    | 'supabase'
    | 'powerbi'
    | 'figma'
    | 'javascript'
    | 'css'
    | 'github'
    | 'vercel'
    | 'gcloud'
    | 'html'
    | 'analytics'
    | 'java';
  label: string;
  tag: string;
  bg: string;
  bg2: string;
  ink: string;
  accent: string;
};

const RIBBON_TILES: RibbonTile[] = [
  { key: 'react', label: 'React', tag: 'UI', bg: '#2563EB', bg2: '#1D4ED8', ink: '#F4F6FB', accent: '#CBE452' },
  { key: 'nextjs', label: 'Next.js', tag: 'APP', bg: '#11173D', bg2: '#192256', ink: '#F4F6FB', accent: '#7FB2FF' },
  { key: 'typescript', label: 'TypeScript', tag: 'TS', bg: '#F4F6FB', bg2: '#E4EAF7', ink: '#11173D', accent: '#2563EB' },
  { key: 'python', label: 'Python', tag: 'DATA', bg: '#CBE452', bg2: '#B8D43A', ink: '#11173D', accent: '#1E40AF' },
  { key: 'sql', label: 'SQL', tag: 'QUERY', bg: '#263B8A', bg2: '#1C2D6E', ink: '#F4F6FB', accent: '#93C5FD' },
  { key: 'supabase', label: 'Supabase', tag: 'DB', bg: '#7FB2FF', bg2: '#5B9BFF', ink: '#0E1330', accent: '#11173D' },
  { key: 'powerbi', label: 'Power BI', tag: 'BI', bg: '#E5F29E', bg2: '#D4E67C', ink: '#11173D', accent: '#2563EB' },
  { key: 'figma', label: 'Figma', tag: 'DESIGN', bg: '#1A2356', bg2: '#12183E', ink: '#F4F6FB', accent: '#CBE452' },
  { key: 'javascript', label: 'JavaScript', tag: 'JS', bg: '#F4F6FB', bg2: '#E7EDF9', ink: '#11173D', accent: '#2563EB' },
  { key: 'css', label: 'CSS', tag: 'STYLE', bg: '#346FF0', bg2: '#2558D4', ink: '#F4F6FB', accent: '#E5F29E' },
  { key: 'github', label: 'GitHub', tag: 'GIT', bg: '#11173D', bg2: '#182152', ink: '#F4F6FB', accent: '#CBE452' },
  { key: 'vercel', label: 'Vercel', tag: 'DEPLOY', bg: '#D6E2FA', bg2: '#C3D3F6', ink: '#11173D', accent: '#2563EB' },
  { key: 'gcloud', label: 'Google Cloud', tag: 'CLOUD', bg: '#5B98FA', bg2: '#3B7CED', ink: '#0E1330', accent: '#F4F6FB' },
  { key: 'html', label: 'HTML5', tag: 'WEB', bg: '#CBE452', bg2: '#B9D63D', ink: '#11173D', accent: '#11173D' },
  { key: 'analytics', label: 'Analytics', tag: 'ML', bg: '#1D2963', bg2: '#131C47', ink: '#F4F6FB', accent: '#7FB2FF' },
  { key: 'java', label: 'Java', tag: 'CS', bg: '#EAEFFB', bg2: '#D8E2F7', ink: '#11173D', accent: '#2563EB' },
];

const CARD_COUNT = 26;
const SUBDIVS = 8;
const TILE_ROWS = 4;
const TILE_COLS = 4;
const ATLAS_SIZE = 2048;

const VERTEX_SHADER = `
  attribute vec3 aPos;
  attribute vec3 aNormal;
  attribute vec2 aCardUv;
  attribute vec4 aAtlasRect;
  attribute float aCardIndex;

  uniform mat4 uProj;
  uniform float uAspect;

  varying vec3 vNormal;
  varying vec2 vCardUv;
  varying vec4 vAtlasRect;
  varying float vCardIndex;

  void main() {
    vNormal = aNormal;
    vCardUv = aCardUv;
    vAtlasRect = aAtlasRect;
    vCardIndex = aCardIndex;
    vec4 p = vec4(aPos.x / uAspect, aPos.y, aPos.z, 1.0);
    gl_Position = uProj * p;
  }
`;

const FRAGMENT_SHADER = `
  precision mediump float;

  uniform sampler2D uAtlas;
  uniform float uIsWordmark;
  uniform float uSeedTip;
  uniform float uRevealEnd;
  uniform vec3 uWordColor;
  uniform float uThemeLight;

  varying vec3 vNormal;
  varying vec2 vCardUv;
  varying vec4 vAtlasRect;
  varying float vCardIndex;

  float roundedBoxSDF(vec2 centerPos, vec2 size, float radius) {
    return length(max(abs(centerPos) - size + radius, 0.0)) - radius;
  }

  void main() {
    if (uIsWordmark > 0.5) {
      vec4 texel = texture2D(uAtlas, vCardUv);
      if (texel.a < 0.005) discard;
      gl_FragColor = vec4(uWordColor, texel.a);
      return;
    }

    if (vCardIndex > uRevealEnd) {
      discard;
    }

    // Crisp SDF rounded card corners with anti-aliased edge
    vec2 local = vCardUv - 0.5;
    float edgeDist = roundedBoxSDF(local, vec2(0.478, 0.468), 0.085);
    if (edgeDist > 0.004) discard;
    float alpha = 1.0 - smoothstep(-0.006, 0.004, edgeDist);

    // Leading coral seed highlight during intro unfurl
    float leadFade = smoothstep(uRevealEnd - 1.3, uRevealEnd - 0.15, vCardIndex);
    vec2 uv = mix(vAtlasRect.xy, vAtlasRect.zw, vCardUv);
    vec4 tex = texture2D(uAtlas, uv);

    // Subtle physical ribbon directional shading based on surface normal
    vec3 lightDir = normalize(vec3(0.28, 0.46, 0.85));
    float diff = clamp(dot(normalize(vNormal), lightDir), -1.0, 1.0);
    float shade = mix(0.91, 1.07, diff * 0.5 + 0.5);
    vec3 col = tex.rgb * shade;

    // Slight paper border highlight on rim
    float borderMask = smoothstep(-0.025, -0.004, edgeDist);
    vec3 borderCol = uThemeLight > 0.5 ? vec3(0.96, 0.97, 0.99) : vec3(0.18, 0.22, 0.36);
    col = mix(col, borderCol, borderMask * 0.18);

    // Tint the very tip of the intro draw-in stroke satin chartreuse (#CBE452)
    vec3 seedCol = vec3(0.796, 0.894, 0.322);
    col = mix(col, seedCol, leadFade * uSeedTip * 0.78);

    gl_FragColor = vec4(col, alpha);
  }
`;

function perspectiveMatrix(fovRad: number, near: number, far: number): Float32Array {
  const f = 1 / Math.tan(fovRad / 2);
  const nf = 1 / (near - far);
  return new Float32Array([
    f, 0, 0, 0,
    0, f, 0, 0,
    0, 0, (far + near) * nf, -1,
    0, 0, 2 * far * near * nf, 0,
  ]);
}

function compileShader(gl: WebGLRenderingContext, type: number, source: string): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

// Smooth asymmetrical 3D figure-8 lemniscate with optional elastic pull deformation:
// Crossing at u = 0 passes cleanly in front (z > 0), crossing at u = PI passes cleanly behind (z < 0).
type PullDeform = {
  x: number;
  y: number;
  grabU: number;
};

function curvePoint(u: number, deform?: PullDeform): [number, number, number] {
  const s = Math.sin(u);
  const c = Math.cos(u);
  let x = 1.66 * s;
  let y = 0.96 * s * c + 0.16 * s + 0.03;
  let z = 0.28 * c;

  if (deform && (Math.abs(deform.x) > 0.0005 || Math.abs(deform.y) > 0.0005)) {
    const dAng = Math.atan2(Math.sin(u - deform.grabU), Math.cos(u - deform.grabU));
    const localW = Math.exp(-(dAng * dAng) / (2 * 0.88 * 0.88));
    const broadW = 0.18 + 0.82 * localW;
    x += deform.x * broadW;
    y += deform.y * broadW;
    z += Math.min(0.22, Math.hypot(deform.x, deform.y) * 0.35) * localW;
  }

  return [x, y, z];
}

function curveTangent(u: number, deform?: PullDeform): [number, number, number] {
  const eps = 0.006;
  const p1 = curvePoint(u - eps, deform);
  const p2 = curvePoint(u + eps, deform);
  const dx = p2[0] - p1[0];
  const dy = p2[1] - p1[1];
  const dz = p2[2] - p1[2];
  const len = Math.hypot(dx, dy, dz) || 1;
  return [dx / len, dy / len, dz / len];
}

// Singularity-free ribbon width & surface normal vectors with authentic Möbius twist on the back crossing
function curveFrame(
  u: number,
  deform?: PullDeform,
): {
  pos: [number, number, number];
  side: [number, number, number];
  normal: [number, number, number];
} {
  const pos = curvePoint(u, deform);
  const tan = curveTangent(u, deform);

  // Smooth twist pinch on the back crossing (u ≈ PI) matching the sculpted Möbius crease
  const dBack = Math.atan2(Math.sin(u - Math.PI), Math.cos(u - Math.PI));
  const backTwist = 1.85 * Math.exp(-(dBack * dBack) / (2 * 0.44 * 0.44));
  const roll = 0.26 * Math.sin(u) + backTwist;

  let sx = -tan[1];
  let sy = tan[0];
  let sz = roll;
  const sl = Math.hypot(sx, sy, sz) || 1;
  sx /= sl;
  sy /= sl;
  sz /= sl;

  let nx = tan[1] * sz - tan[2] * sy;
  let ny = tan[2] * sx - tan[0] * sz;
  let nz = tan[0] * sy - tan[1] * sx;
  const nl = Math.hypot(nx, ny, nz) || 1;
  nx /= nl;
  ny /= nl;
  nz /= nl;

  return { pos, side: [sx, sy, sz], normal: [nx, ny, nz] };
}

function drawToolkitGlyph(
  ctx: CanvasRenderingContext2D,
  key: RibbonTile['key'],
  cx: number,
  cy: number,
  r: number,
  ink: string,
  accent: string,
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.strokeStyle = accent;
  ctx.fillStyle = accent;
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  switch (key) {
    case 'react': {
      for (const ang of [0, Math.PI / 3, -Math.PI / 3]) {
        ctx.save();
        ctx.rotate(ang);
        ctx.beginPath();
        ctx.ellipse(0, 0, r * 0.96, r * 0.36, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
      ctx.fillStyle = ink;
      ctx.beginPath();
      ctx.arc(0, 0, 12, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'nextjs': {
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.78, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = ink;
      ctx.lineWidth = 9;
      ctx.beginPath();
      ctx.moveTo(-26, 26);
      ctx.lineTo(-26, -26);
      ctx.lineTo(30, 32);
      ctx.moveTo(24, -26);
      ctx.lineTo(24, 2);
      ctx.stroke();
      break;
    }
    case 'typescript':
    case 'javascript': {
      ctx.strokeRect(-r * 0.72, -r * 0.72, r * 1.44, r * 1.44);
      ctx.fillStyle = ink;
      ctx.font = '700 62px HeroDisplay, Space, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(key === 'typescript' ? 'TS' : 'JS', 0, 4);
      break;
    }
    case 'python': {
      ctx.beginPath();
      ctx.roundRect(-52, -56, 62, 50, 18);
      ctx.stroke();
      ctx.strokeStyle = ink;
      ctx.beginPath();
      ctx.roundRect(-10, 6, 62, 50, 18);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(-28, -36, 5, 0, Math.PI * 2);
      ctx.arc(28, 36, 5, 0, Math.PI * 2);
      ctx.fillStyle = accent;
      ctx.fill();
      break;
    }
    case 'sql': {
      for (const yOff of [-34, 0, 34]) {
        ctx.beginPath();
        ctx.ellipse(0, yOff, 56, 17, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.moveTo(-56, -34);
      ctx.lineTo(-56, 34);
      ctx.moveTo(56, -34);
      ctx.lineTo(56, 34);
      ctx.stroke();
      break;
    }
    case 'supabase': {
      ctx.beginPath();
      ctx.moveTo(10, -64);
      ctx.lineTo(-42, 8);
      ctx.lineTo(4, 8);
      ctx.lineTo(-10, 64);
      ctx.lineTo(44, -8);
      ctx.lineTo(-2, -8);
      ctx.closePath();
      ctx.fill();
      break;
    }
    case 'powerbi': {
      const bars = [
        [-42, 16, 22, 46],
        [-10, -14, 22, 76],
        [22, -46, 22, 108],
      ];
      bars.forEach(([bx, by, bw, bh], i) => {
        ctx.fillStyle = i === 2 ? ink : accent;
        ctx.beginPath();
        ctx.roundRect(bx, by, bw, bh, 6);
        ctx.fill();
      });
      break;
    }
    case 'figma': {
      const s = 22;
      ctx.beginPath();
      ctx.arc(-s, -s * 2, s, Math.PI / 2, Math.PI * 1.5);
      ctx.arc(-s, -s * 2, s, -Math.PI / 2, Math.PI / 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(s, -s * 2, s, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(-s, 0, s, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = ink;
      ctx.beginPath();
      ctx.arc(s, 0, s, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(-s, s * 2, s, 0, Math.PI * 2);
      ctx.stroke();
      break;
    }
    case 'css':
    case 'html': {
      ctx.beginPath();
      ctx.moveTo(-18, -32);
      ctx.lineTo(-56, 0);
      ctx.lineTo(-18, 32);
      ctx.moveTo(18, -32);
      ctx.lineTo(56, 0);
      ctx.lineTo(18, 32);
      ctx.moveTo(8, -42);
      ctx.lineTo(-8, 42);
      ctx.stroke();
      break;
    }
    case 'github': {
      ctx.beginPath();
      ctx.arc(-28, -36, 12, 0, Math.PI * 2);
      ctx.arc(-28, 36, 12, 0, Math.PI * 2);
      ctx.arc(32, 0, 12, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-28, -24);
      ctx.lineTo(-28, 24);
      ctx.moveTo(-28, 24);
      ctx.bezierCurveTo(-28, 2, 32, 24, 32, 12);
      ctx.stroke();
      break;
    }
    case 'vercel': {
      ctx.beginPath();
      ctx.moveTo(0, -56);
      ctx.lineTo(62, 46);
      ctx.lineTo(-62, 46);
      ctx.closePath();
      ctx.fill();
      break;
    }
    case 'gcloud': {
      ctx.beginPath();
      ctx.arc(-18, 12, 28, Math.PI * 0.5, Math.PI * 1.65);
      ctx.arc(10, -14, 32, Math.PI * 1.15, Math.PI * 2.1);
      ctx.arc(30, 12, 24, -Math.PI * 0.35, Math.PI * 0.5);
      ctx.closePath();
      ctx.stroke();
      break;
    }
    case 'analytics': {
      ctx.beginPath();
      ctx.moveTo(-58, 44);
      ctx.lineTo(-58, -44);
      ctx.moveTo(-58, 44);
      ctx.lineTo(58, 44);
      ctx.stroke();
      ctx.strokeStyle = ink;
      ctx.beginPath();
      ctx.moveTo(-42, 22);
      ctx.lineTo(-10, -8);
      ctx.lineTo(16, 10);
      ctx.lineTo(48, -32);
      ctx.stroke();
      break;
    }
    case 'java': {
      ctx.beginPath();
      ctx.arc(0, 8, 42, 0, Math.PI);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-42, 8);
      ctx.lineTo(42, 8);
      ctx.moveTo(-16, -16);
      ctx.quadraticCurveTo(-24, -36, -10, -52);
      ctx.moveTo(14, -16);
      ctx.quadraticCurveTo(6, -36, 20, -52);
      ctx.stroke();
      break;
    }
  }
  ctx.restore();
}

function buildAtlasCanvas(): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = ATLAS_SIZE;
  canvas.height = ATLAS_SIZE;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  const cellW = ATLAS_SIZE / TILE_COLS;
  const cellH = ATLAS_SIZE / TILE_ROWS;

  RIBBON_TILES.forEach((tile, idx) => {
    const col = idx % TILE_COLS;
    const row = Math.floor(idx / TILE_COLS);
    const x = col * cellW;
    const y = row * cellH;

    // Rich vertical dual-tone gradient card
    const grad = ctx.createLinearGradient(x, y, x + cellW, y + cellH);
    grad.addColorStop(0, tile.bg);
    grad.addColorStop(1, tile.bg2);
    ctx.fillStyle = grad;
    ctx.fillRect(x, y, cellW, cellH);

    // Subtle soft atmospheric highlight
    const rad = ctx.createRadialGradient(
      x + cellW * 0.25,
      y + cellH * 0.22,
      20,
      x + cellW * 0.5,
      y + cellH * 0.5,
      cellW * 0.72,
    );
    rad.addColorStop(0, 'rgba(255,255,255,0.14)');
    rad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = rad;
    ctx.fillRect(x, y, cellW, cellH);

    // Delicate inner editorial card border
    ctx.strokeStyle = 'rgba(255,255,255,0.16)';
    ctx.lineWidth = 3;
    ctx.strokeRect(x + 28, y + 28, cellW - 56, cellH - 56);

    // Top row: micro tag + index
    ctx.fillStyle = tile.accent;
    ctx.font = '600 26px ui-monospace, monospace';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText(tile.tag, x + 52, y + 52);

    ctx.textAlign = 'right';
    ctx.fillText(String(idx + 1).padStart(2, '0'), x + cellW - 52, y + 52);

    // Center: crisp custom vector toolkit emblem
    drawToolkitGlyph(ctx, tile.key, x + cellW / 2, y + cellH * 0.46, 68, tile.ink, tile.accent);

    // Bottom: crisp tool title
    ctx.fillStyle = tile.ink;
    ctx.font = '700 44px HeroDisplay, Space, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'bottom';
    ctx.fillText(tile.label, x + cellW / 2, y + cellH - 50);
  });

  return canvas;
}

function buildWordmarkCanvas(width = 4096, height = 1024): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const fontSize = Math.round(height * 0.56);
    ctx.font = `800 ${fontSize}px HeroDisplay, Space, sans-serif`;
    ctx.fillText('Syad-Max', canvas.width / 2, canvas.height / 2 + Math.round(height * 0.02));
  }
  return canvas;
}

export function ContactRibbonHero() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const [dragging, setDragging] = useState(false);
  const [webglReady, setWebglReady] = useState(true);
  const [sceneReady, setSceneReady] = useState(false);

  const offsetRef = useRef(0.35);
  const velocityRef = useRef(0);
  const springRef = useRef({
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    targetX: 0,
    targetY: 0,
    grabU: 0,
  });
  const dragRef = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    lastX: number;
    lastY: number;
    grabU: number;
  } | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const gl = canvas.getContext('webgl', { alpha: true, antialias: true, depth: true });
    if (!gl) {
      setWebglReady(false);
      return;
    }

    const vs = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER);
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
    if (!vs || !fs) {
      setWebglReady(false);
      return;
    }

    const program = gl.createProgram();
    if (!program) return;
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      setWebglReady(false);
      return;
    }
    gl.useProgram(program);

    const aPos = gl.getAttribLocation(program, 'aPos');
    const aNormal = gl.getAttribLocation(program, 'aNormal');
    const aCardUv = gl.getAttribLocation(program, 'aCardUv');
    const aAtlasRect = gl.getAttribLocation(program, 'aAtlasRect');
    const aCardIndex = gl.getAttribLocation(program, 'aCardIndex');

    const uProj = gl.getUniformLocation(program, 'uProj');
    const uAspect = gl.getUniformLocation(program, 'uAspect');
    const uAtlas = gl.getUniformLocation(program, 'uAtlas');
    const uIsWordmark = gl.getUniformLocation(program, 'uIsWordmark');
    const uSeedTip = gl.getUniformLocation(program, 'uSeedTip');
    const uRevealEnd = gl.getUniformLocation(program, 'uRevealEnd');
    const uWordColor = gl.getUniformLocation(program, 'uWordColor');
    const uThemeLight = gl.getUniformLocation(program, 'uThemeLight');

    const atlasTex = gl.createTexture();
    const wordTex = gl.createTexture();
    const maxTexSize = gl.getParameter(gl.MAX_TEXTURE_SIZE) || 2048;
    const wordTexW = maxTexSize >= 4096 ? 4096 : 2048;
    const wordTexH = wordTexW / 4;
    const anisoExt =
      gl.getExtension('EXT_texture_filter_anisotropic') ||
      gl.getExtension('WEBKIT_EXT_texture_filter_anisotropic');
    const maxAniso = anisoExt ? gl.getParameter(anisoExt.MAX_TEXTURE_MAX_ANISOTROPY_EXT) : 0;

    const uploadTexture = (tex: WebGLTexture | null, src: HTMLCanvasElement) => {
      if (!tex) return;
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 0);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      if (anisoExt && maxAniso > 1) {
        gl.texParameterf(gl.TEXTURE_2D, anisoExt.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(8, maxAniso));
      }
    };

    let atlasCanvas = buildAtlasCanvas();
    uploadTexture(atlasTex, atlasCanvas);

    let wordCanvas = buildWordmarkCanvas(wordTexW, wordTexH);
    uploadTexture(wordTex, wordCanvas);
    if (document.fonts?.ready) {
      document.fonts.ready.then(() => {
        atlasCanvas = buildAtlasCanvas();
        uploadTexture(atlasTex, atlasCanvas);
        wordCanvas = buildWordmarkCanvas(wordTexW, wordTexH);
        uploadTexture(wordTex, wordCanvas);
      });
    }

    const ribbonBuf = gl.createBuffer();
    const wordBuf = gl.createBuffer();

    // Wordmark quad seated neatly at z = 0 (between z < 0 back weave and z > 0 front weave)
    const wHalfW = 1.56;
    const wHalfH = 0.39;
    const wordVerts = new Float32Array([
      -wHalfW,  wHalfH, 0,  0, 0, 1,  0, 0,  0, 0, 1, 1,  0,
       wHalfW,  wHalfH, 0,  0, 0, 1,  1, 0,  0, 0, 1, 1,  0,
      -wHalfW, -wHalfH, 0,  0, 0, 1,  0, 1,  0, 0, 1, 1,  0,
       wHalfW,  wHalfH, 0,  0, 0, 1,  1, 0,  0, 0, 1, 1,  0,
       wHalfW, -wHalfH, 0,  0, 0, 1,  1, 1,  0, 0, 1, 1,  0,
      -wHalfW, -wHalfH, 0,  0, 0, 1,  0, 1,  0, 0, 1, 1,  0,
    ]);
    gl.bindBuffer(gl.ARRAY_BUFFER, wordBuf);
    gl.bufferData(gl.ARRAY_BUFFER, wordVerts, gl.STATIC_DRAW);

    // 13 floats per vertex * 6 verts per subdiv * SUBDIVS * CARD_COUNT
    const floatsPerVert = 13;
    const ribbonVerts = new Float32Array(CARD_COUNT * SUBDIVS * 6 * floatsPerVert);

    const bindAttribs = () => {
      const stride = floatsPerVert * 4;
      gl.enableVertexAttribArray(aPos);
      gl.vertexAttribPointer(aPos, 3, gl.FLOAT, false, stride, 0);
      gl.enableVertexAttribArray(aNormal);
      gl.vertexAttribPointer(aNormal, 3, gl.FLOAT, false, stride, 12);
      gl.enableVertexAttribArray(aCardUv);
      gl.vertexAttribPointer(aCardUv, 2, gl.FLOAT, false, stride, 24);
      gl.enableVertexAttribArray(aAtlasRect);
      gl.vertexAttribPointer(aAtlasRect, 4, gl.FLOAT, false, stride, 32);
      gl.enableVertexAttribArray(aCardIndex);
      gl.vertexAttribPointer(aCardIndex, 1, gl.FLOAT, false, stride, 48);
    };

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let raf = 0;
    let lastTime = performance.now();
    const introStart = lastTime;
    const introDuration = reducedMotion ? 0 : 1450;

    const camDist = 2.68;
    const proj = perspectiveMatrix((48 * Math.PI) / 180, 0.2, 12);

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(1, Math.round(rect.width * dpr));
      const h = Math.max(1, Math.round(rect.height * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      gl.viewport(0, 0, w, h);
    };

    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    resize();

    const frameLoop = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const isDragging = dragRef.current !== null;
      if (!isDragging) {
        const idleSpeed = reducedMotion ? 0 : 0.085;
        offsetRef.current += (idleSpeed + velocityRef.current) * dt;
        velocityRef.current *= Math.pow(0.04, dt);
        if (Math.abs(velocityRef.current) < 0.001) velocityRef.current = 0;
      }

      // Elastic damped spring for flexible ribbon bend/stretch
      const sp = springRef.current;
      const stiffness = isDragging ? 210 : 120;
      const damping = isDragging ? 22 : 11;
      const ax = (sp.targetX - sp.x) * stiffness - sp.vx * damping;
      const ay = (sp.targetY - sp.y) * stiffness - sp.vy * damping;
      sp.vx += ax * dt;
      sp.vy += ay * dt;
      sp.x += sp.vx * dt;
      sp.y += sp.vy * dt;
      const activeDeform: PullDeform = { x: sp.x, y: sp.y, grabU: sp.grabU };

      const rawIntro = introDuration > 0 ? Math.min(1, (now - introStart) / introDuration) : 1;
      const introEase = 1 - Math.pow(1 - rawIntro, 3);
      const revealEnd = introEase * CARD_COUNT;
      const seedTip = rawIntro < 1 ? 1 - Math.pow(rawIntro, 2) : 0;

      const isDay = document.documentElement.dataset.theme === 'day';
      const aspect = Math.max(0.65, canvas.width / Math.max(1, canvas.height));

      // Rebuild curved card ribbon strip vertices for current phase offset & flexible spring bend
      const step = (Math.PI * 2) / CARD_COUNT;
      const cardAngularSpan = step * 0.962;
      const halfBand = 0.252;
      let ptr = 0;

      for (let c = 0; c < CARD_COUNT; c++) {
        const tileIdx = c % RIBBON_TILES.length;
        const col = tileIdx % TILE_COLS;
        const row = Math.floor(tileIdx / TILE_COLS);
        const u0 = (col + 0.015) / TILE_COLS;
        const v0 = (row + 0.015) / TILE_ROWS;
        const u1 = (col + 0.985) / TILE_COLS;
        const v1 = (row + 0.985) / TILE_ROWS;

        const baseU = c * step + offsetRef.current;

        for (let s = 0; s < SUBDIVS; s++) {
          const tA = s / SUBDIVS;
          const tB = (s + 1) / SUBDIVS;
          const fA = curveFrame(baseU + tA * cardAngularSpan, activeDeform);
          const fB = curveFrame(baseU + tB * cardAngularSpan, activeDeform);

          const pA0: [number, number, number] = [
            fA.pos[0] - fA.side[0] * halfBand,
            fA.pos[1] - fA.side[1] * halfBand,
            fA.pos[2] - fA.side[2] * halfBand - camDist,
          ];
          const pA1: [number, number, number] = [
            fA.pos[0] + fA.side[0] * halfBand,
            fA.pos[1] + fA.side[1] * halfBand,
            fA.pos[2] + fA.side[2] * halfBand - camDist,
          ];
          const pB0: [number, number, number] = [
            fB.pos[0] - fB.side[0] * halfBand,
            fB.pos[1] - fB.side[1] * halfBand,
            fB.pos[2] - fB.side[2] * halfBand - camDist,
          ];
          const pB1: [number, number, number] = [
            fB.pos[0] + fB.side[0] * halfBand,
            fB.pos[1] + fB.side[1] * halfBand,
            fB.pos[2] + fB.side[2] * halfBand - camDist,
          ];

          const pushVert = (
            p: [number, number, number],
            n: [number, number, number],
            cu: number,
            cv: number,
          ) => {
            ribbonVerts[ptr++] = p[0];
            ribbonVerts[ptr++] = p[1];
            ribbonVerts[ptr++] = p[2];
            ribbonVerts[ptr++] = n[0];
            ribbonVerts[ptr++] = n[1];
            ribbonVerts[ptr++] = n[2];
            ribbonVerts[ptr++] = cu;
            ribbonVerts[ptr++] = cv;
            ribbonVerts[ptr++] = u0;
            ribbonVerts[ptr++] = v0;
            ribbonVerts[ptr++] = u1;
            ribbonVerts[ptr++] = v1;
            ribbonVerts[ptr++] = c;
          };

          pushVert(pA0, fA.normal, tA, 1);
          pushVert(pB0, fB.normal, tB, 1);
          pushVert(pA1, fA.normal, tA, 0);

          pushVert(pB0, fB.normal, tB, 1);
          pushVert(pB1, fB.normal, tB, 0);
          pushVert(pA1, fA.normal, tA, 0);
        }
      }

      gl.depthMask(true);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.enable(gl.DEPTH_TEST);
      gl.depthFunc(gl.LEQUAL);
      gl.enable(gl.BLEND);
      gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

      gl.uniformMatrix4fv(uProj, false, proj);
      gl.uniform1f(uAspect, aspect);
      gl.uniform1i(uAtlas, 0);
      gl.uniform1f(uThemeLight, isDay ? 1 : 0);
      gl.uniform3f(
        uWordColor,
        isDay ? 0.043 : 0.961,
        isDay ? 0.059 : 0.969,
        isDay ? 0.176 : 0.984,
      );

      // 1. Draw all 3D curved ribbon cards first so they populate the Z-buffer
      gl.uniform1f(uIsWordmark, 0);
      gl.uniform1f(uSeedTip, seedTip);
      gl.uniform1f(uRevealEnd, revealEnd);
      gl.bindTexture(gl.TEXTURE_2D, atlasTex);
      gl.bindBuffer(gl.ARRAY_BUFFER, ribbonBuf);
      gl.bufferData(gl.ARRAY_BUFFER, ribbonVerts, gl.DYNAMIC_DRAW);
      bindAttribs();
      gl.drawArrays(gl.TRIANGLES, 0, CARD_COUNT * SUBDIVS * 6);

      // 2. Draw wordmark at z = -camDist with depth writes off so back cards never suffer alpha cutout fringes
      const wordOffsetZ = -camDist;
      const wordVertsMoved = new Float32Array(wordVerts);
      for (let i = 0; i < 6; i++) {
        wordVertsMoved[i * floatsPerVert + 2] = wordOffsetZ;
      }
      gl.depthMask(false);
      gl.uniform1f(uIsWordmark, 1);
      gl.uniform1f(uSeedTip, 0);
      gl.uniform1f(uRevealEnd, CARD_COUNT);
      gl.bindTexture(gl.TEXTURE_2D, wordTex);
      gl.bindBuffer(gl.ARRAY_BUFFER, wordBuf);
      gl.bufferData(gl.ARRAY_BUFFER, wordVertsMoved, gl.DYNAMIC_DRAW);
      bindAttribs();
      gl.drawArrays(gl.TRIANGLES, 0, 6);
      gl.depthMask(true);

      if (!firstFrameDone) {
        firstFrameDone = true;
        setSceneReady(true);
      }

      raf = window.requestAnimationFrame(frameLoop);
    };

    let firstFrameDone = false;
    raf = window.requestAnimationFrame(frameLoop);

    return () => {
      window.cancelAnimationFrame(raf);
      ro.disconnect();
      gl.deleteBuffer(ribbonBuf);
      gl.deleteBuffer(wordBuf);
      gl.deleteTexture(atlasTex);
      gl.deleteTexture(wordTex);
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
  }, []);

  const handlePointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!event.isPrimary || event.button !== 0) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const aspect = Math.max(0.65, rect.width / Math.max(1, rect.height));
    // Approximate world space coordinates at z = 0 plane (fov 48deg, camDist 2.68)
    const halfH = Math.tan((24 * Math.PI) / 180) * 2.68;
    const wx = ((event.clientX - rect.left) / Math.max(1, rect.width) - 0.5) * 2 * halfH * aspect;
    const wy = (0.5 - (event.clientY - rect.top) / Math.max(1, rect.height)) * 2 * halfH;

    let bestU = 0;
    let bestD = Infinity;
    for (let i = 0; i < 64; i++) {
      const u = (i / 64) * Math.PI * 2;
      const p = curvePoint(u);
      const d = Math.hypot(p[0] - wx, p[1] - wy);
      if (d < bestD) {
        bestD = d;
        bestU = u;
      }
    }

    springRef.current.grabU = bestU;
    dragRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      lastX: event.clientX,
      lastY: event.clientY,
      grabU: bestU,
    };
    event.currentTarget.setPointerCapture(event.pointerId);
    setDragging(true);
    velocityRef.current = 0;
  };

  const handlePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const g = dragRef.current;
    if (!g || g.pointerId !== event.pointerId) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const scale = 2.4 / Math.max(300, rect.height);

    const dx = event.clientX - g.lastX;
    const dy = event.clientY - g.lastY;
    g.lastX = event.clientX;
    g.lastY = event.clientY;

    // Bend target follows cumulative grab offset smoothly (elastic stretch)
    const rawPullX = (event.clientX - g.startX) * scale * 0.65;
    const rawPullY = -(event.clientY - g.startY) * scale * 0.65;
    const mag = Math.hypot(rawPullX, rawPullY);
    const maxPull = 0.62;
    const clampScale = mag > maxPull ? maxPull / mag : 1;
    springRef.current.targetX = rawPullX * clampScale;
    springRef.current.targetY = rawPullY * clampScale;

    // Also glide cards smoothly along curve tangent direction of the grabbed segment
    const tan = curveTangent(g.grabU);
    const tangentSlide = dx * tan[0] - dy * tan[1];
    const delta = (tangentSlide * 0.7 + dx * 0.45) * 0.0042;
    offsetRef.current += delta;
    velocityRef.current = Math.max(-4.5, Math.min(4.5, delta * 42));
  };

  const handlePointerUp = (event: ReactPointerEvent<HTMLDivElement>) => {
    const g = dragRef.current;
    if (!g || g.pointerId !== event.pointerId) return;
    dragRef.current = null;
    springRef.current.targetX = 0;
    springRef.current.targetY = 0;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    setDragging(false);
  };

  return (
    <section className={styles.heroStage} aria-label="Interactive contact ribbon showcase">
      {!sceneReady && webglReady && (
        <div className={styles.skeletonOverlay} role="status" aria-label="Loading 3D ribbon">
          <div className={styles.skeletonFigureEight}>
            <div className={`skeleton-block ${styles.skeletonLobe}`} />
            <div className={`skeleton-block ${styles.skeletonLobe}`} />
            <div className={`skeleton-block ${styles.skeletonWord}`} />
          </div>
        </div>
      )}
      {!webglReady && (
        <div className={styles.fallbackWordmark} aria-hidden="true">
          Syad-Max
        </div>
      )}

      <div
        ref={wrapRef}
        className={styles.canvasWrap}
        data-dragging={dragging}
        role="region"
        aria-label="Interactive 3D toolkit ribbon. Drag to pull the ribbon."
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
      >
        <canvas ref={canvasRef} className={styles.ribbonCanvas} />
      </div>

      <div className={styles.heroBottom}>
        <p className={styles.heroLead}>
          A project to build, a question to explore, or just a good conversation.
        </p>
      </div>
    </section>
  );
}
