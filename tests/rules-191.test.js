'use strict';

// Z — 1.91 (the user's decisions of 13 XII 2026 on the twentieth set of notes): the distribution of the press left the card „Organizacje PPS”
// and the popular paper sells from reach 40 (1C); the card „Kontakt z KPP” is called „Kontakt z Komunistyczną Partią Polski” (2); the press
// investigation left the card „Prasa” (3A); the memorandum of the unions left the bill of the progressive tax and its one-day general strike
// stays (4A); and the card „Poparcie dla rządu” of a toleration comes only when the cabinet acts against us — also when its police repress
// our strike or it militarises the railways (5a) and when its clubs vote down our bill (5b) — or, as on the card „Spory w koalicji”, every
// half year while the dispute over the army is open; it says in two sentences why, and offers to assure the premier of our support, one
// condition each (a threat when the cabinet needs our votes, otherwise a request) or to end it (5A).
const assert = require('node:assert/strict');
const { test, beforeEach, afterEach } = require('node:test');
const dendry = require('./helpers/dendry');

let errors = [];
beforeEach(() => { errors = dendry.watchEngineErrors(); });
afterEach(() => assert.deepEqual(errors, [], 'Dendry must not swallow script or condition errors'));

const flat = c => (c == null ? '' : typeof c === 'string' ? c : Array.isArray(c) ? c.map(flat).join('') :
  typeof c === 'object' ? flat(c.content) + (c.type === 'paragraph' || c.type === 'heading' ? '\n' : '') : String(c));
const choices = engine => (engine.getCurrentChoices() || []).map(c => ({id: c.id, title: flat(c.title).trim(), subtitle: flat(c.subtitle).trim(), ok: c.canChoose !== false}));
const find = (engine, id) => choices(engine).find(c => c.id === id);
const choose = (engine, id) => engine.choose((engine.getCurrentChoices() || []).findIndex(c => c.id === id));
const page = engine => flat(engine.ui.paragraphs);
const pl = fn => {
  try { return fn(); } finally { PolishRules.setLanguage('en'); }
};
const pkg = (Q, instruments) => {
  Q.S.economy.pending_package = { id: 'pkg-191', cabinet_id: Q.S.cabinet.id, proposed_at: Q.time, vote_at: Q.time + 1, instruments, status: 'pending' };
};
// PPS tolerates the opening cabinet; `alone` leaves PPS its only supporter, so that the cabinet has no majority without us.
function toleration(alone) {
  const engine = dendry.startJanuaryGame(1922, 'pl'), Q = engine.state.qualities, S = Q.S;
  assert.equal(PolishGovernment.ppsStance(S), 'supporter');
  const clubs = S.parliament.clubs.map(c => c.id).filter(id => id !== 'pps' && id !== 'kpp' && Object.prototype.hasOwnProperty.call(S.actors.relations, id));
  S.cabinet.supporter_ids = alone ? ['pps'] : clubs.concat(['pps']);
  S.cabinet.formed_at = Q.time - 6;
  S.party_orgs.cash = 5;
  return { engine, Q, S };
}

test('1.91 (2, 3A): „Kontakt z Komunistyczną Partią Polski” and the card „Prasa” without the press investigation', () => pl(() => {
  const engine = dendry.startGame(1922, 'pl');
  assert.equal(engine.game.scenes.polish_party_kpp_contact.title, 'Kontakt z Komunistyczną Partią Polski');
  assert.equal(engine.game.scenes['polish_party_media.investigation'], undefined);
  assert.doesNotMatch(engine.game.scenes.polish_party_media.subtitle, /śledztwo/);
}));

test('1.91 (4A): the progressive tax has no memorandum of the unions outside the Sejm; the one-day general strike stays', () => pl(() => {
  const engine = dendry.startGame(1922, 'pl'), Q = engine.state.qualities;
  Q.sejm_first_election_completed = 1;
  Q.time = PolishRules.timeOf(1925, 11); Q.year = 1925; Q.month = 11;
  Object.assign(Q.S.cabinet, { pm: 'witos', pm_name: 'Wincenty Witos', party: 'psl_piast', partner_ids: ['psl_piast', 'pschd', 'zln'],
    supporter_ids: [], pps_mode: 'opposition', status: 'active', sanacja: false });
  const r = PolishProjects.lawCardRecord(Q.S, 'progressive_tax'); r.window_from = Q.time; r.window_until = Q.time + 3;
  assert.equal(PolishProjects.billCardAvailable(Q, 'progressive_tax'), true);
  PolishProjects.billCardView(Q, 'progressive_tax');
  assert.equal(Q.pl_bill_o0_show, 0, 'no memorandum');
  assert.equal(Q.pl_bill_o1_show, 1);
  assert.match(Q.pl_bill_o1_title, /jednodniowy strajk powszechny przeciw drożyźnie/);
  assert.doesNotMatch(Q.pl_bill_o1_title + Q.pl_bill_o2_title, /memoriał/);
}));

test('1.91 (5A): no support card without an act of the cabinet against us; a package brings it with two sentences and no labels', () => pl(() => {
  const { engine, Q, S } = toleration(true);
  assert.equal(PolishGovernment.supportCardAvailable(Q), false, 'no review after half a year');
  pkg(Q, ['indirect', 'customs']);
  assert.equal(PolishGovernment.supportCardCause(Q), 'provocation');
  engine.goToScene('polish_government_support');
  const text = page(engine);
  assert.match(text, /Rząd działa przeciw nam/);
  assert.match(text, /Rząd zgłosił pakiet, który przewiduje podatki pośrednie i cła fiskalne, a to uderza w naszych wyborców\. Tolerujemy ten rząd z zewnątrz, a bez naszych głosów nie ma on większości w Sejmie\./);
  assert.doesNotMatch(text, /Premier:|Pozycja PPS|Zadeklarowane poparcie|Minęło pół roku/);
  assert.deepEqual(choices(engine).map(c => c.id), ['polish_government_support.reassure', 'polish_government_support.condition',
    'polish_government_support.withdraw', 'easy_discard']);
  for (const c of choices(engine).filter(c => c.id !== 'easy_discard')) assert.match(c.subtitle, /^Koszt: /, c.id);
  assert.equal(find(engine, 'polish_government_support.reassure').title, 'Zapewniamy premiera, że może na nas liczyć');
  assert.equal(find(engine, 'polish_government_support.condition').title, 'Stawiamy warunek: zasiłki dla bezrobotnych z zapewnionym finansowaniem');
  assert.match(find(engine, 'polish_government_support.condition').subtitle, /^Koszt: 0 jednostek środków\. Stawiamy go pod groźbą wycofania poparcia/);
  // Assuring the premier: the parties that back the cabinet think better of us, and the act is answered.
  const targets = PolishGovernment.reassureTargets(S);
  const before = targets.map(id => S.actors.relations[id]);
  choose(engine, 'polish_government_support.reassure');
  assert.equal(engine.state.sceneId, 'polish_government_support.reassured');
  assert.deepEqual(targets.map(id => S.actors.relations[id]), before.map(v => Math.min(100, v + PolishGovernment.REASSURE_RELATION)));
  assert.equal(Q.month_actions, 1, 'the decision of the month');
  assert.equal(PolishGovernment.supportCardAvailable(Q), false, 'the act is answered');
  assert.equal(PolishGovernment.ppsStance(S), 'supporter', 'our support goes on');
}));

test('1.91 (5A): a cabinet with a majority without us hears a request for 2 resources; a broken promise is named', () => pl(() => {
  const { engine, Q, S } = toleration(false);
  assert.equal(PolishGovernment.majorityWithoutPPS(S), true);
  pkg(Q, ['benefit_cut']);
  engine.goToScene('polish_government_support');
  assert.match(page(engine), /Rząd zgłosił pakiet, który przewiduje cięcie zasiłku dla bezrobotnych, a to uderza w naszych wyborców\. Tolerujemy ten rząd z zewnątrz, ale ma on większość także bez naszych głosów\./);
  assert.match(find(engine, 'polish_government_support.condition').subtitle, /^Koszt: 2 jednostki środków\. Możemy tylko prosić/);
  choose(engine, 'polish_government_support.condition');
  assert.equal(engine.state.sceneId, 'polish_government_response.convince_result');
  assert.equal(S.party_orgs.cash, 3);
  assert.match(page(engine), /Nasze poparcie trwa dalej\./);
  assert.equal(PolishGovernment.ppsStance(S), 'supporter');
  // A broken promise of our agreement brings the card again and names the promise.
  const agreement = S.agreements[Object.keys(S.agreements).find(id => S.agreements[id].parties.indexOf('pps') >= 0 && S.agreements[id].status === 'active')];
  agreement.obligations.push({ id: 'obl-191', topic: 'worker_protection', owner: S.cabinet.party || S.cabinet.pm, status: 'breached', breached_at: Q.time + 1 });
  Q.time += 1; Q.month_actions = 0; S.turn.pending = null;
  assert.equal(PolishGovernment.supportProvocation(Q).kind, 'breach');
  assert.equal(PolishGovernment.supportReason(Q), 'Rząd nie dotrzymał obietnicy z naszej umowy: pełne zasiłki dla bezrobotnych z zapewnionym finansowaniem.');
}));

test('1.91 (5A): the dispute over the army brings the card every half year, with its own heading and one condition about the army', () => pl(() => {
  const { engine, Q, S } = toleration(true);
  S.politics.cases.military_case = { id: 'military_case', kind: 'military', status: 'open', subject: 'test', opened_at: Q.time - 6 };
  S.cabinet.formed_at = Q.time - 3;
  assert.equal(PolishGovernment.supportCardAvailable(Q), false, 'not in the first half year of the cabinet');
  S.cabinet.formed_at = Q.time - 6;
  assert.equal(PolishGovernment.supportCardCause(Q), 'army');
  // For two months every half year: an unused card does not lie in the deck.
  S.cabinet.formed_at = Q.time - 7;
  assert.equal(PolishGovernment.supportCardCause(Q), 'army');
  S.cabinet.formed_at = Q.time - 8;
  assert.equal(PolishGovernment.supportCardCause(Q), '', 'gone in the third month');
  S.cabinet.formed_at = Q.time - 12;
  assert.equal(PolishGovernment.supportCardCause(Q), 'army', 'back half a year later');
  engine.goToScene('polish_government_support');
  const text = page(engine);
  assert.match(text, /Spór o wojsko/);
  assert.match(text, /Spór o organizację naczelnych władz wojskowych, przez który Piłsudski odszedł z wojska, wciąż nie jest rozstrzygnięty\./);
  assert.deepEqual(choices(engine).map(c => c.id), ['polish_government_support.reassure', 'polish_government_support.condition',
    'polish_government_support.condition_military', 'polish_government_support.withdraw', 'easy_discard']);
  assert.equal(find(engine, 'polish_government_support.condition_military').title, 'Stawiamy warunek: kompromis z Piłsudskim pod kontrolą cywilną');
  assert.match(find(engine, 'polish_government_support.condition_military').subtitle, /^Koszt: 0 jednostek środków\. Żądamy go pod groźbą wycofania poparcia/);
}));

test('1.91 (1C): no press distribution anywhere; the popular „Robotnik” promises an income from its sales', () => pl(() => {
  const engine = dendry.startGame(1922, 'pl'), Q = engine.state.qualities;
  assert.equal(engine.game.scenes['polish_party_organizations.press_distribution'], undefined);
  assert.doesNotMatch(engine.game.scenes.polish_party_organizations.subtitle, /prasa/);
  assert.match(PolishParty.selectionStatus(Q, ['press_distribution']).reason, /Nieznany pakiet/);
  PolishParty.pressView(Q);
  // Z — 1.92 (1): whole sentences, with the user's sentence on the Centre.
  assert.match(Q.pl_media_format_line, /i zacznie zarabiać na sprzedaży, ale czytelnicy będą mu mniej ufać \(−5\)\. Ta decyzja nie spodoba się Centrum PPS \(\+3\)\.$/);
}));

test('1.91 (5a): the police against our strike or the militarised railways bring the card and say so', () => pl(() => {
  const { engine, Q, S } = toleration(true);
  S.strikes.records['rec-191'] = { id: 'rec-191', kind: 'wage_case', status: 'active', branches: ['industry'], repression: { since: Q.time } };
  assert.equal(PolishGovernment.supportProvocation(Q).kind, 'police');
  assert.equal(PolishGovernment.supportCardAvailable(Q), true);
  engine.goToScene('polish_government_support');
  assert.match(page(engine), /Rząd działa przeciw nam/);
  assert.match(page(engine), /Rząd wysłał policję przeciw strajkowi naszych związków\. Tolerujemy ten rząd z zewnątrz/);
  S.strikes.records['rec-191'].rail_militarized = { since: Q.time };
  assert.equal(PolishGovernment.supportReason(Q), 'Rząd zmilitaryzował kolej, żeby złamać strajk kolejarzy.');
  // A repression from before this cabinet or older than two months does not count.
  S.strikes.records['rec-191'].rail_militarized.since = S.strikes.records['rec-191'].repression.since = Q.time - 2;
  assert.equal(PolishGovernment.supportProvocation(Q), null);
}));

test('1.91 (5b): a bill of ours voted down by the parties of the cabinet brings the card and names them', () => pl(() => {
  const { engine, Q, S } = toleration(false);
  const club = S.cabinet.supporter_ids.find(id => id === 'psl_piast') || S.cabinet.supporter_ids.find(id => id !== 'pps');
  S.ballots.push({ id: 'ballot-191', club_votes: { [club]: { vote: 'no', seats: 70 } } });
  S.parliament.laws.push({ id: 'law-191', sponsor: 'pps', initiative: { id: 'unemployment' }, status: 'rejected', cabinet_id: S.cabinet.id,
    closed_at: Q.time, ballot_ids: ['ballot-191'] });
  const p = PolishGovernment.supportProvocation(Q);
  assert.deepEqual([p.kind, p.clubs], ['bill', [club]]);
  engine.goToScene('polish_government_support');
  assert.match(page(engine), /Sejm odrzucił naszą ustawę „Ochrona bezrobotnych”, bo przeciw niej głosowali posłowie partii rządu: /);
  // A bill the parties of the cabinet did not vote against brings nothing.
  S.ballots[S.ballots.length - 1].club_votes[club].vote = 'yes';
  assert.equal(PolishGovernment.supportProvocation(Q), null);
}));
