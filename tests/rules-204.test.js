'use strict';

// Z — 2.04 (stage 5 of chapter III, „Zamach narodowców”; the user's decisions of 20 XII 2026): the crisis stirs the right under every cabinet but
// its own and a strong camp (10A); the news of the month from 10, the cards „Prawicowa przemoc rośnie” from 15 and „Bojówki napadają na nasze
// wiece” from 22 (12A); by chance (2.25), not before I 1932, a plot and a month later the coup (1A); the card „Spisek narodowców” only for a PPS in the
// cabinet trusted by the police (11B); the coup on the engine of 1926 (3A, 4A, 5A with the President, 6A); and the trust of the police: the
// training, the cuts, the strike against the police and the card „Związek zawodowy policjantów” (8A, 13A).
const assert = require('node:assert/strict');
const { test, beforeEach, afterEach } = require('node:test');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const dendry = require('./helpers/dendry');

let errors = [];
beforeEach(() => { errors = dendry.watchEngineErrors(); });
afterEach(() => assert.deepEqual(errors, [], 'Dendry must not swallow script or condition errors'));

const ROOT = path.join(__dirname, '..');
const flat = c => (c == null ? '' : typeof c === 'string' ? c : Array.isArray(c) ? c.map(flat).join('') :
  typeof c === 'object' ? flat(c.content) + (c.type === 'paragraph' || c.type === 'heading' ? '\n' : '') : String(c));
const local = id => '@' + String(id).replace(/^.*\./, '');
const ids = engine => (engine.getCurrentChoices() || []).map(c => local(c.id));
const choice = (engine, id) => (engine.getCurrentChoices() || []).find(c => local(c.id) === id);
const choose = (engine, id) => {
  const index = (engine.getCurrentChoices() || []).findIndex(c => local(c.id) === id && c.canChoose !== false);
  assert.ok(index >= 0, id + ' missing in ' + engine.state.sceneId + ': ' + ids(engine).join(', '));
  engine.choose(index);
};
const page = engine => flat(engine.ui.paragraphs);
let saved = null;
const january1931 = lang => {
  if (!saved) {
    const box = {window: {}};
    vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'out', 'chapter3_start.js'), 'utf8'), box);
    saved = box.window.PL_CHAPTER3_START;
  }
  return dendry.restoreState(saved, lang);
};
const quietly = fn => { const log = console.log; console.log = () => {}; try { return fn(); } finally { console.log = log; } };
const nextMonth = Q => { Q.S.turn.pending = null; Q.month_actions = 0; Q.time += 1; };
const right = S => PolishPolitics.rightState(S);
const trust = S => S.security.police.lawful_compliance;

// The camp governs without a majority of its own (200 of 444 seats).
function weakCamp(lang) {
  const engine = january1931(lang);
  const Q = engine.state.qualities, S = Q.S;
  const SEATS = {bbwr: 200, pps: 100, psl_wyzwolenie: 50, psl_piast: 20, npr: 10, pschd: 15, zln: 30, jewish_rep: 5, other_minorities_rep: 10, kpp: 4, other: 0};
  S.parliament.clubs.forEach(c => { c.seats = SEATS[c.id] || 0; });
  S.chapter_three.opening_seen = Q.time;
  S.party_orgs.cash = 6;
  return {engine, Q, S};
}
// PPS leads the cabinet of the left (as in rules-202).
function ourCabinet(lang, interior = true) {
  const engine = january1931(lang);
  const Q = engine.state.qualities, S = Q.S;
  const SEATS = {bbwr: 130, pps: 150, psl_wyzwolenie: 80, psl_piast: 20, npr: 6, pschd: 10, zln: 30, jewish_rep: 5, other_minorities_rep: 9, kpp: 4, other: 0};
  S.parliament.clubs.forEach(c => { c.seats = SEATS[c.id] || 0; });
  S.actors.relations.psl_wyzwolenie = 70;
  Q.psl_wyzwolenie_relation = 70;
  quietly(() => {
    engine.goToScene('polish_cabinet_formation');
    dendry.formCabinet(engine, {configuration: 'left_labour', mode: 'member', candidate: 'niedzialkowski'});
  });
  S.cabinet.portfolios.interior = interior ? 'pps' : 'psl_wyzwolenie';
  S.chapter_three.opening_seen = Q.time;
  S.party_orgs.cash = 6;
  return {engine, Q, S};
}
// The settlement of the month of the nationalists, then the next month.
// Z — 2.25: the plot comes by chance (nationalChance), so from an agitation of 30 the tests fix the roll of the month.
const settle = Q => {
  if (right(Q.S).mobilisation >= 30) Q.S.rng.rolls['national_plot:t' + (Q.time + 1)] = 0;
  PolishSecurity.nationalSettle(Q, Q.time);
  nextMonth(Q);
};
const toJanuary1932 = Q => { Q.time = PolishRules.timeOf(1932, 1) - 1; };

test('2.04 (10A) the crisis stirs the right under a weak camp (+2 −1) but not under a strong one (−3) or the right', () => {
  const {Q, S} = weakCamp('en');
  const month = () => { const before = right(S).mobilisation; PolishPolitics.settleRight(Q, Q.time); return Math.round((right(S).mobilisation - before) * 100) / 100; };
  right(S).mobilisation = 10;
  S.economy.unemployment = 22;
  assert.equal(PolishSecurity.nationalClimate(S), true);
  assert.equal(month(), 1, 'a weak camp in the crisis: +2 −1');
  S.economy.unemployment = 18;
  assert.equal(month(), -1, 'a weak camp below 20%: −1');
  S.parliament.clubs.find(c => c.id === 'bbwr').seats = 260;
  S.economy.unemployment = 22;
  assert.equal(PolishSecurity.nationalClimate(S), false);
  assert.equal(month(), -3, 'a strong camp: the decay only');
});

test('2.04 (12A) the news from 10, the violence from 15, the attacks on our rallies from 22, each at most twice and half a year apart', () => {
  const {Q, S} = weakCamp('en');
  right(S).mobilisation = 12;
  settle(Q);
  assert.deepEqual(S.chapter_three.notices.filter(n => /larger rallies/.test(n.text[0])).length, 1, 'the news of the month');
  assert.equal(PolishSecurity.violenceDue(Q), false, 'no card below 15');
  right(S).mobilisation = 23;
  settle(Q);
  assert.equal(PolishSecurity.violenceDue(Q), true);
  assert.equal(PolishSecurity.ralliesDue(Q), false, 'one card a month');
  PolishSecurity.violenceView(Q);
  assert.match(Q.pl_nv_police_why, /Only while PPS sits in the cabinet/);
  assert.equal(PolishSecurity.violenceStatus(Q, 'police').available, false);
  const jewish = S.actors.relations.jewish_rep, mob = right(S).mobilisation, cash = S.party_orgs.cash;
  PolishSecurity.violenceChoose(Q, 'militia');
  assert.equal(S.actors.relations.jewish_rep, jewish + 3);
  assert.equal(right(S).mobilisation, mob + 2);
  assert.equal(S.party_orgs.cash, cash - 1);
  assert.equal(PolishSecurity.violenceDue(Q), false);
  settle(Q);
  assert.equal(PolishSecurity.ralliesDue(Q), true, 'the rallies the next month');
  PolishSecurity.ralliesView(Q);
  assert.match(Q.pl_nr_cancel_line, /^Cost: 0 resources\. /);
  const members = S.party_orgs.apparatus.member_index;
  PolishSecurity.ralliesChoose(Q, 'cancel');
  assert.ok(S.party_orgs.apparatus.member_index < members);
  for (let i = 0; i < 4; i++) settle(Q);
  assert.equal(PolishSecurity.violenceDue(Q), false, 'five months after the first card');
  settle(Q);
  assert.equal(PolishSecurity.violenceDue(Q), true, 'six months later');
});

test('2.04 (12A, 8A) the police guard our rallies only when they trust us at least moderately', () => {
  const {Q, S} = ourCabinet('en');
  right(S).mobilisation = 23;
  const N = PolishSecurity.nationalSettle(Q, Q.time);
  N.violence.n = 2;
  nextMonth(Q);
  PolishSecurity.nationalSettle(Q, Q.time);
  nextMonth(Q);
  assert.equal(PolishSecurity.ralliesDue(Q), true);
  assert.equal(PolishSecurity.ralliesStatus(Q, 'police').available, true);
  S.security.police.lawful_compliance = 44;
  const members = S.party_orgs.apparatus.member_index;
  PolishSecurity.ralliesChoose(Q, 'police');
  assert.match(Q.pl_nr_result, /come too late/);
  assert.ok(S.party_orgs.apparatus.member_index < members);
  assert.equal(trust(S), 44);
});

test('2.04 (1A, 11B) the plot not before I 1932; only a PPS in the cabinet hears of it, and the arrest works with a high trust', () => {
  const {Q, S} = ourCabinet('en');
  right(S).mobilisation = 32;
  PolishSecurity.nationalSettle(Q, Q.time);
  assert.equal(S.chapter_three.nat.plot, null, 'not before I 1932');
  toJanuary1932(Q);
  S.chapter_three.nat.violence.n = 2;
  S.chapter_three.nat.rallies.n = 2;
  settle(Q);
  assert.equal(S.chapter_three.nat.plot.n, 1);
  S.security.police.lawful_compliance = 44;
  assert.equal(PolishSecurity.plotDue(Q), false, 'not with a low trust');
  S.security.police.lawful_compliance = 61;
  assert.equal(PolishSecurity.plotDue(Q), true);
  PolishSecurity.plotView(Q);
  assert.match(Q.pl_np_arrest_line, /^Cost: 0 resources\. /);
  S.actors.relations.zln = 30;
  const zln = S.actors.relations.zln;
  PolishSecurity.plotChoose(Q, 'arrest');
  assert.equal(S.chapter_three.nat.plot, null);
  assert.equal(right(S).mobilisation, 22);
  assert.equal(S.actors.relations.zln, zln - 4);
  settle(Q);
  assert.equal(S.chapter_three.nat.coup, null, 'the coup is foiled');
  // A medium trust: the plotters are warned and strike.
  right(S).mobilisation = 31;
  settle(Q);
  assert.equal(S.chapter_three.nat.plot.n, 2);
  S.security.police.lawful_compliance = 50;
  PolishSecurity.plotChoose(Q, 'arrest');
  assert.equal(S.chapter_three.nat.plot.arrest, 'failed');
  settle(Q);
  assert.equal(S.chapter_three.nat.coup.n, 2);
  assert.equal(PolishSecurity.natCoupDue(Q), true);
});

test('2.04 (3A) the shares of the army: the plotters 0.37 (2.46), less after our own ban of their organisations', () => {
  const {S} = weakCamp('en');
  const shares = PolishSecurity.natShares(S);
  assert.equal(shares.rebels, 0.37);
  assert.equal(shares.government, 0.34, 'the loyalty of the army to the legal authorities as in 1926');
  S.chapter_three.owp = {choice: 'ban', t: 1};
  assert.equal(PolishSecurity.natShares(S).rebels, 0.37, 'the dissolution of the OWP by the camp is the baseline');
  S.chapter_three.owp = {choice: 'ban', t: 1, ours: true, banned: true, passed: true};
  assert.equal(PolishSecurity.natShares(S).rebels, 0.3145, 'our own ban weakens the plotters');
});

function coupUnderWeakCamp(lang) {
  const ctx = weakCamp(lang), {Q, S} = ctx;
  toJanuary1932(Q);
  S.chapter_three.squads = {choice: 'ignore', t: Q.time};
  right(S).mobilisation = 31;
  settle(Q);
  settle(Q);
  assert.equal(PolishSecurity.natCoupDue(Q), true);
  return ctx;
}

test('2.04 (4A, 6A) a weak camp, PPS defends with the railway workers and the coup fails: the right −30, the organisations dissolved, credibility up', () => {
  const {engine, Q, S} = coupUnderWeakCamp('en');
  S.rng.rolls['national_coup:1:pils:turnout'] = 0.1;
  S.rng.rolls['national_coup:1:legal:turnout'] = 0.9;
  const credibility = S.actors.pps.credibility, bbwr = S.actors.relations.bbwr;
  engine.goToScene('polish_event_national_coup');
  assert.match(page(engine), /occupy offices and railway stations/);
  assert.deepEqual(ids(engine).filter(id => /auto|stance/.test(id)), ['@stance']);
  choose(engine, '@stance');
  assert.deepEqual(ids(engine), ['@defend', '@aside']);
  choose(engine, '@defend');
  assert.match(page(engine), /A declaration alone/);
  choose(engine, '@commit_rail');
  const C = S.chapter_three.nat.coup;
  assert.equal(C.outcome, 'government');
  assert.match(page(engine), /The coup of the national democrats fails/);
  assert.match(page(engine), /What follows: the right grows much less agitated \(−30\)/);
  assert.equal(S.chapter_three.owp.banned, true);
  assert.ok(S.actors.pps.credibility > credibility);
  assert.equal(S.actors.relations.bbwr, bbwr + 3);
  choose(engine, '@close');
  assert.equal(C.closed, true);
  assert.equal(PolishSecurity.natCoupDue(Q), false);
});

test('2.04 (5A) the nationalists win: democracy −15, the Milicja banned, a new President and the cabinet of the right that no Sejm can dismiss', () => {
  const {engine, Q, S} = coupUnderWeakCamp('pl');
  S.rng.rolls['national_coup:1:pils:turnout'] = 0.99;
  S.rng.rolls['national_coup:1:legal:turnout'] = 0.0;
  const democracy = S.politics.democracy;
  engine.goToScene('polish_event_national_coup');
  choose(engine, '@stance');
  choose(engine, '@aside');
  const C = S.chapter_three.nat.coup;
  assert.equal(C.outcome, 'nationalists');
  assert.match(page(engine), /Narodowcy przejmują władzę/);
  assert.match(page(engine), /Zgromadzenie Narodowe, otoczone przez bojówki, wybrało prezydentem/);
  assert.ok(S.politics.democracy <= democracy - 14.9);
  assert.equal(S.militia.banned, true);
  assert.equal(S.cabinet.imposed, 'national_coup');
  assert.equal(S.cabinet.pps_mode, 'opposition');
  assert.equal(PolishSecurity.chapterThreeRegime(S), 'right');
  assert.equal(Q.chancellor, 'Rząd narodowców');
  assert.equal(S.chapter_three.right_since, Q.time);
  assert.equal(PolishGovernment.imposedCabinet(S), true);
  const id = S.cabinet.id;
  PolishGovernment.cabinetFalls(Q, 'no_confidence');
  assert.equal(S.cabinet.id, id, 'the cabinet of the coup stays');
  assert.equal(PolishSecurity.nationalClimate(S), false);
});

test('2.04 (5A) a President of the right does not step down', () => {
  const {engine, Q, S} = coupUnderWeakCamp('en');
  S.rng.rolls['national_coup:1:pils:turnout'] = 0.99;
  S.rng.rolls['national_coup:1:legal:turnout'] = 0.0;
  Q.polish_presidency.current.holder_id = 'adolf_bninski';
  Q.polish_presidency.current.holder_name = 'Adolf Bniński';
  const elections = Q.polish_presidency.elections.length;
  engine.goToScene('polish_event_national_coup');
  choose(engine, '@stance');
  choose(engine, '@aside');
  assert.match(page(engine), /President Adolf Bniński did not step down and entrusted the power to the national democrats\./);
  assert.equal(Q.polish_presidency.elections.length, elections);
});

test('2.04 (10b) with PPS in the cabinet all our organisations stand by the government without a choice', () => {
  const {engine, Q, S} = ourCabinet('en');
  toJanuary1932(Q);
  right(S).mobilisation = 31;
  S.chapter_three.squads = {choice: 'ignore', t: Q.time};
  settle(Q);
  S.security.police.lawful_compliance = 40;
  assert.equal(PolishSecurity.plotDue(Q), false);
  settle(Q);
  engine.goToScene('polish_event_national_coup');
  assert.match(page(engine), /PPS sits in the cabinet, so all our organisations stand by it/);
  assert.deepEqual(ids(engine).filter(id => /auto|stance/.test(id)), ['@auto']);
  choose(engine, '@auto');
  const C = S.chapter_three.nat.coup;
  assert.equal(C.stance, 'auto');
  assert.ok(['rail', 'both'].indexOf(C.commitment) >= 0);
  assert.ok(['government', 'nationalists'].indexOf(C.outcome) >= 0);
});

test('2.04 (13A) the police union: allowed with our Interior (+10), helped by our unions outside it (+4 for 1), left for a year', () => {
  const a = ourCabinet('en');
  assert.equal(PolishSecurity.policeUnionStatus(a.Q, 'help').available, false);
  PolishSecurity.policeUnionChoose(a.Q, 'allow');
  assert.equal(trust(a.S), 60);
  assert.equal(PolishSecurity.policeUnionAvailable(a.Q), false, 'the union is founded');
  const b = weakCamp('en');
  assert.equal(PolishSecurity.policeUnionStatus(b.Q, 'allow').available, false);
  const cash = b.S.party_orgs.cash;
  PolishSecurity.policeUnionChoose(b.Q, 'help');
  assert.equal(trust(b.S), 54);
  assert.equal(b.S.party_orgs.cash, cash - 1);
  const c = weakCamp('pl');
  c.engine.goToScene('polish_party_police_union');
  assert.match(page(c.engine), /W grudniu 1918 roku milicjanci miejscy w Warszawie/);
  assert.match(flat(choice(c.engine, '@leave').subtitle), /^Koszt: 0 jednostek środków\. /);
  choose(c.engine, '@leave');
  assert.equal(PolishSecurity.policeUnionAvailable(c.Q), false);
  c.Q.time += 12;
  assert.equal(PolishSecurity.policeUnionAvailable(c.Q), true, 'a year later');
});

test('2.04 (13A) the training of the police in chapter III (+5 for 1 budget unit, three times half a year apart) and the cut (−5)', () => {
  const {Q, S} = ourCabinet('en');
  assert.equal(PolishProjects.optionStatus(Q, 'internal_security', 'training').available, true);
  PolishProjects.chooseOption(Q, 'internal_security', 'training');
  assert.equal(trust(S), 55);
  nextMonth(Q);
  assert.match(PolishProjects.optionStatus(Q, 'internal_security', 'training').reason, /next training is possible/);
  Q.time += 6;
  PolishProjects.chooseOption(Q, 'internal_security', 'training');
  Q.time += 6; Q.month_actions = 0; S.turn.pending = null;
  PolishProjects.chooseOption(Q, 'internal_security', 'training');
  Q.time += 6; Q.month_actions = 0; S.turn.pending = null;
  assert.match(PolishProjects.optionStatus(Q, 'internal_security', 'training').reason, /three trainings/);
  assert.equal(trust(S), 65);
  Q.month_actions = 0; S.turn.pending = null;
  const text = PolishProjects.chooseOption(Q, 'internal_security', 'police_cuts').text;
  assert.match(text, /The police trust us less \(−5\)\.$/);
  assert.equal(trust(S), 60);
});

test('2.04 the scenes of the violence in Polish: the titles and the „Koszt” lines', () => {
  const {engine, Q, S} = weakCamp('pl');
  right(S).mobilisation = 16;
  settle(Q);
  engine.goToScene('polish_event_right_violence');
  assert.match(page(engine), /Bojówki narodowców napadają na studentów Żydów/);
  assert.deepEqual(['@militia', '@police', '@condemn'].map(id => flat(choice(engine, id).title)),
    ['Milicja chroni dzielnice żydowskie', 'Policja ściga sprawców', 'Potępiamy przemoc w Sejmie i w „Robotniku”']);
  assert.match(flat(choice(engine, '@militia').subtitle), /^Koszt: 1 jednostka środków\. /);
  assert.equal(choice(engine, '@police').canChoose, false);
  choose(engine, '@condemn');
  assert.match(page(engine), /PPS występuje przeciw przemocy/);
});

test('2.04 (13A) a strike that goes on against the police costs their trust in chapter III (−3), and the option says so', () => {
  const {Q, S} = weakCamp('en');
  S.strikes.records['strike-99-t' + Q.time] = {id: 'strike-99-t' + Q.time, kind: 'own', status: 'active', branches: ['industry'], participants: {industry: 0.5},
    started_at: Q.time - 1, offer: null, repression: {since: Q.time, decided: false}, response_phase: 1, response_answered: 0, awaiting_rejection: null,
    parliament_responses: [], steps: null, state_response: 'repression', clashes: [], history: []};
  PolishUnions.offerCardView(Q);
  assert.match(Q.pl_off_continue_line, /The police trust us less \(−3\)\.$/);
  const before = trust(S);
  PolishUnions.offerCardChoose(Q, 'continue');
  assert.equal(trust(S), before - 3);
});
