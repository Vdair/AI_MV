import math
import os
import random
import struct
import wave

SAMPLE_RATE = 44100
OUT_DIR = os.path.join(os.path.dirname(os.path.dirname(__file__)), "public", "sfx")


def write_wav(filename: str, samples: list[float]) -> None:
    os.makedirs(OUT_DIR, exist_ok=True)
    path = os.path.join(OUT_DIR, filename)
    max_amp = max((abs(s) for s in samples), default=1.0)
    scale = 0.85 / max_amp if max_amp > 0.85 else 1.0

    with wave.open(path, "w") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(SAMPLE_RATE)
        frames = bytearray()
        for s in samples:
            val = max(-1.0, min(1.0, s * scale))
            frames.extend(struct.pack("<h", int(val * 32767)))
        wf.writeframes(bytes(frames))
    print(f"Generated {path} ({len(samples) / SAMPLE_RATE:.2f}s)")


def gen_paper_slide(duration: float = 0.75) -> list[float]:
    random.seed(42)
    n = int(SAMPLE_RATE * duration)
    samples = []
    prev1 = 0.0
    prev2 = 0.0
    for i in range(n):
        t = i / SAMPLE_RATE
        # Smooth bell-like friction envelope with subtle texture
        env = math.sin(math.pi * (t / duration)) ** 1.4
        texture = 0.65 + 0.35 * math.sin(2 * math.pi * 18 * t) * math.sin(2 * math.pi * 7 * t)
        white = random.uniform(-1.0, 1.0)
        # Simple high-pass / band-pass feel via difference
        hp = white - 0.72 * prev1
        bp = 0.55 * hp + 0.45 * prev2
        prev1 = white
        prev2 = bp
        samples.append(bp * env * texture * 0.48)
    return samples


def gen_rain_ambience(duration: float = 5.2) -> list[float]:
    random.seed(108)
    n = int(SAMPLE_RATE * duration)
    samples = [0.0] * n
    # Soft pink-ish noise bed
    b0 = b1 = b2 = 0.0
    for i in range(n):
        t = i / SAMPLE_RATE
        white = random.uniform(-1.0, 1.0)
        b0 = 0.997 * b0 + white * 0.029
        b1 = 0.985 * b1 + white * 0.032
        b2 = 0.950 * b2 + white * 0.048
        pink = (b0 + b1 + b2 + white * 0.05) * 0.25
        fade = 1.0
        if t < 0.35:
            fade = t / 0.35
        elif t > duration - 0.45:
            fade = max(0.0, (duration - t) / 0.45)
        samples[i] = pink * fade * 0.45

    # Sparse delicate raindrop taps
    for _ in range(55):
        start = random.randint(0, n - int(0.08 * SAMPLE_RATE))
        freq = random.uniform(1400, 3800)
        amp = random.uniform(0.04, 0.11)
        drop_len = int(0.06 * SAMPLE_RATE)
        for j in range(drop_len):
            dt = j / SAMPLE_RATE
            samples[start + j] += amp * math.sin(2 * math.pi * freq * dt) * math.exp(-dt * 85)

    return samples


def gen_paper_tear(duration: float = 0.95) -> list[float]:
    random.seed(777)
    n = int(SAMPLE_RATE * duration)
    samples = []
    prev = 0.0
    for i in range(n):
        t = i / SAMPLE_RATE
        # Crisp paper ripping bursts in first 0.32s
        tear_env = math.exp(-t * 9.0) * (0.55 + 0.45 * math.sin(2 * math.pi * 42 * t))
        if t < 0.015:
            tear_env *= t / 0.015
        white = random.uniform(-1.0, 1.0)
        crisp = white - 0.8 * prev
        prev = white
        tear = crisp * tear_env * 0.65

        # Deep low-frequency cinematic thud
        thud_freq = 72 * math.exp(-t * 8.0) + 30
        thud_env = math.exp(-t * 4.8) * (1.0 - math.exp(-t * 180))
        thud = math.sin(2 * math.pi * thud_freq * t) * thud_env * 0.78

        samples.append(tear + thud)
    return samples


def gen_key_drop(duration: float = 1.25) -> list[float]:
    n = int(SAMPLE_RATE * duration)
    samples = [0.0] * n
    bounces = [
        (0.02, 1.0),
        (0.16, 0.48),
        (0.27, 0.22),
    ]
    partials = [
        (2140.0, 0.38, 12.0),
        (3480.0, 0.30, 16.0),
        (4920.0, 0.22, 22.0),
        (6410.0, 0.14, 28.0),
    ]
    for offset_sec, bounce_gain in bounces:
        start = int(offset_sec * SAMPLE_RATE)
        for i in range(start, n):
            dt = (i - start) / SAMPLE_RATE
            attack = min(1.0, dt / 0.002)
            ring = 0.0
            for freq, amp, decay in partials:
                ring += amp * math.sin(2 * math.pi * freq * dt) * math.exp(-dt * decay)
            samples[i] += ring * attack * bounce_gain
    return samples


if __name__ == "__main__":
    write_wav("paper_slide.wav", gen_paper_slide())
    write_wav("rain_ambience.wav", gen_rain_ambience())
    write_wav("paper_tear.wav", gen_paper_tear())
    write_wav("key_drop.wav", gen_key_drop())
