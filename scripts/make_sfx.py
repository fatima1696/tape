"""python3 scripts/make_sfx.py public/sfx
Synthesises every cue the code asks for (3 variants each) plus two looping beds.
ALL OF THESE ARE PLACEHOLDERS. Phenomenon sounds (zap, rip, static, pump, geiger, rip_bed, hum) should be replaced with real
recordings or licensed samples of the same names before publishing, and every one needs a listen check."""
import sys, wave, os
import numpy as np
SR = 22050
out = sys.argv[1] if len(sys.argv) > 1 else 'public/sfx'
os.makedirs(out, exist_ok=True)

def write(name, x):
    x = np.asarray(x, dtype=np.float64); x = x / (np.max(np.abs(x)) + 1e-9) * 0.9
    with wave.open(f'{out}/{name}.wav', 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype('<i2').tobytes())
def tt(d): return np.arange(int(SR * d)) / SR
def env(t, a, d): return np.minimum(t / a, 1) * np.exp(-t / d)
def lp(x, n): return np.convolve(x, np.ones(n) / n, mode='same')
def hp(x, n): return x - lp(x, n)
def noise(rng, d): return rng.standard_normal(int(SR * d))
def sweep(t, f0, f1): return np.sin(2 * np.pi * (f0 * t + (f1 - f0) * t * t / (2 * t[-1])))
def impulses(rng, d, rate, decay):
    x = np.zeros(int(SR * d)); n = rng.poisson(rate * d)
    for p in rng.integers(0, len(x) - 1, n): x[p] += rng.uniform(0.3, 1.0) * rng.choice([-1, 1])
    return x

for v in range(3):
    rng = np.random.default_rng(100 + v); k = 1 + 0.12 * v
    # ---- narrative ----
    t = tt(0.35); write(f'thud_{v}', np.sin(2 * np.pi * 70 * k * t) * env(t, 0.003, 0.09) + lp(noise(rng, 0.35), 40) * env(t, 0.002, 0.05))
    t = tt(0.6); write(f'whoosh_{v}', lp(noise(rng, 0.6), 12 + 4 * v) * np.sin(np.pi * t / 0.6) ** 2)
    t = tt(0.12); write(f'pop_{v}', sweep(t, 700 * k, 260) * env(t, 0.002, 0.03))
    t = tt(0.05); write(f'tick_{v}', np.sin(2 * np.pi * 1500 * k * t) * env(t, 0.001, 0.01))
    t = tt(0.8); write(f'chime_{v}', (np.sin(2 * np.pi * 880 * k * t) + 0.5 * np.sin(2 * np.pi * 1320 * k * t)) * env(t, 0.005, 0.25))
    t = tt(0.95); write(f'riser_{v}', (lp(noise(rng, 0.95), 6) * (t / 0.95) ** 2) * (t < 0.8) + np.sin(2 * np.pi * 60 * t) * np.exp(-(t - 0.8).clip(0) / 0.08) * (t >= 0.8) * 2)
    t = tt(0.3); write(f'sparkle_{v}', sum(np.sin(2 * np.pi * f * k * t) for f in (2200, 3100, 4300)) * env(t, 0.001, 0.07))
    t = tt(0.3); write(f'swish_{v}', lp(noise(rng, 0.3), 5) * np.sin(np.pi * t / 0.3))
    t = tt(0.6); write(f'rwhoosh_{v}', lp(noise(rng, 0.6), 12) * (t / 0.6) ** 2)
    # ---- phenomenon ----
    t = tt(0.14)   # air-discharge snap: hard crack + ring + a short crackle tail
    write(f'zap_{v}', noise(rng, 0.14) * np.exp(-t / 0.002) + 0.8 * np.sin(2 * np.pi * 3200 * k * t) * np.exp(-t / 0.012) + 0.35 * hp(impulses(rng, 0.14, 160, 0), 3) * np.exp(-t / 0.05))
    t = tt(0.06); write(f'rip_{v}', hp(noise(rng, 0.06), 6) * np.exp(-t / 0.008) * (0.7 + 0.3 * rng.random()))   # one fibre tearing
    t = tt(0.035); write(f'static_{v}', np.sin(2 * np.pi * 4500 * k * t) * env(t, 0.0005, 0.004) + 0.4 * noise(rng, 0.035) * np.exp(-t / 0.002))
    t = tt(0.9); a = lp(noise(rng, 0.9), 6); b = lp(noise(rng, 0.9), 30); write(f'pump_{v}', (a * (1 - t / 0.9) + b * (t / 0.9)) * np.sin(np.pi * t / 0.9) ** 0.7)   # air draining, pitch falling
    t = tt(0.05); write(f'geiger_{v}', (noise(rng, 0.05) * np.exp(-t / 0.0008) + 0.8 * np.sin(2 * np.pi * 1100 * k * t) * np.exp(-t / 0.004)) + np.roll(0.35 * np.sin(2 * np.pi * 1100 * k * t) * np.exp(-t / 0.004), int(SR * 0.012)))
t = tt(1.2); write('stinger_0', (np.sin(2 * np.pi * 110 * t) + 0.6 * np.sin(2 * np.pi * 165 * t)) * env(t, 0.01, 0.4))
t = tt(0.5); write('button_0', np.sin(2 * np.pi * 523 * t) * env(t, 0.003, 0.15))
# ---- beds (loop): tape tearing crackle, and an electrical hum (120 Hz x 4 s = whole cycles, so it loops seamlessly)
rng = np.random.default_rng(7); d = 4.0; t = tt(d)
bed = hp(impulses(rng, d, 260, 0), 4) + 0.25 * hp(noise(rng, d), 8); bed = lp(bed, 2)
fade = np.minimum(1, np.minimum(np.arange(len(bed)), len(bed) - np.arange(len(bed))) / (SR * 0.05)); write('rip_bed', bed * fade)
hum = np.sin(2 * np.pi * 120 * t) + 0.5 * np.sin(2 * np.pi * 240 * t) + 0.25 * np.sin(2 * np.pi * 360 * t) + 0.03 * lp(noise(rng, d), 3) * 0
write('hum', hum)
print('sfx written to', out)
