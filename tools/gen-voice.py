#!/usr/bin/env python3
"""Generate bundled neural TTS clips for Călătoria Matematică Montessori."""
from __future__ import annotations
import asyncio, json, re, subprocess, sys, unicodedata
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
JS = ROOT / "js"
OUT = ROOT / "voice"
TMP = Path("/tmp/mm-voice-raw")
PY = sys.executable  # should be venv with edge-tts if we invoke via that
VOICES = {"ro": "ro-RO-AlinaNeural", "en": "en-GB-SoniaNeural"}
RATE = "-8%"
PITCH = "-2Hz"
CONCURRENCY = 7
BITRATE = "40k"
AR = "22050"

RO_U = ["zero", "unu", "doi", "trei", "patru", "cinci", "șase", "șapte", "opt", "nouă"]
RO_TEEN = ["zece", "unsprezece", "doisprezece", "treisprezece", "paisprezece",
           "cincisprezece", "șaisprezece", "șaptesprezece", "optsprezece", "nouăsprezece"]
RO_TENS = ["", "zece", "douăzeci", "treizeci", "patruzeci", "cincizeci",
           "șaizeci", "șaptezeci", "optzeci", "nouăzeci"]
RO_FEM = ["", "o", "două", "trei", "patru", "cinci", "șase", "șapte", "opt", "nouă"]
EN_U = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine"]
EN_TEEN = ["ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen",
           "sixteen", "seventeen", "eighteen", "nineteen"]
EN_TENS = ["", "ten", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"]


def ro99(n, fem=False):
    if n < 10:
        if fem and n == 1:
            return "una"
        if fem and n == 2:
            return "două"
        return RO_U[n]
    if n < 20:
        return RO_TEEN[n - 10]
    t, u = divmod(n, 10)
    if not u:
        return RO_TENS[t]
    unit = "una" if fem and u == 1 else "două" if fem and u == 2 else RO_U[u]
    return RO_TENS[t] + " și " + unit


def ro999(n, fem=False):
    h, r = divmod(n, 100)
    parts = []
    if h:
        parts.append("o sută" if h == 1 else RO_FEM[h] + " sute")
    if r or not h:
        parts.append(ro99(r, fem))
    return " ".join(parts)


def en99(n):
    if n < 10:
        return EN_U[n]
    if n < 20:
        return EN_TEEN[n - 10]
    t, u = divmod(n, 10)
    return EN_TENS[t] + (("-" + EN_U[u]) if u else "")


def en999(n):
    h, r = divmod(n, 100)
    parts = []
    if h:
        parts.append(EN_U[h] + " hundred")
    if r or not h:
        parts.append((("and " if h else "") + en99(r)) if r or not h else "")
    return " ".join(p for p in parts if p)


def words(n, lang):
    n = int(n)
    if n < 0 or n > 999_999_999:
        return str(n)
    if lang == "en":
        if n < 1000:
            return en999(n)
        mil, rest = divmod(n, 1_000_000)
        parts = []
        if mil:
            parts.append("one million" if mil == 1 else en999(mil) + " million")
        th, r = divmod(rest, 1000)
        if th:
            parts.append("one thousand" if th == 1 else en999(th) + " thousand")
        if r:
            if th and r < 100:
                parts.append("and " + en99(r))
            elif not th and mil and r < 100:
                parts.append("and " + en99(r))
            else:
                parts.append(en999(r))
        return ", ".join(parts) if mil and (th or r) else " ".join(parts)
    # ro
    if n < 1000:
        return ro999(n)
    mil, rest = divmod(n, 1_000_000)
    parts = []
    if mil:
        if mil == 1:
            parts.append("un milion")
        elif mil == 2:
            parts.append("două milioane")
        elif mil < 20:
            parts.append(ro999(mil) + " milioane")
        else:
            parts.append(ro999(mil) + " de milioane")
    th, r = divmod(rest, 1000)
    if th:
        if th == 1:
            parts.append("o mie")
        elif th == 2:
            parts.append("două mii")
        elif th < 20:
            parts.append(ro999(th) + " mii")
        else:
            parts.append(ro999(th, fem=True) + " de mii")
    if r:
        parts.append(ro999(r))
    return " ".join(parts)


def slug(s: str) -> str:
    s = s.strip().lower()
    s = s.replace("ț", "t").replace("ţ", "t").replace("ș", "s").replace("ş", "s")
    s = s.replace("ă", "a").replace("â", "a").replace("î", "i")
    s = unicodedata.normalize("NFKD", s)
    s = "".join(c for c in s if not unicodedata.combining(c))
    s = re.sub(r"[^a-z0-9]+", "-", s).strip("-")
    return s[:80] or "x"


def norm(s: str) -> str:
    s = (s or "").strip().lower()
    s = s.replace("ţ", "ț").replace("ş", "ș")
    s = re.sub(r"[“”„\"'«»]", "", s)
    s = re.sub(r"\s+", " ", s)
    s = s.strip(" .!?:;,-–—")
    return s


FIXED = [
    # praise / feedback
    ("Bravo!", "Well done!"),
    ("Excelent!", "Excellent!"),
    ("Foarte bine!", "Great job!"),
    ("Minunat!", "Wonderful!"),
    ("Super!", "Super!"),
    ("Mai încearcă!", "Try again!"),
    ("Mai încearcă o dată.", "Try once more."),
    ("Aproape! Mai verifică o dată.", "Almost! Check once more."),
    ("Uită-te din nou cu atenție.", "Look again carefully."),
    # prompts
    ("Adu-mi", "Bring me"),
    ("Adu cantitatea pentru", "Bring the quantity for"),
    ("Arată-mi", "Show me"),
    ("Arată-mi cifra", "Show me the numeral"),
    ("Formează numărul", "Make the number"),
    ("Formează pe ramă numărul", "Make on the frame the number"),
    ("Citește numărul", "Read the number"),
    ("Ce cantitate este pe tavă?", "What quantity is on the tray?"),
    ("Ce este?", "What is it?"),
    ("Câte sunt?", "How many?"),
    ("Cum se numește?", "What is it called?"),
    ("Verifică", "Check"),
    ("Ascultă", "Listen"),
    ("Ascultă din nou", "Listen again"),
    ("Pe tavă ai", "Your tray has"),
    ("Ai format", "You made"),
    ("Ai colorat", "You coloured"),
    ("Ai scris", "You wrote"),
    ("Cantitatea e corectă, dar folosește cel mult 9 din fiecare categorie.",
     "The amount is right, but use at most 9 of each category."),
    # operators
    ("ori", "times"),
    ("plus", "plus"),
    ("minus", "minus"),
    ("împărțit la", "divided by"),
    ("egal", "equals"),
    # place value
    ("o unitate", "a unit"),
    ("o zece", "a ten"),
    ("o sută", "a hundred"),
    ("o mie", "a thousand"),
    ("unitate", "unit"),
    ("zece", "ten"),
    ("sută", "hundred"),
    ("mie", "thousand"),
    ("zece mii", "ten thousand"),
    ("sută de mii", "hundred thousand"),
    ("milion", "million"),
    ("unități", "units"),
    ("zeci", "tens"),
    ("sute", "hundreds"),
    ("mii", "thousands"),
    ("zeci de mii", "ten thousands"),
    ("sute de mii", "hundred thousands"),
    ("milioane", "millions"),
    # colors
    ("roșu", "red"),
    ("verde", "green"),
    ("roz", "pink"),
    ("galben", "yellow"),
    ("albastru deschis", "light blue"),
    ("mov", "purple"),
    ("alb", "white"),
    ("maro", "brown"),
    ("albastru închis", "dark blue"),
    ("auriu", "golden"),
    # triangle kinds
    ("echilateral", "equilateral"),
    ("isoscel", "isosceles"),
    ("oarecare (scalen)", "scalene"),
    ("ascuțitunghic", "acute"),
    ("dreptunghic", "right"),
    ("obtuzunghic", "obtuse"),
]


def extract_js():
    src = ""
    for p in sorted(JS.rglob("*.js")):
        src += p.read_text(encoding="utf-8")
    titles, presents, areas, names = [], [], [], []
    for b in re.split(r"MM\.material\(\{", src)[1:]:
        idm = re.search(r"id:\s*'([^']+)'", b)
        tm = re.search(r"title:\s*\{\s*ro:\s*'((?:\\'|[^'])*)',\s*en:\s*'((?:\\'|[^'])*)'", b)
        pm = re.search(r"present:\s*\{\s*ro:\s*(\[.*?\]),\s*en:\s*(\[.*?\])\s*\}", b, re.S)
        if idm and tm:
            titles.append((idm.group(1), tm.group(1).replace("\\'", "'"), tm.group(2).replace("\\'", "'")))
        if idm and pm:
            presents.append((idm.group(1), eval(pm.group(1)), eval(pm.group(2))))
    for m in re.finditer(r"title:\s*\{\s*ro:\s*'((?:\\'|[^'])*)',\s*en:\s*'((?:\\'|[^'])*)'\s*\}\s*,\s*desc:", src):
        areas.append((m.group(1).replace("\\'", "'"), m.group(2).replace("\\'", "'")))
    for m in re.finditer(r"n:\s*\{\s*ro:\s*'((?:\\'|[^'])*)',\s*en:\s*'((?:\\'|[^'])*)'", src):
        ro, en = m.group(1).replace("\\'", "'"), m.group(2).replace("\\'", "'")
        # skip city items (capitalized one-word buildings) by leaving them in — small extra
        names.append((ro, en))
    return titles, presents, areas, names


def catalog():
    """Return jobs: list of {lang, rel, text, kind} and phrase maps."""
    titles, presents, areas, names = extract_js()
    jobs = []
    phrases = {"ro": {}, "en": {}}  # norm -> rel path
    present_counts = {"ro": {}, "en": {}}

    def add_phrase(lang, text, rel):
        text = text.strip()
        if not text:
            return
        k = norm(text)
        if not k:
            return
        # first writer wins (stable)
        if k not in phrases[lang]:
            phrases[lang][k] = rel
            jobs.append({"lang": lang, "rel": rel, "text": text, "kind": "phrase"})

    # numbers 0-100
    for lang in ("ro", "en"):
        for n in range(0, 101):
            rel = f"{lang}/n/{n:03d}.mp3"
            jobs.append({"lang": lang, "rel": rel, "text": words(n, lang), "kind": "num"})
        # feminine 21/22 ... 91/92
        if lang == "ro":
            for t in range(2, 10):
                for u in (1, 2):
                    n = t * 10 + u
                    rel = f"{lang}/n/{n:03d}f.mp3"
                    jobs.append({"lang": lang, "rel": rel, "text": ro99(n, fem=True), "kind": "num"})
            jobs.append({"lang": "ro", "rel": "ro/n/una.mp3", "text": "una", "kind": "num"})
            jobs.append({"lang": "ro", "rel": "ro/n/doua.mp3", "text": "două", "kind": "num"})
            jobs.append({"lang": "ro", "rel": "ro/n/si.mp3", "text": "și", "kind": "num"})
        else:
            jobs.append({"lang": "en", "rel": "en/n/and.mp3", "text": "and", "kind": "num"})
        # hundreds
        for h in range(1, 10):
            text = ("o sută" if h == 1 else RO_FEM[h] + " sute") if lang == "ro" else (EN_U[h] + " hundred")
            jobs.append({"lang": lang, "rel": f"{lang}/n/h{h}.mp3", "text": text, "kind": "num"})
        # thousand / million parts
        if lang == "ro":
            for rel, text in [
                ("ro/n/o-mie.mp3", "o mie"),
                ("ro/n/doua-mii.mp3", "două mii"),
                ("ro/n/mii.mp3", "mii"),
                ("ro/n/de-mii.mp3", "de mii"),
                ("ro/n/un-milion.mp3", "un milion"),
                ("ro/n/doua-milioane.mp3", "două milioane"),
                ("ro/n/milioane.mp3", "milioane"),
                ("ro/n/de-milioane.mp3", "de milioane"),
            ]:
                jobs.append({"lang": lang, "rel": rel, "text": text, "kind": "num"})
        else:
            for rel, text in [
                ("en/n/thousand.mp3", "thousand"),
                ("en/n/million.mp3", "million"),
                ("en/n/one-thousand.mp3", "one thousand"),
                ("en/n/one-million.mp3", "one million"),
            ]:
                jobs.append({"lang": lang, "rel": rel, "text": text, "kind": "num"})

    used_slugs = {"ro": set(), "en": set()}

    def phrase_rel(lang, text):
        base = slug(text)
        s = base
        i = 2
        while s in used_slugs[lang]:
            s = f"{base}-{i}"
            i += 1
        used_slugs[lang].add(s)
        return f"{lang}/p/{s}.mp3"

    for ro, en in FIXED:
        add_phrase("ro", ro, phrase_rel("ro", ro))
        add_phrase("en", en, phrase_rel("en", en))
    for _id, ro, en in titles:
        add_phrase("ro", ro, phrase_rel("ro", ro))
        add_phrase("en", en, phrase_rel("en", en))
    for ro, en in areas:
        add_phrase("ro", ro, phrase_rel("ro", ro))
        add_phrase("en", en, phrase_rel("en", en))
    for ro, en in names:
        # skip very long or city-only? include shapes; city names are short and harmless
        if len(ro) <= 60:
            add_phrase("ro", ro, phrase_rel("ro", ro))
            add_phrase("en", en, phrase_rel("en", en))

    for mid, ro_steps, en_steps in presents:
        present_counts["ro"][mid] = len(ro_steps)
        present_counts["en"][mid] = len(en_steps)
        for i, text in enumerate(ro_steps):
            rel = f"ro/present/{mid}-{i}.mp3"
            jobs.append({"lang": "ro", "rel": rel, "text": text, "kind": "present"})
            phrases["ro"][norm(text)] = rel
        for i, text in enumerate(en_steps):
            rel = f"en/present/{mid}-{i}.mp3"
            jobs.append({"lang": "en", "rel": rel, "text": text, "kind": "present"})
            phrases["en"][norm(text)] = rel

    # dedupe jobs by rel
    seen, uniq = set(), []
    for j in jobs:
        if j["rel"] in seen:
            continue
        seen.add(j["rel"])
        uniq.append(j)
    return uniq, phrases, present_counts, titles, presents


def encode(src: Path, dest: Path):
    dest.parent.mkdir(parents=True, exist_ok=True)
    tmp = dest.with_suffix(".tmp.mp3")
    cmd = [
        "ffmpeg", "-y", "-i", str(src),
        "-af",
        # Trim only leading and trailing silence — never mid-sentence pauses
        # (stop_periods=1 was clipping phrases after the first comma/breath).
        "areverse,silenceremove=start_periods=1:start_silence=0.08:start_threshold=-38dB,"
        "areverse,silenceremove=start_periods=1:start_silence=0.06:start_threshold=-38dB",
        "-ac", "1", "-ar", AR, "-c:a", "libmp3lame", "-b:a", BITRATE,
        str(tmp),
    ]
    r = subprocess.run(cmd, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    if r.returncode != 0 or not tmp.exists() or tmp.stat().st_size < 200:
        if tmp.exists():
            tmp.unlink()
        raise RuntimeError(f"ffmpeg failed for {dest}")
    tmp.replace(dest)


async def synth_one(sem, job, edge_tts, counters):
    dest = OUT / job["rel"]
    if dest.exists() and dest.stat().st_size > 200:
        counters["skip"] += 1
        return
    raw = TMP / (job["rel"].replace("/", "__") + ".raw.mp3")
    raw.parent.mkdir(parents=True, exist_ok=True)
    voice = VOICES[job["lang"]]
    async with sem:
        last_err = None
        for attempt in range(5):
            try:
                comm = edge_tts.Communicate(job["text"], voice, rate=RATE, pitch=PITCH)
                await comm.save(str(raw))
                encode(raw, dest)
                try:
                    raw.unlink()
                except OSError:
                    pass
                counters["ok"] += 1
                if counters["ok"] % 25 == 0:
                    print(f"  generated {counters['ok']} new, skipped {counters['skip']}, fail {counters['fail']}", flush=True)
                return
            except Exception as e:
                last_err = e
                await asyncio.sleep(1.2 * (attempt + 1))
        counters["fail"] += 1
        print(f"FAIL {job['rel']}: {last_err}", flush=True)


async def main():
    import edge_tts
    TMP.mkdir(parents=True, exist_ok=True)
    OUT.mkdir(parents=True, exist_ok=True)
    jobs, phrases, present_counts, titles, presents = catalog()
    print(f"jobs: {len(jobs)} (phrases ro={len(phrases['ro'])} en={len(phrases['en'])})", flush=True)
    kinds = {}
    for j in jobs:
        kinds[j["kind"]] = kinds.get(j["kind"], 0) + 1
    print(" kinds", kinds, flush=True)

    sem = asyncio.Semaphore(CONCURRENCY)
    counters = {"ok": 0, "skip": 0, "fail": 0}
    await asyncio.gather(*[synth_one(sem, j, edge_tts, counters) for j in jobs])
    print(f"done: new={counters['ok']} skipped={counters['skip']} fail={counters['fail']}", flush=True)

    # drop failed from phrase map
    for lang in ("ro", "en"):
        missing = [k for k, rel in phrases[lang].items() if not (OUT / rel).exists()]
        for k in missing:
            del phrases[lang][k]

    manifest = {
        "v": 4,
        "voices": VOICES,
        "rate": RATE,
        "pitch": PITCH,
        "phrases": phrases,
        "present": present_counts,
        "titles": {t[0]: {"ro": t[1], "en": t[2]} for t in titles},
    }
    (OUT / "manifest.json").write_text(json.dumps(manifest, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    # size report
    files = list(OUT.rglob("*.mp3"))
    total = sum(f.stat().st_size for f in files)
    print(f"files={len(files)} size_mb={total/1e6:.2f} manifest={(OUT/'manifest.json').stat().st_size}", flush=True)
    if counters["fail"]:
        sys.exit(2)


if __name__ == "__main__":
    asyncio.run(main())
