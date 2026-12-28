"""Build the daily word packs for the Daily Lessons iPhone widget.

Reads raw/*.jsonl (made and checked with check_raw.py), merges them, drops duplicates,
orders them easiest first (level 1, 2, 3; shuffled with a fixed seed inside each level, so
letters mix), and writes one pack per lesson of 20 words:

  <out>/<lesson>.json = {"v": 1, "lesson": L, "of": N, "new": [20 entries],
                         "review": [entries of lessons L-1, L-2, L-4, L-7, L-14, L-30]}
  entry = [word, pos, meaning, wrong1, wrong2, thai, phrase, example]

The widget learns "new", then tests 10 words picked from its own missed words first,
then "review" (a fixed spaced-repetition schedule), then today's words.

Usage: python3 build_packs.py [out dir]   (default lessons/ielts)
"""
import glob, json, os, random, sys

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, "..", "..", "lessons", "ielts")
PER = 20
GAPS = (1, 2, 4, 7, 14, 30)

entries, seen = [], set()
for path in sorted(glob.glob(os.path.join(HERE, "raw", "*.jsonl"))):
    if os.path.basename(path).count("-"):   # skip the agents' part files, keep the joined ones
        continue
    for line in open(path, encoding="utf-8"):
        line = line.strip()
        if not line:
            continue
        e = json.loads(line)
        if e[0] in seen:
            continue
        seen.add(e[0])
        entries.append(e)

rng = random.Random(7)
ordered = []
for level in (1, 2, 3):
    group = [e for e in entries if e[8] == level]
    rng.shuffle(group)
    ordered += group
lessons = [ordered[i:i + PER] for i in range(0, len(ordered) - len(ordered) % PER, PER)]
lessons = [[e[:8] for e in lesson] for lesson in lessons]

os.makedirs(OUT, exist_ok=True)
for old in glob.glob(os.path.join(OUT, "*.json")):
    os.remove(old)
for n, words in enumerate(lessons, 1):
    review = [e for g in GAPS if n - g >= 1 for e in lessons[n - g - 1]]
    pack = {"v": 1, "lesson": n, "of": len(lessons), "new": words, "review": review}
    with open(os.path.join(OUT, f"{n}.json"), "w", encoding="utf-8") as f:
        json.dump(pack, f, ensure_ascii=False, separators=(",", ":"))
sizes = [os.path.getsize(p) for p in glob.glob(os.path.join(OUT, "*.json"))]
print(f"{len(entries)} unique words ({len(ordered) - len(lessons) * PER} left over), {len(lessons)} lessons, "
      f"largest pack {max(sizes) // 1024} KB -> {OUT}")
