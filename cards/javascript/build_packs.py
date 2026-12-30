"""Build the daily JavaScript packs for the Daily Lessons iPhone widget.

Reads raw/L*.jsonl (checked with check_js.mjs; skips the agents' part files), and writes one pack per lesson:

  <out>/<lesson>.json = {"v": 1, "lesson": L, "of": N, "unit": "...", "stage": "...", "topic": "...",
                         "new": [10 cards], "review": [cards of lessons L-1, L-2, L-4, L-7, L-14, L-30]}
  card = [unit, kind, question, right, wrong1, wrong2, why, setup]  (setup = the hint, "" or e.g. "Type of x?", shown above; kinds js and ts become code)

Usage: python3 build_packs.py [out dir]   (default lessons/javascript)
"""
import glob, json, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, "..", "..", "lessons", "javascript")
GAPS = (1, 2, 4, 7, 14, 30)
cur = json.load(open(os.path.join(HERE, "curriculum.json")))
units, stages = cur["units"], cur["stages"]

lessons = {}
for path in sorted(glob.glob(os.path.join(HERE, "raw", "L*.jsonl"))):
    if not re.fullmatch(r"L\d{2}-\d{2}\.jsonl", os.path.basename(path)):
        continue
    for line in open(path, encoding="utf-8"):
        if line.strip():
            e = json.loads(line)
            lesson, unit, kind, setup, q, right, w1, w2, why = e
            lessons.setdefault(lesson, []).append([unit, "ask" if kind == "ask" else "code", q, right, w1, w2, why, setup])
n_all = max(lessons)
missing = [n for n in range(1, n_all + 1) if len(lessons.get(n, [])) != 10]
if missing:
    sys.exit(f"lessons without exactly 10 cards: {missing}")

os.makedirs(OUT, exist_ok=True)
for old in glob.glob(os.path.join(OUT, "*.json")):
    os.remove(old)
for n in range(1, n_all + 1):
    u = (n - 1) // 3
    stage = [name for first, name in stages if u + 1 >= first][-1]
    review = [c for g in GAPS if n - g >= 1 for c in lessons[n - g]]
    pack = {"v": 1, "lesson": n, "of": n_all, "unit": units[u][0], "stage": stage, "topic": units[u][1][(n - 1) % 3],
            "new": lessons[n], "review": review}
    with open(os.path.join(OUT, f"{n}.json"), "w", encoding="utf-8") as f:
        json.dump(pack, f, ensure_ascii=False, separators=(",", ":"))
sizes = [os.path.getsize(p) for p in glob.glob(os.path.join(OUT, "*.json"))]
print(f"{n_all} lessons, {n_all * 10} cards, largest pack {max(sizes) // 1024} KB -> {OUT}")
