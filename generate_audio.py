"""Generate the audio for every phrase in every language, then describe each language pack.

For each language in languages.json this makes a female (audio/<lang>/f/) and a male
(audio/<lang>/m/) MP3 per phrase using Microsoft's neural voices (edge-tts). Only phrases
that are new, or whose text/voice/rate changed, are generated.

It then writes lang/<lang>/pack.json (a hash for every file in the language), which the
app uses to download or update just that language, and records each language's size in
languages.json. Last it does the same for English (audio/en/, lang/en/pack.json), which every
language shares for Play all.

A language can also have sounds for its guide (lang/<lang>/sounds.json), such as each Mandarin tone on its own:
"sounds" maps a name to the text to say, and each is made as audio/<lang>/<f|m>/sound-<name>.mp3. "joined" makes one
clip from several, with a pause between (Hear all the tones); that needs ffmpeg. "rate" and "voices" can differ
from the phrases': a single syllable is easier to hear said slowly, and some voices say one better than others
(the Mandarin male voice for phrases reads a lone 妈 low and falling, where a first tone is high and level).

Usage:  python generate_audio.py [--lang ja] [--force]
"""
import argparse
import asyncio
import hashlib
import json
import os
import ssl
import subprocess
from pathlib import Path

import edge_tts
import edge_tts.communicate

# edge-tts trusts only certifi's certificates. Behind a proxy that re-signs HTTPS (as in a Claude Code
# cloud session) it must trust the proxy's certificate instead, which SSL_CERT_FILE points to.
if os.environ.get("SSL_CERT_FILE"):
    # (older versions call it _SSL_CTX, newer ones SSL_CTX, imported from edge_tts.network)
    edge_tts.communicate._SSL_CTX = edge_tts.communicate.SSL_CTX = ssl.create_default_context(cafile=os.environ["SSL_CERT_FILE"])

ROOT = Path(__file__).parent
LANGUAGES = ROOT / "languages.json"
SHARED = ROOT / "phrases.json"
AUDIO = ROOT / "audio"
HASHES = AUDIO / "hashes.json"

RATE = "-20%"
VOLUME = "+50%"  # the default output is quiet on a handheld device

# English, for Play all in the List: a pack of its own ("en"), shared by every language, spoken at normal speed
# because you already know it. Its text is the "en" of phrases.json, with any "..." gap left unspoken.
ENGLISH = {"code": "en", "voices": {"f": "en-US-AvaNeural", "m": "en-US-AndrewNeural"}, "rate": "+0%"}


# "Excuse me / Sorry": the slash is read as "or", in the language's own word
OR = {"en": "or", "en-us": "or", "pt-br": "ou", "pt-pt": "ou", "es": "o", "fr": "ou", "de": "oder", "it": "o", "nl": "of"}


def spoken(text: str, code: str = "en") -> str:
    """The placeholder dots in phrases like "I would like..." are not spoken, and a slash between two ways of saying it
    is read as "or"."""
    text = text.replace("...", "").replace("…", "").strip()
    return text.replace(" / ", f", {OR.get(code, 'or')} ") if code in OR else text


def write_json(path: Path, data, **kwargs):
    path.write_text(json.dumps(data, ensure_ascii=False, **kwargs) + "\n", encoding="utf-8", newline="\n")


async def make_audio(code: str, language: dict, texts: dict, shared_ids: list, hashes: dict, force: bool) -> int:
    made = 0
    rate = language.get("rate", RATE)
    for folder, voice in language["voices"].items():
        (AUDIO / code / folder).mkdir(parents=True, exist_ok=True)
        for phrase_id in shared_ids:
            if phrase_id not in texts:
                continue
            entry = texts[phrase_id]
            # a phrase with a gap ("Which train for...?") can give the audio a "spoken" version with an example filled in;
            # the female voice says the woman's form where a phrase has one ("female": its own text, say and spoken)
            form = entry.get("female", {}) if folder == "f" else {}
            text = spoken(form.get("spoken") or form.get("text") or entry.get("spoken", entry["text"]), code)
            digest = hashlib.sha1(f"{voice}|{rate}|{VOLUME}|{text}".encode("utf-8")).hexdigest()
            out = AUDIO / code / folder / f"{phrase_id}.mp3"
            hkey = f"{code}/{folder}/{phrase_id}"
            if force or not out.exists() or hashes.get(hkey) != digest:
                for attempt in range(8):  # the service sometimes answers 503 or nothing under load
                    try:
                        await edge_tts.Communicate(text, voice, rate=rate, volume=VOLUME).save(str(out))
                        break
                    except Exception as err:
                        if attempt == 7:
                            raise
                        print(f"retrying {hkey} ({err.__class__.__name__})")
                        await asyncio.sleep(5 * (attempt + 1))
                hashes[hkey] = digest
                write_json(HASHES, hashes, indent=1)
                made += 1
                print(f"made {hkey}: {text}")
    return made


async def say(text: str, voice: str, rate: str, out: Path, label: str):
    for attempt in range(8):  # the service sometimes answers 503 or nothing under load
        try:
            await edge_tts.Communicate(text, voice, rate=rate, volume=VOLUME).save(str(out))
            return
        except Exception as err:
            if attempt == 7:
                raise
            print(f"retrying {label} ({err.__class__.__name__})")
            await asyncio.sleep(5 * (attempt + 1))


def guide_sounds(code: str) -> dict:
    path = ROOT / "lang" / code / "sounds.json"
    return json.loads(path.read_text(encoding="utf-8")) if path.exists() else {}


async def make_sounds(code: str, language: dict, hashes: dict, force: bool) -> int:
    """The guide's sounds (see the top of this file)."""
    spec = guide_sounds(code)
    if not spec:
        return 0
    made = 0
    rate = spec.get("rate", language.get("rate", RATE))
    for folder, voice in {**language["voices"], **spec.get("voices", {})}.items():
        (AUDIO / code / folder).mkdir(parents=True, exist_ok=True)
        for name, text in spec.get("sounds", {}).items():
            digest = hashlib.sha1(f"{voice}|{rate}|{VOLUME}|{text}".encode("utf-8")).hexdigest()
            out = AUDIO / code / folder / f"sound-{name}.mp3"
            hkey = f"{code}/{folder}/sound-{name}"
            if force or not out.exists() or hashes.get(hkey) != digest:
                await say(text, voice, rate, out, hkey)
                hashes[hkey] = digest
                write_json(HASHES, hashes, indent=1)
                made += 1
                print(f"made {hkey}: {text}")
        for name, parts in spec.get("joined", {}).items():
            srcs = [AUDIO / code / folder / f"sound-{p}.mp3" for p in parts]
            digest = hashlib.sha1("|".join(hashes.get(f"{code}/{folder}/sound-{p}", "") for p in parts).encode()).hexdigest()
            out = AUDIO / code / folder / f"sound-{name}.mp3"
            hkey = f"{code}/{folder}/sound-{name}"
            if force or not out.exists() or hashes.get(hkey) != digest:
                # each clip, then 0.6 s of quiet, all in one mono MP3 like the voices' own
                inputs, chain = [], ""
                for i, src in enumerate(srcs):
                    inputs += ["-i", str(src)]
                    chain += f"[{i}:a]apad=pad_dur=0.6[a{i}];"
                chain += "".join(f"[a{i}]" for i in range(len(srcs))) + f"concat=n={len(srcs)}:v=0:a=1[out]"
                subprocess.run(["ffmpeg", "-v", "error", "-y", *inputs, "-filter_complex", chain, "-map", "[out]",
                                "-ac", "1", "-ar", "24000", "-b:a", "48k", str(out)], check=True)
                hashes[hkey] = digest
                write_json(HASHES, hashes, indent=1)
                made += 1
                print(f"made {hkey}: {' + '.join(parts)}")
    return made


def file_hash(path: Path):
    data = path.read_bytes()
    if path.suffix in (".json", ".html"):
        # git gives Windows CRLF line endings and the server LF ones: hash what the server sends,
        # so a pack built on any computer matches and devices don't download it again for nothing
        data = data.replace(b"\r\n", b"\n")
    return hashlib.sha1(data).hexdigest()[:12], len(data)


def build_pack(code: str, texts: dict, shared_ids: list) -> int:
    """List every file a device needs for this language, each with a short content hash.

    Files written for speakers of another language (lang/<code>/for-<base>/: notes, "sounds like" spellings and a
    guide for, say, Spanish speakers, or a language's own interface text) are listed apart under "forBase", so a
    device downloads them only while that is the language it speaks."""
    paths = [ROOT / "lang" / code / "phrases.json", ROOT / "lang" / code / "guide.html"]
    for folder in ("f", "m"):
        paths += [AUDIO / code / folder / f"{i}.mp3" for i in shared_ids if i in texts]
        spec = guide_sounds(code)
        paths += [AUDIO / code / folder / f"sound-{n}.mp3" for n in [*spec.get("sounds", {}), *spec.get("joined", {})]]
    files, total = {}, 0
    for path in paths:
        if path.exists():
            files[path.relative_to(ROOT).as_posix()], size = file_hash(path)
            total += size
    for_base = {}
    for folder in sorted((ROOT / "lang" / code).glob("for-*")):
        group = for_base.setdefault(folder.name[4:], {})
        for path in sorted(folder.iterdir()):
            group[path.relative_to(ROOT).as_posix()] = file_hash(path)[0]
    (ROOT / "lang" / code).mkdir(parents=True, exist_ok=True)
    write_json(ROOT / "lang" / code / "pack.json", {"bytes": total, "files": files, **({"forBase": for_base} if for_base else {})}, indent=1)
    return total


async def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--lang", help="only generate audio for this language code")
    ap.add_argument("--force", action="store_true")
    args = ap.parse_args()

    languages = json.loads(LANGUAGES.read_text(encoding="utf-8"))
    shared_ids = [p["id"] for p in json.loads(SHARED.read_text(encoding="utf-8"))]
    hashes = json.loads(HASHES.read_text(encoding="utf-8")) if HASHES.exists() else {}

    for language in languages:
        code = language["code"]
        texts = json.loads((ROOT / "lang" / code / "phrases.json").read_text(encoding="utf-8"))
        missing = [i for i in shared_ids if i not in texts]
        if missing:
            print(f"{code}: no entry yet for {', '.join(missing)}")
        made = 0
        if not args.lang or args.lang == code:
            made = await make_audio(code, language, texts, shared_ids, hashes, args.force)
            made += await make_sounds(code, language, hashes, args.force)
        language["bytes"] = build_pack(code, texts, shared_ids)
        print(f"{code}: {made} generated, pack is {language['bytes'] / 1e6:.2f} MB")

    write_json(LANGUAGES, languages, indent=2)

    english = {p["id"]: {"text": p["en"]} for p in json.loads(SHARED.read_text(encoding="utf-8"))}
    made = 0
    if not args.lang or args.lang == "en":
        made = await make_audio("en", ENGLISH, english, shared_ids, hashes, args.force)
    size = build_pack("en", english, shared_ids)
    print(f"en (English, shared): {made} generated, pack is {size / 1e6:.2f} MB")


asyncio.run(main())
