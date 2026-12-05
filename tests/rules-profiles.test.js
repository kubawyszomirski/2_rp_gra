const assert = require('node:assert/strict');
const { test, beforeEach, afterEach } = require('node:test');
const dendry = require('./helpers/dendry');

// Z — 1.07 (the user's decisions of 7–8 XI 2026): the characteristics of the party; each working one changes other cards. Z — 1.41
// (decisions C1A, C2, C3B, C4A and D1A–D4A of 28 XI 2026): they work by themselves above a threshold, fade without matching decisions,
// lose to their opposites; an announced line feeds them every month; no congress. The views: the Party tab, the Overview, the Library,
// the report. Z — 1.57 (decisions 1A–8A of 4 XII 2026): five scales with a pole at each end, no limit of three.
let errors = [];
beforeEach(() => { errors = dendry.watchEngineErrors(); });
afterEach(() => assert.deepEqual(errors, [], 'Dendry must not swallow script or condition errors'));

function game(lang) {
  return dendry.startGame(1922, lang).state.qualities;
}
function free(Q) {
  if (Q.S.turn.pending) { Q.S.turn.pending.phase = 'settled'; Q.S.turn.pending = null; }
  Q.month_actions = 0;
}
const R = () => globalThis.PolishRules, P = () => globalThis.PolishParty;
const plainText = x => (x == null ? '' : typeof x === 'string' ? x : Array.isArray(x) ? x.map(plainText).join('') : plainText(x.content));
// A working characteristic in a fixture: its indicator well above the threshold, so that no refresh drops it.
function work(Q, id) {
  R().profileState(Q.S).seeds[id] = 20;
  R().profileRefresh(Q, 'fixture');
}

test('Skale 1.57: a decision moves the marker of its scale, first out of the opposite side; a pole works from 10 and stops below 7; no congress', () => {
  const Q = game();
  const S = Q.S, f = S.actors.pps.factions;
  const state = R().profileState(S);
  assert.deepEqual(Object.keys(state.seeds), R().PROFILE_IDS);
  assert.deepEqual(R().PROFILE_SCALES.map(s => [s.left, s.right]), [['radicalism', 'reformism'], ['parliamentarism', 'militarism'],
    ['nationalism', 'federalism'], ['urban', 'worker_peasant'], ['etatism', 'unionism']]);
  assert.ok(R().PROFILE_IDS.every(id => state.seeds[id] === 0), 'every marker starts in the middle (6A)');
  S.actors.pps.strategy.direction = 'parliamentary_socialism';
  assert.equal(R().seedProfile(Q, 'reformism', 2, 'fixture'), 2, 'no multiplier of the line any more');
  state.seeds.radicalism = 5;
  assert.equal(R().seedProfile(Q, 'reformism', 2, 'fixture'), 2);
  assert.deepEqual([state.seeds.reformism, state.seeds.radicalism], [0, 1], 'the marker first leaves the side of radicalism');
  // The party's own decisions build it: building a union branch builds unionism; strike action is part of unionism (1A).
  free(Q);
  S.party_orgs.cash = 5;
  P().organizationsChoose(Q, ['union_organize_industry'], 'party.union_investments');
  assert.equal(state.seeds.unionism, 2);
  assert.equal(R().seedProfile(Q, 'strike_action', 1, 'fixture'), 1);
  assert.equal(state.seeds.unionism, 3);
  assert.equal(state.seeds.strike_action, undefined);
  for (const id of ['centrum', 'lewica', 'pilsudczycy']) f[id].dissent = 20;
  const centrum = f.centrum.strength;
  R().seedProfile(Q, 'unionism', 6.9, 'fixture');
  assert.equal(R().profileActive(S, 'unionism'), false, 'below the threshold');
  R().seedProfile(Q, 'unionism', 0.1, 'fixture');
  assert.equal(R().profileActive(S, 'unionism'), true, 'from the threshold it works at once');
  assert.ok(f.centrum.strength > centrum, 'the patron grows stronger');
  assert.equal(f.lewica.dissent, 25, 'the Left finds it too cautious (+5)');
  assert.deepEqual(state.changes.at(-1), { t: Q.time, id: 'unionism', on: true, cause: 'fixture' });
  state.seeds.unionism = 7.5;
  R().profileRefresh(Q);
  assert.equal(R().profileActive(S, 'unionism'), true, 'it keeps working down to 7');
  state.seeds.unionism = 6.9;
  R().profileRefresh(Q);
  assert.equal(R().profileActive(S, 'unionism'), false);
  assert.equal(state.dropped.at(-1).reason, 'faded');
  // Pushed across the middle: the opposite pole takes over the scale.
  state.seeds.unionism = 12;
  R().profileRefresh(Q);
  assert.equal(R().seedProfile(Q, 'etatism', 15, 'fixture'), 15);
  assert.deepEqual([state.seeds.unionism, state.seeds.etatism], [0, 3]);
  assert.equal(R().profileActive(S, 'unionism'), false);
  assert.equal(state.dropped.at(-1).reason, 'reversed');
  assert.equal(P().congressAvailable(Q), false, 'Z — 1.41 (decision D4A): no congress card');
});

test('Bez limitu 1.57: each scale works on its own, so more than three poles work; two poles of one scale cancel out', () => {
  const Q = game();
  const S = Q.S, seeds = R().profileState(S).seeds;
  Object.assign(seeds, { unionism: 15, federalism: 12, parliamentarism: 11, worker_peasant: 10.5 });
  R().profileRefresh(Q);
  assert.deepEqual(R().profileState(S).adopted.map(a => a.id).sort(), ['federalism', 'parliamentarism', 'unionism', 'worker_peasant']);
  assert.equal(R().PROFILE_MAX, 5);
  const X = game(), xs = R().profileState(X.S).seeds;
  Object.assign(xs, { reformism: 12, radicalism: 14 });
  R().profileRefresh(X);
  assert.deepEqual(R().profileState(X.S).adopted, [], 'the marker stands near the middle');
  assert.deepEqual([xs.reformism, xs.radicalism], [0, 2]);
});

test('Stary zapis 1.57: strike action joins unionism, the two poles of a scale are set against each other, the new poles start at zero', () => {
  const Q = game();
  const S = Q.S;
  S.actors.pps.profile = { seeds: { unionism: 8, worker_peasant: 3, federalism: 12, parliamentarism: 9, strike_action: 12, militarism: 2, reformism: 16, radicalism: 4 },
    adopted: [{ id: 'strike_action', t: 5 }, { id: 'reformism', t: 3 }, { id: 'federalism', t: 4 }], dropped: [], congresses: [], log: [] };
  assert.equal(R().profileActive(S, 'unionism'), true, 'read through the old name');
  const state = R().profileState(S);
  assert.equal(state.scales, 1);
  assert.equal(state.seeds.strike_action, undefined);
  assert.deepEqual(R().PROFILE_IDS.map(id => state.seeds[id]), [0, 12, 7, 0, 0, 12, 0, 3, 0, 12]);
  assert.deepEqual(state.adopted, [{ id: 'unionism', t: 5 }, { id: 'reformism', t: 3 }, { id: 'federalism', t: 4 }]);
  R().profileRefresh(Q);
  assert.deepEqual(state.adopted.map(a => a.id), ['unionism', 'reformism', 'federalism'], 'parliamentarism (7) is below the threshold');
});

test('Miesiąc 1.41: an indicator loses half in a year and a half; the opening line feeds nothing, an announced line feeds it every month', () => {
  const Q = game();
  const S = Q.S, seeds = R().profileState(S).seeds;
  seeds.federalism = 8;
  for (let i = 0; i < 18; i++) R().profileSettle(Q);
  assert.ok(Math.abs(seeds.federalism - 4) < 0.05, 'half in 18 months: ' + seeds.federalism);
  assert.deepEqual(R().profileLineFeeds(S), [], 'the opening line of 1922 feeds nothing');
  free(Q);
  P().stanceChoose(Q, 'direction', 'parliamentary_socialism'); // a confirmation announces it
  assert.deepEqual(R().profileLineFeeds(S).sort(), ['parliamentarism', 'reformism']);
  seeds.militarism = 5;
  R().profileSettle(Q);
  // The card Political direction builds two characteristics, so each takes half of the monthly feed (the user's decision of 28 XI 2026).
  // Z — 1.57: the feed of parliamentarism first moves the marker out of the side of militarism.
  assert.deepEqual([seeds.parliamentarism, seeds.reformism], [0, 0.38], 'half each');
  assert.ok(seeds.militarism > 4.4 && seeds.militarism < 4.5, 'the opposite fades and loses: ' + seeds.militarism);
  for (let i = 0; i < 60; i++) R().profileSettle(Q);
  assert.ok(!R().profileActive(S, 'parliamentarism') && seeds.parliamentarism > 7, 'the direction alone stays below the threshold: ' + seeds.parliamentarism);
  // A card of one characteristic feeds it whole: the form of power alone reaches the threshold in about a year and a half.
  const F = game(), fs = R().profileState(F.S).seeds;
  free(F);
  P().stanceChoose(F, 'form_of_power', 'parliamentarism');
  for (let i = 0; i < 20; i++) R().profileSettle(F);
  assert.ok(R().profileActive(F.S, 'parliamentarism'), 'one characteristic, the whole feed: ' + fs.parliamentarism);
});

// Z — 1.33 (decisions D1B and D2A of 25 XI 2026): +40% when adopted (until 1.32 +25%), +60% after two years, no more in chapter I.
test('Skutki cech 1.07: unions, strikes, parliament, ministries, the Milicja and campaigns change with an adopted characteristic', () => {
  const Q = game();
  const S = Q.S, adopt = id => { R().profileState(S).seeds[id] = 20; R().profileState(S).adopted.push({ id, t: Q.time }); };
  // Unionism: a branch grows a quarter faster.
  free(Q); S.party_orgs.cash = 5;
  const reach0 = S.unions.rail.reach;
  P().organizationsChoose(Q, ['union_organize_rail'], 'party.union_investments');
  const plain = S.unions.rail.reach - reach0;
  adopt('unionism');
  Q.time += 6; free(Q); delete S.cooldowns['party.organizations']; S.party_orgs.cash = 5;
  for (const k of Object.keys(S.cooldowns)) if (/organi|union/.test(k)) delete S.cooldowns[k];
  const reach1 = S.unions.rail.reach;
  P().organizationsChoose(Q, ['union_organize_rail'], 'party.union_investments');
  assert.ok(Math.abs((S.unions.rail.reach - reach1) - Math.min(100 - reach1, plain * 1.4)) < 1e-6, 'unionism: +40% reach');
  // Campaigns: radicalism +40% among the workers and the unemployed, the alliance in the countryside, federalism among the minorities.
  const cell = c => S.society.cells.find(x => x.class_id === c);
  assert.equal(P().profileCampaignFactor(S, cell('workers')), 1);
  adopt('radicalism'); adopt('worker_peasant');
  assert.equal(P().profileCampaignFactor(S, cell('workers')), 1.4);
  assert.equal(P().profileCampaignFactor(S, cell('rural')), 1.4);
  // Two years later the alliance is strengthened (+60%); four years later it stays there in the first chapter.
  R().profileState(S).adopted.find(a => a.id === 'worker_peasant').t = S.turn.last_settled_time - 24;
  assert.equal(R().profileStage(S, 'worker_peasant'), 2);
  assert.equal(P().profileCampaignFactor(S, cell('rural')), 1.6);
  R().profileState(S).adopted.find(a => a.id === 'worker_peasant').t = S.turn.last_settled_time - 50;
  assert.equal(R().profileStage(S, 'worker_peasant'), 2, 'rooted only in chapter II');
  // Reformism: a programme of a PPS ministry that costs 2 or 3 costs one unit less; radicalism: the socialisation of the mines too.
  const PR = globalThis.PolishProjects;
  assert.deepEqual([PR.profilePrice(S, 'land_program', 2, 'pps'), PR.profilePrice(S, 'socialise_mining', 3, 'pps')], [2, 2]);
  adopt('reformism');
  assert.deepEqual([PR.profilePrice(S, 'land_program', 2, 'pps'), PR.profilePrice(S, 'land_program', 1, 'pps'), PR.profilePrice(S, 'land_program', 2, 'zln')], [1, 1, 2]);
  assert.equal(PR.profilePrice(S, 'socialise_mining', 3, 'pps'), 1, 'reformism and radicalism together only in a fixture');
  // Parliamentarism: a bill of our initiative has 16 points more of chance (10 until 1.32).
  const counts = { yes: 200, no: 200 };
  assert.equal(PR.initiativeChance(S, counts), 0.5);
  adopt('parliamentarism');
  assert.ok(Math.abs(PR.initiativeChance(S, counts) - 0.66) < 1e-9);
});

test('Linia partii 1.07: campaigns of the matching direction +25%; a cabinet against independent class politics angers the Left', () => {
  const Q = game();
  const S = Q.S;
  S.actors.pps.strategy.direction = 'class_independence';
  assert.equal(P().strategyFactor(Q, 'class'), 1.25);
  S.actors.pps.strategy.direction = 'democratic_movement';
  S.coup.pressure = 45;
  assert.equal(P().strategyFactor(Q, 'democracy'), 1.30);
});

// Z — 1.57 (decisions 2A and 3A of 4 XII 2026, the user's note on the intelligentsia): the poles nationalism, the party of the towns
// and etatism — what builds them and what they give.
test('Nowe końce 1.57: lines and decisions build nationalism, the party of the towns and etatism; each changes campaigns, relations, the unions or the reforms', () => {
  const Q = game();
  const S = Q.S, seeds = R().profileState(S).seeds, PR = globalThis.PolishProjects;
  const adopt = id => { seeds[id] = 20; R().profileState(S).adopted.push({ id, t: Q.time }); };
  // The lines: polonisation and no cooperation with the Jewish organisations feed nationalism, both town lines the party of the towns.
  assert.deepEqual(R().PROFILE_LINE.slavic_autonomy.polonisation, ['nationalism']);
  assert.deepEqual(R().PROFILE_LINE.jewish_cooperation.none, ['nationalism']);
  assert.deepEqual([R().PROFILE_LINE.electoral_base.workers, R().PROFILE_LINE.electoral_base.broad_democratic], [['urban'], ['urban']]);
  free(Q);
  P().stanceChoose(Q, 'electoral_base', 'broad_democratic');
  assert.deepEqual(R().profileLineFeeds(S), ['urban']);
  // Campaigns: nationalism among the Polish petty bourgeoisie; the party of the towns among the intelligentsia (whole), the workers
  // (half) and a quarter less in the villages.
  const cell = (c, i) => S.society.cells.find(x => x.class_id === c && (!i || x.identity_id === i));
  adopt('nationalism'); adopt('urban');
  P().profileView(Q);
  assert.equal(Q.pl_top_profile, 'Characteristics: nationalism, the party of the towns');
  R().setLanguage('pl');
  P().profileView(Q);
  R().setLanguage('en');
  assert.equal(Q.pl_top_profile, 'Charakterystyka: nacjonalizm, partia miast', 'the names in the nominative');
  assert.equal(P().profileCampaignFactor(S, cell('old_middle', 'polish')), 1.4);
  assert.equal(P().profileCampaignFactor(S, cell('old_middle', 'jewish')), 1);
  assert.equal(P().profileCampaignFactor(S, cell('new_middle')), 1.4);
  assert.equal(P().profileCampaignFactor(S, cell('workers')), 1.2);
  assert.equal(P().profileCampaignFactor(S, cell('rural')), 0.9);
  // The party of the towns draws the intelligentsia every month.
  const nm = S.society.cells.filter(c => c.class_id === 'new_middle'), before = nm.map(c => c.propensity.pps);
  P().settleMonth(Q, { t: Q.time });
  assert.ok(nm.every((c, k) => c.propensity.pps > before[k] + 0.19), 'each cell of the intelligentsia gains about 0.2 points');
  // Etatism: the reforms of our ministries win a fifth more voters, a law of the Sejm no more; the unions grow a fifth more slowly.
  const ministry = PR.reformGain(S, 'public_works', 'ministry'), law = PR.reformGain(S, 'public_works', 'law');
  free(Q); S.party_orgs.cash = 5;
  const reach0 = S.unions.rail.reach;
  P().organizationsChoose(Q, ['union_organize_rail'], 'party.union_investments');
  const plain = S.unions.rail.reach - reach0;
  adopt('etatism');
  assert.ok(Math.abs(PR.reformGain(S, 'public_works', 'ministry') - ministry * 1.2) < 1e-9);
  assert.equal(PR.reformGain(S, 'public_works', 'law'), law);
  Q.time += 6; free(Q); S.party_orgs.cash = 5;
  for (const k of Object.keys(S.cooldowns)) if (/organi|union/.test(k)) delete S.cooldowns[k];
  const reach1 = S.unions.rail.reach;
  P().organizationsChoose(Q, ['union_organize_rail'], 'party.union_investments');
  assert.ok(Math.abs((S.unions.rail.reach - reach1) - plain * 0.8) < 1e-6, 'etatism: the unions grow a fifth more slowly');
});

test('Nowe końce 1.57: a pole that starts to work moves the relations it names; multinationality now reaches the clubs of the minorities', () => {
  const Q = game();
  const S = Q.S, rel = S.actors.relations;
  const start = Object.assign({}, rel);
  R().seedProfile(Q, 'nationalism', 12, 'fixture');
  assert.ok(R().profileActive(S, 'nationalism'));
  assert.deepEqual([rel.npr - start.npr, rel.pschd - start.pschd, rel.jewish_rep - start.jewish_rep, rel.other_minorities_rep - start.other_minorities_rep],
    [5, 5, -10, -10]);
  const F = game(), frel = F.S.actors.relations, fstart = Object.assign({}, frel);
  R().seedProfile(F, 'federalism', 12, 'fixture');
  assert.deepEqual([frel.jewish_rep - fstart.jewish_rep, frel.other_minorities_rep - fstart.other_minorities_rep], [10, 10]);
  const U = game(), urel = U.S.actors.relations, ustart = Object.assign({}, urel);
  R().seedProfile(U, 'urban', 12, 'fixture');
  assert.deepEqual([urel.psl_wyzwolenie - ustart.psl_wyzwolenie, urel.psl_piast - ustart.psl_piast], [-5, -5]);
  // Organising industry builds the party of the towns besides unionism.
  free(U); U.S.party_orgs.cash = 5;
  const seeds = R().profileState(U.S).seeds, urban0 = seeds.urban;
  P().organizationsChoose(U, ['union_organize_industry'], 'party.union_investments');
  assert.equal(seeds.urban - urban0, 1);
});

test('Skale w grze 1.57: the Party tab shows five scales with the marks of the threshold and the marker; the month page, the Overview, the Library and the report name the working poles', () => {
  const engine = dendry.startGame(1922, 'pl');
  const Q = engine.state.qualities;
  const content = () => JSON.stringify(engine.ui.paragraphs);
  const scales = () => [...Q.pl_profile_html.matchAll(/pl-profile pl-axis pl-profile-(\w+)"><span class="pl-axis-head"><span class="pl-axis-pole pl-axis-left( pl-axis-on)?">([^<]+)<\/span><span class="pl-axis-pole pl-axis-right( pl-axis-on)?">([^<]+)<\/span><\/span><span class="pl-axis-rule">(.*?)<\/span><\/span><span class="pl-profile-state">([^<]+)<\/span>/g)]
    .map(m => ({ key: m[1], left: m[3] + (m[2] ? '*' : ''), right: m[5] + (m[4] ? '*' : ''), dot: (m[6].match(/pl-axis-dot" style="left:([\d.]+)%/) || [])[1], state: m[7] }));
  try {
    engine.goToScene('status');
    assert.match(content(), /Charakterystyka/);
    assert.match(Q.pl_profile_html, /pl-profile-count">Działają: 0 z 5</);
    // The cards of the line say what the present line builds; the top bar, which reads every card, does not overwrite it.
    globalThis.PolishTopbar.overviewView(Q);
    assert.equal(Q.pl_line_confirm_direction, 'Po potwierdzeniu co miesiąc rosną: parlamentaryzm i reformizm.');
    assert.equal(Q.pl_line_confirm_ussr_position, 'Potwierdzenie niczego nie zmienia.');
    assert.deepEqual(scales().map(x => x.left + ' — ' + x.right), ['Radykalizm — Reformizm', 'Parlamentaryzm — Militaryzm', 'Nacjonalizm — Wielonarodowość',
      'Partia miast — Sojusz robotniczo-włościański', 'Etatyzm — Uzwiązkowienie']);
    assert.ok(scales().every(x => x.key === 'none' && x.dot === '50' && x.state === 'na środku'), 'every marker in the middle');
    assert.match(Q.pl_profile_html, /pl-axis-mark" style="left:25%"><\/span><span class="pl-axis-mark" style="left:75%"/);
    // Z — 1.61 (decision 9A): one sentence for each scale, without the lists of what builds the ends.
    assert.match(Q.pl_profile_html, /<span class="pl-profile-line">Etatyzm daje reformom naszych resortów więcej wyborców, a uzwiązkowienie przyspiesza wzrost związków i wzmacnia groźbę strajku\.<\/span>/);
    assert.equal((Q.pl_profile_html.match(/pl-profile-line/g) || []).length, 5, 'one sentence for each of the five scales');
    assert.doesNotMatch(Q.pl_profile_html, /Buduje:|pl-profile-label/);
    assert.equal(Q.pl_top_profile, '');
    work(Q, 'unionism');
    engine.goToScene('status');
    assert.match(Q.pl_profile_html, /Działają: 1 z 5/);
    assert.deepEqual(scales()[4], { key: 'adopted', left: 'Etatyzm', right: 'Uzwiązkowienie*', dot: '100', state: 'działa: uzwiązkowienie, od 1922; silniej od 1924' });
    assert.equal(Q.pl_top_profile, 'Charakterystyka: uzwiązkowienie');
    assert.equal(P().profileSummary(Q.S), 'Działają: uzwiązkowienie (od 1922).');
    assert.equal(P().profileNotices(Q), 'zaczyna działać uzwiązkowienie.');
    assert.equal(P().profileNotices(Q), 'zaczyna działać uzwiązkowienie.', 'the same month page shows it again');
    Q.time += 1;
    assert.equal(P().profileNotices(Q), '', 'shown once');
    engine.goToScene('library.characteristics');
    assert.match(content(), /Koniec zaczyna działać sam, gdy znacznik przekroczy kreskę progu po jego stronie/);
    assert.match(Q.pl_profile_library, /Uzwiązkowienie \(działa\)/);
    assert.match(Q.pl_profile_library, /<strong>Nacjonalizm — Wielonarodowość\.<\/strong>/);
    assert.match(Q.pl_profile_library, /Partia uznaje Polskę za państwo wielu narodów/);
    // The states in words, never a number; the marker on the side of the pole it leans to.
    const seeds = R().profileState(Q.S).seeds;
    Object.assign(seeds, { radicalism: 4, parliamentarism: 8, nationalism: 0.6 });
    R().profileRefresh(Q);
    engine.goToScene('status');
    assert.deepEqual(scales().map(x => [x.state, x.dot]), [['skłania się ku radykalizmowi', '40'], ['skłania się ku parlamentaryzmowi, blisko progu', '30'],
      ['lekko ku nacjonalizmowi', '48.5'], ['na środku', '50'], ['działa: uzwiązkowienie, od 1922; silniej od 1924', '100']]);
    assert.doesNotMatch(Q.pl_profile_html.replace(/style="[^"]*"/g, ''), /\d+(,\d+)? ?(pkt|punkt|%)|<br>/, 'no numbers and no run-on lines');
    assert.doesNotMatch(Q.pl_profile_html + Q.pl_profile_library, /Akcja strajkowa|Federalizm|Wyklucza/);
    // The congress card is gone.
    assert.equal(P().congressAvailable(Q), false);
  } finally {
    R().setLanguage('en');
  }
});

// Z — 1.07 (the user's notes after the first report): reformism lowers every payment of 2 or 3 units of a PPS decision, and the
// texts of the cards say the lower price; militarism grows more slowly (a steady building of the Milicja takes about a year).
test('Reformizm w tekstach 1.07: the cards say the lower price; the pool check uses it; militarism grows more slowly', () => {
  const engine = dendry.startGame(1922, 'pl');
  const Q = engine.state.qualities, S = Q.S, PR = globalThis.PolishProjects;
  const subtitle = (id) => {
    const c = (engine.getCurrentChoices() || []).find(x => x.id === id);
    const plain = x => (x == null ? '' : typeof x === 'string' ? x : Array.isArray(x) ? x.map(plain).join('') : plain(x.content));
    return c ? plain(c.subtitle) : '';
  };
  try {
    S.cabinet.portfolios.labor = 'pps';
    if (S.cabinet.partner_ids.indexOf('pps') < 0) S.cabinet.partner_ids.push('pps');
    S.economy.budget = 5;
    PR.costWords(Q);
    assert.deepEqual([Q.pl_cost2, Q.pl_cost2n, Q.pl_cost3], ['2 jednostki budżetu', '2 jednostki budżetu', '3 jednostki budżetu']);
    engine.goToScene('polish_gov_public_works');
    assert.match(subtitle('polish_gov_public_works.employment'), /^Koszt: 2 jednostki budżetu\./);
    R().profileState(S).adopted.push({ id: 'reformism', t: Q.time });
    engine.goToScene('polish_gov_public_works');
    assert.match(subtitle('polish_gov_public_works.employment'), /^Koszt: 1 jednostka budżetu\./);
    assert.match(subtitle('polish_gov_public_works.infrastructure'), /^Koszt: 2 jednostki budżetu\./);
    assert.deepEqual([Q.pl_cost2n, Q.pl_cost3], ['1 jednostka budżetu', '2 jednostki budżetu']);
    // Z — 1.08: every price word the Polish texts name is set by costWords (pl_cost_socn: the nominative after „Koszt:”).
    const fs = require('node:fs'), path = require('node:path'), used = new Set();
    const walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]);
    for (const f of walk(path.join(__dirname, '..', 'source/i18n/pl/scenes')).filter(f => f.endsWith('.json')))
      for (const m of fs.readFileSync(f, 'utf8').matchAll(/\[\+ (pl_cost\w*) \+\]/g)) used.add(m[1]);
    assert.ok(used.has('pl_cost_socn'));
    assert.deepEqual([...used].filter(v => typeof Q[v] !== 'string'), [], 'a price word without a value');
    S.economy.budget = -1.5; // Z — 1.11: down to −3 B
    assert.equal(PR.affordStatus(Q, 2).available, true, 'the pool check uses the lower price');
    assert.equal(PR.affordStatus(Q, 3).available, false);
  } finally {
    R().setLanguage('en');
  }
  // Militarism: a recruitment adds half a point, a training one point, the Akcja Socjalistyczna two.
  const M = game();
  free(M); M.S.party_orgs.cash = 5;
  P().militiaChoose(M, 'recruit');
  assert.equal(R().profileState(M.S).seeds.militarism, 0.5);
});

// Z — 1.25 (decision 9 of 22 XI 2026): the actions of the Committee build the characteristics of the party, 1.5 each; the result and the
// description say which one; the actions that open a ministry card build it when the card is opened.
// Z — 1.42 (decision K2A): the actions of the Committee are gone; the defence of the constitution, a card of its own, builds
// parliamentarism and says so.
test('Obrona konstytucji 1.42: the card builds parliamentarism and says so; the portraits build nothing', () => {
  const engine = dendry.startGame(1922, 'pl');
  const Q = engine.state.qualities, seeds = () => R().profileState(Q.S).seeds;
  try {
    const before = seeds().parliamentarism;
    engine.goToScene('polish_party_constitution_defence');
    assert.match(plainText((engine.getCurrentChoices() || []).find(c => c.id === 'polish_party_constitution_defence.defend').subtitle), /Buduje parlamentaryzm\.$/);
    P().defenceChoose(Q);
    assert.equal(seeds().parliamentarism, before + 1.5);
    assert.equal(P().advisorActionStatus(Q, 'zaremba', 'worker_peasant_front').available, false);
  } finally {
    R().setLanguage('en');
  }
});
