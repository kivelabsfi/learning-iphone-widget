// JavaScript Daily: JavaScript, then TypeScript, from zero to senior: 10 new cards a day, then a 5-question test. Missed cards come back first.
// An Android widget for the Claude app. Beta: not tried on a real phone yet. Lessons: https://cdn.jsdelivr.net/gh/kivelabsfi/learning-iphone-widget@main/lessons/javascript/<day>.json (read-only).

const COURSE = { key: "js", url: "https://cdn.jsdelivr.net/gh/kivelabsfi/learning-iphone-widget@main/lessons/javascript/", fresh: 10, test: 5, of: 90, rows: 3, unit: "card", icon: "codeBrackets", name: "JavaScript", short: "JS", ready: "New lesson ready" };
const WORDS = COURSE.key === "v";   // word cards: [word, kind, meaning, wrong, wrong, note, phrase, sentence]. Code cards: [topic, "code" | "ask", question, answer, wrong, wrong, why, data?]
const TOTAL = COURSE.fresh + COURSE.test;

// DAYS are whole numbers since 1 Jan 1970 (a Thursday), in the phone's own time zone.
const dayNumber = (ms, zone) => {
  const got = new Intl.DateTimeFormat("en-GB", { timeZone: zone, day: "2-digit", month: "2-digit", year: "numeric" }).formatToParts(new Date(ms));
  const pick = type => Number(got.find(part => part.type === type).value);
  return Math.round(Date.UTC(pick("year"), pick("month") - 1, pick("day")) / 864e5);
};
const mondayOf = day => day - (day + 3) % 7;
const nextMidnights = (ms, howMany) => {
  const list = [], d = new Date(ms);
  while (list.length < howMany) { d.setHours(24, 0, 2, 0); list.push({ at: d.getTime(), state: {} }); }
  return list;
};
// Days in a row that are done. Today counts once it is done, and never breaks the streak before that.
const streakOf = (isDone, today) => {
  let day = isDone(today) ? today : today - 1, n = 0;
  while (isDone(day)) { n += 1; day -= 1; }
  return n;
};
const plural = (n, word) => `${n} ${word}${n === 1 ? "" : "s"}`;
// Repeatable random numbers, so a card keeps its button order between redraws.
const randomFrom = seed => { let x = (Math.abs(Math.round(seed)) % 1000003) + 1; return () => { x = (x * 48271) % 2147483647; return x / 2147483647; }; };
const shuffle = (list, seed) => { const r = randomFrom(seed), o = list.slice(); r(); r(); for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } return o; };

// LESSONS
const todayOf = ctx => dayNumber(ctx.now, ctx.timeZone);
const blankOut = e => String(e[6]).replace(new RegExp("\\b" + String(e[0]).replace(/[^a-z-]/gi, "") + "\\b", "i"), "___");
const idOf = e => (WORDS ? e[0] : e[2] + (e[7] ? "|" + e[7] : ""));
const learnItem = e => ({ t: "l", e, o: WORDS ? [e[2], e[3], e[4]] : [e[3], e[4], e[5]] });
// Test questions: missed cards first, then the lesson's spaced review, then today's.
const testItems = (fresh, review, miss, seed) => {
  const used = new Set(), picks = [], all = [...fresh, ...review, ...miss];
  for (const e of [...miss, ...shuffle(review, seed), ...shuffle(fresh, seed + 1)]) if (picks.length < COURSE.test && !used.has(idOf(e))) { used.add(idOf(e)); picks.push(e); }
  if (!WORDS) return picks.map(e => ({ t: "t", e, o: [e[3], e[4], e[5]] }));
  return picks.map((e, i) => {
    const others = shuffle(all.filter(o => o[0] !== e[0]), seed + i * 7), d = [...others.filter(o => o[1] === e[1]), ...others].map(o => o[0]).filter((w, j, a) => a.indexOf(w) === j);
    return { t: "t", e, o: [e[0], d[0] ?? "none", d[1] ?? "other"] };
  });
};
const okCard = e => Array.isArray(e) && e.length >= (WORDS ? 8 : 7);
const nextLesson = s => (!s.pack ? 1 : s.i > 0 ? (s.pack.lesson % s.pack.of) + 1 : s.pack.lesson);   // an untouched lesson waits for the next day
const isAnswered = s => s.pick !== null && s.pick !== undefined;
const logTap = ctx => { const s = ctx.state, day = todayOf(ctx); s.log[day] = (s.log[day] ?? 0) + 1; for (const key of Object.keys(s.log)) if (+key < day - 400) delete s.log[key]; };

// What the widget shows now, the same for each size.
const view = ctx => {
  const s = ctx.state, today = todayOf(ctx), pack = s.pack, fresh = !!pk(s) && s.day === today, items = fresh ? pack.items : [], total = items.length || TOTAL;
  const answered = isAnswered(s), done = fresh ? Math.min(s.i + (answered ? 1 : 0), total) : 0, learnt = items.filter(x => x.t === "l").length || COURSE.fresh, nTest = total - learnt;
  const lesson = fresh ? pack.lesson : nextLesson(s), of = pack?.of ?? COURSE.of, learned = (lesson - 1) * COURSE.fresh + Math.min(done, learnt), it = fresh ? items[s.i] : null, e = it?.e ?? [], test = it?.t === "t";
  const ok = s.pick === 0, testNo = "Test " + (s.i - learnt + 1) + " of " + nTest, mode = !fresh ? "new" : !it ? "done" : "quiz";
  const base = { s, today, mode, lesson, learned, answered, ok, shown: s.pick === -1, test, opts: it?.o ?? ["", "", ""], order: shuffle([0, 1, 2], lesson * 131 + s.i * 7 + 3), total, done, left: of - lesson, all: of * COURSE.fresh, score: s.tright + " of " + nTest,
    dots: Array.from({ length: total }, (_, j) => (j < done ? 1 : 0)), now: mode === "quiz" && !answered ? s.i : undefined, days: streakOf(x => (s.log[x] ?? 0) >= TOTAL, today) };
  if (WORDS) return { ...base, q: test ? blankOut(e) : e[0] ?? "", sub: test ? testNo : e[1] ?? "", data: "", answer: test ? e[0] : e[2], why: test ? e[2] + " · " + e[5] : e[5] + " · " + e[6], less: e[5] };   // less: the meaning in Thai alone
  return { ...base, code: e[1] === "code", q: e[2] ?? "", sub: e[7] || (test ? testNo : e[0] ?? ""), stage: test ? "" : pack?.stage ?? "", data: e[7] ?? "", answer: e[3], why: e[6], less: e[6] };
};
const pk = s => s.pack && Array.isArray(s.pack.items) && s.pack.items.length ? s.pack : null;

// LOOK
const M = Modifier, { Normal, Medium, SemiBold, Bold } = FontWeight, two = (day, night) => ColorProvider(day, night);
const GROUND = two("#1B2A5A", "#0F1630"), BOX = two("#2A3B73", "#1A2447"), INK = two("#FFFFFF", "#EEF2FF"), SOFT = two("#BBBFCD", "#ABB0C1"), TRACK = two("#49557B", "#3C4259");
const PILL = two("#FFFFFF", "#E3E9FA"), PILLINK = two("#1B2A5A", "#0F1630"), ACCENT = two("#7FD1FF", "#7FD1FF"), GOOD = two("#8EE6B0", "#8EE6B0"), BAD = two("#FFB3B3", "#FFB3B3"), GOLD = two("#FFD27F", "#FFD27F");
const say = (text, size, weight = Normal, color = INK, o = {}, m = M) => Text(String(text), m, { fontSize: size, fontWeight: weight, color, letterSpacing: 0, maxLines: 1, overflow: TextOverflow.Ellipsis, ...((o.maxLines ?? 1) > 1 ? { lineHeight: size * 1.25 } : {}), ...o });
const high = (size, lines, mono) => size * ((mono ? 1.38 : 1.25) + (lines - 1) * 1.25);
// About how wide a text is, in parts of its font size. Capitals and m, w are wide, i, l and marks are narrow.
const widthOf = text => { let n = 0; for (const c of text) n += /[mwMW@%]/.test(c) ? 0.9 : /[A-Z]/.test(c) ? 0.69 : /[iljI.,:;'|! ]/.test(c) ? 0.27 : /[tfr()[\]{}"*-]/.test(c) ? 0.37 : c > "\u0300" && c < "\u2000" ? 0.72 : 0.57; return n; };
const GLUED = /(?<![([{]) (?![.,:;!?)\]}\/])/;   // no line starts with a mark or ends with an open bracket: such words stay together
// The lines that a text takes in a room of n font sizes, by words.
const linesAt = (text, n) => text.split("\n").reduce((sum, row) => {
  let used = 0, lines = 1;
  for (const word of row.split(GLUED)) { const size = widthOf(word); if (used && used + 0.27 + size > n) { lines++; used = size; } else used += (used ? 0.27 : 0) + size; }
  return sum + lines;
}, 0);
// The largest of the sizes at which the text stands whole in w x h. Code never wraps.
const fit = (text, w, h, sizes, mono, heavy = 1) => {
  const t = String(text), rows = t.split("\n").length, widest = mono ? Math.max(...t.split("\n").map(x => x.length)) * 0.605 : Math.max(...t.split("\n").flatMap(x => x.split(GLUED)).map(widthOf)) * heavy;
  for (const size of sizes) { const n = w * 0.97 / size, lines = mono ? rows : linesAt(t, n / heavy); if (widest <= n && high(size, lines, mono) + (/[\u0e00-\u0e7f]/.test(t) ? size * 0.35 : 0) <= h) return { size, lines, whole: true }; }
  const size = sizes[sizes.length - 1]; return { size, lines: Math.max(rows, Math.floor(h / size / 1.25)), whole: false };
};
// Where a line of code that is too wide for n letters goes on below: between two tables, at a space, after a comma or a bracket, before a method. Never in an operator, and in a text only if nothing else is left.
const breakAt = (line, n) => {
  const tables = line.lastIndexOf(" ; ", n - 2);
  if (tables > 0) return tables + 3;
  for (const inText of [false, true]) {
    let best = 0, most = 0;
    for (let i = Math.ceil(n / 3); i <= n; i++) {
      const before = line.slice(0, i), a = line[i - 1], b = line[i], open = ["'", '"', "`"].some(q => before.split(q).length % 2 === 0);
      if (!before.trim() || open !== inText) continue;
      const bonus = a === " " || b === " " ? 0.2 : inText ? -1 : /[,([{|&;:]/.test(a) && !/[*)\]}]/.test(b) || /^\.\w{3}/.test(line.slice(i)) ? 0.1 : a === "_" || /[a-z][A-Z]/.test(a + b) || a === "=" && /[^=>]/.test(b) && /[^=!<>]/.test(line[i - 2]) ? 0.01 : -1;
      if (bonus > 0 && i + bonus * n >= most) { best = i; most = i + bonus * n; }
    }
    if (best) return best;
  }
  return n;
};
const fold = (code, n) => code.split("\n").map(line => {
  const out = [];
  for (let rest = line; ;) {
    if (rest.length <= n) { out.push(rest); return out.join("\n"); }
    const at = breakAt(rest, n);
    out.push(rest.slice(0, at).trimEnd()); rest = " " + rest.slice(at).trimStart();
  }
}).join("\n");
const codeFor = (code, w, h, sizes) => {
  const folded = size => fold(code, Math.floor(w * 0.97 / (size * 0.605))), ok = (t, list) => fit(t, w, h, list, true).whole;
  for (const part of [sizes.filter(s => s >= 12), sizes.filter(s => s < 12)]) { if (part.length && ok(code, part)) return code; for (const size of part) if (size <= 13 && ok(folded(size), [size])) return folded(size); }
  return code;
};
// What the code works on, such as a small table, over the question.
const given = (v, w) => {
  const size = [13, 12, 11].find(n => fit(v.data, w, 99, [n], true).whole) ?? 11, text = fit(v.data, w, 99, [size], true).whole ? v.data : fold(v.data, Math.floor(w * 0.97 / (size * 0.605))), rows = text.split("\n").length;
  return { tall: high(size, rows, true) + 4, node: say(text, size, Normal, SOFT, { maxLines: rows, fontFamily: FontFamily.Monospace }, M.fillMaxWidth()) };
};
const firstFit = (list, w, sizes) => list.find(t => fit(t, w, 99, sizes).lines === 1) ?? list[list.length - 1];
// A piece of code in a sentence that is wider than its room goes on below, after a mark or before a dot.
const broken = (text, n) => text.split("\n").map(line => line.split(GLUED).map(word => {
  for (let out = "", rest = word; ;) {
    let at = 0, used = 0;
    for (let i = 0; i < rest.length && used <= n; i++) { used += widthOf(rest[i]) * 1.07; if (used > n) break; if (/[(),/=_:+<>-]/.test(rest[i]) && !/^[=<>!][=<>]/.test(rest.slice(i, i + 2))) at = i + 1; else if (rest[i] === "." && i) at = i; }
    if (used <= n || !at) return out + rest;
    out += rest.slice(0, at) + "\n"; rest = rest.slice(at).trimStart();
  }
}).join(" ")).join("\n");
const soft = (text, w) => broken(String(text), w * 0.97 / 11);
// The narrow font, for a word that is wider than its room.
const narrow = (text, size, w, heavy) => (Math.max(...String(text).split("\n").flatMap(x => x.split(GLUED)).map(widthOf)) * heavy * size > w * 0.97 ? { fontFamily: FontFamily.Condensed } : {});
const para = (text, w, h, sizes, weight, color, mono) => {
  const heavy = weight === Bold ? 1.07 : 1.06, words = mono ? text : soft(text, w), f = fit(words, w, h, sizes, mono, heavy);
  return say(words, f.size, weight, color, { maxLines: f.lines, ...(mono ? { fontFamily: FontFamily.Monospace } : narrow(words, f.size, w, heavy)) }, M.fillMaxWidth());
};
const row = (gap, ...kids) => Row(M, { verticalAlignment: Alignment.CenterVertically, horizontalArrangement: Arrangement.spacedBy(gap) }, kids);
const gap = n => Spacer(M.height(n));
const main = (label, name, tall, m = M.fillMaxWidth()) => Button(m.height(tall), { onClick: action(name), shape: CircleShape, colors: ButtonDefaults.buttonColors({ containerColor: PILL, contentColor: PILLINK }), contentPadding: PaddingValues({ horizontal: 10 }) }, say(label, 15, SemiBold, PILLINK));
const FLAME = "M12.6 2C13.4 6.6 19 9 19 14.8C19 18.9 15.9 22 12 22C8.1 22 5 18.9 5 14.9C5 11.9 6.6 9.7 8.3 8.1C8.5 9.9 9.2 11.1 10.4 11.6C10 8 10.7 4.6 12.6 2Z";
const flame = (v, word) => row(4, Canvas(M.size(17).semantics({ contentDescription: "Streak" }), { viewport: [24, 24] }, d => d.drawPath({ path: Path(FLAME), color: ACCENT })), say(word ? plural(v.days, "day") : v.days, 15, SemiBold));
// Today's lesson: one dot a card, the card on show with a ring.
const dotsHigh = (w, columns, most) => { const d = Math.min(most, w / (columns + 0.4 * (columns - 1))), rows = Math.ceil(TOTAL / columns); return d * (rows + 0.4 * (rows - 1)); };
const dots = (v, w, columns, most) => { const d = Math.min(most, w / (columns + 0.4 * (columns - 1)));
  return Dots(M.size(d * (columns + 0.4 * (columns - 1)), dotsHigh(w, columns, most)).semantics({ contentDescription: v.done + " of " + v.total + " cards done today" }), { data: v.dots, columns, gap: 0.4, color: ACCENT, empty: TRACK, ...(v.now === undefined ? {} : { today: v.now }) }); };

const BOLDER = WORDS ? 0.94 : 1.07;   // a word that is too wide for its room is drawn in the narrow font
const asked = (v, w, h, sizes) => {
  if (v.code) return codeFor(v.q, w, h, sizes);
  if (fit(v.q, w, h, sizes, false, 1.07).whole) return v.q;
  for (const size of sizes) if (size <= 13) { const text = broken(v.q, w * 0.97 / size); if (fit(text, w, h, [size], false, 1.07).whole) return text; }
  return v.q;
};
// The question, the day to start, or the count at the end of the day, as large as its room lets it be.
const hero = (v, w, h, most = 28, named) => {   // named: the day stands in the title already
  const sizes = [34, 28, 24, 20, 17, 15, 13, 12, 11].filter(s => s <= most);
  if (v.mode === "quiz") { const text = asked(v, w, h, sizes), f = fit(text, w, h, sizes, false, BOLDER); return WORDS && !fit(text, w, h, sizes, false, 1.07).whole ? say(text, f.size, Bold, INK, { maxLines: f.lines, fontFamily: FontFamily.Condensed }, M.fillMaxWidth()) : para(text, w, h, sizes, Bold, INK, v.code); }
  return para(v.mode === "new" ? (named ? plural(COURSE.fresh, "new " + COURSE.unit) : COURSE.name + " day " + v.lesson) : plural(v.learned, COURSE.unit) + " learned", w, h, sizes, Bold, INK);
};
const verdict = (v, size, w) => v.shown ? row(6, Icon("eye", M.size(20), { tint: INK, contentDescription: "Answer shown" }), say("Answer", size, SemiBold))
  : row(6, Icon(v.ok ? "checkCircleFilled" : "xCircle", M.size(20), { tint: v.ok ? GOOD : BAD, contentDescription: v.ok ? "Right" : "Wrong" }), say(v.ok ? (w < 150 ? "Correct" : "Correct · +10 XP") : "Not quite", size, SemiBold, v.ok ? GOOD : BAD));
// What follows an answer: the answer if it was missed, and why. Short on room: the answer alone.
const reason = (v, w, h) => {
  const sizes = [15, 13, 12, 11], holds = (t, least) => fit(soft(t, w), w, h, sizes.filter(s => s >= least), false, 1.06).whole;
  if (v.ok) return para(holds(v.why, 11) ? v.why : v.less, w, h, sizes, Normal, INK);
  const full = ["Answer: " + v.answer + "\n" + v.why, "Answer: " + v.answer + "\n" + v.less].find(t => holds(t, 12)), text = full ?? (holds("Answer: " + v.answer, 11) ? "Answer: " + v.answer : v.answer);
  return para(text, w, h, sizes, text === full ? Normal : SemiBold, INK);
};
// The lower part: 3 answers, or what follows. Its height is the same in each state.
const answers = (v, w, h, named) => {
  const space = h >= 124 ? 8 : 4, each = Math.floor((h - 2 * space) / 3), foot = h >= 140 ? 44 : h >= 116 ? 38 : 32, body = h - foot - 6, head = h >= 140 ? 17 : 15;
  const frame = (...kids) => Column(M.fillMaxWidth().height(h), kids, Spacer(M.weight(1)), v.mode === "new" ? main("Start", "start", foot) : v.mode === "done" ? main("Test again", "again", foot) : main("Next", "next", foot));
  const line = fit(COURSE.ready, w, head * 1.3, [head, 13], false, 1.06), title = line.whole ? line : fit(COURSE.ready, w, 42, [13], false, 1.06);   // on one line where it fits
  if (v.mode === "new") return frame(say(COURSE.ready, title.size, SemiBold, INK, { maxLines: title.lines }), gap(4), para((named ? "Then " : plural(COURSE.fresh, "new " + COURSE.unit) + ", then ") + plural(COURSE.test, "question"), w, body - high(title.size, title.lines) - 4, [15, 13, 12, 11], Normal, SOFT));
  if (v.mode === "done") return frame(row(6, Icon("starFilled", M.size(20), { tint: GOLD, contentDescription: "Done" }), say(firstFit(["Day " + v.lesson + " done", "All done"], w - 30, [head]), head, SemiBold)), gap(4), para("Test: " + v.score + " right" + (body >= 90 ? "\nNext lesson tomorrow" : ""), w, body - 26, [15, 13, 12], Normal, SOFT));
  if (v.answered) return frame(verdict(v, head, w), gap(4), reason(v, w, body - head - 9));
  const side = w < 110 ? 7 : w < 140 ? 10 : 14, room = w - 2 * side, sizes = [17, 15, 13, 12, 11].filter(s => each >= 44 || s < 17), one = Math.min(...v.opts.map(o => { const f = fit(o, room, high(17, 1, true), sizes, v.code); return f.whole && f.lines === 1 ? f.size : 0; }));
  const part = o => { const t = soft(o, room); return t.split("\n").length > 2 ? soft(o, room * 1.12) : t; };   // an answer has 2 lines at most
  const size = one >= 12 ? one : Math.max(one, Math.min(...v.opts.map(o => fit(v.code ? fold(o, Math.floor(room * 0.97 / 6.655)) : part(o), room, each - 2, [13, 12, 11], v.code).size))), text = o => (size === one ? o : !v.code ? part(o) : fold(o, Math.floor(room * 0.97 / (size * 0.605))));
  return Column(M.fillMaxWidth().height(h), { verticalArrangement: Arrangement.spacedBy(space) }, v.order.map(i => Box(M.fillMaxWidth().height(each).clip(CircleShape).background(PILL).clickable(action("pick", { c: i })).padding({ horizontal: side }), { contentAlignment: Alignment.CenterStart },
    say(text(v.opts[i]), size, Medium, PILLINK, { maxLines: size === one ? 1 : 2, ...(v.code ? { fontFamily: FontFamily.Monospace } : narrow(text(v.opts[i]), size, room, 1.03)) }))));
};
// This week: answers a day, a dot on a day with none.
const week = (v, tall) => {
  const days = [0, 1, 2, 3, 4, 5, 6].map(i => mondayOf(v.today) + i), got = days.map(d => v.s.log[d] ?? 0), top = Math.max(TOTAL, ...got);
  const col = (i, ...kids) => Column(M.weight(1), { horizontalAlignment: Alignment.CenterHorizontally }, kids);
  return Column(M.fillMaxWidth(), say("This week", 13, Normal, SOFT), gap(8), Row(M.fillMaxWidth().height(tall).semantics({ contentDescription: plural(got.reduce((a, b) => a + b, 0), "answer") + " this week" }), { verticalAlignment: Alignment.Bottom },
    got.map((n, i) => col(i, Box(M.size(10, Math.max(10, Math.round(n / top * tall))).background(n > 0 || days[i] === v.today ? ACCENT : TRACK, CircleShape))))), gap(6),
  Row(M.fillMaxWidth(), ["M", "T", "W", "T", "F", "S", "S"].map((l, i) => col(i, say(l, 13, days[i] === v.today ? Bold : Normal, days[i] === v.today ? INK : SOFT)))));
};
const facts = (v, short) => [[COURSE.unit + "s" + (short ? "" : " learned"), v.learned], [short ? "XP" : "XP earned", v.s.xp], ["days left", v.left]];

widget = {
  initialState: { day: null, pack: null, i: 0, pick: null, tright: 0, xp: 0, seen: 0, miss: [], log: {} },
  refreshMinutes: 60,
  timeline(ctx) { return nextMidnights(ctx.now, 3); },
  async load(ctx) {
    const s = ctx.state, today = todayOf(ctx);
    if (pk(s) && s.day === today) return;
    const lesson = nextLesson(s), r = await fetch(COURSE.url + lesson + ".json");
    if (!r.ok) throw new Error("HTTP " + r.status + " for lesson " + lesson);
    const p = await r.json(), cards = list => (Array.isArray(list) ? list : []).filter(okCard), fresh = cards(p?.new), review = cards(p?.review);
    if (!fresh.length) throw new Error("lesson " + lesson + " has no cards");
    s.pack = { lesson, of: +p.of || COURSE.of, stage: String(p.stage ?? ""), items: [...fresh.map(learnItem), ...testItems(fresh, review, s.miss, lesson * 97 + today)] };
    s.day = today; s.i = 0; s.pick = null; s.tright = 0;
  },
  actions: {
    pick(ctx, a) {
      const s = ctx.state, it = pk(s)?.items[s.i];
      if (!it || isAnswered(s)) return;
      s.pick = a?.c ?? 0; s.seen++; logTap(ctx);
      const id = idOf(it.e);
      if (s.pick === 0) { s.xp += 10; if (it.t === "t") { s.tright++; s.miss = s.miss.filter(e => idOf(e) !== id); } }
      else if (!s.miss.some(e => idOf(e) === id)) s.miss = [...s.miss, it.e].slice(-30);
    },
    reveal(ctx) { const s = ctx.state; if (!pk(s)?.items[s.i] || isAnswered(s)) return; s.pick = -1; s.seen++; logTap(ctx); },
    next(ctx) { const s = ctx.state; if (!pk(s) || !isAnswered(s)) return; s.i = Math.min(s.i + 1, s.pack.items.length); s.pick = null; },
    again(ctx) {
      const s = ctx.state; if (!pk(s)) return;
      const learn = s.pack.items.filter(x => x.t === "l");
      s.pack.items = [...learn, ...testItems(learn.map(x => x.e), [], s.miss, s.seen * 13 + 7)]; s.i = learn.length; s.pick = null; s.tright = 0;
    },
    async start(ctx) { await widget.load(ctx); },
  },
  leftOut: { small: ["pick", "reveal"], wide: ["pick", "reveal"], tall: ["reveal"], large: ["reveal"] },   // the lowest cells have no room for 3 answers: there the card is turned over
  render(ctx) {
    const W = ctx.width, H = ctx.height, v = view(ctx), E = Math.min(W, H) < 240 ? 16 : 20, w = W - 2 * E, h = H - 2 * E, quiz = v.mode === "quiz";
    const root = (...kids) => Surface({ color: GROUND, contentColor: INK }, Column(M.fillMaxSize().padding(E), kids));
    const turn = (tall, m) => v.mode === "new" ? main("Start", "start", tall, m) : v.mode === "done" ? main(W < 170 || H < 160 ? "Again" : "Test again", "again", tall, m) : v.answered ? main("Next", "next", tall, m) : main("Reveal", "reveal", tall, m);
    // The card turned over: the question over its answer.
    const tight = [13, 12, 11], data = (cw) => (quiz && v.data ? given(v, cw) : null), holdsAll = (cw, ch) => !quiz || fit(asked(v, cw, ch - (data(cw)?.tall ?? 0), tight), cw, ch - (data(cw)?.tall ?? 0), tight, v.code, BOLDER).whole;
    const card = (cw, ch) => {
      if (!quiz) return Column(M.fillMaxWidth(), hero(v, cw, ch - 20, 24), gap(4), say(v.mode === "new" ? plural(COURSE.fresh, "new " + COURSE.unit) : "Test " + v.score, 13, Normal, SOFT));
      const d = data(cw), top = d ? [d.node, gap(4)] : null;
      if (!v.answered) return holdsAll(cw, ch) ? Column(M.fillMaxWidth(), top, hero(v, cw, ch - (d?.tall ?? 0), 20)) : para("Long card: make this widget bigger to read it", cw, ch, [15, 13, 12, 11], SemiBold, SOFT);
      // The question and then the answer give way a little so that the reason fits too. A question that is too long leaves its place to it.
      const small = [15, 13, 12, 11], whyIn = tall => [v.why, v.less].find(t => fit(soft(t, cw), cw, tall, small, false, 1.06).whole), tries = [17, 13].flatMap(big => {
        const list = [17, 15, 13, 12, 11].filter(s => s <= big), answer = v.code ? codeFor(v.answer, cw, ch * 0.45, list) : soft(v.answer, cw), back = fit(answer, cw, ch * 0.45, list, v.code, 1.05), room = ch - high(back.size, back.lines, v.code) - 4 - (d?.tall ?? 0);
        return small.map(most => { const sizes = small.filter(s => s <= most), q = fit(asked(v, cw, room, sizes), cw, room, sizes, v.code, BOLDER); return { most, answer, back, room, holds: q.whole, spare: q.whole ? room - high(q.size, q.lines, v.code) - 4 : room + (d?.tall ?? 0) }; });
      });
      const { most, answer, back, room, holds, spare } = tries.find(t => t.holds && whyIn(t.spare)) ?? tries[0], why = whyIn(spare);
      return Column(M.fillMaxWidth(), holds ? [top, hero(v, cw, room, most), gap(4)] : null, say(answer, back.size, SemiBold, GOOD, { maxLines: back.lines, ...(v.code ? { fontFamily: FontFamily.Monospace } : narrow(answer, back.size, cw, 1.05)) }), why ? [gap(4), para(why, cw, spare, small, Normal, INK)] : null);
    };
    // A phone on its side: one row.
    if (W >= 250 && H < 160) return Surface({ color: GROUND, contentColor: INK }, Row(M.fillMaxSize().padding(E), { verticalAlignment: Alignment.CenterVertically, horizontalArrangement: Arrangement.spacedBy(12) }, Box(M.weight(1), card(w - 84, h)), turn(40, M.width(72))));
    // Wide: the question beside its answers.
    if (W >= 320 && H < 280) {
      const rw = Math.min(300, Math.round((w - 12) * 0.46)), lw = w - 12 - rw, dh = dotsHigh(lw, 10, 9), tall = Math.min(h, 168), d = data(lw);
      return Surface({ color: GROUND, contentColor: INK }, Row(M.fillMaxSize().padding(E), { verticalAlignment: Alignment.CenterVertically, horizontalArrangement: Arrangement.spacedBy(12) },
        Column(M.weight(1).height(tall), d ? d.node : Row(M.fillMaxWidth(), { verticalAlignment: Alignment.CenterVertically }, say("Day " + v.lesson, 15, Normal, SOFT, {}, M.weight(1)), flame(v)), gap(6), Box(M.weight(1), hero(v, lw, tall - dh - (d ? d.tall + 8 : 34), 24, true)), gap(6), dots(v, lw, 10, 9)),
        Box(M.width(rw), answers(v, rw, tall, true))));
    }
    // Small, tall and large: the question over its answers. Parts come in as the room grows.
    const small = H < 280, ah = h >= 500 ? 160 : h >= 340 ? 148 : h >= 236 ? 124 : 104, oneRow = dotsHigh(w, 15, 9) + 6;
    const columns = small ? 15 : 10, dh = dotsHigh(w, columns, 12), above = small ? 6 : 8, below = small ? 6 : 10, d = data(w);
    if (h < oneRow + (quiz ? 0 : 40) + 110 || !holdsAll(w, h - dh - above - below - ah)) {   // each card by its own length
      const path = holdsAll(w, h - oneRow - 42) || !holdsAll(w, h - 42);   // a long card takes the place of the dots
      return root(path ? [dots(v, w, 15, 9), gap(6)] : null, Box(M.weight(1), card(w, h - 42 - (path ? oneRow : 0))), gap(6), turn(36));
    }
    const room = h - dh - above - below - ah - (d?.tall ?? 0), own = quiz ? fit(asked(v, w, room, tight), w, room, tight, v.code, BOLDER) : null;   // the question comes first, then the other parts
    const least = Math.max(high(13, Math.ceil(44 / (w / 7.3 - 3))), high(13, COURSE.rows, true), own ? high(own.size, own.lines, v.code) : 0), titled = w >= 280 && h >= 330; let free = h - dh - above - least - below - ah - (d?.tall ?? 0); const has = need => free >= need && ((free -= need), true);
    const head = has(titled ? 48 : 28), sub = !d && has(22), count = !small && w >= 200, bars = !small && has(92), stats = bars && has(w >= 280 ? 52 : 76), grow = bars ? Math.min(12, Math.max(0, free - 40)) : 0, more = small || ah < 148 ? 0 : Math.min(24, Math.max(0, free - 48)); free -= grow + more;
    return root(
      head ? [titled ? Row(M.fillMaxWidth().height(36), { verticalAlignment: Alignment.CenterVertically, horizontalArrangement: Arrangement.spacedBy(12) }, Box(M.size(36).background(BOX, RoundedCornerShape(12)), { contentAlignment: Alignment.Center }, Icon(COURSE.icon, M.size(20), { tint: ACCENT })), say(COURSE.name + " · Day " + v.lesson, 17, SemiBold, INK, {}, M.weight(1)), flame(v, true))
        : Row(M.fillMaxWidth().height(20), { verticalAlignment: Alignment.CenterVertically }, say((w >= 200 ? COURSE.name + " · " : "") + "Day " + v.lesson, w < 120 && v.lesson > 99 ? 13 : 15, SemiBold, INK, {}, M.weight(1)), flame(v)), gap(titled ? 12 : 8)] : null,
      Row(M.fillMaxWidth(), { verticalAlignment: Alignment.CenterVertically }, dots(v, w, columns, count ? Math.min(12, (w - 110) / 13.6) : 12), Spacer(M.weight(1)), count ? say(v.done + " of " + v.total, 13, Normal, SOFT) : null), gap(above),
      d ? [d.node, gap(4)] : sub ? [say(!quiz ? (v.mode === "new" ? "Next lesson" : "Well done") : firstFit([v.stage ? v.stage + " · " + v.sub : v.sub, v.sub, v.stage || "Test"], w, [13]), 13, Normal, SOFT), gap(4)] : null,
      Box(M.weight(1), hero(v, w, least + free, small ? 20 : w >= 280 ? 34 : 28, head)), gap(below), answers(v, w, ah + more, head),
      bars ? [gap(16), week(v, 28 + grow)] : null,
      stats ? [gap(14), w >= 280 ? Row(M.fillMaxWidth(), facts(v).map(([label, n]) => Column(M.weight(1), say(n, 15, SemiBold), gap(4), say(label, 13, Normal, SOFT)))) : Column(M.fillMaxWidth(), { verticalArrangement: Arrangement.spacedBy(4) }, facts(v, w < 140).map(([label, n]) => Row(M.fillMaxWidth(), say(label, 13, Normal, SOFT, {}, M.weight(1)), say(n, 13, SemiBold))))] : null);
  },
  lockScreen: {
    circular: ctx => { const v = view(ctx); return Box(M.fillMaxSize().padding(4).semantics({ contentDescription: COURSE.name + ", " + v.done + " of " + v.total + " cards today" }), { contentAlignment: Alignment.Center },
      CircularProgressIndicator(M.fillMaxSize(), { progress: v.done / v.total, color: Color.White, trackColor: Color(0x40FFFFFF) }),
      Column(M.padding(8), { horizontalAlignment: Alignment.CenterHorizontally }, Icon(COURSE.icon, M.size(14)), Text(String(v.done), { fontSize: 17, fontWeight: Bold, lineHeight: 19, letterSpacing: 0 }))); },
    rectangular: ctx => { const v = view(ctx); return Column(M.fillMaxSize().padding({ horizontal: 18, vertical: 8 }), { verticalArrangement: Arrangement.Center }, Text((COURSE.short ?? COURSE.name) + " · Day " + v.lesson, { fontSize: 12, letterSpacing: 0, maxLines: 1 }), Text(v.done + " of " + v.total + " today", { fontSize: ctx.width < 150 ? 13 : 16, fontWeight: Bold, letterSpacing: 0, maxLines: 1 })); },
  },
};
