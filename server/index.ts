import { spawn } from "child_process";
import cors from "cors";
import express from "express";
import fs from "fs";
import multer from "multer";
import path from "path";
import { DEFAULT_PROJECT } from "../src/defaultProject";
import { MVProject } from "../src/types/mv";
import { analyzeSongWithAgent } from "./agentDirector";
import { renderSceneVisual } from "./sceneArtRenderer";

const app = express();
const PORT = 3001;

const ROOT_DIR = process.cwd();
const PUBLIC_DIR = path.join(ROOT_DIR, "public");
const UPLOADS_DIR = path.join(PUBLIC_DIR, "uploads");
const OUT_DIR = path.join(ROOT_DIR, "out");

fs.mkdirSync(UPLOADS_DIR, { recursive: true });
fs.mkdirSync(OUT_DIR, { recursive: true });

app.use(cors());
app.use(express.json({ limit: "20mb" }));

// Serve public assets at root (matches Remotion staticFile() paths) and /out for rendered MP4s
app.use(express.static(PUBLIC_DIR));
app.use("/out", express.static(OUT_DIR));

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, UPLOADS_DIR),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname) || ".mp3";
    cb(null, `song-${Date.now()}${ext}`);
  },
});
const upload = multer({ storage });

interface RenderJob {
  id: string;
  status: "running" | "done" | "error";
  progress: number;
  outputUrl?: string;
  error?: string;
  logs: string[];
}

const renderJobs = new Map<string, RenderJob>();

app.get("/api/health", (_req, res) => {
  res.json({ ok: true });
});

app.get("/api/default-project", (_req, res) => {
  res.json(DEFAULT_PROJECT);
});

app.post("/api/upload-audio", upload.single("audio"), (req, res) => {
  if (!req.file) {
    res.status(400).json({ error: "未收到音频文件" });
    return;
  }
  res.json({
    audioUrl: `uploads/${req.file.filename}`,
    originalName: req.file.originalname,
  });
});

app.post("/api/agent/analyze", async (req, res) => {
  try {
    const result = await analyzeSongWithAgent(req.body);
    res.json(result);
  } catch (err) {
    res.status(500).json({
      error: err instanceof Error ? err.message : "Agent 分析失败",
    });
  }
});

app.post("/api/render/scene", async (req, res) => {
  try {
    const result = await renderSceneVisual(req.body);
    res.json(result);
  } catch (err) {
    res.status(500).json({
      error: err instanceof Error ? err.message : "镜头画面渲染失败",
    });
  }
});

app.post("/api/render/video", (req, res) => {
  const { project } = req.body as { project: MVProject };
  if (!project || !Array.isArray(project.scenes)) {
    res.status(400).json({ error: "无效的 MVProject 数据" });
    return;
  }

  const jobId = `job-${Date.now()}`;
  const propsPath = path.join(OUT_DIR, `props-${jobId}.json`);
  const outFilename = `mv-${jobId}.mp4`;
  const outPath = path.join(OUT_DIR, outFilename);

  fs.writeFileSync(propsPath, JSON.stringify({ project }, null, 2), "utf-8");

  const job: RenderJob = {
    id: jobId,
    status: "running",
    progress: 0,
    logs: ["正在启动 Remotion 渲染引擎..."],
  };
  renderJobs.set(jobId, job);

  const child = spawn(
    "npx",
    ["remotion", "render", "DynamicMV", outPath, `--props=${propsPath}`],
    { cwd: ROOT_DIR, shell: true }
  );

  const handleOutput = (chunk: Buffer) => {
    const text = chunk.toString("utf-8").trim();
    if (!text) return;
    job.logs.push(text);
    if (job.logs.length > 50) job.logs.shift();

    // Parse Remotion progress percentages like "Rendered 120/1110" or "65%"
    const pctMatch = text.match(/(\d{1,3})%/);
    if (pctMatch) {
      job.progress = Math.min(99, Number(pctMatch[1]));
    } else {
      const frameMatch = text.match(/(\d+)\s*\/\s*(\d+)/);
      if (frameMatch) {
        const cur = Number(frameMatch[1]);
        const tot = Math.max(1, Number(frameMatch[2]));
        job.progress = Math.min(99, Math.round((cur / tot) * 100));
      }
    }
  };

  child.stdout.on("data", handleOutput);
  child.stderr.on("data", handleOutput);

  child.on("close", (code) => {
    if (code === 0 && fs.existsSync(outPath)) {
      job.status = "done";
      job.progress = 100;
      job.outputUrl = `/out/${outFilename}`;
      job.logs.push(`渲染完成: /out/${outFilename}`);
    } else {
      job.status = "error";
      job.error = `Remotion 渲染退出码 ${code}`;
    }
  });

  res.json({ jobId });
});

app.get("/api/render/status/:jobId", (req, res) => {
  const job = renderJobs.get(req.params.jobId);
  if (!job) {
    res.status(404).json({ error: "任务不存在" });
    return;
  }
  res.json(job);
});

app.listen(PORT, () => {
  console.log(`MV Pipeline API server running at http://localhost:${PORT}`);
});
