"""Smoke test: 起 render-server，POST 渲染，轮询，验证 mp4。
用法：python scripts/smoke_render.py
"""
import json
import os
import subprocess
import sys
import time
from pathlib import Path
from urllib import request

ROOT = Path(__file__).resolve().parent.parent
PORT = 5181
BASE = f"http://127.0.0.1:{PORT}"


def main() -> int:
    env = os.environ.copy()
    env["RENDER_PORT"] = str(PORT)
    server = subprocess.Popen(
        ["node", str(ROOT / "server" / "render-server.mjs")],
        cwd=str(ROOT),
        env=env,
        stdout=subprocess.PIPE,
        stderr=subprocess.STDOUT,
        text=True,
    )
    try:
        # wait for "listening"
        deadline = time.time() + 15
        ready = False
        while time.time() < deadline:
            line = server.stdout.readline()
            if not line:
                time.sleep(0.1)
                continue
            print(f"[server] {line.rstrip()}")
            if "listening on" in line:
                ready = True
                break
        if not ready:
            print("[test] server failed to start")
            return 1

        config_path = ROOT / "examples" / "episode.example.json"
        with open(config_path, "r", encoding="utf-8") as f:
            config = json.load(f)
        body = json.dumps({"config": config}).encode("utf-8")
        req = request.Request(
            f"{BASE}/render",
            data=body,
            method="POST",
            headers={"Content-Type": "application/json; charset=utf-8"},
        )
        with request.urlopen(req, timeout=10) as resp:
            data = json.loads(resp.read().decode("utf-8"))
        job_id = data["id"]
        print(f"[test] jobId: {job_id}")

        # poll
        last_p = -1
        while True:
            time.sleep(1)
            with request.urlopen(f"{BASE}/status/{job_id}", timeout=5) as resp:
                s = json.loads(resp.read().decode("utf-8"))
            p = s.get("progress") or 0
            if int(p * 100) != int(last_p * 100):
                print(f"[test] {s['status']} {int(p * 100)}%")
                last_p = p
            if s["status"] == "done":
                out = ROOT / "out" / "render" / f"{job_id}.mp4"
                size = out.stat().st_size
                print(f"[test] OK mp4: {out} ({size / 1024:.0f} KB)")
                # verify with ffprobe
                probe = subprocess.run(
                    [
                        "ffprobe", "-v", "error",
                        "-show_entries", "format=duration:stream=codec_name,width,height",
                        "-of", "default=noprint_wrappers=1",
                        str(out),
                    ],
                    capture_output=True, text=True,
                )
                print(f"[test] ffprobe:\n{probe.stdout.strip()}")
                if probe.returncode != 0:
                    print(f"[test] ffprobe error: {probe.stderr}")
                    return 1
                return 0
            if s["status"] == "failed":
                print(f"[test] FAILED: {s.get('error')}")
                return 1
    finally:
        server.terminate()
        try:
            server.wait(timeout=5)
        except subprocess.TimeoutExpired:
            server.kill()


if __name__ == "__main__":
    sys.exit(main())
