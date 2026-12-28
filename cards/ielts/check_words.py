"""Check one raw word file for the Daily Lessons IELTS widget.

Usage: python3 check_words.py <file.jsonl> <first letters, e.g. abc> <target count>
Each line: ["word","pos","meaning","wrong1","wrong2","thai","phrase","example",level]
Prints every problem; last line says OK or how many problems.
"""
import json, re, sys

path, letters, target = sys.argv[1], sys.argv[2].lower(), int(sys.argv[3])
POS = {"noun", "verb", "adjective", "adverb"}
problems, seen, n = [], set(), 0
for i, line in enumerate(open(path, encoding="utf-8"), 1):
    line = line.strip()
    if not line:
        continue
    try:
        e = json.loads(line)
    except Exception as ex:
        problems.append(f"line {i}: not JSON ({ex})"); continue
    if not (isinstance(e, list) and len(e) == 9):
        problems.append(f"line {i}: needs 9 fields"); continue
    word, pos, mean, w1, w2, thai, phrase, ex, level = e
    n += 1
    tag = f"line {i} ({word})"
    if not isinstance(word, str) or not re.fullmatch(r"[a-z][a-z-]*", word or ""):
        problems.append(f"{tag}: word must be one lowercase word")
    elif word[0] not in letters:
        problems.append(f"{tag}: word must start with one of '{letters}'")
    if word in seen:
        problems.append(f"{tag}: duplicate word")
    seen.add(word)
    if pos not in POS:
        problems.append(f"{tag}: pos must be noun, verb, adjective or adverb")
    for name, v in (("meaning", mean), ("wrong1", w1), ("wrong2", w2)):
        if not isinstance(v, str) or not v.strip():
            problems.append(f"{tag}: {name} is empty")
        elif len(v) > 18:
            problems.append(f"{tag}: {name} '{v}' is {len(v)} characters, max 18")
    if len({str(mean).lower(), str(w1).lower(), str(w2).lower()}) < 3:
        problems.append(f"{tag}: meaning and wrong answers must all differ")
    if not isinstance(thai, str) or not re.search(r"[฀-๿]", thai) or len(thai) > 25:
        problems.append(f"{tag}: thai must be Thai text, max 25 characters")
    if not isinstance(phrase, str) or len(phrase) > 28 or len(phrase.split()) < 2:
        problems.append(f"{tag}: phrase must be 2+ words, max 28 characters")
    elif not re.search(r"\b" + re.escape(word) + r"\b", phrase.lower()):
        problems.append(f"{tag}: phrase '{phrase}' must contain the exact word '{word}'")
    if not isinstance(ex, str) or len(ex) > 60 or len(ex) < 12:
        problems.append(f"{tag}: example must be 12 to 60 characters")
    elif word[:max(3, min(len(word) - 1, 5))] not in ex.lower():
        problems.append(f"{tag}: example must use the word")
    if level not in (1, 2, 3):
        problems.append(f"{tag}: level must be 1, 2 or 3")
for p in problems:
    print(p)
if n < target:
    print(f"only {n} entries, target {target}")
print("OK" if not problems and n >= target else f"{len(problems) + (n < target)} problems, {n} entries")
