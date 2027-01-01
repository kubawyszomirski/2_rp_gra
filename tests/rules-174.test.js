'use strict';

// Z — 1.74 (the user's decisions of 10 XII 2026 on the tenth set of screenshots): no sentence on the characteristics on the month page (1);
// on the card „Jedność i kierownictwo” no „Idź w zaparte”, whose effects go to „Nie reaguj”, the user's sentence on a concession, and
// „Przekonaj” for 1 resource instead of a concession when a faction has no demand (2A); the review of a toleration as one simple card —
// keep the support, try to win the cabinet over to changes for 2 resources, a threat only when it needs our votes, or end the support
// (3B); the answers of the parties in plain sentences (4).
const assert = require('node:assert/strict');
const { test } = require('node:test');
const dendry = require('./helpers/dendry');

const flat = c => (c == null ? '' : typeof c === 'string' ? c : Array.isArray(c) ? c.map(flat).join('') :
  typeof c === 'object' ? flat(c.content) + (c.type === 'paragraph' || c.type === 'heading' ? '\n' : '') : String(c));
const choices = engine => (engine.getCurrentChoices() || []).map(c => ({id: c.id, title: flat(c.title).trim(), subtitle: flat(c.subtitle).trim(), ok: c.canChoose !== false}));
const find = (engine, id) => choices(engine).find(c => c.id === id);
const choose = (engine, id) => engine.choose((engine.getCurrentChoices() || []).findIndex(c => c.id === id));
const page = engine => flat(engine.ui.paragraphs);
const pl = fn => {
  try { return fn(); } finally { PolishRules.setLanguage('en'); }
};
const setDissent = (Q, id, value, reverse) => PolishGovernment.factionReaction(Q, id, {dissent: value - Q.S.actors.pps.factions[id].dissent},
  {id: 'fixture:' + id, kind: 'stance', reverse: reverse || null});

// Grabski tolerated by PPS from January 1924; with `decides` a Sejm in which he has no majority without PPS.
function grabskiToleration(decides) {
  const engine = dendry.startGame(1922, 'pl'), Q = engine.state.qualities, S = Q.S;
  if (decides) {
    const club = id => S.parliament.clubs.find(c => c.id === id);
    club('pps').seats += 265;
    for (const [id, n] of [['other', 134], ['zln', 83], ['pschd', 27], ['psl_piast', 21]]) club(id).seats -= n;
  }
  Q.time = PolishRules.timeOf(1924, 1); Q.year = 1924; Q.month = 1;
  PolishGovernment.beginFormation(Q, {reason: 'crisis', mandatory: true});
  PolishGovernment.setDraft(Q, 'configuration_id', 'expert');
  PolishGovernment.setDraft(Q, 'candidate_id', 'grabski');
  PolishGovernment.setDraft(Q, 'pps_mode', 'external_support');
  PolishGovernment.submitFormation(Q);
  assert.deepEqual([S.cabinet.pm, S.cabinet.pps_mode], ['grabski', 'external_support']);
  // Z — 1.90 (decision 2A of 13 XII 2026): no review after three months; the end of the term after six is the one card of the toleration.
  for (let i = 0; i < 6; i++) {
    Q.time += 1; Q.month += 1;
    PolishGovernment.settleAgreements(Q);
    if (i < 5) assert.equal(PolishGovernment.responseCase(Q), null, 'no review after three months');
  }
  S.party_orgs.cash = 3;
  assert.equal(PolishGovernment.responseCase(Q).kind, 'renewal');
  engine.goToScene('polish_government_response');
  return engine;
}

test('1.74 (1): strona miesiąca nie mówi już, że charakterystyka zaczyna działać', () => pl(() => {
  const engine = dendry.startGame(1922, 'pl'), Q = engine.state.qualities;
  PolishRules.profileState(Q.S).seeds.unionism = 20;
  PolishRules.profileRefresh(Q, 'fixture');
  Q.time += 1;
  engine.goToScene('main');
  assert.equal(Q.pl_profile_notices, '');
  assert.doesNotMatch(page(engine), /zaczyna działać/);
  engine.goToScene('status');
  assert.equal(Q.pl_top_profile, 'Charakterystyka: uzwiązkowienie', 'the characteristic stays on the Party tab');
}));

test('1.74 (2): frakcja z żądaniem — ustępstwo bez dopisku o czterech miesiącach, zdanie użytkownika i „Nie reaguj” ze skutkami „Idź w zaparte”', () => pl(() => {
  const engine = dendry.startGame(1922, 'pl'), Q = engine.state.qualities, f = Q.S.actors.pps.factions;
  PolishParty.stanceChoose(Q, 'ussr_position', 'sympathetic');
  setDissent(Q, 'centrum', 44, null);
  PolishParty.writeMirrors(Q);
  engine.goToScene('main');
  dendry.playCard(engine, 'polish_party_unity');
  assert.equal(Q.pl_unity_intro, 'W Centrum PPS rośnie niezadowolenie: chcą, żeby PPS wycofała swoją deklarację w sprawie państwa sowieckiego. ' +
    'Możemy zadowolić frakcję ustępstwem, zanim niezadowolenie zamieni się w otwarty bunt.');
  assert.deepEqual(choices(engine).map(c => c.id), ['polish_party_unity.concession_centrum', 'polish_party_unity.expel_centrum', 'polish_party_unity.silent', 'easy_discard']);
  assert.equal(find(engine, 'polish_party_unity.concession_centrum').subtitle, 'Koszt: decyzja miesiąca. Ustępujemy frakcji w drobniejszych sprawach partyjnych: jej niezadowolenie spada (−8), ale żądanie pozostaje.');
  assert.equal(find(engine, 'polish_party_unity.silent').subtitle, 'Koszt: 0 jednostek środków. Kierownictwo odrzuca żądanie: niezadowolenie frakcji wzrasta (+5), ale pozostałe frakcje stają za ' +
    'kierownictwem i ich niezadowolenie spada (−3).');
  assert.doesNotMatch(page(engine), /nie stawia jeszcze konkretnego żądania|cztery miesiące|Idź w zaparte/);
  const before = [f.centrum.dissent, f.lewica.dissent, f.pilsudczycy.dissent];
  choose(engine, 'polish_party_unity.silent');
  assert.deepEqual([f.centrum.dissent, f.lewica.dissent, f.pilsudczycy.dissent], [before[0] + 5, Math.max(0, before[1] - 3), Math.max(0, before[2] - 3)]);
  assert.equal(Q.month_actions || 0, 0, '„Nie reaguj” does not use the decision of the month');
  assert.match(page(engine), /Kierownictwo odrzuca żądania Centrum PPS\. Frakcja jest bardziej niezadowolona, ale pozostałe frakcje stają za kierownictwem\./);
}));

test('1.74 (2A): frakcja bez żądania — zamiast ustępstwa „Przekonaj” za 1 jednostkę środków', () => pl(() => {
  const engine = dendry.startGame(1922, 'pl'), Q = engine.state.qualities, S = Q.S, f = S.actors.pps.factions;
  setDissent(Q, 'centrum', 40, null);
  PolishParty.writeMirrors(Q);
  engine.goToScene('main');
  dendry.playCard(engine, 'polish_party_unity');
  assert.equal(Q.pl_unity_intro, 'W Centrum PPS rośnie niezadowolenie. Możemy przekonać frakcję, zanim niezadowolenie zamieni się w otwarty bunt.');
  const ids = choices(engine).map(c => c.id);
  assert.ok(ids.includes('polish_party_unity.persuade_centrum') && !ids.includes('polish_party_unity.concession_centrum'), JSON.stringify(ids));
  const persuade = find(engine, 'polish_party_unity.persuade_centrum');
  assert.deepEqual([persuade.title, persuade.subtitle], ['Przekonaj Centrum PPS', 'Koszt: 1 jednostka środków i decyzja miesiąca. Rozmawiamy z działaczami frakcji i tłumaczymy im nasz kurs: jej niezadowolenie spada (−8).']);
  assert.match(find(engine, 'polish_party_unity.silent').subtitle, /^Koszt: 0 jednostek środków\. Kierownictwo nie reaguje: niezadowolenie frakcji wzrasta \(\+5\)/);
  const cash = S.party_orgs.cash, dissent = f.centrum.dissent;
  choose(engine, 'polish_party_unity.persuade_centrum');
  assert.deepEqual([S.party_orgs.cash, f.centrum.dissent, Q.month_actions], [cash - 1, dissent - 8, 1]);
  assert.match(page(engine), /Kierownictwo rozmawia z działaczami Centrum PPS i przekonuje ich; frakcja się uspokaja\./);
  // Without money the option says why.
  const R = dendry.startGame(1922, 'pl').state.qualities;
  setDissent(R, 'lewica', 40, null);
  R.S.party_orgs.cash = 0;
  assert.equal(PolishParty.unityStatus(R, 'persuade', 'lewica').reason, 'Wymaga 1 jednostki środków.');
  // Two discontented factions: since 1.76 the card speaks of one of them, and „Nie reaguj” raises only its discontent; the other two
  // factions stand behind the leadership.
  setDissent(R, 'centrum', 35, null);
  PolishParty.unityView(R);
  assert.equal(R.pl_unity_silent_line, 'Kierownictwo nie reaguje: niezadowolenie frakcji wzrasta (+5), ale pozostałe frakcje stają za kierownictwem i ich niezadowolenie spada (−3).');
}));

test('1.74 (3B), since 1.90 (2A) at the end of the term: co rząd robi w budżecie, a opcje: utrzymać, przekonać za 2 środki, wycofać; groźba tylko gdy potrzebuje naszych głosów', () => pl(() => {
  const engine = grabskiToleration(false), Q = engine.state.qualities, S = Q.S;
  assert.match(page(engine), /Kończy się nasze sześciomiesięczne porozumienie o tolerowaniu rządu Władysława Grabskiego\. W budżecie stawia on na cięcia wydatków państwa i podatki, które płacą wszyscy\. Nie zgadzamy się z tym, ale rząd ma większość także bez naszych głosów\./);
  assert.doesNotMatch(page(engine), /Wyjście z tej karty/);
  assert.deepEqual(choices(engine).map(c => c.id), ['polish_government_support.maintain', 'polish_government_response.convince', 'polish_government_support.withdraw']);
  const convince = find(engine, 'polish_government_response.convince');
  assert.deepEqual([convince.title, convince.subtitle], ['Przekonujemy rząd do zmian',
    'Koszt: 2 jednostki środków. Prosimy o zasiłki dla bezrobotnych z zapewnionym finansowaniem; nie ma pewności, że rząd się zgodzi. Nasze poparcie trwa dalej.']);
  assert.equal(PolishGovernment.convinceChance(Q), 0.5, 'the neutral relation with a non-party premier');
  // A refusal: 2 resources spent, the support goes on, nothing enters the plan.
  const open = PolishGovernment.responseCase(Q);
  S.rng.rolls['toleration:convince:' + open.case_id] = 0.9;
  choose(engine, 'polish_government_response.convince');
  assert.equal(S.party_orgs.cash, 1);
  assert.match(page(engine), /Nie przekonaliśmy rządu: nie zmienia swojego budżetu\.\s*Nasze poparcie trwa dalej, teraz bez terminu\./);
  assert.equal(PolishGovernment.responseCase(Q), null, 'the review is answered');
  assert.ok(!(S.cabinet.plan || []).some(o => o.topic === 'worker_protection'));
  // Where Grabski needs our votes the threat is there too; a success puts the benefits into his plan.
  const other = grabskiToleration(true), R = other.state.qualities;
  assert.match(page(other), /Nie zgadzamy się z tym, a rząd potrzebuje naszych głosów\./);
  assert.deepEqual(choices(other).map(c => c.id), ['polish_government_support.maintain', 'polish_government_response.convince',
    'polish_government_support.bargain', 'polish_government_support.withdraw']);
  R.S.rng.rolls['toleration:convince:' + PolishGovernment.responseCase(R).case_id] = 0.1;
  choose(other, 'polish_government_response.convince');
  assert.match(page(other), /Udało się przekonać rząd: zasiłki dla bezrobotnych z zapewnionym finansowaniem wchodzą do jego planu/);
  assert.ok(R.S.cabinet.plan.some(o => o.topic === 'worker_protection'));
  assert.ok(R.S.cabinet.accepted_postulates.includes('worker_protection'));
}));

test('1.74 (4): odpowiedzi partii prostymi zdaniami, partie z tym samym powodem razem', () => pl(() => {
  PolishRules.setLanguage('pl');
  const r = reason => ({accept: false, reasons: [reason]});
  const text = PolishGovernment.describeAnswers({evaluations: [
    Object.assign(r('score 41.0 is below 60'), {actor: 'npr'}), {actor: 'psl_wyzwolenie', accept: true, reasons: []},
    Object.assign(r('score 30.0 is below 60'), {actor: 'psl_piast'}), Object.assign(r('score 20.0 is below 60'), {actor: 'pschd'}),
    Object.assign(r('score 10.0 is below 60'), {actor: 'zln'}), {actor: 'grabski', accept: true, reasons: []}]});
  // The same reason with different scores is one group: the screenshot of 10 XII 2026 in plain words.
  assert.equal(text, 'Zgadzają się tylko PSL „Wyzwolenie” i Władysław Grabski; NPR, PSL „Piast”, chadecja i endecja odmawiają, bo ten program jest zbyt odległy od ich poglądów.');
  assert.equal(PolishGovernment.describeAnswers({evaluations: [Object.assign(r('score 41.0 is below 60'), {actor: 'pschd'})]}),
    'Chadecja odmawia, bo ten program jest zbyt odległy od jej poglądów.');
  assert.equal(PolishGovernment.describeAnswers({evaluations: [Object.assign(r('score 41.0 is below 60'), {actor: 'psl_piast'})]}),
    'PSL „Piast” odmawia, bo ten program jest zbyt odległy od jego poglądów.');
  const grouped = PolishGovernment.describeAnswers({evaluations: [
    {actor: 'npr', accept: false, reasons: ['relation below 40']}, {actor: 'zln', accept: false, reasons: ['relation below 40']},
    {actor: 'pschd', accept: false, reasons: ['red line: communists in cabinet']}]});
  assert.equal(grouped, 'NPR i endecja odmawiają, bo mają z nami zbyt chłodne stosunki; chadecja odmawia, bo to dla niej nie do przyjęcia: komuniści w gabinecie.');
  assert.equal(PolishGovernment.describeAnswers({evaluations: [{actor: 'npr', accept: true, reasons: []}]}), 'Zgadza się NPR.');
}));
