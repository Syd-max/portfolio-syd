import type { Project } from './types';

export type ShowcaseSlideVariant = 'hero' | 'detail' | 'grid' | 'architecture' | 'process';

function roundRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  if (typeof ctx.roundRect === 'function') {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
    return;
  }
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function getPalette(slug: string) {
  if (slug === 'litera-smart-library') {
    return {
      bg: '#b4c6b9',
      surface: '#16281f',
      accent: '#2f503d',
      ink: '#1f362b',
      light: '#eef4ef',
      badge: '#d6decf',
      tag: 'SMART LIBRARY SYSTEM',
    };
  }
  if (slug === 'indscript-community') {
    return {
      bg: '#c7b9dc',
      surface: '#1a1326',
      accent: '#755397',
      ink: '#312049',
      light: '#f4f0fa',
      badge: '#e5dcf4',
      tag: 'COMMUNITY PLATFORM',
    };
  }
  if (slug === 'pride-industri-2026') {
    return {
      bg: '#e48350',
      surface: '#1a110e',
      accent: '#b34724',
      ink: '#331d16',
      light: '#fff5ee',
      badge: '#ffd6be',
      tag: 'EVENT & CHECK-IN',
    };
  }
  return {
    bg: '#b7d1dc',
    surface: '#141c21',
    accent: '#3d6570',
    ink: '#182429',
    light: '#f1f6f8',
    badge: '#d7e6ec',
    tag: 'WEB PROJECT',
  };
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
  maxLines = 4,
) {
  const words = text.split(/\s+/);
  let line = '';
  let lines = 0;
  for (let i = 0; i < words.length; i++) {
    const test = line ? `${line} ${words[i]}` : words[i];
    if (ctx.measureText(test).width > maxWidth && line) {
      if (lines === maxLines - 1) {
        let trimmed = line;
        while (trimmed.length > 3 && ctx.measureText(`${trimmed}…`).width > maxWidth) {
          trimmed = trimmed.slice(0, -1).trimEnd();
        }
        ctx.fillText(`${trimmed}…`, x, y + lines * lineHeight);
        return;
      }
      ctx.fillText(line, x, y + lines * lineHeight);
      lines++;
      line = words[i];
    } else {
      line = test;
    }
  }
  if (line && lines < maxLines) {
    ctx.fillText(line, x, y + lines * lineHeight);
  }
}

export function drawProjectShowcaseCanvas(
  canvas: HTMLCanvasElement,
  project: Project,
  variant: ShowcaseSlideVariant = 'hero',
  previewImage?: HTMLImageElement | null,
) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const w = canvas.width;
  const h = canvas.height;
  const palette = getPalette(project.slug);
  const displayFont = 'HeroDisplay, "Space", Arial, sans-serif';
  const monoFont = 'ui-monospace, monospace';

  ctx.clearRect(0, 0, w, h);

  if (variant === 'hero') {
    if (previewImage && previewImage.complete && previewImage.naturalWidth > 0) {
      const iw = previewImage.naturalWidth;
      const ih = previewImage.naturalHeight;
      const scale = Math.min(w / iw, h / ih);
      const drawW = iw * scale;
      const drawH = ih * scale;
      const drawX = (w - drawW) * 0.5;
      const drawY = (h - drawH) * 0.5;

      // Bleed edge strips smoothly into any letterbox margin so full-bleed hero never crops text
      const padX = Math.ceil(drawX);
      const padY = Math.ceil(drawY);
      if (padX > 0) {
        ctx.drawImage(previewImage, 0, 0, Math.min(4, iw), ih, 0, drawY, padX + 1, drawH);
        ctx.drawImage(
          previewImage,
          Math.max(0, iw - 4),
          0,
          Math.min(4, iw),
          ih,
          drawX + drawW - 1,
          drawY,
          w - (drawX + drawW) + 2,
          drawH,
        );
      }
      if (padY > 0) {
        ctx.drawImage(previewImage, 0, 0, iw, Math.min(4, ih), 0, 0, w, padY + 1);
        ctx.drawImage(
          previewImage,
          0,
          Math.max(0, ih - 4),
          iw,
          Math.min(4, ih),
          0,
          drawY + drawH - 1,
          w,
          h - (drawY + drawH) + 2,
        );
      }

      ctx.drawImage(previewImage, drawX, drawY, drawW, drawH);
      return;
    }

    // Fallback procedural editorial cover when no live screenshot is available
    ctx.fillStyle = palette.bg;
    ctx.fillRect(0, 0, w, h);

    // Architectural drafting grid
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.06)';
    ctx.lineWidth = 1;
    for (let x = 48; x < w; x += 64) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let y = 48; y < h; y += 64) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    // Top metadata bar
    ctx.fillStyle = palette.ink;
    ctx.font = `700 ${Math.round(w * 0.013)}px ${monoFont}`;
    ctx.fillText(`SYAD / ${project.category.toUpperCase()}`, w * 0.06, h * 0.09);
    ctx.textAlign = 'right';
    ctx.fillText(palette.tag, w * 0.94, h * 0.09);
    ctx.textAlign = 'left';

    // Signature geometric motif per project
    if (project.slug === 'litera-smart-library') {
      ctx.strokeStyle = 'rgba(38, 63, 50, 0.18)';
      ctx.lineWidth = 1.5;
      [180, 140, 100].forEach((r) => {
        ctx.beginPath();
        ctx.arc(w * 0.78, h * 0.34, r * (w / 960), 0, Math.PI * 2);
        ctx.stroke();
      });
      ctx.save();
      ctx.translate(w * 0.75, h * 0.34);
      ctx.rotate(-0.24);
      ctx.fillStyle = '#2f503d';
      roundRectPath(ctx, -w * 0.09, -h * 0.17, w * 0.18, h * 0.34, 12);
      ctx.fill();
      ctx.fillStyle = '#d6decf';
      ctx.font = `800 ${Math.round(w * 0.075)}px ${displayFont}`;
      ctx.fillText('L', -w * 0.055, -h * 0.01);
      ctx.restore();
    } else if (project.slug === 'indscript-community') {
      ctx.strokeStyle = '#755397';
      ctx.lineWidth = Math.max(8, w * 0.018);
      ctx.globalAlpha = 0.45;
      [
        [0.74, 0.23],
        [0.82, 0.31],
        [0.72, 0.36],
        [0.79, 0.42],
      ].forEach(([cx, cy]) => {
        ctx.beginPath();
        ctx.arc(w * cx, h * cy, w * 0.052, 0, Math.PI * 2);
        ctx.stroke();
      });
      ctx.globalAlpha = 1;
    } else if (project.slug === 'pride-industri-2026') {
      ctx.fillStyle = 'rgba(57, 37, 29, 0.25)';
      ctx.font = `800 ${Math.round(w * 0.28)}px ${displayFont}`;
      ctx.fillText('✳', w * 0.68, h * 0.48);
    } else {
      ctx.strokeStyle = 'rgba(24, 36, 41, 0.22)';
      ctx.lineWidth = 2;
      [170, 120].forEach((r) => {
        ctx.beginPath();
        ctx.arc(w * 0.78, h * 0.34, r * (w / 960), 0, Math.PI * 2);
        ctx.stroke();
      });
    }

    // Large condensed title scaled to fit cleanly without truncation
    ctx.fillStyle = palette.ink;
    const upperTitle = project.title.toUpperCase();
    let titleSize = Math.round(w * 0.088);
    ctx.font = `800 ${titleSize}px ${displayFont}`;
    const maxTitleWidth = w * 0.86;
    while (titleSize > w * 0.042 && ctx.measureText(upperTitle).width > maxTitleWidth) {
      titleSize -= 2;
      ctx.font = `800 ${titleSize}px ${displayFont}`;
    }
    ctx.fillText(upperTitle, w * 0.06, h * 0.35);

    // Bottom dark editorial panel inside slide
    ctx.fillStyle = palette.surface;
    roundRectPath(ctx, w * 0.06, h * 0.47, w * 0.88, h * 0.45, 14);
    ctx.fill();

    ctx.fillStyle = palette.light;
    ctx.font = `600 ${Math.round(w * 0.028)}px ${displayFont}`;
    wrapText(ctx, project.summary, w * 0.095, h * 0.58, w * 0.46, h * 0.06, 2);

    ctx.fillStyle = 'rgba(255, 255, 255, 0.68)';
    ctx.font = `400 ${Math.round(w * 0.0155)}px ${displayFont}`;
    wrapText(ctx, project.description, w * 0.095, h * 0.71, w * 0.46, h * 0.042, 3);

    // Right live website preview frame (or accent badge fallback)
    const previewX = w * 0.585;
    const previewY = h * 0.52;
    const previewW = w * 0.32;
    const previewH = h * 0.35;

    if (previewImage && previewImage.complete && previewImage.naturalWidth > 0) {
      ctx.save();
      roundRectPath(ctx, previewX, previewY, previewW, previewH, 10);
      ctx.clip();
      const imgAspect = previewImage.naturalWidth / previewImage.naturalHeight;
      const boxAspect = previewW / previewH;
      let drawW = previewW;
      let drawH = previewH;
      let drawX = previewX;
      let drawY = previewY;
      if (imgAspect > boxAspect) {
        drawW = previewH * imgAspect;
        drawX = previewX - (drawW - previewW) * 0.5;
      } else {
        drawH = previewW / imgAspect;
        drawY = previewY - (drawH - previewH) * 0.15;
      }
      ctx.drawImage(previewImage, drawX, drawY, drawW, drawH);
      ctx.restore();
      ctx.strokeStyle = 'rgba(255,255,255,0.18)';
      ctx.lineWidth = 1.5;
      roundRectPath(ctx, previewX, previewY, previewW, previewH, 10);
      ctx.stroke();
    } else {
      ctx.fillStyle = palette.accent;
      roundRectPath(ctx, previewX, previewY, previewW, previewH, 10);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.font = `700 ${Math.round(w * 0.013)}px ${monoFont}`;
      ctx.fillText('CASE STUDY', previewX + w * 0.03, previewY + h * 0.1);
      ctx.font = `700 ${Math.round(w * 0.02)}px ${displayFont}`;
      ctx.fillText(
        project.live_url ? 'Live build ↗' : 'Overview →',
        previewX + w * 0.03,
        previewY + h * 0.21,
      );
    }
    return;
  }

  if (variant === 'detail') {
    // Workstation / CRT-style editorial overview card
    ctx.fillStyle = '#0e0f12';
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = '#18191e';
    roundRectPath(ctx, w * 0.07, h * 0.08, w * 0.86, h * 0.84, 16);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.1)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Window header
    ctx.fillStyle = '#23252c';
    roundRectPath(ctx, w * 0.07, h * 0.08, w * 0.86, h * 0.08, 16);
    ctx.fill();
    ['#ff5f56', '#ffbd2e', '#27c93f'].forEach((dot, i) => {
      ctx.fillStyle = dot;
      ctx.beginPath();
      ctx.arc(w * 0.11 + i * (w * 0.022), h * 0.12, w * 0.006, 0, Math.PI * 2);
      ctx.fill();
    });

    ctx.fillStyle = '#9ca3af';
    ctx.font = `600 ${Math.round(w * 0.013)}px ${monoFont}`;
    ctx.fillText(project.slug, w * 0.2, h * 0.125);

    ctx.fillStyle = palette.bg;
    ctx.font = `800 ${Math.round(w * 0.05)}px ${displayFont}`;
    ctx.fillText(project.title, w * 0.12, h * 0.31);

    ctx.fillStyle = '#e5e7eb';
    ctx.font = `400 ${Math.round(w * 0.02)}px ${displayFont}`;
    wrapText(ctx, project.description, w * 0.12, h * 0.4, w * 0.74, h * 0.052, 4);

    // Metadata footer rows
    const rows = [
      ['Category', project.category],
      ['Status', project.status === 'published' ? 'Published' : 'Draft'],
      ['Link', project.live_url || project.github_url || 'Private / Inquiry'],
    ];
    rows.forEach(([label, value], i) => {
      const ry = h * (0.67 + i * 0.075);
      ctx.strokeStyle = 'rgba(255,255,255,0.09)';
      ctx.beginPath();
      ctx.moveTo(w * 0.12, ry - h * 0.035);
      ctx.lineTo(w * 0.88, ry - h * 0.035);
      ctx.stroke();

      ctx.fillStyle = '#8a8a93';
      ctx.font = `600 ${Math.round(w * 0.013)}px ${monoFont}`;
      ctx.fillText(label.toUpperCase(), w * 0.12, ry);

      ctx.fillStyle = '#f4f4f5';
      ctx.font = `500 ${Math.round(w * 0.015)}px ${monoFont}`;
      ctx.fillText(value, w * 0.34, ry);
    });
    return;
  }

  if (variant === 'grid') {
    // Visual system & color palette breakdown
    ctx.fillStyle = '#f6f6f8';
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = '#111114';
    ctx.font = `800 ${Math.round(w * 0.034)}px ${displayFont}`;
    ctx.fillText('VISUAL SYSTEM & PALETTE', w * 0.06, h * 0.13);

    const swatches = [
      { label: 'PRIMARY', hex: palette.bg, text: palette.ink },
      { label: 'SURFACE', hex: palette.surface, text: '#ffffff' },
      { label: 'ACCENT', hex: palette.accent, text: '#ffffff' },
      { label: 'BADGE', hex: palette.badge, text: palette.ink },
    ];
    const boxW = (w * 0.88 - w * 0.06) / 4;
    swatches.forEach((s, i) => {
      const sx = w * 0.06 + i * (boxW + w * 0.02);
      ctx.fillStyle = s.hex;
      roundRectPath(ctx, sx, h * 0.21, boxW, h * 0.36, 10);
      ctx.fill();
      ctx.fillStyle = s.text;
      ctx.font = `700 ${Math.round(w * 0.013)}px ${monoFont}`;
      ctx.fillText(s.label, sx + w * 0.016, h * 0.29);
      ctx.font = `700 ${Math.round(w * 0.018)}px ${monoFont}`;
      ctx.fillText(s.hex.toUpperCase(), sx + w * 0.016, h * 0.51);
    });

    ctx.fillStyle = '#111114';
    roundRectPath(ctx, w * 0.06, h * 0.64, w * 0.88, h * 0.26, 12);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = `700 ${Math.round(w * 0.026)}px ${displayFont}`;
    ctx.fillText(project.summary, w * 0.09, h * 0.75);
    ctx.fillStyle = '#a1a1aa';
    ctx.font = `500 ${Math.round(w * 0.014)}px ${monoFont}`;
    ctx.fillText(`DISPLAY: PLUS JAKARTA / SPACE GROTESK   •   SLUG: /projects/${project.slug}`, w * 0.09, h * 0.83);
    return;
  }

  if (variant === 'architecture') {
    // Toolkit / Stack breakdown
    ctx.fillStyle = palette.surface;
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = palette.bg;
    ctx.font = `700 ${Math.round(w * 0.014)}px ${monoFont}`;
    ctx.fillText('04 / TOOLKIT & ARCHITECTURE', w * 0.06, h * 0.13);

    ctx.fillStyle = '#ffffff';
    ctx.font = `800 ${Math.round(w * 0.044)}px ${displayFont}`;
    ctx.fillText('Built around real needs.', w * 0.06, h * 0.24);

    const items =
      project.technologies.length > 0
        ? project.technologies
        : [project.category, 'Responsive UI', 'Database Workflow', 'Clean Architecture'];

    items.slice(0, 6).forEach((tech, i) => {
      const col = i % 2;
      const row = Math.floor(i / 2);
      const bx = w * 0.06 + col * (w * 0.45);
      const by = h * 0.34 + row * (h * 0.18);
      ctx.fillStyle = 'rgba(255,255,255,0.06)';
      roundRectPath(ctx, bx, by, w * 0.42, h * 0.14, 10);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.12)';
      ctx.lineWidth = 1;
      ctx.stroke();

      ctx.fillStyle = palette.bg;
      ctx.font = `700 ${Math.round(w * 0.013)}px ${monoFont}`;
      ctx.fillText(`0${i + 1}`, bx + w * 0.025, by + h * 0.085);

      ctx.fillStyle = '#ffffff';
      ctx.font = `700 ${Math.round(w * 0.022)}px ${displayFont}`;
      ctx.fillText(tech, bx + w * 0.08, by + h * 0.085);
    });
    return;
  }

  // 'process': 3-step build overview
  ctx.fillStyle = '#111114';
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = palette.bg;
  ctx.font = `800 ${Math.round(w * 0.036)}px ${displayFont}`;
  ctx.fillText("HERE'S HOW IT COMES TOGETHER", w * 0.06, h * 0.16);

  const steps = [
    ['01', 'Problem & Scope', 'Grounded in real user & operational workflows.'],
    ['02', 'Interface & Data', 'Clear typography, structured states, reliable storage.'],
    ['03', 'Ship & Iterate', 'Tested end-to-end and deployed for live usage.'],
  ];
  const cardW = (w * 0.88 - w * 0.04) / 3;
  steps.forEach(([num, heading, body], i) => {
    const cx = w * 0.06 + i * (cardW + w * 0.02);
    ctx.fillStyle = '#1b1c22';
    roundRectPath(ctx, cx, h * 0.25, cardW, h * 0.62, 12);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.1)';
    ctx.stroke();

    ctx.fillStyle = palette.bg;
    ctx.font = `700 ${Math.round(w * 0.024)}px ${monoFont}`;
    ctx.fillText(num, cx + w * 0.025, h * 0.36);

    ctx.fillStyle = '#ffffff';
    ctx.font = `700 ${Math.round(w * 0.023)}px ${displayFont}`;
    ctx.fillText(heading, cx + w * 0.025, h * 0.47);

    ctx.fillStyle = '#a1a1aa';
    ctx.font = `400 ${Math.round(w * 0.015)}px ${displayFont}`;
    wrapText(ctx, body, cx + w * 0.025, h * 0.56, cardW - w * 0.05, h * 0.045, 4);
  });
}
