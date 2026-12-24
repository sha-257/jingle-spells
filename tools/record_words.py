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

# This voice is an American speaker, but it was trained on British-style phoneme symbols. It never
# learned the American ones (they come out as noise), so take the American pronunciation and
# write it with the symbols it knows. The speaker's own accent does the rest.
VOWEL = "[ˈˌ]?[aeiouæɑɒɔəɚɛɜɪʊʌɐ]"
RULES = [("ᵻ", "ɪ"), ("[ɾʔ]", "t"), ("n̩", "ən"), ("ʲ", ""), ("ɚɹ?(?=" + VOWEL + ")", "əɹ"), ("ɚ", "ə"), ("æ", "a"), ("oʊ", "əʊ"), ("ɔ(?![ːɪ])", "ɒ"),
         ("ɑː(?!ɹ)", "ɒ"), ("(ɑː|ɔː|ɜː)ɹ(?!" + VOWEL + ")", r"\1"),
         ("ɛɹ(?!" + VOWEL + ")", "eə"), ("ɪɹ(?!" + VOWEL + ")", "iə"), ("ʊɹ(?!" + VOWEL + ")", "ʊə")]
UNKNOWN = set("æɚoɾᵻʲʔ̩")

def phonemes(voice, text):
    ipa = "".join("".join(s) for s in voice.phonemize(text)).strip()
    for a, b in RULES:
        ipa = re.sub(a, b, ipa)
    bad = UNKNOWN & set(ipa)
    if bad:
        raise SystemExit(f"{text}: the voice can't say {bad} in {ipa}")
    return ipa

CARRIER = "[[ ðə wˈɜːd ɪz, "  # "The word is ..." A bare word often loses its first consonant.

def jobs(voice):
    for n in ("three", "two", "one"):
        yield "_" + n, f"[[ {phonemes(voice, n).replace("ˌ", "ˈ")} ]]."
    section = False
    for line in (ROOT / "words.txt").read_text(encoding="utf-8").splitlines():
        line = line.strip()
        if line.startswith("["):
            section = True
        elif section and line and not line.startswith("#"):
            f = [x.strip() for x in line.split("|")]
            yield slug(f[0]), CARRIER + phonemes(voice, f"[[ {f[4]} ]]" if len(f) > 4 and f[4] else f[0]) + " ]]."

def main():
    voice = PiperVoice.load(Path(__file__).parent / "voice/en_US-ljspeech-high.onnx")
    voice.config.espeak_voice = "en-us"
    done = json.loads(INDEX.read_text()) if INDEX.exists() else {}
    todo = [(k, t) for k, t in jobs(voice) if done.get(k) != t or not (AUDIO / f"{k}.mp3").exists()]
    print(len(todo), "clips to record", flush=True)
    wanted = {k for k, _ in jobs(voice)}
    for f in AUDIO.glob("*.mp3"):  # words that were taken off the list
        if f.stem not in wanted:
            f.unlink()
    done = {k: t for k, t in done.items() if k in wanted}
    INDEX.write_text(json.dumps(done, ensure_ascii=False, indent=0))
    if not todo:
        return
    cfg = SynthesisConfig(length_scale=1.15)

    def record(job):
        key, text = job
        buf = io.BytesIO()
        with wave.open(buf, "wb") as w:
            voice.synthesize_wav(text, w, syn_config=cfg)
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", "-", "-af", "adelay=250:all=1,apad=pad_dur=0.15",
                        "-b:a", "96k", str(AUDIO / f"{key}.mp3")], input=buf.getvalue(), check=True)
        return job

    with ThreadPoolExecutor(3) as pool:
        for i, (key, text) in enumerate(pool.map(record, todo), 1):
            done[key] = text
            if i % 25 == 0 or i == len(todo):
                INDEX.write_text(json.dumps(done, ensure_ascii=False, indent=0))
                print(i, "/", len(todo), flush=True)

main()
