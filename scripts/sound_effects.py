"""Build the mono Howler sprite. Only the Python standard library is needed."""
from pathlib import Path
import json
import math
import random
import struct
import wave

ROOT = Path(__file__).resolve().parents[1]
RATE = 24000
rng = random.Random(37)
sprite = {}
samples = []


def sweep(start, duration, hz, end, gain=1, attack=.008, decay=2, fuzz=0):
    """Short servo, glass or switch transient with a smooth release."""
    offset = round(start * RATE)
    n = round(duration * RATE)
    phase = 0
    for i in range(n):
        u = i/n
        phase += math.tau * (hz + u * (end-hz)) / RATE
        env = min(1, i/(attack * RATE)) * (1-u)**decay
        clip[offset+i] += gain * env * (math.sin(phase) + fuzz*rng.uniform(-1, 1))


def sparkle(count, duration, gain=.32):
    for i in range(count):
        hz = rng.uniform(950, 2900)
        sweep(i*duration/count, .32, hz, hz*.98, gain, .004, 3)


def begin(ms):
    global clip
    clip = [0.] * (ms * 24)


def save(name, peak):
    scale = peak * 32767 / max(map(abs, clip))
    sprite[name] = [len(samples)//24, len(clip)//24]
    samples.extend(round(x*scale) for x in clip)
    samples.extend([0] * (RATE//10))


begin(115)
sweep(0, .09, 940, 610, attack=.003, decay=4, fuzz=.07)
save("tap", .15)
begin(210)
sweep(0, .06, 470, 270, fuzz=.23)
sweep(.045, .14, 850, 660, .76, .003, 3)
save("add", .21)
begin(200)
sweep(0, .17, 640, 175, decay=2.6)
save("remove", .18)
begin(310)
sweep(0, .26, 245, 1020, attack=.045, decay=1.5)
save("run", .19)
begin(156)
sweep(0, .09, 245, 115, fuzz=.2)
sweep(.052, .097, 560, 345, .28, .004, 3, .23)
save("move", .14)
begin(170)
sweep(0, .15, 320, 590, attack=.035, fuzz=.08)
save("turn", .115)
begin(360)
sweep(0, .23, 330, 155, decay=2)
sweep(.12, .22, 260, 185, .48)
save("blocked", .21)
begin(380)
sweep(0, .15, 230, 110, fuzz=.48)
sweep(.015, .33, 1372, 1350, .55)
save("mine", .2)
begin(710)
sweep(0, .52, 1150, 1155)
sparkle(5, .38)
# A quieter glass reflection after the pickup transient.
sweep(.18, .49, 1725, 1705, .19, .02, 2.4)
save("gem", .27)
begin(1200)
sweep(0, .65, 350, 1150, attack=.1)
sweep(.16, .95, 936, 940, .68)
sparkle(10, .76)
save("reward", .3)
begin(430)
sweep(0, .085, 210, 320, fuzz=.34)
sweep(.065, .33, 780, 1050, .8)
save("unlock", .2)
begin(510)
sweep(0, .11, 280, 130, fuzz=.14)
sweep(.03, .39, 390, 710, .9)
sweep(.09, .41, 819, 826, .4)
save("charge", .25)
begin(195)
sweep(0, .17, 640, 645, attack=.012, decay=1.1)
save("tick", .18)
begin(2200)
wind = 0
for i in range(len(clip)):
    u = i / len(clip)
    wind += (.06 + .21*u) * (rng.uniform(-1, 1)-wind)
    clip[i] = wind * min(1, u*2.8) * min(1, (1-u)*3.2)
sweep(0, 2.18, 67, 195, .21, .67, 1.1)
sweep(.12, 1.9, 140, 700, .05, .8)
# Give the spoken liftoff cue space before the engine reaches full thrust.
sweep(.62, 1.54, 120, 272, .16, .53, 1.25)
for i in range(len(clip)):
    clip[i] *= .52 + .48 * min(1, max(0, (i / RATE - .48) / .65))
save("liftoff", .36)
begin(480)
sweep(0, .45, 1273, 1270)
sweep(.012, .28, 1977, 1972, .4)
save("medal", .205)
begin(540)
for i in range(3):
    sweep(.13*i, .15, 540-i*98, 205, 1-i*.16, .01, 2, .16)
save("fault", .17)
begin(2040)
with wave.open(str(ROOT/"design/audio/cheer.wav")) as source:
    assert source.getparams()[:3] == (2, 2, 48000)
    # Mix stereo to mono and downsample the generated nonverbal cheer.
    frames = struct.iter_unpack("<hhhh", source.readframes(source.getnframes()))
    for i, (a,b,c,d) in enumerate(frames):
        if i >= len(clip):
            break
        clip[i] = (a+b+c+d)/131072 * min(1, i/200, (len(clip)-i)/4800)
with wave.open(str(ROOT/"design/audio/applause.wav")) as source:
    assert source.getparams()[:3] == (2, 2, 48000)
    frames = struct.iter_unpack("<hhhh", source.readframes(source.getnframes()))
    for i, frame in enumerate(frames):
        if i >= len(clip):
            break
        envelope = min(1, i/480, max(0, (1.65 - i/RATE)/.8))
        clip[i] += .25 * math.tanh(7 * sum(frame)/131072) * envelope
sparkle(9, 1.1, .095)
save("victory", .35)

target = ROOT/"public/assets/audio"
target.mkdir(exist_ok=True)
with wave.open(str(target/"effects.wav"), "wb") as output:
    output.setparams((1, 2, RATE, 0, "NONE", "not compressed"))
    output.writeframes(struct.pack(f"<{len(samples)}h", *samples))
rows = [f'  "{name}": {json.dumps(timing)}' for name, timing in sprite.items()]
(ROOT/"src/services/effects.json").write_text("{\n" + ",\n".join(rows) + "\n}\n")
