// JavaScript Daily: JavaScript, then TypeScript, from zero to senior: 10 new cards a day, then a 5-question test. Missed cards come back first.
// An iPhone widget for the Claude app. Lessons: https://cdn.jsdelivr.net/gh/kivelabsfi/learning-iphone-widget@main/lessons/javascript/<day>.json (read-only).

// Days are counted as whole numbers since 1 Jan 1970 (a Thursday), in the phone's own time zone.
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

const LEFT = { frameAlign: "leading", maxWidth: "infinity" };
function P(light, dark) { return { dark, light }; }   // one colour per mode
const GROUND = P("#1B2A5A", "#0F1630"), INK = P("#FFFFFF", "#EEF2FF"), GRAY = P("#FFFFFFB3", "#EEF2FFB3"), MUTED = P("#FFFFFF9E", "#EEF2FF8C"), ACCENT = P("#7FD1FF", "#7FD1FF");
const PILL = P("#FFFFFF", "#E3E9FA"), PILLINK = P("#1B2A5A", "#0F1630"), GOOD = P("#8EE6B0", "#8EE6B0"), BAD = P("#FFB3B3", "#FFB3B3"), GOLD = "#FFD27F", TRACK = P("#FFFFFF33", "#EEF2FF33");
const t = (value, font, weight, more) => Text(String(value), { font, weight, color: INK, lineLimit: 1, ...more });
const second = (value, font, more) => t(value, font, "regular", { color: GRAY, ...more });
const main = (label, action, args, more) => Button({ action, args },
  Text(label, { font: 15, weight: "semibold", color: PILLINK, textAlign: "center", height: 40, background: INK, clip: "capsule", ...more }));
const tile = icon => Icon(icon, { font: 20, color: ACCENT, width: 36, height: 36, background: P("#2A3B73", "#1A2447"), cornerRadius: 12 });
const root = { containerBackground: GROUND, tint: ACCENT, color: INK, padding: 4, maxWidth: "infinity", maxHeight: "infinity" };
const CO = {
  js: { url: "https://cdn.jsdelivr.net/gh/kivelabsfi/learning-iphone-widget@main/lessons/javascript/", fresh: 10, test: 5, unit: "card", icon: "brackets-curly", name: "JavaScript", short: "JavaScript", ready: "New lesson ready", small: "New lesson", row: 3 },
};
const blank = () => ({ day: null, pack: null, i: 0, pick: null, right: 0, tright: 0, xp: 0, seen: 0, miss: [] });
const keyOf = () => "js";
const todayOf = ctx => dayNumber(ctx.now, ctx.timeZone);
const countOn = (s, k, day) => (s.log?.[day] ?? [])[CO[k].row] ?? 0;
const logTap = (ctx, k) => { const day = todayOf(ctx), log = ctx.state.log ?? (ctx.state.log = {}), row = log[day] ?? [0, 0]; row[CO[k].row] = (row[CO[k].row] ?? 0) + 1; log[day] = row; for (const key of Object.keys(log)) if (+key < day - 400) delete log[key]; };
const shuffle = (list, seed) => { const r = randomFrom(seed), o = list.slice(); r(); r(); for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } return o; };
const blankOut = e => String(e[6]).replace(new RegExp("\\b" + String(e[0]).replace(/[^a-z-]/gi, "") + "\\b", "i"), "___");
const idOf = (k, e) => (k === "v" ? e[0] : e[2] + (e[7] ? "|" + e[7] : ""));
// Test questions: missed first, then the pack's spaced review, then today's. Words: the phrase with a gap, 3 words. Python: the card again.
const testItems = (k, fresh, review, miss, seed) => {
  const used = new Set(), picks = [], all = [...fresh, ...review, ...miss];
  for (const e of [...miss, ...shuffle(review, seed), ...shuffle(fresh, seed + 1)]) if (picks.length < CO[k].test && !used.has(idOf(k, e))) { used.add(idOf(k, e)); picks.push(e); }
  if (k !== "v") return picks.map(e => ({ t: "t", e, o: [e[3], e[4], e[5]] }));
  return picks.map((e, i) => { const others = shuffle(all.filter(o => o[0] !== e[0]), seed + i * 7), d = [...others.filter(o => o[1] === e[1]), ...others].map(o => o[0]).filter((w, j, a) => a.indexOf(w) === j);
    return { t: "t", e, o: [e[0], d[0] ?? "none", d[1] ?? "other"] }; });
};
const learnItem = (k, e) => ({ t: "l", e, o: k === "v" ? [e[2], e[3], e[4]] : [e[3], e[4], e[5]] });
const okCard = (k, e) => Array.isArray(e) && e.length >= (k === "v" ? 8 : 7);
const nextLesson = c => (!c.pack ? 1 : c.i > 0 ? (c.pack.lesson % c.pack.of) + 1 : c.pack.lesson);
const fetchPack = async (ctx, k) => {
  const c = ctx.state[k] ?? (ctx.state[k] = blank()), today = todayOf(ctx);
  if (c.pack && c.day === today) return;
  const lesson = nextLesson(c), r = await fetch(CO[k].url + lesson + ".json");
  if (!r.ok) throw new Error("HTTP " + r.status + " for " + CO[k].short + " pack: " + (await r.text()).slice(0, 200));
  const p = await r.json(), fresh = (Array.isArray(p?.new) ? p.new : []).filter(e => okCard(k, e)), review = (Array.isArray(p?.review) ? p.review : []).filter(e => okCard(k, e));
  if (!fresh.length) throw new Error(CO[k].short + " pack " + lesson + " has no cards");
  c.pack = { lesson, of: +p.of || 1, unit: String(p.unit ?? ""), stage: String(p.stage ?? ""), items: [...fresh.map(e => learnItem(k, e)), ...testItems(k, fresh, review, c.miss ?? [], lesson * 97 + today)] };
  c.day = today; c.i = 0; c.pick = null; c.right = 0; c.tright = 0;
};

// One shape for both courses, so each family draws the same way.
const view = ctx => {
  const k = keyOf(ctx), co = CO[k], s = ctx.state, today = todayOf(ctx), c = s[k] ?? blank(), pk = c.pack, fresh = !!pk && c.day === today, items = fresh ? pk.items : [];
  const total = items.length || co.fresh + co.test, done = fresh ? Math.min(c.i + (c.pick !== null && c.pick !== undefined ? 1 : 0), total) : 0;
  const learnt = items.filter(x => x.t === "l").length || co.fresh, nTest = total - learnt, lesson = fresh ? pk.lesson : nextLesson(c), of = pk?.of ?? (k === "v" ? 164 : 120);
  const learned = (lesson - 1) * co.fresh + Math.min(done, learnt), it = fresh ? items[c.i] : null, e = it?.e ?? [], test = it?.t === "t";
  const answered = c.pick !== null && c.pick !== undefined, ok = c.pick === 0, mode = !fresh ? "new" : !it ? "done" : "quiz", testNo = "Test " + (c.i - learnt + 1) + " of " + nTest;
  const base = { k, co, today, mode, lesson, of, learned, answered, ok, shown: c.pick === -1, opts: it?.o ?? ["", "", ""], order: shuffle([0, 1, 2], lesson * 131 + c.i * 7 + 3),
    head: "Day " + lesson, long: co.name + " · Day " + lesson, goal: total, done, test: c.tright + " of " + nTest, top: learned + " of " + of * co.fresh + " " + co.unit + "s",
    dots: Array.from({ length: total }, (_, j) => (j < done ? (items[j]?.t === "t" ? 0.55 : 1) : 0)), line: done + " of " + total + " today",
    st: streakOf(x => countOn(s, k, x) >= co.fresh + co.test, today),
    stats: [[co.unit + "s", String(learned)], ["earned", c.xp + " XP"], ["test today", fresh && c.i > learnt ? c.tright + " of " + nTest : "—"]] };
  if (k === "v") return { ...base, kind: test ? "phrase" : "word", q: test ? blankOut(e) : e[0], sub: test ? testNo : e[1], say: test ? e[0] : e[2],
    mid: (ok ? "" : "Answer: ") + (test ? e[0] : e[2]) + " · " + e[5], big: (test ? e[0] : e[2]) + " · " + e[5], long2: test ? e[2] : "“" + e[6] + "”", lines2: 1 };
  return { ...base, kind: e[1] === "code" ? "code" : "ask", q: e[2] ?? "", data: e[7] ?? "", ql: String(e[2] ?? "").split("\n").length, sub: e[7] ? e[7] : test ? testNo : (pk?.stage ? pk.stage + " · " : "") + (e[0] ?? ""), say: e[3],
    mid: ok ? e[6] : "Answer: " + e[3], big: "Answer: " + e[3], long2: e[6], lines2: 2 };
};

const choice = (k, i, label, h, lines, code) => Button({ action: "pick", args: { k, c: i } },
  Text(label, { font: h >= 40 ? 15 : 13, weight: "semibold", color: PILLINK, lineLimit: lines, minScale: 0.75, design: code ? "monospaced" : undefined, padding: { horizontal: 12 }, height: h, ...LEFT, background: PILL, cornerRadius: h / 2 }));
const verdict = (v, font) => v.shown ? HStack({ spacing: 6 }, Icon("eye", { font: 17, color: INK, label: "Answer shown" }), t("Answer shown", font, "semibold"))
  : HStack({ spacing: 6 }, Icon(v.ok ? "check-circle" : "x-circle", { font: 17, style: "fill", color: v.ok ? GOOD : BAD, label: v.ok ? "Correct" : "Wrong" }),
    t(v.ok ? "Correct · +10 XP" : "Not quite", font, "semibold", { color: v.ok ? GOOD : BAD }));
const goalDots = (data, w) => { const goal = data.length, cols = Math.min(goal, 10), rows = Math.ceil(goal / cols), n = cols + 0.4 * (cols - 1), d = Math.min(12, w / n);
  return Dots({ data, columns: cols, gap: 0.4, color: ACCENT, empty: TRACK, width: d * n, height: d * (rows + 0.4 * (rows - 1)) }); };
const next = (k, o = {}) => main("Next", "next", { k }, { maxWidth: "infinity", ...o });
const start = (o = {}) => main("Start", "start", undefined, { maxWidth: "infinity", ...o });
const again = (k, o = {}) => main("Test again", "again", { k }, { maxWidth: "infinity", ...o });
const flame = (n, font, word) => HStack({ spacing: 4 }, Icon("fire", { font: 17, style: "fill", color: ACCENT, label: "Streak" }), t(word ? plural(n, "day") : String(n), font, "semibold", { fixedSize: true }));
const question = (v, size, o = {}) => v.kind === "code" ? t(v.q, size === "l" ? 17 : 13, "semibold", { design: "monospaced", lineLimit: Math.min(3, String(v.q).split("\n").length), minScale: size === "l" ? 0.75 : 0.5, ...LEFT, frameAlign: "topLeading", ...o })
  : v.kind === "ask" ? t(v.q, size === "l" ? 17 : 13, "semibold", { lineLimit: size === "l" ? 2 : 3, minScale: 0.75, ...LEFT, frameAlign: "topLeading", ...o })
  : v.kind === "phrase" ? t(v.q, size === "l" ? 20 : 13, "semibold", { lineLimit: size === "l" ? 2 : 3, ...LEFT, frameAlign: "topLeading", ...o })
  : t(v.q, size === "l" ? 28 : size === "m" ? 20 : 17, "bold", { minScale: 0.6, accentable: true, ...LEFT, frameAlign: "topLeading", ...o });

// The quiz in large, extra large and the wide iPad size: header, today's dots, the card, then 3 choices or the result.
const quiz = (v, w, o = {}) => {
  const box = { align: "leading", spacing: 0, height: 140, ...LEFT };
  const region = v.mode === "new" ? VStack(box, t(v.co.ready, 17, "semibold"), second(v.co.fresh + " new " + v.co.unit + "s, then a " + v.co.test + "-question test", 15, { padding: { top: 6 }, lineLimit: 2, ...LEFT }), Spacer({ minLength: 8 }), start())
    : v.mode === "done" ? VStack(box, HStack({ spacing: 6 }, Icon("trophy", { font: 17, style: "fill", color: GOLD, label: "Done" }), t("Day " + v.lesson + " done", 17, "semibold")),
      second("Test: " + v.test + " right", 15, { padding: { top: 6 } }), second("Next lesson tomorrow", 15, { padding: { top: 4 } }), Spacer({ minLength: 8 }), again(v.k))
    : v.answered ? VStack(box, verdict(v, 17), t(v.big, 15, "semibold", { padding: { top: 8 }, lineLimit: v.lines2 === 2 ? 1 : 2, ...LEFT }),
      second(v.long2, 15, { lineLimit: v.lines2, padding: { top: 4 }, ...LEFT }), Spacer({ minLength: 8 }), next(v.k))
    : VStack({ spacing: 10, height: 140 }, v.order.map(i => choice(v.k, i, v.opts[i], 40, 1, v.kind === "code")));
  const label = v.mode === "new" ? "Next lesson" : v.mode === "done" ? v.co.unit[0].toUpperCase() + v.co.unit.slice(1) + "s learned" : v.sub, hero = v.mode === "quiz" ? question(v, "l", { height: v.kind === "code" && v.ql > 2 ? 66 : 48 })
    : t(v.mode === "new" ? "Day " + v.lesson : v.learned + " of " + v.of * v.co.fresh, 28, "bold", { height: 48, ...LEFT, frameAlign: "topLeading" });
  return VStack({ align: "leading", spacing: 0, width: w, ...o },
    HStack({ spacing: 12, height: 36 }, tile(v.co.icon), t(v.long, 17, "semibold", LEFT), flame(v.st, 15, true)),
    HStack({ spacing: 12, padding: { top: 12 } }, goalDots(v.dots, Math.min(110, w - 200)), Spacer({ minLength: 0 }), second(v.top, 13, { fixedSize: true })),
    second(label, 15, { padding: { top: v.mode === "quiz" && v.ql > 2 ? 8 : 16 }, design: v.mode === "quiz" && v.data ? "monospaced" : undefined, minScale: 0.8 }), hero, Spacer({ minLength: 10 }), region);
};
const week = (v, s, w, h) => {
  const days = [0, 1, 2, 3, 4, 5, 6].map(i => mondayOf(v.today) + i), vals = days.map(d => countOn(s, v.k, d)), top = Math.max(1, ...vals), col = w / 7, bw = Math.min(14, col * 0.5);
  return VStack({ align: "leading", spacing: 6 },
    HStack({ spacing: 0, height: h }, days.map((d, i) => ZStack({ align: "bottom", width: col, height: h }, Capsule({ fill: vals[i] > 0 ? ACCENT : TRACK, width: bw, height: Math.max(bw, vals[i] / top * h), label: vals[i] + " answered" })))),
    HStack({ spacing: 0 }, ["M", "T", "W", "T", "F", "S", "S"].map((l, i) => t(l, 13, days[i] === v.today ? "bold" : "regular", { color: days[i] === v.today ? INK : MUTED, width: col, textAlign: "center" }))));
};
const stats = v => HStack({ spacing: 12 }, v.stats.map(([label, value]) => VStack({ align: "leading", spacing: 4, ...LEFT }, second(label, 13), t(value, 15, "semibold"))));
const courseOf = a => (Object.hasOwn(CO, a?.k ?? "") ? a.k : "v");

widget = {
  layout: 2,
  initialState: { js: blank(), log: {} },
  refreshMinutes: 60,
  timeline(ctx) { return nextMidnights(ctx.now, 3); },
  async load(ctx) {
    await fetchPack(ctx, "js");
  },
  leftOut: { small: ["pick"], medium: ["reveal"], large: ["reveal"], extraLarge: ["reveal"] },
  actions: {
    pick(ctx, a) {
      const k = courseOf(a), c = ctx.state[k], it = c?.pack?.items?.[c.i];
      if (!it || (c.pick !== null && c.pick !== undefined)) return;
      c.pick = a?.c ?? 0; c.seen++; logTap(ctx, k);
      const id = idOf(k, it.e);
      if (c.pick === 0) { c.xp += 10; c.right++; if (it.t === "t") { c.tright++; c.miss = c.miss.filter(e => idOf(k, e) !== id); } }
      else if (!c.miss.some(e => idOf(k, e) === id)) c.miss = [...c.miss, it.e].slice(-30);
    },
    reveal(ctx, a) {
      const k = courseOf(a), c = ctx.state[k];
      if (!c?.pack?.items?.[c.i] || (c.pick !== null && c.pick !== undefined)) return;
      c.pick = -1; c.seen++; logTap(ctx, k);
    },
    next(ctx, a) { const c = ctx.state[courseOf(a)]; if (!c?.pack) return; c.i = Math.min(c.i + 1, c.pack.items.length); c.pick = null; },
    again(ctx, a) {
      const k = courseOf(a), c = ctx.state[k]; if (!c?.pack) return;
      const learn = c.pack.items.filter(x => x.t === "l");
      c.pack.items = [...learn, ...testItems(k, learn.map(x => x.e), [], c.miss, c.seen * 13 + 7)]; c.i = learn.length; c.pick = null; c.tright = 0;
    },
    async start(ctx) { await widget.load(ctx); },
  },
  render(ctx) {
    const f = ctx.family, v = view(ctx), code = v.kind === "code";
    if (f === "small") {
      if (v.mode !== "quiz") return VStack({ ...root, align: "leading", spacing: 0 }, t(v.mode === "new" ? v.co.short + " · Day " + v.lesson : "Day " + v.lesson + " done", 17, "bold", { minScale: 0.7, ...LEFT }),
        second(v.mode === "new" ? v.co.small : "Test " + v.test, 15, { padding: { top: 4 }, ...LEFT }), Spacer({ minLength: 8 }),
        VStack({ margin: { horizontal: -4, bottom: -4 } }, v.mode === "new" ? start({ height: 36 }) : again(v.k, { height: 36 })));
      const say = v.answered ? t(v.say, 15, "semibold", { color: GOOD, lineLimit: 2, minScale: 0.7, design: code ? "monospaced" : undefined, ...LEFT }) : v.data ? second(v.data, 13, { lineLimit: 2, minScale: 0.7, design: "monospaced", ...LEFT }) : second(v.line, 15, LEFT);
      return VStack({ ...root, align: "leading", spacing: 0 }, question(v, "s"), VStack({ ...LEFT, frameAlign: "topLeading", padding: { top: 4 } }, say), Spacer({ minLength: 8 }),
        VStack({ margin: { horizontal: -4, bottom: -4 } }, v.answered ? next(v.k, { height: 36 }) : main("Reveal", "reveal", { k: v.k }, { maxWidth: "infinity", height: 36 })));
    }
    if (f === "medium") {
      const ask = v.mode === "quiz" && v.kind === "ask", data = v.mode === "quiz" && !!v.data, long = v.kind === "code" && v.ql > 2, q = v.mode === "quiz" ? question(v, "m", { height: ask || data || long ? 64 : 50, padding: { top: 6 } })
        : t(v.mode === "new" ? "Day " + v.lesson : plural(v.learned, v.co.unit), 20, "bold", { height: 50, ...LEFT, frameAlign: "topLeading", padding: { top: 6 } });
      const lw = (data || v.k === "js") && v.kind === "code" && !v.answered && v.mode === "quiz" ? (v.k === "js" ? 166 : 186) : 118, left = VStack({ align: "leading", spacing: 0, width: lw, maxHeight: "infinity" },
        data ? second(v.data, 13, { lineLimit: 2, minScale: 0.7, design: "monospaced", ...LEFT }) : HStack({ spacing: 4 }, t(v.head, 15, "semibold", { color: GRAY }), Spacer({ minLength: 4 }), flame(v.st, 15)),
        q, Spacer({ minLength: 4 }), ask || data || (long && v.mode === "quiz") ? null : goalDots(v.dots, 118));
      const box = { align: "leading", spacing: 4, height: 112, ...LEFT }, edge = b => VStack({ margin: { trailing: -4 } }, b);
      const right = v.mode === "new" ? VStack(box, t(v.co.ready, 15, "semibold"), second(v.co.fresh + " new, " + v.co.test + " test", 13), Spacer({ minLength: 4 }), edge(start({ height: 36 })))
        : v.mode === "done" ? VStack(box, HStack({ spacing: 6 }, Icon("trophy", { font: 17, style: "fill", color: GOLD, label: "Done" }), t("Day " + v.lesson + " done", 15, "semibold")),
          second("Test: " + v.test + " right", 13), Spacer({ minLength: 4 }), edge(again(v.k, { height: 36 })))
        : v.answered ? VStack(box, verdict(v, 15), second(v.mid, 13, { lineLimit: 2, ...LEFT }), Spacer({ minLength: 4 }), edge(next(v.k, { height: 36 })))
        : VStack({ spacing: 8, height: 112, ...LEFT, margin: { trailing: -4 } }, v.order.map(i => choice(v.k, i, v.opts[i], 32, 1, code)));
      return HStack({ ...root, spacing: 12 }, left, right);
    }
    const w = ctx.width - 40, s = ctx.state;
    if (f === "extraWide") {
      const colW = (w - 32) / 2;
      return HStack({ ...root, spacing: 32, align: "top" }, quiz(v, colW, { maxHeight: "infinity" }),
        VStack({ align: "leading", spacing: 0, width: colW, maxHeight: "infinity" }, t("This week", 17, "semibold", { height: 36 }), Spacer({ minLength: 8, maxHeight: 8 }), week(v, s, colW, 104),
          Spacer({ minLength: 16, maxHeight: 16 }), stats(v), Spacer({ minLength: 16 }), second("Day " + v.lesson + " of " + v.of, 13),
          ZStack({ align: "leading", padding: { top: 6 } }, Capsule({ fill: TRACK, width: colW, height: 10 }), Capsule({ fill: ACCENT, width: Math.max(10, v.lesson / v.of * colW), height: 10 }))));
    }
    if (f === "extraLarge") return VStack({ ...root, align: "leading", spacing: 0 }, quiz(v, w, { height: 312 }), Spacer({ minLength: 12 }),
      t("This week", 17, "semibold"), Spacer({ minLength: 8, maxHeight: 8 }), week(v, s, w, 72), Spacer({ minLength: 20, maxHeight: 20 }), stats(v));
    return VStack({ ...root, align: "leading", spacing: 0 }, quiz(v, w, { maxHeight: "infinity" }));
  },
  extraWide: ctx => widget.render(ctx),
  lockScreen: {
    circular: ctx => { const v = view(ctx); return Gauge({ value: Math.min(v.done, v.goal), min: 0, max: v.goal, valueLabel: String(v.done), label: "Today", style: "circularCapacity" }); },
    rectangular: ctx => { const v = view(ctx); return VStack({ align: "leading", spacing: 0, maxWidth: "infinity", frameAlign: "leading" },
      Text(v.long, { font: 15, weight: "semibold", lineLimit: 1, minScale: 0.6 }), Text(v.done + " of " + v.goal + " today · " + plural(v.st, "day"), { font: 15, lineLimit: 1, minScale: 0.6 }),
      Progress({ value: Math.min(v.done, v.goal), total: v.goal })); },
    inline: ctx => { const v = view(ctx); return Text(v.co.short + ": " + v.done + " of " + v.goal + " today", { lineLimit: 1 }); },
  },
};
