import * as THREE from "three";

function canvasTexture(
  width: number,
  height: number,
  draw: (ctx: CanvasRenderingContext2D) => void,
  linear = false,
) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Could not create a drawing surface for materials.");
  draw(ctx);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = linear ? THREE.LinearSRGBColorSpace : THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.anisotropy = 8;
  return texture;
}

function hash(ix: number, iy: number) {
  const n = Math.sin(ix * 127.1 + iy * 311.7) * 43758.5453;
  return n - Math.floor(n);
}

function valueNoise(x: number, y: number) {
  const x0 = Math.floor(x);
  const y0 = Math.floor(y);
  const fx = x - x0;
  const fy = y - y0;
  const sx = fx * fx * (3 - 2 * fx);
  const sy = fy * fy * (3 - 2 * fy);
  const a = hash(x0, y0);
  const b = hash(x0 + 1, y0);
  const c = hash(x0, y0 + 1);
  const d = hash(x0 + 1, y0 + 1);
  return a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy;
}

function fbm(x: number, y: number) {
  let value = 0;
  let amplitude = 0.55;
  let frequency = 1;
  for (let octave = 0; octave < 5; octave += 1) {
    value += amplitude * valueNoise(x * frequency, y * frequency);
    frequency *= 2.05;
    amplitude *= 0.5;
  }
  return value;
}

export type Maps = {
  grain: THREE.CanvasTexture;
  grainRough: THREE.CanvasTexture;
  plaster: THREE.CanvasTexture;
  plasterBump: THREE.CanvasTexture;
  stone: THREE.CanvasTexture;
  fabric: THREE.CanvasTexture;
  siding: THREE.CanvasTexture;
  shingle: THREE.CanvasTexture;
  ground: THREE.CanvasTexture;
  art: Record<"rustic" | "pale" | "clay", THREE.CanvasTexture>;
};

export function makeMaps(): Maps {
  const grain = canvasTexture(1024, 1024, (ctx) => {
    const image = ctx.createImageData(1024, 1024);
    const plank = 96;
    for (let y = 0; y < 1024; y += 1) {
      const row = Math.floor(y / plank);
      const seam = y % plank < 3 || y % plank > plank - 3;
      const tint = 168 + hash(row, 2) * 46;
      for (let x = 0; x < 1024; x += 1) {
        const grainLine = fbm(x / 90, row * 3.2 + y / 420);
        const pore = fbm(x / 18, y / 40);
        let shade = tint + (grainLine - 0.45) * 42 + (pore - 0.5) * 10;
        if (seam) shade *= 0.62;
        if (hash(row, 9) > 0.82 && Math.abs(x - hash(row, 4) * 1024) < 18 && Math.abs((y % plank) - 40) < 10) {
          shade *= 0.72;
        }
        const i = (y * 1024 + x) * 4;
        image.data[i] = shade;
        image.data[i + 1] = shade * 0.9;
        image.data[i + 2] = shade * 0.72;
        image.data[i + 3] = 255;
      }
    }
    ctx.putImageData(image, 0, 0);
  });

  const grainRough = canvasTexture(512, 512, (ctx) => {
    const image = ctx.createImageData(512, 512);
    for (let y = 0; y < 512; y += 1) {
      const seam = y % 48 < 2;
      for (let x = 0; x < 512; x += 1) {
        const rough = seam ? 210 : 150 + fbm(x / 40, y / 30) * 40;
        const i = (y * 512 + x) * 4;
        image.data[i] = rough;
        image.data[i + 1] = rough;
        image.data[i + 2] = rough;
        image.data[i + 3] = 255;
      }
    }
    ctx.putImageData(image, 0, 0);
  }, true);

  const plaster = canvasTexture(512, 512, (ctx) => {
    const image = ctx.createImageData(512, 512);
    for (let y = 0; y < 512; y += 1) {
      for (let x = 0; x < 512; x += 1) {
        const n = fbm(x / 70, y / 70);
        const fine = fbm(x / 12, y / 12);
        const shade = 214 + (n - 0.5) * 18 + (fine - 0.5) * 8;
        const i = (y * 512 + x) * 4;
        image.data[i] = shade;
        image.data[i + 1] = shade * 0.985;
        image.data[i + 2] = shade * 0.95;
        image.data[i + 3] = 255;
      }
    }
    ctx.putImageData(image, 0, 0);
  });

  const plasterBump = canvasTexture(512, 512, (ctx) => {
    const image = ctx.createImageData(512, 512);
    for (let y = 0; y < 512; y += 1) {
      for (let x = 0; x < 512; x += 1) {
        const shade = 128 + (fbm(x / 28, y / 28) - 0.5) * 70;
        const i = (y * 512 + x) * 4;
        image.data[i] = shade;
        image.data[i + 1] = shade;
        image.data[i + 2] = shade;
        image.data[i + 3] = 255;
      }
    }
    ctx.putImageData(image, 0, 0);
  }, true);

  const stone = canvasTexture(512, 512, (ctx) => {
    ctx.fillStyle = "#8a7d6e";
    ctx.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 18; i += 1) {
      const x = hash(i, 11) * 560 - 40;
      const y = hash(i, 17) * 560 - 40;
      const w = 120 + hash(i, 3) * 150;
      const h = 80 + hash(i, 5) * 110;
      const tone = Math.floor(132 + hash(i, 9) * 48);
      ctx.fillStyle = `rgb(${tone + 8}, ${tone - 2}, ${tone - 14})`;
      ctx.beginPath();
      const n = 6;
      for (let p = 0; p < n; p += 1) {
        const ang = (p / n) * Math.PI * 2 + hash(i, p + 20) * 0.4;
        const rad = 0.38 + hash(i, p + 40) * 0.16;
        const px = x + w / 2 + Math.cos(ang) * w * rad;
        const py = y + h / 2 + Math.sin(ang) * h * rad;
        if (p === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
    }
  });

  const fabric = canvasTexture(256, 256, (ctx) => {
    const image = ctx.createImageData(256, 256);
    for (let y = 0; y < 256; y += 1) {
      for (let x = 0; x < 256; x += 1) {
        const weave = (x % 4 < 2 ? 8 : -6) + (y % 4 < 2 ? 5 : -4);
        const shade = 196 + weave + (fbm(x / 24, y / 24) - 0.5) * 16;
        const i = (y * 256 + x) * 4;
        image.data[i] = shade;
        image.data[i + 1] = shade * 0.97;
        image.data[i + 2] = shade * 0.9;
        image.data[i + 3] = 255;
      }
    }
    ctx.putImageData(image, 0, 0);
  });

  const siding = canvasTexture(64, 256, (ctx) => {
    ctx.fillStyle = "#eee8de";
    ctx.fillRect(0, 0, 64, 256);
    for (let y = 0; y < 256; y += 18) {
      ctx.fillStyle = "rgba(60, 50, 40, 0.22)";
      ctx.fillRect(0, y, 64, 2);
      ctx.fillStyle = "rgba(255, 255, 255, 0.35)";
      ctx.fillRect(0, y + 2, 64, 1);
    }
  });

  const shingle = canvasTexture(256, 256, (ctx) => {
    ctx.fillStyle = "#cfc6bc";
    ctx.fillRect(0, 0, 256, 256);
    const course = 32;
    for (let y = 0; y < 256; y += course) {
      const offset = (y / course) % 2 === 0 ? 0 : 20;
      ctx.strokeStyle = "rgba(40, 36, 32, 0.35)";
      ctx.strokeRect(0, y, 256, course);
      for (let x = -40 + offset; x < 256; x += 40) {
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x, y + course);
        ctx.stroke();
      }
    }
  });

  const ground = canvasTexture(512, 512, (ctx) => {
    ctx.fillStyle = "#d2c4a4";
    ctx.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 2000; i += 1) {
      ctx.fillStyle = `rgba(90, 80, 50, ${Math.random() * 0.15})`;
      ctx.fillRect(Math.random() * 512, Math.random() * 512, 2, 3 + Math.random() * 6);
    }
  });

  const art = {
    rustic: paintArt((ctx) => {
      ctx.fillStyle = "#d8c4a4";
      ctx.fillRect(0, 0, 512, 360);
      ctx.fillStyle = "#8d9a78";
      ctx.beginPath();
      ctx.moveTo(0, 250);
      ctx.lineTo(80, 180);
      ctx.lineTo(160, 230);
      ctx.lineTo(260, 140);
      ctx.lineTo(360, 210);
      ctx.lineTo(512, 150);
      ctx.lineTo(512, 360);
      ctx.lineTo(0, 360);
      ctx.fill();
      ctx.fillStyle = "#c46a3a";
      ctx.fillRect(0, 230, 512, 130);
      ctx.fillStyle = "#3e4a38";
      for (const x of [70, 150, 300, 400]) {
        ctx.beginPath();
        ctx.arc(x, 210, 28, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillRect(x - 3, 210, 6, 50);
      }
    }),
    pale: paintArt((ctx) => {
      const bands = ["#e7e4de", "#d5d8d4", "#c5c9c6", "#eceae4", "#b7c0ba"];
      bands.forEach((color, i) => {
        ctx.fillStyle = color;
        ctx.fillRect(0, i * 72, 512, 72);
      });
    }),
    clay: paintArt((ctx) => {
      ctx.fillStyle = "#e7d3bf";
      ctx.fillRect(0, 0, 512, 360);
      ctx.fillStyle = "#c4653e";
      ctx.fillRect(36, 40, 180, 280);
      ctx.fillStyle = "#3f5344";
      ctx.fillRect(240, 70, 220, 120);
      ctx.fillStyle = "#f3e6d4";
      ctx.fillRect(240, 210, 220, 100);
    }),
  };

  return { grain, grainRough, plaster, plasterBump, stone, fabric, siding, shingle, ground, art };
}

function paintArt(draw: (ctx: CanvasRenderingContext2D) => void) {
  return canvasTexture(512, 360, draw);
}

export function repeatMap(source: THREE.Texture, u: number, v: number) {
  const map = source.clone();
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(u, v);
  map.needsUpdate = true;
  return map;
}
