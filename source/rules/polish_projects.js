// Polish chapter projects, laws and state cards: the project cycle (12.1–12.8), the procedure of a law
// with the Senate dates (7.2, C4), financing instruments (11.9), the cabinet's own monthly initiative
// (17.16.4), the budget package (17.10), the bills of PPS (Z — 0.81, 1.45), the three constitutional
// projects (7.6), the government cards of stage 4 (17.11–17.12), the economic events (17.13) and the
// monthly settlement order of 4.2 (docs/POLISH_IMPLEMENTATION_PLAN.md, stage 4). Stage 6 adds the options on
// union branches and plants: collective agreements and derogations, the rescue of a plant, public control and
// workers' representation (17.12, 17.12.5), reaching window.PolishUnions only when they are used.
//
// Plain JavaScript without dependencies. `npm run build` copies it to out/html/; the page loads it
// after polish_government.js as `window.PolishProjects`, and Node tests load it with require(). Costs,
// durations, thresholds and profiles marked P in the reference are taken as written; effects on
// systems of later stages (cell trust and preferences of 5.4, grievance of 15.1, democracy) are kept
// in the project record as `pending_effects` and applied by those stages (decision 4 of stage 4).
(function (root, factory) {
  'use strict';
  if (typeof module === 'object' && module.exports) {
    module.exports = factory(require('./polish_rules.js'), require('./polish_institutions.js'), require('./polish_economy.js'),
      require('./polish_government.js'), require('./polish_electorate.js'), () => require('./polish_unions.js'),
      () => require('./polish_politics.js'), () => require('./polish_security.js'), () => require('./polish_party.js'), () => require('./polish_foreign.js'));
  } else {
    root.PolishProjects = factory(root.PolishRules, root.PolishInstitutions, root.PolishEconomy, root.PolishGovernment, root.PolishElectorate,
      () => root.PolishUnions, () => root.PolishPolitics, () => root.PolishSecurity, () => root.PolishParty, () => root.PolishForeign);
  }
}(typeof self !== 'undefined' ? self : this, function (rules, institutions, economy, government, electorate, lateUnions, latePolitics, lateSecurity,
    lateParty, lateForeign) {
  'use strict';

  if (!rules || !institutions || !economy || !government || !electorate) {
    throw new Error('PolishProjects needs polish_rules.js, polish_institutions.js, polish_economy.js, polish_government.js and polish_electorate.js first');
  }

  const copy = value => (value === undefined ? undefined : JSON.parse(JSON.stringify(value)));
  const clip = (value, low, high) => Math.max(low, Math.min(high, value));
  const compareId = (a, b) => (a < b ? -1 : a > b ? 1 : 0);
  const pad = n => String(n).padStart(2, '0');
  const isoOf = t => rules.yearOf(t) + '-' + pad(rules.monthOf(t)) + '-01';
  const timeOfIso = iso => rules.timeOf(+iso.slice(0, 4), +iso.slice(5, 7));
  const round = (value, digits) => Math.round(value * Math.pow(10, digits || 0)) / Math.pow(10, digits || 0);
  const T = rules.timeOf;
  // Polish version (decision 2A): the texts of this module are written in both languages and L picks the current one;
  // numbers get a decimal comma and dates a Polish month in Polish (decision 6A).
  const L = rules.L;
  const PL = () => rules.getLanguage() === 'pl';
  const num = value => (PL() ? String(value).replace('.', ',') : String(value));
  // Z — 0.85 (the user's note of 24 X 2026): budget units on the screen to 0.1.
  const numB = value => num(Math.round(value * 10) / 10);
  const signed = (value, digits) => {
    const text = Math.abs(value).toFixed(digits === undefined ? 1 : digits);
    return (value > 0 && +text !== 0 ? '+' : value < 0 && +text !== 0 ? '−' : '') + num(text);
  };
  // A law date of the records (ISO) and a month of the game on the screen: '1923-04-01' and 4/1923, or Polish.
  const isoText = iso => (PL() ? rules.dateText(iso) : iso);
  const monthText = (t, form) => (PL() ? rules.monthYear(t, form || 'nom') : rules.monthOf(t) + '/' + rules.yearOf(t));
  const months = n => n + ' ' + L(n === 1 ? 'month' : 'months', rules.plural(n, 'miesiąc', 'miesiące', 'miesięcy'));
  const capital = text => text.charAt(0).toUpperCase() + text.slice(1);
  // Stage 6: the unions module is loaded after this one; the cards of 8.1 and 8.6 reach it only when they are used.
  const unionsModule = () => (lateUnions ? lateUnions() || null : null);
  // Stage 7: politics and the forces of the state are loaded after this module too (cards 8.12–8.14, 17.12.2–6).
  const politicsModule = () => (latePolitics ? latePolitics() || null : null);
  const securityModule = () => (lateSecurity ? lateSecurity() || null : null);
  // Z — 2.27: foreign policy, used only when a card asks for it.
  const foreignModule = () => (lateForeign ? lateForeign() || null : null);

  const PORTFOLIO_SHORT = Object.freeze({labor: 'Labour', interior: 'Interior', finance: 'Treasury', economic: 'Industry and Trade',
    justice: 'Justice', agriculture: 'Agriculture', reichswehr: 'Military Affairs', education: 'Education', foreign: 'Foreign Affairs'});
  const PORTFOLIO_SHORT_PL = Object.freeze({labor: 'Pracy', interior: 'Spraw Wewnętrznych', finance: 'Skarbu', economic: 'Przemysłu i Handlu',
    justice: 'Sprawiedliwości', agriculture: 'Rolnictwa', reichswehr: 'Spraw Wojskowych', education: 'Oświaty', foreign: 'Spraw Zagranicznych'});
  const OK = Object.freeze({available: true, reason: ''});
  const no = reason => ({available: false, reason: reason});

  // ---- Access (8.5) ----------------------------------------------------------------------------------

  const cabinetActive = S => !!S.cabinet && S.cabinet.status === 'active';
  const ppsMember = S => !!S.cabinet && S.cabinet.partner_ids.indexOf('pps') >= 0;
  // ppsCanChoose: PPS owns the required portfolio of an active cabinet. An executor agreement with a
  // partner cannot yet be negotiated in the formation, so in stage 4 only the portfolio gives access (gap).
  const ppsHolds = (S, portfolio) => cabinetActive(S) && ppsMember(S) && S.cabinet.portfolios[portfolio] === 'pps';
  const ppsHoldsAny = (S, portfolios) => portfolios.some(key => ppsHolds(S, key));
  const npcHolds = (S, portfolio) => !!S.cabinet && S.cabinet.portfolios[portfolio] !== 'pps';

  // ---- Project profiles (12.4, 12.6–12.8, 17.12) ---------------------------------------------------

  // Z — 1.01 (decisions 1A–5A of 7 XI 2026, as in the German original): `price` is what a project pays from the budget pool,
  // once, when it is authorised (P: 1 for small matters, 2 for medium, 3 for large); its effects come at the settlement of the
  // same month. Only the currency reform keeps its months of transition (`duration`); `months` is how long a temporary measure
  // works. `on_launch: 'operating'` programmes work from the month their basis takes effect (12.3).
  const PROJECT_TYPES = Object.freeze({
    labor_inspection: {name: 'Labour inspection and working time', card: 'labor_rights', portfolios: ['labor'], klass: 'small',
      investment: false, ongoing: true, caretaker_allowed: true, beneficiaries: ['workers'],
      law: {title: 'Enforcement of working time', programme: {fiscal: 1}},
      // Z — 0.81 (decision 4B of 20 X 2026): the limited variant of the legislative initiative — inspection in large industry only.
      // Z — 0.94 (decision 2A of 24 X 2026): the employers press harder when the law on the inspection takes effect (P).
      variants: {inspection: {price: 1, relief: 3, business: 4},
        industry_only: {price: 1, relief: 1.5, business: 2, law: {title: 'Enforcement of working time in large industry', programme: {fiscal: 0}}}}},
    worker_protection: {name: 'Protection for the unemployed', card: 'social_welfare', portfolios: ['labor'], klass: 'small',
      investment: false, ongoing: true, on_launch: 'operating', caretaker_allowed: true, beneficiaries: ['unemployed'], law: null,
      variants: {full: {price: 3, share: 1, relief_start: -6, relief: 2}, focused: {price: 2, share: 0.5, relief_start: -6, relief: 2},
        limited: {price: 1, share: 1, relief_start: -3, relief: 1}}},
    // Z — 0.93 (decision 3A of 24 X 2026): a programme that runs for good has one monthly cost from its launch, the same while it
    // is built and while it works (P); its effects still start after its months of building.
    public_works: {name: 'Public works', card: 'public_works', portfolios: ['labor'], klass: 'large', investment: true, ongoing: true,
      beneficiaries: ['unemployed'], law: null,
      variants: {employment: {price: 2, units: 2, output_pp: 0.15},
        infrastructure: {price: 3, units: 2, output_pp: 0.25},
        housing: {price: 2, units: 0, output_pp: 0, relief: 2, beneficiaries: ['workers']},
        // Z — 0.81 (decision 4B): the limited variants of the legislative initiative.
        employment_small: {price: 1, units: 1, output_pp: 0.15},
        housing_coop: {price: 1, units: 0, output_pp: 0, relief: 1, beneficiaries: ['workers']},
        // Z — 1.78 (P): a progressive tax that weighs most on large flats pays for town houses for workers, as the housing tax of Vienna
        // (1923) did; its share of the cost is a game value.
        housing_tax: {price: 1, units: 0, output_pp: 0, relief: 2, beneficiaries: ['workers']},
        // Z — 1.59 (the pair of nationalism and etatism): the port of Gdynia and the railway to the coast — dearer and with fewer jobs
        // than the quick works, but more output; the national democrats and the Christian Democrats come closer (+4) once it starts.
        gdynia: {price: 3, units: 1, output_pp: 0.40, relations: {zln: 4, pschd: 4}}}},
    credit_instrument: {name: 'Credit instrument', card: 'investment_fund', portfolios: ['finance', 'economic'], klass: 'large',
      investment: true, ongoing: true, beneficiaries: ['workers', 'old_middle'], law: null,
      // Z — 1.94 (the user's „kredyt też wzmocnij” of 14 XII 2026; P): the credit support 5 → 12 (the economy caps it at 20), so a year of
      // the programme raises output by about 1.5% and lowers unemployment a little, instead of about 0.5%.
      variants: {public: {price: 2, credit_support: 12},
        // Z — 0.94 (decision 2A): the banks share the cost — half a unit — and the Left of PPS protests (chooseOption).
        banks: {price: 1, credit_support: 12, business: -8},
        cooperative: {price: 2, credit_support: 12, beneficiaries: ['rural', 'old_middle']}}},
    orders: {name: 'Public orders for industry', card: 'industrial_policy', portfolios: ['economic'], klass: 'small', investment: false,
      ongoing: true, on_launch: 'operating', beneficiaries: ['workers'], law: null,
      variants: {orders: {price: 2, months: 3, output_pp: 0.30}}},
    land_program: {name: 'Land reform', card: 'land_program', portfolios: ['agriculture'], klass: 'large', investment: true, tranches: 3,
      beneficiaries: ['rural'], law: {title: 'Execution of the land reform'},
      variants: {compensated: {price: 3, business: 8, programme: {land: 0}},
        accelerated: {price: 2, business: 12, programme: {land: 1}},
        expropriation: {price: 1, business: 25, programme: {land: 2}},
        // Z — 1.59 (the pair of etatism and the worker-peasant alliance): the credit of the Państwowy Bank Rolny pays part of the
        // compensation, so the parcellation costs the budget less.
        bank_credit: {price: 2, business: 8, programme: {land: 0}},
        // Z — 1.59 (the pair of radicalism and nationalism): the parcellation starts with the German estates of Wielkopolska and Pomorze
        // (the liquidation allowed by the Treaty of Versailles); cheaper and less painful to the Polish landowners, it brings PSL Piast and
        // the national democrats closer (+4) and the clubs of the minorities further (−4).
        german_estates: {price: 2, business: 5, programme: {land: 0}, relations: {psl_piast: 4, zln: 4, jewish_rep: -4, other_minorities_rep: -4}}}},
    agriculture_development: {name: 'Modernisation of agriculture', card: 'agriculture_development', portfolios: ['agriculture'],
      klass: 'large', investment: true, tranches: 3, beneficiaries: ['rural'], law: null,
      variants: {advisory: {price: 1, agrarian: -2, rural: 3},
        // Z — 0.97 (the sketch of 7 XI 2026): the disputes over borders first anger the peasants (+2 grievance when the law takes
        // effect); the cooperatives take the customers of the middlemen and small traders (−3 trust at the first effect).
        consolidation: {price: 1, agrarian: -2, rural: 2, grievance_start: 2,
          law: {title: 'Voluntary consolidation of land', programme: {land: 0}}},
        cooperative_processing_sales: {price: 1, rural: 2, trust_lost: -3}}},
    education_program: {name: 'Schools and adult education', card: 'education_program', portfolios: ['education'], klass: 'large',
      investment: true, ongoing: true, tranches: 3, law: null, beneficiaries: ['rural'],
      variants: {rural_access: {price: 2, trust: 4, beneficiaries: ['rural']},
        urban_worker_adult_access: {price: 2, trust: 4, beneficiaries: ['workers']},
        // Z — 0.97: the Christian Democrats protest when the law takes effect (relation −8).
        secular: {price: 2, tranches: 1, trust: 4, beneficiaries: ['workers', 'new_middle'], relations: {church: -8, pschd: -4},
          law: {title: 'Secular school with religious freedom', programme: {church: 1}}}}},
    minority_schools: {name: 'Language rights and minority schools', card: 'minority_school_rights', portfolios: ['education'],
      klass: 'large', investment: true, ongoing: true, law: null, beneficiaries: ['national_minorities'],
      // Z — 0.97 (decision 2 of the sketch, approved 7 XI 2026): the own language angers the national democrats (−5), the agreed
      // bilingualism is the compromise (trust +2, no protest), the dominance of Polish pleases them (+5).
      variants: {own_language: {price: 2, trust: 4, relations: {zln: -5}},
        agreed_bilingual: {price: 2, trust: 2},
        // Z — 1.94 (decision 6A of 13 XII 2026; P): the Polish school turns the clubs of the minorities against us.
        polish_dominance: {price: 2, trust: -6, relations: {zln: 5, jewish_rep: -10, other_minorities_rep: -15}}}},
    heritage: {name: 'Restoration of a monument', card: 'heritage_restoration', portfolios: ['education'], klass: 'small', investment: true,
      law: null, beneficiaries: ['new_middle'],
      variants: {conservation: {price: 1, klass: 'small', credibility: 1},
        restoration: {price: 2, klass: 'large', credibility: 2, trust: 3}}},
    // Z — 0.97 (the card Culture and Science of 7 XI 2026): the support of science and the universities while it runs, and the
    // public radio (decision 3: it strengthens democracy, +2). P: the costs and the effects are simplifications of the game.
    science: {name: 'Support of science and the universities', card: 'heritage_restoration', portfolios: ['education'], klass: 'small',
      investment: false, ongoing: true, beneficiaries: ['new_middle'], law: null,
      variants: {universities: {price: 1, trust: 3}}},
    radio: {name: 'Public radio', card: 'heritage_restoration', portfolios: ['education'], klass: 'large', investment: true,
      beneficiaries: [], law: null,
      variants: {broadcasting: {price: 2, democracy: 2}}},
    currency_reform: {name: 'Currency reform', card: 'currency_stabilisation', portfolios: ['finance'], klass: 'large', investment: true,
      beneficiaries: [], law: {title: 'Currency reform', programme: {fiscal: 0}},
      variants: {rapid_cuts: {price: 3, duration: 3, credit_shock: 10, shock_months: 3},
        protected: {price: 3, duration: 3, credit_shock: 10, shock_months: 3},
        gradual: {price: 2, duration: 5, credit_shock: 5, shock_months: 5}}},
    collection: {name: 'Better tax collection', card: 'finance_package', portfolios: ['finance'], klass: 'small', investment: false,
      beneficiaries: [], law: null, variants: {collection: {price: 1, permanent: 1}}},
    // Stage 6 (12.4, 17.12, 17.12.5): the rescue of one recorded plant is the rescue variant of the conditional credit,
    // under the owner's agreement that is the condition of the credit (P); representation of the workers of a public plant.
    plant_rescue: {name: 'Rescue of a plant', card: 'industrial_policy', portfolios: ['economic'], klass: 'large', investment: true,
      // Z — 0.94 (the user's note of 24 X 2026): a rescued plant calms the employers (P).
      ongoing: true, beneficiaries: ['workers'], law: null, variants: {rescue: {price: 2, business: -4}}},
    enterprise_representation: {name: 'Workers’ representation in a plant', card: 'industrial_policy', portfolios: ['economic'],
      klass: 'small', investment: false, beneficiaries: ['workers'], law: null,
      variants: {consultative: {price: 0},
        decision_rights: {price: 1, klass: 'large', law: {title: 'Workers’ co-decision in a public plant', programme: {fiscal: 1}}}}},
    // Stage 7 (12.4, 16.3, 17.12.2–6): the police, civilian control of the army, the review of an abuse and the
    // limited autonomy; their effects on the forces, the police and the restrictions are applied by PolishSecurity
    // and PolishPolitics.
    police_professionalization: {name: 'Professionalisation of the police', card: 'internal_security', portfolios: ['interior'], klass: 'small',
      investment: false, beneficiaries: [], law: null, variants: {professionalization: {price: 1}}},
    // Z — 0.99 (the sketch of 7 XI 2026): the pursuit of political violence (two months) also settles the latest recorded case.
    police_investigation: {name: 'Investigation of a named case', card: 'internal_security', portfolios: ['interior'], klass: 'small',
      investment: false, beneficiaries: [], law: null, variants: {far_right: {price: 1}, communist: {price: 1},
        prosecution: {price: 1, violence: -5}}},
    // Z — 0.99: a repeatable training of the police (+5 command and lawfulness each time) instead of the one professionalisation.
    police_training: {name: 'Training of the police', card: 'internal_security', portfolios: ['interior'], klass: 'small', investment: false,
      beneficiaries: [], law: null, variants: {training: {price: 1, command: 5}}},
    // Z — 0.99: the cards „Kresy i mniejszości” and „Wolności obywatelskie” of the Interior (P: the costs and effects are simplifications).
    official_languages: {name: 'Minority languages in the offices', card: 'minorities_kresy', portfolios: ['interior'], klass: 'large', investment: false,
      ongoing: true, beneficiaries: ['national_minorities'], law: {title: 'Minority languages in the offices', programme: {autonomy: 1}},
      // Z — 1.13 (the user's note of 8 XI 2026): no budget, a political price — the National and the Christian Democrats.
      variants: {offices: {price: 0, trust: 3, relations: {zln: -8, pschd: -4}}}},
    border_protection: {name: 'Protection of the eastern border', card: 'minorities_kresy', portfolios: ['interior'], klass: 'large', investment: false,
      beneficiaries: ['national_minorities'], law: null, variants: {border: {price: 2, trust: -3, violence: -3}}},
    press_law: {name: 'Limits on press confiscations', card: 'civil_liberties', portfolios: ['interior'], klass: 'small', investment: false,
      beneficiaries: [], law: {title: 'Limits on the confiscation of the press', programme: {institution: 1}},
      variants: {limits: {price: 0, democracy: 1, months: 12}}},
    police_protection: {name: 'Protection of a gathering or an institution', card: 'internal_security', portfolios: ['interior'], klass: 'small',
      investment: false, beneficiaries: [], law: null, variants: {protection: {price: 1}}},
    limited_autonomy: {name: 'Limited administrative and cultural autonomy', card: 'minorities_kresy', portfolios: ['interior'], klass: 'large',
      investment: false, beneficiaries: ['other_minorities'], law: {title: 'Limited administrative and cultural autonomy', programme: {autonomy: 1}},
      // Z — 0.81: `autonomy` is the execution of the act of 26 IX 1922 on the voivodeship self-government; `regional_sejm` the
      // autonomy of Eastern Galicia with a regional diet, as in the PPS bills of 1921 and 1925 (HISTORICAL_SOURCES.md).
      // Z — 0.99: the National Democrats protest when the law on the self-government takes effect (relation −5).
      // Z — 1.13: the self-government costs no budget either; the National and the Christian Democrats protest.
      variants: {autonomy: {price: 0, relief: 3, relations: {zln: -8, pschd: -4}},
        regional_sejm: {price: 1, relief: 6, law: {title: 'Autonomy of Eastern Galicia with a regional diet', programme: {autonomy: 2}}}}},
    army_control: {name: 'Civilian control of the army', card: 'military_policy', portfolios: ['reichswehr'], klass: 'large', investment: false,
      beneficiaries: [], law: {title: 'Civilian oversight of the army', programme: {army: 2}},
      variants: {civilian_oversight: {price: 1}, personnel_changes: {price: 1},
        limited_reform: {price: 1, law: {title: 'A limited reform of the command of the army', programme: {army: 0}}}}},
    justice_review: {name: 'Review of a named abuse', card: 'justice_policy', portfolios: ['justice'], klass: 'small', investment: false,
      beneficiaries: [], law: null, variants: {limited_redress: {price: 1}}},
    // Z — 1.00 (the sketch and the user's decisions of 7 XI 2026): the cards „Sądy i więźniowie” and „Prawo i rodzina” of Justice
    // (P: the costs and effects are simplifications of the game).
    amnesty: {name: 'Amnesty for political prisoners', card: 'justice_policy', portfolios: ['justice'], klass: 'small', investment: false,
      beneficiaries: ['workers'], law: null, variants: {political: {price: 0, trust: 3, violence: 3}}},
    jury_courts: {name: 'Jury courts in political and press cases', card: 'justice_policy', portfolios: ['justice'], klass: 'large', investment: false,
      ongoing: true, beneficiaries: [], law: {title: 'Jury courts in political and press cases', programme: {institution: 1}},
      variants: {jury: {price: 1, democracy: 2}}},
    legal_aid: {name: 'Free legal advice for workers', card: 'justice_policy', portfolios: ['justice'], klass: 'small', investment: false,
      ongoing: true, beneficiaries: ['workers'], law: null, variants: {aid: {price: 1, union_trust: 5}}},
    civil_marriage: {name: 'Civil marriage and divorce', card: 'family_law', portfolios: ['justice'], klass: 'large', investment: false,
      beneficiaries: ['workers', 'new_middle'], law: {title: 'Civil marriage and divorce', programme: {church: 1}},
      variants: {civil: {price: 0, trust: 3, relations: {church: -8, pschd: -4}}}},
    women_rights: {name: 'Equal rights of women in civil law', card: 'family_law', portfolios: ['justice'], klass: 'large', investment: false,
      beneficiaries: ['new_middle'], law: {title: 'Equal rights of women in civil law', programme: {church: 1}},
      variants: {equal: {price: 0, trust: 2, democracy: 1, relations: {church: -4, pschd: -3}}}},
    // Z — 0.81 (the legislative initiative of PPS, 20 X 2026; P): the protection of tenants after the act of 11 IV 1924 (the PPS
    // motion of X 1925; the act of 27 III 1926 suspended the rises for nine months) and the old-age insurance of workers (a PPS
    // demand of 1924; introduced only in 1933). The courts apply the tenant law; no ministry card of PPS carries either.
    tenant_protection: {name: 'Protection of tenants', card: 'legislative_initiative', portfolios: ['justice'], klass: 'small', investment: false,
      ongoing: true, on_launch: 'operating', caretaker_allowed: true, beneficiaries: ['workers', 'unemployed', 'new_middle'], law: null,
      variants: {rent_freeze: {price: 0, relief_start: -3, relief: 1, business: 3},
        rent_suspension: {price: 0, relief_start: -2, relief: 0.5, months: 9, business: 1},
        // Z — 1.78 (P): the protection of flats of up to four rooms only.
        rent_small: {price: 0, relief_start: -2, relief: 0.75, business: 2}}},
    old_age_insurance: {name: 'Old-age insurance of workers', card: 'legislative_initiative', portfolios: ['labor'], klass: 'small', investment: false,
      ongoing: true, on_launch: 'operating', caretaker_allowed: true, beneficiaries: ['workers'], law: null,
      // Z — 0.94: the card “Benefits and Insurance” of Labour files the law of the full insurance itself (the initiative starts it by its bill).
      variants: {pension_all: {price: 2, relief_start: -2, business: 6, law: {title: 'Old-age insurance of workers', programme: {fiscal: 2}}},
        pension_industry: {price: 1, relief_start: -1, business: 3},
        // Z — 1.78 (P): the compromises of the debate — the pension from 65, and the white-collar employees first, without a subsidy.
        pension_65: {price: 1, relief_start: -1, business: 4},
        pension_white: {price: 0, relief_start: -1, business: 2, beneficiaries: ['new_middle']},
        // Z — 1.59 (the pair of etatism and reformism): one state institution of social insurance — cheaper than the separate funds and
        // better received by the workers, but the unions lose their say in the funds (their dissent +3 in industry and on the railways).
        pension_state: {price: 1, relief_start: -3, business: 6, union_dissent: 3,
          law: {title: 'One state institution of social insurance', programme: {fiscal: 2}}}}},
    // Z — 0.94 (the user's decisions of 24 X 2026): the card “Economic Democracy” of Industry and Trade (P). Works councils by a
    // law for the larger plants; the state credit of the cooperatives; the socialisation of coal mining, once in the game.
    works_councils: {name: 'Works councils', card: 'economic_democracy', portfolios: ['economic'], klass: 'small', investment: false,
      beneficiaries: ['workers'], law: {title: 'Works councils', programme: {fiscal: 1}},
      variants: {works_councils: {price: 0, relief: 3, union_trust: 5, business: 8}}},
    cooperative_credit: {name: 'State credit for the cooperatives', card: 'economic_democracy', portfolios: ['economic'], klass: 'small',
      investment: false, ongoing: true, on_launch: 'operating', beneficiaries: ['workers'], law: null,
      variants: {cooperative_credit: {price: 1, trust: 3, trust_lost: -3}}},
    mining_socialisation: {name: 'Socialisation of coal mining', card: 'economic_democracy', portfolios: ['economic'], klass: 'large',
      investment: true, beneficiaries: ['workers'], law: {title: 'Socialisation of coal mining', programme: {fiscal: 2}},
      variants: {socialise_mining: {price: 3, business: 25, lewica: -5, union_trust: 5}}},
    constitution: {name: 'Constitutional reform', card: 'constitution_project', portfolios: [], klass: 'constitutional', investment: true,
      beneficiaries: [], law: {constitutional: true},
      variants: {democratic_guarantees: {price: 1, programme: {institution: 2}},
        constructive_vonc: {price: 1, programme: {institution: 0}},
        presidential_arbitration: {price: 1, programme: {institution: -2}},
        // Z — 0.82: the motions of the constitutional debate that PPS can support besides the three reforms of 7.6.
        church_separation: {price: 1, programme: {institution: 1, church: 2}},
        // The referendum is a demand of "further democratisation" of the left (HISTORICAL_SOURCES.md): the democratisation of 7.6.
        referendum: {price: 1, programme: {institution: 2}},
        labour_chamber: {price: 1, programme: {institution: 2}},
        unicameral: {price: 1, programme: {institution: 2}}}},
  });

  const VARIANT_NAMES = Object.freeze({
    inspection: 'inspection and enforcement of working time', full: 'full protection', focused: 'focused on the most needy',
    limited: 'limited benefit', employment: 'quick employment of the unemployed', infrastructure: 'transport and infrastructure',
    housing: 'workers’ housing', public: 'public fund', banks: 'agreement with banks and industry', cooperative: 'cooperative financing',
    orders: 'orders for a threatened industry', compensated: 'parcelation with compensation', accelerated: 'accelerated parcelation with compensation',
    bank_credit: 'parcelation on the credit of the Państwowy Bank Rolny', german_estates: 'parcelation of the German estates first',
    gdynia: 'the port of Gdynia and the railway to the coast',
    expropriation: 'expropriation without compensation', advisory: 'advice, tools and cooperative modernisation',
    consolidation: 'voluntary consolidation of land', cooperative_processing_sales: 'cooperative processing and sales',
    rural_access: 'village schools', urban_worker_adult_access: 'education of the poor and adults in workers’ centres',
    secular: 'secular school with religious freedom', own_language: 'teaching in the own language', agreed_bilingual: 'agreed bilingualism',
    polish_dominance: 'dominance of the Polish language', conservation: 'limited conservation', restoration: 'wider restoration with public access',
    universities: 'universities and research', broadcasting: 'public broadcasting', training: 'training', prosecution: 'the pursuit of political violence',
    offices: 'minority languages in the offices', border: 'the eastern border', limits: 'limits on confiscation',
    political: 'political prisoners', jury: 'jury courts', aid: 'legal advice', civil: 'civil marriage and divorce', equal: 'equal rights',
    rapid_cuts: 'rapid stabilisation with cuts', protected: 'stabilisation with protections and a burden on wealth', gradual: 'gradual limitation of emission',
    collection: 'better tax collection', democratic_guarantees: 'democratic guarantees', constructive_vonc: 'constructive vote of no confidence',
    presidential_arbitration: 'presidential arbitration', rescue: 'a conditional credit restoring its lost capacity',
    consultative: 'information and consultation', decision_rights: 'co-decision on mass dismissals and the wage rules',
    professionalization: 'professionalisation and subordination to lawful authorities', far_right: 'violence of the far right',
    communist: 'violence of the communists', protection: 'protection of a named gathering or institution', autonomy: 'the execution of the act of 26 IX 1922 on the voivodeship self-government',
    civilian_oversight: 'full civilian oversight', personnel_changes: 'lawful changes of personnel', limited_reform: 'a limited reform',
    limited_redress: 'the review of a named abuse', industry_only: 'inspection in large industry only',
    regional_sejm: 'autonomy of Eastern Galicia with a regional diet', employment_small: 'a smaller programme of employment',
    housing_coop: 'cooperative houses on state credit', rent_freeze: 'no further rent rises and protection against eviction',
    rent_suspension: 'rent rises suspended for nine months', housing_tax: 'town houses for workers paid by a tax on large flats',
    rent_small: 'the protection of flats of up to four rooms', pension_65: 'the pension from 65', pension_white: 'the insurance of the white-collar employees',
    pension_all: 'insurance of all workers', pension_state: 'one state institution of social insurance', pension_industry: 'insurance of the workers of large industry and the railways',
    works_councils: 'works councils in the larger plants', cooperative_credit: 'state credit for the cooperatives', socialise_mining: 'socialisation of coal mining',
    church_separation: 'the separation of the Church and the state', referendum: 'the popular referendum',
    labour_chamber: 'a Chamber of Labour in place of the Senate', unicameral: 'one chamber: the abolition of the Senate',
  });
  // 11.7: the prepared public control of an enterprise, once per plant.
  const PUBLIC_CONTROL_BUSINESS = 15;
  // Z — 0.94 (decision 2A of 24 X 2026; P): the costs of the Labour and investment options that had none but the budget.
  const COLLECTIVE_BUSINESS = 3, DEROGATION_LEWICA = 3, BANKS_LEWICA = 4;
  // Z — 0.97 (decision 1 of the sketch of 7 XI 2026; P): PSL Piast welcomes the preference for Polish settlers.
  const SETTLERS_PIAST = 5;

  const HERITAGE_OBJECTS = Object.freeze({wawel: 'Wawel', zamek: 'the Royal Castle in Warsaw'});

  // ---- Polish names (decision 2A) and the Polish display of texts the records keep in English (decision 5A) ------

  const PROJECT_NAMES_PL = Object.freeze({labor_inspection: 'Inspekcja pracy i czas pracy', worker_protection: 'Zasiłki dla bezrobotnych',
    public_works: 'Roboty publiczne', credit_instrument: 'Program tańszego kredytu', orders: 'Zamówienia publiczne dla przemysłu',
    land_program: 'Reforma rolna', agriculture_development: 'Modernizacja rolnictwa', education_program: 'Szkoły i oświata dorosłych',
    minority_schools: 'Prawa językowe i szkoły mniejszości', heritage: 'Odnowa zabytku', currency_reform: 'Reforma walutowa',
    science: 'Wsparcie nauki i uniwersytetów', radio: 'Publiczne radio', police_training: 'Szkolenie policji',
    official_languages: 'Języki mniejszości w urzędach', border_protection: 'Ochrona granicy wschodniej', press_law: 'Ograniczenie konfiskat prasy',
    amnesty: 'Amnestia dla więźniów politycznych', jury_courts: 'Sądy przysięgłych w sprawach politycznych i prasowych',
    legal_aid: 'Bezpłatne porady prawne dla robotników', civil_marriage: 'Śluby cywilne i rozwody', women_rights: 'Równe prawa kobiet w prawie cywilnym',
    collection: 'Lepszy pobór podatków', plant_rescue: 'Ratowanie zakładu', enterprise_representation: 'Przedstawicielstwo robotników w zakładzie',
    police_professionalization: 'Profesjonalizacja policji', police_investigation: 'Śledztwo w wymienionej sprawie',
    police_protection: 'Ochrona zgromadzenia albo instytucji', limited_autonomy: 'Ograniczona autonomia administracyjna i kulturalna',
    army_control: 'Cywilna kontrola nad wojskiem', justice_review: 'Rewizja wymienionego nadużycia', constitution: 'Reforma konstytucyjna',
    tenant_protection: 'Ochrona lokatorów', old_age_insurance: 'Ubezpieczenie robotników na starość', works_councils: 'Rady zakładowe',
    cooperative_credit: 'Kredyt państwa dla spółdzielni', mining_socialisation: 'Uspołecznienie górnictwa węglowego'});
  const VARIANT_NAMES_PL = Object.freeze({
    inspection: 'inspekcja i egzekwowanie czasu pracy', full: 'pełne zasiłki', focused: 'zasiłki dla najbardziej potrzebujących',
    limited: 'ograniczony zasiłek', employment: 'szybkie zatrudnienie bezrobotnych', infrastructure: 'transport i infrastruktura',
    housing: 'mieszkania robotnicze', public: 'fundusz publiczny', banks: 'porozumienie z bankami i przemysłem', cooperative: 'finansowanie spółdzielcze',
    orders: 'zamówienia dla zagrożonego przemysłu', compensated: 'parcelacja z odszkodowaniem', accelerated: 'przyspieszona parcelacja z odszkodowaniem',
    bank_credit: 'parcelacja na kredyt Państwowego Banku Rolnego', german_estates: 'parcelacja zaczynająca się od majątków niemieckich',
    gdynia: 'port w Gdyni i kolej na Wybrzeże',
    expropriation: 'wywłaszczenie bez odszkodowania', advisory: 'doradztwo, narzędzia i modernizacja spółdzielcza',
    consolidation: 'dobrowolna komasacja gruntów', cooperative_processing_sales: 'spółdzielcze przetwórstwo i sprzedaż',
    rural_access: 'szkoły wiejskie', urban_worker_adult_access: 'oświata ubogich i dorosłych w ośrodkach robotniczych',
    secular: 'szkoła świecka z wolnością religijną', own_language: 'nauczanie we własnym języku', agreed_bilingual: 'uzgodniona dwujęzyczność',
    polish_dominance: 'dominacja języka polskiego', conservation: 'ograniczona konserwacja', restoration: 'szersza restauracja z dostępem publicznym',
    universities: 'uczelnie i badania', broadcasting: 'radiofonia publiczna', training: 'szkolenie', prosecution: 'ściganie przemocy politycznej',
    offices: 'języki mniejszości w urzędach', border: 'granica wschodnia', limits: 'ograniczenie konfiskat',
    political: 'więźniowie polityczni', jury: 'sądy przysięgłych', aid: 'porady prawne', civil: 'śluby cywilne i rozwody', equal: 'równe prawa',
    rapid_cuts: 'szybka stabilizacja z cięciami', protected: 'stabilizacja z zasiłkami i obciążeniem majątku', gradual: 'stopniowe ograniczanie emisji',
    collection: 'lepszy pobór podatków', democratic_guarantees: 'gwarancje demokratyczne', constructive_vonc: 'konstruktywne wotum nieufności',
    presidential_arbitration: 'arbitraż prezydencki', rescue: 'warunkowy kredyt przywracający utracone moce',
    consultative: 'informacja i konsultacja', decision_rights: 'współdecydowanie o masowych zwolnieniach i zasadach płac',
    professionalization: 'profesjonalizacja i podporządkowanie legalnym władzom', far_right: 'przemoc skrajnej prawicy',
    communist: 'przemoc komunistów', protection: 'ochrona wymienionego zgromadzenia albo instytucji', autonomy: 'wykonanie ustawy z 26 IX 1922 o samorządzie wojewódzkim',
    civilian_oversight: 'pełny nadzór cywilny', personnel_changes: 'legalne zmiany personalne', limited_reform: 'ograniczona reforma',
    limited_redress: 'rewizja wymienionego nadużycia', industry_only: 'inspekcja tylko w wielkim przemyśle',
    regional_sejm: 'autonomia Galicji Wschodniej z sejmem krajowym', employment_small: 'mniejszy program zatrudnienia',
    housing_coop: 'domy spółdzielcze z kredytem państwa', rent_freeze: 'bez dalszych podwyżek czynszu i z ochroną przed eksmisją',
    rent_suspension: 'podwyżki czynszu zawieszone na dziewięć miesięcy', housing_tax: 'miejskie domy robotnicze z podatku od wielkich mieszkań',
    rent_small: 'ochrona mieszkań do czterech izb', pension_65: 'emerytura od 65 lat', pension_white: 'ubezpieczenie pracowników umysłowych',
    pension_all: 'ubezpieczenie wszystkich robotników', pension_state: 'jedna państwowa instytucja ubezpieczeń społecznych',
    pension_industry: 'ubezpieczenie robotników wielkiego przemysłu i kolei',
    works_councils: 'rady zakładowe w większych zakładach', cooperative_credit: 'kredyt państwa dla spółdzielni', socialise_mining: 'uspołecznienie górnictwa węglowego',
    church_separation: 'rozdział Kościoła od państwa', referendum: 'referendum ludowe', labour_chamber: 'Izba Pracy w miejsce Senatu',
    unicameral: 'jedna izba: zniesienie Senatu',
  });
  // Wawel and the Royal Castle in the cases the sentences need: 'Wawel', 'konserwacja Wawelu', 'prace przy Wawelu'.
  const HERITAGE_OBJECTS_PL = Object.freeze({wawel: {nom: 'Wawel', gen: 'Wawelu', loc: 'Wawelu', acc: 'Wawel'},
    zamek: {nom: 'Zamek Królewski w Warszawie', gen: 'Zamku Królewskiego w Warszawie', loc: 'Zamku Królewskim w Warszawie', acc: 'Zamek Królewski w Warszawie'}});
  const projectName = typeId => L(PROJECT_TYPES[typeId].name, PROJECT_NAMES_PL[typeId]);
  const variantName = variantId => L(VARIANT_NAMES[variantId], VARIANT_NAMES_PL[variantId]);
  const heritageName = (object, form) => L(HERITAGE_OBJECTS[object], HERITAGE_OBJECTS_PL[object][form || 'nom']);
  const portfolioShort = key => L(PORTFOLIO_SHORT[key], PORTFOLIO_SHORT_PL[key]);

  // ---- Financing instruments (11.9; card 8.3) -------------------------------------------------------

  // position: the fiscal position of the instrument on the scale of 8.1 (cuts −2 … burden on wealth +2); tax: a change of
  // tax_level by one level. Z — 1.01: pool — the units it brings to the pool at once (P); months — how long it stays in force,
  // with no second one meanwhile; repay — what a loan takes back from the pool after its months.
  const INSTRUMENTS = Object.freeze({
    // Z — 1.94 (decision 11A of 13 XII 2026; P): the taxes on wealth raise the displeasure of the industrialists clearly, so two or three of
    // them stop investment (the warning at 40, the stop at 60, from the opening 10); see PROPERTY_RIGHT for the right and the relations.
    progressive: {name: 'progressive tax on high incomes and wealth', position: 2, law: true, tax: 1, pool: 2, incidence: 'progressive', business: 15, lewica: -3},
    // Z — 0.81 (decision 4B): the limited variant of the legislative initiative and its later raise to the full tax; not on card 8.3.
    progressive_top: {name: 'tax on the highest incomes only, without wealth', position: 1, law: true, tax: 0.5, pool: 1, incidence: 'progressive', business: 8, lewica: -1},
    progressive_raise: {name: 'progressive tax raised to incomes and wealth', position: 2, law: true, tax: 0.5, pool: 1, incidence: 'progressive', business: 8, lewica: -2},
    wealth_tax: {name: 'extraordinary wealth tax', position: 2, law: true, pool: 3, months: 6, business: 20},
    // Z — 1.78 (P): the compromises of the debate on the bill on the progressive tax — a levy on wealth paid once, and the tax given to
    // cheaper salt, sugar and matches (the indirect taxes fall by as much as it brings, so the budget gains nothing); not on card 8.3.
    levy: {name: 'one-off levy on wealth', position: 1, law: true, pool: 3, months: 12, business: 10},
    progressive_relief: {name: 'progressive tax for cheaper salt, sugar and matches', position: 2, law: true, incidence: 'progressive', business: 15, lewica: -3},
    indirect: {name: 'indirect taxes', position: -1, law: true, tax: 1, pool: 2, incidence: 'indirect', lewica: 3,
      pending: {system: 'grievance', stage: 7, value: 3, recipients: 'poor recipients'}},
    // Z — 2.45 (approved on 1 I 2027; PL-CARDS-2.45): the „broader tax base” is now the turnover tax of 1925, paid by shops, workshops and
    // factories; the land tax is new. Each tax raises the level by one; in January it brings one unit more and then the level falls back
    // (PolishEconomy.settleYearTaxes). Only the tax on the rich stays. The numbers are game values (P).
    broad: {name: 'turnover tax', position: 0, law: true, tax: 1, pool: 2, incidence: 'broad', business: 4, voters: ['old_middle'],
      pending: {system: 'grievance', stage: 7, value: 3, recipients: 'the middle class covered'}},
    land_tax: {name: 'land tax', position: 0, law: true, tax: 1, pool: 2, incidence: 'broad', voters: ['rural'], agrarian: 5,
      relations: {psl_piast: -3, psl_wyzwolenie: -3}},
    customs: {name: 'fiscal customs duties', position: -1, law: true, pool: 1, months: 6,
      shocks: [{channel: 'price', value: 1, months: 2}, {channel: 'credit', value: 3, months: 6}]},
    loan: {name: 'domestic investment loan', position: 0, law: true, pool: 3, months: 12, repay: 2, min_credit: 40},
    admin_cuts: {name: 'cuts in named administrative spending', position: -1, law: false, pool: 1, months: 6,
      pending: {system: 'grievance', stage: 7, value: 4, recipients: 'the public employees named'}},
    benefit_cut: {name: 'cut of the unemployment benefit', position: -2, law: true, pool: 1, lewica: 8},
    emission: {name: 'emission financing', position: 0, law: true, pool: 2, months: 3},
    coinage: {name: 'transitional coinage', position: 0, law: true, pool: 1, months: 3},
  });
  const INSTRUMENT_NAMES_PL = Object.freeze({progressive: 'progresywny podatek od wysokich dochodów i majątku',
    progressive_top: 'podatek tylko od najwyższych dochodów, bez majątku', progressive_raise: 'podatek progresywny rozszerzony na dochody i majątek',
    wealth_tax: 'nadzwyczajny podatek majątkowy', levy: 'jednorazowa danina od majątku', progressive_relief: 'podatek progresywny na tańszą sól, cukier i zapałki', indirect: 'podatki pośrednie', broad: 'podatek obrotowy', land_tax: 'podatek gruntowy',
    customs: 'cła fiskalne', loan: 'wewnętrzna pożyczka inwestycyjna', admin_cuts: 'cięcia wydatków administracyjnych',
    benefit_cut: 'cięcie zasiłku dla bezrobotnych', emission: 'finansowanie emisją', coinage: 'przejściowa emisja bilonu'});
  const instrumentName = kind => L(INSTRUMENTS[kind].name, INSTRUMENT_NAMES_PL[kind] || INSTRUMENTS[kind].name);

  // Titles of laws, reasons of a stopped project or a failed law and other texts the records keep in English: their
  // Polish form on the screen (decision 5A). Composite titles are read back from their English parts.
  const LAW_TITLES_PL = Object.freeze({'Enforcement of working time': 'Egzekwowanie czasu pracy', 'Execution of the land reform': 'Wykonanie reformy rolnej',
    'Voluntary consolidation of land': 'Dobrowolna komasacja gruntów', 'Secular school with religious freedom': 'Szkoła świecka z wolnością religijną',
    'Minority languages in the offices': 'Języki mniejszości w urzędach', 'Limits on the confiscation of the press': 'Ograniczenie konfiskat prasy',
    'Jury courts in political and press cases': 'Sądy przysięgłych w sprawach politycznych i prasowych', 'Civil marriage and divorce': 'Śluby cywilne i rozwody',
    'Equal rights of women in civil law': 'Równe prawa kobiet w prawie cywilnym',
    'Currency reform': 'Reforma walutowa', 'Workers’ co-decision in a public plant': 'Współdecydowanie robotników w zakładzie publicznym',
    'Limited administrative and cultural autonomy': 'Ograniczona autonomia administracyjna i kulturalna',
    'Civilian oversight of the army': 'Cywilny nadzór nad wojskiem', 'A limited reform of the command of the army': 'Ograniczona reforma dowodzenia wojskiem',
    'Constitutional reform': 'Reforma konstytucyjna', 'Cut of the unemployment benefit': 'Cięcie zasiłku dla bezrobotnych',
    'Old-age insurance of workers': 'Ubezpieczenie robotników na starość', 'Works councils': 'Rady zakładowe',
    'Socialisation of coal mining': 'Uspołecznienie górnictwa węglowego'});
  const STORED_PL = Object.freeze({
    'The Sejm rejected the law; the preparation is kept.': 'Sejm odrzucił ustawę; przygotowanie zostaje zachowane.',
    'the law has not yet taken effect': 'ustawa jeszcze nie weszła w życie', 'there is no cabinet': 'nie ma gabinetu',
    'the caretaker cabinet continues only the current payments': 'gabinet tymczasowy kontynuuje tylko bieżące płatności',
    'Stopped: the budget is below −5 B.': 'Wstrzymano z braku pieniędzy w budżecie.',
    'Limited to half: the budget is below −2 B.': 'Z braku pieniędzy w budżecie tylko w połowie.',
    'no quorum in the Sejm': 'brak kworum w Sejmie', 'no majority in the Sejm': 'brak większości w Sejmie',
    'the Senate is not yet constituted': 'Senat jeszcze się nie ukonstytuował', 'the Sejm that passed it has ended': 'Sejm, który ją uchwalił, zakończył kadencję',
    'no two-thirds majority in the Senate': 'brak większości dwóch trzecich w Senacie',
    'the Sejm accepted the Senate’s rejection': 'Sejm przyjął odrzucenie ustawy przez Senat',
    'neither majority for the Senate’s amendments nor 11/20 against them': 'nie było większości ani za poprawkami Senatu, ani 11/20 przeciw nim',
    'the self-government of the area': 'samorząd obszaru', 'a public board under Industry and Trade': 'zarząd publiczny podległy resortowi Przemysłu i Handlu',
  });
  const VARIANT_BY_NAME = Object.freeze(Object.keys(VARIANT_NAMES).reduce((map, id) => Object.assign(map, {[VARIANT_NAMES[id]]: id}), {}));
  // „a broader tax base”: the name of the turnover tax in the laws of a save from before 2.45.
  const INSTRUMENT_BY_NAME = Object.freeze(Object.keys(INSTRUMENTS).reduce((map, id) => Object.assign(map, {[INSTRUMENTS[id].name]: id}), {'a broader tax base': 'broad'}));
  const PROJECT_BY_NAME = Object.freeze(Object.keys(PROJECT_TYPES).reduce((map, id) => Object.assign(map, {[PROJECT_TYPES[id].name]: id}), {}));
  const instrumentListPl = text => text.split(', ').map(name => INSTRUMENT_BY_NAME[name] ? INSTRUMENT_NAMES_PL[INSTRUMENT_BY_NAME[name]] : name).join(', ');
  const titlePl = text => LAW_TITLES_PL[text] || (PROJECT_BY_NAME[text] ? PROJECT_NAMES_PL[PROJECT_BY_NAME[text]] : null);
  function storedProjectText(text) {
    if (STORED_PL[text]) return STORED_PL[text];
    if (titlePl(text)) return titlePl(text);
    const kind = INSTRUMENT_BY_NAME[text.charAt(0).toLowerCase() + text.slice(1)];
    if (kind) return capital(INSTRUMENT_NAMES_PL[kind]);
    let m = /^Constitutional reform: (.+)$/.exec(text);
    if (m && VARIANT_BY_NAME[m[1]]) return 'Reforma konstytucyjna: ' + VARIANT_NAMES_PL[VARIANT_BY_NAME[m[1]]];
    m = /^Fiscal package: (.+)$/.exec(text);
    if (m) return 'Pakiet fiskalny: ' + instrumentListPl(m[1]);
    m = /^Public control of the (.+)$/.exec(text);
    if (m) return 'Kontrola publiczna: ' + rules.storedText(m[1]);
    m = /^Protection of the unemployed \((full|limited) variant\)$/.exec(text);
    if (m) return 'Ochrona bezrobotnych (wariant ' + (m[1] === 'full' ? 'pełny' : 'ograniczony') + ')';
    m = /^(.+) \(([^()]+)\)( with (.+))?$/.exec(text);
    if (m && titlePl(m[1]) && VARIANT_BY_NAME[m[2]]) {
      return titlePl(m[1]) + ' (' + VARIANT_NAMES_PL[VARIANT_BY_NAME[m[2]]] + ')' + (m[4] ? ' wraz z: ' + instrumentListPl(m[4]) : '');
    }
    m = /^Stopped: (.+)\.$/.exec(text);
    if (m) return 'Wstrzymany: ' + (STORED_PL[m[1]] || m[1]) + '.';
    m = /^The law failed \((.+)\); the preparation is kept\.$/.exec(text);
    if (m) return 'Ustawa upadła (' + (STORED_PL[m[1]] || m[1]) + '); przygotowanie zostaje zachowane.';
    return undefined;
  }
  rules.registerStoredText(storedProjectText);
  const REGRESSIVE = Object.freeze(['indirect', 'broad', 'land_tax', 'customs', 'admin_cuts', 'benefit_cut']);

  // The instrument of this kind that is still running at t (a loan until its service ends).
  function runningInstrument(E, kind, t) {
    return E.policies.filter(policy => policy.kind === kind && policy.status !== 'cancelled' &&
      (policy.budget_schedule && policy.budget_schedule.length ? policy.budget_schedule.some(w => t < (w.to === null ? Infinity : w.to)) :
        (policy.ends_at === null || policy.ends_at === undefined || t < policy.ends_at)) && policy.starts_at <= t + 1)[0] || null;
  }

  const FULL_WEALTH_TAXES = Object.freeze(['progressive', 'progressive_raise', 'progressive_relief']);
  // Why one instrument cannot be adopted now; '' when it can.
  function instrumentBlocked(Q, kind) {
    const S = Q.S, E = S.economy, t = Q.time, spec = INSTRUMENTS[kind];
    if (!spec) return L('Unknown instrument.', 'Nieznany instrument.');
    // Z — 2.45: the tax on the rich stays for good, so it is not brought in twice.
    if (kind === 'progressive' && E.policies.some(p => FULL_WEALTH_TAXES.indexOf(p.kind) >= 0 && p.status !== 'cancelled')) return L('The tax on the rich is already in force.', 'Podatek od bogatych już obowiązuje.');
    if (spec.tax && E.tax_level >= 3) return L('The tax level is already at its maximum of 3.', 'Podatki są już tak wysokie, jak tylko się da.');
    if (kind === 'wealth_tax' && runningInstrument(E, 'wealth_tax', t)) return L('The wealth tax is already in force; an extension needs its end.', 'Podatek majątkowy już obowiązuje; przedłużenie wymaga jego wygaśnięcia.');
    if (kind === 'customs' && runningInstrument(E, 'customs', t)) return L('The fiscal duties are still in force.', 'Cła fiskalne nadal obowiązują.');
    if (kind === 'admin_cuts' && runningInstrument(E, 'admin_cuts', t)) return L('The administrative cuts are still in force.', 'Cięcia administracyjne nadal obowiązują.');
    if (kind === 'loan') {
      if (E.credit < spec.min_credit) return L('Credit is below 40: the financiers do not agree to a loan.', 'Kredyt państwa jest zbyt słaby: finansiści nie zgadzają się na pożyczkę.');
      if (runningInstrument(E, 'loan', t)) return L('The previous loan is still being serviced.', 'Poprzednia pożyczka jest nadal spłacana.');
    }
    if (kind === 'benefit_cut') {
      const protection = operatingProtection(S);
      if (!protection) return L('There is no benefit to cut.', 'Nie ma zasiłku do obcięcia.');
      if (protection.variant === 'limited') return L('The benefit is already limited.', 'Zasiłek jest już ograniczony.');
    }
    if (kind === 'emission') {
      if (E.currency_regime === 'zloty') return L('After the złoty the Treasury has no ordinary emission.', 'Po wprowadzeniu złotego Skarb nie ma zwykłej emisji.');
      if (runningInstrument(E, 'emission', t)) return L('An emission limit is already authorised.', 'Limit emisji jest już zatwierdzony.');
    }
    if (kind === 'coinage') {
      if (E.currency_regime !== 'zloty') return L('Transitional coinage exists only after the stabilisation.', 'Przejściowa emisja bilonu jest możliwa dopiero po stabilizacji.');
      if (runningInstrument(E, 'coinage', t)) return L('The coinage is still in force; it can be renewed after it expires.', 'Emisja bilonu nadal obowiązuje; można ją odnowić po jej wygaśnięciu.');
    }
    return '';
  }

  // The fiscal position of a package: the rounded mean of its instruments (P).
  function packagePosition(kinds, fallback) {
    const positions = kinds.map(kind => INSTRUMENTS[kind].position);
    if (!positions.length) return fallback === undefined ? 0 : fallback;
    return clip(Math.round(positions.reduce((n, p) => n + p, 0) / positions.length), -2, 2);
  }

  // Z — 1.01: the emission of the Treasury prints 2 points a month for its three months (P).
  const EMISSION_POINTS = 2;
  // P (Z — 1.01): what a better tax collection brings to the pool at its first effect.
  const COLLECTION_REVENUE = 2;
  function emissionPoints() {
    return EMISSION_POINTS;
  }

  // Z — 1.94 (decisions 4B and 11A of 13 XII 2026; P): a tax on wealth that PPS answers for (its Treasury, its bill or its vote) stirs the
  // right and turns the National and the Christian Democrats against us.
  const PROPERTY_RIGHT = Object.freeze({
    progressive: {right: 10, zln: -5, pschd: -3}, progressive_relief: {right: 10, zln: -5, pschd: -3}, wealth_tax: {right: 10, zln: -5, pschd: -3},
    progressive_top: {right: 5, zln: -3, pschd: -2}, progressive_raise: {right: 5, zln: -3, pschd: -2}, levy: {right: 5, zln: -3, pschd: -2}});
  // Z — 1.94 (decision 4B; P): the expropriation of the estates without compensation and a plant under public control stir the right too.
  const LAND_RIGHT = Object.freeze({expropriation: 15});
  const PUBLIC_CONTROL_RIGHT = 10;
  function propertyReaction(Q, spec, cause) {
    const pol = politicsModule();
    if (spec.right && pol) pol.rightMobilise(Q, spec.right, cause);
    for (const actor of ['zln', 'pschd']) if (spec[actor]) government.changeRelation(Q, actor, spec[actor], cause);
  }

  // Applying an instrument from its effective month (11.9): one record per instrument, the tax level as
  // the only source of ordinary taxes, the business reaction once per record (11.7).
  function applyInstrument(Q, kind, m, context) {
    const S = Q.S, E = S.economy, spec = INSTRUMENTS[kind], ctx = context || {};
    const id = 'pol-' + kind + '-' + (E.policies.length + 1) + '-t' + m;
    const policy = {id: id, kind: kind, variant: ctx.variant || null, authorization_id: ctx.law_id || null, starts_at: m, ends_at: null,
      budget_schedule: [], emission_points: 0, beneficiaries: [], effects_applied: [], sponsor: ctx.sponsor || 'cabinet', status: 'active'};
    // Z — 2.09 (P5A of 27 XII 2026): PPS answers for the instrument (its Treasury, its bill or its vote in a cabinet with its ministers).
    if (ctx.pps_answers) policy.pps = true;
    if (spec.tax) {
      E.tax_level = clip(E.tax_level + spec.tax, -3, 3);
      E.tax_incidence = spec.incidence;
    }
    // Z — 1.01: the instrument fills the pool once, at once, and stays in force for its months; a loan is repaid after them.
    if (spec.months) policy.ends_at = m + spec.months;
    if (kind === 'emission') policy.emission_points = ctx.points || EMISSION_POINTS;
    if (kind === 'coinage') policy.emission_points = 1;
    if (spec.pool) economy.changePool(S, spec.pool, m, id, capital(spec.name), capital(INSTRUMENT_NAMES_PL[kind] || spec.name));
    if (spec.repay) {
      economy.schedulePool(S, {id: id + ':repay', at: m + spec.months, value: -spec.repay, en: 'Repayment of the ' + spec.name,
        pl: 'Spłata: ' + (INSTRUMENT_NAMES_PL[kind] || spec.name)});
    }
    for (const shock of spec.shocks || []) {
      economy.addShock(E, {id: id + ':' + shock.channel, channel: shock.channel, value: shock.value, starts_at: m, ends_at: m + shock.months});
    }
    if (kind === 'benefit_cut') {
      const protection = operatingProtection(S);
      if (protection) {
        const scope = protection.scope || 1;
        protection.variant = 'limited';
        protection.price_B = PROJECT_TYPES.worker_protection.variants.limited.price * scope;
        protection.history.push({t: m, kind: 'benefit_cut', policy_id: id});
        policy.project_id = protection.id;
      }
    }
    if (spec.business) economy.changeBusinessPressure(S, spec.business, id, m, kind);
    if (ctx.pps_answers && PROPERTY_RIGHT[kind]) propertyReaction(Q, PROPERTY_RIGHT[kind], 'instrument:' + kind);
    // Z — 2.45: the land tax strains the countryside and, when PPS answers for it, our relations with the peasant parties; the payers of a tax in
    // a package of a cabinet that PPS backed turn away from it (on the card of the Treasury UNPOPULAR does the same).
    if (spec.agrarian) S.society.agrarian_pressure = clip(S.society.agrarian_pressure + spec.agrarian, 0, 100);
    if (ctx.pps_answers) for (const actor of Object.keys(spec.relations || {})) government.changeRelation(Q, actor, spec.relations[actor], 'instrument:' + kind);
    if (ctx.pps_answers && ctx.package && spec.voters && electorate.hasCells(S)) {
      electorate.shiftPps(S, electorate.filterOfList(spec.voters), -REFORM_SUPPORT.unpopular);
      electorate.writeClassMirrors(Q);
    }
    // Z — 1.94 (decision 9): the unions hold a cut of the benefit and indirect taxes against a cabinet with PPS.
    if ((kind === 'benefit_cut' || kind === 'indirect') && unionsModule() && unionsModule().unionDiscontent) {
      unionsModule().unionDiscontent(Q, unionsModule().UNION_MOOD[kind], kind);
    }
    // Faction reactions of 11.9 apply when PPS answers for the instrument (its Treasury or its vote).
    if (spec.lewica && ctx.pps_answers) {
      // Stage 5: the reaction keeps its cause; the policy of a cabinet PPS belongs to can be left (decision 3).
      government.factionReaction(Q, 'lewica', {dissent: spec.lewica}, {id: 'instrument:' + id, kind: 'cabinet_policy',
        reverse: spec.lewica > 0 ? government.cabinetPolicyReverse(S) : null});
      // Z — 1.98 (outline §3.5): the trade unionists of chapter III want no cuts either; the same demand to leave the cabinet.
      const unionists = S.actors.pps.factions && S.actors.pps.factions.zwiazkowcy;
      if (spec.lewica > 0 && unionists && !unionists.spent) {
        government.factionReaction(Q, 'zwiazkowcy', {dissent: spec.lewica}, {id: 'instrument:' + id + ':zwiazkowcy', kind: 'cabinet_policy',
          reverse: government.cabinetPolicyReverse(S)});
      }
    }
    if (spec.pending) policy.pending_effects = [Object.assign({id: id + ':' + spec.pending.system}, spec.pending)];
    E.policies.push(policy);
    S.history.reasons.push({t: m, kind: 'instrument', policy_id: id, instrument: kind, sponsor: policy.sponsor});
    checkConstraints(Q, 'fiscal', spec.position, {instrument: kind, sponsor: policy.sponsor});
    programmeReaction(Q, ['instrument:' + kind], id, {kind: 'instrument', instrument: kind}, m, !!ctx.pps_answers);
    return policy;
  }

  // ---- The economic programme of PPS in practice (Z — 0.57) ------------------------------------------

  // Item 5 of the play notes of 5 X 2026, the option "campaigns and voters' reactions" approved by the user: each priority
  // of the programme of PPS (its card left the game in 1.66) names the groups it serves, the measures that match it and those that
  // contradict it. A gameplay simplification, not a historical record: the groups and the measures read the priority's name.
  // A measure is named by its keys: project:<type>, project:<type>:<variant>, instrument:<kind> or law:<kind>.
  const PROGRAMME_LINKS = Object.freeze({
    stabilisation_with_protection: {serves: ['workers', 'unemployed', 'new_middle'],
      matches: ['project:worker_protection', 'project:currency_reform:protected', 'project:currency_reform:gradual'],
      contrary: ['instrument:benefit_cut', 'project:currency_reform:rapid_cuts']},
    public_works: {serves: ['unemployed', 'workers'],
      matches: ['project:public_works', 'project:orders', 'project:plant_rescue'],
      contrary: ['project:currency_reform:rapid_cuts']},
    wealth_and_investment: {serves: ['workers', 'old_middle'],
      matches: ['instrument:progressive', 'instrument:wealth_tax', 'instrument:loan', 'project:credit_instrument:public',
        'project:credit_instrument:cooperative'],
      contrary: ['instrument:indirect']},
    socialisation: {serves: ['workers'], matches: ['law:public_control', 'project:enterprise_representation:decision_rights'], contrary: []},
    agrarian_labour: {serves: ['rural'], matches: ['project:land_program', 'project:agriculture_development'], contrary: []},
    cooperatives_housing: {serves: ['workers', 'rural', 'new_middle'],
      matches: ['project:public_works:housing', 'project:credit_instrument:cooperative', 'project:agriculture_development:cooperative_processing_sales'],
      contrary: []},
  });
  const PROGRAMME_REACTION = 1;
  const PROGRAMME_LOG_SIZE = 6;

  // Z — 1.66 (decision 6A of 5 XII 2026): the economic programme left the game, so no priority works, also in an old save that has some
  // (until 1.65: S.actors.pps.strategy.economic_priorities).
  const programmeOf = () => [];

  // The cells the present programme serves (for the campaigns of PolishParty), or null without a programme.
  function programmeFilter(S) {
    const labels = [];
    for (const id of programmeOf(S)) for (const label of (PROGRAMME_LINKS[id] || {serves: []}).serves) if (labels.indexOf(label) < 0) labels.push(label);
    return electorate.filterOfList(labels);
  }

  function programmeServes(S) {
    const labels = [];
    for (const id of programmeOf(S)) for (const label of (PROGRAMME_LINKS[id] || {serves: []}).serves) if (labels.indexOf(label) < 0) labels.push(label);
    return labels;
  }

  // A matching measure taking effect while PPS governs or supports the cabinet: its groups +1 pp for PPS; a contrary measure
  // taking effect with the votes of PPS: −1 pp. Once per measure and priority; the last six reactions are kept for the card.
  function programmeReaction(Q, keys, measureId, entry, m, ppsVoted) {
    const S = Q.S;
    const priorities = programmeOf(S);
    if (!priorities.length || !electorate.hasCells(S)) return [];
    const governs = ['member', 'supporter'].indexOf(government.ppsStance(S)) >= 0;
    const done = S.actors.pps.applied || (S.actors.pps.applied = []);
    const reactions = [];
    for (const id of priorities) {
      const link = PROGRAMME_LINKS[id];
      if (!link) continue;
      const sign = governs && link.matches.some(k => keys.indexOf(k) >= 0) ? 1 : ppsVoted && link.contrary.some(k => keys.indexOf(k) >= 0) ? -1 : 0;
      const key = 'programme:' + id + ':' + measureId;
      if (!sign || done.indexOf(key) >= 0) continue;
      done.push(key);
      const filter = electorate.filterOfList(link.serves);
      for (const cell of S.society.cells.filter(filter)) {
        if (sign > 0) electorate.gainForPps(cell, PROGRAMME_REACTION, S.society.parties);
        else electorate.lossForPps(cell, PROGRAMME_REACTION, S.society.parties);
      }
      const log = S.actors.pps.programme_log || (S.actors.pps.programme_log = []);
      log.push(Object.assign({t: m, priority: id, sign: sign}, entry));
      if (log.length > PROGRAMME_LOG_SIZE) log.splice(0, log.length - PROGRAMME_LOG_SIZE);
      S.history.reasons.push({t: m, kind: 'programme_reaction', priority: id, measure_id: measureId, sign: sign});
      reactions.push({priority: id, sign: sign});
    }
    if (reactions.length) electorate.writeClassMirrors(Q);
    return reactions;
  }

  // ---- Rules of agreements against a contrary decision (decision 3 of stage 4; 9.2) ----------------

  // P: a fiscal decision contradicts an agreed position on the other side of zero (q ≥ 1 and p ≤ −1,
  // q ≤ −1 and p ≥ 1) or, for a shared burden (q = 0), a cut of benefits (p = −2). A secular school
  // contradicts an agreed religious compromise (church ≤ 0). A discriminating rule contradicts legal equality.
  function contradicts(topic, agreed, position) {
    if (topic === 'fiscal') return (agreed >= 1 && position <= -1) || (agreed <= -1 && position >= 1) || (agreed === 0 && position <= -2);
    if (topic === 'church') return agreed <= 0 && position >= 1;
    if (topic === 'land') return agreed < 0 && position >= 0;
    if (topic === 'legal_equality') return position === 'discrimination';
    return false;
  }

  function checkConstraints(Q, topic, position, context) {
    const S = Q.S;
    const breached = [];
    for (const id of Object.keys(S.agreements).sort()) {
      const agreement = S.agreements[id];
      if (agreement.status !== 'active' && agreement.status !== 'breached') continue;
      if (!S.cabinet || agreement.cabinet_id !== S.cabinet.id) continue;
      for (const o of agreement.obligations) {
        if (o.kind !== 'constraint' || o.topic !== topic || o.status === 'breached') continue;
        if (!contradicts(topic, o.position, position)) continue;
        if (government.breachConstraint(Q, id, o.id, (context && context.instrument) || topic)) breached.push({agreement_id: id, obligation_id: o.id});
      }
    }
    return breached;
  }

  // ---- Projects (12.1–12.3) ------------------------------------------------------------------------

  // Projects of the stage-4 catalogue; a record of another kind (a test fixture of stage 1) is skipped.
  function projectsOf(S, type, filter) {
    return Object.keys(S.projects).sort().map(id => S.projects[id])
      .filter(p => p && PROJECT_TYPES[p.type] && (!type || p.type === type) && p.status !== 'repealed' && (!filter || filter(p)));
  }

  const liveProject = p => p.status === 'executing' || p.status === 'operating' || p.status === 'paused';
  const preparedProject = p => p.status === 'prepared' || p.status === 'idea';
  // Z — 1.93 (the user's note of 13 XII 2026): the cheaper credit is a programme of one year; after it ends a new one can be decided.
  // An older game keeps its credit without an end (ends_at null), as before.
  const CREDIT_MONTHS = 12;
  const currentCredit = S => projectsOf(S, 'credit_instrument', p => p.status !== 'completed')[0] || null;

  function operatingProtection(S) {
    return projectsOf(S, 'worker_protection', p => p.status === 'operating' && p.authorized)[0] || null;
  }

  function currencyProject(S) {
    return projectsOf(S, 'currency_reform')[0] || null;
  }

  function createProject(Q, typeId, variantId, fields) {
    const S = Q.S, type = PROJECT_TYPES[typeId], variant = type.variants[variantId];
    if (!variant) throw new Error('createProject: ' + typeId + ' has no variant ' + variantId);
    const id = 'prj-' + (Object.keys(S.projects).length + 1) + '-' + typeId + '-t' + Q.time;
    const project = {id: id, type: typeId, variant: variantId, card: 'government.' + type.card, klass: variant.klass || type.klass,
      sponsor: 'pps', cabinet_id: S.cabinet ? S.cabinet.id : null, responsibility: {pps: 0},
      beneficiaries: (variant.beneficiaries || type.beneficiaries || []).slice(), scope: 1, tranche: null, policy_choices: {},
      status: 'idea', preparation: 0, authorization_id: null, authorized: false, law_id: null, executor: type.portfolios[0] || 'parliament',
      required_capabilities: type.portfolios.slice(), build_budget_B: 0, upkeep_budget_B: 0, price_B: variant.price || 0, price_paid: false,
      party_cost_R: 0, financing_policy_ids: [], progress: 0, duration_months: durationOf(type, variant), started_at: null, charge_from: null,
      first_effect_time: null, last_processed_time: null, effects_applied: [], pending_effects: [], obligations_linked: [],
      caretaker_allowed: !!type.caretaker_allowed, interruption_reason: '', investment: !!type.investment, ends_at: null,
      created_at: Q.time, prepared_at: null, launched_at: null, completed_at: null, last_coverage: null, history: [{t: Q.time, kind: 'created'}]};
    Object.assign(project, fields || {});
    S.projects[id] = project;
    return project;
  }

  // PPS's share of the credit, recorded with the project and not only after a good result (5.4): its
  // own portfolio 0.70; authorship without a portfolio (D) 0.40; a vote without authorship 0.15.
  function ppsShare(S, sponsor, portfolios) {
    if (sponsor === 'pps') return portfolios.some(key => ppsHolds(S, key)) ? 0.70 : 0.40;
    return 0;
  }

  // Z — 1.01: one settlement of execution, so the effects come at the end of the month of the decision; the currency reform keeps
  // its months of transition; a programme that operates from its launch has no execution.
  function durationOf(type, variant) {
    if (variant.duration) return variant.duration;
    return type.on_launch === 'operating' ? (variant.months || 0) : 1;
  }

  function setVariant(project, variantId) {
    const type = PROJECT_TYPES[project.type], variant = type.variants[variantId];
    project.variant = variantId;
    project.klass = variant.klass || type.klass;
    project.build_budget_B = 0;
    project.upkeep_budget_B = 0;
    project.price_B = (variant.price || 0) * (project.scope || 1);
    project.duration_months = durationOf(type, variant);
    project.beneficiaries = (variant.beneficiaries || type.beneficiaries || []).slice();
  }

  // The law a project needs before it can be executed (7.2): the variant's own law, else the type's.
  function projectLaw(project) {
    const type = PROJECT_TYPES[project.type];
    const variant = type.variants[project.variant];
    const law = variant.law || type.law;
    if (!law) return null;
    return {title: law.title || type.name, programme: law.programme || variant.programme || {fiscal: 0}, constitutional: !!law.constitutional};
  }

  // Preparation of a large reform: idea → prepared, one decision (12.2); the same card again updates the
  // one prepared project of this type instead of a copy.
  function prepareProject(Q, typeId, variantId, fields, options) {
    const S = Q.S, opts = options || {};
    const existing = projectsOf(S, typeId, p => preparedProject(p) && (!opts.match || opts.match(p)))[0] || null;
    const project = existing || createProject(Q, typeId, variantId, fields);
    if (existing) {
      setVariant(existing, variantId);
      Object.assign(existing, fields || {});
    }
    project.status = 'prepared';
    project.preparation = 100;
    project.prepared_at = Q.time;
    project.history.push({t: Q.time, kind: 'prepared', variant: variantId, by: project.sponsor});
    return project;
  }

  // prepared → executing (or operating for payments): the law, the financing and the executor (12.2).
  // Returns the law record when a vote was needed.
  // Z — 1.94 (decision 9): a reform of PPS for the workers lowers the discontent of the unions.
  function workersReform(Q, project) {
    const type = PROJECT_TYPES[project.type], unions = unionsModule();
    if (project.sponsor !== 'pps' || !type || (type.beneficiaries || []).indexOf('workers') < 0 || !unions || !unions.unionDiscontent) return;
    unions.unionDiscontent(Q, unions.UNION_MOOD.workers_reform, 'reform:' + project.type);
  }
  function launchProject(Q, project, options) {
    const S = Q.S, opts = options || {}, t = Q.time;
    const law = projectLaw(project);
    project.launched_at = t;
    project.sponsor = opts.sponsor || project.sponsor;
    workersReform(Q, project);
    project.cabinet_id = S.cabinet ? S.cabinet.id : null;
    project.history.push({t: t, kind: 'launch', by: project.sponsor});
    const type = PROJECT_TYPES[project.type];
    project.status = type.on_launch === 'operating' ? 'operating' : 'executing';
    project.started_at = t;
    project.charge_from = t;
    if (type.on_launch === 'operating') project.first_effect_time = t;
    if (project.type === 'orders') project.ends_at = t + PROJECT_TYPES.orders.variants.orders.months;
    const variant = type.variants[project.variant];
    if (!law) {
      // Without a law the reaction comes with the decision; with one, when the law is adopted (12.6).
      if (variant.business) economy.changeBusinessPressure(S, variant.business, project.id + ':business', t, project.type);
      authorize(Q, project, t, 'competence', project.sponsor === 'pps' || government.ppsStance(S) === 'member');
      return null;
    }
    const bill = submitLaw(Q, {kind: 'project', title: law.title + ' (' + VARIANT_NAMES[project.variant] + ')', project_id: project.id,
      sponsor: project.sponsor === 'pps' ? 'pps' : 'cabinet', programme: law.programme, constitutional: law.constitutional,
      pps_vote: opts.pps_vote, flags: opts.flags, decree: !!opts.decree});
    project.law_id = bill.id;
    project.authorization_id = bill.id;
    if (bill.status === 'rejected') {
      project.status = 'prepared';
      project.started_at = null;
      project.charge_from = null;
      project.first_effect_time = null;
      project.ends_at = null;
      project.interruption_reason = 'The Sejm rejected the law; the preparation is kept.';
      project.history.push({t: t, kind: 'law_rejected', law_id: bill.id});
    }
    return bill;
  }

  // Z — 1.01: a project pays its price from the pool once, when it is authorised — by the decision of a ministry, by its law or
  // by the package that carries it; the projects of other parties' cabinets pay from the same pool (decision 5A).
  const priceLabel = project => [PROJECT_TYPES[project.type].name + ' (' + VARIANT_NAMES[project.variant] + ')',
    (PROJECT_NAMES_PL[project.type] || PROJECT_TYPES[project.type].name) + ' (' + (VARIANT_NAMES_PL[project.variant] || project.variant) + ')'];
  // Z — 1.07 (the characteristics of the party; P): reformism makes a programme of a PPS ministry that costs 2 or 3 one unit
  // cheaper; radicalism the socialisation of the mines. The price is applied when it is paid and checked.
  function profilePrice(S, typeId, price, sponsor) {
    if (sponsor && sponsor !== 'pps') return price;
    let p = price;
    if (p >= 2 && rules.profileActive(S, 'reformism')) p -= 1;
    if (typeId === 'socialise_mining' && p > 0 && rules.profileActive(S, 'radicalism')) p -= 1;
    return p;
  }
  function payPrice(Q, project, m) {
    if (project.price_paid) return 0;
    project.price_paid = true;
    const price = profilePrice(Q.S, project.type, project.price_B || 0, project.sponsor);
    if (!price) return 0;
    const [en, pl] = priceLabel(project);
    return economy.changePool(Q.S, -price, m, 'price:' + project.id, en, pl);
  }

  // A paid project that changes to a dearer variant or scope pays the difference (a raise, a restored or wider protection).
  function repriceProject(Q, project, variantId, m) {
    const before = project.price_B || 0;
    setVariant(project, variantId);
    const extra = (project.price_B || 0) - before;
    if (project.price_paid && extra > 0) {
      const [en, pl] = priceLabel(project);
      economy.changePool(Q.S, -profilePrice(Q.S, project.type, extra, project.sponsor), m, 'price:' + project.id + ':' + variantId + ':t' + m, en, pl);
    }
    return extra;
  }

  function authorize(Q, project, m, authorizationId, ppsVoted) {
    project.authorized = true;
    // Z — 1.31: a reform of PPS carried into force raises its credibility, once for each reform.
    if ((project.sponsor === 'pps' || project.pps_demand) && isReform(project)) {
      government.changeCredibility(Q, 'reform:' + reformKey(project), REFORM_CREDIBILITY, 'reform');
      // Z — 1.32: the gain of the voters, by the route of the reform (a bill of our initiative or a decision of a minister).
      const law = ((Q.S.parliament && Q.S.parliament.laws) || []).filter(l => l.id === project.law_id)[0];
      scheduleReformGain(Q, reformKey(project), law && law.kind === 'initiative' ? 'law' : 'ministry', LIMITED_VARIANTS.indexOf(project.variant) >= 0, reformName(project),
        projectGroups(project));
    }
    payPrice(Q, project, m);
    project.authorization_id = authorizationId || project.authorization_id;
    if (project.started_at === null || project.started_at < m) {
      project.started_at = m;
      project.charge_from = m;
      if (PROJECT_TYPES[project.type].on_launch === 'operating') project.first_effect_time = m;
      if (project.type === 'orders') project.ends_at = m + PROJECT_TYPES.orders.variants.orders.months;
    }
    project.history.push({t: m, kind: 'authorized', by: project.authorization_id});
    if (project.type === 'currency_reform') {
      const E = Q.S.economy;
      if (E.currency_regime === 'marka') E.currency_regime = 'stabilizing';
      const variant = PROJECT_TYPES.currency_reform.variants[project.variant];
      economy.addShock(E, {id: project.id + ':credit', channel: 'credit', value: variant.credit_shock, starts_at: m, ends_at: m + variant.shock_months});
    }
    // Z — 0.57: the voters' reaction to a project that matches or contradicts the programme of PPS.
    programmeReaction(Q, ['project:' + project.type, 'project:' + project.type + ':' + project.variant], project.id,
      {kind: 'project', type: project.type, variant: project.variant}, m, !!ppsVoted);
  }

  // stateCanExecute of 8.5: a valid authorisation, the competent executor, an active cabinet or a
  // caretaker cabinet for the current payments it may continue. No PPS minister is required.
  function stateCanExecute(Q, project) {
    const cabinet = Q.S.cabinet;
    if (!project.authorized) return {ok: false, reason: 'the law has not yet taken effect'};
    if (!cabinet) return {ok: false, reason: 'there is no cabinet'};
    if (cabinet.status === 'active') return {ok: true, reason: ''};
    if (cabinet.status === 'caretaker' && project.caretaker_allowed) return {ok: true, reason: ''};
    return {ok: false, reason: 'the caretaker cabinet continues only the current payments'};
  }

  function completeProject(Q, project, t) {
    const type = PROJECT_TYPES[project.type];
    project.progress = 100;
    project.completed_at = t;
    // Z — 1.01: the effects come in the same settlement; a programme that works for good keeps operating. The złoty of a finished
    // currency reform comes at the start of the next period (startOfPeriod).
    project.first_effect_time = project.type === 'currency_reform' ? t + 1 : t;
    project.status = type.ongoing ? 'operating' : 'completed';
    // Z — 1.93 (the user's note of 13 XII 2026, „raz decydujemy i to działa przez kolejny rok”): the cheaper credit works for a year.
    if (project.type === 'credit_instrument') project.ends_at = project.first_effect_time + CREDIT_MONTHS;
    project.history.push({t: t, kind: 'completed', first_effect_time: project.first_effect_time});
  }

  function pend(project, effect) {
    const id = project.id + ':' + effect.system + ':' + (effect.when || 'effect');
    if (project.pending_effects.some(e => e.id === id)) return;
    project.pending_effects.push(Object.assign({id: id, beneficiaries: project.beneficiaries.slice()}, effect));
  }

  function applyOnce(project, key, fn) {
    if (project.effects_applied.indexOf(key) >= 0) return false;
    project.effects_applied.push(key);
    fn();
    return true;
  }

  // One-off effects at the first effect (12.3, 12.6–12.8, 7.6); payment programmes at their first payment.
  const LAND_EASE = 15;
  function firstEffects(Q, project, t, inputs, coverage) {
    const S = Q.S, type = PROJECT_TYPES[project.type], variant = type.variants[project.variant];
    applyOnce(project, 'first', () => {
      if (project.type === 'land_program') {
        inputs.land_units += 1;
        // Z — 2.45: the start of the land reform calms the countryside once (P).
        if (!S.society.land_eased) { S.society.land_eased = true; inputs.agrarian_delta -= LAND_EASE; }
        // Z — 1.79 (decision D): the first tranche after the deal of the church land has more land to give out — one more unit of land and
        // a deeper fall of the grievance of the countryside (P).
        const deal = churchLand(S);
        const extra = !!deal && (deal.used_at === null || deal.used_at === undefined);
        if (extra) {
          deal.used_at = t;
          deal.project_id = project.id;
          inputs.land_units += CHURCH_LAND.units;
        }
        pend(project, {system: 'grievance', stage: 7, value: -4 + (extra ? CHURCH_LAND.grievance : 0), when: 'first_effect', note: 'recipients of the tranche, once'});
      } else if (project.type === 'agriculture_development') {
        if (variant.agrarian) inputs.agrarian_delta += variant.agrarian;
        if (variant.trust_lost) pend(project, {system: 'trust', stage: 5, value: variant.trust_lost, when: 'first_effect_traders', beneficiaries: ['old_middle']});
        // One tranche covers a third of the countryside (P): its conditions change the rural index by a third.
        if (variant.rural) S.society.rural_improvements = (S.society.rural_improvements || 0) + variant.rural / 3;
      } else if (project.type === 'education_program' || project.type === 'minority_schools') {
        if (variant.trust) pend(project, {system: 'trust', stage: 5, value: variant.trust, when: 'first_effect'});
        if (project.type === 'minority_schools' && project.variant !== 'polish_dominance') executedMinorityAgreements(Q, project);
      } else if (project.type === 'heritage') {
        if (project.sponsor === 'pps') government.changeCredibility(Q, 'heritage:' + project.policy_choices.object, variant.credibility, 'heritage');
        if (variant.trust) pend(project, {system: 'trust', stage: 5, value: variant.trust, when: 'first_effect', note: 'intelligentsia covered'});
      } else if (project.type === 'science') {
        pend(project, {system: 'trust', stage: 5, value: variant.trust, when: 'first_effect', note: 'intelligentsia covered'});
      } else if (project.type === 'radio') {
        pend(project, {system: 'democracy', stage: 7, value: variant.democracy, when: 'first_effect', note: 'the public radio'});
      } else if (project.type === 'currency_reform') {
        // The regime changes at the start of the period, before the budget (startOfPeriod).
      } else if (project.type === 'collection') {
        // Z — 1.01: the better collection brings the pool its revenue once.
        economy.changePool(S, COLLECTION_REVENUE, t, 'collection:' + project.id, 'Better tax collection', 'Lepszy pobór podatków');
      } else if (project.type === 'constitution') {
        enactReform(Q, project.variant, project, t);
      } else if (project.type === 'labor_inspection') {
        pend(project, {system: 'grievance', stage: 7, value: -(variant.relief || 3), when: 'first_operation', scale: coverage, note: 'recipients, × execution'});
      } else if (project.type === 'works_councils' || project.type === 'mining_socialisation') {
        // Z — 0.94: the workers' councils and the socialised mines: the unions of industry (and of the railways for the councils)
        // trust them more, once; the councils relieve the workers, the socialisation satisfies the Left of PPS.
        const branches = project.type === 'works_councils' ? ['industry', 'rail'] : ['industry'];
        for (const b of branches) if (S.unions && S.unions[b]) S.unions[b].trust = Math.min(100, S.unions[b].trust + variant.union_trust);
        if (variant.relief) pend(project, {system: 'grievance', stage: 7, value: -variant.relief, when: 'first_operation', note: 'recipients, once'});
        if (variant.lewica) government.factionReaction(Q, 'lewica', {dissent: variant.lewica}, {id: project.id + ':lewica', kind: 'cabinet_policy', reverse: null});
      } else if (project.type === 'cooperative_credit') {
        // Z — 0.94: the workers trust PPS more, the small traders whom the cooperatives take customers from trust it less.
        pend(project, {system: 'trust', stage: 5, value: variant.trust, when: 'first_effect'});
        pend(project, {system: 'trust', stage: 5, value: variant.trust_lost, when: 'first_effect_traders', beneficiaries: ['old_middle']});
      } else if (project.type === 'tenant_protection' || project.type === 'old_age_insurance') {
        // Z — 0.81: the relief of the initiative laws of PPS on tenants and old age, once at their first effect.
        pend(project, {system: 'grievance', stage: 7, value: variant.relief_start, when: 'first_payment', scale: coverage, note: 'the initial relief, once'});
      } else if (project.type === 'worker_protection') {
        pend(project, {system: 'grievance', stage: 7, value: variant.relief_start, when: 'first_payment', scale: coverage,
          share: variant.share, note: 'the initial relief, once at the first real payment'});
      } else if (project.type === 'plant_rescue') {
        restorePlant(Q, project, t);
      } else if (project.type === 'enterprise_representation') {
        representationEffects(Q, project, t);
      } else if (project.type === 'police_professionalization') {
        securityModule().professionalized(Q, project, t);
      } else if (project.type === 'police_investigation') {
        if (project.policy_choices.case_id) securityModule().investigated(Q, project, t);
        if (variant.violence) politicsModule().violenceEffect(Q, project.id + ':violence', variant.violence, 'police_prosecution');
      } else if (project.type === 'police_training') {
        const police = S.security && S.security.police;
        if (police) {
          police.command = Math.min(100, police.command + variant.command);
          police.lawful_compliance = Math.min(100, police.lawful_compliance + variant.command);
          S.history.reasons.push({t: t, kind: 'police_trained', project_id: project.id});
        }
      } else if (project.type === 'border_protection') {
        politicsModule().violenceEffect(Q, project.id + ':violence', variant.violence, 'border_protection');
        pend(project, {system: 'trust', stage: 5, value: variant.trust, when: 'first_effect', note: 'the minorities'});
      } else if (project.type === 'official_languages') {
        pend(project, {system: 'trust', stage: 5, value: variant.trust, when: 'first_effect', note: 'the minorities'});
      } else if (project.type === 'amnesty') {
        pend(project, {system: 'trust', stage: 5, value: variant.trust, when: 'first_effect', note: 'the workers'});
        politicsModule().violenceEffect(Q, project.id + ':violence', variant.violence, 'amnesty');
      } else if (project.type === 'jury_courts' || project.type === 'women_rights' || project.type === 'civil_marriage') {
        if (variant.trust) pend(project, {system: 'trust', stage: 5, value: variant.trust, when: 'first_effect'});
        if (variant.democracy) pend(project, {system: 'democracy', stage: 7, value: variant.democracy, when: 'first_effect', note: project.type});
      } else if (project.type === 'legal_aid') {
        for (const b of Object.keys(S.unions || {}).sort()) S.unions[b].trust = Math.min(100, S.unions[b].trust + variant.union_trust);
      } else if (project.type === 'police_protection') {
        securityModule().protectionExecuted(Q, project, coverage, t);
      } else if (project.type === 'army_control') {
        securityModule().armyControlled(Q, project, t);
      } else if (project.type === 'justice_review') {
        reviewDecided(Q, project, t);
      } else if (project.type === 'limited_autonomy') {
        autonomyEffects(Q, project, t);
      }
    });
  }

  // ---- Stage 7: the review of an abuse, autonomy and the cards of the Interior and of Military Affairs ------------

  // The review of 17.12.3 reads the active restrictions of S.politics; one review per restriction.
  function reviewTarget(S) {
    if (!S.politics) return null;
    const busy = projectsOf(S, 'justice_review', p => liveProject(p) || p.status === 'completed').map(p => p.policy_choices.restriction_id);
    return Object.keys(S.politics.restrictions).sort().map(id => S.politics.restrictions[id])
      .filter(r => r.status === 'active' && busy.indexOf(r.id) < 0)[0] || null;
  }

  // The competent organ reads the legal profile: a confirmed unlawful act lifts only this restriction; without grounds
  // the review ends without relief. It never clears all repression (17.12.3).
  function reviewDecided(Q, project, t) {
    const S = Q.S, r = S.politics && S.politics.restrictions[project.policy_choices.restriction_id];
    if (!r) return;
    const unlawful = !r.lawful;
    project.policy_choices.result = unlawful ? 'unlawful' : 'no_grounds';
    if (unlawful) politicsModule().liftRestriction(Q, r.id, 'limited_redress');
    S.history.reasons.push({t: t, kind: 'justice_review', project_id: project.id, restriction_id: r.id, result: project.policy_choices.result});
  }

  // 17.12.6 (P): the delegation of schools, the official language and cultural institutions to the self-government of
  // one synthetic area; −3 grievance once for its covered population, half of the other minorities' cells.
  const AUTONOMY_SHARE = 0.5;
  const AUTONOMY_CAPABILITIES = Object.freeze(['schools', 'official_language', 'culture']);

  function delegation(S, capability) {
    const list = S.politics && S.politics.delegations ? S.politics.delegations : [];
    return list.filter(d => d.status === 'in_force' && d.capabilities.indexOf(capability) >= 0)[0] || null;
  }

  function autonomyEffects(Q, project, t) {
    const S = Q.S;
    if (!S.politics) return;
    S.politics.delegations = S.politics.delegations || [];
    if (S.politics.delegations.some(d => d.project_id === project.id)) return;
    S.politics.delegations.push({id: 'delegation-' + project.id, project_id: project.id, territory_id: 'synthetic_autonomy_area',
      recipient_authority_id: 'the self-government of the area', capabilities: AUTONOMY_CAPABILITIES.slice(), authorization_id: project.authorization_id,
      since: t, status: 'in_force'});
    const relief = PROJECT_TYPES.limited_autonomy.variants[project.variant].relief || 3;
    pend(project, {system: 'grievance', stage: 7, value: -relief, when: 'first_effect', share: AUTONOMY_SHARE, note: 'the covered population of the area'});
    // The executed delegation is recorded with the agreement that opened it; its obligations keep their own projects.
    const agreement = project.policy_choices.agreement_id ? S.agreements[project.policy_choices.agreement_id] : null;
    if (agreement) agreement.history.push({t: t, kind: 'autonomy_executed', project_id: project.id});
  }

  // The agreement that opens the autonomy (17.12.6): an agreed point with the representation of the other minorities (since
  // Z — 0.88 also the promise of self-government in the east, decision 2A).
  function autonomyAgreement(S) {
    return Object.keys(S.agreements).sort().map(id => S.agreements[id]).filter(a => (a.status === 'active' || a.status === 'breached') &&
      a.parties.indexOf('other_minorities_rep') >= 0 && (a.obligations || []).some(o => o.topic === 'language_rights' || o.topic === 'school_rights' ||
      o.topic === 'territorial_autonomy'))[0] || null;
  }

  // Cases an investigation can take up: the label names the case, not a proof of guilt (Z — 0.37).
  const CASE_LABELS = Object.freeze({investigate_far_right: 'far_right', investigate_communist: 'communist'});

  function caseLabel(c) {
    if (c.label) return c.label;
    return c.kind === 'communist_violence' ? 'communist' : c.kind === 'unconstitutional_violence' || c.kind === 'far_right_violence' ? 'far_right' : null;
  }

  function investigationTarget(S, label) {
    if (!S.politics) return null;
    const busy = projectsOf(S, 'police_investigation', p => liveProject(p) || p.status === 'completed').map(p => p.policy_choices.case_id);
    return Object.keys(S.politics.cases).sort().map(id => S.politics.cases[id])
      .filter(c => c.status === 'open' && !c.investigation && caseLabel(c) === label && busy.indexOf(c.id) < 0)[0] || null;
  }

  // The protection of a named gathering: an active strike or an open gathering of the month (16.3, 17.2).
  function protectionTarget(Q) {
    const S = Q.S, unions = unionsModule();
    const strike = unions ? unions.records(S, ['active', 'settlement_pending'])[0] : null;
    if (strike && !(S.security.protections[strike.id] && S.security.protections[strike.id].t === Q.time)) {
      return {id: strike.id, name: L('the strike ' + strike.id, 'strajk ' + strike.id)};
    }
    const gathering = S.politics ? Object.keys(S.politics.cases).map(id => S.politics.cases[id]).filter(c => c.kind === 'gathering' && c.status === 'open')[0] : null;
    return gathering ? {id: gathering.id, name: rules.storedText(gathering.subject)} : null;
  }

  // ---- Z — 0.99: the three cards of the Interior (the sketch approved on 7 XI 2026) ------------------------------------------

  // Police: the pursuit of political violence and the protection of rallies and strikes for half a year. Z — 1.62 (decision P1A of
  // 5 XII 2026): the training left the card, as the command and the lawfulness of the police it raised had no effect in the game; a
  // training already under way in an old save still ends as before (the project type police_training stays).
  const PROSECUTION_RELATION = -3, POLICE_ORDERS_MONTHS = 6, POLICE_ORDERS_BUSINESS = 3;
  // Z — 2.04 (13A): the training and promotions in the police, from chapter III: 1 B, the trust of the police +5, three times in a chapter.
  const POLICE_TRAINING = Object.freeze({price: 1, trust: 5, max: 3, rest: 6});
  // Z — 2.04 (13A): the cut of the police costs their trust from chapter III.
  const POLICE_CUT_TRUST = -5;
  // Civil liberties: easier rallies (campaigns ×1.10, violence +3 once), the squads of the far right and the communists dissolved
  // (violence −10; the national democrats −5, the communists −10).
  const ASSEMBLY_VIOLENCE = 3, SQUADS_VIOLENCE = -10, SQUADS_RELATIONS = Object.freeze({zln: -5, kpp: -10});

  // The rallies and strikes guarded by the police (the order of the card „Policja”), until the month the order names.
  function policeOrders(S, t) {
    return !!(S && S.security && S.security.protect_until !== undefined && S.security.protect_until !== null && S.security.protect_until > t);
  }

  function securityOptionStatus(Q, option) {
    const S = Q.S, t = Q.time;
    if (!securityModule() || !S.security || !S.politics) return no(L('Needs the forces of the state of stage 7.', 'Ta decyzja nie jest teraz dostępna.'));
    if (option === 'prosecute') {
      if (projectsOf(S, 'police_investigation', p => p.variant === 'prosecution' && liveProject(p)).length) return no(L('The pursuit of political violence is under way.', 'Ściganie przemocy politycznej już trwa.'));
      return affordStatus(Q, 1);
    }
    if (option === 'training') {
      // Z — 2.04 (13A): at most three times in the chapter, half a year apart.
      if (rules.chapterNumber(S) < 3) return no('');
      const done = (S.security.trainings || []).filter(x => x.chapter === rules.chapterNumber(S)), last = done[done.length - 1];
      if (done.length >= POLICE_TRAINING.max) return no(L('The police have had three trainings in this chapter.', 'Policja przeszła już trzy szkolenia w tym rozdziale.'));
      if (last && t - last.t < POLICE_TRAINING.rest) return no(L('The next training is possible from ' + rules.monthYear(last.t + POLICE_TRAINING.rest) + '.',
        'Następne szkolenie będzie możliwe od ' + rules.monthYear(last.t + POLICE_TRAINING.rest, 'gen') + '.'));
      return affordStatus(Q, POLICE_TRAINING.price);
    }
    if (option === 'protect') {
      if (policeOrders(S, t)) return no(L('The order is in force until ' + rules.monthYear(S.security.protect_until) + '.',
        'Polecenie obowiązuje do ' + rules.monthYear(S.security.protect_until, 'gen') + '.'));
      return OK;
    }
    return no(L('Unknown option.', 'Nieznana opcja.'));
  }

  function securityChoose(Q, option) {
    const S = Q.S, t = Q.time, fields = {sponsor: 'pps', responsibility: {pps: 0.70}};
    if (option === 'prosecute') {
      // The pursuit settles the latest recorded case of political violence too, if there is one.
      const c = investigationTarget(S, 'far_right') || investigationTarget(S, 'communist');
      const project = createProject(Q, 'police_investigation', 'prosecution', Object.assign({policy_choices: {case_id: c ? c.id : null}}, fields));
      launchProject(Q, project, {sponsor: 'pps'});
      for (const party of ['zln', 'kpp']) government.changeRelation(Q, party, PROSECUTION_RELATION, 'police_prosecution:' + project.id);
      return result(Q, L('The police pursue the perpetrators of political violence; it costs ' + unitsText(profilePrice(Q.S, project.type, project.price_B || 0, project.sponsor)) + '. The National Democrats and the communists protest (−' +
        Math.abs(PROSECUTION_RELATION) + ').', 'Policja ściga sprawców przemocy politycznej; kosztuje to ' + unitsText(profilePrice(Q.S, project.type, project.price_B || 0, project.sponsor)) + '. Endecja i komuniści protestują (−' +
        Math.abs(PROSECUTION_RELATION) + ').') + (c ? L(' The investigation takes up: ' + c.subject + '.', ' Śledztwo obejmuje sprawę: ' + rules.storedText(c.subject) + '.') : ''));
    }
    if (option === 'training') {
      const id = 'police_training:t' + t, price = profilePrice(S, null, POLICE_TRAINING.price, 'pps');
      economy.changePool(S, -price, t, id, 'Training and promotions in the police', 'Szkolenie i awanse w policji');
      S.security.trainings = (S.security.trainings || []).concat([{t: t, chapter: rules.chapterNumber(S)}]);
      securityModule().changePoliceTrust(Q, POLICE_TRAINING.trust, id);
      return result(Q, L('The police train their officers and promote those loyal to the government; it costs ' + unitsText(price) + '. The police trust us more (+' + POLICE_TRAINING.trust + ').',
        'Policja szkoli funkcjonariuszy i awansuje tych, którzy są wierni rządowi; kosztuje to ' + unitsText(price) + '. Policja bardziej nam ufa (+' + POLICE_TRAINING.trust + ').'));
    }
    S.security.protect_until = t + POLICE_ORDERS_MONTHS;
    economy.changeBusinessPressure(S, POLICE_ORDERS_BUSINESS, 'police_orders:t' + t, t, 'police_orders');
    S.history.reasons.push({t: t, kind: 'police_orders', until: S.security.protect_until});
    return result(Q, L('Until ' + rules.monthYear(S.security.protect_until) + ' the police guard lawful rallies and strikes, whoever holds the ministry; the industrialists are more displeased (+' +
      POLICE_ORDERS_BUSINESS + ').', 'Do ' + rules.monthYear(S.security.protect_until, 'gen') + ' policja pilnuje legalnych wieców i strajków, kto by nie kierował resortem; niezadowolenie przemysłowców wzrasta (+' +
      POLICE_ORDERS_BUSINESS + ').'));
  }

  function kresyOptionStatus(Q, option) {
    const S = Q.S;
    if (option === 'official_languages') {
      const prepared = projectsOf(S, 'official_languages', p => preparedProject(p) && p.sponsor === 'pps')[0] || null;
      if (!prepared && projectsOf(S, 'official_languages').length) return no(L('The minority languages are already used in the offices.', 'Języki mniejszości są już w urzędach.'));
      return launchStatus(Q, 'official_languages', 'offices', prepared);
    }
    if (option === 'self_government') {
      // Z — 0.99 (decision 2B): PPS may carry out the act on its own initiative, without a promise to the minorities.
      const prepared = projectsOf(S, 'limited_autonomy', p => preparedProject(p) && p.sponsor === 'pps')[0] || null;
      if (!prepared && projectsOf(S, 'limited_autonomy').length) return no(L('The self-government of this area is under way or in force.', 'Samorząd tego obszaru jest w toku albo już obowiązuje.'));
      return launchStatus(Q, 'limited_autonomy', 'autonomy', prepared);
    }
    if (option === 'border') {
      if (projectsOf(S, 'border_protection').length) return no(L('The protection of the eastern border has already been strengthened.', 'Ochrona granicy wschodniej została już wzmocniona.'));
      // Z — 2.27: the Border Protection Corps (KOP) already guards the border, whoever created it (PolishForeign).
      const foreign = foreignModule();
      if (foreign && foreign.corpsStands(S)) return no(L('The Border Protection Corps already guards the eastern border.', 'Granicy wschodniej pilnuje już Korpus Ochrony Pogranicza.'));
      return affordStatus(Q, 2);
    }
    return no(L('Unknown option.', 'Nieznana opcja.'));
  }

  function kresyChoose(Q, option) {
    const S = Q.S, fields = {sponsor: 'pps', responsibility: {pps: 0.70}};
    if (option === 'official_languages') {
      return result(Q, launchPrepared(Q, prepareProject(Q, 'official_languages', 'offices', fields, {match: p => p.sponsor === 'pps'})));
    }
    if (option === 'self_government') {
      const agreement = autonomyAgreement(S);
      const project = prepareProject(Q, 'limited_autonomy', 'autonomy', Object.assign({policy_choices: {territory_id: 'synthetic_autonomy_area',
        recipient_authority_id: 'the self-government of the area', delegated_capabilities: AUTONOMY_CAPABILITIES.slice(),
        agreement_id: agreement ? agreement.id : null}}, fields), {match: p => p.sponsor === 'pps'});
      return result(Q, launchPrepared(Q, project));
    }
    const project = createProject(Q, 'border_protection', 'border', fields);
    launchProject(Q, project, {sponsor: 'pps'});
    return result(Q, L('The protection of the eastern border is strengthened; it costs ' + unitsText(profilePrice(Q.S, project.type, project.price_B || 0, project.sponsor)) + '.',
      'Ochrona granicy wschodniej zostaje wzmocniona; kosztuje to ' + unitsText(profilePrice(Q.S, project.type, project.price_B || 0, project.sponsor)) + '.'));
  }

  function libertiesOptionStatus(Q, option) {
    const S = Q.S, t = Q.time, press = S.party_orgs && S.party_orgs.press;
    if (option === 'press_freedom') {
      if (press && press.no_confiscation_until > t) return no(L('No paper of PPS is confiscated until ' + rules.monthYear(press.no_confiscation_until) + '.',
        'Do ' + rules.monthYear(press.no_confiscation_until, 'gen') + ' władze nie konfiskują prasy PPS.'));
      const prepared = projectsOf(S, 'press_law', p => preparedProject(p) && p.sponsor === 'pps')[0] || null;
      return launchStatus(Q, 'press_law', 'limits', prepared);
    }
    if (option === 'assembly') return S.politics && S.politics.assembly_freedom ? no(L('Rallies and marches are already easier.', 'Wiece i pochody są już łatwiejsze.')) : OK;
    if (option === 'squads') return S.politics && S.politics.squads_dissolved ? no(L('The squads are already dissolved.', 'Bojówki są już rozwiązane.')) : OK;
    return no(L('Unknown option.', 'Nieznana opcja.'));
  }

  function libertiesChoose(Q, option) {
    const S = Q.S, t = Q.time, politics = politicsModule();
    if (option === 'press_freedom') {
      return result(Q, launchPrepared(Q, prepareProject(Q, 'press_law', 'limits', {sponsor: 'pps', responsibility: {pps: 0.70}}, {match: p => p.sponsor === 'pps'})));
    }
    if (option === 'assembly') {
      S.politics.assembly_freedom = {since: t};
      politics.violenceEffect(Q, 'assembly_freedom', ASSEMBLY_VIOLENCE, 'assembly_freedom');
      return result(Q, L('Rallies and marches become easier: the campaigns of PPS work better, and clashes in the streets become more frequent (+' + ASSEMBLY_VIOLENCE + ').',
        'Wiece i pochody stają się łatwiejsze: kampanie PPS działają mocniej, a na ulicach częściej dochodzi do starć (+' + ASSEMBLY_VIOLENCE + ').'));
    }
    S.politics.squads_dissolved = {since: t};
    politics.violenceEffect(Q, 'squads_dissolved', SQUADS_VIOLENCE, 'squads_dissolved');
    for (const party of Object.keys(SQUADS_RELATIONS)) government.changeRelation(Q, party, SQUADS_RELATIONS[party], 'squads_dissolved');
    return result(Q, L('The squads of the far right and the communists are dissolved: political violence falls (−' + Math.abs(SQUADS_VIOLENCE) + '); the National Democrats and the communists protest. The PPS Militia stays.',
      'Bojówki skrajnej prawicy i komunistów zostają rozwiązane: przemoc polityczna spada (−' + Math.abs(SQUADS_VIOLENCE) + '); endecja i komuniści protestują. Milicja PPS zostaje.'));
  }

  // The law limiting the confiscation of the press: no paper of PPS is confiscated for a year; democracy +1 once.
  function pressLawEnacted(Q, project, m) {
    const S = Q.S, variant = PROJECT_TYPES.press_law.variants[project.variant];
    S.party_orgs.press.no_confiscation_until = m + variant.months;
    politicsModule().democracyEffect(Q, 'press_law:' + project.id, variant.democracy, 'press_law');
  }

  // ---- Z — 1.11 (decisions 5A and 2A of 8 XI 2026): one saving of 1 B on a card of each ministry that had no source of money, with
  // its political cost, as the cuts of the German original (P: the numbers are game values). The Treasury, the Army (its cut) and
  // Labour (the limit of the benefits) had theirs. Each takes effect at once; the card rests three months after its use.
  const SAVING_POOL = 1;
  const SAVINGS = Object.freeze({
    internal_security: {option: 'police_cuts', name: ['Cuts in the police', 'Cięcia w policji']},
    industrial_policy: {option: 'halt_orders', name: ['State orders halted', 'Wstrzymane zamówienia państwowe']},
    agriculture_development: {option: 'farm_aid_cuts', name: ['Less help for agriculture', 'Mniej pomocy dla rolnictwa']},
    education_program: {option: 'delay_schools', name: ['The building of schools postponed', 'Odłożona budowa szkół']},
    justice_policy: {option: 'court_savings', name: ['Savings in the courts', 'Oszczędności w sądach']},
  });
  const SAVING_EFFECTS = Object.freeze({violence: 2, output: -0.3, output_months: 3, trust: -3, peasant_relation: -3, democracy: -1});
  function savingChoose(Q, cardId) {
    const S = Q.S, t = Q.time, spec = SAVINGS[cardId], id = 'saving_' + spec.option + ':t' + t, pol = politicsModule();
    economy.changePool(S, SAVING_POOL, t, id, spec.name[0], spec.name[1]);
    const trust = labels => {
      const filter = electorate.hasCells(S) ? electorate.filterOfList(labels) : null;
      if (filter) { electorate.changeCells(S, filter, {trust_pps: SAVING_EFFECTS.trust}); electorate.writeClassMirrors(Q); }
    };
    const gain = L('The budget gains 1 unit at once. ', 'Budżet od razu zyskuje 1 jednostkę. ');
    if (cardId === 'internal_security') {
      // Z — 1.62 (decision P2A of 5 XII 2026): the cut no longer lowers the capacity of the police, which had no effect in the game.
      if (pol) pol.violenceEffect(Q, id, SAVING_EFFECTS.violence, 'police_cuts');
      const security = securityModule(), trust = security && security.policeTrustCounts(S) ? security.changePoliceTrust(Q, POLICE_CUT_TRUST, id) : 0;
      return result(Q, gain + L('There is a little more violence in the country (+' + SAVING_EFFECTS.violence + ').',
        'Przemocy w kraju trochę przybywa (+' + SAVING_EFFECTS.violence + ').') + (trust ? ' ' + security.policeSentence(POLICE_CUT_TRUST) : ''));
    }
    if (cardId === 'industrial_policy') {
      economy.addShock(S.economy, {id: id + ':output', channel: 'output', value: SAVING_EFFECTS.output, starts_at: t, ends_at: t + SAVING_EFFECTS.output_months});
      return result(Q, gain + L('The plants lose their orders: output falls a little for three months, and unemployment rises with it.',
        'Zakłady tracą zamówienia: produkcja przez trzy miesiące lekko spada, a z nią rośnie bezrobocie.'));
    }
    if (cardId === 'agriculture_development') {
      trust(['rural']);
      for (const party of ['psl_wyzwolenie', 'psl_piast']) government.changeRelation(Q, party, SAVING_EFFECTS.peasant_relation, id);
      return result(Q, gain + L('The peasants trust PPS less (' + SAVING_EFFECTS.trust + '), and relations with both PSL worsen (' + SAVING_EFFECTS.peasant_relation + ').',
        'Chłopi mniej ufają PPS (' + SAVING_EFFECTS.trust + '), a stosunki z obydwoma PSL się pogarszają (' + SAVING_EFFECTS.peasant_relation + ').').replace(/\((-)/g, '(−'));
    }
    if (cardId === 'education_program') {
      trust(['new_middle']);
      return result(Q, gain + L('The teachers and the intelligentsia trust PPS less (−' + Math.abs(SAVING_EFFECTS.trust) + ').',
        'Nauczyciele i inteligencja mniej ufają PPS (−' + Math.abs(SAVING_EFFECTS.trust) + ').'));
    }
    if (pol) pol.democracyEffect(Q, id, SAVING_EFFECTS.democracy, 'court_savings');
    return result(Q, gain + L('Trials drag on, and democracy weakens a little (−' + Math.abs(SAVING_EFFECTS.democracy) + ').',
      'Procesy się wloką, a demokracja trochę słabnie (−' + Math.abs(SAVING_EFFECTS.democracy) + ').'));
  }

  // ---- The card Sprawy wojskowe (Z — 1.02, the user's decisions of 7 XI 2026; P: the numbers are game values) ----------

  // As the Military Policy of the German original: more money for the army, a cut, and the promotion of officers loyal to the
  // government in the group most loyal to Piłsudski. Each takes effect at once; the card rests three months after its use.
  const ARMY_SPENDING = Object.freeze({price: 2, pressure: -5, lewica: 5});
  const ARMY_CUT = Object.freeze({pool: 2, pressure: 5});
  // Z — 1.03 (decision 1B): the promotions act on the one army, 0.03 of its loyalty from Piłsudski to the government.
  const PROMOTION = Object.freeze({price: 1, loyalty: 0.03, relation: -10, pilsudczycy: 8});
  // Z — 1.59 (the pair of etatism and militarism): state arms factories — 2 budget units once in the game; output rises a little for a
  // year (+0.15, as a recovery), so unemployment falls a little, and the army leans a little more to the legal authorities (+0.02).
  const ARMS_FACTORIES = Object.freeze({price: 2, output: 0.15, months: 12, loyalty: 0.02});

  // Z — 2.34: what a decision of this month would still change in the readiness of the army and in its relation with PPS (PolishForeign).
  const armySpendingLeft = Q => { const foreign = foreignModule(); return foreign ? foreign.armySpendingView(Q) : null; };
  // From November 1938, after the Sudetenland, nobody in the party objects to the armaments.
  const armsCalm = Q => { const foreign = foreignModule(); return !!foreign && Q.time >= foreign.ARMY.money.calm_from; };
  // Z — 2.38: after the death of Piłsudski (chapter IV) the promotions no longer speak of him: the officers tied to the sanacja lose their
  // influence, the relation with the dead Marshal is not changed, and the Piłsudczycy of PPS are named only while they are in the party.
  const marshalGone = S => rules.chapterNumber(S) >= 4 || !!(S.actors && S.actors.pilsudski && S.actors.pilsudski.died_at);
  function pilsudczycyHere(S) {
    const factions = S.actors && S.actors.pps && S.actors.pps.factions;
    return !factions || (!!factions.pilsudczycy && !factions.pilsudczycy.spent);
  }
  function promotionLine(S) {
    const points = Math.round(100 * PROMOTION.loyalty), relation = Math.abs(PROMOTION.relation), faction = pilsudczycyHere(S);
    if (marshalGone(S)) return L('Officers loyal to the legal authorities take the higher posts in the army, and the officers tied to the sanacja lose their influence.',
      'Wyższe stanowiska w wojsku obejmują oficerowie wierni legalnym władzom, a oficerowie związani z sanacją tracą wpływy.') +
      (faction ? L(' The discontent of the Piłsudczycy in PPS rises (+' + PROMOTION.pilsudczycy + ').', ' Niezadowolenie piłsudczyków w PPS wzrasta (+' + PROMOTION.pilsudczycy + ').') : '');
    return L('The army leans less towards Piłsudski (−' + points + ' percentage points), but relations with Piłsudski worsen (−' + relation + ')',
      'Wojsko słabiej sprzyja Piłsudskiemu (−' + points + '), ale stosunki z Piłsudskim się psują (−' + relation + ')') +
      (faction ? L(' and the Piłsudczycy in PPS protest (+' + PROMOTION.pilsudczycy + ').', ', a piłsudczycy w PPS protestują (+' + PROMOTION.pilsudczycy + ').') : '.');
  }
  // The effect sentences of the options and the flag of the first paragraph; the hidden scales have words only.
  function militaryView(Q) {
    const S = Q.S, foreign = foreignModule(), security = securityModule(), number = rules.chapterNumber(S);
    Q.pl_gc_army_promote = promotionLine(S);
    const left = armySpendingLeft(Q) || {raise: {ready: false, favour: false}, cut: {ready: false, favour: false}, late: false}, ready = left.raise.ready, favour = left.raise.favour;
    Q.pl_gc_army_late = left.late ? 1 : 0;
    const relation = left.late && security ? security.armyRelation(S) : 0;
    Q.pl_gc_army_stance = !left.late ? '' : relation >= 50 ? L('kindly', 'życzliwie') : relation >= 40 ? L('with distrust', 'nieufnie') : relation >= 30 ? L('with dislike', 'niechętnie') : L('with hostility', 'wrogo');
    if (number <= 2) {
      Q.pl_gc_army_raise = ready ? L('The officers are content and the pressure towards a coup falls (−5), and the army is a little better prepared for war, but the dissent of the Left of PPS rises (+5).',
        'Oficerowie są zadowoleni i groźba zamachu maleje (−5), a wojsko jest nieco lepiej przygotowane do wojny, ale Lewica PPS protestuje (+5).') :
        L('The officers are content and the pressure towards a coup falls (−5), but the dissent of the Left of PPS rises (+5).', 'Oficerowie są zadowoleni i groźba zamachu maleje (−5), ale Lewica PPS protestuje (+5).');
      Q.pl_gc_army_cut = left.cut.ready ? L('Brings the budget 2 units at once. The officers are indignant and the pressure towards a coup rises (+5), and the army is worse prepared for war.',
        'Budżet od razu zyskuje 2 jednostki. Oficerowie są oburzeni i groźba zamachu rośnie (+5), a wojsko jest gorzej przygotowane do wojny.') :
        L('Brings the budget 2 units at once. The officers are indignant and the pressure towards a coup rises (+5).', 'Budżet od razu zyskuje 2 jednostki. Oficerowie są oburzeni i groźba zamachu rośnie (+5).');
      return;
    }
    Q.pl_gc_army_raise = (ready && favour ? L('The money goes on pay, barracks and the exercises of the reservists: the army is a little better prepared for war, and the officers treat us more kindly.',
      'Pieniądze trafiają na żołd, koszary i ćwiczenia rezerwistów: wojsko jest nieco lepiej przygotowane do wojny, a oficerowie odnoszą się do nas życzliwiej.') :
      favour ? L('The money goes on pay, barracks and the exercises of the reservists, and the officers treat us more kindly.', 'Pieniądze trafiają na żołd, koszary i ćwiczenia rezerwistów, a oficerowie odnoszą się do nas życzliwiej.') :
        L('The money goes on pay, barracks and the exercises of the reservists: the army is a little better prepared for war.', 'Pieniądze trafiają na żołd, koszary i ćwiczenia rezerwistów: wojsko jest nieco lepiej przygotowane do wojny.')) +
      (armsCalm(Q) || (foreign && !foreign.leftHere(S)) ? '' : L(' The discontent of the Left of PPS rises (+5).', ' Niezadowolenie Lewicy PPS wzrasta (+5).'));
    Q.pl_gc_army_cut = left.cut.favour ? L('Brings the budget 2 units at once, but the army is worse prepared for war, and the officers will not forget it for a long time.',
      'Budżet od razu zyskuje 2 jednostki, ale wojsko jest gorzej przygotowane do wojny, a oficerowie długo nam tego nie zapomną.') :
      L('Brings the budget 2 units at once, but the army is worse prepared for war.', 'Budżet od razu zyskuje 2 jednostki, ale wojsko jest gorzej przygotowane do wojny.');
  }

  function militaryOptionStatus(Q, option) {
    const S = Q.S, security = securityModule();
    if (!security || !S.security || !S.security.forces.length || !S.coup) return no(L('Needs the forces of the state of stage 7.', 'Ta decyzja nie jest teraz dostępna.'));
    // Z — 2.34 (decision W3 A): from chapter III on the money and the cuts count once a calendar year; in chapters I–II they still move the pressure.
    const left = rules.chapterNumber(S) >= 3 ? armySpendingLeft(Q) : null;
    if (option === 'raise_spending') {
      if (left && !left.raise.ready && !left.raise.favour) return no(L('The army has already had extra money from us this year.', 'W tym roku wojsko otrzymało już od nas dodatkowe pieniądze.'));
      return affordStatus(Q, ARMY_SPENDING.price);
    }
    if (option === 'cut_spending') return left && !left.cut.ready ? no(L('The spending on the army has already been cut this year.', 'W tym roku wydatki na wojsko zostały już obcięte.')) : OK;
    if (option === 'arms_factories') {
      if (S.history.reasons.some(r => r.kind === 'arms_factories')) return no(L('The state arms factories already work.', 'Państwowe zakłady zbrojeniowe już działają.'));
      return affordStatus(Q, ARMS_FACTORIES.price);
    }
    if (option === 'promote_officers') {
      if (!security.promotionTarget(S)) return no(marshalGone(S) ? L('The army no longer leans towards the sanacja.', 'Wojsko nie sprzyja już sanacji.') :
        L('The army no longer leans towards Piłsudski.', 'Wojsko nie sprzyja już Piłsudskiemu.'));
      return affordStatus(Q, PROMOTION.price);
    }
    return no(L('Unknown option.', 'Nieznana opcja.'));
  }

  function militaryChoose(Q, option) {
    const S = Q.S, t = Q.time, pol = politicsModule(), security = securityModule(), id = 'army_' + option + ':t' + t;
    // Z — 2.34: the hidden readiness of the army; from chapter III on the results no longer speak of the pressure towards a coup.
    const foreign = foreignModule(), later = rules.chapterNumber(S) >= 3;
    const readiness = kind => { if (foreign) foreign.armySpending(Q, kind); };
    if (option === 'raise_spending') {
      economy.changePool(S, -profilePrice(S, null, ARMY_SPENDING.price, 'pps'), t, id, 'More money for the army', 'Więcej pieniędzy dla wojska');
      pol.applyImpulse(Q, id, ARMY_SPENDING.pressure, 'army_spending');
      if (!armsCalm(Q)) government.factionReaction(Q, 'lewica', {dissent: ARMY_SPENDING.lewica}, {id: id, kind: 'cabinet_policy', reverse: null});
      readiness('raise');
      if (later) return result(Q, L('The army gets more money for pay, barracks and the exercises of the reservists; it costs ' + unitsText(ARMY_SPENDING.price) + '.',
        'Wojsko otrzymuje więcej pieniędzy na żołd, koszary i ćwiczenia rezerwistów; kosztuje to ' + unitsText(ARMY_SPENDING.price) + '.'));
      return result(Q, L('The army gets more money; it costs ' + unitsText(ARMY_SPENDING.price) + '. The officers are content and the pressure towards a coup falls (−' +
        Math.abs(ARMY_SPENDING.pressure) + '), but the Left of PPS protests (+' + ARMY_SPENDING.lewica + ').', 'Wojsko dostaje więcej pieniędzy; kosztuje to ' +
        unitsText(ARMY_SPENDING.price) + '. Oficerowie są zadowoleni i presja na zamach spada (−' + Math.abs(ARMY_SPENDING.pressure) + '), ale Lewica PPS ' +
        'protestuje (+' + ARMY_SPENDING.lewica + ').'));
    }
    if (option === 'arms_factories') {
      economy.changePool(S, -profilePrice(S, null, ARMS_FACTORIES.price, 'pps'), t, id, 'State arms factories', 'Państwowe zakłady zbrojeniowe');
      economy.addShock(S.economy, {id: id + ':output', channel: 'output', value: ARMS_FACTORIES.output, starts_at: t, ends_at: t + ARMS_FACTORIES.months});
      const army = security.forceOf(S, security.ARMY);
      const moved = army ? security.shiftLoyalty(army, 'loyalty_legal', ARMS_FACTORIES.loyalty) : 0;
      S.history.reasons.push({t: t, kind: 'arms_factories', moved: round(moved, 4)});
      readiness('factories');
      return result(Q, L('The state takes over and builds arms factories; it costs ' + unitsText(ARMS_FACTORIES.price) + '. For a year output rises a little and ' +
        'unemployment falls with it, and the army leans a little more to the legal authorities.', 'Państwo przejmuje i buduje zakłady zbrojeniowe; kosztuje to ' +
        unitsText(ARMS_FACTORIES.price) + '. Przez rok produkcja trochę rośnie, a bezrobocie trochę spada, wojsko zaś bardziej sprzyja legalnym władzom.'));
    }
    if (option === 'cut_spending') {
      economy.changePool(S, ARMY_CUT.pool, t, id, 'Cuts in the army', 'Cięcia w wojsku');
      pol.applyImpulse(Q, id, ARMY_CUT.pressure, 'army_spending');
      readiness('cut');
      if (later) return result(Q, L('The army gets less money; the budget gains ' + num(ARMY_CUT.pool) + ' units at once.', 'Wojsko otrzymuje mniej pieniędzy; budżet od razu zyskuje ' + num(ARMY_CUT.pool) + ' jednostki.'));
      return result(Q, L('The army gets less money; the budget gains ' + num(ARMY_CUT.pool) + ' units at once. The officers are indignant and the pressure towards a coup rises (+' +
        ARMY_CUT.pressure + ').', 'Wojsko dostaje mniej pieniędzy; budżet od razu zyskuje ' + num(ARMY_CUT.pool) + ' jednostki. Oficerowie są oburzeni, a presja na ' +
        'zamach rośnie (+' + ARMY_CUT.pressure + ').'));
    }
    const force = security.promotionTarget(S), gone = marshalGone(S), faction = pilsudczycyHere(S);
    economy.changePool(S, -PROMOTION.price, t, id, 'Promotions of officers loyal to the government', 'Awanse oficerów wiernych rządowi');
    const moved = security.promoteOfficers(Q, force, PROMOTION.loyalty);
    // Z — 2.38: the relation with Piłsudski is not changed after his death, when nothing reads it any more.
    if (!gone) government.changeRelation(Q, 'pilsudski', PROMOTION.relation, id);
    government.factionReaction(Q, 'pilsudczycy', {dissent: PROMOTION.pilsudczycy}, {id: id, kind: 'cabinet_policy', reverse: null});
    if (gone) return result(Q, L('Officers loyal to the government are promoted; it costs ' + unitsText(PROMOTION.price) + '. The officers tied to the sanacja lose their ' +
      'influence.', 'Awansują oficerowie wierni rządowi; kosztuje to ' + unitsText(PROMOTION.price) + '. Oficerowie związani z sanacją tracą wpływy.') +
      (faction ? L(' The discontent of the Piłsudczycy in PPS rises (+' + PROMOTION.pilsudczycy + ').', ' Niezadowolenie piłsudczyków w PPS wzrasta (+' + PROMOTION.pilsudczycy + ').') : ''));
    return result(Q, L('Officers loyal to the government are promoted; it costs ' + unitsText(PROMOTION.price) + '. The army leans less towards Piłsudski (−' +
      Math.round(100 * moved) + ' pp). Relations with Piłsudski worsen (−' + Math.abs(PROMOTION.relation) + ')', 'Awansują oficerowie wierni rządowi; kosztuje to ' +
      unitsText(PROMOTION.price) + '. Wojsko słabiej sprzyja Piłsudskiemu (−' + Math.round(100 * moved) + '). Stosunki z Piłsudskim się psują (−' + Math.abs(PROMOTION.relation) + ')') +
      (faction ? L(' and the Piłsudczycy of PPS protest (+' + PROMOTION.pilsudczycy + ').', ', a piłsudczycy w PPS protestują (+' + PROMOTION.pilsudczycy + ').') : '.'));
  }

  // ---- Plants of stage 6 (decision 2A; 17.12, 17.12.5) -------------------------------------------------

  // Plant records are written by PolishUnions (synthetic_plants_v1); the cards of 8.1 and 8.6 act on them.
  // P: Industry and Trade acts on the plants of industry and the railway workshops; an estate of farm labour is
  // not within its competence.
  const INDUSTRY_PLANT_BRANCHES = Object.freeze(['industry', 'rail']);

  function plantOf(S, id) {
    return S.enterprises && id ? S.enterprises.records[id] || null : null;
  }

  function plantList(S, filter) {
    if (!S.enterprises) return [];
    return Object.keys(S.enterprises.records).sort().map(id => S.enterprises.records[id]).filter(filter);
  }

  // stored = true: the English name that the records of S keep (decision 5A); otherwise the name on the screen.
  function plantLabel(plant, stored) {
    const unions = unionsModule();
    return unions ? unions.plantName(plant, stored) : plant.id;
  }

  const industryPlant = p => INDUSTRY_PLANT_BRANCHES.indexOf(p.branch) >= 0;

  function rescueTarget(S) {
    return plantList(S, p => industryPlant(p) && p.lost_capacity > 0 && !p.rescue_project_id)[0] || null;
  }

  function publicControlTarget(S) {
    return plantList(S, p => industryPlant(p) && p.owner === 'private' && !p.public_act_id)[0] || null;
  }

  function representationTarget(S, variant) {
    return plantList(S, p => industryPlant(p) && p.owner === 'public' && (variant === 'decision_rights' ?
      !(p.representation && p.representation.variant === 'decision_rights') && !p.codecision_project_id : !p.representation))[0] || null;
  }

  function rescueStatus(Q) {
    const S = Q.S;
    const prepared = projectsOf(S, 'plant_rescue', p => preparedProject(p) && p.sponsor === 'pps')[0] || null;
    if (prepared) return launchStatus(Q, 'plant_rescue', 'rescue', prepared);
    if (!rescueTarget(S)) return no(L('No factory or railway workshop needs a rescue today.',
      'Żadna fabryka ani warsztat kolejowy nie potrzebuje dziś ratunku.'));
    return launchStatus(Q, 'plant_rescue', 'rescue', null);
  }

  function publicControlStatus(Q) {
    if (!publicControlTarget(Q.S)) return no(L('No private factory or railway workshop is in trouble today.',
      'Nie ma dziś prywatnej fabryki ani warsztatu kolejowego w kłopotach.'));
    return OK;
  }

  const REPRESENTATION_BLOCK = 'Needs a public plant, after an act of public control; an owner’s agreement with a private plant cannot yet be negotiated in this chapter.';

  function representationStatus(Q, variant) {
    const S = Q.S;
    const variants = variant ? [variant] : ['consultative', 'decision_rights'];
    const reasons = [];
    for (const v of variants) {
      const prepared = v === 'decision_rights' ? projectsOf(S, 'enterprise_representation', p => p.variant === 'decision_rights' && preparedProject(p))[0] : null;
      if (prepared) return launchStatus(Q, 'enterprise_representation', 'decision_rights', prepared);
      if (representationTarget(S, v)) return v === 'decision_rights' ? launchStatus(Q, 'enterprise_representation', 'decision_rights', null) : OK;
      const any = plantList(S, p => industryPlant(p) && p.owner === 'public');
      reasons.push(!any.length ? L(REPRESENTATION_BLOCK, 'Wymaga zakładu publicznego, po akcie kontroli publicznej; porozumienia z właścicielem zakładu ' +
        'prywatnego nie da się jeszcze wynegocjować w tym rozdziale.') : v === 'consultative' ?
        L('Every public plant already has its workers’ representation.', 'Każdy zakład publiczny ma już przedstawicielstwo robotników.') :
        L('Every public plant already has co-decision or has it under way.', 'Każdy zakład publiczny ma już współdecydowanie albo jest ono w toku.'));
    }
    return no(reasons[0]);
  }

  // The finished rescue restores the recorded lost capacity of its plant once, with no universal bonus (12.4).
  function restorePlant(Q, project, t) {
    const plant = plantOf(Q.S, project.policy_choices.plant_id);
    if (!plant) return;
    plant.capacity = 100;
    plant.lost_capacity = 0;
    plant.status = 'rescued';
    plant.rescued_at = t;
    // The owner's commitment to keep the plant and its workers is settled after the execution (17.12).
    plant.employment_commitment = {since: t, status: 'active', project_id: project.id};
    plant.history.push({t: t, kind: 'rescued', project_id: project.id});
  }

  // 17.12.5: one representation record per plant. Consultation −2 grievance of its workers, co-decision −4, an
  // upgrade only the missing −2; a repeated choice gives nothing (pending for stage 7).
  function representationEffects(Q, project, t) {
    const plant = plantOf(Q.S, project.policy_choices.plant_id);
    if (!plant) return;
    const variant = project.variant, before = plant.representation ? plant.representation.variant : null;
    if (before === variant || before === 'decision_rights') return;
    plant.representation = {variant: variant, project_id: project.id, worker_actor_id: 'union:' + plant.branch, beneficiaries: ['workers'],
      information: true, covered_decisions: variant === 'decision_rights' ? ['mass dismissals', 'changes of the wage rules'] :
        ['changes of the conditions of employment, consulted without a veto'], since: t};
    const relief = variant === 'decision_rights' ? (before === 'consultative' ? -2 : -4) : -2;
    pend(project, {system: 'grievance', stage: 7, value: relief, when: 'first_effect', share: plant.workers_share,
      note: 'the workers of the ' + plantLabel(plant, true) + (before ? ', the missing difference' : '')});
    plant.history.push({t: t, kind: 'representation', variant: variant, project_id: project.id});
  }

  // 17.12.5: a decision named in co-decision needs the consent of the workers' representation; under consultation a
  // refusal is recorded but does not block, and a decision outside the covered list is never blocked.
  function plantDecisionStatus(Q, plantId, decision, workersConsent) {
    const plant = plantOf(Q.S, plantId);
    if (!plant) return no(L('Unknown plant.', 'Nieznany zakład.'));
    const rep = plant.representation;
    if (!rep || rep.variant !== 'decision_rights' || rep.covered_decisions.indexOf(decision) < 0 || workersConsent) return OK;
    return no(L('The workers’ representation of the ' + plantLabel(plant) + ' refuses its consent to ' + decision + '.',
      'Przedstawicielstwo robotników (' + plantLabel(plant) + ') nie zgadza się na: ' + ({'mass dismissals': 'masowe zwolnienia',
        'changes of the wage rules': 'zmiany zasad płac'}[decision] || decision) + '.'));
  }

  function publicControlEnacted(Q, bill, m) {
    const S = Q.S, plant = plantOf(S, bill.plant_id);
    if (!plant) return;
    plant.owner = 'public';
    plant.public_act_id = bill.id;
    plant.management = 'a public board under Industry and Trade';
    plant.history.push({t: m, kind: 'public_control', law_id: bill.id});
    economy.changeBusinessPressure(S, PUBLIC_CONTROL_BUSINESS, 'public_control:' + plant.id, m, 'public_control');
    if (bill.sponsor === 'pps' || bill.pps_vote === 'yes') propertyReaction(Q, {right: PUBLIC_CONTROL_RIGHT}, 'public_control:' + plant.id);
    programmeReaction(Q, ['law:public_control'], bill.id, {kind: 'law', law: 'public_control'}, m, bill.sponsor === 'pps' || bill.pps_vote === 'yes');
  }

  // The monthly execution of every project (12.3) for the budget of period t. Returns the inputs of the
  // economy of 11.5–11.6, each scaled once by execution; public works are bounded to 8 units together.
  function processProjects(Q, t, budgetReading) {
    const S = Q.S;
    const delivery = economy.fiscalDelivery(budgetReading.budget);
    const inputs = {works_units: 0, works_output_pp: 0, credit_support: 0, orders_output_pp: 0, land_units: 0, agrarian_delta: 0};
    const works = [];
    for (const id of Object.keys(S.projects).sort()) {
      const project = S.projects[id];
      if (!project || !PROJECT_TYPES[project.type] || !project.authorized) continue;
      if (project.status === 'completed') {
        if (project.first_effect_time === t) firstEffects(Q, project, t, inputs, 1);
        continue;
      }
      if (!liveProject(project)) continue;
      if (project.started_at !== null && t < project.started_at) continue;
      const can = stateCanExecute(Q, project);
      const coverage = can.ok ? (project.status === 'paused' ? 0 : delivery) : 0;
      project.last_coverage = coverage;
      project.last_processed_time = t;
      project.interruption_reason = !can.ok ? 'Stopped: ' + can.reason + '.' : coverage === 0 ? 'Stopped: the budget is below −5 B.' :
        coverage < 1 ? 'Limited to half: the budget is below −2 B.' : '';
      if (project.status === 'executing') {
        project.progress = Math.min(100, project.progress + (100 / project.duration_months) * coverage);
        if (project.progress >= 100 - 1e-9) completeProject(Q, project, t);
      }
      if (project.status === 'completed' && project.first_effect_time === t) {
        firstEffects(Q, project, t, inputs, coverage);
        continue;
      }
      if (project.status !== 'operating' || project.first_effect_time === null || project.first_effect_time > t) continue;
      // A payment's first relief comes with the first real payment; other effects at the first effect.
      if (project.effects_applied.indexOf('first') < 0 && (coverage > 0 || project.investment)) firstEffects(Q, project, t, inputs, coverage);
      const variant = PROJECT_TYPES[project.type].variants[project.variant];
      if (project.type === 'public_works' && variant.units) {
        works.push({units: variant.units * (project.scope || 1) * coverage, pp: variant.output_pp});
      } else if (project.type === 'credit_instrument') {
        inputs.credit_support += variant.credit_support * coverage;
        // Z — 1.93: after its year the programme ends, and the card „Kapitał na inwestycje” comes back.
        if (project.ends_at !== null && project.ends_at !== undefined && t >= project.ends_at - 1) {
          project.status = 'completed';
          project.history.push({t: t, kind: 'programme_ended'});
        }
      } else if (project.type === 'orders') {
        inputs.orders_output_pp += variant.output_pp * coverage;
        if (project.ends_at !== null && t >= project.ends_at - 1) {
          project.status = 'completed';
          project.history.push({t: t, kind: 'contract_ended'});
        }
      } else if (project.type === 'tenant_protection' && project.ends_at !== null && t >= project.ends_at - 1) {
        // Z — 0.81: the suspension of the rent rises ends after its nine months.
        project.status = 'completed';
        project.history.push({t: t, kind: 'suspension_ended'});
      }
    }
    // 11.5: at most 8 units together; one common factor scales both contributions once.
    const units = works.reduce((n, w) => n + w.units, 0);
    const scale = units > 8 ? 8 / units : 1;
    inputs.works_units = units * scale;
    inputs.works_output_pp = works.reduce((n, w) => n + w.units * w.pp, 0) * scale;
    return inputs;
  }

  // At the start of a period, before its budget: the finished currency reform changes the regime to the
  // złoty and closes the ordinary emission of the Treasury (11.4).
  function startOfPeriod(Q, t) {
    const S = Q.S, E = S.economy;
    for (const project of projectsOf(S, 'currency_reform')) {
      if (project.first_effect_time === t && E.currency_regime !== 'zloty' && project.progress >= 100) {
        E.currency_regime = 'zloty';
        for (const policy of E.policies) {
          if (policy.kind === 'emission' && (policy.ends_at === null || policy.ends_at > t)) policy.ends_at = t;
        }
        S.history.reasons.push({t: t, kind: 'currency_regime', regime: 'zloty', project_id: project.id});
        // Z — 1.01 (decision 4A): the złoty restores the revenue of the state once.
        economy.zlotyRevenue(S, t);
      }
    }
  }

  // ---- The procedure of a law (7.2, C4) ------------------------------------------------------------

  function billOffer(S, bill) {
    const cabinet = S.cabinet;
    return {by: bill.sponsor === 'pps' ? 'pps' : 'npc', kind: 'bill', programme: bill.programme, flags: bill.flags || [],
      members: cabinet ? cabinet.partner_ids.slice() : [], supporters: cabinet ? cabinet.supporter_ids.slice() : [],
      lead_party: cabinet ? cabinet.party : null, minority_terms: [], portfolios: cabinet ? cabinet.portfolios : {},
      configuration_id: cabinet ? cabinet.configuration_id : null};
  }

  // How one club votes on a bill (C4): the parties bound to the cabinet vote for its bills unless a bill
  // crosses their red line; the other clubs by their view of the programme (≥60 for, <40 against,
  // otherwise abstain); KPP and "Inne" abstain; PPS votes as decided.
  function clubVote(S, clubId, bill, offer) {
    if (clubId === 'pps') return bill.pps_vote;
    const cabinet = S.cabinet;
    const bound = cabinet && (cabinet.status === 'active' || cabinet.status === 'caretaker') ? cabinet.partner_ids.concat(cabinet.supporter_ids) : [];
    // Z — 1.89 (decision 3B of 13 XII 2026; P): while our contact with the KPP is open, the communist deputies vote for the bills of PPS;
    // otherwise they abstain, as before.
    if (clubId === 'kpp') return bill.sponsor === 'pps' && S.actors && S.actors.kpp_channel && S.actors.kpp_channel.contact_open ? 'yes' : 'abstain';
    // Z — 2.14: the club of the President's people votes for the bills of its cabinet and of PPS while it governs with us.
    if (clubId === 'zpd') return bound.indexOf('zpd') >= 0 && (bill.sponsor === 'cabinet' || bill.sponsor === 'pps') ? 'yes' : 'abstain';
    if (!government.ACTOR_PROFILES[clubId]) return 'abstain';
    if (government.redLineViolations(clubId, offer).length) return 'no';
    // Z — 1.78: a compromise of the debate names the clubs that vote for it or against it.
    const deal = dealVote(S, clubId, bill);
    if (deal) return deal;
    // Z — 0.81: the special votes of the legislative initiative (the army, the autonomy).
    const special = initiativeVote(S, clubId, bill);
    if (special) return special;
    const pair = pairVote(S, clubId, bill);
    if (pair) return pair;
    const governing = governingVote(S, clubId, bill, offer);
    if (governing) return governing;
    if (bill.sponsor === 'cabinet' && bound.indexOf(clubId) >= 0) return 'yes';
    const stance = government.programmeStance(S, clubId, offer) + pairStanceBonus(S, clubId, bill);
    // Z — 1.26 (decision 2A of 22 XI 2026): while the budget is below zero, the clubs outside the cabinet vote against a bill that costs
    // the budget, unless they strongly support it.
    if (bill.costs_budget && S.economy && S.economy.budget < 0 && bound.indexOf(clubId) < 0) return stance >= BUDGET_CRISIS_SUPPORT ? 'yes' : 'no';
    return stance >= 60 ? 'yes' : stance < government.VOTE_AGAINST_BELOW ? 'no' : 'abstain';
  }
  const BUDGET_CRISIS_SUPPORT = 75;
  // Z — 1.78 (the bill cards of 12 XII 2026; P): the clubs a compromise of the debate wins or loses — 'government' the clubs of the cabinet,
  // 'pils_friends' the clubs friendly to Piłsudski.
  function dealVote(S, clubId, bill) {
    if (!bill.initiative_bill || (!bill.compromise_yes && !bill.compromise_no)) return null;
    const t = bill.submitted_t !== undefined ? bill.submitted_t : bill.t;
    const has = list => (list || []).some(token => token === clubId ||
      (token === 'government' && cabinetSits(S) && governs(S, clubId)) ||
      (token === 'pils_friends' && pilsFriendly(t).indexOf(clubId) >= 0));
    if (has(bill.compromise_no)) return 'no';
    if (has(bill.compromise_yes)) return 'yes';
    return null;
  }

  function ppsDefaultVote(Q, bill) {
    const S = Q.S;
    if (bill.sponsor === 'pps') return 'yes';
    if (government.ppsBound(S)) return 'yes';
    const stance = government.programmeStance(S, 'pps', billOffer(S, bill));
    return stance >= 60 ? 'yes' : stance < 40 ? 'no' : 'abstain';
  }

  // Z — 0.81 (the user's note of 20 X 2026; P): on a law that changes the place of the Church (church +1 or more: the secular school,
  // the termination of pregnancy) half of the deputies of the other minorities — the Greek Catholic Ukrainians — vote against; the
  // rest vote with their club. The split part is recorded as `<club>:church`.
  const CHURCH_SPLIT = Object.freeze({other_minorities_rep: 0.5});
  const CHURCH_SPLIT_SUFFIX = ':church';

  function sejmCounts(Q, bill, programme) {
    const S = Q.S;
    const offer = billOffer(S, Object.assign({}, bill, {programme: programme || bill.programme}));
    const clubVotes = {};
    let yes = 0, no = 0, abstain = 0;
    for (const club of S.parliament.clubs) {
      const vote = clubVote(S, club.id, bill, offer);
      const share = offer.programme && offer.programme.church >= 1 && vote !== 'no' ? CHURCH_SPLIT[club.id] || 0 : 0;
      const part = Math.round(club.seats * share);
      if (part > 0) {
        clubVotes[club.id + CHURCH_SPLIT_SUFFIX] = {vote: 'no', seats: part};
        no += part;
      }
      const seats = club.seats - part;
      clubVotes[club.id] = {vote: vote, seats: seats};
      if (vote === 'yes') yes += seats; else if (vote === 'no') no += seats; else abstain += seats;
    }
    const total = S.parliament.clubs.reduce((n, club) => n + club.seats, 0);
    return {yes: yes, no: no, abstain: abstain, present: total, eligible: total, club_votes: clubVotes};
  }

  // The simplified Senate (6.4) has the party proportions of the Sejm result; each party votes as its
  // club does on the same text at the date of the review (P). The two minority segments share the
  // senators of their bloc 1/3 and 2/3.
  function senateCounts(Q, bill, programme) {
    const S = Q.S;
    const sejm = sejmCounts(Q, bill, programme);
    const seats = S.senate.club_seats || {};
    let yes = 0, no = 0, abstain = 0;
    const partyVotes = {};
    for (const party of Object.keys(seats).sort()) {
      const n = seats[party] || 0;
      if (!n) continue;
      const clubs = S.parliament.clubs.filter(club => (club.electoral_party_id || club.id) === party);
      const shares = clubs.length > 1 && party === 'minorities_bloc' ? institutions.splitMinorities(n) : null;
      for (const club of clubs.length ? clubs : [{id: party}]) {
        const part = shares ? shares[club.id] || 0 : (clubs.length ? n / clubs.length : n);
        const vote = sejm.club_votes[club.id] ? sejm.club_votes[club.id].vote : 'abstain';
        partyVotes[club.id] = {vote: vote, seats: part};
        if (vote === 'yes') yes += part; else if (vote === 'no') no += part; else abstain += part;
      }
    }
    const total = S.senate.total || 0;
    return {yes: yes, no: no, abstain: abstain, present: total, eligible: total, club_votes: partyVotes};
  }

  function recordBallot(Q, rule, bill, counts, suffix) {
    const ballot = institutions.resolveBallot(rule, Object.assign({id: 'ballot-' + bill.id + '-' + suffix, issue_id: bill.id, law_id: bill.id}, counts));
    Q.S.ballots.push(ballot);
    bill.ballot_ids.push(ballot.id);
    return ballot;
  }

  // Submitting a law: the Sejm votes at once in the decision. Z — 0.80/0.81 (decision 1A of 20 X 2026): an ordinary law takes
  // effect with the Sejm vote — the Senate stage of 30 and 60 days is a simplification left out of the game (P); a
  // constitutional amendment keeps the vote of the Senate (7.2, 7.6). Before the Senate is constituted (the first chapter
  // until the 1922 result) a constitutional amendment cannot pass.
  function submitLaw(Q, spec) {
    const S = Q.S, t = Q.time;
    const bill = {id: 'law-' + (S.parliament.laws.length + 1) + '-t' + t, kind: spec.kind, title: spec.title,
      project_id: spec.project_id || null, package_id: spec.package_id || null, sponsor: spec.sponsor || 'cabinet',
      cabinet_id: S.cabinet ? S.cabinet.id : null, chamber_id: S.parliament.chamber_id, programme: copy(spec.programme),
      flags: (spec.flags || []).slice(), variant: spec.variant || null, weaker_variant: spec.weaker_variant || null,
      weaker_programme: spec.weaker_programme ? copy(spec.weaker_programme) : null,
      rule: spec.constitutional ? 'constitutional' : 'ordinary', status: 'in_procedure', submitted_at: isoOf(t), submitted_t: t,
      ballot_ids: [], senate: null, senate_notice_due: null, senate_return_due: null, amendment: null, effective_at: null,
      enacted_variant: null, next_step: null, pps_vote: null, compromise_scope: spec.compromise_scope || null, closed_at: null,
      reason: '', instrument: spec.instrument || null, points: spec.points || 0, initiative: spec.initiative || null};
    if (spec.plant_id) bill.plant_id = spec.plant_id;
    bill.pps_vote = spec.pps_vote || ppsDefaultVote(Q, bill);
    S.parliament.laws.push(bill);
    // Z — 1.00 (the user's decision of 7 XI 2026, as in the German original): what a ministry of PPS decides takes effect at once,
    // without a vote in the Sejm or the Senate; its price is the budget, the money of the party, business and the coalition.
    if (spec.decree) {
      bill.decree = true;
      bill.senate = 'not_required';
      enactLaw(Q, bill, bill.submitted_at, bill.variant);
      return bill;
    }
    // Z — 1.80 (follow-up 18): the government gives way to our threat, and the cabinet's clubs and PPS pass the law without a rolled vote.
    if (spec.agreed) {
      bill.agreed = true;
      bill.senate = 'not_required';
      enactLaw(Q, bill, bill.submitted_at, bill.variant);
      return bill;
    }
    // Z — 1.44 (decision D2A of 28 XI 2026): the amendment of the government of June 1926 passes with what it took, without a vote.
    if (spec.cabinet_amendment) {
      bill.cabinet_amendment = true;
      bill.senate = 'not_required';
      enactLaw(Q, bill, bill.submitted_at, bill.variant);
      return bill;
    }
    // Z — 0.81: a bill of the legislative initiative brings the counts of its rolled vote.
    const counts = spec.counts ? copy(spec.counts) : sejmCounts(Q, bill);
    const ballot = recordBallot(Q, bill.rule === 'constitutional' ? 'constitutional_amendment_sejm' : 'ordinary_resolution', bill, counts, 'sejm');
    if (ballot.result !== 'passed') {
      closeLaw(Q, bill, 'rejected', ballot.result === 'no_quorum' ? 'no quorum in the Sejm' : 'no majority in the Sejm');
      return bill;
    }
    if (bill.rule !== 'constitutional') {
      bill.senate = S.senate.status === 'constituted' ? 'not_required' : 'not_constituted';
      enactLaw(Q, bill, bill.submitted_at, bill.variant);
      return bill;
    }
    // Z — 0.82: after the abolition of the Senate in the constitutional debate a change of the constitution needs the Sejm only.
    if (S.senate.status === 'abolished') {
      bill.senate = 'abolished';
      enactLaw(Q, bill, bill.submitted_at, bill.variant);
      return bill;
    }
    if (S.senate.status !== 'constituted') {
      closeLaw(Q, bill, 'rejected', 'the Senate is not yet constituted');
      return bill;
    }
    // Z — 0.82 (decision 1A of 21 X 2026): a motion of the constitutional debate is voted by both chambers on the same day; it
    // brings the counts of its rolled vote in the Senate too.
    if (spec.senate_counts) {
      const senate = recordBallot(Q, 'constitutional_amendment_senate', bill, copy(spec.senate_counts), 'senate');
      if (senate.result === 'passed') {
        bill.senate = 'accepted';
        enactLaw(Q, bill, bill.submitted_at, bill.variant);
      } else {
        bill.senate = 'rejected';
        closeLaw(Q, bill, 'rejected', 'no two-thirds majority in the Senate');
      }
      return bill;
    }
    bill.senate_notice_due = institutions.addDays(bill.submitted_at, 30);
    bill.senate_return_due = institutions.addDays(bill.submitted_at, 60);
    bill.next_step = 'senate';
    return bill;
  }

  function closeLaw(Q, bill, status, reason) {
    bill.status = status;
    bill.reason = reason || '';
    bill.closed_at = Q.time;
    bill.next_step = null;
    lawClosedHooks(Q, bill);
  }

  function enactLaw(Q, bill, iso, variant) {
    bill.status = 'enacted';
    bill.effective_at = iso;
    bill.enacted_variant = variant || bill.variant;
    bill.next_step = null;
    bill.closed_at = Q.time;
    lawEnactedHooks(Q, bill, timeOfIso(iso));
  }

  // The dated steps of the laws in procedure, chronologically up to the end of the settled period t,
  // before the finances of 4.2. The +30 step never triggers the +60 step early.
  function processLaws(Q, t) {
    const S = Q.S;
    for (const bill of S.parliament.laws) {
      if (bill.status !== 'in_procedure') continue;
      if (bill.chamber_id !== S.parliament.chamber_id) {
        closeLaw(Q, bill, 'expired', 'the Sejm that passed it has ended');
        continue;
      }
      if (bill.next_step === 'senate' && timeOfIso(bill.senate_notice_due) <= t) {
        const constitutional = bill.rule === 'constitutional';
        const ballot = recordBallot(Q, constitutional ? 'constitutional_amendment_senate' : 'senate_review', bill, senateCounts(Q, bill), 'senate');
        if (ballot.result === 'passed') {
          bill.senate = 'accepted';
          enactLaw(Q, bill, bill.senate_notice_due, bill.variant);
          continue;
        }
        if (constitutional) {
          bill.senate = 'rejected';
          closeLaw(Q, bill, 'rejected', 'no two-thirds majority in the Senate');
          continue;
        }
        bill.senate = 'amendments';
        bill.amendment = bill.weaker_variant ? {variant: bill.weaker_variant, programme: bill.weaker_programme} : {variant: null, reject: true};
        bill.next_step = 'return';
      }
      if (bill.next_step === 'return' && timeOfIso(bill.senate_return_due) <= t) returnVote(Q, bill);
    }
  }

  // On the return date (+60): the Sejm accepts the Senate's amendments by a simple majority; if not, it
  // rejects them by 11/20; without either majority the law falls (7.2; C4: no extra scene).
  function returnVote(Q, bill) {
    const S = Q.S;
    const original = sejmCounts(Q, bill);
    const amended = bill.amendment.reject ? null : sejmCounts(Q, bill, bill.amendment.programme);
    const acceptCounts = {yes: 0, no: 0, abstain: 0, club_votes: {}};
    const keepCounts = {yes: 0, no: 0, abstain: 0, club_votes: {}};
    for (const club of S.parliament.clubs) {
      const was = original.club_votes[club.id].vote;
      let prefersAmendment;
      if (bill.amendment.reject) prefersAmendment = was === 'no' ? 1 : was === 'yes' ? -1 : 0;
      else {
        const now = amended.club_votes[club.id].vote;
        const score = v => (v === 'yes' ? 1 : v === 'no' ? -1 : 0);
        prefersAmendment = Math.sign(score(now) - score(was));
        // PPS supports an amendment only within the compromise recorded at its decision (17.15).
        if (club.id === 'pps') prefersAmendment = bill.compromise_scope === bill.amendment.variant ? 1 : -1;
        if (bill.sponsor === 'cabinet' && was === 'yes' && club.id !== 'pps') prefersAmendment = prefersAmendment > 0 ? 0 : -1;
      }
      const add = (counts, vote) => {
        counts.club_votes[club.id] = {vote: vote, seats: club.seats};
        if (vote === 'yes') counts.yes += club.seats; else if (vote === 'no') counts.no += club.seats; else counts.abstain += club.seats;
      };
      add(acceptCounts, prefersAmendment > 0 ? 'yes' : prefersAmendment < 0 ? 'no' : 'abstain');
      add(keepCounts, prefersAmendment < 0 ? 'yes' : prefersAmendment > 0 ? 'no' : 'abstain');
    }
    const total = S.parliament.clubs.reduce((n, club) => n + club.seats, 0);
    const accept = recordBallot(Q, 'ordinary_resolution', bill, Object.assign({present: total, eligible: total}, acceptCounts), 'accept-amendments');
    if (accept.result === 'passed') {
      if (bill.amendment.reject) closeLaw(Q, bill, 'rejected', 'the Sejm accepted the Senate’s rejection');
      else enactLaw(Q, bill, bill.senate_return_due, bill.amendment.variant);
      return;
    }
    const keep = recordBallot(Q, 'senate_amendment_rejection', bill, Object.assign({present: total, eligible: total}, keepCounts), 'reject-amendments');
    if (keep.result === 'passed') enactLaw(Q, bill, bill.senate_return_due, bill.variant);
    else closeLaw(Q, bill, 'rejected', 'neither majority for the Senate’s amendments nor 11/20 against them');
  }

  // ---- What an enacted or failed law does --------------------------------------------------------------

  function lawEnactedHooks(Q, bill, m) {
    const S = Q.S;
    if (bill.project_id && S.projects[bill.project_id]) {
      const project = S.projects[bill.project_id];
      if (project.type === 'constitution') {
        project.status = 'executing';
        project.started_at = m;
        project.charge_from = m;
        project.launched_at = project.launched_at || m;
      }
      authorize(Q, project, m, bill.id, bill.sponsor === 'pps' || bill.pps_vote === 'yes');
      const variant = PROJECT_TYPES[project.type].variants[project.variant];
      if (variant.business) economy.changeBusinessPressure(S, variant.business, project.id + ':business', m, project.type);
      if (project.type === 'land_program' && project.policy_choices.access === 'polish_majority') {
        checkConstraints(Q, 'legal_equality', 'discrimination', {instrument: 'land_access'});
        pend(project, {system: 'trust', stage: 5, value: -6, when: 'law', note: 'excluded cells'});
        // Z — 0.97 (decision 1 of the sketch): the land goes first to Polish settlers, which pleases PSL Piast (+5).
        applyOnce(project, 'relation:settlers', () => government.changeRelation(Q, 'psl_piast', SETTLERS_PIAST, 'land_settlers:' + project.id));
        // Z — 1.94 (decision 6A; P): the land for Polish settlers on the Kresy turns the clubs of the minorities against us.
        applyOnce(project, 'relation:minorities', () => {
          government.changeRelation(Q, 'other_minorities_rep', -10, 'land_settlers:' + project.id);
          government.changeRelation(Q, 'jewish_rep', -5, 'land_settlers:' + project.id);
        });
      }
      if (project.type === 'education_program' && project.variant === 'secular') checkConstraints(Q, 'church', 1, {instrument: 'secular_school'});
      // Z — 2.09 (F3A): the peasants of PPS are pleased with the land reform, most of all with the expropriation without compensation.
      const partyRules = globalThis.PolishParty;
      if (project.type === 'land_program' && partyRules && partyRules.peasantsHere && partyRules.peasantsHere(S)) {
        applyOnce(project, 'faction:chlopi', () => government.factionReaction(Q, 'chlopi', {dissent: project.variant === 'expropriation' ? -8 : -5},
          {id: 'land:' + project.id + ':chlopi', kind: 'law', reverse: null}));
      }
      // The law of a reform is enacted once, but its hooks may be reached again in the same decision: each reaction once.
      if (variant.relations && project.sponsor === 'pps' && project.type !== 'minority_schools') {
        applyOnce(project, 'relations', () => {
          for (const party of Object.keys(variant.relations).sort()) government.changeRelation(Q, party, variant.relations[party], project.type + ':' + project.id);
          // Z — 1.83: a secular law of our ministries breaks the truce with the Church.
          if (variant.relations.church < 0) government.breakChurchTruce(Q, project.type + ':' + project.id);
        });
      }
      if (variant.grievance_start) pend(project, {system: 'grievance', stage: 7, value: variant.grievance_start, when: 'law', note: 'recipients, once'});
      // Z — 1.59: one state institution of social insurance takes the say in the funds from the unions.
      if (variant.union_dissent && S.unions) {
        applyOnce(project, 'union_dissent', () => {
          for (const b of ['industry', 'rail']) if (S.unions[b]) S.unions[b].dissent = Math.min(100, S.unions[b].dissent + variant.union_dissent);
        });
      }
      if (project.type === 'press_law') applyOnce(project, 'press_law', () => pressLawEnacted(Q, project, m));
    }
    if (bill.package_id) applyPackage(Q, bill.package_id, m, bill.id);
    if (bill.kind === 'unemployment_bill') billEnacted(Q, bill, m);
    if (bill.kind === 'instrument') {
      applyInstrument(Q, bill.instrument, m, {law_id: bill.id, sponsor: bill.sponsor, points: bill.points,
        pps_answers: bill.sponsor === 'pps' || bill.pps_vote === 'yes'});
    }
    if (bill.kind === 'public_control') publicControlEnacted(Q, bill, m);
    if (bill.kind === 'initiative') initiativeEnacted(Q, bill, m);
    S.history.reasons.push({t: m, kind: 'law_enacted', law_id: bill.id, title: bill.title, variant: bill.enacted_variant});
  }

  function lawClosedHooks(Q, bill) {
    const S = Q.S;
    if (bill.project_id && S.projects[bill.project_id]) {
      const project = S.projects[bill.project_id];
      if (bill.status !== 'enacted' && !project.authorized) {
        project.status = 'prepared';
        project.started_at = null;
        project.charge_from = null;
        project.first_effect_time = null;
        project.interruption_reason = 'The law failed (' + bill.reason + '); the preparation is kept.';
        project.history.push({t: Q.time, kind: 'law_' + bill.status, law_id: bill.id});
        if (project.type === 'army_control') project.rejected_forecast = lawForecastKey(Q, project);
      }
    }
    if (bill.kind === 'unemployment_bill' && S.chapter.unemployment_bill) {
      const record = S.chapter.unemployment_bill;
      record.status = bill.status === 'expired' ? 'expired' : 'rejected';
      record.next_step = null;
    }
    if (bill.package_id) packageFailed(Q, bill.package_id, bill);
    if (bill.kind === 'public_control' && bill.status !== 'enacted') {
      const plant = plantOf(S, bill.plant_id);
      if (plant && plant.public_act_id === bill.id) plant.public_act_id = null;
      if (plant) plant.history.push({t: Q.time, kind: 'public_control_' + bill.status, law_id: bill.id});
    }
    S.history.reasons.push({t: Q.time, kind: 'law_' + bill.status, law_id: bill.id, reason: bill.reason});
  }

  // ---- Fiscal packages and the Budget card (decision 5 of stage 4; 17.10, 17.16.4) -----------------

  function newPackage(Q, spec) {
    const S = Q.S, E = S.economy, t = Q.time;
    const pkg = {id: 'pkg-' + (E.packages.length + (E.pending_package ? 2 : 1)) + '-t' + t, cabinet_id: S.cabinet.id, proposed_at: t,
      vote_at: t + 1, instruments: spec.instruments.slice(), project_id: spec.project_id || null, necessary: !!spec.necessary,
      reason: spec.reason, revision_of: spec.revision_of || null, pps_answer: null, pps_vote: null, evaluations: [],
      position: packagePosition(spec.instruments, spec.position), status: 'pending', law_id: null, title: spec.title || null};
    E.pending_package = pkg;
    S.history.reasons.push({t: t, kind: 'package_proposed', package_id: pkg.id, instruments: pkg.instruments, necessary: pkg.necessary});
    return pkg;
  }

  // The mandatory vote of a package in the settlement after it was proposed; PPS votes as it answered
  // with the Budget card, otherwise as its role binds it.
  function voteDuePackage(Q, t) {
    const S = Q.S, E = S.economy, pkg = E.pending_package;
    if (!pkg || pkg.vote_at > t) return null;
    E.pending_package = null;
    if (!S.cabinet || S.cabinet.id !== pkg.cabinet_id || S.cabinet.status !== 'active') {
      pkg.status = 'lapsed';
      E.packages.push(pkg);
      return pkg;
    }
    E.packages.push(pkg);
    const lawNeeded = pkg.project_id ? !!projectLaw(S.projects[pkg.project_id]) : true;
    const needsVote = lawNeeded || pkg.instruments.some(kind => INSTRUMENTS[kind].law) || !!pkg.pps_plan;
    if (!needsVote) {
      pkg.status = 'passed';
      applyPackage(Q, pkg.id, t);
      return pkg;
    }
    const project = pkg.project_id ? S.projects[pkg.project_id] : null;
    const title = pkg.title || ('Fiscal package: ' + pkg.instruments.map(kind => INSTRUMENTS[kind].name).join(', '));
    const programme = project && projectLaw(project) ? Object.assign({}, projectLaw(project).programme, {fiscal: pkg.position}) : {fiscal: pkg.position};
    if (project) {
      project.launched_at = t;
      project.sponsor = 'cabinet';
      project.cabinet_id = S.cabinet.id;
      project.status = PROJECT_TYPES[project.type].on_launch === 'operating' ? 'operating' : 'executing';
      project.started_at = t;
      project.charge_from = t;
    }
    const bill = submitLaw(Q, {kind: 'package', title: title, package_id: pkg.id, project_id: pkg.project_id, sponsor: 'cabinet',
      programme: programme, pps_vote: pkg.pps_vote || undefined});
    pkg.law_id = bill.id;
    if (bill.status !== 'rejected') {
      pkg.status = bill.status === 'enacted' ? 'passed' : 'in_procedure';
      // The partners who voted against a package that burdens their programme: unagreedBurdenPoints (P).
      const ballot = S.ballots.filter(b => b.id === bill.ballot_ids[0])[0];
      for (const id of S.cabinet.agreement_ids) {
        const agreement = S.agreements[id];
        if (!agreement || (agreement.status !== 'active' && agreement.status !== 'breached')) continue;
        for (const party of agreement.parties) {
          if (party === 'pps' || !ballot.club_votes[party] || ballot.club_votes[party].vote !== 'no') continue;
          const ideal = (government.profileOf(party) || {ideals: {}}).ideals.fiscal || 0;
          const distance = Math.abs(ideal - pkg.position);
          if (distance >= 2) agreement.history.push({t: t, kind: 'unagreed_burden', points: Math.min(3, distance - 1), package_id: pkg.id});
        }
      }
    }
    return pkg;
  }

  function applyPackage(Q, packageId, m, lawId) {
    const S = Q.S, E = S.economy;
    const pkg = E.packages.filter(p => p.id === packageId)[0];
    if (!pkg || pkg.applied) return;
    // Z — 0.81: a law now takes effect inside submitLaw, before its caller records the id on the package.
    if (lawId && !pkg.law_id) pkg.law_id = lawId;
    pkg.applied = true;
    pkg.status = 'passed';
    const ppsAnswers = pkg.pps_vote === 'yes' || (!pkg.pps_vote && government.ppsBound(S));
    for (const kind of pkg.instruments) {
      applyInstrument(Q, kind, m, {law_id: pkg.law_id, sponsor: pkg.pps_plan ? 'pps' : 'cabinet', points: kind === 'emission' ? 2 : 0, pps_answers: ppsAnswers, package: true});
    }
    // Z — 1.11 (decision 1A of 8 XI 2026): a budget law of a PPS Treasury brings one unit more than the same decision on its card. Z — 1.23:
    // the card that filed it is gone (its rules went with 2.41, A15), so only a law filed in a game from before 1.23 still comes here.
    if (pkg.pps_plan) economy.changePool(S, PLAN_BONUS, m, pkg.id + ':plan', 'Budget law of PPS', 'Ustawa budżetowa PPS');
    if (pkg.project_id && S.projects[pkg.project_id] && !S.projects[pkg.project_id].authorized) authorize(Q, S.projects[pkg.project_id], m, pkg.law_id || 'package', ppsAnswers);
    if (E.package_revision && (E.package_revision.original_id === pkg.revision_of || E.package_revision.original_id === pkg.id)) E.package_revision = null;
  }

  // A refused necessary package: one revision at the next review; a refused revision or no feasible
  // variant ends in the premier's resignation (17.16.4).
  function packageFailed(Q, packageId, bill) {
    const S = Q.S, E = S.economy;
    const pkg = E.packages.filter(p => p.id === packageId)[0];
    if (!pkg) return;
    pkg.status = 'failed';
    if (pkg.project_id && S.projects[pkg.project_id] && !S.projects[pkg.project_id].authorized) {
      const project = S.projects[pkg.project_id];
      project.status = 'prepared';
      project.started_at = null;
      project.charge_from = null;
    }
    if (!pkg.necessary) return;
    if (pkg.revision_of) {
      E.package_revision = null;
      resignOverPackage(Q, pkg, 'the revised package was refused');
      return;
    }
    E.package_revision = {original_id: pkg.id, reason: pkg.reason, instruments: pkg.instruments.slice(), project_id: pkg.project_id,
      refused_at: Q.time, bill_reason: bill ? bill.reason : ''};
  }

  function resignOverPackage(Q, pkg, reason) {
    const S = Q.S;
    if (!S.cabinet || S.cabinet.id !== pkg.cabinet_id || S.cabinet.status !== 'active') return;
    S.history.reasons.push({t: Q.time, kind: 'cabinet_resigns_over_package', package_id: pkg.id, reason: reason});
    government.cabinetFalls(Q, 'resignation');
    government.writeGovernmentMirrors(Q);
  }

  // canUseBudgetCard of 17.10: an active cabinet, a pending package of this cabinet, PPS a member or a
  // supporter with current support; one answer per package, 0 T (a response to another's mandatory offer).
  function budgetCardAvailable(Q) {
    const S = Q.S;
    if (!S || S.chapter.status === 'ended' || !S.economy) return false;
    const pkg = S.economy.pending_package;
    if (!pkg || pkg.pps_answer || !cabinetActive(S) || pkg.cabinet_id !== S.cabinet.id) return false;
    const stance = government.ppsStance(S);
    return stance === 'member' || stance === 'supporter';
  }

  function budgetOffer(Q, kinds) {
    const S = Q.S;
    const offer = government.cabinetAsOffer(S);
    offer.by = 'pps';
    offer.kind = 'support_demand';
    offer.programme = Object.assign({}, S.cabinet.programme || {}, {fiscal: packagePosition(kinds, 0)});
    return offer;
  }

  // The package after a PPS condition (Z — 0.36): protect drops the benefit cut; wealth replaces the
  // burdens on broad groups with a progressive or wealth tax; loan replaces cuts with a domestic loan.
  function conditionedInstruments(Q, option) {
    const S = Q.S, E = S.economy, pkg = E.pending_package, t = Q.time;
    const kinds = pkg.instruments.slice();
    if (option === 'protect') return kinds.filter(kind => kind !== 'benefit_cut');
    if (option === 'wealth') {
      const kept = kinds.filter(kind => REGRESSIVE.indexOf(kind) < 0);
      const tax = !instrumentBlocked(Q, 'progressive') ? 'progressive' : (!runningInstrument(E, 'wealth_tax', t) ? 'wealth_tax' : null);
      return tax ? kept.concat([tax]) : null;
    }
    if (option === 'loan') return kinds.filter(kind => kind !== 'admin_cuts' && kind !== 'benefit_cut').concat(['loan']);
    return kinds;
  }

  function budgetOptionStatus(Q, option) {
    const S = Q.S, E = S.economy, pkg = E.pending_package, t = Q.time;
    if (!budgetCardAvailable(Q)) return no(L('There is no package to answer.', 'Nie ma pakietu, na który trzeba odpowiedzieć.'));
    if (option === 'support' || option === 'refuse' || option === 'abstain') return OK;
    if (option === 'protect') return pkg.instruments.indexOf('benefit_cut') >= 0 ? OK : no(L('The package cuts no benefits.', 'Pakiet nie tnie zasiłków.'));
    if (option === 'wealth') {
      if (!pkg.instruments.some(kind => REGRESSIVE.indexOf(kind) >= 0)) return no(L('The package puts no burden on broad groups to shift.', 'Pakiet nie nakłada na szerokie grupy obciążeń, które można by przenieść.'));
      if (instrumentBlocked(Q, 'progressive') && runningInstrument(E, 'wealth_tax', t)) return no(L('The taxes on the rich are already in force.', 'Podatki od bogatych już obowiązują.'));
      return OK;
    }
    if (option === 'loan') {
      if (!pkg.instruments.some(kind => kind === 'admin_cuts' || kind === 'benefit_cut')) return no(L('The package has no cuts to replace.', 'Pakiet nie ma cięć do zastąpienia.'));
      const blocked = instrumentBlocked(Q, 'loan');
      return blocked ? no(blocked) : OK;
    }
    return no(L('Unknown option.', 'Nieznana opcja.'));
  }

  // One answer: the partners evaluate a PPS condition by 8.3; accepted, the package changes and PPS
  // votes for it; refused, PPS keeps its condition and votes against. Support and refusal need no
  // evaluation. If the PPS votes were needed, a refusal means the package falls.
  function answerBudget(Q, option) {
    const S = Q.S, E = S.economy, pkg = E.pending_package;
    const status = budgetOptionStatus(Q, option);
    if (!status.available) throw new Error('answerBudget: ' + status.reason);
    government.syncRelations(Q);
    pkg.pps_answer = option;
    S.history.actions.push({t: Q.time, action_id: 'parliament.finance_amendment.' + option, package_id: pkg.id, cost_t: 0});
    if (option === 'support') { pkg.pps_vote = 'yes'; return {accepted: true, option: option}; }
    if (option === 'refuse') { pkg.pps_vote = 'no'; return {accepted: false, option: option}; }
    // Z — 1.11 (decision 6A): PPS can abstain — it takes no responsibility and does not vote against.
    if (option === 'abstain') { pkg.pps_vote = 'abstain'; return {accepted: false, option: option}; }
    const kinds = conditionedInstruments(Q, option);
    const offer = budgetOffer(Q, kinds);
    const evaluations = government.demandEvaluators(S).map(id => government.evaluatePartner(S, id, offer, government.governmentNeed(Q, id, offer)));
    const accepted = evaluations.length > 0 && evaluations.every(e => e.accept);
    pkg.evaluations = evaluations;
    if (accepted) {
      pkg.instruments = kinds;
      pkg.position = packagePosition(kinds, pkg.position);
      pkg.pps_vote = 'yes';
    } else {
      pkg.pps_vote = 'no';
    }
    return {accepted: accepted, option: option, evaluations: evaluations};
  }

  function budgetView(Q) {
    const S = Q.S, pkg = S.economy.pending_package;
    if (!pkg) return null;
    return {
      package: pkg.instruments.length ? pkg.instruments.map(instrumentName).join('; ') : L('no new instruments', 'bez nowych podatków ani cięć'),
      project: pkg.project_id && S.projects[pkg.project_id] ? projectName(S.projects[pkg.project_id].type) + ' (' +
        variantName(S.projects[pkg.project_id].variant) + ')' : '',
      reason: L(PACKAGE_REASONS[pkg.reason], PACKAGE_REASONS_PL[pkg.reason]) || pkg.reason,
      necessary: pkg.necessary,
      forecast: economy.poolText(S.economy.budget),
      vote: monthText(pkg.vote_at, 'gen'),
    };
  }

  // ---- Z — 1.11 (decision 6A of 8 XI 2026): the card “Budżet w kryzysie” in plain words ---------------------------------------
  // What the cabinet wants and what each instrument does, without numbers; three answers: support, against, abstain (Z — 1.92: no „Not now”).
  // Z — 1.92 (the user's note 12 of 13 XII 2026): what the cabinet wants to do, as a verb, and what follows, in the future tense.
  const INSTRUMENT_ACTIONS = Object.freeze({
    progressive: ['introduce a progressive tax on high incomes and wealth', 'wprowadzić progresywny podatek od wysokich dochodów i majątku'],
    progressive_top: ['tax only the highest incomes, without wealth', 'opodatkować tylko najwyższe dochody, bez majątku'],
    progressive_raise: ['extend the progressive tax to incomes and wealth', 'rozszerzyć podatek progresywny na dochody i majątek'],
    wealth_tax: ['levy an extraordinary tax on wealth', 'nałożyć nadzwyczajny podatek majątkowy'],
    indirect: ['raise the indirect taxes hidden in the prices of everyday goods', 'podnieść podatki pośrednie, ukryte w cenach codziennych towarów'],
    broad: ['raise the turnover tax, paid by shops, workshops and factories', 'podnieść podatek obrotowy, który płacą sklepy, warsztaty i fabryki'],
    customs: ['raise the fiscal customs duties', 'podnieść cła fiskalne'],
    loan: ['raise a domestic investment loan', 'zaciągnąć wewnętrzną pożyczkę inwestycyjną'],
    admin_cuts: ['cut the spending of the administration', 'obciąć wydatki administracji'],
    benefit_cut: ['cut the unemployment benefit', 'obciąć zasiłek dla bezrobotnych'],
    emission: ['print money', 'dodrukować pieniądze'],
    coinage: ['mint a transitional coinage', 'wybić przejściowy bilon'],
  });
  const INSTRUMENT_EFFECTS = Object.freeze({
    progressive: ['the budget will gain, the displeasure of the industrialists will grow clearly, the right will be stirred, the National and the Christian Democrats will be more hostile to us, and the Left of PPS will be pleased',
      'budżet zyska, niezadowolenie przemysłowców wyraźnie wzrośnie, prawica się wzburzy, endecja i chadecja będą nam bardziej wrogie, a Lewica PPS będzie zadowolona'],
    progressive_top: ['the budget will gain a little, and the displeasure of the industrialists will grow', 'budżet trochę zyska, a niezadowolenie przemysłowców wzrośnie'],
    progressive_raise: ['the budget will gain, and the displeasure of the industrialists will grow', 'budżet zyska, a niezadowolenie przemysłowców wzrośnie'],
    wealth_tax: ['the budget will gain quickly, but the industrialists will be outraged, the right will be stirred, and the National and the Christian Democrats will be more hostile to us',
      'budżet szybko zyska, ale przemysłowcy będą oburzeni, prawica się wzburzy, a endecja i chadecja będą nam bardziej wrogie'],
    indirect: ['the budget will gain, but the poorest will pay more for everyday goods, and the Left of PPS will protest', 'budżet zyska, ale najbiedniejsi zapłacą więcej za codzienne towary, a Lewica PPS zaprotestuje'],
    broad: ['the budget will gain, but the petty bourgeoisie will turn away from the parties that back it', 'budżet zyska, ale drobnomieszczaństwo odwróci się od partii, które go poprą'],
    customs: ['the budget will gain a little, but prices will rise', 'budżet trochę zyska, ale ceny wzrosną'],
    loan: ['the budget will gain now, but in a year part of the loan must be repaid', 'budżet zyska teraz, ale za rok trzeba będzie spłacić część pożyczki'],
    admin_cuts: ['the budget will gain a little, but the discontent of the public employees will grow', 'budżet trochę zyska, ale niezadowolenie urzędników wzrośnie'],
    benefit_cut: ['the budget will gain a little, but the unemployed and the Left of PPS will be furious', 'budżet trochę zyska, ale bezrobotni i Lewica PPS będą oburzeni'],
    emission: ['the budget will gain, but inflation will rise', 'budżet zyska, ale wzrośnie inflacja'],
    coinage: ['the budget will gain a little', 'budżet trochę zyska'],
  });
  const CRISIS_REASONS = Object.freeze({
    payments: ['the payments the laws require are not fully covered', 'nie starcza na płatności, których wymagają ustawy'],
    deficit: ['its spending exceeds its revenue', 'wydatki przewyższają dochody'],
    stabilisation: ['the currency reform must be paid for', 'trzeba sfinansować reformę walutową'],
    credit: ['the credit crisis needs the help of the state', 'kryzys kredytowy wymaga pomocy państwa'],
    revision: ['the Sejm has refused the previous package', 'Sejm odrzucił poprzedni pakiet'],
    obligation: ['the cabinet must keep a promise it made', 'rząd musi dotrzymać złożonej obietnicy'],
  });
  // One sentence for each measure: „Rząd chce …: …”, the next ones „Chce też …: …”.
  const instrumentSentence = (kind, first) => INSTRUMENT_ACTIONS[kind] ?
    L((first ? 'The cabinet wants to ' : 'It also wants to ') + INSTRUMENT_ACTIONS[kind][0] + ': ' + INSTRUMENT_EFFECTS[kind][0] + '.',
      (first ? 'Rząd chce ' : 'Chce też ') + INSTRUMENT_ACTIONS[kind][1] + ': ' + INSTRUMENT_EFFECTS[kind][1] + '.') :
    L((first ? 'The cabinet wants: ' : 'It also wants: ') + INSTRUMENTS[kind].name + '.', (first ? 'Rząd chce: ' : 'Chce też: ') + instrumentName(kind) + '.');
  // Would the package pass if PPS voted so (the vote of a package is deterministic)?
  function packagePassesWith(Q, pkg, vote) {
    const counts = sejmCounts(Q, {sponsor: 'cabinet', programme: {fiscal: pkg.position}, flags: [], pps_vote: vote, t: Q.time});
    return institutions.resolveBallot('ordinary_resolution', counts).result === 'passed';
  }
  function budgetCrisisView(Q) {
    const S = Q.S, pkg = S.economy.pending_package;
    if (!pkg) return;
    const reason = CRISIS_REASONS[pkg.reason] ? L(CRISIS_REASONS[pkg.reason][0], CRISIS_REASONS[pkg.reason][1]) : pkg.reason;
    const project = pkg.project_id && S.projects[pkg.project_id] ? S.projects[pkg.project_id] : null;
    // Z — 1.92 (the user's note 12 of 13 XII 2026): why the money is lacking, then what the cabinet wants to do and what follows, in
    // whole sentences, then the date of the vote.
    const measures = pkg.instruments.map((kind, i) => instrumentSentence(kind, i === 0 && !project)).join(' ');
    const what = project ? L('The cabinet carries out the ' + projectName(project.type).toLowerCase() + ' (' + variantName(project.variant) + ')' +
        (measures ? ' and must pay for it. ' + measures.replace(/^It also wants to/, 'It wants to').replace(/^It also wants:/, 'It wants:') : ' without new taxes.'),
      'Rząd przeprowadza: ' + projectName(project.type).toLowerCase() + ' (' + variantName(project.variant) + ')' +
        (measures ? ' i musi to sfinansować. ' + measures.replace(/^Chce też/, 'Chce') : ' bez nowych podatków.')) : measures;
    Q.pl_bud_intro = L('The state lacks money because ' + reason + '. ', 'Państwu brakuje pieniędzy, bo ' + reason + '. ') + what + ' ' +
      L('The Sejm votes at the settlement of ' + monthText(pkg.vote_at, 'gen') + '.', 'Sejm głosuje na początku ' + monthText(pkg.vote_at, 'gen') + '.');
    Q.pl_bud_necessary = pkg.necessary ? 1 : 0;
    Q.pl_bud_necessary_text = pkg.revision_of ? L('This is already the revised version: if the Sejm refuses it too, the premier resigns.',
      'To już poprawiona wersja: jeśli Sejm i ją odrzuci, premier poda się do dymisji.') :
      L('The premier treats the package as necessary: if the Sejm refuses it, he presents one more version, and resigns if that fails too.',
        'Premier uważa pakiet za konieczny: jeśli Sejm go odrzuci, przedstawi jeszcze jedną wersję, a gdy i ta upadnie, poda się do dymisji.');
    const lewica = pkg.instruments.map(kind => INSTRUMENTS[kind].lewica || 0);
    Q.pl_bud_support_line = L('PPS votes for and shares the responsibility for the package.', 'PPS głosuje za i współodpowiada za pakiet.') +
      (lewica.some(v => v > 0) ? L(' The Left of PPS will protest.', ' Lewica PPS będzie protestować.') : lewica.some(v => v < 0) ? L(' The Left of PPS will be pleased.', ' Lewica PPS będzie zadowolona.') : '');
    const fall = pkg.necessary ? L(', and the premier may resign.', ', a premier może podać się do dymisji.') : '.';
    // Z — 1.77 (decision 2A of 11 XII 2026): a PPS in the cabinet that does not vote for its package meets the threat of the premier.
    const threat = budgetThreatens(Q) ? ' ' + L('Because we sit in the cabinet, the premier will threaten to dismiss our ministers.',
      'Ponieważ jesteśmy w rządzie, premier zagrozi odwołaniem naszych ministrów.') : '';
    Q.pl_bud_refuse_line = L('PPS votes against. ', 'PPS głosuje przeciw. ') + (packagePassesWith(Q, pkg, 'no') ?
      L('The package will probably pass all the same.', 'Pakiet i tak raczej przejdzie.') : L('Without our votes the package will probably fail', 'Bez naszych głosów pakiet raczej upadnie') + fall) + threat;
    Q.pl_bud_abstain_line = L('PPS abstains: it takes no responsibility and does not vote against. ', 'PPS wstrzymuje się: nie bierze odpowiedzialności i nie głosuje przeciw. ') +
      (packagePassesWith(Q, pkg, 'abstain') ? L('The package will probably pass all the same.', 'Pakiet i tak raczej przejdzie.') :
        L('Without our votes for it the package will probably fail', 'Bez naszych głosów za pakiet raczej upadnie') + fall) + threat;
  }
  function budgetAnswerText(Q, option) {
    const threatened = (option === 'refuse' || option === 'abstain') && budgetThreatens(Q);
    answerBudget(Q, option);
    Q.pl_bud_threat = threatened ? 1 : 0;
    if (threatened) {
      Q.S.economy.pending_package.threat = {option: option, t: Q.time, choice: null, won: null};
      budgetThreatView(Q);
    }
    return option === 'support' ? L('PPS will vote for the package.', 'PPS zagłosuje za pakietem.') : option === 'refuse' ?
      L('PPS will vote against the package.', 'PPS zagłosuje przeciw pakietowi.') : L('PPS will abstain in the vote on the package.', 'PPS wstrzyma się od głosu nad pakietem.');
  }

  // ---- Z — 1.77 (the user's note and decision 2A of 11 XII 2026): the threat of the premier -----------------------------------------
  // A PPS that sits in a cabinet led by another party and votes against its package, or abstains, hears from the premier that he will
  // dismiss its ministers. As on the card „Piłsudski żąda posłuszeństwa”: PPS gives way and votes for the package, leaves the cabinet
  // (since 1.75 a cabinet without a majority without us falls at once, one with a majority governs on), or leans on its unions and the
  // Milicja: when the cabinet has no majority without us the premier gives way, otherwise only by chance (PolishSecurity.organisationsChance),
  // and if he does not, he dismisses our ministers. The reactions are game values (P).
  const THREAT_EFFECTS = Object.freeze({
    yield: {lewica: 4, credibility: -2},
    leave: {lewica: -3, credibility: 2, premier: -3},
    resist_won: {lewica: -2, credibility: 2, premier: -3},
    resist_lost: {lewica: -2, centrum: 2, premier: -5},
  });
  function budgetThreatens(Q) {
    const S = Q.S;
    return government.ppsStance(S) === 'member' && S.cabinet.party !== 'pps';
  }
  const premierParty = S => (S.cabinet.sanacja ? 'pilsudski' : S.cabinet.party);
  const premierWith = S => (S.cabinet.sanacja ? L('Piłsudski', 'Piłsudskim') : L('the party of the premier', 'partią premiera'));
  function budgetThreatView(Q) {
    const S = Q.S, pkg = S.economy.pending_package;
    if (!pkg || !pkg.threat) return;
    const against = pkg.threat.option === 'refuse', needs = !government.majorityWithoutPPS(S);
    Q.pl_bud_threat_intro = L('The premier warns that if PPS ' + (against ? 'votes against the package' : 'abstains') +
        ', he will dismiss our ministers, because a party that sits in the cabinet must vote for its budget. ',
      'Premier ostrzega, że jeśli PPS ' + (against ? 'zagłosuje przeciw pakietowi' : 'wstrzyma się od głosu') +
        ', odwoła naszych ministrów, bo partia, która zasiada w rządzie, ma głosować za jego budżetem. ') +
      (needs ? L('Without our votes the cabinet has no majority.', 'Bez naszych głosów rząd nie ma większości.') :
        L('The cabinet has a majority without us too.', 'Rząd ma większość także bez nas.'));
    Q.pl_bud_yield_line = L('PPS votes for the package after all and stays in the cabinet. The discontent of the Left of PPS rises (+4), and our credibility falls.',
      'PPS jednak głosuje za pakietem i zostaje w rządzie. Niezadowolenie Lewicy PPS wzrasta (+4), a nasza wiarygodność spada.');
    Q.pl_bud_leave_line = L('PPS ' + (against ? 'votes against' : 'abstains') + ' and our ministers leave the cabinet; the Left is pleased (−3), and our credibility grows. ',
      'PPS ' + (against ? 'głosuje przeciw' : 'wstrzymuje się od głosu') + ', a nasi ministrowie odchodzą z rządu; niezadowolenie Lewicy PPS spada (−3), a nasza wiarygodność rośnie. ') +
      government.withdrawOutcomeText(Q);
    Q.pl_bud_resist_line = L('We show the strength of our unions and the Milicja. ', 'Pokazujemy siłę naszych związków i Milicji. ') + (needs ?
      L('The cabinet has no majority without us, so the premier will give way and PPS will stay in the cabinet; our relation with ' + premierWith(S) + ' will worsen.',
        'Rząd nie ma większości bez nas, więc premier ustąpi, a PPS zostanie w rządzie; stosunki z ' + premierWith(S) + ' się pogorszą.') :
      L('The cabinet has a majority without us, so the premier will give way only if this strength frightens him; otherwise he will dismiss our ministers.',
        'Rząd ma większość bez nas, więc premier ustąpi tylko wtedy, gdy ta siła go przestraszy; inaczej odwoła naszych ministrów.'));
  }
  function threatReact(Q, spec, cause) {
    const S = Q.S, premier = premierParty(S);
    for (const faction of ['lewica', 'centrum']) {
      if (spec[faction]) government.factionReaction(Q, faction, {dissent: spec[faction]}, {id: cause, kind: 'budget_threat', reverse: null});
    }
    if (spec.credibility) government.changeCredibility(Q, cause, spec.credibility, 'budget_threat');
    if (spec.premier && premier && S.actors.relations[premier] !== undefined) government.changeRelation(Q, premier, spec.premier, cause);
  }
  const LEFT_TEXT = Object.freeze({
    falls: ['Without our votes the cabinet has no majority and resigns.', 'Bez naszych głosów rząd nie ma większości i podaje się do dymisji.'],
    majority: ['The cabinet governs on without us.', 'Rząd rządzi dalej bez nas.'],
    constructive: ['The cabinet governs on without a majority until the Sejm elects a successor.', 'Rząd rządzi dalej bez większości, dopóki Sejm nie wybierze następcy.'],
    kept: ['The President keeps the cabinet in office.', 'Prezydent utrzymuje rząd u władzy.'],
  });
  function budgetThreatChoose(Q, choice) {
    const S = Q.S, pkg = S.economy.pending_package;
    if (!pkg || !pkg.threat || pkg.threat.choice || ['yield', 'leave', 'resist'].indexOf(choice) < 0 || !budgetThreatens(Q)) throw new Error('budgetThreatChoose: ' + choice);
    const against = pkg.threat.option === 'refuse', cause = 'budget_threat:' + pkg.id + ':' + choice;
    const vote = against ? L('votes against the package', 'głosuje przeciw pakietowi') : L('abstains', 'wstrzymuje się od głosu');
    const leftText = left => { const text = LEFT_TEXT[left.fell ? 'falls' : left.outcome] || LEFT_TEXT.majority; return L(text[0], text[1]); };
    pkg.threat.choice = choice;
    S.history.actions.push({t: Q.time, action_id: 'parliament.finance_amendment.threat_' + choice, package_id: pkg.id, cost_t: 0});
    let text;
    if (choice === 'yield') {
      threatReact(Q, THREAT_EFFECTS.yield, cause);
      pkg.pps_answer = 'support';
      pkg.pps_vote = 'yes';
      text = L('PPS gives way: it will vote for the package, and our ministers stay in the cabinet.', 'PPS ustępuje: zagłosuje za pakietem, a nasi ministrowie zostają w rządzie.');
    } else if (choice === 'leave') {
      threatReact(Q, THREAT_EFFECTS.leave, cause);
      const left = government.leaveCabinet(Q, 'pps', 'budget_threat');
      text = 'PPS ' + vote + L(', and our ministers leave the cabinet. ', ', a nasi ministrowie odchodzą z rządu. ') + leftText(left);
    } else {
      const won = !government.majorityWithoutPPS(S) || rules.roll(S, 'budget_threat:' + pkg.id) < securityModule().organisationsChance(S);
      pkg.threat.won = won;
      threatReact(Q, won ? THREAT_EFFECTS.resist_won : THREAT_EFFECTS.resist_lost, cause + (won ? ':won' : ':lost'));
      if (won) {
        text = L('PPS refuses and shows the strength of its unions and the Milicja; the premier gives way, and our ministers stay in the cabinet. PPS ',
          'PPS odmawia i pokazuje siłę swoich związków i Milicji; premier ustępuje, a nasi ministrowie zostają w rządzie. PPS ') + vote + '.';
      } else {
        const left = government.leaveCabinet(Q, 'pps', 'budget_dismissed');
        text = L('PPS refuses, but the premier does not give way and dismisses our ministers. ', 'PPS odmawia, ale premier nie ustępuje i odwołuje naszych ministrów. ') + leftText(left);
      }
    }
    government.writeGovernmentMirrors(Q);
    if (lateParty && lateParty()) lateParty().writeMirrors(Q);
    Q.pl_bud_result = text;
    return pkg.threat;
  }

  // Z — 1.11: what a budget law of a PPS Treasury from before 1.23 brings above the same decision on the card of the Treasury (P).
  const PLAN_BONUS = 1;

  const PACKAGE_REASONS = Object.freeze({
    payments: 'current legal payments are not fully financed', deficit: 'the budget has fallen below zero', stabilisation: 'the currency reform',
    credit: 'the credit crisis', revision: 'the revision of a refused package', obligation: 'a promise of the cabinet', pps_plan: 'the budget law of PPS',
  });
  const PACKAGE_REASONS_PL = Object.freeze({
    payments: 'bieżące płatności ustawowe nie są w pełni sfinansowane', deficit: 'budżet spadł poniżej zera', stabilisation: 'reforma walutowa',
    credit: 'kryzys kredytowy', revision: 'rewizja odrzuconego pakietu', obligation: 'obietnica gabinetu', pps_plan: 'ustawa budżetowa PPS',
  });

  // ---- The cabinet's own initiative (17.16.4, economic part; decision 1 of stage 4) ------------------

  // Short programmes of the profiles (P): the order of revenue proposals and the stabilisation variant.
  const CABINET_PROFILES = Object.freeze({
    expert: {revenue: ['broad', 'admin_cuts'], stabilisation: 'gradual', stabilisation_financing: []},
    grabski: {revenue: ['broad', 'admin_cuts'], stabilisation: 'rapid_cuts', stabilisation_financing: ['admin_cuts', 'wealth_tax'], credit_necessary: true},
    skrzynski: {revenue: ['broad', 'wealth_tax'], stabilisation: 'gradual', stabilisation_financing: []},
    right: {revenue: ['broad', 'admin_cuts'], stabilisation: 'rapid_cuts', stabilisation_financing: ['admin_cuts']},
    left: {revenue: ['progressive', 'wealth_tax'], stabilisation: 'protected', stabilisation_financing: ['wealth_tax']},
    broad: {revenue: ['broad', 'wealth_tax'], stabilisation: 'gradual', stabilisation_financing: []},
  });

  function cabinetProfile(cabinet) {
    // 9.7: a toleration by PPS for a loan and limited cuts changes Grabski's variant to the gradual one.
    if (cabinet.pm === 'grabski' && cabinet.stabilisation_terms === 'loan') {
      return Object.assign({}, CABINET_PROFILES.grabski, {stabilisation: 'gradual', stabilisation_financing: ['loan']});
    }
    // 9.7 (stage 6): protections and a heavier burden on wealth — stabilisation with protections, the wealth tax first.
    if (cabinet.pm === 'grabski' && cabinet.stabilisation_terms === 'protections') {
      return Object.assign({}, CABINET_PROFILES.grabski, {revenue: ['wealth_tax', 'broad'], stabilisation: 'protected', stabilisation_financing: ['wealth_tax']});
    }
    if (cabinet.pm === 'grabski') return CABINET_PROFILES.grabski;
    if (cabinet.pm === 'skrzynski') return CABINET_PROFILES.skrzynski;
    const config = cabinet.configuration_id;
    if (config === 'chjeno_piast') return CABINET_PROFILES.right;
    if (['pps_majority', 'left_minority', 'left_labour', 'centre_left', 'united_left', 'workers_front'].indexOf(config) >= 0) return CABINET_PROFILES.left;
    if (['broad_centre', 'national_unity', 'skrzynski_broad'].indexOf(config) >= 0) return CABINET_PROFILES.broad;
    return CABINET_PROFILES.expert;
  }

  // Z — 1.74 (decision 3B of 10 XII 2026): the review of a toleration says in plain words what the cabinet does in the budget (its revenue
  // programme above, cuts first), whether we agree, and whether it needs our votes.
  const BUDGET_WORDS = Object.freeze({admin_cuts: ['cuts in the spending of the state', 'cięcia wydatków państwa'],
    broad: ['the turnover tax', 'podatek obrotowy'], wealth_tax: ['a wealth tax', 'podatek majątkowy'],
    progressive: ['higher taxes on the well-off', 'wyższe podatki dla zamożnych']});
  function tolerationReviewText(Q) {
    const S = Q.S, cabinet = S.cabinet, open = government.responseCase(Q);
    if (!cabinet || !open || (open.kind !== 'review' && open.kind !== 'renewal')) return '';
    // Z — 2.40: the cabinet in its Polish case (PolishGovernment.cabinetPl).
    const en = government.cabinetEn(cabinet);
    const head = open.kind === 'review' ?
      L('For three months we have tolerated ' + en + '.', 'Od trzech miesięcy tolerujemy ' + government.cabinetPl(cabinet, 'acc') + '.') :
      L('Our six-month agreement to tolerate ' + en + ' is ending.', 'Kończy się nasze sześciomiesięczne porozumienie o tolerowaniu ' + government.cabinetPl(cabinet, 'gen') + '.');
    // Z — 1.90 (decision 2A of 13 XII 2026): the end of the term comes once; kept support goes on without a term.
    // Z — 1.91 (decision 5A of 13 XII 2026): the card „Poparcie dla rządu” comes back only when the cabinet acts against us.
    const tail = open.kind === 'renewal' ? L(' If we keep our support, the toleration goes on without a term, and we will decide on it again only when the cabinet acts against us.',
      ' Jeśli pozostaniemy przy poparciu, tolerowanie potrwa bez terminu, a zdecydujemy o nim ponownie dopiero wtedy, gdy rząd wystąpi przeciw nam.') : '';
    return head + tolerationBudgetText(Q) + tail;
  }
  // What the cabinet relies on in the budget, whether we agree and whether it needs our votes; also on the card „Poparcie dla rządu” (1.90).
  function tolerationBudgetText(Q) {
    const S = Q.S, cabinet = S.cabinet;
    if (!cabinet) return '';
    const revenue = cabinetProfile(cabinet).revenue.slice().sort((a, b) => (b === 'admin_cuts') - (a === 'admin_cuts'));
    const words = revenue.filter((k, i) => BUDGET_WORDS[k] && revenue.indexOf(k) === i).map(k => L(BUDGET_WORDS[k][0], BUDGET_WORDS[k][1]));
    const list = words.length > 1 ? words.slice(0, -1).join(', ') + L(' and ', ' i ') + words[words.length - 1] : words.join('');
    const course = list ? L(' In the budget it relies on ' + list + '.', ' W budżecie stawia on na ' + list + '.') : '';
    const harsh = revenue.indexOf('admin_cuts') >= 0 || revenue.indexOf('broad') >= 0;
    const need = !government.majorityWithoutPPS(S);
    const stance = harsh ? (need ? L(' We do not agree with this, and the cabinet needs our votes.', ' Nie zgadzamy się z tym, a rząd potrzebuje naszych głosów.') :
      L(' We do not agree with this, but the cabinet has a majority without our votes as well.', ' Nie zgadzamy się z tym, ale rząd ma większość także bez naszych głosów.')) :
      (need ? L(' The cabinet needs our votes.', ' Rząd potrzebuje naszych głosów.') : L(' The cabinet has a majority without our votes as well.', ' Rząd ma większość także bez naszych głosów.'));
    return course + stance;
  }

  function financialCrisis(S) {
    const E = S.economy;
    return economy.fiscalCrisis(E) || economy.currencyCrisis(E) || !!currencyProject(S);
  }

  // Z — 2.45: while our settlement with the industrialists runs, a cabinet with PPS or backed by PPS does not reach for the taxes on the rich: it takes
  // the turnover tax or a loan instead. Only a decision of PPS itself breaks the settlement (capitalBreach).
  const dealHolds = Q => economy.dealRuns(Q.S.economy, Q.time) && economy.cabinetWithUs(Q.S);
  const cabinetTaxBlocked = (Q, kind) => !!instrumentBlocked(Q, kind) || (!!PROPERTY_RIGHT[kind] && dealHolds(Q));
  function nextRevenue(Q, profile, exclude) {
    const list = dealHolds(Q) ? profile.revenue.concat(['broad', 'loan']) : profile.revenue;
    return list.filter(kind => (exclude || []).indexOf(kind) < 0 && !cabinetTaxBlocked(Q, kind))[0] || null;
  }

  function cabinetTxn(Q, t, kind, detail) {
    const S = Q.S;
    const txn = {id: 'cab-' + S.cabinet.id + '-t' + t + '-' + kind, action_id: 'cabinet.' + kind, instance_id: null, source: 'cabinet', time: t,
      input_revision: S.turn.action_serial, phase: 'settled', resource_cost: {}, transfers: [], effects: [detail || {}], cooldowns: {},
      consumes_month: false, selected_options: [], cabinet_id: S.cabinet.id};
    S.history.actions.push(txn);
    return txn;
  }

  // Obligations of this cabinet that it executes itself: due promises in portfolios PPS does not hold.
  function dueObligationStep(Q, t) {
    const S = Q.S, cabinet = S.cabinet;
    const candidates = [];
    // Z — Koalicja: the promises of the agreements (the minority concessions) and the points of the cabinet's plan.
    const sources = cabinet.agreement_ids.map(id => S.agreements[id])
      .filter(agreement => agreement && (agreement.status === 'active' || agreement.status === 'breached')).map(agreement => agreement.obligations)
      .concat([cabinet.plan || []]);
    for (const list of sources) {
      for (const o of list) {
        // Stage 8: an accepted compromise with Piłsudski is the cabinet's own initiative (16.7 accepted executor).
        if (o.required_military && government.liveObligation(o) && (o.fulfillment || 0) < 1 && o.status !== 'void') {
          candidates.push(o);
          continue;
        }
        if (!o.required_project || o.required_project === 'constitution' || !government.liveObligation(o) || (o.fulfillment || 0) >= 1) continue;
        if (o.portfolio && !npcHolds(S, o.portfolio)) continue;
        candidates.push(o);
      }
    }
    candidates.sort((a, b) => a.due_at - b.due_at || compareId(a.id, b.id));
    for (const o of candidates) {
      if (o.required_military) return {obligation: o, military: o.required_military};
      const variants = o.required_variants || Object.keys(PROJECT_TYPES[o.required_project].variants);
      const running = projectsOf(S, o.required_project, p => variants.indexOf(p.variant) >= 0 && (liveProject(p) || p.status === 'completed'));
      if (running.length) continue;
      return {obligation: o, type: o.required_project, variant: variants[0]};
    }
    return null;
  }

  function reviewReason(Q, t, result) {
    Q.S.history.reasons.push(Object.assign({t: t, kind: 'npc_review', cabinet_id: Q.S.cabinet ? Q.S.cabinet.id : null}, result));
    return result;
  }

  // One review a month (17.16.4): at most one new initiative, outside the portfolios PPS controls,
  // with the same projects, B costs, laws and executors; it spends no PPS action and never moves the
  // clock. Priority: the one revision of a refused necessary package, threatened legal payments and due
  // agreements, then the profile: stabilisation at the financial crisis of 11.9, the credit response,
  // revenue at a deficit. No feasible initiative records its reason.
  function cabinetReview(Q, t) {
    const S = Q.S, cabinet = S.cabinet, E = S.economy;
    if (!cabinet || S.chapter.status === 'ended') return null;
    if (S.scenario.npc_reviewed_time === t) return null;
    S.scenario.npc_reviewed_time = t;
    if (cabinet.status !== 'active') return reviewReason(Q, t, {result: 'none', reason: 'caretaker: only current tasks continue'});
    if (E.pending_package) return reviewReason(Q, t, {result: 'none', reason: 'a package waits for its vote'});
    const profile = cabinetProfile(cabinet);
    const last = E.history[E.history.length - 1] || null;
    const protection = operatingProtection(S);
    // The one revision of a refused necessary package answers the same need, so it comes before a new
    // first proposal; the same offer is never repeated.
    if (E.package_revision) {
      const revision = E.package_revision;
      const kinds = revisionInstruments(Q, profile, revision);
      if (!kinds) {
        E.package_revision = null;
        resignOverPackage(Q, {id: revision.original_id, cabinet_id: cabinet.id}, 'no legal and financially feasible revision');
        return reviewReason(Q, t, {result: 'resignation', reason: 'no feasible revision'});
      }
      cabinetTxn(Q, t, 'revision', {instruments: kinds});
      const pkg = newPackage(Q, {instruments: kinds, necessary: true, reason: 'revision', revision_of: revision.original_id, project_id: revision.project_id});
      return reviewReason(Q, t, {result: 'package', package_id: pkg.id});
    }
    // 1a. Current legal payments not fully financed: revenue first.
    if (npcHolds(S, 'finance') && protection && protection.last_coverage !== null && protection.last_coverage < 1) {
      const kind = nextRevenue(Q, profile);
      if (kind) {
        cabinetTxn(Q, t, 'revenue', {instrument: kind, reason: 'payments'});
        return reviewReason(Q, t, {result: 'package', package_id: newPackage(Q, {instruments: [kind], necessary: true, reason: 'payments'}).id});
      }
    }
    // 1b. A due promise of this cabinet in a portfolio of its own.
    const step = dueObligationStep(Q, t);
    if (step && step.military) {
      const security = securityModule();
      const done = security ? security.cabinetConcession(Q, t, step.obligation, step.military) : {executed: false, reason: 'no forces of the state'};
      cabinetTxn(Q, t, done.executed ? 'military_compromise' : 'military_compromise_refused', {obligation_id: step.obligation.id, reason: done.reason || null});
      return reviewReason(Q, t, {result: done.executed ? 'military_compromise' : 'military_compromise_refused', obligation_id: step.obligation.id,
        agreement_id: done.agreement_id || null, reason: done.reason || null});
    }
    if (step) {
      const result = obligationInitiative(Q, t, step);
      if (result) return result;
    }
    // 3a. Stabilisation at the financial crisis: preparation first, the launch at the next initiative.
    if (npcHolds(S, 'finance') && financialCrisis(S)) {
      const reform = currencyProject(S);
      if (!reform) {
        const variant = profile.stabilisation === 'protected' && !protection ? 'gradual' : profile.stabilisation;
        const project = prepareProject(Q, 'currency_reform', variant, {sponsor: 'cabinet', cabinet_id: cabinet.id});
        cabinetTxn(Q, t, 'prepare', {project_id: project.id, variant: variant});
        return reviewReason(Q, t, {result: 'prepared', project_id: project.id});
      }
      if (preparedProject(reform)) {
        const kinds = stabilisationFinancing(Q, reform, profile);
        cabinetTxn(Q, t, 'launch', {project_id: reform.id, instruments: kinds});
        const pkg = newPackage(Q, {instruments: kinds, project_id: reform.id, necessary: true, reason: 'stabilisation',
          title: 'Currency reform (' + VARIANT_NAMES[reform.variant] + ')' + (kinds.length ? ' with ' + kinds.map(k => INSTRUMENTS[k].name).join(', ') : '')});
        return reviewReason(Q, t, {result: 'package', package_id: pkg.id});
      }
    }
    // 3b. A credit crisis puts the credit response before voluntary investments.
    if ((npcHolds(S, 'finance') || npcHolds(S, 'economic')) && economy.creditCrisis(E, t)) {
      const instrument = currentCredit(S);
      if (!instrument) {
        const project = prepareProject(Q, 'credit_instrument', 'public', {sponsor: 'cabinet', cabinet_id: cabinet.id});
        cabinetTxn(Q, t, 'prepare', {project_id: project.id});
        return reviewReason(Q, t, {result: 'prepared', project_id: project.id});
      }
      if (preparedProject(instrument)) {
        // Z — 1.01: the cabinet launches it when its price is in the pool.
        if (E.budget >= (instrument.price_B || 0)) {
          launchProject(Q, instrument, {sponsor: 'cabinet'});
          cabinetTxn(Q, t, 'launch', {project_id: instrument.id});
          return reviewReason(Q, t, {result: 'launched', project_id: instrument.id});
        }
        if (profile.credit_necessary && !cabinetTaxBlocked(Q, 'wealth_tax')) {
          cabinetTxn(Q, t, 'launch', {project_id: instrument.id, instruments: ['wealth_tax']});
          const pkg = newPackage(Q, {instruments: ['wealth_tax'], project_id: instrument.id, necessary: true, reason: 'credit', revision_of: 'infeasible-' + instrument.id});
          return reviewReason(Q, t, {result: 'package', package_id: pkg.id});
        }
        if (profile.credit_necessary) {
          resignOverPackage(Q, {id: 'infeasible-' + instrument.id, cabinet_id: cabinet.id}, 'no financing for the necessary credit response');
          return reviewReason(Q, t, {result: 'resignation', reason: 'no financing for the credit response'});
        }
      }
    }
    // 3c. Revenue at a deficit; necessary when promised programmes are limited.
    if (npcHolds(S, 'finance') && last && last.budget < 0) {
      const kind = nextRevenue(Q, profile);
      if (kind) {
        const necessary = projectsOf(S, null, p => liveProject(p) && p.last_coverage !== null && p.last_coverage < 1).length > 0;
        cabinetTxn(Q, t, 'revenue', {instrument: kind, reason: 'deficit'});
        return reviewReason(Q, t, {result: 'package', package_id: newPackage(Q, {instruments: [kind], necessary: necessary, reason: 'deficit'}).id});
      }
    }
    return reviewReason(Q, t, {result: 'none', reason: 'no feasible initiative'});
  }

  function stabilisationFinancing(Q, reform, profile) {
    const S = Q.S, E = S.economy, t = Q.time;
    const kinds = [];
    if (reform.variant === 'rapid_cuts') {
      if (!runningInstrument(E, 'admin_cuts', t) && !runningInstrument(E, 'benefit_cut', t)) kinds.push('admin_cuts');
      if (profile.stabilisation_financing.indexOf('wealth_tax') >= 0 && !cabinetTaxBlocked(Q, 'wealth_tax')) kinds.push('wealth_tax');
    } else if (reform.variant === 'protected') {
      if (!runningInstrument(E, 'wealth_tax', t) && !runningInstrument(E, 'loan', t)) kinds.push(cabinetTaxBlocked(Q, 'wealth_tax') ? 'loan' : 'wealth_tax');
    } else if (profile.stabilisation_financing.indexOf('loan') >= 0 && !instrumentBlocked(Q, 'loan')) {
      kinds.push('loan');
    }
    return kinds;
  }

  // The one revision (17.16.4): the refused instruments replaced by the next feasible revenue of the
  // profile; for a stabilisation or credit package, the same project with a wealth tax instead.
  function revisionInstruments(Q, profile, revision) {
    if (revision.project_id) {
      const kinds = revision.instruments.filter(kind => kind !== 'admin_cuts' && kind !== 'benefit_cut');
      if (kinds.indexOf('wealth_tax') < 0 && !cabinetTaxBlocked(Q, 'wealth_tax')) kinds.push('wealth_tax');
      return JSON.stringify(kinds) === JSON.stringify(revision.instruments) ? null : kinds;
    }
    const kind = nextRevenue(Q, profile, revision.instruments);
    return kind ? [kind] : null;
  }

  function obligationInitiative(Q, t, step) {
    const S = Q.S, cabinet = S.cabinet;
    const type = PROJECT_TYPES[step.type];
    const variants = step.obligation.required_variants || [step.variant];
    // One protection project for the same recipients: an existing one is restored to the full benefit.
    const existing = step.type === 'worker_protection' ? operatingProtection(S) : null;
    if (existing) {
      repriceProject(Q, existing, 'full', t);
      existing.history.push({t: t, kind: 'restored_full', by: 'cabinet'});
      cabinetTxn(Q, t, 'restore', {project_id: existing.id, obligation_id: step.obligation.id});
      return reviewReason(Q, t, {result: 'restored', project_id: existing.id, obligation_id: step.obligation.id});
    }
    const prepared = projectsOf(S, step.type, p => preparedProject(p) && variants.indexOf(p.variant) >= 0)[0] || null;
    if (type.klass === 'small') {
      const project = prepared || createProject(Q, step.type, step.variant, {sponsor: 'cabinet', cabinet_id: cabinet.id});
      if (step.obligation.reform_demand) project.pps_demand = step.obligation.topic;
      launchProject(Q, project, {sponsor: 'cabinet'});
      cabinetTxn(Q, t, 'launch', {project_id: project.id, obligation_id: step.obligation.id});
      return reviewReason(Q, t, {result: 'launched', project_id: project.id, obligation_id: step.obligation.id});
    }
    if (!prepared) {
      const fields = {sponsor: 'cabinet', cabinet_id: cabinet.id};
      if (step.type === 'land_program') fields.policy_choices = {access: 'equal'};
      const project = prepareProject(Q, step.type, step.variant, fields);
      if (step.obligation.reform_demand) project.pps_demand = step.obligation.topic;
      if (type.tranches) project.tranche = nextTranche(S, step.type, step.variant);
      cabinetTxn(Q, t, 'prepare', {project_id: project.id, obligation_id: step.obligation.id});
      return reviewReason(Q, t, {result: 'prepared', project_id: project.id, obligation_id: step.obligation.id});
    }
    // Existing promises may start even beyond the voluntary −2 B threshold (11.3).
    launchProject(Q, prepared, {sponsor: 'cabinet'});
    cabinetTxn(Q, t, 'launch', {project_id: prepared.id, obligation_id: step.obligation.id});
    return reviewReason(Q, t, {result: 'launched', project_id: prepared.id, obligation_id: step.obligation.id});
  }

  // ---- Promises: project progress → fulfilment (9.1; decision 3 of stage 4) -------------------------

  function obligationMet(Q, o, t) {
    const S = Q.S;
    if (o.required_project === 'constitution') return !!reformsRecord(Q)[(o.required_variants || [])[0]];
    const variants = o.required_variants;
    return projectsOf(S, o.required_project, p => !variants || variants.indexOf(p.variant) >= 0).some(p => {
      if (o.required_stage === 'operating') return p.status === 'operating' && p.authorized && (p.first_effect_time === null || p.first_effect_time <= t) &&
        (p.last_coverage === null ? false : p.last_coverage >= (o.min_coverage || 1));
      if (o.required_stage === 'completed') return (p.status === 'completed' || p.status === 'operating') && p.first_effect_time !== null && p.first_effect_time <= t + 1 && p.progress >= 100;
      // Z — 1.33: a reform demanded by PPS is kept once the cabinet has started it under its authority.
      if (o.required_stage === 'launched') return p.authorized && REFORM_LIVE.indexOf(p.status) >= 0;
      return false;
    });
  }

  function updateObligations(Q, t) {
    const S = Q.S;
    // Z — Koalicja: the points of the sitting cabinet's plan are followed like promises and closed when met; nobody settles them.
    const plan = S.cabinet && S.cabinet.plan ? S.cabinet.plan : [];
    for (const o of plan) {
      if (o.status !== 'active' && o.status !== 'open') continue;
      let met;
      if (o.required_military) {
        const pils = S.actors.pilsudski && S.actors.pilsudski.agreement_id ? S.agreements[S.actors.pilsudski.agreement_id] : null;
        met = !!pils && pils.status === 'active' && pils.execution_started_at !== null && pils.obligation_id === o.id;
      } else {
        met = !!o.required_project && obligationMet(Q, o, t);
      }
      o.fulfillment = met ? 1 : 0;
      o.last_checked = t;
      if (met) { o.status = 'fulfilled'; o.fulfilled_at = t; }
      // A late point is no broken promise of PPS, but the Sejm's authority notes it (PolishPolitics.scanJournal).
      // The settlement of period t precedes the month t+1, in which a promise of an agreement was found overdue (due_at < t+1).
      else if (o.status === 'active' && o.due_at !== null && o.due_at !== undefined && o.due_at <= t && o.overdue_at === undefined) o.overdue_at = t + 1;
    }
    for (const id of Object.keys(S.agreements).sort()) {
      const agreement = S.agreements[id];
      if (agreement.status !== 'active' && agreement.status !== 'breached') continue;
      for (const o of agreement.obligations) {
        if (o.required_military && (o.status === 'active' || o.status === 'breached')) {
          // Met while the agreement with Piłsudski that the cabinet concluded for it is being executed.
          const pils = S.actors.pilsudski && S.actors.pilsudski.agreement_id ? S.agreements[S.actors.pilsudski.agreement_id] : null;
          o.fulfillment = pils && pils.status === 'active' && pils.execution_started_at !== null && pils.obligation_id === o.id ? 1 : 0;
          o.last_checked = t;
          continue;
        }
        if (!o.required_project || o.status === 'fulfilled' || o.status === 'awaiting_later_stage') continue;
        const met = obligationMet(Q, o, t);
        if (o.status === 'open') {
          if (met) { o.status = 'active'; o.due_at = t; o.fulfillment = 1; o.last_checked = t; }
          continue;
        }
        if (o.status !== 'active' && o.status !== 'breached') continue;
        o.fulfillment = met ? 1 : 0;
        o.last_checked = t;
      }
    }
  }

  // 17.4: PPS's own overdue obligations (as the agreements of 9.2 see them at the same settlement) and
  // its responsibility for the cabinet.
  function ppsOverdueWeight(Q, at) {
    const S = Q.S, time = at === undefined ? Q.time : at;
    let weight = 0;
    for (const id of Object.keys(S.agreements).sort()) {
      const agreement = S.agreements[id];
      if (agreement.status !== 'active' && agreement.status !== 'breached') continue;
      for (const o of agreement.obligations) {
        if (government.overdueObligation(o, time) && government.ppsResponsible(S, agreement, o)) weight += o.weight;
      }
    }
    return weight;
  }

  function ppsResponsibility(S) {
    const cabinet = S.cabinet;
    if (!cabinet || (cabinet.status !== 'active' && cabinet.status !== 'caretaker')) return 0;
    if (cabinet.partner_ids.indexOf('pps') >= 0) return 1;
    if (cabinet.supporter_ids.indexOf('pps') >= 0) return 0.5;
    return 0;
  }

  // ---- The monthly settlement in the order of 4.2 (steps 4–6) ---------------------------------------

  // Called once per settled month from post_event, for period t = settlement.t: dated law steps and
  // scenario effects, the vote of a pending package, one review of the cabinet, the state finances and
  // the execution of projects, the economy of period t, then the flow of 5.6, the outflow of 17.4 and the
  // fulfilment of promises. The agreements (9.2) and the history record follow in post_event.
  // The clock has already moved to t+1 (4.1); the steps of period t run with the date of t, so an
  // initiative of the cabinet, a vote or a launch belongs to the month it settles.
  function settleMonth(Q, settlement) {
    const S = Q.S, t = settlement.t;
    const clock = {time: Q.time, year: Q.year, month: Q.month};
    Q.time = t;
    Q.year = rules.yearOf(t);
    Q.month = rules.monthOf(t);
    try {
      processLaws(Q, t);
      startOfPeriod(Q, t);
      voteDuePackage(Q, t);
      cabinetReview(Q, t);
      processLaws(Q, t);
      const budget = economy.budgetAt(S, t);
      const inputs = processProjects(Q, t, budget);
      // Z — 1.97: in chapter III the policy of the government and the stronger projects (PolishSecurity.chapterThreeInputs).
      // Z — 2.10 (decision 2A): the rules of chapter III also in chapter IV.
      if (rules.chapterNumber(S) >= 3 && securityModule() && securityModule().chapterThreeInputs) securityModule().chapterThreeInputs(Q, t, inputs);
      // Stage 6: strikes and wage agreements of the period, recorded by the union rules before the economy (17.4, 11.4).
      const labour = S.strikes && S.strikes.inputs;
      if (labour && labour.t === t) {
        inputs.strike_disruption = labour.strike_disruption;
        inputs.wage_agreement_pp = labour.wage_agreement_pp;
      }
      capitalSettle(Q, t);
      const reading = economy.settleEconomy(S, t, budget, inputs);
      // Stage 5: a change of unemployment moves mass between employed and unemployed cells (5.1).
      electorate.applyEmployment(S, S.economy.unemployment);
      economy.settleLivingConditions(Q, t);
      // Z — 1.43 (G1A): the times weigh on the parties of the cabinet, or help them.
      // Z — 1.97: in chapter III the voters leave the governing parties in the crisis and come back when it eases (PolishSecurity).
      if (rules.chapterNumber(S) >= 3 && securityModule() && securityModule().chapterThreeVoters) securityModule().chapterThreeVoters(Q, t);
      else economy.settleGovernmentClimate(Q, t);
      economy.settleDisappointment(Q, t, ppsOverdueWeight(Q, t + 1), ppsResponsibility(S));
      updateObligations(Q, t);
      // Z — 1.80: the follow-ups of the matters (their cards, and the return of the card of the benefit, D3).
      followScan(Q, t);
      // Z — 1.45 (U1A): the cards of the bills that come next month, and the ones whose three months end.
      billWindows(Q, t);
      return reading;
    } finally {
      Q.time = clock.time;
      Q.year = clock.year;
      Q.month = clock.month;
    }
  }

  // The same law of an ordinary project after a refusal (Z — 0.36): the forecast of its vote must have changed.
  function lawForecastKey(Q, project) {
    const S = Q.S, law = projectLaw(project);
    const counts = sejmCounts(Q, {sponsor: 'pps', programme: law ? law.programme : {fiscal: 0}, pps_vote: 'yes'});
    return project.variant + ':' + counts.yes + '/' + counts.no + '/' + counts.abstain + '/' + S.parliament.chamber_id + '/' + S.senate.status;
  }

  // ---- The constitutional debate (7.6; card 7.4 until 0.81) ----------------------------------------
  //
  // Z — 0.82 (the user's decisions of 21 X 2026: the list of seven motions, 1A, 2 "obniżyć o 5–20%", 3A, 4A, 5A; no signatures):
  // the event of the constitutional debate in December 1924 is the only page on which PPS states which motions to change the
  // constitution it supports, in its order of importance. The debate does not mean a vote: each month the Constitutional
  // Committee may bring one motion of PPS to the floor, the higher on the list the likelier (17%, 10%, 7%, then 3.5%; P). The
  // vote is an urgent card of the Parliament deck: the Sejm and the Senate vote on the same day, two thirds of the votes for and
  // against (7.1), with the light chance of the legislative initiative. A change that passes is in force at once and costs the
  // budget 1 unit for one month; a motion that fails does not come back. The 111 signatures of art. 125 are left out (P).
  //
  // Z — 1.44 (decisions D1A, D2A of 28 XI 2026 and N1B, N2A, N3B of the sketch, with the user's dates): the debate page comes in
  // June 1925 and PPS announces its postulates there, without an order; no motion comes to a vote by itself any more. In June 1926
  // the government prepares an amendment of the constitution and decides on each postulate separately, by who governs and by our
  // relations with the parties of the cabinet (amendmentDecide); the amendment passes with what it took, without a vote. If the coup
  // comes first, the postulates wait for chapter II. The page of the debate says nothing of the government (N3B). Both dates are a
  // simplification of the game: historically the August amendment of 2 VIII 1926 came after the coup.

  const REFORMS = Object.freeze(['democratic_guarantees', 'constructive_vonc', 'presidential_arbitration']);

  function reformsRecord(Q) {
    const constitution = Q.polish_presidency && Q.polish_presidency.constitution;
    if (!constitution) return {};
    if (!constitution.reforms) constitution.reforms = {democratic_guarantees: false, constructive_vonc: false, presidential_arbitration: false};
    return constitution.reforms;
  }

  // The seven motions of the debate. `lines`: the lines of the card What Power Do We Want under which PPS can support it;
  // `excludes`: a motion that cannot be supported with it; `support`: the effects of the support itself, once at the
  // declaration; `flags`: the special votes (senate_abolition: the clubs that made the Senate in 1920 vote against). Game
  // values (P); the historical grounds of each motion are in HISTORICAL_SOURCES.md (PL-CONSTITUTION-DEBATE-1924-1926).
  const CHAMBER_LINES = Object.freeze(['parliamentarism', 'workers_councils']);
  const SEPARATION_CHURCH = -15;
  const MOTIONS = Object.freeze([
    {id: 'democratic_guarantees', name: ['Democratic guarantees', 'Gwarancje demokratyczne'],
      text: ['The constitution would protect associations, equal rights and self-government.', 'Konstytucja chroniłaby stowarzyszenia, równe prawa i samorząd.'],
      support: []},
    {id: 'church_separation', name: ['Separation of the Church and the state', 'Rozdział Kościoła od państwa'],
      text: ['The end of the leading position of the Catholic Church and of compulsory religious instruction in schools.',
        'Koniec „naczelnego stanowiska” Kościoła katolickiego i przymusowej nauki religii w szkołach.'],
      // Z — 1.79: the bishops take it worst; the Christian Democrats follow them by half (−3 as before).
      support: [{type: 'relation', actor: 'church', value: -6}, {type: 'relation', actor: 'psl_piast', value: -3}, {type: 'faction', faction: 'lewica', dissent: -2}]},
    {id: 'constructive_vonc', name: ['Constructive vote of no confidence', 'Konstruktywne wotum nieufności'],
      text: ['The Sejm could dismiss a cabinet only by electing its successor at the same time, which would also protect cabinets PPS does not want.',
        'Sejm mógłby odwołać rząd tylko razem z wyborem nowego, co chroniłoby też rządy, których PPS nie chce.'],
      support: []},
    {id: 'referendum', name: ['Popular referendum', 'Referendum ludowe'],
      text: ['The citizens could decide the most important matters themselves, in a popular vote.', 'Najważniejsze sprawy mogliby rozstrzygać sami obywatele w głosowaniu ludowym.'],
      support: []},
    // Z — 1.90 (decision 4A of 13 XII 2026, the user's note „nie miałem tej karty jakiej władzy chcemy”): open under every line; announcing it
    // adopts the line „Silniejsza prezydentura” (adopts), and it excludes the two postulates of the chambers, which belong to the other lines.
    {id: 'presidential_arbitration', adopts: 'strong_presidency', name: ['Presidential arbitration', 'Arbitraż prezydencki'],
      text: ['After two failed attempts to form a cabinet within three months the President could dissolve the Sejm, and the Left of PPS would protest.',
        'Po dwóch nieudanych próbach utworzenia rządu w ciągu trzech miesięcy Prezydent mógłby rozwiązać Sejm, na co Lewica PPS by protestowała.'],
      support: []},
    {id: 'labour_chamber', lines: CHAMBER_LINES, excludes: 'unicameral', flags: ['senate_abolition'],
      name: ['A Chamber of Labour in place of the Senate', 'Izba Pracy w miejsce Senatu'],
      text: ['The Senate would give way to a chamber of the representatives of labour elected at the next elections, but it would have to vote for its own end.',
        'Senat ustąpiłby miejsca izbie przedstawicieli pracy wybranej w następnych wyborach, ale musiałby sam zagłosować za swoim końcem.'],
      support: [{type: 'faction', faction: 'lewica', dissent: -2}, {type: 'relation', actor: 'zln', value: -2}]},
    {id: 'unicameral', lines: CHAMBER_LINES, excludes: 'labour_chamber', flags: ['senate_abolition'],
      name: ['One chamber: the abolition of the Senate', 'Jedna izba: zniesienie Senatu'],
      text: ['The Sejm alone would pass the laws and the changes of the constitution, but the Senate would have to vote for its own end.',
        'Ustawy i zmiany konstytucji uchwalałby sam Sejm, ale Senat musiałby sam zagłosować za swoim końcem.'],
      support: [{type: 'relation', actor: 'psl_wyzwolenie', value: 2}, {type: 'relation', actor: 'zln', value: -2}, {type: 'relation', actor: 'psl_piast', value: -2}]},
  ]);
  const MOTION_BY_ID = Object.freeze(MOTIONS.reduce((map, motion) => Object.assign(map, {[motion.id]: motion}), {}));
  const MOTION_IDS = Object.freeze(MOTIONS.map(motion => motion.id));
  const motionName = id => L(MOTION_BY_ID[id].name[0], MOTION_BY_ID[id].name[1]);
  // The clubs that made the Senate in 1920 vote against its abolition (P on the background of HISTORICAL_SOURCES.md).
  const SENATE_MAKERS = Object.freeze(['zln', 'pschd', 'psl_piast']);
  // The chance that the Constitutional Committee brings a motion to the floor in a month, by its place among the motions of PPS
  // still waiting (P, the user's decision 2 of 21 X 2026: the first proposal 20/12/8/4% lowered by 12–17%).
  const AGENDA_CHANCES = Object.freeze([0.17, 0.10, 0.07]);
  const AGENDA_CHANCE_LATER = 0.035;
  const agendaChance = position => (position < AGENDA_CHANCES.length ? AGENDA_CHANCES[position] : AGENDA_CHANCE_LATER);

  // Z — 0.56 (item 2 of 5 X 2026): the debate waits for December 1924, after the ZLN congress of 26 X 1924 and the congress of
  // PSL "Piast" in XII 1924 declared the repair of the constitution their programme (HISTORICAL_SOURCES.md); the event
  // politics.constitution_debate opens it once.
  const CONSTITUTION_DEBATE_AT = T(1925, 6);
  const AMENDMENT_AT = T(1926, 6);
  const constitutionDebateOpen = S => !!(S && S.politics && S.politics.constitution_debate);

  function constitutionDebateDue(Q) {
    const S = Q.S;
    return !!S && !!S.politics && S.chapter.status !== 'ended' && Q.time >= CONSTITUTION_DEBATE_AT && !constitutionDebateOpen(S);
  }

  function openConstitutionDebate(Q) {
    const S = Q.S;
    if (constitutionDebateOpen(S)) return debateState(S);
    S.politics.constitution_debate = {opened_at: Q.time, draft: [], declared_at: null, ranking: [], motions: {}, pending: null};
    S.history.reasons.push({t: Q.time, kind: 'constitution_debate_opened'});
    return S.politics.constitution_debate;
  }

  function debateState(S) {
    const debate = S && S.politics && S.politics.constitution_debate;
    if (!debate) return null;
    if (!Array.isArray(debate.draft)) debate.draft = [];
    if (!Array.isArray(debate.ranking)) debate.ranking = [];
    if (!debate.motions) debate.motions = {};
    if (debate.declared_at === undefined) debate.declared_at = null;
    if (debate.pending === undefined) debate.pending = null;
    return debate;
  }
  const debateDeclared = S => !!debateState(S) && debateState(S).declared_at !== null;
  // The motions of PPS that wait for the Constitutional Committee, in the order of PPS.
  const waitingMotions = debate => debate.ranking.filter(id => debate.motions[id] && debate.motions[id].status === 'waiting');

  function lineReason(motion) {
    return motion.lines === CHAMBER_LINES ?
      L('Only with the line “Parliamentarism” or “Workers’ councils” (card What Power Do We Want).',
        'Tylko przy linii „Parlamentaryzm” albo „Rady robotnicze” (karta „Jakiej władzy chcemy”).') :
      L('Only with the line “A stronger presidency” (card What Power Do We Want).', 'Tylko przy linii „Silniejsza prezydentura” (karta „Jakiej władzy chcemy”).');
  }

  // Whether PPS can add the motion to its list now: the line at the debate and the exclusions. A chosen motion can always be
  // taken off the list.
  function motionStatus(Q, id) {
    const S = Q.S, motion = MOTION_BY_ID[id], debate = debateState(S);
    if (!motion) return no(L('Unknown motion.', 'Nieznany wniosek.'));
    if (!debate || debate.declared_at !== null) return no('');
    if (reformsRecord(Q)[id]) return no(L('This change is already in force.', 'Ta zmiana już obowiązuje.'));
    const line = S.actors.pps && S.actors.pps.strategy ? S.actors.pps.strategy.form_of_power : 'parliamentarism';
    if (motion.lines && motion.lines.indexOf(line) < 0) return no(lineReason(motion));
    // Z — 1.90: the arbitration and the postulates of the chambers exclude each other.
    const excluded = (motion.excludes ? [motion.excludes] : []).concat(motion.adopts ? MOTIONS.filter(m => m.lines === CHAMBER_LINES).map(m => m.id) : [],
      motion.lines === CHAMBER_LINES ? MOTIONS.filter(m => m.adopts).map(m => m.id) : []).filter(other => debate.draft.indexOf(other) >= 0)[0];
    if (excluded) {
      return no(L('It excludes the motion “' + motionName(excluded) + '”: take that one off the list first.',
        'Wyklucza się z wnioskiem „' + motionName(excluded) + '”: najpierw go odznacz.'));
    }
    return OK;
  }
  function motionToggleable(Q, id) {
    const debate = debateState(Q.S);
    return !!debate && debate.declared_at === null && (debate.draft.indexOf(id) >= 0 || motionStatus(Q, id).available);
  }
  // A click on a motion: a chosen one leaves the list (the later ones move up), another one joins it at the end.
  function debateToggle(Q, id) {
    const debate = debateState(Q.S);
    if (!debate || debate.declared_at !== null) throw new Error('debateToggle: the debate does not wait for the position of PPS');
    const index = debate.draft.indexOf(id);
    if (index >= 0) debate.draft.splice(index, 1);
    else {
      const status = motionStatus(Q, id);
      if (!status.available) throw new Error('debateToggle: ' + id + ': ' + status.reason);
      debate.draft.push(id);
    }
    debateView(Q);
  }

  // How the chambers would vote on the motion now, PPS for it.
  function motionBill(id) {
    return {sponsor: 'pps', programme: PROJECT_TYPES.constitution.variants[id].programme, flags: (MOTION_BY_ID[id].flags || []).slice(), pps_vote: 'yes'};
  }
  function motionCounts(Q, id) {
    const S = Q.S, bill = motionBill(id);
    const sejm = sejmCounts(Q, bill);
    const senate = S.senate.status === 'constituted' ? senateCounts(Q, bill) : null;
    const sejmPassed = institutions.resolveBallot('constitutional_amendment_sejm', sejm).result === 'passed';
    const senatePassed = senate ? institutions.resolveBallot('constitutional_amendment_senate', senate).result === 'passed' : S.senate.status === 'abolished';
    return {sejm: sejm, senate: senate, sejm_passed: sejmPassed, senate_passed: senatePassed, passed: sejmPassed && senatePassed};
  }
  // The light chance (decision 4A): 50% plus half the margin over two thirds in the Sejm, between 5% and 95% (132 for, 0 against:
  // 95%; 181 for, 158 against: 5%).
  const motionChance = counts => clip(0.5 + (counts.sejm.yes - 2 * counts.sejm.no) / 200, INITIATIVE_CHANCE_MIN, INITIATIVE_CHANCE_MAX);
  // One recorded roll per vote decides. When it turns the forecast over, opponents abstain in each chamber that would reject the
  // change, or in the Sejm those who were to abstain vote against (and, if that is not enough, some supporters abstain).
  function motionOutcome(Q, id, key) {
    const counts = motionCounts(Q, id), chance = motionChance(counts);
    // Before the first Senate is constituted no change of the constitution can pass (7.6).
    const chambers = Q.S.senate.status === 'constituted' || Q.S.senate.status === 'abolished';
    const passes = chambers && rules.roll(Q.S, key) < chance;
    const sejm = Object.assign({}, counts.sejm, {turned: 0, kind: null});
    const senate = counts.senate ? Object.assign({}, counts.senate, {turned: 0, kind: null}) : null;
    if (passes && !counts.passed) {
      for (const chamber of [sejm, senate]) {
        if (!chamber || chamber.yes >= 2 * chamber.no) continue;
        const k = Math.ceil(chamber.no - chamber.yes / 2 - 1e-9);
        chamber.no -= k;
        chamber.abstain += k;
        chamber.turned = k;
        chamber.kind = 'opponents_abstain';
      }
    } else if (!passes && counts.passed && chambers) {
      const k = Math.min(sejm.abstain, Math.floor(sejm.yes / 2) - sejm.no + 1);
      sejm.abstain -= k;
      sejm.no += k;
      sejm.turned = k;
      sejm.kind = 'abstainers_against';
      if (sejm.yes >= 2 * sejm.no) {
        const a = sejm.yes - 2 * sejm.no + 1;
        sejm.yes -= a;
        sejm.abstain += a;
        sejm.turned_supporters = a;
      }
    }
    const sejmPassed = institutions.resolveBallot('constitutional_amendment_sejm', sejm).result === 'passed';
    return {id: id, chance: chance, passes: passes, forecast: counts.passed, sejm: sejm, senate: sejmPassed ? senate : null, sejm_passed: sejmPassed,
      chambers: chambers};
  }
  const motionChanceWords = chance => (chance >= 0.9 ? L('would almost surely pass', 'niemal na pewno by przeszedł') :
    chance >= 0.6 ? L('would probably pass', 'raczej by przeszedł') : chance > 0.4 ? L('would have an uncertain fate', 'miałby niepewny los') :
      chance > 0.1 ? L('would probably fail', 'raczej by upadł') : L('would almost surely fail', 'prawie na pewno by upadł'));

  // The page of the debate: one line per motion and the list of PPS so far.
  function debateView(Q) {
    const S = Q.S, debate = debateState(S);
    if (!debate) return;
    const list = debate.declared_at === null ? debate.draft : waitingMotions(debate);
    for (const motion of MOTIONS) {
      const id = motion.id, place = list.indexOf(id);
      const status = motionStatus(Q, id);
      // Z — 1.44: the postulates have no order any more.
      Q['pl_con_' + id + '_mark'] = place >= 0 ? '■' : '□';
      Q['pl_con_' + id + '_why'] = status.reason || '';
      const support = (motion.support || []).map(filingText);
      // Z — 1.38 (decision D1A of 25 XI 2026): two sentences at most. Z — 1.44 (N3B): the postulate and the effects of our support,
      // without a forecast — the government decides in June 1926.
      Q['pl_con_' + id + '_line'] = L(motion.text[0], motion.text[1]) + (support.length ? ' ' + L('Once announced: ', 'Po ogłoszeniu ') + support.join(L(' and ', ' i ')) + '.' : motion.adopts ? '' : ' ' + L('It turns nobody away.', 'Nikogo nie zraża.')) +
        (id === 'church_separation' ? government.truceWarning(S) : '') + adoptsText(Q, motion);
    }
    Q.pl_con_any = list.length ? 1 : 0;
    Q.pl_con_draft_text = list.length ? list.map(id => motionName(id)).join(', ') : L('none yet', 'na razie żaden');
  }

  // Z — 1.90 (decision 4A): a postulate that adopts a line says so while PPS has another one.
  // Z — 2.47: and what the change of the line does at once, as the card of the line says.
  const lineNote = (Q, value) => (globalThis.PolishParty && globalThis.PolishParty.stanceChangeNote ? ' ' + globalThis.PolishParty.stanceChangeNote(Q, 'form_of_power', value) : '');
  function adoptsText(Q, motion) {
    const S = Q.S;
    const line = S.actors.pps && S.actors.pps.strategy ? S.actors.pps.strategy.form_of_power : 'parliamentarism';
    if (!motion.adopts || line === motion.adopts) return '';
    return L(' Announcing it means adopting the line “A stronger presidency” of the card What Power Do We Want.',
      ' Ogłoszenie go oznacza przyjęcie linii „Silniejsza prezydentura” z karty „Jakiej władzy chcemy”.') + lineNote(Q, motion.adopts);
  }

  // "We announce our position": the list of PPS is fixed, the effects of the support follow at once. Costs no month.
  function debateDeclare(Q) {
    const S = Q.S, debate = debateState(S), t = Q.time;
    if (!debate || debate.declared_at !== null) throw new Error('debateDeclare: the debate does not wait for the position of PPS');
    const ranking = debate.draft.filter(id => MOTION_BY_ID[id] && !reformsRecord(Q)[id]);
    debate.ranking = ranking.slice();
    debate.declared_at = t;
    rules.seedProfile(Q, 'parliamentarism', Math.min(3, ranking.length), 'constitution_debate');
    debate.draft = [];
    const effects = [];
    ranking.forEach((id, i) => {
      debate.motions[id] = {status: 'waiting', rank: i + 1, supported_at: t, voted_at: null, law_id: null};
      const cause = 'constitution_debate:' + id;
      for (const e of MOTION_BY_ID[id].support || []) {
        if (e.type === 'relation') relation(Q, e.actor, e.value, cause);
        else if (e.type === 'faction') government.factionReaction(Q, e.faction, {dissent: e.dissent}, {id: cause + ':' + e.faction, kind: 'constitution_debate', reverse: null});
        effects.push(filingText(e));
      }
    });
    S.history.reasons.push({t: t, kind: 'constitution_position', ranking: ranking.slice()});
    // Z — 1.83: our support for the separation of the Church and the state breaks the truce with the Church.
    const truce = ranking.indexOf('church_separation') >= 0 ? government.breakChurchTruce(Q, 'constitution_debate:church_separation') : '';
    // Z — 1.90 (decision 4A): the arbitration adopts the line „Silniejsza prezydentura”, with the ordinary effects of a change of line.
    const party = globalThis.PolishParty;
    const adopted = ranking.map(id => MOTION_BY_ID[id].adopts).filter(Boolean)[0];
    let lineText = '';
    if (adopted && party && party.adoptLine && S.actors.pps.strategy.form_of_power !== adopted) {
      lineText = L(' PPS thereby adopts the line “A stronger presidency”.', ' Tym samym PPS przyjmuje linię „Silniejsza prezydentura”.') + lineNote(Q, adopted);
      party.adoptLine(Q, 'form_of_power', adopted);
    }
    debateView(Q);
    if (!ranking.length) {
      return L('PPS announces no postulate. If the government changes the constitution, it will do so without us.',
        'PPS nie ogłasza żadnego postulatu. Jeśli rząd zajmie się zmianą konstytucji, zrobi to bez nas.');
    }
    return L('PPS announces its postulates: ', 'PPS ogłasza swoje postulaty: ') + ranking.map(id => motionName(id)).join(', ') + '. ' +
      L('They will come back when the government takes up a change of the constitution.', 'Wrócą, gdy rząd zajmie się zmianą konstytucji.') +
      (effects.length ? ' ' + L('At once: ', 'Od razu: ') + effects.join(', ') + '.' : '') + truce + lineText;
  }

  // The monthly roll of the Constitutional Committee (settleMonth, period t): at most one motion a month, none while a vote
  // waits or a cabinet is being formed.
  // Z — 1.44 (D1A): no motion comes to a vote by itself any more; the amendment of June 1926 decides. A vote drawn in a game saved before
  // 1.44 still comes on its card.
  function constitutionAgenda(Q, t) {
    if (AMENDMENT_AT) return null;
    const S = Q.S, debate = debateState(S);
    if (!debate || debate.declared_at === null || debate.pending || S.chapter.status === 'ended' || government.formationPending(Q)) return null;
    const waiting = waitingMotions(debate);
    for (let i = 0; i < waiting.length; i++) {
      if (rules.roll(S, 'constitution:agenda:' + waiting[i] + ':t' + t) >= agendaChance(i)) continue;
      debate.pending = {id: waiting[i], drawn_at: t};
      S.history.reasons.push({t: t, kind: 'constitution_agenda', motion: waiting[i], place: i + 1});
      return waiting[i];
    }
    return null;
  }

  // The urgent card of the vote: from the month after the Committee brought the motion to the floor. It costs no month.
  function constitutionVoteActive(Q) {
    const S = Q.S, debate = S ? debateState(S) : null;
    return !!debate && !!debate.pending && S.chapter.status !== 'ended' && Q.time > debate.pending.drawn_at && !government.formationPending(Q);
  }
  const voteKey = pending => 'constitution:vote:' + pending.id + ':t' + pending.drawn_at;
  const seatsText = n => String(Math.round(n));
  function constitutionVoteView(Q) {
    const S = Q.S, debate = debateState(S), pending = debate && debate.pending;
    if (!pending) return null;
    const out = motionOutcome(Q, pending.id, voteKey(pending));
    const sejm = out.sejm, senate = out.senate;
    const votes = c => L(seatsText(c.yes) + ' for, ' + seatsText(c.no) + ' against, ' + seatsText(c.abstain) + ' abstaining',
      'za ' + seatsText(c.yes) + ', przeciw ' + seatsText(c.no) + ', wstrzymało się ' + seatsText(c.abstain));
    const turned = (c, senators) => {
      if (c.kind === 'opponents_abstain') return ' ' + (senators ? L('Some of its opponents in the Senate (' + seatsText(c.turned) + ') abstained.', 'Część przeciwników w Senacie (' + seatsText(c.turned) + ' senatorów) wstrzymała się od głosu.') :
        L('Some of its opponents (' + c.turned + ' MPs) abstained.', 'Część przeciwników (' + c.turned + ' posłów) wstrzymała się od głosu.'));
      if (c.kind === 'abstainers_against') return ' ' + L('Some of the MPs who were to abstain (' + c.turned + ') voted against.', 'Część posłów, którzy mieli się wstrzymać (' + c.turned + '), głosowała przeciw.') +
        (c.turned_supporters ? ' ' + L('Some of its supporters (' + c.turned_supporters + ') abstained.', 'Część zwolenników (' + c.turned_supporters + ' posłów) wstrzymała się od głosu.') : '');
      return '';
    };
    let line = L('The Constitutional Committee has brought the motion to the floor; both chambers vote on the same day. ', 'Komisja Konstytucyjna skierowała wniosek pod obrady; obie izby głosują tego samego dnia. ') +
      L('The Sejm: ', 'Sejm: ') + votes(sejm) + '.' + turned(sejm, false);
    if (!out.sejm_passed) line += ' ' + L('There are not two thirds of the votes in the Sejm: the motion fails.', 'W Sejmie zabrakło dwóch trzecich głosów: wniosek upada.');
    else if (!out.chambers) line += ' ' + L('The Senate is not yet constituted: the motion fails.', 'Senat jeszcze się nie ukonstytuował: wniosek upada.');
    else if (senate) {
      line += ' ' + L('The Senate: ', 'Senat: ') + votes(senate) + '.' + turned(senate, true) + ' ' + (out.passes ?
        L('Both chambers have adopted the change of the constitution.', 'Obie izby przyjęły zmianę konstytucji.') :
        L('There are not two thirds of the votes in the Senate: the motion fails.', 'W Senacie zabrakło dwóch trzecich głosów: wniosek upada.'));
    } else line += ' ' + L('Without the Senate, the vote of the Sejm decides: the change of the constitution is adopted.', 'Bez Senatu rozstrzyga głosowanie Sejmu: zmiana konstytucji zostaje przyjęta.');
    return {id: pending.id, name: motionName(pending.id), passes: out.passes, line: line};
  }
  // "Continue" on the vote card: the law of the change, its effects and the cost; a failed motion does not come back (3A).
  function constitutionVoteResolve(Q) {
    const S = Q.S, debate = debateState(S), pending = debate && debate.pending, t = Q.time;
    if (!pending) throw new Error('constitutionVoteResolve: no motion waits for its vote');
    const id = pending.id, out = motionOutcome(Q, id, voteKey(pending)), bill0 = motionBill(id);
    const countsOf = c => ({yes: c.yes, no: c.no, abstain: c.abstain, present: c.present, eligible: c.eligible, club_votes: c.club_votes});
    debate.pending = null;
    let project = null;
    if (out.passes) {
      project = createProject(Q, 'constitution', id, {sponsor: 'pps', responsibility: {pps: 0.70}, executor: 'parliament'});
      project.preparation = 100;
      project.status = 'prepared';
      project.prepared_at = t;
    }
    const bill = submitLaw(Q, Object.assign({kind: 'constitution', title: 'Constitutional reform: ' + VARIANT_NAMES[id], project_id: project ? project.id : null,
      constitutional: true, counts: countsOf(out.sejm), senate_counts: out.senate ? countsOf(out.senate) : null}, bill0));
    if (project) {
      project.law_id = bill.id;
      project.authorization_id = bill.id;
    }
    const record = debate.motions[id];
    record.voted_at = t;
    record.law_id = bill.id;
    if (bill.status !== 'enacted') {
      record.status = 'failed';
      S.history.reasons.push({t: t, kind: 'constitution_vote', motion: id, result: 'failed', law_id: bill.id});
      return L('The motion has failed and does not come back in this Sejm.', 'Wniosek upadł i nie wróci w tym Sejmie.');
    }
    record.status = 'passed';
    S.history.reasons.push({t: t, kind: 'constitution_vote', motion: id, result: 'passed', law_id: bill.id});
    const effect = enactReform(Q, id, project, t);
    return L('The change of the constitution is in force from this month; it costs the budget 1 unit this month.', 'Zmiana konstytucji obowiązuje od tego miesiąca; kosztuje budżet 1 jednostkę w tym miesiącu.') +
      (effect ? ' ' + effect : '');
  }

  // ---- Z — 1.44: the amendment of June 1926 -----------------------------------------------------------------
  // The parties of the cabinet are the premier's party and its partners; a cabinet of experts counts the parties that support it.
  // Each of them agrees with a postulate (the fit of its views, as for a bill, of 75 or more), is neutral (50 or more) or is against
  // (less, a red line it crosses, or the end of the Senate for the clubs that made it). The government takes a postulate all its parties
  // agree with; a neutral one when PPS sits in the cabinet or the relations with each of its parties are at least warm; never one
  // a party of the cabinet is against. Game values (P).
  const AMENDMENT_FIT = Object.freeze({own: 75, neutral: 50});
  const AMENDMENT_RELATION = 55;
  function amendmentParties(S) {
    const cab = S.cabinet;
    if (!cab || (cab.status !== 'active' && cab.status !== 'caretaker')) return {parties: [], pps_in: false};
    const members = [cab.party].concat(cab.partner_ids || []).filter((p, i, all) => p && all.indexOf(p) === i);
    const ppsIn = members.indexOf('pps') >= 0;
    let parties = members.filter(p => p !== 'pps');
    if (!parties.length && !ppsIn) parties = (cab.supporter_ids || []).filter((p, i, all) => p !== 'pps' && all.indexOf(p) === i);
    return {parties: parties.filter(p => !!government.ACTOR_PROFILES[p]), pps_in: ppsIn};
  }
  function amendmentStance(Q, club, id) {
    const offer = billOffer(Q.S, motionBill(id));
    if (government.redLineViolations(club, offer).length) return 'against';
    if ((MOTION_BY_ID[id].flags || []).indexOf('senate_abolition') >= 0 && SENATE_MAKERS.indexOf(club) >= 0) return 'against';
    const fit = government.programFit(club, offer.programme, true);
    return fit >= AMENDMENT_FIT.own ? 'own' : fit >= AMENDMENT_FIT.neutral ? 'neutral' : 'against';
  }
  function amendmentDecide(Q, id) {
    const S = Q.S, gov = amendmentParties(S);
    const stances = gov.parties.map(p => ({party: p, stance: amendmentStance(Q, p, id)}));
    const against = stances.filter(s => s.stance === 'against').map(s => s.party);
    if (against.length) return {id: id, taken: false, why: 'against', parties: against};
    if (stances.every(s => s.stance === 'own')) return {id: id, taken: true, why: 'own', parties: []};
    if (gov.pps_in) return {id: id, taken: true, why: 'pps', parties: []};
    const cold = gov.parties.filter(p => !((S.actors.relations[p] || 0) >= AMENDMENT_RELATION));
    if (cold.length) return {id: id, taken: false, why: 'relations', parties: cold};
    return {id: id, taken: true, why: 'relations', parties: []};
  }
  const amendmentWaiting = debate => debate.ranking.filter(id => debate.motions[id] && debate.motions[id].status === 'waiting');
  function amendmentDue(Q) {
    const S = Q.S, debate = S ? debateState(S) : null;
    // Z — 1.50: in chapter II the amendment of the camp of Piłsudski replaces this event (PolishSecurity).
    return !!debate && debate.declared_at !== null && !debate.amendment && Q.time >= AMENDMENT_AT && S.chapter.status !== 'ended' && rules.chapterNumber(S) === 1 &&
      !government.formationPending(Q) && amendmentWaiting(debate).length > 0;
  }
  // Once: the decision on each postulate; the ones taken are in force at once, as a law of the amendment without a vote (D2A), each
  // costing the budget 1 unit this month.
  // Z — 1.50: the amendment of the camp of Piłsudski in chapter II passes its own rule of the postulates (opts.decide) and needs no due date.
  function amendmentResolve(Q, opts) {
    const S = Q.S, debate = debateState(S), t = Q.time;
    if (debate && debate.amendment) return debate.amendment;
    if (!(opts && opts.force) && !amendmentDue(Q)) throw new Error('amendmentResolve: no amendment is due');
    if (!debate || debate.declared_at === null) return null;
    const decide = (opts && opts.decide) || amendmentDecide;
    const decisions = amendmentWaiting(debate).map(id => decide(Q, id));
    for (const d of decisions) {
      const record = debate.motions[d.id];
      record.voted_at = t;
      if (!d.taken) {
        record.status = 'rejected';
        continue;
      }
      const project = createProject(Q, 'constitution', d.id, {sponsor: 'pps', responsibility: {pps: 0.70}, executor: 'parliament'});
      project.preparation = 100;
      project.status = 'prepared';
      project.prepared_at = t;
      const bill = submitLaw(Q, Object.assign({kind: 'constitution', title: 'Constitutional amendment: ' + VARIANT_NAMES[d.id], project_id: project.id,
        constitutional: true, cabinet_amendment: true}, motionBill(d.id)));
      project.law_id = bill.id;
      project.authorization_id = bill.id;
      record.law_id = bill.id;
      record.status = 'passed';
      d.effect = enactReform(Q, d.id, project, t);
    }
    debate.amendment = {t: t, cabinet_id: S.cabinet ? S.cabinet.id : null, pm: S.cabinet ? S.cabinet.pm : null, pm_name: S.cabinet ? S.cabinet.pm_name : '',
      decisions: decisions};
    S.history.reasons.push({t: t, kind: 'constitution_amendment', taken: decisions.filter(d => d.taken).map(d => d.id),
      rejected: decisions.filter(d => !d.taken).map(d => d.id)});
    return debate.amendment;
  }
  // The page of the amendment: who prepared it and, for each postulate, whether it was taken and why.
  function amendmentView(Q) {
    const S = Q.S, a = amendmentResolve(Q);
    const gen = a.pm && government.NAME_GEN_PL && government.NAME_GEN_PL[a.pm] ? government.NAME_GEN_PL[a.pm] : a.pm_name;
    Q.pl_am_intro = L('The government of ' + a.pm_name + ' has prepared an amendment of the constitution and decided on each postulate of PPS separately. The amendment passes without a vote, with what the government took.',
      'Rząd ' + gen + ' przygotował nowelę konstytucji i o każdym postulacie PPS zdecydował osobno. Nowela przechodzi bez głosowania z tym, co rząd przyjął.');
    const many = ids => ids.length > 1;
    Q.pl_am_lines = a.decisions.map(d => {
      const name = '<strong>' + motionName(d.id) + '</strong> — ';
      if (d.taken) {
        const why = d.why === 'own' ? L('taken, as it agrees with the views of the parties of the cabinet.', 'postulat przyjęty, bo zgadza się z poglądami partii rządu.') :
          d.why === 'pps' ? L('taken, as PPS sits in the cabinet.', 'postulat przyjęty, bo PPS jest w rządzie.') :
            L('taken thanks to our good relations with the parties of the cabinet.', 'postulat przyjęty dzięki dobrym stosunkom z partiami rządu.');
        return name + why + (d.effect ? ' ' + d.effect : '');
      }
      return name + (d.why === 'against' ?
        L('rejected: ' + government.plainParties(d.parties) + (many(d.parties) ? ' are' : ' is') + ' against it.',
          'postulat odrzucony: ' + (many(d.parties) ? 'sprzeciwiają się ' : 'sprzeciwia się ') + government.plainParties(d.parties) + '.') :
        L('rejected: our relations are not good enough with ' + government.plainParties(d.parties) + '.',
          'postulat odrzucony: nie mamy dość dobrych stosunków z partiami rządu (' + government.plainParties(d.parties) + ').'));
    }).map(line => '<span class="pl-am-line">' + line + '</span>').join('');
    const taken = a.decisions.filter(d => d.taken).length;
    Q.pl_am_cost = taken ? L('Each change taken costs the budget 1 unit this month.', 'Każda przyjęta zmiana kosztuje budżet 1 jednostkę w tym miesiącu.') : '';
    return a;
  }

  // Z — 0.82: a change of the second chamber ends the Senate for the rest of the chapter; the Chamber of Labour would be
  // elected at the next elections (P: its composition is not modelled).
  function abolishSenate(Q, reform, t) {
    const S = Q.S;
    S.senate = Object.assign({}, S.senate, {status: 'abolished', total: 0, club_seats: {}, abolished_at: t, abolished_by: reform});
  }

  // The effects of a change in force, at once (Z — 0.82; until 0.81 after a month of implementation). The sentence of the
  // effects is returned for the result page. The democracy of the guarantees and of the referendum follows with the first
  // effect of the project.
  function enactReform(Q, reform, project, t) {
    const S = Q.S;
    const record = reformsRecord(Q);
    if (record[reform]) return '';
    record[reform] = true;
    const cause = 'reform:' + reform;
    const has = id => S.actors.relations[id] !== undefined;
    let text = '';
    if (reform === 'constructive_vonc') {
      S.parliament.constructive_vonc = true;
      Q.constructive_vonc = 1;
      text = L('From now on the Sejm can dismiss a cabinet only by electing its successor.', 'Odtąd Sejm może odwołać rząd tylko, wybierając jego następcę.');
    }
    if (reform === 'democratic_guarantees') {
      for (const id of ['psl_wyzwolenie', 'jewish_rep', 'other_minorities_rep']) if (has(id)) government.changeRelation(Q, id, 4, cause);
      pend(project, {system: 'democracy', stage: 7, value: 3, when: 'first_effect', note: 'once'});
      text = L('Relations with PSL Wyzwolenie and the minorities improve (+4), and democracy grows stronger (+3).',
        'Poprawiają się stosunki z PSL „Wyzwolenie” i mniejszościami (+4), a demokracja się umacnia (+3).');
    }
    if (reform === 'presidential_arbitration') {
      government.factionReaction(Q, 'lewica', {dissent: 8}, {id: cause, kind: 'reform', reverse: null});
      text = L('The dissent of the Left of PPS rises (+8).', 'Niezadowolenie Lewicy PPS wzrasta (+8).');
    }
    if (reform === 'church_separation') {
      // Z — 1.79: the separation is the heaviest blow to the Church (−15); the Christian Democrats follow it by half (−8).
      const changes = {psl_wyzwolenie: 3, jewish_rep: 3, other_minorities_rep: 2};
      for (const id of Object.keys(changes)) if (has(id)) government.changeRelation(Q, id, changes[id], cause);
      government.changeRelation(Q, 'church', SEPARATION_CHURCH, cause);
      checkConstraints(Q, 'church', 2, {instrument: 'church_separation'});
      text = L('Relations with PSL Wyzwolenie and the Jewish deputies improve (+3), with the deputies of the other minorities too (+2); ',
        'Poprawiają się stosunki z PSL „Wyzwolenie” i posłami żydowskimi (+3), a także z posłami innych mniejszości (+2); ') + government.churchWords(SEPARATION_CHURCH) + '.';
    }
    if (reform === 'referendum') {
      if (has('psl_wyzwolenie')) government.changeRelation(Q, 'psl_wyzwolenie', 2, cause);
      pend(project, {system: 'democracy', stage: 7, value: 2, when: 'first_effect', note: 'once'});
      text = L('Relations with PSL Wyzwolenie improve (+2), and democracy grows stronger (+2).', 'Poprawiają się stosunki z PSL „Wyzwolenie” (+2), a demokracja się umacnia (+2).');
    }
    if (reform === 'labour_chamber' || reform === 'unicameral') {
      abolishSenate(Q, reform, t);
      government.factionReaction(Q, 'lewica', {dissent: -3}, {id: cause, kind: 'reform', reverse: null});
      text = (reform === 'labour_chamber' ?
        L('The Senate ends; the Chamber of Labour will be elected at the next elections. ', 'Senat przestaje istnieć; Izba Pracy zostanie wybrana w następnych wyborach. ') :
        L('The Senate ends; from now on the Sejm alone decides. ', 'Senat przestaje istnieć; odtąd rozstrzyga sam Sejm. ')) +
        L('The dissent of the Left of PPS falls (−3).', 'Niezadowolenie Lewicy PPS spada (−3).');
    }
    S.history.reasons.push({t: t, kind: 'constitution_reform', reform: reform, project_id: project ? project.id : null});
    return text;
  }

  // Z — 0.82 (decision 4A of 21 X 2026): the Judiciary of PPS puts the democratic guarantees first on the list of PPS in the
  // debate, or adds them to it, while they have not been voted on. It costs this month's action.
  function justiceGuaranteesStatus(Q) {
    const S = Q.S, debate = debateState(S);
    if (!debate || debate.declared_at === null) return no(L('Changes of the constitution wait for the constitutional debate (from December 1924).',
      'Zmiany konstytucji czekają na debatę konstytucyjną (od grudnia 1924 r.).'));
    if (reformsRecord(Q).democratic_guarantees) return no(L('The democratic guarantees are already in force.', 'Gwarancje demokratyczne już obowiązują.'));
    const record = debate.motions.democratic_guarantees;
    if (record && record.status !== 'waiting') return no(L('The Sejm has already voted on the democratic guarantees.', 'Sejm już głosował nad gwarancjami demokratycznymi.'));
    if (debate.pending && debate.pending.id === 'democratic_guarantees') return no(L('The democratic guarantees wait for their vote.', 'Gwarancje demokratyczne czekają na głosowanie.'));
    if (waitingMotions(debate)[0] === 'democratic_guarantees') return no(L('The democratic guarantees are already the first motion of PPS.', 'Gwarancje demokratyczne są już pierwszym wnioskiem PPS.'));
    if (!rules.mainActionAvailable(Q)) return no(L('This month’s action has already been used.', 'Decyzja na ten miesiąc już zapadła.'));
    return OK;
  }
  function justiceGuaranteesChoose(Q) {
    const S = Q.S, debate = debateState(S), status = justiceGuaranteesStatus(Q);
    if (!status.available) throw new Error('justiceGuaranteesChoose: ' + status.reason);
    rules.commitMainAction(Q, 'government.justice_policy.broad_safeguards', {reform: 'democratic_guarantees'});
    const added = !debate.motions.democratic_guarantees;
    debate.ranking = ['democratic_guarantees'].concat(debate.ranking.filter(id => id !== 'democratic_guarantees'));
    if (added) debate.motions.democratic_guarantees = {status: 'waiting', rank: 1, supported_at: Q.time, voted_at: null, law_id: null, by: 'justice'};
    S.history.reasons.push({t: Q.time, kind: 'constitution_justice', added: added});
    return added ? L('The ministry prepares the democratic guarantees: they join the motions of PPS in the debate, in the first place.',
      'Resort przygotowuje gwarancje demokratyczne: dołączają do wniosków PPS w debacie, na pierwszym miejscu.') :
      L('The ministry prepares the democratic guarantees: they become the first motion of PPS in the debate.',
        'Resort przygotowuje gwarancje demokratyczne: stają się pierwszym wnioskiem PPS w debacie.');
  }

  // ---- The unemployment bill (17.15) ---------------------------------------------------------------------
  // Z — 2.41 (A15): the decisions D1 and D2 went with their card (out of the deck since 0.81); the record of an older save and the effects
  // of the enacted law stay, and the law „unemployment” of the bill cards uses the same effects.

  function billRecord(S) {
    return S.chapter.unemployment_bill || null;
  }

  // One protection project for these recipients (17.15): an enacted D creates it, or changes an existing
  // one only by the real change of entitlement and cost.
  function billEnacted(Q, bill, m) {
    const S = Q.S, record = billRecord(S);
    const variant = bill.enacted_variant || bill.variant;
    let project = operatingProtection(S);
    if (project) {
      if (project.variant !== 'full' && variant === 'full') repriceProject(Q, project, 'full', m);
      project.history.push({t: m, kind: 'unemployment_bill', variant: variant});
    } else {
      project = createProject(Q, 'worker_protection', variant, {sponsor: 'pps', executor: 'labor_administration', responsibility: {pps: 0.40},
        caretaker_allowed: true});
      project.status = 'operating';
      project.preparation = 100;
      project.launched_at = m;
      authorize(Q, project, m, bill.id, bill.sponsor === 'pps' || bill.pps_vote === 'yes');
    }
    if (record) {
      record.status = 'enacted';
      record.enacted_variant = variant;
      record.effective_at = bill.effective_at;
      record.project_id = project.id;
      record.next_step = null;
      record.ballot_ids = bill.ballot_ids.slice();
    }
  }

  // ---- The legislative initiative of PPS (Z — 0.81) -----------------------------------------------------------------------
  // The laws PPS can file as its own bills, their effects and their votes (decisions of 20 X 2026: 1A, 2A, 4B, 5A, 6B, 8A, 9A and the
  // user's notes). Z — 1.45 (U1A): every bill has its own card (billCardAvailable); the two common cards of 0.81 and 1.09 went with their
  // rules in 2.41 (A15).
  // Z — 1.09 (decision 6b): filing a bill always costs 1 unit of the party's resources.
  // Z — 1.89 (decision 8A of 13 XII 2026): filing a bill in the Sejm or proposing it to our partners costs no resources; it still takes
  // the month's decision.
  const INITIATIVE_COST = 0;
  // Z — 1.34 (the pairs of the characteristics; the user's decisions of 25 XI 2026). Parliamentarism and reformism: a bill of ours
  // rejected, withdrawn or passed only in its limited version returns after three months, not nine (Z — 1.45: a rejected or withdrawn
  // bill may come back once in the chapter, three months later), and the clubs of the centre — NPR,
  // PSL Wyzwolenie, PSL Piast and the Christian Democrats — vote on our bills more kindly (their view +10). Parliamentarism and
  // federalism: both clubs of the minorities vote for our bills. The worker-peasant alliance and radicalism: PSL Wyzwolenie votes for
  // our radical bills — the progressive tax and the land reform without compensation.
  const PAIR_RETURN_MONTHS = 3;
  const CENTRE_KIND = Object.freeze({clubs: Object.freeze(['npr', 'psl_wyzwolenie', 'psl_piast', 'pschd']), bonus: 10});
  const ownBill = bill => !!bill && !!bill.initiative_bill && bill.sponsor === 'pps';
  // Z — 1.59 (decision 1A of 4 XII 2026 and the user's extra pair): nationalism and parliamentarism — „Polska większość”: PSL Piast, NPR and
  // the Christian Democrats view our bills more kindly (+10) and both clubs of the minorities less kindly (−10); parliamentarism and the
  // worker-peasant alliance — „Ludowcy za ustawami”: both PSL view our bills more kindly (+10), and our land reform once more (+10).
  const POLISH_MAJORITY = Object.freeze({clubs: Object.freeze(['psl_piast', 'npr', 'pschd']), bonus: 10,
    minorities: Object.freeze(['jewish_rep', 'other_minorities_rep']), malus: -10});
  const PEASANTS_FOR_BILLS = Object.freeze({clubs: Object.freeze(['psl_piast', 'psl_wyzwolenie']), bonus: 10, land: 10});
  // Z — 1.78: parliamentarism makes the clubs view our bills more kindly (+6), and a compromise of the debate wins some clubs over.
  const PARLIAMENTARISM_STANCE = 6;
  // Z — 1.79 (decisions B and D of 12 XII 2026; P): from a relation with the Church of 60 the Christian Democrats view our social bills more
  // kindly (+15); after the deal of the church land PSL Piast stops voting against our land reform on principle and views it more kindly
  // (+10), and the first tranche of the reform after the deal has more land to give out.
  const CHURCH_SOCIAL_BILLS = Object.freeze(['unemployment', 'old_age', 'labor_inspection', 'public_works', 'workers_housing', 'tenants']);
  const CHURCH_SOCIAL = 15;
  const CHURCH_LAND = Object.freeze({piast: 10, units: 1, grievance: -2});
  const churchLand = S => (S && S.politics && S.politics.concordat && S.politics.concordat.church_land) || null;
  function pairStanceBonus(S, clubId, bill) {
    let bonus = (bill.compromise_stance && bill.compromise_stance[clubId]) || 0;
    if (!ownBill(bill)) return bonus;
    if (clubId === 'pschd' && CHURCH_SOCIAL_BILLS.indexOf(bill.law_id) >= 0 && government.churchFriendly(S)) bonus += CHURCH_SOCIAL;
    if (clubId === 'psl_piast' && bill.law_id === 'land_reform' && churchLand(S)) bonus += CHURCH_LAND.piast;
    if (rules.profileActive(S, 'parliamentarism')) bonus += PARLIAMENTARISM_STANCE;
    if (rules.pairActive(S, 'parliamentarism', 'reformism') && CENTRE_KIND.clubs.indexOf(clubId) >= 0) bonus += CENTRE_KIND.bonus;
    if (rules.pairActive(S, 'nationalism', 'parliamentarism')) {
      if (POLISH_MAJORITY.clubs.indexOf(clubId) >= 0) bonus += POLISH_MAJORITY.bonus;
      if (POLISH_MAJORITY.minorities.indexOf(clubId) >= 0) bonus += POLISH_MAJORITY.malus;
    }
    if (rules.pairActive(S, 'parliamentarism', 'worker_peasant') && PEASANTS_FOR_BILLS.clubs.indexOf(clubId) >= 0) {
      bonus += PEASANTS_FOR_BILLS.bonus + (bill.law_id === 'land_reform' ? PEASANTS_FOR_BILLS.land : 0);
    }
    return bonus;
  }
  // The sentence of the card of the legislative initiative on the pairs that change how the clubs view our bills.
  function billPairsLine(S) {
    const out = [];
    if (rules.pairActive(S, 'nationalism', 'parliamentarism')) out.push(L('Thanks to nationalism and parliamentarism, PSL Piast, NPR and the Christian Democrats ' +
      'view our bills more kindly, and the clubs of the minorities less kindly.', 'Dzięki nacjonalizmowi i parlamentaryzmowi PSL „Piast”, Narodowa Partia ' +
      'Robotnicza i chadecja oceniają nasze projekty życzliwiej, a kluby mniejszości mniej życzliwie.'));
    if (rules.pairActive(S, 'parliamentarism', 'worker_peasant')) out.push(L('Thanks to parliamentarism and the worker-peasant alliance, both PSL view our ' +
      'bills more kindly, and our land reform most of all.', 'Dzięki parlamentaryzmowi i sojuszowi robotniczo-włościańskiemu oba PSL oceniają nasze projekty ' +
      'życzliwiej, a naszą reformę rolną najżyczliwiej.'));
    return out.join(' ');
  }
  const radicalBill = bill => bill.law_id === 'progressive_tax' || (bill.law_id === 'land_reform' && bill.variant === 'expropriation');
  function pairVote(S, clubId, bill) {
    if (!ownBill(bill)) return null;
    if ((clubId === 'jewish_rep' || clubId === 'other_minorities_rep') && rules.pairActive(S, 'parliamentarism', 'federalism')) return 'yes';
    if (clubId === 'psl_wyzwolenie' && radicalBill(bill) && rules.pairActive(S, 'worker_peasant', 'radicalism')) return 'yes';
    return null;
  }
  // Z — 1.45 (U2A): 8% instead of 10%, which chapter I hardly reaches.
  const HIGH_UNEMPLOYMENT_WORKS = 8;
  const INITIATIVE_SHARE = 0.40;

  // The clubs friendly to Piłsudski (0.71, decision 5A): until V 1923 Wyzwolenie, Piast and NPR, then Wyzwolenie and NPR.
  const pilsFriendly = t => (t < T(1923, 5) ? ['psl_wyzwolenie', 'psl_piast', 'npr'] : ['psl_wyzwolenie', 'npr']);
  // Z — 1.89 (decision 17A): the clubs of the minister answerable to the Sejm, who vote for full civilian oversight of the army.
  const ARMY_OVERSIGHT_FOR = Object.freeze(['zln', 'pschd', 'psl_piast']);

  // The special votes of the initiative (P): the friends of Piłsudski vote against full civilian oversight and abstain on the
  // compromise; PSL Piast and the Christian Democrats vote against an autonomy bill while they sit in a cabinet with ZLN (the
  // Lanckorona pact of 1923, HISTORICAL_SOURCES.md).
  function initiativeVote(S, clubId, bill) {
    const flags = bill.flags || [];
    // Z — 1.09 (decision 6c of 8 XI 2026; P): PSL Piast votes against a land reform of PPS unless both sit in one cabinet — it
    // wants to carry the reform itself (a gameplay rule of the user; for now only Piast has such a matter of its own).
    if (flags.indexOf('pps_land_reform') >= 0 && clubId === 'psl_piast' && !inCabinetWithPps(S, clubId) && !churchLand(S)) return 'no';
    const t = bill.submitted_t !== undefined ? bill.submitted_t : bill.t;
    if (flags.indexOf('army_against_pilsudski') >= 0 && pilsFriendly(t).indexOf(clubId) >= 0) return 'no';
    // Z — 1.89 (decision 17A of 13 XII 2026, „cautiously”): the endecja, the Christian Democrats and PSL Piast vote for full civilian
    // oversight. The bill of Szeptycki, minister in the cabinet of Witos (27 VI 1923), had the minister answerable to the Sejm command the
    // army in peacetime with the General Inspector as his deputy (Cutter 2007, PL-MILITARY-CASE-1923-1926); how the clubs voted on a bill of
    // PPS is a gameplay simplification. The friends of Piłsudski still vote against (Piast too before V 1923).
    if (flags.indexOf('army_against_pilsudski') >= 0 && ARMY_OVERSIGHT_FOR.indexOf(clubId) >= 0) return 'yes';
    if (flags.indexOf('army_compromise') >= 0 && pilsFriendly(t).indexOf(clubId) >= 0) return 'abstain';
    // Z — 0.82: the clubs that made the Senate in 1920 vote against its abolition.
    if (flags.indexOf('senate_abolition') >= 0 && SENATE_MAKERS.indexOf(clubId) >= 0) return 'no';
    // Z — 1.78 (P): the clubs of the minorities vote for any bill on the autonomy.
    if (flags.indexOf('minority_autonomy') >= 0 && (clubId === 'other_minorities_rep' || clubId === 'jewish_rep')) return 'yes';
    if (flags.indexOf('minority_autonomy') >= 0 && (clubId === 'psl_piast' || clubId === 'pschd')) {
      const cabinet = S.cabinet;
      if (cabinet && (cabinet.status === 'active' || cabinet.status === 'caretaker') && cabinet.partner_ids.indexOf('zln') >= 0 &&
        cabinet.partner_ids.indexOf(clubId) >= 0) return 'no';
    }
    return null;
  }

  const cabinetSits = S => !!S.cabinet && (S.cabinet.status === 'active' || S.cabinet.status === 'caretaker');
  const inCabinetWithPps = (S, clubId) => cabinetSits(S) && S.cabinet.partner_ids.indexOf(clubId) >= 0 && S.cabinet.partner_ids.indexOf('pps') >= 0;
  // Z — 1.09 (decision 6c of 8 XI 2026; P): the parties of a cabinet without PPS vote against a bill of PPS in opposition (PPS neither
  // in the cabinet nor supporting it) unless the bill is very close to their own programme (a stance of 75 or more; 60 is the usual
  // threshold of a vote for).
  // Z — 2.42 (the user's approval of 1 I 2027): the club of the sanacja, which its cabinets do not count among their partners, follows the same rule.
  const GOVERNING_CLOSE = 75;
  const governs = (S, clubId) => S.cabinet.partner_ids.indexOf(clubId) >= 0 || (!!S.cabinet.sanacja && clubId === 'bbwr');
  function governingVote(S, clubId, bill, offer) {
    if (!bill.initiative_bill || bill.sponsor !== 'pps' || !cabinetSits(S)) return null;
    const cabinet = S.cabinet;
    if (!governs(S, clubId) || cabinet.partner_ids.indexOf('pps') >= 0 || (cabinet.supporter_ids || []).indexOf('pps') >= 0) return null;
    // Z — 1.78 (decision 2A of 12 XII 2026): with good relations with the government its clubs judge our bills by their own view.
    if (governmentFreeHand(S)) return null;
    return government.programmeStance(S, clubId, offer) + pairStanceBonus(S, clubId, bill) >= GOVERNING_CLOSE ? 'yes' : 'no';
  }

  // Z — 1.50: a new chapter: the counts of the whole game stay, each bill may come once more in the chapter, and nothing is pending.
  function chapterInitiatives(previous) {
    const old = previous && previous.initiatives;
    if (!old) return {pending: null, records: {}, dated_next_at: null};
    const next = JSON.parse(JSON.stringify(old));
    next.pending = null;
    next.after = null;
    next.dated_next_at = null;
    for (const id of Object.keys(next.records || {})) {
      const r = next.records[id];
      r.chapter_shown = false;
      r.window_from = null;
      r.window_until = null;
      r.return_at = null;
    }
    // Z — 2.45: a follow-up that waits for its answer passes to the next chapter (from 1.80 to 2.44 it lapsed here).
    return next;
  }
  function initiativeState(S) {
    if (!S.chapter.initiatives) S.chapter.initiatives = {pending: null, records: {}};
    return S.chapter.initiatives;
  }
  function initiativeRecord(S, id) {
    const state = initiativeState(S);
    if (!state.records[id]) state.records[id] = {level: null, until: null, filings: 0, plus_used: false, history: []};
    return state.records[id];
  }

  // What the cabinet (or PPS) already carries out or prepares, by any route: 'full', 'limited' or 'none'.
  const carried = p => liveProject(p) || p.status === 'completed' || preparedProject(p);
  function projectLevel(S, type, fullVariants, limitedVariants) {
    const list = projectsOf(S, type, carried);
    if (list.some(p => fullVariants.indexOf(p.variant) >= 0)) return 'full';
    if (list.some(p => limitedVariants.indexOf(p.variant) >= 0)) return 'limited';
    return 'none';
  }

  // The coalition agreement of PPS forbids the law (a constraint of its cabinet on the topic): the reason, else ''.
  function constraintConflict(Q, topic, position) {
    const S = Q.S;
    for (const id of Object.keys(S.agreements).sort()) {
      const agreement = S.agreements[id];
      if (agreement.status !== 'active' && agreement.status !== 'breached') continue;
      if (!S.cabinet || agreement.cabinet_id !== S.cabinet.id || agreement.parties.indexOf('pps') < 0) continue;
      if ((agreement.obligations || []).some(o => o.kind === 'constraint' && o.topic === topic && o.status !== 'breached' && contradicts(topic, o.position, position))) {
        return L('It would break our coalition agreement, which keeps the present rules on the Church.',
          'Naruszyłoby to naszą umowę koalicyjną, która utrzymuje obecne zasady w sprawach Kościoła.');
      }
    }
    return '';
  }

  // Starts a project carried out by the cabinet after the law of the initiative took effect (no second vote).
  function startByLaw(Q, typeId, variantId, fields, bill, m) {
    const S = Q.S, type = PROJECT_TYPES[typeId];
    const project = createProject(Q, typeId, variantId, Object.assign({sponsor: 'pps', responsibility: {pps: INITIATIVE_SHARE}}, fields || {}));
    project.preparation = 100;
    project.prepared_at = m;
    project.launched_at = m;
    project.status = type.on_launch === 'operating' ? 'operating' : 'executing';
    project.started_at = m;
    project.charge_from = m;
    if (type.on_launch === 'operating') project.first_effect_time = m;
    const variant = type.variants[variantId];
    if (variant.months) project.ends_at = m + variant.months;
    project.law_id = bill.id;
    project.history.push({t: m, kind: 'launch', by: 'pps', via: 'legislative_initiative'});
    authorize(Q, project, m, bill.id, true);
    workersReform(Q, project);
    if (variant.business) economy.changeBusinessPressure(S, variant.business, project.id + ':business', m, typeId);
    return project;
  }
  function upgradeProject(Q, typeId, fromVariants, toVariant, m) {
    const project = projectsOf(Q.S, typeId, p => carried(p) && fromVariants.indexOf(p.variant) >= 0)[0] || null;
    if (!project) return null;
    repriceProject(Q, project, toVariant, m);
    project.ends_at = PROJECT_TYPES[typeId].variants[toVariant].months ? m + PROJECT_TYPES[typeId].variants[toVariant].months : null;
    if (project.status === 'completed' && PROJECT_TYPES[typeId].ongoing) project.status = 'operating';
    project.history.push({t: m, kind: 'raised', variant: toVariant, via: 'legislative_initiative'});
    return project;
  }
  function extraGrievance(project, value, key) {
    project.pending_effects.push({id: project.id + ':grievance:' + key, system: 'grievance', stage: 7, value: value, beneficiaries: project.beneficiaries.slice(),
      note: 'the raise of the law'});
  }
  const relation = (Q, actor, value, cause) => government.changeRelation(Q, actor, value, cause);

  // The twelve laws in their order on the card. variants: [full, limited]; vote: programme and flags of each; level(S): what is
  // carried out already; available(Q): '' or the reason it is not on the card; blocked(Q): '' or the reason it is greyed;
  // filing: the effects of taking it up; enact(Q, variant, bill, m, raise): the effects of the law, returning a sentence.
  const INITIATIVES = Object.freeze([
    {id: 'unemployment', costs_budget: true, portfolio: 'labor', name: ['Protection of the unemployed', 'Ochrona bezrobotnych'],
      text: ['Benefits for the unemployed from the state budget: the full benefit costs 3 budget units, the limited one 1. The unemployed radicalise less and trust PPS more.',
        'Zasiłek dla bezrobotnych z budżetu państwa: pełny kosztuje 3 jednostki budżetu, ograniczony 1. Bezrobotni mniej się radykalizują i bardziej ufają PPS.'],
      raise: ['A limited benefit is paid today; the law raises it to the full benefit (2 more budget units).',
        'Dziś wypłacany jest zasiłek ograniczony; ustawa podnosi go do pełnego (2 jednostki budżetu więcej).'],
      variants: [{key: 'full', name: ['the full benefit', 'pełny zasiłek'], programme: {fiscal: 2}}, {key: 'limited', name: ['the limited benefit', 'ograniczony zasiłek'], programme: {fiscal: 1}}],
      level: S => { const p = operatingProtection(S); return !p ? 'none' : p.variant === 'full' ? 'full' : 'limited'; },
      filing: [{type: 'faction', faction: 'lewica', dissent: -2}],
      enact: (Q, variant, bill, m) => {
        billEnacted(Q, {id: bill.id, variant: variant, enacted_variant: variant, sponsor: 'pps', pps_vote: 'yes', effective_at: bill.effective_at}, m);
        return variant === 'full' ? L('The full benefit is paid from the next settlement; it costs 3 budget units.', 'Pełny zasiłek będzie wypłacany od przyszłego miesiąca; kosztuje 3 jednostki budżetu.') :
          L('The limited benefit is paid from the next settlement; it costs 1 budget unit.', 'Ograniczony zasiłek będzie wypłacany od przyszłego miesiąca; kosztuje 1 jednostkę budżetu.');
      }},
    {id: 'labor_inspection', costs_budget: true, portfolio: 'labor', name: ['Labour inspection and working time', 'Inspekcja pracy i czas pracy'],
      text: ['Inspectors enforce the statutory working time; it costs 1 budget unit. The discontent of the workers falls, and the industrialists are more displeased (+4).',
        'Inspektorzy pilnują ustawowego czasu pracy; kosztuje to 1 jednostkę budżetu. Niezadowolenie robotników spada, a niezadowolenie przemysłowców wzrasta (+4).'],
      raise: ['The inspection works today only in large industry; the law extends it to all workplaces.', 'Dziś inspekcja działa tylko w wielkim przemyśle; ustawa obejmuje nią wszystkie zakłady.'],
      variants: [{key: 'inspection', name: ['inspection everywhere', 'inspekcja we wszystkich zakładach'], programme: {fiscal: 1}},
        {key: 'industry_only', name: ['inspection in large industry only', 'inspekcja tylko w wielkim przemyśle'], programme: {fiscal: 0}}],
      level: S => projectLevel(S, 'labor_inspection', ['inspection'], ['industry_only']),
      filing: [{type: 'relation', actor: 'npr', value: 3}],
      enact: (Q, variant, bill, m, raise) => {
        if (raise) {
          const p = upgradeProject(Q, 'labor_inspection', ['industry_only'], 'inspection', m);
          if (p) extraGrievance(p, -1.5, 'raise');
        } else startByLaw(Q, 'labor_inspection', variant, {executor: 'labor'}, bill, m);
        return L('The labour administration builds the inspection.', 'Administracja resortu Pracy buduje inspekcję.');
      }},
    {id: 'progressive_tax', portfolio: 'finance', name: ['Progressive tax on high incomes and wealth', 'Podatek progresywny od wysokich dochodów i majątku'],
      text: ['The budget gains 2 units at once and 1 more every January, the industrialists are much more displeased (+15), the right is stirred, the National and the Christian Democrats turn against us, and the Left of PPS is satisfied.',
        'Budżet od razu zyskuje 2 jednostki, a potem 1 w każdym styczniu, niezadowolenie przemysłowców wyraźnie wzrasta (+15), wzburzenie prawicy też (+10), stosunki z chadecją (−3) i endecją (−2) się pogarszają, a niezadowolenie Lewicy PPS spada (−3).'],
      raise: ['Today only the highest incomes are taxed; the law extends the tax to high incomes and wealth.', 'Dziś opodatkowane są tylko najwyższe dochody; ustawa obejmuje podatkiem wysokie dochody i majątek.'],
      variants: [{key: 'progressive', name: ['the tax on high incomes and wealth', 'podatek od wysokich dochodów i majątku'], programme: {fiscal: 2}},
        {key: 'progressive_top', name: ['the tax on the highest incomes only, without wealth', 'podatek tylko od najwyższych dochodów, bez majątku'], programme: {fiscal: 1}},
        // Z — 1.78: the compromises of the debate — a one-off levy, and the tax given to cheaper salt, sugar and matches.
        {key: 'levy', name: ['a one-off levy on wealth', 'jednorazowa danina od majątku'], programme: {fiscal: 1}},
        {key: 'progressive_relief', name: ['the tax for cheaper salt, sugar and matches', 'podatek na tańszą sól, cukier i zapałki'], programme: {fiscal: 1}, level: 'full'}],
      level: S => {
        const E = S.economy;
        const has = kind => E.policies.some(p => p.kind === kind && p.status !== 'cancelled');
        return has('progressive') || has('progressive_raise') || has('progressive_relief') ? 'full' : has('progressive_top') || has('levy') ? 'limited' : 'none';
      },
      filing: [{type: 'faction', faction: 'lewica', dissent: -3}, {type: 'business', value: 2}, {type: 'relation', actor: 'zln', value: -3}],
      enact: (Q, variant, bill, m, raise) => {
        applyInstrument(Q, raise ? 'progressive_raise' : variant, m, {law_id: bill.id, sponsor: 'pps', pps_answers: true});
        if (variant === 'levy') return L('The levy is paid once: the budget gains 3 units.', 'Danina jest płacona jeden raz: budżet zyskuje 3 jednostki.');
        if (variant === 'progressive_relief') return L('The tax is collected from the next settlement, and the prices of salt, sugar and matches fall.',
          'Podatek będzie pobierany od przyszłego miesiąca, a ceny soli, cukru i zapałek spadną.');
        return L('The tax is collected from the next settlement.', 'Podatek będzie pobierany od przyszłego miesiąca.');
      }},
    {id: 'army_oversight', portfolio: 'reichswehr', name: ['Civilian oversight of the army', 'Cywilny nadzór nad wojskiem'],
      text: ['The army under the control of the government and the Sejm: it costs 1 budget unit; one group of the army grows more loyal to the legal authorities.',
        'Wojsko pod kontrolą rządu i Sejmu: kosztuje 1 jednostkę budżetu; jedno zgrupowanie wojska staje się bardziej lojalne wobec legalnej władzy.'],
      raise: ['Today a limited reform of the command is in force; the law brings full civilian oversight.', 'Dziś obowiązuje ograniczona reforma dowództwa; ustawa wprowadza pełny nadzór cywilny.'],
      variants: [{key: 'civilian_oversight', name: ['full civilian oversight', 'pełny nadzór cywilny'], programme: {army: 2}, flags: ['army_against_pilsudski']},
        {key: 'limited_reform', name: ['a compromise on the command', 'kompromis w sprawie dowództwa'], programme: {army: 0}, flags: ['army_compromise']}],
      level: S => projectLevel(S, 'army_control', ['civilian_oversight'], ['limited_reform', 'personnel_changes']),
      available: Q => {
        const pol = politicsModule(), security = securityModule(), a = security ? security.pilsAgreement(Q.S) : null;
        if (a && a.status === 'active') return L('An agreement with Piłsudski is in force.', 'Obowiązuje porozumienie z Piłsudskim.');
        // Z — 1.59 (decision 3A of 4 XII 2026): in chapter II the coup itself, or Piłsudski waiting outside the government, is the dispute
        // about the army on the paths L and C; on the path S the camp of Piłsudski commands the army and the bill does not come.
        // Z — 2.41 (A10): from chapter III on only while the sanacja governs; under another cabinet its Inspector General can be put under a minister.
        if (rules.chapterNumber(Q.S) > 1) return Q.S.chapter_two && Q.S.chapter_two.path === 'S' && (rules.chapterNumber(Q.S) === 2 || (Q.S.cabinet && Q.S.cabinet.sanacja)) ?
          L('The camp of Piłsudski commands the army.', 'Wojskiem dowodzi sanacja.') : '';
        return pol && pol.openMilitaryCase(Q.S) ? '' : L('There is no open dispute about the army.', 'Nie ma otwartego sporu o wojsko.');
      },
      filing: [{type: 'faction', faction: 'pilsudczycy', dissent: 8}, {type: 'relation', actor: 'pilsudski', value: -10}],
      enact: (Q, variant, bill, m, raise) => {
        const security = securityModule();
        if (raise) {
          const p = upgradeProject(Q, 'army_control', ['limited_reform', 'personnel_changes'], 'civilian_oversight', m);
          if (p && security) security.shiftLoyalty(security.forceOf(Q.S, p.policy_choices.force_id || security.OVERSIGHT_FORCE), 'loyalty_legal', 0.025);
        } else {
          startByLaw(Q, 'army_control', variant, {executor: 'reichswehr', policy_choices: {force_id: security ? security.OVERSIGHT_FORCE : null,
            position_id: 'synthetic_oversight_post', via: 'parliament'}}, bill, m);
        }
        return L('The cabinet carries out the reform.', 'Rząd przeprowadza reformę.');
      }},
    {id: 'secular_school', portfolio: 'education', name: ['Secular school with religious freedom', 'Szkoła świecka z wolnością religijną'],
      text: ['A secular school programme: it costs 2 budget units; the trust of workers and the intelligentsia in PPS grows.',
        'Program szkoły świeckiej: kosztuje 2 jednostki budżetu; rośnie zaufanie robotników i inteligencji do PPS.'],
      raise: ['Today parents may exempt their children from religion; the law brings the secular school.', 'Dziś rodzice mogą zwolnić dziecko z nauki religii; ustawa wprowadza szkołę świecką.'],
      variants: [{key: 'secular', name: ['the secular school', 'szkoła świecka'], programme: {church: 1}},
        {key: 'religion_exemption', name: ['the commune council decides on the school', 'o szkole decyduje rada gminy'], programme: {church: 0}}],
      level: S => projectLevel(S, 'education_program', ['secular'], []) !== 'none' ? 'full' : (initiativeRecord(S, 'secular_school').level || 'none'),
      blocked: Q => constraintConflict(Q, 'church', 1),
      // Z — 1.79: the Church −6 at the filing and −8 more when the secular school is built (the ministry option); the Christian Democrats −8 at
      // each step, as before.
      filing: [{type: 'relation', actor: 'church', value: -6}, {type: 'relation', actor: 'pschd', value: -5}, {type: 'relation', actor: 'psl_piast', value: -3},
        {type: 'faction', faction: 'lewica', dissent: -2}],
      enact: (Q, variant, bill, m) => {
        const S = Q.S;
        if (variant === 'secular') {
          startByLaw(Q, 'education_program', 'secular', {executor: 'education', tranche: nextTranche(S, 'education_program', 'secular') || 1}, bill, m);
          checkConstraints(Q, 'church', 1, {instrument: 'secular_school'});
          return L('The ministry of education builds the secular school.', 'Resort oświaty buduje szkołę świecką.');
        }
        const filter = electorate.filterOfList(['workers', 'new_middle']);
        if (electorate.hasCells(S) && filter) electorate.changeCells(S, filter, {trust_pps: 2});
        return L('Where the councils of the towns choose it, the school is secular: the trust of workers and the intelligentsia in PPS grows (+2).',
          'Tam, gdzie zdecydują o tym rady miast, szkoła jest świecka: zaufanie robotników i inteligencji do PPS rośnie (+2).');
      }},
    {id: 'autonomy', portfolio: 'interior', name: ['Autonomy of Eastern Galicia', 'Autonomia Galicji Wschodniej'],
      text: ['Full: the autonomy of Eastern Galicia with a regional diet, as in the PPS bills of 1921 and 1925. Limited: the execution of the act of 26 IX 1922 — voivodeship diets with a Polish and a Ruthenian chamber, schools in the language of the chamber, a Ruthenian university.',
        'Pełna wersja daje Galicji Wschodniej autonomię z sejmem krajowym, jak w projektach PPS z 1921 i 1925 roku, a ograniczona wykonuje ustawę z 26 IX 1922: sejmiki wojewódzkie z izbą polską i ruską, szkoły w języku izby i uniwersytet ruski.'],
      raise: ['Today the act of 1922 is carried out; the law brings the autonomy of Eastern Galicia with a regional diet.', 'Dziś wykonywana jest ustawa z 1922 roku; ustawa wprowadza autonomię Galicji Wschodniej z sejmem krajowym.'],
      variants: [{key: 'regional_sejm', name: ['the autonomy of Eastern Galicia with a regional diet', 'autonomia Galicji Wschodniej z sejmem krajowym'], programme: {autonomy: 2}, flags: ['minority_autonomy']},
        {key: 'autonomy', name: ['the execution of the act of 26 IX 1922', 'wykonanie ustawy z 26 IX 1922'], programme: {autonomy: 1}, flags: ['minority_autonomy']},
        // Z — 1.78: a compromise of the debate — the Ukrainian university in Lwów promised by the act of 1922, without a project.
        {key: 'university', name: ['a Ukrainian university in Lwów', 'uniwersytet ukraiński we Lwowie'], programme: {autonomy: 1}, flags: ['minority_autonomy']}],
      level: S => projectLevel(S, 'limited_autonomy', ['regional_sejm'], ['autonomy']),
      available: Q => {
        const line = Q.S.actors.pps.strategy && Q.S.actors.pps.strategy.slavic_autonomy;
        return line === 'regional_autonomy' || line === 'federation' ? '' :
          L('Needs a party line for the autonomy of the voivodeships or a federation.', 'Wymaga linii partii za autonomią województw albo federacją.');
      },
      filing: [{type: 'relation', actor: 'other_minorities_rep', value: 5}, {type: 'relation', actor: 'psl_wyzwolenie', value: 2}, {type: 'relation', actor: 'zln', value: -8}],
      enact: (Q, variant, bill, m, raise) => {
        if (variant === 'university') return L('The government opens a Ukrainian university in Lwów, and Polish students take to the streets.',
          'Rząd otwiera uniwersytet ukraiński we Lwowie, a polscy studenci wychodzą na ulice.');
        if (raise) {
          const p = upgradeProject(Q, 'limited_autonomy', ['autonomy'], 'regional_sejm', m);
          if (p) extraGrievance(p, -3, 'raise');
          relation(Q, 'other_minorities_rep', 4, 'initiative:autonomy:raise');
          relation(Q, 'zln', -5, 'initiative:autonomy:raise');
          relation(Q, 'pschd', -5, 'initiative:autonomy:raise');
          relation(Q, 'psl_piast', -5, 'initiative:autonomy:raise');
        } else {
          startByLaw(Q, 'limited_autonomy', variant, {executor: 'interior', policy_choices: {agreement_id: null, via: 'parliament'}}, bill, m);
          const full = variant === 'regional_sejm';
          relation(Q, 'other_minorities_rep', full ? 8 : 4, 'initiative:autonomy');
          relation(Q, 'zln', full ? -10 : -5, 'initiative:autonomy');
          if (full) { relation(Q, 'pschd', -5, 'initiative:autonomy'); relation(Q, 'psl_piast', -5, 'initiative:autonomy'); }
        }
        return L('The ministry of the interior carries out the autonomy.', 'Resort Spraw Wewnętrznych wprowadza autonomię.');
      }},
    {id: 'land_reform', portfolio: 'agriculture', name: ['Land reform', 'Reforma rolna'],
      text: ['Full: the expropriation of large estates without compensation (1 budget unit; a very strong displeasure of the industrialists, +25). Limited: an accelerated reform with compensation (2 budget units; +12). It covers the first of three parts of the countryside.',
        'Pełna: wywłaszczenie wielkiej własności bez odszkodowania (1 jednostka budżetu; bardzo silne niezadowolenie przemysłowców, +25). Ograniczona: przyspieszona reforma z odszkodowaniem (2 jednostki budżetu; +12). Obejmuje pierwszą z trzech części wsi.'],
      // Z — 2.41 (R3 2.6): the running reform turns into the accelerated one of our bill, still with compensation (enact), not into expropriation.
      raise: ['Today the state parcels out the estates slowly, for a full compensation. The law turns this into a fast, compulsory parcellation, still with compensation, and the displeasure of the industrialists and the landowners will grow.',
        'Dziś państwo parceluje majątki powoli i za pełnym odszkodowaniem. Ustawa zmieni to w szybką, przymusową parcelację, nadal z odszkodowaniem, a niezadowolenie przemysłowców i ziemian wzrośnie.'],
      // Z — 1.78 (decision 7A of 12 XII 2026): our bill is the accelerated parcellation with compensation; in the debate PPS may make a
      // compromise with PSL Piast (parcellation in yearly instalments) or go with PSL Wyzwolenie (expropriation without compensation).
      variants: [{key: 'accelerated', name: ['an accelerated reform with compensation', 'przyspieszona reforma z odszkodowaniem'], programme: {land: 1}, flags: ['pps_land_reform']},
        {key: 'compensated', name: ['parcellation in yearly instalments, with exemptions', 'parcelacja w rocznych ratach, z wyłączeniami'], programme: {land: 0}, flags: ['pps_land_reform']},
        // Z — 1.59 (the user's answer of 4 XII 2026): without our ministry of agriculture the pair of radicalism and nationalism opens a
        // third variant (BILL_PAIR_VARIANTS) — the parcellation with compensation that starts with the German estates.
        {key: 'german_estates', name: ['a reform that starts with the German estates', 'reforma zaczynająca się od majątków niemieckich'], programme: {land: 0}, flags: ['pps_land_reform']},
        {key: 'expropriation', name: ['expropriation without compensation', 'wywłaszczenie bez odszkodowania'], programme: {land: 2}, flags: ['pps_land_reform'], level: 'full'}],
      level: S => projectLevel(S, 'land_program', ['expropriation', 'accelerated'], ['compensated', 'bank_credit', 'german_estates']),
      available: Q => nextTranche(Q.S, 'land_program', 'accelerated') !== null || projectsOf(Q.S, 'land_program', liveProject).length ? '' :
        L('The whole countryside is already covered.', 'Reforma objęła już całą wieś.'),
      // Z — 1.09: no gain with PSL Piast at the filing, as it votes against a land reform of PPS outside a cabinet with it (decision 6c).
      filing: [{type: 'relation', actor: 'psl_wyzwolenie', value: 6}, {type: 'relation', actor: 'zln', value: -5}, {type: 'business', value: 2}],
      enact: (Q, variant, bill, m, raise) => {
        const S = Q.S;
        if (raise) {
          // Z — 1.78: the running reform with compensation turns into the reform of our bill (the accelerated one).
          const running = projectsOf(S, 'land_program', p => p.status === 'executing' && ['compensated', 'bank_credit', 'german_estates'].indexOf(p.variant) >= 0)[0];
          if (running) {
            const kinds = PROJECT_TYPES.land_program.variants, extra = Math.max(0, kinds[variant].business - kinds[running.variant].business);
            setVariant(running, variant);
            running.history.push({t: m, kind: 'raised', variant: variant, via: 'legislative_initiative'});
            if (extra) economy.changeBusinessPressure(S, extra, running.id + ':raise', m, 'land_program');
            return L('The running reform turns into an ' + VARIANT_NAMES[variant] + '.', 'Trwająca reforma zmienia się w ' + VARIANT_NAMES_PL[variant] + '.');
          }
        }
        const tranche = nextTranche(S, 'land_program', variant);
        if (tranche === null) return L('The whole countryside is already covered.', 'Reforma objęła już całą wieś.');
        const project = startByLaw(Q, 'land_program', variant, {executor: 'agriculture', tranche: tranche, policy_choices: {access: 'equal'}}, bill, m);
        // Z — 1.59: the parcellation of the German estates brings PSL Piast and the National Democrats closer and the minorities further.
        const relations = PROJECT_TYPES.land_program.variants[variant].relations;
        if (relations) {
          applyOnce(project, 'relations', () => {
            for (const party of Object.keys(relations).sort()) government.changeRelation(Q, party, relations[party], 'land_program:' + project.id);
          });
        }
        return L('The ministry of agriculture carries out the reform in the next part of the countryside.', 'Resort Rolnictwa przeprowadza reformę w kolejnej części wsi.') +
          (relations ? L(' PSL Piast and the National Democrats come closer (+4), and the clubs of the minorities move away (−4).',
            ' PSL „Piast” i endecja są nam bliższe (+4), a kluby mniejszości się oddalają (−4).') : '');
      }},
    {id: 'public_works', costs_budget: true, portfolio: 'labor', name: ['Public works for the unemployed', 'Roboty publiczne dla bezrobotnych'],
      text: ['Work for the unemployed: it costs 2 budget units; two units of employment from the end of the month.',
        'Praca dla bezrobotnych: kosztuje 2 jednostki budżetu; dwie jednostki zatrudnienia od końca miesiąca.'],
      raise: ['A smaller programme of works runs today; the law doubles it.', 'Dziś działa mniejszy program robót; ustawa powiększa go dwukrotnie.'],
      variants: [{key: 'employment', name: ['two units of employment', 'dwie jednostki zatrudnienia'], programme: {fiscal: 1}},
        {key: 'employment_small', name: ['one unit of employment', 'jedna jednostka zatrudnienia'], programme: {fiscal: 0}}],
      level: S => projectLevel(S, 'public_works', ['employment'], ['employment_small']),
      available: Q => Q.S.economy.unemployment >= HIGH_UNEMPLOYMENT_WORKS ? '' :
        L('Needs unemployment of ' + HIGH_UNEMPLOYMENT_WORKS + '% or more.', 'Wymaga bezrobocia co najmniej ' + HIGH_UNEMPLOYMENT_WORKS + '%.'),
      enact: (Q, variant, bill, m, raise) => {
        if (raise) upgradeProject(Q, 'public_works', ['employment_small'], 'employment', m);
        else startByLaw(Q, 'public_works', variant, {executor: 'labor'}, bill, m);
        return L('The labour administration starts the works.', 'Administracja resortu Pracy rozpoczyna roboty.');
      }},
    {id: 'workers_housing', costs_budget: true, portfolio: 'labor', name: ['Workers’ housing', 'Mieszkania robotnicze'],
      text: ['Houses for workers: it costs 2 budget units; from the end of the month the discontent of the workers grows more slowly.',
        'Domy dla robotników: kosztuje 2 jednostki budżetu; od końca miesiąca niezadowolenie robotników rośnie wolniej.'],
      raise: ['Cooperative houses are built today; the law brings the full programme of workers’ housing.', 'Dziś powstają domy spółdzielcze; ustawa wprowadza pełny program mieszkań robotniczych.'],
      variants: [{key: 'housing', name: ['the full programme', 'pełny program'], programme: {fiscal: 1}},
        {key: 'housing_coop', name: ['the credit in equal parts for the towns, the cooperatives and the owners', 'kredyt po równo dla miast, spółdzielni i właścicieli'], programme: {fiscal: 0}},
        // Z — 1.78: a compromise of the debate — a tax on large flats pays half of the town houses for workers.
        {key: 'housing_tax', name: ['a tax on large flats for town houses for workers', 'podatek od wielkich mieszkań na miejskie domy robotnicze'], programme: {fiscal: 1}, level: 'full'}],
      level: S => projectLevel(S, 'public_works', ['housing', 'housing_tax'], ['housing_coop']),
      enact: (Q, variant, bill, m, raise) => {
        if (raise) upgradeProject(Q, 'public_works', ['housing_coop'], 'housing', m);
        else startByLaw(Q, 'public_works', variant, {executor: 'labor'}, bill, m);
        return L('The labour administration starts building.', 'Administracja resortu Pracy rozpoczyna budowę.');
      }},
    {id: 'tenants', portfolio: null, name: ['Protection of tenants', 'Ochrona lokatorów'],
      text: ['Full: no further rent rises and protection against eviction for those without means. Limited: rent rises suspended for nine months, evictions postponed and arrears in instalments.',
        'Pełna wersja wstrzymuje dalsze podwyżki czynszu i chroni przed eksmisją ludzi bez środków do życia, a ograniczona zawiesza podwyżki na dziewięć miesięcy, odracza eksmisje i rozkłada zaległy czynsz na raty.'],
      raise: ['The rises were suspended; the law stops them for good and protects those without means against eviction.', 'Podwyżki były zawieszone; ustawa wstrzymuje je na stałe i chroni ludzi bez środków przed eksmisją.'],
      variants: [{key: 'rent_freeze', name: ['no further rises and protection against eviction', 'bez dalszych podwyżek i z ochroną przed eksmisją'], programme: {fiscal: 2}},
        {key: 'rent_suspension', name: ['rises suspended for nine months', 'podwyżki zawieszone na dziewięć miesięcy'], programme: {fiscal: 1}},
        // Z — 1.78: a compromise of the debate — the protection only for flats of up to four rooms.
        {key: 'rent_small', name: ['the protection of flats of up to four rooms', 'ochrona mieszkań do czterech izb'], programme: {fiscal: 1}}],
      level: S => projectLevel(S, 'tenant_protection', ['rent_freeze'], ['rent_suspension', 'rent_small']),
      available: Q => Q.time >= T(1924, 6) ? '' : L('The act on the protection of tenants takes effect in June 1924.', 'Ustawa o ochronie lokatorów wchodzi w życie w czerwcu 1924 roku.'),
      filing: [{type: 'trust', labels: ['workers', 'new_middle'], value: 2}, {type: 'business', value: 1}],
      enact: (Q, variant, bill, m, raise) => {
        if (raise) {
          const p = upgradeProject(Q, 'tenant_protection', ['rent_suspension'], 'rent_freeze', m) || startByLaw(Q, 'tenant_protection', 'rent_freeze', {}, bill, m);
          extraGrievance(p, -1, 'raise');
          economy.changeBusinessPressure(Q.S, 2, p.id + ':raise', m, 'tenant_protection');
        } else startByLaw(Q, 'tenant_protection', variant, {}, bill, m);
        return L('The courts apply the new rules at once.', 'Sądy stosują nowe przepisy od razu.');
      }},
    {id: 'old_age', portfolio: null, name: ['Old-age insurance of workers', 'Ubezpieczenie robotników na starość'],
      text: ['Insurance of workers for old age, widows and orphans from the contributions of employers and workers with a state subsidy: it costs 2 budget units; the industrialists are more displeased (+6).',
        'Ubezpieczenie robotników na starość, wdów i sierot ze składek pracodawców i robotników z dopłatą państwa: kosztuje 2 jednostki budżetu; niezadowolenie przemysłowców wzrasta (+6).'],
      raise: ['Only the workers of large industry and the railways are insured today; the law covers all workers.', 'Dziś ubezpieczeni są tylko robotnicy wielkiego przemysłu i kolei; ustawa obejmuje wszystkich robotników.'],
      variants: [{key: 'pension_all', name: ['the insurance of all workers', 'ubezpieczenie wszystkich robotników'], programme: {fiscal: 2}},
        {key: 'pension_industry', name: ['the insurance of large industry and the railways', 'ubezpieczenie wielkiego przemysłu i kolei'], programme: {fiscal: 1}},
        // Z — 1.78: the compromises of the debate — the pension from 65, and the white-collar employees first.
        {key: 'pension_65', name: ['the pension from 65', 'emerytura od 65 lat'], programme: {fiscal: 1}},
        {key: 'pension_white', name: ['the insurance of the white-collar employees', 'ubezpieczenie pracowników umysłowych'], programme: {fiscal: 0}}],
      level: S => projectLevel(S, 'old_age_insurance', ['pension_all', 'pension_state'], ['pension_industry', 'pension_65', 'pension_white']),
      enact: (Q, variant, bill, m, raise) => {
        if (raise) {
          const p = upgradeProject(Q, 'old_age_insurance', ['pension_industry'], 'pension_all', m);
          if (p) { extraGrievance(p, -1, 'raise'); economy.changeBusinessPressure(Q.S, 3, p.id + ':raise', m, 'old_age_insurance'); }
        } else startByLaw(Q, 'old_age_insurance', variant, {executor: 'labor'}, bill, m);
        return L('The insurance starts with the next settlement.', 'Ubezpieczenie rusza w przyszłym miesiącu.');
      }},
    {id: 'abortion', portfolio: null, name: ['Termination of pregnancy', 'Przerwanie ciąży'],
      text: ['Full: a termination of pregnancy by a doctor is no crime. Limited: allowed when the woman’s health needs it or when the pregnancy is the result of a crime.',
        'Pełna wersja sprawia, że przerwanie ciąży przez lekarza przestaje być przestępstwem, a ograniczona dopuszcza je, gdy wymaga tego zdrowie kobiety albo gdy ciąża jest wynikiem przestępstwa.'],
      raise: ['Today a doctor may terminate a pregnancy for the woman’s health or after a crime; the law removes the penalty altogether.',
        'Dziś lekarz może przerwać ciążę ze względu na zdrowie kobiety albo po przestępstwie; ustawa znosi karę całkowicie.'],
      variants: [{key: 'decriminalised', name: ['no penalty for a termination by a doctor', 'bez kary za przerwanie ciąży przez lekarza'], programme: {church: 2}},
        {key: 'indications', name: ['for the woman’s health or after a crime', 'ze względu na zdrowie kobiety albo po przestępstwie'], programme: {church: 1}}],
      level: S => initiativeRecord(S, 'abortion').level || 'none',
      blocked: Q => constraintConflict(Q, 'church', 1),
      // Z — 1.79: the Church −10, the Christian Democrats −8 in all, as before.
      filing: [{type: 'relation', actor: 'church', value: -10}, {type: 'relation', actor: 'pschd', value: -3}, {type: 'relation', actor: 'zln', value: -4},
        {type: 'relation', actor: 'psl_piast', value: -4}, {type: 'faction', faction: 'centrum', dissent: 3}],
      enact: (Q, variant, bill, m, raise) => {
        const S = Q.S, size = raise || variant === 'indications' ? 0.5 : 1;
        if (electorate.hasCells(S)) {
          for (const cell of S.society.cells.filter(c => c.class_id === 'rural' || c.class_id === 'old_middle')) electorate.lossForPps(cell, size, S.society.parties);
          const filter = electorate.filterOfList(['workers', 'new_middle']);
          if (filter) electorate.changeCells(S, filter, {trust_pps: 2 * size});
          electorate.writeClassMirrors(Q);
        }
        checkConstraints(Q, 'church', variant === 'decriminalised' ? 2 : 1, {instrument: 'termination_law'});
        const n = v => (Number.isInteger(v) ? String(v) : rules.num(v, 1));
        return L('Catholic opinion among the peasants and the petty bourgeoisie turns away from PPS (−' + n(size) + '); workers and the intelligentsia trust PPS more (+' + n(2 * size) + ').',
          'Opinia katolicka wśród chłopów i drobnomieszczaństwa odwraca się od PPS (−' + n(size) + '); robotnicy i inteligencja bardziej ufają PPS (+' + n(2 * size) + ').');
      }},
  ]);
  const INITIATIVE_BY_ID = Object.freeze(INITIATIVES.reduce((map, law) => Object.assign(map, {[law.id]: law}), {}));
  const lawName = law => L(law.name[0], law.name[1]);
  // Z — 1.91: the name of a bill of our initiative, for the card „Poparcie dla rządu” (PolishGovernment.supportReason).
  const initiativeTitle = id => (INITIATIVE_BY_ID[id] ? lawName(INITIATIVE_BY_ID[id]) : '');
  // The clubs of a vote in words; a split part of a club (`<club>:church`) is "part of the deputies of …".
  function clubsText(ids) {
    const whole = ids.filter(id => id.indexOf(CHURCH_SPLIT_SUFFIX) < 0);
    const minorities = ['jewish_rep', 'other_minorities_rep'];
    const both = minorities.every(id => whole.indexOf(id) >= 0);
    const names = whole.filter(id => !(both && minorities.indexOf(id) >= 0)).map(id => government.plainParties([id]));
    if (both) names.push(government.plainParties(minorities));
    if (ids.some(id => id.indexOf(CHURCH_SPLIT_SUFFIX) >= 0)) names.push(L('part of the deputies of the other minorities', 'część posłów innych mniejszości'));
    return names.length < 2 ? (names[0] || '') : names.slice(0, -1).join(', ') + L(' and ', ' i ') + names[names.length - 1];
  }

  // The names of the parties in the instrumental case, for "relations with … improve".
  const WITH_PL = Object.freeze({psl_wyzwolenie: 'PSL „Wyzwolenie”', psl_piast: 'PSL „Piast”', npr: 'Narodową Partią Robotniczą', pschd: 'chadecją',
    zln: 'endecją', other_minorities_rep: 'posłami innych mniejszości', jewish_rep: 'posłami żydowskimi', pilsudski: 'Piłsudskim', bbwr: 'BBWR',
    church: 'Kościołem', kpp: 'komunistami'});
  const WITH_EN = Object.freeze({psl_wyzwolenie: 'PSL Wyzwolenie', psl_piast: 'PSL Piast', npr: 'the National Workers’ Party', pschd: 'the Christian Democrats',
    zln: 'the National Democrats', other_minorities_rep: 'the deputies of the other minorities', jewish_rep: 'the Jewish deputies', pilsudski: 'Piłsudski', bbwr: 'BBWR',
    church: 'the Church', kpp: 'the communists'});
  const FACTION_OF_PL = Object.freeze({lewica: 'Lewicy PPS', centrum: 'Centrum PPS', pilsudczycy: 'piłsudczyków w PPS'});
  const FACTION_OF_EN = Object.freeze({lewica: 'the Left of PPS', centrum: 'the Centre of PPS', pilsudczycy: 'the Piłsudczycy in PPS'});
  const filingPlus = e => (e.type === 'relation' && e.value > 0) || (e.type === 'faction' && e.dissent < 0) || (e.type === 'trust' && e.value > 0);
  function filingText(e) {
    const n = v => (v > 0 ? '+' : '−') + (Number.isInteger(v) ? String(Math.abs(v)) : rules.num(Math.abs(v), 1));
    // Z — 1.56: the party of the camp under the name of the game in progress (BBWR or ZNR).
    const camp = e.actor === 'bbwr' && government.campName ? government.campName() : null;
    const en = camp || WITH_EN[e.actor], pl = camp || WITH_PL[e.actor];
    // Z — 1.79: a change of the relation with the Church names the half that follows with the Christian Democrats.
    if (e.type === 'relation' && e.actor === 'church' && !e.merged) return government.churchWords(e.value);
    if (e.type === 'relation') return e.value > 0 ? L('relations with ' + en + ' improve (' + n(e.value) + ')', 'stosunki z ' + pl + ' się poprawiają (' + n(e.value) + ')') :
      L('relations with ' + en + ' worsen (' + n(e.value) + ')', 'stosunki z ' + pl + ' się pogarszają (' + n(e.value) + ')');
    if (e.type === 'faction') return e.dissent < 0 ? L('the dissent of ' + FACTION_OF_EN[e.faction] + ' falls (' + n(e.dissent) + ')', 'niezadowolenie ' + FACTION_OF_PL[e.faction] + ' spada (' + n(e.dissent) + ')') :
      L('the dissent of ' + FACTION_OF_EN[e.faction] + ' rises (' + n(e.dissent) + ')', 'niezadowolenie ' + FACTION_OF_PL[e.faction] + ' wzrasta (' + n(e.dissent) + ')');
    // Z — 1.78 (the user's wording of 12 XII 2026): „niezadowolenie przemysłowców rośnie (+N)” or „przemysłowcy są zadowoleni (−N)”.
    if (e.type === 'business') return e.value > 0 ? L('the discontent of the industrialists grows (' + n(e.value) + ')', 'niezadowolenie przemysłowców wzrasta (' + n(e.value) + ')') :
      L('the discontent of the industrialists falls (' + n(e.value) + ')', 'niezadowolenie przemysłowców spada (' + n(e.value) + ')');
    if (e.type === 'trust') return L('the trust of workers and the intelligentsia in PPS grows (' + n(e.value) + ')', 'zaufanie robotników i inteligencji do PPS rośnie (' + n(e.value) + ')');
    return '';
  }
  // Z — 1.60 (audit of chapter II): the effects of filing as one clause of a sentence — the relations that worsen or improve together
  // („stosunki z chadecją (−8), endecją (−4) i PSL „Piast” (−4) się pogarszają, a sprzeciw Centrum PPS rośnie (+3)”).
  function filingClause(list) {
    if (!list.length) return '';
    if (!PL()) return mergedRelations(list).map(filingText).concat(list.filter(e => e.type !== 'relation').map(filingText)).join(', ');
    const n = v => (v > 0 ? '+' : '−') + (Number.isInteger(v) ? String(Math.abs(v)) : rules.num(Math.abs(v), 1));
    const name = e => (e.actor === 'bbwr' && government.campName ? government.campName() : WITH_PL[e.actor]) + ' (' + n(e.value) + ')';
    const and = items => (items.length > 1 ? items.slice(0, -1).join(', ') + ' i ' + items[items.length - 1] : items[0]);
    const rels = mergedRelations(list);
    const worse = rels.filter(e => e.value < 0), better = rels.filter(e => e.value > 0);
    const parts = [];
    if (worse.length) parts.push('stosunki z ' + and(worse.map(name)) + ' się pogarszają');
    if (better.length) parts.push('stosunki z ' + and(better.map(name)) + ' się poprawiają');
    for (const e of list) if (e.type !== 'relation') parts.push(filingText(e));
    const text = parts.filter(Boolean);
    return text.length > 1 ? text.slice(0, -1).join(', ') + ', a ' + text[text.length - 1] : text[0] || '';
  }
  // Z — 1.79: the relations of a list of effects, one entry for each actor, with the half of a change of the Church that follows with the
  // Christian Democrats, so the sentence names the real change.
  function mergedRelations(list) {
    const out = [], at = {};
    const add = (actor, value) => {
      if (at[actor] === undefined) { at[actor] = out.length; out.push({type: 'relation', actor: actor, value: 0, merged: true}); }
      out[at[actor]].value += value;
    };
    for (const e of list) {
      if (e.type !== 'relation') continue;
      add(e.actor, e.value);
      if (e.actor === 'church') add('pschd', government.churchSpill(e.value));
    }
    return out.filter(e => e.value);
  }
  const filingNow = list => (list.length ? ' ' + L('Taking it up: ', 'Już po wniesieniu projektu ') + filingClause(list) + '.' : '');
  const filingDone = list => (list.length ? ' ' + capital(filingClause(list)) + '.' : '');
  // The effects of taking a law up now: the gains only at its first filing in the chapter, the costs every time.
  function filingEffects(S, law) {
    const record = initiativeRecord(S, law.id);
    // Z — 2.41 (A4, A10): after the death of Piłsudski his relation is the relation with the sanacja, and a faction that left the party does not react.
    return (law.filing || []).filter(e => !filingPlus(e) || !record.plus_used)
      .map(e => (e.type === 'relation' && e.actor === 'pilsudski' ? Object.assign({}, e, {actor: pilsActor(S)}) : e))
      .filter(e => (e.type !== 'relation' || !!e.actor) && (e.type !== 'faction' || factionInParty(S, e.faction)));
  }
  const pilsActor = S => (!government.pilsudskiDead(S) ? 'pilsudski' : typeof S.actors.relations.bbwr === 'number' ? 'bbwr' : null);
  const factionInParty = (S, id) => { const f = S.actors.pps && S.actors.pps.factions && S.actors.pps.factions[id]; return !!f && !f.spent; };
  function applyFiling(Q, law, t) {
    const S = Q.S, cause = 'initiative:' + law.id + ':t' + t;
    for (const e of filingEffects(S, law)) {
      if (e.type === 'relation') relation(Q, e.actor, e.value, cause);
      else if (e.type === 'faction') government.factionReaction(Q, e.faction, {dissent: e.dissent}, {id: cause + ':' + e.faction, kind: 'initiative', reverse: null});
      else if (e.type === 'business') economy.changeBusinessPressure(S, e.value, cause, t, 'initiative');
      else if (e.type === 'trust' && electorate.hasCells(S)) {
        const filter = electorate.filterOfList(e.labels);
        if (filter) electorate.changeCells(S, filter, {trust_pps: e.value});
        electorate.writeClassMirrors(Q);
      }
    }
    if ((law.filing || []).some(filingPlus)) initiativeRecord(S, law.id).plus_used = true;
  }

  // One law now: its offer ('both' or 'full' only), whether it is on the card and the reason it cannot be chosen.
  function initiativeStatus(Q, id) {
    const S = Q.S, law = INITIATIVE_BY_ID[id], record = initiativeRecord(S, id);
    if (!law) return {eligible: false, available: false, reason: L('Unknown law.', 'Nieznana ustawa.')};
    const level = law.level(S);
    const off = reason => ({eligible: false, available: false, reason: reason, offer: null});
    if (level === 'full' || record.level === 'full') return off(L('The law is already in force.', 'Ustawa już obowiązuje.'));
    if (law.portfolio && ppsHolds(S, law.portfolio)) return off(L('Our ministry carries it on its own card.', 'Prowadzi ją nasz resort na własnej karcie.'));
    const unavailable = law.available ? law.available(Q) : '';
    if (unavailable) return off(unavailable);
    const offer = level === 'limited' || record.level === 'limited' ? 'full' : 'both';
    // Z — 2.46: Piłsudski has closed the Sejm (the winter of 1931).
    const security = globalThis.PolishSecurity, closed = security && security.sejmClosed && security.sejmClosed(Q) ? security.sejmClosedWhy() : '';
    const blocked = closed || (law.blocked ? law.blocked(Q) : '');
    if (!rules.mainActionAvailable(Q)) return {eligible: true, available: false, offer: offer, reason: L('This month’s action has already been used.', 'Decyzja na ten miesiąc już zapadła.')};
    if (S.party_orgs.cash + 1e-9 < INITIATIVE_COST) return {eligible: true, available: false, offer: offer,
      reason: L('Needs ' + rules.units(INITIATIVE_COST) + '.', 'Wymaga ' + rules.units(INITIATIVE_COST, 'resources', 'gen') + '.')};
    return {eligible: true, available: !blocked, offer: offer, reason: blocked};
  }

  // How the Sejm would vote on one variant now (the preview equals the vote: the rules of 7.1 are deterministic).
  // Z — 1.78: deal — a compromise of the debate (the clubs it wins or loses, a better view of some clubs, the flags it drops).
  function initiativeCounts(Q, law, index, sponsor, deal) {
    const v = law.variants[index];
    const flags = (v.flags || []).filter(f => !(deal && deal.drop_flags && deal.drop_flags.indexOf(f) >= 0));
    const counts = sejmCounts(Q, {sponsor: sponsor || 'pps', programme: v.programme, flags: flags, pps_vote: 'yes', t: Q.time, initiative_bill: true,
      law_id: law.id, variant: v.key, costs_budget: deal && deal.costs_budget !== undefined ? !!deal.costs_budget : !!law.costs_budget,
      compromise_yes: (deal && deal.yes) || null, compromise_no: (deal && deal.no) || null, compromise_stance: (deal && deal.stance) || null});
    const ballot = institutions.resolveBallot('ordinary_resolution', counts);
    return {yes: counts.yes, no: counts.no, abstain: counts.abstain, present: counts.present, eligible: counts.eligible, club_votes: counts.club_votes,
      passed: ballot.result === 'passed',
      no_clubs: Object.keys(counts.club_votes).filter(k => counts.club_votes[k].vote === 'no'),
      yes_clubs: Object.keys(counts.club_votes).filter(k => counts.club_votes[k].vote === 'yes')};
  }
  // Z — 0.81 (the user's note of 20 X 2026, "lekka losowość"; P): the vote is not certain. The chance that a variant passes is
  // 50% plus half the margin of the forecast in points of the chamber, between 5% and 95% (270 against 99: 95%; 200 against 158:
  // about 71%; 140 against 288: 5%). One recorded roll per filing and variant decides; when it turns the forecast over, the
  // recorded counts match the result (turnedVote).
  const INITIATIVE_CHANCE_MIN = 0.05, INITIATIVE_CHANCE_MAX = 0.95;
  function passChance(counts) {
    return clip(0.5 + (counts.yes - counts.no) / 200, INITIATIVE_CHANCE_MIN, INITIATIVE_CHANCE_MAX);
  }
  // Z — 1.07: parliamentarism makes a bill of our initiative pass more easily (+10 points of chance; P).
  const PARLIAMENTARISM_CHANCE = 0.10;
  function initiativeChance(S, counts) {
    // Z — 1.33: the bonus grows with the stage of parliamentarism (10 points at the old +25%, so 16 and then 24).
    return clip(passChance(counts) + PARLIAMENTARISM_CHANCE * rules.profileBonus(S, 'parliamentarism') / 0.25, INITIATIVE_CHANCE_MIN, INITIATIVE_CHANCE_MAX);
  }
  // Z — 1.83 (the user's decision 3B of 12 XII 2026): a compromise chosen in the debate passes with a chance of at most 80%, because the
  // clubs it wins may still break away; a bill with a majority of its own, and a compromise agreed with our partners in a cabinet when the
  // bill is filed, keep the chance of the forecast (P).
  const COMPROMISE_CHANCE_MAX = 0.80;
  function rolledCounts(Q, law, index, key, sponsor, deal, compromise) {
    const counts = initiativeCounts(Q, law, index, sponsor, deal);
    const chance = compromise ? Math.min(COMPROMISE_CHANCE_MAX, initiativeChance(Q.S, counts)) : initiativeChance(Q.S, counts);
    const passes = rules.roll(Q.S, key) < chance;
    const out = Object.assign({}, counts, {chance: chance, passed: passes, absent: 0, turned: 0, forecast_passed: counts.passed});
    if (passes !== counts.passed) Object.assign(out, turnedVote(counts, passes, rules.roll(Q.S, key + ':margin')));
    return out;
  }
  // Z — 2.41 (A2): a vote that turns the forecast over is won by 3 to 20 votes (P). First the deputies who were to abstain join the side
  // that wins, as many as the margin needs; only when they do not suffice, deputies of the other side stay away. No count falls below zero.
  // When a bill passes, the Sejm keeps its quorum: the opponents above it come and abstain. Before, one side lost its majority and a vote by
  // absence alone, so a bill without opponents was rejected by −1 votes to 0.
  const TURN_MARGIN = Object.freeze({min: 3, max: 20});
  function turnedVote(counts, passes, draw) {
    const margin = TURN_MARGIN.min + Math.min(TURN_MARGIN.max - TURN_MARGIN.min, Math.floor(draw * (TURN_MARGIN.max - TURN_MARGIN.min + 1)));
    const win = passes ? 'yes' : 'no', lose = passes ? 'no' : 'yes';
    const out = {yes: counts.yes, no: counts.no, abstain: counts.abstain};
    const turned = clip(out[lose] + margin - out[win], 0, out.abstain);
    out[win] += turned;
    out.abstain -= turned;
    const away = clip(out[lose] + margin - out[win], 0, out[lose]);
    out[lose] -= away;
    const quorum = passes ? institutions.resolveBallot('ordinary_resolution', counts).quorum : 0;
    const absent = Math.min(away, Math.max(0, counts.present - quorum));
    out.abstain += away - absent;
    return Object.assign(out, {turned: turned, absent: absent, present: counts.present - absent});
  }
  // The words of a chance on the card. Z — 1.06 (the user's request of 7 XI 2026): the chance is no longer shown in per cent, only in
  // words, as on the page of the constitutional debate (1.04) and in the coup (1.03).
  // Z — 1.86 (decision 5A of 13 XII 2026): a forecast begins „Gdyby Sejm głosował dziś”, so that it is not read as the result of a vote.
  const IF_TODAY = ['If the Sejm voted today, ', 'Gdyby Sejm głosował dziś, '];
  const chanceWords = chance => (chance >= 0.9 ? L('would almost surely pass', 'niemal na pewno by przeszła') :
    chance >= 0.6 ? L('would probably pass', 'raczej by przeszła') : chance > 0.4 ? L('would have an uncertain fate', 'miałaby niepewny los') :
      chance > 0.1 ? L('would probably fail', 'raczej by upadła') : L('would almost surely fail', 'prawie na pewno by upadła'));

  // The urgent card of the vote: from the month after the filing. Z — 1.92 (the user's note 8, decision 8A of 13 XII 2026): the debate
  // follows the filing at once on the bill card, and the Sejm votes in the same month; the urgent card stays for a bill left undebated (a
  // save made between the two pages) and for a bill filed before 1.92.
  function initiativeVoteActive(Q) {
    const S = Q.S, pending = S && S.chapter && S.chapter.initiatives && S.chapter.initiatives.pending;
    return !!pending && S.chapter.status !== 'ended' && Q.time >= pending.filed_at && !government.formationPending(Q);
  }
  // The effects of an enacted law of the initiative (lawEnactedHooks). The sentence for the result page is kept outside the
  // state, so the state stays the same in both languages.
  let lastInitiativeText = '';
  function initiativeEnacted(Q, bill, m) {
    const law = INITIATIVE_BY_ID[bill.initiative && bill.initiative.id];
    if (!law) return;
    const pol = politicsModule();
    // Z — 1.78: the Ukrainian university stirs the right less than an autonomy (P).
    const right = law.id === 'autonomy' && bill.variant === 'university' ? UNIVERSITY_RIGHT : law.id === 'land_reform' ? LAND_RIGHT[bill.variant] : RIGHT_LAWS[law.id];
    if (right && pol) pol.rightMobilise(Q, right, 'initiative:' + law.id);
    lastInitiativeText = law.enact(Q, bill.variant, bill, m, !!bill.initiative.raise) || '';
    // Z — 1.78: the effects of a compromise of the debate when its law takes effect.
    const deal = bill.initiative.deal ? dealOf(law.id, bill.initiative.deal, Q.S) : null;
    if (deal && deal.enact) {
      const list = billAdjust(Q.S, deal.enact, null, 'enact');
      billApply(Q, list, 'bill:' + law.id + ':enact:' + bill.id);
      lastInitiativeText += effectsSentence(Q.S, list, ' ');
    }
    // Z — 1.31: a law of our initiative without a project of its own raises the credibility of PPS too.
    if (!Object.keys(Q.S.projects).some(id => Q.S.projects[id].law_id === bill.id)) {
      government.changeCredibility(Q, 'reform:law:' + law.id, REFORM_CREDIBILITY, 'reform');
      scheduleReformGain(Q, 'law:' + law.id, 'law', variantLevel(law, bill.variant) === 'limited', law.name);
    }
  }

  // ---- Z — 1.45 (decision U1A of 28 XI 2026 and U2A, U3B, U4 of the sketch): each bill its own card of the Parliament deck -------
  // A bill comes at its moment — a date or a situation of the chapter — and its card lies three months; it comes once in a chapter and
  // at most twice in the game, and a bill rejected or withdrawn does not come back in the chapter (with parliamentarism and reformism
  // it may come back once, three months later). Outside the cabinet PPS files it as a bill of its club, as before; in a cabinet without
  // the ministry the bill concerns PPS proposes it to its partners, and the cabinet files it when all of them agree (U4); while PPS holds
  // that ministry the bill goes through the ministry card and its card waits. The termination of pregnancy does not come in chapter I
  // (U3B). Filing, the vote of the next month and its outcomes are those of 0.81. The moments are game values unless a source is named.
  const BILL_CARDS = Object.freeze({unemployment: 'polish_bill_unemployment', labor_inspection: 'polish_bill_labor_inspection',
    progressive_tax: 'polish_bill_progressive_tax', public_works: 'polish_bill_public_works', workers_housing: 'polish_bill_workers_housing',
    tenants: 'polish_bill_tenants', old_age: 'polish_bill_old_age', army_oversight: 'polish_bill_army_oversight', secular_school: 'polish_bill_secular_school',
    autonomy: 'polish_bill_autonomy', land_reform: 'polish_bill_land_reform', abortion: 'polish_bill_abortion'});
  const BILL_WINDOW = 3;
  // Z — 1.50 (Q4B): the bills whose moment is only a date; in a later chapter they come one at a time, the first about three months after
  // the chapter starts, then every four months (P).
  const BILL_DATED = Object.freeze(['old_age', 'tenants', 'workers_housing', 'secular_school', 'land_reform', 'autonomy']);
  const BILL_DATED_FIRST = 3;
  // Z — 1.58 (decision 4A of 4 XII 2026): in a later chapter the bills of a date come about every six months, so that they spread over
  // the whole chapter; the oversight of the army and the termination of pregnancy join them; the bills of the economic situation wait for
  // 1929, the year of the crisis (P).
  const BILL_DATED_LATER = Object.freeze(['army_oversight', 'abortion']);
  const BILL_DATED_GAP_LATER = 6;
  const BILL_ECONOMIC = Object.freeze(['unemployment', 'labor_inspection', 'progressive_tax', 'public_works']);
  const BILL_ECONOMIC_FROM = T(1929, 1);
  const BILL_SHOWINGS = 2;
  // Z — 1.97 (the skeleton of chapter III): a bill not passed may come once in every chapter, so from chapter III once more than twice (P).
  const billShowings = S => Math.max(BILL_SHOWINGS, rules.chapterNumber(S));
  const BILL_MOMENTS = Object.freeze({
    // The May Day resolution of PPS of 1924 demanded the protection of the unemployed (HISTORICAL_SOURCES.md); the threshold is ours.
    unemployment: (S, now) => (S.economy.unemployment || 0) > 5,
    // The same resolution demanded the insurance for old age.
    old_age: (S, now) => now >= T(1924, 5),
    progressive_tax: (S, now) => now >= T(1923, 1) && (economy.currencyCrisis(S.economy) || economy.fiscalCrisis(S.economy)),
    labor_inspection: (S, now) => S.economy.business_state === 'warning' || S.economy.business_state === 'active',
    public_works: (S, now) => (S.economy.unemployment || 0) >= HIGH_UNEMPLOYMENT_WORKS,
    workers_housing: (S, now) => now >= T(1925, 10),
    // The motion of the PPS deputies on the tenants, printed in Naprzód on 9 X 1925 (HISTORICAL_SOURCES.md).
    tenants: (S, now) => now >= T(1925, 10),
    army_oversight: (S, now) => true,
    // The concordat, signed on 10 II 1925 and ratified at the end of March 1925 (HISTORICAL_SOURCES.md).
    secular_school: (S, now) => now >= T(1925, 3),
    // The act of 26 IX 1922 was to start within two years (art. 26; HISTORICAL_SOURCES.md).
    autonomy: (S, now) => now >= T(1924, 9),
    // The Sejm worked on the land reform passed on 28 XII 1925 (HISTORICAL_SOURCES.md).
    land_reform: (S, now) => now >= T(1925, 10),
    // Z — 1.58: not in chapter I (U3B); Boy-Żeleński's „Piekło kobiet” (1930) during the work on the penal code of 11 VII 1932
    // (HISTORICAL_SOURCES.md).
    abortion: (S, now) => rules.chapterNumber(S) > 1 && now >= T(1930, 1),
  });
  const PORTFOLIO_WORDS = Object.freeze({labor: ['the ministry of labour', 'resort pracy'], finance: ['the treasury', 'resort skarbu'],
    reichswehr: ['the ministry of military affairs', 'resort spraw wojskowych'], education: ['the ministry of education', 'resort oświaty'],
    interior: ['the ministry of the interior', 'resort spraw wewnętrznych'], agriculture: ['the ministry of agriculture', 'resort rolnictwa']});
  const BILL_CONSENT = 60;

  function lawCardRecord(S, id) {
    const record = initiativeRecord(S, id);
    for (const [key, value] of [['window_from', null], ['window_until', null], ['chapter_shown', false], ['shown_count', 0], ['return_at', null], ['returned', false]]) {
      if (record[key] === undefined) record[key] = value;
    }
    return record;
  }
  const ppsInCabinet = S => cabinetSits(S) && S.cabinet.partner_ids.indexOf('pps') >= 0;
  // How PPS can bring the bill now: as a bill of its club, by proposing it to its partners in the cabinet, or through its ministry.
  function billMode(Q, id) {
    const S = Q.S, law = INITIATIVE_BY_ID[id];
    if (!ppsInCabinet(S)) return 'club';
    return law.portfolio && ppsHolds(S, law.portfolio) ? 'ministry' : 'partners';
  }
  const billBase = Q => !!Q.S && Q.S.chapter.status !== 'ended' && !!Q.sejm_first_election_completed && !government.formationPending(Q);
  function billOpenable(Q, id, now) {
    const S = Q.S, law = INITIATIVE_BY_ID[id], record = lawCardRecord(S, id);
    if (!billBase(Q) || billMode(Q, id) === 'ministry' || law.level(S) === 'full' || record.level === 'full') return false;
    return !(law.available && law.available(Q));
  }
  // At each settlement of month t: the windows that end and the cards that come in month t + 1.
  function billWindows(Q, t) {
    const S = Q.S, now = t + 1;
    for (const id of Object.keys(BILL_CARDS)) {
      const record = lawCardRecord(S, id), moment = BILL_MOMENTS[id];
      if (record.window_until !== null && now >= record.window_until) {
        record.window_from = null;
        record.window_until = null;
      }
      if (record.window_from !== null) continue;
      const open = () => {
        record.window_from = now;
        record.window_until = now + BILL_WINDOW;
        record.history.push({t: now, kind: 'card'});
      };
      if (record.return_at !== null && now >= record.return_at) {
        if (billOpenable(Q, id, now)) {
          record.return_at = null;
          record.returned = true;
          open();
        }
        continue;
      }
      if (record.chapter_shown || record.shown_count >= billShowings(S) || !moment || !moment(S, now) || !billOpenable(Q, id, now)) continue;
      // Z — 1.50 (decision Q4B of 29 XI 2026): in a later chapter the bills of a date come one at a time, about every four months
      // (every six from 1.58).
      const later = rules.chapterNumber(S) > 1;
      if (later && BILL_ECONOMIC.indexOf(id) >= 0 && now < BILL_ECONOMIC_FROM) continue;
      const dated = later && (BILL_DATED.indexOf(id) >= 0 || BILL_DATED_LATER.indexOf(id) >= 0);
      if (dated) {
        const state = initiativeState(S);
        if (state.dated_next_at === undefined || state.dated_next_at === null) state.dated_next_at = now + BILL_DATED_FIRST;
        if (now < state.dated_next_at) continue;
        state.dated_next_at = now + BILL_DATED_GAP_LATER;
      }
      record.chapter_shown = true;
      record.shown_count += 1;
      open();
    }
  }
  const billWindowOpen = (Q, record) => record.window_from !== null && Q.time >= record.window_from && Q.time < record.window_until;
  function billCardAvailable(Q, id) {
    const S = Q.S;
    if (!billBase(Q) || !BILL_CARDS[id] || initiativeState(S).pending) return false;
    return billWindowOpen(Q, lawCardRecord(S, id)) && billMode(Q, id) !== 'ministry' && initiativeStatus(Q, id).eligible;
  }
  // The last month a card lies (the badge of the hand).
  function billDeadline(Q, id) {
    if (!Q.S || !Q.S.chapter || !BILL_CARDS[id]) return null;
    const record = lawCardRecord(Q.S, id);
    return billWindowOpen(Q, record) ? record.window_until - 1 : null;
  }
  // The partners of PPS in the cabinet who would not agree to the variant (a red line, or a view of the bill below 60).
  // Z — 1.78: deal — a compromise proposed to the partners; the clubs it names agree, and it wins some of them over.
  function billRefusals(Q, law, index, deal) {
    const S = Q.S, v = law.variants[index];
    const flags = (v.flags || []).filter(f => !(deal && deal.drop_flags && deal.drop_flags.indexOf(f) >= 0));
    const bill = {sponsor: 'cabinet', programme: v.programme, flags: flags, t: Q.time, initiative_bill: true, law_id: law.id, variant: v.key,
      costs_budget: deal && deal.costs_budget !== undefined ? !!deal.costs_budget : !!law.costs_budget};
    const offer = billOffer(S, bill);
    const partners = [S.cabinet.party].concat(S.cabinet.partner_ids || []).filter((p, i, all) => p && p !== 'pps' && all.indexOf(p) === i && !!government.ACTOR_PROFILES[p]);
    const agrees = p => !!deal && (deal.yes || []).indexOf(p) >= 0;
    const bonus = p => (deal && deal.stance && deal.stance[p]) || 0;
    return partners.filter(p => government.redLineViolations(p, offer).length ||
      (!agrees(p) && !(government.programmeStance(S, p, offer) + bonus(p) >= BILL_CONSENT)));
  }
  // Z — 1.59 (the user's answer of 4 XII 2026 to the open point of the pair of radicalism and nationalism): with our ministry of
  // agriculture the pair opens the German estates on the card „Reforma rolna” (A); without it, the third variant of the bill on land
  // reform (B) — in our club's bill or proposed to the partners, while no land reform runs yet.
  const BILL_PAIR_VARIANTS = Object.freeze({land_reform: Object.freeze({which: 'german_estates', index: 2, pair: Object.freeze(['radicalism', 'nationalism'])})});
  const billPairSpec = (id, which) => BILL_PAIR_VARIANTS[id] && BILL_PAIR_VARIANTS[id].which === which ? BILL_PAIR_VARIANTS[id] : null;
  function billPairShown(Q, id) {
    const spec = BILL_PAIR_VARIANTS[id];
    return !!(spec && Q.S && rules.pairActive(Q.S, spec.pair[0], spec.pair[1]) && initiativeStatus(Q, id).offer === 'both');
  }
  // which: 'file' (our club's bill, or the bill proposed to the partners) or the variant of a pair (BILL_PAIR_VARIANTS). Z — 1.78: the
  // limited versions are gone; a compromise is offered in the debate of the next month.
  function billFileStatus(Q, id, which) {
    const S = Q.S, law = INITIATIVE_BY_ID[id];
    if (!billCardAvailable(Q, id)) return no(L('The card does not lie now.', 'Karty teraz nie ma.'));
    const status = initiativeStatus(Q, id), mode = billMode(Q, id), pair = billPairSpec(id, which);
    const deal = which === 'c0' || which === 'c1' ? partnerDeal(Q, id, which) : null;
    if (which !== 'file' && !pair && !deal) return no('');
    if (!status.available) return no(status.reason || '');
    if (pair && !billPairShown(Q, id)) return no(L('Only with the characteristics Radicalism and Nationalism.', 'Tylko przy charakterystykach „Radykalizm” i „Nacjonalizm”.'));
    if (mode === 'club') return OK;
    const refusing = billRefusals(Q, law, deal ? variantIndex(law, deal.variant) : pair ? pair.index : 0, deal);
    if (refusing.length) {
      return no(L('Our partners will not agree: ' + clubsText(refusing) + (refusing.length > 1 ? ' refuse.' : ' refuses.'),
        'Partnerzy się nie zgodzą: ' + (refusing.length > 1 ? 'odmawiają ' : 'odmawia ') + clubsText(refusing) + '.'));
    }
    return OK;
  }
  // Z — 1.78: in a cabinet PPS may propose to its partners one of the compromises of the card instead of its bill (not a compromise with
  // the government itself).
  function partnerDeal(Q, id, key) {
    const deal = dealOf(id, key, Q.S), law = INITIATIVE_BY_ID[id];
    if (!deal || !dealShown(Q.S, id, deal) || deal.needs_government || billMode(Q, id) !== 'partners' || initiativeStatus(Q, id).offer !== 'both' || variantIndex(law, deal.variant) < 0) return null;
    return deal;
  }
  function billForecast(Q, law, index, sponsor, deal) {
    const counts = initiativeCounts(Q, law, index, sponsor, deal), chance = initiativeChance(Q.S, counts);
    // Z — 2.41 (R3 2.3): the Senate is not named when the bill has no chance in the Sejm itself.
    return L(IF_TODAY[0] + 'the law ', IF_TODAY[1] + 'ustawa ') + chanceWords(chance) + '.' + (chance > 0.1 ? senateWarning(Q, law, index, counts) : '');
  }
  // Z — 2.03 (decision 8A): the card says beforehand that the Senate would return the law (senateReturn).
  function senateWarning(Q, law, index, counts) {
    const senate = senateReturn(Q, law, index, counts);
    if (!senate) return '';
    const amend = senate.kind === 'amend', club = senateClub(senate.largest);
    return ' ' + L('But the Senate, where ' + club + ' has the most seats, will ' + (amend ? 'return it with amendments. To reject them' : 'reject it. To pass it again') +
      ' the Sejm needs 55 per cent of the votes, and there are not so many today, so the law will ' + (amend ? 'take effect in the shape given by the Senate.' : 'fall.'),
    'Senat, w którym najwięcej mandatów ma ' + club + ', ' + (amend ? 'zwróci ją jednak z poprawkami. Do ich odrzucenia' : 'jednak ją odrzuci. Do ponownego uchwalenia') +
      ' Sejm potrzebuje 55 procent głosów, a tylu dziś nie ma, więc ustawa ' + (amend ? 'wejdzie w życie w kształcie nadanym przez Senat.' : 'upadnie.'));
  }
  // Z — 1.78: the card of a matter — two sentences on top; filing the bill, the roads outside the Sejm and not taking the matter up.
  function billCardView(Q, id) {
    const S = Q.S, law = INITIATIVE_BY_ID[id], path = pathOf(id, S), mode = billMode(Q, id), status = initiativeStatus(Q, id);
    const partners = mode === 'partners', raise = status.offer === 'full';
    const filing = filingEffects(S, law);
    const cost = rules.monthCost(INITIATIVE_COST);
    const crisis = law.costs_budget && S.economy.budget < 0 && !partners ? L(' The budget is below zero, so the clubs outside the cabinet will vote against it.',
      ' Budżet jest poniżej zera, więc kluby spoza rządu zagłosują przeciw.') : '';
    const effects = filingNow(filing) + (TRUCE_BILLS.indexOf(id) >= 0 ? government.truceWarning(S) : '');
    // Z — 2.09 (the user's decision of 27 XII 2026): a bill against capital breaks the pact with the Lewiatan, and the card says so.
    const security = securityModule();
    const pactLine = variant => (security && security.pactWarning && (id === 'progressive_tax' || (id === 'land_reform' && variant === 'expropriation')) ?
      security.pactWarning(S) : '') + (id === 'progressive_tax' ? dealWarning(S, Q.time, true) : '');
    // Z — 1.79 (D): after the deal of the church land the card of the land reform says what it changes.
    Q.pl_bill_intro = billIntro(Q, id) + (id === 'land_reform' && churchLand(S) ? L(' The church land above the norms of the concordat goes to parcellation too, and PSL Piast no longer rejects our bill on principle.',
      ' Do parcelacji pójdzie też ziemia kościelna ponad normy konkordatu, a PSL „Piast” nie odrzuca już z zasady naszego projektu.') : '');
    // Z — 2.45: under the marka the taxes bring nothing each year, so the tax on the rich says from when they do.
    const what = raise ? L(law.raise[0], law.raise[1]) : id === 'progressive_tax' && !economy.yearTaxes(S.economy) ?
      T2(path.file).replace('1 more every January', '1 more every January once the currency is reformed').replace('a potem 1 w każdym styczniu', 'a po reformie waluty jeszcze 1 w każdym styczniu') : T2(path.file);
    if (partners) {
      const ministry = law.portfolio && PORTFOLIO_WORDS[law.portfolio] ? L(PORTFOLIO_WORDS[law.portfolio][0], PORTFOLIO_WORDS[law.portfolio][1]) : '';
      Q.pl_bill_file_title = path.bill ? L('We propose to our partners a law: ' + path.bill[0], 'Proponujemy partnerom ustawę: ' + path.bill[1]) :
        L('We propose the bill to our partners', 'Proponujemy ustawę partnerom');
      Q.pl_bill_file_line = cost + what + ' ' + (ministry ? L('PPS sits in the cabinet, but ' + ministry + ' is not ours: when all our partners agree, the cabinet files the bill.',
        'PPS jest w rządzie, ale ' + ministry + ' nie jest nasz: gdy wszyscy partnerzy się zgodzą, wniesie ją rząd.') :
        L('When all our partners agree, the cabinet files the bill.', 'Gdy wszyscy partnerzy się zgodzą, wniesie ją rząd.')) + ' ' + billForecast(Q, law, 0, 'cabinet') + effects + pactLine(law.variants[0].key);
    } else {
      // Z — 1.79 (B): the Christian Democrats and our social bills.
      const church = CHURCH_SOCIAL_BILLS.indexOf(id) >= 0 && government.churchFriendly(S) ? L('Thanks to our good relations with the Church, the Christian Democrats view this bill more kindly.',
        'Dzięki dobrym stosunkom z Kościołem chadecja ocenia ten projekt życzliwiej.') : '';
      const pairs = [billPairsLine(S), church].filter(Boolean).join(' ');
      // Z — 2.41 (R3 2.4): the title names the law.
      Q.pl_bill_file_title = path.file_title ? T2(path.file_title) : path.bill ? L('We file a law: ' + path.bill[0], 'Wnosimy ustawę: ' + path.bill[1]) :
        L('We file the bill in the Sejm', 'Wnosimy projekt do Sejmu');
      Q.pl_bill_file_line = cost + what + ' ' + billForecast(Q, law, 0, 'pps') + crisis + (pairs ? ' ' + pairs : '') + effects + pactLine(law.variants[0].key);
    }
    Q.pl_bill_file_why = billFileStatus(Q, id, 'file').reason || '';
    for (const key of ['c0', 'c1']) {
      const deal = partnerDeal(Q, id, key);
      Q['pl_bill_' + key + '_show'] = deal ? 1 : 0;
      Q['pl_bill_' + key + '_title'] = deal ? L('We propose to our partners: ' + deal.short[0], 'Proponujemy partnerom: ' + deal.short[1]) : '';
      const dealEffects = deal ? billEffectsText(S, summed(filingAsEffects(filing).concat(billAdjust(S, deal.effects, null, 'compromise')))) : '';
      Q['pl_bill_' + key + '_line'] = deal ? cost + T2(deal.lead) + ' ' + billForecast(Q, law, variantIndex(law, deal.variant), 'cabinet', deal) +
        (dealEffects ? L(' Taking it up: ', ' Już po wniesieniu projektu ') + dealEffects.charAt(0).toLowerCase() + dealEffects.slice(1) : '') +
        (TRUCE_BILLS.indexOf(id) >= 0 ? government.truceWarning(S) : '') + pactLine(deal.variant) : '';
      Q['pl_bill_' + key + '_why'] = deal ? billFileStatus(Q, id, key).reason || '' : '';
    }
    // The old slots of the limited version stay empty (Z — 1.78).
    Q.pl_bill_limited_show = 0;
    Q.pl_bill_limited_title = '';
    Q.pl_bill_limited_line = '';
    Q.pl_bill_limited_why = '';
    // Z — 1.59: the variant of a pair (the German estates on the bill on land reform).
    const spec = BILL_PAIR_VARIANTS[id];
    Q.pl_bill_pair_show = billPairShown(Q, id) ? 1 : 0;
    Q.pl_bill_pair_title = '';
    Q.pl_bill_pair_line = '';
    Q.pl_bill_pair_why = '';
    if (Q.pl_bill_pair_show) {
      Q.pl_bill_pair_title = partners ? L('We propose to our partners: the German estates first', 'Proponujemy partnerom: najpierw majątki niemieckie') :
        L('We file the bill: the German estates first', 'Wnosimy projekt: najpierw majątki niemieckie');
      Q.pl_bill_pair_line = cost + L('The parcellation with compensation starts with the estates of German owners in Wielkopolska and Pomorze and costs 2 budget units. ' +
        'When the law takes effect, the displeasure of the industrialists and the landowners grows (+5), relations with PSL Piast and the National Democrats improve (+4), and with the clubs of the minorities worsen (−4). ',
        'Parcelacja z odszkodowaniem zaczyna się od majątków niemieckich właścicieli w Wielkopolsce i na Pomorzu i kosztuje 2 jednostki budżetu. ' +
        'Gdy ustawa wejdzie w życie, niezadowolenie przemysłowców i ziemian wzrośnie (+5), stosunki z PSL „Piast” i endecją się poprawią (+4), a z klubami mniejszości pogorszą (−4). ') +
        billForecast(Q, law, spec.index, partners ? 'cabinet' : 'pps') + effects + L(' Radicalism and nationalism let us do this.', ' Pozwalają nam na to radykalizm i nacjonalizm.');
      Q.pl_bill_pair_why = billFileStatus(Q, id, spec.which).reason || '';
    }
    // Z — 1.78: the roads outside the Sejm and not taking the matter up.
    for (const key of ['o0', 'o1', 'o2']) {
      const opt = outsideOf(id, key, S), shown = !!opt && opt.when === 'both' && !againstOwnCabinet(S, opt) && !outsideOver(Q, opt);
      Q['pl_bill_' + key + '_show'] = shown ? 1 : 0;
      Q['pl_bill_' + key + '_title'] = shown ? roadTitle(Q, id, opt) : '';
      Q['pl_bill_' + key + '_line'] = shown ? outsideLine(Q, id, opt, 'card') : '';
      Q['pl_bill_' + key + '_why'] = shown ? billOutsideStatus(Q, id, key, 'card').reason || '' : '';
    }
    Q.pl_bill_skip_title = path.skip.title ? T2(path.skip.title) : L('We do not take this matter up', 'Nie podejmujemy tej sprawy');
    // Z — 2.41 (R3 3.1): the card says that the matter does not come back in this chapter.
    Q.pl_bill_skip_line = costLine(0) + T2(path.skip.lead) + ' ' + skipSentence(S, id) +
      L(' We will not come back to this matter in this chapter.', ' W tym rozdziale do sprawy już nie wrócimy.');
  }
  // Taking the bill up: this month's action and 1 unit; the debate of the next month.
  function billFile(Q, id, which) {
    const S = Q.S, law = INITIATIVE_BY_ID[id], status = billFileStatus(Q, id, which);
    if (!status.available) throw new Error('billFile: ' + id + ': ' + status.reason);
    const mode = billMode(Q, id), offer = initiativeStatus(Q, id).offer;
    rules.commitMainAction(Q, 'parliament.bill.' + id, {law: id, mode: mode});
    S.party_orgs.cash = Math.max(0, S.party_orgs.cash - INITIATIVE_COST);
    rules.seedProfile(Q, 'parliamentarism', 1, 'initiative:' + id);
    if (id === 'autonomy') rules.seedProfile(Q, 'federalism', 2, 'initiative:autonomy');
    const effects = filingEffects(S, law);
    applyFiling(Q, law, Q.time);
    const truce = TRUCE_BILLS.indexOf(id) >= 0 ? government.breakChurchTruce(Q, 'bill:' + id) : '';
    const record = lawCardRecord(S, id);
    record.filings += 1;
    record.window_from = null;
    record.window_until = null;
    const partners = mode === 'partners', pair = billPairSpec(id, which), deal = which === 'c0' || which === 'c1' ? partnerDeal(Q, id, which) : null;
    const index = deal ? variantIndex(law, deal.variant) : pair ? pair.index : 0;
    record.history.push({t: Q.time, kind: 'filed', offer: offer, mode: mode, index: index, deal: deal ? deal.key : null});
    initiativeState(S).pending = {id: id, filed_at: Q.time, offer: offer, sponsor: partners ? 'cabinet' : 'pps', index: index,
      raise: offer === 'full' && index === 0 && !deal, deal: deal ? deal.key : null};
    // Z — 2.41 (R3 2.2): the filing and the compromise in one sentence, with one sum for each relation.
    let dealText = filingDone(effects);
    if (deal) {
      const list = billAdjust(S, deal.effects, null, 'compromise');
      billApply(Q, list, 'bill:' + id + ':' + deal.key + ':t' + Q.time);
      dealText = effectsSentence(S, summed(filingAsEffects(effects).concat(list)), ' ');
    }
    const name = lawName(law) + (pair ? L(' (' + law.variants[index].name[0] + ')', ' (' + law.variants[index].name[1] + ')') :
      deal ? L(' (' + deal.short[0] + ')', ' (' + deal.short[1] + ')') : '');
    // Z — 1.92 (decision 8A): the Sejm debates the bill at once, on the next page of the card, which repeats this sentence above the debate.
    return Q.pl_iv_filed_text = (partners ? L('Our partners agree, and the cabinet files the bill “' + name + '”. The Sejm opens the debate.',
      'Partnerzy się zgadzają i rząd wnosi projekt ustawy „' + name + '”. Sejm rozpoczyna debatę.') :
      L('PPS files its bill “' + name + '”. The Sejm opens the debate.', 'PPS wnosi projekt ustawy „' + name + '”. Sejm rozpoczyna debatę.')) +
      dealText + truce;
  }
  // After a vote: a law passed in full is done for the game, a limited one, a rejected or a withdrawn one for the chapter; with
  // parliamentarism and reformism a rejected or withdrawn bill may come back once, three months later.
  function billAfterVote(Q, record, passed) {
    if (passed || record.returned || !rules.pairActive(Q.S, 'parliamentarism', 'reformism')) {
      return L('This bill does not come back in this chapter.', 'W tym rozdziale ta ustawa już nie wróci.');
    }
    record.return_at = Q.time + PAIR_RETURN_MONTHS;
    return L('Thanks to parliamentarism and reformism its card comes back once, in three months.', 'Dzięki parlamentaryzmowi i reformizmowi jej karta wróci raz, za trzy miesiące.');
  }

  // ---- Z — 1.78 (the user's notes of 12 XII 2026 and decisions 1A–4A of the third mockups): the matter, the Sejm and the street -----
  // Each bill card is a matter. PPS files the bill, goes outside the Sejm at once, or does not take the matter up, which brings stated
  // gains. The next month the Sejm debates the bill: with a majority it votes; without one PPS votes it unchanged, offers one of the
  // compromises of the card (1 resource each) or withdraws it. After the vote, passed or not, the page „Poza Sejmem” offers the roads
  // outside the Sejm of the card and „Nie robimy nic więcej”. The limited versions of the bills are gone: a compromise is a named deal
  // with its own price. Every choice is written in the record of the bill for the later events. The values are game values (P).
  const BILL_CLASS_GEN = Object.freeze({workers: 'robotników', unemployed: 'bezrobotnych', new_middle: 'inteligencji', old_middle: 'drobnomieszczaństwa',
    rural: 'chłopów', other_minorities: 'wyborców innych mniejszości', jewish: 'wyborców żydowskich'});
  const BILL_CLASS_EN = Object.freeze({workers: 'the workers', unemployed: 'the unemployed', new_middle: 'the intelligentsia', old_middle: 'the petty bourgeoisie',
    rural: 'the peasants', other_minorities: 'the voters of the other minorities', jewish: 'Jewish voters'});
  // Z — 1.89 (decision 8A of 13 XII 2026): a compromise of the debate costs no resources either.
  const COMPROMISE_COST = 0;
  const BILL_MILITIA = Object.freeze({militancy: 0.25, recruits: 100, max: 800, levels: Object.freeze([0.10, 0.25, 0.40, 0.55, 0.70])});
  // The party of the premier, or of the camp of Piłsudski, or the largest club of a cabinet of experts: whose relation is „the relation
  // with the government”.
  function governmentActor(S) {
    if (!cabinetSits(S)) return null;
    const c = S.cabinet, rel = S.actors.relations;
    if (c.sanacja) return typeof rel.bbwr === 'number' ? 'bbwr' : 'pilsudski';
    if (c.party && c.party !== 'pps' && typeof rel[c.party] === 'number') return c.party;
    const seats = id => ((S.parliament.clubs.filter(k => k.id === id)[0] || {}).seats || 0);
    const parts = (c.partner_ids || []).concat(c.supporter_ids || []).filter((p, i, all) => p !== 'pps' && all.indexOf(p) === i && typeof rel[p] === 'number');
    return parts.sort((a, b) => seats(b) - seats(a) || (a < b ? -1 : 1))[0] || null;
  }
  // Z — 1.78 (decision 2A): with good relations with the government (65 or more) its clubs judge our bills by their own view.
  const GOVERNMENT_FREE_HAND = 65;
  function governmentFreeHand(S) {
    const actor = governmentActor(S);
    return !!actor && (S.actors.relations[actor] || 0) >= GOVERNMENT_FREE_HAND;
  }
  // The Milicja shields a rally from the police when it is trained (level 2 or more) and not banned, or with militarism.
  const militiaShield = S => (!!S.militia && !S.militia.banned && (S.militia.militancy || 0) >= BILL_MILITIA.militancy - 1e-9) || rules.profileActive(S, 'militarism');

  // The roads of each matter. card: the two sentences on top; file: what the bill does; file_title: the title of filing when it is not
  // „Wnosimy projekt do Sejmu”; skip: the gains of not taking the matter up; compromises (c0, c1): offered in the Sejm when the bill has
  // no majority — variant, the clubs that then vote for it (yes; 'government' the clubs of the cabinet, 'pils_friends' the friends of
  // Piłsudski), the clubs that vote against (no), a better view of some clubs (stance), costs_budget, effects at once and at enactment
  // (enact); outside (o0–o2): the roads outside the Sejm — when ('both' on the card and after the vote, 'after' only after it), cost,
  // tags (street, institution, city, town, federal), effects, a roll or a test of the government (gov_needs); plain and withdraw: the
  // army card's own titles and effects; note: a sentence of the debate.
  const BE = Object.freeze({
    rel: (a, v) => ({t: 'rel', a: a, v: v}), gov: v => ({t: 'gov', v: v}), fac: (f, v) => ({t: 'fac', f: f, v: v}), biz: (v, w) => ({t: 'biz', v: v, w: w || null}),
    trust: (l, v) => ({t: 'trust', l: l, v: v}), right: v => ({t: 'right', v: v}), viol: v => ({t: 'viol', v: v}), cred: v => ({t: 'cred', v: v}),
    fights: v => ({t: 'viol', v: v, w: 'fights'}),
    unions: (o, b) => Object.assign({t: 'unions', b: b || null}, o), seed: (p, v) => ({t: 'seed', p: p, v: v}), militia: () => ({t: 'militia'}),
    wages: () => ({t: 'wages'}),
    // Z — 1.80 (the follow-ups): the budget pool, dearer prices for some months, the communists among the workers and the unrest in the army.
    budget: v => ({t: 'budget', v: v}), price: (v, m) => ({t: 'price', v: v, m: m}), kpp: v => ({t: 'kpp', v: v}), pressure: v => ({t: 'pressure', v: v})});
  // Z — 2.43 (point 6 of stage 3, approved on 1 I 2027): not taking a matter up has a loss next to its gain — the people it concerns trust PPS less
  // (−2), and at the oversight of the army our credibility falls (−2).
  const BILL_PATHS = Object.freeze({
    // Z — 1.92 (the user's note 7, decision 7B of 13 XII 2026): the line of „Wnosimy projekt do Sejmu” says in whole sentences what the law
    // changes, what it costs and what follows, on all twelve cards.
    unemployment: {
      card: ['Unemployment is rising, and people out of work have no lasting right to a benefit. We can demand a benefit for everyone who has lost work: in a factory, in a small workshop and on a farm.',
        'Bezrobocie rośnie, a ludzie bez pracy nie mają stałego prawa do zasiłku. Możemy zażądać zasiłku dla każdego, kto stracił pracę: w fabryce, w małym warsztacie i na folwarku.'],
      file: ['Everyone out of work will get a benefit from the state budget, which costs 3 budget units. The unemployed will radicalise less and trust PPS more.',
        'Każdy bezrobotny dostanie zasiłek z budżetu państwa, co kosztuje 3 jednostki budżetu. Bezrobotni będą się mniej radykalizować i bardziej ufać PPS.'],
      bill: ['a benefit for everyone out of work', 'zasiłek dla każdego bezrobotnego'],
      skip: {title: ['We do not call for the benefits', 'Nie upominamy się o zasiłki'], lead: ['The government need not look for money for the benefits.', 'Rząd nie musi szukać pieniędzy na zasiłki.'], effects: [BE.gov(3), BE.trust(['unemployed'], -2)]},
      compromises: [
        {key: 'c0', variant: 'limited', yes: ['psl_piast'], short: ['a benefit without the farm labourers and the small workshops', 'zasiłek bez robotników rolnych i małych warsztatów'],
          title: ['We make a compromise with PSL Piast: a benefit without the farm labourers and the small workshops', 'Zawieramy kompromis z PSL „Piast”: zasiłek bez robotników rolnych i małych warsztatów'],
          lead: ['Piast, the party of the farmers who employ farmhands, will vote for a benefit for the workers of the larger plants; the treasury pays 1 budget unit instead of 3.',
            '„Piast”, partia gospodarzy, którzy zatrudniają parobków, zagłosuje za zasiłkiem dla robotników większych zakładów; skarb zapłaci 1 jednostkę budżetu zamiast 3.'],
          effects: [BE.fac('lewica', 3), BE.rel('psl_piast', 3), BE.seed('reformism', 1), BE.seed('urban', 1)]},
        {key: 'c1', variant: 'limited', yes: ['npr', 'pschd'], short: ['a benefit paid by the union funds with a subsidy of the state', 'zasiłek z kas związkowych z dopłatą państwa'],
          title: ['The union funds pay the benefit, and the state adds to them', 'Zasiłek wypłacają kasy związkowe, a państwo do nich dopłaca'],
          lead: ['The National Workers’ Party and the Christian Democrats have unions of their own, so they will vote for it, and the treasury pays 1 budget unit. Once the law is in force, new members join the unions, ours (+4) and the rival ones, and whoever is in no union gets nothing.',
            'Narodowa Partia Robotnicza i chadecja mają własne związki, więc zagłosują za, a skarb zapłaci 1 jednostkę budżetu. Gdy ustawa wejdzie w życie, do związków zapiszą się nowi ludzie, do naszych (+4) i do konkurencyjnych, a kto nie należy do związku, nie dostanie nic.'],
          effects: [BE.seed('unionism', 1)], enact: [BE.unions({reach: 4, trust: 2})]}],
      outside: [
        {key: 'o0', when: 'both', cost: 1, tags: {street: true}, title: ['We call rallies of the unemployed', 'Zwołujemy wiece bezrobotnych'],
          lead: ['The unions gather the unemployed in the industrial towns and send delegations to the town halls.', 'Związki zbierają bezrobotnych w miastach przemysłowych i wysyłają delegacje do magistratów.'],
          effects: [BE.trust(['unemployed'], 3), BE.viol(2), BE.seed('radicalism', 1)]},
        {key: 'o1', when: 'both', cost: 2, tags: {institution: true}, title: ['We help the unemployed ourselves', 'Pomagamy bezrobotnym sami'],
          lead: ['Our unions and cooperatives run kitchens and hand out relief to people out of work.', 'Nasze związki i spółdzielnie prowadzą kuchnie i rozdają zapomogi ludziom bez pracy.'],
          effects: [BE.trust(['unemployed'], 4), BE.unions({trust: 2}), BE.seed('unionism', 1)]}]},
    labor_inspection: {
      card: ['The factory owners lengthen the working day beyond the statutory eight hours, and one inspector has several hundred workplaces. We can demand a strong labour inspection, independent of the voivodes.',
        'Fabrykanci wydłużają dzień pracy ponad ustawowe osiem godzin, a jeden inspektor przypada na kilkaset zakładów. Możemy zażądać silnej inspekcji pracy, niezależnej od wojewodów.'],
      file: ['Inspectors will enforce the statutory working time in every workplace, which costs 1 budget unit. The discontent of the workers will fall, and the displeasure of the industrialists will grow (+4).',
        'Inspektorzy będą pilnować ustawowego czasu pracy we wszystkich zakładach, co kosztuje 1 jednostkę budżetu. Niezadowolenie robotników spadnie, a niezadowolenie przemysłowców wzrośnie (+4).'],
      bill: ['a labour inspection in every workplace', 'inspekcja pracy we wszystkich zakładach'],
      skip: {title: ['We do not call for the inspection', 'Nie upominamy się o inspekcję pracy'], lead: ['The factory owners may go on lengthening the working day.', 'Fabrykanci mogą dalej wydłużać dzień pracy.'], effects: [BE.biz(-3), BE.trust(['workers'], -2)]},
      compromises: [
        {key: 'c0', variant: 'inspection', yes: ['government'], needs_government: true,
          title: ['We make a compromise with the government: the inspector reports every dispute to the voivode', 'Zawieramy kompromis z rządem: inspektor melduje wojewodzie o każdym sporze'],
          lead: ['The clubs of the government will vote for it and the inspection will work in full, but the voivode will learn of strikes and new unions in advance, so the workers will trust our unions less (−3).',
            'Kluby rządu zagłosują za i inspekcja zadziała w pełni, ale wojewoda zawczasu dowie się o strajkach i nowych związkach, więc robotnicy będą mniej ufać naszym związkom (−3).'],
          effects: [BE.seed('reformism', 1)], enact: [BE.unions({trust: -3})]}],
      outside: [
        {key: 'o0', when: 'both', cost: 1, tags: {}, title: ['We collect complaints from the factories and table interpellations', 'Zbieramy skargi z fabryk i wnosimy interpelacje'],
          lead: ['Our club demands an explanation from the minister for every factory that breaks the law on working time.', 'Nasz klub żąda od ministra wyjaśnień w sprawie każdej fabryki, która łamie ustawę o czasie pracy.'],
          effects: [BE.trust(['workers'], 2), BE.biz(2), BE.seed('parliamentarism', 1)]},
        {key: 'o1', when: 'both', cost: 1, tags: {institution: true}, title: ['Through the unions we appoint stewards in the factories', 'Powołujemy przez związki mężów zaufania w fabrykach'],
          lead: ['The stewards watch over the eight hours, and where an owner breaks the law the union threatens a strike.', 'Mężowie zaufania pilnują ośmiu godzin, a gdzie fabrykant łamie ustawę, związek grozi strajkiem.'],
          effects: [BE.unions({trust: 3}), BE.biz(3), BE.seed('unionism', 1)]}]},
    progressive_tax: {
      card: ['The state is kept mostly by the poor, because the taxes are hidden in the prices of sugar, tobacco and other everyday goods, while great fortunes pay little. We can demand a lasting tax on high incomes and wealth.',
        'Państwo utrzymują głównie biedni, bo podatki są ukryte w cenach cukru, tytoniu i innych towarów codziennego użytku, a wielkie fortuny płacą niewiele. Możemy zażądać stałego podatku od wysokich dochodów i majątków.'],
      file: ['The richest will pay a lasting tax on high incomes and wealth, and the budget gains 2 units at once and 1 more every January. When it is passed, the displeasure of the industrialists will grow clearly (+15), the unrest of the right too (+10), relations with the Christian Democrats (−3) and the National Democrats (−2) will worsen, and the dissent of the Left of PPS will fall (−3).',
        'Najbogatsi zapłacą stały podatek od wysokich dochodów i majątków. Budżet od razu zyska 2 jednostki, a potem 1 w każdym styczniu. Gdy ustawa przejdzie, niezadowolenie przemysłowców wyraźnie wzrośnie (+15), wzburzenie prawicy też (+10), stosunki z chadecją (−3) i endecją (−2) się pogorszą, a niezadowolenie Lewicy PPS spadnie (−3).'],
      bill: ['a lasting tax on high incomes and wealth', 'stały podatek od wysokich dochodów i majątków'],
      skip: {title: ['We leave the taxes as they are', 'Zostawiamy podatki bez zmian'], lead: ['The industrialists need not fear new taxes.', 'Przemysłowcy nie muszą się obawiać nowych podatków.'], effects: [BE.biz(-3), BE.gov(3), BE.trust(['workers'], -2)]},
      // Z — 1.95 (decision 2A of 14 XII 2026, the user's „uprośćmy to do dwóch wyborów, bez zmian albo kompromis”): the vote page offers
      // only the bill unchanged and the one-off levy; the tax for cheaper sugar, salt and matches and the withdrawal left it.
      no_withdraw: true,
      compromises: [
        {key: 'c0', variant: 'levy', short: ['a one-off levy instead of a lasting tax', 'jednorazowa danina zamiast stałego podatku'], stance: {npr: 15, psl_piast: 15, pschd: 15, psl_wyzwolenie: 15},
          title: ['We make a compromise: a one-off levy instead of a lasting tax', 'Zawieramy kompromis: jednorazowa danina zamiast stałego podatku'],
          lead: ['The estates and fortunes pay once: the budget gains 3 units, but only once, and the taxes stay as they are. When the law passes, the displeasure of the industrialists will grow (+10) and so will the unrest of the right (+5).',
            'Majątki zapłacą raz: budżet zyska 3 jednostki, ale tylko jeden raz, a podatki się nie zmienią. Gdy ustawa przejdzie, niezadowolenie przemysłowców wzrośnie (+10), a wzburzenie prawicy też (+5).'],
          effects: [BE.fac('lewica', 3), BE.seed('reformism', 1)]}],
      outside: [
        // Z — 1.91 (decision 4A of 13 XII 2026): the memorandum of the unions left the page; the one-day strike stays (its key is still o1).
        // Z — 1.93 (the user's note of 13 XII 2026): not while PPS sits in the cabinet, since the strike would be against our own government.
        {key: 'o1', when: 'both', cost: 1, tags: {street: true}, roll: 'strike', against_government: true, title: ['We call on the unions for a one-day general strike against high prices', 'Wzywamy związki do jednodniowego strajku powszechnego przeciw drożyźnie'],
          lead: ['Factories, trams and power stations stop for a day.', 'Na jeden dzień stają fabryki, tramwaje i elektrownie.'],
          success: {lead: ['The government gives way: wages rise for two months.', 'Rząd ustępuje: płace rosną na dwa miesiące.'], effects: [BE.wages(), BE.trust(['workers'], 3), BE.unions({trust: 3})]},
          failure: {lead: ['The strike breaks up, and the government does not give way.', 'Strajk się załamuje, a rząd nie ustępuje.'], effects: [BE.unions({trust: -3})]},
          effects: [BE.right(5), BE.viol(2), BE.biz(3), BE.seed('radicalism', 1)]}]},
    public_works: {
      card: ['Unemployment is high, and in the industrial towns thousands of people have been looking for work for months. The state can employ them building roads, railways and waterworks.',
        'Bezrobocie jest wysokie i w miastach przemysłowych tysiące ludzi od miesięcy szukają pracy. Państwo może ich zatrudnić przy budowie dróg, kolei i wodociągów.'],
      file: ['The state will employ the jobless building roads, railways and waterworks, which costs 2 budget units. From the end of the month unemployment will start to fall.',
        'Państwo zatrudni bezrobotnych przy budowie dróg, kolei i wodociągów, co kosztuje 2 jednostki budżetu. Od końca miesiąca bezrobocie zacznie spadać.'],
      bill: ['public works for the unemployed', 'roboty publiczne dla bezrobotnych'],
      skip: {title: ['We do not demand public works', 'Nie żądamy robót publicznych'], lead: ['The government need not look for money for the works.', 'Rząd nie musi szukać pieniędzy na roboty.'], effects: [BE.gov(3), BE.trust(['unemployed'], -2)]},
      compromises: [
        {key: 'c0', variant: 'employment_small', yes: ['government'], needs_government: true,
          title: ['We make a compromise with the government: the towns carry out the works with loans from the treasury', 'Zawieramy kompromis z rządem: roboty prowadzą miasta z pożyczek skarbu'],
          lead: ['The clubs of the government will vote for it, and the budget pays 1 unit instead of 2, but there are half as many works and the towns run into debt.',
            'Kluby rządu zagłosują za, a budżet zapłaci 1 jednostkę zamiast 2, ale robót będzie o połowę mniej, a miasta się zadłużą.'],
          effects: [BE.seed('reformism', 1), BE.seed('urban', 1)]},
        {key: 'c1', variant: 'employment', short: ['works with orders for industry', 'roboty z zamówieniami dla przemysłu'], stance: {npr: 15, pschd: 15, psl_piast: 15, zln: 20},
          title: ['We file a plan of works with orders for industry', 'Wnosimy plan robót z zamówieniami dla przemysłu'],
          lead: ['The state builds railways and roads and orders the rails, cement and steel from private factories, so the clubs of the centre and the right will vote more willingly, and when the law passes the displeasure of the industrialists will fall (−4).',
            'Państwo buduje koleje i drogi, a szyny, cement i stal zamawia w prywatnych fabrykach, więc kluby środka i prawicy zagłosują chętniej, a gdy ustawa przejdzie, niezadowolenie przemysłowców spadnie (−4).'],
          effects: [BE.fac('lewica', 3), BE.seed('etatism', 3), BE.seed('reformism', 1)], enact: [BE.biz(-4)]}],
      outside: [
        {key: 'o0', when: 'both', cost: 1, tags: {street: true}, title: ['We lead marches for „Work and bread”', 'Prowadzimy pochody „Pracy i chleba”'],
          lead: ['The unemployed march through the industrial towns with the call „Work and bread”.', 'Bezrobotni maszerują ulicami miast przemysłowych z hasłem „Pracy i chleba”.'],
          effects: [BE.trust(['unemployed'], 3), BE.right(3), BE.viol(2), BE.seed('radicalism', 1)]},
        {key: 'o1', when: 'both', cost: 2, tags: {city: true}, title: ['We push through town works where we have councillors', 'Przeforsowujemy roboty miejskie tam, gdzie mamy radnych'],
          lead: ['Our councillors push through the paving of streets and the building of sewers from the town purse.', 'Nasi radni uchwalają brukowanie ulic i budowę kanalizacji z kasy miejskiej.'],
          effects: [BE.trust(['unemployed'], 2), BE.trust(['workers'], 1), BE.seed('etatism', 1)]}]},
    workers_housing: {
      card: ['Workers’ families crowd into one room, and the cheap credit of the state goes mostly to those who build tenement houses for profit. We can demand that the towns and the cooperatives that build for workers come first.',
        'Rodziny robotnicze gnieżdżą się w jednej izbie, a tani kredyt państwa trafia głównie do budujących kamienice dla zysku. Możemy zażądać pierwszeństwa dla miast i spółdzielni, które budują dla robotników.'],
      file: ['The towns and the cooperatives that build for the workers will get the cheap credit of the state first, which costs 2 budget units. From the end of the month the discontent of the workers grows more slowly.',
        'Tani kredyt państwa dostaną najpierw miasta i spółdzielnie, które budują dla robotników, co kosztuje 2 jednostki budżetu. Od końca miesiąca niezadowolenie robotników będzie rosło wolniej.'],
      bill: ['the credit first for the towns and the cooperatives', 'kredyt najpierw dla miast i spółdzielni'],
      skip: {title: ['We leave the credit for building as it is', 'Zostawiamy kredyt na budowę bez zmian'], lead: ['The owners of tenement houses may go on building with the credit of the state.', 'Kamienicznicy mogą dalej budować z państwowego kredytu.'], effects: [BE.gov(3), BE.trust(['old_middle'], 2), BE.trust(['workers'], -2)]},
      compromises: [
        {key: 'c0', variant: 'housing_coop', short: ['the credit in equal parts for the towns, the cooperatives and the owners', 'kredyt po równo dla miast, spółdzielni i właścicieli'], stance: {npr: 15, pschd: 15, psl_piast: 15, zln: 15},
          title: ['We make a compromise: the credit in equal parts for the towns, the cooperatives and the owners', 'Zawieramy kompromis: kredyt po równo dla miast, spółdzielni i właścicieli'],
          lead: ['The clubs of the centre and the right will vote more willingly, but the budget pays 1 unit and fewer flats go to workers.', 'Kluby środka i prawicy zagłosują chętniej, ale budżet zapłaci 1 jednostkę i robotnikom przypadnie mniej mieszkań.'],
          effects: [BE.seed('reformism', 1)], enact: [BE.trust(['old_middle'], 1)]},
        {key: 'c1', variant: 'housing_tax', short: ['a tax on large flats for town houses for workers', 'podatek od wielkich mieszkań na miejskie domy robotnicze'], costs_budget: false,
          title: ['A tax on large flats for town houses for workers', 'Podatek od wielkich mieszkań na miejskie domy robotnicze'],
          lead: ['So socialist Vienna builds: a progressive tax that weighs most on large flats goes wholly to the town houses, so the budget pays only 1 unit. The owners of tenement houses and the right will fight us for it.',
            'Tak buduje socjalistyczny Wiedeń: podatek, który najmocniej obciąża wielkie mieszkania, w całości zasila budowę domów gminnych, więc budżet zapłaci tylko 1 jednostkę. Kamienicznicy i prawica będą nas za to zwalczać.'],
          effects: [BE.rel('zln', -5), BE.right(3), BE.seed('urban', 1)], enact: [BE.trust(['old_middle'], -2), BE.biz(2)]}],
      outside: [
        // Z — 1.86 (the user's note of 13 XII 2026): the two cooperatives of 1.45, the cheap one and the one with bathrooms, are one option
        // that costs more and does what both did; the key o1 stays only in old saves (the crisis of the cooperative reads it).
        {key: 'o0', when: 'both', cost: 3, tags: {institution: true, town: true}, housing: true, title: ['We found a housing cooperative', 'Zakładamy spółdzielnię mieszkaniową'],
          lead: ['The cooperative builds cheap flats with a kitchen for workers and larger ones, with a bathroom, for officials and teachers.',
            'Spółdzielnia buduje tanie mieszkania z kuchnią dla robotników i większe, z łazienką, dla urzędników i nauczycieli.'],
          effects: [BE.trust(['workers'], 3), BE.trust(['new_middle'], 3), BE.seed('unionism', 1), BE.seed('urban', 1)]}]},
    tenants: {
      card: ['Rents rise almost every quarter, and after two unpaid instalments an owner may demand the eviction of a family. We can demand that rents stop rising and that people without means may not be evicted.',
        'Czynsze rosną niemal co kwartał, a po dwóch niezapłaconych ratach właściciel może żądać eksmisji rodziny. Możemy zażądać, by czynsze przestały rosnąć, a ludzi bez środków do życia nie wolno było eksmitować.'],
      file: ['Rents will stop rising and people without means will not be evicted, and the courts apply the new rules at once. The discontent of the workers and the intelligentsia will grow more slowly, and the displeasure of the industrialists and the owners of houses will grow (+3).',
        'Czynsze przestaną rosnąć, ludzi bez środków do życia nie będzie wolno eksmitować, a sądy od razu zaczną stosować nowe przepisy. Niezadowolenie robotników i inteligencji będzie rosło wolniej, a niezadowolenie przemysłowców i właścicieli domów wzrośnie (+3).'],
      bill: ['no rises of rent and no evictions of the poor', 'czynsze bez podwyżek i zakaz eksmisji'],
      skip: {title: ['We leave the rents to the owners of houses', 'Zostawiamy czynsze właścicielom domów'], lead: ['The owners of houses may go on raising the rents.', 'Właściciele domów mogą dalej podnosić czynsze.'], effects: [BE.gov(3), BE.trust(['old_middle'], 2), BE.trust(['workers'], -2)]},
      compromises: [
        {key: 'c0', variant: 'rent_small', short: ['protection only for flats of up to four rooms', 'ochrona tylko dla mieszkań do czterech izb'], stance: {npr: 15, psl_piast: 15, pschd: 15, psl_wyzwolenie: 10},
          title: ['We make a compromise: protection only for flats of up to four rooms', 'Zawieramy kompromis: ochrona tylko dla mieszkań do czterech izb'],
          lead: ['Larger flats return to free contracts, so the clubs of the centre will vote more willingly; the protection still covers most workers’ families.',
            'Większe mieszkania wracają do wolnych umów, więc kluby środka zagłosują chętniej; ochrona obejmie większość rodzin robotniczych.'],
          effects: [BE.seed('reformism', 1)]},
        {key: 'c1', variant: 'rent_freeze', short: ['protection also for shops and workshops', 'ochrona także dla sklepów i warsztatów'], stance: {zln: 15, pschd: 15, npr: 10, psl_piast: 10},
          title: ['We make an agreement with the merchants and craftsmen: the protection covers shops and workshops too', 'Zawieramy porozumienie z kupcami i rzemieślnikami: ochrona obejmie też sklepy i warsztaty'],
          lead: ['Their associations stand on our side, so it is harder for the right to vote against. When the law passes, the trust of the petty bourgeoisie in PPS will grow (+3), and so will the displeasure of the industrialists and the owners of tenement houses (+5).',
            'Ich stowarzyszenia stają po naszej stronie, więc prawicy trudniej głosować przeciw. Gdy ustawa przejdzie, zaufanie drobnomieszczaństwa do PPS wzrośnie (+3), a niezadowolenie przemysłowców i właścicieli kamienic też (+5).'],
          effects: [BE.seed('urban', 1)], enact: [BE.trust(['old_middle'], 3), BE.biz(2)]}],
      outside: [
        {key: 'o0', when: 'both', cost: 1, tags: {institution: true, town: true}, title: ['We found a tenants’ union', 'Zakładamy związek lokatorów'],
          lead: ['The union lists the families threatened with eviction and defends them before the rent arbitration office, which may postpone an eviction.',
            'Związek spisuje rodziny zagrożone eksmisją i broni ich przed urzędem rozjemczym, który może odroczyć eksmisję.'],
          effects: [BE.trust(['workers'], 2), BE.trust(['new_middle'], 1), BE.seed('unionism', 1)]},
        {key: 'o1', when: 'both', cost: 1, tags: {street: true, town: true}, roll: 'rent', title: ['We call a rent strike', 'Ogłaszamy strajk czynszowy'],
          lead: ['The tenants do not pay the rises.', 'Lokatorzy nie płacą podwyżek.'],
          success: {lead: ['The owners give way and withdraw the rises.', 'Właściciele ustępują i cofają podwyżki.'], effects: [BE.trust(['workers'], 3)]},
          failure: {lead: ['The owners call the bailiff and the police.', 'Właściciele wzywają komornika i policję.'], effects: [BE.trust(['workers'], 1), BE.viol(2)]},
          effects: [BE.biz(2), BE.seed('radicalism', 1)]}]},
    old_age: {
      card: ['A worker who can no longer work is left without means, and so are the widows and orphans of workers. We can demand an old-age insurance from the contributions of employers and workers, with a subsidy of the state.',
        'Robotnik, który nie może już pracować, zostaje bez środków do życia, tak samo wdowy i sieroty po robotnikach. Możemy zażądać ubezpieczenia na starość ze składek pracodawców i robotników, z dopłatą państwa.'],
      file: ['Workers who can no longer work, and the widows and orphans of workers, will get an insurance for old age, which costs 2 budget units. The displeasure of the industrialists will grow (+6).',
        'Robotnicy, którzy nie mogą już pracować, oraz wdowy i sieroty po robotnikach dostaną ubezpieczenie na starość, co kosztuje 2 jednostki budżetu. Niezadowolenie przemysłowców wzrośnie (+6).'],
      bill: ['an old-age insurance for all workers', 'ubezpieczenie na starość dla wszystkich robotników'],
      skip: {title: ['We put off the matter of the insurance', 'Odkładamy sprawę ubezpieczenia'], lead: ['The employers need not pay new contributions.', 'Pracodawcy nie muszą płacić nowych składek.'], effects: [BE.biz(-3), BE.trust(['workers'], -2)]},
      compromises: [
        {key: 'c0', variant: 'pension_65', short: ['the pension from 65, not from 60', 'emerytura od 65, a nie od 60 lat'], stance: {npr: 15, psl_piast: 15, pschd: 15},
          title: ['We make a compromise: the pension from 65, not from 60', 'Zawieramy kompromis: emerytura od 65, a nie od 60 lat'],
          lead: ['The clubs of the centre will vote more willingly, and the treasury adds less: 1 budget unit instead of 2.', 'Kluby środka zagłosują chętniej, a skarb dopłaci mniej: 1 jednostkę budżetu zamiast 2.'],
          effects: [BE.seed('reformism', 1)]},
        {key: 'c1', variant: 'pension_white', short: ['the white-collar employees first', 'najpierw pracownicy umysłowi'], costs_budget: false, stance: {npr: 15, psl_piast: 20, pschd: 20, zln: 20, psl_wyzwolenie: 10},
          title: ['We make a compromise: the white-collar employees first', 'Zawieramy kompromis: najpierw pracownicy umysłowi'],
          lead: ['Officials and clerks get pensions without a subsidy of the treasury, but the workers go on waiting.',
            'Urzędnicy i pracownicy biurowi dostaną emerytury bez dopłaty skarbu, ale robotnicy czekają dalej.'],
          effects: [BE.fac('lewica', 5), BE.seed('reformism', 1)], enact: [BE.trust(['new_middle'], 3)]}],
      outside: [
        {key: 'o0', when: 'both', cost: 0, tags: {}, title: ['Through the unions we fight for the insurance', 'Prowadzimy przez związki walkę o ubezpieczenie'],
          lead: ['The unions collect signatures and threaten strikes in the large plants.', 'Związki zbierają podpisy i grożą strajkiem w wielkich zakładach.'],
          effects: [BE.unions({readiness: 10, trust: 2}), BE.biz(3), BE.seed('unionism', 1)]},
        {key: 'o1', when: 'both', cost: 1, tags: {city: true}, title: ['We put our people up for the boards of the sickness funds', 'Wystawiamy naszych ludzi do zarządów kas chorych'],
          lead: ['A sickness fund is the workers’ insurance against illness, and two thirds of its board are elected by the insured; our people open clinics.',
            'Kasa chorych to robotnicze ubezpieczenie od choroby, a dwie trzecie jej zarządu wybierają sami ubezpieczeni; nasi ludzie otwierają przychodnie.'],
          effects: [BE.trust(['workers'], 3), BE.biz(2), BE.seed('etatism', 1)]}]},
    army_oversight: {
      card: ['Since 1921 the army has been led under a provisional decree, and Piłsudski wants the general meant to be commander-in-chief not to answer to a minister whom the Sejm can dismiss. We can file a law under which the highest commander answers to the minister of military affairs.',
        'Od 1921 roku wojskiem kieruje się według tymczasowego dekretu, a Piłsudski chce, by generał przewidziany na wodza naczelnego nie podlegał ministrowi, którego może odwołać Sejm. Możemy wnieść ustawę, w której najwyższy dowódca podlega ministrowi spraw wojskowych.'],
      file: ['The highest commander will answer to the minister of military affairs, who answers to the Sejm. It costs 1 budget unit, and part of the army will grow more loyal to the legal authorities.',
        'Najwyższy dowódca będzie podlegał ministrowi spraw wojskowych, który odpowiada przed Sejmem. Kosztuje to 1 jednostkę budżetu, a część wojska stanie się bardziej lojalna wobec legalnej władzy.'],
      note: ['The bill has outraged the Piłsudczycy in the party: the Warsaw organisation threatens a split.', 'Projekt oburzył piłsudczyków w partii: warszawska organizacja grozi rozłamem.'],
      plain: {title: ['We put the bill to the vote despite the threats', 'Głosujemy projekt mimo gróźb'], lead: ['The threat of a split grows.', 'Groźba rozłamu rośnie.'],
        effects: [BE.fac('pilsudczycy', 5), BE.seed('parliamentarism', 1)]},
      withdraw: {title: ['We give way to the Piłsudczycy and withdraw the bill', 'Ustępujemy piłsudczykom i wycofujemy projekt'], lead: ['The threat of a split passes.', 'Groźba rozłamu mija.'],
        effects: [BE.fac('pilsudczycy', -8), BE.cred(-2), BE.seed('militarism', 1)]},
      skip: {lead: ['The Piłsudczycy in the party are at ease.', 'Piłsudczycy w partii są spokojni.'], effects: [BE.fac('pilsudczycy', -3), BE.rel('pilsudski', 3), BE.cred(-2)]},
      compromises: [
        {key: 'c0', variant: 'limited_reform', short: ['a general inspector under the minister', 'generalny inspektor pod ministrem'],
          title: ['We make a compromise: a general inspector with tasks of his own, but under the minister', 'Zawieramy kompromis: generalny inspektor z własnymi zadaniami, ale pod ministrem'],
          lead: ['This is what the government wanted in 1924; the friends of Piłsudski will abstain, so the law will probably pass.', 'Tak chciał rząd w 1924 roku; przyjaciele Piłsudskiego się wstrzymają, więc ustawa raczej przejdzie.'],
          effects: [BE.seed('reformism', 1)]},
        {key: 'c1', variant: 'limited_reform', short: ['the Sejm elects the general inspector for seven years', 'Sejm wybiera generalnego inspektora na siedem lat'], yes: ['pils_friends'], no: ['zln'], drop_flags: ['army_compromise'],
          title: ['We propose a deal: the Sejm elects the general inspector for seven years', 'Proponujemy układ: generalnego inspektora wybiera Sejm na siedem lat'],
          lead: ['The commander does not depend on changing governments, but the Sejm appoints him; the friends of Piłsudski will vote for it, the National Democrats against, and Piłsudski accepts it without objection.',
            'Dowódca nie zależy od zmieniających się rządów, ale powołuje go Sejm; przyjaciele Piłsudskiego zagłosują za, endecja przeciw, a Piłsudski przyjmuje to bez sprzeciwu.'],
          effects: [BE.fac('pilsudczycy', -4), BE.rel('pilsudski', -5), BE.seed('parliamentarism', 1)]}],
      // Z — 1.95 (the user's note of 14 XII 2026: „Usuńmy te opcje z tamtąd”): „Zbroimy własną Milicję” left the page outside the Sejm,
      // so the bill has no road outside the Sejm.
      outside: []},
    secular_school: {
      card: ['In a public school religion is compulsory for every pupil, and the Church supervises the lessons. We can demand that the parents decide on the religion of their child.',
        'W szkole publicznej religia jest obowiązkowa dla każdego ucznia, a lekcje nadzoruje Kościół. Możemy zażądać, by o religii dziecka decydowali rodzice.'],
      file: ['The parents will decide on the religion of their child in a public school, and the programme of the secular school costs 2 budget units. The workers and the intelligentsia will trust PPS more, but the unrest of the right will grow clearly (+20).',
        'O religii dziecka w szkole publicznej zdecydują rodzice, a program szkoły świeckiej kosztuje 2 jednostki budżetu. Robotnicy i inteligencja będą bardziej ufać PPS, ale wzburzenie prawicy wyraźnie wzrośnie (+20).'],
      bill: ['religion at school by the will of the parents', 'religia w szkole z woli rodziców'],
      skip: {title: ['We leave the dispute over the school to the bishops and the government', 'Zostawiamy spór o szkołę biskupom i rządowi'], lead: ['The bishops and the Catholic countryside have no reason to turn against us.', 'Biskupi i katolicka wieś nie mają powodu, by występować przeciw nam.'], effects: [BE.rel('church', 5), BE.rel('psl_piast', 3), BE.trust(['new_middle'], -2)]},
      compromises: [
        {key: 'c0', variant: 'religion_exemption', short: ['the commune council decides on the school', 'o szkole decyduje rada gminy'], stance: {psl_wyzwolenie: 10, npr: 10, psl_piast: 10},
          title: ['We make a compromise: the commune council decides on the school', 'Zawieramy kompromis: o szkole decyduje rada gminy'],
          lead: ['In the towns where we have a majority the school will be secular, and in the countryside nothing changes; the clubs of the centre will vote more willingly. When the law passes, the unrest of the right will grow all the same (+20).',
            'W miastach, w których mamy większość, szkoła będzie świecka, a na wsi nic się nie zmieni; kluby środka zagłosują chętniej. Gdy ustawa przejdzie, wzburzenie prawicy i tak wyraźnie wzrośnie (+20).'],
          effects: [BE.seed('urban', 1)]}],
      outside: [
        {key: 'o0', when: 'both', cost: 2, tags: {institution: true}, title: ['We open our own secular schools and day rooms', 'Otwieramy własne świeckie szkoły i świetlice'],
          lead: ['The compulsion of religion does not cover private schools, so our day rooms and schools for workers’ children teach without lessons of religion.',
            'Przymus religii nie obejmuje szkół prywatnych, więc nasze świetlice i szkoły dla dzieci robotniczych uczą bez lekcji religii.'],
          effects: [BE.trust(['workers', 'new_middle'], 2), BE.rel('church', -4), BE.rel('pschd', -1), BE.seed('unionism', 1)]},
        {key: 'o1', when: 'both', cost: 1, tags: {street: true}, title: ['We campaign against the power of the clergy over the school', 'Prowadzimy kampanię przeciw władzy kleru nad szkołą'],
          lead: ['Our press and rallies attack the supervision of the priests over the school.', 'Nasza prasa i wiece atakują nadzór księży nad szkołą.'],
          effects: [BE.trust(['new_middle'], 3), BE.trust(['rural'], -2), BE.rel('church', -8), BE.rel('pschd', -1), BE.right(5), BE.seed('radicalism', 1)]}]},
    autonomy: {
      card: ['The act of 1922 promised the three voivodeships of Eastern Galicia diets with a Ruthenian (Ukrainian) chamber and a Ukrainian university within two years, but the government does not carry it out. We can demand more: an autonomy like that of Silesia, with its own diet and treasury.',
        'Ustawa z 1922 roku obiecała trzem województwom Galicji Wschodniej sejmiki z izbą ruską, czyli ukraińską, i uniwersytet ukraiński w ciągu dwóch lat, ale rząd jej nie wykonuje. Możemy zażądać więcej: autonomii takiej, jaką ma Śląsk, z własnym sejmem i skarbem.'],
      file: ['Eastern Galicia will get a regional diet of its own, which costs 1 budget unit. When the law passes, the unrest of the right will grow clearly (+25), relations with the Christian Democrats and PSL Piast will worsen (−5), and with the clubs of the minorities improve further (+8).',
        'Galicja Wschodnia dostanie własny sejm krajowy, co kosztuje 1 jednostkę budżetu. Gdy ustawa przejdzie, wzburzenie prawicy wyraźnie wzrośnie (+25), stosunki z chadecją i PSL „Piast” się pogorszą (−5), a z klubami mniejszości jeszcze się poprawią (+8).'],
      bill: ['a regional diet for Eastern Galicia', 'sejm krajowy dla Galicji Wschodniej'],
      skip: {title: ['We do not take up the matter of the autonomy', 'Nie podejmujemy sprawy autonomii'], lead: ['The right has no reason for rallies, and the clubs of the minorities are disappointed.', 'Prawica nie ma powodu do wieców, a kluby mniejszości są zawiedzione.'],
        effects: [BE.rel('pschd', 3), BE.rel('psl_piast', 3), BE.rel('other_minorities_rep', -3), BE.trust(['other_minorities'], -2)]},
      compromises: [
        {key: 'c0', variant: 'autonomy', short: ['only the execution of the act of 1922', 'tylko wykonanie ustawy z 1922 roku'], stance: {npr: 15, psl_wyzwolenie: 15, psl_piast: 15, pschd: 10},
          title: ['We demand only the execution of the act of 1922', 'Żądamy tylko wykonania ustawy z 1922 roku'],
          lead: ['The Sejm passed it itself, so it is hard for the clubs of the centre to vote against, but the Ukrainians take it coolly. When the law passes, the unrest of the right will grow clearly (+25).', 'Sejm sam ją uchwalił, więc klubom środka trudno głosować przeciw, ale Ukraińcy przyjmują to chłodno. Gdy ustawa przejdzie, wzburzenie prawicy wyraźnie wzrośnie (+25).'],
          effects: [BE.rel('other_minorities_rep', -2), BE.seed('reformism', 1)]},
        {key: 'c1', variant: 'university', short: ['a Ukrainian university in Lwów to begin with', 'na początek uniwersytet ukraiński we Lwowie'], stance: {npr: 10, psl_wyzwolenie: 15},
          title: ['We demand a Ukrainian university in Lwów to begin with', 'Żądamy na początek uniwersytetu ukraińskiego we Lwowie'],
          lead: ['The act of 1922 promised it outright, and the Ukrainians hold secret lectures in Lwów; the clubs of the centre will vote more willingly, but when the law passes, Polish students will take to the streets and the unrest of the right will grow (+10).',
            'Ustawa z 1922 roku obiecała go wprost, a Ukraińcy prowadzą we Lwowie tajne wykłady; kluby środka zagłosują chętniej, ale gdy ustawa przejdzie, polscy studenci wyjdą na ulice, a wzburzenie prawicy wzrośnie (+10).'],
          effects: [BE.seed('federalism', 1)], enact: [BE.rel('other_minorities_rep', 5), BE.trust(['other_minorities'], 3), BE.rel('zln', -5), BE.viol(2)]}],
      outside: [
        {key: 'o0', when: 'both', cost: 1, tags: {federal: true}, title: ['We make an agreement with the Ukrainian parties that act legally', 'Zawieramy porozumienie z ukraińskimi partiami, które działają legalnie'],
          lead: ['We hold joint rallies and open Ukrainian sections in our unions.', 'Urządzamy wspólne wiece i otwieramy ukraińskie sekcje w naszych związkach.'],
          effects: [BE.rel('other_minorities_rep', 5), BE.trust(['other_minorities'], 2), BE.right(5), BE.seed('federalism', 2)]}]},
    land_reform: {
      card: ['The great estates hold millions of hectares, and the farm servants and smallholders have nothing to live on. We can demand the parcellation of the estates above 180 hectares, with the land first for those who work it.',
        'Wielkie majątki mają miliony hektarów, a służba folwarczna i małorolni nie mają z czego żyć. Możemy zażądać parcelacji majątków ponad 180 hektarów, z ziemią najpierw dla tych, którzy na niej pracują.'],
      file: ['An accelerated parcellation with compensation will cover the first of three parts of the countryside, which costs 2 budget units. The displeasure of the industrialists and the landowners will grow (+12).',
        'Przyspieszona parcelacja z odszkodowaniem obejmie pierwszą z trzech części wsi, co kosztuje 2 jednostki budżetu. Niezadowolenie przemysłowców i ziemian wzrośnie (+12).'],
      bill: ['a faster parcellation of the estates above 180 hectares', 'szybsza parcelacja majątków ponad 180 hektarów'],
      skip: {title: ['We do not demand the parcellation', 'Nie żądamy parcelacji'], lead: ['The great estates stay untouched.', 'Wielkie majątki zostają nietknięte.'], effects: [BE.biz(-3, 'land'), BE.trust(['rural'], -2)]},
      compromises: [
        {key: 'c0', variant: 'compensated', short: ['parcellation in yearly instalments, with exemptions', 'parcelacja w rocznych ratach, z wyłączeniami'], yes: ['psl_piast'],
          title: ['We make a compromise with PSL Piast: parcellation in yearly instalments, with exemptions', 'Zawieramy kompromis z PSL „Piast”: parcelacja w rocznych ratach, z wyłączeniami'],
          lead: ['The estates with a distillery or a sugar mill stay untouched, and the budget pays 3 units instead of 2. The displeasure of the industrialists and the landowners will grow less (+8).', 'Folwarki z gorzelnią albo cukrownią zostaną nietknięte, a budżet zapłaci 3 jednostki zamiast 2. Niezadowolenie przemysłowców i ziemian wzrośnie za to mniej (+8).'],
          effects: [BE.fac('lewica', 3), BE.rel('psl_piast', 3), BE.seed('reformism', 1), BE.seed('worker_peasant', 1)]},
        {key: 'c1', variant: 'expropriation', short: ['land without compensation', 'ziemia bez odszkodowania'],
          title: ['We go with PSL Wyzwolenie: land without compensation', 'Łączymy siły z PSL „Wyzwolenie”: ziemia bez odszkodowania'],
          lead: ['The peasants will see who fights for their land. If the law passes all the same, the displeasure of the industrialists and the landowners will grow sharply (+25), and so will the unrest of the right (+15).', 'Chłopi zobaczą, kto walczy o ich ziemię. Jeśli ustawa mimo wszystko przejdzie, niezadowolenie przemysłowców i ziemian gwałtownie wzrośnie (+25), a wzburzenie prawicy też (+15).'],
          effects: [BE.trust(['rural'], 2), BE.rel('psl_wyzwolenie', 3), BE.seed('radicalism', 1), BE.seed('worker_peasant', 1)]}],
      outside: [
        {key: 'o0', when: 'both', cost: 0, tags: {}, title: ['We support the fight of the farm servants for a collective agreement', 'Popieramy walkę służby folwarcznej o umowę zbiorową'],
          lead: ['The farm servants demand higher pay and steady work on the estates.', 'Służba folwarczna żąda wyższych płac i stałej pracy na folwarkach.'],
          effects: [BE.unions({readiness: 10, trust: 2}, ['farm_labour']), BE.trust(['rural'], 1), BE.biz(3), BE.seed('worker_peasant', 1)]}]},
    abortion: {
      card: ['The Codification Commission, the lawyers whom the Sejm charged in 1919 with writing one law for the whole of Poland, is finishing the penal code. Its draft lets a doctor terminate a pregnancy also because of the woman’s hard material situation, and the bishops demand that this clause be struck out.',
        'Komisja Kodyfikacyjna, czyli prawnicy, którym Sejm w 1919 roku zlecił napisanie jednego prawa dla całej Polski, kończy kodeks karny. Jej projekt pozwala lekarzowi przerwać ciążę także z powodu ciężkiego położenia materialnego kobiety, a biskupi żądają wykreślenia tego przepisu.'],
      file_title: ['We file our own bill in the Sejm: no penalty', 'Wnosimy w Sejmie własny projekt: zniesienie kary'],
      file: ['A termination of pregnancy by a doctor will stop being a crime.', 'Przerwanie ciąży przez lekarza przestanie być przestępstwem.'],
      skip: {lead: ['The party does not enter a dispute with the bishops.', 'Partia nie wchodzi w spór z biskupami.'], effects: [BE.fac('centrum', -3), BE.rel('church', 5), BE.trust(['new_middle'], -2)]},
      compromises: [],
      outside: [
        {key: 'o0', when: 'both', cost: 1, tags: {}, roll: 'code', title: ['We defend the clause of the draft code', 'Bronimy przepisu z projektu kodeksu'],
          lead: ['Our deputies, doctors and lawyers speak to the minister of justice and in the press.', 'Nasi posłowie, lekarze i prawnicy występują u ministra sprawiedliwości i w prasie.'],
          success: {lead: ['The minister keeps the clause in the code.', 'Minister zostawia przepis w kodeksie.'], effects: [BE.trust(['workers', 'new_middle'], 2)]},
          failure: {lead: ['The minister strikes the clause out under the pressure of the bishops.', 'Minister skreśla przepis pod naciskiem biskupów.'], effects: []},
          effects: [BE.rel('church', -6), BE.rel('pschd', -2), BE.fac('centrum', 3), BE.seed('reformism', 1)]},
        {key: 'o1', when: 'both', cost: 2, tags: {institution: true, town: true}, clinic: true, title: ['We open a clinic of conscious motherhood', 'Otwieramy poradnię świadomego macierzyństwa'],
          lead: ['Women doctors and activists advise women how to avoid pregnancy.', 'Lekarki i działaczki radzą kobietom, jak zapobiegać ciąży.'],
          effects: [BE.trust(['workers', 'new_middle'], 2), BE.rel('church', -4), BE.seed('urban', 1)]}]},
  });

  // Z — 2.41 (A10): the matters written for the 1920s as they stand later in the game.
  const PENAL_CODE_AT = T(1932, 9);
  // The oversight of the army: after a coup won by the sanacja its Inspector General leads the army; after the death of Piłsudski nobody demands
  // the command for him; and the texts on the Piłsudczycy of PPS stand only while that faction is in the party.
  // The sanacja governed in the month `at` (the decree of May 1936 on the head of the army is its work; without it nothing changed then).
  const campIn = (S, at) => S.history.cabinets.concat(S.cabinet ? [S.cabinet] : [])
    .some(c => c.sanacja && typeof c.formed_at === 'number' && c.formed_at <= at && (typeof c.ended_at !== 'number' || c.ended_at > at));
  function armyPath(S, base, now) {
    const two = S.chapter_two, won = rules.chapterNumber(S) > 1 && !!two && two.path === 'S', dead = government.pilsudskiDead(S), here = factionInParty(S, 'pilsudczycy');
    if (!won && !dead && here) return base;
    const out = Object.assign({}, base);
    if (won) {
      const at = two.switch && typeof two.switch.t === 'number' ? two.switch.t : S.coup && S.coup.attempt && typeof S.coup.attempt.declared_at === 'number' ? S.coup.attempt.declared_at : null;
      const y26 = at === null || (at >= T(1926, 1) && at <= T(1926, 12));
      out.card = now > T(1936, 5) && campIn(S, T(1936, 5)) ? ['Since 1936 the Inspector General of the Armed Forces, meant to be the commander-in-chief, has given guidelines to the minister of military affairs. We can file a law that puts the Inspector General under the minister.',
        'Od 1936 roku Generalny Inspektor Sił Zbrojnych, przewidziany na wodza naczelnego, wydaje wytyczne ministrowi spraw wojskowych. Możemy wnieść ustawę, która podporządkuje Generalnego Inspektora ministrowi.'] :
        [(y26 ? 'Since 1926' : 'Since the coup') + ' the preparation of the army for war has been led by the Inspector General of the Armed Forces, meant to be the commander-in-chief. Only the minister answers to the Sejm for the army. We can file a law that puts the Inspector General under the minister.',
          (y26 ? 'Od 1926 roku' : 'Od zamachu stanu') + ' przygotowaniem wojska do wojny kieruje Generalny Inspektor Sił Zbrojnych, przewidziany na wodza naczelnego. Przed Sejmem odpowiada za wojsko tylko minister. Możemy wnieść ustawę, która podporządkuje Generalnego Inspektora ministrowi.'];
    } else if (dead) {
      out.card = ['Since 1921 the army has been led under a provisional decree, not under a law of the Sejm. We can file a law under which the highest commander answers to the minister of military affairs.',
        'Od 1921 roku wojskiem kieruje się według tymczasowego dekretu, a nie ustawy uchwalonej przez Sejm. Możemy wnieść ustawę, w której najwyższy dowódca podlega ministrowi spraw wojskowych.'];
    }
    if (!here) {
      delete out.note;
      delete out.plain;
      delete out.withdraw;
      out.skip = {lead: ['The dispute over the command of the army does not grow.', 'Spór o dowodzenie wojskiem się nie zaostrza.'], effects: base.skip.effects};
    }
    if (dead) {
      out.compromises = base.compromises.map(c => (c.key !== 'c1' ? c : Object.assign({}, c, {
        lead: ['The commander does not depend on changing governments, but the Sejm appoints him; the parties once friendly to Piłsudski will vote for it, and the National Democrats against' + (pilsActor(S) ? ', and the sanacja accepts it unwillingly.' : '.'),
          'Dowódca nie zależy od zmieniających się rządów, ale powołuje go Sejm; partie dawniej przyjazne Piłsudskiemu zagłosują za, a endecja przeciw' + (pilsActor(S) ? '. Sanacja przyjmuje to niechętnie.' : '.')]})));
    }
    return out;
  }
  // The termination of pregnancy: from September 1932 the penal code of 11 VII 1932 (in force from 1 IX 1932, art. 233) stands in place of its draft.
  const clauseKept = S => lawCardRecord(S, 'abortion').history.some(h => h.kind === 'outside' && h.key === 'o0' && h.success === true);
  const codeInForce = Q => Q.time >= PENAL_CODE_AT;
  // The rents (PL-FACTS-2.41): the act of 1924 raised them every quarter up to the level of June 1914, reached about 1930 (our calculation from the
  // acts); the sanacja lowered them in December 1935.
  function tenantsIntro(Q) {
    const S = Q.S;
    if (Q.time >= T(1935, 12) && campIn(S, T(1935, 12))) return L('The government has lowered the rents only for a time. We can demand that the lower rents stay and that people without means may not be evicted from larger flats either.',
      'Rząd obniżył czynsze tylko na pewien czas. Możemy zażądać, by obniżka była stała, a ludzi bez środków do życia nie wolno było eksmitować także z większych mieszkań.');
    if (Q.time >= T(1930, 1)) return L('After years of rises the rents are back at the level from before the war, and after two unpaid instalments an owner may demand the eviction of a family. We can demand that rents rise no more and that people without means may not be evicted.',
      'Po latach podwyżek czynsze wróciły do poziomu sprzed wojny, a po dwóch niezapłaconych ratach właściciel może żądać eksmisji rodziny. Możemy zażądać, by czynsze już nie rosły, a ludzi bez środków do życia nie wolno było eksmitować.');
    return T2(BILL_PATHS.tenants.card);
  }
  function billIntro(Q, id) {
    if (id === 'tenants') return tenantsIntro(Q);
    if (id !== 'abortion' || !codeInForce(Q)) return T2(pathOf(id, Q.S, Q.time).card);
    return clauseKept(Q.S) ? L('The penal code of 1932 lets a doctor terminate a pregnancy when the health of the woman needs it, when the pregnancy is the result of a crime, and also because of her hard material situation. In every other case the woman and the doctor are punished. We can bring a bill that lifts the penalty for the woman and the doctor.',
      'Kodeks karny z 1932 roku pozwala lekarzowi przerwać ciążę, gdy wymaga tego zdrowie kobiety, gdy ciąża jest skutkiem przestępstwa, a także z powodu ciężkiego położenia materialnego kobiety. W każdym innym wypadku kobiecie i lekarzowi grozi kara. Możemy wnieść ustawę, która znosi karę dla kobiety i lekarza.') :
      L('The penal code of 1932 lets a doctor terminate a pregnancy only when the health of the woman needs it or when the pregnancy is the result of a crime. We can bring a bill that lifts the penalty for the woman and the doctor.',
        'Kodeks karny z 1932 roku pozwala lekarzowi przerwać ciążę tylko wtedy, gdy wymaga tego zdrowie kobiety albo gdy ciąża jest skutkiem przestępstwa. Możemy wnieść ustawę, która znosi karę dla kobiety i lekarza.');
  }
  // Z — 2.41 (PL-FACTS-2.41): after the insurance of 1933 (the card „insurance” of chapter III) the workers outside agriculture have pensions; the bill
  // speaks of the farm workers, and the boards of the sickness funds are no longer elected by the insured.
  const insuredByLaw = S => !!(S && ((S.chapter_three && S.chapter_three.insurance) || (S.history.reasons || []).some(r => r.kind === 'insurance')));
  function oldAgePath(base) {
    return Object.assign({}, base, {
      card: ['The act of 1933 insures the workers outside agriculture for old age, but not the farm workers. We can demand that the insurance cover also the farm workers and their widows and orphans.',
        'Ustawa z 1933 roku ubezpiecza na starość robotników poza rolnictwem, ale robotników rolnych nie. Możemy zażądać, by ubezpieczenie objęło także robotników rolnych oraz wdowy i sieroty po nich.'],
      file: ['The farm workers who can no longer work, and their widows and orphans, will get an insurance for old age, which costs 2 budget units. The displeasure of the industrialists and the landowners will grow (+6).',
        'Robotnicy rolni, którzy nie mogą już pracować, oraz wdowy i sieroty po nich dostaną ubezpieczenie na starość, co kosztuje 2 jednostki budżetu. Niezadowolenie przemysłowców i ziemian wzrośnie (+6).'],
      bill: ['an old-age insurance for the farm workers', 'ubezpieczenie na starość dla robotników rolnych'],
      outside: base.outside.filter(o => o.key !== 'o1'),
    });
  }
  const pathOf = (id, S, now) => (S && id === 'army_oversight' ? armyPath(S, BILL_PATHS[id], now) : id === 'old_age' && insuredByLaw(S) ? oldAgePath(BILL_PATHS[id]) : BILL_PATHS[id] || null);
  // The one-day strike of the crisis years is against the cuts of wages: prices fell from 1929 to 1935 (PL-FACTS-2.41).
  const roadTitle = (Q, id, opt) => (id === 'progressive_tax' && opt.key === 'o1' && Q.time >= T(1930, 1) && Q.time <= T(1935, 12) ?
    L('We call on the unions for a one-day general strike against the cuts of wages', 'Wzywamy związki do jednodniowego strajku powszechnego przeciw obniżkom płac') : T2(opt.title));
  const dealOf = (id, key, S) => ((pathOf(id, S) && pathOf(id, S).compromises) || []).filter(c => c.key === key)[0] || null;
  // The compromise that quotes the government of 1924 is offered only in chapters I and II.
  const dealShown = (S, id, deal) => !(id === 'army_oversight' && deal.key === 'c0' && rules.chapterNumber(S) > 2);
  // Our own Minister of Justice decides on the clause himself: it surely stays and costs the party nothing.
  const outsideOf = (id, key, S) => {
    const opt = ((pathOf(id, S) && pathOf(id, S).outside) || []).filter(o => o.key === key)[0] || null;
    if (!opt || opt.roll !== 'code' || !S || !ppsHolds(S, 'justice')) return opt;
    return Object.assign({}, opt, {roll: null, certain: true, cost: 0, title: ['Our minister keeps the clause in the draft code', 'Nasz minister zostawia przepis w projekcie kodeksu'],
      lead: ['The Minister of Justice belongs to PPS, so the clause surely stays in the code, against the demand of the bishops.', 'Ministrem sprawiedliwości jest działacz PPS, więc przepis na pewno zostaje w kodeksie, wbrew żądaniu biskupów.'],
      effects: opt.success.effects.concat(opt.effects)});
  };
  const variantIndex = (law, key) => law.variants.map(v => v.key).indexOf(key);
  // The level a variant leaves on the card: the first variant of a law and those marked full close it for the game, the others leave
  // its full version for a later chapter.
  const variantLevel = (law, key) => {
    const i = variantIndex(law, key);
    return i === 0 || (i > 0 && law.variants[i].level === 'full') ? 'full' : 'limited';
  };
  const T2 = pair => L(pair[0], pair[1]);
  const costLine = n => L('Cost: ' + rules.units(n) + '. ', 'Koszt: ' + rules.units(n, 'resources', 'nom') + '. ');
  const BILL_UNION_BRANCHES = Object.freeze(['industry', 'rail']);

  // The characteristics change the roads (decisions of 12 XII 2026; P): reformism halves the protest of the Left at a compromise;
  // radicalism makes a street action win more trust (+1) and stir the right more (+3); a trained Milicja or militarism keeps a street
  // action free of clashes; etatism adds 1 to the trust won by the work of our councillors and officials, the urban party 1 to the trust
  // won by our institutions in the towns; federalism adds 2 to the agreement with the Ukrainians.
  function billAdjust(S, list, opt, kind) {
    const tags = (opt && opt.tags) || {};
    let out = (list || []).map(e => Object.assign({}, e));
    if (kind === 'compromise' && rules.profileActive(S, 'reformism')) {
      for (const e of out) if (e.t === 'fac' && e.f === 'lewica' && e.v > 0) e.v = Math.round(e.v / 2);
    }
    const moreTrust = n => { for (const e of out) if (e.t === 'trust' && e.v > 0) e.v += n; };
    if (tags.street && rules.profileActive(S, 'radicalism')) {
      moreTrust(1);
      const right = out.filter(e => e.t === 'right')[0];
      if (right) right.v += 3; else out.push(BE.right(3));
    }
    if (tags.street && militiaShield(S)) out = out.filter(e => e.t !== 'viol');
    if (tags.city && rules.profileActive(S, 'etatism')) moreTrust(1);
    if (tags.town && rules.profileActive(S, 'urban')) moreTrust(1);
    if (tags.federal && rules.profileActive(S, 'federalism')) {
      for (const e of out) if (e.t === 'rel' && e.a === 'other_minorities_rep' && e.v > 0) e.v += 2;
    }
    // Z — 2.41 (A4, A10): as in filingEffects.
    out = out.map(e => (e.t === 'rel' && e.a === 'pilsudski' ? Object.assign({}, e, {a: pilsActor(S)}) : e))
      .filter(e => (e.t !== 'rel' || !!e.a) && (e.t !== 'fac' || factionInParty(S, e.f)));
    // A relation with the government needs a government without PPS at its head.
    return out.filter(e => e.t !== 'gov' || !!governmentActor(S));
  }

  function billMilitia(S) {
    const m = S.militia;
    if (!m) return;
    const levels = BILL_MILITIA.levels;
    const next = levels.filter(v => v > (m.militancy || 0) + 1e-9)[0];
    if (next !== undefined) m.militancy = next;
    m.strength = Math.min(BILL_MILITIA.max, (m.strength || 0) + BILL_MILITIA.recruits);
    // Z — 1.81 (D3 A): an armed Milicja counts in the fighting of a coup from 400 members (PolishSecurity.militiaStrong).
    m.armed = true;
  }
  const militiaFull = S => !!S.militia && (S.militia.militancy || 0) >= BILL_MILITIA.levels[BILL_MILITIA.levels.length - 1] - 1e-9 &&
    (S.militia.strength || 0) >= BILL_MILITIA.max;

  function billApply(Q, list, cause) {
    const S = Q.S, t = Q.time, pol = politicsModule(), unions = unionsModule();
    let cells = false;
    list.forEach((e, i) => {
      const id = cause + ':' + i;
      if (e.t === 'rel') relation(Q, e.a, e.v, cause);
      else if (e.t === 'gov') { const actor = governmentActor(S); if (actor) relation(Q, actor, e.v, cause); }
      else if (e.t === 'fac') government.factionReaction(Q, e.f, {dissent: e.v}, {id: id + ':' + e.f, kind: 'initiative', reverse: null});
      else if (e.t === 'biz') economy.changeBusinessPressure(S, e.v, id, t, 'initiative');
      else if (e.t === 'trust') {
        const filter = electorate.hasCells(S) ? electorate.filterOfList(e.l) : null;
        if (filter) { electorate.changeCells(S, filter, {trust_pps: e.v}); cells = true; }
      } else if (e.t === 'right') { if (pol) pol.rightMobilise(Q, e.v, cause); }
      else if (e.t === 'viol') { if (pol) pol.violenceEffect(Q, id, e.v, cause); }
      else if (e.t === 'cred') government.changeCredibility(Q, id, e.v, 'initiative');
      else if (e.t === 'unions') {
        for (const b of e.b || BILL_UNION_BRANCHES) {
          const u = S.unions && S.unions[b];
          if (!u) continue;
          for (const k of ['reach', 'trust', 'readiness']) if (e[k]) u[k] = clip(u[k] + e[k], 0, 100);
        }
      } else if (e.t === 'seed') rules.seedProfile(Q, e.p, e.v, cause);
      else if (e.t === 'militia') billMilitia(S);
      else if (e.t === 'wages') { if (unions) for (const b of BILL_UNION_BRANCHES) unions.pressureAgreement(Q, b, 'union_pressure'); }
      else if (e.t === 'budget') economy.changePool(S, e.v, t, id, 'A follow-up of a matter', 'Następstwo sprawy');
      else if (e.t === 'price') economy.addShock(S.economy, {id: id + ':price', channel: 'price', value: e.v, starts_at: t + 1, ends_at: t + 1 + e.m});
      else if (e.t === 'pressure') { if (pol && S.coup) pol.applyImpulse(Q, id, e.v, 'followup'); }
      else if (e.t === 'kpp' && electorate.hasCells(S)) {
        for (const cell of S.society.cells.filter(c => c.class_id === 'workers')) {
          if (e.v > 0) electorate.transfer(cell, 'pps', 'kpp', e.v); else electorate.transfer(cell, 'kpp', 'pps', -e.v);
        }
        cells = true;
      }
    });
    if (cells) electorate.writeClassMirrors(Q);
  }

  // The effects in one sentence: „Stosunki z chadecją (−5) się pogarszają, a niezadowolenie przemysłowców rośnie (+3).”
  const BIZ_WHO = Object.freeze({industry: ['the industrialists', 'przemysłowców'], land: ['the industrialists and the landowners', 'przemysłowców i ziemian'],
    houses: ['the industrialists and the owners of houses', 'przemysłowców i właścicieli domów']});
  function billEffectsText(S, list) {
    const n = v => (v > 0 ? '+' : '−') + (Number.isInteger(v) ? String(Math.abs(v)) : rules.num(Math.abs(v), 1));
    const and = items => (items.length > 1 ? items.slice(0, -1).join(', ') + L(' and ', ' i ') + items[items.length - 1] : items[0] || '');
    const actorName = (a, en) => (a === 'bbwr' && government.campName ? government.campName() : (en ? WITH_EN[a] : WITH_PL[a]) || government.plainParties([a]));
    const rel = {}, order = [];
    for (const e of list) {
      const a = e.t === 'gov' ? governmentActor(S) : e.t === 'rel' ? e.a : null;
      if (!a) continue;
      if (rel[a] === undefined) { rel[a] = 0; order.push(a); }
      rel[a] += e.v;
      // Z — 1.79: the Christian Democrats follow the bishops by half.
      if (a === 'church') {
        if (rel.pschd === undefined) { rel.pschd = 0; order.push('pschd'); }
        rel.pschd += government.churchSpill(e.v);
      }
    }
    const parts = [];
    const worse = order.filter(a => rel[a] < 0), better = order.filter(a => rel[a] > 0);
    const named = (ids, en) => and(ids.map(a => actorName(a, en) + ' (' + n(rel[a]) + ')'));
    if (worse.length) parts.push(L('relations with ' + named(worse, true) + ' worsen', 'stosunki z ' + named(worse) + ' się pogarszają'));
    if (better.length) parts.push(L('relations with ' + named(better, true) + ' improve', 'stosunki z ' + named(better) + ' się poprawiają'));
    for (const e of list) {
      if (e.t === 'fac') parts.push(e.v < 0 ? L('the dissent of ' + FACTION_OF_EN[e.f] + ' falls (' + n(e.v) + ')', 'niezadowolenie ' + FACTION_OF_PL[e.f] + ' spada (' + n(e.v) + ')') :
        L('the dissent of ' + FACTION_OF_EN[e.f] + ' rises (' + n(e.v) + ')', 'niezadowolenie ' + FACTION_OF_PL[e.f] + ' wzrasta (' + n(e.v) + ')'));
      else if (e.t === 'biz') {
        // Z — 2.41 (R3 2.5): the owners of land or of houses are named where the matter concerns them.
        const who = BIZ_WHO[e.w] || BIZ_WHO.industry;
        parts.push(e.v > 0 ? L('the displeasure of ' + who[0] + ' grows (' + n(e.v) + ')', 'niezadowolenie ' + who[1] + ' wzrasta (' + n(e.v) + ')') :
          L('the displeasure of ' + who[0] + ' falls (' + n(e.v) + ')', 'niezadowolenie ' + who[1] + ' spada (' + n(e.v) + ')'));
      }
      else if (e.t === 'trust') {
        // The trust effects of one sign in one clause: „zaufanie bezrobotnych (+2) i robotników (+1) do PPS rośnie”.
        const same = list.filter(x => x.t === 'trust' && (x.v > 0) === (e.v > 0));
        if (same[0] !== e) continue;
        const who = (x, en) => and(x.l.map(c => (en ? BILL_CLASS_EN : BILL_CLASS_GEN)[c]));
        const en = same.length > 1 ? and(same.map(x => who(x, true) + ' (' + n(x.v) + ')')) : who(e, true);
        const pl = same.length > 1 ? and(same.map(x => who(x) + ' (' + n(x.v) + ')')) : who(e);
        const tail = same.length > 1 ? '' : ' (' + n(e.v) + ')';
        parts.push(e.v > 0 ? L('the trust of ' + en + ' in PPS grows' + tail, 'zaufanie ' + pl + ' do PPS rośnie' + tail) :
          L('the trust of ' + en + ' in PPS falls' + tail, 'zaufanie ' + pl + ' do PPS spada' + tail));
      } else if (e.t === 'right') parts.push(L('the unrest of the right grows (' + n(e.v) + ')', 'wzburzenie prawicy wzrasta (' + n(e.v) + ')'));
      else if (e.t === 'viol') parts.push(e.w === 'fights' ? L('there are fights in the streets', 'na ulicach dochodzi do bójek') :
        L('there are clashes with the police in the streets', 'na ulicach dochodzi do starć z policją'));
      else if (e.t === 'cred') parts.push(e.v < 0 ? L('the credibility of PPS falls (' + n(e.v) + ')', 'wiarygodność PPS spada (' + n(e.v) + ')') :
        L('the credibility of PPS grows (' + n(e.v) + ')', 'wiarygodność PPS rośnie (' + n(e.v) + ')'));
      else if (e.t === 'unions') {
        const farm = e.b && e.b.length === 1 && e.b[0] === 'farm_labour';
        if (e.reach > 0) parts.push(farm ? L('the farm labourers’ union gains members (' + n(e.reach) + ')', 'związek robotników rolnych zyskuje członków (' + n(e.reach) + ')') :
          L('our unions gain members (' + n(e.reach) + ')', 'nasze związki zyskują członków (' + n(e.reach) + ')'));
        else if (e.reach < 0) parts.push(farm ? L('the farm labourers’ union loses members (' + n(e.reach) + ')', 'związek robotników rolnych traci członków (' + n(e.reach) + ')') :
          L('our unions lose members (' + n(e.reach) + ')', 'nasze związki tracą członków (' + n(e.reach) + ')'));
        if (e.trust) parts.push(farm ? (e.trust > 0 ? L('the farm labourers trust their union more (' + n(e.trust) + ')', 'robotnicy rolni bardziej ufają swojemu związkowi (' + n(e.trust) + ')') :
          L('the farm labourers trust their union less (' + n(e.trust) + ')', 'robotnicy rolni mniej ufają swojemu związkowi (' + n(e.trust) + ')')) :
          (e.trust > 0 ? L('the workers trust our unions more (' + n(e.trust) + ')', 'robotnicy bardziej ufają naszym związkom (' + n(e.trust) + ')') :
            L('the workers trust our unions less (' + n(e.trust) + ')', 'robotnicy mniej ufają naszym związkom (' + n(e.trust) + ')')));
        if (e.readiness) parts.push(farm ? L('the readiness of the farm labourers to strike grows (' + n(e.readiness) + ')', 'gotowość robotników rolnych do strajku rośnie (' + n(e.readiness) + ')') :
          L('the readiness of our unions to strike grows (' + n(e.readiness) + ')', 'gotowość naszych związków do strajku rośnie (' + n(e.readiness) + ')'));
      } else if (e.t === 'budget') parts.push(e.v > 0 ? L('the state budget gains (' + n(e.v) + ')', 'budżet państwa zyskuje (' + n(e.v) + ')') :
        L('the state budget loses (' + n(e.v) + ')', 'budżet państwa traci (' + n(e.v) + ')'));
      else if (e.t === 'price') parts.push(L('prices rise for ' + e.m + ' months', 'ceny rosną przez ' + e.m + ' miesiące'));
      else if (e.t === 'kpp') parts.push(e.v > 0 ? L('the communists gain among the workers', 'komuniści zyskują wśród robotników') :
        L('the communists lose among the workers', 'komuniści tracą wśród robotników'));
      else if (e.t === 'pressure') parts.push(e.v > 0 ? L('the army grows restless', 'niepokój w wojsku rośnie') : L('the army calms down', 'wojsko się uspokaja'));
    }
    if (!parts.length) return '';
    const text = parts.length > 1 ? parts.slice(0, -1).join(', ') + L(', and ', ', a ') + parts[parts.length - 1] : parts[0];
    return capital(text) + '.';
  }
  const effectsSentence = (S, list, lead) => { const text = billEffectsText(S, list); return text ? (lead || '') + text : ''; };
  // Z — 2.41 (R3 2.2): the effects of filing in the form of the effects of a compromise, and one entry for each thing that changes twice.
  const filingAsEffects = list => list.map(e => (e.type === 'relation' ? BE.rel(e.actor, e.value) : e.type === 'faction' ? BE.fac(e.faction, e.dissent) :
    e.type === 'business' ? BE.biz(e.value) : BE.trust(e.labels, e.value)));
  function summed(list) {
    const out = [];
    for (const e of list) {
      const same = e.t === 'fac' ? out.filter(x => x.t === 'fac' && x.f === e.f)[0] : e.t === 'biz' || e.t === 'right' ? out.filter(x => x.t === e.t)[0] : null;
      if (same) { same.v += e.v; same.w = same.w || e.w; } else out.push(Object.assign({}, e));
    }
    return out.filter(e => (e.t !== 'fac' && e.t !== 'biz' && e.t !== 'right') || e.v);
  }

  // ---- The roads outside the Sejm (o0–o2): on the card of the matter, or on the page „Poza Sejmem” after the vote. -------------------
  function outsideCost(Q, id, opt, where) {
    const S = Q.S, after = initiativeState(S).after;
    let cost = opt.cost;
    // Z — 1.86: after the law the cooperative costs one resource less (until 1.85 each of the two cost at most 1).
    if (opt.housing && where === 'after' && after && after.passed) cost = Math.max(0, cost - 1);
    if (opt.clinic && lawCardRecord(S, 'old_age').history.some(h => h.kind === 'outside' && h.key === 'o1')) cost = Math.min(cost, 1);
    if (opt.tags && opt.tags.institution && rules.profileActive(S, 'unionism')) cost = Math.max(0, cost - 1);
    return cost;
  }
  // Z — 1.93 (the user's note of 13 XII 2026, „To nie jest dziwne, że możemy to zwołać i mieć dobre rezultaty, jak sami rządzimy?”): a road
  // that presses the government (the one-day general strike) is not offered while PPS sits in the cabinet.
  const againstOwnCabinet = (S, opt) => !!opt.against_government && government.ppsStance(S) === 'member';
  // Z — 2.41 (A10): the draft of the penal code can be defended only before the code itself.
  const outsideOver = (Q, opt) => opt.key === 'o0' && (opt.roll === 'code' || !!opt.certain) && codeInForce(Q);
  function outsideShown(Q, id, key, where) {
    const opt = outsideOf(id, key, Q.S);
    if (!opt || !Q.S || againstOwnCabinet(Q.S, opt) || outsideOver(Q, opt)) return false;
    if (where === 'card') return opt.when === 'both' && billCardAvailable(Q, id);
    const after = initiativeState(Q.S).after;
    return !!after && after.id === id && after.t === Q.time;
  }
  function outsideChance(Q, opt) {
    const S = Q.S;
    if (opt.roll === 'strike') {
      const u = S.unions && S.unions.industry;
      return clip(0.4 + ((u ? u.readiness : 25) - 25) / 100 + ((u ? u.trust : 50) - 50) / 200, 0.15, 0.85);
    }
    if (opt.roll === 'rent') return 0.45;
    if (opt.roll === 'code') return cabinetSits(S) && S.cabinet.partner_ids.indexOf('pschd') >= 0 ? 0.3 : 0.5;
    return 1;
  }
  const governmentNeedsUs = S => cabinetSits(S) && !government.majorityWithoutPPS(S);
  function outsideOutlook(Q, opt) {
    if (opt.gov_needs) return governmentNeedsUs(Q.S) ? L('The government needs our votes today, so it will probably give way.', 'Rząd potrzebuje dziś naszych głosów, więc raczej ustąpi.') :
      cabinetSits(Q.S) ? L('The government has a majority without us today.', 'Rząd ma dziś większość bez nas.') : L('There is no government today that could give way.', 'Nie ma dziś rządu, który mógłby ustąpić.');
    if (!opt.roll) return '';
    const c = outsideChance(Q, opt);
    // Z — 1.92 (the user's note 5 of 13 XII 2026, „Co się raczej uda?”): the sentence names what may succeed.
    const words = OUTSIDE_CHANCE_WORDS[opt.roll];
    if (words) return T2(c >= 0.6 ? words.likely : c <= 0.4 ? words.unlikely : words.uncertain);
    return c >= 0.6 ? L('It will probably succeed.', 'Raczej się uda.') : c <= 0.4 ? L('It will probably fail.', 'Raczej się nie uda.') : L('Its outcome is uncertain.', 'Wynik jest niepewny.');
  }
  const OUTSIDE_CHANCE_WORDS = Object.freeze({
    strike: {likely: ['The government will probably give way and raise wages for two months.', 'Rząd raczej ustąpi i na dwa miesiące podniesie płace.'],
      unlikely: ['The government will probably not give way.', 'Rząd raczej nie ustąpi.'],
      uncertain: ['It is uncertain whether the government will give way and raise wages.', 'Nie wiadomo, czy rząd ustąpi i podniesie płace.']},
    rent: {likely: ['The owners will probably give way and withdraw the rises.', 'Właściciele raczej ustąpią i cofną podwyżki.'],
      unlikely: ['The owners will probably not withdraw the rises.', 'Właściciele raczej nie cofną podwyżek.'],
      uncertain: ['It is uncertain whether the owners will withdraw the rises.', 'Nie wiadomo, czy właściciele cofną podwyżki.']},
    code: {likely: ['The minister will probably keep the clause in the code.', 'Minister raczej zostawi przepis w kodeksie.'],
      unlikely: ['The minister will probably strike the clause out.', 'Minister raczej usunie przepis.'],
      uncertain: ['It is uncertain whether the minister will keep the clause.', 'Nie wiadomo, czy minister zostawi przepis.']},
  });
  function billOutsideStatus(Q, id, key, where) {
    const S = Q.S, opt = outsideOf(id, key, S);
    if (!outsideShown(Q, id, key, where)) return no('');
    if (opt.militia) {
      if (!S.militia || S.militia.banned) return no(L('Needs a Milicja that is not banned.', 'Wymaga Milicji, która nie jest zakazana.'));
      if (militiaFull(S)) return no(L('The Milicja is already fully armed.', 'Milicja jest już w pełni uzbrojona.'));
    }
    // Z — 2.41 (A6): after the vote the road needs no month's action — the bill has used it; the money is still paid.
    if (where === 'card' && !rules.mainActionAvailable(Q)) return no(L('This month’s action has already been used.', 'Decyzja na ten miesiąc już zapadła.'));
    const cost = outsideCost(Q, id, opt, where);
    if (S.party_orgs.cash + 1e-9 < cost) return no(L('Needs ' + rules.units(cost) + '.', 'Wymaga ' + rules.units(cost, 'resources', 'gen') + '.'));
    return OK;
  }
  // Z — 1.83 (the card „Linia wobec Kościoła”): what breaks our truce with the Church among the bills and their roads.
  const TRUCE_BILLS = Object.freeze(['secular_school', 'abortion']);
  const truceRoad = (id, key) => id === 'secular_school' && key === 'o1';
  function outsideLine(Q, id, opt, where) {
    const outlook = outsideOutlook(Q, opt);
    return rules.monthCost(outsideCost(Q, id, opt, where)) + T2(opt.lead) + (outlook ? ' ' + outlook : '') + effectsSentence(Q.S, billAdjust(Q.S, opt.effects, opt, 'outside'), ' ') +
      (truceRoad(id, opt.key) ? government.truceWarning(Q.S) : '');
  }
  function billOutside(Q, id, key, where) {
    const status = billOutsideStatus(Q, id, key, where);
    if (!status.available) throw new Error('billOutside: ' + id + '.' + key + ': ' + status.reason);
    const S = Q.S, opt = outsideOf(id, key, S), t = Q.time, cost = outsideCost(Q, id, opt, where), cause = 'bill:' + id + ':' + key + ':t' + t;
    let branch = null, success = opt.certain ? true : null;
    if (opt.roll || opt.gov_needs) {
      success = opt.gov_needs ? governmentNeedsUs(S) : rules.roll(S, cause) < outsideChance(Q, opt);
      branch = success ? opt.success : opt.failure;
    }
    if (where === 'card') rules.commitMainAction(Q, 'parliament.bill.' + id + '.' + key, {law: id, where: where});
    else S.history.actions.push({t: t, action_id: 'parliament.bill.' + id + '.' + key, law: id, where: where, cost_t: 0});
    S.party_orgs.cash = Math.max(0, S.party_orgs.cash - cost);
    const list = billAdjust(S, opt.effects.concat(branch ? branch.effects : []), opt, 'outside');
    billApply(Q, list, cause);
    const record = lawCardRecord(S, id);
    record.history.push({t: t, kind: 'outside', key: key, where: where, success: success});
    if (where === 'card') { record.window_from = null; record.window_until = null; }
    else initiativeState(S).after = null;
    const truce = truceRoad(id, key) ? government.breakChurchTruce(Q, 'bill:' + id + ':' + key) : '';
    return T2(opt.lead) + (branch ? ' ' + T2(branch.lead) : '') + effectsSentence(S, list, ' ') + truce;
  }

  // ---- Not taking the matter up: no month's action, the gains of the card, and the card does not come back in this chapter. ---------
  function skipEffects(S, id) {
    return billAdjust(S, pathOf(id, S).skip.effects, null, 'skip');
  }
  // Z — 2.43: the gain first, the loss after „ale”: „Stosunki z sanacją się poprawiają (+3), ale bezrobotni mniej ufają PPS (−2).”
  function skipSentence(S, id) {
    const list = skipEffects(S, id), bad = e => (e.t === 'biz' || e.t === 'fac' ? e.v > 0 : e.v < 0), lost = list.filter(bad), n = v => ' (−' + Math.abs(v) + ')';
    const gain = billEffectsText(S, list.filter(e => !bad(e))), worse = billEffectsText(S, lost.filter(e => e.t === 'rel' || e.t === 'gov'));
    const words = (worse ? [worse.charAt(0).toLowerCase() + worse.slice(1, -1)] : []).concat(lost.filter(e => e.t === 'trust' || e.t === 'cred').map(e => (e.t === 'cred' ?
      L('our credibility falls' + n(e.v), 'nasza wiarygodność spada' + n(e.v)) :
      L(e.l.map(c => BILL_CLASS_EN[c]).join(' and ') + ' trust' + (SINGULAR_GROUPS.indexOf(e.l[0]) >= 0 ? 's' : '') + ' PPS less' + n(e.v),
        e.l.map(c => SKIP_WHO[c]).join(' i ') + ' mniej ' + (SINGULAR_GROUPS.indexOf(e.l[0]) >= 0 ? 'ufa' : 'ufają') + ' PPS' + n(e.v)))));
    if (!words.length) return gain;
    const loss = words.join(L(', and ', ', a '));
    return gain ? gain.slice(0, -1) + L(', but ', ', ale ') + loss + '.' : capital(loss) + '.';
  }
  const SKIP_WHO = Object.freeze({workers: 'robotnicy', unemployed: 'bezrobotni', new_middle: 'inteligencja', rural: 'chłopi', other_minorities: 'wyborcy innych mniejszości'});
  function billSkip(Q, id) {
    if (!billCardAvailable(Q, id)) throw new Error('billSkip: the card of ' + id + ' does not lie now');
    const S = Q.S, path = pathOf(id, S), t = Q.time, list = skipEffects(S, id);
    billApply(Q, list, 'bill:' + id + ':skip:t' + t);
    const record = lawCardRecord(S, id);
    record.history.push({t: t, kind: 'skipped'});
    record.window_from = null;
    record.window_until = null;
    return L('PPS does not take the matter up. ', 'PPS nie podejmuje tej sprawy. ') + T2(path.skip.lead) + ' ' + skipSentence(S, id);
  }

  // ---- The debate of the next month: with a majority PPS puts the bill to the vote; without one it votes it unchanged, makes one of the
  // compromises of the card (1 resource) or withdraws it. -----------------------------------------------------------------------------
  function debateDeals(Q, pending) {
    const path = pathOf(pending.id, Q.S), law = INITIATIVE_BY_ID[pending.id];
    if (!path || pending.offer === 'full' || (pending.index || 0) !== 0 || pending.deal) return [];
    return (path.compromises || []).filter(c => dealShown(Q.S, pending.id, c) && variantIndex(law, c.variant) >= 0 && (!c.needs_government || (cabinetSits(Q.S) && !ppsInCabinet(Q.S))));
  }
  const ppsBound = S => cabinetSits(S) && S.cabinet.partner_ids.concat(S.cabinet.supporter_ids || []).indexOf('pps') >= 0;
  function debateCounts(Q, pending, chosen) {
    const law = INITIATIVE_BY_ID[pending.id], deal = chosen || (pending.deal ? dealOf(pending.id, pending.deal, Q.S) : null);
    const index = deal ? variantIndex(law, deal.variant) : pending.index || 0;
    const key = 'initiative:' + law.id + ':t' + pending.filed_at + ':' + (deal ? deal.key : index ? 'limited' : 'full');
    return rolledCounts(Q, law, index, key, pending.sponsor || 'pps', deal, !!chosen);
  }
  const lawChance = c => L(IF_TODAY[0] + 'the law ', IF_TODAY[1] + 'ustawa ') + chanceWords(c.chance) + '.';
  function initiativeVoteView(Q) {
    const S = Q.S, pending = initiativeState(S).pending;
    if (!pending) return null;
    const law = INITIATIVE_BY_ID[pending.id], path = pathOf(law.id, S) || {};
    const plain = debateCounts(Q, pending, null), majority = !!plain.forecast_passed;
    const forced = majority && !path.plain;
    const cabinetBill = pending.sponsor === 'cabinet';
    const bound = cabinetBill && cabinetSits(S) ? S.cabinet.partner_ids.concat(S.cabinet.supporter_ids || []) : [];
    const others = ids => ids.filter(c => c !== 'pps' && bound.indexOf(c) < 0 && (c.indexOf(CHURCH_SPLIT_SUFFIX) >= 0 || government.plainParties([c])));
    const yes = others(plain.yes_clubs), against = others(plain.no_clubs);
    const who = (yes.length ? L((cabinetBill ? 'Besides the clubs of the cabinet, ' : 'Besides us, ') + clubsText(yes) + (yes.length > 1 ? ' are' : ' is') + ' for the bill',
      'Poza ' + (cabinetBill ? 'klubami rządu' : 'nami') + ' za projektem ' + (yes.length > 1 ? 'są ' : 'jest ') + clubsText(yes)) :
      (cabinetBill ? L('Only the clubs of the cabinet are for the bill', 'Za projektem są tylko kluby rządu') : L('Only we are for the bill', 'Za projektem jesteśmy tylko my'))) +
      (against.length ? L(', and ' + clubsText(against) + ' against it', ', a przeciw ' + clubsText(against)) : '') + '.';
    // Z — 2.42: why the club of the sanacja votes against a bill of PPS in opposition.
    const sanacja = !cabinetBill && cabinetSits(S) && S.cabinet.sanacja && !ppsBound(S) && !governmentFreeHand(S) && plain.no_clubs.indexOf('bbwr') >= 0 ?
      L('As a rule the sanacja rejects the bills of the opposition. ', 'Sanacja z zasady odrzuca projekty opozycji. ') : '';
    const line = who + ' ' + sanacja + lawChance(plain) + (majority ? senateWarning(Q, law, pending.index || 0, plain) : '') + (path.note ? ' ' + T2(path.note) : '');
    const deals = forced || majority ? [] : debateDeals(Q, pending).map(deal => {
      const counts = debateCounts(Q, pending, deal);
      const why = S.party_orgs.cash + 1e-9 < COMPROMISE_COST ? L('Needs ' + rules.units(COMPROMISE_COST) + '.', 'Wymaga ' + rules.units(COMPROMISE_COST, 'resources', 'gen') + '.') : '';
      return {key: deal.key, title: T2(deal.title), available: !why, why: why,
        line: costLine(COMPROMISE_COST) + T2(deal.lead) + ' ' + lawChance(counts) + effectsSentence(S, billAdjust(S, deal.effects, null, 'compromise'), ' ')};
    });
    const back = rules.pairActive(S, 'parliamentarism', 'reformism') && !lawCardRecord(S, law.id).returned;
    const withdrawWords = back ? L('The law will not take effect, but thanks to parliamentarism and reformism we can come back to it once, in three months.',
      'Ustawa nie wejdzie w życie, ale dzięki parlamentaryzmowi i reformizmowi możemy do niej raz wrócić za trzy miesiące.') :
      L('The law will not take effect, and we will not come back to the bill in this chapter.', 'Ustawa nie wejdzie w życie, a do projektu w tym rozdziale już nie wrócimy.');
    const plainEffects = path.plain ? billAdjust(S, path.plain.effects, null, 'plain') : [];
    const withdrawEffects = path.withdraw ? billAdjust(S, path.withdraw.effects, null, 'withdraw') : [];
    return {id: law.id, name: lawName(law), majority: majority, forced: forced, line: line,
      // The old name of the outcome, for the reports: 'full' when the bill has a majority, otherwise 'rejected'.
      outcome: majority ? 'full' : 'rejected',
      vote_title: L('We put the bill to the vote', 'Poddajemy projekt pod głosowanie'), vote_line: costLine(0) + lawChance(plain),
      plain_title: path.plain ? T2(path.plain.title) : L('We put the bill to the vote unchanged', 'Poddajemy projekt pod głosowanie bez zmian'),
      plain_line: costLine(0) + (path.plain ? T2(path.plain.lead) + ' ' : '') + lawChance(plain) + effectsSentence(S, plainEffects, ' '),
      withdraw_show: path.no_withdraw ? 0 : 1,
      withdraw_title: path.withdraw ? T2(path.withdraw.title) : L('We withdraw the bill', 'Wycofujemy projekt'),
      withdraw_line: costLine(0) + (path.withdraw ? T2(path.withdraw.lead) + ' ' : '') + withdrawWords + effectsSentence(S, withdrawEffects, ' '),
      deals: deals};
  }
  // The scene of the debate: the view in the qualities of the page.
  function initiativeDebateView(Q) {
    const view = initiativeVoteView(Q);
    const pending = Q.S && initiativeState(Q.S).pending;
    // Z — 1.92 (decision 8A): in the month of the filing the debate page is the next page of the bill card, under the sentence of the filing.
    Q.pl_iv_filed = pending && pending.filed_at === Q.time && Q.pl_iv_filed_text ? 1 : 0;
    Q.pl_iv_name = view ? view.name : '';
    Q.pl_iv_line = view ? view.line : '';
    Q.pl_iv_outcome = view ? view.outcome : '';
    Q.pl_iv_forced = view && view.forced ? 1 : 0;
    for (const key of ['vote_title', 'vote_line', 'plain_title', 'plain_line', 'withdraw_title', 'withdraw_line']) Q['pl_iv_' + key] = view ? view[key] : '';
    Q.pl_iv_withdraw_show = view ? view.withdraw_show : 0;
    for (const slot of ['c0', 'c1']) {
      const deal = view ? view.deals.filter(d => d.key === slot)[0] : null;
      Q['pl_iv_' + slot + '_show'] = deal ? 1 : 0;
      Q['pl_iv_' + slot + '_title'] = deal ? deal.title : '';
      Q['pl_iv_' + slot + '_line'] = deal ? deal.line : '';
      Q['pl_iv_' + slot + '_why'] = deal ? deal.why : '';
    }
    return view;
  }
  function initiativeChoiceStatus(Q, choice) {
    const view = initiativeVoteView(Q);
    if (!view) return no(L('No bill waits for its vote.', 'Żaden projekt nie czeka na głosowanie.'));
    if (choice === 'vote') return view.forced ? OK : no('');
    if (choice === 'plain') return view.forced ? no('') : OK;
    // Z — 1.95 (decision 2A): the bill of the progressive tax cannot be withdrawn on its vote page.
    if (choice === 'withdraw') return view.forced || !view.withdraw_show ? no('') : OK;
    const deal = view.deals.filter(d => d.key === choice)[0];
    if (!deal) return no('');
    return deal.available ? OK : no(deal.why);
  }
  // The answer on the card of the debate: 'vote', 'plain', 'c0', 'c1' or 'withdraw'. Costs no month; a compromise costs 1 resource.
  const absentPl = n => n + ' ' + rules.plural(n, 'poseł', 'posłów', 'posłów');
  function initiativeResolve(Q, choice) {
    const S = Q.S, state = initiativeState(S), pending = state.pending;
    if (!pending) throw new Error('initiativeResolve: no bill waits for its vote');
    const status = initiativeChoiceStatus(Q, choice);
    if (!status.available) throw new Error('initiativeResolve: ' + choice + ' is not open' + (status.reason ? ': ' + status.reason : ''));
    const law = INITIATIVE_BY_ID[pending.id], path = pathOf(law.id, S) || {}, t = Q.time, record = lawCardRecord(S, law.id);
    const sponsor = pending.sponsor || 'pps', cause = 'bill:' + law.id + ':' + choice + ':t' + t;
    const chosen = choice === 'c0' || choice === 'c1' ? dealOf(law.id, choice, S) : null;
    // A bill proposed to the partners as a compromise is voted as agreed (its effects came with the filing).
    const deal = chosen || (pending.deal ? dealOf(law.id, pending.deal, S) : null);
    // The counts of the vote come before the effects of the choice, as the card showed them.
    const counts = choice === 'withdraw' ? null : debateCounts(Q, pending, chosen);
    let pre = [];
    if (chosen) {
      S.party_orgs.cash = Math.max(0, S.party_orgs.cash - COMPROMISE_COST);
      pre = billAdjust(S, deal.effects, null, 'compromise');
    } else if (choice === 'plain' && path.plain) pre = billAdjust(S, path.plain.effects, null, 'plain');
    else if (choice === 'withdraw' && path.withdraw) pre = billAdjust(S, path.withdraw.effects, null, 'withdraw');
    state.pending = null;
    billApply(Q, pre, cause);
    const preText = effectsSentence(S, pre, ' ');
    if (choice === 'withdraw') {
      record.history.push({t: t, kind: 'withdrawn'});
      state.after = {id: law.id, t: t, passed: false};
      return L('PPS withdraws its bill.', 'PPS wycofuje projekt.') + preText + ' ' + billAfterVote(Q, record, false);
    }
    const index = deal ? variantIndex(law, deal.variant) : pending.index || 0, v = law.variants[index];
    const raise = !deal && index === 0 && (pending.raise !== undefined ? pending.raise : pending.offer === 'full');
    const flags = (v.flags || []).filter(f => !(deal && deal.drop_flags && deal.drop_flags.indexOf(f) >= 0));
    const countsOf = c => ({yes: c.yes, no: c.no, abstain: c.abstain, present: c.present, eligible: c.eligible, club_votes: c.club_votes});
    // Z — 2.41 (A2): who turned the vote over: the deputies who were to abstain, and only then those who stayed away.
    const absent = c => (c.turned ? ' ' + (c.passed ? L('Some of the MPs who were to abstain voted for it.', 'Część posłów, którzy mieli się wstrzymać, zagłosowała za.') :
      L('Some of the MPs who were to abstain voted against it.', 'Część posłów, którzy mieli się wstrzymać, zagłosowała przeciw.')) : '') +
      (c.absent ? ' ' + (c.passed ? L('Some of its opponents (' + c.absent + ') did not come to the vote.', 'Część przeciwników (' + absentPl(c.absent) + ') nie przyszła na głosowanie.') :
      L('Some of its supporters (' + c.absent + ') did not come to the vote.', 'Część zwolenników (' + absentPl(c.absent) + ') nie przyszła na głosowanie.')) : '');
    const votes = c => L(c.yes + ' MPs for, ' + c.no + ' against, ' + c.abstain + ' abstaining', 'za ' + c.yes + ' posłów, przeciw ' + c.no + ', wstrzymało się ' + c.abstain);
    const cabinetBill = sponsor === 'cabinet';
    // Z — 2.03 (decision 8A of 20 XII 2026): from chapter III the Senate may return one of our laws in a chapter; the law waits for the card
    // „Senat zwraca ustawę” of the next month (senateReturn, senateView, senateChoose).
    const senate = counts.passed ? senateReturn(Q, law, index, counts) : null;
    if (senate) {
      S.chapter.senate_review = {id: law.id, index: index, target: senate.target, kind: senate.kind, raise: raise, deal: deal ? deal.key : null,
        flags: flags, sponsor: sponsor, counts: countsOf(counts), t: t, due_at: t + 1, largest: senate.largest,
        senate_counts: {yes: senate.counts.yes, no: senate.counts.no, abstain: senate.counts.abstain}, status: 'pending'};
      S.chapter.senate_returns = (S.chapter.senate_returns || 0) + 1;
      record.history.push({t: t, kind: chosen ? 'compromise' : choice, key: deal ? deal.key : null, variant: v.key});
      record.history.push({t: t, kind: 'senate_return', variant: v.key, senate: senate.kind});
      state.after = null;
      return (cabinetBill ? L('The Sejm passes the bill of the cabinet: ', 'Sejm przyjął projekt rządu: ') : L('The Sejm passes our bill: ', 'Sejm przyjął nasz projekt: ')) +
        votes(counts) + '.' + absent(counts) + preText + ' ' + senateNews(Q, law, senate);
    }
    const bill = submitLaw(Q, {kind: 'initiative', title: law.name[0] + ' (' + v.name[0] + ')', sponsor: sponsor, pps_vote: 'yes', programme: v.programme,
      flags: flags, variant: v.key, initiative: {id: law.id, raise: raise, deal: deal ? deal.key : null}, counts: countsOf(counts)});
    record.history.push({t: t, kind: chosen ? 'compromise' : choice, key: deal ? deal.key : null, variant: v.key});
    if (bill.status !== 'enacted') {
      record.history.push({t: t, kind: 'rejected', law_id: bill.id});
      state.after = {id: law.id, t: t, passed: false};
      return (cabinetBill ? L('The Sejm rejects the bill of the cabinet: ', 'Sejm odrzucił projekt rządu: ') : L('The Sejm rejects our bill: ', 'Sejm odrzucił nasz projekt: ')) +
        votes(counts) + '.' + absent(counts) + preText + ' ' + billAfterVote(Q, record, false);
    }
    const level = raise ? 'full' : variantLevel(law, v.key);
    record.level = record.level === 'full' ? 'full' : level;
    record.history.push({t: t, kind: 'enacted', variant: v.key, law_id: bill.id, deal: deal ? deal.key : null});
    rules.seedProfile(Q, 'parliamentarism', 2, 'enacted:' + law.id); // Z — 1.30 (decision 6A): 2 instead of 4
    const effect = lastInitiativeText;
    lastInitiativeText = '';
    // Z — 1.92 (the user's note 9, decision 9A of 13 XII 2026): after a passed bill the card ends on its result, without „Poza Sejmem”.
    state.after = null;
    return (cabinetBill ? L('The Sejm passes the bill of the cabinet: ', 'Sejm przyjął projekt rządu: ') : L('The Sejm passes our bill: ', 'Sejm przyjął nasz projekt: ')) +
      votes(counts) + '.' + absent(counts) + preText + ' ' + L('The law is in force from this month. ', 'Ustawa obowiązuje od tego miesiąca. ') + effect +
      (level === 'limited' ? ' ' + L('Its full version can come in a later chapter.', 'Jej pełna wersja może przyjść w następnym rozdziale.') : '') +
      (supportState(S).announce_t === t ? ' ' + consumeAnnouncement(S, t) : '');
  }

  // ---- Z — 2.03 (stage 5 of chapter III; the user's decision 8A of 20 XII 2026): the Senate that returns a law -------------------------
  // Art. 35 of the constitution of 1921: the Senate may change or reject a bill passed by the Sejm within 30 days and return it within the
  // next 30; the Sejm accepts its changes by a simple majority or rejects them by 11/20 of those voting, and the law is then promulgated in
  // the text of the Sejm (PL-CARDS-2.03). In the game it is an episode, not an axis: from chapter III, at most twice in a chapter, a law of our
  // initiative comes back the next month when the Sejm passed it with less than 11/20 of those voting (with more the Senate cannot stop it, so
  // it does not try) and the right holds a majority of the whole Senate: the senators of the camp, the national democrats and the Christian
  // democrats whose clubs did not vote for the law in the Sejm (the user's notes of 20 XII 2026). The Senate wants the limited version of a
  // law passed in its full version and rejects a law passed in a limited one. The values are game values (P).
  const SENATE_OVERRIDE = Object.freeze({num: 11, den: 20});
  const SENATE_PER_CHAPTER = 2;
  const SENATE_RIGHT = Object.freeze(['bbwr', 'zln', 'pschd']);
  const SENATE_ACCEPT_EFFECTS = Object.freeze([BE.fac('lewica', 2)]);
  const SENATE_DROP_EFFECTS = Object.freeze([BE.fac('lewica', 3)]);
  const SENATE_LARGEST_RELATION = 3;
  function senateEpisodeOpen(S) {
    return rules.chapterNumber(S) >= 3 && !!S.senate && S.senate.status === 'constituted' && !senatePending(S) &&
      (S.chapter.senate_returns || 0) < SENATE_PER_CHAPTER;
  }
  const senateTotal = S => Object.keys(S.senate.club_seats || {}).reduce((n, k) => n + (S.senate.club_seats[k] || 0), 0);
  // 11/20 of those voting in the Sejm, abstentions included, as in senateOverride.
  const overSenate = counts => counts.yes * SENATE_OVERRIDE.den >= SENATE_OVERRIDE.num * (counts.yes + counts.no + (counts.abstain || 0));
  // The votes of the senators: each party of the Senate votes as its club voted in the Sejm.
  function senateFromClubs(S, clubVotes) {
    const seats = S.senate.club_seats || {};
    let yes = 0, no = 0, abstain = 0;
    for (const party of Object.keys(seats).sort()) {
      const n = seats[party] || 0;
      if (!n) continue;
      const clubs = S.parliament.clubs.filter(club => (club.electoral_party_id || club.id) === party);
      const shares = clubs.length > 1 && party === 'minorities_bloc' ? institutions.splitMinorities(n) : null;
      for (const club of clubs.length ? clubs : [{id: party}]) {
        const part = shares ? shares[club.id] || 0 : (clubs.length ? n / clubs.length : n);
        const vote = clubVotes[club.id] ? clubVotes[club.id].vote : 'abstain';
        if (vote === 'yes') yes += part; else if (vote === 'no') no += part; else abstain += part;
      }
    }
    // Z — 2.41 (B): a list shared by several clubs gives parts of a seat; the three rounded counts never exceed the senators who vote.
    const total = Math.round(yes + no + abstain), up = Math.round(yes), down = Math.min(Math.round(no), total - up);
    return {yes: up, no: down, abstain: total - up - down};
  }
  // In the Senate the right that did not vote for the law in the Sejm votes against it; the other senators vote as their clubs did. `right`
  // counts the senators of that right alone.
  function senateRightCounts(S, clubVotes) {
    const votes = {}, against = [];
    for (const id of Object.keys(clubVotes)) {
      const club = S.parliament.clubs.filter(c => c.id === id)[0], party = club ? (club.electoral_party_id || club.id) : id;
      const turned = SENATE_RIGHT.indexOf(party) >= 0 && clubVotes[id].vote !== 'yes';
      votes[id] = turned ? Object.assign({}, clubVotes[id], {vote: 'no'}) : clubVotes[id];
      if (turned && against.indexOf(party) < 0) against.push(party);
    }
    const seats = S.senate.club_seats || {};
    return Object.assign(senateFromClubs(S, votes), {right: against.reduce((n, p) => n + (seats[p] || 0), 0)});
  }
  function senateLargest(S) {
    const seats = S.senate.club_seats || {};
    return Object.keys(seats).sort((a, b) => seats[b] - seats[a] || (a < b ? -1 : 1))[0] || null;
  }
  function senateReturn(Q, law, index, counts) {
    const S = Q.S;
    if (!senateEpisodeOpen(S) || !counts.club_votes || overSenate(counts)) return null;
    const senate = senateRightCounts(S, counts.club_votes);
    if (!(senate.right * 2 > senateTotal(S))) return null;
    const amend = variantLevel(law, law.variants[index].key) === 'full' && law.variants.length > 1 && index !== 1;
    return {kind: amend ? 'amend' : 'reject', target: amend ? 1 : null, counts: senate, largest: senateLargest(S)};
  }
  const senateClub = id => (id === 'bbwr' && government.campName ? government.campName() : government.plainParties([id]));
  const variantWords = (law, i) => '„' + L(law.variants[i].name[0], law.variants[i].name[1]) + '”';
  function senateNews(Q, law, senate) {
    const who = L('The Senate, where ' + senateClub(senate.largest) + ' has the most seats, ', 'Senat, w którym najwięcej mandatów ma ' + senateClub(senate.largest) + ', ');
    return senate.kind === 'amend' ?
      who + L('amends the law: it wants ' + variantWords(law, senate.target) + '. Next month the Sejm decides whether to reject the amendments.',
        'poprawia ustawę: chce wersji ' + variantWords(law, senate.target) + '. W przyszłym miesiącu Sejm zdecyduje, czy odrzuci poprawki.') :
      who + L('rejects the law. Next month the Sejm may pass it again.', 'odrzuca ustawę. W przyszłym miesiącu Sejm może ją uchwalić ponownie.');
  }
  const senatePending = S => (S && S.chapter && S.chapter.senate_review && S.chapter.senate_review.status === 'pending' ? S.chapter.senate_review : null);
  function senateDue(Q) {
    const S = Q.S, held = senatePending(S);
    return !!held && S.chapter.status === 'active' && Q.time >= held.due_at;
  }
  // The counts of the Sejm on the law today and the chance of 11/20 of those voting.
  function senateOverride(Q, held) {
    const S = Q.S, law = INITIATIVE_BY_ID[held.id], deal = held.deal ? dealOf(law.id, held.deal, S) : null;
    const c = initiativeCounts(Q, law, held.index, held.sponsor, deal);
    const voting = c.yes + c.no + c.abstain;
    const margin = c.yes - SENATE_OVERRIDE.num * voting / SENATE_OVERRIDE.den;
    const chance = clip(0.5 + margin / 100 + PARLIAMENTARISM_CHANCE * rules.profileBonus(S, 'parliamentarism') / 0.25, INITIATIVE_CHANCE_MIN, INITIATIVE_CHANCE_MAX);
    return {yes: c.yes, no: c.no, abstain: c.abstain, present: c.present, eligible: c.eligible, club_votes: c.club_votes, chance: chance};
  }
  function senateView(Q) {
    const S = Q.S, held = senatePending(S);
    for (const key of ['intro', 'override_title', 'override_line', 'accept_title', 'accept_line']) Q['pl_sen_' + key] = '';
    if (!held) return null;
    const law = INITIATIVE_BY_ID[held.id], name = '„' + lawName(law) + '”', who = senateClub(held.largest), o = senateOverride(Q, held);
    const rule = L('the Sejm needs 55 per cent of those voting', 'Sejm potrzebuje do tego 55 procent głosów');
    const largestGain = L(who + ' appreciates the concession (+' + SENATE_LARGEST_RELATION + ').', who + ' docenia ustępstwo (+' + SENATE_LARGEST_RELATION + ').');
    if (held.kind === 'amend') {
      Q.pl_sen_intro = L('The Senate, where ' + who + ' has the most seats, has returned our law ' + name + ' with amendments: it wants ' + variantWords(law, held.target) + '. The Sejm accepts the amendments by a simple majority or rejects them by 55 per cent of those voting.',
        'Senat, w którym najwięcej mandatów ma ' + who + ', zwrócił naszą ustawę ' + name + ' z poprawkami: chce wersji ' + variantWords(law, held.target) + '. Sejm przyjmuje poprawki zwykłą większością albo odrzuca je większością 55 procent głosów.');
      Q.pl_sen_override_title = L('We reject the amendments of the Senate', 'Odrzucamy poprawki Senatu');
      Q.pl_sen_override_line = costLine(0) + L(IF_TODAY[0] + 'the law in our version ', IF_TODAY[1] + 'ustawa w naszej wersji ') + chanceWords(o.chance) + L('; ' + rule + '. ', '; ' + rule + '. ') +
        L('If the vote fails, the law takes effect in the version of the Senate.', 'Jeśli głosowanie się nie uda, ustawa wejdzie w życie w wersji Senatu.');
      Q.pl_sen_accept_title = L('We accept the amendments of the Senate', 'Przyjmujemy poprawki Senatu');
      Q.pl_sen_accept_line = costLine(0) + L('The law takes effect at once in the version of the Senate, without the risk of a defeat in the Sejm. ', 'Ustawa wchodzi w życie od razu w wersji Senatu, bez ryzyka porażki w Sejmie. ') +
        largestGain + effectsSentence(S, billAdjust(S, SENATE_ACCEPT_EFFECTS, null, 'senate'), ' ');
    } else {
      Q.pl_sen_intro = L('The Senate, where ' + who + ' has the most seats, has rejected our law ' + name + ', which the Sejm passed. The Sejm may pass it again, but it needs 55 per cent of those voting.',
        'Senat, w którym najwięcej mandatów ma ' + who + ', odrzucił naszą ustawę ' + name + ', uchwaloną przez Sejm. Sejm może ją uchwalić ponownie, ale potrzebuje do tego 55 procent głosów.');
      Q.pl_sen_override_title = L('We pass the law again in the Sejm', 'Uchwalamy ustawę ponownie w Sejmie');
      Q.pl_sen_override_line = costLine(0) + L(IF_TODAY[0] + 'the law ', IF_TODAY[1] + 'ustawa ') + chanceWords(o.chance) + L('; ' + rule + '. ', '; ' + rule + '. ') +
        L('If the vote fails, the law does not take effect.', 'Jeśli głosowanie się nie uda, ustawa nie wejdzie w życie.');
      Q.pl_sen_accept_title = L('We give up the law', 'Rezygnujemy z ustawy');
      Q.pl_sen_accept_line = costLine(0) + L('We do not risk a defeat in the Sejm, and the bill may come back in the next chapter. ', 'Nie ryzykujemy porażki w Sejmie, a projekt może wrócić w następnym rozdziale. ') +
        largestGain + effectsSentence(S, billAdjust(S, SENATE_DROP_EFFECTS, null, 'senate'), ' ');
    }
    return held;
  }
  const senateStatus = (Q, choice) => (senateDue(Q) && ['override', 'accept'].indexOf(choice) >= 0 ? OK : no(''));
  // The law takes effect in the variant i, as after the vote of the Sejm (initiativeResolve).
  function senateEnact(Q, held, index, counts) {
    const S = Q.S, law = INITIATIVE_BY_ID[held.id], v = law.variants[index], record = lawCardRecord(S, law.id), t = Q.time;
    const full = index === held.index;
    const flags = full ? held.flags.slice() : (v.flags || []).slice();
    const bill = submitLaw(Q, {kind: 'initiative', title: law.name[0] + ' (' + v.name[0] + ')', sponsor: held.sponsor, pps_vote: 'yes', programme: v.programme,
      flags: flags, variant: v.key, initiative: {id: law.id, raise: full && !!held.raise, deal: full ? held.deal : null}, counts: counts});
    if (bill.status !== 'enacted') return '';
    bill.senate = held.kind === 'amend' ? (full ? 'amendments_rejected' : 'amended') : 'overruled';
    const level = full && held.raise ? 'full' : variantLevel(law, v.key);
    record.level = record.level === 'full' ? 'full' : level;
    record.history.push({t: t, kind: 'enacted', variant: v.key, law_id: bill.id, deal: full ? held.deal : null, senate: true});
    rules.seedProfile(Q, 'parliamentarism', 2, 'enacted:' + law.id);
    const effect = lastInitiativeText;
    lastInitiativeText = '';
    return L('The law is in force from this month. ', 'Ustawa obowiązuje od tego miesiąca. ') + effect +
      (level === 'limited' ? ' ' + L('Its full version can come in a later chapter.', 'Jej pełna wersja może przyjść w następnym rozdziale.') : '');
  }
  function senateChoose(Q, choice) {
    if (!senateStatus(Q, choice).available) throw new Error('senateChoose: ' + choice + ' is not open');
    const S = Q.S, held = senatePending(S), law = INITIATIVE_BY_ID[held.id], t = Q.time, cause = 'senate:' + law.id + ':' + choice + ':t' + t;
    const record = lawCardRecord(S, law.id), who = senateClub(held.largest);
    // The counts of the first vote of the Sejm: the law passed the Sejm, only the Senate stood in the way.
    const first = Object.assign({}, held.counts);
    let text = '';
    held.status = 'done';
    held.choice = choice;
    held.resolved_at = t;
    if (choice === 'override') {
      const o = senateOverride(Q, held);
      const passed = rules.roll(S, cause) < o.chance;
      held.overridden = passed;
      const tally = L(o.yes + ' MPs for, ' + o.no + ' against, ' + o.abstain + ' abstaining', 'za ' + o.yes + ' posłów, przeciw ' + o.no + ', wstrzymało się ' + o.abstain);
      if (passed) {
        text = (held.kind === 'amend' ? L('The Sejm rejects the amendments of the Senate: ', 'Sejm odrzucił poprawki Senatu: ') : L('The Sejm passes the law again: ', 'Sejm ponownie uchwalił ustawę: ')) +
          tally + '. ' + senateEnact(Q, held, held.index, first);
      } else if (held.kind === 'amend') {
        text = L('The Sejm does not reach 55 per cent of those voting, so the amendments of the Senate stay: ', 'Sejm nie zebrał 55 procent głosów, więc poprawki Senatu zostają: ') + tally + '. ' +
          senateEnact(Q, held, held.target, first);
      } else {
        record.history.push({t: t, kind: 'rejected', senate: true});
        text = L('The Sejm does not reach 55 per cent of those voting, and the law does not take effect: ', 'Sejm nie zebrał 55 procent głosów i ustawa nie wchodzi w życie: ') + tally + '. ' +
          L('This bill does not come back in this chapter.', 'W tym rozdziale ta ustawa już nie wróci.');
      }
      text = text.trim();
    } else {
      const list = billAdjust(S, held.kind === 'amend' ? SENATE_ACCEPT_EFFECTS : SENATE_DROP_EFFECTS, null, 'senate');
      billApply(Q, list, cause);
      if (held.largest && held.largest !== 'pps') relation(Q, held.largest, SENATE_LARGEST_RELATION, cause);
      const gain = held.largest && held.largest !== 'pps' ? ' ' + L(who + ' appreciates the concession (+' + SENATE_LARGEST_RELATION + ').', who + ' docenia ustępstwo (+' + SENATE_LARGEST_RELATION + ').') : '';
      if (held.kind === 'amend') {
        text = L('The Sejm accepts the amendments of the Senate. ', 'Sejm przyjął poprawki Senatu. ') + senateEnact(Q, held, held.target, first) + gain + effectsSentence(S, list, ' ');
      } else {
        record.history.push({t: t, kind: 'withdrawn', senate: true});
        text = L('PPS gives up the law; the bill may come back in the next chapter.', 'PPS rezygnuje z ustawy; projekt może wrócić w następnym rozdziale.') + gain + effectsSentence(S, list, ' ');
      }
    }
    S.history.actions.push({t: t, action_id: 'event.senate_return.' + choice, cost_t: 0});
    Q.pl_sen_result = text;
    return held;
  }

  // ---- The page „Poza Sejmem” after the vote (decision 1A): the roads of the card and „Nie robimy nic więcej”. ------------------------
  function billAfterView(Q) {
    const S = Q.S, after = S ? initiativeState(S).after : null;
    const id = after && after.t === Q.time && !after.passed ? after.id : '';
    Q.pl_iv_id = id;
    // Z — 1.92 (decision 9A): the page „Poza Sejmem” follows a rejected or withdrawn bill only; a passed one ends the card.
    Q.pl_iv_open = id ? 1 : 0;
    // Z — 1.92 (decision 8A): a bill with a majority goes from the filing straight to its result, so the result page carries the sentence of
    // the filing; after a debate page it stood there already.
    Q.pl_iv_filed_top = Q.pl_iv_filed === 1 && Q.pl_iv_forced === 1 ? 1 : 0;
    for (const key of ['o0', 'o1', 'o2']) {
      const opt = id ? outsideOf(id, key, S) : null, shown = !!opt && outsideShown(Q, id, key, 'after');
      Q['pl_iv_' + key + '_show'] = shown ? 1 : 0;
      Q['pl_iv_' + key + '_title'] = shown ? roadTitle(Q, id, opt) : '';
      Q['pl_iv_' + key + '_line'] = shown ? outsideLine(Q, id, opt, 'after') : '';
      Q['pl_iv_' + key + '_why'] = shown ? billOutsideStatus(Q, id, key, 'after').reason || '' : '';
    }
    Q.pl_iv_after = id && ['o0', 'o1', 'o2'].some(key => Q['pl_iv_' + key + '_show']) ?
      L('Outside the Sejm we can still act.', 'Poza Sejmem możemy jeszcze działać.') : '';
  }
  function billNothing(Q) {
    const S = Q.S, after = initiativeState(S).after;
    if (after) lawCardRecord(S, after.id).history.push({t: Q.time, kind: 'after_nothing'});
    initiativeState(S).after = null;
    return L('PPS does nothing more in this matter.', 'PPS nie robi w tej sprawie nic więcej.');
  }

  // ---- Government cards (17.11; catalogue 8.1–8.11, 8.13, 8.16) -------------------------------------

  const CARDS = Object.freeze({
    labor_rights: {portfolios: ['labor'], options: ['inspection', 'collective', 'derogation']},
    // Z — 0.94 (decisions of 24 X 2026): “Benefits and Insurance” — benefits, the old-age insurance and the cut; no focused variant.
    social_welfare: {portfolios: ['labor'], options: ['expand', 'insurance', 'limit', 'state_insurance']},
    // Z — 0.93 (decision 3A of 24 X 2026): one Treasury card, “Taxes and Loans”, with five instruments; the wealth tax, the broader
    // base, the customs duties, the cut of the benefit (the Labour card has it) and the better collection left the card.
    // Z — 2.45: one option „Podnieś podatki” with a page of four taxes (TAX_OPTIONS).
    finance_package: {portfolios: ['finance'], options: ['progressive', 'broad', 'land_tax', 'indirect', 'loan', 'emission', 'admin_cuts']},
    currency_stabilisation: {portfolios: ['finance'], options: ['rapid_cuts', 'protected', 'gradual']},
    investment_fund: {portfolios: ['finance', 'economic'], options: ['public', 'banks', 'cooperative']},
    // Z — 0.94: orders and the two ways of a plant in difficulty — a rescue or public control; the general credit is the investment
    // card's and the representation in a public plant became the law on works councils.
    industrial_policy: {portfolios: ['economic'], options: ['orders', 'rescue', 'public_control', 'halt_orders']},
    economic_democracy: {portfolios: ['economic'], options: ['works_councils', 'cooperative_credit', 'socialise_mining']},
    // An event card of Industry and Trade: the customs war with Germany from June 1925, one decision (customsWarAvailable).
    customs_war: {portfolios: ['economic'], options: ['retaliation', 'new_markets', 'concessions']},
    public_works: {portfolios: ['labor'], options: ['employment', 'infrastructure', 'housing', 'gdynia']},
    // Z — 0.97 (decision 1 of the sketch of 7 XI 2026): the preference for Polish settlers is the third option instead of the
    // page of access to land, and the expropriation without compensation (always blocked in this chapter) left the card.
    land_program: {portfolios: ['agriculture'], options: ['compensated', 'accelerated', 'settlers', 'bank_credit', 'german_estates']},
    agriculture_development: {portfolios: ['agriculture'], options: ['advisory', 'consolidation', 'cooperative_processing_sales', 'farm_aid_cuts']},
    education_program: {portfolios: ['education'], options: ['rural_access', 'urban_worker_adult_access', 'secular', 'delay_schools']},
    minority_school_rights: {portfolios: ['education'], options: ['own_language', 'agreed_bilingual', 'polish_dominance']},
    // Z — 1.00 (decisions 1A–2A of 7 XI 2026): the amnesty, the jury courts and the legal advice; the democratic guarantees stay in
    // the constitutional debate and the review of a named abuse left the card. The card „Prawo i rodzina”.
    justice_policy: {portfolios: ['justice'], options: ['amnesty', 'jury', 'legal_aid', 'court_savings']},
    family_law: {portfolios: ['justice'], options: ['civil_marriage', 'women_rights']},
    // Stage 7: cards 12 and 14 of 17.11 (catalogue 8.12, 8.14); the agreement with Piłsudski (card 15) is PolishSecurity's.
    // Z — 0.99 (the sketch of 7 XI 2026): three permanent cards of the Interior with three permanent options each.
    // Z — 1.62 (decision P1A): the training of the police left the card.
    // Z — 2.04 (decision 13A of 20 XII 2026): the training and promotions in the police come back from chapter III, where the trust of the police counts.
    internal_security: {portfolios: ['interior'], options: ['prosecute', 'protect', 'training', 'police_cuts']},
    minorities_kresy: {portfolios: ['interior'], options: ['official_languages', 'self_government', 'border']},
    civil_liberties: {portfolios: ['interior'], options: ['press_freedom', 'assembly', 'squads']},
    // Z — 1.02 (the user's decisions of 7 XI 2026, as the German Military Policy): three permanent options.
    military_policy: {portfolios: ['reichswehr'], options: ['raise_spending', 'cut_spending', 'promote_officers', 'arms_factories']},
    // Z — 0.97: the card Culture and Science instead of “Wawel or the Royal Castle” — the restoration of Wawel and then of the
    // Royal Castle, the support of the universities and the public radio.
    heritage_restoration: {portfolios: ['education'], options: ['heritage', 'science', 'radio']},
  });
  // Z — 1.59 (decision 1A of 4 XII 2026 and the user's extra pairs): the options of the ministry cards that a pair of working poles opens.
  const PAIR_OPTIONS = Object.freeze({'public_works.gdynia': ['nationalism', 'etatism'], 'social_welfare.state_insurance': ['etatism', 'reformism'],
    'military_policy.arms_factories': ['etatism', 'militarism'], 'land_program.bank_credit': ['etatism', 'worker_peasant'],
    'land_program.german_estates': ['radicalism', 'nationalism']});
  const POLE_NAMES = Object.freeze({nationalism: ['Nationalism', 'Nacjonalizm'], etatism: ['Etatism', 'Etatyzm'], reformism: ['Reformism', 'Reformizm'],
    militarism: ['Militarism', 'Militaryzm'], worker_peasant: ['The worker-peasant alliance', 'Sojusz robotniczo-włościański'], radicalism: ['Radicalism', 'Radykalizm']});
  // Z — 2.02 (the user's decision of 20 XII 2026): in chapter III our cabinet may bring one state institution of social insurance without the
  // pair of etatism and reformism (PL-CARDS-2.02).
  const stateInsuranceOurs = S => !!S && rules.chapterNumber(S) >= 3 && !!S.cabinet && !S.cabinet.sanacja && S.cabinet.pps_mode === 'member' &&
    !rules.pairActive(S, 'etatism', 'reformism');
  function pairOptionStatus(S, cardId, option) {
    const pair = PAIR_OPTIONS[cardId + '.' + option];
    if (!pair || rules.pairActive(S, pair[0], pair[1])) return OK;
    if (cardId + '.' + option === 'social_welfare.state_insurance' && stateInsuranceOurs(S)) return OK;
    return no(L('Only with the characteristics ' + POLE_NAMES[pair[0]][0] + ' and ' + POLE_NAMES[pair[1]][0] + '.',
      'Tylko przy charakterystykach „' + POLE_NAMES[pair[0]][1] + '” i „' + POLE_NAMES[pair[1]][1] + '”.'));
  }
  const pairOptionShown = (Q, cardId, option) => !!(Q.S && pairOptionStatus(Q.S, cardId, option).available);

  // Z — 0.66 (decision 2A of 7 X 2026): every government card is marked with its ministry — a badge on the card in the hand
  // and a first line on its page. The scenes of the cards (the Treasury family has two since decision 1A: taxes, and the
  // loan, savings and emission) and, for the agreement with Piłsudski of PolishSecurity, its portfolio.
  const CARD_SCENES = Object.freeze({polish_gov_labor_rights: 'labor_rights', polish_gov_social_welfare: 'social_welfare',
    polish_gov_finance: 'finance_package', polish_gov_currency: 'currency_stabilisation',
    polish_gov_investment: 'investment_fund', polish_gov_industry: 'industrial_policy', polish_gov_public_works: 'public_works',
    polish_gov_land: 'land_program', polish_gov_agriculture: 'agriculture_development', polish_gov_education: 'education_program',
    polish_gov_minority_schools: 'minority_school_rights', polish_gov_justice: 'justice_policy', polish_gov_interior: 'internal_security',
    polish_gov_military: 'military_policy', polish_gov_heritage: 'heritage_restoration', polish_gov_economic_democracy: 'economic_democracy',
    polish_gov_customs_war: 'customs_war', polish_gov_kresy: 'minorities_kresy', polish_gov_liberties: 'civil_liberties', polish_gov_family: 'family_law'});
  const SCENE_PORTFOLIOS = Object.freeze({polish_gov_pils_agreement: Object.freeze(['reichswehr'])});
  // Z — 2.27: the card „Sprawy zagraniczne” belongs to our premier, not to a ministry (its rules are in PolishForeign).
  const PREMIER_SCENE = 'polish_gov_foreign', premierLabel = () => L('The premier', 'Premier');
  const PORTFOLIO_BADGE_PL = Object.freeze({labor: 'Praca', interior: 'Sprawy Wewnętrzne', finance: 'Skarb', economic: 'Przemysł i Handel',
    justice: 'Sprawiedliwość', agriculture: 'Rolnictwo', reichswehr: 'Sprawy Wojskowe', education: 'Oświata', foreign: 'Sprawy Zagraniczne'});

  // The ministry of a card: of the portfolios that open it, the one PPS holds, otherwise the first; null for other scenes.
  function ministryOf(Q, sceneId) {
    const portfolios = SCENE_PORTFOLIOS[sceneId] || (CARD_SCENES[sceneId] ? CARDS[CARD_SCENES[sceneId]].portfolios : null);
    if (!portfolios) return null;
    const S = Q && Q.S;
    return portfolios.filter(key => S && ppsHolds(S, key))[0] || portfolios[0];
  }

  function ministryBadge(Q, sceneId) {
    if (sceneId === PREMIER_SCENE) return premierLabel();
    const key = ministryOf(Q, sceneId);
    return key ? L(PORTFOLIO_SHORT[key], PORTFOLIO_BADGE_PL[key]) : '';
  }

  // Z — 0.77 (decision 2A of 8 X 2026): the first line of the card is a printed label of its ministry, bold red small capitals
  // (game.css .pl-ministry-label), not an italic sentence.
  function ministryLine(Q, sceneId) {
    const key = ministryOf(Q, sceneId);
    const label = sceneId === PREMIER_SCENE ? premierLabel() : key ? L(PORTFOLIO_SHORT[key] + ' ministry', 'Resort ' + PORTFOLIO_SHORT_PL[key]) : '';
    return label ? '<span class="pl-ministry-label">' + label + '</span>' : '';
  }

  // Z — 0.77 (decision 5A of 8 X 2026): what PPS can do about the overdue promise of an open warning or ultimatum, for the card
  // of the answer to a partner: which card prepares it, who holds that ministry and how far its project is. titleOf(sceneId)
  // gives the title of a card in the language of the page.
  function promiseRemedy(Q, o, titleOf) {
    const S = Q.S, type = PROJECT_TYPES[o.required_project];
    if (!type) {
      return o.required_military ? L('The cabinet carries out the compromise with Piłsudski itself at its next review, if Piłsudski accepts a military ' +
        'function under civilian control.', 'Kompromis z Piłsudskim przeprowadza sam rząd: w ciągu kilku miesięcy zaproponuje mu stanowisko w wojsku, ' +
        'podległe ministrowi.') : '';
    }
    const portfolio = o.portfolio || type.portfolios[0];
    const holder = S.cabinet && S.cabinet.status === 'active' ? S.cabinet.portfolios[portfolio] : null;
    const sceneId = Object.keys(CARD_SCENES).filter(id => CARD_SCENES[id] === type.card)[0];
    const title = (sceneId && titleOf && titleOf(sceneId)) || projectName(o.required_project);
    const ministry = L('the ' + PORTFOLIO_SHORT[portfolio] + ' ministry', 'resort ' + PORTFOLIO_SHORT_PL[portfolio]);
    const Ministry = L('The ' + PORTFOLIO_SHORT[portfolio] + ' ministry', 'Resort ' + PORTFOLIO_SHORT_PL[portfolio]);
    const variants = (o.required_variants || []).map(variantName).join(L(' or ', ' albo '));
    const matching = projectsOf(S, o.required_project, p => !o.required_variants || o.required_variants.indexOf(p.variant) >= 0);
    const status = ['operating', 'completed', 'executing', 'prepared'].filter(st => matching.some(p => p.status === st))[0] || null;
    const done = o.required_stage === 'completed' ? L('when it is completed', 'gdy zostanie ukończony') : L('when it starts operating', 'gdy zacznie działać');
    let step;
    if (status === 'executing') {
      step = L('Its project is being carried out; the promise is met ' + done + '.', 'Projekt jest w realizacji; obietnica spełni się, ' + done + '.');
    } else if (status === 'prepared') {
      step = L('Its law was refused: file it again with the card “' + title + '” when the Sejm has changed.', 'Sejm odrzucił jego ustawę: zgłoś ją ponownie kartą „' + title + '”, gdy układ w Sejmie się zmieni.');
    } else if (status) {
      step = L('Its project already runs; the promise is counted at the next settlement.', 'Projekt już działa; obietnica zostanie zaliczona w przyszłym miesiącu.');
    } else {
      step = L('The project is launched with the card “' + title + '” (' + ministry + (variants ? ', variant: ' + variants : '') + ').',
        'Projekt uruchamia się kartą „' + title + '” (' + ministry + (variants ? ', wariant: ' + variants : '') + ').');
    }
    const holderName = holder === 'expert' ? L('a non-party expert', 'bezpartyjny fachowiec') : holder ? government.describeParty(holder) : '';
    const who = holder === 'pps' ? L(Ministry + ' is held by PPS, so it is in our hands. ', Ministry + ' trzyma PPS, więc to w naszych rękach. ') :
      holder ? L(Ministry + ' is held by ' + holderName + ', so it is that ministry’s task, not ours; we can press, ask for more time or leave. ',
        Ministry + ' trzyma ' + holderName + ', więc to zadanie tego resortu, nie nasze; możemy naciskać, prosić o czas albo wyjść. ') : '';
    return who + step;
  }

  function responseRemedy(Q, titleOf) {
    const promises = government.responsePromises(Q), parts = [], seen = [];
    for (const o of promises) {
      const key = o.required_project || o.required_military || o.topic;
      if (seen.indexOf(key) >= 0) continue;
      seen.push(key);
      const text = promiseRemedy(Q, o, titleOf);
      if (text) parts.push(text);
    }
    if (!promises.length) return '';
    parts.push(L('Or ask the partner for three more months (the conditions are under that option).',
      'Można też poprosić partnera o trzy miesiące więcej (warunki są przy tej opcji).'));
    return '<strong>' + L('How to put it right.', 'Jak to naprawić.') + '</strong> ' + parts.join(' ');
  }

  // Z — 2.45 (point 1 of the approved proposal of 1 I 2027): a ministry card does not come when none of its reforms can be chosen; in 2.44 it was so
  // in every second month of our cabinets. A step of our plan on the crisis or the reform of the schools keeps it, the cuts count only with an
  // empty budget, and a derogation from the eight hours only when the industrialists are displeased.
  const CUT_OPTIONS = Object.freeze(['admin_cuts', 'limit', 'halt_orders', 'farm_aid_cuts', 'delay_schools', 'court_savings', 'police_cuts', 'cut_spending']);
  function reformOpen(Q, cardId) {
    const S = Q.S, security = securityModule();
    if (security && security.crisisStepDue && security.crisisStepDue(Q, cardId)) return true;
    if (cardId === 'education_program' && security && security.schoolReformDue && security.schoolReformDue(Q)) return true;
    return CARDS[cardId].options.some(option => {
      if (CUT_OPTIONS.indexOf(option) >= 0 && S.economy.budget > 1e-9) return false;
      if (option === 'derogation' && S.economy.business_state === 'quiet') return false;
      return optionStatus(Q, cardId, option, {adviser: true}).available;
    });
  }
  const cardAvailable = (Q, cardId) => cardOpen(Q, cardId) && reformOpen(Q, cardId);

  // The card is in the pool only with the right access (17.11): PPS holds one of its portfolios in an
  // active cabinet; stabilisation also needs a financial crisis or an existing project.
  function cardOpen(Q, cardId) {
    const S = Q.S, card = CARDS[cardId];
    if (!S || !card || S.chapter.status === 'ended' || government.formationPending(Q)) return false;
    if (!ppsHoldsAny(S, card.portfolios)) return false;
    // Z — 1.04 (decision 4A of the event audit, 7 XI 2026): the crisis is decided on its event; the card comes only after it — when
    // the reform was postponed or PPS took the Treasury later — and not while the reform is under way, so the same choice is never
    // offered in two places at once.
    if (cardId === 'currency_stabilisation') {
      const reform = currencyProject(S);
      return financialCrisis(S) && stabilizationAnswered(S) && !(reform && !preparedProject(reform));
    }
    if (cardId === 'customs_war') return customsWarOpen(S, Q.time);
    // Z — 1.93 (the user's note of 13 XII 2026, „To po cholerę ta karta?”): the card of the cheaper credit is not dealt while its programme
    // runs (all its options would be closed); it comes back when the year is over. A programme prepared but not launched keeps the card.
    if (cardId === 'investment_fund') {
      const credit = currentCredit(S);
      // Z — 1.98: the card stays while a step of our plan on the crisis is due on it (PolishSecurity.crisisStepDue).
      const security = securityModule();
      return !(credit && !preparedProject(credit)) || !!(security && security.crisisStepDue && security.crisisStepDue(Q, cardId));
    }
    return true;
  }

  // ---- Z — 2.45 (point 5 of the approved proposal of 1 I 2027; PL-CARDS-2.45): the answers to the strike of capital ---------------------------
  // The event „Fabryki stają”. A settlement ends the strike: for a year we promise no new taxes on the rich and no factory taken over, and a broken
  // promise brings the strike back. With our ministers the state can keep a part of the plants working for a year. Game values (P).
  const CAPITAL_ANSWERS = Object.freeze({
    settle: Object.freeze({lewica: 8, trust: -2}),
    state: Object.freeze({budget: 2, business: 5, right: 10}),
    hold: Object.freeze({lewica: -3})});
  const capitalDue = Q => {
    const S = Q && Q.S;
    return !!S && !!S.economy && S.chapter.status !== 'ended' && !government.formationPending(Q) && !Q.sejm_election_in_progress && economy.capitalDueAt(S, Q.time);
  };
  const capitalBelievers = (E, t) => !E.capital_deal || !E.capital_deal.broken_at || t - E.capital_deal.broken_at >= economy.CAPITAL.deal;
  function capitalStatus(Q, choice) {
    if (!capitalDue(Q) || !CAPITAL_ANSWERS[choice]) return no('');
    const S = Q.S;
    if (choice === 'settle' && !capitalBelievers(S.economy, Q.time)) return no(L('The industrialists do not believe us, because we broke the last settlement.',
      'Przemysłowcy nam nie wierzą, bo złamaliśmy poprzednią ugodę.'));
    if (choice === 'state') {
      if (S.cabinet.pps_mode !== 'member') return no(L('We have no ministers in this cabinet.', 'Nie mamy ministrów w tym rządzie.'));
      if (S.economy.budget - CAPITAL_ANSWERS.state.budget < DEFICIT_FLOOR - 1e-9) return no(L('There is no money left for it: the budget would fall too deep below the line.',
        'Na to nie ma już pieniędzy: deficyt budżetu byłby zbyt duży.'));
    }
    return OK;
  }
  function capitalView(Q) {
    const S = Q.S, A = CAPITAL_ANSWERS, ours = S.cabinet.pps_mode === 'member', again = S.economy.capital.asked_at !== null, signed = n => (n > 0 ? '+' : '−') + Math.abs(n);
    Q.pl_fh_intro = (again ? L('The industrialists are still withholding investment, because they are displeased with ', 'Przemysłowcy nadal wstrzymują inwestycje, bo są niezadowoleni z ') :
      L('The industrialists are withholding investment, because they are displeased with ', 'Przemysłowcy wstrzymują inwestycje, bo są niezadowoleni z ')) +
      (ours ? L('our policy. ', 'naszej polityki. ') : L('the policy of the cabinet we support. ', 'polityki rządu, który popieramy. ')) +
      L('The factories cut their output and dismiss people, and unemployment rises every month.', 'Fabryki ograniczają produkcję i zwalniają ludzi, a bezrobocie z każdym miesiącem rośnie.');
    Q.pl_fh_member = ours ? 1 : 0;
    Q.pl_fh_settle_line = L('Cost: 0 resources. We promise that for a year we will not raise the taxes on the rich or take over any factory, and the industrialists resume investment. The discontent of the Left of PPS rises (' + signed(A.settle.lewica) +
      '), and the workers trust us less (' + signed(A.settle.trust) + '). If we break the promise, the factories will halt again.',
      'Koszt: 0 jednostek środków. Obiecujemy, że przez rok nie podniesiemy podatków od bogatych i nie przejmiemy żadnej fabryki, a przemysłowcy wznawiają inwestycje. Niezadowolenie Lewicy PPS wzrasta (' + signed(A.settle.lewica) +
      '), a robotnicy mniej nam ufają (' + signed(A.settle.trust) + '). Jeśli złamiemy obietnicę, fabryki znów staną.');
    Q.pl_fh_settle_why = capitalStatus(Q, 'settle').reason;
    Q.pl_fh_state_line = L('Cost: ' + A.state.budget + ' units of the state budget. For a year the state pays for orders, so a part of the dismissed go back to work. The displeasure of the industrialists (' + signed(A.state.business) +
      ') and the anger of the right (' + signed(A.state.right) + ') rise, and private investment still stands still.',
      'Koszt: ' + A.state.budget + ' jednostki budżetu państwa. Państwo przez rok płaci za zamówienia, więc część zwolnionych wraca do pracy. Niezadowolenie przemysłowców (' + signed(A.state.business) + ') i wzburzenie prawicy (' + signed(A.state.right) +
      ') wzrastają, a prywatne inwestycje nadal stoją.');
    Q.pl_fh_state_why = capitalStatus(Q, 'state').reason;
    Q.pl_fh_hold_line = L('Cost: 0 resources. The discontent of the Left of PPS falls (' + signed(A.hold.lewica) + '), but unemployment keeps rising. In a year we will come back to this matter.',
      'Koszt: 0 jednostek środków. Niezadowolenie Lewicy PPS spada (' + signed(A.hold.lewica) + '), ale bezrobocie dalej rośnie. Za rok wrócimy do tej sprawy.');
  }
  function capitalChoose(Q, choice) {
    const status = capitalStatus(Q, choice);
    if (!status.available) throw new Error('capitalChoose: ' + choice + ': ' + status.reason);
    const S = Q.S, E = S.economy, t = Q.time, A = CAPITAL_ANSWERS[choice], cause = 'strike_of_capital:' + choice + ':t' + t;
    if (A.lewica) government.factionReaction(Q, 'lewica', {dissent: A.lewica}, {id: cause, kind: 'strike_of_capital', reverse: null});
    S.history.reasons.push({t: t, kind: 'strike_of_capital', choice: choice});
    if (choice === 'settle') {
      economy.investmentReturns(E);
      E.capital_deal = {t: t, until: t + economy.CAPITAL.deal, broken_at: null};
      if (electorate.hasCells(S)) { electorate.changeCells(S, cell => cell.class_id === 'workers', {trust_pps: A.trust}); electorate.writeClassMirrors(Q); }
      return result(Q, L('We come to terms with the industrialists. The factories start working again, and for a year we neither raise the taxes on the rich nor take over any factory.',
        'Zawieramy ugodę z przemysłowcami. Fabryki ruszają, a my przez rok nie podnosimy podatków od bogatych i nie przejmujemy żadnej fabryki.'));
    }
    E.capital.asked_at = t;
    if (choice === 'hold') return result(Q, L('We do not give way. The factories still stand idle, and their owners wait for us to weaken.', 'Nie ustępujemy. Fabryki dalej stoją, a ich właściciele czekają, aż osłabniemy.'));
    economy.changePool(S, -A.budget, t, cause, 'Orders of the state for the halted factories', 'Zamówienia państwa dla fabryk, które stanęły');
    E.state_plants_until = t + economy.CAPITAL.works_months;
    rules.seedProfile(Q, 'etatism', ETATISM.great, cause);
    economy.changeBusinessPressure(S, A.business, cause, t, 'state_plants');
    if (politicsModule()) politicsModule().rightMobilise(Q, A.right, cause);
    return result(Q, L('The state places orders and pays the wages in a part of the halted factories. Their owners protest against it.', 'Państwo składa zamówienia i płaci robotnikom w części fabryk, które stanęły. Ich właściciele protestują.'));
  }
  // What breaks the settlement: a tax on the rich by a bill or a ministry of PPS, or a factory or the mines taken over by its bill, its ministry or its
  // plan. A tax of the cabinet that was already before the Sejm when PPS settled does not break it.
  function capitalBreach(S, since) {
    const ours = b => b.sponsor === 'pps' || b.pps_vote === 'yes', security = securityModule();
    return (S.economy.policies || []).some(p => PROPERTY_RIGHT[p.kind] && p.sponsor === 'pps' && p.status !== 'cancelled' && p.starts_at >= since) ||
      ((S.parliament && S.parliament.laws) || []).some(b => b.kind === 'public_control' && ours(b) && b.status !== 'rejected' && b.submitted_t >= since) ||
      projectsOf(S, 'mining_socialisation', p => p.sponsor === 'pps' && p.authorized && typeof p.started_at === 'number' && p.started_at >= since).length > 0 ||
      !!(security && security.takeoverSince && security.takeoverSince(S, since));
  }
  // Once a month, before the economy.
  function capitalSettle(Q, t) {
    const S = Q.S, deal = S.economy.capital_deal;
    if (deal && economy.dealRuns(S.economy, t) && capitalBreach(S, deal.t)) economy.breakDeal(S, t);
  }

  // ---- The customs war with Germany (Z — 0.94; an event card of Industry and Trade) ------------------------------------

  // H: in June 1925 Germany closed its market to Polish coal when the duty-free quota of the Geneva convention of 1922 ended;
  // Poland answered with bans on imports (HISTORICAL_SOURCES.md, PL-GOV-CARDS-0.94). In the game the war is the fall of credit
  // and output of VI 1925 – VII 1926 (SCENARIO_SHOCKS). One decision of PPS while it holds Industry and Trade (P).
  const CUSTOMS_WAR_FROM = T(1925, 6), CUSTOMS_WAR_TO = T(1926, 7);
  const customsWarOpen = (S, t) => t >= CUSTOMS_WAR_FROM && t < CUSTOMS_WAR_TO && !(S.economy.customs_war && S.economy.customs_war.decided_at !== undefined);
  const CUSTOMS_WAR = Object.freeze({
    retaliation: {price: 1, price_months: 2, output: 0.2, months: 6},
    new_markets: {cost: 2, output: 0.2, months: 6},
    concessions: {credit: -6, months: 6, zln: -8},
  });

  function customsWarChoose(Q, option) {
    const S = Q.S, E = S.economy, t = Q.time, w = CUSTOMS_WAR[option];
    E.customs_war = {decided_at: t, option: option};
    if (w.price) economy.addShock(E, {id: 'customs_war:price', channel: 'price', value: w.price, starts_at: t, ends_at: t + w.price_months});
    if (w.output) economy.addShock(E, {id: 'customs_war:output', channel: 'output', value: w.output, starts_at: t, ends_at: t + w.months});
    if (w.credit) economy.addShock(E, {id: 'customs_war:credit', channel: 'credit', value: w.credit, starts_at: t, ends_at: t + w.months});
    if (w.cost) economy.changePool(S, -profilePrice(S, null, w.cost, 'pps'), t, 'customs_war:new_markets', 'Subsidies for coal sent to new markets', 'Dopłaty do węgla wysyłanego na nowe rynki');
    if (w.zln) government.changeRelation(Q, 'zln', w.zln, 'customs_war:concessions');
    S.history.reasons.push({t: t, kind: 'customs_war', option: option});
    return {
      retaliation: L('Poland answers with retaliatory duties: the home market is kept for home industry, and prices rise for two months.',
        'Polska odpowiada cłami odwetowymi: rynek wewnętrzny zostaje dla krajowego przemysłu, a ceny rosną przez dwa miesiące.'),
      new_markets: L('The state pays for coal sent to new markets over the sea: it costs ' + unitsText(w.cost) + '; the fall of output is halved.',
        'Państwo dopłaca do węgla wysyłanego na nowe rynki przez morze: kosztuje to ' + unitsText(w.cost) + '; spadek produkcji słabnie o połowę.'),
      concessions: L('The cabinet makes concessions to Germany: trade and credit recover sooner, and the National Democrats accuse it of weakness.',
        'Rząd idzie na ustępstwa wobec Niemiec: handel i kredyt szybciej odbijają, a endecja oskarża rząd o uległość.'),
    }[option];
  }

  // Z — 1.01 (decision 2A, as in the German original): a decision of a ministry needs its price in the pool; it never makes a
  // deficit by itself.
  const unitsText = n => L(num(n) + (n === 1 ? ' budget unit' : ' budget units'), num(n) + ' ' + rules.plural(n, 'jednostkę', 'jednostki', 'jednostek') + ' budżetu');
  // Z — 1.07: the price a PPS decision really pays (reformism; radicalism for the socialisation of the mines).
  // Z — 1.11 (decision 5A of 8 XI 2026, as the deficit spending of the German original): a decision of a PPS ministry can take the
  // pool below zero, down to −3 B; below zero the state prints money (polish_economy.js), below −2 B the programmes run at half.
  const DEFICIT_FLOOR = -3;
  function affordStatus(Q, price, typeId) {
    price = profilePrice(Q.S, typeId || null, price, 'pps');
    const pool = Q.S.economy.budget;
    if (!price || pool - price >= DEFICIT_FLOOR - 1e-9) return OK;
    const have = (pool < -0.05 ? '−' : '') + num(Math.abs(pool)) + ' B';
    return no(L('The budget cannot go below −3 B: it needs ' + num(price) + ', the pool has ' + have + '.',
      'Na to nie ma już pieniędzy: deficyt budżetu byłby zbyt duży.'));
  }

  function nextTranche(S, typeId, variantId) {
    const type = PROJECT_TYPES[typeId];
    const limit = (type.variants[variantId] && type.variants[variantId].tranches) || type.tranches || 1;
    const used = projectsOf(S, typeId, p => p.variant === variantId || typeId === 'land_program').map(p => p.tranche);
    for (let n = 1; n <= limit; n++) if (used.indexOf(n) < 0) return n;
    return null;
  }

  function trancheBlocked(S, typeId, variantId) {
    const prepared = projectsOf(S, typeId, p => preparedProject(p) && (typeId === 'land_program' || p.variant === variantId))[0];
    if (prepared) return '';
    return nextTranche(S, typeId, variantId) === null ? L('All tranches of this scope are done; the same area gets no second reward.',
      'Reforma objęła już cały ten obszar.') : '';
  }

  function minorityAgreements(S) {
    return Object.keys(S.agreements).sort().map(id => S.agreements[id]).filter(a => (a.status === 'active' || a.status === 'breached') &&
      a.obligations.some(o => o.topic === 'school_rights' || o.topic === 'language_rights'));
  }

  // The executed school agreement: the relation of the club it was signed with +4, once (12.7).
  function executedMinorityAgreements(Q, project) {
    const S = Q.S;
    for (const agreement of minorityAgreements(S)) {
      for (const party of agreement.parties) {
        if (government.SEGMENTS.indexOf(party) < 0) continue;
        if (project.effects_applied.indexOf('relation:' + agreement.id) >= 0) continue;
        project.effects_applied.push('relation:' + agreement.id);
        government.changeRelation(Q, party, 4, 'minority_schools:' + project.id);
      }
    }
  }

  // Card 8.1 through the unions module (stage 6): the collective agreement of one branch, or of any branch when
  // no branch is named, and the derogation for the oldest threatened plant (P).
  function unionOption(Q, option, extra) {
    const S = Q.S, unions = unionsModule();
    if (!unions || !S.unions || !S.enterprises) return no(L('Needs the union branches and plant records of stage 6.', 'Ta decyzja nie jest teraz dostępna.'));
    if (option === 'derogation') return unions.derogationStatus(Q);
    if (extra && extra.branch) return unions.collectiveStatus(Q, extra.branch);
    const reasons = unions.BRANCHES.map(b => unions.collectiveStatus(Q, b));
    if (reasons.some(r => r.available)) return OK;
    // Z — 2.41 (R3 1.8): the same reason of every branch is said once.
    if (reasons.every(r => r.reason === reasons[0].reason)) return no(reasons[0].reason);
    return no(L('No branch can sign now: ', 'Żadna branża nie może teraz podpisać układu: ') +
      reasons.map((r, i) => unions.branchName(unions.BRANCHES[i]) + ' — ' + r.reason).join(' '));
  }

  // Z — 0.79 (the user's note of 14 X 2026): why a government card is not open now, in words — instead of "The card is not
  // available." — so that an adviser's action that opens it says what is missing.
  function cardUnavailableReason(Q, cardId) {
    const S = Q.S, card = CARDS[cardId];
    if (!S || !card) return L('The card is not available.', 'Karta jest niedostępna.');
    if (S.chapter.status === 'ended') return L('The chapter has ended.', 'Rozdział się zakończył.');
    if (government.formationPending(Q)) return L('A cabinet must be formed first.', 'Najpierw musi powstać gabinet.');
    if (!ppsHoldsAny(S, card.portfolios)) {
      return L('Needs PPS in the cabinet with the ' + card.portfolios.map(k => PORTFOLIO_SHORT[k]).join(' or ') + ' ministry.',
        'Wymaga PPS w gabinecie z resortem ' + card.portfolios.map(k => PORTFOLIO_SHORT_PL[k]).join(' albo ') + '.');
    }
    if (cardId === 'currency_stabilisation' && !financialCrisis(S)) return L('Needs a financial crisis.', 'Wymaga kryzysu finansowego.');
    if (cardId === 'currency_stabilisation' && !stabilizationAnswered(S)) return L('The crisis is decided on its event first.', 'Najpierw o kryzysie decyduje jego wydarzenie.');
    if (cardId === 'currency_stabilisation') return L('The currency reform is already under way.', 'Reforma walutowa już trwa.');
    if (cardId === 'customs_war') return L('The customs war with Germany is decided once, from June 1925.', 'O wojnie celnej z Niemcami decyduje się raz, od czerwca 1925.');
    if (cardOpen(Q, cardId)) return L('None of the reforms of this card can be chosen now.', 'Żadnej z reform tej karty nie można teraz wybrać.');
    return L('The card is not available.', 'Karta jest niedostępna.');
  }

  // Status of one option of a government card (the reason is shown under the option). `extra` names the branch,
  // the variant of representation, or `adviser` when an adviser checks the option before opening the card.
  // Z — 1.13 (decision 8A of 8 XI 2026): the reforms of PPS for the minorities and in the matters of the Church raise the mobilisation of
  // the right (PolishPolitics); after concessions to the right they wait half a year.
  const RIGHT_TRIGGERS = Object.freeze({'minorities_kresy.official_languages': 20, 'minorities_kresy.self_government': 25,
    'minority_school_rights.own_language': 20, 'education_program.secular': 20, 'family_law.civil_marriage': 20});
  const RIGHT_LAWS = Object.freeze({autonomy: 25, secular_school: 20, abortion: 25});
  const UNIVERSITY_RIGHT = 10;
  // Z — 2.27: `extra.event` — an event of foreign policy offers a reform of a ministry card (the self-government, the eastern border): the
  // same conditions and effects, but the ministry need not be ours and the answer does not use the month's action.
  function optionStatus(Q, cardId, option, extra) {
    const S = Q.S, E = S.economy, t = Q.time, event = !!(extra && extra.event);
    if (!event && !cardOpen(Q, cardId)) return no(cardUnavailableReason(Q, cardId));
    if (CARDS[cardId].options.indexOf(option) < 0) return no(L('Unknown option.', 'Nieznana opcja.'));
    const pairStatus = pairOptionStatus(S, cardId, option);
    if (!pairStatus.available) return pairStatus;
    const pol = politicsModule();
    if (RIGHT_TRIGGERS[cardId + '.' + option] && pol && pol.rightPaused(S, t)) return no(pol.rightPauseReason(S));
    if (SAVINGS[cardId] && SAVINGS[cardId].option === option) return rules.mainActionAvailable(Q) || (extra && extra.adviser) ? OK :
      no(L('This month’s action has already been used.', 'Decyzja na ten miesiąc już zapadła.'));
    // Z — 0.92 (the user's decision of 24 X 2026): the cooperative variants of 8.5 and 8.9 use the existing cooperative movement
    // and need no cooperative of PPS.
    // Z — 0.94: the answer to the customs war is an answer to an event and costs no month.
    if (!(extra && extra.adviser) && !event && cardId !== 'customs_war' && !rules.mainActionAvailable(Q)) return no(L('This month’s action has already been used.', 'Decyzja na ten miesiąc już zapadła.'));
    switch (cardId) {
      case 'labor_rights': {
        if (option === 'collective' || option === 'derogation') return unionOption(Q, option, extra);
        if (projectsOf(S, 'labor_inspection', p => liveProject(p)).length) return no(L('The inspection already works; the same variant points to the existing project.', 'Inspekcja pracy już działa.'));
        return launchStatus(Q, 'labor_inspection', 'inspection', projectsOf(S, 'labor_inspection', p => preparedProject(p) && p.sponsor === 'pps')[0] || null);
      }
      case 'economic_democracy': {
        const TYPES = {works_councils: ['works_councils', 'works_councils'], cooperative_credit: ['cooperative_credit', 'cooperative_credit'],
          socialise_mining: ['mining_socialisation', 'socialise_mining']};
        const [typeId, variantId] = TYPES[option];
        const prepared = projectsOf(S, typeId, p => preparedProject(p) && p.sponsor === 'pps')[0] || null;
        if (!prepared && projectsOf(S, typeId, p => liveProject(p) || p.status === 'completed').length) {
          return no({works_councils: L('The law on works councils is already in force.', 'Ustawa o radach zakładowych już obowiązuje.'),
            cooperative_credit: L('The state credit for the cooperatives already runs.', 'Kredyt państwa dla spółdzielni już działa.'),
            socialise_mining: L('Coal mining is socialised once; this is under way or done.', 'Uspołecznienie górnictwa już trwa albo zostało przeprowadzone.')}[option]);
        }
        return launchStatus(Q, typeId, variantId, prepared);
      }
      case 'customs_war': {
        if (option === 'new_markets') return affordStatus(Q, CUSTOMS_WAR.new_markets.cost);
        return OK;
      }
      case 'social_welfare': {
        const protection = operatingProtection(S);
        if (option === 'expand') {
          if (protection && (protection.scope || 1) >= 3) return no(L('The protection already covers its full scope of 3.', 'Zasiłki obejmują już wszystkich bezrobotnych.'));
          if (protection && protection.variant !== 'full') return no(L('The protection is focused or limited; expanding it means restoring the full benefit first.', 'Osłona jest skupiona albo ograniczona; jej rozszerzenie wymaga najpierw przywrócenia pełnego zasiłku.'));
          // Z — 1.01: a new protection pays the full price; a wider scope pays the full price once more.
          return affordStatus(Q, PROJECT_TYPES.worker_protection.variants.full.price);
        }
        if (option === 'insurance' || option === 'state_insurance') {
          // Z — 1.59: the state institution is the other form of the same insurance; a prepared project keeps its own form.
          const variant = option === 'insurance' ? 'pension_all' : 'pension_state';
          const prepared = projectsOf(S, 'old_age_insurance', p => preparedProject(p) && p.sponsor === 'pps')[0] || null;
          if (!prepared && projectsOf(S, 'old_age_insurance', p => liveProject(p)).length) return no(L('The insurance of workers is already in force.', 'Ubezpieczenie robotników już obowiązuje.'));
          return launchStatus(Q, 'old_age_insurance', variant, prepared && prepared.variant === variant ? prepared : null);
        }
        const blocked = instrumentBlocked(Q, 'benefit_cut');
        return blocked ? no(blocked) : OK;
      }
      case 'finance_package': {
        if (option === 'collection') {
          if (projectsOf(S, 'collection').length) return no(L('Tax collection has already been improved in this chapter.', 'Pobór podatków został już w tym rozdziale usprawniony.'));
          return affordStatus(Q, 1);
        }
        const kind = option === 'emission' && E.currency_regime === 'zloty' ? 'coinage' : option;
        const blocked = instrumentBlocked(Q, kind);
        return blocked ? no(blocked) : OK;
      }
      case 'currency_stabilisation': {
        const reform = currencyProject(S);
        if (reform && !preparedProject(reform)) return no(L('The currency reform is already under way.', 'Reforma walutowa już trwa.'));
        return launchStatus(Q, 'currency_reform', option, reform && reform.variant === option ? reform : null);
      }
      case 'investment_fund':
      case 'industrial_policy': {
        if (option === 'rescue') return rescueStatus(Q);
        if (option === 'public_control') return publicControlStatus(Q);
        if (option === 'worker_representation') return representationStatus(Q, extra && extra.variant);
        if (option === 'orders') {
          if (projectsOf(S, 'orders', p => liveProject(p)).length) return no(L('One package of orders is already running in the country.', 'W kraju realizowany jest już jeden pakiet zamówień.'));
          return affordStatus(Q, 1);
        }
        const instrument = currentCredit(S);
        if (instrument && !preparedProject(instrument)) return no(L('The credit instrument is already running: one financing, one cost, one effect.', 'Program tańszego kredytu już działa.'));
        const financing = option === 'credit' ? 'public' : option;
        // Stage 8 (fix 3): an instrument prepared by the cabinet is not on the agenda of PPS; the cabinet launches it itself.
        if (instrument && instrument.sponsor === 'cabinet') return no(L('The cabinet has prepared the credit instrument; it launches it at one of its next reviews.',
          'Rząd przygotował program tańszego kredytu i wkrótce go uruchomi.'));
        if (financing === 'banks' && E.credit < 40) return no(L('Credit is below 40: the banks do not agree.', 'Kredyt jest zbyt słaby: banki się nie zgadzają.'));
        return launchStatus(Q, 'credit_instrument', financing, instrument && instrument.variant === financing ? instrument : null);
      }
      case 'public_works': {
        if (option === 'gdynia' && projectsOf(S, 'public_works', p => p.variant === 'gdynia' && !preparedProject(p)).length) {
          return no(L('The port and the railway to the coast are already being built.', 'Port i kolej na Wybrzeże są już w budowie.'));
        }
        const prepared = projectsOf(S, 'public_works', p => preparedProject(p) && p.sponsor === 'pps')[0];
        return launchStatus(Q, 'public_works', option, prepared && prepared.variant === option ? prepared : null);
      }
      case 'land_program': {
        const {variant, access} = landChoice(option);
        if (access !== 'equal') {
          const allowed = landAccessStatus(Q, access);
          if (!allowed.available) return allowed;
        }
        const prepared = projectsOf(S, 'land_program', p => preparedProject(p) && p.sponsor === 'pps')[0];
        const same = prepared && prepared.variant === variant && (prepared.policy_choices.access || 'equal') === access ? prepared : null;
        const tranche = same ? null : trancheBlocked(S, 'land_program', variant);
        return tranche ? no(tranche) : launchStatus(Q, 'land_program', variant, same);
      }
      case 'agriculture_development': {
        const prepared = projectsOf(S, 'agriculture_development', p => preparedProject(p) && p.variant === option)[0] || null;
        const tranche = prepared ? null : trancheBlocked(S, 'agriculture_development', option);
        return tranche ? no(tranche) : launchStatus(Q, 'agriculture_development', option, prepared);
      }
      case 'education_program': {
        const prepared = projectsOf(S, 'education_program', p => preparedProject(p) && p.variant === option)[0] || null;
        const tranche = prepared ? null : trancheBlocked(S, 'education_program', option);
        return tranche ? no(option === 'secular' ? L('The secular school model is already adopted or under way.',
          'Model szkoły świeckiej jest już przyjęty albo w toku.') : tranche) : launchStatus(Q, 'education_program', option, prepared);
      }
      case 'minority_school_rights': {
        const running = projectsOf(S, 'minority_schools', p => liveProject(p) || p.status === 'completed');
        const prepared = projectsOf(S, 'minority_schools', p => preparedProject(p))[0];
        if (prepared && prepared.variant === option) return launchStatus(Q, 'minority_schools', option, prepared);
        if (running.length) return no(L('A language rule is already carried out; a contrary rule would need a new law, not part of this chapter.', 'Zasada językowa jest już realizowana; przeciwna zasada wymagałaby nowej ustawy, której nie ma w tym rozdziale.'));
        if (option === 'agreed_bilingual' && !minorityAgreements(S).length) return no(L('Needs a voluntarily accepted agreement with a minority representation.', 'Najpierw trzeba się porozumieć z klubem mniejszości w Parlamencie.'));
        if (option === 'polish_dominance' && reformsRecord(Q).democratic_guarantees) return no(L('The democratic guarantees in force forbid it.', 'Zakazują tego obowiązujące gwarancje demokratyczne.'));
        if (option === 'polish_dominance' && delegation(S, 'schools')) {
          return no(L('The schools of the autonomous area are delegated to its self-government: a central order there is not a lawful act (17.12.6).',
            'Szkołami obszaru autonomicznego kieruje jego samorząd; polecenie z Warszawy nie ma tam mocy.'));
        }
        return launchStatus(Q, 'minority_schools', option, null);
      }
      case 'justice_policy':
      case 'family_law': return justiceOptionStatus(Q, option);
      case 'internal_security': return securityOptionStatus(Q, option);
      case 'minorities_kresy': return kresyOptionStatus(Q, option);
      case 'civil_liberties': return libertiesOptionStatus(Q, option);
      case 'military_policy': return militaryOptionStatus(Q, option);
      case 'heritage_restoration': {
        if (option === 'science') {
          const prepared = projectsOf(S, 'science', p => preparedProject(p))[0] || null;
          if (!prepared && projectsOf(S, 'science', p => liveProject(p)).length) return no(L('The universities already receive the support.', 'Uczelnie już dostają wsparcie.'));
          return launchStatus(Q, 'science', 'universities', prepared);
        }
        if (option === 'radio') {
          const prepared = projectsOf(S, 'radio', p => preparedProject(p))[0] || null;
          if (!prepared && projectsOf(S, 'radio').length) return no(L('The state has already taken up the radio.', 'Państwo już zajęło się radiem.'));
          return launchStatus(Q, 'radio', 'broadcasting', prepared);
        }
        // Z — 0.97: one option restores Wawel and then the Royal Castle; a running conservation of an older game is widened.
        const object = heritageTarget(S);
        if (!object) return no(L('Wawel and the Royal Castle are both restored or being restored.', 'Wawel i Zamek Królewski są już odnowione albo w odnowie.'));
        const existing = projectsOf(S, 'heritage', p => p.policy_choices.object === object)[0];
        if (existing && preparedProject(existing)) return launchStatus(Q, 'heritage', 'restoration', existing);
        // Z — 0.93: a new restoration starts at once, so its whole charge counts; extending a running conservation adds 1.
        return affordStatus(Q, existing ? PROJECT_TYPES.heritage.variants.restoration.price - PROJECT_TYPES.heritage.variants.conservation.price :
          PROJECT_TYPES.heritage.variants.restoration.price);
      }
    }
    return no(L('Unknown option.', 'Nieznana opcja.'));
  }

  // Z — 1.00: the options of the cards of Justice → their project types; each is carried out once in the chapter.
  const JUSTICE_TYPES = Object.freeze({amnesty: ['amnesty', 'political'], jury: ['jury_courts', 'jury'], legal_aid: ['legal_aid', 'aid'],
    civil_marriage: ['civil_marriage', 'civil'], women_rights: ['women_rights', 'equal']});
  const JUSTICE_DONE = Object.freeze({amnesty: ['The amnesty has already been declared.', 'Amnestię już ogłoszono.'],
    jury: ['Jury courts already judge political and press cases.', 'Sądy przysięgłych już sądzą sprawy polityczne i prasowe.'],
    legal_aid: ['The free legal advice already works.', 'Bezpłatne porady prawne już działają.'],
    civil_marriage: ['Civil marriage and divorce are already the law.', 'Śluby cywilne i rozwody już obowiązują.'],
    women_rights: ['Women already have equal rights in civil law.', 'Kobiety mają już równe prawa w prawie cywilnym.']});

  function justiceOptionStatus(Q, option) {
    const S = Q.S, spec = JUSTICE_TYPES[option];
    if (!spec) return no(L('Unknown option.', 'Nieznana opcja.'));
    const prepared = projectsOf(S, spec[0], p => preparedProject(p) && p.sponsor === 'pps')[0] || null;
    if (!prepared && projectsOf(S, spec[0]).length) return no(L(JUSTICE_DONE[option][0], JUSTICE_DONE[option][1]));
    return launchStatus(Q, spec[0], spec[1], prepared);
  }

  // The rule of access to land is a point of the same law (12.6): the preference for the Polish majority
  // is blocked where the law or the guarantees of 7.6 forbid it.
  function landAccessStatus(Q, access) {
    if (access === 'equal') return OK;
    if (reformsRecord(Q).democratic_guarantees) return no(L('The democratic guarantees in force forbid a discriminating rule of access.', 'Obowiązujące gwarancje demokratyczne zakazują dyskryminującej zasady dostępu.'));
    return OK;
  }

  // Z — 0.97: the option of the land card → the way of dividing the land and the rule of access of the same law.
  function landChoice(option) {
    return option === 'settlers' ? {variant: 'compensated', access: 'polish_majority'} : {variant: option, access: 'equal'};
  }

  // Z — 2.41 (A7): what the priority of Polish settlers changes, with the name of the peasant party after the union and the promise it breaks.
  function landSettlersLine(S) {
    const united = !!government.slUnited && government.slUnited(S);
    const promise = Object.keys(S.agreements || {}).some(id => S.agreements[id].status === 'active' && !!S.cabinet && S.agreements[id].cabinet_id === S.cabinet.id &&
      (S.agreements[id].obligations || []).some(o => o.kind === 'constraint' && o.topic === 'legal_equality' && o.status !== 'breached'));
    return L('The land goes first to Poles. Relations with ' + (united ? 'the People’s Party' : 'PSL Piast') + ' improve (+' + SETTLERS_PIAST + '), but the minorities trust PPS less (−6), and relations with the Ukrainian and Belarusian clubs (−10) and the Jewish club (−5) get worse.',
      'Ziemia trafia najpierw do Polaków. Stosunki ' + (united ? 'ze Stronnictwem Ludowym' : 'z PSL „Piast”') + ' się poprawiają (+' + SETTLERS_PIAST + '), ale mniejszości mniej ufają PPS (−6), a stosunki z klubami ukraińskim i białoruskim (−10) i żydowskim (−5) się pogarszają.') +
      (promise ? L(' We also break the promise of equality we gave to their clubs.', ' Łamiemy też obietnicę równości, którą daliśmy ich klubom.') : '');
  }

  // Z — 0.97: the building the restoration option works on — Wawel first, then the Royal Castle; null when both are done.
  function heritageTarget(S) {
    for (const object of ['wawel', 'zamek']) {
      const existing = projectsOf(S, 'heritage', p => p.policy_choices.object === object)[0];
      if (!existing || preparedProject(existing) || (existing.status === 'executing' && existing.variant === 'conservation')) return object;
    }
    return null;
  }

  // Z — 0.97: the parts of the country the land reform has not yet reached, in a sentence for the card.
  function landTranchesLeft(S) {
    const used = projectsOf(S, 'land_program', p => p.tranche).map(p => p.tranche).filter((n, i, all) => all.indexOf(n) === i).length;
    const left = Math.max(0, (PROJECT_TYPES.land_program.tranches || 3) - used);
    return [L('The land has been divided in all three parts.', 'Ziemia została już rozparcelowana we wszystkich trzech częściach.'),
      L('One part is still left.', 'Została jeszcze jedna.'), L('Two parts are still left.', 'Zostały jeszcze dwie.'),
      L('All three parts are still left.', 'Zostały jeszcze wszystkie trzy.')][Math.min(3, left)];
  }

  function actionId(cardId, option) {
    return 'government.' + cardId + '.' + option;
  }

  // The chosen option (17.11): 1 T for the decision, a small reform launched at once, a large one prepared
  // for the agenda; a card opened by an adviser takes its one step for 0 T.
  // ---- Z — Koalicja: a reform of PPS that its partners reject (the user's decisions 1A–5A of 7 XI 2026) ----------------------

  // The disputed reform in the words of the crisis card ("Wstrzymaj …", "nie zgadza się na …").
  const REFORM_NAMES = Object.freeze({
    'labor_rights.inspection': ['the labour inspection', 'inspekcję pracy'], 'social_welfare.expand': ['the wider benefits', 'rozszerzenie zasiłków'],
    'social_welfare.insurance': ['the old-age insurance', 'ubezpieczenie na starość'],
    'social_welfare.state_insurance': ['the state institution of social insurance', 'państwową instytucję ubezpieczeń'], 'social_welfare.limit': ['the cut of the benefits', 'ograniczenie zasiłków'],
    'industrial_policy.public_control': ['the public control of a plant', 'kontrolę publiczną zakładu'],
    'economic_democracy.works_councils': ['the works councils', 'rady zakładowe'], 'economic_democracy.socialise_mining': ['the socialisation of mining', 'uspołecznienie górnictwa'],
    'finance_package.progressive': ['the progressive tax', 'podatek progresywny'], 'finance_package.indirect': ['the indirect taxes', 'podatki pośrednie'],
    'finance_package.broad': ['the turnover tax', 'podatek obrotowy'], 'finance_package.land_tax': ['the land tax', 'podatek gruntowy'],
    'currency_stabilisation.rapid_cuts': ['the stabilisation with savings', 'stabilizację z oszczędnościami'],
    'currency_stabilisation.protected': ['the stabilisation with protections', 'stabilizację z zasiłkami'],
    'land_program.accelerated': ['the fast parcellation', 'szybką parcelację'], 'education_program.secular': ['the secular school', 'szkołę świecką'],
    'minority_school_rights.own_language': ['teaching in the mother tongue', 'naukę w języku ojczystym'],
    'minority_school_rights.polish_dominance': ['the Polish school', 'szkołę polską'],
    'minorities_kresy.official_languages': ['minority languages in the offices', 'języki mniejszości w urzędach'],
    'minorities_kresy.self_government': ['the voivodeship self-government', 'samorząd wojewódzki'],
    'minorities_kresy.border': ['the protection of the eastern border', 'ochronę granicy wschodniej'],
    'civil_liberties.press_freedom': ['the limits on press confiscations', 'ograniczenie konfiskat prasy'],
    'civil_liberties.assembly': ['easier rallies and marches', 'łatwiejsze wiece i pochody'],
    'military_policy.civilian_oversight': ['the civilian oversight of the army', 'nadzór cywilny nad wojskiem'],
    'justice_policy.amnesty': ['the amnesty', 'amnestię'], 'justice_policy.jury': ['the jury courts', 'sądy przysięgłych'],
    'family_law.civil_marriage': ['civil marriage and divorce', 'śluby cywilne i rozwody'], 'family_law.women_rights': ['equal rights of women', 'równe prawa kobiet'],
  });
  // A motion of the constitutional debate starts with the decision itself; it has nothing a concession could stop.
  // Z — 0.99: easier rallies are a decision of the ministry that starts at once, like a motion.
  const MOTION_REFORMS = Object.freeze(['civil_liberties.assembly']);

  // What a decision started: a project that left preparation, or a new instrument of the budget.
  function startedBy(S, before) {
    for (const id of Object.keys(S.projects)) {
      const p = S.projects[id];
      if (!p || preparedProject(p) || before.projects[id] === p.status) continue;
      return {kind: 'project', id: id};
    }
    const policy = S.economy.policies.slice(before.policies)[0];
    return policy ? {kind: 'policy', id: policy.id} : null;
  }

  function withObjections(Q, key, run) {
    const S = Q.S;
    if (!government.REFORM_STANCES[key]) return run();
    const before = {projects: Object.fromEntries(Object.keys(S.projects).map(id => [id, S.projects[id].status])), policies: S.economy.policies.length,
      laws: S.parliament.laws.length, relations: Object.assign({}, S.actors.relations)};
    const out = run();
    const rejected = S.parliament.laws.slice(before.laws).some(b => b.status === 'rejected');
    const started = startedBy(S, before);
    if (started || (!rejected && MOTION_REFORMS.indexOf(key) >= 0)) {
      const target = started ? Object.assign(started, {name: REFORM_NAMES[key].slice()}) : null;
      const objections = government.applyReformObjections(Q, key, target);
      if (objections.length && Q.pl_gc_result) {
        Q.pl_gc_result += RESULT_BREAK + objectionsLine(objections);
      }
      // Z — 1.27 (decision 3A): the clubs outside the cabinet that reject the reform think worse of PPS.
      // A club that the reform itself already cost us (a named relation change) is not punished twice.
      const hit = Object.keys(before.relations).filter(id => S.actors.relations[id] < before.relations[id]);
      const outside = government.applyOutsideObjections(Q, key, target, hit);
      if (outside.length && Q.pl_gc_result) Q.pl_gc_result += RESULT_BREAK + government.outsideObjectionsLine(outside);
    }
    return out;
  }

  // A disputed reform that a concession can still stop: a project that runs, or a tax that is still in force.
  function stoppable(Q, target) {
    const S = Q.S;
    if (!target) return false;
    if (target.kind === 'project') {
      const p = S.projects[target.id];
      return !!p && (liveProject(p) || preparedProject(p));
    }
    const policy = S.economy.policies.filter(x => x.id === target.id)[0];
    return !!policy && policy.status === 'active' && !!INSTRUMENTS[policy.kind] && !!INSTRUMENTS[policy.kind].tax &&
      (policy.ends_at === null || policy.ends_at > Q.time);
  }

  // ---- The support of the voters for the reforms of PPS and the risk of governing (Z — 1.32, decisions D1–D7 of 24 XI 2026) ----
  // A reform of PPS that comes into force wins its groups about 0.4 points of the whole electorate over three months (a bill of the
  // initiative half, a limited variant half again), more with a credible party and a matching characteristic. A withdrawn reform
  // takes back one and a half times its gain; an unpopular decision of a PPS minister costs 0.15 points in the group it hurts.
  // PolishParty delivers the pending gains at each monthly settlement; Z — 1.43: the wear of governing is PolishEconomy.settleGovernmentClimate.
  const REFORM_SUPPORT = Object.freeze({ministry: 0.4, law: 0.2, limited: 0.5, months: 3, withdraw: 1.5, unpopular: 0.15, matching: 1.25});
  const REFORM_GROUPS = Object.freeze({labor_inspection: ['workers'], works_councils: ['workers'], old_age_insurance: ['workers'],
    worker_protection: ['unemployed', 'workers'], 'public_works:employment': ['unemployed', 'workers'], 'public_works:infrastructure': ['workers'],
    'public_works:housing': ['urban_workers'], 'public_works:gdynia': ['old_middle', 'workers'], tenant_protection: ['urban_workers'], land_program: ['rural'], agriculture_development: ['rural'],
    cooperative_credit: ['workers'], education_program: ['workers', 'rural'], minority_schools: ['minorities'],
    official_languages: ['minorities'], limited_autonomy: ['minorities'], press_law: ['new_middle'], jury_courts: ['new_middle'],
    amnesty: ['workers'], legal_aid: ['workers'], civil_marriage: ['new_middle', 'workers'], women_rights: ['new_middle'], science: ['new_middle'],
    radio: ['new_middle'], army_control: ['new_middle'], currency_reform: ['old_middle', 'new_middle'], credit_instrument: ['old_middle'],
    mining_socialisation: ['workers'], constitution: ['new_middle'], 'law:progressive_tax': ['workers'], 'law:secular_school': ['new_middle', 'workers'],
    'law:abortion': ['new_middle'], 'law:autonomy': ['minorities'], 'law:army_oversight': ['new_middle']});
  const GROUP_WORDS = Object.freeze({workers: ['the workers', 'robotnicy'], unemployed: ['the unemployed', 'bezrobotni'], urban_workers:
    ['the workers of the cities', 'robotnicy w miastach'], rural: ['the peasants', 'chłopi'], old_middle: ['the petty bourgeoisie', 'drobnomieszczaństwo'],
    new_middle: ['the intelligentsia', 'inteligencja'], minorities: ['the national minorities', 'mniejszości narodowe']});
  const DOMAIN_PROFILE = Object.freeze({workers: 'unionism', unemployed: 'unionism', urban_workers: 'unionism', rural: 'worker_peasant',
    minorities: 'federalism'});
  const RADICAL_REFORMS = Object.freeze(['works_councils', 'mining_socialisation', 'cooperative_credit', 'law:progressive_tax']);
  // The options of the ministry cards: the groups a reform serves (gain) and the decisions that hurt a group (loss).
  const OPTION_VOTERS = Object.freeze({'labor_rights.inspection': ['workers'], 'social_welfare.expand': ['unemployed', 'workers'],
    'social_welfare.insurance': ['workers'], 'social_welfare.state_insurance': ['workers'], 'public_works.gdynia': ['old_middle', 'workers'],
    'land_program.bank_credit': ['rural'], 'land_program.german_estates': ['rural'], 'public_works.employment': ['unemployed', 'workers'], 'public_works.infrastructure': ['workers'],
    'public_works.housing': ['urban_workers'], 'land_program.compensated': ['rural'], 'land_program.accelerated': ['rural'],
    'land_program.settlers': ['rural'], 'agriculture_development.advisory': ['rural'], 'agriculture_development.consolidation': ['rural'],
    'agriculture_development.cooperative_processing_sales': ['rural'], 'education_program.rural_access': ['rural'],
    'education_program.urban_worker_adult_access': ['workers'], 'education_program.secular': ['new_middle', 'workers'],
    'minority_school_rights.own_language': ['minorities'], 'minority_school_rights.agreed_bilingual': ['minorities'],
    'minorities_kresy.official_languages': ['minorities'], 'minorities_kresy.self_government': ['minorities'], 'justice_policy.amnesty': ['workers'],
    'justice_policy.jury': ['new_middle'], 'justice_policy.legal_aid': ['workers'], 'family_law.civil_marriage': ['new_middle', 'workers'],
    'family_law.women_rights': ['new_middle'], 'civil_liberties.press_freedom': ['new_middle'], 'economic_democracy.works_councils': ['workers'],
    'economic_democracy.cooperative_credit': ['workers'], 'economic_democracy.socialise_mining': ['workers'],
    'heritage_restoration.science': ['new_middle'], 'heritage_restoration.radio': ['new_middle']});
  const UNPOPULAR = Object.freeze({'finance_package.indirect': ['workers', 'unemployed'], 'finance_package.broad': ['old_middle'],
    'finance_package.land_tax': ['rural'], 'finance_package.admin_cuts': ['new_middle'],
    'labor_rights.derogation': ['workers'], 'social_welfare.limit': ['unemployed'], 'agriculture_development.farm_aid_cuts': ['rural'],
    'education_program.delay_schools': ['new_middle']});

  function supportState(S) {
    const pps = S.actors.pps;
    if (!pps.support) pps.support = {pending: [], given: {}, labels: {}, notes: [], announce: null, announce_t: null, halted_at: null};
    return pps.support;
  }
  const groupsOf = key => REFORM_GROUPS[key] || REFORM_GROUPS[String(key).split(':').slice(0, 2).join(':')] || REFORM_GROUPS[String(key).split(':')[0]] || ['workers'];
  const SINGULAR_GROUPS = Object.freeze(['new_middle', 'old_middle']);
  // A sentence about groups: the verb agrees with one singular group (inteligencja, drobnomieszczaństwo) or with several.
  const groupSentence = (labels, en, plPlural, plSingular) => capitalFirst(groupWords(labels)) +
    L(en, labels.length === 1 && SINGULAR_GROUPS.indexOf(labels[0]) >= 0 ? plSingular : plPlural);
  function groupWords(labels) {
    const words = labels.map(l => L(GROUP_WORDS[l][0], GROUP_WORDS[l][1]));
    return words.length > 1 ? words.slice(0, -1).join(', ') + L(' and ', ' i ') + words[words.length - 1] : words[0];
  }
  const capitalFirst = text => (text ? text.charAt(0).toUpperCase() + text.slice(1) : '');
  function reformGain(S, key, by, limited, groups) {
    const labels = groups || groupsOf(key);
    const route = by === 'law' ? 'parliamentarism' : 'reformism';
    const domain = labels.map(l => DOMAIN_PROFILE[l]).filter(Boolean).concat(RADICAL_REFORMS.indexOf(key) >= 0 ? ['radicalism'] : []);
    const matching = [route].concat(domain).some(id => rules.profileActive(S, id));
    const credibility = 0.85 + 0.30 * clip(S.actors.pps.credibility, 0, 100) / 100;
    // Z — 1.57 (3A): etatism — the reforms of our ministries win a fifth to two fifths more voters.
    const etatism = by === 'law' ? 1 : 1 + rules.profileBonus(S, 'etatism') / 2;
    return (by === 'law' ? REFORM_SUPPORT.law : REFORM_SUPPORT.ministry) * (limited ? REFORM_SUPPORT.limited : 1) * credibility *
      (matching ? REFORM_SUPPORT.matching : 1) * etatism;
  }
  // A reform of PPS comes into force: its gain waits for the next three settlements; the decision says who will appreciate it.
  // The groups of a reform: those its card option names (so the gain goes where the card said), else those of its type.
  const projectGroups = p => OPTION_VOTERS[String(p.card || '').replace(/^government\./, '') + '.' + p.variant] || groupsOf(reformKey(p));
  const labelsOf = (sup, key) => (sup.labels && sup.labels[key]) || groupsOf(key);
  function scheduleReformGain(Q, key, by, limited, name, groups) {
    const S = Q.S, sup = supportState(S), labels = groups || groupsOf(key);
    const total = reformGain(S, key, by, limited, labels), before = sup.given[key] || 0;
    if (total <= before + 1e-9) return '';
    const add = total - before;
    sup.given[key] = total;
    if (!sup.labels) sup.labels = {};
    sup.labels[key] = labels;
    // Z — 2.43: a new law or reform of ours is an effort of the party (PolishParty.pressureOf).
    sup.effort_t = Q.time;
    sup.pending.push({key: key, labels: labels, total: add, left: REFORM_SUPPORT.months, name: name});
    sup.announce = {kind: 'gain', labels: labels};
    sup.announce_t = Q.time;
    return announcementText(sup.announce);
  }
  // A withdrawn or stopped reform takes back one and a half times what it gave.
  function withdrawReformGain(Q, key) {
    const S = Q.S, sup = supportState(S), given = sup.given[key] || 0;
    sup.pending = sup.pending.filter(p => p.key !== key);
    if (!(given > 0)) return '';
    sup.given[key] = 0;
    electorate.shiftPps(S, electorate.filterOfList(labelsOf(sup, key)), -REFORM_SUPPORT.withdraw * given);
    electorate.writeClassMirrors(Q);
    return {kind: 'withdraw', labels: labelsOf(sup, key)};
  }
  function announcementText(a) {
    if (!a || !a.labels) return '';
    return a.kind === 'withdraw' ? groupSentence(a.labels, ' turn away from PPS.', ' odwracają się od PPS.', ' odwraca się od PPS.') :
      groupSentence(a.labels, ' will appreciate it in the next three months.', ' docenią to w najbliższych trzech miesiącach.', ' doceni to w najbliższych trzech miesiącach.');
  }
  // A budget deep below zero halts the programmes: once for each halt, the voters of the PPS reforms that cost the budget turn away
  // by what those reforms gave them (they do not win it again when the money returns).
  function budgetHaltLoss(Q) {
    const S = Q.S, sup = supportState(S);
    let any = false;
    for (const id of Object.keys(S.projects).sort()) {
      const p = S.projects[id], key = reformKey(p);
      if ((p.sponsor !== 'pps' && !p.pps_demand) || !p.authorized || !(p.price_B > 0) || REFORM_LIVE.indexOf(p.status) < 0 || !(sup.given[key] > 0)) continue;
      electorate.shiftPps(S, electorate.filterOfList(labelsOf(sup, key)), -sup.given[key]);
      sup.given[key] = 0;
      sup.pending = sup.pending.filter(x => x.key !== key);
      any = true;
    }
    return any;
  }
  // The announcement belongs to the decision of this month; one made at a settlement (a law of a later vote) is left to the notes.
  const consumeAnnouncement = (S, t) => { const sup = supportState(S), text = sup.announce_t === t ? announcementText(sup.announce) : ''; sup.announce = null; return text; };

  // ---- The record of the reforms of PPS (Z — 1.31, decisions of 24 XI 2026) ----------------------------------------------
  // A reform of PPS is a project of a PPS ministry or of a PPS bill, authorised and not stopped, of a type that changes the lives of
  // people (the administrative steps of the ministries are left out), or a PPS bill of the initiative in force without a project
  // of its own (a tax, a law on the school or on the family). A limited variant counts too and is marked as limited.
  const NOT_REFORMS = Object.freeze(['heritage', 'collection', 'plant_rescue', 'police_investigation', 'police_protection', 'police_training',
    'police_professionalization', 'justice_review', 'border_protection', 'orders']);
  const LIMITED_VARIANTS = Object.freeze(['limited', 'focused', 'industry_only', 'progressive_top']);
  const REFORM_LIVE = Object.freeze(['executing', 'operating', 'completed', 'paused']);
  const REFORM_CREDIBILITY = 2;
  const PUBLIC_WORKS_NAMES = Object.freeze({housing: ['Workers’ housing', 'Mieszkania robotnicze'],
    employment: ['Public works for the unemployed', 'Roboty publiczne dla bezrobotnych'], infrastructure: ['Public works: transport', 'Roboty publiczne: transport i infrastruktura']});
  const reformKey = p => (p.type === 'public_works' ? 'public_works:' + p.variant : p.type);
  const reformName = p => (p.type === 'public_works' && PUBLIC_WORKS_NAMES[p.variant] ? PUBLIC_WORKS_NAMES[p.variant] :
    [PROJECT_TYPES[p.type].name, PROJECT_NAMES_PL[p.type] || PROJECT_TYPES[p.type].name]);
  // Z — 2.47: the Polish school imposed on the minorities is no reform: it brings neither credibility nor votes of the minorities.
  const isReform = p => !!PROJECT_TYPES[p.type] && NOT_REFORMS.indexOf(p.type) < 0 && !(p.type === 'minority_schools' && p.variant === 'polish_dominance');
  function ppsReforms(S) {
    const out = {}, laws = (S.parliament && S.parliament.laws) || [], ids = Object.keys(S.projects || {}).sort();
    const keep = entry => { const prev = out[entry.key]; if (!prev || (prev.limited && !entry.limited)) out[entry.key] = entry; };
    for (const id of ids) {
      const p = S.projects[id];
      if ((p.sponsor !== 'pps' && !p.pps_demand) || !p.authorized || REFORM_LIVE.indexOf(p.status) < 0 || !isReform(p)) continue;
      const law = laws.filter(l => l.id === p.law_id)[0];
      keep({key: reformKey(p), name: reformName(p), limited: LIMITED_VARIANTS.indexOf(p.variant) >= 0, t: p.started_at,
        by: law && law.kind === 'initiative' ? 'law' : 'ministry'});
    }
    for (const law of laws) {
      if (law.kind !== 'initiative' || law.sponsor !== 'pps' || law.status !== 'enacted' || !law.initiative) continue;
      if (ids.some(id => S.projects[id].law_id === law.id)) continue;
      const spec = INITIATIVE_BY_ID[law.initiative.id];
      if (!spec || (spec.level && spec.level(S) === 'none')) continue;
      keep({key: 'law:' + spec.id, name: spec.name, limited: spec.variants.length > 1 && law.variant === spec.variants[1].key,
        t: law.closed_at === null || law.closed_at === undefined ? null : law.closed_at, by: 'law'});
    }
    return Object.keys(out).map(k => out[k]).sort((a, b) => (a.t || 0) - (b.t || 0) || (a.key < b.key ? -1 : a.key > b.key ? 1 : 0));
  }

  // The concession of the crisis card: the project stops with its costs and its further effects; a tax returns to its level.
  function stopTarget(Q, target, reason) {
    const S = Q.S, t = Q.time;
    if (!stoppable(Q, target)) throw new Error('stopTarget: not stoppable');
    if (target.kind === 'project') {
      const p = S.projects[target.id];
      p.status = 'stopped';
      p.interruption_reason = 'Stopped as a concession to a coalition partner.';
      p.history.push({t: t, kind: 'stopped', reason: reason || ''});
    } else {
      const policy = S.economy.policies.filter(x => x.id === target.id)[0];
      S.economy.tax_level = clip(S.economy.tax_level - INSTRUMENTS[policy.kind].tax, -3, 3);
      policy.status = 'cancelled';
      policy.ends_at = t;
    }
    S.history.reasons.push({t: t, kind: 'reform_stopped', target: target, reason: reason || ''});
    // Z — 1.31: a withdrawn reform costs the credibility of PPS.
    government.changeCredibility(Q, 'withdrawn:' + target.kind + ':' + target.id + ':t' + t, -REFORM_CREDIBILITY, 'reform_withdrawn');
    // Z — 1.32: the voters it served turn away (one and a half times its gain).
    const stoppedKey = target.kind === 'project' && S.projects[target.id] ? reformKey(S.projects[target.id]) :
      (S.economy.policies.filter(x => x.id === target.id)[0] || {}).kind === 'progressive' ? 'law:progressive_tax' : null;
    if (stoppedKey) { const sup = supportState(S); sup.announce = withdrawReformGain(Q, stoppedKey); sup.announce_t = t; }
  }

  // Z — 1.57: the dominance of the Polish language and the protection of the eastern border build nationalism instead of
  // multinationality.
  const CARD_PROFILE_SEEDS = Object.freeze({minority_school_rights: ['federalism', 2], minorities_kresy: ['federalism', 2],
    'minority_school_rights.polish_dominance': ['nationalism', 2], 'minorities_kresy.border': ['nationalism', 1],
    land_program: ['worker_peasant', 2], 'economic_democracy.works_councils': ['radicalism', 3], 'economic_democracy.socialise_mining': ['radicalism', 3]});
  // Z — 1.57 (3A): the decisions the state carries out itself build etatism, those that leave the matter to the unions and the
  // cooperatives build unionism — one point each, besides the seeds above. Devices of the game.
  const ORGANISATION_SEEDS = Object.freeze({'labor_rights.inspection': 'etatism', 'labor_rights.collective': 'unionism',
    'social_welfare.expand': 'etatism', 'social_welfare.insurance': 'etatism', 'investment_fund.public': 'etatism',
    'social_welfare.state_insurance': 'etatism', 'public_works.gdynia': 'etatism', 'military_policy.arms_factories': 'etatism',
    'land_program.bank_credit': 'etatism',
    'investment_fund.cooperative': 'unionism', 'industrial_policy.orders': 'etatism', 'industrial_policy.rescue': 'etatism',
    'industrial_policy.public_control': 'etatism', 'economic_democracy.works_councils': 'unionism',
    'economic_democracy.cooperative_credit': 'unionism', 'economic_democracy.socialise_mining': 'etatism',
    'public_works.employment': 'etatism', 'public_works.infrastructure': 'etatism', 'public_works.housing': 'etatism',
    'agriculture_development.advisory': 'etatism', 'agriculture_development.consolidation': 'etatism',
    'agriculture_development.cooperative_processing_sales': 'unionism'});
  // Z — 2.45 (point 3 of the approved proposal of 1 I 2027; P): in 2.44 etatism never grew, because one point a decision fades sooner than the
  // next one comes. The great works of the state give 4 points, its other decisions in the economy 3, and each month with Labour, the Treasury
  // or Industry and Trade in our hands half a point (settleMonth).
  const ETATISM = Object.freeze({great: 4, other: 3, month: 0.5, portfolios: Object.freeze(['labor', 'finance', 'economic'])});
  const GREAT_WORKS = Object.freeze(['social_welfare.expand', 'social_welfare.insurance', 'social_welfare.state_insurance', 'investment_fund.public',
    'industrial_policy.rescue', 'industrial_policy.public_control', 'economic_democracy.socialise_mining', 'military_policy.arms_factories']);
  const etatismSeed = key => (GREAT_WORKS.indexOf(key) >= 0 || key.indexOf('public_works.') === 0 ? ETATISM.great : ETATISM.other);
  function etatismMonth(Q) {
    const S = Q.S, c = S.cabinet;
    if (!c || c.pps_mode !== 'member' || c.sanacja || (c.status !== 'active' && c.status !== 'caretaker')) return;
    if (ETATISM.portfolios.some(key => (c.portfolios || {})[key] === 'pps')) rules.seedProfile(Q, 'etatism', ETATISM.month, 'state_ministry');
  }
  function chooseOption(Q, cardId, option, extra) {
    const out = withObjections(Q, cardId + '.' + option, () => chooseOptionRun(Q, cardId, option, extra));
    // Z — 1.32: the voters — an unpopular decision costs its group at once; a reform that came into force announces its gain.
    const voters = [], hurt = UNPOPULAR[cardId + '.' + option];
    if (hurt && electorate.hasCells(Q.S)) {
      electorate.shiftPps(Q.S, electorate.filterOfList(hurt), -REFORM_SUPPORT.unpopular);
      electorate.writeClassMirrors(Q);
      voters.push(groupSentence(hurt, ' turn away from PPS.', ' odwracają się od PPS.', ' odwraca się od PPS.'));
    }
    const announce = consumeAnnouncement(Q.S, Q.time);
    if (announce) voters.push(announce);
    if (voters.length && Q.pl_gc_result) Q.pl_gc_result += RESULT_BREAK + voters.join(RESULT_BREAK);
    const pol = politicsModule(), right = RIGHT_TRIGGERS[cardId + '.' + option];
    if (right && pol) pol.rightMobilise(Q, right, cardId + '.' + option);
    return out;
  }

  function chooseOptionRun(Q, cardId, option, extra) {
    const S = Q.S, E = S.economy, t = Q.time;
    const status = optionStatus(Q, cardId, option, extra && {branch: extra.branch, variant: extra.variant, event: extra.event});
    if (!status.available) throw new Error('chooseOption: ' + cardId + '.' + option + ': ' + status.reason);
    // Z — 1.07: every decision of a PPS ministry builds reformism; some build another characteristic as well.
    rules.seedProfile(Q, 'reformism', 1, cardId + '.' + option);
    const extraSeed = CARD_PROFILE_SEEDS[cardId + '.' + option] || CARD_PROFILE_SEEDS[cardId];
    if (extraSeed) rules.seedProfile(Q, extraSeed[0], extraSeed[1], cardId + '.' + option);
    const organisation = ORGANISATION_SEEDS[cardId + '.' + option];
    if (organisation) rules.seedProfile(Q, organisation, organisation === 'etatism' ? etatismSeed(cardId + '.' + option) : 1, cardId + '.' + option);
    government.syncRelations(Q);
    if (SAVINGS[cardId] && SAVINGS[cardId].option === option) {
      rules.commitMainAction(Q, actionId(cardId, option), {card: cardId, option: option});
      return savingChoose(Q, cardId);
    }
    if (cardId === 'internal_security' || cardId === 'military_policy' || cardId === 'minorities_kresy' || cardId === 'civil_liberties') {
      if (extra && extra.event) S.history.actions.push({t: t, action_id: actionId(cardId, option), cost_t: 0});
      else rules.commitMainAction(Q, actionId(cardId, option), {card: cardId, option: option});
      if (cardId === 'minorities_kresy') return kresyChoose(Q, option);
      if (cardId === 'civil_liberties') return libertiesChoose(Q, option);
      return cardId === 'internal_security' ? securityChoose(Q, option) : militaryChoose(Q, option);
    }
    if (cardId === 'customs_war') {
      S.history.actions.push({t: t, action_id: actionId(cardId, option), cost_t: 0});
      return result(Q, customsWarChoose(Q, option));
    }
    rules.commitMainAction(Q, actionId(cardId, option), {card: cardId, option: option});
    const share = ppsShare(S, 'pps', CARDS[cardId].portfolios);
    const ppsFields = {sponsor: 'pps', responsibility: {pps: share}};
    switch (cardId) {
      case 'labor_rights': {
        if (option === 'collective') {
          // Z — 0.94 (decisions of 24 X 2026): the branch where our union is strongest; the employers press harder (+3).
          const unions = unionsModule(), branch = (extra && extra.branch) || unions.collectiveTarget(Q);
          const agreement = unions.signCollective(Q, branch);
          economy.changeBusinessPressure(S, COLLECTIVE_BUSINESS, agreement.id + ':business', t, 'collective_agreement');
          // Z — 1.21 (the user's note of 22 XI 2026): the result in plain words, without the points of the wage rise.
          return result(Q, L('The collective agreement of ' + unions.BRANCH_NAMES[branch].toLowerCase() + ' is signed: wages there rise for two months, paid by the employers. ' +
            'The industrialists are more displeased (+' + COLLECTIVE_BUSINESS + '). The agreement runs for ' + unions.COLLECTIVE_TERM + ' months.',
            'Układ zbiorowy (' + unions.branchName(branch).toLowerCase() + ') zostaje podpisany: płace rosną tam na dwa miesiące, a płacą je pracodawcy. ' +
            'Niezadowolenie przemysłowców wzrasta (+' + COLLECTIVE_BUSINESS + '). Układ obowiązuje przez ' + months(unions.COLLECTIVE_TERM) + '.'));
        }
        if (option === 'derogation') {
          const unions = unionsModule(), plant = unions.grantDerogation(Q);
          // Z — 0.94: the Left of PPS protests against a derogation from the eight-hour day (+3).
          government.factionReaction(Q, 'lewica', {dissent: DEROGATION_LEWICA}, {id: 'derogation:' + (plant ? plant.id : 'general') + ':t' + t, kind: 'cabinet_policy', reverse: null});
          // Z — 1.21 (decision 2B): without a recorded plant the plants in difficulty in general may work longer.
          if (!plant) {
            return result(Q, L('For ' + unions.DEROGATION_MONTHS + ' months the plants in difficulty may work longer than eight hours.\nThe industrialists are less displeased; the workers are a little more discontented, and the Left of PPS protests.',
              'Przez ' + months(unions.DEROGATION_MONTHS) + ' zakłady w trudnościach mogą pracować dłużej niż 8 godzin.\nNiezadowolenie przemysłowców spada; niezadowolenie robotników trochę wzrasta, a Lewica PPS protestuje.'));
          }
          return result(Q, L('A limited derogation from working time is granted to the ' + unions.plantName(plant) + ' for ' +
            unions.DEROGATION_MONTHS + ' months: the displeasure of the industrialists −4; its workers’ grievance +3 at the next monthly settlement; the Left of PPS protests (+3).',
            'Ograniczone odstępstwo od czasu pracy zostaje przyznane (' + unions.plantName(plant) + ') na ' + months(unions.DEROGATION_MONTHS) +
            ': niezadowolenie przemysłowców spada (−4), niezadowolenie robotników zakładu w przyszłym miesiącu wzrasta (+3), a Lewica PPS protestuje (+3).'));
        }
        const project = prepareProject(Q, 'labor_inspection', 'inspection', ppsFields, {match: p => p.sponsor === 'pps'});
        return result(Q, launchPrepared(Q, project));
      }
      case 'social_welfare': {
        const protection = operatingProtection(S);
        if (option === 'expand') {
          if (!protection) {
            const project = createProject(Q, 'worker_protection', 'full', ppsFields);
            launchProject(Q, project, {sponsor: 'pps'});
            return result(Q, L('The protection for the unemployed starts this month; it costs ' + unitsText(profilePrice(Q.S, project.type, project.price_B || 0, project.sponsor)) + '.',
              'Zasiłki dla bezrobotnych ruszają w tym miesiącu; kosztuje to ' + unitsText(profilePrice(Q.S, project.type, project.price_B || 0, project.sponsor)) + '.'));
          }
          const extra = widenProtection(Q, protection, t);
          return result(Q, L('The protection now covers scope ' + protection.scope + '; it costs ' + unitsText(extra) + '.',
            'Zasiłki obejmują teraz więcej bezrobotnych; kosztuje to ' + unitsText(extra) + '.'));
        }
        if (option === 'insurance' || option === 'state_insurance') {
          const variant = option === 'insurance' ? 'pension_all' : 'pension_state';
          const project = prepareProject(Q, 'old_age_insurance', variant, ppsFields, {match: p => p.sponsor === 'pps'});
          return result(Q, launchPrepared(Q, project));
        }
        const law = adoptInstrument(Q, 'benefit_cut');
        return result(Q, law.status === 'rejected' ? L('The Sejm rejects the cut; the benefit stays.', 'Sejm odrzuca cięcie; zasiłek zostaje.') :
          L('The benefit is cut to the limited variant.', 'Bezrobotni dostają odtąd niższy zasiłek.') + lawNote(law));
      }
      case 'finance_package': {
        if (option === 'collection') {
          const project = createProject(Q, 'collection', 'collection', ppsFields);
          launchProject(Q, project, {sponsor: 'pps'});
          return result(Q, L('Tax collection improves: it costs ' + unitsText(profilePrice(Q.S, project.type, project.price_B || 0, project.sponsor)) + ' and brings ' + num(COLLECTION_REVENUE) + ' at the end of the month.',
            'Pobór podatków się poprawia: kosztuje ' + unitsText(profilePrice(Q.S, project.type, project.price_B || 0, project.sponsor)) + ' i przynosi ' + num(COLLECTION_REVENUE) + ' pod koniec miesiąca.'));
        }
        const kind = option === 'emission' && E.currency_regime === 'zloty' ? 'coinage' : option;
        const law = adoptInstrument(Q, kind);
        // Z — 2.45: who pays the new tax, in a whole sentence.
        if (TAX_RESULTS[kind] && law && law.status !== 'rejected') return result(Q, L(TAX_RESULTS[kind][0], TAX_RESULTS[kind][1]) + poolNote(kind) + lawNote(law));
        if (!law) return result(Q, L('The ' + INSTRUMENTS[kind].name + ' take effect this month.', capital(instrumentName(kind)) + ': wchodzą w życie w tym miesiącu.') + poolNote(kind));
        return result(Q, law.status === 'rejected' ? L('The Sejm rejects the ' + INSTRUMENTS[kind].name + '.', 'Sejm odrzuca: ' + instrumentName(kind) + '.') :
          L('In force from this month: ' + INSTRUMENTS[kind].name + '.', 'Od tego miesiąca obowiązuje: ' + instrumentName(kind) + '.') + poolNote(kind) + lawNote(law));
      }
      case 'currency_stabilisation': {
        const project = prepareProject(Q, 'currency_reform', option, ppsFields);
        return result(Q, launchPrepared(Q, project));
      }
      case 'investment_fund':
      case 'industrial_policy': {
        if (option === 'rescue') {
          const prepared = projectsOf(S, 'plant_rescue', p => preparedProject(p) && p.sponsor === 'pps')[0];
          if (prepared) return result(Q, launchPrepared(Q, prepared));
          const plant = rescueTarget(S);
          const project = prepareProject(Q, 'plant_rescue', 'rescue', Object.assign({policy_choices: {plant_id: plant.id, profile: plant.profile_id,
            owner_agreement: 'the condition of the credit: the owner keeps the plant working and its workers employed'}}, ppsFields),
            {match: p => p.policy_choices.plant_id === plant.id});
          plant.rescue_project_id = project.id;
          plant.history.push({t: t, kind: 'rescue_prepared', project_id: project.id});
          return result(Q, L('The rescue of the ' + plantLabel(plant) + ' is a conditional credit. ', 'Właściciel (' + plantLabel(plant) + ') dostaje kredyt pod warunkiem, że utrzyma zakład i nie zwolni robotników. ') +
            launchPrepared(Q, project));
        }
        if (option === 'public_control') {
          const plant = publicControlTarget(S);
          const bill = submitLaw(Q, {kind: 'public_control', title: 'Public control of the ' + plantLabel(plant, true), sponsor: 'pps',
            programme: {fiscal: 2}, pps_vote: 'yes', plant_id: plant.id, decree: true});
          if (bill.status !== 'rejected' && plant.owner !== 'public') plant.public_act_id = bill.id;
          plant.history.push({t: t, kind: 'public_control_submitted', law_id: bill.id});
          return result(Q, bill.status === 'rejected' ? L('The Sejm rejects the act; the ' + plantLabel(plant) + ' stays private.',
            'Sejm odrzuca ustawę; zakład (' + plantLabel(plant) + ') pozostaje prywatny.') :
            bill.status === 'enacted' ? L('The ' + plantLabel(plant) + ' passes under public control, managed by a public board: the displeasure of the industrialists +15.',
              capital(plantLabel(plant)) + ' przechodzi pod zarząd publiczny. Niezadowolenie przemysłowców gwałtownie wzrasta (+15).') :
              L('The Sejm passes the act of public control of the ' + plantLabel(plant) + '; the displeasure of the industrialists +15 comes when it takes effect.',
                'Sejm uchwala ustawę o zarządzie publicznym (' + plantLabel(plant) + '). Gdy wejdzie w życie, niezadowolenie przemysłowców gwałtownie wzrośnie (+15).') + lawNote(bill));
        }
        if (option === 'worker_representation') {
          const variant = (extra && extra.variant) || 'consultative';
          const plant = representationTarget(S, variant);
          const fields = Object.assign({policy_choices: {plant_id: plant.id, worker_representation: variant}}, ppsFields);
          if (variant === 'consultative') {
            // One act of the public owner in the same decision (12.4: small, 0 / 0, after the act).
            const project = createProject(Q, 'enterprise_representation', 'consultative', fields);
            Object.assign(project, {status: 'completed', authorized: true, authorization_id: 'owner:' + plant.public_act_id, progress: 100,
              started_at: t, launched_at: t, completed_at: t, first_effect_time: t});
            project.history.push({t: t, kind: 'completed', first_effect_time: t});
            applyOnce(project, 'first', () => representationEffects(Q, project, t));
            return result(Q, L('The workers of the ' + plantLabel(plant) + ' are informed and consulted before any change of their conditions, without a veto; their grievance −2 at the next monthly settlement.',
              'Robotnicy zakładu (' + plantLabel(plant) + ') są informowani i konsultowani przed każdą zmianą swoich warunków, bez prawa weta; ' +
              'w przyszłym miesiącu ich niezadowolenie spadnie (−2).'));
          }
          const waiting = projectsOf(S, 'enterprise_representation', p => p.variant === 'decision_rights' && preparedProject(p))[0];
          if (waiting) return result(Q, launchPrepared(Q, waiting));
          const project = prepareProject(Q, 'enterprise_representation', 'decision_rights', fields,
            {match: p => p.variant === 'decision_rights' && p.policy_choices.plant_id === plant.id});
          plant.codecision_project_id = project.id;
          plant.history.push({t: t, kind: 'codecision_prepared', project_id: project.id});
          return result(Q, launchPrepared(Q, project));
        }
        if (option === 'orders') {
          const project = createProject(Q, 'orders', 'orders', Object.assign({policy_choices: {buyer: 'the state railways and administration',
            suppliers: 'domestic industry', profile: 'synthetic_orders_v1'}}, ppsFields));
          launchProject(Q, project, {sponsor: 'pps'});
          return result(Q, L('One package of public orders runs for three settlements; it costs ' + unitsText(profilePrice(Q.S, project.type, project.price_B || 0, project.sponsor)) + '.',
            'Zamówienia publiczne trwają trzy miesiące; kosztują ' + unitsText(profilePrice(Q.S, project.type, project.price_B || 0, project.sponsor)) + '.'));
        }
        const financing = option === 'credit' ? 'public' : option;
        const project = prepareProject(Q, 'credit_instrument', financing, ppsFields);
        const text = launchPrepared(Q, project);
        // Z — 0.94 (decision 2A): an agreement with the banks costs half, and the Left of PPS protests against it (+4).
        if (financing === 'banks' && project.status !== 'prepared') {
          government.factionReaction(Q, 'lewica', {dissent: BANKS_LEWICA}, {id: project.id + ':lewica', kind: 'cabinet_policy', reverse: null});
          return result(Q, text + L(' The Left of PPS protests against a deal with capital (+' + BANKS_LEWICA + ').', ' Lewica PPS protestuje przeciw układowi z kapitałem (+' + BANKS_LEWICA + ').'));
        }
        return result(Q, text);
      }
      case 'public_works': {
        const project = prepareProject(Q, 'public_works', option, ppsFields, {match: p => p.sponsor === 'pps'});
        let text = launchPrepared(Q, project);
        // Z — 1.59: the port of Gdynia and the railway to the coast bring the national democrats and the Christian Democrats closer.
        const relations = PROJECT_TYPES.public_works.variants[option].relations;
        if (relations && project.status !== 'prepared') {
          applyOnce(project, 'relations', () => {
            for (const party of Object.keys(relations).sort()) government.changeRelation(Q, party, relations[party], 'public_works:' + project.id);
            text += L(' The National Democrats and the Christian Democrats come closer to us (+' + relations.zln + ').', ' Endecja i chadecja są nam bliższe (+' + relations.zln + ').');
          });
        }
        return result(Q, text);
      }
      case 'land_program': {
        const {variant, access} = landChoice(option);
        const project = prepareProject(Q, 'land_program', variant, Object.assign({policy_choices: {access: access}}, ppsFields), {match: p => p.sponsor === 'pps'});
        project.policy_choices.access = access;
        if (!project.tranche) project.tranche = nextTranche(S, 'land_program', variant);
        return result(Q, (access === 'equal' ? '' : L('The land goes first to Polish settlers. ', 'Ziemia trafia najpierw do polskich osadników. ')) +
          launchPrepared(Q, project));
      }
      case 'agriculture_development':
      case 'education_program':
      case 'minority_school_rights': {
        const typeId = cardId === 'agriculture_development' ? 'agriculture_development' : cardId === 'education_program' ? 'education_program' : 'minority_schools';
        const project = prepareProject(Q, typeId, option, ppsFields, {match: p => p.sponsor === 'pps' && (p.variant === option || typeId === 'minority_schools')});
        if (PROJECT_TYPES[typeId].tranches && !project.tranche) project.tranche = nextTranche(S, typeId, option);
        if (option === 'polish_dominance') checkConstraints(Q, 'legal_equality', 'discrimination', {instrument: 'polish_dominance'});
        const text = launchPrepared(Q, project);
        // Z — 0.97 (decision 2): the national democrats react to the language rule when it starts.
        const relations = PROJECT_TYPES[typeId].variants[option].relations;
        if (typeId === 'minority_schools' && relations && project.status !== 'prepared') {
          applyOnce(project, 'relations', () => {
            for (const party of Object.keys(relations).sort()) government.changeRelation(Q, party, relations[party], typeId + ':' + project.id);
          });
        }
        return result(Q, text);
      }
      case 'economic_democracy': {
        const TYPES = {works_councils: ['works_councils', 'works_councils'], cooperative_credit: ['cooperative_credit', 'cooperative_credit'],
          socialise_mining: ['mining_socialisation', 'socialise_mining']};
        const [typeId, variantId] = TYPES[option];
        const project = prepareProject(Q, typeId, variantId, ppsFields, {match: p => p.sponsor === 'pps'});
        return result(Q, launchPrepared(Q, project));
      }
      case 'justice_policy':
      case 'family_law': {
        const [typeId, variantId] = JUSTICE_TYPES[option];
        return result(Q, launchPrepared(Q, prepareProject(Q, typeId, variantId, ppsFields, {match: p => p.sponsor === 'pps'})));
      }
      case 'heritage_restoration': {
        if (option === 'science' || option === 'radio') {
          const typeId = option, variantId = option === 'science' ? 'universities' : 'broadcasting';
          return result(Q, launchPrepared(Q, prepareProject(Q, typeId, variantId, ppsFields)));
        }
        const object = heritageTarget(S);
        const existing = projectsOf(S, 'heritage', p => p.policy_choices.object === object)[0];
        if (existing && existing.status === 'executing') {
          // A change of scope updates the charge of the remaining works; one reward at the end (12.8).
          const monthsDone = existing.progress / 100 * existing.duration_months;
          const extra = repriceProject(Q, existing, 'restoration', t);
          existing.progress = 100 * monthsDone / existing.duration_months;
          existing.history.push({t: t, kind: 'extended', to: 'restoration'});
          return result(Q, L('The conservation of ' + HERITAGE_OBJECTS[object] + ' becomes a wider restoration; it costs ' + unitsText(extra) + ' more.',
            'Konserwacja ' + heritageName(object, 'gen') + ' staje się szerszą restauracją; kosztuje o ' + unitsText(extra) + ' więcej.'));
        }
        const fields = Object.assign({policy_choices: {object: object}}, ppsFields);
        const project = prepareProject(Q, 'heritage', 'restoration', fields, {match: p => p.policy_choices.object === object});
        return result(Q, launchPrepared(Q, project));
      }
    }
    throw new Error('chooseOption: unknown card ' + cardId);
  }

  // Z — 1.01: what an instrument of the Treasury brought to the pool, in words.
  // Z — 2.45: the page „Kto zapłaci?” of the card „Podatki i pożyczki”.
  const TAX_OPTIONS = Object.freeze(['progressive', 'broad', 'land_tax', 'indirect']);
  const TAX_RESULTS = Object.freeze({
    progressive: ['From this month the rich pay a tax on high incomes and wealth.', 'Od tego miesiąca bogaci płacą podatek od wysokich dochodów i majątków.'],
    broad: ['From this month shops, workshops and factories pay a higher tax on every sale.', 'Od tego miesiąca sklepy, warsztaty i fabryki płacą wyższy podatek od każdej sprzedaży.'],
    land_tax: ['From this month the owners of land pay a higher land tax.', 'Od tego miesiąca właściciele ziemi płacą wyższy podatek gruntowy.'],
    indirect: ['From this month salt, sugar and matches cost more, because the taxes on them rise.', 'Od tego miesiąca sól, cukier i zapałki są droższe, bo rosną podatki od tych towarów.']});
  // „Podnieś podatki” is open when one of the four taxes is.
  function taxesStatus(Q) {
    const list = TAX_OPTIONS.map(option => optionStatus(Q, 'finance_package', option));
    return list.some(s => s.available) ? OK : list[1];
  }
  function poolNote(kind) {
    const value = INSTRUMENTS[kind].pool;
    return value ? L(' The budget gains ' + unitsText(value).replace(/^(\d+) budget unit/, '$1 unit') + '.', ' Budżet zyskuje ' + num(value) + ' ' +
      rules.plural(value, 'jednostkę', 'jednostki', 'jednostek') + '.') : '';
  }

  // Z — 1.21 (decision 3A of 22 XI 2026): the result of a ministry decision in short lines, one sentence a line, instead of one run of text.
  const RESULT_BREAK = '<br>';
  const resultLines = text => String(text).replace(/\n/g, RESULT_BREAK).replace(/([.!?])\s+(?=[A-ZĄĆĘŁŃÓŚŹŻ„])/g, '$1' + RESULT_BREAK);
  function result(Q, text) {
    Q.pl_gc_result = resultLines(text);
    return {text: text};
  }
  // The partners that object to a reform, in one line (Z — 1.21).
  function objectionsLine(objections) {
    const names = objections.map(o => government.partyWords(o.party) + ' (+' + o.delta + ')');
    const list = names.length > 1 ? names.slice(0, -1).join(', ') + L(' and ', ' i ') + names[names.length - 1] : names[0];
    return L('Objecting in the coalition: ' + list + '; the tension grows.', 'Sprzeciw w koalicji: ' + list + '; spory się zaostrzają.');
  }

  function lawNote(law) {
    if (!law || law.decree) return '';
    if (law.status === 'enacted') return L(' The law is in force.', ' Ustawa obowiązuje.');
    if (law.status === 'in_procedure') return L(' The Sejm has passed the law; it waits for the Senate (' + law.senate_notice_due + ').',
      ' Sejm uchwalił ustawę; czeka ona na Senat (' + isoText(law.senate_notice_due) + ').');
    return '';
  }

  // A PPS instrument of card 8.3: one decision, the vote in the same decision, the dated procedure after.
  function adoptInstrument(Q, kind) {
    const S = Q.S, spec = INSTRUMENTS[kind], t = Q.time;
    if (!spec.law) {
      applyInstrument(Q, kind, t, {sponsor: 'pps', pps_answers: true});
      return null;
    }
    return submitLaw(Q, {kind: 'instrument', title: spec.name.charAt(0).toUpperCase() + spec.name.slice(1), sponsor: 'pps',
      programme: {fiscal: spec.position}, pps_vote: 'yes', instrument: kind, points: kind === 'emission' ? emissionPoints(Q) : 0, decree: true});
  }

  // Display fields of one card: the budget forecast, its running projects, and each option's reason.
  // Z — 1.07: the prices of 2 and 3 units in the texts of the cards, as reformism changes them (pl_cost2n: the nominative of Polish).
  function costWords(Q) {
    const S = Q.S, word = (n, nom) => n === 1 ? L('1 budget unit', nom ? '1 jednostka budżetu' : '1 jednostkę budżetu') :
      L(n + ' budget units', n + ' jednostki budżetu');
    const two = S ? profilePrice(S, null, 2, 'pps') : 2, three = S ? profilePrice(S, null, 3, 'pps') : 3;
    Q.pl_cost2 = word(two, false);
    Q.pl_cost2n = word(two, true);
    Q.pl_cost3 = word(three, false);
    // Z — 2.41 (R1 2.15): the answer of Labour to the credit crisis starts the benefits, or widens those that already work (Z — 2.47: at their price).
    const working = S && S.projects ? operatingProtection(S) : null;
    const protect = S ? profilePrice(S, 'worker_protection', working ? widerPrice(S, working) : PROJECT_TYPES.worker_protection.variants.full.price, 'pps') : 3;
    Q.pl_cost_protect = word(protect, false);
    Q.pl_cost_protectn = word(protect, true);
    const soc = S ? profilePrice(S, 'socialise_mining', 3, 'pps') : 3;
    Q.pl_cost_soc = word(soc, false);
    Q.pl_cost_socn = word(soc, true);
  }
  const MINORITY_PROMISES = Object.freeze({territorial_autonomy: ['self-government in the east', 'samorząd na wschodzie'],
    school_rights: ['schools in the languages of the minorities', 'szkoły w językach mniejszości'],
    language_rights: ['schools in the languages of the minorities', 'szkoły w językach mniejszości']});
  function minorityPromiseText(Q) {
    const S = Q.S, out = [];
    for (const id of S.cabinet && S.cabinet.status === 'active' ? S.cabinet.agreement_ids : []) {
      const a = S.agreements[id];
      if (!a || (a.status !== 'active' && a.status !== 'breached') || a.parties.indexOf('pps') < 0) continue;
      for (const o of a.obligations || []) {
        if (!MINORITY_PROMISES[o.topic] || o.status !== 'active' || o.fulfillment >= 1) continue;
        const name = L(MINORITY_PROMISES[o.topic][0], MINORITY_PROMISES[o.topic][1]);
        const text = name + (o.due_at !== null && o.due_at !== undefined ? L(' by ' + rules.monthYear(o.due_at), ' do ' + rules.monthYear(o.due_at, 'gen')) : '');
        if (out.indexOf(text) < 0) out.push(text);
      }
    }
    return out.length ? L('We promised the minorities: ', 'Obiecaliśmy mniejszościom: ') + out.join('; ') + '.' : '';
  }

  // Z — 1.11 (decision 5A): the card warns when a decision could take the pool below zero.
  // Z — 1.38 (decision D1A of 25 XI 2026): one sentence; below zero the reading of the budget already names the printing and the programmes.
  function deficitWarning(pool) {
    if (pool >= 3) return '';
    if (pool < 0) return L((pool > -3 + 1e-9 ? ' The ministries can put the budget at most three units into debt.' : ' There is no money left for new spending.'), (pool > -3 + 1e-9 ? ' Resorty mogą zadłużyć budżet najwyżej na trzy jednostki.' : ' Na nowe wydatki nie ma już pieniędzy.'));
    return L(' If we spend more than there is, the state prints the missing money; the ministries can put the budget at most three units into debt', ' Jeśli wydamy więcej, niż jest w kasie, państwo dodrukuje pieniądze; resorty mogą zadłużyć budżet najwyżej na trzy jednostki') +
      (pool < 1 ? L(', but in a deep deficit the programmes run only at half strength.', ', ale przy głębokim deficycie programy działają tylko w połowie.') : '.');
  }
  // Z — 1.01: the same reading as the top bar — the budget pool from which the options pay.
  const budgetLine = S => L('Budget: ', 'Budżet: ') + economy.poolText(S.economy.budget) + '.' + deficitWarning(S.economy.budget);
  const PACT_CARD_WORDS = Object.freeze({
    finance_package: ['A tax on the rich would break the pact with the Lewiatan.', 'Podatek od bogatych zerwie pakt z Lewiatanem.'],
    industrial_policy: ['The public control of a plant would break the pact with the Lewiatan.', 'Kontrola publiczna zakładu zerwie pakt z Lewiatanem.'],
    economic_democracy: ['Works councils or the socialisation of coal mining would break the pact with the Lewiatan.', 'Rady zakładowe albo uspołecznienie górnictwa zerwą pakt z Lewiatanem.']});
  const DEAL_CARD_WORDS = Object.freeze({
    finance_package: ['A tax on the rich would break our settlement with the industrialists, and the factories would halt again.', 'Podatek od bogatych złamie ugodę z przemysłowcami i fabryki znów staną.'],
    industrial_policy: ['The public control of a plant would break our settlement with the industrialists, and the factories would halt again.', 'Kontrola publiczna zakładu złamie ugodę z przemysłowcami i fabryki znów staną.'],
    economic_democracy: ['The socialisation of coal mining would break our settlement with the industrialists, and the factories would halt again.', 'Uspołecznienie górnictwa złamie ugodę z przemysłowcami i fabryki znów staną.']});
  // The same warning on the bill on the progressive tax and on the crisis of the banks (PolishSecurity.financeView).
  const dealWarning = (S, t, bill) => (!economy.dealRuns(S.economy, t) ? '' : bill ?
    L(' If the Sejm passes it, it breaks our settlement with the industrialists, and the factories will halt again.',
      ' Jeśli Sejm ją uchwali, złamie to naszą ugodę z przemysłowcami i fabryki znów staną.') :
    L(' This breaks our settlement with the industrialists, and the factories will halt again.', ' To złamie ugodę z przemysłowcami i fabryki znów staną.'));
  function cardView(Q, cardId) {
    costWords(Q);
    const S = Q.S, card = CARDS[cardId];
    Q.pl_gc_budget = budgetLine(S);
    // Z — 2.09 (the user's decision of 27 XII 2026): the options of these cards against capital break the pact with the Lewiatan.
    const pactCard = PACT_CARD_WORDS[cardId], pactSecurity = securityModule();
    if (pactCard && pactSecurity && pactSecurity.pactActive && pactSecurity.pactActive(S)) Q.pl_gc_budget += ' ' + L(pactCard[0], pactCard[1]);
    // Z — 2.45: the same for the settlement after the strike of capital.
    if (DEAL_CARD_WORDS[cardId] && economy.dealRuns(S.economy, Q.time)) Q.pl_gc_budget += ' ' + L(DEAL_CARD_WORDS[cardId][0], DEAL_CARD_WORDS[cardId][1]);
    const types = Object.keys(PROJECT_TYPES).filter(id => PROJECT_TYPES[id].card === cardId || (cardId === 'finance_package' && id === 'collection') ||
      (cardId === 'social_welfare' && id === 'old_age_insurance'));
    const lines = mergeSameLines(projectsOf(S, null, p => types.indexOf(p.type) >= 0).map(p => describeProject(p, S)));
    // Z — 1.10: nothing is written when the card has no project yet (the user's note of 8 XI 2026).
    Q.pl_gc_projects = lines.join(' ');
    if (cardId === 'heritage_restoration') Q.pl_gc_radio_title = L(RADIO_TITLES[radioStage(Q)][0], RADIO_TITLES[radioStage(Q)][1]);
    for (const option of card.options) {
      const status = optionStatus(Q, cardId, option);
      Q['pl_' + cardId + '_' + option + '_why'] = status.reason;
    }
    // Z — 2.04 (13A): the trust of the police on the card „Policja” from chapter III.
    if (cardId === 'internal_security') {
      const security = securityModule(), counts = !!security && security.policeTrustCounts(S);
      Q.pl_police_training_shown = counts ? 1 : 0;
    }
    const unions = unionsModule();
    // Z — 0.94: the state the cards name in their first sentences.
    if (cardId === 'labor_rights') Q.pl_gc_business = String(Math.round(S.economy.business_pressure));
    // Z — 2.41 (R3 2.23, 3.15): the money before and after the złoty; the plant that the rescue or the public management takes.
    if (cardId === 'finance_package') {
      Q.pl_gc_zloty = S.economy.currency_regime === 'zloty' ? 1 : 0;
      // Z — 2.45: what the taxes will bring in January, and why „Podnieś podatki” is closed.
      const units = economy.yearRevenue(S.economy);
      Q.pl_gc_taxes = Q.pl_gc_zloty ? L('In January the taxes will bring about ' + units + ' ' + (units === 1 ? 'unit' : 'units') + '.',
        'W styczniu podatki dadzą około ' + units + ' ' + rules.plural(units, 'jednostki', 'jednostek', 'jednostek') + '.') : '';
      Q.pl_finance_package_taxes_why = taxesStatus(Q).reason || '';
    }
    if (cardId === 'industrial_policy') {
      const plantAcc = plant => !plant ? L('a plant', 'zakład') : plant.branch === 'rail' ? L('a railway workshop', 'warsztat kolejowy') : L('a factory in trouble', 'fabrykę w kłopotach');
      Q.pl_gc_rescue_plant = plantAcc(S.enterprises && rescueTarget(S));
      Q.pl_gc_control_plant = plantAcc(S.enterprises && publicControlTarget(S));
    }
    if (cardId === 'social_welfare') {
      const protection = operatingProtection(S);
      Q.pl_gc_protection_level = protection ? (protection.scope || 1) : 0;
    }
    if (cardId === 'public_works') Q.pl_gc_unemployment = num(round(S.economy.unemployment, 1));
    // Z — 0.97: the state the cards of Agriculture and Education name in their first sentences.
    if (cardId === 'agriculture_development') Q.pl_gc_agrarian = String(Math.round(S.society.agrarian_pressure));
    if (cardId === 'land_program') {
      Q.pl_gc_land_left = landTranchesLeft(S);
      Q.pl_land_settlers_line = landSettlersLine(S);
      // Z — 1.79 (D): the church land waits for the next part of the reform.
      const deal = churchLand(S);
      Q.pl_gc_land_church = deal && (deal.used_at === null || deal.used_at === undefined) ?
        L('Under the deal on the concordat the next part of the reform also takes the church land above its norms.',
          'Na mocy umowy przy konkordacie następna część reformy obejmie też ziemię kościelną ponad jego normy.') : '';
    }
    if (cardId === 'heritage_restoration') Q.pl_gc_heritage_object = heritageName(heritageTarget(S) || 'zamek', 'acc');
    // Z — 0.99: the cards of the Interior. Z — 1.62: the card „Policja” no longer names the command and the lawfulness of the police.
    if (cardId === 'minorities_kresy' && S.politics) Q.pl_gc_minorities = String(Math.round(politicsModule().grievanceOf(S, cell => cell.identity_id !== 'polish')));
    // Z — 1.13 (the user's note of 8 XI 2026): the card names the promise to the minorities.
    Q.pl_gc_promise = (cardId === 'minorities_kresy' || cardId === 'minority_school_rights') ? minorityPromiseText(Q) : '';
    if (cardId === 'civil_liberties' && S.politics) Q.pl_gc_violence = String(Math.round(S.politics.violence));
    // Z — 1.02: the card Sprawy wojskowe names the pressure towards a coup.
    if (cardId === 'military_policy' && S.coup) Q.pl_gc_coup_pressure = String(Math.round(S.coup.pressure));
    if (cardId === 'justice_policy' && S.politics) Q.pl_gc_democracy = String(Math.round(S.politics.democracy));
    // Z — 1.29 (S4 of the wording review): the same states in words for the first sentences of the Polish cards.
    const band = (v, cuts, words) => words[cuts.filter(c => v >= c).length];
    if (cardId === 'labor_rights') Q.pl_gc_business_words = band(S.economy.business_pressure, [40, 60], ['są na razie spokojni', 'są już niezadowoleni', 'wstrzymują inwestycje']);
    if (cardId === 'social_welfare') Q.pl_gc_protection_words = ['', 'Zasiłki dostają dziś tylko niektórzy bezrobotni; możemy je rozszerzyć jeszcze dwa razy.', 'Zasiłki dostaje dziś wielu bezrobotnych; możemy je rozszerzyć jeszcze raz.', 'Zasiłki dostają dziś wszyscy bezrobotni.'][Math.min(3, Q.pl_gc_protection_level || 0)];
    if (cardId === 'agriculture_development') Q.pl_gc_agrarian_words = band(S.society.agrarian_pressure, [30, 60], ['wieś jest na razie spokojna', 'chłopi tracą cierpliwość', 'chłopi są bliscy buntu']);
    if (cardId === 'minorities_kresy' && S.politics) Q.pl_gc_minorities_words = band(politicsModule().grievanceOf(S, cell => cell.identity_id !== 'polish'), [30, 60], ['są na razie spokojne', 'są coraz bardziej rozgoryczone', 'są bliskie buntu']);
    if (cardId === 'civil_liberties' && S.politics) Q.pl_gc_violence_words = band(S.politics.violence, [20, 40], ['Starcia zdarzają się na razie rzadko.', 'Starcia zdarzają się coraz częściej.', 'Przemoc polityczna jest na porządku dziennym.']);
    if (cardId === 'military_policy' && S.coup) {
      const sec = securityModule();
      Q.pl_gc_army_words = sec && sec.armyMoodWord ? sec.armyMoodWord(S) : '';
    }
    if (cardId === 'military_policy') militaryView(Q);
    if (cardId === 'justice_policy' && S.politics) Q.pl_gc_democracy_words = band(S.politics.democracy, [45, 65], ['słabe', 'umiarkowane', 'silne']);
    if (cardId === 'labor_rights' && unions && S.unions) Q.pl_gc_collective_branch = unions.branchName(unions.collectiveTarget(Q) || 'industry').toLowerCase();
    Q.pl_gc_plants = unions && S.enterprises && (cardId === 'labor_rights' || cardId === 'industrial_policy') ? unions.plantsLine(S) : '';
    // Z — Koalicja: an option that partners of this cabinet reject says so on the card. Z — 1.32: the voters are named by the
    // option itself („the peasants trust PPS more”) and by the result of the decision, so the card adds no sentence of its own.
    for (const option of card.options) Q['pl_' + cardId + '_' + option + '_coalition'] = government.reformEffectText(Q, cardId + '.' + option);
    Q.pl_gc_result = '';
    // Z — 1.98: the step of our plan on the crisis on this card (PolishSecurity.crisisStepView).
    const security = securityModule();
    if (security && security.crisisStepView) security.crisisStepView(Q, cardId);
  }

  // Z — 1.60 (audit of chapter II): two identical programmes (public works launched twice) are one line with their number, not the
  // same sentence twice.
  const COUNT_WORDS = Object.freeze({2: ['two', 'dwa'], 3: ['three', 'trzy'], 4: ['four', 'cztery']});
  function mergeSameLines(lines) {
    const out = [], counts = {};
    for (const line of lines) { if (!counts[line]) out.push(line); counts[line] = (counts[line] || 0) + 1; }
    return out.map(line => {
      const n = counts[line];
      if (n < 2) return line;
      const w = COUNT_WORDS[n];
      return line.replace(/\.$/, '') + (w ? L(' (' + w[0] + ' such programmes).', ' (' + w[1] + ' takie programy).') : L(' (' + n + ' such programmes).', ' (' + n + ' takich programów).'));
    });
  }
  // Z — 2.41 (R3 2.34): the name of a programme on the line of its state, where the variant says more than the type.
  const VARIANT_LINE_PL = Object.freeze({'labor_inspection:industry_only': 'Inspekcja pracy w wielkim przemyśle', 'worker_protection:focused': 'Zasiłki dla najbardziej potrzebujących',
    'worker_protection:limited': 'Obniżone zasiłki dla bezrobotnych', 'labor_inspection:inspection': 'Inspekcja pracy',
    'public_works:employment': 'Szybkie roboty dla bezrobotnych', 'public_works:employment_small': 'Mniejsze roboty dla bezrobotnych', 'public_works:infrastructure': 'Budowa dróg, kolei i mostów',
    'public_works:housing': 'Budowa mieszkań robotniczych', 'public_works:housing_coop': 'Domy spółdzielcze z kredytem państwa', 'public_works:housing_tax': 'Miejskie domy robotnicze z podatku od wielkich mieszkań',
    'public_works:gdynia': 'Port w Gdyni i kolej na Wybrzeże', 'credit_instrument:public': 'Tańszy kredyt z funduszu publicznego', 'credit_instrument:banks': 'Tańszy kredyt z banków',
    'credit_instrument:cooperative': 'Tańszy kredyt przez spółdzielnie', 'land_program:compensated': 'Parcelacja z odszkodowaniem', 'land_program:accelerated': 'Szybka parcelacja z odszkodowaniem',
    'land_program:expropriation': 'Podział majątków bez odszkodowania', 'land_program:bank_credit': 'Parcelacja na kredyt Państwowego Banku Rolnego', 'land_program:german_estates': 'Parcelacja majątków niemieckich',
    'agriculture_development:advisory': 'Doradcy i narzędzia dla wsi', 'agriculture_development:consolidation': 'Komasacja gruntów', 'agriculture_development:cooperative_processing_sales': 'Spółdzielcze przetwórnie i sprzedaż',
    'education_program:rural_access': 'Budowa szkół na wsi', 'education_program:urban_worker_adult_access': 'Kursy dla dorosłych robotników', 'education_program:secular': 'Szkoła świecka',
    'minority_schools:own_language': 'Szkoły w językach mniejszości', 'minority_schools:agreed_bilingual': 'Szkoły dwujęzyczne', 'minority_schools:polish_dominance': 'Szkoły mniejszości z językiem polskim',
    'heritage:conservation': 'Konserwacja zabytku', 'heritage:restoration': 'Odnowa zabytku', 'limited_autonomy:autonomy': 'Samorząd wojewódzki na wschodzie', 'limited_autonomy:regional_sejm': 'Autonomia Galicji Wschodniej',
    'tenant_protection:rent_suspension': 'Zawieszenie podwyżek czynszu', 'old_age_insurance:pension_state': 'Państwowa instytucja ubezpieczeń społecznych', 'old_age_insurance:pension_white': 'Ubezpieczenie pracowników umysłowych'});
  const TRANCHE_WORDS_PL = Object.freeze(['pierwsza', 'druga', 'trzecia']);
  const PLURAL_LINE_PL = /^(Zasiłki|Obniżone zasiłki|Szybkie roboty|Mniejsze roboty|Domy|Miejskie domy|Doradcy|Spółdzielcze przetwórnie|Kursy|Szkoły|Rady|Zamówienia|Prawa|Języki|Sądy|Bezpłatne|Śluby|Równe)/;
  function describeProject(p, S) {
    const type = PROJECT_TYPES[p.type];
    const plant = S && p.policy_choices && p.policy_choices.plant_id ? plantOf(S, p.policy_choices.plant_id) : null;
    if (PL()) {
      // Z — 2.41 (R3 2.34): the name of the programme once, the part of the country in words, one colon.
      const own = VARIANT_LINE_PL[p.type + ':' + p.variant];
      const namePl = (own || PROJECT_NAMES_PL[p.type]) + (p.policy_choices && p.policy_choices.object ? ' (' + heritageName(p.policy_choices.object) + ')' : '') +
        (plant ? ' (' + plantLabel(plant) + ')' : '') + (p.tranche ? ', ' + (TRANCHE_WORDS_PL[p.tranche - 1] || p.tranche + '.') + ' z trzech części kraju' : '');
      let statePl;
      if (p.status === 'prepared' || p.status === 'idea') statePl = p.status === 'idea' ? 'trwają przygotowania' : 'wszystko gotowe, można zaczynać';
      else if (p.status === 'executing') statePl = !p.authorized ? 'czekamy na ustawę' : p.duration_months === 1 && !p.progress ? 'właśnie się zaczyna' :
        'gotowe w ' + Math.round(p.progress) + '%';
      else if (p.status === 'operating') statePl = 'działa' + (PLURAL_LINE_PL.test(namePl) ? 'ją' : '') + (p.ends_at ? ' do ' + rules.monthYear(p.ends_at - 1, 'gen') : '');
      else if (p.status === 'completed') statePl = 'zakończono';
      else if (p.status === 'stopped') statePl = 'wstrzymano, żeby ustąpić koalicjantowi';
      else statePl = p.status;
      const reason = p.interruption_reason && (p.status === 'executing' || p.status === 'operating') ? rules.storedText(p.interruption_reason).replace(/\.$/, '') : '';
      return namePl + ': ' + statePl + (reason ? '; ' + reason.charAt(0).toLowerCase() + reason.slice(1) : '') + '.';
    }
    const name = type.name + (p.policy_choices && p.policy_choices.object ? ' — ' + HERITAGE_OBJECTS[p.policy_choices.object] : '') +
      (plant ? ' — the ' + plantLabel(plant) : '') +
      ' (' + VARIANT_NAMES[p.variant] + (p.tranche ? ', tranche ' + p.tranche : '') + (p.scope > 1 ? ', scope ' + p.scope : '') + ')';
    let state;
    if (p.status === 'prepared' || p.status === 'idea') state = p.status === 'idea' ? 'in preparation' : 'prepared, waiting for its launch';
    else if (p.status === 'executing') state = !p.authorized ? 'waiting for its law' : p.duration_months === 1 && !p.progress ? 'under way' :
      'under way, ' + Math.round(p.progress) + '%';
    else if (p.status === 'operating') state = 'operating' + (p.ends_at ? ' until ' + rules.monthOf(p.ends_at - 1) + '/' + rules.yearOf(p.ends_at - 1) : '');
    else if (p.status === 'completed') state = 'completed';
    else if (p.status === 'stopped') state = 'stopped as a concession to a coalition partner';
    else state = p.status;
    const note = p.interruption_reason && (p.status === 'executing' || p.status === 'operating') ? ' ' + p.interruption_reason.replace(/\.$/, '') : '';
    return name + ': ' + state + note + '.';
  }

  // ---- Launching a reform (12.2) -------------------------------------------------------------------------

  // Z — 0.93 (decision 4A of 24 X 2026): a reform starts in the decision that chooses it — its law goes to the Sejm and its
  // financing is checked at once; the card “Prepared Reforms” is gone. A reform stays prepared only when the Sejm rejects its
  // law; choosing the same option again files it again.
  function agendaProject(S, typeId) {
    return projectsOf(S, typeId, p => p.status === 'prepared' && p.sponsor === 'pps')[0] || null;
  }

  // The conditions of a launch: the same law refused with nothing changed, the financing of the currency reform, and its price in
  // the pool (Z — 1.01; the currency reform answers a crisis and may start with an empty pool).
  function launchStatus(Q, typeId, variantId, prepared) {
    if (prepared && prepared.rejected_forecast && prepared.rejected_forecast === lawForecastKey(Q, prepared)) {
      return no(L('The same law was refused and nothing has changed since.', 'Ta sama ustawa została odrzucona i od tego czasu nic się nie zmieniło.'));
    }
    if (typeId === 'currency_reform') {
      const financing = launchFinancing(Q, prepared || {variant: variantId});
      return financing.blocked ? no(financing.blocked) : OK;
    }
    return affordStatus(Q, prepared ? (prepared.price_B || 0) : (PROJECT_TYPES[typeId].variants[variantId].price || 0), typeId);
  }

  // The necessary package of the stabilisation is part of its launch (17.12): rapid cuts need adopted
  // cuts of at least 1 B, the protected variant an operating protection and its financing.
  function launchFinancing(Q, project) {
    const S = Q.S, E = S.economy, t = Q.time;
    const kinds = [];
    if (project.variant === 'rapid_cuts' && !runningInstrument(E, 'admin_cuts', t) && !runningInstrument(E, 'benefit_cut', t)) kinds.push('admin_cuts');
    if (project.variant === 'protected') {
      if (!operatingProtection(S)) return {blocked: L('First a protection for the unemployed must be working.', 'Najpierw musi działać ochrona bezrobotnych.'), kinds: []};
      if (!runningInstrument(E, 'wealth_tax', t) && !runningInstrument(E, 'loan', t)) {
        const kind = dealHolds(Q) && !instrumentBlocked(Q, 'loan') ? 'loan' : !instrumentBlocked(Q, 'wealth_tax') ? 'wealth_tax' : !instrumentBlocked(Q, 'loan') ? 'loan' : null;
        if (!kind) return {blocked: L('No financing of the protection is available: neither a wealth tax nor a loan.', 'Brak pieniędzy na zasiłki: nie ma ani podatku majątkowego, ani pożyczki.'), kinds: []};
        kinds.push(kind);
      }
    }
    const policy = kinds.reduce((n, kind) => n + (INSTRUMENTS[kind].pool || 0), 0);
    return {kinds: kinds, policy: policy};
  }

  // What the launch costs, in words (Z — 1.01): its price, paid once, and its effects at the end of the month — for the currency
  // reform, the months until the złoty.
  function launchCostText(project, S) {
    const price = S ? profilePrice(S, project.type, project.price_B || 0, project.sponsor) : project.price_B || 0;
    const cost = price ? L('costs ' + unitsText(price), 'kosztuje ' + unitsText(price)) : L('no cost to the budget', 'bez kosztu dla budżetu');
    // Z — 1.10: no note of the end of the month (the user's note of 8 XI 2026); only the currency reform names its months.
    if (project.type !== 'currency_reform') return cost;
    return cost + '; ' + L('the złoty comes in ' + months(project.duration_months), 'złoty wejdzie za ' + months(project.duration_months));
  }

  // Z — 2.41 (PL-FACTS-2.41): the radio at its date: before August 1925 there was none; then the company Polskie Radio had an exclusive licence, and in
  // 1935 and soon after the state (here: the sanacja) bought nearly all of it.
  const radioStage = Q => (Q.time < T(1925, 8) ? 'first' : Q.time >= T(1936, 1) && campIn(Q.S, T(1935, 12)) ? 'speakers' : 'company');
  const RADIO_TITLES = Object.freeze({first: ['Build a public radio', 'Zbuduj publiczne radio'], company: ['Take over the Polish Radio as the property of the state', 'Przejmij Polskie Radio na własność państwa'],
    speakers: ['Set up radio loudspeakers in community halls and in the villages', 'Ustaw głośniki radiowe w świetlicach i na wsi']});
  // Z — 2.41 (R3 2.35): what the launch of a programme means, in the words of its option.
  const STARTED = Object.freeze({
    labor_inspection: ['The labour inspectors begin to check whether the plants keep to the eight-hour day.', 'Inspektorzy pracy zaczynają sprawdzać, czy zakłady przestrzegają ośmiogodzinnego dnia pracy.'],
    worker_protection: ['The unemployed begin to receive a benefit every week.', 'Bezrobotni zaczynają co tydzień dostawać zasiłek.'],
    'public_works:employment': ['The unemployed begin to work on the public works.', 'Bezrobotni zaczynają pracę przy robotach publicznych.'],
    'public_works:infrastructure': ['The building of roads, railways and bridges begins.', 'Zaczyna się budowa dróg, kolei i mostów.'],
    'public_works:housing': ['The building of workers’ housing begins.', 'Zaczyna się budowa mieszkań robotniczych.'],
    'public_works:gdynia': ['The building of the port of Gdynia and of the railway to the coast begins.', 'Zaczyna się budowa portu w Gdyni i kolei na Wybrzeże.'],
    'credit_instrument:public': ['A public fund begins to lend at a lower rate.', 'Fundusz publiczny zaczyna udzielać tańszego kredytu.'],
    'credit_instrument:banks': ['The government and the banks sign an agreement on cheaper credit.', 'Rząd i banki podpisują porozumienie o tańszym kredycie.'],
    'credit_instrument:cooperative': ['The cooperatives begin to lend at a lower rate to peasant farms and workshops.', 'Spółdzielnie zaczynają udzielać tańszego kredytu gospodarstwom chłopskim i warsztatom.'],
    land_program: ['The great estates of another part of the country are divided among peasants and farm workers.', 'W kolejnej części kraju wielkie majątki są dzielone między chłopów i robotników rolnych.'],
    'land_program:german_estates': ['The estates of German owners in Wielkopolska and Pomorze are divided first.', 'Jako pierwsze są dzielone majątki niemieckich właścicieli w Wielkopolsce i na Pomorzu.'],
    'agriculture_development:advisory': ['Advisers with tools go to the countryside.', 'Na wieś jadą doradcy, a z nimi narzędzia.'],
    'agriculture_development:consolidation': ['The scattered fields are put together into whole farms.', 'Rozrzucone pola są łączone w całe gospodarstwa.'],
    'agriculture_development:cooperative_processing_sales': ['The peasants’ cooperatives get money for processing and selling the crops.', 'Spółdzielnie chłopskie dostają pieniądze na przetwarzanie i sprzedaż plonów.'],
    'education_program:rural_access': ['The building of schools in the villages begins in another part of the country.', 'W kolejnej części kraju zaczyna się budowa szkół na wsi.'],
    'education_program:urban_worker_adult_access': ['Courses for adults open in the workers’ centres.', 'W ośrodkach robotniczych otwierają się kursy dla dorosłych.'],
    'education_program:secular': ['The public schools become secular.', 'Szkoły publiczne stają się świeckie.'],
    'minority_schools:own_language': ['The children of the minorities begin to learn in their own language.', 'Dzieci mniejszości zaczynają się uczyć we własnym języku.'],
    'minority_schools:agreed_bilingual': ['The schools of the minorities begin to teach in two languages.', 'Szkoły mniejszości zaczynają uczyć w dwóch językach.'],
    'minority_schools:polish_dominance': ['The schools of the minorities now have to teach in Polish.', 'Szkoły mniejszości muszą odtąd uczyć po polsku.'],
    heritage: ['The restoration of {object} begins.', 'Zaczyna się odnowa {object}.'],
    science: ['The universities get money for research.', 'Uczelnie dostają pieniądze na badania.'],
    radio: ['The building of a public radio begins.', 'Zaczyna się budowa publicznego radia.'],
    'radio:company': ['The state begins to buy up the Polish Radio company.', 'Państwo zaczyna wykupywać spółkę „Polskie Radio”.'],
    'radio:speakers': ['The first loudspeakers are set up in community halls and in the villages.', 'W świetlicach i na wsi stają pierwsze głośniki radiowe.'],
    official_languages: ['The minorities can now deal with the offices in their own language.', 'Mniejszości mogą odtąd załatwiać sprawy w urzędach we własnym języku.'],
    'limited_autonomy:autonomy': ['The eastern voivodeships begin to govern themselves under the act on self-government.', 'Województwa wschodnie zaczynają się rządzić według ustawy o samorządzie.'],
    border_protection: ['More people and money go to the protection of the eastern border.', 'Ochrona granicy wschodniej dostaje więcej ludzi i pieniędzy.'],
    press_law: ['For a year the authorities do not confiscate the press of PPS.', 'Przez rok władze nie konfiskują prasy PPS.'],
    amnesty: ['The political prisoners go free.', 'Więźniowie polityczni wychodzą na wolność.'],
    jury_courts: ['Juries will decide in political and press cases.', 'W sprawach politycznych i prasowych będą orzekać przysięgli.'],
    legal_aid: ['Workers can now get legal advice for nothing.', 'Robotnicy mogą odtąd dostać poradę prawną za darmo.'],
    civil_marriage: ['One can now marry at an office, and spouses can divorce.', 'Odtąd ślub można wziąć w urzędzie, a małżonkowie mogą się rozwieść.'],
    women_rights: ['Women now have the same rights in civil law as men.', 'Kobiety mają odtąd w prawie cywilnym takie same prawa jak mężczyźni.'],
    old_age_insurance: ['The workers are now insured for their old age.', 'Robotnicy są odtąd ubezpieczeni na starość.'],
    'old_age_insurance:pension_state': ['One state institution now insures the workers for their old age.', 'Jedna państwowa instytucja ubezpiecza odtąd robotników na starość.'],
    works_councils: ['In the larger plants the workers elect their councils.', 'W większych zakładach robotnicy wybierają swoje rady.'],
    cooperative_credit: ['The cooperatives get credit from the state.', 'Spółdzielnie dostają kredyt od państwa.'],
    mining_socialisation: ['The coal mines are socialised, and their owners get compensation.', 'Kopalnie węgla zostają uspołecznione, a właściciele dostają odszkodowania.'],
    plant_rescue: ['The credit goes out at once.', 'Kredyt zostaje wypłacony od razu.'],
  });
  // The launch itself, in the same decision (and for an event, in the same answer). Returns the text of the result.
  function launchPrepared(Q, project, opts) {
    const S = Q.S, t = Q.time, item = project.type;
    const name = L(PROJECT_TYPES[item].name, PROJECT_NAMES_PL[item] || PROJECT_TYPES[item].name);
    if (item === 'currency_reform') {
      const financing = launchFinancing(Q, project);
      const law = projectLaw(project);
      const kinds = financing.kinds;
      project.status = 'executing';
      project.started_at = t;
      project.charge_from = t;
      project.launched_at = t;
      const pkg = {id: 'pkg-pps-' + (S.economy.packages.length + 1) + '-t' + t, cabinet_id: S.cabinet.id, proposed_at: t, vote_at: t,
        instruments: kinds, project_id: project.id, necessary: false, reason: 'stabilisation', revision_of: null, pps_answer: 'support',
        pps_vote: 'yes', evaluations: [], position: packagePosition(kinds, 0), status: 'pending', law_id: null};
      S.economy.packages.push(pkg);
      const bill = submitLaw(Q, {kind: 'package', title: law.title + ' (' + VARIANT_NAMES[project.variant] + ')', package_id: pkg.id,
        project_id: project.id, sponsor: 'pps', programme: Object.assign({}, law.programme, {fiscal: pkg.position}), pps_vote: 'yes', decree: true});
      pkg.law_id = bill.id;
      project.law_id = bill.id;
      if (bill.status === 'rejected') {
        project.status = 'prepared';
        project.started_at = null;
        return L('The Sejm rejects the currency law; the reform stays prepared and can be filed again.', 'Sejm odrzuca ustawę walutową; reforma pozostaje przygotowana i można ją zgłosić ponownie.');
      }
      return L('The currency reform begins; it ' + launchCostText(project, Q.S) + '.' + (kinds.length ? ' Together with it come: ' + kinds.map(k => INSTRUMENTS[k].name).join(' and ') + '.' : ''),
        'Zaczyna się reforma walutowa; ' + launchCostText(project, Q.S) + '.' + (kinds.length ? ' Razem z nią wchodzą w życie: ' + kinds.map(instrumentName).join(' i ') + '.' : '')) + lawNote(bill);
    }
    const law = launchProject(Q, project, {sponsor: 'pps', decree: !(opts && opts.vote)});
    if (law && law.status === 'rejected') {
      return L(name + ': the Sejm rejects its law; the programme stays prepared and can be filed again.',
        name + ': Sejm odrzuca ustawę; program pozostaje przygotowany i można go zgłosić ponownie.');
    }
    // Z — 2.41 (R3 2.35): one sentence of what happens in the country, and the price only when there is one.
    const started = STARTED[item + ':' + (item === 'radio' ? radioStage(Q) : project.variant)] || STARTED[item], price = profilePrice(S, item, project.price_B || 0, project.sponsor);
    const object = project.policy_choices && project.policy_choices.object ? heritageName(project.policy_choices.object, 'gen') : '';
    return (started ? L(started[0], started[1]).replace('{object}', object) : L('The government starts the programme: ' + name + '.', 'Rząd zaczyna program: ' + name.charAt(0).toLowerCase() + name.slice(1) + '.')) +
      (price ? L(' It costs ' + unitsText(price) + '.', ' Kosztuje to ' + unitsText(price) + '.') : '') + lawNote(law);
  }

  // ---- Economic events (catalogue 9.11–9.13; 17.13) ----------------------------------------------

  // 9.11: a financial crisis without a stabilisation project; one project only.
  function stabilizationEventDue(Q) {
    const S = Q.S;
    if (!S || S.chapter.status === 'ended' || !S.economy) return false;
    if (currencyProject(S)) return false;
    return economy.fiscalCrisis(S.economy) || economy.currencyCrisis(S.economy);
  }

  // Z — 1.04: the answer to the financial crisis is recorded on the economy; a save of an earlier version knows it from the
  // resolved event.
  function stabilizationAnswered(S) {
    return (S.economy.stabilization_answered !== undefined && S.economy.stabilization_answered !== null) ||
      !!(S.events && S.events.resolved && S.events.resolved.polish_event_stabilization);
  }

  // 9.12: the credit crisis. Z — 1.04 (decision 5A of the event audit, 7 XI 2026): every player meets it; PPS answers with the
  // portfolios it holds, and without the economic ones with the party: a campaign or the help of the unions.
  const CREDIT_PORTFOLIOS = Object.freeze(['finance', 'economic', 'labor']);
  function creditEventDue(Q) {
    const S = Q.S;
    if (!S || S.chapter.status === 'ended' || !S.economy) return false;
    return economy.creditCrisis(S.economy, Q.time);
  }
  // Z — 1.04: the party answers to the two crises (P): a campaign of the Campaign card started from the event, without this
  // month's action but for 1 resource; the help of the unions for those losing work, 1 resource, the trust of the unions of
  // industry and the railways +5.
  const EVENT_CAMPAIGN_COST = 1;
  const UNION_HELP = Object.freeze({cost: 1, trust: 5, branches: Object.freeze(['industry', 'rail'])});
  function partyCashStatus(S, cost) {
    return S.party_orgs.cash + 1e-9 >= cost ? OK : no(L('Needs ' + unitsWord(cost) + '.', 'Wymaga ' + unitsWordPl(cost) + '.'));
  }
  // Which answers the event shows: the ministry answers only with their portfolio, the party answers only without the three.
  function creditOptionShown(Q, option) {
    const S = Q.S, portfolio = ppsHoldsAny(S, CREDIT_PORTFOLIOS);
    if (option === 'campaign' || option === 'unions') return !portfolio;
    if (option === 'credit') return ppsHoldsAny(S, ['finance', 'economic']);
    if (option === 'orders') return ppsHoldsAny(S, ['economic', 'labor']);
    if (option === 'protection') return ppsHolds(S, 'labor');
    return true;
  }
  const unitsWord = n => n === 1 ? '1 resource' : n + ' resources';
  const unitsWordPl = n => n === 1 ? '1 jednostki środków' : n + ' jednostek środków';

  // 9.13: I–IV 1926, the review of the protection: the sixth month of Skrzyński's cabinet with a full
  // protection of 2 B, or a budget below −2 for two months with an operating protection; once.
  function austerityEventDue(Q) {
    const S = Q.S, t = Q.time;
    if (!S || S.chapter.status === 'ended' || !S.economy || S.economy.austerity_review) return false;
    if (t < T(1926, 1) || t > T(1926, 4) || !cabinetActive(S)) return false;
    const stance = government.ppsStance(S);
    // Z — 1.46: a PPS in the cabinet meets the cuts of spring 1926 on their own card (cutsActive); the review stays for a supporter.
    if (stance !== 'supporter') return false;
    const protection = operatingProtection(S);
    if (!protection || protection.variant !== 'full') return false;
    const review = S.cabinet.pm === 'skrzynski' && t >= S.cabinet.formed_at + 5;
    return review || economy.fiscalCrisis(S.economy);
  }

  // Z — 2.47 (decision 2 A): the wider benefits cost the same on the card of Labour and in the answer to the credit crisis: the price of the
  // benefit once more; they work the same way too. Returns what PPS paid.
  const widerPrice = (S, protection) => PROJECT_TYPES.worker_protection.variants[protection.variant].price || 0;
  function widenProtection(Q, protection, t) {
    protection.scope = (protection.scope || 1) + 1;
    const extra = repriceProject(Q, protection, protection.variant, t);
    pend(protection, {system: 'grievance', stage: 7, value: -6, when: 'scope_' + protection.scope, note: 'newly covered recipients'});
    protection.history.push({t: t, kind: 'expanded', scope: protection.scope});
    // Z — 1.32: a wider benefit wins its voters too, as a limited reform.
    scheduleReformGain(Q, 'worker_protection:scope' + protection.scope, 'ministry', true, ['Wider unemployment benefits', 'Szersze zasiłki dla bezrobotnych']);
    return profilePrice(Q.S, 'worker_protection', extra, protection.sponsor);
  }

  function eventStatus(Q, kind, option) {
    const S = Q.S;
    if (kind === 'stabilization') {
      // Z — 1.04 (decision 4A of the event audit): with the Treasury PPS chooses the reform here or postpones it to the card;
      // without it the party answers with the campaign against high prices or leaves the reform to the cabinet. The toleration
      // offer to Grabski is no longer an answer of the event: it stays on the formation screen, where it works.
      const treasury = ppsHolds(S, 'finance');
      if (['rapid_cuts', 'protected', 'gradual'].indexOf(option) >= 0) {
        if (!treasury) return no(L('Needs the Treasury.', 'Wymaga resortu Skarbu.'));
        return launchStatus(Q, 'currency_reform', option, null);
      }
      if (option === 'postpone') return treasury ? OK : no(L('Needs the Treasury.', 'Wymaga resortu Skarbu.'));
      if (option === 'campaign') return treasury ? no(L('PPS holds the Treasury.', 'PPS ma resort Skarbu.')) : partyCashStatus(S, EVENT_CAMPAIGN_COST);
      if (option === 'wait') return treasury ? no(L('PPS holds the Treasury.', 'PPS ma resort Skarbu.')) : OK;
      return no(L('Unknown option.', 'Nieznana opcja.'));
    }
    if (kind === 'credit') {
      const portfolio = ppsHoldsAny(S, CREDIT_PORTFOLIOS);
      if (option === 'campaign' || option === 'unions') {
        if (portfolio) return no(L('PPS answers through its ministries.', 'PPS odpowiada przez swoje resorty.'));
        return partyCashStatus(S, option === 'campaign' ? EVENT_CAMPAIGN_COST : UNION_HELP.cost);
      }
      if (option === 'credit') {
        if (!ppsHoldsAny(S, ['finance', 'economic'])) return no(L('Needs the Treasury or Industry and Trade.', 'Wymaga resortu Skarbu albo Przemysłu i Handlu.'));
        const instrument = currentCredit(S);
        if (instrument) return no(L('The credit for the firms already exists; the ministry card takes care of it.', 'Kredyt dla zakładów już istnieje; zajmuje się nim karta resortu.'));
        return OK;
      }
      if (option === 'orders') {
        if (ppsHolds(S, 'economic') && !projectsOf(S, 'orders', p => liveProject(p)).length) return OK;
        // Z — 0.93 (decision 4A): Labour answers with quick public works started at once, within the budget rule of 11.3.
        if (ppsHolds(S, 'labor')) return launchStatus(Q, 'public_works', 'employment', agendaProject(S, 'public_works'));
        return no(L('Needs Industry and Trade for orders, or Labour for public works.', 'Wymaga resortu Przemysłu i Handlu dla zamówień albo resortu Pracy dla robót publicznych.'));
      }
      if (option === 'protection') {
        if (!ppsHolds(S, 'labor')) return no(L('Needs Labour.', 'Wymaga resortu Pracy.'));
        const protection = operatingProtection(S);
        if (protection && protection.scope >= 3) return no(L('The protection already covers its full scope.', 'Zasiłki obejmują już wszystkich bezrobotnych.'));
        return affordStatus(Q, protection ? widerPrice(S, protection) : PROJECT_TYPES.worker_protection.variants.full.price, 'worker_protection');
      }
      if (option === 'none') return OK;
      return no(L('Unknown option.', 'Nieznana opcja.'));
    }
    return no(L('Unknown event.', 'Nieznane wydarzenie.'));
  }

  // Z — 0.93 (decision 4A): a reform chosen in the answer to an event starts at once when its conditions allow; otherwise it stays
  // prepared and the ministry card starts it later.
  function eventLaunch(Q, project) {
    const status = launchStatus(Q, project.type, project.variant, project);
    if (status.available) return launchPrepared(Q, project);
    return L(PROJECT_TYPES[project.type].name + ' is prepared but cannot start yet: ' + status.reason + ' The ministry card starts it later.',
      (PROJECT_NAMES_PL[project.type] || project.type) + ': przygotowane, ale nie może jeszcze ruszyć: ' + status.reason + ' Uruchomi je później karta resortu.');
  }

  // The first answer to an event costs 0 T; the costs of the intervention are the ordinary ones.
  function eventChoose(Q, kind, option) {
    return kind === 'stabilization' ? withObjections(Q, 'currency_stabilisation.' + option, () => eventChooseRun(Q, kind, option)) :
      eventChooseRun(Q, kind, option);
  }

  function eventChooseRun(Q, kind, option) {
    const S = Q.S, t = Q.time;
    const status = eventStatus(Q, kind, option);
    if (!status.available) throw new Error('eventChoose: ' + kind + '.' + option + ': ' + status.reason);
    S.history.actions.push({t: t, action_id: 'event.' + kind + '.' + option, cost_t: 0});
    const ppsFields = {sponsor: 'pps', responsibility: {pps: 0.70}};
    if (kind === 'stabilization') {
      S.economy.stabilization_answered = t;
      if (option === 'wait') return result(Q, L('The cabinet will prepare the reform itself.', 'Rząd sam przygotuje reformę.'));
      if (option === 'postpone') {
        return result(Q, L('We postpone the reform. The Treasury can start it later on the card “Currency Stabilisation”.',
          'Odkładamy reformę. Skarb może ją rozpocząć później na karcie „Stabilizacja waluty”.'));
      }
      if (option === 'campaign') return result(Q, lateParty().eventIssueCampaign(Q, 'prices', EVENT_CAMPAIGN_COST));
      return result(Q, eventLaunch(Q, prepareProject(Q, 'currency_reform', option, ppsFields)));
    }
    if (option === 'campaign') return result(Q, lateParty().eventIssueCampaign(Q, 'unemployed', EVENT_CAMPAIGN_COST));
    if (option === 'unions') {
      rules.seedProfile(Q, 'unionism', 2, 'union_help');
      S.party_orgs.cash = Math.max(0, S.party_orgs.cash - UNION_HELP.cost);
      for (const b of UNION_HELP.branches) if (S.unions && S.unions[b]) S.unions[b].trust = clip(S.unions[b].trust + UNION_HELP.trust, 0, 100);
      S.history.reasons.push({t: t, kind: 'union_help', cost_R: UNION_HELP.cost, trust: UNION_HELP.trust});
      return result(Q, L('The unions of industry and the railways help those losing work with money and advice. They trust PPS more (trust +' + UNION_HELP.trust + ').',
        'Związki w przemyśle i na kolei pomagają zwalnianym pieniędzmi i radą. Bardziej ufają PPS (zaufanie +' + UNION_HELP.trust + ').'));
    }
    if (option === 'credit') {
      return result(Q, eventLaunch(Q, prepareProject(Q, 'credit_instrument', 'public', ppsFields)));
    }
    if (option === 'orders') {
      if (ppsHolds(S, 'economic') && !projectsOf(S, 'orders', p => liveProject(p)).length) {
        const project = createProject(Q, 'orders', 'orders', Object.assign({policy_choices: {profile: 'synthetic_orders_v1'}}, ppsFields));
        launchProject(Q, project, {sponsor: 'pps'});
        return result(Q, L('A package of public orders runs for three settlements.', 'Zamówienia publiczne potrwają trzy miesiące.'));
      }
      const works = agendaProject(S, 'public_works') || prepareProject(Q, 'public_works', 'employment', ppsFields, {match: p => p.sponsor === 'pps'});
      return result(Q, launchPrepared(Q, works));
    }
    if (option === 'protection') {
      const protection = operatingProtection(S);
      if (!protection) {
        const project = createProject(Q, 'worker_protection', 'full', ppsFields);
        launchProject(Q, project, {sponsor: 'pps'});
      } else widenProtection(Q, protection, t);
      return result(Q, L('The help for those losing work is strengthened, but no new jobs come of it.', 'Pomoc dla tracących pracę zostaje wzmocniona, ale miejsc pracy nie przybywa.'));
    }
    return result(Q, L('We do nothing new; the crisis goes on.', 'Nie podejmujemy nowych działań; kryzys toczy się dalej.'));
  }

  // 9.13 through the four answers of 9.8: the one compromise keeps 2 B with the existing financing.
  const KEEP_PROTECTION = Object.freeze({id: 'keep_full_protection', programme: Object.freeze({fiscal: 1})});

  function austerityOffer(S) {
    const offer = government.cabinetAsOffer(S);
    offer.by = 'pps';
    offer.kind = 'support_demand';
    offer.programme = Object.assign({}, S.cabinet.programme || {}, KEEP_PROTECTION.programme);
    return offer;
  }

  function austerityChoose(Q, option) {
    const S = Q.S, t = Q.time;
    S.economy.austerity_review = {t: t, option: option, cabinet_id: S.cabinet.id, status: 'open'};
    S.history.actions.push({t: t, action_id: 'event.austerity_1926.' + option, cost_t: 0});
    government.syncRelations(Q);
    if (option === 'withdraw') {
      const left = government.leaveCabinet(Q, 'pps', 'austerity_review');
      government.writeGovernmentMirrors(Q);
      S.economy.austerity_review.status = 'pps_left';
      return {option: option, fell: left.fell, accepted: false};
    }
    if (option === 'bargain' || option === 'persuade') {
      const offer = austerityOffer(S);
      const discounted = option === 'bargain' && S.cabinet.pps_threat_discounted;
      const evaluations = government.demandEvaluators(S).map(id => government.evaluatePartner(S, id, offer,
        option === 'bargain' && !discounted ? government.governmentNeed(Q, id, offer) : 0));
      const accepted = evaluations.length > 0 && evaluations.every(e => e.accept);
      S.economy.austerity_review.evaluations = evaluations;
      if (accepted) {
        S.economy.austerity_review.status = 'compromise';
        if (option === 'bargain') {
          for (const e of evaluations) if (S.actors.relations[e.actor] !== undefined) government.changeRelation(Q, e.actor, -3, 'forced_concession:austerity_1926');
        }
        return {option: option, accepted: true, evaluations: evaluations};
      }
      if (option === 'bargain') {
        S.economy.austerity_review.status = 'threat_refused';
        return {option: option, accepted: false, evaluations: evaluations, threat: true};
      }
    }
    // maintain (or a refused persuasion): the cut goes to the vote and passes if it has support.
    const cut = austerityCut(Q, 'abstain');
    return {option: option, accepted: false, cut: cut};
  }

  // After a refused threat: carry it out (leave) or back down (the cut goes to the vote; later threats
  // count as persuasion; reputation −5 once).
  function austerityThreat(Q, choice) {
    const S = Q.S;
    if (choice === 'carry_out') {
      const left = government.leaveCabinet(Q, 'pps', 'austerity_review');
      government.writeGovernmentMirrors(Q);
      S.economy.austerity_review.status = 'pps_left';
      return {fell: left.fell};
    }
    government.changeCredibility(Q, 'backdown:austerity_1926', -5, 'threat_backdown');
    S.cabinet.pps_threat_discounted = true;
    return {cut: austerityCut(Q, 'abstain')};
  }

  // The cut 2 → 1 B needs a change of the law and its support; it gives only +1 B (17.16.4).
  function austerityCut(Q, ppsVote) {
    const S = Q.S;
    const bill = submitLaw(Q, {kind: 'instrument', title: 'Cut of the unemployment benefit', sponsor: 'cabinet', programme: {fiscal: -2},
      pps_vote: ppsVote, instrument: 'benefit_cut'});
    S.economy.austerity_review.status = bill.status === 'rejected' ? 'cut_rejected' : 'cut_adopted';
    S.economy.austerity_review.law_id = bill.id;
    return bill;
  }

  // ---- Z — 1.46 (decision R3A of 28 XI 2026, in the user's framing): the cuts of spring 1926 ------------------------------------
  // From April 1926, while PPS sits in a cabinet, the cabinet plans cuts of the budget and expects PPS to back them (historically PPS
  // left the cabinet of Skrzyński on 20 IV 1926; the cuts as the occasion are a framing of the game). PPS stays and puts its name to
  // them, fights to persuade its partners — 2 resources, the cuts wait and the card comes back in a quarter — or leaves the cabinet.
  // An urgent card of the Government deck; it costs no month. Game values.
  const CUTS = Object.freeze({from: T(1926, 4), fight_cost: 2, again: 3, voters: 0.3, lewica_stay: 5, lewica_leave: -3, relation: -2, pool: 1});
  // Z — 1.55 (decision 7A of 3 XII 2026): on the path L of chapter II the card comes back in the crisis of 1930, from April, while PPS sits
  // in the cabinet; it keeps its own record (cuts_1930), so chapter I does not change. A PPS outside the cabinet meets the cut of the
  // benefit instead (PolishSecurity.benefitCutChoose).
  const CUTS_1930_FROM = T(1930, 4);
  const cutsKey = S => (rules.chapterNumber(S) === 1 ? 'cuts_1926' : 'cuts_1930');
  function cutsState(S) {
    const key = cutsKey(S);
    if (!S.politics[key]) S.politics[key] = {next_at: key === 'cuts_1926' ? CUTS.from : CUTS_1930_FROM, rounds: 0, status: 'waiting', history: []};
    return S.politics[key];
  }
  function cutsActive(Q) {
    const S = Q.S;
    if (!S || !S.politics || !S.chapter || S.chapter.status === 'ended' || government.formationPending(Q) || government.ppsStance(S) !== 'member') return false;
    // Z — 1.50: the cuts of 1926 belong to chapter I; Z — 1.55: the cuts of 1930 to the path L of chapter II, before a dissolution.
    const security = globalThis.PolishSecurity, chapter = rules.chapterNumber(S);
    if (chapter === 2 && !(security && security.legalStage2(Q) && !S.chapter_two.dissolution)) return false;
    if (chapter !== 1 && chapter !== 2) return false;
    const st = S.politics[cutsKey(S)], from = chapter === 1 ? CUTS.from : CUTS_1930_FROM;
    return (!st || st.status === 'waiting') && Q.time >= (st ? st.next_at : from);
  }
  function cutsStatus(Q, option) {
    if (!cutsActive(Q)) return no('');
    if (option === 'fight' && Q.S.party_orgs.cash + 1e-9 < CUTS.fight_cost) {
      return no(L('Needs ' + rules.units(CUTS.fight_cost) + '.', 'Wymaga ' + rules.units(CUTS.fight_cost, 'resources', 'gen') + '.'));
    }
    return OK;
  }
  function cutsView(Q) {
    const S = Q.S, st = cutsState(S);
    Q.pl_cuts_intro = (st.rounds ? L('The cabinet comes back to its cuts of the budget and again expects PPS to back them.', 'Rząd wraca do cięć w budżecie i znów oczekuje, że PPS je poprze.') :
      cutsKey(S) === 'cuts_1930' ? L('The crisis empties the treasury: the cabinet plans cuts of the budget, the benefit for the unemployed among them, and expects PPS to back them.',
        'Kryzys opróżnia skarb: rząd planuje cięcia w budżecie, w tym cięcie zasiłku dla bezrobotnych, i oczekuje, że PPS je poprze.') :
      L('The cabinet plans cuts of the budget and expects PPS to back them.', 'Rząd planuje cięcia w budżecie i oczekuje, że PPS je poprze.'));
    // Z — 2.42 (the user's approval of 1 I 2027): in the spring of 1926 the right and PSL Piast can govern without us; a vote for the cuts lowers the
    // risk that they break the coalition (PolishGovernment.settleBroadCoalition).
    const right = government.broadBreaks(S, Q.time);
    Q.pl_cuts_right = right ? 1 : 0;
    Q.pl_cuts_risk = right ? L(' The right may break the coalition in the meantime.', ' Prawica może w tym czasie zerwać koalicję.') : '';
    if (right) Q.pl_cuts_intro += ' ' + L('The National Democrats, the Christian Democrats and PSL “Piast” have a majority in the Sejm without us and may break the coalition to form a cabinet of their own.',
      'Endecja, chadecja i PSL „Piast” mają w Sejmie większość bez nas i mogą zerwać koalicję, żeby utworzyć własny rząd.');
    Q.pl_cuts_fight_why = cutsStatus(Q, 'fight').reason || '';
    // Z — 1.60 (audit of chapter II): the option names the party that holds the Treasury, or nobody when it is ours or an expert's.
    const treasury = S.cabinet && S.cabinet.portfolios && S.cabinet.portfolios.finance;
    Q.pl_cuts_treasury = treasury && treasury !== 'pps' && WITH_PL[treasury] && S.actors.relations[treasury] !== undefined ?
      L(', but our relations with ' + WITH_EN[treasury] + ', which holds the Treasury, worsen (−' + Math.abs(CUTS.relation) + ')',
        ', ale stosunki z ' + WITH_PL[treasury] + ', partią ministra skarbu, się pogarszają (−' + Math.abs(CUTS.relation) + ')') : '';
  }
  function cutsChoose(Q, option) {
    const S = Q.S, t = Q.time, st = cutsState(S), status = cutsStatus(Q, option), key = cutsKey(S);
    if (!status.available) throw new Error('cutsChoose: ' + option + ': ' + status.reason);
    const cause = {id: key + ':' + option + ':t' + t, kind: key, reverse: null};
    st.history.push({t: t, option: option});
    S.history.actions.push({t: t, action_id: 'government.' + key + '.' + option, cost_t: 0});
    if (option === 'stay') {
      st.status = 'stayed';
      economy.changePool(S, CUTS.pool, t, key, 'Budget cuts', 'Cięcia w budżecie');
      if (electorate.hasCells(S)) {
        electorate.shiftPps(S, electorate.filterOfList(['workers']), -CUTS.voters);
        electorate.writeClassMirrors(Q);
      }
      government.factionReaction(Q, 'lewica', {dissent: CUTS.lewica_stay}, cause);
      return L('PPS stays in the cabinet and votes for the cuts: the budget gains 1 unit, but some workers turn away from us, and the discontent of the Left of PPS rises (+' + CUTS.lewica_stay + ').',
        'PPS zostaje w rządzie i głosuje za cięciami: budżet zyskuje 1 jednostkę, ale część robotników odwraca się od nas, a niezadowolenie Lewicy PPS wzrasta (+' + CUTS.lewica_stay + ').') +
        (government.broadBreaks(S, t) ? L(' The right has fewer reasons to break the coalition.', ' Prawica ma mniej powodów, żeby zerwać koalicję.') : '');
    }
    if (option === 'fight') {
      S.party_orgs.cash = Math.max(0, S.party_orgs.cash - CUTS.fight_cost);
      const treasury = S.cabinet.portfolios && S.cabinet.portfolios.finance;
      if (treasury && treasury !== 'pps' && S.actors.relations[treasury] !== undefined) government.changeRelation(Q, treasury, CUTS.relation, cause.id);
      st.rounds += 1;
      st.next_at = t + CUTS.again;
      return L('We persuade our partners, and the cabinet puts the cuts off for a quarter.', 'Przekonujemy partnerów, a rząd odkłada cięcia na kwartał.');
    }
    st.status = 'left';
    government.factionReaction(Q, 'lewica', {dissent: CUTS.lewica_leave}, cause);
    const left = government.leaveCabinet(Q, 'pps', 'budget_cuts');
    government.writeGovernmentMirrors(Q);
    return left.fell ? L('PPS leaves the cabinet over the cuts, and the cabinet resigns. The discontent of the Left of PPS falls (−3).', 'PPS wychodzi z rządu z powodu cięć, a rząd podaje się do dymisji. Niezadowolenie Lewicy PPS spada (−3).') :
      // Z — 1.75: no motion after our own leaving; a cabinet that does not fall governs on.
      L('PPS leaves the cabinet over the cuts, and the cabinet stays in power without us. The discontent of the Left of PPS falls (−3).',
        'PPS wychodzi z rządu z powodu cięć, a rząd zostaje przy władzy bez nas. Niezadowolenie Lewicy PPS spada (−3).');
  }

  // ---- Saves from before the pool (Z — 1.01) -----------------------------------------------------------

  // A game saved before the pool keeps going: the pool starts from the last monthly reading (not below 0), the events already
  // past and the thresholds already crossed do not fire, the projects under way finish at the next settlement, and nothing that
  // was already authorised pays again. Idempotent; main calls it when a game is shown.
  function migratePool(Q) {
    const S = Q && Q.S;
    if (!S || !S.economy || S.economy.budget_model === 'pool') return false;
    const E = S.economy, t = Q.time;
    E.budget_model = 'pool';
    E.budget = Math.max(0, Math.round(E.budget || 0));
    E.pool_log = [];
    E.pool_schedule = [];
    E.pool_events_done = [];
    for (const event of economy.POOL_EVENTS) if (event.at <= t) E.pool_events_done.push(event.id);
    for (const step of economy.POOL_THRESHOLDS) {
      if ((step.above !== undefined && E.output >= step.above) || (step.below !== undefined && E.output <= step.below)) E.pool_events_done.push(step.id);
    }
    if (E.currency_regime === 'zloty') E.pool_events_done.push('zloty');
    for (const id of Object.keys(S.projects).sort()) {
      const project = S.projects[id];
      if (!project || !PROJECT_TYPES[project.type]) continue;
      const variant = PROJECT_TYPES[project.type].variants[project.variant] || {};
      project.price_B = (variant.price || 0) * (project.scope || 1);
      project.price_paid = !!project.authorized;
      project.build_budget_B = 0;
      project.upkeep_budget_B = 0;
      if (project.status === 'executing' && project.type !== 'currency_reform') project.duration_months = 1;
    }
    S.history.reasons.push({t: t, kind: 'budget_pool_migrated', pool: E.budget});
    return true;
  }

  // ---- Displays -------------------------------------------------------------------------------------

  function projectsDisplay(Q) {
    const S = Q.S;
    const lines = mergeSameLines(projectsOf(S, null, p => p.status !== 'completed' || (p.completed_at !== null && p.completed_at >= Q.time - 3)).map(p => describeProject(p, S)));
    const laws = S.parliament.laws.filter(l => l.status === 'in_procedure').map(l => L(l.title + ': passed by the Sejm, ' +
      (l.next_step === 'senate' ? 'the Senate decides by ' + l.senate_notice_due : 'back in the Sejm on ' + l.senate_return_due) + '.',
      rules.storedText(l.title) + ': uchwalona przez Sejm, ' + (l.next_step === 'senate' ? 'Senat decyduje do ' + isoText(l.senate_notice_due) :
        'wraca do Sejmu ' + isoText(l.senate_return_due)) + '.'));
    const pkg = S.economy.pending_package;
    const packageLine = pkg ? L('The cabinet proposes a package (' + (pkg.instruments.map(k => INSTRUMENTS[k].name).join(', ') || 'a project') +
      '); the Sejm votes at the settlement of ' + rules.monthOf(pkg.vote_at) + '/' + rules.yearOf(pkg.vote_at) + '.',
      'Gabinet proponuje pakiet (' + (pkg.instruments.map(instrumentName).join(', ') || 'projekt') + '); Sejm głosuje na początku ' +
      rules.monthYear(pkg.vote_at, 'gen') + '.') : '';
    return {projects: lines.join(' '), laws: laws.join(' '), package: packageLine};
  }

  // Short notices of the main screen: a package before the Sejm, the crises and the dated procedure of D.
  function economyNotices(Q) {
    const S = Q.S, E = S.economy, lines = [];
    const pkg = E.pending_package;
    if (pkg && pkg.pps_plan) {
      lines.push(L('Our budget law (' + pkg.instruments.map(kind => INSTRUMENTS[kind].name).join(', ') + ') waits for the vote of the Sejm at the settlement of ' +
        rules.monthOf(pkg.vote_at) + '/' + rules.yearOf(pkg.vote_at) + '.', 'Nasza ustawa budżetowa (' + pkg.instruments.map(instrumentName).join(', ') +
        ') czeka na głosowanie Sejmu na początku ' + rules.monthYear(pkg.vote_at, 'gen') + '.'));
    } else if (pkg) {
      lines.push(L('The cabinet proposes a package (' + (pkg.instruments.map(kind => INSTRUMENTS[kind].name).join(', ') || 'a project and its law') +
        '); the Sejm votes at the settlement of ' + rules.monthOf(pkg.vote_at) + '/' + rules.yearOf(pkg.vote_at) + '.' +
        (budgetCardAvailable(Q) ? ' PPS can answer it with the card Budget in Crisis.' : ''),
        'Gabinet proponuje pakiet (' + (pkg.instruments.map(instrumentName).join(', ') || 'projekt i jego ustawa') + '); Sejm głosuje na początku ' +
        rules.monthYear(pkg.vote_at, 'gen') + '.' + (budgetCardAvailable(Q) ? ' PPS może odpowiedzieć kartą „Budżet w kryzysie”.' : '')));
    }
    if (economy.currencyCrisis(E)) {
      lines.push(L('Currency crisis: inflation has been at least 20% a month for two months.',
        'Kryzys walutowy: od dwóch miesięcy inflacja wynosi co najmniej 20% miesięcznie.'));
    } else if (economy.fiscalCrisis(E)) {
      lines.push(L('Fiscal crisis: the budget has been below zero for two months.', 'Kryzys budżetowy: od dwóch miesięcy budżet jest poniżej zera.'));
    }
    const bill = billRecord(S);
    if (bill && bill.status === 'in_procedure') {
      lines.push(L('The unemployment bill has passed the Sejm and waits for the Senate.', 'Ustawa o bezrobociu przeszła przez Sejm i czeka na Senat.'));
    }
    if (bill && bill.status === 'pending' && cabinetActive(S) && ppsMember(S)) {
      lines.push(L('D2 of the unemployment bill waits until PPS is outside the cabinet.', 'Dalsze losy ustawy o bezrobociu rozstrzygną się, gdy PPS znajdzie się poza rządem.'));
    }
    return lines.join(' ');
  }

  // ---- Z — 1.80: the follow-ups of the matters (the user's decisions D1–D4 and notes of 12 XII 2026; HISTORICAL_SOURCES.md, PL-CARDS-1.80) ------
  // A road of a bill card, or a law it passed, comes back some months later. Z — 2.45 (point 9 of the proposal approved on 1 I 2027): as an event page, one
  // follow-up a month, which waits for its answer (from 1.80 to 2.44 an urgent card that lay two months and then took its weakest answer); it costs no
  // decision of the month. The state lives in the initiatives of the chapter and passes to the next ones.
  // Every number here is P (a gameplay simplification); the historical anchors and the TBD of each card are in PL-CARDS-1.80.
  const FOLLOW = Object.freeze({
    farm_after: 12, farm_reach: 10,           // a year after the compromise with Piast; D3: the card returns at +10 of the farm labourers' union
    levy_after: 12, cartel_after: 6, inspector_after: 3, inspector_until: 12, disaster_after: 8,
    second_gap: 6, second_reach: 5,           // our labour bill rejected at least six months ago, and our unions grew by 5 since
    stewards_first: 6, stewards_every: 24,    // the elections of shop stewards every two years (the user's note)
    passivity_skips: 3,                       // the third matter not taken up in one chapter
    militia_cost: 0.5, threat_cost: 1, brickworks_cost: 1,
    inspector_chance: 0.35, rally_brawl: 0.5,
    // Z — 1.81 (follow-ups 8–16 „after years”; the user's decisions D1–D5 of 12 XII 2026): a crisis is an unemployment of 7.5% or more (D1),
    // reached in 22 of the 26 scripted campaigns in 1925–26 and in chapter II in 1926–27 and from the summer of 1930.
    crisis: 7.5, years: 24,                    // a matter taken up at least two years ago
    fund_gap: 24,                              // the benefit fund in a crisis again only after two years
    camp_after: 12, arms_after: 6,             // the commissioners after a year of the camp, the weapons after half a year
    evict_months: Object.freeze([10, 11]),     // the winter is coming: October and November
    winter: Object.freeze([10, 11, 12, 1, 2]),  // Z — 2.45: the months in which the matter of the evictions may wait for its turn
    works_new: 6,                              // the premier formed his cabinet in the last six months
    protest_cost: 1, rent_loan_cost: 1, arbitration_cost: 1, arms_found: 1 / 3,
    partners_more: 3, partners_less: -5,       // follow-up 14: the pacification with our Ukrainian partners
    // Z — 1.95 (decision 4A): the card of the match monopoly may open from June to September 1925 (the act of 15 VII 1925).
    monopoly_from: T(1925, 6), monopoly_to: T(1925, 9)});
  const FOLLOW_CARDS = Object.freeze({farm_labourers: 'polish_followup_farm_labourers', levy: 'polish_followup_levy',
    cartel: 'polish_followup_cartel', inspector: 'polish_followup_inspector', lwow_rally: 'polish_followup_lwow_rally',
    factory_disaster: 'polish_followup_factory_disaster',
    second_chance: 'polish_followup_second_chance', stewards: 'polish_followup_stewards',
    // Z — 1.81: the follow-ups after years.
    fund_crisis: 'polish_followup_fund_crisis', sickness_funds: 'polish_followup_sickness_funds', town_council: 'polish_followup_town_council',
    coop_crisis: 'polish_followup_coop_crisis', winter_evictions: 'polish_followup_winter_evictions', militia_arms: 'polish_followup_militia_arms',
    women_hell: 'polish_followup_women_hell', works_offer: 'polish_followup_works_offer',
    // Z — 1.95 (decision 4A): the match monopoly of the summer of 1925.
    match_monopoly: 'polish_followup_match_monopoly'});
  // The follow-ups bound to a season or a vote come before the others that wait.
  const FOLLOW_FIRST = Object.freeze(['match_monopoly', 'winter_evictions', 'works_offer', 'factory_disaster', 'second_chance']);
  const FOLLOW_LABOUR_BILLS = Object.freeze(['unemployment', 'labor_inspection', 'old_age']);
  const FOLLOW_KEYS = Object.freeze(['a', 'b', 'c']);

  function followState(S) {
    const st = initiativeState(S);
    if (!st.followups) st.followups = {seq: 0, list: [], done: {}, seen: {}, last: {}};
    return st.followups;
  }
  const followOpen = (S, kind) => followState(S).list.filter(f => f.kind === kind && f.status === 'open')[0] || null;
  // Z — 2.45: a matter whose ground has gone while it waited (the law passed meanwhile, the cabinet that asked us fell) no longer comes.
  function followGone(Q, f) {
    const S = Q.S, t = Q.time;
    switch (f.kind) {
      case 'second_chance': return lawInForce(S, f.data.law) || inCabinetAsMember(S);
      case 'factory_disaster': return lawInForce(S, 'labor_inspection') || !labourTakeoverPossible(S);
      case 'works_offer': return !labourTakeoverPossible(S) || inCabinetAsMember(S);
      case 'match_monopoly': return t > FOLLOW.monopoly_to + 3 || !cabinetSits(S) || premierParty(S) === 'pps';
      case 'inspector': return !!(S.cabinet && S.cabinet.sanacja) || government.pilsudskiDead(S);
      case 'sickness_funds': return !campGoverns(S) || S.cabinet.portfolios.labor === 'pps';
      case 'town_council': return !campGoverns(S);
      case 'militia_arms': return !campGoverns(S) || !S.militia || !S.militia.armed || !!S.militia.banned;
      case 'winter_evictions': return FOLLOW.winter.indexOf(rules.monthOf(t)) < 0;
      default: return false;
    }
  }
  // The follow-up of this month: one page a month, the matters of a season or a vote first, then the longest waiting.
  function followNext(Q) {
    const S = Q.S;
    if (!S || !S.chapter || S.chapter.status === 'ended' || !S.chapter.initiatives || !S.chapter.initiatives.followups) return null;
    const list = followState(S).list;
    if (list.some(f => f.status === 'answered' && f.answered_at === Q.time)) return null;
    const rank = f => { const i = FOLLOW_FIRST.indexOf(f.kind); return i < 0 ? FOLLOW_FIRST.length : i; };
    return list.filter(f => f.status === 'open' && FOLLOW_CARDS[f.kind] && Q.time >= f.from && !followGone(Q, f))
      .sort((a, b) => rank(a) - rank(b) || a.opened_at - b.opened_at)[0] || null;
  }
  function followCurrent(Q, kind) {
    const f = followNext(Q);
    return f && f.kind === kind ? f : null;
  }
  const followAvailable = (Q, kind) => !!followCurrent(Q, kind);
  // The event is keyed by its matter, so a follow-up of the same kind may come again after years.
  function followDue(S, f) {
    if (!S.politics) return;
    if (!S.politics.due) S.politics.due = {};
    S.politics.due[FOLLOW_CARDS[f.kind]] = f.id;
  }
  function followOpenCard(S, kind, t, data) {
    const F = followState(S);
    F.seq += 1;
    const f = {id: kind + '-' + F.seq + '-t' + t, kind: kind, opened_at: t, from: t + 1, status: 'open', answer: null, answered_at: null, data: data || {}};
    F.list.push(f);
    followDue(S, f);
    S.history.reasons.push({t: t, kind: 'followup_opened', followup: kind, id: f.id});
    return f;
  }
  const historyOf = (S, id) => lawCardRecord(S, id).history;
  const enactedWith = (S, id, key) => historyOf(S, id).filter(h => h.kind === 'enacted' && h.deal === key)[0] || null;
  const inCabinetAsMember = S => cabinetSits(S) && S.cabinet.partner_ids.indexOf('pps') >= 0;
  const lawInForce = (S, id) => ['full', 'limited'].indexOf(INITIATIVE_BY_ID[id].level(S)) >= 0;
  function chapterStart(S) {
    if (rules.chapterNumber(S) < 2) return 0;
    const two = S.chapter_two || {};
    return typeof two.started_at === 'number' ? two.started_at : (two.entered_at || 0);
  }
  // The matters not taken up in this chapter (follow-up 7).
  const skippedInChapter = S => Object.keys(initiativeState(S).records || {})
    .reduce((n, id) => n + historyOf(S, id).filter(h => h.kind === 'skipped' && h.t >= chapterStart(S)).length, 0);

  // Follow-up 17: the cabinet needs our votes, is not a cabinet of the camp, and Labour is not ours. Z — 2.47: and the endecja does not sit in it.
  const endecjaSits = S => S.cabinet.party === 'zln' || (S.cabinet.partner_ids || []).indexOf('zln') >= 0;
  function labourTakeoverPossible(S) {
    return cabinetSits(S) && !S.cabinet.sanacja && !endecjaSits(S) && !government.majorityWithoutPPS(S) && S.cabinet.portfolios.labor !== 'pps';
  }
  // PPS enters the cabinet with Labour only (D2 A): the minister of labour is dismissed and his party takes it ill.
  function takeLabour(Q) {
    const S = Q.S, c = S.cabinet, before = c.portfolios.labor;
    if (c.partner_ids.indexOf('pps') < 0) c.partner_ids.push('pps');
    c.supporter_ids = c.supporter_ids.filter(id => id !== 'pps');
    c.pps_mode = 'member';
    c.portfolios.labor = 'pps';
    const fc = government.forecast(Q, government.cabinetAsOffer(S), c.partner_ids.concat(c.supporter_ids));
    c.support_seats = fc.yes;
    c.majority = fc.majority;
    S.history.reasons.push({t: Q.time, kind: 'followup_labour_taken', cabinet_id: c.id, from: before || null});
    government.writeGovernmentMirrors(Q);
    return before && before !== 'expert' && before !== 'pps' && typeof S.actors.relations[before] === 'number' ? before : null;
  }

  // Follow-up 18: the government gives way and the Sejm passes the smaller version of our law (P: the cabinet and its clubs vote with us).
  function passConceded(Q, id, via, lead) {
    const S = Q.S, law = INITIATIVE_BY_ID[id], v = law.variants[1] || law.variants[0], record = lawCardRecord(S, id);
    const bill = submitLaw(Q, {kind: 'initiative', title: law.name[0] + ' (' + v.name[0] + ')', sponsor: 'cabinet', pps_vote: 'yes', programme: v.programme,
      flags: (v.flags || []).slice(), variant: v.key, initiative: {id: law.id, raise: false, deal: null}, agreed: true});
    record.history.push({t: Q.time, kind: 'enacted', variant: v.key, law_id: bill.id, deal: null, via: via || 'strike_threat'});
    record.level = record.level === 'full' ? 'full' : variantLevel(law, v.key);
    const effect = lastInitiativeText;
    lastInitiativeText = '';
    const words = lead || ['The government gives way, and the Sejm passes the law in a smaller version: ', 'Rząd ustępuje, a Sejm uchwala ustawę w mniejszej wersji: '];
    return L(words[0] + v.name[0] + '. ', words[1] + v.name[1] + '. ') + effect;
  }

  // ---- Z — 1.81: the helpers of the follow-ups after years. -----------------------------------------------------------------------------
  const crisisNow = S => !!S.economy && S.economy.unemployment + 1e-9 >= FOLLOW.crisis;
  // The cabinet of the camp of Piłsudski governs (chapter II).
  // Z — 1.97: also in chapter III.
  const campGoverns = S => rules.chapterNumber(S) >= 2 && cabinetSits(S) && !!S.cabinet.sanacja;
  // A sentence of effects after a colon or a comma starts with a small letter (unless it starts with a name such as PPS).
  const afterColon = text => (/^[A-ZĄĆĘŁŃÓŚŹŻ][a-ząćęłńóśźż]/.test(text) ? text.charAt(0).toLowerCase() + text.slice(1) : text);
  const sejmSits = Q => billBase(Q) && !Q.sejm_election_in_progress && !(Q.S.chapter_two && Q.S.chapter_two.dissolution);
  const taken = (S, id, test) => historyOf(S, id).filter(test)[0] || null;
  const outsideTaken = (S, id, key) => taken(S, id, h => h.kind === 'outside' && h.key === key);
  // Follow-up 16: PPS backs the cabinet from outside (the premier keeps his ministers).
  function supportFromOutside(Q) {
    const S = Q.S, c = S.cabinet;
    if (c.partner_ids.indexOf('pps') < 0 && c.supporter_ids.indexOf('pps') < 0) c.supporter_ids.push('pps');
    if (c.pps_mode !== 'member') c.pps_mode = 'external_support';
    const fc = government.forecast(Q, government.cabinetAsOffer(S), c.partner_ids.concat(c.supporter_ids));
    c.support_seats = fc.yes;
    c.majority = fc.majority;
    S.history.reasons.push({t: Q.time, kind: 'followup_support_from_outside', cabinet_id: c.id});
    government.writeGovernmentMirrors(Q);
  }
  // Follow-up 16: the works start — the smaller version of our law when it is not in force, otherwise one more unit of the budget.
  function worksStart(Q) {
    if (lawInForce(Q.S, 'public_works')) return {effects: [BE.budget(-1)]};
    return {text: passConceded(Q, 'public_works', 'works_offer', ['The cabinet and its clubs pass the works with us: ', 'Rząd i jego kluby uchwalają z nami roboty: '])};
  }
  // Follow-up 13: the weapons handed over — the Milicja is no longer armed and loses one level of training.
  function disarmMilitia(S) {
    const m = S.militia;
    if (!m) return;
    m.armed = false;
    const lower = BILL_MILITIA.levels.filter(v => v < (m.militancy || 0) - 1e-9).slice(-1)[0];
    if (lower !== undefined) m.militancy = lower;
  }
  // Follow-up 13: the police find the weapons, and the cabinet bans the Milicja (a lawful restriction, as after the coup).
  function banMilitia(Q, id) {
    const S = Q.S, pol = politicsModule();
    if (!S.militia || S.militia.banned) return;
    if (pol && pol.addRestriction) pol.addRestriction(Q, {id: 'militia_ban:' + id, kind: 'militia_ban', target: 'Milicja PPS', lawful: true, imposed_by: 'cabinet'});
    S.militia.banned = true;
    S.militia.armed = false;
  }
  // Follow-up 12: the short law against evictions in winter, voted by the Sejm on its programme (P: as a bill of a fiscal reach of 1).
  const WINTER_BILL = Object.freeze({kind: 'followup', title: 'The ban on evictions in winter', sponsor: 'pps', programme: Object.freeze({fiscal: 1}), flags: Object.freeze([])});
  function winterForecast(Q) {
    const counts = sejmCounts(Q, Object.assign({}, WINTER_BILL, {programme: copy(WINTER_BILL.programme), flags: []}));
    return counts.yes > counts.no;
  }
  // Follow-up 14: the agreement with the Ukrainian parties that act legally (autonomy o0), until silence over the pacification breaks it.
  function ukrainianAgreement(S) {
    if (!S || !S.chapter || !S.chapter.initiatives) return false;
    return !!outsideTaken(S, 'autonomy', 'o0') && !followState(S).done.ukrainian_broken;
  }
  function breakUkrainianAgreement(Q) {
    const S = Q.S;
    if (!ukrainianAgreement(S)) return;
    followState(S).done.ukrainian_broken = Q.time;
    S.history.reasons.push({t: Q.time, kind: 'followup_ukrainian_agreement_broken'});
  }

  // ---- The cards: their description, their options and what each answer does. ----------------------------------------------------------
  // An option: {key, title, line, cost, effects, why(Q, f) → a reason it cannot be chosen, run(Q, f) → {effects, text}}.
  function followSpec(Q, f) {
    const S = Q.S, kind = f.kind;
    if (kind === 'farm_labourers') return {
      intro: L('The benefit for the unemployed is paid without the farm labourers, as we agreed with PSL Piast. Now a motion in the Sejm demands that it cover them too, and the farm labourers’ union waits for our word.',
        'Zasiłek dla bezrobotnych jest wypłacany bez robotników rolnych, tak jak umówiliśmy się z PSL „Piast”. Teraz w Sejmie pada wniosek, by objąć nim także ich, a związek robotników rolnych czeka na nasze słowo.'),
      options: [
        {key: 'a', title: ['We support the motion', 'Popieramy wniosek'], cost: 0,
          line: ['The motion falls, because the majority keeps to the compromise with Piast. The card „Protection of the Unemployed” comes back with the full bill once the farm labourers’ union is clearly stronger.',
            'Wniosek upadnie, bo większość trzyma się kompromisu z „Piastem”. Karta „Ochrona bezrobotnych” wróci z pełną ustawą, gdy związek robotników rolnych wyraźnie urośnie.'],
          effects: [BE.rel('psl_piast', -5), BE.unions({trust: 3}, ['farm_labour'])],
          result: ['We support the motion, but it falls, because the majority keeps to the compromise with Piast. When the farm labourers’ union is clearly stronger, the card „Protection of the Unemployed” comes back with the full bill.',
            'Popieramy wniosek, ale upada, bo większość trzyma się kompromisu z „Piastem”. Gdy związek robotników rolnych wyraźnie urośnie, wróci karta „Ochrona bezrobotnych” z pełną ustawą.'],
          run: () => { f.data.await_return = true; return {}; }},
        {key: 'b', title: ['The farm labourers’ union takes the matter up itself', 'Związek robotników rolnych sam podejmuje sprawę'], cost: 0,
          line: ['The union demands that the landowners pay their labourers in the dead season.', 'Związek żąda od ziemian zapłaty dla robotników w martwym sezonie.'],
          effects: [BE.unions({readiness: 10, trust: 2}, ['farm_labour']), BE.rel('psl_piast', -2)]},
        {key: 'c', title: ['We stay silent', 'Milczymy'], cost: 0,
          line: ['The farm labourers feel left to themselves.', 'Robotnicy rolni poczują się zostawieni sami sobie.'],
          effects: [BE.rel('psl_piast', 2), BE.unions({trust: -3}, ['farm_labour'])]}]};
    if (kind === 'levy') return {
      intro: L('The one-off levy on wealth brings the treasury much less than planned: the owners delay their payments, and the offices collect them slowly. The government is looking for the missing money.',
        'Jednorazowa danina od majątku przynosi skarbowi znacznie mniej, niż zakładano: właściciele zwlekają z wpłatami, a urzędy ściągają je powoli. Rząd szuka brakujących pieniędzy.'),
      options: [
        {key: 'a', title: ['We demand that the levy be collected', 'Żądamy ściągnięcia daniny'], cost: 0,
          line: ['The tax offices press the owners, and the treasury recovers part of the arrears.', 'Urzędy skarbowe ponaglają właścicieli, a skarb odzyskuje część zaległości.'],
          effects: [BE.budget(1), BE.biz(5), BE.gov(-3)]},
        // Z — 1.95 (decision 4A of 14 XII 2026, the user's „monopol zapałczany zasługuje na swoją własną kartę”): the middle answer left the
        // card; the match monopoly is a card of its own in the summer of 1925 (polish_followup_match_monopoly).
        {key: 'c', title: ['We let it go', 'Odpuszczamy'], cost: 0,
          line: ['The budget stays short of that money.', 'Budżetowi dalej będzie brakować tych pieniędzy.'],
          effects: [BE.gov(2), BE.biz(-2)]}]};
    if (kind === 'cartel') return {
      intro: L('The public works bring large orders, and the producers of cement and bricks have agreed on common, higher prices. Every road and every school now costs the treasury more.',
        'Roboty publiczne przyniosły duże zamówienia, a producenci cementu i cegły umówili się na wspólne, wyższe ceny. Każda droga i każda szkoła kosztują teraz skarb więcej.'),
      options: [
        // Z — 2.41 (A11): outside the cabinet it is not PPS that pays.
        {key: 'a', title: inCabinetAsMember(S) ? ['We pay the higher prices', 'Płacimy wyższe ceny'] : ['We do not oppose the higher prices', 'Nie sprzeciwiamy się wyższym cenom'], cost: 0,
          line: ['The works go on without a dispute with the producers.', 'Roboty idą dalej bez sporu z producentami.'],
          effects: [BE.budget(-1), BE.biz(-2)]},
        {key: 'b', title: ['Towns with our councillors open their own brickworks', 'Miasta z naszymi radnymi otwierają własne cegielnie'], cost: FOLLOW.brickworks_cost,
          line: ['The municipal brickworks sell bricks to the works at cost and employ the unemployed.', 'Miejskie cegielnie sprzedają cegłę na roboty po kosztach i zatrudniają bezrobotnych.'],
          effects: [BE.trust(['workers'], 2), BE.trust(['unemployed'], 1), BE.biz(4), BE.seed('etatism', 1)]}]};
    if (kind === 'inspector') {
      const sec = securityModule();
      const elected = () => { if (sec) sec.sejmInspector(Q); f.data.elected = 'pilsudski'; };
      return {
        intro: L('Under the new law the Sejm elects the general inspector of the army for seven years. The followers of Piłsudski put him forward, and the right puts forward a general of its own.',
          'Zgodnie z nową ustawą Sejm wybiera generalnego inspektora sił zbrojnych na siedem lat. Zwolennicy Piłsudskiego zgłaszają jego kandydaturę, a prawica swojego generała.'),
        options: [
          {key: 'a', title: ['We vote for Piłsudski', 'Głosujemy za Piłsudskim'], cost: 0,
            line: ['With our votes Piłsudski wins and has what he wanted, so the army stops preparing a coup.', 'Z naszymi głosami Piłsudski wygrywa i ma to, czego chciał, więc wojsko przestaje szykować zamach.'],
            result: ['The Sejm elects Piłsudski with our votes, and the army stops preparing a coup.', 'Sejm wybiera Piłsudskiego naszymi głosami, a wojsko przestaje szykować zamach.'],
            effects: [BE.rel('pilsudski', 10), BE.fac('pilsudczycy', -8), BE.fac('centrum', 5), BE.rel('zln', -5), BE.right(8), BE.pressure(-25)],
            run: () => { elected(); return {}; }},
          {key: 'b', title: ['We vote for the general of the right', 'Głosujemy za generałem prawicy'], cost: 0,
            line: ['With our votes the general of the right wins, and Piłsudski takes it as an affront.', 'Z naszymi głosami wygrywa generał prawicy, a Piłsudski uzna to za zniewagę.'],
            result: ['The Sejm elects the general of the right with our votes.', 'Sejm wybiera generała prawicy naszymi głosami.'],
            effects: [BE.rel('pilsudski', -15), BE.fac('pilsudczycy', 8), BE.rel('zln', 5), BE.pressure(10)],
            run: () => { f.data.elected = 'right'; return {}; }},
          {key: 'c', title: ['We abstain', 'Wstrzymujemy się'], cost: 0,
            line: ['The other clubs decide, and the general of the right will probably win.', 'Zdecydują inne kluby, a wygra raczej generał prawicy.'],
            effects: [],
            run: () => {
              if (rules.roll(S, 'followup:' + f.id + ':abstain') < FOLLOW.inspector_chance) {
                elected();
                return {text: L('The Sejm elects Piłsudski without our votes, and the army stops preparing a coup.', 'Sejm wybiera Piłsudskiego bez naszych głosów, a wojsko przestaje szykować zamach.'),
                  effects: [BE.rel('pilsudski', 3), BE.right(5), BE.pressure(-25)]};
              }
              f.data.elected = 'right';
              return {text: L('The Sejm elects the general of the right.', 'Sejm wybiera generała prawicy.'), effects: [BE.rel('pilsudski', -5), BE.pressure(5)]};
            }}]};
    }
    if (kind === 'lwow_rally') return {
      intro: L('Our Lwów organisation calls a rally with the Ukrainian students for the Ukrainian university we demanded in the Sejm. Nationalist students announce that they will break it up.',
        'Nasza organizacja lwowska zwołuje razem ze studentami ukraińskimi wiec za uniwersytetem ukraińskim, którego zażądaliśmy w Sejmie. Studenci endeccy zapowiadają, że go rozbiją.'),
      options: [
        {key: 'a', title: ['The Milicja protects the rally', 'Milicja chroni wiec'], cost: FOLLOW.militia_cost,
          line: ['Our squads keep the attackers away, and the Ukrainians see that PPS keeps its word.', 'Nasze oddziały odpędzą napastników, a Ukraińcy zobaczą, że PPS dotrzymuje słowa.'],
          result: ['The Milicja guards the rally and drives the attackers away.', 'Milicja chroni wiec i odpędza napastników.'],
          effects: [BE.rel('other_minorities_rep', 5), BE.trust(['other_minorities'], 2), BE.fights(2), BE.right(3)],
          why: () => (!S.militia || S.militia.banned ? L('Needs a Milicja that is not banned.', 'Wymaga Milicji, która nie jest zakazana.') : '')},
        {key: 'b', title: ['The rally goes ahead without protection', 'Wiec odbywa się bez ochrony'], cost: 0,
          line: ['It may pass calmly or end in a brawl; the outcome is uncertain.', 'Może przejść spokojnie albo skończyć się bójką; wynik jest niepewny.'],
          effects: [],
          run: () => (rules.roll(S, 'followup:' + f.id + ':brawl') < FOLLOW.rally_brawl ?
            {text: L('The attackers break the rally up, and several people are beaten.', 'Napastnicy rozbijają wiec, kilka osób zostaje pobitych.'),
              effects: [BE.rel('other_minorities_rep', 1), BE.fights(3), BE.right(2)]} :
            {text: L('The rally passes calmly.', 'Wiec przechodzi spokojnie.'), effects: [BE.rel('other_minorities_rep', 3)]})},
        {key: 'c', title: ['We call the rally off', 'Odwołujemy wiec'], cost: 0,
          line: ['There is no brawl, but the Ukrainians see that we back down.', 'Bójki nie będzie, ale Ukraińcy zobaczą, że się wycofujemy.'],
          effects: [BE.rel('other_minorities_rep', -4), BE.trust(['other_minorities'], -2), BE.rel('zln', 2)]}]};
    if (kind === 'factory_disaster') {
      const options = [
        {key: 'a', title: ['We take note', 'Przyjmujemy to do wiadomości'], cost: 0,
          line: ['We do not attack the government over the disaster.', 'Nie atakujemy rządu za katastrofę.'],
          effects: [BE.gov(2), BE.trust(['workers'], -2)]}];
      // D2 A: the page comes only when the cabinet has no majority without us (Z — 2.45: otherwise a sentence on the page of the month, followScan).
      options.push(
        {key: 'b', title: ['We demand the dismissal of the minister of labour and take the ministry ourselves', 'Żądamy dymisji ministra pracy i sami obejmujemy resort'], cost: 0,
          line: ['The government needs our votes, so it gives way: a minister of PPS takes over Labour and Social Welfare, with its cards.',
            'Rząd potrzebuje naszych głosów, więc ustąpi: minister z PPS obejmie resort Pracy i Opieki Społecznej razem z jego kartami.'],
          effects: [BE.trust(['workers'], 3), BE.gov(-3), BE.fac('lewica', 4), BE.biz(3)],
          result: ['The government gives way: the minister of labour goes, and a minister of PPS takes over Labour and Social Welfare.',
            'Rząd ustępuje: minister pracy odchodzi, a resort Pracy i Opieki Społecznej obejmuje minister z PPS.'],
          why: () => (labourTakeoverPossible(S) ? '' : L('The government has a majority without us now.', 'Rząd ma teraz większość bez nas.')),
          run: () => { const loser = takeLabour(Q); return {effects: loser ? [BE.rel(loser, -5)] : []}; }});
      return {
        intro: L('A disaster in a factory kills workers. Our interpellations warned of such conditions, but the labour inspection has no power to stop them, and the workers ask what PPS will do now.',
          'W katastrofie w fabryce giną robotnicy. Nasze interpelacje ostrzegały przed takimi warunkami, ale inspekcja pracy nie mogła im zapobiec, a robotnicy oczekują, że PPS coś zrobi.'),
        options: options};
    }
    if (kind === 'second_chance') {
      const law = INITIATIVE_BY_ID[f.data.law], v = law.variants[1] || law.variants[0], needed = cabinetSits(S) && !government.majorityWithoutPPS(S);
      const chance = needed ? 1 : (securityModule() ? securityModule().organisationsChance(S) : 0.3);
      return {
        intro: L('The Sejm rejected our bill „' + law.name[0] + '”, but since then our unions in industry and on the railways have grown. The union centre demands that we fight for the law again, with a strike if need be.',
          'Sejm odrzucił nasz projekt „' + law.name[1] + '”, ale od tego czasu nasze związki w przemyśle i na kolei urosły. Centrala związkowa żąda, byśmy znów walczyli o tę ustawę, w razie potrzeby strajkiem.'),
        options: [
          {key: 'a', title: ['We threaten a general strike', 'Grozimy strajkiem powszechnym'], cost: FOLLOW.threat_cost,
            line: needed ? ['The government needs our votes, so it will give way and pass a smaller version of the law: ' + v.name[0] + '.',
              'Rząd potrzebuje naszych głosów, więc ustąpi i uchwali mniejszą wersję ustawy: ' + v.name[1] + '.'] :
              ['The government has a majority without us: it gives way only if it fears our organisations, and otherwise the unions strike and the right is stirred.',
                'Rząd ma większość bez nas: ustąpi tylko wtedy, gdy przestraszy się naszych organizacji, a inaczej związki zastrajkują, a prawica się wzburzy.'],
            effects: [],
            why: () => (cabinetSits(S) ? '' : L('There is no government today that could give way.', 'Nie ma dziś rządu, który mógłby ustąpić.')),
            run: () => {
              if (needed || rules.roll(S, 'followup:' + f.id + ':threat') < chance) {
                return {text: passConceded(Q, law.id), effects: [BE.unions({trust: 3}), BE.biz(3)]};
              }
              return {text: L('The government does not give way, and the unions hold a one-day general strike.', 'Rząd nie ustępuje, a związki przeprowadzają jednodniowy strajk powszechny.'),
                effects: [BE.right(5), BE.viol(2), BE.biz(5), BE.cred(-3)]};
            }},
          {key: 'b', title: ['We restrain the unions', 'Powstrzymujemy związki'], cost: 0,
            line: ['We calm the union centre and do not threaten the government.', 'Uspokajamy centralę związkową i nie grozimy rządowi.'],
            effects: [BE.unions({trust: -3}), BE.fac('lewica', 4), BE.biz(-5), BE.gov(5)]}]};
    }
    // The user's note of 12 XII 2026: no campaign of our own on the card; two decisions.
    if (kind === 'stewards') {
      return {
        intro: L('The workers of the large factories elect their shop stewards. Our unions stand against the communists and the National Workers’ Party, and the stewards will speak for the workers in the next disputes.',
          'Robotnicy wielkich zakładów wybierają mężów zaufania. Nasze związki stają przeciw komunistom i NPR, a wybrani będą mówić w imieniu robotników w następnych sporach.'),
        options: [
          {key: 'a', title: ['We keep the communists off the union lists', 'Wykluczamy komunistów z list związkowych'], cost: 0,
            line: ['Our lists win for certain, but some workers leave the unions.', 'Nasze listy wygrają na pewno, ale część robotników odejdzie ze związków.'],
            effects: [BE.unions({reach: -2}), BE.rel('kpp', -10), BE.fac('lewica', 4)]},
          {key: 'b', title: ['We share the seats in proportion with the communists and NPR', 'Dzielimy mandaty proporcjonalnie z komunistami i NPR'], cost: 0,
            line: ['The elections pass calmly.', 'Wybory przejdą spokojnie.'],
            effects: [BE.unions({trust: 2}), BE.rel('npr', 3), BE.rel('kpp', 3), BE.fac('centrum', 3)]}]};
    }
    // ---- Z — 1.81: the follow-ups after years (PL-CARDS-1.81). ----
    // 8. The benefit fund in a crisis (the deficits of the Unemployment Fund of 1930–31 and the act of 17 III 1932; PL-CARDS-1.81).
    if (kind === 'fund_crisis') {
      const unionFunds = !!enactedWith(S, 'unemployment', 'c1');
      // Z — 2.41 (A11): outside the cabinet PPS demands or supports what the government does; a government with a majority without us refuses.
      const outside = !inCabinetAsMember(S), refuses = outside && cabinetSits(S) && !governmentNeedsUs(S);
      return {
        intro: unionFunds ?
          L('Unemployment is rising, and the union funds pay out more in benefits than they receive from the contributions and the subsidy of the state. In a few months there will be nothing to pay with.',
            'Bezrobocie rośnie, a kasy związkowe wypłacają więcej zasiłków, niż wpływa do nich ze składek i dopłaty państwa. Za kilka miesięcy nie będzie z czego płacić.') :
          L('Unemployment is rising, and the benefit fund pays out more than it receives. In a few months there will be nothing left to pay the benefits with.',
            'Bezrobocie rośnie, a kasa zasiłków wypłaca więcej, niż do niej wpływa. Za kilka miesięcy nie będzie z czego płacić zasiłków.'),
        options: [
          {key: 'a', title: ['We demand that the treasury cover the deficit', 'Żądamy, by skarb pokrył deficyt'], cost: 0,
            line: refuses ? ['The government has a majority without us, so it will refuse and lower the benefits itself, but the unemployed will see that we stand on their side.',
              'Rząd ma większość bez nas, więc odmówi i sam obniży zasiłki, ale bezrobotni zobaczą, że stoimy po ich stronie.'] :
              ['The benefits are paid in full, but the treasury must find the money.', 'Zasiłki będą wypłacane w całości, ale skarb musi znaleźć pieniądze.'],
            result: refuses ? ['The government refuses and lowers the benefits itself, but the unemployed see that we stand on their side.',
              'Rząd odmawia i sam obniża zasiłki, ale bezrobotni widzą, że stoimy po ich stronie.'] : undefined,
            effects: refuses ? [BE.trust(['unemployed'], 1), BE.gov(-2)] : [BE.budget(-2), BE.gov(-3)]},
          {key: 'b', title: outside ? ['We support stricter rules of the benefit', 'Popieramy zaostrzenie warunków zasiłku'] : ['We tighten the rules of the benefit', 'Zaostrzamy warunki zasiłku'], cost: 0,
            line: ['The benefit goes only to those who worked longer, and it is lower.', 'Zasiłek dostaną tylko ci, którzy dłużej pracowali, i będzie niższy.'],
            effects: [BE.trust(['unemployed'], -3), BE.kpp(0.5)].concat(outside ? [BE.gov(2)] : [])},
          {key: 'c', title: outside ? ['We support higher contributions', 'Popieramy wyższe składki'] : ['We raise the contributions', 'Podnosimy składki'], cost: 0,
            line: ['Employers and workers pay more into the fund.', 'Pracodawcy i robotnicy płacą do kasy więcej.'],
            effects: [BE.biz(3), BE.trust(['workers'], -1)]}]};
    }
    // 9. The commissioners in the sickness funds (1927–29; the motion of PPS against Prystor of III 1930 — D4 A: a protest without a vote).
    if (kind === 'sickness_funds') return {
      intro: L('The Minister of Labour dissolves the elected boards of the sickness funds, among them those where our people sit, and sends in commissioners. The government speaks of an end to waste, and our people of a purge.',
        'Minister pracy rozwiązuje wybrane zarządy kas chorych, także te, w których zasiadają nasi ludzie, i przysyła komisarzy. Rząd tłumaczy to walką z marnotrawstwem, a nasi działacze nazywają to czystką.'),
      options: [
        {key: 'a', title: ['We defend the boards in the Sejm and in the press', 'Bronimy zarządów w Sejmie i w prasie'], cost: 0,
          line: ['The commissioners stay, but the workers see that we stand by their funds.', 'Komisarze zostaną, ale robotnicy zobaczą, że stoimy przy ich kasach.'],
          effects: [BE.trust(['workers'], 2), BE.gov(-5)]},
        {key: 'b', title: ['Our people stay on as advisers to the commissioners', 'Nasi ludzie zostają jako doradcy komisarzy'], cost: 0,
          line: ['We keep a say over the clinics, but the Left of PPS speaks of working with the Sanacja.', 'Zachowujemy wpływ na przychodnie, ale Lewica PPS zarzuca nam współpracę z sanacją.'],
          effects: [BE.gov(3), BE.fac('lewica', 4)]}]};
    // 10. The council of a town of ours dissolved (Radom, 1 X 1930; the debts of the works are a gameplay simplification).
    if (kind === 'town_council') return {
      intro: L('The Minister of the Interior dissolves the council and the board of a town where we had the majority, and a commissioner takes over the town. The official reason is the finances of the town, which ran into debt with the public works.',
        'Minister spraw wewnętrznych rozwiązuje radę i magistrat miasta, w którym mieliśmy większość, a miastem rządzi komisarz. Jako powód podaje finanse miasta, zadłużonego robotami publicznymi.'),
      options: [
        {key: 'a', title: ['We protest at a rally and in „Robotnik”', 'Protestujemy na wiecu i w „Robotniku”'], cost: FOLLOW.protest_cost,
          line: ['The council stays dissolved, but the people of the town will know who governed it for them.', 'Rada pozostanie rozwiązana, ale mieszkańcy będą wiedzieć, kto rządził miastem dla nich.'],
          effects: [BE.trust(['workers'], 2), BE.gov(-3)]},
        {key: 'b', title: ['We take note', 'Przyjmujemy to do wiadomości'], cost: 0,
          line: ['We do not quarrel with the government over the town.', 'Nie wchodzimy w spór z rządem o miasto.'],
          effects: [BE.fac('lewica', 3)]}]};
    // 11. The housing cooperative in a crisis (the rent loans of the WSM in 1932; the criticism of the communists of 1933).
    if (kind === 'coop_crisis') {
      const bathrooms = !!outsideTaken(S, 'workers_housing', 'o1');
      return {
        intro: L('Many tenants of our housing cooperative have lost their work and are behind with the rent. The cooperative must repay its credit, and its board asks the party what to do.',
          'Wielu lokatorów naszej spółdzielni mieszkaniowej straciło pracę i zalega z czynszem. Spółdzielnia musi spłacać kredyt, a jej zarząd prosi partię o decyzję.') +
          (bathrooms ? L(' In the estate with bathrooms live mostly officials and teachers, and the communists call it an anti-worker cooperative.',
            ' Na osiedlu z łazienkami mieszkają głównie urzędnicy i nauczyciele, a komuniści nazywają spółdzielnię antyrobotniczą.') : ''),
        options: [
          {key: 'a', title: ['We lend the unemployed the rent', 'Pożyczamy bezrobotnym na czynsz'], cost: FOLLOW.rent_loan_cost,
            line: ['The families stay in their flats and repay when they find work.', 'Rodziny zostaną w mieszkaniach i oddadzą, gdy znajdą pracę.'],
            effects: [BE.trust(['workers'], 2)]},
          {key: 'b', title: ['We evict those who do not pay', 'Eksmitujemy tych, którzy nie płacą'], cost: 0,
            line: ['The cooperative loses no money, but families end up on the street.', 'Spółdzielnia nie straci pieniędzy, ale rodziny trafią na bruk.'],
            effects: [BE.trust(['workers'], -2), BE.kpp(0.3)]}]};
    }
    // 12. Evictions in winter (the act of 7 XI 1931: no eviction for rent from flats of one or two rooms from November to March; D2 A).
    if (kind === 'winter_evictions') {
      const passed = [BE.trust(['workers'], 3), BE.trust(['old_middle'], -1)];
      const likely = sejmSits(Q) && winterForecast(Q);
      return {
        intro: L('Winter is coming, and our tenants’ union has listed the families whom the owners want to evict for unpaid rent. Many of them have lost their work in the crisis.',
          'Zbliża się zima, a nasz związek lokatorów spisał rodziny, które właściciele chcą eksmitować za niezapłacony czynsz. Wiele z nich straciło pracę w kryzysie.'),
        options: [
          {key: 'a', title: ['We file a short bill: no evictions in winter', 'Wnosimy krótką ustawę: zimą bez eksmisji'], cost: 0,
            line: [(likely ? 'By the count of the clubs the Sejm will pass it. ' : 'By the count of the clubs the Sejm will reject it. ') +
              'From November to March no one may be evicted for rent from a flat of one or two rooms. If it passes, ' + afterColon(billEffectsText(S, passed)),
              (likely ? 'Według rachuby klubów Sejm ją uchwali. ' : 'Według rachuby klubów Sejm ją odrzuci. ') +
              'Od listopada do marca nikogo nie wolno eksmitować za czynsz z mieszkania o jednej lub dwóch izbach. Jeśli przejdzie: ' + afterColon(billEffectsText(S, passed))],
            effects: [],
            why: () => (sejmSits(Q) ? '' : L('The Sejm is not sitting.', 'Sejm nie obraduje.')),
            run: () => {
              const bill = submitLaw(Q, {kind: WINTER_BILL.kind, title: WINTER_BILL.title, sponsor: WINTER_BILL.sponsor, pps_vote: 'yes',
                programme: copy(WINTER_BILL.programme), flags: []});
              f.data.law_id = bill.id;
              return bill.status === 'enacted' ?
                {text: L('The Sejm passes the law: in winter no one may be evicted for rent from a flat of one or two rooms.',
                  'Sejm uchwala ustawę: zimą nikogo nie wolno eksmitować za czynsz z mieszkania o jednej lub dwóch izbach.'), effects: passed} :
                {text: L('The Sejm rejects the bill, but the workers see that we tried.', 'Sejm odrzuca projekt, ale robotnicy widzą, że próbowaliśmy.'),
                  effects: [BE.trust(['workers'], 1)]};
            }},
          {key: 'b', title: ['The union defends the families before the rent arbitration office', 'Związek broni rodzin przed urzędem rozjemczym'], cost: FOLLOW.arbitration_cost,
            line: ['The office may postpone some of the evictions.', 'Urząd może odroczyć część eksmisji.'],
            effects: [BE.trust(['workers'], 1)]}]};
    }
    // 13. The weapons of the Milicja (a game idea after the act on assemblies of 11 III 1932, art. 12: no armed persons at assemblies).
    if (kind === 'militia_arms') return {
      intro: L('The government forbids armed people at assemblies and demands that the parties hand over their weapons. The police know that our Milicja drills with rifles.',
        'Rząd zakazuje przychodzenia z bronią na zgromadzenia i żąda, by partie oddały broń. Policja wie, że nasza Milicja ćwiczy z karabinami.'),
      options: [
        {key: 'a', title: ['We hand over the weapons', 'Oddajemy broń'], cost: 0,
          line: ['The Milicja keeps guarding our rallies, but without weapons it loses one level of training.', 'Milicja dalej chroni nasze wiece, ale bez broni traci jeden stopień wyszkolenia.'],
          effects: [BE.gov(3)],
          run: () => { disarmMilitia(S); return {}; }},
        {key: 'b', title: ['We hide the weapons', 'Ukrywamy broń'], cost: 0,
          line: ['The Milicja keeps its strength, but if the police find the weapons, the government will ban it.', 'Milicja zachowa siłę, ale jeśli policja znajdzie broń, rząd jej zakaże.'],
          effects: [],
          run: () => {
            if (rules.roll(S, 'followup:' + f.id + ':found') < FOLLOW.arms_found) {
              banMilitia(Q, f.id);
              return {text: L('The police find the weapons, and the government bans the Milicja.', 'Policja znajduje broń, a rząd zakazuje Milicji.'), effects: [BE.gov(-5)]};
            }
            return {text: L('The police find nothing.', 'Policja niczego nie znajduje.')};
          }}]};
    // 15. „Piekło kobiet” (the book of Tadeusz Boy-Żeleński, 1930).
    if (kind === 'women_hell') return {
      intro: L('The writer Tadeusz Boy-Żeleński publishes „Piekło kobiet”, a collection of articles in which he attacks the Codification Commission for deciding in the penal code on the fate of pregnant women. We have spoken on this matter ourselves, so all eyes are on whether we stand beside him.',
        'Pisarz Tadeusz Boy-Żeleński wydaje „Piekło kobiet”, zbiór felietonów, w których atakuje Komisję Kodyfikacyjną za to, jak w kodeksie karnym rozstrzyga o losie kobiet w ciąży. Sami występowaliśmy w tej sprawie, więc wszyscy patrzą, czy staniemy obok niego.'),
      options: [
        {key: 'a', title: ['We stand beside him publicly', 'Stajemy obok niego publicznie'], cost: 0,
          line: ['„Robotnik” prints his articles, and our women doctors speak with him at meetings.', '„Robotnik” drukuje jego teksty, a nasze lekarki występują z nim na zebraniach.'],
          effects: [BE.rel('church', -5), BE.trust(['new_middle'], 3), BE.fac('centrum', 3)]},
        {key: 'b', title: ['We keep aside', 'Trzymamy się z boku'], cost: 0,
          line: ['We give the bishops no new reason to attack us.', 'Nie dajemy biskupom nowego powodu do ataku.'],
          effects: [BE.fac('centrum', -2)]}]};
    // 16. Our plan of works returns in a crisis (the cabinet of Skrzyński of 20 XI 1925: Moraczewski at Public Works, Ziemięcki at Labour; D5 A).
    if (kind === 'works_offer') {
      const why = () => (labourTakeoverPossible(S) ? '' : L('The government has a majority without us now.', 'Rząd ma teraz większość bez nas.'));
      const works = lawInForce(S, 'public_works') ? ['The works grow by one more unit of the budget.', 'Roboty powiększą się o jeszcze jedną jednostkę budżetu.'] :
        ['The cabinet and its clubs pass with us the smaller version of our works.', 'Rząd i jego kluby uchwalą z nami mniejszą wersję naszych robót.'];
      return {
        intro: L('Unemployment is high, and the new premier needs a plan against it and our votes in the Sejm. He offers PPS the ministry of Labour and Social Welfare, which runs the public works, on the basis of the plan we proposed ourselves.',
          'Bezrobocie jest wysokie, a nowy premier potrzebuje planu przeciw niemu i naszych głosów w Sejmie. Proponuje PPS resort Pracy i Opieki Społecznej, który prowadzi roboty publiczne, na podstawie planu, który sami zgłosiliśmy.'),
        options: [
          {key: 'a', title: ['We enter the cabinet with Labour', 'Wchodzimy do rządu z resortem pracy'], cost: 0,
            line: ['A minister of PPS takes over Labour and Social Welfare with its cards. ' + works[0], 'Minister z PPS obejmie resort Pracy i Opieki Społecznej razem z jego kartami. ' + works[1]],
            result: ['A minister of PPS takes over Labour and Social Welfare.', 'Resort Pracy i Opieki Społecznej obejmuje minister z PPS.'],
            effects: [BE.trust(['unemployed'], 3)], why: why,
            run: () => { const loser = takeLabour(Q), out = worksStart(Q); return {text: out.text, effects: (loser ? [BE.rel(loser, -5)] : []).concat(out.effects || [])}; }},
          {key: 'b', title: ['We support the cabinet from outside if it starts the works', 'Popieramy rząd z zewnątrz, jeśli ruszy z robotami'], cost: 0,
            line: ['We take no ministry, but our votes keep the cabinet. ' + works[0], 'Nie bierzemy resortu, ale nasze głosy utrzymają rząd. ' + works[1]],
            result: ['PPS backs the cabinet from outside.', 'PPS popiera rząd z zewnątrz.'],
            effects: [BE.gov(5), BE.trust(['unemployed'], 1)], why: why,
            run: () => { supportFromOutside(Q); return worksStart(Q); }}]};
    }
    // Z — 1.95 (decision 4A of 14 XII 2026): the match monopoly leased to a Swedish concern for a loan (the act of 15 VII 1925, Dz.U. 1925
    // poz. 561, with a loan of $6 mln; PL-CARDS-1.80 and PL-CARDS-1.95). How PPS voted is TBD — historical research required. The effects are P.
    if (kind === 'match_monopoly') {
      const needed = cabinetSits(S) && !government.majorityWithoutPPS(S);
      return {
        intro: L('The treasury is short of money. The government proposes to lease the monopoly of making and selling matches to a Swedish concern, which in exchange lends the state 6 million dollars, and the Sejm votes on the bill. ' +
          (needed ? 'The cabinet has no majority without us, so our votes decide.' : 'The cabinet has a majority without us, so the bill passes whatever we do.'),
          'Skarbowi brakuje pieniędzy. Rząd proponuje wydzierżawić monopol na wyrób i sprzedaż zapałek szwedzkiemu koncernowi, który w zamian pożyczy państwu 6 mln dolarów, a Sejm głosuje nad ustawą. ' +
          (needed ? 'Rząd nie ma większości bez nas, więc nasze głosy rozstrzygają.' : 'Rząd ma większość bez nas, więc ustawa przejdzie bez względu na nasz głos.')),
        options: [
          {key: 'a', title: ['We vote for the lease', 'Głosujemy za dzierżawą'], cost: 0,
            line: ['The loan helps the budget, but matches become dearer, and workers and peasants hold it against us.',
              'Pożyczka pomoże budżetowi, ale zapałki zdrożeją, a robotnicy i chłopi będą nam to wypominać.'],
            result: ['PPS votes for the lease, and the Sejm passes it.', 'PPS głosuje za dzierżawą, a Sejm ją uchwala.'],
            effects: [BE.budget(2), BE.price(1, 3), BE.trust(['workers', 'rural'], -1), BE.fac('lewica', 5), BE.gov(3)]},
          {key: 'b', title: ['We vote against the lease', 'Głosujemy przeciw dzierżawie'], cost: 0,
            line: needed ? ['Without our votes the lease falls, and the budget lacks the money of the loan.', 'Bez naszych głosów dzierżawa upadnie, a budżetowi zabraknie pieniędzy z pożyczki.'] :
              ['The lease passes without us, and matches become dearer, but the Left of PPS values our stand.', 'Dzierżawa przejdzie bez nas, a zapałki zdrożeją, ale Lewica PPS doceni nasze stanowisko.'],
            result: needed ? ['PPS votes against, and the lease falls.', 'PPS głosuje przeciw, a dzierżawa upada.'] :
              ['PPS votes against, but the Sejm passes the lease.', 'PPS głosuje przeciw, ale Sejm uchwala dzierżawę.'],
            effects: needed ? [BE.budget(-1), BE.gov(-5), BE.fac('lewica', -3)] : [BE.budget(2), BE.price(1, 3), BE.fac('lewica', -3), BE.gov(-2)]}].concat(needed ? [
          // Z — 2.45 (answer 2 A of 1 I 2027): alternate history — the state makes the matches itself. The factories are bought out at once, and the
          // monopoly brings one unit with the taxes of every year (PolishEconomy.yearRevenue).
          {key: 'c', title: ['Demand that the state make the matches', 'Zażądaj, by zapałki produkowało państwo'], cost: 0,
            line: ['The government needs our votes, so it gives way. There will be no loan, and the state has to buy the factories out, so the budget loses 1 unit, but then it gains 1 every January.',
              'Rząd potrzebuje naszych głosów, więc ustępuje. Pożyczki nie będzie, a państwo musi wykupić fabryki, więc budżet traci 1 jednostkę, ale potem zyskuje 1 w każdym styczniu.'],
            result: ['The government gives way: the state buys out the match factories and sells the matches itself. The budget loses 1 unit and will gain 1 every January.',
              'Rząd ustępuje: państwo wykupuje fabryki zapałek i samo sprzedaje zapałki. Budżet traci 1 jednostkę, a w każdym styczniu będzie zyskiwał 1.'],
            effects: [BE.fac('lewica', -3), BE.biz(5)],
            run: () => {
              economy.changePool(S, -1, Q.time, 'state_matches', 'The state buys out the match factories', 'Państwo wykupuje fabryki zapałek');
              S.economy.state_matches = Q.time;
              rules.seedProfile(Q, 'etatism', ETATISM.great, 'followup:' + f.id);
              return {};
            }}] : [])};
    }
    throw new Error('followSpec: unknown follow-up ' + kind);
  }
  const followOption = (Q, f, key) => followSpec(Q, f).options.filter(o => o.key === key)[0] || null;

  function followStatus(Q, kind, key) {
    const f = followCurrent(Q, kind);
    if (!f) return no(L('There is no such matter now.', 'Nie ma teraz takiej sprawy.'));
    const opt = followOption(Q, f, key);
    if (!opt) return no('');
    const why = opt.why ? opt.why() : '';
    if (why) return no(why);
    if (opt.cost && Q.S.party_orgs.cash + 1e-9 < opt.cost) return no(L('Needs ' + rules.units(opt.cost) + '.', 'Wymaga ' + rules.units(opt.cost, 'resources', 'gen') + '.'));
    return OK;
  }
  function followView(Q, kind) {
    const f = followCurrent(Q, kind);
    if (!f) return;
    const spec = followSpec(Q, f);
    Q.pl_fu_intro = spec.intro;
    for (const key of FOLLOW_KEYS) {
      const opt = spec.options.filter(o => o.key === key)[0];
      Q['pl_fu_' + key + '_show'] = opt ? 1 : 0;
      Q['pl_fu_' + key + '_title'] = opt ? T2(opt.title) : '';
      Q['pl_fu_' + key + '_line'] = opt ? (costLine(opt.cost) + (opt.line ? T2(opt.line) + ' ' : '') + billEffectsText(Q.S, opt.effects)).trim() : '';
      Q['pl_fu_' + key + '_why'] = opt ? followStatus(Q, kind, key).reason || '' : '';
    }
  }
  function followApply(Q, f, key, t) {
    const S = Q.S, opt = followOption(Q, f, key);
    if (opt.cost) S.party_orgs.cash = Math.max(0, round(S.party_orgs.cash - opt.cost, 6));
    const out = opt.run ? opt.run() || {} : {};
    const list = opt.effects.concat(out.effects || []);
    billApply(Q, list, 'followup:' + f.id + ':' + key);
    f.status = 'answered';
    f.answer = key;
    f.answered_at = t;
    S.history.reasons.push({t: t, kind: 'followup_answered', followup: f.kind, id: f.id, answer: key});
    return ((opt.result ? T2(opt.result) : T2(opt.title) + '.') + ' ' + (out.text ? out.text + ' ' : '') + billEffectsText(S, list)).trim();
  }
  function followChoose(Q, kind, key) {
    const status = followStatus(Q, kind, key);
    if (!status.available) throw new Error('followChoose: ' + kind + '.' + key + ': ' + status.reason);
    return followApply(Q, followCurrent(Q, kind), key, Q.time);
  }

  // ---- The monthly scan (from the settlement of month t, before the windows of the bill cards). --------------------------------------
  function followScan(Q, t) {
    const S = Q.S, now = t + 1;
    if (!S.chapter || S.chapter.status === 'ended' || !S.unions) return;
    const F = followState(S);
    // Z — 2.45: a matter whose ground has gone closes without effects; the others wait for their month.
    for (const f of F.list.filter(x => x.status === 'open')) {
      if (!FOLLOW_CARDS[f.kind] || followGone(Object.assign(Object.create(Q), {time: now}), f)) Object.assign(f, {status: 'lapsed', answered_at: t});
      else followDue(S, f);
    }
    const once = (key, fn) => { if (!F.done[key] && fn()) F.done[key] = t; };
    const free = kind => !followOpen(S, kind);
    const unionReach = b => (S.unions[b] ? S.unions[b].reach : 0);

    // 1. The farm labourers outside the benefit: a year after the compromise with Piast; D3: the card of the benefit returns only when the
    // farm labourers' union is clearly stronger than at the compromise.
    const farm = enactedWith(S, 'unemployment', 'c0');
    if (farm && F.seen.farm === undefined) F.seen.farm = unionReach('farm_labour');
    if (farm) once('farm_labourers', () => now >= farm.t + FOLLOW.farm_after && free('farm_labourers') && followOpenCard(S, 'farm_labourers', t, {base: F.seen.farm}));
    for (const f of F.list.filter(x => x.kind === 'farm_labourers' && x.data.await_return && !x.data.returned_at)) {
      const record = lawCardRecord(S, 'unemployment');
      if (unionReach('farm_labour') + 1e-9 >= (f.data.base || 0) + FOLLOW.farm_reach && record.window_from === null && record.return_at === null &&
        billOpenable(Q, 'unemployment', now)) {
        record.return_at = now;
        f.data.returned_at = now;
      }
    }
    // 2. The levy comes in only in part (PL-CARDS-1.80: 1924 about 60% of the plan, 1925 about 19%).
    const levy = enactedWith(S, 'progressive_tax', 'c0');
    if (levy) once('levy', () => now >= levy.t + FOLLOW.levy_after && followOpenCard(S, 'levy', t));
    // Z — 1.95 (decision 4A): the match monopoly in the summer of 1925, whatever the levy, while a cabinet without a premier of PPS governs.
    once('match_monopoly', () => rules.chapterNumber(S) === 1 && now >= FOLLOW.monopoly_from && now <= FOLLOW.monopoly_to && cabinetSits(S) &&
      premierParty(S) !== 'pps' && sejmSits(Q) && followOpenCard(S, 'match_monopoly', t));
    // 3. The cement and brick cartel after the works with orders for industry.
    const works = enactedWith(S, 'public_works', 'c1');
    if (works) once('cartel', () => now >= works.t + FOLLOW.cartel_after && followOpenCard(S, 'cartel', t));
    // 4. The Sejm elects the general inspector (a game idea): not in a coup and not under the camp.
    const army = enactedWith(S, 'army_oversight', 'c1');
    if (army && !F.done.inspector && now >= army.t + FOLLOW.inspector_after) {
      const C = S.coup, calm = !C || C.attempt_id === null || C.phase === 'resolved';
      // Z — 2.41 (A4): nor after the death of Piłsudski, whom the card puts forward.
      if (now > army.t + FOLLOW.inspector_until || (S.cabinet && S.cabinet.sanacja) || government.pilsudskiDead(S)) F.done.inspector = 'lapsed';
      else if (calm) once('inspector', () => followOpenCard(S, 'inspector', t));
    }
    // 5. The Lwów rally after the demand of a Ukrainian university, also when the bill fails.
    const uni = historyOf(S, 'autonomy').filter(h => (h.kind === 'compromise' && h.key === 'c1') || (h.kind === 'filed' && h.deal === 'c1'))[0];
    if (uni) once('lwow_rally', () => followOpenCard(S, 'lwow_rally', t));
    // 6. The campaign against the clergy brings the pastoral letter within two months, whatever our relations with the Church.
    const pol = politicsModule();
    for (const h of historyOf(S, 'secular_school').filter(x => x.kind === 'outside' && x.key === 'o1')) {
      const key = 'letter:t' + h.t;
      if (F.seen[key] === undefined) F.seen[key] = pol && pol.campaignLetter ? pol.campaignLetter(Q, t) : false;
    }
    // 7. The third matter not taken up in a chapter: the KPP says that PPS is silent.
    // Z — 2.45 (point 9): a sentence on the page of the month instead of a card with one answer (the user's note: only an acknowledgement).
    once('passivity:' + rules.chapterNumber(S), () => {
      if (skippedInChapter(S) < FOLLOW.passivity_skips) return false;
      billApply(Q, [BE.kpp(0.5), BE.fac('lewica', 5)], 'followup:passivity:t' + t);
      F.silent_t = t;
      return true;
    });
    // 17. The factory disaster after our interpellations, if the inspection law is not in force and Labour is not ours.
    const asked = historyOf(S, 'labor_inspection').filter(h => h.kind === 'outside' && h.key === 'o0')[0];
    if (asked && !F.done.factory_disaster && now >= asked.t + FOLLOW.disaster_after) {
      if (lawInForce(S, 'labor_inspection') || (cabinetSits(S) && S.cabinet.portfolios.labor === 'pps')) F.done.factory_disaster = 'lapsed';
      else once('factory_disaster', () => {
        if (labourTakeoverPossible(S)) return followOpenCard(S, 'factory_disaster', t);
        // Z — 2.45 (point 9): without the choice of the ministry the disaster is a sentence on the page of the month.
        billApply(Q, [BE.trust(['workers'], -2)], 'followup:factory_disaster:t' + t);
        F.disaster_t = t;
        return true;
      });
    }
    // 18. Our labour bill rejected, and our unions grew since: the union centre wants another try (once per bill).
    const grown = (w, b) => unionReach(b) + 1e-9 >= w[b] + FOLLOW.second_reach;
    for (const id of FOLLOW_LABOUR_BILLS) {
      const record = lawCardRecord(S, id), key = 'second:' + id;
      if (F.done[key]) continue;
      for (const h of record.history.filter(x => x.kind === 'rejected')) {
        if (!F.seen[key + ':t' + h.t]) F.seen[key + ':t' + h.t] = {industry: unionReach('industry'), rail: unionReach('rail')};
      }
      const rej = record.history.filter(h => h.kind === 'rejected').slice(-1)[0];
      if (!rej || record.history.some(h => h.kind === 'enacted') || lawInForce(S, id) || initiativeState(S).pending) continue;
      const w = F.seen[key + ':t' + rej.t];
      if (!w || now < rej.t + FOLLOW.second_gap || !(grown(w, 'industry') || grown(w, 'rail'))) continue;
      if (!cabinetSits(S) || inCabinetAsMember(S) || !free('second_chance')) continue;
      F.done[key] = t;
      followOpenCard(S, 'second_chance', t, {law: id});
    }
    // 19. The elections of shop stewards every two years, once the unions have stewards or their own funds.
    const stewards = historyOf(S, 'labor_inspection').filter(h => h.kind === 'outside' && h.key === 'o1')[0];
    const funds = enactedWith(S, 'unemployment', 'c1');
    const from = Math.min(stewards ? stewards.t : Infinity, funds ? funds.t : Infinity);
    if (from < Infinity && free('stewards')) {
      const next = F.last.stewards !== undefined ? F.last.stewards + FOLLOW.stewards_every : from + FOLLOW.stewards_first;
      if (now >= next) {
        F.last.stewards = now;
        followOpenCard(S, 'stewards', t);
      }
    }

    // ---- Z — 1.81: the follow-ups after years (PL-CARDS-1.81). A crisis is an unemployment of 7.5% or more (D1).
    const crisis = crisisNow(S), aged = h => !!h && now >= h.t + FOLLOW.years;
    const campYear = campGoverns(S) && now >= chapterStart(S) + FOLLOW.camp_after;
    // 8. The benefit fund in a crisis, two years after the law; again after two more years.
    const benefit = taken(S, 'unemployment', h => h.kind === 'enacted');
    if (aged(benefit) && crisis && lawInForce(S, 'unemployment') && free('fund_crisis') &&
      (F.last.fund_crisis === undefined || now >= F.last.fund_crisis + FOLLOW.fund_gap)) {
      F.last.fund_crisis = now;
      followOpenCard(S, 'fund_crisis', t);
    }
    // 9. The commissioners in the sickness funds after a year of the camp, where our people sit on the boards. Z — 2.47: not while Labour is ours.
    if (outsideTaken(S, 'old_age', 'o1')) once('sickness_funds', () => campYear && S.cabinet.portfolios.labor !== 'pps' && followOpenCard(S, 'sickness_funds', t));
    // 10. The council of a town of ours dissolved in a crisis under the camp, two years after the town works.
    const townWorks = enactedWith(S, 'public_works', 'c0') || outsideTaken(S, 'public_works', 'o1');
    if (townWorks) once('town_council', () => aged(townWorks) && crisis && campGoverns(S) && followOpenCard(S, 'town_council', t));
    // 11. The housing cooperative in a crisis, two years after it was founded.
    const coop = outsideTaken(S, 'workers_housing', 'o0') || outsideTaken(S, 'workers_housing', 'o1');
    if (coop) once('coop_crisis', () => aged(coop) && crisis && followOpenCard(S, 'coop_crisis', t));
    // 12. Evictions in winter: in October or November of a crisis, two years after the tenants' union was founded.
    const tenants = outsideTaken(S, 'tenants', 'o0');
    if (tenants) once('winter_evictions', () => aged(tenants) && crisis && FOLLOW.evict_months.indexOf(rules.monthOf(now)) >= 0 && followOpenCard(S, 'winter_evictions', t));
    // 13. The weapons of the Milicja, half a year into the rule of the camp.
    if (S.militia && S.militia.armed && !S.militia.banned) {
      once('militia_arms', () => campGoverns(S) && now >= chapterStart(S) + FOLLOW.arms_after && followOpenCard(S, 'militia_arms', t));
    }
    // 15. „Piekło kobiet” (1930), when we spoke on the termination of pregnancy.
    const spoke = taken(S, 'abortion', h => h.kind === 'filed' || h.kind === 'outside');
    if (spoke) once('women_hell', () => now >= rules.timeOf(1930, 1) && followOpenCard(S, 'women_hell', t));
    // 16. Our plan of works returns: a crisis, a new premier outside the camp without a majority without us, and Labour not ours.
    const plan = taken(S, 'public_works', h => ['filed', 'outside', 'compromise', 'enacted'].indexOf(h.kind) >= 0);
    if (plan) {
      once('works_offer', () => crisis && labourTakeoverPossible(S) && !inCabinetAsMember(S) && typeof S.cabinet.formed_at === 'number' &&
        now - S.cabinet.formed_at <= FOLLOW.works_new && followOpenCard(S, 'works_offer', t));
    }
  }
  // Z — 2.45: the sentence of the third matter not taken up, on the page of the month after it (read by PolishParty.supportNotices).
  function followNotices(S, t) {
    const F = S.chapter && S.chapter.initiatives ? S.chapter.initiatives.followups : null;
    const out = [];
    if (F && F.disaster_t === t) {
      out.push(L('A disaster in a factory kills workers. Our interpellations warned of such conditions, but the government changes nothing, so the workers trust PPS less (−2).',
        'W katastrofie w fabryce giną robotnicy. Nasze interpelacje ostrzegały przed takimi warunkami, ale rząd niczego nie zmienia, więc robotnicy mniej ufają PPS (−2).'));
    }
    if (F && F.silent_t === t) out.push(L('We have not taken up three matters that people brought to us, so the communists write that PPS is silent in the Sejm. The discontent of the Left of PPS rises (+5), and some of the workers go over to the communists.',
      'Nie zajęliśmy się trzema sprawami, z którymi zwrócili się do nas ludzie, więc komuniści piszą, że PPS milczy w Sejmie. Niezadowolenie Lewicy PPS wzrasta (+5), a część robotników przechodzi do komunistów.'));
    return out;
  }
  // In chapter IV a follow-up always gives way to the events of a date (PolishRules.holdEventsBack).
  if (rules.registerEventWait) for (const kind of Object.keys(FOLLOW_CARDS)) rules.registerEventWait(FOLLOW_CARDS[kind], () => true);
  // Z — 0.74 (decisions 1A–3A of 8 X 2026): the urgent cards of this module (PolishRules.registerUrgentCard). The budget card
  // belongs to the Parliament deck until the vote of the package; the vote on a motion of the constitutional debate (Z — 0.82),
  // from the month after the Committee brought it to the floor. Z — 0.93 (decision 4A): the card of the prepared reforms is gone.
  rules.registerUrgentCard('polish_gov_budget_cuts', {active: Q => cutsActive(Q), deck: () => 'main.govt'});
  rules.registerUrgentCard('polish_budget_package', {active: Q => budgetCardAvailable(Q), deck: () => 'main.parliament'});
  // Z — 0.94: the customs war with Germany is an urgent card of the Government deck while PPS holds Industry and Trade.
  rules.registerUrgentCard('polish_gov_customs_war', {active: Q => !!(Q.S && Q.S.economy && Q.S.chapter) && cardAvailable(Q, 'customs_war'), deck: () => 'main.govt'});
  for (const id of Object.keys(BILL_CARDS)) rules.registerCardDeadline(BILL_CARDS[id], Q => billDeadline(Q, id));
  rules.registerCardDeadline('polish_budget_package', Q => Q.S && Q.S.economy && Q.S.economy.pending_package ? Q.S.economy.pending_package.vote_at : null);
  rules.registerUrgentCard('polish_constitution_vote', {deck: () => 'main.parliament', active: constitutionVoteActive});

  // Z — 0.81: the vote on a bill of the legislative initiative is an urgent card of the Parliament deck.
  rules.registerUrgentCard('polish_initiative_vote', {deck: () => 'main.parliament', active: initiativeVoteActive});

  return Object.freeze({
    // Z — 1.02: a change of the budget pool for the other rules modules (the Piłsudski card of PolishSecurity).
    poolChange: (Q, delta, id, en, pl) => economy.changePool(Q.S, delta, Q.time, id, en, pl),
    poolLine: Q => L('Budget: ', 'Budżet: ') + economy.poolText(Q.S.economy.budget) + '.',
    militaryOptionStatus: militaryOptionStatus,
    migratePool: migratePool,
    affordStatus: affordStatus,
    payPrice: payPrice,
    PROGRAMME_LINKS: PROGRAMME_LINKS,
    INITIATIVE_IDS: Object.freeze(INITIATIVES.map(law => law.id)),
    initiativeCardOf: id => BILL_CARDS[id],
    BILL_CARDS: BILL_CARDS,
    CUTS: CUTS,
    cutsActive: cutsActive,
    cutsStatus: cutsStatus,
    cutsView: cutsView,
    cutsChoose: cutsChoose,
    BILL_WINDOW: BILL_WINDOW,
    lawCardRecord: lawCardRecord,
    billMode: billMode,
    billWindows: billWindows,
    billCardAvailable: billCardAvailable,
    billDeadline: billDeadline,
    billRefusals: (Q, law, index, deal) => billRefusals(Q, typeof law === 'string' ? INITIATIVE_BY_ID[law] : law, index,
      typeof deal === 'string' ? dealOf(typeof law === 'string' ? law : law.id, deal) : deal),
    billFileStatus: billFileStatus,
    billCardView: billCardView, dealWarning: dealWarning,
    billPairShown: billPairShown,
    billFile: billFile,
    // Z — 1.78: the matter, the debate and the page „Poza Sejmem”.
    BILL_PATHS: BILL_PATHS,
    governmentActor: governmentActor,
    governmentFreeHand: governmentFreeHand,
    billOutsideStatus: billOutsideStatus,
    billOutside: billOutside,
    turnedVote: turnedVote,
    TURN_MARGIN: TURN_MARGIN,
    billSkip: billSkip,
    billAfterView: billAfterView,
    billNothing: billNothing,
    initiativeDebateView: initiativeDebateView,
    initiativeChoiceStatus: initiativeChoiceStatus,
    initiativeState: initiativeState,
    initiativeStatus: initiativeStatus,
    initiativeVoteActive: initiativeVoteActive,
    initiativeVoteView: initiativeVoteView,
    initiativeResolve: initiativeResolve,
    senateReturn: (Q, law, index, counts) => senateReturn(Q, typeof law === 'string' ? INITIATIVE_BY_ID[law] : law, index, counts),
    senateFromClubVotes: (Q, clubVotes) => Object.assign(senateFromClubs(Q.S, clubVotes), {present: Q.S.senate.total || 0, eligible: Q.S.senate.total || 0}),
    senateDue: senateDue,
    senateView: senateView,
    senateStatus: senateStatus,
    senateChoose: senateChoose,
    initiativeCounts: (Q, id, index, sponsor, deal) => initiativeCounts(Q, INITIATIVE_BY_ID[id], index, sponsor, typeof deal === 'string' ? dealOf(id, deal) : deal),
    programmeFilter: programmeFilter,
    programmeServes: programmeServes,
    projectName: projectName,
    programmeReaction: programmeReaction,
    PROJECT_TYPES: PROJECT_TYPES,
    INSTRUMENTS: INSTRUMENTS,
    CARDS: CARDS,
    REFORMS: REFORMS,
    CABINET_PROFILES: CABINET_PROFILES,
    VARIANT_NAMES: VARIANT_NAMES,
    isoOf: isoOf,
    ppsHolds: ppsHolds,
    // Z — 2.27: used by PolishForeign.
    affordStatus: affordStatus, partyCashStatus: partyCashStatus, budgetLine: budgetLine, liveProject: liveProject,
    CUSTOMS_WAR_FROM: CUSTOMS_WAR_FROM, CUSTOMS_WAR_TO: CUSTOMS_WAR_TO,
    createProject: createProject,
    prepareProject: prepareProject,
    launchProject: launchProject,
    stateCanExecute: stateCanExecute,
    processProjects: processProjects,
    startOfPeriod: startOfPeriod,
    operatingProtection: operatingProtection,
    currencyProject: currencyProject,
    projectsOf: projectsOf,
    instrumentBlocked: instrumentBlocked,
    applyInstrument: applyInstrument,
    adoptInstrument: adoptInstrument,
    checkConstraints: checkConstraints,
    contradicts: contradicts,
    sejmCounts: sejmCounts,
    abolishSenate: abolishSenate,
    senateCounts: senateCounts,
    submitLaw: submitLaw,
    processLaws: processLaws,
    newPackage: newPackage,
    voteDuePackage: voteDuePackage,
    budgetCardAvailable: budgetCardAvailable,
    budgetOptionStatus: budgetOptionStatus,
    answerBudget: answerBudget,
    budgetView: budgetView,
    budgetCrisisView: budgetCrisisView,
    budgetAnswerText: budgetAnswerText,
    budgetThreatens: budgetThreatens,
    budgetThreatView: budgetThreatView,
    budgetThreatChoose: budgetThreatChoose,
    SAVINGS: SAVINGS,
    DEFICIT_FLOOR: DEFICIT_FLOOR,
    cabinetReview: cabinetReview,
    cabinetProfile: cabinetProfile,
    financialCrisis: financialCrisis,
    updateObligations: updateObligations,
    ppsOverdueWeight: ppsOverdueWeight,
    ppsResponsibility: ppsResponsibility,
    settleMonth: settleMonth,
    reformsRecord: reformsRecord,
    MOTION_IDS: MOTION_IDS,
    motionName: motionName,
    chapterInitiatives: chapterInitiatives,
    AGENDA_CHANCES: AGENDA_CHANCES,
    AGENDA_CHANCE_LATER: AGENDA_CHANCE_LATER,
    debateState: debateState,
    debateDeclared: debateDeclared,
    motionStatus: motionStatus,
    motionToggleable: motionToggleable,
    motionCounts: motionCounts,
    motionChance: motionChance,
    debateToggle: debateToggle,
    debateView: debateView,
    debateDeclare: debateDeclare,
    constitutionAgenda: constitutionAgenda,
    constitutionVoteActive: constitutionVoteActive,
    constitutionVoteView: constitutionVoteView,
    constitutionVoteResolve: constitutionVoteResolve,
    justiceGuaranteesStatus: justiceGuaranteesStatus,
    constitutionDebateDue: constitutionDebateDue,
    constitutionDebateOpen: constitutionDebateOpen,
    openConstitutionDebate: openConstitutionDebate,
    CONSTITUTION_DEBATE_AT: CONSTITUTION_DEBATE_AT,
    AMENDMENT_AT: AMENDMENT_AT,
    amendmentParties: amendmentParties,
    amendmentStance: amendmentStance,
    amendmentDecide: amendmentDecide,
    amendmentDue: amendmentDue,
    amendmentResolve: amendmentResolve,
    amendmentView: amendmentView,
    cardAvailable: cardAvailable,
    CARD_SCENES: CARD_SCENES,
    ministryOf: ministryOf,
    ministryBadge: ministryBadge,
    ministryLine: ministryLine,
    responseRemedy: responseRemedy,
    tolerationReviewText: tolerationReviewText, tolerationBudgetText: tolerationBudgetText, initiativeTitle: initiativeTitle,
    landAccessStatus: landAccessStatus,
    optionStatus: optionStatus, cardOpen: cardOpen, CUT_OPTIONS: CUT_OPTIONS, ETATISM: ETATISM, etatismSeed: etatismSeed, etatismMonth: etatismMonth, CAPITAL_ANSWERS: CAPITAL_ANSWERS, capitalDue: capitalDue, capitalStatus: capitalStatus, capitalView: capitalView, capitalChoose: capitalChoose, capitalBreach: capitalBreach,
    TAX_OPTIONS: TAX_OPTIONS, taxesStatus: taxesStatus,
    pairOptionShown: pairOptionShown, stateInsuranceOurs: stateInsuranceOurs,
    pairStanceBonus: pairStanceBonus,
    clubVote: clubVote,
    billOffer: billOffer,
    CHURCH_SOCIAL_BILLS: CHURCH_SOCIAL_BILLS,
    CHURCH_LAND: CHURCH_LAND,
    billPairsLine: billPairsLine,
    PAIR_OPTIONS: PAIR_OPTIONS,
    chooseOption: chooseOption,
    policeOrders: policeOrders,
    stoppable: stoppable,
    stopTarget: stopTarget,
    ppsReforms: ppsReforms,
    supportState: supportState,
    budgetHaltLoss: budgetHaltLoss,
    consumeAnnouncement: consumeAnnouncement,
    reformGain: reformGain,
    REFORM_SUPPORT: REFORM_SUPPORT,
    groupWords: groupWords,
    groupSentence: groupSentence,
    REFORM_NAMES: REFORM_NAMES,
    cardView: cardView,
    costWords: costWords,
    launchStatus: launchStatus,
    stabilizationEventDue: stabilizationEventDue,
    profilePrice: profilePrice,
    initiativeChance: initiativeChance,
    stabilizationAnswered: stabilizationAnswered,
    creditOptionShown: creditOptionShown,
    EVENT_CAMPAIGN_COST: EVENT_CAMPAIGN_COST,
    UNION_HELP: UNION_HELP,
    creditEventDue: creditEventDue,
    austerityEventDue: austerityEventDue,
    eventStatus: eventStatus,
    eventChoose: eventChoose,
    austerityChoose: austerityChoose,
    austerityThreat: austerityThreat,
    projectsDisplay: projectsDisplay,
    economyNotices: economyNotices,
    describeProject: describeProject,
    PUBLIC_CONTROL_BUSINESS: PUBLIC_CONTROL_BUSINESS,
    INDUSTRY_PLANT_BRANCHES: INDUSTRY_PLANT_BRANCHES,
    rescueStatus: rescueStatus,
    publicControlStatus: publicControlStatus,
    representationStatus: representationStatus,
    plantDecisionStatus: plantDecisionStatus,
    reviewTarget: reviewTarget,
    delegation: delegation,
    autonomyAgreement: autonomyAgreement,
    investigationTarget: investigationTarget,
    protectionTarget: protectionTarget,
    // Z — 1.80: the follow-ups of the matters.
    FOLLOW: FOLLOW,
    FOLLOW_CARDS: FOLLOW_CARDS,
    followState: followState,
    followScan: followScan, followNext: followNext, followNotices: followNotices,
    followupAvailable: followAvailable,
    followupView: followView,
    followupStatus: followStatus,
    followupChoose: followChoose,
    // Z — 1.81: the agreement with the Ukrainian parties on the cards of the pacification (follow-up 14).
    ukrainianAgreement: ukrainianAgreement,
    breakUkrainianAgreement: breakUkrainianAgreement,
  });
}));
