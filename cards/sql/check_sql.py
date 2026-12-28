"""Check one raw card file for the SQL Daily course.

Usage: python3 check_sql.py <file.jsonl> <first lesson> <last lesson>
       python3 check_sql.py --run "<setup>" "<query>"     (prints what a query gives, for writers)
Each line: [lesson, "unit", "kind", "setup", "question", "right", "wrong1", "wrong2", "why"]
- setup: "" or a tiny table the learner sees above the query, <= 28 characters:
    "t(x): 1, 2, NULL"                 one column, one value per row
    "t(k,v): ('a',1),('b',2)"          several columns, one tuple per row
  Several tables: join them with " ; " (still <= 28 characters).
- kind "code": question is SQL, 1 to 3 lines (join with \n), each <= 22 characters. The checker RUNS it in
  SQLite 3.45 (in memory, sandboxed) on the setup and the right answer must equal its result, written as:
  one value -> the value (NULL, 3, 3.5, abc - text without quotes); several columns -> joined with ", ";
  several rows -> joined with "; "; no rows -> "no rows"; an error -> "error".
- kind "ask": a concept question in words, <= 44 characters, ending with "?".
Each lesson needs exactly 10 cards. Prints every problem; last line says OK or the count.
"""
import json, os, re, subprocess, sys

# As root on Linux the cards run as the user nobody. Otherwise they run as you: check only cards you trust.
AS_NOBODY = ["runuser", "-u", "nobody", "--"] if hasattr(os, "geteuid") and os.geteuid() == 0 else []

RUNNER = r'''
import json, sys, sqlite3, resource
resource.setrlimit(resource.RLIMIT_AS, (256 << 20, 256 << 20))
setup, query = json.loads(sys.stdin.read())
def fmt(v):
    if v is None: return "NULL"
    if isinstance(v, float) and v.is_integer() and abs(v) < 1e15: return repr(v)
    return str(v)
try:
    db = sqlite3.connect(":memory:")
    db.execute("PRAGMA foreign_keys = ON")
    for part in [p.strip() for p in setup.split(" ; ") if p.strip()]:
        m = __import__("re").fullmatch(r"(\w+)\(([\w, ]+)\):\s*(.*)", part)
        if not m: raise SystemExit(json.dumps({"bad_setup": part}))
        name, cols, rows = m.group(1), m.group(2), m.group(3).strip()
        db.execute(f"CREATE TABLE {name} ({cols})")
        if rows:
            vals = rows if rows.startswith("(") else ",".join(f"({x.strip()})" for x in rows.split(","))
            db.execute(f"INSERT INTO {name} VALUES {vals}")
    cur = db.cursor()
    stmts = [s for s in query.split(";") if s.strip()]
    rows = []
    for s in stmts:
        cur.execute(s)
        if cur.description: rows = cur.fetchall()
    if not rows: out = "no rows"
    else: out = "; ".join(", ".join(fmt(v) for v in r) for r in rows)
    print(json.dumps({"out": out}))
except sqlite3.Error as e:
    print(json.dumps({"out": "error", "detail": str(e)}))
'''
BANNED = re.compile(r"\b(ATTACH|DETACH|PRAGMA|load_extension|VACUUM\s+INTO|readfile|writefile|fts\d)\b", re.I)


def run(setup, query):
    try:
        p = subprocess.run([*AS_NOBODY, sys.executable, "-I", "-c", RUNNER],
                           input=json.dumps([setup, query]), capture_output=True, text=True, timeout=5, cwd="/tmp")
        return json.loads(p.stdout.strip().splitlines()[-1])
    except Exception as e:
        return {"fail": str(e)}


if sys.argv[1] == "--run":
    print(run(sys.argv[2], sys.argv[3]))
    sys.exit()
path, first, last = sys.argv[1], int(sys.argv[2]), int(sys.argv[3])
UNITS = [u[0] for u in json.load(open(__file__.rsplit("/", 1)[0] + "/curriculum.json"))["units"]]
problems, per = [], {}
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
    lesson, unit, kind, setup, q, right, w1, w2, why = e
    tag = f"line {i} (lesson {lesson})"
    if not isinstance(lesson, int) or not first <= lesson <= last:
        problems.append(f"{tag}: lesson must be a number from {first} to {last}"); continue
    per[lesson] = per.get(lesson, 0) + 1
    if unit != UNITS[(lesson - 1) // 3]:
        problems.append(f"{tag}: unit must be '{UNITS[(lesson - 1) // 3]}'")
    if not isinstance(setup, str) or len(setup) > 28:
        problems.append(f"{tag}: setup must be text of at most 28 characters ({len(str(setup))})")
    for name, v in (("right", right), ("wrong1", w1), ("wrong2", w2)):
        if not isinstance(v, str) or not v.strip() or len(v) > 16:
            problems.append(f"{tag}: {name} {v!r} must be 1 to 16 characters")
    if len({right, w1, w2}) < 3:
        problems.append(f"{tag}: the 3 answers must differ")
    if not isinstance(why, str) or not 8 <= len(why) <= 38:
        problems.append(f"{tag}: why must be 8 to 38 characters ({len(str(why))})")
    if kind == "ask":
        if not isinstance(q, str) or len(q) > 44 or not q.endswith("?"):
            problems.append(f"{tag}: an ask question must be <= 44 characters and end with '?'")
    elif kind == "code":
        rows = q.split("\n") if isinstance(q, str) else []
        if not 1 <= len(rows) <= 3 or any(len(r) > 22 or not r.strip() for r in rows):
            problems.append(f"{tag}: code must be 1 to 3 lines of at most 22 characters: {q!r}"); continue
        if BANNED.search(q) or BANNED.search(setup):
            problems.append(f"{tag}: uses something not allowed here: {q!r}"); continue
        r = run(setup, q)
        if r.get("bad_setup"):
            problems.append(f"{tag}: setup {r['bad_setup']!r} is not in the form t(x): 1, 2 or t(a,b): (1,'x')"); continue
        if r.get("fail") or r.get("out") != right:
            problems.append(f"{tag}: running {q!r} on {setup!r} gives {r.get('out', r.get('fail'))!r}, not {right!r}")
        for w in (w1, w2):
            if w == r.get("out"):
                problems.append(f"{tag}: wrong answer {w!r} is also what the query gives")
    else:
        problems.append(f"{tag}: kind must be 'code' or 'ask'")
for n in range(first, last + 1):
    if per.get(n, 0) != 10:
        problems.append(f"lesson {n}: has {per.get(n, 0)} cards, needs exactly 10")
for p in problems:
    print(p)
print("OK" if not problems else f"{len(problems)} problems")
