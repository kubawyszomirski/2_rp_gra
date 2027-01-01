// Polish chapter politics and society: the grievance and radicalisation of the electorate cells, the journal of
// institutions and the authority of the Sejm read from it, democracy, political violence, cases of unlawful acts
// and restrictions, the pressure towards a coup with its impulses, and the dated inputs of the Normal scenario
// that feed it (docs/POLISH_IMPLEMENTATION_PLAN.md, stage 7; technical reference 10.7, 15.1–15.3, 17.16.9–11).
//
// Plain JavaScript without dependencies, like polish_rules.js. `npm run build` copies it to out/html/; the page
// loads it after polish_unions.js as `window.PolishPolitics`, and Node tests load it with require(). Numbers
// marked P in the reference are taken as written; the ways the recorded effects of stages 4–6 reach the cells
// are P mappings stated here. They are a working balance, not historical statistics.
(function (root, factory) {
  'use strict';
  if (typeof module === 'object' && module.exports) {
    module.exports = factory(require('./polish_rules.js'), require('./polish_economy.js'), require('./polish_government.js'),
      require('./polish_electorate.js'), require('./polish_party.js'), require('./polish_unions.js'));
  } else {
    root.PolishPolitics = factory(root.PolishRules, root.PolishEconomy, root.PolishGovernment, root.PolishElectorate, root.PolishParty,
      root.PolishUnions);
  }
}(typeof self !== 'undefined' ? self : this, function (rules, economy, government, electorate, party, unions) {
  'use strict';

  if (!rules || !economy || !government || !electorate || !party || !unions) {
    throw new Error('PolishPolitics needs polish_rules.js, polish_economy.js, polish_government.js, polish_electorate.js, polish_party.js and polish_unions.js first');
  }

  const clip = (value, low, high) => Math.max(low, Math.min(high, value));
  const pos = value => Math.max(0, value);
  const round = (value, digits) => Math.round(value * Math.pow(10, digits)) / Math.pow(10, digits);
  // Polish version (decision 2A): the texts of this module are written in both languages and L picks the current
  // one; numbers get a decimal comma in Polish (decision 6A).
  const L = rules.L;
  // Z — 0.84 (the user's note of 24 X 2026): the numbers of the texts are shown to 0.1 at most.
  const fmt = value => {
    const text = Math.abs(value) < 0.05 ? '0' : value.toFixed(1).replace(/\.0$/, '');
    return rules.getLanguage() === 'pl' ? text.replace('.', ',') : text;
  };
  const T = rules.timeOf;
  const OK = Object.freeze({available: true, reason: ''});
  const no = reason => ({available: false, reason: reason});

  // ---- Profiles (P) ---------------------------------------------------------------------------------------

  // 2.3 and 2.4: democracy 60, authority 55, violence 10; the cells start at grievance 35. Stage 8 (P, the calibration
  // of 8d): the coup pressure starts at 0, because in I 1922 Piłsudski is still the Naczelnik Państwa.
  const START = Object.freeze({democracy: 60, authority: 55, violence: 10, pressure: 0, grievance: 35});
  // 15.2: a serious episode of violence +10, a local one +4, a month without new violence −2.
  const VIOLENCE = Object.freeze({serious: 10, local: 4, calm: -2});
  // The dated inputs of the Normal scenario (normal_chapter1_v1) that feed the pressure; stage 8 (part 8f) dates them
  // from the sources recorded in HISTORICAL_SOURCES.md:
  // - the dispute of the Naczelnik with the cabinet of Ponikowski, VI 1922 (the cabinet resigned on 2 VI, accepted 6 VI);
  // - the military case opens in VII 1923: on 2 VII 1923 Piłsudski resigned his last military function after the bill
  //   of Szeptycki on the supreme military authorities (17.16.9);
  // - the one public episode of military pressure comes in the first real cabinet crisis from XI 1925 while the case is
  //   open: the officers in Sulejówek on 15 XI 1925, after the resignation of Grabski (17.16.9);
  // - the public commemoration of the assassin comes from II 1923: his funeral at Powązki on 6 II 1923 (17.7);
  // - the currency crisis of autumn 1925 ends the cabinet of Grabski: from XI 1925, if he still governs during a credit
  //   or currency crisis, he resigns (13 XI 1925; stage 8, decision A1; 17.16.8).
  // What follows each input depends on the game. Stage 8 (17.16.3, P): from V 1923 Piast and the right present a
  // competing compromise, evaluated once while Witos has his window (V–XII 1923).
  const SCENARIO_INPUTS = Object.freeze({profile_id: 'normal_chapter1_v1', dispute_1922: T(1922, 6), military_case: T(1923, 7),
    military_escalation: T(1925, 11), niewiadomski_cult: T(1923, 2), chjeno_piast_1923: T(1923, 5), chjeno_piast_1923_end: T(1923, 12),
    piast_split_1923: T(1923, 12), cabinet_fall_1926: T(1926, 1), grabski_resignation_1925: T(1925, 11)});
  // 17.16.8 (P, stage 8; the M02 runs): the synthetic departure of test MPs of Piast from a cabinet with the right. Z — 0.71
  // (the user's decision B of 7 X 2026): eleven instead of ten, because the fall of Chjeno-Piast rested on one seat (222 of 444
  // left) and the stances of 0.71 moved one seat of the Christian Democrats in the election of 1922.
  const PIAST_SPLIT_SEATS = 11;
  // Z — 1.60 (D1A): the ceiling of democracy in chapter II and its erosion under the rule of the camp of Piłsudski.
  const DEMOCRACY_CEILING = Object.freeze({S: 55, L: 75}), DEMOCRACY_EROSION = 0.01;
  const MILITARY_CASE_SUBJECT = 'the organisation of the supreme military authorities';
  // The journal of cases stores its subjects in English (decision 5A of the Polish version); the Polish display translates
  // them here. Registered with PolishRules.storedText, so every module shows a subject the same way.
  const SUBJECTS_PL = Object.freeze({
    [MILITARY_CASE_SUBJECT]: 'organizacja naczelnych władz wojskowych',
    'the dispute of the Naczelnik with the cabinet of Ponikowski': 'spór Naczelnika Państwa z gabinetem Ponikowskiego',
    'the dispute of the Naczelnik with the Sejm over the appointment of the cabinet': 'spór Naczelnika Państwa z Sejmem o powoływanie rządu',
    'a clash at the gathering in defence of the republic': 'starcie podczas zgromadzenia w obronie Rzeczypospolitej',
    'a retaliatory confrontation of Milicja PPS after the assassination': 'odwetowe starcie Milicji PPS po zamachu',
    'an uncontrolled confrontation at the commemoration of the assassin': 'niekontrolowane starcie podczas uroczystości ku czci zamachowca',
    'the broken agreement with Piłsudski': 'zerwane porozumienie z Piłsudskim',
    'the militia ban against Milicja PPS': 'zakaz działalności Milicji PPS',
    'the press confiscation against the press of PPS': 'konfiskata prasy PPS',
    // The topics of the recorded speeches of Piłsudski (card B2) and the recorded public military pressure.
    'the right to appoint the cabinet': 'prawo do powoływania gabinetu',
    'the Sejm and the organisation of the army’s command': 'Sejm i organizacja dowództwa wojska',
    'the rule of the parties over the governments': 'władza partii nad rządami',
    'a public demand of Piłsudski on the army, with the support of intervening officers': 'publiczne żądanie Piłsudskiego w sprawie wojska, poparte przez interweniujących oficerów',
    'Warsaw, the Powązki cemetery: the funeral of Eligiusz Niewiadomski on 6 February 1923': 'Warszawa, cmentarz Powązkowski: pogrzeb Eligiusza Niewiadomskiego 6 lutego 1923 roku',
  });
  const PRESIDENT_GENITIVE_PL = Object.freeze({'Gabriel Narutowicz': 'Gabriela Narutowicza'});
  const CRITICISM_TOPICS_GEN_PL = Object.freeze({'the right to appoint the cabinet': 'prawa do powoływania gabinetu',
    'the Sejm and the organisation of the army’s command': 'Sejmu i organizacji dowództwa wojska', 'the rule of the parties over the governments': 'władzy partii nad rządami'});
  function subjectText(text) {
    if (SUBJECTS_PL[text]) return SUBJECTS_PL[text];
    let m = /^a clash with Milicja PPS in the strike (.+)$/.exec(text);
    if (m) return 'starcie z udziałem Milicji PPS w strajku ' + m[1];
    m = /^a clash in the strike (.+)$/.exec(text);
    if (m) return 'starcie w strajku ' + m[1];
    m = /^the assassination of President (.+)$/.exec(text);
    if (m) return 'zabójstwo prezydenta ' + (PRESIDENT_GENITIVE_PL[m[1]] || m[1]);
    m = /^the strike repression against the strikers of (.+)$/.exec(text);
    if (m) return 'represje wobec strajkujących (' + m[1].split(' and ').map(id => (party.BRANCH_NAMES_PL[id] || id).toLowerCase()).join(', ') + ')';
    return text;
  }
  rules.registerStoredText(subjectText);
  // 10.7 (P): the recorded speeches of Piłsudski that open the card B2. The topic of 1922 follows the sources (stage 8, 8f):
  // after the resignation of Ponikowski the dispute was over who appoints the cabinet.
  const SPEECHES = Object.freeze([
    {id: 'speech_1922_dispute', dispute: 'dispute_1922', topic: 'the right to appoint the cabinet', institution: 'the Sejm'},
    {id: 'speech_military_case', dispute: 'military_case', topic: 'the Sejm and the organisation of the army’s command', institution: 'the Sejm'},
  ]);
  // Z — 0.56 (item 5 of 5 X 2026): B2 is a card of the Parliament deck, open for three months after each speech; an answer
  // costs the month, and without one the journal records silence. Besides the two dated speeches Piłsudski speaks against
  // the Sejm again at an open cabinet crisis, at most once in six months (P: the occasions are a simplification of the game).
  const CRISIS_SPEECH = Object.freeze({dispute: null, topic: 'the rule of the parties over the governments', institution: 'the Sejm'});
  const SPEECH_INTERVAL = 6;
  const SPEECH_WINDOW = 3;
  // Authentic words of Piłsudski (decision of the user, 5 X 2026): shown without their date, each speech another one, from the
  // milder to the harsher. The dates and the printed sources are in HISTORICAL_SOURCES.md; the spelling is modernised and
  // the English is our translation.
  const QUOTES = Object.freeze([
    ['Let the President form the government, but without the pressure of the parties — that is his right!',
      'Niech prezydent tworzy rząd, ale bez nacisku partii — to jest jego prawo!'],
    ['I understand that soldiers are not voters whom a deputy cares about.',
      'Rozumiem, że żołnierze nie są wyborcami, o których dba poseł.'],
    ['The Sejm and the Senate have abused their privileges, and those who are called to govern must have more rights. Parliament ought to rest.',
      'Sejm i senat nadużyły przywilejów i należy, aby ci, którzy powołani są do rządów, mieli więcej praw. Parlament winien odpocząć.'],
    ['I take up the fight, as before, against the chief evil of the state: the rule of unruly parties and factions over Poland.',
      'Staję do walki, tak jak i poprzednio, z głównym złem państwa: panowaniem rozwydrzonych partii i stronnictw nad Polską.'],
    ['I would very much wish that the honourable deputies did not identify their method of work with democracy. They bring democracy no honour with this work.',
      'Bardzo bym sobie życzył, aby panowie posłowie nie identyfikowali swej metody pracy z demokracją. Zaszczytu tą pracą demokracji nie przynoszą.'],
    ['…I warn that the Sejm and the Senate are the institutions most hated in society.',
      '…ostrzegam, że sejm i senat są instytucjami najbardziej znienawidzonymi w społeczeństwie.'],
    ['…the deputies grew up in a corruption so far-reaching and so often practised that a deputy’s vote sometimes cost no more than 50 złoty.',
      '…posłowie wychowali się w korupcji tak daleko sięgającej i tak często uprawianej, że głos posła kosztował niekiedy nie więcej, jak 50 złotych.'],
    ['…a deputy to the Sejm is made to ask stupidly and to speak stupidly.',
      '…poseł do Sejmu jest stworzony na to, ażeby głupio pytał i głupio mówił.'],
    ['…I would do nothing else but kick the honourable deputies without end.',
      '…tobym nic więcej nie uczynił, jak bym kopał panów posłów bezustannie.'],
    ['A Sejm of harlots, working on the constitution in those days…',
      'Sejm ladacznic, pracujący w owe czasy nad konstytucją…'],
    ['I do not call it a constitution, sir; I call it a “constitute”. And I invented the word because it is the closest to “prostitute”.',
      'Ja to, proszę pana, nie nazywam konstytucją, ja to nazywam konstytutą. I wymyśliłem to słowo, bo ono najbliższe jest do prostituty.'],
    ['From the first moment of the state, party rivalry here went so strangely and so sharply, with so much lying and villainy, that what I called the “cloaca maxima” began to form at once.',
      'Konkurencja partyjna poszła u nas od pierwszej chwili istnienia państwa tak dziwacznie i tak ostro, a zarazem z tak wielką ilością kłamstwa i łajdactwa, że od razu zaczęło się wytwarzać to, co nazwałem „cloaca maxima”.'],
    ['…the Tribunal of State will not dare to meet even once, for I do not wish to stand on a level with such slobs!',
      '…Trybunał Stanu nie ośmieli mi się zebrać ani razu, gdyż takiej równi z fajdanami ja sobie nie życzę!'],
  ]);
  // 15.3: impulses applied once per ID of their effect.
  const IMPULSES = Object.freeze({personal_conflict: 8, chjeno_return: 20});
  // P (15.1): the branches of the unions in the cells — the employed workers carry industry and the railways, the
  // peasant cells the agricultural labour — each with the wage scope of 14.4 as its share.
  const BRANCH_CELLS = Object.freeze({
    industry: {filter: cell => cell.class_id === 'workers' && cell.employment === 'employed', share: 0.6},
    rail: {filter: cell => cell.class_id === 'workers' && cell.employment === 'employed', share: 0.2},
    farm_labour: {filter: cell => cell.class_id === 'rural', share: 0.2},
  });
  // P (15.1): labels of recorded effects that the stage-5 key of beneficiaries does not know.
  const EXTRA_LABELS = Object.freeze({
    'the middle class covered': cell => cell.class_id === 'old_middle' || cell.class_id === 'new_middle',
    'the public employees named': cell => cell.class_id === 'new_middle',
    'recipients of the tranche, once': cell => cell.class_id === 'rural',
    'recipients, × execution': cell => cell.class_id === 'workers' && cell.employment === 'employed',
  });
  // P (17.12): one level of the protection for the unemployed covers a third of them; three levels cover all.
  const PROTECTION_LEVELS = 3;
  const RELIEF_CAP = 6; // 13.2: the current relief in one cell
  const UNEMPLOYED_CONDITIONS = 65; // 15.1: the unemployed cells read 65, changed only by addressed help

  // ---- The state of stage 7 --------------------------------------------------------------------------

  function ready(Q) {
    return !!(Q && Q.S && Q.polish_politics_rules && !Q.polish_save_incompatible && Q.S.politics && Q.S.coup &&
      Array.isArray(Q.S.politics.institutional_log));
  }

  // A new game: the journal and the cases start empty; the cells already start at grievance 35 (2.3).
  function attachPoliticsState(Q) {
    const S = Q.S;
    if (!S.politics.started) {
      S.politics.started = true;
      S.politics.national_grievance = nationalGrievance(S);
    }
    return S.politics;
  }

  function nationalGrievance(S) {
    if (!electorate.hasCells(S)) return 0;
    return S.society.cells.reduce((n, cell) => n + cell.mass * (cell.grievance || 0), 0) /
      Math.max(1e-12, S.society.cells.reduce((n, cell) => n + cell.mass, 0));
  }

  // The mass-weighted grievance of a set of cells (the workers for the strike route of 17.5, for instance).
  function grievanceOf(S, filter) {
    if (!electorate.hasCells(S)) return 0;
    const cells = S.society.cells.filter(filter);
    const mass = cells.reduce((n, cell) => n + cell.mass, 0);
    return mass > 0 ? cells.reduce((n, cell) => n + cell.mass * (cell.grievance || 0), 0) / mass : 0;
  }

  // ---- The journal of institutions and the authority of the Sejm (15.2, M10) ------------------------------

  function addLogEntry(S, kind, sourceId, t) {
    const P = S.politics, id = kind + ':' + sourceId;
    if (P.institutional_log.some(e => e.id === id)) return false;
    if (rules.AUTHORITY_WEIGHTS[kind] === undefined) throw new Error('addLogEntry: unknown kind ' + kind);
    P.institutional_log.push({id: id, t: t, kind: kind, source_id: sourceId});
    return true;
  }

  // P (15.2): important laws are the laws of projects, packages, the unemployment bill, public control and the
  // constitution; a fiscal instrument alone is not one.
  const IMPORTANT_LAW_KINDS = Object.freeze(['project', 'package', 'unemployment_bill', 'public_control']);

  // The journal is filled from the records that already exist, once per ID: enacted important laws, resolved
  // cabinet crises, failed formations, months without an operating cabinet and broken commitments of agreements.
  function scanJournal(Q, t) {
    const S = Q.S;
    for (const law of S.parliament.laws || []) {
      if (law.status !== 'enacted') continue;
      if (IMPORTANT_LAW_KINDS.indexOf(law.kind) < 0 && law.rule !== 'constitutional') continue;
      addLogEntry(S, 'law', law.id, law.closed_at === null || law.closed_at === undefined ? t : law.closed_at);
    }
    for (const reason of S.history.reasons) {
      if (reason.kind === 'cabinet_crisis_resolved') addLogEntry(S, 'resolution', reason.crisis_id, reason.t);
    }
    for (const neg of S.history.negotiations || []) {
      if (neg.kind === 'cabinet' && neg.result && neg.result.appointed === null && neg.result.pps_mode !== undefined) {
        addLogEntry(S, 'failure', neg.id, neg.result.t);
      }
    }
    for (const id of Object.keys(S.agreements).sort()) {
      for (const o of S.agreements[id].obligations || []) {
        if (o.status === 'breached' && o.breached_at !== undefined && o.breached_at !== null) addLogEntry(S, 'breach', o.id, o.breached_at);
      }
    }
    // Z — Koalicja: a point of a cabinet's plan carried out late is still a broken commitment of the coalition for the authority of
    // the Sejm (15.2) — once for each agreement of that cabinet, as when the point was a promise of each agreement — though it
    // costs PPS nothing.
    for (const cabinet of S.history.cabinets.concat(S.cabinet ? [S.cabinet] : [])) {
      for (const o of cabinet.plan || []) {
        if (o.overdue_at === undefined || o.overdue_at === null) continue;
        for (const id of cabinet.agreement_ids || []) addLogEntry(S, 'breach', id + ':plan:' + o.topic, o.overdue_at);
      }
    }
    if (!S.cabinet || S.cabinet.status !== 'active') addLogEntry(S, 'gap', 't' + t, t);
  }

  function authority(S, t) {
    return rules.authorityFromLog(S.politics.institutional_log, t);
  }

  // ---- Cases, restrictions, violence and explicit effects (15.2, 13.2, 17.12.3) ---------------------------

  // A case of an unlawful act or of violence. An institutional case (violence against institutions or against the
  // constitution) is an active institutional emergency (8.8, 10.6) while open and costs democracy 2 once, in the
  // month of its opening (15.2). `suspected` names the party an investigation may confirm; it is null when the
  // profile names none.
  function openCase(Q, spec) {
    const P = Q.S.politics;
    if (P.cases[spec.id]) return P.cases[spec.id];
    P.cases[spec.id] = {id: spec.id, kind: spec.kind, subject: spec.subject || '', opened_at: Q.time, institutional: !!spec.institutional,
      suspected: spec.suspected || null, assigned_party: null, status: 'open', closed_at: null, counted_at: null, investigation: null,
      source_id: spec.source_id || null, restriction_ids: []};
    Q.S.history.reasons.push({t: Q.time, kind: 'politics_case', case_id: spec.id, case_kind: spec.kind});
    return P.cases[spec.id];
  }

  function closeCase(Q, id, how) {
    const c = Q.S.politics.cases[id];
    if (!c || c.status !== 'open') return false;
    c.status = 'closed';
    c.closed_at = Q.time;
    c.closed_by = how || null;
    return true;
  }

  function activeInstitutionalEmergency(S) {
    return !!(S.politics && Object.keys(S.politics.cases).some(id => S.politics.cases[id].institutional && S.politics.cases[id].status === 'open'));
  }

  // A restriction is one act of an authority with its legal profile (13.2, 17.12.3): `lawful` says what a proper
  // review would confirm (P). Lifting an unlawful one through a legal procedure gives democracy +1 once (15.2).
  function addRestriction(Q, spec) {
    const P = Q.S.politics;
    if (P.restrictions[spec.id]) return P.restrictions[spec.id];
    P.restrictions[spec.id] = {id: spec.id, kind: spec.kind, target: spec.target, lawful: !!spec.lawful, imposed_by: spec.imposed_by || 'authorities',
      imposed_at: Q.time, case_id: spec.case_id || null, status: 'active', lifted_at: null, lifted_by: null, counted: false,
      exposure: spec.exposure || null};
    if (spec.case_id && P.cases[spec.case_id]) P.cases[spec.case_id].restriction_ids.push(spec.id);
    Q.S.history.reasons.push({t: Q.time, kind: 'restriction', restriction_id: spec.id, restriction_kind: spec.kind});
    return P.restrictions[spec.id];
  }

  function liftRestriction(Q, id, procedure) {
    const r = Q.S.politics.restrictions[id];
    if (!r || r.status !== 'active') return false;
    r.status = 'lifted';
    r.lifted_at = Q.time;
    r.lifted_by = procedure || null;
    if (r.kind === 'press_confiscation' && r.source_id) party.liftPressRestriction(Q, r.source_id);
    if (r.kind === 'militia_ban') Q.S.militia.banned = false;
    return true;
  }

  // Explicit one-off effects on democracy (advisers, reforms, B4/B5), once per ID; applied at the next settlement.
  function democracyEffect(Q, id, value, cause) {
    const P = Q.S.politics;
    if (P.democracy_effects.some(e => e.id === id)) return false;
    P.democracy_effects.push({id: id, value: value, cause: cause || '', recorded_at: Q.time, applied_at: null});
    return true;
  }

  // A new episode of violence, once per ID: serious +10, local +4 at the next settlement (15.2).
  function violenceEpisode(Q, id, serious, cause) {
    const P = Q.S.politics;
    if (P.violence_episodes.some(e => e.id === id)) return false;
    P.violence_episodes.push({id: id, value: serious ? VIOLENCE.serious : VIOLENCE.local, cause: cause || '', recorded_at: Q.time, applied_at: null});
    return true;
  }

  // Z — 0.99: an explicit change of political violence (the cards of the Interior), once per ID, at the next settlement; a
  // negative value lowers the violence of that month instead of the calm −2.
  function violenceEffect(Q, id, value, cause) {
    const P = Q.S.politics;
    if (P.violence_episodes.some(e => e.id === id)) return false;
    P.violence_episodes.push({id: id, value: value, cause: cause || '', recorded_at: Q.time, applied_at: null});
    return true;
  }

  // ---- Z — 1.13 (decisions 1A, 2B, 3A and 4A of 8 XI 2026): the mobilisation of the right ------------------------------------
  // The reforms of PPS for the minorities and in the matters of the Church raise the mobilisation of the right (a hidden value of
  // 0–100; the Overview shows it in a word: calm, agitated, on the streets); it falls by 5 a month. While PPS governs and the right
  // is on the streets (50 or more), the urgent card "Prawica na ulicach": concessions (−35 and half a year without such reforms;
  // the minorities trust PPS less), waiting (violence and tension with the partners on the right; after three months on the streets
  // the cabinet falls), or force (−30; violence, democracy −2, the National and the Christian Democrats −10). P: game values.
  // Z — 1.94 (decision 4B of 13 XII 2026; P): the right is also stirred by PPS entering the cabinet (+15) and by the measures against
  // property (PROPERTY_RIGHT in polish_projects.js); the threat falls by 3 a month, not 5. The card comes already at a growing threat
  // (25), and the government can confiscate the printings of the National Democratic press.
  // Z — 2.26 (the user's note of 29 XII 2026: „powinniśmy scalić odpowiedzi siła i konfiskata prasy w jedną”; P): one answer by force, the
  // police against the gatherings and against the press: −35 like the concessions, violence +5, democracy −3, the National and the
  // Christian Democrats −10, the Church −6 and the dissent of the Centre +5, because PPS itself fought the confiscations of „Robotnik”.
  const RIGHT = Object.freeze({streets: 50, agitated: 25, decay: 3, decay_governing: 1, join: 15, concession: 35, pause_months: 6, minority_trust: -3, wait_violence: 3,
    wait_tension: 10, street_violence: 2, fall_months: 3, fall_drop: 30, force: 35, force_violence: 5, force_democracy: -3, force_relation: -10,
    force_centrum: 5,
    // Z — 1.79 (P): the relation with the Church.
    concession_church: 4, force_church: -6});
  const RIGHT_PARTNERS = Object.freeze(['zln', 'pschd', 'psl_piast', 'npr']);
  function rightState(S) {
    const P = S.politics;
    if (!P.right) P.right = {mobilisation: 0, streets_months: 0, pause_until: null, answered_at: null, history: []};
    if (P.right.waited_low === undefined) P.right.waited_low = false;
    return P.right;
  }
  function rightMobilise(Q, value, cause) {
    const S = Q.S;
    if (!S || !S.politics) return 0;
    const R = rightState(S), before = R.mobilisation;
    R.mobilisation = clip(R.mobilisation + value, 0, 100);
    R.history.push({t: Q.time, delta: round(R.mobilisation - before, 2), cause: cause || ''});
    if (R.history.length > 40) R.history.splice(0, R.history.length - 40);
    return R.mobilisation - before;
  }
  function rightLevel(S) {
    if (!S || !S.politics) return 0;
    const m = rightState(S).mobilisation;
    return m >= RIGHT.streets ? 2 : m >= RIGHT.agitated ? 1 : 0;
  }
  // Z — 1.61 (decision 4A of 5 XII 2026): the Overview calls it the threat of a right-wing revolt, so the words say how high the threat is.
  const RIGHT_WORDS = Object.freeze([['low', 'niska'], ['growing', 'rosnąca'], ['high', 'wysoka']]);
  const rightWord = S => L(RIGHT_WORDS[rightLevel(S)][0], RIGHT_WORDS[rightLevel(S)][1]);
  function rightPaused(S, t) {
    const R = S && S.politics ? rightState(S) : null;
    return !!R && R.pause_until !== null && t < R.pause_until;
  }
  function rightPauseReason(S) {
    const R = rightState(S);
    return L('The government promised a pause in such reforms until ' + rules.monthYear(R.pause_until) + '.',
      'Rząd obiecał przerwę w takich reformach do ' + rules.monthYear(R.pause_until, 'gen') + '.');
  }
  const ppsGoverns = S => government.ppsStance(S) === 'member';
  // Z — 1.94 (decision 4B): at a growing threat the card comes once; after „Przeczekaj” it comes back only when the right is on the streets.
  function rightCardAvailable(Q) {
    const S = Q.S, R = rightState(S), level = rightLevel(S);
    return ready(Q) && S.chapter.status !== 'ended' && ppsGoverns(S) && (level === 2 || (level === 1 && !R.waited_low)) && R.answered_at !== Q.time;
  }
  // What the right protests against: the causes of the last year, in the order of the card.
  const RIGHT_CAUSES = Object.freeze([
    ['cabinet', /^pps_joins_cabinet$/, 'the socialists in the government', 'socjalistom w rządzie'],
    // Z — 2.02: the crisis of chapter III under our government (crisisRight).
    ['crisis', /^chapter_three:crisis$/, 'the plan of the socialists on the crisis', 'socjalistycznemu planowi na kryzys'],
    ['minorities', /^(minorities_kresy|minority_school_rights|education_program|family_law)\.|^initiative:(autonomy|secular_school|abortion)$|^chapter_three:(secular|minority)_line$/,
      'our reforms for the minorities and in the matters of the Church', 'naszym reformom dla mniejszości i w sprawach Kościoła'],
    ['property', /^instrument:|^initiative:land_reform$|^public_control:/, 'the taxes on wealth and the reforms that strike at property',
      'podatkom od majątku i reformom uderzającym we własność'],
    ['left', /^(campaign:|militia|kpp|army_unrest_general_strike|general_strike|strike)/, 'the strikes and the rallies of the left', 'strajkom i wiecom lewicy']]);
  function rightCauses(Q) {
    const R = rightState(Q.S), recent = R.history.filter(h => h.delta > 0 && h.t > Q.time - 12).map(h => h.cause);
    const names = RIGHT_CAUSES.filter(c => recent.some(cause => c[1].test(cause))).map(c => L(c[2], c[3]));
    if (!names.length) return L('the government with the socialists', 'rządowi z socjalistami');
    // Z — 2.41 (R3 2.16): „oraz” before the last cause, because the causes have „i” of their own.
    return names.length > 1 ? names.slice(0, -1).join(', ') + L(' and ', ' oraz ') + names[names.length - 1] : names[0];
  }
  function rightView(Q) {
    const S = Q.S, R = rightState(S), months = R.streets_months;
    // Z — 2.25: from chapter III a strong right may also plot a coup (PolishSecurity.nationalChance), and the card says so.
    const coup = rules.chapterNumber(S) >= 3 ? L(' The stronger the right, the greater the danger of a coup.', ' Im silniejsza prawica, tym większe niebezpieczeństwo zamachu.') : '';
    Q.pl_right_wait_line = rightLevel(S) < 2 ?
      L('Cost: 0 resources. The right keeps gathering its forces; the card comes back only when it leads crowds into the streets.',
        'Koszt: 0 jednostek środków. Prawica dalej zbiera siły; zajmiemy się nią znowu dopiero wtedy, gdy wyprowadzi tłumy na ulice.') :
      // Z — 2.26: the partners on the right only when the cabinet has them.
      rightAgreements(S).length ?
      L('Cost: 0 resources. Clashes in the streets bring more violence, and the tension with our partners on the right grows; after three months on the streets the government falls.',
        'Koszt: 0 jednostek środków. Starcia na ulicach przynoszą więcej przemocy (+' + RIGHT.wait_violence + '), a spory z partnerami z prawicy się zaostrzają (+' + RIGHT.wait_tension + '); po trzech miesiącach demonstracji rząd upada.') :
      L('Cost: 0 resources. Clashes in the streets bring more violence; after three months on the streets the government falls.',
        'Koszt: 0 jednostek środków. Starcia na ulicach przynoszą więcej przemocy (+' + RIGHT.wait_violence + '); po trzech miesiącach demonstracji rząd upada.');
    if (rightLevel(S) < 2) {
      Q.pl_right_text = L('The right is gathering its forces: the National Democratic press calls for the fall of the government with the socialists, and the National Democrats and their allies hold rallies against ' + rightCauses(Q) + '. If the threat keeps growing, the right will lead crowds into the streets.',
        'Prawica zbiera siły: prasa endecka wzywa do obalenia rządu z socjalistami, a endecja i jej sojusznicy organizują wiece przeciw ' + rightCauses(Q) + '. Jeśli groźba będzie rosła, prawica wyprowadzi tłumy na ulice.') + coup;
      return;
    }
    Q.pl_right_text = L('The right has led crowds into the streets of the great cities: the National Democrats and their allies protest against ' + rightCauses(Q) + ', and our partners in the government begin to waver.',
      'Prawica wyprowadziła tłumy na ulice wielkich miast: endecja i jej sojusznicy protestują przeciw ' + rightCauses(Q) + ', a partnerzy w rządzie zaczynają się wahać.') + ' ' +
      (months > 0 ? L('The demonstrations have gone on for ' + (months === 1 ? 'a month' : months + ' months') + '; if they go on for three, the government falls.',
        'Demonstracje trwają już ' + (months === 1 ? 'miesiąc' : months + ' miesiące') + '; jeśli potrwają trzy, rząd upadnie.') :
        L('If the demonstrations go on for three months, the government falls.', 'Jeśli demonstracje potrwają trzy miesiące, rząd upadnie.')) + coup;
  }
  // The agreements of PPS with the partners on the right in the cabinet.
  const rightAgreements = S => (S.cabinet ? S.cabinet.agreement_ids : []).map(id => S.agreements[id]).filter(a =>
    a && (a.status === 'active' || a.status === 'breached') && a.parties.indexOf('pps') >= 0 &&
    a.parties.some(p => RIGHT_PARTNERS.indexOf(p) >= 0 && S.cabinet.partner_ids.indexOf(p) >= 0));
  function rightTension(Q, t) {
    const S = Q.S;
    let partners = 0;
    for (const a of rightAgreements(S)) {
      const before = a.tension;
      a.tension = clip(a.tension + RIGHT.wait_tension, 0, 100);
      a.history.push({t: t, kind: 'tension', delta: a.tension - before, tension: a.tension, reason: 'right_protests'});
      partners += 1;
    }
    return partners;
  }
  function rightChoose(Q, option) {
    const S = Q.S, t = Q.time, R = rightState(S), id = 'right_protests:' + option + ':t' + t;
    if (!rightCardAvailable(Q)) throw new Error('rightChoose: the right is not on the streets');
    const low = rightLevel(S) < 2;
    R.answered_at = t;
    S.history.actions.push({t: t, action_id: 'government.right_protests.' + option, cost_t: 0});
    if (option === 'concede') {
      rightMobilise(Q, -RIGHT.concession, 'concession');
      R.pause_until = t + RIGHT.pause_months;
      R.streets_months = 0;
      if (electorate.hasCells(S)) {
        electorate.changeCells(S, cell => cell.identity_id !== 'polish', {trust_pps: RIGHT.minority_trust});
        electorate.writeClassMirrors(Q);
      }
      // Z — 1.79: the bishops take the pause with relief.
      government.changeRelation(Q, 'church', RIGHT.concession_church, id);
      return (L('The government gives way: no new reforms for the minorities or in the matters of the Church until ' + rules.monthYear(R.pause_until) +
        '. The crowds go home, but the minorities trust PPS less (' + RIGHT.minority_trust + ').',
        'Rząd idzie na ustępstwa: do ' + rules.monthYear(R.pause_until, 'gen') + ' żadnych nowych reform dla mniejszości ani w sprawach Kościoła. ' +
        'Tłumy się rozchodzą, ale mniejszości mniej ufają PPS (−' + Math.abs(RIGHT.minority_trust) + ').') + churchSentence(RIGHT.concession_church)).replace('(-', '(−');
    }
    if (option === 'wait' && low) {
      R.waited_low = true;
      return L('The government does not react. The right keeps gathering its forces; if it leads crowds into the streets, the government will have to answer.',
        'Rząd nie reaguje. Prawica dalej zbiera siły; jeśli wyprowadzi tłumy na ulice, rząd będzie musiał odpowiedzieć.');
    }
    if (option === 'wait') {
      violenceEffect(Q, id, RIGHT.wait_violence, 'right_protests');
      const partners = rightTension(Q, t);
      return L('The government waits. Clashes in the streets bring more violence (+' + RIGHT.wait_violence + ')' +
        (partners ? ', and the tension with our partners on the right grows (+' + RIGHT.wait_tension + ')' : '') + '. In a month it will have to decide again.',
        'Rząd czeka. Starcia na ulicach przynoszą więcej przemocy (+' + RIGHT.wait_violence + ')' +
        (partners ? ', a spory z partnerami z prawicy się zaostrzają (+' + RIGHT.wait_tension + ')' : '') + '. Za miesiąc znów trzeba będzie zdecydować.');
    }
    rightMobilise(Q, -RIGHT.force, 'force');
    R.streets_months = 0;
    violenceEffect(Q, id, RIGHT.force_violence, 'right_protests_force');
    democracyEffect(Q, id, RIGHT.force_democracy, 'right_protests_force');
    // Z — 1.79: the Church −6; the Christian Democrats −10 in all, as before (−7 and the half of the Church).
    government.changeRelation(Q, 'zln', RIGHT.force_relation, id);
    government.changeRelation(Q, 'church', RIGHT.force_church, id);
    government.changeRelation(Q, 'pschd', RIGHT.force_relation - government.churchSpill(RIGHT.force_church), id);
    government.factionReaction(Q, 'centrum', {dissent: RIGHT.force_centrum}, {id: id, kind: 'right_protests_force', reverse: null});
    if (low) R.waited_low = false;
    return L('The police disperse the gatherings and confiscate the printings of the National Democratic papers. The right withdraws, but there is more violence (+' +
      RIGHT.force_violence + '), democracy weakens (' + RIGHT.force_democracy + '), the National Democrats turn against us (' + RIGHT.force_relation +
      '), and relations with the Church (' + RIGHT.force_church + ') and the Christian Democrats (' + RIGHT.force_relation +
      ') worsen. The dissent of the Centre of PPS grows (+' + RIGHT.force_centrum + '), because we ourselves fought the confiscations of „Robotnik”.',
      'Policja rozpędza zgromadzenia i konfiskuje nakłady endeckich gazet. Prawica się cofa, ale przemocy jest więcej (+' + RIGHT.force_violence +
      '), demokracja słabnie (−' + Math.abs(RIGHT.force_democracy) + '), a stosunki z endecją (−' + Math.abs(RIGHT.force_relation) +
      '), Kościołem (−' + Math.abs(RIGHT.force_church) + ') i chadecją (−' + Math.abs(RIGHT.force_relation) +
      ') się pogarszają. Niezadowolenie Centrum PPS wzrasta (+' + RIGHT.force_centrum + '), bo sami walczyliśmy z konfiskatami „Robotnika”.').replace(/\((-)(\d)/g, '(−$2');
  }
  // ---- Z — 1.94 (decision 6A with a warning, 13 XII 2026; P): the Bloc of National Minorities and the cabinet ------------------------
  // When the relation with the clubs of the minorities (their seat-weighted average) falls below neutral (40) while they back a cabinet in
  // which PPS sits, the Bloc first warns us: the urgent card „Blok Mniejszości Narodowych ostrzega” gives a month to win it back. If at the
  // end of that month the relation is still below neutral, the clubs withdraw their support and move, with the right, to dismiss the
  // cabinet; without their votes a cabinet with no majority falls.
  const MINORITY_CLUBS = Object.freeze(['jewish_rep', 'other_minorities_rep']);
  const MINORITY_WARNING = Object.freeze({neutral: 40, talks_cost: 1, talks_relation: 12, talks_zln: -3});
  function minorityState(S) {
    const P = S.politics;
    if (!P.minority_warning) P.minority_warning = {warned_at: null, answered_at: null, history: []};
    return P.minority_warning;
  }
  const blocClubs = S => !S.cabinet || S.cabinet.status !== 'active' ? [] :
    MINORITY_CLUBS.filter(id => S.cabinet.partner_ids.indexOf(id) >= 0 || S.cabinet.supporter_ids.indexOf(id) >= 0);
  const blocAngry = S => ppsGoverns(S) && blocClubs(S).length > 0 && government.minorityBlocRelation(S) < MINORITY_WARNING.neutral;
  function settleMinorityWarning(Q, t) {
    const S = Q.S, W = minorityState(S);
    if (!blocAngry(S)) {
      if (W.warned_at !== null) W.history.push({t: t, kind: 'appeased'});
      W.warned_at = null;
      return;
    }
    if (W.warned_at === null) {
      W.warned_at = t;
      W.history.push({t: t, kind: 'warning'});
      return;
    }
    if (t < W.warned_at + 1) return;
    W.warned_at = null;
    const clubs = blocClubs(S);
    W.history.push({t: t, kind: 'withdrawn', clubs: clubs.slice()});
    S.history.reasons.push({t: t, kind: 'minority_bloc_withdraws', cabinet_id: S.cabinet.id, clubs: clubs.slice()});
    let left = null;
    for (const id of clubs) left = government.leaveCabinet(Q, id, 'minority_bloc_withdraws');
    const motion = S.cabinet && S.cabinet.dismissal_motion;
    if (left && motion && motion.status === 'open') {
      motion.movers = MINORITY_CLUBS.slice();
      if (government.ppsBound(S)) government.decideDismissal(Q, 'bound');
    }
    government.writeGovernmentMirrors(Q);
  }
  function minorityCardAvailable(Q) {
    const S = Q.S, W = minorityState(S);
    return ready(Q) && S.chapter.status !== 'ended' && W.warned_at !== null && W.answered_at !== W.warned_at && blocAngry(S);
  }
  function minorityStatus(Q, option) {
    const S = Q.S;
    if (option !== 'talks' && option !== 'refuse') return {available: false, reason: L('Unknown option.', 'Nieznana opcja.')};
    if (!minorityCardAvailable(Q)) return {available: false, reason: L('The Bloc does not warn us now.', 'Blok nas teraz nie ostrzega.')};
    if (option === 'talks' && !(S.party_orgs.cash >= MINORITY_WARNING.talks_cost - 1e-9)) {
      return {available: false, reason: L('Needs 1 resource.', 'Wymaga 1 jednostki środków.')};
    }
    return {available: true, reason: ''};
  }
  function minorityView(Q) {
    const S = Q.S, recent = S.history.reasons.filter(r => r.kind === 'relation' && r.delta < 0 && MINORITY_CLUBS.indexOf(r.actor) >= 0 && r.t > Q.time - 12)
      .map(r => String(r.reason || ''));
    const causes = [];
    if (recent.some(r => /^minority_schools:/.test(r))) causes.push(L('the school with Polish as its language', 'szkołę z językiem polskim'));
    if (recent.some(r => /^land_settlers:/.test(r))) causes.push(L('the land for Polish settlers on the Kresy', 'ziemię dla polskich osadników na Kresach'));
    const why = causes.length ? L(' It names ' + causes.join(' and ') + '.', ' Wymienia ' + causes.join(' i ') + '.') : '';
    Q.pl_minority_talks_why = minorityStatus(Q, 'talks').reason;
    Q.pl_minority_text = L('The Bloc of National Minorities accuses the government of breaking the equal rights of citizens.' + why +
      ' If nothing changes within a month, the Bloc will withdraw its support and vote with the right to dismiss the government.',
      'Blok Mniejszości Narodowych zarzuca rządowi, że łamie równe prawa obywateli.' + why +
      ' Jeśli w ciągu miesiąca nic się nie zmieni, Blok cofnie poparcie i zagłosuje z prawicą za odwołaniem rządu.');
  }
  function minorityChoose(Q, option) {
    const S = Q.S, t = Q.time, W = minorityState(S), status = minorityStatus(Q, option);
    if (!status.available) throw new Error('minorityChoose: ' + option + ': ' + status.reason);
    const id = 'minority_warning:' + option + ':t' + t;
    W.answered_at = W.warned_at;
    S.history.actions.push({t: t, action_id: 'government.minority_warning.' + option, cost_t: 0});
    if (option === 'talks') {
      S.party_orgs.cash = round(S.party_orgs.cash - MINORITY_WARNING.talks_cost, 6);
      for (const club of MINORITY_CLUBS) government.changeRelation(Q, club, MINORITY_WARNING.talks_relation, id);
      government.changeRelation(Q, 'zln', MINORITY_WARNING.talks_zln, id);
      const kept = government.minorityBlocRelation(S) >= MINORITY_WARNING.neutral;
      return L('Our ministers meet the leaders of the Bloc and promise that the equal rights of citizens will be respected. Our relations with the clubs of the minorities improve (+' +
        MINORITY_WARNING.talks_relation + '), and the National Democrats accuse us of yielding to the minorities (' + MINORITY_WARNING.talks_zln + '). ' +
        (kept ? 'The Bloc keeps its support.' : 'The Bloc is still not convinced; if nothing changes by the end of the month, it withdraws its support.'),
        'Nasi ministrowie spotykają się z przywódcami Bloku i obiecują, że równe prawa obywateli będą szanowane. Stosunki z klubami mniejszości się poprawiają (+' +
        MINORITY_WARNING.talks_relation + '), a endecja zarzuca nam uleganie mniejszościom (−' + Math.abs(MINORITY_WARNING.talks_zln) + '). ' +
        (kept ? 'Blok zachowuje poparcie.' : 'Blok nadal nie jest przekonany; jeśli do końca miesiąca nic się nie zmieni, cofnie poparcie.'));
    }
    return L('We do not give way. If our relations with the clubs of the minorities stay cold until the end of the month, the Bloc withdraws its support and votes with the right to dismiss the government.',
      'Nie ustępujemy. Jeśli do końca miesiąca nasze stosunki z klubami mniejszości pozostaną chłodne, Blok cofnie poparcie i zagłosuje z prawicą za odwołaniem rządu.');
  }

  // The month: the mobilisation falls; while PPS governs and the right stays on the streets, violence grows, and after three
  // months the cabinet falls.
  // Z — 2.02 (stage 4 of chapter III; the user's decision 11A of 20 XII 2026): in chapter III, while PPS sits in the cabinet and unemployment is
  // above 20%, the right gathers its forces faster: +2 a month, +1 more with the secular line towards the Church (from 2.25 only when PPS chose
  // it; the user's decision D4A of 29 XII 2026) and +1 more with broad cooperation with the minorities (the Jewish organisations or a
  // federation for the Slavic minorities), 1 less while the agreement of the line „Wiara i sprawiedliwość społeczna idą razem” lasts. Game
  // values (P; PL-CARDS-2.02).
  const CRISIS_RIGHT = Object.freeze({unemployment: 20, base: 2, secular: 1, minorities: 1, faith: -1});
  // Z — 2.04 (the user's decision 10A of 20 XII 2026): in chapter III the crisis stirs the right under every cabinet but its own and a strong
  // camp (PolishSecurity.nationalClimate), and there the threat falls by 1 a month, as under PPS; the lines of PPS count only while it governs.
  const nationalClimate = S => { const security = globalThis.PolishSecurity; return !!security && !!security.nationalClimate && security.nationalClimate(S); };
  function crisisRight(Q, S) {
    if (rules.chapterNumber(S) < 3 || !S.economy || !((S.economy.unemployment || 0) > CRISIS_RIGHT.unemployment)) return 0;
    if (!ppsGoverns(S)) return nationalClimate(S) ? rightMobilise(Q, CRISIS_RIGHT.base, 'chapter_three:crisis') : 0;
    const line = government.churchLine(S), strategy = (S.actors.pps && S.actors.pps.strategy) || {};
    let n = rightMobilise(Q, CRISIS_RIGHT.base, 'chapter_three:crisis');
    if (line && line.choice === 'secular') n += rightMobilise(Q, CRISIS_RIGHT.secular, 'chapter_three:secular_line');
    else if (government.churchFaith(S)) n += rightMobilise(Q, CRISIS_RIGHT.faith, 'chapter_three:faith_line');
    if (strategy.jewish_cooperation === 'broad' || strategy.slavic_autonomy === 'federation') n += rightMobilise(Q, CRISIS_RIGHT.minorities, 'chapter_three:minority_line');
    return n;
  }
  // Z — 2.25 (D2A; P): from chapter III, while PPS sits in an active cabinet of a freely elected Sejm, support for democracy grows by 0.5 a month
  // up to 45, its level at the start of chapter III; not under the law of the sanacja or of the right, in Soviet Poland or before the election
  // that follows a czyn rewolucyjny.
  const DEMOCRACY_RETURN = Object.freeze({month: 0.5, ceiling: 45});
  function freeCabinet(Q, S) {
    const c = S.cabinet, results = Q.sejm_results || [], last = results.length ? results[results.length - 1] : null;
    return rules.chapterNumber(S) >= 3 && !!c && c.status === 'active' && ppsGoverns(S) && !c.sanacja && !c.imposed && !c.soviet && !c.revolution &&
      !!last && ['sanacja', 'right', 'soviet'].indexOf(last.law) < 0;
  }
  function settleRight(Q, t) {
    const S = Q.S, R = rightState(S);
    // Z — 1.94 (decision 4B): PPS entering the cabinet stirs the right once.
    if (ppsGoverns(S) && !R.pps_member) {
      R.pps_member = true;
      rightMobilise(Q, RIGHT.join, 'pps_joins_cabinet');
    } else if (!ppsGoverns(S)) R.pps_member = false;
    crisisRight(Q, S);
    // Z — 1.94 (decision 4B): while PPS sits in the cabinet the threat falls by 1 a month, otherwise by 3 (5 before 1.94).
    if (R.mobilisation > 0) {
      R.mobilisation = Math.max(0, R.mobilisation - (ppsGoverns(S) || nationalClimate(S) ? RIGHT.decay_governing : RIGHT.decay));
    }
    // After „Przeczekaj” at a growing threat, the card waits for the streets or for a new rise from calm.
    if (rightLevel(S) !== 1) R.waited_low = false;
    if (!ppsGoverns(S) || rightLevel(S) < 2) {
      R.streets_months = 0;
      return;
    }
    R.streets_months += 1;
    violenceEffect(Q, 'right_streets:t' + t, RIGHT.street_violence, 'right_protests');
    if (R.streets_months >= RIGHT.fall_months) {
      R.history.push({t: t, delta: 0, cause: 'cabinet_falls'});
      R.streets_months = 0;
      R.mobilisation = Math.max(0, R.mobilisation - RIGHT.fall_drop);
      S.history.reasons.push({t: t, kind: 'cabinet_falls_over_right_protests', cabinet_id: S.cabinet ? S.cabinet.id : null});
      government.cabinetFalls(Q, 'right_protests');
      government.writeGovernmentMirrors(Q);
    }
  }

  // Restrictions from acts the game already models (decision 3A of stage 7): the named repressive measure in a
  // strike (unlawful against a lawful economic strike, P) and the confiscations of the press (unlawful, P).
  function scanRestrictions(Q) {
    const S = Q.S;
    for (const rec of unions.records(S)) {
      if (!rec.repression) continue;
      const id = 'strike_repression:' + rec.id;
      if (!S.politics.restrictions[id]) {
        const r = addRestriction(Q, {id: id, kind: 'strike_repression', target: 'the strikers of ' + rec.branches.join(' and '), lawful: false,
          imposed_by: 'interior', exposure: {branches: rec.branches.slice()}});
        r.imposed_at = rec.repression.since;
        r.strike_id = rec.id;
      }
    }
    for (const press of S.party_orgs && S.party_orgs.press ? S.party_orgs.press.restrictions : []) {
      const id = 'press:' + press.id;
      if (!S.politics.restrictions[id]) {
        const r = addRestriction(Q, {id: id, kind: 'press_confiscation', target: 'the press of PPS', lawful: !!press.lawful, imposed_by: 'authorities'});
        r.source_id = press.id;
      }
      const r = S.politics.restrictions[id];
      if (press.status !== 'active' && r.status === 'active') { r.status = press.status === 'lifted' ? 'lifted' : 'expired'; r.lifted_at = Q.time; }
    }
  }

  // A clash in a strike is a local episode of violence; when the communist partner broke the agreed rules it is a
  // case of communist violence the Interior may investigate (8.12). Not violence against institutions. A clash in
  // which Milicja PPS protected the strikers is also executed violence of a PPS organisation (decision 3A).
  function scanClashes(Q) {
    const S = Q.S;
    for (const rec of unions.records(S)) {
      for (const clash of rec.clashes || []) {
        if (!clash.clash) continue;
        const id = 'clash:' + rec.id + ':' + clash.round;
        const coop = rec.communist_cooperation;
        const suspected = coop && coop.mode !== 'none' && coop.complied === false ? 'kpp' : null;
        if (!S.politics.cases[id]) {
          const c = openCase(Q, {id: id, kind: suspected ? 'communist_violence' : 'strike_clash', subject: 'a clash in the strike ' + rec.id,
            suspected: suspected, source_id: rec.id});
          c.opened_at = clash.t;
        }
        if (rec.protection && rec.protection.since <= clash.t) {
          organisationViolence(Q, {id: 'militia:' + id, subject: 'a clash with Milicja PPS in the strike ' + rec.id, source_id: id, t: clash.t});
        }
      }
    }
  }

  // The reaction of the authorities to executed unlawful violence of a PPS organisation (decision 3A of stage 7; B4
  // retaliation of 7c, a clash with the Milicja): a case of PPS violence; a repressive cabinet (the profile of 14.4)
  // also bans the Milicja — a lawful restriction, which a review in Justice does not lift. Other cabinets open the
  // case without a ban. Once per source.
  function organisationViolence(Q, spec) {
    const S = Q.S, P = S.politics;
    if (P.cases[spec.id]) return P.cases[spec.id];
    const c = openCase(Q, {id: spec.id, kind: 'pps_violence', subject: spec.subject, suspected: 'pps', source_id: spec.source_id || null});
    if (spec.t !== undefined) c.opened_at = spec.t;
    c.assigned_party = 'pps';
    // Z — 0.90 (decision 5A of 24 X 2026): violence of a PPS organisation costs its press the trust of the readers.
    if (party.partyReady(Q)) party.changePressCredibility(S, party.PRESS_CREDIBILITY.violence);
    if (unions.cabinetProfile(S) === 'repress' && !S.militia.banned) {
      addRestriction(Q, {id: 'militia_ban:' + spec.id, kind: 'militia_ban', target: 'Milicja PPS', lawful: true, imposed_by: 'cabinet', case_id: c.id});
      S.militia.banned = true;
      if (party.partyReady(Q)) party.writeMirrors(Q);
    }
    return c;
  }

  // ---- The cells: grievance and radicalisation (15.1) ------------------------------------------------------

  function filterForLabels(labels) {
    const known = electorate.filterOfList(labels);
    const extra = (labels || []).map(l => EXTRA_LABELS[l]).filter(Boolean);
    if (!known && !extra.length) return null;
    return cell => (known && known(cell)) || extra.some(f => f(cell));
  }

  // One recorded effect to its recipients' cells, once: grievance or radicalisation, times its scale and share.
  function applyToCells(S, filter, field, amount) {
    if (!filter || !amount) return;
    electorate.changeCells(S, filter, {[field]: amount});
  }

  function branchFilter(branches) {
    const list = (branches || []).filter(b => BRANCH_CELLS[b]);
    return list.map(b => ({filter: BRANCH_CELLS[b].filter, share: BRANCH_CELLS[b].share}));
  }

  // The one-off effects recorded by stages 4–7, applied before the monthly equation (15.1): projects and fiscal
  // instruments, strikes and plants, the party's and the explicit democracy effects, episodes of violence.
  // Returns the exposures of this period for the monthly equation.
  function applyRecordedEffects(Q, t) {
    const S = Q.S, P = S.politics;
    const exposure = {repression: [], violence: [], settlement: []};
    for (const id of Object.keys(S.projects).sort()) {
      const project = S.projects[id];
      for (const effect of (project && project.pending_effects) || []) {
        if (effect.stage !== 7 || effect.applied_at !== undefined) continue;
        effect.applied_at = t;
        if (effect.system === 'democracy') {
          P.democracy_effects.push({id: effect.id, value: effect.value, cause: project.id, recorded_at: t, applied_at: null});
          continue;
        }
        if (effect.system !== 'grievance') continue;
        const scopeFactor = project.type === 'worker_protection' ? 1 / PROTECTION_LEVELS : 1;
        const amount = effect.value * (effect.scale === undefined ? 1 : effect.scale) * (effect.share === undefined ? 1 : effect.share) * scopeFactor;
        if (project.type === 'enterprise_representation' && project.policy_choices && project.policy_choices.plant_id) {
          const plant = S.enterprises.records[project.policy_choices.plant_id];
          for (const b of branchFilter(plant ? [plant.branch] : [])) applyToCells(S, b.filter, 'grievance', amount * b.share);
          continue;
        }
        applyToCells(S, filterForLabels(effect.note && EXTRA_LABELS[effect.note] ? [effect.note] : effect.beneficiaries), 'grievance', amount);
      }
    }
    for (const policy of S.economy.policies || []) {
      for (const effect of policy.pending_effects || []) {
        if (effect.system !== 'grievance' || effect.applied_at !== undefined) continue;
        effect.applied_at = t;
        applyToCells(S, filterForLabels([effect.recipients]), 'grievance', effect.value);
      }
    }
    for (const effect of S.strikes.pending_effects || []) {
      if (effect.applied_at !== undefined) continue;
      effect.applied_at = t;
      const targets = branchFilter(effect.branches);
      if (effect.system === 'grievance') {
        for (const b of targets) applyToCells(S, b.filter, 'grievance', effect.value * b.share);
        if (effect.cause === 'settlement_executed') exposure.settlement.push(...targets);
      } else if (effect.system === 'repression_exposure') {
        const cut = effect.exposure_cut || 0;
        for (const b of targets) exposure.repression.push({filter: b.filter, amount: effect.value * (1 - cut) * b.share});
      } else if (effect.system === 'violence') {
        // 17.5: after a clash one serious episode of violence (+10 of 15.2), once per clash.
        const m = String(effect.id).match(/^(.*):violence:(\d+)$/);
        const rec = m ? S.strikes.records[m[1]] : null;
        violenceEpisode(Q, m ? 'clash:' + m[1] + ':' + m[2] : effect.id, true, effect.cause);
        for (const b of branchFilter(rec ? rec.branches : [])) exposure.violence.push({filter: b.filter, amount: b.share});
      }
    }
    for (const plant of Object.keys(S.enterprises.records).sort().map(id => S.enterprises.records[id])) {
      for (const effect of plant.pending_effects || []) {
        if (effect.system !== 'grievance' || effect.applied_at !== undefined) continue;
        effect.applied_at = t;
        for (const b of branchFilter([plant.branch])) applyToCells(S, b.filter, 'grievance', effect.value * (effect.share || 1) * b.share);
      }
    }
    for (const effect of S.actors.pps.pending_effects || []) {
      if (effect.system !== 'democracy' || effect.applied_at !== undefined) continue;
      effect.applied_at = t;
      P.democracy_effects.push({id: effect.id, value: effect.value, cause: 'party', recorded_at: t, applied_at: null});
    }
    // The exposure of the cells covered by a clash at a gathering (17.5 for B4 and B5), less the protection of the Milicja.
    for (const e of P.exposures || []) {
      if (e.applied_at !== null) continue;
      e.applied_at = t;
      const filter = electorate.AUDIENCES[e.audience] ? electorate.AUDIENCES[e.audience].filter : null;
      if (filter) exposure.violence.push({filter: filter, amount: e.value * (1 - (e.cut || 0))});
    }
    // New restrictions expose the people they target once, at their imposition.
    for (const id of Object.keys(P.restrictions).sort()) {
      const r = P.restrictions[id];
      if (r.exposure_applied || !r.exposure) continue;
      r.exposure_applied = true;
      for (const b of branchFilter(r.exposure.branches)) exposure.repression.push({filter: b.filter, amount: b.share});
    }
    return exposure;
  }

  // The current relief of executed programmes in one cell (15.1): the protection for the unemployed and the workers'
  // housing, each times its execution; at most 6 in a cell (13.2). Z — 0.92: the cooperative of PPS gives no relief.
  function ongoingRelief(S, cell) {
    let relief = 0;
    for (const id of Object.keys(S.projects)) {
      const p = S.projects[id];
      if (!p || p.status !== 'operating' || !p.authorized) continue;
      const coverage = p.last_coverage === null || p.last_coverage === undefined ? 0 : p.last_coverage;
      if (p.type === 'worker_protection' && cell.employment === 'unemployed') {
        const reliefs = {full: 2, focused: 2, limited: 1}, shares = {full: 1, focused: 0.5, limited: 1};
        relief += (reliefs[p.variant] || 0) * (shares[p.variant] || 0) * coverage * Math.min(PROTECTION_LEVELS, p.scope || 1) / PROTECTION_LEVELS;
      }
      if (p.type === 'public_works' && (p.variant === 'housing' || p.variant === 'housing_coop') && cell.class_id === 'workers') {
        relief += (p.variant === 'housing' ? 2 : 1) * coverage / PROTECTION_LEVELS;
      }
      // Z — 0.81: the protection of tenants keeps the unemployed in their homes (the initiative of PPS).
      if (p.type === 'tenant_protection' && cell.employment === 'unemployed') relief += (p.variant === 'rent_freeze' ? 1 : 0.5) * coverage;
    }
    return Math.min(RELIEF_CAP, relief);
  }

  function wageIndex(S, cell) {
    const E = S.economy, society = S.society;
    if (cell.employment === 'unemployed') return UNEMPLOYED_CONDITIONS;
    if (cell.class_id === 'rural') return clip(100 + (45 - society.agrarian_pressure) * 0.4 + (society.rural_improvements || 0), 40, 140);
    if ((cell.class_id === 'workers' || cell.class_id === 'new_middle') && cell.employment === 'employed') return E.real_wage;
    return 100;
  }

  // A promise of protection due and not met in this period: once per period (15.1).
  function missedProtection(S, t) {
    for (const id of Object.keys(S.agreements)) {
      const agreement = S.agreements[id];
      if (agreement.status !== 'active' && agreement.status !== 'breached') continue;
      for (const o of agreement.obligations || []) {
        if (o.required_project === 'worker_protection' && o.due_at !== null && o.due_at !== undefined && o.due_at <= t &&
          o.status !== 'fulfilled' && (o.fulfillment || 0) < 1 && o.status !== 'awaiting_later_stage') return 1;
      }
    }
    return 0;
  }

  function settleCells(Q, t, exposure) {
    const S = Q.S;
    if (!electorate.hasCells(S)) return;
    const readings = S.economy.history;
    const last = readings[readings.length - 1], before = readings[readings.length - 2];
    const rise = last && before ? pos((last.unemployment || 0) - (before.unemployment || 0)) : 0;
    const missed = missedProtection(S, t);
    for (const cell of S.society.cells) {
      const index = wageIndex(S, cell);
      const repression = exposure.repression.filter(e => e.filter(cell)).reduce((n, e) => n + e.amount, 0);
      const violence = exposure.violence.filter(e => e.filter(cell)).reduce((n, e) => n + e.amount, 0);
      const settled = exposure.settlement.filter(e => e.filter(cell)).reduce((n, e) => n + e.share, 0);
      const exposed = cell.employment === 'employed' && ['workers', 'new_middle', 'old_middle'].indexOf(cell.class_id) >= 0 ? rise : 0;
      const g0 = cell.grievance || 0;
      cell.grievance = clip(g0 + 0.20 * pos(100 - index) / 10 + 0.50 * exposed + 2 * (cell.employment === 'unemployed' ? missed : 0) +
        3 * repression - ongoingRelief(S, cell) - 0.30 * pos(index - 100) / 10, 0, 100);
      cell.radicalization = clip((cell.radicalization || 0) + 0.05 * pos(g0 - 60) + 2 * repression + 2 * violence - 2 * settled, 0, 100);
    }
    electorate.writeClassMirrors(Q);
  }

  // ---- The scenario inputs of decision 1A, speeches and impulses (10.7, 15.3, 17.16.9–11) -----------------

  // A dated input of the scenario is on unless a test of another system switched it off (S.scenario.inputs).
  // Z — 1.50: the dated inputs of the Normal scenario belong to chapter I; in chapter II none of them fires.
  function inputOn(S, key) {
    if (rules.chapterNumber(S) !== 1) return false;
    return !(S.scenario && S.scenario.inputs && S.scenario.inputs[key] === false);
  }

  function militaryCases(S) {
    return Object.keys(S.politics.cases).sort().map(id => S.politics.cases[id]).filter(c => c.kind === 'military');
  }

  function openMilitaryCase(S) {
    return militaryCases(S).filter(c => c.status === 'open')[0] || null;
  }

  function scenarioInputs(Q, t) {
    const S = Q.S, P = S.politics;
    if (inputOn(S, 'military_case') && t >= SCENARIO_INPUTS.military_case && !P.cases.military_case) {
      const c = openCase(Q, {id: 'military_case', kind: 'military', subject: MILITARY_CASE_SUBJECT});
      c.opened_at = SCENARIO_INPUTS.military_case;
      c.profile_id = SCENARIO_INPUTS.profile_id;
      // Z — 1.05 (decision 1A of the event audit, 7 XI 2026): the event "Piłsudski odchodzi" tells the opening of the case and
      // replaces the card of criticism of July 1923; the speech `speech_military_case` is no longer recorded.
    }
  }

  // Z — 1.07 (decision 5A of the characteristics): a decision against the line of the party angers the faction that holds it (+3).
  function lineContrary(Q, field, value, faction, cause) {
    const strategy = Q.S.actors.pps.strategy;
    if (!strategy || strategy[field] !== value) return false;
    government.factionReaction(Q, faction, {dissent: 3}, {id: 'line_contrary:' + cause, kind: 'line_contrary', reverse: null});
    return true;
  }

  // ---- Z — 1.05 (decision 1A of the event audit, 7 XI 2026): Piłsudski leaves -----------------------------------------------
  // H: on 2 VII 1923 Piłsudski resigned his last military function and on 3 VII took his leave of politics at a banquet in the
  // hotel Bristol, attacking the right and its press; he settled in Sulejówek (HISTORICAL_SOURCES.md, PL-EVENTS-1.05). P: the event
  // comes with the military case, once, in its first three months; two answers, without the month's action.
  // Z — 1.64 (decision 4A of 5 XII 2026): the farewell is a delegation of PPS to Sulejówek for 1 resource — the same reactions of the
  // currents and Piłsudski closer (+5); the general farewell stays for an older save. P: a gameplay choice, not a recorded delegation.
  const DEPARTURE = Object.freeze({farewell: Object.freeze([{faction: 'pilsudczycy', dissent: -5}, {faction: 'centrum', dissent: 3}]),
    delegation: Object.freeze([{faction: 'pilsudczycy', dissent: -5}, {faction: 'centrum', dissent: 3}]),
    silent: Object.freeze([])});
  const DELEGATION = Object.freeze({cost: 1, pilsudski: 5});
  function departureStatus(Q, choice) {
    if (!DEPARTURE[choice]) return no(L('Unknown answer.', 'Nieznana odpowiedź.'));
    if (!departureDue(Q)) return no(L('The event is not due.', 'To wydarzenie nie jest teraz aktualne.'));
    if (choice === 'delegation' && Q.S.party_orgs.cash + 1e-9 < DELEGATION.cost) return no(L('Needs 1 resource.', 'Wymaga 1 jednostki środków.'));
    return OK;
  }
  const DEPARTURE_WINDOW = 2;
  function departureDue(Q) {
    if (!ready(Q) || Q.S.chapter.status === 'ended') return false;
    const S = Q.S, P = S.politics, c = P.cases.military_case;
    return inputOn(S, 'military_case') && !!c && !P.pils_departure && Q.time <= SCENARIO_INPUTS.military_case + DEPARTURE_WINDOW;
  }
  function departureChoose(Q, choice) {
    if (!DEPARTURE[choice]) throw new Error('departureChoose: unknown answer ' + choice);
    if (!departureDue(Q)) throw new Error('departureChoose: the event is not due');
    const status = departureStatus(Q, choice);
    if (!status.available) throw new Error('departureChoose: ' + status.reason);
    const S = Q.S;
    party.syncMirrors(Q);
    S.politics.pils_departure = {t: Q.time, choice: choice};
    if (DEPARTURE[choice].length) government.factionReactions(Q, DEPARTURE[choice].map(r => Object.assign({}, r)), {id: 'pils_departure', kind: 'pils_departure', reverse: null});
    if (choice === 'farewell' || choice === 'delegation') lineContrary(Q, 'pils_influence', 'oppose_military_interference', 'lewica', 'pils_departure');
    if (choice === 'delegation') {
      S.party_orgs.cash = Math.max(0, round(S.party_orgs.cash - DELEGATION.cost, 6));
      government.changeRelation(Q, 'pilsudski', DELEGATION.pilsudski, 'pils_departure_delegation');
    }
    S.history.actions.push({t: Q.time, action_id: 'event.pils_departure.' + choice, cost_t: 0});
    party.writeMirrors(Q);
    if (choice === 'delegation') {
      return L('A delegation of PPS goes to Sulejówek to take its leave of the Marshal. The Piłsudczycy in the party are pleased and Piłsudski grows closer to us; the Centre sees it as homage to an opponent of the Sejm.',
        'Delegacja PPS jedzie do Sulejówka pożegnać Marszałka. Piłsudczycy w partii są zadowoleni, a Piłsudski staje się nam bliższy; Centrum widzi w tym hołd dla przeciwnika Sejmu.');
    }
    return choice === 'farewell' ?
      L('PPS takes its leave of the Marshal with respect. The Piłsudczycy in the party are pleased; the Centre sees it as homage to an opponent of the Sejm.',
        'PPS żegna Marszałka z szacunkiem. Piłsudczycy w partii są zadowoleni; Centrum widzi w tym hołd dla przeciwnika Sejmu.') :
      L('PPS does not comment on the departure of Piłsudski.', 'PPS nie komentuje odejścia Piłsudskiego.');
  }

  // ---- Z — 1.05 (the user's decisions of 7 XI 2026): the concordat ---------------------------------------------------------
  // H: the concordat with the Holy See was signed on 10 II 1925 and ratified by the Sejm at the end of March 1925; Catholic
  // instruction became compulsory in public schools and the clergy swore an oath of loyalty to the state (HISTORICAL_SOURCES.md,
  // PL-EVENTS-1.05). P: from II to III 1925 an urgent card that costs no action — of Parliament while PPS is outside the cabinet
  // (a stance; the Sejm ratifies anyway), of the Government while PPS sits in it (the cabinet accepts or rejects it, without a
  // vote, as every decision of a ministry). An unanswered card is settled at the end of March: the concordat is ratified.
  const CONCORDAT_WINDOW = Object.freeze([T(1925, 2), T(1925, 3)]);
  const CATHOLIC_PARTNERS = Object.freeze(['zln', 'pschd', 'psl_piast']);
  // Z — 1.79: each answer also changes the relation with the Church (and by half with the Christian Democrats). From 60 the card offers a
  // third answer (decision D of 12 XII 2026, alternate history): PPS backs the concordat in exchange for a quick parcellation of the church
  // land above its norms (art. XXIV: a parish keeps 15–30 ha, a bishopric, chapter, seminary or monastery up to 180 ha; HISTORICAL_SOURCES.md,
  // PL-CARDS-1.79). The land reform then gets more land, and PSL Piast stops voting against our land reform on principle (polish_projects.js).
  const CONCORDAT = Object.freeze({
    against: {mode: 'parliament', lewica: -3, rural_loss: 2, church: -10},
    abstain: {mode: 'parliament', lewica: 5, piast: 3, church: 5},
    accept: {mode: 'government', lewica: 8, tension: -10, church: 10},
    reject: {mode: 'government', lewica: -3, tension: 20, rural_loss: 2, church: -12},
    support_land: {mode: 'parliament', lewica: 6, piast: 3, church: 6, land: true},
    accept_land: {mode: 'government', lewica: 6, tension: -10, church: 6, land: true},
  });
  const concordatMode = S => (government.ppsStance(S) === 'member' ? 'government' : 'parliament');
  function concordatOpen(Q) {
    if (!ready(Q) || Q.S.chapter.status === 'ended') return false;
    return Q.time >= CONCORDAT_WINDOW[0] && Q.time <= CONCORDAT_WINDOW[1] && !Q.S.politics.concordat;
  }
  const concordatParliamentActive = Q => concordatOpen(Q) && concordatMode(Q.S) === 'parliament';
  const concordatGovernmentActive = Q => concordatOpen(Q) && concordatMode(Q.S) === 'government';
  function catholicPartners(S) {
    const cabinet = S.cabinet;
    if (!cabinet || cabinet.status !== 'active' || cabinet.partner_ids.indexOf('pps') < 0) return [];
    return CATHOLIC_PARTNERS.filter(id => cabinet.partner_ids.indexOf(id) >= 0);
  }
  function changeCatholicTension(Q, delta) {
    const S = Q.S, seen = [];
    for (const id of catholicPartners(S)) {
      const agreement = government.partnerAgreement(S, id);
      if (!agreement || seen.indexOf(agreement) >= 0) continue;
      seen.push(agreement);
      const before = agreement.tension;
      agreement.tension = clip(agreement.tension + delta, 0, 100);
      agreement.history.push({t: Q.time, kind: 'concordat', delta: agreement.tension - before, tension: agreement.tension});
    }
    government.writeGovernmentMirrors(Q);
    return seen.length;
  }
  function concordatView(Q) {
    Q.pl_conc_catholic = catholicPartners(Q.S).length ? 1 : 0;
    // Z — 1.79: the answer of the church land, from a relation with the Church of 60.
    Q.pl_conc_land = government.churchFriendly(Q.S) ? 1 : 0;
  }
  const churchSentence = (delta, extra) => {
    const text = government.churchWords(delta, extra);
    return ' ' + text.charAt(0).toUpperCase() + text.slice(1) + '.';
  };
  function concordatChoose(Q, choice) {
    const S = Q.S, spec = CONCORDAT[choice];
    if (!spec) throw new Error('concordatChoose: unknown answer ' + choice);
    if (!concordatOpen(Q) || concordatMode(S) !== spec.mode) throw new Error('concordatChoose: the card is not open for ' + choice);
    if (spec.land && !government.churchFriendly(S)) throw new Error('concordatChoose: the church land needs good relations with the Church');
    party.syncMirrors(Q);
    const cause = {id: 'concordat:' + choice, kind: 'concordat', reverse: null};
    government.factionReaction(Q, 'lewica', {dissent: spec.lewica}, cause);
    let lost = false;
    if (spec.piast) government.changeRelation(Q, 'psl_piast', spec.piast, 'concordat:' + choice);
    if (spec.tension) {
      const partners = changeCatholicTension(Q, spec.tension);
      lost = !partners && choice === 'reject';
    }
    if ((choice === 'against' || lost) && spec.rural_loss && electorate.hasCells(S)) {
      for (const cell of S.society.cells.filter(c => c.class_id === 'rural')) electorate.lossForPps(cell, spec.rural_loss, S.society.parties);
      electorate.writeClassMirrors(Q);
    }
    if (spec.church) government.changeRelation(Q, 'church', spec.church, 'concordat:' + choice);
    const status = choice === 'reject' ? 'rejected' : 'ratified';
    S.politics.concordat = {t: Q.time, choice: choice, mode: spec.mode, status: status, settled_at: status === 'ratified' ? CONCORDAT_WINDOW[1] : Q.time};
    if (spec.land) S.politics.concordat.church_land = {t: Q.time, used_at: null};
    S.history.actions.push({t: Q.time, action_id: 'event.concordat.' + choice, cost_t: 0});
    party.writeMirrors(Q);
    const church = churchSentence(spec.church);
    const ratify = L(' At the end of March the Sejm ratifies the concordat with the votes of the right and the centre.',
      ' Pod koniec marca Sejm ratyfikuje konkordat głosami prawicy i centrum.');
    if (choice === 'against') return L('PPS votes against and demands the separation of the Church and the state. The Left of the party is with us, but Catholic voters in the countryside turn away from PPS.',
      'PPS głosuje przeciw i żąda rozdziału Kościoła od państwa. Lewica partii jest z nami, ale katoliccy wyborcy na wsi odwracają się od PPS.') + church + ratify;
    if (choice === 'abstain') return L('PPS abstains. PSL “Piast” appreciates it, but the Left of the party protests.',
      'PPS wstrzymuje się od głosu. PSL „Piast” to docenia, ale Lewica partii protestuje.') + church + ratify;
    if (choice === 'support_land') return L('PPS votes for the concordat, and in exchange the government promises to parcel out quickly the church land above the norms of the concordat. PSL “Piast” appreciates it, but the Left of the party protests.',
      'PPS głosuje za konkordatem, a w zamian rząd obiecuje szybko rozparcelować ziemię kościelną ponad normy konkordatu. PSL „Piast” to docenia, ale Lewica partii protestuje.') + church + ratify;
    if (choice === 'accept') return L('The cabinet accepts the concordat. The Catholic partners are pleased, but the Left of the party protests.',
      'Rząd przyjmuje konkordat. Katoliccy partnerzy są zadowoleni, ale Lewica partii protestuje.') + church;
    if (choice === 'accept_land') return L('The cabinet accepts the concordat on the condition that the church land above its norms is parcelled out quickly. The Catholic partners are pleased, but the Left of the party protests.',
      'Rząd przyjmuje konkordat pod warunkiem, że ziemia kościelna ponad jego normy zostanie szybko rozparcelowana. Katoliccy partnerzy są zadowoleni, ale Lewica partii protestuje.') + church;
    return (lost ? L('The cabinet rejects the concordat. The Left of the party is with us, but Catholic voters in the countryside turn away from PPS.',
      'Rząd odrzuca konkordat. Lewica partii jest z nami, ale katoliccy wyborcy na wsi odwracają się od PPS.') :
      L('The cabinet rejects the concordat. The Left of the party is with us, but the Catholic partners in the cabinet are outraged.',
        'Rząd odrzuca konkordat. Lewica partii jest z nami, ale katoliccy partnerzy w rządzie są oburzeni.')) + church;
  }
  // Z — 1.79 (D): the deal of the church land, once the concordat was backed for it.
  const churchLandDeal = S => !!(S && S.politics && S.politics.concordat && S.politics.concordat.church_land);

  // ---- Z — 1.79 (the user's decisions of 12 XII 2026): what the relation with the Church does ---------------------------------------
  // P: game values. Below 25, in the three months before a Sejm election, the priests call from the pulpits not to vote for PPS: the Polish
  // peasants and petty bourgeoisie turn from it (0.1 points of the whole electorate a month). From 60 the pulpit is silent and they turn to
  // it a little (A, the same 0.1), our campaigns reach them more strongly (C2, polish_party.js), the Christian Democrats view our social
  // bills more kindly (B, polish_projects.js) and their unions join our strikes (B, polish_unions.js); but the Left of PPS, true to the
  // anticlerical tradition of the party, grumbles every three months (F, +3). Below 20 the bishops may issue a pastoral letter against us,
  // at most once a year (Z — 1.90, decision 8A of 13 XII 2026: once in two years, the letter after our campaign included): the urgent card
  // „List pasterski”. The pulpit and the letter are game events; which pastoral letters and sermons
  // of the 1920s named PPS is TBD — historical research required (HISTORICAL_SOURCES.md, PL-CARDS-1.79).
  const CHURCH_EFFECTS = Object.freeze({pulpit: 0.1, silent: 0.1, lewica_every: 3, lewica: 3, letter_gap: 24, letter_loss: 1, letter_half: 0.5,
    answer_cost: 1, answer_trust: 2, answer_lewica: -2, answer_church: -3, assure_church: 5, assure_lewica: 5});
  const catholicVoters = cell => cell.identity_id === 'polish' && (cell.class_id === 'rural' || cell.class_id === 'old_middle');
  function churchState(S) {
    const P = S.politics;
    if (!P.church) P.church = {friendly_months: 0, letter: null, letters: [], notes: [], notes_t: null};
    return P.church;
  }
  function beforeElection(S, t) {
    const next = S.parliament && S.parliament.next_election;
    const left = next ? next.time - t : -1;
    return left >= 0 && left <= 3;
  }
  function settleChurch(Q, t) {
    const S = Q.S, C = churchState(S), notes = [];
    if (S.chapter.status === 'ended') return;
    const value = government.churchRelation(S);
    // The pulpit before an election (below 25), or its silence (A, from 60).
    if (beforeElection(S, t) && electorate.hasCells(S)) {
      // Z — 1.83: while our truce with the Church lasts, the pulpit does not call to vote against PPS.
      if (value < government.CHURCH.hostile && !government.churchTruce(S) && electorate.shiftPps(S, catholicVoters, -CHURCH_EFFECTS.pulpit) < 0) notes.push('pulpit');
      else if (value >= government.CHURCH.friendly && electorate.shiftPps(S, catholicVoters, CHURCH_EFFECTS.silent) > 0) notes.push('silent');
    }
    // F: the price of good relations.
    if (value >= government.CHURCH.friendly) {
      C.friendly_months += 1;
      if (C.friendly_months % CHURCH_EFFECTS.lewica_every === 0) {
        government.factionReaction(Q, 'lewica', {dissent: CHURCH_EFFECTS.lewica}, {id: 'church_friendly:t' + t, kind: 'church', reverse: null});
        notes.push('lewica');
      }
    } else C.friendly_months = 0;
    // The pastoral letter: an unanswered one is read without an answer; a new one below 20, at most once in two years (Z — 1.90).
    if (C.letter && C.letter.status === 'open' && t >= C.letter.until) letterApply(Q, 'silent', t);
    const last = C.letters.length ? C.letters[C.letters.length - 1].opened_at : null;
    // Z — 1.83: and the bishops issue no pastoral letter against us.
    if (value < government.CHURCH.letter && !government.churchTruce(S) && (!C.letter || C.letter.status !== 'open') && (last === null || t - last >= CHURCH_EFFECTS.letter_gap)) {
      C.letter = {opened_at: t, from: t + 1, until: t + 2, status: 'open', answer: null};
      C.letters.push(C.letter);
    }
    C.notes = notes;
    C.notes_t = t;
    if (notes.indexOf('pulpit') >= 0 || notes.indexOf('silent') >= 0) electorate.writeClassMirrors(Q);
  }
  // Z — 1.80 (follow-up 6): our campaign against the power of the clergy over the school brings a pastoral letter in the next month,
  // whatever our relations with the Church; not while a letter is open. Z — 1.90 (decision 8A of 13 XII 2026): not within two years of the
  // last letter either.
  function campaignLetter(Q, t) {
    const S = Q.S, C = churchState(S);
    if (S.chapter.status === 'ended' || (C.letter && C.letter.status === 'open')) return false;
    const last = C.letters.length ? C.letters[C.letters.length - 1].opened_at : null;
    if (last !== null && t - last < CHURCH_EFFECTS.letter_gap) return false;
    C.letter = {opened_at: t, from: t + 1, until: t + 2, status: 'open', answer: null, cause: 'school_campaign'};
    C.letters.push(C.letter);
    return true;
  }
  // The line of the month page.
  function churchNotices(Q) {
    const S = Q && Q.S;
    if (!S || !S.politics || !S.politics.church) return '';
    const C = S.politics.church;
    // Z — 1.83: the month after our truce with the Church broke, the page says so.
    const line = government.churchLine(S);
    const broken = !line || line.broken_at !== Q.time - 1 ? '' : line.choice === 'faith'
      ? L('Our agreement with the Church is broken: the priests and the bishops may turn against PPS again.',
        'Nasze porozumienie z Kościołem jest zerwane: księża i biskupi mogą znów wystąpić przeciw PPS.')
      : L('Our truce with the Church is broken: the priests and the bishops may turn against PPS again.',
        'Nasz rozejm z Kościołem jest zerwany: księża i biskupi mogą znów wystąpić przeciw PPS.');
    if (C.notes_t !== Q.time - 1 || !C.notes.length) return broken;
    return (broken ? broken + ' ' : '') + C.notes.map(n => {
      if (n === 'pulpit') return L('Before the election the priests call from the pulpits not to vote for PPS, and the Polish peasants and petty bourgeoisie turn away from us.',
        'Przed wyborami księża wzywają z ambon, by nie głosować na PPS, i polscy chłopi oraz drobnomieszczaństwo odwracają się od nas.');
      if (n === 'silent') return L('Before the election the priests do not speak against us from the pulpits, and the Polish peasants and petty bourgeoisie vote for us a little more readily.',
        'Przed wyborami księża nie występują przeciw nam z ambon, a polscy chłopi i drobnomieszczaństwo głosują na nas trochę chętniej.');
      return L('The Left of PPS reproaches the leadership for its closeness to the bishops: its dissent rises (+' + CHURCH_EFFECTS.lewica + ').',
        'Lewica PPS zarzuca kierownictwu zbliżenie z biskupami, więc jej niezadowolenie wzrasta (+' + CHURCH_EFFECTS.lewica + ').');
    }).join(' ');
  }
  // The sentence of the Party tab under the relation: what it does now.
  function churchEffectLine(Q) {
    const S = Q && Q.S;
    if (!S || !S.actors) return '';
    const value = government.churchRelation(S);
    // Z — 1.83: the truce of the card „Linia wobec Kościoła” and what breaks it.
    // Z — 1.84: the agreement of the line „Wiara i sprawiedliwość społeczna idą razem” works as the truce.
    if (government.churchTruce(S)) {
      return (government.churchFaith(S)
        ? L('We seek the support of the Church: before an election the priests do not call from the pulpits to vote against PPS, and the bishops issue no pastoral letter against us. A bill of the secular school or of the termination of pregnancy, a campaign against the power of the clergy over the school, our support for the separation of the Church and the state or a secular law of our ministries breaks our agreement.',
          'Zabiegamy o poparcie Kościoła: przed wyborami księża nie wzywają z ambon, by nie głosować na PPS, a biskupi nie wydają przeciw nam listów pasterskich. Nasze porozumienie zerwie projekt świeckiej szkoły albo przerywania ciąży, kampania przeciw władzy kleru nad szkołą, nasze poparcie dla rozdziału Kościoła od państwa albo świecka ustawa naszych ministerstw.')
        : L('We keep a truce with the Church: before an election the priests do not call from the pulpits to vote against PPS, and the bishops issue no pastoral letter against us. A bill of the secular school or of the termination of pregnancy, a campaign against the power of the clergy over the school, our support for the separation of the Church and the state or a secular law of our ministries breaks it.',
          'Mamy rozejm z Kościołem: przed wyborami księża nie wzywają z ambon, by nie głosować na PPS, a biskupi nie wydają przeciw nam listów pasterskich. Zerwie go projekt świeckiej szkoły albo przerywania ciąży, kampania przeciw władzy kleru nad szkołą, nasze poparcie dla rozdziału Kościoła od państwa albo świecka ustawa naszych ministerstw.')) +
        (value >= government.CHURCH.friendly ? ' ' + L('Our campaigns reach the Polish peasants and petty bourgeoisie more strongly, and the Christian Democrats and their unions support our social bills and strikes more readily. The Left of PPS grumbles about it every few months.',
          'Nasze kampanie mocniej trafiają do polskich chłopów i drobnomieszczaństwa, a chadecja i jej związki chętniej popierają nasze ustawy socjalne i strajki. Lewica PPS co kilka miesięcy ma nam to za złe.') : '');
    }
    if (value < government.CHURCH.letter) return L('Before an election the priests call from the pulpits not to vote for PPS, and the bishops may issue a pastoral letter against us.',
      'Przed wyborami księża wzywają z ambon, by nie głosować na PPS, a biskupi mogą wydać przeciw nam list pasterski.');
    if (value < government.CHURCH.hostile) return L('Before an election the priests call from the pulpits not to vote for PPS.',
      'Przed wyborami księża wzywają z ambon, by nie głosować na PPS.');
    if (value >= government.CHURCH.friendly) return L('Before an election the priests do not speak against us from the pulpits, our campaigns reach the Polish peasants and petty bourgeoisie more strongly, and the Christian Democrats and their unions support our social bills and strikes more readily. The Left of PPS grumbles about it every few months.',
      'Przed wyborami księża nie występują przeciw nam z ambon, nasze kampanie mocniej trafiają do polskich chłopów i drobnomieszczaństwa, a chadecja i jej związki chętniej popierają nasze ustawy socjalne i strajki. Lewica PPS co kilka miesięcy ma nam to za złe.');
    return '';
  }

  // ---- Z — 1.83 (the user's decision of 12 XII 2026): the card „Linia wobec Kościoła” in the deck „Sprawy partii”, once in chapter I from
  // January 1923. The truce and the secular banner are the decision of the month; keeping the line costs nothing and ends the card. The
  // values and the state are in polish_government.js (CHURCH_LINE). P: a game idea, not a documented decision of PPS. -----------------------
  const clCap = text => text.charAt(0).toUpperCase() + text.slice(1);
  const clNum = v => (v > 0 ? '+' : '−') + Math.abs(v);
  // Z — 1.84 (the user's decision 2A of 12 XII 2026): the line „Wiara i sprawiedliwość społeczna idą razem” (faith) comes first.
  // Z — 1.89 (decisions 14A and 15 of 13 XII 2026): no option „Nie zmieniamy linii”; the secular state is the present line of PPS, so its
  // option is marked as such, changes nothing, uses no decision and closes the card. Each option says in one or two sentences what it does;
  // what breaks the truce or the agreement is said on the result page. The present line follows PL-CONSTITUTION-DEBATE-1924-1926 (the left
  // demanded the separation of the Church and the state); the card stays a game idea (PL-CARDS-1.83).
  const CHURCH_LINE_OPTIONS = Object.freeze(['faith', 'truce', 'secular']);
  function churchLineAvailable(Q) {
    if (!ready(Q) || Q.S.chapter.status === 'ended' || rules.chapterNumber(Q.S) !== 1) return false;
    return Q.time >= T(1923, 1) && !government.churchLine(Q.S);
  }
  function churchLineStatus(Q, option) {
    if (CHURCH_LINE_OPTIONS.indexOf(option) < 0) return no(L('Unknown option.', 'Nieznana opcja.'));
    if (!churchLineAvailable(Q)) return no(L('The party has already chosen its line towards the Church.', 'Partia wybrała już swoją linię wobec Kościoła.'));
    if (option !== 'secular' && (Q.month_actions || 0) >= 1) return no(L('The decision of this month is already used.', 'Decyzja tego miesiąca jest już wykorzystana.'));
    return OK;
  }
  // What breaks the truce or the agreement, and what that costs: said on the result page (15).
  function churchBreakers(V, faith) {
    // Z — 2.41 (R2 U37): one short sentence instead of the list of the acts.
    return L('Any bill, law or campaign of ours against the Church will break ' + (faith ? 'the agreement' : 'the truce') +
      ', and our relations with the Church will then worsen (' + clNum(faith ? V.faith_broken : V.broken) + ').',
      'Każdy nasz projekt, ustawa albo kampania przeciw Kościołowi zerwie ' + (faith ? 'porozumienie' : 'rozejm') + ', a stosunki z Kościołem się wtedy pogorszą (' +
      clNum(faith ? V.faith_broken : V.broken) + ').');
  }
  function churchLineView(Q) {
    const V = government.CHURCH_LINE, rel = Math.round(government.churchRelation(Q.S));
    Q.pl_cl_relation = rel;
    for (const option of CHURCH_LINE_OPTIONS) Q['pl_cl_' + option + '_why'] = churchLineStatus(Q, option).reason;
    const pulpit = L('Unless we back a secular law, the pulpit does not call to vote against us.', 'Dopóki nie poprzemy świeckiej ustawy, księża nie wzywają z ambon do głosowania przeciw nam.');
    Q.pl_cl_faith_line = L('Cost: the month\'s decision. PPS sets aside the separation of the Church and the state and the secular school, and our press stops attacking the Church: ',
      'Koszt: decyzja miesiąca. PPS odkłada rozdział Kościoła od państwa i świecką szkołę, a nasza prasa przestaje atakować Kościół: ') +
      government.churchWords(V.faith) + L('. The peasants trust us more (+' + V.faith_rural + '), the intelligentsia less (' + clNum(V.faith_intelligentsia) +
        '), and the discontent of the Left of PPS rises sharply (+' + V.faith_lewica + '). ',
        '. Chłopi bardziej nam ufają (+' + V.faith_rural + '), inteligencja mniej (' + clNum(V.faith_intelligentsia) + '), a niezadowolenie Lewicy PPS mocno wzrasta (+' + V.faith_lewica +
        '). ') + pulpit;
    Q.pl_cl_truce_line = L('Cost: the month\'s decision. PPS says that it fights clericalism, not the faith, and sets aside the separation of the Church and the state and the secular school: ' +
      'the relations with the Church do not change, and the discontent of the Left of PPS rises (+' + V.truce_lewica + '). ',
      'Koszt: decyzja miesiąca. PPS ogłasza, że walczy z klerykalizmem, nie z wiarą, i odkłada rozdział Kościoła od państwa i świecką szkołę: ' +
      'stosunki z Kościołem się nie zmieniają, a niezadowolenie Lewicy PPS wzrasta (+' + V.truce_lewica + '). ') + pulpit;
    Q.pl_cl_secular_line = L('Cost: 0 resources. <strong>This is our present line:</strong> the separation of the Church and the state and the secular school stay our calls. ' +
      'This does not use the month’s decision and changes nothing, and we do not come back to the matter.',
      'Koszt: 0 jednostek środków. <strong>To nasza obecna linia:</strong> rozdział Kościoła od państwa i świecka szkoła zostają naszymi hasłami. ' +
      'To nie zajmuje decyzji miesiąca i niczego nie zmienia, a do tej sprawy już nie wrócimy.');
  }
  function churchLineChoose(Q, option) {
    const status = churchLineStatus(Q, option);
    if (!status.available) throw new Error('churchLineChoose: ' + option + ': ' + status.reason);
    const S = Q.S, V = government.CHURCH_LINE, t = Q.time, cause = 'church_line:' + option + ':t' + t;
    if (option !== 'secular') rules.commitMainAction(Q, 'party.church_line', {option: option});
    S.actors.church_line = {choice: option, t: t, broken_at: null, broken_by: null};
    let text;
    if (option === 'faith') {
      // Z — 1.84: pl_church_truce is 2 for the agreement, so the ministry cards show its higher price.
      Q.pl_church_truce = 2;
      government.changeRelation(Q, 'church', V.faith, cause);
      government.factionReaction(Q, 'lewica', {dissent: V.faith_lewica}, {id: cause + ':lewica', kind: 'church', reverse: null});
      if (electorate.hasCells(S)) {
        electorate.changeCells(S, electorate.filterOfList(['rural']), {trust_pps: V.faith_rural});
        electorate.changeCells(S, electorate.filterOfList(['new_middle']), {trust_pps: V.faith_intelligentsia});
        electorate.writeClassMirrors(Q);
      }
      text = L('PPS seeks the support of the Church: it says that faith and social justice go together, and it softens some of its demands. ',
        'PPS zabiega o poparcie Kościoła: głosi, że wiara i sprawiedliwość społeczna idą razem, i łagodzi niektóre swoje postulaty. ') +
        clCap(government.churchWords(V.faith)) + L(', and the Left of PPS protests (+' + V.faith_lewica + '). ', ', a niezadowolenie Lewicy PPS mocno wzrasta (+' + V.faith_lewica + '). ') +
        L('The peasants trust us more (+' + V.faith_rural + ') and the intelligentsia less (' + clNum(V.faith_intelligentsia) + '). ',
          'Chłopi bardziej nam ufają (+' + V.faith_rural + '), a inteligencja mniej (' + clNum(V.faith_intelligentsia) + '). ') +
        L('While the agreement lasts, the pulpit does not call to vote against us and the bishops issue no pastoral letter against PPS. ',
          'Dopóki trwa porozumienie, księża nie wzywają z ambon do głosowania przeciw nam, a biskupi nie wydają przeciw PPS listów pasterskich. ') + churchBreakers(V, true);
    } else if (option === 'truce') {
      Q.pl_church_truce = 1;
      government.factionReaction(Q, 'lewica', {dissent: V.truce_lewica}, {id: cause + ':lewica', kind: 'church', reverse: null});
      text = L('PPS announces that religion is a matter of each person’s conscience and that the party fights clericalism, not the faith. ',
        'PPS ogłasza, że religia jest sprawą sumienia każdego człowieka, a partia walczy z klerykalizmem, nie z wiarą. ') +
        L('The relations with the Church and the Christian Democrats do not change, and the Left of PPS protests (+' + V.truce_lewica + ').',
          'Stosunki z Kościołem i chadecją się nie zmieniają, a niezadowolenie Lewicy PPS wzrasta (+' + V.truce_lewica + ').') + ' ' +
        L('While the truce lasts, the pulpit does not call to vote against us and the bishops issue no pastoral letter against PPS. ',
          'Dopóki trwa rozejm, księża nie wzywają z ambon do głosowania przeciw nam, a biskupi nie wydają przeciw PPS listów pasterskich. ') + churchBreakers(V, false);
    } else {
      // Z — 1.89 (decision 14A): the present line is confirmed without any effect.
      text = L('PPS stays with its present line: the separation of the Church and the state and the secular school remain its calls.',
        'PPS zostaje przy obecnej linii: rozdział Kościoła od państwa i świecka szkoła pozostają jej hasłami.');
    }
    S.history.reasons.push({t: t, kind: 'church_line', choice: option});
    Q.pl_cl_result = text;
    return text;
  }

  // The urgent card „List pasterski”: it costs no decision of the month; unanswered, it is read without our answer.
  function letterAvailable(Q) {
    if (!ready(Q) || Q.S.chapter.status === 'ended') return false;
    const C = churchState(Q.S), letter = C.letter;
    return !!letter && letter.status === 'open' && Q.time >= letter.from && Q.time <= letter.until;
  }
  function letterStatus(Q, option) {
    if (!letterAvailable(Q)) return no(L('There is no pastoral letter to answer.', 'Nie ma listu pasterskiego, na który trzeba odpowiedzieć.'));
    if (option === 'answer' && Q.S.party_orgs.cash + 1e-9 < CHURCH_EFFECTS.answer_cost) return no(L('The party lacks the money for it.', 'Partii brakuje na to środków.'));
    return OK;
  }
  function letterView(Q) {
    Q.pl_letter_answer_why = letterStatus(Q, 'answer').reason;
  }
  function letterApply(Q, option, t) {
    const S = Q.S, C = churchState(S), letter = C.letter, cause = 'pastoral_letter:' + letter.opened_at;
    letter.status = 'read';
    letter.answer = option;
    letter.answered_at = t;
    const half = option !== 'silent';
    if (electorate.hasCells(S)) {
      for (const cell of S.society.cells.filter(catholicVoters)) {
        electorate.lossForPps(cell, half ? CHURCH_EFFECTS.letter_half : CHURCH_EFFECTS.letter_loss, S.society.parties);
      }
    }
    const lines = [];
    if (option === 'answer') {
      S.party_orgs.cash = Math.max(0, round(S.party_orgs.cash - CHURCH_EFFECTS.answer_cost, 6));
      const filter = electorate.filterOfList(['workers', 'new_middle']);
      if (filter && electorate.hasCells(S)) electorate.changeCells(S, filter, {trust_pps: CHURCH_EFFECTS.answer_trust});
      government.factionReaction(Q, 'lewica', {dissent: CHURCH_EFFECTS.answer_lewica}, {id: cause + ':answer', kind: 'church', reverse: null});
      government.changeRelation(Q, 'church', CHURCH_EFFECTS.answer_church, cause);
      lines.push(L('Our press and rallies answer that PPS fights the clericalisation of the state, not the faith. Workers and the intelligentsia trust us more (+' +
        CHURCH_EFFECTS.answer_trust + '), the Left of PPS is pleased, and the Catholic countryside turns away from us less.',
        'Nasza prasa i wiece odpowiadają, że PPS walczy z klerykalizacją państwa, a nie z wiarą. Robotnicy i inteligencja bardziej nam ufają (+' +
        CHURCH_EFFECTS.answer_trust + '), Lewica PPS jest zadowolona, a katolicka wieś odwraca się od nas mniej.') + churchSentence(CHURCH_EFFECTS.answer_church));
    } else if (option === 'assure') {
      government.changeRelation(Q, 'church', CHURCH_EFFECTS.assure_church, cause);
      government.factionReaction(Q, 'lewica', {dissent: CHURCH_EFFECTS.assure_lewica}, {id: cause + ':assure', kind: 'church', reverse: null});
      lines.push(L('Our deputies assure the bishops that PPS does not fight the faith. The Catholic countryside turns away from us less, but the Left of PPS protests (+' +
        CHURCH_EFFECTS.assure_lewica + ').', 'Nasi posłowie zapewniają biskupów, że PPS nie walczy z wiarą. Katolicka wieś odwraca się od nas mniej, ale Lewica PPS protestuje (+' +
        CHURCH_EFFECTS.assure_lewica + ').') + churchSentence(CHURCH_EFFECTS.assure_church));
    } else {
      lines.push(L('PPS does not answer. The Polish peasants and petty bourgeoisie turn away from us.', 'PPS nie odpowiada. Polscy chłopi i drobnomieszczaństwo odwracają się od nas.'));
    }
    electorate.writeClassMirrors(Q);
    S.history.actions.push({t: t, action_id: 'event.pastoral_letter.' + option, cost_t: 0});
    return lines.join(' ');
  }
  function letterChoose(Q, option) {
    if (['answer', 'assure', 'silent'].indexOf(option) < 0) throw new Error('letterChoose: unknown answer ' + option);
    const status = letterStatus(Q, option);
    if (!status.available) throw new Error('letterChoose: ' + option + ': ' + status.reason);
    party.syncMirrors(Q);
    const text = letterApply(Q, option, Q.time);
    party.writeMirrors(Q);
    return text;
  }
  // The end of March without an answer: the concordat is ratified, and PPS said nothing.
  function settleConcordat(Q, t) {
    const P = Q.S.politics;
    if (t >= CONCORDAT_WINDOW[1] && !P.concordat) {
      P.concordat = {t: t, choice: 'silent', mode: concordatMode(Q.S), status: 'ratified', settled_at: CONCORDAT_WINDOW[1]};
    }
  }

  // The recorded speech waits for its answer in the event queue (card B2); one per ID.
  // Z — 2.41 (A4): Piłsudski died in May 1935, so he gives no more speeches, and one that still waits for an answer is closed as silence.
  const pilsudskiDead = S => !!(S.actors && S.actors.pilsudski && S.actors.pilsudski.died_at);
  function scheduleSpeech(Q, id, t, given) {
    const P = Q.S.politics;
    if (pilsudskiDead(Q.S) || P.speeches.some(s => s.id === id)) return null;
    const profile = given || SPEECHES.filter(s => s.id === id)[0];
    const speech = {id: id, t: t, topic: profile.topic, institution: profile.institution, dispute: profile.dispute, response: null,
      answered_at: null, profile_id: SCENARIO_INPUTS.profile_id};
    P.speeches.push(speech);
    return speech;
  }

  function applyImpulse(Q, id, value, kind) {
    const C = Q.S.coup;
    if (C.impulses.some(i => i.id === id)) return false;
    C.impulses.push({id: id, t: Q.time, value: value, kind: kind});
    C.pressure = clip(C.pressure + value, 0, 100);
    Q.S.history.reasons.push({t: Q.time, kind: 'coup_impulse', id: id, value: value, pressure: C.pressure});
    return true;
  }

  // A protective agreement with Piłsudski that is being executed (16.7, 16.8.1; the card of stage 7b).
  function protectiveAgreement(S) {
    const pils = S.actors.pilsudski || {};
    const a = pils.agreement_id ? S.agreements[pils.agreement_id] : null;
    return !!(a && a.status === 'active' && a.execution_started_at !== null && a.execution_started_at !== undefined && !a.open_breach);
  }

  const STABILISING_OR_BROAD = Object.freeze(['broad_centre', 'national_unity', 'skrzynski_broad']);

  function stabilisingOrBroad(cabinet) {
    return !!cabinet && (cabinet.pm === 'grabski' || cabinet.pm === 'skrzynski' || STABILISING_OR_BROAD.indexOf(cabinet.configuration_id) >= 0);
  }

  // The impulses at the approval of an event, once per ID of their effect (15.3): the public episode of military
  // pressure (decision 1A of stage 7; from XI 1925 since stage 8, 8f) and the return of Chjeno-Piast (17.16.11).
  function scanImpulses(Q) {
    const S = Q.S, P = S.politics;
    const open = openMilitaryCase(S);
    if (open && rules.chapterNumber(S) === 1 && Q.time >= SCENARIO_INPUTS.military_escalation && S.cabinet_crisis && !protectiveAgreement(S) &&
      !P.episodes.some(e => e.id === 'public_military_pressure')) {
      P.episodes.push({id: 'public_military_pressure', t: Q.time, crisis_id: S.cabinet_crisis.id, case_id: open.id,
        demand: 'a public demand of Piłsudski on the army, with the support of intervening officers', profile_id: SCENARIO_INPUTS.profile_id});
      applyImpulse(Q, 'public_military_pressure', IMPULSES.personal_conflict, 'personal_conflict');
    }
    const cabinet = S.cabinet;
    if (cabinet && cabinet.configuration_id === 'chjeno_piast' && P.cabinets_seen.indexOf(cabinet.id) < 0) {
      P.cabinets_seen.push(cabinet.id);
      const history = S.history.cabinets;
      const previous = history.filter(c => c.id === cabinet.previous_cabinet_id)[0] || history[history.length - 1] || null;
      const earlier = history.some(c => c.configuration_id === 'chjeno_piast');
      const caseOpen = militaryCases(S).some(c => c.opened_at <= cabinet.formed_at && (c.status === 'open' || c.closed_at > cabinet.formed_at));
      if (earlier && stabilisingOrBroad(previous) && caseOpen) applyImpulse(Q, 'chjeno1926', IMPULSES.chjeno_return, 'chjeno_return');
    }
  }

  // The dispute of 1922 records its speech in the month of the dispute (decision 1A; the card B1 comes with 7c). Z — 1.69 (decision 4A
  // of 9 XII 2026): in a game opened in July 1922, where the opening settled the dispute by the cabinet of Nowak, the speech comes in
  // September 1922 and can be answered until November, not in the opening month (P: the date is a simplification of the game); a game
  // saved in January 1922 still hears it in the month of its dispute.
  const SPEECH_1922_FROM = T(1922, 9);
  function speech1922From(S) {
    const dispute = S.politics.cases && S.politics.cases.dispute_1922;
    return dispute && dispute.closed_by === 'nowak_compromise' ? Math.max(SCENARIO_INPUTS.dispute_1922, SPEECH_1922_FROM) : SCENARIO_INPUTS.dispute_1922;
  }
  function scanSpeeches(Q) {
    const S = Q.S;
    if (inputOn(S, 'dispute_1922') && Q.time >= speech1922From(S) && Q.time < T(1922, 11) &&
      !S.politics.speeches.some(s => s.id === 'speech_1922_dispute')) {
      scheduleSpeech(Q, 'speech_1922_dispute', Q.time);
    }
    // Z — 0.56: an open cabinet crisis after 1922 brings another speech, at most once in six months.
    const crisis = S.cabinet_crisis;
    const last = S.politics.speeches.reduce((n, s) => Math.max(n, s.t), -Infinity);
    if (crisis && Q.time >= T(1923, 1) && Q.time - last >= SPEECH_INTERVAL &&
      !S.politics.speeches.some(s => s.id === 'speech_crisis_' + crisis.id)) {
      scheduleSpeech(Q, 'speech_crisis_' + crisis.id, Q.time, CRISIS_SPEECH);
    }
  }

  // Z — 1.63 (decision 3B of 5 XII 2026): a game opened in July 1922 begins with the dispute of the summer settled by the cabinet of
  // Nowak, and Piłsudski's speech of that dispute is given in the opening month, so the card B2 can be answered from the first month
  // for its three months, as in the game that opened in January. Called once by the root scene. Z — 1.69 (decision 4A of 9 XII 2026):
  // the speech waits until September 1922 (SPEECH_1922_FROM), so the opening month settles only the dispute.
  function openingDispute(Q) {
    if (!ready(Q)) return null;
    scanDispute(Q);
    scanSpeeches(Q);
    return Q.S.politics.speeches.filter(s => s.id === 'speech_1922_dispute')[0] || null;
  }

  // Z — 1.50 (decision Q6A of 29 XI 2026): on the path of Sanacja Piłsudski speaks against the Sejm after a precedent (the reappointment of a
  // dismissed cabinet, a decree), at most once in six months; the card of criticism answers him as in chapter I.
  function sanacjaSpeech(Q, id) {
    const S = Q.S, last = S.politics.speeches.reduce((n, s) => Math.max(n, s.t), -Infinity);
    if (Q.time - last < SPEECH_INTERVAL) return null;
    return scheduleSpeech(Q, 'speech_sanacja_' + id, Q.time, CRISIS_SPEECH);
  }

  // Z — 0.56: a speech without an answer for three months is silence; the journal records it with no weight (15.2).
  function scanSilence(Q) {
    const S = Q.S;
    for (const speech of S.politics.speeches) {
      if (speech.response !== null || (Q.time - speech.t < SPEECH_WINDOW && !pilsudskiDead(S))) continue;
      speech.response = 'silence';
      speech.silent_at = Q.time;
      addLogEntry(S, 'stance_silence', speech.id, Q.time);
    }
  }

  // Called on every visit of post_event, after an event package and before the next ordinary action (4.2):
  // the dispute of 1922, the speeches, the commemoration and the impulses due now, once each.
  function afterEvents(Q) {
    if (!ready(Q) || Q.S.chapter.status === 'ended') return null;
    scanDispute(Q);
    scanSilence(Q);
    scanSpeeches(Q);
    scanCult(Q);
    scanImpulses(Q);
    return Q.S.coup;
  }

  // ---- 1922 and the presidency (17.6–17.7, 17.13, 17.16.3; card catalogue 9.1, 9.4–9.6) -------------------------

  // B1 (opening.cabinet_1922): the dispute of the Naczelnik with Ponikowski in VI 1922 (decision 1A) is one case of
  // conflict. P (17.16.3): no card of this chapter offers a compromise keeping the cabinet, so the opening cabinet of
  // Ponikowski, if it still governs, resigns; the fall opens the one mandatory formation of 8.8 through the card B1.
  // With another or a kept cabinet the sequence is not replayed.
  const OPENING_CABINET = 'ponikowski_1';

  // 17.16.3 (P, stage 8): the competing compromise of Piast and the right (Chjeno-Piast) is evaluated once for the new
  // situation; it waits only while no cabinet is in office or another motion is open. The record is an episode.
  function scanCompeting(Q) {
    const S = Q.S, P = S.politics;
    if (!inputOn(S, 'chjeno_piast_1923') || Q.time < SCENARIO_INPUTS.chjeno_piast_1923 || Q.time > SCENARIO_INPUTS.chjeno_piast_1923_end) return null;
    const done = P.episodes.filter(e => e.id === 'competing_1923')[0];
    if (done && done.status !== 'no_active_cabinet' && done.status !== 'motion_open') return null;
    const record = Object.assign({id: 'competing_1923', kind: 'competing_offer', profile_id: SCENARIO_INPUTS.profile_id},
      government.competingOffer(Q, 'chjeno_piast', 'witos'));
    if (done) P.episodes[P.episodes.indexOf(done)] = record;
    else P.episodes.push(record);
    return record;
  }

  // 17.16.8 (P, stage 8): once, from XII 1923, ten test MPs of Piast leave a cabinet with the right; a carried-out land
  // guarantee (a land programme in operation after the split) brings their declaration back.
  function scanPiastSplit(Q) {
    const S = Q.S, P = S.politics;
    if (!inputOn(S, 'piast_split_1923') || Q.time < SCENARIO_INPUTS.piast_split_1923) return null;
    const done = P.episodes.filter(e => e.id === 'piast_split_1923')[0];
    if (done) {
      if (done.status === 'split' && done.restored_at === null && Object.keys(S.projects).some(id => S.projects[id].type === 'land_program' &&
        ['operating', 'completed'].indexOf(S.projects[id].status) >= 0 && (S.projects[id].launched_at || 0) >= done.t)) {
        done.restored_at = Q.time;
      }
      return done;
    }
    const record = Object.assign({id: 'piast_split_1923', kind: 'support_withdrawn', profile_id: SCENARIO_INPUTS.profile_id},
      government.piastSplit(Q, PIAST_SPLIT_SEATS));
    P.episodes.push(record);
    return record;
  }

  function scanDispute(Q) {
    const S = Q.S, P = S.politics;
    if (!inputOn(S, 'dispute_1922') || Q.time < SCENARIO_INPUTS.dispute_1922 || Q.time >= T(1922, 11) || P.cases.dispute_1922) return null;
    // Z — 1.63 (decision 3B of 5 XII 2026): a game opened in July 1922 begins after the crisis; the case records the dispute with the
    // Sejm, closed by the compromise cabinet of Nowak, and Piłsudski's speech of scanSpeeches still comes in the opening month.
    const cabinet = S.cabinet, july = !!(cabinet && cabinet.opening && cabinet.pm === 'nowak');
    const c = openCase(Q, {id: 'dispute_1922', kind: 'naczelnik_dispute', subject: july ? 'the dispute of the Naczelnik with the Sejm over the appointment of the cabinet' :
      'the dispute of the Naczelnik with the cabinet of Ponikowski'});
    c.profile_id = SCENARIO_INPUTS.profile_id;
    if (cabinet && cabinet.id === OPENING_CABINET && cabinet.status === 'active' && !S.cabinet_crisis) {
      government.cabinetFalls(Q, 'naczelnik_dispute');
      P.episodes.push({id: 'cabinet_1922', kind: 'cabinet_1922', t: Q.time, case_id: c.id, crisis_id: S.cabinet_crisis.id, response: null,
        profile_id: SCENARIO_INPUTS.profile_id});
      P.due.polish_event_cabinet_1922 = 'cabinet_1922';
    }
    closeCase(Q, c.id, cabinet && cabinet.id === OPENING_CABINET ? 'ponikowski_resigned' : july ? 'nowak_compromise' : 'no_opening_cabinet');
    return c;
  }

  // Stage 8, decision A1 (17.16.8): the currency crisis of autumn 1925 ends the stabilisation cabinet of Grabski. From
  // XI 1925, the first settlement in which his cabinet governs during a credit or currency crisis records his resignation,
  // once per chapter; the mandatory formation of 8.8 follows. With another cabinet, an open crisis or without the economic
  // crisis nothing happens: the input does not replay history. The refusals of 17.16.8 can still end his cabinet earlier.
  function scanGrabskiResignation(Q) {
    const S = Q.S, P = S.politics, cabinet = S.cabinet;
    if (!inputOn(S, 'grabski_resignation_1925') || Q.time < SCENARIO_INPUTS.grabski_resignation_1925) return null;
    if (P.episodes.some(e => e.id === 'grabski_resignation_1925')) return null;
    if (!cabinet || cabinet.pm !== 'grabski' || cabinet.status !== 'active' || S.cabinet_crisis) return null;
    const currency = economy.currencyCrisis(S.economy), credit = economy.creditCrisis(S.economy, Q.time);
    if (!currency && !credit) return null;
    const episode = {id: 'grabski_resignation_1925', kind: 'cabinet_resignation', t: Q.time, cabinet_id: cabinet.id,
      cause: currency ? 'currency_crisis' : 'credit_crisis', profile_id: SCENARIO_INPUTS.profile_id};
    P.episodes.push(episode);
    S.history.reasons.push({t: Q.time, kind: 'scenario_resignation', episode_id: episode.id, cabinet_id: cabinet.id, cause: episode.cause});
    government.cabinetFalls(Q, 'resignation');
    government.writeGovernmentMirrors(Q);
    return episode;
  }

  // Z — 1.40 (decision Z2A of 28 XI 2026): at the beginning of 1926 the cabinet falls and the right returns (Witos has his window from
  // I 1926), unless PPS keeps the cabinet alive — in it or tolerating it from outside. A cabinet of Chjeno-Piast is left as it is.
  // Historically the cabinet of Skrzyński fell on 5 V 1926 and Witos formed his third cabinet on 10 V 1926 (a game device: earlier).
  function scanCabinetFall1926(Q) {
    const S = Q.S, P = S.politics, cabinet = S.cabinet;
    if (!inputOn(S, 'cabinet_fall_1926') || Q.time < SCENARIO_INPUTS.cabinet_fall_1926) return null;
    if (P.episodes.some(e => e.id === 'cabinet_fall_1926')) return null;
    if (!cabinet || cabinet.status !== 'active' || S.cabinet_crisis) return null;
    const episode = {id: 'cabinet_fall_1926', kind: 'cabinet_resignation', t: Q.time, cabinet_id: cabinet.id, profile_id: SCENARIO_INPUTS.profile_id};
    P.episodes.push(episode);
    const stance = government.ppsStance(S);
    if (cabinet.configuration_id === 'chjeno_piast' || stance === 'member' || stance === 'supporter') {
      episode.kind = 'cabinet_kept';
      episode.reason = cabinet.configuration_id === 'chjeno_piast' ? 'right_in_power' : 'pps_' + stance;
      return episode;
    }
    S.history.reasons.push({t: Q.time, kind: 'scenario_resignation', episode_id: episode.id, cabinet_id: cabinet.id, cause: 'without_pps'});
    government.cabinetFalls(Q, 'resignation');
    government.writeGovernmentMirrors(Q);
    return episode;
  }

  // The line of the formation card that names the cause of a crisis opened by a dated input (stage 8, A1).
  function crisisNote(Q) {
    const S = Q.S, crisis = S && S.cabinet_crisis;
    if (!crisis || !S.politics) return '';
    // Z — 2.42: the broad coalition of Skrzyński broken by the right (PolishGovernment.settleBroadCoalition).
    if (government.broadBroken(S)) return L('The National Democrats, the Christian Democrats and PSL “Piast” have broken the coalition with PPS. The cabinet of Aleksander Skrzyński has resigned.',
      'Endecja, chadecja i PSL „Piast” zerwały koalicję z PPS. Rząd Aleksandra Skrzyńskiego podał się do dymisji.');
    const fall1926 = S.politics.episodes.filter(e => e.id === 'cabinet_fall_1926' && e.kind === 'cabinet_resignation' && e.cabinet_id === crisis.fallen_cabinet_id)[0];
    if (fall1926) return L('Without the support of PPS the cabinet has lost its majority and resigned; the right and PSL “Piast” are ready to govern again.',
      'Bez poparcia PPS gabinet stracił większość i podał się do dymisji; prawica i PSL „Piast” są gotowe znów rządzić.');
    const episode = S.politics.episodes.filter(e => e.id === 'grabski_resignation_1925' && e.cabinet_id === crisis.fallen_cabinet_id)[0];
    return episode ? L('Władysław Grabski has resigned: the ' + (episode.cause === 'currency_crisis' ? 'currency' : 'credit') +
      ' crisis of autumn 1925 has broken his stabilisation.', 'Władysław Grabski podał się do dymisji: jesienny kryzys ' +
      (episode.cause === 'currency_crisis' ? 'walutowy' : 'kredytowy') + ' 1925 roku przekreślił jego stabilizację.') : '';
  }

  // Z — 0.72 (decision 1A of 8 X 2026): B1 has one answer. The choice of the cabinet — the Naczelnik's candidate Śliwiński,
  // another variant or opposition — is made once, in the formation card, which starts from its usual default offer.
  const CABINET_1922 = Object.freeze({
    formation: {candidate: null, name: 'the formation', preset: {}},
  });

  function cabinet1922Episode(S) {
    return S.politics.episodes.filter(e => e.id === 'cabinet_1922')[0] || null;
  }

  function cabinet1922Due(Q) {
    if (!ready(Q) || Q.S.chapter.status === 'ended') return false;
    const e = cabinet1922Episode(Q.S);
    return !!e && e.response === null && !!Q.S.cabinet_crisis && Q.S.cabinet_crisis.id === e.crisis_id;
  }

  // The conditions of the candidates (Śliwiński only under the Naczelnik and in VI–VII 1922, 8.7) are checked by the formation.
  function cabinet1922Status(Q, choice) {
    if (!CABINET_1922[choice]) return no(L('Unknown answer.', 'Nieznana odpowiedź.'));
    if (!cabinet1922Due(Q)) return no('');
    return OK;
  }

  function cabinet1922Choose(Q, choice) {
    const status = cabinet1922Status(Q, choice);
    if (!status.available) throw new Error('cabinet1922Choose: ' + choice + ': ' + status.reason);
    const S = Q.S, e = cabinet1922Episode(S);
    e.response = choice;
    e.answered_at = Q.time;
    if (S.events.active && S.events.active.definition_id === 'opening.cabinet_1922') S.events.active.payload = {response: choice};
    government.beginCrisisFormation(Q, CABINET_1922[choice].preset);
    return e;
  }

  function cabinet1922View(Q) {
    for (const choice of Object.keys(CABINET_1922)) Q['pl_b1_' + choice + '_why'] = cabinet1922Status(Q, choice).reason;
  }

  // B3 (presidency.security_crisis): the recognised threat settles inside the presidential sequence, without a menu.
  // Decision 2B of stage 7: the historical branch — the election of Gabriel Narutowicz ends in his assassination; the
  // protection of the President is not modelled in chapter 1. The death is one institutional case of unconstitutional
  // violence (15.2: −2 democracy once, the emergency of 8.8), labelled far right without a party it names; one
  // serious episode of violence. The vacancy is filled by the Marshal (C9) before the answer of PPS (B4).
  function securityCrisis(Q, spec) {
    const S = Q.S, P = S.politics;
    const id = 'security_crisis:' + spec.holder_id;
    const known = P.episodes.filter(e => e.id === id)[0];
    if (known) return known;
    const caseId = 'assassination:' + spec.holder_id;
    const c = openCase(Q, {id: caseId, kind: 'unconstitutional_violence', institutional: true, subject: 'the assassination of President ' + spec.holder_name,
      suspected: null});
    c.label = 'far_right';
    violenceEpisode(Q, caseId, true, 'assassination');
    const episode = {id: id, kind: 'security_crisis', t: Q.time, date: spec.date, holder_id: spec.holder_id, holder_name: spec.holder_name, outcome: 'death',
      protection: 'not_modelled_in_chapter_1', perpetrator: spec.perpetrator || null, case_id: caseId, profile_id: SCENARIO_INPUTS.profile_id};
    P.episodes.push(episode);
    S.events.serial += 1;
    S.events.resolved[id] = {id: 'ev-' + S.events.serial, definition_id: 'presidency.security_crisis', resolved_at: Q.time};
    P.due.polish_event_assassination_response = id;
    return episode;
  }

  // The lawful successor has taken the oath: the institutions work again and the case stops being an emergency (P).
  function successionCompleted(Q, holderId) {
    return closeCase(Q, 'assassination:' + holderId, 'lawful_succession');
  }

  function deathOf(S, key) {
    return S.politics.episodes.filter(e => e.id === key && e.kind === 'security_crisis' && e.outcome === 'death')[0] || null;
  }

  // P (5.3, 17.6–17.7): a public promise of mobilisation or of a public answer is a campaign of PPS on the defence of
  // democracy in the last twelve months; staying passive afterwards breaks it.
  // Z — 1.72 (the user's decision of 10 XII 2026): the issue campaign „W obronie Republiki” ('issue:republic') counts as well.
  const PROMISE_TOPICS = Object.freeze(['democracy', 'issue:republic']);
  function promiseCampaign(S, t) {
    const found = (S.party_orgs.press.campaigns || []).filter(c => PROMISE_TOPICS.indexOf(c.topic) >= 0 && c.t <= t && t - c.t < 12);
    return found.length ? found[found.length - 1] : null;
  }
  function publicPromise(S, t) {
    return !!promiseCampaign(S, t);
  }

  // 17.4: the unrest outside the control of the organisations, computed and never added to membership:
  // uncontrolledPressure = nationalWorkerGrievance × workerRadicalization / 100 × (1 − participation / 100).
  function uncontrolledPressure(S, participation) {
    const workers = cell => cell.class_id === 'workers';
    const cells = S.society.cells.filter(workers), mass = cells.reduce((n, c) => n + c.mass, 0);
    const radical = mass > 0 ? cells.reduce((n, c) => n + c.mass * (c.radicalization || 0), 0) / mass : 0;
    return grievanceOf(S, workers) * radical / 100 * (1 - clip(participation || 0, 0, 100) / 100);
  }

  const average = list => (list.length ? list.reduce((n, v) => n + v, 0) / list.length : 0);

  // The discipline of the organisations that call a gathering (10.3) toward the lawful line.
  function unionCompliance(S) {
    return average(Object.keys(S.unions).sort().map(id => party.compliance(S.unions[id].alignment.legal_institutions, party.cohesion(S), S.unions[id].dissent)));
  }
  // Z — 0.89 (decision 2A of 24 X 2026): the fixed discipline of the Milicja (0.80) or of AS (0.95) in the clash test.
  function militiaCompliance(S) {
    return party.militiaDiscipline(S);
  }

  // The Milicja can protect a matter when it is not banned and has members. Z — 1.92 (the user's decision 4A of 13 XII 2026): it protects
  // any number of matters at once (before: one, and three as Akcja Socjalistyczna, 13.4).
  function militiaFree(S) {
    const m = S.militia;
    return !(m.banned || !(m.strength > 0));
  }

  // The clash test of 17.5 for one phase of a gathering: clashRisk = clip(0.10 + 0.004·uncontrolled + 0.25·repressive
  // + 0.20·authorised − 0.20·compliance, 0, 0.90), one recorded roll. A clash is one serious episode of violence
  // (+10), the exposure of the covered cells less the protection of the Milicja, and a case of responsibility (a case
  // of PPS violence only when PPS authorised it); the Milicja on the spot loses 2% of its people, rounded once.
  // Z — 1.67: the sentence on the ban of the Milicja, only when this clash brought it about (a repressive cabinet).
  function militiaBanText(S, bannedBefore) {
    return (!bannedBefore && S.militia && S.militia.banned) ? L(' The cabinet bans the Milicja.', ' Rząd zakazuje działalności Milicji.') : '';
  }

  function gatheringClash(Q, spec) {
    const S = Q.S, P = S.politics;
    // Z — 0.99: while the police guard lawful rallies (the order of the card „Policja”), a clash is less likely (−0.10).
    const guarded = S.security && S.security.protect_until !== undefined && S.security.protect_until !== null && S.security.protect_until > Q.time ? 0.10 : 0;
    const risk = clip(0.10 + 0.004 * (spec.uncontrolled || 0) + 0.25 * (spec.repressive ? 1 : 0) + 0.20 * (spec.authorised ? 1 : 0) -
      0.20 * (spec.compliance || 0) - guarded, 0, 0.90);
    const u = rules.roll(S, spec.id + ':clash');
    const out = {id: spec.id, risk: round(risk, 6), u: u, clash: u < risk, militia_lost: 0};
    if (!out.clash) return out;
    violenceEpisode(Q, spec.id, true, spec.cause || 'gathering_clash');
    P.exposures = P.exposures || [];
    P.exposures.push({id: spec.id + ':exposure', audience: spec.audience || 'workers', value: 1, cut: spec.exposure_cut || 0, recorded_at: Q.time,
      applied_at: null});
    if (spec.militia_people) {
      const lost = Math.round(0.02 * spec.militia_people);
      S.militia.strength = Math.max(0, S.militia.strength - lost);
      out.militia_lost = lost;
    }
    if (spec.authorised) out.case_id = organisationViolence(Q, {id: spec.id + ':pps', subject: spec.subject, source_id: spec.id}).id;
    else out.case_id = openCase(Q, {id: spec.id + ':case', kind: 'gathering_clash', subject: spec.subject, suspected: null, source_id: spec.id}).id;
    return out;
  }

  // B4 (presidency.assassination_response; 17.6): one decision of PPS, 0 T, only after a confirmed death and the
  // vacancy filled; three answers.
  const RESPONSES = Object.freeze(['defend', 'restraint', 'retaliation']);

  function responseDue(Q) {
    if (!ready(Q) || Q.S.chapter.status === 'ended') return false;
    const S = Q.S, key = S.politics.due.polish_event_assassination_response;
    const death = key ? deathOf(S, key) : null;
    if (!death) return false;
    const head = Q.polish_presidency && Q.polish_presidency.current;
    const vacancyFilled = !!head && head.holder_id !== death.holder_id;
    return vacancyFilled && !S.politics.episodes.some(e => e.kind === 'assassination_response' && e.crisis_id === key);
  }

  function pressWorks(S) {
    return party.pressEffective(S).reach > 0;
  }
  function unionLineAgreed(S) {
    return Object.keys(S.unions).some(id => S.unions[id].alignment.legal_institutions >= 50);
  }

  function responseStatus(Q, choice, protect) {
    const S = Q.S;
    if (RESPONSES.indexOf(choice) < 0) return no(L('Unknown answer.', 'Nieznana odpowiedź.'));
    if (!responseDue(Q)) return no('');
    if (choice === 'defend') {
      if (!unionLineAgreed(S) && !pressWorks(S)) return no(L('Needs unions or a press that can call people out.', 'Wymaga związków albo prasy, które mogą wezwać ludzi.'));
      const cost = 1 + (protect ? 0.5 : 0);
      if (S.party_orgs.cash + 1e-9 < cost) return no(L('Needs ' + rules.units(cost) + '.', 'Wymaga ' + rules.units(cost, 'resources', 'gen') + '.'));
      if (protect && !militiaFree(S)) return no(L('The Milicja is banned or has no members.', 'Milicja jest objęta zakazem albo nie ma członków.'));
      return OK;
    }
    if (choice === 'retaliation') {
      if (!militiaFree(S)) return no(L('The Milicja is banned or has no members.', 'Milicja jest objęta zakazem albo nie ma członków.'));
      if (S.party_orgs.cash + 1e-9 < 0.5) return no(L('Needs 0.5 resources.', 'Wymaga pół jednostki środków.'));
    }
    return OK;
  }

  function responseChoose(Q, choice, options) {
    const protect = !!(options && options.protect);
    const status = responseStatus(Q, choice, protect);
    if (!status.available) throw new Error('responseChoose: ' + choice + ': ' + status.reason);
    const S = Q.S, P = S.politics, t = Q.time, key = P.due.polish_event_assassination_response;
    party.syncMirrors(Q);
    const record = {id: 'assassination_response:' + key, kind: 'assassination_response', crisis_id: key, t: t, choice: choice, organisations: [],
      cost_R: 0, clash: null, democracy_effect: 0, pps_authorizes_confrontation: choice === 'retaliation'};
    const lines = [];
    const threat = activeInstitutionalEmergency(S);
    const repressive = unions.cabinetProfile(S) === 'repress';
    if (choice === 'defend') {
      record.cost_R = 1 + (protect ? 0.5 : 0);
      if (protect) rules.seedProfile(Q, 'militarism', 1, 'guard_gathering');
      S.party_orgs.cash = Math.max(0, round(S.party_orgs.cash - record.cost_R, 6));
      const kind = pressWorks(S) ? 'press' : 'unions';
      record.organisations = [kind === 'press' ? 'press' : 'unions'].concat(protect ? ['militia'] : []);
      // Z — 0.79 (the user's note of 14 X 2026): the result says plainly what PPS did, what happened and what it cost.
      lines.push(L('We call a mass defence of the Republic (' + rules.units(record.cost_R) + (protect ? ', the Milicja protects the gathering' : '') + ').',
        'Wzywamy do masowej obrony Rzeczypospolitej (' + rules.units(record.cost_R) + (protect ? '; Milicja chroni zgromadzenie' : '') + ').'));
      // P (5.3): the covered cells are the workers our press or unions mobilise.
      lines.push(party.campaignEffect(Q, kind, 'democracy', 'workers').text);
      const participation = average(Object.keys(S.unions).sort().map(id => unions.participation(S, id)));
      const force = protect ? party.militiaForce(S).force : 0;
      if (threat) {
        record.clash = gatheringClash(Q, {id: 'b4:' + key, uncontrolled: uncontrolledPressure(S, participation), repressive: repressive,
          authorised: false, compliance: unionCompliance(S), exposure_cut: protect ? Math.min(0.40, 0.10 * force) : 0,
          militia_people: protect ? S.militia.strength : 0, subject: 'a clash at the gathering in defence of the republic'});
      }
      if (!record.clash || !record.clash.clash) {
        democracyEffect(Q, 'presidency.assassination_response:' + key, 2, 'B4');
        record.democracy_effect = 2;
        lines.push(L('The gathering passes peacefully and strengthens democracy (+2).', 'Zgromadzenie przebiega spokojnie i wzmacnia demokrację (+2).'));
      } else {
        // Z — 1.67 (decision 5 of 5 XII 2026): what the clash does, in plain words — the case of a clash at a gathering has no suspect.
        lines.push(L('The gathering ends in a clash. Street violence rises, the prosecutor opens an investigation into the clash, and democracy gains nothing.',
          'Na zgromadzeniu dochodzi do starcia. Przemoc uliczna rośnie, prokuratura wszczyna śledztwo w sprawie starcia, a demokracja nic nie zyskuje.'));
      }
    } else if (choice === 'restraint') {
      // Z — 1.70 (decision 7A of 10 XII 2026): what PPS does, in plain words, and the disappointment of the Left only after a campaign.
      lines.push(L('PPS condemns the assassination and calls for calm, but does not bring people into the streets. The National Assembly will elect the successor of the President.',
        'PPS potępia zabójstwo i wzywa do spokoju, ale nie wyprowadza ludzi na ulice. Następcę prezydenta wybierze Zgromadzenie Narodowe.'));
      if (publicPromise(S, t)) {
        government.factionReaction(Q, 'lewica', {dissent: 3}, {id: 'b4_restraint:' + key, kind: 'broken_promise', reverse: null});
        lines.push(L('The Left of the party had counted on a great demonstration, so its discontent rises (+3).', 'Lewica partii liczyła na wielką manifestację, więc jej niezadowolenie wzrasta (+3).'));
      }
    } else {
      record.cost_R = 0.5;
      S.party_orgs.cash = Math.max(0, round(S.party_orgs.cash - 0.5, 6));
      record.organisations = ['militia'];
      government.factionReaction(Q, 'centrum', {dissent: 8}, {id: 'b4_retaliation:' + key, kind: 'retaliation', reverse: null});
      // Z — 1.67 (decision 5 of 5 XII 2026): plain sentences on the retaliation and on what the clash does.
      lines.push(L('We allow our Milicja to answer by force (0.5 resources). Centrum PPS sees it as recklessness: its dissent rises (+8).',
        'Pozwalamy Milicji odpowiedzieć siłą (0,5 jednostki środków). Centrum PPS potępia to jako awanturnictwo: jego niezadowolenie wzrasta (+8).'));
      const bannedBefore = !!(S.militia && S.militia.banned);
      record.clash = gatheringClash(Q, {id: 'b4:' + key, uncontrolled: uncontrolledPressure(S, 0), repressive: repressive, authorised: true,
        compliance: militiaCompliance(S), militia_people: S.militia.strength, audience: 'workers',
        subject: 'a retaliatory confrontation of Milicja PPS after the assassination'});
      lines.push(record.clash.clash ? L('The Milicja clashes with right-wing squads. Street violence rises, and the prosecutor opens an investigation against the Milicja.',
        'Milicja starła się z bojówkami prawicy. Przemoc uliczna rośnie, a prokuratura wszczyna śledztwo przeciw Milicji.') + militiaBanText(S, bannedBefore) :
        L('No clash happened, so there are no victims and no case against PPS.',
          'Do starcia nie doszło, więc nie ma ofiar ani sprawy przeciw PPS.'));
    }
    P.episodes.push(record);
    // The decision is also kept in the record of the presidency (stage 2), as before.
    if (Q.polish_presidency && !Q.polish_presidency.pps_decisions.some(d => d.id === 'narutowicz_assassination_response')) {
      Q.polish_presidency.pps_decisions.push({id: 'narutowicz_assassination_response', date: '1922-12-16', decision: choice, numerical_effects: true});
    }
    if (S.events.active && S.events.active.definition_id === 'presidency.assassination_response') {
      S.events.active.payload = {choice: choice, organisations: record.organisations.slice()};
    }
    party.writeMirrors(Q);
    Q.pl_b4_result = lines.join(' ');
    return record;
  }

  // Z — 1.70 (decision 8A of 10 XII 2026): the card checks itself whether we campaigned in defence of democracy in the last 12 months
  // (publicPromise) and says what silence costs only then; without such a campaign the option says nothing more.
  function brokenWordNote(Q, what) {
    const campaign = promiseCampaign(Q.S, Q.time);
    if (!campaign) return '';
    // Z — 1.72: the note names the campaign we held last — in defence of democracy or „W obronie Republiki”.
    const republic = campaign.topic === 'issue:republic';
    return L(' We recently campaigned ' + (republic ? 'in defence of the Republic' : 'in defence of democracy') + ', so the Left of PPS takes ' + what[0] + ' for a broken word: its discontent rises (+3).',
      ' Niedawno prowadziliśmy kampanię ' + (republic ? '„W obronie Republiki”' : 'w obronie demokracji') + ', więc Lewica PPS uznaje ' + what[1] + ' za złamane słowo: jej niezadowolenie wzrasta (+3).');
  }

  function responseView(Q) {
    for (const choice of RESPONSES) Q['pl_b4_' + choice + '_why'] = responseStatus(Q, choice).reason;
    Q.pl_b4_protect_why = responseStatus(Q, 'defend', true).reason;
    Q.pl_b4_restraint_note = brokenWordNote(Q, ['our restraint', 'naszą powściągliwość']);
    Q.pl_b4_result = '';
  }

  // B5 (society.niewiadomski_cult; 17.7): one named public commemoration of the assassin, only in the historical
  // branch of the assassination of Narutowicz by Niewiadomski. Stage 8 (8f): from II 1923, after his execution on 31 I
  // 1923; the named commemoration is his funeral at Powązki on 6 II 1923, with a requiem mass and about 10,000 people
  // (HISTORICAL_SOURCES.md). The answers of PPS and the mass for democracy remain a game event. An ordinary service is
  // no trigger.
  // Z — 0.59 (the user's decision of 6 X 2026): PPS may also break up the services with its Milicja (`disrupt`), on the model of
  // the retaliation of B4 — a game alternative. H: in Kraków on the evening of 10 II 1923, after a service, a PPS march of several
  // thousand broke windows and clashed (PL-NIEWIADOMSKI-CULT-1923); whether the Milicja broke up a service itself is TBD —
  // historical research required.
  // Z — 2.45 (the user's decision in the critical review): the mass for the defence of democracy left the card; three answers stay.
  const CULT_ANSWERS = Object.freeze(['condemn', 'disrupt', 'stay_out']);
  const DISRUPT_COST = 0.5;
  const DISRUPT_PSCHD = -5;
  const DISRUPT_CATHOLIC_LOSS = 1;
  // Z — 1.79 (P): the relation with the Church after each answer; breaking up the services −10, with the Christian Democrats −5 in all as
  // before.
  const CULT_CHURCH = Object.freeze({condemn: 2, disrupt: -10});
  const CULT_PLACE = 'Warsaw, the Powązki cemetery: the funeral of Eligiusz Niewiadomski on 6 February 1923';
  const HOST_RELATION = 40; // P: the relation with PSChD at which a clergyman or host agrees, and PSChD joins a condemnation

  function scanCult(Q) {
    const S = Q.S, P = S.politics;
    if (!inputOn(S, 'niewiadomski_cult') || Q.time < SCENARIO_INPUTS.niewiadomski_cult) return null;
    if (P.episodes.some(e => e.kind === 'assassin_commemoration')) return null;
    const death = P.episodes.filter(e => e.kind === 'security_crisis' && e.outcome === 'death' && e.holder_id === 'gabriel_narutowicz' &&
      e.perpetrator === 'Eligiusz Niewiadomski')[0];
    if (!death) return null;
    const episode = {id: 'niewiadomski_commemoration', kind: 'assassin_commemoration', t: Q.time, crisis_id: death.id,
      place: CULT_PLACE, profile_id: SCENARIO_INPUTS.profile_id};
    P.episodes.push(episode);
    P.due.polish_event_niewiadomski_cult = episode.id;
    return episode;
  }

  function cultDue(Q) {
    if (!ready(Q) || Q.S.chapter.status === 'ended') return false;
    const P = Q.S.politics, key = P.due.polish_event_niewiadomski_cult;
    return !!key && P.episodes.some(e => e.id === key && e.kind === 'assassin_commemoration') &&
      !P.episodes.some(e => e.kind === 'cult_response' && e.commemoration_id === key);
  }

  function hostConsents(S) {
    return (S.actors.relations.pschd || 0) >= HOST_RELATION;
  }

  const CONDEMN_HOST = 2;
  function cultStatus(Q, choice) {
    const S = Q.S;
    if (CULT_ANSWERS.indexOf(choice) < 0) return no(L('Unknown answer.', 'Nieznana odpowiedź.'));
    if (!cultDue(Q)) return no('');
    if (choice === 'disrupt') {
      if (!militiaFree(S)) return no(L('The Milicja is banned or has no members.', 'Milicja jest objęta zakazem albo nie ma członków.'));
      if (S.party_orgs.cash + 1e-9 < DISRUPT_COST) return no(L('Needs 0.5 resources.', 'Wymaga pół jednostki środków.'));
    }
    return OK;
  }

  function cultChoose(Q, choice) {
    const status = cultStatus(Q, choice);
    if (!status.available) throw new Error('cultChoose: ' + choice + ': ' + status.reason);
    const S = Q.S, P = S.politics, t = Q.time, key = P.due.polish_event_niewiadomski_cult;
    party.syncMirrors(Q);
    const record = {id: 'cult_response:' + key, kind: 'cult_response', commemoration_id: key, t: t, choice: choice, cost_R: 0, clash: null,
      democracy_effect: 0};
    const lines = [];
    if (choice === 'condemn') {
      if (S.actors.pps.strategy.form_of_power === 'parliamentarism') {
        government.factionReaction(Q, 'centrum', {dissent: -3}, {id: 'b5_condemn:' + key, kind: 'agreed_line', reverse: null});
        lines.push(L('The line is agreed with the Centre of PPS, so its discontent falls (−3).', 'Linia jest uzgodniona z Centrum PPS, więc jego niezadowolenie spada (−3).'));
      }
      if (hostConsents(S)) {
        government.changeRelation(Q, 'pschd', CONDEMN_HOST, 'b5_joint_condemnation:' + key);
        lines.push(L('The Christian Democrats join the condemnation of violence: relation +2.', 'Chadecja przyłącza się do potępienia przemocy, więc nasze stosunki z nią się poprawiają (+2).'));
      }
      // Z — 1.89 (the user's note of 13 XII 2026): „Potęp kult” — we condemn the cult but do not enter into a conflict with the Church.
      lines.push(L('PPS condemns the cult of the assassin but does not enter into a conflict with the Church.', 'PPS potępia kult zamachowca, ale nie wchodzi w konflikt z Kościołem.'));
      government.changeRelation(Q, 'church', CULT_CHURCH.condemn, 'b5_condemn:' + key);
      lines.push(L('The bishops take it well.', 'Biskupi przyjmują to dobrze.') + churchSentence(CULT_CHURCH.condemn));;
    } else if (choice === 'disrupt') {
      // The model of the retaliation of B4 (17.6): an authorised confrontation of the Milicja, the Centrum objects; a religious
      // service also outrages the Christian Democrats and Catholic opinion among the peasants and the petty bourgeoisie (P).
      record.cost_R = DISRUPT_COST;
      record.pps_authorizes_confrontation = true;
      S.party_orgs.cash = Math.max(0, round(S.party_orgs.cash - DISRUPT_COST, 6));
      government.factionReaction(Q, 'centrum', {dissent: 8}, {id: 'b5_disrupt:' + key, kind: 'retaliation', reverse: null});
      lines.push(L('The Centre of PPS protests against breaking up religious services, so its discontent rises (+8).', 'Centrum PPS protestuje przeciw rozbijaniu nabożeństw, więc jego niezadowolenie wzrasta (+8).'));
      government.changeRelation(Q, 'church', CULT_CHURCH.disrupt, 'b5_disrupt:' + key);
      const pschd = DISRUPT_PSCHD - government.churchSpill(CULT_CHURCH.disrupt);
      if (pschd) government.changeRelation(Q, 'pschd', pschd, 'b5_disrupt:' + key);
      lines.push(L('The bishops and the Christian Democrats are outraged.', 'Biskupi i chadecja są oburzeni.') + churchSentence(CULT_CHURCH.disrupt, pschd));
      if (electorate.hasCells(S)) {
        for (const cell of S.society.cells.filter(c => c.class_id === 'rural' || c.class_id === 'old_middle')) {
          electorate.lossForPps(cell, DISRUPT_CATHOLIC_LOSS, S.society.parties);
        }
        electorate.writeClassMirrors(Q);
      }
      lines.push(L('Some Catholic peasants and small traders turn away from PPS.',
        'Część katolickich chłopów i drobnomieszczan odwraca się od PPS.'));
      const bannedBefore = !!(S.militia && S.militia.banned);
      record.clash = gatheringClash(Q, {id: 'b5:' + key, uncontrolled: uncontrolledPressure(S, 0), repressive: unions.cabinetProfile(S) === 'repress',
        authorised: true, compliance: militiaCompliance(S), militia_people: S.militia.strength, audience: 'workers',
        subject: 'the Milicja of PPS breaking up a service in honour of the assassin'});
      lines.push(record.clash.clash ? L('The Milicja breaks up the service and clashes with its participants. Street violence rises, and the prosecutor opens an investigation against the Milicja.',
        'Milicja rozbija nabożeństwo i ściera się z jego uczestnikami. Przemoc uliczna rośnie, a prokuratura wszczyna śledztwo przeciw Milicji.') + militiaBanText(S, bannedBefore) :
        L('The Milicja interrupts the service without serious violence: nobody is hurt and the prosecutor opens no investigation, but the scandal remains.',
          'Milicja przerywa nabożeństwo bez poważnej przemocy: nikt nie zostaje ranny, a prokuratura nie wszczyna śledztwa, ale skandal zostaje.'));
    } else {
      if (publicPromise(S, t)) {
        government.factionReaction(Q, 'lewica', {dissent: 3}, {id: 'b5_stay_out:' + key, kind: 'broken_promise', reverse: null});
        lines.push(L('We had promised a public answer, so the discontent of the Left of PPS rises (+3).', 'Obiecaliśmy publiczną odpowiedź, więc niezadowolenie Lewicy PPS wzrasta (+3).'));
      }
      lines.push(L('PPS does not engage its organisations.', 'PPS nie angażuje swoich organizacji.'));
    }
    // 17.7: uncontrolled behaviour only from the existing unrest (17.4); an instruction of restraint reaches the
    // members of PPS, not everyone present. Without it no clash is drawn.
    // The authorised confrontation of `disrupt` already reads the unrest (Z — 0.59).
    const unrest = choice === 'disrupt' ? 0 : uncontrolledPressure(S, 0);
    if (unrest > 0) {
      record.clash = gatheringClash(Q, {id: 'b5:' + key, uncontrolled: unrest, repressive: false, authorised: false,
        compliance: choice === 'stay_out' ? 0 : militiaCompliance(S), subject: 'an uncontrolled confrontation at the commemoration of the assassin'});
      if (record.clash.clash) lines.push(L('People outside the control of PPS clash at the commemoration: one serious episode of violence.',
        'Ludzie spoza kontroli PPS ścierają się podczas uroczystości: jeden poważny przypadek przemocy.'));
    }
    P.episodes.push(record);
    if (S.events.active && S.events.active.definition_id === 'society.niewiadomski_cult') S.events.active.payload = {choice: choice};
    party.writeMirrors(Q);
    Q.pl_b5_result = lines.join(' ');
    return record;
  }

  function cultView(Q) {
    for (const choice of CULT_ANSWERS) Q['pl_b5_' + choice + '_why'] = cultStatus(Q, choice).reason;
    // Z — 2.41 (R1 3.12): what the condemnation also brings, said before the choice.
    Q.pl_b5_condemn_note = (hostConsents(Q.S) ? L(' The Christian Democrats join us, which brings us still closer to them (+' + CONDEMN_HOST + ').', ' Chadecja przyłącza się do potępienia, co jeszcze bardziej nas zbliża (+' + CONDEMN_HOST + ').') : '') +
      (Q.S.actors.pps.strategy.form_of_power === 'parliamentarism' ? L(' The discontent of the Centre of PPS falls (−3).', ' Niezadowolenie Centrum PPS spada (−3).') : '');
    Q.pl_b5_stay_out_note = brokenWordNote(Q, ['our silence', 'nasze milczenie']);
    Q.pl_b5_result = '';
  }



  // ---- One month (4.2 step 6) ------------------------------------------------------------------------------

  // A new, first fulfilment of a significant civil obligation in this period: −2 at most once a month (15.3).
  function newFulfilledCivil(S, t) {
    const P = S.politics;
    let found = false;
    for (const id of Object.keys(S.agreements).sort()) {
      const agreement = S.agreements[id];
      if (agreement.kind === 'pilsudski') continue;
      for (const o of agreement.obligations || []) {
        if (o.status !== 'fulfilled' || o.fulfilled_at !== t || o.kind === 'constraint' || P.civil_rewarded.indexOf(o.id) >= 0) continue;
        P.civil_rewarded.push(o.id);
        found = true;
      }
    }
    // Z — Koalicja: a point of the cabinet's plan carried out in this period counts like a fulfilled civil obligation.
    for (const o of (S.cabinet && S.cabinet.plan) || []) {
      if (o.status !== 'fulfilled' || o.fulfilled_at !== t || P.civil_rewarded.indexOf(o.id) >= 0) continue;
      P.civil_rewarded.push(o.id);
      found = true;
    }
    return found ? 1 : 0;
  }

  function settleMonth(Q, settlement) {
    if (!ready(Q) || !settlement) return null;
    const S = Q.S, P = S.politics, C = S.coup, t = settlement.t;
    if (P.settled_t === t) return P;
    P.settled_t = t;
    const clock = {time: Q.time, year: Q.year, month: Q.month};
    Q.time = t; Q.year = rules.yearOf(t); Q.month = rules.monthOf(t);
    try {
      scenarioInputs(Q, t);
      settleConcordat(Q, t);
      // Z — 1.79: the pulpit before an election, the price of good relations with the Church and the pastoral letter.
      settleChurch(Q, t);
      scanDispute(Q);
      scanGrabskiResignation(Q);
      scanCabinetFall1926(Q);
      scanCompeting(Q);
      scanPiastSplit(Q);
      scanSpeeches(Q);
      scanCult(Q);
      scanRestrictions(Q);
      scanClashes(Q);
      const exposure = applyRecordedEffects(Q, t);
      settleCells(Q, t, exposure);
      P.national_grievance = nationalGrievance(S);
      scanJournal(Q, t);
      P.parliament_authority = authority(S, t);
      P.authority_at = t;
      scanImpulses(Q);
      // 15.3: the monthly accrual reads democracy from the start of the period, before its update.
      const democracy0 = P.democracy;
      const parts = {no_cabinet: !S.cabinet || S.cabinet.status !== 'active' ? 3 : 0, authority: P.parliament_authority < 40 ? 2 : 0,
        // Z — 1.03 (decision 1A of the coup audit and the user's calibration of 7 XI 2026): the open military case +1.7 a month
        // instead of +2.
        grievance: P.national_grievance >= 60 ? 2 : 0, military_case: openMilitaryCase(S) ? 1.7 : 0, civil: newFulfilledCivil(S, t) ? -2 : 0,
        democracy: clip(0.01 * (60 - democracy0), -0.5, 0.5)};
      const delta = Object.keys(parts).reduce((n, k) => n + parts[k], 0);
      C.pressure = clip(C.pressure + delta, 0, 100);
      C.history.push({t: t, pressure: C.pressure, delta: delta, parts: parts});
      // Z — 1.13: the mobilisation of the right after the pressure of the month.
      settleRight(Q, t);
      // Z — 1.94 (decision 5A): the relations with the parties drift back towards 1922, and the campaign before an election moves them.
      government.settleRelations(Q, t);
      // Z — 1.94 (decision 6A): the warning of the Bloc of National Minorities and its withdrawal a month later.
      settleMinorityWarning(Q, t);
      // Z — 2.22 (K7A): the KPP leaves a cabinet with PPS when the relations break.
      government.settleKppPartner(Q, t);
      // Z — 2.42 (1A of 1 I 2027): from March 1926 the right may break the broad coalition of Skrzyński.
      government.settleBroadCoalition(Q, t);
      // 15.2: democracy from the authority, the national grievance and new unlawful acts and legal defences.
      const acts = Object.keys(P.cases).map(id => P.cases[id]).filter(c => c.institutional && c.counted_at === null);
      for (const c of acts) c.counted_at = t;
      const defences = Object.keys(P.restrictions).map(id => P.restrictions[id]).filter(r => r.status === 'lifted' && !r.lawful && !r.counted &&
        ['limited_redress', 'democratic_guarantees', 'minority_rights'].indexOf(r.lifted_by) >= 0);
      for (const r of defences) r.counted = true;
      let explicitPlus = 0, explicitMinus = 0;
      for (const e of P.democracy_effects) if (e.applied_at === null) { e.applied_at = t; if (e.value > 0) explicitPlus += e.value; else explicitMinus += e.value; }
      const authorityTerm = 0.03 * (P.parliament_authority - 53);
      let gains = Math.max(0, authorityTerm) + 1 * defences.length + explicitPlus;
      let losses = Math.min(0, authorityTerm) - 0.02 * pos(P.national_grievance - 50) - 2 * acts.length + explicitMinus;
      // Z — 1.60 (decision D1A of 5 XII 2026): in chapter II the gains raise democracy only up to the ceiling of the path — 55 under the
      // rule of the camp of Piłsudski, 75 on the paths L and C — and under the camp it erodes every month by 0.01 for each point of the
      // strength of the camp above 30. Chapter I is unchanged.
      // Z — 1.97: in chapter III the camp's rule is its cabinet.
      if (rules.chapterNumber(S) >= 2 && S.chapter_two) {
        const camp = rules.chapterNumber(S) === 2 ? S.chapter_two.path === 'S' : !!(S.cabinet && S.cabinet.sanacja);
        gains = Math.max(0, Math.min(gains, DEMOCRACY_CEILING[camp ? 'S' : 'L'] - democracy0));
        const security = globalThis.PolishSecurity;
        // Z — 2.25 (the user's decision D2A of 29 XII 2026): under a freely elected cabinet with PPS people slowly believe in democracy again.
        if (freeCabinet(Q, S)) gains += Math.max(0, Math.min(DEMOCRACY_RETURN.month, DEMOCRACY_RETURN.ceiling - democracy0));
        if (camp && security && security.sanacjaStrength) losses -= DEMOCRACY_EROSION * pos(security.sanacjaStrength(Q) - 30);
      }
      P.democracy = clip(democracy0 + gains + losses, 0, 100);
      // Violence: new episodes, or −2 in a calm month.
      const fresh = P.violence_episodes.filter(e => e.applied_at === null);
      for (const e of fresh) e.applied_at = t;
      P.violence = clip(P.violence + (fresh.length ? fresh.reduce((n, e) => n + e.value, 0) : VIOLENCE.calm), 0, 100);
      P.history.push({t: t, democracy: round(P.democracy, 4), authority: P.parliament_authority, national_grievance: round(P.national_grievance, 4),
        violence: P.violence, pressure: round(C.pressure, 4)});
      return P;
    } finally {
      Q.time = clock.time; Q.year = clock.year; Q.month = clock.month;
    }
  }

  // ---- The card B2: criticism of parliament (10.7; card catalogue 9.2) ----------------------------------------

  function speechDue(S) {
    return S.politics.speeches.filter(s => s.response === null)[0] || null;
  }

  // Z — 0.56: the card can be answered for three months after its speech (it is no longer a queued event).
  function criticismDue(Q) {
    if (!ready(Q) || Q.S.chapter.status === 'ended' || pilsudskiDead(Q.S)) return false;
    const speech = speechDue(Q.S);
    return !!speech && Q.time - speech.t < SPEECH_WINDOW;
  }

  // The last month in which B2 can be answered (Z — 0.60). Z — 1.66: B2 is an event again, so no card in the hand carries this date.
  function criticismUntil(Q) {
    if (!ready(Q) || Q.S.chapter.status === 'ended') return null;
    const speech = speechDue(Q.S);
    return speech ? speech.t + SPEECH_WINDOW - 1 : null;
  }
  // Z — 1.66 (decision 2 of 5 XII 2026): B2 comes on the screen as an event of the queue, once for each speech; the queue keys it by
  // the speech (S.politics.due), so the next speech brings it again.
  function criticismEventDue(Q) {
    if (!criticismDue(Q)) return false;
    if (!Q.S.politics.due) Q.S.politics.due = {};
    Q.S.politics.due.polish_event_pils_criticism = speechDue(Q.S).id;
    return true;
  }
  // Z — 2.41 (A4): the wait of 2.39 for a crowded month of chapter IV left the card, because after the death of Piłsudski it does not come at all.
  // Z — 1.05: the concordat is an urgent card of Parliament outside the cabinet and of the Government in it.
  rules.registerUrgentCard('polish_concordat_parliament', {deck: () => 'main.parliament', active: concordatParliamentActive});
  rules.registerUrgentCard('polish_concordat_government', {deck: () => 'main.govt', active: concordatGovernmentActive});
  // Z — 1.13 (decisions 1A–4A of 8 XI 2026): the right on the streets, an urgent card of the Government deck while PPS governs.
  rules.registerUrgentCard('polish_gov_right_protests', {deck: () => 'main.govt', active: Q => rightCardAvailable(Q)});
  rules.registerUrgentCard('polish_gov_minority_warning', {deck: () => 'main.govt', active: Q => minorityCardAvailable(Q)});
  // Z — 1.79: the pastoral letter, an urgent card of the Party deck.
  rules.registerUrgentCard('polish_pastoral_letter', {deck: () => 'main.party', active: Q => letterAvailable(Q)});

  function criticismStatus(Q, choice) {
    if (!CRITICISM[choice]) return {available: false, reason: L('Unknown answer.', 'Nieznana odpowiedź.')};
    if (!criticismDue(Q)) return {available: false, reason: L('No speech waits for an answer.', 'Żadne wystąpienie nie czeka na odpowiedź.')};
    // Z — 1.66: an event, so the answer no longer needs the month's action.
    return {available: true, reason: ''};
  }

  // The quotation of one speech: the n-th speech gets the n-th quotation, the last one repeats after them.
  function criticismQuote(S, speech) {
    const index = Math.max(0, S.politics.speeches.indexOf(speech));
    const quote = QUOTES[Math.min(index, QUOTES.length - 1)];
    return L(quote[0], quote[1]);
  }

  // Only supporting the criticism under the line of parliamentarism contradicts a lasting line (Z — 0.38).
  // Z — 1.89 (decision 5B of 13 XII 2026): only a line PPS chose itself — parliamentarism chosen on the card „Jakiej władzy chcemy”
  // or the characteristic of parliamentarism; the starting value of the line alone no longer counts.
  function parliamentarismChosen(S) {
    if (S.actors.pps.strategy.form_of_power !== 'parliamentarism') return false;
    if (rules.profileActive(S, 'parliamentarism')) return true;
    return (S.history.actions || []).some(a => a.action_id === 'party.form_of_power' && a.to === 'parliamentarism');
  }
  function criticismContradicts(S, choice) {
    return choice === 'support' && parliamentarismChosen(S);
  }

  // Z — 1.86 (decision 2A of 13 XII 2026): in chapter II on the path S the camp of Piłsudski governs; siding with the government against
  // the Sejm then also stirs the Left of PPS (+3).
  // Z — 1.97: in chapter III while the cabinet of the camp governs.
  const campGoverns = Q => !!(Q && Q.S && Q.S.chapter_two && (rules.chapterNumber(Q.S) === 2 ? Q.S.chapter_two.path === 'S' :
    rules.chapterNumber(Q.S) > 2 && !!Q.S.cabinet && !!Q.S.cabinet.sanacja));
  const CAMP_SUPPORT_LEFT = 3;
  const CRITICISM = Object.freeze({
    support: {relation: 4, reactions: [{faction: 'pilsudczycy', dissent: -3}, {faction: 'centrum', dissent: 5}], log: 'stance_criticism'},
    defend: {relation: -4, reactions: [{faction: 'pilsudczycy', dissent: 5}, {faction: 'centrum', dissent: -3}], log: 'stance_defense'},
    reform: {relation: 0, reactions: [{faction: 'centrum', dissent: -2}], log: null},
    // Z — 1.66 (decision 2): „Do not react” is the silence of three months without an answer, recorded at once and with no weight.
    // Z — 1.86 (decision 2A): the card no longer offers it (it is one option with the reform); the answer stays for old saves and the scripts.
    silent: {relation: 0, reactions: [], log: 'stance_silence'},
  });

  // One answer, 0 T, in the month of the speech (Z — 0.38): the relation with Piłsudski, the factions and one entry
  // of the journal per speech; it writes neither `pils_influence` nor `form_of_power`.
  function criticismChoose(Q, choice) {
    const S = Q.S, speech = speechDue(S), spec = CRITICISM[choice];
    if (!speech) throw new Error('criticismChoose: no speech waits for an answer');
    if (!spec) throw new Error('criticismChoose: unknown answer ' + choice);
    const status = criticismStatus(Q, choice);
    if (!status.available) throw new Error('criticismChoose: ' + status.reason);
    party.syncMirrors(Q);
    speech.response = choice === 'silent' ? 'silence' : choice;
    speech.answered_at = Q.time;
    if (choice === 'silent') speech.silent_at = Q.time;
    if (spec.relation) government.changeRelation(Q, 'pilsudski', spec.relation, 'criticism:' + speech.id);
    const reactions = spec.reactions.map(r => Object.assign({}, r));
    if (criticismContradicts(S, choice)) reactions.filter(r => r.faction === 'centrum')[0].dissent += 3;
    const camp = campGoverns(Q);
    if (camp && choice === 'support') reactions.push({faction: 'lewica', dissent: CAMP_SUPPORT_LEFT});
    if (reactions.length) government.factionReactions(Q, reactions, {id: 'criticism:' + speech.id, kind: 'criticism_answer', reverse: null});
    if (spec.log) addLogEntry(S, spec.log, speech.id, Q.time);
    // Z — 1.07: defending the Sejm builds parliamentarism; supporting the criticism against the line that opposes the army's
    // interference angers the Left (decision 5A of the characteristics).
    if (choice === 'defend') rules.seedProfile(Q, 'parliamentarism', 2, 'criticism_defend:' + speech.id);
    if (choice === 'support') lineContrary(Q, 'pils_influence', 'oppose_military_interference', 'lewica', 'criticism:' + speech.id);
    // Z — 1.66 (decision 2): an event, not the action of the month (Z — 0.56–1.65: the answer used the month).
    S.history.actions.push({t: Q.time, action_id: 'event.pils_criticism.' + choice, speech_id: speech.id, cost_t: 0});
    party.writeMirrors(Q);
    Q.pl_crit_result = rules.getLanguage() === 'pl' ? {support: camp ? 'PPS staje po stronie rządu w sporze z Sejmem. Nasze stosunki z Piłsudskim się poprawiają, ale Centrum i Lewica PPS protestują.' :
      'PPS popiera krytykę parlamentaryzmu. Nasze stosunki z Piłsudskim się poprawiają, ale Centrum protestuje.',
      defend: camp ? 'PPS broni praw Sejmu wobec rządu. Nasze stosunki z Piłsudskim się pogarszają, a piłsudczycy protestują.' :
        'PPS broni parlamentu i legalnej zmiany rządów. Nasze stosunki z Piłsudskim się pogarszają, a piłsudczycy protestują.',
      reform: 'PPS nie wchodzi w spór i oświadcza tylko, że parlament trzeba usprawnić. Centrum trochę się uspokaja, a Piłsudski nie ma powodu do urazy.',
      silent: 'PPS nie zabiera głosu w sprawie wystąpienia Piłsudskiego.'}[choice] :
      {support: camp ? 'PPS sides with the government in its dispute with the Sejm. Our relations with Piłsudski improve, but the Centre and the Left of PPS object.' :
        'PPS supports the criticism of parliamentarism. Our relations with Piłsudski improve, but the Centre objects.',
        defend: camp ? 'PPS defends the rights of the Sejm against the government. Our relations with Piłsudski worsen, and the Piłsudczycy object.' :
          'PPS defends parliament and the lawful change of governments. Our relations with Piłsudski worsen, and the Piłsudczycy object.',
        reform: 'PPS stays out of the dispute and declares only that parliament needs mending. The Centre calms down a little, and Piłsudski has no cause for offence.',
        silent: 'PPS does not speak on the speech of Piłsudski.'}[choice];
    return speech;
  }

  function criticismView(Q) {
    const S = Q.S, speech = speechDue(S);
    Q.pl_crit_topic = speech ? rules.storedText(speech.topic) : '';
    // Z — 1.60 (audit of chapter II): „w sprawie” with the genitive („w sprawie władzy partii nad rządami”), not with a colon.
    const gen = speech && CRITICISM_TOPICS_GEN_PL[speech.topic];
    Q.pl_crit_topic_phrase = gen ? 'w sprawie ' + gen : 'w sprawie: ' + Q.pl_crit_topic;
    Q.pl_crit_quote = speech ? criticismQuote(S, speech) : '';
    Q.pl_crit_camp = campGoverns(Q) ? 1 : 0;
    Q.pl_crit_why = criticismStatus(Q, 'reform').reason;
    Q.pl_crit_warning = criticismContradicts(S, 'support') ?
      L('This contradicts our line of parliamentarism: the Centre objects once more (+3).', 'To sprzeczne z naszą linią parlamentaryzmu: Centrum protestuje jeszcze raz (+3).') : '';
    return speech;
  }

  // ---- Displays -----------------------------------------------------------------------------------------------

  function statusLine(Q) {
    const S = Q.S, P = S.politics;
    return L('Democracy ' + fmt(P.democracy) + ', authority of the Sejm ' + fmt(P.parliament_authority) + ', grievance ' +
      fmt(P.national_grievance) + ', violence ' + fmt(P.violence) + '; pressure towards a coup ' + fmt(S.coup.pressure) +
      (openMilitaryCase(S) ? ' (an open military case)' : '') + '.',
      'demokracja ' + fmt(P.democracy) + ', autorytet Sejmu ' + fmt(P.parliament_authority) + ', niezadowolenie ' +
      fmt(P.national_grievance) + ', przemoc ' + fmt(P.violence) + '; presja na zamach ' + fmt(S.coup.pressure) +
      (openMilitaryCase(S) ? ' (otwarta sprawa wojskowa)' : '') + '.');
  }

  // The same values one per line for the sidebar (Z — 0.54). Only the sidebar's Politics tab computes them, so a save
  // from before 0.54 shows them as soon as it is loaded and the routing scene polish_opening_state does not depend on
  // them; they are display fields only.
  function statusView(Q) {
    const S = Q.S && !Q.polish_save_incompatible ? Q.S : null, P = S && S.politics;
    if (!P || !S.coup) return;
    // All five are on a scale of 0–100, shown with at most one decimal; no-break spaces keep the scale on one line
    // (Z — 0.55).
    const of100 = value => fmt(Math.round(value * 10) / 10) + L('\u00a0of\u00a0100', '\u00a0na\u00a0100');
    Q.pl_pol_democracy = of100(P.democracy);
    Q.pl_pol_authority = of100(P.parliament_authority);
    Q.pl_pol_grievance = of100(P.national_grievance);
    Q.pl_pol_violence = of100(P.violence);
    Q.pl_pol_pressure = of100(S.coup.pressure) + (openMilitaryCase(S) ? L(' (an open military case)', ' (otwarta sprawa wojskowa)') : '');
  }

  // ---- Z — 1.33: the Sejm committee of inquiry (parliamentarism; the user's decisions of 25 XI 2026) ----------------------------
  // Once a year, while PPS is in opposition to an active cabinet, PPS moves a committee to look into the abuses of the government:
  // the parties with ministers in the cabinet lose about one point of the whole electorate together and our relations with them
  // worsen by 3; a cabinet of experts has no such parties, so the clubs that support it pay half (decision 1A of 25 XI 2026). The
  // Sejm takes a resolution (its authority +4 for a year).
  // Z — 2.47 (decision 5 A of 1 I 2027): the Sejm votes on the motion, and it falls when the cabinet has a majority there (P: the clubs that sit
  // in the cabinet or back it vote against, the others for); then only the relations worsen. The player learns the result after the choice.
  const INQUIRY = Object.freeze({loss: 1, relation: -3, interval: 12, supporters: 0.5});
  function inquiryTarget(S) {
    const c = S.cabinet;
    if (!c || c.status !== 'active') return {parties: [], weight: 0, experts: false};
    const seats = (S.parliament && S.parliament.clubs) || [];
    const valid = list => list.filter((id, i, all) => id !== 'pps' && all.indexOf(id) === i && government.ACTOR_PROFILES[id] &&
      seats.some(club => club.id === id && club.seats > 0)).sort();
    const partners = valid(c.partner_ids);
    if (partners.length) return {parties: partners, weight: 1, experts: false};
    return {parties: valid(c.supporter_ids), weight: INQUIRY.supporters, experts: true};
  }
  const inquiryParties = S => inquiryTarget(S).parties;
  function inquiryLast(S) {
    const list = (S.politics && S.politics.inquiries) || [];
    return list.length ? list[list.length - 1].t : null;
  }
  function inquiryOpen(Q) {
    const S = Q && Q.S;
    if (!S || !S.politics || !rules.profileActive(S, 'parliamentarism') || S.chapter.status === 'ended') return false;
    // Z — 1.64 (decision 3B of 5 XII 2026): no committee of inquiry in chapter I; in chapter II once a year as before.
    if (rules.chapterNumber(S) === 1) return false;
    if (government.ppsStance(S) !== 'opposition' || !inquiryParties(S).length) return false;
    // Z — 1.60 (audit of chapter II): a dissolved Sejm moves no committee.
    if (S.chapter_two && S.chapter_two.dissolution) return false;
    const last = inquiryLast(S);
    return last === null || Q.time - last >= INQUIRY.interval;
  }
  function inquiryStatus(Q) {
    if (!inquiryOpen(Q)) return no(L('No committee can be moved now.', 'Teraz nie można powołać komisji.'));
    if (!rules.mainActionAvailable(Q)) return no(L('This month’s action has already been used.', 'Decyzja na ten miesiąc już zapadła.'));
    return OK;
  }
  const inquiryNames = S => {
    const names = inquiryParties(S).map(id => government.partyWords(id));
    return names.length > 1 ? names.slice(0, -1).join(', ') + L(' and ', ' i ') + names[names.length - 1] : names[0] || '';
  };
  // Who pays, in one sentence: the parties of the cabinet, or the clubs that support a cabinet of experts (less).
  function inquiryLine(S) {
    const target = inquiryTarget(S), names = inquiryNames(S);
    if (!target.parties.length) return '';
    // Z — 1.60 (audit of chapter II): the cabinet of the camp of Piłsudski is called so, not a cabinet of experts.
    const camp = !!(S.cabinet && S.cabinet.sanacja);
    // Z — 2.41 (R3 2.27): one supporting club in the singular.
    const one = target.parties.length === 1;
    const en = (one ? 'the club that supports it, ' : 'the clubs that support it, ') + names + '. If the Sejm appoints the committee, ' + (one ? 'it' : 'they') + ' will lose a little support, and the authority of the Sejm will grow.';
    const pl = (one ? 'popiera go klub (' : 'popierają go kluby (') + names + '). Jeśli Sejm powoła komisję, ' + (one ? 'straci on' : 'stracą one') + ' nieco poparcia, a autorytet Sejmu wzrośnie.';
    if (target.experts && camp) return L('This is the cabinet of the camp of Piłsudski: ' + en, 'To rząd sanacji; ' + pl);
    return target.experts ?
      L('This is a cabinet of experts: ' + en, 'To rząd fachowców; ' + pl) :
      L('If the Sejm appoints it, ' + (one ? 'the party' : 'the parties') + ' of the cabinet, ' + names + ', will lose some support, and the authority of the Sejm will grow.',
        'Jeśli Sejm ją powoła, ' + (one ? 'partia rządu (' + names + ') straci' : 'partie rządu (' + names + ') stracą') + ' trochę poparcia, a autorytet Sejmu wzrośnie.');
  }
  function inquiryView(Q) {
    const S = Q.S;
    Q.pl_inq_why = inquiryStatus(Q).reason;
    Q.pl_inq_parties = inquiryNames(S);
    Q.pl_inq_line = inquiryLine(S);
    Q.pl_inq_loss = String(Math.abs(INQUIRY.relation * inquiryTarget(S).weight)).replace('.', L('.', ','));
  }
  function inquiryChoose(Q) {
    const status = inquiryStatus(Q);
    if (!status.available) throw new Error('inquiryChoose: ' + status.reason);
    const S = Q.S, t = Q.time, target = inquiryTarget(S), parties = target.parties, names = inquiryNames(S);
    const Names = names.charAt(0).toUpperCase() + names.slice(1);
    rules.commitMainAction(Q, 'parliament.inquiry', {cabinet: S.cabinet.id, resource_cost: {R: 0}});
    if (!S.politics.inquiries) S.politics.inquiries = [];
    // Z — 2.47: the vote of the Sejm.
    const passed = !government.majorityWithoutPPS(S), one = parties.length === 1;
    S.politics.inquiries.push({t: t, cabinet: S.cabinet.id, parties: parties.slice(), weight: target.weight, passed: passed});
    const lost = passed ? electorate.shiftFrom(S, parties, INQUIRY.loss * target.weight) : 0;
    if (passed) addLogEntry(S, 'resolution', 'inquiry:' + S.cabinet.id + ':t' + t, t);
    for (const id of parties) if (S.actors.relations[id] !== undefined) government.changeRelation(Q, id, INQUIRY.relation * target.weight, 'inquiry');
    electorate.writeClassMirrors(Q);
    S.history.reasons.push({t: t, kind: 'sejm_inquiry', cabinet: S.cabinet.id, parties: parties, weight: target.weight, passed: passed, lost: round(lost, 3)});
    Q.pl_inq_result = !passed ?
      L('The cabinet has a majority in the Sejm, and the motion for a committee of inquiry falls. Our relations with ' + names + ' worsen.',
        'Rząd ma większość w Sejmie i wniosek o komisję śledczą upada. Nasze stosunki z ' + (one ? 'klubem, który stoi za rządem' : 'klubami, które stoją za rządem') + ' (' + names + '), się pogarszają.') : target.experts ?
      L('The Sejm appoints a committee of inquiry into the cabinet of experts. The clubs that support it, ' + names + ', lose a little support, and the authority of the Sejm grows; our relations with ' + (one ? 'it' : 'them') + ' worsen a little.',
        // Z — 1.60 (audit of chapter II): the cabinet of the camp under its name, and one supporting club in the singular.
        'Sejm powołuje komisję śledczą w sprawie ' + (S.cabinet && S.cabinet.sanacja ? 'rządu sanacji' : 'rządu fachowców') + '. ' +
        (one ? 'Popierający go klub (' + names + ') traci' : 'Popierające go kluby (' + names + ') tracą') + ' nieco poparcia, a autorytet Sejmu rośnie; nasze stosunki z ' + (one ? 'nim' : 'nimi') + ' trochę się pogarszają.') :
      L('The Sejm appoints a committee of inquiry into the government. ' + Names + (one ? ' loses' : ' lose') +
        ' some support, and the authority of the Sejm grows; our relations with ' + (one ? 'it' : 'them') + ' worsen.',
        'Sejm powołuje komisję śledczą w sprawie rządu. ' + Names + (one ? ' traci' : ' tracą') + ' trochę poparcia, a autorytet Sejmu rośnie; nasze stosunki z ' +
        (one ? 'nim' : 'nimi') + ' się pogarszają.');
    return Q.pl_inq_result;
  }

  return Object.freeze({
    START: START,
    inquiryOpen: inquiryOpen,
    inquiryStatus: inquiryStatus,
    inquiryView: inquiryView,
    inquiryChoose: inquiryChoose,
    SCENARIO_INPUTS: SCENARIO_INPUTS,
    SPEECHES: SPEECHES,
    IMPULSES: IMPULSES,
    BRANCH_CELLS: BRANCH_CELLS,
    PROTECTION_LEVELS: PROTECTION_LEVELS,
    IMPORTANT_LAW_KINDS: IMPORTANT_LAW_KINDS,
    organisationViolence: organisationViolence,
    OPENING_CABINET: OPENING_CABINET,
    CABINET_1922: CABINET_1922,
    RESPONSES: RESPONSES,
    CULT_ANSWERS: CULT_ANSWERS,
    HOST_RELATION: HOST_RELATION,
    scanDispute: scanDispute,
    cabinet1922Due: cabinet1922Due,
    cabinet1922Status: cabinet1922Status,
    cabinet1922Choose: cabinet1922Choose,
    cabinet1922View: cabinet1922View,
    securityCrisis: securityCrisis,
    successionCompleted: successionCompleted,
    publicPromise: publicPromise,
    uncontrolledPressure: uncontrolledPressure,
    gatheringClash: gatheringClash,
    responseDue: responseDue,
    responseStatus: responseStatus,
    responseChoose: responseChoose,
    responseView: responseView,
    scanCult: scanCult,
    cultDue: cultDue,
    cultStatus: cultStatus,
    cultChoose: cultChoose,
    cultView: cultView,
    ready: ready,
    inputOn: inputOn,
    attachPoliticsState: attachPoliticsState,
    nationalGrievance: nationalGrievance,
    grievanceOf: grievanceOf,
    addLogEntry: addLogEntry,
    scanJournal: scanJournal,
    authority: authority,
    openCase: openCase,
    scanGrabskiResignation: scanGrabskiResignation,
    scanCabinetFall1926: scanCabinetFall1926,
    crisisNote: crisisNote,
    closeCase: closeCase,
    sanacjaSpeech: sanacjaSpeech,
    activeInstitutionalEmergency: activeInstitutionalEmergency,
    addRestriction: addRestriction,
    liftRestriction: liftRestriction,
    democracyEffect: democracyEffect,
    violenceEpisode: violenceEpisode,
    violenceEffect: violenceEffect,
    RIGHT: RIGHT,
    rightMobilise: rightMobilise, freeCabinet: freeCabinet, DEMOCRACY_RETURN: DEMOCRACY_RETURN,
    rightState: rightState,
    rightLevel: rightLevel,
    rightWord: rightWord,
    rightPaused: rightPaused,
    rightPauseReason: rightPauseReason,
    rightCardAvailable: rightCardAvailable,
    rightView: rightView,
    rightChoose: rightChoose,
    minorityCardAvailable: minorityCardAvailable, minorityStatus: minorityStatus, minorityView: minorityView, minorityChoose: minorityChoose,
    MINORITY_WARNING: MINORITY_WARNING, settleMinorityWarning: settleMinorityWarning,
    settleRight: settleRight,
    applyRecordedEffects: applyRecordedEffects,
    ongoingRelief: ongoingRelief,
    wageIndex: wageIndex,
    settleCells: settleCells,
    militaryCases: militaryCases,
    openMilitaryCase: openMilitaryCase,
    scheduleSpeech: scheduleSpeech,
    openingDispute: openingDispute,
    departureDue: departureDue,
    departureChoose: departureChoose,
    departureStatus: departureStatus,
    CONCORDAT_WINDOW: CONCORDAT_WINDOW,
    concordatParliamentActive: concordatParliamentActive,
    concordatGovernmentActive: concordatGovernmentActive,
    concordatView: concordatView,
    concordatChoose: concordatChoose,
    churchLandDeal: churchLandDeal,
    CHURCH_EFFECTS: CHURCH_EFFECTS,
    settleChurch: settleChurch,
    churchNotices: churchNotices,
    churchEffectLine: churchEffectLine,
    churchLineAvailable: churchLineAvailable,
    churchLineStatus: churchLineStatus,
    churchLineView: churchLineView,
    churchLineChoose: churchLineChoose,
    letterAvailable: letterAvailable,
    campaignLetter: campaignLetter,
    letterStatus: letterStatus,
    letterView: letterView,
    letterChoose: letterChoose,
    applyImpulse: applyImpulse,
    protectiveAgreement: protectiveAgreement,
    scanImpulses: scanImpulses,
    afterEvents: afterEvents,
    settleMonth: settleMonth,
    criticismDue: criticismDue,
    criticismUntil: criticismUntil,
    criticismEventDue: criticismEventDue,
    criticismStatus: criticismStatus,
    criticismQuote: criticismQuote,
    QUOTES: QUOTES,
    criticismContradicts: criticismContradicts,
    criticismChoose: criticismChoose,
    criticismView: criticismView,
    statusLine: statusLine,
    statusView: statusView,
  });
}));
