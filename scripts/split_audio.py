"""
DuoSlangO audio splitter
-----------------------
Expected input files in scripts/input_audio/

Phrase blocks:
- phrases_male_block1.mp3 ... phrases_male_block6.mp3
- phrases_female_block1.mp3 ... phrases_female_block6.mp3
- phrases_user_block1.mp3 ... phrases_user_block6.mp3  (optional)

Vocabulary blocks:
- vocab_male_block1.mp3 ... vocab_male_block4.mp3
- vocab_female_block1.mp3 ... vocab_female_block4.mp3

The script detects silence and exports:
- ../audio/phrases/<voice>/001.mp3 ...
- ../audio/vocab/<voice>/001.mp3 ...

Adjust silence values if your ElevenLabs pauses are shorter / longer.
"""
from pathlib import Path
from pydub import AudioSegment
from pydub.silence import split_on_silence

BASE = Path(__file__).resolve().parent
INPUT = BASE / "input_audio"
APP_ROOT = BASE.parent

PHRASE_OUT = APP_ROOT / "audio" / "phrases"
VOCAB_OUT = APP_ROOT / "audio" / "vocab"

MIN_SILENCE_LEN = 650   # ms
SILENCE_THRESH = -42    # dBFS
KEEP_SILENCE = 120      # ms

def ensure_dirs():
    for folder in [
        PHRASE_OUT / "male", PHRASE_OUT / "female", PHRASE_OUT / "user",
        VOCAB_OUT / "male", VOCAB_OUT / "female"
    ]:
        folder.mkdir(parents=True, exist_ok=True)

def chunk_file(file_path: Path):
    audio = AudioSegment.from_file(file_path)
    chunks = split_on_silence(
        audio,
        min_silence_len=MIN_SILENCE_LEN,
        silence_thresh=SILENCE_THRESH,
        keep_silence=KEEP_SILENCE,
    )
    return chunks

def export_series(pattern: str, out_dir: Path, expected_count: int | None = None):
    files = sorted(INPUT.glob(pattern))
    if not files:
        print(f"[skip] no files for {pattern}")
        return 0

    all_chunks = []
    for file in files:
        chunks = chunk_file(file)
        print(f"[info] {file.name}: {len(chunks)} chunk(s)")
        all_chunks.extend(chunks)

    for old in out_dir.glob("*.mp3"):
        old.unlink()

    for idx, chunk in enumerate(all_chunks, start=1):
        filename = out_dir / f"{idx:03}.mp3"
        chunk.export(filename, format="mp3", bitrate="192k")

    print(f"[done] exported {len(all_chunks)} file(s) to {out_dir}")
    if expected_count and len(all_chunks) != expected_count:
        print(f"[warn] expected about {expected_count}, got {len(all_chunks)}")
    return len(all_chunks)

def main():
    ensure_dirs()
    export_series("phrases_male_block*.mp3", PHRASE_OUT / "male", expected_count=69)
    export_series("phrases_female_block*.mp3", PHRASE_OUT / "female", expected_count=69)
    export_series("phrases_user_block*.mp3", PHRASE_OUT / "user", expected_count=69)
    export_series("vocab_male_block*.mp3", VOCAB_OUT / "male", expected_count=80)
    export_series("vocab_female_block*.mp3", VOCAB_OUT / "female", expected_count=80)
    print("All done.")

if __name__ == "__main__":
    main()
