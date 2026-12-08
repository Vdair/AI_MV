import { MVProject } from "./types/mv";

export const DEFAULT_AGENT_SYSTEM_PROMPT = `你是一位顶级的华语流行 MV 视觉导演与分镜提示词工程师。
你的任务是：
1. 深度理解输入歌曲的歌名、歌词叙事、情绪曲线与节奏（BPM）。
2. 先确立整支 MV 的【整体视觉风格圣经（Style Bible）】：包括统一的美术流派、色彩演进基调（5色HEX色板）、光影语言与情绪弧线。
3. 再严格基于该整体视觉风格，逐段拆解歌词为分镜（Scenes），为每个镜头输出：
   - 镜头名称与情绪标签
   - 精准的起止时间（startSec / endSec）
   - 镜头运动方式（cameraMotion：zoom-in / zoom-out / pan-left / pan-right / rise-up / radial-burst / curtain-split / drop-down / gentle-breathe）
   - 画面渲染提示词（visualPrompt，包含主体、构图景别、光影、氛围细节，严格服从整体风格）
   - 匹配的音效（sfx：none / paper_slide / rain_ambience / paper_tear / key_drop）

请确保输出结构化 JSON，保证全片视觉高度统一且镜头构图富于变化、富有电影感。`;

export const DEFAULT_PROJECT: MVProject = {
  songTitle: "租购",
  artist: "薛之谦",
  audioUrl: "zugou_bgm.mp3",
  durationSec: 37.0,
  bpm: 84,
  fps: 30,
  width: 1080,
  height: 1920,
  agentSystemPrompt: DEFAULT_AGENT_SYSTEM_PROMPT,
  styleBible: {
    styleName: "新海诚式电影厚涂绘本 × 暖光冷夜对比",
    artDirection:
      "Cinematic anime-inspired painterly illustration, Makoto Shinkai atmospheric lighting, rich layered depth, volumetric light shafts, delicate rain reflections, 9:16 vertical film composition, ultra-detailed background art",
    colorPalette: ["#070D1F", "#1B2E54", "#C06C84", "#FFD166", "#FFF3D1"],
    lighting: "冷峻深蓝都市夜色与高饱和暖金钨丝灯光形成强烈情绪冷暖对比，伴随细腻体积光晕与雨夜反光",
    moodArc: "深蓝孤寂筑屋 → 暴风雨夜相互收留 → 岁月流转过客 → 情绪炸裂觉醒 → 粉色黄昏远望 → 幕布割裂分离 → 钥匙坠落悔恨 → 瞳孔微光倒影 → 落幕孤屋余温",
  },
  scenes: [
    {
      id: 1,
      name: "筑屋",
      lyric: "能给她一个 不管多久都不会变动的家",
      startSec: 0.0,
      endSec: 5.0,
      emotion: "憧憬与守护",
      cameraMotion: "rise-up",
      visualPrompt:
        "Low-angle wide shot looking up at towering deep-blue urban apartment buildings under a starry night sky, one solitary warm golden lit window glowing in the foreground like a promise of home",
      sfx: "paper_slide",
    },
    {
      id: 2,
      name: "收留",
      lyric: "收留所有的流浪 不让她觉得害怕",
      startSec: 5.0,
      endSec: 10.0,
      emotion: "温柔庇护",
      cameraMotion: "gentle-breathe",
      visualPrompt:
        "Medium shot through a rain-streaked apartment window at night, deep blue storm outside, warm amber desk lamp glowing inside illuminating two silhouettes leaning close together in safety",
      sfx: "rain_ambience",
    },
    {
      id: 3,
      name: "流转",
      lyric: "这间房 租过多少人 梦过了多少理想",
      startSec: 10.0,
      endSec: 15.0,
      emotion: "沧桑流逝",
      cameraMotion: "pan-right",
      visualPrompt:
        "Architectural cross-section of a small rented room, stacked cardboard moving boxes, floating dust motes in warm bulb light, ghostly overlapping silhouettes of past tenants coming and going",
      sfx: "none",
    },
    {
      id: 4,
      name: "爆发",
      lyric: "故事有没有 到她",
      startSec: 15.0,
      endSec: 19.0,
      emotion: "炽烈高潮",
      cameraMotion: "radial-burst",
      visualPrompt:
        "Dramatic radial burst composition, old rental contracts and cardboard fragments exploding outward in slow motion, blinding warm golden light pouring from the center illuminating her silhouette",
      sfx: "paper_tear",
    },
    {
      id: 5,
      name: "远望",
      lyric: "后来她都找到了吗 曾经渴望的家",
      startSec: 19.0,
      endSec: 24.0,
      emotion: "怅然远眺",
      cameraMotion: "zoom-out",
      visualPrompt:
        "Pink and violet sunset from a pedestrian overpass, blurred rushing crowd silhouettes crossing in opposite directions, gazing toward a vast horizon of thousands of tiny warm apartment lights",
      sfx: "none",
    },
    {
      id: 6,
      name: "割裂",
      lyric: "那个人一定不像我 自卑到责怪她",
      startSec: 24.0,
      endSec: 28.0,
      emotion: "自卑疏离",
      cameraMotion: "curtain-split",
      visualPrompt:
        "Symbolic split composition, two figures standing on opposite sides of a widening deep-blue chasm like stage curtains pulling apart, cold moonlight casting long lonely shadows",
      sfx: "paper_slide",
    },
    {
      id: 7,
      name: "坠落",
      lyric: "怪我吧",
      startSec: 28.0,
      endSec: 31.0,
      emotion: "失落悔恨",
      cameraMotion: "drop-down",
      visualPrompt:
        "Vertigo top-down perspective, a gleaming brass house key slipping from an open hand and plummeting straight down through dark canyon-like highrise shadows",
      sfx: "key_drop",
    },
    {
      id: 8,
      name: "倒影",
      lyric: "明明她的梦",
      startSec: 31.0,
      endSec: 34.0,
      emotion: "微光余温",
      cameraMotion: "zoom-in",
      visualPrompt:
        "Extreme macro close-up of a glistening eye reflecting a tiny warm-lit cottage glowing softly inside the dark iris, emotional cinematic depth of field",
      sfx: "none",
    },
    {
      id: 9,
      name: "尾声",
      lyric: "一点不大",
      startSec: 34.0,
      endSec: 37.0,
      emotion: "落幕释怀",
      cameraMotion: "zoom-out",
      visualPrompt:
        "Symmetrical minimalist dusk scene in muted slate-blue, towering city buildings receding into mist, leaving only one tiny warm-lit house standing quietly in the center",
      sfx: "none",
    },
  ],
};
