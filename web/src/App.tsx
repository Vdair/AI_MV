import React, { useEffect, useState } from "react";
import { Player } from "@remotion/player";
import {
  Clapperboard,
  Download,
  Film,
  Image as ImageIcon,
  Music,
  RefreshCw,
  Settings,
  Sparkles,
  Upload,
  Wand2,
} from "lucide-react";
import { DEFAULT_PROJECT } from "../../src/defaultProject";
import { DynamicMV } from "../../src/DynamicMV";
import { MotionType, MVProject, SceneSpec } from "../../src/types/mv";

const MOTION_OPTIONS: { value: MotionType; label: string }[] = [
  { value: "rise-up", label: "仰拍升起 (rise-up)" },
  { value: "gentle-breathe", label: "呼吸微动 (gentle-breathe)" },
  { value: "pan-right", label: "横向右移 (pan-right)" },
  { value: "pan-left", label: "横向左移 (pan-left)" },
  { value: "radial-burst", label: "中心爆发 (radial-burst)" },
  { value: "zoom-in", label: "推进特写 (zoom-in)" },
  { value: "zoom-out", label: "拉远全景 (zoom-out)" },
  { value: "curtain-split", label: "幕布割裂 (curtain-split)" },
  { value: "drop-down", label: "垂直坠落 (drop-down)" },
];

const cardStyle: React.CSSProperties = {
  background: "#111827",
  border: "1px solid #1f2937",
  borderRadius: 14,
  padding: 20,
  marginBottom: 20,
};

const inputStyle: React.CSSProperties = {
  width: "100%",
  background: "#0b1120",
  border: "1px solid #334155",
  borderRadius: 8,
  color: "#f8fafc",
  padding: "9px 12px",
  fontSize: 13,
  boxSizing: "border-box",
};

const btnPrimary: React.CSSProperties = {
  display: "inline-flex",
  alignItems: "center",
  gap: 8,
  background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
  color: "#fff",
  border: "none",
  borderRadius: 8,
  padding: "10px 18px",
  fontSize: 13,
  fontWeight: 600,
  cursor: "pointer",
};

const btnSecondary: React.CSSProperties = {
  display: "inline-flex",
  alignItems: "center",
  gap: 6,
  background: "#1e293b",
  color: "#e2e8f0",
  border: "1px solid #334155",
  borderRadius: 8,
  padding: "8px 14px",
  fontSize: 12,
  fontWeight: 500,
  cursor: "pointer",
};

export default function App() {
  const [project, setProject] = useState<MVProject>(DEFAULT_PROJECT);
  const [lyricsText, setLyricsText] = useState<string>(
    DEFAULT_PROJECT.scenes.map((s) => s.lyric).join("\n")
  );

  // Optional external LLM & Image API configs
  const [showSettings, setShowSettings] = useState(false);
  const [llmConfig, setLlmConfig] = useState({
    baseUrl: "https://api.openai.com/v1",
    apiKey: "",
    model: "gpt-4o-mini",
  });
  const [imageConfig, setImageConfig] = useState({
    baseUrl: "https://api.openai.com/v1",
    apiKey: "",
    model: "dall-e-3",
  });

  const [agentLoading, setAgentLoading] = useState(false);
  const [agentNote, setAgentNote] = useState("");
  const [renderingScenes, setRenderingScenes] = useState<Record<number, boolean>>({});
  const [renderingAll, setRenderingAll] = useState(false);

  const [videoJobId, setVideoJobId] = useState<string | null>(null);
  const [videoStatus, setVideoStatus] = useState<{
    status: "idle" | "running" | "done" | "error";
    progress: number;
    outputUrl?: string;
    error?: string;
    logs?: string[];
  }>({ status: "idle", progress: 0 });

  // Poll Remotion render status
  useEffect(() => {
    if (!videoJobId) return;
    const timer = setInterval(async () => {
      try {
        const res = await fetch(`/api/render/status/${videoJobId}`);
        if (!res.ok) return;
        const data = await res.json();
        setVideoStatus(data);
        if (data.status === "done" || data.status === "error") {
          clearInterval(timer);
          setVideoJobId(null);
        }
      } catch {
        // ignore transient poll error
      }
    }, 1200);
    return () => clearInterval(timer);
  }, [videoJobId]);

  const handleAudioUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const form = new FormData();
    form.append("audio", file);
    const res = await fetch("/api/upload-audio", { method: "POST", body: form });
    const data = await res.json();
    if (data.audioUrl) {
      setProject((p) => ({
        ...p,
        audioUrl: data.audioUrl,
        songTitle: file.name.replace(/\.[^.]+$/, ""),
      }));
    }
  };

  const handleRunAgent = async () => {
    setAgentLoading(true);
    setAgentNote("");
    try {
      const res = await fetch("/api/agent/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          songTitle: project.songTitle,
          artist: project.artist,
          lyricsText,
          durationSec: project.durationSec,
          bpm: project.bpm,
          agentSystemPrompt: project.agentSystemPrompt,
          llmConfig,
        }),
      });
      const data = await res.json();
      if (data.styleBible && data.scenes) {
        setProject((p) => ({
          ...p,
          styleBible: data.styleBible,
          scenes: data.scenes,
        }));
        setAgentNote(data.note || "Agent 分析完成");
      }
    } finally {
      setAgentLoading(false);
    }
  };

  const renderSingleScene = async (scene: SceneSpec) => {
    setRenderingScenes((prev) => ({ ...prev, [scene.id]: true }));
    try {
      const res = await fetch("/api/render/scene", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          scene,
          styleBible: project.styleBible,
          width: project.width,
          height: project.height,
          imageConfig,
        }),
      });
      const data = await res.json();
      if (data.imageUrl) {
        setProject((p) => ({
          ...p,
          scenes: p.scenes.map((s) =>
            s.id === scene.id ? { ...s, imageUrl: data.imageUrl } : s
          ),
        }));
      }
    } finally {
      setRenderingScenes((prev) => ({ ...prev, [scene.id]: false }));
    }
  };

  const handleRenderAllScenes = async () => {
    setRenderingAll(true);
    for (const scene of project.scenes) {
      await renderSingleScene(scene);
    }
    setRenderingAll(false);
  };

  const handleStartVideoRender = async () => {
    setVideoStatus({ status: "running", progress: 0, logs: ["提交 Remotion 渲染任务..."] });
    const res = await fetch("/api/render/video", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ project }),
    });
    const data = await res.json();
    if (data.jobId) {
      setVideoJobId(data.jobId);
    }
  };

  const updateScene = (id: number, patch: Partial<SceneSpec>) => {
    setProject((p) => ({
      ...p,
      scenes: p.scenes.map((s) => (s.id === id ? { ...s, ...patch } : s)),
    }));
  };

  const handleLoadSample = () => {
    setProject(DEFAULT_PROJECT);
    setLyricsText(DEFAULT_PROJECT.scenes.map((s) => s.lyric).join("\n"));
    setAgentNote("已载入参考案例：《租购》（可任意修改或替换为自己的歌曲）。");
  };

  const handleNewBlankProject = () => {
    setProject({
      songTitle: "",
      artist: "",
      audioUrl: "",
      durationSec: 30,
      bpm: 90,
      fps: 30,
      width: 1080,
      height: 1920,
      agentSystemPrompt: DEFAULT_PROJECT.agentSystemPrompt,
      styleBible: {
        styleName: "待 Agent 生成或自定义",
        artDirection: "",
        colorPalette: ["#0F172A", "#1E293B", "#6366F1", "#F59E0B", "#F8FAFC"],
        lighting: "",
        moodArc: "",
      },
      scenes: [],
    });
    setLyricsText("");
    setAgentNote("已新建空白工程，请上传音频、输入歌词后运行 Agent 分析。");
  };

  const handleAddScene = () => {
    setProject((p) => {
      const lastEnd = p.scenes.length ? p.scenes[p.scenes.length - 1].endSec : 0;
      const nextId = p.scenes.length ? Math.max(...p.scenes.map((s) => s.id)) + 1 : 1;
      return {
        ...p,
        scenes: [
          ...p.scenes,
          {
            id: nextId,
            name: `镜头 ${nextId}`,
            lyric: "",
            startSec: lastEnd,
            endSec: Number(Math.min(p.durationSec, lastEnd + 4).toFixed(2)),
            emotion: "自定义情绪",
            cameraMotion: "zoom-in",
            visualPrompt: "",
            sfx: "none",
          },
        ],
      };
    });
  };

  const handleRemoveScene = (id: number) => {
    setProject((p) => ({
      ...p,
      scenes: p.scenes.filter((s) => s.id !== id),
    }));
  };

  const totalFrames = Math.max(1, Math.round(project.durationSec * project.fps));

  return (
    <div style={{ maxWidth: 1380, margin: "0 auto", padding: "24px 28px 64px" }}>
      {/* Header */}
      <header
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 24,
          paddingBottom: 16,
          borderBottom: "1px solid #1f2937",
        }}
      >
        <div>
          <h1 style={{ margin: 0, fontSize: 22, fontWeight: 700, letterSpacing: "-0.01em" }}>
            AI MV 全链路生产工作台
          </h1>
          <p style={{ margin: "4px 0 0", fontSize: 13, color: "#94a3b8" }}>
            输入歌曲 → Agent 理解分析与整体风格提示词 → 画面内容渲染 → Remotion 合成与 MP4 生产
          </p>
        </div>
        <button style={btnSecondary} onClick={() => setShowSettings((v) => !v)}>
          <Settings size={15} />
          {showSettings ? "收起模型 API 配置" : "配置 LLM / 生图模型 API"}
        </button>
      </header>

      {/* Optional API Settings Drawer */}
      {showSettings && (
        <div style={{ ...cardStyle, background: "#0f172a", borderColor: "#334155" }}>
          <div style={{ fontSize: 13, color: "#cbd5e1", marginBottom: 12 }}>
            可选配置外部 OpenAI 兼容接口（留空则自动使用内置导演引擎 + 内置电影级氛围美术渲染器，零配置即可完整运行）：
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 18 }}>
            <div>
              <div style={{ fontSize: 12, fontWeight: 600, color: "#a5b4fc", marginBottom: 8 }}>
                歌曲理解 Agent (LLM Chat API)
              </div>
              <div style={{ display: "grid", gap: 8 }}>
                <input
                  style={inputStyle}
                  placeholder="Base URL (e.g. https://api.openai.com/v1)"
                  value={llmConfig.baseUrl}
                  onChange={(e) => setLlmConfig({ ...llmConfig, baseUrl: e.target.value })}
                />
                <input
                  style={inputStyle}
                  type="password"
                  placeholder="API Key (留空使用内置导演引擎)"
                  value={llmConfig.apiKey}
                  onChange={(e) => setLlmConfig({ ...llmConfig, apiKey: e.target.value })}
                />
                <input
                  style={inputStyle}
                  placeholder="Model (e.g. gpt-4o-mini / deepseek-chat)"
                  value={llmConfig.model}
                  onChange={(e) => setLlmConfig({ ...llmConfig, model: e.target.value })}
                />
              </div>
            </div>
            <div>
              <div style={{ fontSize: 12, fontWeight: 600, color: "#f9a8d4", marginBottom: 8 }}>
                画面内容渲染 (Image Generation API)
              </div>
              <div style={{ display: "grid", gap: 8 }}>
                <input
                  style={inputStyle}
                  placeholder="Base URL (e.g. https://api.openai.com/v1)"
                  value={imageConfig.baseUrl}
                  onChange={(e) => setImageConfig({ ...imageConfig, baseUrl: e.target.value })}
                />
                <input
                  style={inputStyle}
                  type="password"
                  placeholder="API Key (留空使用内置氛围渲染器)"
                  value={imageConfig.apiKey}
                  onChange={(e) => setImageConfig({ ...imageConfig, apiKey: e.target.value })}
                />
                <input
                  style={inputStyle}
                  placeholder="Model (e.g. dall-e-3 / flux-schnell)"
                  value={imageConfig.model}
                  onChange={(e) => setImageConfig({ ...imageConfig, model: e.target.value })}
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Main 2-column grid */}
      <div style={{ display: "grid", gridTemplateColumns: "1.35fr 0.9fr", gap: 22, alignItems: "start" }}>
        {/* Left: Stages 1 -> 2 -> 3 */}
        <div>
          {/* Stage 1: Song Input */}
          <section style={cardStyle}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <Music size={18} color="#818cf8" />
                <h2 style={{ margin: 0, fontSize: 16 }}>1. 输入歌曲与歌词</h2>
              </div>
              <div style={{ display: "flex", gap: 8 }}>
                <button style={btnSecondary} onClick={handleNewBlankProject}>
                  新建空白歌曲
                </button>
                <button style={btnSecondary} onClick={handleLoadSample}>
                  载入案例：《租购》
                </button>
              </div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 90px 90px", gap: 10, marginBottom: 12 }}>
              <div>
                <label style={{ fontSize: 11, color: "#94a3b8" }}>歌曲名称</label>
                <input
                  style={inputStyle}
                  value={project.songTitle}
                  onChange={(e) => setProject({ ...project, songTitle: e.target.value })}
                />
              </div>
              <div>
                <label style={{ fontSize: 11, color: "#94a3b8" }}>歌手</label>
                <input
                  style={inputStyle}
                  value={project.artist}
                  onChange={(e) => setProject({ ...project, artist: e.target.value })}
                />
              </div>
              <div>
                <label style={{ fontSize: 11, color: "#94a3b8" }}>时长 (秒)</label>
                <input
                  style={inputStyle}
                  type="number"
                  step="0.5"
                  value={project.durationSec}
                  onChange={(e) =>
                    setProject({ ...project, durationSec: Number(e.target.value) || 37 })
                  }
                />
              </div>
              <div>
                <label style={{ fontSize: 11, color: "#94a3b8" }}>BPM</label>
                <input
                  style={inputStyle}
                  type="number"
                  value={project.bpm}
                  onChange={(e) => setProject({ ...project, bpm: Number(e.target.value) || 84 })}
                />
              </div>
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 12 }}>
              <label style={btnSecondary}>
                <Upload size={14} />
                上传音频 (MP3/WAV)
                <input type="file" accept="audio/*" hidden onChange={handleAudioUpload} />
              </label>
              <span style={{ fontSize: 12, color: "#94a3b8" }}>
                当前音频：<code style={{ color: "#e2e8f0" }}>{project.audioUrl}</code>
              </span>
            </div>

            <div>
              <label style={{ fontSize: 11, color: "#94a3b8", display: "block", marginBottom: 4 }}>
                分段歌词（每行对应一个分镜段落）
              </label>
              <textarea
                rows={5}
                style={{ ...inputStyle, fontFamily: "inherit", lineHeight: 1.5 }}
                value={lyricsText}
                onChange={(e) => setLyricsText(e.target.value)}
              />
            </div>
          </section>

          {/* Stage 2: Agent System Prompt & Style Bible */}
          <section style={cardStyle}>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: 12,
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <Sparkles size={18} color="#f472b6" />
                <h2 style={{ margin: 0, fontSize: 16 }}>2. Agent 歌曲理解与提示词工作台（可调）</h2>
              </div>
              <button style={btnPrimary} onClick={handleRunAgent} disabled={agentLoading}>
                <Wand2 size={15} />
                {agentLoading ? "Agent 分析中..." : "运行 Agent 分析并生成提示词"}
              </button>
            </div>

            <label style={{ fontSize: 11, color: "#94a3b8", display: "block", marginBottom: 4 }}>
              Agent System Prompt（可自由修改导演风格指令，如加入“赛博朋克”“水墨”“复古胶片”等）
            </label>
            <textarea
              rows={5}
              style={{ ...inputStyle, fontFamily: "inherit", lineHeight: 1.5, marginBottom: 12 }}
              value={project.agentSystemPrompt}
              onChange={(e) => setProject({ ...project, agentSystemPrompt: e.target.value })}
            />

            {agentNote && (
              <div
                style={{
                  fontSize: 12,
                  color: "#a5b4fc",
                  background: "#1e1b4b",
                  padding: "8px 12px",
                  borderRadius: 8,
                  marginBottom: 12,
                }}
              >
                {agentNote}
              </div>
            )}

            {/* Style Bible Preview & Edit (fully open & configurable) */}
            <div
              style={{
                background: "#0b1120",
                border: "1px solid #1e293b",
                borderRadius: 10,
                padding: 14,
                display: "grid",
                gap: 10,
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12 }}>
                <div style={{ flex: 1 }}>
                  <label style={{ fontSize: 11, color: "#fbbf24", fontWeight: 600 }}>
                    整体视觉风格名称 (Style Name · 可自由编辑)
                  </label>
                  <input
                    style={{ ...inputStyle, marginTop: 4 }}
                    value={project.styleBible.styleName}
                    onChange={(e) =>
                      setProject({
                        ...project,
                        styleBible: { ...project.styleBible, styleName: e.target.value },
                      })
                    }
                  />
                </div>
                <div>
                  <label style={{ fontSize: 11, color: "#94a3b8", display: "block", marginBottom: 4 }}>
                    主色板 (点击调色)
                  </label>
                  <div style={{ display: "flex", gap: 6 }}>
                    {project.styleBible.colorPalette.map((hex, i) => (
                      <input
                        key={i}
                        type="color"
                        value={hex}
                        title={hex}
                        onChange={(e) => {
                          const next = [...project.styleBible.colorPalette] as [
                            string,
                            string,
                            string,
                            string,
                            string,
                          ];
                          next[i] = e.target.value;
                          setProject({
                            ...project,
                            styleBible: { ...project.styleBible, colorPalette: next },
                          });
                        }}
                        style={{
                          width: 26,
                          height: 26,
                          padding: 0,
                          border: "1px solid rgba(255,255,255,0.25)",
                          borderRadius: 5,
                          background: "transparent",
                          cursor: "pointer",
                        }}
                      />
                    ))}
                  </div>
                </div>
              </div>

              <div>
                <label style={{ fontSize: 11, color: "#94a3b8" }}>情绪弧线 (Mood Arc · 可自由编辑)</label>
                <input
                  style={{ ...inputStyle, marginTop: 4 }}
                  value={project.styleBible.moodArc}
                  onChange={(e) =>
                    setProject({
                      ...project,
                      styleBible: { ...project.styleBible, moodArc: e.target.value },
                    })
                  }
                />
              </div>

              <div>
                <label style={{ fontSize: 11, color: "#94a3b8" }}>光影语言 (Lighting · 可自由编辑)</label>
                <input
                  style={{ ...inputStyle, marginTop: 4 }}
                  value={project.styleBible.lighting}
                  onChange={(e) =>
                    setProject({
                      ...project,
                      styleBible: { ...project.styleBible, lighting: e.target.value },
                    })
                  }
                />
              </div>

              <div>
                <label style={{ fontSize: 11, color: "#94a3b8" }}>
                  全局画面风格前缀 (Art Direction Prompt · 可自由编辑)
                </label>
                <input
                  style={{ ...inputStyle, marginTop: 4 }}
                  value={project.styleBible.artDirection}
                  onChange={(e) =>
                    setProject({
                      ...project,
                      styleBible: { ...project.styleBible, artDirection: e.target.value },
                    })
                  }
                />
              </div>
            </div>
          </section>

          {/* Stage 3: Per-scene Prompts & Visual Rendering */}
          <section style={cardStyle}>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: 14,
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <ImageIcon size={18} color="#34d399" />
                <h2 style={{ margin: 0, fontSize: 16 }}>
                  3. 画面内容渲染（{project.scenes.length} 个分镜，可单镜微调重绘）
                </h2>
              </div>
              <div style={{ display: "flex", gap: 8 }}>
                <button style={btnSecondary} onClick={handleAddScene}>
                  + 添加分镜
                </button>
                <button style={btnPrimary} onClick={handleRenderAllScenes} disabled={renderingAll || project.scenes.length === 0}>
                  <RefreshCw size={15} />
                  {renderingAll ? "正在批量渲染..." : "一键渲染全部镜头画面"}
                </button>
              </div>
            </div>

            <div style={{ display: "grid", gap: 12 }}>
              {project.scenes.map((scene) => (
                <div
                  key={scene.id}
                  style={{
                    display: "grid",
                    gridTemplateColumns: "110px 1fr",
                    gap: 14,
                    background: "#0b1120",
                    border: "1px solid #1e293b",
                    borderRadius: 10,
                    padding: 12,
                  }}
                >
                  {/* Thumbnail */}
                  <div
                    style={{
                      width: 110,
                      height: 195,
                      borderRadius: 8,
                      overflow: "hidden",
                      background: "#1e293b",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: 11,
                      color: "#64748b",
                      textAlign: "center",
                    }}
                  >
                    {scene.imageUrl ? (
                      <img
                        src={`/${scene.imageUrl.replace(/^\/+/, "")}`}
                        alt={scene.name}
                        style={{ width: "100%", height: "100%", objectFit: "cover" }}
                      />
                    ) : (
                      <span>未渲染</span>
                    )}
                  </div>

                  {/* Editable Scene Spec */}
                  <div style={{ display: "grid", gap: 8 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 13, fontWeight: 600 }}>
                        <span>#{scene.id}</span>
                        <input
                          style={{ ...inputStyle, width: 90, padding: "4px 8px", fontSize: 12 }}
                          value={scene.name}
                          onChange={(e) => updateScene(scene.id, { name: e.target.value })}
                        />
                        <input
                          type="number"
                          step="0.1"
                          style={{ ...inputStyle, width: 64, padding: "4px 6px", fontSize: 12 }}
                          value={scene.startSec}
                          onChange={(e) => updateScene(scene.id, { startSec: Number(e.target.value) || 0 })}
                        />
                        <span style={{ fontSize: 11, color: "#64748b" }}>-</span>
                        <input
                          type="number"
                          step="0.1"
                          style={{ ...inputStyle, width: 64, padding: "4px 6px", fontSize: 12 }}
                          value={scene.endSec}
                          onChange={(e) => updateScene(scene.id, { endSec: Number(e.target.value) || 0 })}
                        />
                        <span style={{ fontSize: 11, color: "#94a3b8" }}>s</span>
                      </div>
                      <div style={{ display: "flex", gap: 6 }}>
                        <button
                          style={btnSecondary}
                          onClick={() => renderSingleScene(scene)}
                          disabled={!!renderingScenes[scene.id]}
                        >
                          <RefreshCw size={12} />
                          {renderingScenes[scene.id] ? "渲染中..." : "渲染此镜头"}
                        </button>
                        <button
                          style={{ ...btnSecondary, color: "#fca5a5", borderColor: "#7f1d1d" }}
                          onClick={() => handleRemoveScene(scene.id)}
                        >
                          删除
                        </button>
                      </div>
                    </div>

                    <div style={{ display: "grid", gridTemplateColumns: "1fr 190px", gap: 8 }}>
                      <input
                        style={inputStyle}
                        value={scene.lyric}
                        onChange={(e) => updateScene(scene.id, { lyric: e.target.value })}
                        placeholder="歌词"
                      />
                      <select
                        style={inputStyle}
                        value={scene.cameraMotion}
                        onChange={(e) =>
                          updateScene(scene.id, { cameraMotion: e.target.value as MotionType })
                        }
                      >
                        {MOTION_OPTIONS.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    <textarea
                      rows={2}
                      style={{ ...inputStyle, fontSize: 12 }}
                      value={scene.visualPrompt}
                      onChange={(e) => updateScene(scene.id, { visualPrompt: e.target.value })}
                    />
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Right: Stage 4 - Remotion Live Player & MP4 Production */}
        <div style={{ position: "sticky", top: 20 }}>
          <section style={cardStyle}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 14 }}>
              <Clapperboard size={18} color="#fbbf24" />
              <h2 style={{ margin: 0, fontSize: 16 }}>4. Remotion 实时合成预览与生产</h2>
            </div>

            <div
              style={{
                width: "100%",
                aspectRatio: `${project.width} / ${project.height}`,
                maxHeight: 580,
                margin: "0 auto 16px",
                borderRadius: 12,
                overflow: "hidden",
                border: "1px solid #334155",
                background: "#050914",
              }}
            >
              <Player
                component={DynamicMV}
                inputProps={{ project }}
                durationInFrames={totalFrames}
                fps={project.fps}
                compositionWidth={project.width}
                compositionHeight={project.height}
                style={{ width: "100%", height: "100%" }}
                controls
              />
            </div>

            <button
              style={{ ...btnPrimary, width: "100%", justifyContent: "center", padding: "12px 18px" }}
              onClick={handleStartVideoRender}
              disabled={videoStatus.status === "running"}
            >
              <Film size={16} />
              {videoStatus.status === "running"
                ? `正在使用 Remotion 渲染 MP4 (${videoStatus.progress}%)...`
                : "开始 Remotion 渲染生产 (导出 MP4)"}
            </button>

            {videoStatus.status !== "idle" && (
              <div
                style={{
                  marginTop: 14,
                  background: "#0b1120",
                  border: "1px solid #1e293b",
                  borderRadius: 10,
                  padding: 12,
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, marginBottom: 6 }}>
                  <span>
                    状态：
                    {videoStatus.status === "running"
                      ? "渲染中"
                      : videoStatus.status === "done"
                        ? "渲染完成"
                        : "渲染失败"}
                  </span>
                  <span>{videoStatus.progress}%</span>
                </div>
                <div style={{ height: 6, background: "#1e293b", borderRadius: 4, overflow: "hidden" }}>
                  <div
                    style={{
                      width: `${videoStatus.progress}%`,
                      height: "100%",
                      background: videoStatus.status === "error" ? "#ef4444" : "#22c55e",
                      transition: "width 0.3s ease",
                    }}
                  />
                </div>

                {videoStatus.error && (
                  <div style={{ marginTop: 8, fontSize: 12, color: "#f87171" }}>
                    {videoStatus.error}
                  </div>
                )}

                {videoStatus.outputUrl && (
                  <div style={{ marginTop: 12, display: "flex", gap: 10 }}>
                    <a
                      href={videoStatus.outputUrl}
                      download
                      style={{
                        ...btnPrimary,
                        textDecoration: "none",
                        width: "100%",
                        justifyContent: "center",
                        background: "linear-gradient(135deg, #10b981, #059669)",
                      }}
                    >
                      <Download size={15} />
                      下载成品 MP4 ({videoStatus.outputUrl})
                    </a>
                  </div>
                )}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
