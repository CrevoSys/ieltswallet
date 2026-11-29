"""Add per-sentence `cues` (start seconds) to a listening test JSON by aligning its transcripts to the audio.

Setup (once, outside the repo):  python3 -m venv /tmp/fw && /tmp/fw/bin/pip install faster-whisper
Run:  /tmp/fw/bin/python scripts/align-transcript.py data/listening/cambridge-21/test-1.json AUDIO_DIR
AUDIO_DIR holds part-1.mp3 … part-4.mp3. Parts without a transcript or audio file are skipped.
Sentences come from src/lib/ielts/transcript.ts (via npx tsx) so cue i always matches sentence i in the app.
"""

import difflib
import json
import os
import re
import subprocess
import sys

from faster_whisper import WhisperModel

LEAD_IN = 0.15  # start a touch early so clicking a sentence doesn't clip its first word


def sentences(transcript: str) -> list:
    code = "import {readFileSync} from 'fs'; import {splitTranscript} from './src/lib/ielts/transcript.ts'; process.stdout.write(JSON.stringify(splitTranscript(readFileSync(0,'utf8'))))"
    out = subprocess.run(["npx", "tsx", "-e", code], input=transcript, capture_output=True, text=True, check=True)
    return json.loads(out.stdout)


def norm(w: str) -> str:
    return re.sub(r"[^a-z0-9]", "", w.lower())


def align(sents: list, words: list) -> list:
    """words: [(text, start)]. Returns (one start time per sentence, non-decreasing; matched count; total)."""
    toks, owner = [], []
    for i, s in enumerate(sents):
        for w in s["text"].split():
            if norm(w):
                toks.append(norm(w))
                owner.append(i)
    wtoks = [norm(w) for w, _ in words]
    first = {}
    for a, b, size in difflib.SequenceMatcher(None, toks, wtoks, autojunk=False).get_matching_blocks():
        for k in range(size):
            first.setdefault(owner[a + k], words[b + k][1])
    cues, last = [], 0.0
    for i, s in enumerate(sents):
        if "speaker" not in s:  # heading: shown from the start
            t = last
        else:
            t = first.get(i)
            if t is None:  # nothing matched: borrow the next matched sentence's time
                t = next((first[j] for j in range(i + 1, len(sents)) if j in first), last)
            t = max(t - LEAD_IN, 0)
        last = max(t, last)
        cues.append(round(last, 2))
    return cues, len(first), len(sents)


def main(path: str, audio_dir: str):
    data = json.load(open(path))
    model = WhisperModel("small.en", compute_type="int8")
    for part in data["parts"]:
        mp3 = os.path.join(audio_dir, f"part-{part['part']}.mp3")
        if not part.get("transcript") or not os.path.exists(mp3):
            print(f"part {part['part']}: skipped")
            continue
        segs, _ = model.transcribe(mp3, word_timestamps=True, language="en")
        words = [(w.word, w.start) for seg in segs for w in seg.words]
        sents = sentences(part["transcript"])
        cues, matched, total = align(sents, words)
        part["cues"] = cues
        print(f"part {part['part']}: {matched}/{total} sentences matched, {len(words)} words heard")
    with open(path, "w") as f:
        json.dump(data, f, indent=2, ensure_ascii=False)
        f.write("\n")


if __name__ == "__main__":
    main(*sys.argv[1:3])
