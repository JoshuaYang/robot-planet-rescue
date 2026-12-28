"""Build the 28 B-voice clips from voicestudio-3ee15959.wav. Requires numpy and ffmpeg."""
import sys
import subprocess
import wave
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parents[1]
RATE = 24000
# Spoken intervals in seconds, in docs/xiaobu-voice-lines.txt order.
CUTS = {
    "base-load": [(0.09, 3.73)],
    "base-resume": [(3.88, 6.59)],
    "base-ready": [(6.765, 7.84), (8.50, 10.32)],
    "count-5": [(10.55, 10.747)],
    "count-4": [(10.748, 11.018)],
    "count-3": [(11.019, 11.32)],
    "count-2": [(11.33, 11.635)],
    "count-1": [(11.65, 11.98)],
    "liftoff": [(12.19, 12.81)],
    "victory": [(13.37, 16.18), (16.40, 18.25), (18.47, 19.55)],
    "victory-short": [(19.62, 20.41), (20.62, 22.11), (22.32, 23.20)],
    "map-start": [(23.21, 27.49), (27.93, 28.66)],
    "map-ready": [(28.93, 32.29)],
    "level-1-basic": [(32.49, 37.46)],
    "level-1-advanced": [(37.72, 39.17), (39.44, 41.45)],
    "level-2-basic": [(41.73, 43.39), (43.61, 44.61), (44.79, 46.46)],
    "level-2-advanced": [(46.68, 47.87), (48.06, 49.84), (49.98, 51.2)],
    "level-3-basic": [(51.48, 53.17), (53.41, 55.64)],
    "level-3-advanced": [(55.86, 57.06), (57.46, 59.99)],
    "level-4-basic": [(60.17, 61.59), (61.82, 64.42)],
    "level-4-advanced": [(64.76, 67.26), (67.51, 69.47)],
    "level-5-basic": [(69.69, 71.53), (71.74, 74.38)],
    "level-5-advanced": [(74.64, 76.56), (76.88, 79.31)],
    "reward-1": [(79.57, 81.16), (81.66, 83.66)],
    "reward-2": [(83.81, 85.21), (85.51, 86.52), (86.75, 88.18)],
    "reward-3": [(88.45, 89.82), (90.04, 92.22)],
    "reward-4": [(92.58, 93.99), (94.30, 96.71)],
    "reward-5": [(96.87, 98.30), (98.53, 100.807625)],
}


def process(samples, filters):
    raw = subprocess.check_output(
        ["ffmpeg", "-v", "error", "-f", "f32le", "-ar", str(RATE), "-ac", "1",
         "-i", "-", "-af", filters, "-ar", str(RATE), "-f", "f32le", "-"],
        input=samples.astype("<f4").tobytes())
    return np.frombuffer(raw, "<f4").astype(float)


def silence(seconds):
    return np.zeros(round(RATE * seconds))


def render(source, name, intervals):
    pieces = []
    for start, end in intervals:
        part = source[round(start * RATE):round(end * RATE)].copy()
        fade = np.sin(np.linspace(0, np.pi / 2, 240)) ** 2
        part[:240] *= fade
        part[-240:] *= fade[::-1]
        pieces.extend([part, silence(.19)])
    number = name.startswith("count-")
    voice = process(np.concatenate(pieces), "highpass=f=70,atempo=" + (".72" if number else ".93"))
    # Same filtered upper voice, modulation and short reflection as the four opening lines.
    upper = process(voice, "asetrate=28541,aresample=24000,atempo=0.841")
    upper = np.r_[silence(.015), upper, np.zeros(len(voice))][:len(voice)]
    delay = np.r_[silence(.023), voice][:len(voice)]
    phase = 2 * np.pi * 73 * np.arange(len(voice)) / RATE
    mixed = voice * (.86 + .125 * np.sin(phase)) + .155 * upper + .095 * delay
    result = process(mixed, "loudnorm=I=-18:TP=-2:LRA=7:linear=false,aresample=24000")
    return np.r_[silence(.015 if number else .06), result, silence(.04)]


def main():
    with wave.open(sys.argv[1]) as recording:
        if recording.getparams()[:4] != (1, 2, RATE, 2419383):
            raise ValueError("Expected the original mono 24 kHz recording")
        source = np.frombuffer(recording.readframes(recording.getnframes()), "<i2") / 32768
    output = ROOT / "src/audio/classroom"
    output.mkdir(exist_ok=True)
    for name, intervals in CUTS.items():
        data = render(source, name, intervals)
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(RATE),
                        "-ac", "1", "-i", "-", "-codec:a", "libmp3lame", "-q:a", "2",
                        str(output / (name + ".mp3"))], input=data.astype("<f4").tobytes(), check=True)


if __name__ == "__main__":
    main()
