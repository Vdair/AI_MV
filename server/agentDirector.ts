import { MotionType, SceneSpec, SfxType, VisualStyleBible } from "../src/types/mv";

export interface LLMConfig {
  baseUrl?: string;
  apiKey?: string;
  model?: string;
}

export interface AnalyzeSongInput {
  songTitle: string;
  artist: string;
  lyricsText: string;
  durationSec: number;
  bpm: number;
  agentSystemPrompt: string;
  llmConfig?: LLMConfig;
}

export interface AnalyzeSongResult {
  styleBible: VisualStyleBible;
  scenes: SceneSpec[];
  usedLLM: boolean;
  note: string;
}

const MOTIONS: MotionType[] = [
  "rise-up",
  "gentle-breathe",
  "pan-right",
  "radial-burst",
  "zoom-out",
  "curtain-split",
  "drop-down",
  "zoom-in",
  "pan-left",
];

interface StylePreset {
  test: RegExp;
  styleName: string;
  artDirection: string;
  colorPalette: [string, string, string, string, string];
  lighting: string;
}

const STYLE_PRESETS: StylePreset[] = [
  {
    test: /赛博|cyber|霓虹|科幻|未来|neon/i,
    styleName: "赛博朋克霓虹雨夜 × 电影级光影",
    artDirection:
      "Cyberpunk neon rain city, volumetric cyan and magenta reflections, cinematic anamorphic lens flare, moody wet asphalt, 9:16 vertical film still",
    colorPalette: ["#060714", "#12183B", "#FF2E93", "#00F5D4", "#E0FBFC"],
    lighting: "高对比霓虹品红与赛博青体积光，湿润反光地面与霓虹雾气",
  },
  {
    test: /水墨|国风|古风|东方|ink/i,
    styleName: "东方诗意水墨 × 留白意境",
    artDirection:
      "Traditional Chinese ink wash painting fused with modern cinematic lighting, rice paper texture, mist and ink gradients, poetic negative space, 9:16 vertical scroll",
    colorPalette: ["#14171C", "#2B333E", "#8C5E58", "#E6B87D", "#F4EFE6"],
    lighting: "宣纸留白与淡金烛火微光，水墨晕染层叠远山",
  },
  {
    test: /胶片|复古|film|港风|怀旧|vintage/i,
    styleName: "复古 35mm 胶片 × 暖调光晕",
    artDirection:
      "35mm Kodak Portra film photography aesthetic, warm tungsten halation, dreamy motion blur, nostalgic night cinema, 9:16 vertical frame",
    colorPalette: ["#120D0C", "#2D1E1B", "#A64436", "#F2B84B", "#FCE8C8"],
    lighting: "暖黄钨丝灯晕与复古胶片颗粒，暗部微偏色与怀旧光斑",
  },
  {
    test: /剪纸|paper|绘本|童话|手绘/i,
    styleName: "层叠剪纸艺术 × 立体光影剧场",
    artDirection:
      "Layered paper-cut diorama art, tactile cardstock depth shadows, warm backlit paper cutouts, storybook atmospheric lighting, 9:16 vertical frame",
    colorPalette: ["#091024", "#1B2E54", "#6B4E71", "#FFB84D", "#FFF2CC"],
    lighting: "多层卡纸立体投影与背光暖金渗透",
  },
  {
    test: /水彩|油画|印象|莫奈|治愈|watercolor|pastel/i,
    styleName: "柔和印象派水彩 × 治愈光斑",
    artDirection:
      "Soft dreamy watercolor and gouache illustration, Monet-inspired pastel light, gentle brushstrokes, warm sunlit haze, 9:16 vertical artwork",
    colorPalette: ["#1A2238", "#3D5A80", "#E07A5F", "#F2CC8F", "#FFF8F0"],
    lighting: "柔焦散射日光与柔和粉彩渐变氛围",
  },
  {
    test: /3d|皮克斯|cg|写实|虚幻|unreal/i,
    styleName: "电影级 3D CG 渲染 × 体积光影",
    artDirection:
      "Unreal Engine 5 cinematic 3D render, stylized realistic lighting, ray-traced reflections, shallow depth of field, atmospheric fog, 9:16 vertical",
    colorPalette: ["#0B0F19", "#1F2937", "#4F46E5", "#F59E0B", "#F9FAFB"],
    lighting: "物理级全局光照、体积丁达尔光束与浅景深虚化",
  },
];

function inferStyleFromPrompt(systemPrompt: string, lyrics: string): Omit<VisualStyleBible, "moodArc"> {
  for (const preset of STYLE_PRESETS) {
    if (preset.test.test(systemPrompt) || preset.test.test(lyrics)) {
      return {
        styleName: preset.styleName,
        artDirection: preset.artDirection,
        colorPalette: preset.colorPalette,
        lighting: preset.lighting,
      };
    }
  }
  return {
    styleName: "电影感叙事插画 × 冷暖光影对比",
    artDirection:
      "Cinematic atmospheric illustration, rich layered depth, volumetric lighting, expressive storytelling composition, 9:16 vertical film frame",
    colorPalette: ["#070D1F", "#1B2E54", "#C06C84", "#FFD166", "#FFF3D1"],
    lighting: "环境冷色调与主体暖光形成戏剧性情绪对比",
  };
}

function inferEmotion(line: string, idx: number, total: number): string {
  if (/痛|哭|碎|裂|走|别|伤|怪|恨|孤|冷/i.test(line)) return "失落与撕裂";
  if (/爱|光|暖|抱|家|梦|笑|春|晴|星/i.test(line)) return "温暖与微光";
  if (/燃|冲|破|飞|海|风|狂|叫/i.test(line)) return "炽烈爆发";
  if (idx === 0) return "序幕引入";
  if (idx === total - 1) return "余韵收尾";
  return "叙事推进";
}

function pickSfx(text: string, idx: number): SfxType {
  if (/雨|风|浪|哭|海/i.test(text)) return "rain_ambience";
  if (/炸|裂|破|爆发|燃|碎/i.test(text)) return "paper_tear";
  if (/钥匙|坠|落|掉|怪/i.test(text)) return "key_drop";
  if (idx === 0 || /拉|开|割|离|门/i.test(text)) return "paper_slide";
  return "none";
}

function summarizeSceneName(line: string, idx: number): string {
  const cleaned = line.replace(/[^\u4e00-\u9fa5a-zA-Z0-9]/g, "");
  if (cleaned.length >= 2) {
    return cleaned.slice(0, 4);
  }
  return `镜头 ${idx + 1}`;
}

function buildLocalAnalysis(input: AnalyzeSongInput): AnalyzeSongResult {
  const lines = input.lyricsText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  const baseStyle = inferStyleFromPrompt(input.agentSystemPrompt, input.lyricsText);
  const count = Math.max(1, lines.length);
  const segLen = Number((input.durationSec / count).toFixed(2));

  const scenes: SceneSpec[] = (lines.length ? lines : [`${input.songTitle} 主旋律`]).map(
    (line, idx) => {
      const startSec = Number((idx * segLen).toFixed(2));
      const endSec =
        idx === count - 1
          ? Number(input.durationSec.toFixed(2))
          : Number(((idx + 1) * segLen).toFixed(2));
      const emotion = inferEmotion(line, idx, count);
      const motion = MOTIONS[idx % MOTIONS.length];

      return {
        id: idx + 1,
        name: summarizeSceneName(line, idx),
        lyric: line,
        startSec,
        endSec,
        emotion,
        cameraMotion: motion,
        visualPrompt: `Visual storytelling scene for "${line}" (song: ${input.songTitle}), emotion: ${emotion}, ${baseStyle.artDirection}`,
        sfx: pickSfx(line, idx),
      };
    }
  );

  const moodArc = scenes.map((s) => `${s.name}(${s.emotion})`).join(" → ");

  return {
    styleBible: {
      ...baseStyle,
      moodArc,
    },
    scenes,
    usedLLM: false,
    note: "已使用内置开放导演引擎动态解析歌词与提示词（配置外部 LLM API Key 后可获得更强的语义创作能力）。",
  };
}

export async function analyzeSongWithAgent(
  input: AnalyzeSongInput
): Promise<AnalyzeSongResult> {
  const apiKey = input.llmConfig?.apiKey?.trim();
  const baseUrl = (input.llmConfig?.baseUrl?.trim() || "https://api.openai.com/v1").replace(
    /\/+$/,
    ""
  );
  const model = input.llmConfig?.model?.trim() || "gpt-4o-mini";

  if (!apiKey) {
    return buildLocalAnalysis(input);
  }

  const userMessage = `歌曲名：${input.songTitle}
歌手：${input.artist}
总时长：${input.durationSec} 秒
BPM：${input.bpm}
歌词（每行对应一个分镜参考）：
${input.lyricsText}

请严格返回纯 JSON（不要包含 markdown 代码块标记），格式如下：
{
  "styleBible": {
    "styleName": "整体视觉风格名称",
    "artDirection": "英文生图风格前缀描述",
    "colorPalette": ["#HEX1", "#HEX2", "#HEX3", "#HEX4", "#HEX5"],
    "lighting": "光影语言描述",
    "moodArc": "整首歌情绪演进描述"
  },
  "scenes": [
    {
      "id": 1,
      "name": "2-4字镜头名",
      "lyric": "对应歌词",
      "startSec": 0.0,
      "endSec": 5.0,
      "emotion": "情绪标签",
      "cameraMotion": "rise-up",
      "visualPrompt": "英文画面渲染提示词（融合整体风格）",
      "sfx": "none"
    }
  ]
}`;

  try {
    const resp = await fetch(`${baseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        temperature: 0.7,
        messages: [
          { role: "system", content: input.agentSystemPrompt },
          { role: "user", content: userMessage },
        ],
      }),
    });

    if (!resp.ok) {
      const errText = await resp.text();
      throw new Error(`LLM HTTP ${resp.status}: ${errText.slice(0, 200)}`);
    }

    const data = (await resp.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    const raw = data.choices?.[0]?.message?.content || "";
    const jsonStr = raw.replace(/^```json\s*/i, "").replace(/```$/i, "").trim();
    const parsed = JSON.parse(jsonStr) as {
      styleBible: VisualStyleBible;
      scenes: SceneSpec[];
    };

    if (!parsed.styleBible || !Array.isArray(parsed.scenes) || parsed.scenes.length === 0) {
      throw new Error("LLM 返回 JSON 结构不完整");
    }

    return {
      styleBible: parsed.styleBible,
      scenes: parsed.scenes,
      usedLLM: true,
      note: `已通过外部 LLM (${model}) 完成歌曲理解与分镜提示词生成。`,
    };
  } catch (err) {
    const fallback = buildLocalAnalysis(input);
    return {
      ...fallback,
      note: `外部 LLM 调用失败（${err instanceof Error ? err.message : String(err)}），已自动回退到内置导演引擎。`,
    };
  }
}
