const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const html = fs.readFileSync(path.join(__dirname, 'hcc-guide.html'), 'utf8');
const engineMatch = html.match(/<script id="hcc-engine">([\s\S]*?)<\/script>/);
assert(engineMatch, 'hcc-engine script block must exist');
assert(!html.includes('/*__TAILWIND_CSS__*/'), 'Tailwind CSS must be compiled and inlined');
assert(html.includes('.bg-indigo-600'), 'Compiled CSS must include indigo accent utility');

for (const m of html.matchAll(/<script(?![^>]*src)[^>]*>([\s\S]*?)<\/script>/g)) {
  new Function(m[1]);
}

const sandbox = {};
vm.runInNewContext(
  engineMatch[1] + '\nthis.stageHCC = stageHCC;\nthis.calcALBI = calcALBI;\nthis.HCC_PRESETS = HCC_PRESETS;\nthis.BCLC_FOOTNOTES = BCLC_FOOTNOTES;\nthis.SYSTEMIC_LINES = SYSTEMIC_LINES;\nthis.LT_CONTRA_ITEMS = LT_CONTRA_ITEMS;',
  sandbox
);
const { stageHCC, calcALBI, HCC_PRESETS, BCLC_FOOTNOTES, SYSTEMIC_LINES, LT_CONTRA_ITEMS } = sandbox;

const assertBi = (o, lbl) => {
  assert(o && typeof o.en === 'string' && o.en.length > 0, `${lbl} missing EN`);
  assert(o && typeof o.th === 'string' && o.th.length > 0, `${lbl} missing TH`);
};

// 1. Validation boundaries
for (const bad of ['', 0, -2, 36, 'abc']) {
  const r = stageHCC({ noduleCount: '1', maxSizeCm: bad, liverFunction: 'preserved', ps: '0' });
  assertBi(r.error, `error for maxSizeCm=${bad}`);
}

// 2. BCLC 0 paths (Single <= 2 cm, preserved liver function, PS 0)
const s0Abl = stageHCC({ noduleCount: '1', maxSizeCm: 1.8, liverFunction: 'preserved', ps: '0', ltCandidate0: 'no' });
assert.strictEqual(s0Abl.stage, '0');
assert.strictEqual(s0Abl.treatmentId, 'ablation-0');
assert.strictEqual(s0Abl.expectedSurvival.en, '> 5 years');
assert.strictEqual(s0Abl.modalities.length, 3);

const s0Res = stageHCC({ noduleCount: '1', maxSizeCm: 2.0, liverFunction: 'preserved', ps: '0', ltCandidate0: 'yes', portalBili: 'normal' });
assert.strictEqual(s0Res.stage, '0');
assert.strictEqual(s0Res.treatmentId, 'resection');

const s0Lt = stageHCC({ noduleCount: '1', maxSizeCm: 1.5, liverFunction: 'preserved', ps: '0', ltCandidate0: 'yes', portalBili: 'increased', ltContra: 'no' });
assert.strictEqual(s0Lt.stage, '0');
assert.strictEqual(s0Lt.treatmentId, 'transplant');

const s0AblContra = stageHCC({ noduleCount: '1', maxSizeCm: 1.5, liverFunction: 'preserved', ps: '0', ltCandidate0: 'yes', portalBili: 'increased', ltContra: 'yes' });
assert.strictEqual(s0AblContra.stage, '0');
assert.strictEqual(s0AblContra.treatmentId, 'ablation-a');

// 3. BCLC A paths (Single > 2 cm OR 2-3 nodules each <= 3 cm)
const sASingleRes = stageHCC({ noduleCount: '1', maxSizeCm: 4.5, liverFunction: 'preserved', ps: '0', portalBili: 'normal' });
assert.strictEqual(sASingleRes.stage, 'A');
assert.strictEqual(sASingleRes.treatmentId, 'resection');

const sASingleLt = stageHCC({ noduleCount: '1', maxSizeCm: 3.5, liverFunction: 'preserved', ps: '0', portalBili: 'increased', ltContra: 'no' });
assert.strictEqual(sASingleLt.stage, 'A');
assert.strictEqual(sASingleLt.treatmentId, 'transplant');

const sASingleAbl = stageHCC({ noduleCount: '1', maxSizeCm: 3.5, liverFunction: 'preserved', ps: '0', portalBili: 'increased', ltContra: 'yes' });
assert.strictEqual(sASingleAbl.stage, 'A');
assert.strictEqual(sASingleAbl.treatmentId, 'ablation-a');

const sAMultiLt = stageHCC({ noduleCount: '2-3', maxSizeCm: 3.0, liverFunction: 'preserved', ps: '0', ltContra: 'no' });
assert.strictEqual(sAMultiLt.stage, 'A');
assert.strictEqual(sAMultiLt.treatmentId, 'transplant');

const sAMultiAbl = stageHCC({ noduleCount: '2-3', maxSizeCm: 2.4, liverFunction: 'preserved', ps: '0', ltContra: 'yes' });
assert.strictEqual(sAMultiAbl.stage, 'A');
assert.strictEqual(sAMultiAbl.treatmentId, 'ablation-a');

// 4. BCLC B paths (>3 nodules OR 2-3 nodules with at least 1 > 3 cm)
const sBExtLt = stageHCC({ noduleCount: '2-3', maxSizeCm: 3.5, liverFunction: 'preserved', ps: '0', stageBSub: 'extended_lt' });
assert.strictEqual(sBExtLt.stage, 'B');
assert.strictEqual(sBExtLt.treatmentId, 'transplant');
assert.strictEqual(sBExtLt.expectedSurvival.en, '> 5 years');

const sBTace = stageHCC({ noduleCount: '>3', maxSizeCm: 2.0, liverFunction: 'preserved', ps: '0', stageBSub: 'well_defined' });
assert.strictEqual(sBTace.stage, 'B');
assert.strictEqual(sBTace.treatmentId, 'tace');
assert.strictEqual(sBTace.expectedSurvival.en, '> 2.5 years');

const sBDiffuse = stageHCC({ noduleCount: '>3', maxSizeCm: 5.0, liverFunction: 'preserved', ps: '0', stageBSub: 'diffuse' });
assert.strictEqual(sBDiffuse.stage, 'B');
assert.strictEqual(sBDiffuse.treatmentId, 'systemic');
assert.strictEqual(sBDiffuse.expectedSurvival.en, '> 2 years');

// 5. BCLC C paths (MVI, EHS, or tumor-related PS 1-2)
for (const cCase of [
  { noduleCount: '1', maxSizeCm: 1.5, mvi: true, liverFunction: 'preserved', ps: '0' },
  { noduleCount: '1', maxSizeCm: 2.5, ehs: true, liverFunction: 'preserved', ps: '0' },
  { noduleCount: '1', maxSizeCm: 2.0, mvi: false, ehs: false, liverFunction: 'preserved', ps: '1-2' }
]) {
  const r = stageHCC(cCase);
  assert.strictEqual(r.stage, 'C');
  assert.strictEqual(r.treatmentId, 'systemic');
  assert.strictEqual(r.expectedSurvival.en, '> 2 years');
}

// 6. BCLC D & Footnote (*) LT Exception
const sDPs = stageHCC({ noduleCount: '1', maxSizeCm: 1.5, liverFunction: 'preserved', ps: '3-4' });
assert.strictEqual(sDPs.stage, 'D');
assert.strictEqual(sDPs.treatmentId, 'bsc');
assert.strictEqual(sDPs.expectedSurvival.en, '< 1 year');

const sDEndStage = stageHCC({ noduleCount: '2-3', maxSizeCm: 2.5, liverFunction: 'end_stage', ps: '0', withinLtCriteria: false });
assert.strictEqual(sDEndStage.stage, 'D');
assert.strictEqual(sDEndStage.treatmentId, 'bsc');

const sDLtException = stageHCC({ noduleCount: '2-3', maxSizeCm: 2.5, liverFunction: 'end_stage', ps: '0', withinLtCriteria: true, ltContra: 'no' });
assert.strictEqual(sDLtException.ltExceptionApplied, true);
assert.strictEqual(sDLtException.treatmentId, 'transplant');
assert.strictEqual(sDLtException.expectedSurvival.en, '> 5 years');

// 7. ALBI score calculation accuracy
const albi1 = calcALBI(0.8, 4.2);
assert.strictEqual(albi1.grade, 1);
const albi2 = calcALBI(1.8, 3.2);
assert.strictEqual(albi2.grade, 2);
const albi3 = calcALBI(3.5, 2.4);
assert.strictEqual(albi3.grade, 3);
assert.strictEqual(calcALBI(0, 4.0), null);

// 8. Bilingual completeness across all presets & footnotes & systemic lines
for (const p of HCC_PRESETS) {
  const r = stageHCC(p.patch);
  assert(!r.error, `preset ${p.id} should not error`);
  assertBi(r.treatmentLabel, `preset ${p.id} treatmentLabel`);
  assertBi(r.expectedSurvival, `preset ${p.id} expectedSurvival`);
  assertBi(r.rationale, `preset ${p.id} rationale`);
  r.pathSteps.forEach((st, i) => assertBi(st, `preset ${p.id} pathStep ${i}`));
}
Object.values(BCLC_FOOTNOTES).forEach((fn) => assertBi(fn, `footnote ${fn.symbol}`));
assert.strictEqual(SYSTEMIC_LINES.firstLine.preferred.length, 4);
assert.strictEqual(SYSTEMIC_LINES.firstLine.ifNotFeasible.length, 4);
assert.strictEqual(SYSTEMIC_LINES.secondLine.postSorafenib.length, 3);

// 9. Bedside UI compliance checks
assert(!html.includes('text-[9px]'), 'Bedside UI: smallest text must be >= 10px');
assert(!/bg-slate-(?:50|100|200)\/(?:50|80)/.test(html), 'Bedside UI: avoid dark-unsafe slate opacity variants');
const appScript = html.match(/<script id="hcc-app">([\s\S]*?)<\/script>/)[1];
const clMatch = appScript.match(/const CHANGELOG = (\[[\s\S]*?\n      \]);/);
assert(clMatch, 'Bedside UI: CHANGELOG array must exist');
const changelog = new Function('return ' + clMatch[1])();
for (const e of changelog) {
  assert(e.en.length > 0 && e.en.length === e.th.length, `Bedside UI: equal EN/TH changelog counts for ${e.version}`);
}
assert(appScript.includes('data-action="toggle-theme"') && appScript.includes('title="${esc(state.theme === \'dark\''), 'Bedside UI: theme button needs aria-label + title');
assert(appScript.includes('role="dialog" aria-modal="true"'), 'Bedside UI: dialogs must be accessible');

// 10. LT contraindications checklist behavior
assert(LT_CONTRA_ITEMS.length === 10, 'LT checklist should contain 7 absolute + 3 relative items');
LT_CONTRA_ITEMS.forEach((it) => assertBi(it, `LT_CONTRA_ITEMS.${it.id}`));
const absTriggersYes = stageHCC({ noduleCount: '2-3', maxSizeCm: 2.5, liverFunction: 'preserved', ps: '0', ltContra: 'no', ltContraChecks: ['sepsis'] });
assert.strictEqual(absTriggersYes.ltContraSummary.effective, 'yes');
assert.strictEqual(absTriggersYes.treatmentId, 'ablation-a');
const relKeepsNo = stageHCC({ noduleCount: '2-3', maxSizeCm: 2.5, liverFunction: 'preserved', ps: '0', ltContra: 'no', ltContraChecks: ['frailty'] });
assert.strictEqual(relKeepsNo.ltContraSummary.effective, 'no');
assert.strictEqual(relKeepsNo.treatmentId, 'transplant');

console.log('All HCC BCLC 2025 clinical staging & Bedside UI compliance tests passed.');
