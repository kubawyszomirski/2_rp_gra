'use strict';

// Z — 1.79 (the user's decisions of 12 XII 2026): the relation of PPS with the Catholic Church. A scale of 0–100 among the relations, 30 at
// the start; every change moves the relation with the Christian Democrats by half. Below 25 the pulpit costs PPS votes among the Polish
// peasants and petty bourgeoisie before an election, below 20 the bishops may issue a pastoral letter (an urgent card). From 60: the pulpit
// is silent before an election (A), the Christian Democrats view our social bills more kindly and their unions join our strikes (B), our
// campaigns reach the Polish peasants and petty bourgeoisie more strongly (C2), the concordat card offers support for a quick parcellation
// of the church land (D), and the Left of PPS grumbles every three months (F). The talks with the bishops raise the relation.
const assert = require('node:assert/strict');
const { test } = require('node:test');
const dendry = require('./helpers/dendry');

const start = (lang) => {
  const engine = dendry.startGame(1922, lang || 'pl');
  const Q = engine.state.qualities;
  Q.sejm_first_election_completed = 1;
  return { engine, Q, S: Q.S };
};
const done = () => PolishRules.setLanguage('en');
const ppsAmong = (S, filter) => {
  const cells = S.society.cells.filter(filter), mass = cells.reduce((n, c) => n + c.mass, 0);
  return cells.reduce((n, c) => n + c.mass * c.propensity.pps, 0) / mass;
};
const lew = S => S.actors.pps.factions.lewica.dissent;
const flat = v => (Array.isArray(v) ? v.map(flat).join('') : v && typeof v === 'object' ? flat(v.content !== undefined ? v.content : v.text || '') : String(v || ''));
const catholic = c => c.identity_id === 'polish' && (c.class_id === 'rural' || c.class_id === 'old_middle');

test('Kościół 1.79: the relation starts at 30, an old save gets it when first read, and the Christian Democrats follow it by half', () => {
  const { Q, S } = start();
  try {
    assert.equal(S.actors.relations.church, 30);
    assert.equal(Q.pl_church_relation, 30);
    delete S.actors.relations.church;
    assert.equal(PolishGovernment.churchRelation(S), 30, 'a save from before 1.79');
    const pschd = S.actors.relations.pschd;
    PolishGovernment.changeRelation(Q, 'church', -5, 'test');
    assert.deepEqual([S.actors.relations.church, S.actors.relations.pschd], [25, pschd - 3]);
    PolishGovernment.changeRelation(Q, 'church', 4, 'test');
    assert.deepEqual([S.actors.relations.church, S.actors.relations.pschd], [29, pschd - 1]);
    assert.equal(PolishGovernment.churchWords(-8), 'stosunki z Kościołem (−8) i chadecją (−4) się pogarszają');
    assert.deepEqual(PolishRules.validateState(S), []);
  } finally { done(); }
});

test('Kościół 1.79: the Party tab shows the relation in words with what it does now, and the Library explains it', () => {
  const { engine, Q, S } = start();
  try {
    engine.goToScene('status');
    assert.equal(Q.pl_church_relation_shown, 1);
    assert.equal(Q.pl_church_effect, '', 'at 30 the Church neither fights nor helps');
    S.actors.relations.church = 22;
    assert.match(PolishPolitics.churchEffectLine(Q), /^Przed wyborami księża wzywają z ambon, by nie głosować na PPS\.$/);
    S.actors.relations.church = 15;
    assert.match(PolishPolitics.churchEffectLine(Q), /list pasterski/);
    S.actors.relations.church = 60;
    assert.match(PolishPolitics.churchEffectLine(Q), /ambona milczy.*kampanie mocniej.*chadecja i jej związki.*Lewica PPS/);
    const game = require('node:fs').readFileSync(require('node:path').join(__dirname, '..', 'out', 'html', 'game_pl.json'), 'utf8');
    assert.ok(game.includes('"Kościół katolicki:"}," nie partia, ale siła, z którą PPS musi się liczyć.'), 'the Library');
  } finally { done(); }
});

test('Kościół 1.79: the talks with the bishops — the month\'s decision, +4 (+2 from 70), the Left of PPS +2, the next after three months', () => {
  const { engine, Q, S } = start();
  try {
    engine.goToScene('inter_party_relationships');
    const option = (engine.getCurrentChoices() || []).find(c => c.id === 'inter_party_relationships.church');
    assert.ok(option && option.canChoose, 'the talks with the bishops are on the card');
    const lewica = lew(S), pschd = S.actors.relations.pschd;
    assert.equal(PolishGovernment.churchTalk(Q), 4);
    assert.deepEqual([S.actors.relations.church, S.actors.relations.pschd, lew(S)], [34, pschd + 2, lewica + 2]);
    assert.equal(S.cooldowns['outreach.church'], Q.time + 3);
    assert.equal(PolishGovernment.churchTalkStatus(Q).available, false);
    S.actors.relations.church = 72;
    assert.equal(PolishGovernment.churchTalkGain(S), 2);
  } finally { done(); }
});

test('Kościół 1.79: the concordat moves the relation, and from 60 PPS may back it for the church land (D)', () => {
  const { Q, S } = start();
  try {
    Q.time = PolishRules.timeOf(1925, 2); Q.year = 1925; Q.month = 2;
    assert.equal(PolishPolitics.concordatParliamentActive(Q), true, 'PPS outside the cabinet: the card of Parliament');
    PolishPolitics.concordatView(Q);
    assert.equal(Q.pl_conc_land, 0, 'below 60 no deal of the church land');
    assert.throws(() => PolishPolitics.concordatChoose(Q, 'support_land'), /good relations/);
    S.actors.relations.church = 60;
    PolishPolitics.concordatView(Q);
    assert.equal(Q.pl_conc_land, 1);
    const piast = S.actors.relations.psl_piast, lewica = lew(S);
    const text = PolishPolitics.concordatChoose(Q, 'support_land');
    assert.match(text, /^PPS głosuje za konkordatem, a w zamian rząd obiecuje szybko rozparcelować ziemię kościelną ponad normy konkordatu\./);
    assert.match(text, /Stosunki z Kościołem \(\+6\) i chadecją \(\+3\) się poprawiają\./);
    assert.deepEqual([S.actors.relations.church, S.actors.relations.psl_piast, lew(S)], [66, piast + 3, lewica + 6]);
    assert.equal(PolishPolitics.churchLandDeal(S), true);
    assert.deepEqual(S.politics.concordat.church_land, { t: Q.time, used_at: null });
  } finally { done(); }
});

test('Kościół 1.79: the answers against and abstain change the relation; the deal makes PSL Piast stop voting against our land reform on principle', () => {
  const { Q, S } = start();
  try {
    Q.time = PolishRules.timeOf(1925, 3); Q.year = 1925; Q.month = 3;
    PolishPolitics.concordatChoose(Q, 'against');
    assert.equal(S.actors.relations.church, 20);
    const bill = { initiative_bill: true, sponsor: 'pps', law_id: 'land_reform', flags: ['pps_land_reform'], programme: { land: 1 }, t: Q.time };
    assert.equal(PolishProjects.clubVote(S, 'psl_piast', bill, PolishProjects.billOffer(S, bill)), 'no', 'Piast wants to carry the reform itself');
    S.politics.concordat.church_land = { t: Q.time, used_at: null };
    assert.equal(PolishProjects.pairStanceBonus(S, 'psl_piast', bill), 10);
    assert.notEqual(PolishProjects.clubVote(S, 'psl_piast', bill, PolishProjects.billOffer(S, bill)), 'no');
    // The cards say it.
    const r = PolishProjects.lawCardRecord(S, 'land_reform'); r.window_from = Q.time; r.window_until = Q.time + 3;
    Q.time = PolishRules.timeOf(1925, 10);
    PolishProjects.billCardView(Q, 'land_reform');
    assert.match(Q.pl_bill_intro, /Do parcelacji pójdzie też ziemia kościelna ponad normy konkordatu, a PSL „Piast” nie odrzuca już z zasady naszego projektu\.$/);
  } finally { done(); }
});

test('Kościół 1.79: the right on the streets — concessions please the bishops, force costs the Church −6 and the Christian Democrats −10 in all as before', () => {
  const { Q, S } = start();
  try {
    S.cabinet.partner_ids = ['pps', 'psl_wyzwolenie']; S.cabinet.party = 'pps'; S.cabinet.status = 'active';
    S.politics.right = { mobilisation: 60, streets_months: 0, pause_until: null, answered_at: null, history: [] };
    S.actors.relations.zln = 30;
    assert.equal(PolishPolitics.rightCardAvailable(Q), true);
    const before = { pschd: S.actors.relations.pschd, zln: S.actors.relations.zln };
    const text = PolishPolitics.rightChoose(Q, 'force');
    assert.deepEqual([S.actors.relations.church, S.actors.relations.pschd, S.actors.relations.zln], [24, before.pschd - 10, before.zln - 10]);
    assert.match(text, /a stosunki z Kościołem \(−6\) i chadecją \(−10\) się pogarszają\.$/);
    S.politics.right = { mobilisation: 60, streets_months: 0, pause_until: null, answered_at: null, history: [] };
    const pschd = S.actors.relations.pschd;
    assert.match(PolishPolitics.rightChoose(Q, 'concede'), /Stosunki z Kościołem \(\+4\) i chadecją \(\+2\) się poprawiają\.$/);
    assert.deepEqual([S.actors.relations.church, S.actors.relations.pschd], [28, pschd + 2]);
  } finally { done(); }
});

test('Kościół 1.79: the pulpit before an election below 25, its silence from 60 (A), nothing in between', () => {
  const { Q, S } = start();
  try {
    const t = Q.time;
    S.parliament.next_election = Object.assign({}, S.parliament.next_election || {}, { time: t + 2 });
    const run = value => {
      S.actors.relations.church = value;
      const before = ppsAmong(S, catholic);
      PolishPolitics.settleChurch(Q, t);
      Q.time = t + 1;
      const notes = PolishPolitics.churchNotices(Q);
      Q.time = t;
      return { delta: ppsAmong(S, catholic) - before, notes };
    };
    const hostile = run(22);
    assert.ok(hostile.delta < 0, 'the Polish peasants and petty bourgeoisie turn away');
    assert.match(hostile.notes, /^Przed wyborami księża wzywają z ambon, by nie głosować na PPS/);
    const neutral = run(40);
    assert.equal(neutral.delta, 0);
    assert.equal(neutral.notes, '');
    const friendly = run(60);
    assert.ok(friendly.delta > 0, 'the silent pulpit');
    assert.match(friendly.notes, /^Przed wyborami ambona milczy/);
    S.parliament.next_election.time = t + 12;
    assert.equal(run(22).delta, 0, 'only in the three months before an election');
  } finally { done(); }
});

test('Kościół 1.79: the price of good relations — the Left of PPS +3 every three months from 60 (F)', () => {
  const { Q, S } = start();
  try {
    S.actors.relations.church = 65;
    const before = lew(S);
    for (let i = 0; i < 6; i++) PolishPolitics.settleChurch(Q, Q.time + i);
    assert.equal(lew(S), before + 6, 'twice in six months');
    S.actors.relations.church = 40;
    PolishPolitics.settleChurch(Q, Q.time + 6);
    assert.equal(S.politics.church.friendly_months, 0);
  } finally { done(); }
});

test('Kościół 1.79: the pastoral letter below 20 — an urgent card for two months, three answers, at most once a year', () => {
  const { engine, Q, S } = start();
  try {
    const t = Q.time;
    S.actors.relations.church = 15;
    PolishPolitics.settleChurch(Q, t);
    assert.equal(PolishPolitics.letterAvailable(Q), false, 'it comes the next month');
    Q.time = t + 1;
    assert.equal(PolishPolitics.letterAvailable(Q), true);
    assert.ok(PolishRules.urgentCardActive(Q, 'polish_pastoral_letter'));
    engine.goToScene('polish_pastoral_letter');
    assert.deepEqual((engine.getCurrentChoices() || []).map(c => flat(c.title)),
      ['Odpowiadamy w prasie i na wiecach', 'Zapewniamy biskupów, że PPS nie walczy z wiarą', 'Nie odpowiadamy', 'Nie teraz']);
    const before = ppsAmong(S, catholic), lewica = lew(S), pschd = S.actors.relations.pschd;
    const text = PolishPolitics.letterChoose(Q, 'assure');
    assert.match(text, /^Nasi posłowie zapewniają biskupów, że PPS nie walczy z wiarą\. .*Stosunki z Kościołem \(\+5\) i chadecją \(\+3\) się poprawiają\.$/);
    assert.deepEqual([S.actors.relations.church, S.actors.relations.pschd, lew(S)], [20, pschd + 3, lewica + 5]);
    assert.ok(ppsAmong(S, catholic) < before, 'the letter still costs us, half as much');
    assert.equal(PolishPolitics.letterAvailable(Q), false);
    // Not again within a year.
    S.actors.relations.church = 10;
    PolishPolitics.settleChurch(Q, t + 5);
    assert.equal(S.politics.church.letters.length, 1);
    PolishPolitics.settleChurch(Q, t + 12);
    assert.equal(S.politics.church.letters.length, 2);
    // Unanswered, it is read at the end of its second month.
    PolishPolitics.settleChurch(Q, t + 14);
    assert.equal(S.politics.church.letters[1].answer, 'silent');
  } finally { done(); }
});

test('Kościół 1.79: an answer in the press costs 1 resource and worsens the relation; without money it is greyed', () => {
  const { Q, S } = start();
  try {
    S.actors.relations.church = 15;
    PolishPolitics.settleChurch(Q, Q.time);
    Q.time += 1;
    S.party_orgs.cash = 0.5;
    assert.equal(PolishPolitics.letterStatus(Q, 'answer').available, false);
    S.party_orgs.cash = 3;
    const text = PolishPolitics.letterChoose(Q, 'answer');
    assert.equal(S.party_orgs.cash, 2);
    assert.equal(S.actors.relations.church, 12);
    assert.match(text, /Stosunki z Kościołem \(−3\) i chadecją \(−2\) się pogarszają\.$/);
  } finally { done(); }
});

test('Kościół 1.79: from 60 our campaigns reach the Polish peasants and petty bourgeoisie more strongly (C2), and the Christian unions join our strikes (B)', () => {
  const { S } = start();
  try {
    const rural = S.society.cells.find(c => c.class_id === 'rural' && c.identity_id === 'polish');
    const jewish = S.society.cells.find(c => c.identity_id === 'jewish');
    const workers = S.society.cells.find(c => c.class_id === 'workers' && c.identity_id === 'polish');
    const base = [rural, jewish, workers].map(c => PolishParty.profileCampaignFactor(S, c));
    const strike = PolishUnions.participation(S, 'industry');
    S.actors.relations.church = 60;
    const warm = [rural, jewish, workers].map(c => PolishParty.profileCampaignFactor(S, c));
    assert.ok(Math.abs(warm[0] / base[0] - 1.15) < 1e-9);
    assert.deepEqual(warm.slice(1), base.slice(1), 'only the Polish peasants and petty bourgeoisie');
    assert.ok(Math.abs(PolishUnions.participation(S, 'industry') / strike - 1.1) < 1e-9);
  } finally { done(); }
});

test('Kościół 1.79: from 60 the Christian Democrats view our social bills more kindly (B), not the others', () => {
  const { Q, S } = start();
  try {
    const social = { initiative_bill: true, sponsor: 'pps', law_id: 'unemployment', flags: [], programme: { fiscal: 1 }, t: Q.time };
    const army = { initiative_bill: true, sponsor: 'pps', law_id: 'army_oversight', flags: [], programme: { army: -1 }, t: Q.time };
    assert.equal(PolishProjects.pairStanceBonus(S, 'pschd', social), 0);
    S.actors.relations.church = 60;
    assert.equal(PolishProjects.pairStanceBonus(S, 'pschd', social), 15);
    assert.equal(PolishProjects.pairStanceBonus(S, 'pschd', army), 0);
    assert.equal(PolishProjects.pairStanceBonus(S, 'npr', social), 0);
  } finally { done(); }
});

test('Kościół 1.79: the bills, the ministries and the motion name the Church; the Christian Democrats change as before', () => {
  const { Q, S } = start();
  try {
    const school = PolishProjects.BILL_PATHS.secular_school, abortion = PolishProjects.BILL_PATHS.abortion;
    assert.deepEqual(school.skip.effects.filter(e => e.t === 'rel').map(e => [e.a, e.v]), [['church', 5], ['psl_piast', 3]]);
    assert.deepEqual(abortion.skip.effects.filter(e => e.t === 'rel').map(e => [e.a, e.v]), [['church', 5]]);
    const r = PolishProjects.lawCardRecord(S, 'secular_school'); r.window_from = Q.time; r.window_until = Q.time + 3;
    Q.time = PolishRules.timeOf(1925, 4);
    PolishProjects.billCardView(Q, 'secular_school');
    assert.match(Q.pl_bill_skip_line, /stosunki z Kościołem \(\+5\), chadecją \(\+3\) i PSL „Piast” \(\+3\) się poprawiają/i);
    assert.match(Q.pl_bill_file_line, /stosunki z Kościołem \(−6\), chadecją \(−8\) i PSL „Piast” \(−3\) się pogarszają/);
    // The ministry options: the Church −8 and the Christian Democrats −8 in all, as before.
    const church = S.actors.relations.church, pschd = S.actors.relations.pschd;
    for (const [a, v] of [['church', -8], ['pschd', -4]]) PolishGovernment.changeRelation(Q, a, v, 'test');
    assert.deepEqual([S.actors.relations.church, S.actors.relations.pschd], [church - 8, pschd - 8]);
  } finally { done(); }
});
