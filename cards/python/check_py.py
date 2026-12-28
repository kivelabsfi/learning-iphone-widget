"""Check one raw card file for the Daily Lessons Python course.

Usage: python3 check_py.py <file.jsonl> <first lesson> <last lesson>
Each line: [lesson, "unit", "kind", "question", "right", "wrong1", "wrong2", "why"]
- kind "code": question is Python code (1 or 2 lines, each <= 22 chars). The checker RUNS it,
  sandboxed (user nobody, 3 s, 256 MB, no network modules), and the right answer must match:
  the repr or str of the last line's value, or the printed output, or the exception's class name.
- kind "ask": a concept question in words, <= 44 chars, ending with "?".
Each lesson needs exactly 10 cards. Prints every problem; last line says OK or the count.
"""
import json, os, re, subprocess, sys

# As root on Linux the cards run as the user nobody. Otherwise they run as you: check only cards you trust.
AS_NOBODY = ["runuser", "-u", "nobody", "--"] if hasattr(os, "geteuid") and os.geteuid() == 0 else []

path, first, last = sys.argv[1], int(sys.argv[2]), int(sys.argv[3])
UNITS = [u[0] for u in json.load(open(__file__.rsplit("/", 1)[0] + "/curriculum.json"))["units"]]
BANNED = re.compile(r"\b(os|sys|subprocess|socket|shutil|glob|ctypes|signal|multiprocessing|requests|importlib|builtins|pathlib|"
                    r"open|eval|exec|compile|__import__|input|globals|locals|getattr|setattr|delattr|vars|breakpoint|exit|quit|"
                    r"threading|asyncio\.sleep\(\s*[1-9]|time\.sleep|while True|urllib\.request|http\.client|http\.server|tempfile|pickle|marshal|gc)\b")
RUNNER = r'''
import json, sys, io, contextlib, resource
resource.setrlimit(resource.RLIMIT_AS, (256 << 20, 256 << 20))
code = json.loads(sys.stdin.read())
lines = code.split("\n")
out = io.StringIO(); res = {}
try:
    g = {}
    with contextlib.redirect_stdout(out):
        exec("\n".join(lines[:-1]), g)
        last = lines[-1]
        try:
            c = compile(last, "<card>", "eval")
        except SyntaxError:
            head, _, tail = last.rpartition(";")
            try:
                c = compile(tail.strip(), "<card>", "eval") if head else None
                if c: exec(head, g)
            except SyntaxError:
                c = None
            if c is None: exec(last, g)
        v = eval(c, g) if c else None
    res = {"repr": repr(v), "str": str(v), "none": v is None}
except BaseException as e:
    res = {"error": type(e).__name__}
res["out"] = out.getvalue().strip()
print(json.dumps(res))
'''

def run(code):
    try:
        p = subprocess.run([*AS_NOBODY, sys.executable, "-I", "-c", RUNNER], input=json.dumps(code),
                           capture_output=True, text=True, timeout=5, cwd="/tmp")
        return json.loads(p.stdout.strip().splitlines()[-1])
    except Exception as e:
        return {"fail": str(e)}

problems, per = [], {}
for i, line in enumerate(open(path, encoding="utf-8"), 1):
    line = line.strip()
    if not line:
        continue
    try:
        e = json.loads(line)
    except Exception as ex:
        problems.append(f"line {i}: not JSON ({ex})"); continue
    if not (isinstance(e, list) and len(e) == 8):
        problems.append(f"line {i}: needs 8 fields"); continue
    lesson, unit, kind, q, right, w1, w2, why = e
    tag = f"line {i} (lesson {lesson})"
    if not isinstance(lesson, int) or not first <= lesson <= last:
        problems.append(f"{tag}: lesson must be a number from {first} to {last}"); continue
    per[lesson] = per.get(lesson, 0) + 1
    if unit != UNITS[(lesson - 1) // 3]:
        problems.append(f"{tag}: unit must be '{UNITS[(lesson - 1) // 3]}'")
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
        if not 1 <= len(rows) <= 2 or any(len(r) > 22 or not r.strip() for r in rows):
            problems.append(f"{tag}: code must be 1 or 2 lines of at most 22 characters: {q!r}"); continue
        if BANNED.search(q):
            problems.append(f"{tag}: code uses something not allowed here: {q!r}"); continue
        r = run(q)
        got = {r.get("error"), r.get("repr"), r.get("str"), r.get("out") or None} - {None}
        if r.get("fail") or right not in got:
            problems.append(f"{tag}: running {q!r} gives {r.get('error') or r.get('out') or r.get('repr')!r}, not {right!r}")
        for w in (w1, w2):
            if w in got:
                problems.append(f"{tag}: wrong answer {w!r} is also what the code gives")
    else:
        problems.append(f"{tag}: kind must be 'code' or 'ask'")
for n in range(first, last + 1):
    if per.get(n, 0) != 10:
        problems.append(f"lesson {n}: has {per.get(n, 0)} cards, needs exactly 10")
for p in problems:
    print(p)
print("OK" if not problems else f"{len(problems)} problems")
