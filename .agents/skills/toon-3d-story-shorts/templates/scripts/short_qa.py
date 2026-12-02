# Frame-by-frame QA of a rendered vertical short (every frame at 30 fps): specs, loudness, per-frame luma / saturation /
# motion, black-white-frozen-pop detection (ignoring planned flashes and crossfades), per-shot colour stats and 2 s
# contact sheets (60 frames each, frame numbers burned in for the reviewer only).
# Usage: python scripts/short_qa.py <video.mp4> <outdir> [shots.json]
#   shots.json: [{"id":1,"a":0,"b":130}, ...] plus optional {"flash":[130,134], "xfade":[[1131,1137], ...]}
import json, os, subprocess, sys
import numpy as np
from PIL import Image, ImageDraw

vid, out = sys.argv[1], sys.argv[2]
meta = json.load(open(sys.argv[3])) if len(sys.argv) > 3 else {}
shots = meta.get("shots", [])
planned = set()
for a, b in meta.get("xfade", []) + meta.get("planned", []) + ([meta["flash"]] if "flash" in meta else []):
    planned.update(range(a - 1, b + 1))
for s in shots:
    planned.update((s["a"] - 1, s["a"]))
os.makedirs(out, exist_ok=True)
run = lambda *a: subprocess.run(a, capture_output=True, text=True)
R = []

pr = json.loads(run("ffprobe", "-v", "error", "-show_entries", "stream=codec_type,codec_name,width,height,r_frame_rate,nb_frames,bit_rate,sample_rate,channels:format=duration,size,bit_rate", "-of", "json", vid).stdout)
v = next(s for s in pr["streams"] if s["codec_type"] == "video")
au = [s for s in pr["streams"] if s["codec_type"] == "audio"]
size_mb = float(pr["format"].get("size", 0)) / (1024 * 1024)
v_mbps = float(v.get("bit_rate") or pr["format"].get("bit_rate") or 0) / 1_000_000
R.append(f"SPECS {v['width']}x{v['height']} {v['r_frame_rate']} fps, {v.get('nb_frames')} frames, {float(pr['format']['duration']):.3f} s, {size_mb:.2f} MB ({v_mbps:.2f} Mbps); audio: "
         + ", ".join(f"{s['codec_name']} {s['sample_rate']} Hz {s['channels']}ch" for s in au) if au else "NONE")
enc_flags = []
if size_mb > 58.0: enc_flags.append(f"SIZE_BLOAT({size_mb:.1f}MB>58MB)")
if v_mbps > 7.5: enc_flags.append(f"BITRATE_BLOAT({v_mbps:.2f}Mbps>7.5Mbps)")
if enc_flags:
    R.append("ENCODING_FLAGS " + ", ".join(enc_flags))
if au:
    e = run("ffmpeg", "-i", vid, "-map", "0:a:0", "-af", "ebur128=peak=true", "-f", "null", "-").stderr
    tail = e[e.rfind("Summary:"):]
    I = [l.strip() for l in tail.splitlines() if l.strip().startswith(("I:", "LRA:", "Peak:"))]
    R.append("LOUDNESS " + " | ".join(I))
    e = run("ffmpeg", "-i", vid, "-map", "0:a:0", "-af", "silencedetect=n=-45dB:d=0.3", "-f", "null", "-").stderr
    R.append("SILENCES " + ("; ".join(l.split("] ")[-1] for l in e.splitlines() if "silence_" in l) or "none"))
    # v2.1 Audio Spectral & Dynamic Forensics (rea-video inspired)
    a_raw = subprocess.run(["ffmpeg", "-v", "error", "-i", vid, "-map", "0:a:0", "-ac", "1", "-ar", "44100", "-f", "f32le", "-"], capture_output=True).stdout
    ax = np.frombuffer(a_raw, dtype=np.float32)
    if len(ax) >= 8192:
        win = np.hanning(4096)
        mags = [np.abs(np.fft.rfft(ax[i:i + 4096] * win)) for i in range(0, len(ax) - 4096, 11025)]
        sp = np.mean(mags, axis=0)
        freqs = np.fft.rfftfreq(4096, 1.0 / 44100.0)
        cent = float((freqs * sp).sum() / (sp.sum() + 1e-9))
        low_s = float(sp[freqs < 250].sum() / (sp.sum() + 1e-9)) * 100.0
        mid_s = float(sp[(freqs >= 250) & (freqs < 4000)].sum() / (sp.sum() + 1e-9)) * 100.0
        hi_s = float(sp[freqs >= 4000].sum() / (sp.sum() + 1e-9)) * 100.0
        crest = float(20.0 * np.log10(np.max(np.abs(ax)) / (np.sqrt((ax ** 2).mean()) + 1e-9) + 1e-9))
        R.append(f"AUDIO_SPECTRUM cent={cent:.0f}Hz | bands(low<250/mid/hi)={low_s:.1f}%/{mid_s:.1f}%/{hi_s:.1f}% | crest={crest:.1f}dB")
        flags = []
        if low_s > 30.0: flags.append(f"LOW_MUD({low_s:.1f}%>30%)")
        lra_m = [l for l in I if l.startswith("LRA:")]
        if lra_m:
            try:
                lra_val = float(lra_m[0].split()[1])
                if lra_val < 2.8: flags.append(f"FLAT_LRA({lra_val:.1f}LU<2.8)")
            except Exception:
                pass
        if flags:
            R.append("AUDIO_FLAGS " + ", ".join(flags))

W, H = 180, 320
raw = subprocess.run(["ffmpeg", "-v", "error", "-i", vid, "-vf", f"scale={W}:{H}:flags=area", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], capture_output=True).stdout
F = np.frombuffer(raw, np.uint8).reshape(-1, H, W, 3)
n = len(F)
f32 = F.astype(np.float32) / 255
luma = (f32 @ np.array([0.2126, 0.7152, 0.0722], np.float32))
mx, mn = f32.max(-1), f32.min(-1)
sat = np.where(mx > 0.06, (mx - mn) / np.maximum(mx, 1e-6), 0)
L = luma.reshape(n, -1)
stats = {"mean": L.mean(1), "std": L.std(1), "p2": np.percentile(L, 2, 1), "p98": np.percentile(L, 98, 1), "sat": sat.reshape(n, -1).mean(1)}
diff = np.abs(np.diff(F.astype(np.int16), axis=0)).mean(axis=(1, 2, 3))
med = np.array([np.median(diff[max(0, i - 8):i + 9]) for i in range(len(diff))])
pops = [i + 1 for i in range(len(diff)) if diff[i] > 3 * med[i] + 1.0 and (i + 1) not in planned]
black = [i for i in range(n) if stats["mean"][i] < 0.04]
white = [i for i in range(n) if stats["mean"][i] > 0.93 and i not in planned]
frozen, run_start = [], None
for i in range(len(diff)):
    if diff[i] < 0.02:
        run_start = i if run_start is None else run_start
    else:
        if run_start is not None and i - run_start >= 12: frozen.append((run_start, i))
        run_start = None
R.append(f"FRAMES {n}; black {black[:20]}; unplanned white {white[:20]}; frozen spans >=12f {frozen[:20]}")
R.append(f"POPS (unplanned frame-diff spikes > 3x local median): {pops[:40]}")
R.append(f"MOTION mean diff {diff.mean():.2f}; frames with diff<0.3 (held): {int((diff < 0.3).sum())} ({(diff < 0.3).mean() * 100:.0f}%)")

# v2.1 Visual Forensics: shadow crush (<28/255 = 0.11), native-res DoF bg/subj Laplacian ratio, & dark oversaturation
dark_share = (L < (28.0 / 255.0)).mean(1) * 100.0
vw, vh = int(v["width"]), int(v["height"])
hr_fps = max(0.08, min(0.5, 10.0 / max(1.0, float(pr["format"]["duration"]))))
hr_raw = subprocess.run(
    ["ffmpeg", "-v", "error", "-i", vid, "-vf", f"fps={hr_fps:.4f}", "-f", "rawvideo", "-pix_fmt", "gray", "-"],
    capture_output=True,
).stdout
dof_ratios = []
if vw > 0 and vh > 0 and len(hr_raw) >= vw * vh:
    hr = np.frombuffer(hr_raw, np.uint8).reshape(-1, vh, vw).astype(np.float32)
    cy0, cy1, cx0, cx1 = int((vh - 2) * 0.28), int((vh - 2) * 0.72), int((vw - 2) * 0.22), int((vw - 2) * 0.78)
    msk = np.ones((vh - 2, vw - 2), dtype=bool); msk[cy0:cy1, cx0:cx1] = False
    for im_l in hr:
        lap = np.abs(-4.0 * im_l[1:-1, 1:-1] + im_l[:-2, 1:-1] + im_l[2:, 1:-1] + im_l[1:-1, :-2] + im_l[1:-1, 2:])
        s_l = float(lap[cy0:cy1, cx0:cx1].mean()) + 1e-4
        dof_ratios.append(float(lap[msk].mean()) / s_l)
dof_med = float(np.median(dof_ratios)) if dof_ratios else -1.0
R.append(
    f"VISUAL_FORENSICS dark<28 med={np.median(dark_share):.1f}% max={dark_share.max():.1f}% | "
    f"dof_bg_subj(native) med={dof_med:.2f} (ref ~0.35-0.60) | sat med={np.median(stats['sat']):.3f} max={stats['sat'].max():.3f}"
)

R.append("\nPER SHOT  (luma mean / std / p2 / p98 / saturation mean, medians over the shot)")
for s in shots or [{"id": 0, "a": 0, "b": n}]:
    a, b = s["a"], min(s["b"], n)
    if a >= b: continue
    R.append(f"  shot {s['id']:>2} f{a}-{b - 1}: " + " / ".join(f"{np.median(stats[k][a:b]):.3f}" for k in ("mean", "std", "p2", "p98", "sat")))
np.savez(os.path.join(out, "perframe.npz"), diff=diff, **stats)

# 2 s contact sheets, 10 x 6 frames of 108x192 each
cw, ch = 108, 192
for k in range(0, n, 60):
    S = Image.new("RGB", (cw * 10, ch * 6), "black"); d = ImageDraw.Draw(S)
    for j in range(min(60, n - k)):
        x, y = (j % 10) * cw, (j // 10) * ch
        S.paste(Image.fromarray(F[k + j]).resize((cw, ch)), (x, y))
        d.rectangle([x, y, x + 34, y + 12], fill="black"); d.text((x + 2, y + 1), str(k + j), fill="yellow")
    S.save(os.path.join(out, f"sheet_{k:04d}.jpg"), quality=85)
open(os.path.join(out, "report.md"), "w", encoding="utf-8").write("\n".join(R) + "\n")
print("\n".join(R))
