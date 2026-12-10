'use strict';

// Z — 1.69 (the user's decisions of 9 XII 2026 on the sixth set of screenshots): TUR at once, with a plain description and the courses
// in a few words (1A); „Nie podejmuj kontaktu” and the user's words on the card of the contact with the KPP (2A); Piłsudski's speech of
// 1922 in September (4A, also in polish-democracy and rules-166); the present strength of the organisation of a branch and its change
// (5A, with the word „siła”); the last sentence of the introduction of the formation (6, also in rules-167); the new lines of the
// variants of a cabinet (7A, also in polish-cabinet and rules-negotiation); the unavailable options folded under one row (8A); and no
// general rule of chapter I on the greyed variants (9A).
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

test('1.69 (1A): Towarzystwo Uniwersytetu Robotniczego powstaje od razu, a opis mówi, czym jest i co daje kurs', () => pl(() => {
  const engine = dendry.startGame(1922, 'pl'), Q = engine.state.qualities, S = Q.S;
  S.party_orgs.cash = 6;
  engine.goToScene('polish_party_organizations');
  const tur = choices(engine).find(c => c.id === 'polish_party_organizations.tur');
  assert.equal(tur.title.trim(), 'Załóż Towarzystwo Uniwersytetu Robotniczego');
  assert.equal(tur.subtitle, 'Koszt: 2 jednostki środków. Towarzystwo Uniwersytetu Robotniczego to oświatowa organizacja PPS. Dzięki niemu nasza praca ' +
    'organizacyjna przynosi więcej, a karta Towarzystwa pozwala prowadzić kurs obywatelski: wykłady dla jednej grupy wyborców, po których ta ' +
    'grupa trwale bardziej ufa PPS.');
  assert.doesNotMatch(tur.subtitle, /czytelnie|dwóch miesiącach/);
  dendry.choose(engine, 'polish_party_organizations.tur');
  assert.deepEqual([S.party_orgs.tur.level, S.party_orgs.tur.active_build], [1, null], 'founded at once');
  assert.match(flat(engine.ui.paragraphs), /PPS inwestuje w Towarzystwo Uniwersytetu Robotniczego: Towarzystwo zaczyna działać\./);
  assert.ok(S.history.reasons.some(r => r.kind === 'tur_level' && r.level === 1 && r.t === Q.time));
  // The next level: the course for trade unionists in a few words.
  PolishParty.organizationsView(Q);
  assert.equal(Q.pl_tur_gain, 'Towarzystwo wchodzi o poziom wyżej: nasza praca organizacyjna przynosi więcej, a karta Towarzystwa pozwala prowadzić ' +
    'kurs dla związkowców: szkolenie działaczy jednej branży, po którym jej związek bardziej ufa PPS i rzadziej się jej sprzeciwia.');
  S.party_orgs.tur.level = 2;
  PolishParty.organizationsView(Q);
  assert.match(Q.pl_tur_gain, /ogólnokrajową kampanię oświatową: wykłady dla trzech grup wyborców naraz, po których wszystkie trwale bardziej ufają PPS\.$/);
  assert.ok(!read('out/html/game_pl.json').includes('Po dwóch miesiącach Towarzystwo'), 'no two months on the card');
}));

test('1.69 (1A): budowa Towarzystwa ze starego zapisu kończy się jak dawniej po dwóch miesiącach', () => {
  const Q = dendry.startGame().state.qualities, S = Q.S;
  S.party_orgs.tur.active_build = {target_level: 1, started_at: Q.time - 1, paid_months: 1};
  PolishParty.settleParty(Q, Q.time);
  assert.deepEqual([S.party_orgs.tur.level, S.party_orgs.tur.active_build], [1, null]);
});

test('1.69 (2A): „Kontakt z KPP” ma słowa gracza i opcję „Nie podejmuj kontaktu”, która nie zużywa decyzji miesiąca, a karta wraca po pół roku', () => pl(() => {
  const engine = dendry.startGame(1922, 'pl'), Q = engine.state.qualities, S = Q.S;
  engine.goToScene('main');
  dendry.playCard(engine, 'polish_party_kpp_contact');
  assert.match(flat(engine.ui.paragraphs), /Komuniści ze związków zawodowych szukają pól do współpracy z nami\. Stały kontakt z KPP pozwoli im w pełni współpracować przy naszych strajkach\./);
  const list = choices(engine);
  assert.deepEqual(list.map(c => c.title), ['Nawiąż kontakt z KPP', 'Nie podejmuj kontaktu', 'Odłóż na rękę']);
  // Z — 1.71 (decision 4A): the sentence on the return is conditional now, so the subtitle ends with a space.
  assert.equal(list[1].subtitle.trim(), 'Koszt: 0 jednostek środków. Nic się nie zmienia, a decyzja miesiąca zostaje wolna. Karta wróci za sześć miesięcy.');
  const kpp = S.actors.relations.kpp, t = Q.time;
  dendry.choose(engine, 'polish_party_kpp_contact.decline');
  assert.match(flat(engine.ui.paragraphs), /Kierownictwo na razie nie odpowiada komunistom\./);
  assert.deepEqual([Q.month_actions || 0, S.actors.relations.kpp, S.actors.kpp_channel.contact_open], [0, kpp, false]);
  assert.equal(PolishRules.cardRest(Q, 'polish_party_kpp_contact'), 6, 'the card rests six months');
  assert.ok(S.history.actions.some(a => a.action_id === 'kpp.contact.declined' && a.t === t && a.cost_t === 0));
  S.actors.relations.kpp = 5;
  assert.equal(PolishGovernment.kppContactStatus(Q).reason, 'Nasze stosunki z KPP są zbyt chłodne.');
}));

test('1.69 (4A): w grze od lipca 1922 wystąpienie Piłsudskiego przychodzi we wrześniu, nie w pierwszym miesiącu', () => {
  const engine = dendry.startGame(1922, 'en', {event: 'keep'}), Q = engine.state.qualities, S = Q.S;
  assert.equal(engine.state.sceneId, 'main');
  assert.deepEqual(S.politics.speeches, []);
  dendry.toSeptemberSpeech(engine);
  assert.deepEqual([Q.year, Q.month, S.politics.speeches.length, S.politics.speeches[0].t], [1922, 9, 1, Q.time]);
  assert.equal(PolishPolitics.criticismUntil(Q), Q.time + 2, 'answered until November');
});

test('1.69 (5A): karta związków podaje obecną siłę organizacji, a wynik mówi, jak się zmieniła', () => pl(() => {
  const engine = dendry.startGame(1922, 'pl'), Q = engine.state.qualities, S = Q.S;
  S.party_orgs.cash = 5;
  S.unions.industry.reach = 36;
  engine.goToScene('main');
  dendry.playCard(engine, 'polish_party_union_investments');
  const line = choices(engine).find(c => c.id === 'polish_party_union_investments.union_organize_industry').subtitle;
  assert.match(line, /^Koszt: 1 jednostka środków\. Obecna siła organizacji: słaba\. Rozwija poparcie miejskiego proletariatu/);
  assert.doesNotMatch(line, /Zasięg|rośnie/);
  dendry.choose(engine, 'polish_party_union_investments.union_organize_industry');
  assert.ok(S.unions.industry.reach >= 40);
  assert.match(flat(engine.ui.paragraphs), /siła organizacji branży przemysłowej wzrosła ze słabej do średniej/);
  // Without a change of the word: „wzrosła, ale nadal jest …”.
  S.unions.rail.reach = 41;
  PolishParty.unionInvestmentsView(Q);
  assert.match(Q.pl_uni_union_organize_rail_line, /Obecna siła organizacji: średnia\./);
}));

test('1.69 (6, 7A, 9A): wstęp i warianty rządu w nowych linijkach, bez ogólnej zasady rozdziału I', () => pl(() => {
  const engine = dendry.startGame(1922, 'pl'), Q = engine.state.qualities, S = Q.S;
  Q.year = 1922; Q.month = 11; Q.time = 11;
  engine._runActions(engine.game.scenes.polish_opening_state.onArrival);
  engine.goToScene('post_event');
  dendry.choose(engine, 'sejm_election.calculate');
  assert.equal(S.chapter.cabinet_rule === 'open', false, 'the rule of chapter I is in force');
  PolishGovernment.beginPostElectionFormation(Q);
  engine.goToScene('polish_cabinet_formation');
  assert.match(flat(engine.ui.paragraphs), /Na ostatniej stronie zobaczymy, czy nasza oferta zdobyła poparcie innych klubów; jeśli tak, wtedy będzie wiążąca\./);
  dendry.choose(engine, 'polish_cabinet_formation.variants');
  const list = choices(engine).filter(c => /\.var_/.test(c.id));
  for (const c of list) assert.doesNotMatch(c.subtitle, /W rozdziale I PPS wchodzi do rządu tylko/, c.id);
  const expert = list.find(c => c.id === 'polish_cabinet_formation.var_expert');
  assert.match(expert.subtitle, /^Status: urzędujący, nasz obecny wybór<br>Linia: bezpartyjny rząd fachowców, bezpartyjni ministrowie<br>Premier: bezpartyjny konserwatysta Julian Nowak<br>Popierają go: .+ — \d+ głos(y|ów) w Sejmie \(większość to \d+\)/);
  const closed = list.filter(c => !c.ok && c.id !== 'polish_cabinet_formation.var_expert');
  assert.ok(closed.length > 0);
  for (const c of closed) assert.match(c.subtitle, /^Linia: rząd .+<br>Partie rządu: \d+ z \d+ posłów/, c.id);
}));

test('1.69 (8A): niedostępne opcje zwinięte pod jednym wierszem „Pokaż niedostępne opcje (N)” na każdej stronie', () => {
  const js = read('out/html/game.js'), css = read('out/html/game.css');
  assert.match(js, /show_unavailable: \{en: 'Show unavailable options', pl: 'Pokaż niedostępne opcje'\}/);
  assert.match(js, /hide_unavailable: \{en: 'Hide unavailable options', pl: 'Ukryj niedostępne opcje'\}/);
  assert.match(js, /addChoicePortraits\(this, shown\);\n\s+foldUnavailable\(this\.\$content\.find\('ul\.choices'\)\.last\(\)\);/, 'every list of choices is folded');
  assert.match(js, /\$closed\.first\(\)\.before\(\$row\)/, 'the row stands where the first unavailable option stood');
  assert.match(css, /ul\.choices li\.unavailable\.pl-folded \{\n\s+display: none;/);
});

// ---- 3O: the card „Komitety bezrobotnych” -------------------------------------------------------------------------------------------
const T = (y, m) => PolishRules.timeOf(y, m);
const at = (Q, y, m) => { Q.time = T(y, m); Q.year = y; Q.month = m; };

test('1.69 (3O): „Komitety bezrobotnych” przychodzą raz w rozdziale I, zimą od XII 1925 albo wcześniej przy bezrobociu 8%', () => {
  const Q = dendry.startGame(1922, 'pl').state.qualities, S = Q.S;
  S.economy.unemployment = 5;
  at(Q, 1924, 11);
  assert.equal(PolishParty.unemployedCommitteesDue(Q), false, 'not before the winter of 1924/25');
  S.economy.unemployment = 9;
  assert.equal(PolishParty.unemployedCommitteesDue(Q), false, 'not before XII 1924, whatever the unemployment');
  at(Q, 1924, 12);
  assert.equal(PolishParty.unemployedCommitteesDue(Q), true, 'earlier when unemployment is high');
  S.economy.unemployment = 5;
  assert.equal(PolishParty.unemployedCommitteesDue(Q), false);
  at(Q, 1925, 6);
  S.economy.unemployment = 9;
  assert.equal(PolishParty.unemployedCommitteesDue(Q), false, 'only in a winter month');
  S.economy.unemployment = 5;
  at(Q, 1925, 12);
  assert.equal(PolishParty.unemployedCommitteesDue(Q), true, 'from XII 1925 at any unemployment');
  assert.equal(PolishRules.nextEvent(Q, ['polish_event_unemployed_committees']), 'polish_event_unemployed_committees', 'the event has its place in the queue');
  S.chapter.number = 2;
  assert.equal(PolishParty.unemployedCommitteesDue(Q), false, 'not in chapter II');
  S.chapter.number = 1;
  PolishParty.unemployedCommitteesChoose(Q, 'nothing');
  at(Q, 1926, 1);
  assert.equal(PolishParty.unemployedCommitteesDue(Q), false, 'once');
  PolishRules.setLanguage('en');
});

test('1.69 (3O): cztery odpowiedzi z kosztem i skutkami słowami, bez decyzji miesiąca', () => pl(() => {
  const fresh = () => {
    const engine = dendry.startGame(1922, 'pl'), Q = engine.state.qualities;
    at(Q, 1925, 12);
    engine.goToScene('polish_event_unemployed_committees');
    return engine;
  };
  let engine = fresh();
  let Q = engine.state.qualities, S = Q.S;
  assert.equal(Q.pl_uc_intro, 'Komuniści zakładają komitety bezrobotnych i żądają zasiłków dla wszystkich bezrobotnych, wstrzymania eksmisji i wypłat pod ' +
    'kontrolą samych bezrobotnych. Wzywają też nasze związki, by wyszły z urzędowego komitetu pomocy, w którym zasiadają obok wojewody i fabrykantów.');
  const list = choices(engine);
  assert.deepEqual(list.map(c => c.title), ['Wejdź do komitetów bezrobotnych', 'Zostań w komitecie pomocy i wnieś żądania bezrobotnych do Sejmu',
    'Odetnij się od komitetów komunistów', 'Nie rób nic']);
  assert.deepEqual(list.map(c => c.subtitle.split('. ')[0]),
    ['Koszt: 0 jednostek środków', 'Koszt: 1 jednostka środków', 'Koszt: 0 jednostek środków', 'Koszt: 0 jednostek środków']);
  // Join: the KPP +5, the unions of industry +4, the Left pleased, the Centre displeased, violence and the right.
  const f = S.actors.pps.factions, kpp = S.actors.relations.kpp, trust = S.unions.industry.trust, lewica = f.lewica.dissent, centrum = f.centrum.dissent;
  const right = S.politics.right ? S.politics.right.mobilisation : 0, actions = Q.month_actions || 0;
  dendry.choose(engine, 'polish_event_unemployed_committees.join');
  assert.equal(S.actors.relations.kpp, kpp + 5);
  assert.equal(S.unions.industry.trust, Math.min(100, trust + 4));
  assert.ok(f.lewica.dissent < lewica && f.centrum.dissent > centrum);
  assert.ok(S.politics.right.mobilisation > right, 'the right is stirred');
  assert.ok(S.politics.violence_episodes.some(e => e.id === 'unemployed_committees:join' && e.applied_at === null), 'street violence at the next settlement');
  assert.equal(Q.month_actions || 0, actions, 'not the month\'s decision');
  assert.match(flat(engine.ui.paragraphs), /Działacze PPS i naszych związków wchodzą do komitetów bezrobotnych/);
  assert.deepEqual(S.actors.communist_cooperation.unemployed_committees, {t: T(1925, 12), choice: 'join'});
  // Relief: costs one resource; greyed with the reason when the party has none.
  engine = fresh(); Q = engine.state.qualities; S = Q.S;
  S.party_orgs.cash = 0;
  engine.goToScene('polish_event_unemployed_committees');
  const relief = choices(engine).find(c => c.id === 'polish_event_unemployed_committees.relief');
  assert.equal(relief.ok, false);
  assert.equal(relief.subtitle, 'Wymaga 1 jednostki środków.');
  S.party_orgs.cash = 3;
  const kpp2 = S.actors.relations.kpp, trust2 = S.unions.industry.trust;
  PolishParty.unemployedCommitteesChoose(Q, 'relief');
  assert.deepEqual([S.party_orgs.cash, S.actors.relations.kpp, S.unions.industry.trust], [2, kpp2, Math.min(100, trust2 + 2)]);
  assert.match(Q.pl_uc_result, /^Nasi związkowcy zostają w komitecie pomocy, a posłowie PPS wnoszą żądania bezrobotnych do Sejmu\./);
  // Refuse and nothing.
  engine = fresh(); Q = engine.state.qualities; S = Q.S;
  const kpp3 = S.actors.relations.kpp, c3 = S.actors.pps.factions.centrum.dissent, l3 = S.actors.pps.factions.lewica.dissent;
  PolishParty.unemployedCommitteesChoose(Q, 'refuse');
  assert.equal(S.actors.relations.kpp, kpp3 - 4);
  assert.ok(S.actors.pps.factions.centrum.dissent <= c3 && S.actors.pps.factions.lewica.dissent > l3);
  engine = fresh(); Q = engine.state.qualities; S = Q.S;
  const trust4 = S.unions.industry.trust, l4 = S.actors.pps.factions.lewica.dissent;
  PolishParty.unemployedCommitteesChoose(Q, 'nothing');
  assert.deepEqual([S.unions.industry.trust, S.actors.pps.factions.lewica.dissent > l4], [Math.max(0, trust4 - 2), true]);
  assert.match(Q.pl_uc_result, /^PPS nie zajmuje stanowiska\./);
}));
