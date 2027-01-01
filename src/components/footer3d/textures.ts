import * as THREE from 'three';

export interface TextureQualityOptions {
  lowEnd?: boolean;
}

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

function finalizeTexture(
  canvas: HTMLCanvasElement,
  isColor = true,
  repeatX = 1,
  repeatY = 1,
  lowEnd = false,
  noMipmaps = false
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  if (noMipmaps) {
    tex.generateMipmaps = false;
    tex.minFilter = THREE.LinearFilter;
  }
  tex.anisotropy = lowEnd ? 1 : 2;
  tex.needsUpdate = true;
  return tex;
}

/** Soft radial puff used for contrails, water foam, smoke, and light glows */
export function createSoftGlowTexture(opts?: TextureQualityOptions): THREE.CanvasTexture {
  const size = opts?.lowEnd ? 64 : 96;
  const [canvas, ctx] = makeCanvas(size, size);
  const c = size / 2;
  const grad = ctx.createRadialGradient(c, c, 1, c, c, c - 2);
  grad.addColorStop(0, 'rgba(255,255,255,1)');
  grad.addColorStop(0.28, 'rgba(255,255,255,0.72)');
  grad.addColorStop(0.62, 'rgba(255,255,255,0.2)');
  grad.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  return finalizeTexture(canvas, true, 1, 1, opts?.lowEnd, true);
}

/** Brushed aluminum aircraft fuselage with rivets, panel lines, TESCA livery & windows */
export function createAircraftTextures(opts?: TextureQualityOptions) {
  const lowEnd = Boolean(opts?.lowEnd);
  const scale = lowEnd ? 0.5 : 1;
  const [canvas, ctx] = makeCanvas(Math.round(1024 * scale), Math.round(512 * scale));
  const [emCanvas, emCtx] = makeCanvas(Math.round(1024 * scale), Math.round(512 * scale));
  const [bumpCanvas, bumpCtx] = makeCanvas(Math.round(1024 * scale), Math.round(512 * scale));
  ctx.scale(scale, scale);
  emCtx.scale(scale, scale);
  bumpCtx.scale(scale, scale);

  // Base pearlescent bone/silver gradient
  const base = ctx.createLinearGradient(0, 0, 0, 512);
  base.addColorStop(0, '#ffffff');
  base.addColorStop(0.42, '#f4f6f6');
  base.addColorStop(0.62, '#d5dfe0');
  base.addColorStop(1, '#9fb3b6');
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, 1024, 512);

  // Subtle horizontal brushed-metal streaks
  const streakCount = lowEnd ? 180 : 320;
  for (let i = 0; i < streakCount; i++) {
    const y = Math.random() * 512;
    const x = Math.random() * 1024;
    const len = 30 + Math.random() * 140;
    ctx.fillStyle = `rgba(255,255,255,${Math.random() * 0.08})`;
    ctx.fillRect(x, y, len, 1);
  }

  // Deep teal belly cheatline + warm amber accent stripe
  ctx.fillStyle = '#067779';
  ctx.fillRect(0, 315, 1024, 34);
  ctx.fillStyle = '#f08a00';
  ctx.fillRect(0, 304, 1024, 11);

  // Subtle panel seams + rivets
  bumpCtx.fillStyle = '#808080';
  bumpCtx.fillRect(0, 0, 1024, 512);
  ctx.strokeStyle = 'rgba(4,32,34,0.12)';
  ctx.lineWidth = 1.5;
  bumpCtx.strokeStyle = '#555555';
  bumpCtx.lineWidth = 2;

  for (let x = 96; x < 1024; x += 128) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 512);
    ctx.stroke();
    bumpCtx.beginPath();
    bumpCtx.moveTo(x, 0);
    bumpCtx.lineTo(x, 512);
    bumpCtx.stroke();
  }

  // Cabin glowing warm windows
  emCtx.fillStyle = '#000000';
  emCtx.fillRect(0, 0, 1024, 512);

  for (let x = 140; x < 880; x += 28) {
    // Dark window bezel
    ctx.fillStyle = '#0c2325';
    ctx.beginPath();
    ctx.roundRect(x, 232, 13, 20, 5);
    ctx.fill();
    // Warm sunlit cabin glow
    ctx.fillStyle = '#ffe2a8';
    ctx.beginPath();
    ctx.roundRect(x + 2, 235, 9, 14, 3.5);
    ctx.fill();

    emCtx.fillStyle = '#ffc766';
    emCtx.beginPath();
    emCtx.roundRect(x + 2, 235, 9, 14, 3.5);
    emCtx.fill();
  }

  // Subtle rivet dots along belt line
  bumpCtx.fillStyle = '#b8b8b8';
  for (let x = 16; x < 1024; x += 24) {
    bumpCtx.beginPath();
    bumpCtx.arc(x, 298, 1.5, 0, Math.PI * 2);
    bumpCtx.fill();
  }

  return {
    map: finalizeTexture(canvas, true, 1, 1, lowEnd),
    emissiveMap: finalizeTexture(emCanvas, true, 1, 1, lowEnd),
    bumpMap: finalizeTexture(bumpCanvas, false, 1, 1, lowEnd),
  };
}

/** Ripstop nylon parachute fabric with stitched gore panels */
export function createParachuteTextures(opts?: TextureQualityOptions) {
  const lowEnd = Boolean(opts?.lowEnd);
  const scale = lowEnd ? 0.5 : 1;
  const [canvas, ctx] = makeCanvas(Math.round(512 * scale), Math.round(256 * scale));
  const [bumpCanvas, bumpCtx] = makeCanvas(Math.round(512 * scale), Math.round(256 * scale));
  ctx.scale(scale, scale);
  bumpCtx.scale(scale, scale);

  const stripes = ['#faf9f6', '#f08a00', '#067779', '#faf9f6', '#f6a030', '#faf9f6', '#067779', '#f08a00', '#faf9f6'];
  const sw = 512 / stripes.length;
  stripes.forEach((col, i) => {
    ctx.fillStyle = col;
    ctx.fillRect(i * sw, 0, sw + 1, 256);
    // Seam dark edge
    ctx.fillStyle = 'rgba(4,32,34,0.22)';
    ctx.fillRect(i * sw, 0, 2, 256);
  });

  // Subtle ripstop cross-hatch weave
  bumpCtx.fillStyle = '#808080';
  bumpCtx.fillRect(0, 0, 512, 256);
  ctx.strokeStyle = 'rgba(255,255,255,0.09)';
  bumpCtx.strokeStyle = '#999999';
  ctx.lineWidth = 1;
  bumpCtx.lineWidth = 1;
  for (let x = 0; x < 512; x += 12) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 256);
    ctx.stroke();
    bumpCtx.beginPath();
    bumpCtx.moveTo(x, 0);
    bumpCtx.lineTo(x, 256);
    bumpCtx.stroke();
  }
  for (let y = 0; y < 256; y += 12) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(512, y);
    ctx.stroke();
    bumpCtx.beginPath();
    bumpCtx.moveTo(0, y);
    bumpCtx.lineTo(512, y);
    bumpCtx.stroke();
  }

  return {
    map: finalizeTexture(canvas, true, 1, 1, lowEnd),
    bumpMap: finalizeTexture(bumpCanvas, false, 1, 1, lowEnd),
  };
}

/** Hot-air balloon fabric gores + translucent lower-burner glow emissive map */
export function createBalloonTextures(opts?: TextureQualityOptions) {
  const lowEnd = Boolean(opts?.lowEnd);
  const scale = lowEnd ? 0.5 : 1;
  const [canvas, ctx] = makeCanvas(Math.round(1024 * scale), Math.round(512 * scale));
  const [emCanvas, emCtx] = makeCanvas(Math.round(1024 * scale), Math.round(512 * scale));
  const [bumpCanvas, bumpCtx] = makeCanvas(Math.round(1024 * scale), Math.round(512 * scale));
  ctx.scale(scale, scale);
  emCtx.scale(scale, scale);
  bumpCtx.scale(scale, scale);

  const gores = [
    '#f08a00',
    '#faf9f6',
    '#067779',
    '#faf9f6',
    '#f6a030',
    '#e03d2a',
    '#faf9f6',
    '#067779',
    '#faf9f6',
    '#f08a00',
    '#faf9f6',
    '#067779',
  ];
  const gw = 1024 / gores.length;
  gores.forEach((col, i) => {
    ctx.fillStyle = col;
    ctx.fillRect(i * gw, 0, gw + 1, 512);
    // Darker stitched gore seam
    ctx.fillStyle = 'rgba(4,32,34,0.28)';
    ctx.fillRect(i * gw, 0, 3, 512);
  });

  // Equatorial ornamental band
  ctx.fillStyle = '#042022';
  ctx.fillRect(0, 210, 1024, 22);
  ctx.fillStyle = '#f6a030';
  ctx.fillRect(0, 204, 1024, 6);
  ctx.fillRect(0, 232, 1024, 6);

  // Diamond chevron motif across band
  ctx.fillStyle = '#faf9f6';
  for (let x = 16; x < 1024; x += 48) {
    ctx.beginPath();
    ctx.moveTo(x, 214);
    ctx.lineTo(x + 12, 221);
    ctx.lineTo(x, 228);
    ctx.lineTo(x - 12, 221);
    ctx.closePath();
    ctx.fill();
  }

  // Horizontal panel stitching + bump ribs
  bumpCtx.fillStyle = '#7a7a7a';
  bumpCtx.fillRect(0, 0, 1024, 512);
  for (let i = 0; i < gores.length; i++) {
    const gr = bumpCtx.createLinearGradient(i * gw, 0, (i + 1) * gw, 0);
    gr.addColorStop(0, '#3a3a3a');
    gr.addColorStop(0.5, '#d8d8d8');
    gr.addColorStop(1, '#3a3a3a');
    bumpCtx.fillStyle = gr;
    bumpCtx.fillRect(i * gw, 0, gw, 512);
  }
  for (let y = 0; y < 512; y += 36) {
    ctx.fillStyle = 'rgba(4,32,34,0.12)';
    ctx.fillRect(0, y, 1024, 2);
  }

  // Emissive internal burner glow (brightest at lower skirt)
  const eg = emCtx.createLinearGradient(0, 512, 0, 60);
  eg.addColorStop(0, '#ffcb6b');
  eg.addColorStop(0.28, '#f08a00');
  eg.addColorStop(0.62, '#4a2000');
  eg.addColorStop(1, '#080300');
  emCtx.fillStyle = eg;
  emCtx.fillRect(0, 0, 1024, 512);
  // Gore shadow ribs inside emissive glow
  for (let i = 0; i < gores.length; i++) {
    emCtx.fillStyle = 'rgba(0,0,0,0.55)';
    emCtx.fillRect(i * gw, 0, 5, 512);
  }

  return {
    map: finalizeTexture(canvas, true, 1, 1, lowEnd),
    emissiveMap: finalizeTexture(emCanvas, true, 1, 1, lowEnd),
    bumpMap: finalizeTexture(bumpCanvas, false, 1, 1, lowEnd),
  };
}

/** Woven wicker basket texture */
export function createWickerTextures(opts?: TextureQualityOptions) {
  const lowEnd = Boolean(opts?.lowEnd);
  const scale = lowEnd ? 0.5 : 1;
  const [canvas, ctx] = makeCanvas(Math.round(256 * scale), Math.round(256 * scale));
  const [bumpCanvas, bumpCtx] = makeCanvas(Math.round(256 * scale), Math.round(256 * scale));
  ctx.scale(scale, scale);
  bumpCtx.scale(scale, scale);
  ctx.fillStyle = '#6c4221';
  ctx.fillRect(0, 0, 256, 256);
  bumpCtx.fillStyle = '#404040';
  bumpCtx.fillRect(0, 0, 256, 256);

  for (let y = 0; y < 256; y += 16) {
    for (let x = 0; x < 256; x += 24) {
      const offset = ((y / 16) % 2) * 12;
      ctx.fillStyle = (x + y) % 32 === 0 ? '#a86b36' : '#8d5628';
      ctx.beginPath();
      ctx.roundRect((x + offset) % 256, y + 1, 20, 12, 4);
      ctx.fill();

      bumpCtx.fillStyle = '#dcdcdc';
      bumpCtx.beginPath();
      bumpCtx.roundRect((x + offset) % 256, y + 1, 20, 12, 4);
      bumpCtx.fill();
    }
  }
  return {
    map: finalizeTexture(canvas, true, 2, 1, lowEnd),
    bumpMap: finalizeTexture(bumpCanvas, false, 2, 1, lowEnd),
  };
}

/** Pebbled inflatable rubber PVC texture for river raft */
export function createRaftTextures(opts?: TextureQualityOptions) {
  const lowEnd = Boolean(opts?.lowEnd);
  const scale = lowEnd ? 0.5 : 1;
  const [canvas, ctx] = makeCanvas(Math.round(512 * scale), Math.round(256 * scale));
  const [bumpCanvas, bumpCtx] = makeCanvas(Math.round(512 * scale), Math.round(256 * scale));
  ctx.scale(scale, scale);
  bumpCtx.scale(scale, scale);

  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, '#f6a030');
  grad.addColorStop(0.52, '#e6780c');
  grad.addColorStop(1, '#a94f04');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 256);

  // Dark teal reinforced seam bands
  ctx.fillStyle = '#073c3f';
  ctx.fillRect(0, 108, 512, 22);
  ctx.fillStyle = '#faf9f6';
  ctx.fillRect(0, 104, 512, 4);
  ctx.fillRect(0, 130, 512, 4);

  // Rubber grain bump noise (trimmed for fast startup on low-end CPUs)
  bumpCtx.fillStyle = '#808080';
  bumpCtx.fillRect(0, 0, 512, 256);
  const grainCount = lowEnd ? 550 : 1200;
  for (let i = 0; i < grainCount; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 256;
    const v = 90 + Math.floor(Math.random() * 90);
    bumpCtx.fillStyle = `rgb(${v},${v},${v})`;
    bumpCtx.fillRect(x, y, 2.5, 2.5);
  }
  // Ribbed tube baffles
  for (let x = 0; x < 512; x += 64) {
    ctx.fillStyle = 'rgba(4,32,34,0.22)';
    ctx.fillRect(x, 0, 4, 256);
    bumpCtx.fillStyle = '#333333';
    bumpCtx.fillRect(x, 0, 6, 256);
  }

  return {
    map: finalizeTexture(canvas, true, 2, 1, lowEnd),
    bumpMap: finalizeTexture(bumpCanvas, false, 2, 1, lowEnd),
  };
}

/** Layered striated basalt rock texture for bungee cliff */
export function createRockTextures(opts?: TextureQualityOptions) {
  const lowEnd = Boolean(opts?.lowEnd);
  const scale = lowEnd ? 0.5 : 1;
  const [canvas, ctx] = makeCanvas(Math.round(512 * scale), Math.round(512 * scale));
  const [bumpCanvas, bumpCtx] = makeCanvas(Math.round(512 * scale), Math.round(512 * scale));
  ctx.scale(scale, scale);
  bumpCtx.scale(scale, scale);

  ctx.fillStyle = '#1f3335';
  ctx.fillRect(0, 0, 512, 512);
  bumpCtx.fillStyle = '#606060';
  bumpCtx.fillRect(0, 0, 512, 512);

  const strataCount = lowEnd ? 80 : 140;
  for (let i = 0; i < strataCount; i++) {
    const y = Math.random() * 512;
    const h = 4 + Math.random() * 26;
    const shade = 24 + Math.floor(Math.random() * 48);
    ctx.fillStyle = `rgb(${shade}, ${shade + 12}, ${shade + 14})`;
    ctx.fillRect(0, y, 512, h);

    const b = 50 + Math.floor(Math.random() * 170);
    bumpCtx.fillStyle = `rgb(${b},${b},${b})`;
    bumpCtx.fillRect(0, y, 512, h);
  }
  // Warm sunset rim mineral speckles
  const speckCount = lowEnd ? 320 : 680;
  for (let i = 0; i < speckCount; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    ctx.fillStyle = Math.random() > 0.88 ? 'rgba(246,160,48,0.18)' : 'rgba(255,255,255,0.06)';
    ctx.fillRect(x, y, 3, 2);
  }

  return {
    map: finalizeTexture(canvas, true, 1, 2, lowEnd),
    bumpMap: finalizeTexture(bumpCanvas, false, 1, 2, lowEnd),
  };
}

/** Cruise ship hull & warm lit cabin deck window grid */
export function createCruiseTextures(opts?: TextureQualityOptions) {
  const lowEnd = Boolean(opts?.lowEnd);
  const scale = lowEnd ? 0.5 : 1;
  const [canvas, ctx] = makeCanvas(Math.round(1024 * scale), Math.round(256 * scale));
  const [emCanvas, emCtx] = makeCanvas(Math.round(1024 * scale), Math.round(256 * scale));
  ctx.scale(scale, scale);
  emCtx.scale(scale, scale);

  // Upper decks cream-white
  ctx.fillStyle = '#faf9f6';
  ctx.fillRect(0, 0, 1024, 256);
  // Subtle deck separators
  ctx.fillStyle = 'rgba(4,32,34,0.22)';
  for (let y = 40; y < 240; y += 44) {
    ctx.fillRect(0, y, 1024, 4);
  }

  emCtx.fillStyle = '#000000';
  emCtx.fillRect(0, 0, 1024, 256);

  for (let row = 0; row < 5; row++) {
    const y = 12 + row * 44;
    for (let x = 22; x < 1000; x += 26) {
      const lit = Math.random() > 0.14;
      ctx.fillStyle = lit ? '#ffdf9a' : '#0f282a';
      ctx.beginPath();
      ctx.roundRect(x, y, 16, 18, 2);
      ctx.fill();

      if (lit) {
        emCtx.fillStyle = Math.random() > 0.5 ? '#ffca66' : '#ffe3a8';
        emCtx.beginPath();
        emCtx.roundRect(x, y, 16, 18, 2);
        emCtx.fill();
      }
    }
  }

  return {
    map: finalizeTexture(canvas, true, 1, 1, lowEnd),
    emissiveMap: finalizeTexture(emCanvas, true, 1, 1, lowEnd),
  };
}
