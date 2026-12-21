global.window = {}; global.NEXUS = window.NEXUS = {};
const root = require('path').join(__dirname, '../js/content/');
['core.js','worlds-a.js','worlds-b.js','hints.js'].forEach(f => require(root + f));
const N = window.NEXUS, errs = [];
const codexIds = new Set(N.codexEntries.map(e => e.id));
const outcomes = new Set(N.outcomes.map(o => o.id));
const ids = new Set(); const usedCodex = new Set();
const types = new Set(['choice','decide','classify','order','numeric','chain','zones','scaling','serverless','pool','lag','quorum','gatekeeper','recoveryClock','partitions','scanBuilder','bench','sandbox','justify','spill','festival','mirrors']);
N.content.allMissions().forEach(({w, m}) => {
  if (ids.has(m.id)) errs.push('dup id ' + m.id); ids.add(m.id);
  if (!outcomes.has(m.outcome)) errs.push(m.id + ' bad outcome');
  if (!m.slides || !m.slides.length) errs.push(m.id + ' no slides');
  (m.codex || []).forEach(c => { usedCodex.add(c); if (!codexIds.has(c)) errs.push(m.id + ' unknown codex ' + c); });
  if (!m.challenge && !m.check) errs.push(m.id + ' no check');
  const checkOpts = (o, where) => { const n = o.filter(x => x.ok).length; if (n !== 1) errs.push(where + ' has ' + n + ' correct options'); o.forEach(x => { if (!x.why) errs.push(where + ' option without why'); }); };
  if (m.check) checkOpts(m.check.options, m.id + ' check');
  m.practice.forEach((p, i) => {
    const where = m.id + ' part ' + (i + 1);
    if (!types.has(p.type)) errs.push(where + ' unknown type ' + p.type);
    if (!p.goal) errs.push(where + ' no goal');
    if (!p.hint && !m.hint) errs.push(where + ' no hint');
    if (p.type === 'choice') checkOpts(p.options, where);
    if (p.type === 'chain') p.steps.forEach((s, j) => checkOpts(s.options, where + ' step ' + j));
    if (p.type === 'decide' || p.type === 'classify' || p.type === 'justify') p.items.forEach((it, j) => {
      const opts = it.options || p.buckets; if (!(it.answer >= 0 && it.answer < opts.length)) errs.push(where + ' item ' + j + ' bad answer');
      if (!it.why) errs.push(where + ' item ' + j + ' no why');
    });
    if (p.type === 'order') { const s = [...p.start].sort().join(); if (s !== p.steps.map((_, k) => k).sort().join()) errs.push(where + ' bad start'); }
    if (p.type === 'numeric') p.fields.forEach(f => { if (typeof f.answer !== 'number' || !f.why) errs.push(where + ' bad field'); });
    if (p.type === 'lag') p.items.forEach(it => { if (!(it.answer === 0 || it.answer === 1)) errs.push(where + ' lag answer'); });
    if (p.type === 'recoveryClock') p.scenarios.forEach(sc => { if (sc.options.filter(o => o.best).length !== 1) errs.push(where + ' scenario best'); });
  });
});
codexIds.forEach(c => { if (!usedCodex.has(c)) errs.push('codex entry never taught: ' + c); });

// Course figures, recomputed independently
const approx = (a, b, t) => Math.abs(a - b) <= t;
const perDay = 2000 * 24 * 60, bytes = perDay * 500;
const facts = [
  ['records/day 2.88M', approx(perDay / 1e6, 2.88, 1e-9)],
  ['1.44 GB/day', approx(bytes / 1e9, 1.44, 1e-9)],
  ['1.05 billion/yr', approx(perDay * 365 / 1e9, 1.0512, 1e-9)],
  ['525.6 GB/yr', approx(bytes * 365 / 1e9, 525.6, 1e-6)],
  ['33.3 writes/s', approx(perDay / 86400, 33.333, 1e-3)],
  ['peak 60x', approx(2000 / (perDay / 86400), 60, 1e-9)],
  ['weighted 5.6', approx((10 * 2 + 90 * 6) / 100, 5.6, 1e-12)],
  ['naive 4', (2 + 6) / 2 === 4],
  ['1TB@100Mbps 80000 s', 8e12 / 1e8 === 80000],
  ['22.2 h', approx(8e12 / 1e8 / 3600, 22.2, 0.05)],
  ['2.2 h', approx(8e12 / 1e9 / 3600, 2.2, 0.03)],
  ['RPO gap 5', 14 * 60 - (13 * 60 + 55) === 5],
  ['RTO 18', (14 * 60 + 18) - 14 * 60 === 18],
  ['scan 3000 vs 150 = 95%', approx((3000 - 150) / 3000 * 100, 95, 1e-9)],
  ['aurora 6 copies', 2 * 3 === 6],
];
facts.forEach(([n, ok]) => { if (!ok) errs.push('fact failed: ' + n); });
console.log('missions:', ids.size, ' codex:', codexIds.size, ' facts:', facts.length);
console.log(errs.length ? errs.join('\n') : 'ALL CONTENT CHECKS PASSED');
process.exit(errs.length ? 1 : 0);
