#!/usr/bin/env bash
# Installs everything the pipeline needs. Safe to run repeatedly.
set -e
cd "$(dirname "$0")"
pip install -q kokoro-onnx soundfile 2>/dev/null || pip install -q --break-system-packages kokoro-onnx soundfile
mkdir -p voice/models
[ -f voice/models/kokoro-v1.0.onnx ] || curl -sSLf -o voice/models/kokoro-v1.0.onnx https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/kokoro-v1.0.onnx
[ -f voice/models/voices-v1.0.bin ] || curl -sSLf -o voice/models/voices-v1.0.bin https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/voices-v1.0.bin
# Chatterbox (expressive voices) in its own Python 3.11 venv
command -v uv >/dev/null || pip install -q uv 2>/dev/null || pip install -q --break-system-packages uv
if [ ! -x voice/.cb-venv/bin/python ]; then
  uv venv -q --python 3.11 voice/.cb-venv
  VIRTUAL_ENV=$PWD/voice/.cb-venv uv pip install -q chatterbox-tts faster-whisper "setuptools<81"
fi
(cd video && npm ci --silent)
echo "setup done"
