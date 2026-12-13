'use strict';

// Z — 1.77 (the user's notes and decisions 1A, 2A and 3A of 11 XII 2026): one joint campaign on land with both PSL instead of two, and the
// radical campaign „Ziemia bez wykupu” for every PPS (1A); a PPS in the cabinet that votes against the package of the cabinet or abstains
// hears the threat of the premier and can give way, leave the cabinet or lean on its organisations (2A); NPR and the Christian Democrats no
// longer decide the agreement „W obronie Republiki” (3A).
const assert = require('node:assert/strict');
const { test } = require('node:test');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const dendry = require('./helpers/dendry');
const H = require('./helpers/strategies');

const T = (y, m) => PolishRules.timeOf(y, m);
const flat = c => (c == null ? '' : typeof c === 'string' ? c : Array.isArray(c) ? c.map(flat).join('') :
  typeof c === 'object' ? flat(c.content) + (c.type === 'paragraph' || c.type === 'heading' ? '\n' : '') : String(c));
const norm = text => text.replace(/\s+/g, ' ').trim();
const choicesOf = engine => (engine.getCurrentChoices() || []).map(c => ({id: c.id, title: norm(flat(c.title)), subtitle: norm(flat(c.subtitle)), ok: c.canChoose !== false}));
const find = (engine, id) => choicesOf(engine).find(c => c.id === id);
const chooseId = (engine, id) => {
  const i = (engine.getCurrentChoices() || []).findIndex(c => c.id === id);
  assert.ok(i >= 0, 'no choice ' + id + ' among ' + choicesOf(engine).map(c => c.id).join(', '));
  engine.choose(i);
};
const page = engine => norm(flat(engine.ui.paragraphs));
const pl = fn => {
  try { return fn(); } finally { PolishRules.setLanguage('en'); }
};
const adopt = (Q, id) => { PolishRules.profileState(Q.S).seeds[id] = 20; PolishRules.profileState(Q.S).adopted.push({ id, t: Q.time }); };
const share = (S, cls) => {
  const cells = S.society.cells.filter(c => c.class_id === cls);
  const mass = cells.reduce((n, c) => n + c.mass, 0);
  return cells.reduce((n, c) => n + c.mass * c.propensity.pps, 0) / mass;
};
// A cabinet led by PSL „Piast” with PPS in it; `big` gives it a majority without PPS.
function inCabinet(Q, big = false) {
  const c = Q.S.cabinet;
  c.party = 'psl_piast';
  c.partner_ids = big ? ['psl_piast', 'zln', 'pschd', 'npr', 'pps'] : ['psl_piast', 'pps'];
  c.supporter_ids = [];
  c.pps_mode = 'member';
  c.portfolios.labor = 'pps';
  PolishGovernment.writeGovernmentMirrors(Q);
  assert.equal(PolishGovernment.majorityWithoutPPS(Q.S), big);
  return PolishProjects.newPackage(Q, { instruments: ['admin_cuts'], necessary: true, reason: 'deficit' });
}

test('1.77 (1A): jedna wspólna kampania z oboma PSL i radykalna „Ziemia bez wykupu” na karcie', () => pl(() => {
  const engine = dendry.startGame(1922, 'pl'), Q = engine.state.qualities;
  engine.goToScene('polish_party_campaign');
  const titles = choicesOf(engine).map(c => c.title);
  assert.ok(titles.includes('Ziemia bez wykupu'), 'the radical campaign is there without a characteristic');
  assert.ok(!titles.some(t => /razem z PSL/.test(t)), 'no campaign with one PSL');
  assert.ok(!titles.includes('Ziemia dla chłopów, razem z partiami chłopskimi'), 'the joint campaign needs the worker-peasant alliance');
  const radical = find(engine, 'polish_party_campaign.land_radical');
  assert.equal(radical.ok, true);
  assert.match(radical.subtitle, /^Koszt: 0 jednostek środków\. Żądamy wywłaszczenia wielkich majątków bez odszkodowania\. Bardzo popularna wśród chłopów/);
  assert.match(radical.subtitle, /Centrum PPS zaprotestuje, a prawica się zaniepokoi\.$/);
  adopt(Q, 'worker_peasant');
  engine.goToScene('polish_party_campaign');
  const joint = find(engine, 'polish_party_campaign.land_peasants');
  assert.equal(joint.title, 'Ziemia dla chłopów, razem z partiami chłopskimi');
  assert.match(joint.subtitle, /^Koszt: 0 jednostek środków\. Wspólne wiece z oboma PSL docierają do większej liczby chłopów niż nasza własna kampania\. Bardzo popularna wśród chłopów/);
  assert.match(joint.subtitle, /Nasze stosunki z PSL „Wyzwolenie” i PSL „Piast” się poprawią\. Opcja dostępna dzięki sojuszowi robotniczo-włościańskiemu\.$/);
  assert.equal(choicesOf(engine).filter(c => /razem z/.test(c.title)).length, 1, 'one joint campaign');
  // The two retired campaigns stay defined for older records but are never offered.
  for (const id of ['land_wyzwolenie', 'land_piast']) {
    assert.equal(PolishParty.issueUnlocked(Q, id), false, id);
    assert.equal(PolishParty.issueCampaignStatus(Q, id).reason, 'Tej kampanii już nie ma na karcie.');
  }
}));

test('1.77 (1A): „Ziemia bez wykupu” działa mocniej wśród chłopów niż „Ziemia dla chłopów”, ziemiaństwo jest jej bardziej przeciwne, Centrum protestuje, a prawica się niepokoi', () => {
  const plain = dendry.startGame().state.qualities, radical = dendry.startGame().state.qualities;
  const before = [plain, radical].map(Q => ({rural: share(Q.S, 'rural'), owners: share(Q.S, 'bourgeois_landowners')}));
  const mobilisation = S => (S.politics.right ? S.politics.right.mobilisation : 0) || 0;
  const centre = radical.S.actors.pps.factions.centrum.dissent, right = mobilisation(radical.S);
  PolishParty.issueCampaign(plain, 'land');
  const text = PolishParty.issueCampaign(radical, 'land_radical');
  const gain = (Q, i) => share(Q.S, 'rural') - before[i].rural, loss = (Q, i) => share(Q.S, 'bourgeois_landowners') - before[i].owners;
  assert.ok(gain(radical, 1) > gain(plain, 0) * 1.2, 'stronger among the peasants: ' + gain(radical, 1) + ' vs ' + gain(plain, 0));
  assert.ok(loss(radical, 1) < loss(plain, 0) * 2, 'much more disliked by the landowners: ' + loss(radical, 1) + ' vs ' + loss(plain, 0));
  assert.equal(radical.S.actors.pps.factions.centrum.dissent, centre + 3);
  assert.ok(mobilisation(radical.S) > right, 'the right is stirred');
  assert.match(JSON.stringify(radical.pl_party_result || text), /The Centre of PPS protests, and the right grows restless\./);
  // It is a campaign on land: it builds the worker-peasant alliance as the plain one does.
  assert.ok(PolishRules.profileState(radical.S).seeds.worker_peasant >= PolishRules.profileState(plain.S).seeds.worker_peasant);
});

test('1.77 (2A): PPS w rządzie głosuje przeciw pakietowi — premier grozi, a PPS opiera się na organizacjach; rząd bez większości bez nas ustępuje', () => pl(() => {
  const engine = dendry.startGame(1922, 'pl'), Q = engine.state.qualities, S = Q.S;
  const pkg = inCabinet(Q);
  engine.goToScene('polish_budget_package');
  assert.match(find(engine, 'polish_budget_package.refuse').subtitle, /Ponieważ jesteśmy w rządzie, premier zagrozi odwołaniem naszych ministrów\.$/);
  assert.match(find(engine, 'polish_budget_package.abstain').subtitle, /Ponieważ jesteśmy w rządzie, premier zagrozi odwołaniem naszych ministrów\.$/);
  assert.doesNotMatch(find(engine, 'polish_budget_package.support').subtitle, /zagrozi/);
  chooseId(engine, 'polish_budget_package.refuse');
  assert.match(page(engine), /Premier ostrzega, że jeśli PPS zagłosuje przeciw pakietowi, odwoła naszych ministrów, bo partia, która zasiada w rządzie, ma głosować za jego budżetem\. Bez naszych głosów rząd nie ma większości\./);
  assert.deepEqual(choicesOf(engine).map(c => c.title), ['Ustępujemy', 'Odchodzimy z rządu', 'Opieramy się na naszych organizacjach']);
  for (const c of choicesOf(engine)) assert.match(c.subtitle, /^Koszt: 0 jednostek środków\. /, c.id);
  assert.match(find(engine, 'polish_budget_package.threat_yield').subtitle, /PPS jednak głosuje za pakietem i zostaje w rządzie\. Lewica jest niezadowolona \(\+4\), a nasza wiarygodność spada\./);
  assert.match(find(engine, 'polish_budget_package.threat_leave').subtitle, /a nasi ministrowie odchodzą z rządu; Lewica jest zadowolona \(−3\), a nasza wiarygodność rośnie\. Bez naszych głosów rząd nie ma większości, więc upadnie\./);
  assert.match(find(engine, 'polish_budget_package.threat_resist').subtitle, /Rząd nie ma większości bez nas, więc premier ustąpi, a PPS zostanie w rządzie; relacja z partią premiera się pogorszy\./);
  const relation = S.actors.relations.psl_piast;
  chooseId(engine, 'polish_budget_package.threat_resist');
  assert.match(page(engine), /PPS odmawia i pokazuje siłę swoich związków i Milicji; premier ustępuje, a nasi ministrowie zostają w rządzie\. PPS głosuje przeciw pakietowi\./);
  assert.equal(PolishGovernment.ppsStance(S), 'member');
  assert.deepEqual([pkg.pps_vote, pkg.threat.choice, pkg.threat.won], ['no', 'resist', true]);
  assert.equal(S.actors.relations.psl_piast, relation - 3);
}));

test('1.77 (2A): ustępstwo, wyjście z rządu i przegrany opór; bez groźby, gdy PPS popiera rząd z zewnątrz', () => {
  // Giving way: PPS votes for the package after all.
  const Y = dendry.startGame().state.qualities;
  const ypkg = inCabinet(Y);
  const lewica = Y.S.actors.pps.factions.lewica.dissent;
  PolishProjects.budgetAnswerText(Y, 'abstain');
  assert.equal(Y.pl_bud_threat, 1);
  assert.match(Y.pl_bud_threat_intro, /^The premier warns that if PPS abstains, he will dismiss our ministers/);
  PolishProjects.budgetThreatChoose(Y, 'yield');
  assert.deepEqual([ypkg.pps_vote, ypkg.pps_answer, PolishGovernment.ppsStance(Y.S)], ['yes', 'support', 'member']);
  assert.equal(Y.S.actors.pps.factions.lewica.dissent, lewica + 4);
  assert.throws(() => PolishProjects.budgetThreatChoose(Y, 'leave'), /budgetThreatChoose/, 'one answer');
  // Leaving a cabinet with a majority without us: it governs on.
  const G = dendry.startGame().state.qualities;
  inCabinet(G, true);
  PolishProjects.budgetAnswerText(G, 'refuse');
  PolishProjects.budgetThreatView(G);
  assert.match(G.pl_bud_leave_line, /The cabinet has a majority without our votes too, so it will govern on\.$/);
  assert.match(G.pl_bud_resist_line, /will give way only if this strength frightens him; otherwise he will dismiss our ministers\.$/);
  PolishProjects.budgetThreatChoose(G, 'leave');
  assert.deepEqual([PolishGovernment.ppsStance(G.S), G.S.cabinet.status], ['opposition', 'active']);
  assert.match(G.pl_bud_result, /^PPS votes against the package, and our ministers leave the cabinet\. The cabinet governs on without us\.$/);
  // Leaning on the organisations against a cabinet with a majority without us: the roll decides.
  for (const [roll, stays] of [[0.99, false], [0, true]]) {
    const R = dendry.startGame().state.qualities;
    const pkg = inCabinet(R, true);
    PolishProjects.budgetAnswerText(R, 'refuse');
    R.S.rng.rolls['budget_threat:' + pkg.id] = roll;
    PolishProjects.budgetThreatChoose(R, 'resist');
    assert.equal(PolishGovernment.ppsStance(R.S), stays ? 'member' : 'opposition', 'roll ' + roll);
    if (!stays) assert.match(R.pl_bud_result, /^PPS refuses, but the premier does not give way and dismisses our ministers\. The cabinet governs on without us\.$/);
  }
  // No threat for a PPS that backs the cabinet from outside.
  const O = dendry.startGame().state.qualities;
  Object.assign(O.S.cabinet, { party: 'psl_piast', partner_ids: ['psl_piast'], supporter_ids: ['pps'], pps_mode: 'external_support' });
  PolishProjects.newPackage(O, { instruments: ['admin_cuts'], necessary: true, reason: 'deficit' });
  PolishProjects.budgetCrisisView(O);
  assert.doesNotMatch(O.pl_bud_refuse_line, /threaten/);
  PolishProjects.budgetAnswerText(O, 'refuse');
  assert.equal(O.pl_bud_threat, 0);
});

// The Centrolew needs the second stage of the path S (from XI 1928); the helpers follow tests/rules-chapter2s152.test.js.
function snapshot() {
  const sandbox = { window: {} };
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, '..', 'out', 'html', 'chapter2_start.js'), 'utf8'), sandbox);
  return sandbox.window.PL_CHAPTER2_START;
}
const ids = engine => (engine.getCurrentChoices() || []).map((c, i) => ({ i, id: c.id, ok: c.canChoose !== false }));
function pick(engine, prefer) {
  const open = ids(engine).filter(c => c.ok);
  for (const p of prefer) {
    const c = open.find(x => x.id && x.id.endsWith('.' + p));
    if (c) { engine.choose(c.i); return; }
  }
  engine.choose((open.find(x => !/easy_discard|later/.test(x.id || '')) || open[0]).i);
}
function playUntil(engine, prefer, until) {
  const Q = engine.state.qualities, log = console.log;
  console.log = () => {};
  try {
    for (let steps = 0; steps < 6000 && !until(Q); steps++) {
      if (engine.state.sceneId === 'main') assert.ok(H.runPath(engine, H.P.organize('industry')));
      else pick(engine, prefer);
    }
  } finally {
    console.log = log;
  }
}
const OPPOSITION = ['opposition', 'condemn', 'defend', 'refuse', 'against', 'keep_opposition'];

test('1.77 (3A): „W obronie Republiki” — NPR i chadecja nie blokują porozumienia; szerokie porozumienie bierze je bez warunku', () => {
  const engine = dendry.restoreState(snapshot());
  engine.goToScene('polish_chapter_two');
  for (let n = 0; n < 12 && engine.state.sceneId !== 'main'; n++) pick(engine, OPPOSITION);
  const Q = engine.state.qualities, S = Q.S;
  // Z — 1.87 (3B): the agreement comes on the screen as an event.
  playUntil(engine, OPPOSITION, q => engine.state.sceneId === 'polish_event_centrolew');
  Object.assign(S.actors.relations, { npr: 10, pschd: 10, psl_wyzwolenie: 60, psl_piast: 60 });
  Q.month_actions = 0;
  assert.equal(PolishSecurity.centrolewStatus(Q, 'left').available, true);
  assert.equal(PolishSecurity.centrolewStatus(Q, 'broad').available, true, 'NPR and the Christian Democrats do not block it');
  S.actors.relations.psl_piast = 40;
  assert.equal(PolishSecurity.centrolewStatus(Q, 'broad').reason, 'Relation with PSL Piast is below 55.');
  S.actors.relations.psl_piast = 60;
  // Z — 1.87 (3B): the agreement is an event on the screen.
  engine.goToScene('polish_event_centrolew');
  assert.deepEqual(choicesOf(engine).filter(c => c.ok).map(c => c.id), ['polish_event_centrolew.left', 'polish_event_centrolew.broad', 'polish_event_centrolew.without_agreement']);
  assert.match(find(engine, 'polish_event_centrolew.left').subtitle, /^Cost: 0 resources\. With PSL Wyzwolenie: a clear programme\./);
  assert.match(find(engine, 'polish_event_centrolew.broad').subtitle, /^Cost: 0 resources\. Also with PSL Piast, NPR and the Christian Democrats: more votes/);
  PolishSecurity.centrolewChoose(Q, 'broad');
  assert.deepEqual(S.chapter_two.centrolew.partners, ['psl_wyzwolenie', 'npr', 'psl_piast', 'pschd']);
  assert.match(Q.pl_c2_cl_result, /^PPS, PSL Wyzwolenie, PSL Piast, NPR and the Christian Democrats agree to defend the Republic and democracy together\.$/);
  const map = Object.values(JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'source', 'i18n', 'pl', 'scenes', 'polish_event_centrolew.scene.json'), 'utf8')).lines);
  assert.ok(map.some(v => v.startsWith('subtitle: Koszt: 0 jednostek środków. Z PSL „Wyzwolenie”: wyraźny program.')));
  assert.ok(map.some(v => v.startsWith('subtitle: Koszt: 0 jednostek środków. Także z PSL „Piast”, NPR i chadecją: więcej głosów')));
});
