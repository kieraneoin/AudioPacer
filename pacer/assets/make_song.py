# Makes assets/song.wav: an original running loop at 160 BPM, 8 bars, from simple synthesis (no samples).
# Written with AI (Claude) for the AudioPacer project. Run: python3 make_song.py
import numpy as np
from scipy.io import wavfile
sr = 44100; bpm = 160; beat = 60 / bpm; bars = 8; steps = bars * 16  # 16th notes
sixteenth = beat / 4
n = int(round(bars * 4 * beat * sr))
out = np.zeros(n)
rng = np.random.default_rng(1)
def place(sig, t, gain=1.0):
    i = int(round(t * sr)); j = min(n, i + len(sig)); out[i:j] += gain * sig[:j - i]
def env(length, a, d):
    t = np.arange(int(length * sr)) / sr
    return np.minimum(t / a, 1) * np.exp(-t / d)
def kick():
    L = 0.35; t = np.arange(int(L * sr)) / sr
    f = 45 + 110 * np.exp(-t / 0.03); ph = 2 * np.pi * np.cumsum(f) / sr
    return np.sin(ph) * env(L, 0.002, 0.12)
def snare():
    L = 0.2; t = np.arange(int(L * sr)) / sr
    return (0.6 * rng.standard_normal(len(t)) * np.exp(-t / 0.05) + 0.4 * np.sin(2 * np.pi * 190 * t) * np.exp(-t / 0.04))
def hat():
    L = 0.05; x = rng.standard_normal(int(L * sr)); x = np.diff(np.concatenate([[0], x]))
    return x * env(L, 0.001, 0.012)
def tone(freq, L, a=0.005, d=0.25, kind='saw'):
    t = np.arange(int(L * sr)) / sr
    if kind == 'saw':
        s = sum(np.sin(2 * np.pi * freq * k * t) / k for k in range(1, 8))
    else:
        s = np.sin(2 * np.pi * freq * t) + 0.3 * np.sin(2 * np.pi * 2 * freq * t)
    return s * env(L, a, d)
# chord roots per bar (A minor - F - C - G), bass notes
roots = [55.0, 43.65, 65.41, 49.0] * 2
chords = [[220, 261.63, 329.63], [174.61, 220, 261.63], [261.63, 329.63, 392], [196, 246.94, 293.66]] * 2
for b in range(bars):
    t0 = b * 4 * beat
    for q in range(4):
        place(kick(), t0 + q * beat, 0.9)                         # kick on every step
        if q in (1, 3): place(snare(), t0 + q * beat, 0.35)       # backbeat
    for s in range(16):
        if s % 2 == 1: place(hat(), t0 + s * sixteenth, 0.25)     # off-beat hats
    for s in (0, 3, 6, 8, 11, 14):                                # driving bassline
        place(tone(roots[b], sixteenth * 2, d=0.12, kind='sine'), t0 + s * sixteenth, 0.45)
    for s in (2, 6, 10, 14):                                      # off-beat chord stabs
        for f in chords[b]:
            place(tone(f, sixteenth * 1.5, d=0.06), t0 + s * sixteenth, 0.05)
    if b % 2 == 1:                                                # small melody every other bar
        mel = [440, 523.25, 587.33, 659.25]
        for k, s in enumerate((0, 4, 8, 12)):
            place(tone(mel[(k + b) % 4], beat * 0.9, d=0.2, kind='sine'), t0 + s * sixteenth, 0.08)
out = out / np.max(np.abs(out)) * 0.9
wavfile.write('song.wav', sr, (out * 32767).astype(np.int16))
print(n / sr, 'seconds')
