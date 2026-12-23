#!/bin/bash
# Record voice clips for any new or changed words in game/words.txt.
# The first run on a new machine downloads the Piper voice engine (about 320 MB). Needs ffmpeg.
set -e
cd "$(dirname "$0")"
[ -x venv/bin/python ] || python3 -m venv venv
venv/bin/python -c "import piper_tts" 2>/dev/null || venv/bin/pip install -q piper-tts==1.9.2
if [ ! -f voice/en_US-ljspeech-high.onnx ] || [ ! -f voice/en_US-ljspeech-high.onnx.json ]; then
  mkdir -p voice
  venv/bin/python -m piper_tts.download_voices --download-dir voice en_US-ljspeech-high
fi
exec venv/bin/python record_words.py
