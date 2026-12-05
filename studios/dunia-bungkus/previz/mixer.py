"""Procedural audio for the paper-diorama studio: voice + music-box bed + ambience + paper foley.

Everything except the voice is synthesised here (numpy), so there is no licence to check and no
asset to download. The result is mastered to -14 LUFS / -1.5 dBTP, 48 kHz, AAC.

usage: python previz/mixer.py <timeline.json> <voice_beats_dir> <out.m4a>
"""
import json
import os
import re
import subprocess
import sys
import wave
import zlib

import numpy as np

SR = 48000
if hasattr(sys.stdout, 'reconfigure'):
    sys.stdout.reconfigure(encoding='utf-8', errors='replace')


def decode(path):
    r = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-'], capture_output=True)
    if r.returncode:
        raise SystemExit(f'[MIX_DECODE] {path}: {r.stderr.decode(errors="replace")[:200]} FIX: re-run `node studio.mjs voice --force`')
    return np.frombuffer(r.stdout, np.float32).copy()


def rms_db(x):
    return 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-9)


def onepole(x, a):
    """y[n] = a*y[n-1] + (1-a)*x[n] (vectorised via lfilter-like loop on blocks)."""
    from numpy.lib.stride_tricks import sliding_window_view  # noqa: F401
    y = np.empty_like(x)
    acc = 0.0
    for i in range(len(x)):
        acc = a * acc + (1 - a) * x[i]
        y[i] = acc
    return y


def smooth_env(x, ms):
    n = max(1, int(SR * ms / 1000))
    k = np.ones(n, np.float32) / n
    return np.convolve(np.abs(x), k, mode='same')


# ------------------------------------------------------------------ synth
def box_note(freq, dur=1.6, vel=1.0):
    t = np.arange(int(SR * dur)) / SR
    s = (np.sin(2 * np.pi * freq * t) * 1.0 + np.sin(2 * np.pi * freq * 2.0 * t) * 0.35 * np.exp(-t * 9)
         + np.sin(2 * np.pi * freq * 3.01 * t) * 0.18 * np.exp(-t * 14) + np.sin(2 * np.pi * freq * 5.4 * t) * 0.08 * np.exp(-t * 25))
    env = np.exp(-t * 3.2) * np.minimum(1, t / 0.004)
    return (s * env * vel).astype(np.float32)


def noise(n, seed):
    return np.random.default_rng(seed).standard_normal(n).astype(np.float32)


def sfx(kind, seed=1):
    rng = np.random.default_rng(seed)
    if kind in ('paper', 'rustle'):
        n = int(SR * (0.35 if kind == 'paper' else 0.6))
        x = noise(n, seed)
        x = x - onepole(x, 0.85)  # high-passed hiss
        env = np.abs(np.sin(np.linspace(0, np.pi * (3 if kind == 'rustle' else 1), n))) ** 1.5 * np.exp(-np.linspace(0, 3, n))
        return (x * env * 0.5).astype(np.float32)
    if kind == 'tick':
        t = np.arange(int(SR * 0.08)) / SR
        return (np.sin(2 * np.pi * 2400 * t) * np.exp(-t * 90) * 0.8 + noise(len(t), seed) * np.exp(-t * 200) * 0.25).astype(np.float32)
    if kind == 'knock':
        t = np.arange(int(SR * 0.25)) / SR
        one = np.sin(2 * np.pi * 150 * t) * np.exp(-t * 28) + 0.4 * np.sin(2 * np.pi * 310 * t) * np.exp(-t * 40)
        out = np.zeros(int(SR * 0.45), np.float32)
        out[:len(t)] += one
        out[int(SR * 0.18):int(SR * 0.18) + len(t)] += one * 0.8
        return out
    if kind == 'step':
        t = np.arange(int(SR * 0.14)) / SR
        return (np.sin(2 * np.pi * 95 * t) * np.exp(-t * 35) * 0.9 + onepole(noise(len(t), seed), 0.9) * np.exp(-t * 40) * 0.8).astype(np.float32)
    if kind == 'pop':
        t = np.arange(int(SR * 0.12)) / SR
        f = 500 - 2600 * t
        return (np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 30)).astype(np.float32)
    if kind == 'clink':
        t = np.arange(int(SR * 0.9)) / SR
        return (sum(np.sin(2 * np.pi * f * t) * a * np.exp(-t * d) for f, a, d in ((3150, 1, 7), (4730, 0.6, 9), (6480, 0.3, 14)))).astype(np.float32) * 0.45
    if kind == 'chime':
        t = np.arange(int(SR * 2.6)) / SR
        return (sum(np.sin(2 * np.pi * f * t) * a * np.exp(-t * d) for f, a, d in ((523, 1, 1.4), (1046, 0.5, 2.0), (1568, 0.25, 2.8), (2093, 0.12, 4.0)))).astype(np.float32) * 0.55
    if kind == 'whoosh':   # a paper-air sweep: filtered noise whose band rises and falls
        n = int(SR * 0.55)
        x = noise(n, seed)
        lo = onepole(x, 0.97)
        sweep = np.sin(np.linspace(0, np.pi, n)) ** 1.6
        band = (x - onepole(x, 0.80)) * 0.7 + lo * 0.5
        return (band * sweep * 0.55).astype(np.float32)
    raise SystemExit(f'[MIX_SFX] unknown sfx "{kind}"')


MOOD = {  # bpm, scale degrees (semitones from root), melody density, gain
    'calm': (66, [0, 2, 4, 7, 9], 0.55, 1.0), 'hopeful': (80, [0, 2, 4, 7, 9], 0.7, 1.0), 'happy': (96, [0, 2, 4, 7, 9], 0.8, 1.05),
    'proud': (84, [0, 2, 4, 7, 9], 0.65, 1.0), 'excited': (104, [0, 2, 4, 7, 9], 0.85, 1.05), 'curious': (88, [0, 2, 3, 7, 9], 0.6, 0.95),
    'worried': (72, [0, 3, 5, 7, 10], 0.5, 0.9), 'sad': (58, [0, 3, 5, 7, 10], 0.4, 0.9), 'lonely': (56, [0, 3, 5, 8, 10], 0.38, 0.9), 'tired': (60, [0, 2, 4, 7, 9], 0.4, 0.85),
}


def music_bed(n, mood, seed, bpm_mul=1.0):
    bpm, scale, dens, g = MOOD.get(mood, MOOD['calm'])
    bpm = bpm * bpm_mul  # the story's tempo (library/tempo.json) speeds up or slows down the music-box
    rng = np.random.default_rng(seed)
    root = 60 + int(rng.integers(0, 6))
    out = np.zeros(n + SR * 3, np.float32)
    beat = 60.0 / bpm / 2  # eighth notes
    idx = int(rng.integers(0, len(scale)))
    oct_ = 1
    t, k = 0.3, 0
    while t < n / SR:
        if k % 8 == 0:  # bass on the bar
            note = root - 12 + scale[[0, 2, 3, 1][(k // 8) % 4] % len(scale)]
            nt = box_note(440 * 2 ** ((note - 69) / 12), 2.2, 0.55)
            a = int(t * SR)
            out[a:a + len(nt)] += nt
        if rng.random() < dens:
            idx = int(np.clip(idx + rng.choice([-2, -1, -1, 0, 1, 1, 2]), 0, len(scale) - 1))
            note = root + 12 * oct_ + scale[idx]
            nt = box_note(440 * 2 ** ((note - 69) / 12), 1.8, 0.45 + 0.25 * rng.random())
            a = int(t * SR)
            out[a:a + len(nt)] += nt
        t += beat
        k += 1
    return out[:n] * 0.22 * g


def ambience(n, kind, seed):
    x = noise(n, seed)
    low = onepole(x, 0.97) * 3.0
    if kind == 'night':
        t = np.arange(n) / SR
        cr = np.sin(2 * np.pi * 4300 * t) * (np.sin(2 * np.pi * 2.2 * t) > 0.4) * (np.sin(2 * np.pi * 31 * t) > 0)
        return (low * 0.012 + cr * 0.006).astype(np.float32)
    if kind == 'outdoor':
        return (low * 0.02 + onepole(x, 0.8) * 0.004).astype(np.float32)
    return (low * 0.012).astype(np.float32)  # room


def loudnorm(in_wav, out_m4a, target=-14.0, tp=-1.5):
    f = f'loudnorm=I={target}:TP={tp}:LRA=9:print_format=json'
    r = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', in_wav, '-af', f, '-f', 'null', '-'], capture_output=True, text=True)
    m = re.search(r'\{[^{}]*"input_i"[^{}]*\}', r.stderr, re.S)
    if not m:
        raise SystemExit('[MIX_LOUDNORM] could not measure loudness. FIX: check ffmpeg has the loudnorm filter')
    st = json.loads(m.group(0))
    f2 = (f'loudnorm=I={target}:TP={tp}:LRA=9:measured_I={st["input_i"]}:measured_TP={st["input_tp"]}:measured_LRA={st["input_lra"]}'
          f':measured_thresh={st["input_thresh"]}:offset={st["target_offset"]}:linear=true')
    p = subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', in_wav, '-af', f2 + ',aresample=48000', '-ac', '2', '-c:a', 'aac', '-b:a', '192k', out_m4a])
    if p.returncode:
        raise SystemExit('[MIX_ENCODE] ffmpeg could not write the m4a')
    chk = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', out_m4a, '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True)
    mm = re.findall(r'I:\s+(-?[\d.]+) LUFS', chk.stderr)
    return float(mm[-1]) if mm else None


def main():
    tl_path, beats_dir, out = sys.argv[1:4]
    tl = json.load(open(tl_path, encoding='utf8'))
    n = int((tl['total_frames'] / tl['fps']) * SR) + SR // 4
    seed = zlib.crc32(tl['arc'].encode()) & 0xffff
    audio = tl.get('audio', {})
    voice = np.zeros(n, np.float32)
    for b in tl['beats']:
        p = os.path.join(beats_dir, f'{b["index"]:02d}.mp3')
        x = decode(p)
        # even out loudness between characters: gentle gain to a common RMS
        gain = 10 ** ((-21 - rms_db(x[np.abs(x) > 0.01] if np.any(np.abs(x) > 0.01) else x)) / 20)
        x = x * min(gain, 4.0)
        a = int(b['start'] * SR)
        voice[a:a + len(x)] += x[:max(0, n - a)]
    env = onepole(smooth_env(voice, 120), 0.9995)
    duck = 1 - 0.6 * np.clip(env / 0.05, 0, 1)
    music = music_bed(n, audio.get('mood', 'calm') if audio.get('music', 'box') != 'none' else 'calm', seed, float(audio.get('bpm_mul', 1.0))) * duck
    if audio.get('music', 'box') == 'none':
        music *= 0
    amb = ambience(n, audio.get('ambience', 'room'), seed + 1)
    fx = np.zeros(n, np.float32)
    cues = list(tl.get('sfx', []))
    for s in tl['shots']:
        if s.get('transition') == 'paper_wipe':
            cues.append({'kind': 'paper', 't': s['a'] / tl['fps'], 'gain': 0.8})
    for i, c in enumerate(cues):
        x = sfx(c['kind'], seed + i) * c.get('gain', 1.0) * 0.5
        a = int(c['t'] * SR)
        if a < n:
            fx[a:a + len(x)] += x[:n - a]
    mix = voice * 1.0 + music + amb + fx
    mix = np.tanh(mix * 0.9) / 0.9
    tmp = out + '.tmp.wav'
    with wave.open(tmp, 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((np.clip(mix, -1, 1) * 32767).astype('<i2').tobytes())
    lufs = loudnorm(tmp, out)
    os.remove(tmp)
    print(f'mixed {n / SR:.1f} s, {len(tl["beats"])} voice beats, {len(cues)} sfx, mood {audio.get("mood", "calm")}; master {lufs} LUFS -> {out}')


if __name__ == '__main__':
    main()
