'use strict';

// Z — 1.89 (the user's notes and decisions of 13 XII 2026 on the eighteen screenshots): the contact with the KPP also in the Sejm (3B) and
// both cards of the KPP back after two years (4A); the talks with the other parties in the Parliament deck (7); the bills without
// resources (8A); no card of a motion our votes cannot change, and the one answer „O cześć wam, panowie sarmaci…!” after the coalition
// (10A); one expansion of the Milicja (12A); TUR founded once with every course (13B); the secular state as the present line towards the
// Church, with short options and the breakers on the result page (14A, 15); the endecja, the Christian Democrats and PSL Piast for full
// civilian oversight of the army (17A); the cabinet summary only when something is set on it (18A). Other tests changed with the release
// check the texts of the opening, the cult, the motion, the wage dispute and the formation.
const assert = require('node:assert/strict');
const { test } = require('node:test');
const fs = require('node:fs');
const path = require('node:path');
const dendry = require('./helpers/dendry');

const flat = c => (c == null ? '' : typeof c === 'string' ? c : Array.isArray(c) ? c.map(flat).join('') :
  typeof c === 'object' ? flat(c.content) + (c.type === 'paragraph' || c.type === 'heading' ? '\n' : '') : String(c));
const choices = engine => (engine.getCurrentChoices() || []).map(c => ({id: c.id, title: flat(c.title).trim(), subtitle: flat(c.subtitle).trim(), ok: c.canChoose !== false}));
const pl = fn => {
  try { return fn(); } finally { PolishRules.setLanguage('en'); }
};
const read = file => fs.readFileSync(path.join(__dirname, '..', file), 'utf8');
const free = Q => { if (Q.S.turn.pending) { Q.S.turn.pending.phase = 'settled'; Q.S.turn.pending = null; } Q.month_actions = 0; Q.S.party_orgs.cash = 5; };

test('1.89 (3B, 4A): with the contact open the KPP deputies vote for the bills of PPS; both cards of the KPP rest two years', () => pl(() => {
  const engine = dendry.startGame(1922, 'pl'), Q = engine.state.qualities, S = Q.S;
  const ours = {sponsor: 'pps'}, theirs = {sponsor: 'cabinet'};
  assert.equal(PolishProjects.clubVote(S, 'kpp', ours, {}), 'abstain', 'no contact: the communists abstain');
  S.actors.relations.kpp = 20;
  PolishGovernment.kppContact(Q);
  assert.equal(S.actors.kpp_channel.contact_open, true);
  assert.equal(PolishProjects.clubVote(S, 'kpp', ours, {}), 'yes', 'the contact: they vote for our bills');
  assert.equal(PolishProjects.clubVote(S, 'kpp', theirs, {}), 'abstain', 'but not for the bills of the cabinet');
  assert.equal(PolishRules.CARD_REST_MONTHS.polish_party_kpp_contact, 24);
  assert.equal(PolishRules.CARD_REST_MONTHS.polish_party_kpp_cooperation, 24);
  const contact = read('source/i18n/pl/scenes/party_affairs/polish_party_kpp_contact.scene.json');
  assert.match(contact, /Komuniści w związkach zawodowych szukają pól do współpracy\. Nawiązanie kontaktu z KPP pozwoli nam na współpracę przy akcjach strajkowych oraz w Sejmie\./);
  assert.doesNotMatch(contact + read('source/i18n/pl/scenes/party_affairs/polish_party_kpp_cooperation.scene.json'), /decyzja miesiąca zostaje wolna/);
}));

test('1.89 (7): the talks with the other parties are a card of the Parliament deck and keep their four months of rest', () => {
  const engine = dendry.startGame();
  const tags = engine.game.scenes.inter_party_relationships.tags || [];
  assert.ok(tags.includes('parliament_affairs') && !tags.includes('party_affairs'), JSON.stringify(tags));
  assert.equal(PolishRules.CARD_REST_MONTHS.inter_party_relationships, 4);
  assert.match(read('source/scenes/main.scene.dry'), /polish_parliament_actions_available[\s\S]*cardRest\(Q, choice\.id\) > 0/, 'a resting card does not open the deck');
});

test('1.89 (6): „Potęp kult” says that we condemn the cult without a conflict with the Church', () => pl(() => {
  const map = JSON.parse(read('source/i18n/pl/scenes/polish_event_niewiadomski_cult.scene.json')).lines;
  assert.ok(Object.values(map).includes('title: Potęp kult'));
  assert.ok(Object.values(map).some(v => /^subtitle: Koszt: 0 jednostek środków\. Potępiamy kult zamachowca, ale nie wchodzimy w konflikt z Kościołem/.test(v)));
}));

test('1.89 (12A): one expansion of the Milicja — 150 members and one level of training for 2 resources, again in two months', () => pl(() => {
  const engine = dendry.startGame(1922, 'pl'), Q = engine.state.qualities, S = Q.S;
  S.party_orgs.cash = 5;
  const members = S.militia.strength, level = PolishParty.militiaLevel(S.militia), centrum = S.actors.pps.factions.centrum.dissent;
  const text = PolishParty.militiaChoose(Q, 'expand');
  assert.equal(text, 'Milicja zyskuje 150 członków i szkoli ich: wyszkolenie na poziomie ' + (level + 1) + ' z 5.');
  assert.deepEqual([S.militia.strength, PolishParty.militiaLevel(S.militia), S.party_orgs.cash, Q.month_actions], [members + 150, level + 1, 3, 1]);
  free(Q);
  S.party_orgs.cash = 1.5;
  assert.equal(PolishParty.militiaStatus(Q, 'expand').reason, 'Znów dostępne za 2 miesiące.');
  assert.equal(S.actors.pps.factions.centrum.dissent, centrum + 3, 'the first training worries the Centre');
  assert.equal(S.cooldowns['militia.expand'], Q.time + 2);
  delete S.cooldowns['militia.expand'];
  assert.equal(PolishParty.militiaStatus(Q, 'expand').reason, 'Wymaga 2 jednostek środków.');
  free(Q);
  const centrum2 = S.actors.pps.factions.centrum.dissent;
  PolishParty.militiaChoose(Q, 'expand');
  assert.equal(S.actors.pps.factions.centrum.dissent, centrum2, 'only the first training');
  free(Q);
  // At the most members the expansion still trains; at both limits it waits for nothing more.
  delete S.cooldowns['militia.expand'];
  S.militia.strength = 800;
  assert.match(PolishParty.militiaChoose(Q, 'expand'), /^Milicja ma już 800 członków i szkoli ich: wyszkolenie na poziomie/);
  free(Q);
  delete S.cooldowns['militia.expand'];
  S.militia.militancy = 0.70;
  assert.equal(PolishParty.militiaStatus(Q, 'expand').reason, 'Milicja ma 800 członków i najwyższe wyszkolenie.');
  // The guard in the districts shortens the wait to one month.
  S.militia.strength = 300;
  S.militia.militancy = 0.25;
  S.militia.districts_at = Q.time;
  free(Q);
  PolishParty.militiaChoose(Q, 'expand');
  assert.equal(S.cooldowns['militia.expand'], Q.time + 1);
  // The card: one option in place of the recruitment and the training.
  free(Q);
  delete S.cooldowns['militia.expand'];
  engine.goToScene('polish_party_militia');
  const list = choices(engine);
  assert.ok(!list.some(c => /\.(recruit|militarize)$/.test(c.id)));
  const expand = list.find(c => c.id === 'polish_party_militia.expand');
  assert.equal(expand.title, 'Rozbuduj Milicję');
  // Z — 1.92 (3): plain sentences, without the two months; the Centre is suspicious only before the first training (it was done above).
  assert.equal(expand.subtitle, 'Koszt: 2 jednostki środków. Do Milicji wstępują nowi członkowie, a ćwiczenia podnoszą jej wyszkolenie, więc lepiej chroni strajkujących i ma większe szanse w oporze zbrojnym.');
}));

test('1.89 (13B): TUR is founded once for 2 resources and opens every course; no levels to build and no bonus to the organisers', () => pl(() => {
  const engine = dendry.startGame(1922, 'pl'), Q = engine.state.qualities, S = Q.S;
  S.party_orgs.cash = 6;
  const before = PolishParty.expansionMultiplier(S, { kind: 'branch', id: 'industry' });
  PolishParty.organizationsChoose(Q, ['tur']);
  assert.equal(S.party_orgs.cash, 4);
  assert.equal(PolishParty.expansionMultiplier(S, { kind: 'branch', id: 'industry' }), before, 'no 5% for the organisers');
  free(Q);
  for (const course of ['civil_rights', 'union_cadres', 'national_education']) {
    assert.equal(PolishParty.courseStatus(Q, course, PolishParty.courseTarget(Q, course)).available, true, course);
  }
  assert.equal(PolishParty.packageStatus(Q, 'tur', 0).reason, 'Towarzystwo Uniwersytetu Robotniczego już działa.');
  // An older save at level 1 has every course as well.
  S.party_orgs.tur.level = 1;
  assert.equal(PolishParty.courseStatus(Q, 'national_education', PolishParty.courseTarget(Q, 'national_education')).available, true);
  assert.doesNotMatch(read('source/i18n/pl/scenes/party_affairs/polish_party_organizations.scene.json'), /Rozbuduj Towarzystwo/);
}));

test('1.89 (14A, 15): the secular state is the present line; the truce and the agreement name their breakers on the result page', () => pl(() => {
  const engine = dendry.startGame(1922, 'pl'), Q = engine.state.qualities, S = Q.S;
  Q.sejm_first_election_completed = 1;
  Q.time = PolishRules.timeOf(1923, 1); Q.year = 1923; Q.month = 1;
  Q.S.turn.pending = null; Q.month_actions = 0;
  assert.equal(PolishPolitics.churchLineAvailable(Q), true);
  const text = PolishPolitics.churchLineChoose(Q, 'truce');
  assert.match(text, /Dopóki trwa rozejm, ambona nie wzywa, by nie głosować na nas, a biskupi nie wydają przeciw PPS listów pasterskich\. Rozejm zerwie projekt świeckiej szkoły albo przerywania ciąży, kampania przeciw władzy kleru nad szkołą, nasze poparcie dla rozdziału Kościoła od państwa albo świecka ustawa naszych ministerstw, a wtedy stosunki z Kościołem się pogorszą \(−10\)\.$/);
  assert.equal(S.actors.church_line.choice, 'truce');
  const scene = read('source/scenes/party_affairs/polish_party_church_line.scene.dry');
  assert.doesNotMatch(scene, /@keep|We keep our line/);
}));

test('1.89 (17A): the endecja, the Christian Democrats and PSL Piast vote for full civilian oversight of the army; the friends of Piłsudski against', () => {
  const engine = dendry.startGame(1922, 'en'), Q = engine.state.qualities, S = Q.S;
  Q.sejm_first_election_completed = 1;
  Q.time = PolishRules.timeOf(1925, 11); Q.year = 1925; Q.month = 11;
  Object.assign(S.cabinet, { pm: 'witos', pm_name: 'Wincenty Witos', party: 'psl_piast', partner_ids: ['psl_piast', 'pschd', 'zln'],
    supporter_ids: [], pps_mode: 'opposition', status: 'active', sanacja: false });
  S.politics.cases.military_case = { id: 'military_case', kind: 'military', status: 'open', subject: 'test', opened_at: Q.time };
  const bill = {sponsor: 'pps', flags: ['army_against_pilsudski'], t: Q.time, programme: {army: 2}, costs_budget: true};
  S.economy.budget = -2;
  for (const club of ['zln', 'pschd', 'psl_piast']) assert.equal(PolishProjects.clubVote(S, club, bill, {}), 'yes', club);
  for (const club of ['psl_wyzwolenie', 'npr']) assert.equal(PolishProjects.clubVote(S, club, bill, {}), 'no', club);
  // Before May 1923 PSL Piast was still among the friends of Piłsudski.
  assert.equal(PolishProjects.clubVote(S, 'psl_piast', Object.assign({}, bill, {t: PolishRules.timeOf(1923, 3)}), {}), 'no');
  // The compromise on the command keeps its old votes.
  assert.notEqual(PolishProjects.clubVote(S, 'npr', {sponsor: 'pps', flags: ['army_compromise'], t: Q.time, programme: {army: 0}}, {}), 'yes');
});

test('1.89 (10A, 18A): the formation scene has the one answer, the summary that goes on by itself and the votes on the result page', () => {
  const scene = read('source/scenes/polish_cabinet_formation.scene.dry');
  assert.match(scene, /@stay_out\ntitle: \[\? if pl_form_coalition = 1 : Hail to you, gentlemen Sarmatians…! \?\]\[\? if pl_form_coalition = 0 : We stay in opposition \?\]/);
  assert.match(scene, /@summary\nnew-page: true\ngo-to: submit if pl_form_skip_summary = 1/);
  assert.match(scene, /\[\? if pl_form_show_votes : \*\*Votes in the Sejm:\*\* \[\+ pl_form_votes \+\] \?\]/);
  const map = JSON.parse(read('source/i18n/pl/scenes/polish_cabinet_formation.scene.json')).lines;
  assert.ok(Object.values(map).some(v => /O cześć wam, panowie sarmaci…!/.test(v)));
  assert.equal(typeof PolishGovernment.ppsVoteDecides, 'function');
});
