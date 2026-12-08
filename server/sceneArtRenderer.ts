import fs from "fs";
import path from "path";
import { SceneSpec, VisualStyleBible } from "../src/types/mv";

export interface ImageGenConfig {
  baseUrl?: string;
  apiKey?: string;
  model?: string;
}

export interface RenderSceneInput {
  scene: SceneSpec;
  styleBible: VisualStyleBible;
  width: number;
  height: number;
  imageConfig?: ImageGenConfig;
}

const GENERATED_DIR = path.resolve(process.cwd(), "public", "generated");

function ensureGeneratedDir() {
  fs.mkdirSync(GENERATED_DIR, { recursive: true });
}

function seededRandom(seed: number) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function hashString(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

/**
 * High-craft procedural cinematic illustration renderer (used when no external Image API key is set).
 * Adapts composition, lighting, atmospheric haze, particles, and silhouettes to the styleBible + visualPrompt.
 */
function renderProceduralIllustrationSVG(
  scene: SceneSpec,
  styleBible: VisualStyleBible,
  w: number,
  h: number
): string {
  const seed = hashString(`${scene.id}-${scene.visualPrompt}-${styleBible.styleName}`);
  const rand = seededRandom(seed);
  const [cBg, cMid, cHighlight, cAccent, cGlow] = styleBible.colorPalette;
  const prompt = `${scene.visualPrompt} ${scene.name} ${scene.lyric}`.toLowerCase();

  const hasRain = /rain|storm|雨|风/.test(prompt);
  const hasBurst = /burst|explod|radiant|炸|光|破/.test(prompt);
  const hasEye = /eye|iris|pupil|倒影|瞳/.test(prompt);
  const hasKey = /key|drop|vertigo|坠|钥匙/.test(prompt);
  const hasSplit = /split|curtain|chasm|割裂|幕/.test(prompt);
  const hasSunset = /sunset|dusk|overpass|pink|黄昏|天桥|远望/.test(prompt);
  const hasRoom = /room|cross-section|box|tenant|流转|箱/.test(prompt);

  const skyTop = hasSunset ? "#2E1938" : hasBurst ? "#1A1120" : cBg;
  const skyMid = hasSunset ? cHighlight : hasBurst ? "#4A2511" : cMid;
  const skyBot = hasSunset ? "#F8C291" : hasBurst ? cAccent : cMid;

  // Volumetric stars / bokeh particles
  const particles = Array.from({ length: 42 })
    .map(() => {
      const cx = Math.round(rand() * w);
      const cy = Math.round(rand() * h * 0.85);
      const r = (1.5 + rand() * (hasBurst ? 10 : 5)).toFixed(1);
      const op = (0.18 + rand() * 0.65).toFixed(2);
      const fill = rand() > 0.4 ? cGlow : cAccent;
      return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}" opacity="${op}" />`;
    })
    .join("\n");

  // City skyline silhouette layers
  const buildSkyline = (yBase: number, fill: string, count: number, maxH: number) => {
    const bw = w / count;
    return Array.from({ length: count })
      .map((_, i) => {
        const bh = Math.round(maxH * (0.4 + rand() * 0.6));
        const x = Math.round(i * bw - 8);
        const y = yBase - bh;
        const winRows = Math.floor(bh / 55);
        const windows = Array.from({ length: winRows })
          .map((__, r) => {
            if (rand() < 0.45) return "";
            const wx = Math.round(x + 18 + rand() * Math.max(10, bw - 48));
            const wy = Math.round(y + 24 + r * 48);
            return `<rect x="${wx}" y="${wy}" width="18" height="24" rx="2" fill="${cAccent}" opacity="${(0.35 + rand() * 0.6).toFixed(2)}" />`;
          })
          .join("");
        return `<rect x="${x}" y="${y}" width="${Math.ceil(bw + 16)}" height="${bh + 400}" fill="${fill}" />${windows}`;
      })
      .join("\n");
  };

  let heroLayer = "";
  if (hasEye) {
    heroLayer = `
      <g transform="translate(${w / 2}, ${h * 0.46})">
        <circle cx="0" cy="0" r="340" fill="url(#glowGrad)" opacity="0.55" />
        <path d="M -460 0 Q 0 -270 460 0 Q 0 270 -460 0 Z" fill="#0B1326" stroke="${cAccent}" stroke-width="3" stroke-opacity="0.4" />
        <circle cx="0" cy="0" r="205" fill="${cMid}" />
        <circle cx="0" cy="0" r="115" fill="#050914" />
        <circle cx="0" cy="0" r="130" fill="url(#glowGrad)" opacity="0.8" />
        <polygon points="-46,-12 0,-54 46,-12" fill="#3B4D70" />
        <rect x="-34" y="-12" width="68" height="52" rx="4" fill="#22304D" />
        <rect x="-14" y="2" width="28" height="26" rx="2" fill="${cAccent}" />
        <ellipse cx="-78" cy="-68" rx="28" ry="13" transform="rotate(-30 -78 -68)" fill="#FFFFFF" opacity="0.42" />
      </g>
    `;
  } else if (hasBurst) {
    const rays = Array.from({ length: 16 })
      .map((_, i) => `<polygon points="0,0 -48,-1100 48,-1100" fill="${cGlow}" opacity="0.22" transform="rotate(${i * 22.5})" />`)
      .join("");
    heroLayer = `
      <g transform="translate(${w / 2}, ${h * 0.48})">
        ${rays}
        <circle cx="0" cy="0" r="460" fill="url(#glowGrad)" />
        <path d="M -32 140 L -22 -55 C -22 -75 22 -75 22 -55 L 44 140 Z" fill="#1C1224" />
        <circle cx="0" cy="-102" r="32" fill="#1C1224" />
      </g>
    `;
  } else if (hasKey) {
    heroLayer = `
      <g transform="translate(${w / 2}, ${h * 0.52})">
        <rect x="-380" y="-700" width="760" height="1400" fill="none" stroke="${cMid}" stroke-width="140" opacity="0.7" />
        <rect x="-240" y="-520" width="480" height="1040" fill="none" stroke="${cBg}" stroke-width="90" opacity="0.85" />
        <g transform="translate(0, 40) rotate(18)">
          <circle cx="0" cy="-65" r="46" fill="none" stroke="${cAccent}" stroke-width="18" />
          <rect x="-11" y="-22" width="22" height="145" rx="5" fill="${cAccent}" />
          <rect x="11" y="72" width="32" height="16" rx="3" fill="${cAccent}" />
          <rect x="11" y="102" width="24" height="16" rx="3" fill="${cAccent}" />
        </g>
      </g>
    `;
  } else if (hasSplit) {
    heroLayer = `
      <g>
        <path d="M 0 0 L 450 0 Q 410 ${h / 2} 450 ${h} L 0 ${h} Z" fill="${cMid}" opacity="0.92" />
        <path d="M 630 0 L ${w} 0 L ${w} ${h} L 630 ${h} Q 670 ${h / 2} 630 0 Z" fill="#25365C" opacity="0.92" />
        <g transform="translate(310, 1260)">
          <path d="M -38 0 L -28 -185 C -28 -210 28 -210 28 -185 L 38 0 Z" fill="#091020" />
          <circle cx="0" cy="-238" r="34" fill="#091020" />
        </g>
        <g transform="translate(770, 1240)">
          <path d="M -34 0 L -22 -175 C -22 -200 22 -200 22 -175 L 40 0 Z" fill="#0D172E" />
          <circle cx="0" cy="-225" r="32" fill="#0D172E" />
        </g>
      </g>
    `;
  } else if (hasRoom) {
    heroLayer = `
      <g>
        ${buildSkyline(1450, cBg, 8, 520)}
        <rect x="110" y="480" width="860" height="820" rx="12" fill="#131E36" stroke="${cMid}" stroke-width="18" />
        <rect x="150" y="520" width="780" height="740" fill="#1D2C4D" />
        <circle cx="540" cy="610" r="180" fill="url(#glowGrad)" opacity="0.6" />
        <circle cx="540" cy="600" r="16" fill="${cGlow}" />
        <rect x="210" y="1060" width="140" height="110" rx="4" fill="#B88E5E" />
        <rect x="240" y="950" width="110" height="110" rx="4" fill="#C99F6D" />
        <rect x="690" y="1080" width="150" height="90" rx="4" fill="#A67C52" />
        <g transform="translate(500, 1260)">
          <path d="M -36 0 L -26 -170 C -26 -195 26 -195 26 -170 L 36 0 Z" fill="#0D1528" />
          <circle cx="0" cy="-225" r="32" fill="#0D1528" />
        </g>
      </g>
    `;
  } else {
    // City / Rain / Dusk / Home silhouette
    heroLayer = `
      <g>
        ${buildSkyline(1320, "#0E1830", 9, 640)}
        ${buildSkyline(1560, cMid, 6, 480)}
        <g transform="translate(${w / 2}, 1190)">
          <circle cx="0" cy="0" r="280" fill="url(#glowGrad)" opacity="0.8" />
          <rect x="-150" y="-180" width="300" height="360" rx="10" fill="#111C33" />
          <rect x="-122" y="-152" width="244" height="304" rx="4" fill="${cAccent}" opacity="0.92" />
          <rect x="-8" y="-152" width="16" height="304" fill="#111C33" />
          <rect x="-122" y="-8" width="244" height="16" fill="#111C33" />
        </g>
      </g>
    `;
  }

  const rainLines = hasRain
    ? Array.from({ length: 36 })
        .map(() => {
          const x = Math.round(rand() * w);
          const y = Math.round(rand() * h);
          return `<line x1="${x}" y1="${y}" x2="${x - 32}" y2="${y + 110}" stroke="${cGlow}" stroke-width="2.5" opacity="0.32" stroke-linecap="round" />`;
        })
        .join("\n")
    : "";

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
  <defs>
    <linearGradient id="skyGrad" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${skyTop}" />
      <stop offset="58%" stop-color="${skyMid}" />
      <stop offset="100%" stop-color="${skyBot}" />
    </linearGradient>
    <radialGradient id="glowGrad" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="${cGlow}" stop-opacity="0.95" />
      <stop offset="45%" stop-color="${cAccent}" stop-opacity="0.48" />
      <stop offset="100%" stop-color="${cAccent}" stop-opacity="0" />
    </radialGradient>
  </defs>
  <rect width="${w}" height="${h}" fill="url(#skyGrad)" />
  ${particles}
  ${heroLayer}
  ${rainLines}
  <rect width="${w}" height="${h}" fill="none" stroke="${cGlow}" stroke-opacity="0.06" stroke-width="12" />
</svg>`;
}

export async function renderSceneVisual(input: RenderSceneInput): Promise<{
  imageUrl: string;
  usedExternalApi: boolean;
  note: string;
}> {
  ensureGeneratedDir();
  const { scene, styleBible, width, height, imageConfig } = input;
  const apiKey = imageConfig?.apiKey?.trim();
  const baseUrl = (imageConfig?.baseUrl?.trim() || "https://api.openai.com/v1").replace(
    /\/+$/,
    ""
  );
  const model = imageConfig?.model?.trim() || "dall-e-3";

  if (apiKey) {
    try {
      const fullPrompt = `${styleBible.artDirection}. ${scene.visualPrompt}. Lighting: ${styleBible.lighting}. No text, no watermark.`;
      const resp = await fetch(`${baseUrl}/images/generations`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model,
          prompt: fullPrompt,
          n: 1,
          size: "1024x1792",
          response_format: "b64_json",
        }),
      });

      if (!resp.ok) {
        const errText = await resp.text();
        throw new Error(`Image API HTTP ${resp.status}: ${errText.slice(0, 200)}`);
      }

      const data = (await resp.json()) as {
        data?: Array<{ b64_json?: string; url?: string }>;
      };
      const item = data.data?.[0];
      const filename = `scene-${scene.id}-${Date.now()}.png`;
      const outPath = path.join(GENERATED_DIR, filename);

      if (item?.b64_json) {
        fs.writeFileSync(outPath, Buffer.from(item.b64_json, "base64"));
      } else if (item?.url) {
        const imgResp = await fetch(item.url);
        const buf = Buffer.from(await imgResp.arrayBuffer());
        fs.writeFileSync(outPath, buf);
      } else {
        throw new Error("Image API 未返回图片数据");
      }

      return {
        imageUrl: `generated/${filename}`,
        usedExternalApi: true,
        note: `已通过外部生图模型 (${model}) 渲染镜头 ${scene.id}`,
      };
    } catch (err) {
      // Fallback to procedural illustration if external API fails
      const svg = renderProceduralIllustrationSVG(scene, styleBible, width, height);
      const filename = `scene-${scene.id}-${Date.now()}.svg`;
      fs.writeFileSync(path.join(GENERATED_DIR, filename), svg, "utf-8");
      return {
        imageUrl: `generated/${filename}`,
        usedExternalApi: false,
        note: `外部生图失败（${err instanceof Error ? err.message : String(err)}），已自动回退到内置美术渲染器。`,
      };
    }
  }

  const svg = renderProceduralIllustrationSVG(scene, styleBible, width, height);
  const filename = `scene-${scene.id}-${Date.now()}.svg`;
  fs.writeFileSync(path.join(GENERATED_DIR, filename), svg, "utf-8");
  return {
    imageUrl: `generated/${filename}`,
    usedExternalApi: false,
    note: `已使用内置电影级氛围渲染器生成镜头 ${scene.id}`,
  };
}
