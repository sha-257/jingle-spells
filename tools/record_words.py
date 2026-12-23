"""Record a spoken clip for every word in game/words.txt that lacks one (or whose
pronunciation changed), using the Piper neural voice. Clips go in game/audio/."""
import io, json, re, subprocess, wave
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from piper_tts import PiperVoice, SynthesisConfig

ROOT = Path(__file__).resolve().parent.parent / "game"
AUDIO = ROOT / "audio"
INDEX = AUDIO / "index.json"

def slug(word):  # must match slug() in game/shared.js
    return re.sub(r"[^a-z0-9]+", "-", word.lower()).strip("-")

def jobs():
    for n in ("three", "two", "one"):
        yield "_" + n, n.capitalize() + "."
    section = False
    for line in (ROOT / "words.txt").read_text(encoding="utf-8").splitlines():
        line = line.strip()
        if line.startswith("["):
            section = True
        elif section and line and not line.startswith("#"):
            f = [x.strip() for x in line.split("|")]
            yield slug(f[0]), f"[[ {f[4]} ]]." if len(f) > 4 and f[4] else f[0] + "."

def main():
    done = json.loads(INDEX.read_text()) if INDEX.exists() else {}
    todo = [(k, t) for k, t in jobs() if done.get(k) != t or not (AUDIO / f"{k}.mp3").exists()]
    print(len(todo), "clips to record", flush=True)
    if not todo:
        return
    voice = PiperVoice.load(Path(__file__).parent / "voice/en_US-ljspeech-high.onnx")
    cfg = SynthesisConfig(length_scale=1.2)

    def record(job):
        key, text = job
        buf = io.BytesIO()
        with wave.open(buf, "wb") as w:
            voice.synthesize_wav(text, w, syn_config=cfg)
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", "-", "-af", "apad=pad_dur=0.15",
                        "-b:a", "96k", str(AUDIO / f"{key}.mp3")], input=buf.getvalue(), check=True)
        return job

    with ThreadPoolExecutor(3) as pool:
        for i, (key, text) in enumerate(pool.map(record, todo), 1):
            done[key] = text
            if i % 25 == 0 or i == len(todo):
                INDEX.write_text(json.dumps(done, ensure_ascii=False, indent=0))
                print(i, "/", len(todo), flush=True)

main()
