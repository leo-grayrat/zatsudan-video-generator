// 与本地 render-server (5181) 通信：提交渲染任务、轮询状态、下载结果。

const BASE = "http://127.0.0.1:5181";

export interface ServerStatus {
  ok: boolean;
  ffmpeg: boolean;
  reason?: string;
}

export async function checkServer(): Promise<ServerStatus> {
  try {
    const r = await fetch(`${BASE}/health`);
    if (!r.ok) return { ok: false, ffmpeg: false, reason: `HTTP ${r.status}` };
    const j = (await r.json()) as { ok: boolean; ffmpeg: { available: boolean } };
    return { ok: j.ok, ffmpeg: j.ffmpeg?.available ?? false };
  } catch (e) {
    return { ok: false, ffmpeg: false, reason: e instanceof Error ? e.message : String(e) };
  }
}

export type JobStatus = "queued" | "running" | "done" | "failed";

export interface JobInfo {
  id: string;
  status: JobStatus;
  positionInQueue?: number;
  elapsedMs?: number;
  sizeBytes?: number;
  downloadUrl?: string;
  error?: string;
}

export async function startRender(config: unknown): Promise<{ id: string }> {
  const r = await fetch(`${BASE}/render`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ config }),
  });
  if (r.status !== 202) {
    const err = await r.json().catch(() => ({ error: r.statusText }));
    throw new Error(`渲染服务返回 ${r.status}: ${err.error ?? ""}`);
  }
  return (await r.json()) as { id: string };
}

export async function getJob(id: string): Promise<JobInfo> {
  const r = await fetch(`${BASE}/status/${id}`);
  if (!r.ok) throw new Error(`状态查询失败 ${r.status}`);
  return (await r.json()) as JobInfo;
}

export async function pollJob(
  id: string,
  onUpdate: (info: JobInfo) => void,
  intervalMs = 1000,
  timeoutMs = 30 * 60 * 1000,
): Promise<JobInfo> {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    const info = await getJob(id);
    onUpdate(info);
    if (info.status === "done" || info.status === "failed") return info;
    await new Promise((r) => setTimeout(r, intervalMs));
  }
  throw new Error("渲染超时（30 分钟）");
}

export function downloadUrl(id: string): string {
  return `${BASE}/download/${id}`;
}
