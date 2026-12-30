// Check one raw card file of the JavaScript Daily course.
//   node check_js.mjs <file.jsonl> <first lesson> <last lesson>
//   node check_js.mjs --run "<code>"          what a "js" card gives
//   node check_js.mjs --ts "<hint>" "<code>"  what a "ts" card gives
// Each line: [lesson, "unit", "kind", "hint", "question", "right", "wrong1", "wrong2", "why"]; the rules are in BRIEF.md.
// Cards run in a child process: as root on Linux it is the user nobody, without file or process access.
import fs from 'node:fs';
import { createRequire } from 'node:module';
import { spawnSync } from 'node:child_process';
const HERE = new URL('.', import.meta.url).pathname;
const ts = (() => { try { return createRequire(HERE + 'x.js')('typescript'); } catch { throw new Error('run: npm install typescript@6'); } })();

const CHILD = String.raw`
const vm = require('node:vm'), util = require('node:util');
process.on('unhandledRejection', () => {}); process.on('uncaughtException', () => {});
const show = v => util.inspect(v, { breakLength: Infinity, compact: true, depth: 5 }).replaceAll('[ ', '[').replaceAll(' ]', ']');
(async () => {
  let text = ''; process.stdin.setEncoding('utf8'); for await (const part of process.stdin) text += part;
  const all = JSON.parse(text), res = [];
  for (const code of all) {
    const out = [], r = {};
    const log = (...a) => out.push(util.format(...a));
    const c = vm.createContext({ console: { log, error: log, warn: log }, setTimeout, clearTimeout, setImmediate, queueMicrotask, structuredClone, URL, URLSearchParams, AbortController, TextEncoder, TextDecoder });
    try { const v = vm.runInContext('"use strict";void 0;' + code, c, { timeout: 1000 }); r.value = show(v); }
    catch (e) { r.error = e && e.name || String(e); }
    await new Promise(d => setTimeout(d, code.includes('setTimeout') ? 80 : 5));
    r.out = out.join(', '); res.push(r);
  }
  process.stdout.write(JSON.stringify(res)); process.exit(0);
})();`;
function runAll(codes) {
  const root = process.getuid?.() === 0 && process.platform === 'linux', shared = '/usr/local/lib/js-card-node/node';   // a Node 22 that the user nobody may run
  const node = [root && fs.existsSync(shared) ? shared : process.execPath, '--permission', '--max-old-space-size=256', '-e', CHILD];
  const [cmd, ...args] = root ? ['runuser', '-u', 'nobody', '--', ...node] : node;
  const p = spawnSync(cmd, args, { input: JSON.stringify(codes), encoding: 'utf8', timeout: 120000, cwd: '/tmp', env: { PATH: process.env.PATH }, maxBuffer: 1e8 });
  try { return JSON.parse(p.stdout); } catch { throw new Error('the runner failed: ' + (p.stderr || p.error || '').toString().slice(0, 400)); }
}
// The one answer of a card: the error's class name, else what it prints (several lines joined with ", "), else its value.
const got = r => new Set([r.error || r.out || r.value]);

const opts = { strict: true, noEmit: true, target: ts.ScriptTarget.ES2023, module: ts.ModuleKind.ESNext, lib: ['lib.es2023.d.ts', 'lib.dom.d.ts'], types: [] };
const host = ts.createCompilerHost(opts), libs = new Map(), read = host.getSourceFile.bind(host);
let current = '', old;
host.getSourceFile = (name, v) => name === 'card.ts' ? ts.createSourceFile(name, current, v, true) : libs.get(name) ?? (libs.set(name, read(name, v)), libs.get(name));
host.fileExists = (f => name => name === 'card.ts' || f(name))(host.fileExists.bind(host));
// What the type checker says: "type error" or "no error", and for a hint "Type of x?" the type of x.
function types(hint, code) {
  current = code + '\nexport {};';
  const prog = ts.createProgram(['card.ts'], opts, host, old); old = prog;
  const file = prog.getSourceFile('card.ts'), checker = prog.getTypeChecker(), bad = [...prog.getSyntacticDiagnostics(file), ...prog.getSemanticDiagnostics(file)];
  const answers = new Set([bad.length ? 'type error' : 'no error']), want = hint.match(/^Type of (\w+)\?$/)?.[1];
  let found = null;
  const walk = n => {
    if (want && n.name && ts.isIdentifier(n.name) && n.name.text === want) {
      const t = ts.isTypeAliasDeclaration(n) ? checker.getTypeFromTypeNode(n.type) : checker.getTypeAtLocation(n.name);
      const say = x => checker.typeToString(x, undefined, ts.TypeFormatFlags.NoTruncation | ts.TypeFormatFlags.InTypeAlias);
      found = t.isUnion() && t.origin ? t.types.map(say).join(' | ') : say(t);   // keyof A as its keys
    }
    ts.forEachChild(n, walk);
  };
  walk(file); if (found) answers.add(found);
  return { answers, found, why: bad.map(d => ts.flattenDiagnosticMessageText(d.messageText, ' ')).join(' / ').slice(0, 160) };
}
const strip = code => ts.transpileModule(code, { compilerOptions: { target: ts.ScriptTarget.ES2023, module: ts.ModuleKind.ESNext } }).outputText.replace(/^export \{\};\s*$/m, '');

const [a, b, c] = process.argv.slice(2);
if (a === '--run') { console.log([...got(runAll([b])[0])].join('   or   ') || '(nothing)'); process.exit(); }
if (a === '--ts') { const t = types(b, c); console.log('types:', [...t.answers].join('   or   '), t.why && '| ' + t.why, '\nvalue:', [...got(runAll([strip(c)])[0])].join('   or   ')); process.exit(); }

const first = +b, last = +c, units = JSON.parse(fs.readFileSync(HERE + 'curriculum.json')).units.map(u => u[0]);
const BANNED = /\b(require|process|globalThis|global|eval|Function|constructor\s*\.\s*constructor|fetch|XMLHttpRequest|setInterval|Math\.random|Date\.now|localStorage|document|window|while\s*\(\s*(true|1)\s*\)|for\s*\(\s*;\s*;)|new Date\(\)|\bimport\b/;
const problems = [], per = {}, cards = [];
fs.readFileSync(a, 'utf8').split('\n').forEach((line, i) => {
  if (!line.trim()) return;
  let e; try { e = JSON.parse(line); } catch (x) { return problems.push(`line ${i + 1}: not JSON (${x.message})`); }
  if (!Array.isArray(e) || e.length !== 9) return problems.push(`line ${i + 1}: needs 9 fields`);
  const [lesson, unit, kind, hint, q, right, w1, w2, why] = e, tag = `line ${i + 1} (lesson ${lesson})`, say = m => problems.push(`${tag}: ${m}`);
  if (!Number.isInteger(lesson) || lesson < first || lesson > last) return say(`lesson must be a number from ${first} to ${last}`);
  per[lesson] = (per[lesson] ?? 0) + 1;
  const u = units[Math.floor((lesson - 1) / 3)];
  if (unit !== u) say(`unit must be '${u}'`);
  for (const [n, v] of [['right', right], ['wrong1', w1], ['wrong2', w2]]) if (typeof v !== 'string' || !v.trim() || v.length > 16) say(`${n} ${JSON.stringify(v)} must be 1 to 16 characters`);
  if (new Set([right, w1, w2]).size < 3) say('the 3 answers must differ');
  if (typeof why !== 'string' || why.length < 8 || why.length > 38) say(`why must be 8 to 38 characters (${String(why).length})`);
  if (typeof q !== 'string') return say('the question must be text');
  if (kind === 'ask') { if (hint !== '') say('an ask card has the hint ""'); if (q.length > 44 || !q.endsWith('?')) say("an ask question must be <= 44 characters and end with '?'"); return; }
  if (kind !== 'js' && kind !== 'ts') return say("kind must be 'js', 'ts' or 'ask'");
  if (kind === 'js' && hint !== '') say('a js card has the hint ""');
  if (kind === 'ts' && !/^(|Compiles\?|Type of \w{1,12}\?)$/.test(hint)) say('a ts card has the hint "", "Compiles?" or "Type of x?"');
  const rows = q.split('\n');
  if (rows.length > 3 || rows.some(r => !r.trim() || r.length > 24)) return say(`code must be 1 to 3 lines of at most 24 characters: ${JSON.stringify(q)}`);
  if (BANNED.test(q)) return say(`code uses something not allowed here: ${JSON.stringify(q)}`);
  let t = null;
  if (kind === 'ts') {
    t = types(hint, q);
    if (hint === '' && t.answers.has('type error')) say(`a ts card that asks for the value must compile (${t.why}): ${JSON.stringify(q)}`);
    if (hint.startsWith('Type of') && !t.found) say(`no name for the hint ${hint} in ${JSON.stringify(q)}`);
  }
  cards.push({ say, q, kind, right, wrong: [w1, w2], t, hint, code: kind === 'ts' ? strip(q) : q });
});
const results = cards.length ? runAll(cards.map(x => x.code)) : [];
cards.forEach((x, i) => {
  const ok = x.kind === 'ts' && x.hint ? (x.hint === 'Compiles?' || x.t.answers.has('type error') ? new Set([...x.t.answers].filter(v => /error$/.test(v))) : new Set([x.t.found])) : got(results[i]);
  if (!ok.has(x.right)) x.say(`${JSON.stringify(x.q)} gives ${[...ok].join(' or ') || 'nothing'}, not ${x.right}${x.t?.why ? ' (' + x.t.why + ')' : ''}`);
  for (const w of x.wrong) if (ok.has(w)) x.say(`wrong answer ${w} is also what the code gives`);
});
for (let n = first; n <= last; n++) if (per[n] !== 10) problems.push(`lesson ${n}: has ${per[n] ?? 0} cards, needs exactly 10`);
problems.forEach(p => console.log(p));
console.log(problems.length ? `${problems.length} problems` : 'OK');
