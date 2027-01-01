'use strict';

// Z — 1.70 (the user's decisions of 10 XII 2026 on the seventh set of screenshots): the summary of our offer in lines, without
// "Nasza oferta" and the programme (1); no verdict on the summary for an offer that passes (2B); the result page in the user's words,
// with the note on a minority cabinet kept (3A); the rule of the election of the President in plain words (4A); no Marshal on the page
// of the assassination in the presidential sequence (5); the closing sentence of the card After the Assassination (6A); the result of
// restraint (7A); and the broken word of the Left said only when a campaign in defence of democracy was held in the last year (8A).
const assert = require('node:assert/strict');
const { test } = require('node:test');
const fs = require('node:fs');
const path = require('node:path');
const dendry = require('./helpers/dendry');

const flat = c => (c == null ? '' : typeof c === 'string' ? c : Array.isArray(c) ? c.map(flat).join('') :
  typeof c === 'object' ? flat(c.content) + (c.type === 'paragraph' || c.type === 'heading' ? '\n' : '') : String(c));
const choices = engine => (engine.getCurrentChoices() || []).map(c => ({id: c.id, title: flat(c.title), subtitle: flat(c.subtitle), ok: c.canChoose !== false}));
const pl = fn => {
  try { return fn(); } finally { PolishRules.setLanguage('en'); }
};
const read = file => fs.readFileSync(path.join(__dirname, '..', file), 'utf8');

function formation1922() {
  const engine = dendry.startGame(1922, 'pl'), Q = engine.state.qualities;
  Q.year = 1922; Q.month = 11; Q.time = 11;
  engine._runActions(engine.game.scenes.polish_opening_state.onArrival);
  engine.goToScene('post_event');
  dendry.choose(engine, 'sejm_election.calculate');
  PolishGovernment.beginPostElectionFormation(Q);
  engine.goToScene('polish_cabinet_formation');
  dendry.choose(engine, 'polish_cabinet_formation.variants');
  return engine;
}

test('1.70 (1, 2B, 3A): podsumowanie oferty w linijkach bez „Nasza oferta” i programu, bez wyniku dla oferty, która przechodzi, i wynik słowami gracza', () => pl(() => {
  const engine = formation1922(), Q = engine.state.qualities;
  // Z — 1.89 (decision 18A of 13 XII 2026): nothing is set on the summary here, so the offer goes at once and the result page says who
  // supported it and how the Sejm votes, before the sentence on the new cabinet.
  dendry.choose(engine, 'polish_cabinet_formation.var_expert');
  assert.equal(engine.state.sceneId, 'polish_cabinet_formation.result');
  const result = flat(engine.ui.paragraphs).replace(/\n+/g, '\n');
  assert.match(result.trim(), /^Wynik\nRząd popierają: .*\nGłosy w Sejmie: .*\nSejm wyraża poparcie rządowi Juliana Nowaka, nowa rada ministrów zostaje powołana\.$/);
  assert.doesNotMatch(result, /Nasza oferta|W programie|kandydat Naczelnika|Wystarczająco wiele klubów/);
  assert.equal(Q.S.cabinet.pm, 'nowak');
}));

// Z — 1.89 (decision 18A): in opposition nothing is set on the summary, so the choice goes at once and the result says it once.
test('1.70 (2B): w opozycji wynik na podsumowaniu nie powtarza „PPS zostaje w opozycji”', () => pl(() => {
  const engine = formation1922(), Q = engine.state.qualities;
  dendry.choose(engine, 'polish_cabinet_formation.var_opposition');
  assert.equal(engine.state.sceneId, 'polish_cabinet_formation.result');
  const result = flat(engine.ui.paragraphs);
  assert.match(result, /\nPPS zostaje w opozycji\. ?\n/);
  assert.equal((result.match(/PPS zostaje w opozycji/g) || []).length, 1, 'said once');
}));

test('1.70 (3A): nieprzyjęta oferta, opozycja, rząd mniejszościowy i brak rządu — jedno krótkie zdanie przed zdaniem o nowym rządzie', () => pl(() => {
  const Q = dendry.startGame(1922, 'pl').state.qualities, S = Q.S;
  const view = result => {
    S.history.negotiations.push({kind: 'cabinet', result: result});
    return PolishGovernment.formationResultView(Q);
  };
  const failed = view({pps_offer: {accepted: false, reason: 'too few votes for the budget and against dismissal'},
    appointed: {candidate_id: 'witos', pm_name: 'Wincenty Witos', majority: false, support_seats: 200, by: 'npc'}});
  assert.equal(failed.lead, 'Nasza oferta nie zdobyła poparcia Sejmu (za mało głosów za budżetem i przeciw odwołaniu).');
  assert.equal(failed.appointed, 'Sejm wyraża poparcie rządowi Wincentego Witosa, nowa rada ministrów zostaje powołana.');
  assert.match(failed.minority_note, /^To rząd mniejszościowy: /, 'the note on a minority cabinet stays (3A)');
  assert.equal(failed.failed, '');
  const opposition = view({pps_offer: null, appointed: null});
  assert.equal(opposition.lead, 'PPS zostaje w opozycji.');
  assert.equal(opposition.appointed, '');
  assert.equal(opposition.failed, 'Nie udało się powołać nowego rządu, więc dalej rządzi gabinet tymczasowy.');
  S.cabinet_crisis = {status: 'impasse'};
  assert.equal(view({pps_offer: null, appointed: null}).failed,
    'Nie udało się powołać nowego rządu. Po trzech nieudanych próbach kryzys przeszedł w impas, więc dalej rządzi gabinet tymczasowy.');
  const ours = view({pps_offer: {accepted: true, reason: ''}, appointed: {candidate_id: 'nowak', pm_name: 'Julian Nowak', majority: true, by: 'pps'}});
  assert.deepEqual([ours.lead, ours.minority_note], ['', '']);
  for (const key of ['offer', 'forecast', 'answers']) assert.equal(key in ours, false, key);
}));

test('1.70 (4A, 5): zasada wyboru prezydenta prostymi słowami; strona zabójstwa w sekwencji prezydenckiej bez marszałka', () => {
  const game = read('out/html/game_pl.json'), en = read('out/game.json');
  assert.ok(game.includes('Pierwszego prezydenta Rzeczypospolitej wybiera ",{"type":"emphasis-2","content":"Zgromadzenie Narodowe"},", czyli 444 posłów ' +
    'razem ze 111 senatorami. Głosuje się w turach: po każdej odpada kandydat z najmniejszą liczbą głosów, aż ktoś zdobędzie ponad połowę głosów.'));
  assert.ok(!game.includes('którego woli spośród tych, którzy jeszcze zostali'));
  assert.ok(!en.includes('As Marshal of the Sejm'), 'the page of the assassination in the sequence no longer names the Marshal');
  assert.ok(!game.includes('Jako marszałek Sejmu'));
  assert.ok(game.includes('marszałek Sejmu, zastępuje prezydenta, dopóki Zgromadzenie Narodowe nie wybierze następcy.'), 'the card After the Assassination keeps it');
});

function assassination() {
  const engine = dendry.startGame(1922, 'pl'), Q = engine.state.qualities, S = Q.S;
  Q.time = 12; Q.month = 12;
  S.party_orgs.cash = 5;
  PolishPolitics.securityCrisis(Q, {holder_id: 'gabriel_narutowicz', holder_name: 'Gabriel Narutowicz', date: '1922-12-16', perpetrator: 'Eligiusz Niewiadomski'});
  Q.polish_presidency.current = {office_id: 'prezydent_rp', holder_id: 'maciej_rataj', holder_name: 'Maciej Rataj', status: 'acting', since: '1922-12-16'};
  S.rng.rolls['b4:security_crisis:gabriel_narutowicz:clash'] = 0.999; // fixture: no clash
  return engine;
}
const restraint = engine => choices(engine).find(c => c.id === 'polish_event_assassination_response.restraint').subtitle;

test('1.70 (6A, 7A, 8A): karta „Po zabójstwie” — nowe zdanie, powściągliwość bez warunku w opisie i wynik prostymi słowami', () => pl(() => {
  const engine = assassination(), Q = engine.state.qualities, S = Q.S;
  engine.goToScene('polish_event_assassination_response');
  const text = flat(engine.ui.paragraphs);
  assert.match(text, /Maciej Rataj, marszałek Sejmu, zastępuje prezydenta, dopóki Zgromadzenie Narodowe nie wybierze następcy\./);
  assert.match(text, /\nTeraz musimy zdecydować, jak PPS odpowie na zabójstwo prezydenta\.\n/);
  assert.doesNotMatch(text, /żal i gniew/);
  assert.equal(restraint(engine), 'Koszt: 0 jednostek środków. Zabieramy głos w Zgromadzeniu Narodowym, ale nie wzywamy ludzi na ulice; czekamy na wybór nowego prezydenta.');
  const lewica = S.actors.pps.factions.lewica.dissent;
  PolishPolitics.responseChoose(Q, 'restraint');
  assert.equal(Q.pl_b4_result, 'PPS potępia zabójstwo i wzywa do spokoju, ale nie wyprowadza ludzi na ulice. Następcę prezydenta wybierze Zgromadzenie Narodowe.');
  assert.equal(S.actors.pps.factions.lewica.dissent, lewica, 'without a campaign the Left does not mind');

  const after = assassination(), A = after.state.qualities;
  A.S.party_orgs.press.campaigns = (A.S.party_orgs.press.campaigns || []).concat([{topic: 'democracy', t: A.time - 3}]);
  after.goToScene('polish_event_assassination_response');
  assert.equal(restraint(after), 'Koszt: 0 jednostek środków. Zabieramy głos w Zgromadzeniu Narodowym, ale nie wzywamy ludzi na ulice; czekamy na wybór nowego prezydenta. ' +
    'Niedawno prowadziliśmy kampanię w obronie demokracji, więc Lewica PPS uznaje naszą powściągliwość za złamane słowo: jej niezadowolenie ' +
    'wzrasta (+3).');
  const before = A.S.actors.pps.factions.lewica.dissent;
  PolishPolitics.responseChoose(A, 'restraint');
  assert.equal(A.pl_b4_result, 'PPS potępia zabójstwo i wzywa do spokoju, ale nie wyprowadza ludzi na ulice. Następcę prezydenta wybierze Zgromadzenie Narodowe. ' +
    'Lewica partii liczyła na wielką manifestację, więc jej niezadowolenie wzrasta (+3).');
  assert.ok(A.S.actors.pps.factions.lewica.dissent > before, 'the Left minds after a campaign');
}));

test('1.70 (8A): „Nie angażuj naszych organizacji” przy nabożeństwach mówi o złamanym słowie tylko po kampanii w obronie demokracji', () => pl(() => {
  const engine = dendry.startGame(1922, 'pl'), Q = engine.state.qualities, S = Q.S;
  Q.time = 14; Q.year = 1923; Q.month = 2;
  // Fixture: the commemoration of the assassin is due (cultDue).
  S.politics.due.polish_event_niewiadomski_cult = 'b5:fixture';
  S.politics.episodes.push({id: 'b5:fixture', kind: 'assassin_commemoration'});
  const stayOut = () => {
    engine.goToScene('polish_event_niewiadomski_cult');
    return choices(engine).find(c => c.id === 'polish_event_niewiadomski_cult.stay_out').subtitle;
  };
  assert.equal(stayOut(), 'Koszt: 0 jednostek środków. PPS nie zabiera głosu w sprawie nabożeństw.');
  S.party_orgs.press.campaigns = (S.party_orgs.press.campaigns || []).concat([{topic: 'democracy', t: Q.time - 11}]);
  assert.equal(stayOut(), 'Koszt: 0 jednostek środków. PPS nie zabiera głosu w sprawie nabożeństw. Niedawno prowadziliśmy kampanię w obronie demokracji, ' +
    'więc Lewica PPS uznaje nasze milczenie za złamane słowo: jej niezadowolenie wzrasta (+3).');
  S.party_orgs.press.campaigns[S.party_orgs.press.campaigns.length - 1].t = Q.time - 12;
  assert.equal(stayOut(), 'Koszt: 0 jednostek środków. PPS nie zabiera głosu w sprawie nabożeństw.', 'a campaign older than a year counts no more');
}));
