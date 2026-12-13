'use strict';

// Z — 1.65 (the user's decisions of 5 XII 2026 on the second set of screenshots): the own candidate for President (1B); a trade union that
// holds a grudge against PPS, with „Nie ustępuj” (2B); the reappointment of the same cabinet explained (3A); the Hromada and the communists
// (4A); the founding of BBWR or of the ZNR on a page of its own (6A); the talks by groups and the party of the camp (7, 7c A); the contact
// with the KPP as a card of its own (7b); the results of the election of 1928 stay on the page (8). The list of BBWR (5A) is tested in
// rules-chapter2bbwr151, the label of the street violence (9A) in sidebar and rules-161.
const assert = require('node:assert/strict');
const { test } = require('node:test');
const dendry = require('./helpers/dendry');

const flat = c => (c == null ? '' : typeof c === 'string' ? c : Array.isArray(c) ? c.map(flat).join('') :
  typeof c === 'object' ? flat(c.content) + (c.type === 'paragraph' || c.type === 'heading' ? '\n' : '') : String(c));
const choices = engine => (engine.getCurrentChoices() || []).map(c => ({id: c.id, title: flat(c.title), subtitle: flat(c.subtitle), ok: c.canChoose !== false}));
const pl = fn => {
  try { return fn(); } finally { PolishRules.setLanguage('en'); }
};

test('1.65 (1B, 3A, 8): „Zgłoś własnego kandydata”, ponowne powołanie rządu wyjaśnione, a wyniki wyborów 1928 zostają na stronie', () => pl(() => {
  const engine = dendry.startGame(1922, 'pl');
  const own = engine.game.scenes['polish_chapter_two_president.own'];
  assert.equal(flat(own.title), 'Zgłoś własnego kandydata');
  // Z — 1.85: if he drops out, we decide in the last vote.
  assert.match(flat(own.subtitle), /^Koszt: 0 jednostek środków\. Zgłaszamy Zygmunta Marka, który dostanie głosy lewicy; jeśli odpadnie, zdecydujemy w ostatnim głosowaniu\. Centrum jest zadowolone \(−1\), a nasze stosunki z Piłsudskim trochę się psują \(−1\)\.$/);
  engine.goToScene('polish_event_sanacja_confidence');
  const text = flat(engine.ui.paragraphs);
  assert.match(text, /Po zamachu majowym rządzi gabinet obozu Piłsudskiego, który nie ma większości w Sejmie\./);
  // Z — 1.76 (the user's note of 10 XII 2026): the sentence on the Constitution in the user's words.
  assert.match(text, /Konstytucja każe rządowi ustąpić na żądanie Sejmu, a powoływanie tych samych ministrów to jej jawne naruszenie\./);
  assert.ok(choices(engine).every(c => !/relacja/.test(c.subtitle)), 'stosunki, not relacja');
  // The page of a cabinet of the camp that stays opens no new page, so the hemicycle and the table above it stay.
  assert.ok(!engine.game.scenes['sejm_election.sanacja'].newPage);
}));

test('1.65 (2B): związek zawodowy ma żal do PPS — przyczyna i skutek na karcie, spotkanie z działaczami albo „Nie ustępuj”', () => pl(() => {
  const engine = dendry.startGame(1922, 'pl');
  const Q = engine.state.qualities, S = Q.S, rail = S.unions.rail;
  rail.dissent = 20;
  rail.dissent_causes.push({id: 'order:s1', amount: 10, status: 'open'}, {id: 'underfunded:s1:t3', amount: 3, status: 'open'});
  engine.goToScene('polish_union_agenda');
  const text = flat(engine.ui.paragraphs);
  assert.match(text, /Związek zawodowy ma żal do PPS/);
  assert.match(text, /Związek kolejarzy ma żal do kierownictwa PPS o to, że wezwało do zakończenia strajku bez wywalczonych warunków\. Dopóki spór trwa, najdłużej rok, robotnicy tej branży niechętnie idą za wezwaniami partii — zarówno do strajku, jak i do jego zakończenia\./);
  assert.deepEqual(choices(engine).map(c => c.title), ['Spotkaj się z działaczami związku', 'Nie ustępuj', 'Odłóż na rękę']);
  assert.equal(choices(engine)[1].subtitle, 'Koszt: 0 jednostek środków. Spór się kończy, ale związek mniej nam ufa i nadal niechętnie idzie za wezwaniami partii.'); // Z — 1.68 (6A): plainer wording, a year at most
  // „Nie ustępuj”: every open cause is closed, the trust falls, the dissent stays, and the month's decision is not used.
  const trust = rail.trust;
  dendry.choose(engine, 'polish_union_agenda.firm');
  assert.deepEqual(rail.dissent_causes.map(c => c.status), ['refused', 'refused']);
  assert.ok(rail.trust < trust);
  assert.equal(rail.dissent, 20);
  assert.equal(PolishRules.mainActionAvailable(Q), true);
  assert.equal(PolishUnions.disputeCardAvailable(Q), false, 'the card leaves the hand');
  // The meeting with the activists answers every open cause of the branch at once (−8 dissent).
  const other = dendry.startGame(1922).state.qualities, farm = other.S.unions.farm_labour;
  farm.dissent = 15;
  farm.dissent_causes.push({id: 'underfunded:s2:t4', amount: 3, status: 'open'}, {id: 'underfunded:s2:t5', amount: 3, status: 'open'});
  PolishUnions.mediate(other, 'farm_labour');
  assert.deepEqual([farm.dissent, farm.dissent_causes.map(c => c.status)], [7, ['answered', 'answered']]);
}));

test('1.65 (4A): Hromada to ruch, który ściśle współpracuje z komunistami', () => pl(() => {
  const engine = dendry.startGame(1922, 'pl');
  const Q = engine.state.qualities;
  PolishSecurity.hromadaView(Q);
  assert.match(Q.pl_c2_h_intro, /^Białoruska Włościańsko-Robotnicza Hromada to masowy ruch chłopów i robotników białoruskich, który ściśle współpracuje z komunistami\. Policja aresztowała setki jej działaczy, w tym posłów,/);
}));

test('1.65 (6A): strona „Powstaje BBWR” (albo „Powstaje ZNR”) bez wyboru, raz, przed listami', () => pl(() => {
  const engine = dendry.startGame(1922, 'pl');
  const Q = engine.state.qualities, S = Q.S;
  assert.ok(PolishRules.EVENT_DEFINITIONS.polish_event_bbwr_founded);
  assert.equal(PolishSecurity.bbwrNoticeDue(Q), false, 'no BBWR in chapter I');
  S.chapter.number = 2;
  S.chapter_two = Object.assign(S.chapter_two || {}, {bbwr: {founded_at: Q.time - 1, factor: 1, name: 'BBWR'}});
  assert.equal(PolishSecurity.bbwrNoticeDue(Q), true);
  engine.goToScene('polish_event_bbwr_founded');
  const text = flat(engine.ui.paragraphs);
  assert.match(text, /Powstaje BBWR/);
  assert.match(text, /Przed wyborami zwolennicy Piłsudskiego zakładają Bezpartyjny Blok Współpracy z Rządem, na którego czele staje Walery Sławek\. Blok idzie do wyborów z własną listą i odbierze głosy wielu partiom, także PPS\./);
  assert.deepEqual(choices(engine).map(c => c.title), ['Przyjmujemy do wiadomości.']);
  assert.equal(PolishSecurity.bbwrNoticeDue(Q), false, 'once');
  // The ZNR of the path C; a camp founded long before an old save shows no page.
  S.chapter_two.camp_name = 'znr';
  S.chapter_two.bbwr = {founded_at: Q.time, factor: 0.7, name: 'ZNR'};
  PolishSecurity.bbwrNoticeView(Q);
  assert.equal(Q.pl_bbwr_heading, 'Powstaje ZNR');
  S.chapter_two.bbwr = {founded_at: Q.time - 3, factor: 1, name: 'BBWR'};
  assert.equal(PolishSecurity.bbwrNoticeDue(Q), false);
}));

test('1.65 (7, 7b, 7c): rozmowy z lewicą parlamentarną, PSL Piast, prawicą, mniejszościami, komunistami i BBWR; kontakt z KPP to osobna karta', () => pl(() => {
  const engine = dendry.startGame(1922, 'pl');
  const Q = engine.state.qualities, S = Q.S, R = S.actors.relations;
  engine.goToScene('inter_party_relationships');
  // Z — 1.83 (decision 1B): the talks with the bishops left the card.
  assert.deepEqual(choices(engine).map(c => c.title), ['Rozmowy z lewicą parlamentarną', 'Rozmowy z PSL Piast', 'Rozmowy z prawicą',
    'Rozmowy z klubami mniejszości narodowych', 'Rozmowy z komunistami', 'Odłóż na rękę']);
  assert.match(choices(engine)[0].subtitle, /^Koszt: 0 jednostek środków\. Rozmawiamy z PSL Wyzwolenie i NPR\. Nasze stosunki z PSL Wyzwolenie: \S+, z NPR: \S+; rozmowy poprawią jedne i drugie\.$/);
  assert.match(choices(engine)[2].subtitle, /^Koszt: 0 jednostek środków\. Rozmawiamy z chadecją i endecją\./);
  // One talk with the right improves both parties and the group waits three months.
  const right = [R.pschd, R.zln];
  PolishGovernment.groupTalk(Q, 'right');
  assert.deepEqual([R.pschd, R.zln], right.map(v => v + (v >= 70 ? 2 : 4)));
  assert.equal(S.cooldowns['outreach.right'], Q.time + 3);
  // The party of the camp of Piłsudski: the talks improve the relations with Piłsudski.
  Q.month_actions = 0;
  if (S.turn.pending) { S.turn.pending.phase = 'settled'; S.turn.pending = null; }
  assert.equal(PolishGovernment.groupTalkStatus(Q, 'camp').reason, 'Obóz Piłsudskiego nie ma jeszcze własnego ugrupowania.');
  Q.parties.push('bbwr');
  Q.pl_camp_name = 'BBWR';
  engine.goToScene('inter_party_relationships');
  const camp = choices(engine).find(c => c.id === 'inter_party_relationships.camp');
  assert.equal(camp.title, 'Rozmowy z BBWR');
  assert.match(camp.subtitle, /^Koszt: 0 jednostek środków\. BBWR to ugrupowanie obozu Piłsudskiego\. Nasze stosunki z Piłsudskim: \S+( \S+)?; rozmowy je poprawią\.$/);
  const pils = R.pilsudski;
  PolishGovernment.groupTalk(Q, 'camp');
  assert.equal(R.pilsudski, Math.min(100, pils + (pils >= 70 ? 2 : 4)));
  // The contact with the KPP: a card of its own while the contact is closed.
  const fresh = dendry.startGame(1922, 'pl'), FQ = fresh.state.qualities;
  fresh.goToScene('main');
  assert.ok((fresh.state.currentHands.main || []).some(card => card.id === 'polish_party_kpp_contact') || PolishGovernment.kppContactStatus(FQ).available);
  fresh.goToScene('polish_party_kpp_contact');
  // Z — 1.69 (decision 2A): „Nie podejmuj kontaktu” is an option of its own (rules-169).
  assert.deepEqual(choices(fresh).map(c => c.title), ['Nawiąż kontakt z KPP', 'Nie podejmuj kontaktu', 'Odłóż na rękę']);
  dendry.choose(fresh, 'polish_party_kpp_contact.open');
  assert.equal(FQ.S.actors.kpp_channel.contact_open, true);
  assert.equal(PolishGovernment.kppContactStatus(FQ).available, false, 'the card leaves the hand');
}));
