#!/usr/bin/env python3
"""Cuts the recorded tracks into clips: finds the real silence around each line, evens out the loudness, fades the ends."""
import array, json, math, os, subprocess, sys
here = os.path.dirname(os.path.abspath(__file__)); out = os.path.dirname(here); R = 44100; F = 441
cuts = json.load(open(here + "/cuts.json")); manifest = {}
print("id            from    to     len   gap-before/after dB  peak  notes")
for track, lines in cuts.items():
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", f"{here}/{track}.mp3", "-ac", "1", "-ar", str(R), "-f", "f32le", "-"], capture_output=True, check=True).stdout
    x = array.array("f", raw); n = len(x) // F
    env = [10 * math.log10(sum(v * v for v in x[i * F:(i + 1) * F]) / F + 1e-10) for i in range(n)]
    top = sorted(env)[int(n * .95)]; quiet = top - 38
    ids = list(lines)
    for k, name in enumerate(ids):
        a, b = lines[ids[k]]; b = min(b, n / 100)
        # The quietest moment of each gap divides two lines; speech is what rises above the silence in between.
        lo = 0 if k == 0 else max(0, int(lines[ids[k - 1]][1] * 100) - 5); hi = n if k == len(ids) - 1 else int(lines[ids[k + 1]][0] * 100) + 5
        left = min(range(lo, max(lo + 1, int(a * 100) + 6)), key=lambda i: (round(env[i]), -i)) if k else 0
        right = min(range(min(int(b * 100) - 6, n - 1), min(hi, n)), key=lambda i: (round(env[i]), i)) if k < len(ids) - 1 else n - 1
        loud = [i for i in range(left, right + 1) if env[i] > quiet]
        i0, i1 = max(left, loud[0] - 3), min(right, loud[-1] + 6)
        s = list(x[i0 * F:(i1 + 1) * F]); speech = [env[i] for i in range(i0, i1 + 1) if env[i] > top - 25]
        level = 10 * math.log10(sum(10 ** (e / 10) for e in speech) / len(speech))
        gain = 10 ** (((-28 if name.startswith("sleep_") else -20) - level) / 20); peak = max(abs(v) for v in s); gain = min(gain, .89 / peak)
        fade = int(R * .012)
        for i in range(fade):
            g = .5 - .5 * math.cos(math.pi * i / fade); s[i] *= g; s[-1 - i] *= g
        notes = []
        if env[left] > quiet and k: notes.append("no silence before")
        if env[right] > quiet and k < len(ids) - 1: notes.append("no silence after")
        if abs(i0 / 100 - a) > .25 or abs(i1 / 100 - b) > .35: notes.append("far from the given range")
        length = len(s) / R
        if not .25 < length < 2.6: notes.append("odd length")
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(R), "-ac", "1", "-i", "-", "-b:a", "128k", f"{out}/{name}.mp3"], input=array.array("f", [v * gain for v in s]).tobytes(), check=True)
        manifest[name] = name + ".mp3"
        print(f"{name:12s} {i0/100:6.2f} {i1/100:6.2f} {length:6.2f}   {env[left]-top:6.0f} {env[right]-top:6.0f}        {peak*gain:.2f}  {'; '.join(notes)}")
json.dump(manifest, open(out + "/manifest.json", "w"), indent=1); print(len(manifest), "clips")
