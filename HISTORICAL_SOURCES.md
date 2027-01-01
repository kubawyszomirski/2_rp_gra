# Historical Source Register

## PL-LIBRARY-2.48 — the ten chapters of the Library, the start page and the banner

- **Authority:** the user's orders and answers of 1 January 2027: the list of the ten chapters, the texts of the start page and the title. The rules of the game described in the Library were checked against the code of 2.47.
- **Sources (read on 1 January 2027):** the constitution of 23 April 1935, *Dziennik Ustaw* 1935 nr 30 poz. 227 ([api.sejm.gov.pl](https://api.sejm.gov.pl/eli/acts/DU/1935/227/text.html)), art. 2, 3 and 81. The other facts of the Library were already in this register.
- **Documented historical fact (high):**
  - **The constitution of 1935.** The President stands at the head of the state (art. 2), and the government, the Sejm, the Senate, the armed forces, the courts and the state audit are under his supreme authority (art. 3). The Sejm passed the constitution on 23 March 1935 (PL-FACTS-2.41), and it came into force on the day it was published (art. 81), 24 April 1935.
  - **The constitution of 1921 and its amendment of 1926:** PL-CONSTITUTION-1921-ARTICLES and PL-AUGUST-AMENDMENT-1926.
  - **The Sejm of 208 MPs** under the electoral law of 1935, and the founding of the Stronnictwo Pracy in 1937: PL-CARDS-2.10, PL-CARDS-2.12 and PL-CARDS-2.15.
- **Gameplay simplification (P):** the five groups of voters and their shares (53, 27, 12, 6 and 2 per cent in 1922), the shares of the national minorities, nine ministries, one vote of the Sejm for an act, a Senate that follows the election to the Sejm, and the seats of the three members of the CKW. The Library says at the top that the numbers are a simplification of the game and not historical data.
- **The banner** is a collage of five pictures of the game made with `tools/banner.py`. The authors, dates and licences of these pictures — TBD — to be completed in `credits_images.txt`. It is not covered by the MIT licence of the code.
- **Unresolved research questions:** the historical shares of the social groups and of the national minorities behind the values of the game — TBD — historical research required.

## PL-CARDS-2.47 — corrections after the plan of repairs: ten errors and eight decisions on costs, relations and cards

- **Authority:** the list of matters put off in release 2.41, checked in the code of 2.46, and the user's answers of 1 January 2027 (variant A of all eight decisions). No new source was used and no new historical fact is stated.
- **Gameplay simplification (P):**
  - **The Marshal of the Sejm.** From chapter II on, when the endecja leads the cabinet, its own candidate without a name stands for the office; the endecja and the Christian Democrats vote for him, and the left and the minorities prefer Maciej Rataj to him.
  - **The committee of inquiry.** The clubs that sit in the cabinet or back it vote against the motion and the others for it; no vote is recorded by name.
  - **Our ministers in the cabinet of the sanacja.** On four cards of 1926–1929 a sharp condemnation takes them out of the cabinet. A criticism in „Robotnik” of the meeting of Piłsudski with the landowners costs credibility.
  - **The costs.** The talks of a cabinet of PPS with Prague, Moscow and Lithuania and a trade treaty cost one unit of the budget of the state. The wider benefits cost the same wherever they are decided.
  - **The lines.** Polonisation worsens the relations with the deputies of the other minorities and improves those with the endecja; a stronger presidency improves those with Piłsudski; the Left of PPS rejects both. The numbers are values of the game.
- **Alternate history:** ministers sent by PPS to a cabinet of the sanacja and a cabinet led by the endecja after May 1926. In history PPS as a party did not join the cabinets of the sanacja (PL-CARDS-1.76 records the case of Jędrzej Moraczewski).
- **Measurement (scripted games, not history).** 88 whole games with the profiles and seeds of 2.46 (`tools/play/whole.cjs --set=release`), without an error and without a game that stops. Endings, in brackets 2.46: the sanacja with PPS in opposition 47% (45%), PPS in or behind the sanacja 31% (31%), a prime minister of PPS 6% (3%), PPS in a cabinet of another party 1% (3%), the military 9% (10%), the nationalists and the right 2% (2%), rare endings 5% (5%). The median poll of PPS at the end is 11.2% (10.7%), and 29 of the 88 games end below the start (39). The card of the stance towards the sanacja comes on average 7.3 times in a game in which it comes at all (11.4), at most 11 times (18).
- **Unresolved research questions:** how the clubs voted on motions for committees of inquiry in 1926–1930 — TBD — historical research required.

## PL-CARDS-2.46 — the way back to power: the sanacja without a majority in January 1931, the memorandum of November 1937, the partner that fears a prime minister of PPS, our premier in the Government of National Defence, the coups and the rare endings

- **Authority:** the plan of repairs approved on 31 December 2026 (release 2.46, „Powrót do władzy i strojenie końcowe”) and the user's answers to the two versions of its texts and numbers on 1 January 2027 („reszta ok”). The user asked that the decision of the other side be shown only after the choice, that Piłsudski look for a partner before he gives up any power, that he may also close the Sejm to the deputies of the opposition at the price of his authority, and that the czyn rewolucyjny need a Milicja of 400 and unions of 40%. The code was written by Claude Opus.
- **Source (accessed 1 January 2027):** *Dziennik Polski* (Lwów), 17 November 1937, with an article reprinted from the pro-government „Ekspress Poranny” of 16 November, [Jagiellonian Digital Library](https://jbc.bj.uj.edu.pl/Content/900078). It is a hostile report of the press, not the text of the memorandum.
- **Documented historical fact (after that report):** in the middle of November 1937 twelve delegates of PPS were received by the President at the Castle in Warsaw and handed him a memorandum on the state of the country. It warned that war was only a matter of time and asked for an election under a democratic electoral law. The same issue denies that the Supreme Council of PPS had decided on a strike in support of it.
- **Gameplay simplification (P):**
  - **The memorandum** comes a month after a solidarity strike with the peasants that won in August 1937, so about two months earlier than in history, and only with at least 8% in the poll. The three demands of the card, the chance that the President gives way and the 60 attempts of a coup in 100 such games are values of the game.
  - **The partner that fears a prime minister of PPS** may appear once in a term of the Sejm from chapter II on, the more rarely the better the relations and the more deputies PPS has. When parliamentarism works, PSL Piast, NPR and the Christian Democrats enter a cabinet of PPS at relations 10 points lower.
  - **The coups and the rare endings.** The plotters of the nationalists draw 37% of the army (30% before). The military try more often against the cabinets of PPS with which the army has bad relations, and with 40% of the army (34% before). The czyn rewolucyjny needs relations with KPP of 60, a Milicja of 400 and the railwaymen or the industrial workers at 40%. The ending „Październik 1939” needs the trust of the West at 80 and the army at 55. The cards about the money of the army also come when our ministers sit in a cabinet of another party outside the sanacja.
- **Alternate history:**
  - In January 1931 the sanacja without a majority looks for a partner; the Christian Democrats or NPR may enter its cabinet, PPS may offer itself, and a month later Piłsudski either gives way to a cabinet of the Centrolew or has the session adjourned and keeps the deputies of the opposition out of the Sejm. In history BBWR had a majority from November 1930. PSL Piast is never the partner, because its leader, Wincenty Witos, had been a prisoner of Brest.
  - The President agrees to the memorandum, appoints a transitional cabinet under Eugeniusz Kwiatkowski with Labour and the Interior for PPS, and a free election is held in three months.
  - A prime minister of PPS (Mieczysław Niedziałkowski) leads the Government of National Defence of 1939, while the sanacja keeps the army and foreign affairs.
- **Measurement (scripted games, not history).** 600 whole games, 75 of each of 8 lines; in brackets without the line that does nothing. Endings: the sanacja with PPS in opposition 45% (51%), PPS in or behind the sanacja 25% (16%), a prime minister of PPS 6% (7%), PPS in a cabinet of another party 5% (6%), the military 8% (9%), the nationalists and the right 6% (6%), rare endings 5% (5%). PPS has 10.8% in the poll at the end in the middle game, and 41% of the games end below the start of 10.1%. The historical line has 12.9% in February 1928, 9.2% in October 1930 and 11% in July 1939, and 56 of its 75 games end as in history. PPS has a prime minister of its own after May 1926 in 1% of the games in which Piłsudski won in 1926, in 19% of those with a compromise and in 61% of those in which the government won (0%, 25% and 89% in 2.45); the aim of the plan, 10%, 30% and 50%, is not met in the first two. The sanacja looked for a partner in 43 games: the Christian Democrats entered in 20, Piłsudski closed the Sejm in 21 and gave way in 2. The memorandum came in 42 games and the President gave way in 27. The military won 50 of 110 attempts and the nationalists 40 of 140. None of these games reached the option of a prime minister of PPS in the Government of National Defence, and the one czyn rewolucyjny ended in a truce. Whether the decisions matter: 100 games of a player who looks a year ahead before each choice end at 28.4% in the poll, and 100 games of a player who chooses at random at 8.1%; after May 1926 PPS has a prime minister of its own in 18 games of the first and 2 of the second. After a victory of Piłsudski the first player gets one in 9% of the games, and in 13% (4 of 31) when it does not value the ministries in a cabinet of the sanacja. It demanded the office of prime minister in the Government of National Defence in 8 games and got it in 4.
- **Unresolved research questions:** the full text of the memorandum, the names of the twelve delegates and the answer of the President; whether the sanacja looked for a partner among the parties of the centre in 1930–1931 — TBD — historical research required.

## PL-CARDS-2.45 — the state and the characteristics: the taxes once a year, the strike of capital with its settlement, the countryside that calms down, the growth of etatism and unionism, the follow-ups of the laws as events

- **Authority:** the plan of repairs approved on 31 December 2026 (release 2.45, „Państwo i charakterystyki”) and the user's approval of its texts and numbers on 1 January 2027 („1 A, 2 A, 3 A”): the easier terms for the parties of the centre wait for release 2.46, the card of the match monopoly has a third answer, and the output grows four times more slowly above 105. The code was written by Claude Opus.
- **Sources (accessed 1 January 2027):**
  - The act of 15 July 1925 on the state industrial tax (Dz.U. 1925 nr 79 poz. 550), [text](https://api.sejm.gov.pl/eli/acts/DU/1925/550/text.html).
  - The act of 15 June 1923 on the equalisation of the land taxes and of some taxes on buildings (Dz.U. 1923 nr 65 poz. 505), [text](https://api.sejm.gov.pl/eli/acts/DU/1923/505/text.html).
  - Z. Landau, „Rozwój produkcji przemysłowej w Polsce w latach 1936–1939”, *Kwartalnik Historyczny* 94/3 (1987), pp. 95–123, [PDF](https://rcin.org.pl//Content/15573/PDF/WA303_4915_KH94-r1987-R94-nr3_Kwartalnik-Historyczny%2005%20Landau.pdf).
- **Documented historical fact:**
  - The state industrial tax was paid by trade, industrial and other profit-making enterprises and by some occupations (art. 1); farms were exempt (art. 2). Its basis was the turnover (art. 4–5), as a rule 2% of it, with reduced rates (art. 7); small traders and craftsmen paid only for the industrial certificate (art. 6 and 8).
  - The act of 15 June 1923 raised the state land tax and the taxes on buildings a hundredfold from 1 January 1923 (art. 1) and added 10–100% for landowners who paid more than 600,000 marks a year in one county (art. 2).
  - The industrial production of 1938 was 106 in the compromise index (1928 = 100), 92 in the old index of the Central Statistical Office, which Landau calls somewhat too low, and 119 in the new index of the Institute for the Study of Business Cycles, which he calls somewhat too high. The compromise index of 1934–1937 was 71, 76, 83 and 98 (Landau, table 1, p. 95).
- **Gameplay simplification (P):**
  - **The taxes.** From the reform of the currency they come once a year, in January: 1–3 units by the level of the taxes, 1 more from an output of 75 and 2 from 100 (1922 = 100). Each tax of the page „Kto zapłaci?” (on high incomes and wealth, on turnover, on land, on salt, sugar and matches) brings 2 units at once and 1 in January, and then runs out; only the tax on high incomes and wealth stays. The losses of each among those who pay it are values of the game. A cabinet without PPS keeps at most 3 units over the new year. The single sums of 1925–1929 are gone.
  - **The cards of the ministries** do not come while none of their reforms is open.
  - **The strike of capital.** The industrialists stop investing only while PPS governs or backs a cabinet. The event „Fabryki stają” offers a settlement (a year without new taxes on the rich and without taking over a factory; the discontent of the Left +8, the trust of the workers −2), orders of the state for 2 units of the budget, or no concession. Only a decision of PPS breaks the settlement: a cabinet with PPS does not reach for the taxes on the rich by itself in that year. The strike also ends a year after PPS stopped governing and backing a cabinet.
  - **The output** above 105 grows at a quarter of the speed, so the boom of the late 1930s is weaker: 121 in January 1939 in the middle game, 136 before. The index of the game starts from 1922 = 100 and is not the index of Landau, whose base is 1928, so the two cannot be compared point by point.
  - **The countryside** calms down by 1 a month after half a year of growth with an unemployment up to 20%, and by 15 once, when the first parcellation of the land reform is done; the pressure of the great depression on it ends with 1935.
  - **The characteristics.** Etatism grows by 4 points from the great works of the state, by 3 from other decisions and by half a point for every month with Labour, the Treasury or Industry in our hands; parliamentarism by 2 from a cabinet dismissed on our motion and by 2 from a Marshal of the Sejm of PPS; unionism from organising only once a year.
  - **The parties.** Good relations do not cool in a common cabinet or for half a year after we improved them. A joint list is shown from relations of 60 and agreed from 75. When the premier is ours, the card of the cabinet marks Labour and the Interior at once.
  - **The follow-ups of the laws** are events, one a month at most, and wait for an answer. Three matters passed over are a sentence on the page of the month, and the mass of the card of the assassin's cult is gone.
- **Alternate history:** PPS forcing a state monopoly of matches with no loan, and the settlement of PPS with the industrialists. No source says that either was proposed.
- **Measurement (scripted games, not history).** 160 whole games, 20 of each of 8 lines: PPS has 10.5% in the poll at the end in the middle game (10.9% in 2.44), 11.4% on the lines with a plan, 8.4% with random choices and 5.4% when it does nothing; 42% of the games end below the start of 10.1% (40% before). The historical line has 12.7% in February 1928, 9.4% in October 1930 and 10.6% in July 1939, and 18 of its 20 games end as in history (15 before). Endings: the sanacja with PPS in opposition 50%, PPS in or behind the sanacja 29%, a cabinet of PPS 13%, the military 3%, the nationalists and the right 2%, rare endings 2%. The budget is below zero in 36% of the months of the cabinets of PPS (66% before), mostly because the scripts spend on credit as long as the rules allow; a ministry card with no open reform was in the hand 52 times in 100 before and 13 times in 100 now, and then only for its savings or a step of our plan on the crisis. The strike of capital lasts 321 months in the 160 games (3206 before): 59 strikes in 28 games, 49 of them settled within a month. The highest unemployment of a game is at most 36% (72% before). The tension in the countryside in January 1937 is 78 in the middle game (100 before). Etatism is at work in 19 of the 32 games with at least a year of the economic ministries (in none of 34 before).
- **Unresolved research questions:** the stance of PPS on the turnover tax and on the land tax and the yield of each — TBD — historical research required. Whether Polish industrialists ever held back investment as an answer to a cabinet with PPS is not known from a source; the event is a mechanism of the game.

## PL-CARDS-2.44 — the money of the party, TUR, the unions and the press: the yearly income and costs, campaigns with a price, the money of the state, five levels of TUR, collective agreements, the repressions of the sanacja

- **Authority:** the plan of repairs approved on 31 December 2026 (release 2.44, „Pieniądze, TUR, związki, prasa”), the user's answers to the first version of its texts and numbers and the approval of the second version („ok”) on 1 January 2027. The user struck out the collection for the press fund, asked for a card on taking the money of the state when PPS is in the cabinet, and asked to have the numbers of the money checked on whole games. The code was written by Claude Opus.
- **Sources (accessed 1 January 2027):**
  - A. Notkowski, „Prasa PPS 1918–1939. Przegląd wydawnictw warszawskich. Część I”, *Kwartalnik Historii Prasy Polskiej* 27/3 (1988), pp. 57–87, [PDF](https://bazhum.muzhp.pl/media/texts/kwartalnik-historii-prasy-polskiej/1988-tom-27-numer-3/kwartalnik_historii_prasy_polskiej-r1988-t27-n3-s57-87.pdf).
  - M. Nartonowicz-Kot, „Ignacy Daszyński a kwestia oświaty robotniczej…”, *Acta Universitatis Lodziensis. Folia Historica* 71 (2001), pp. 63–77, [article](https://www.czasopisma.uni.lodz.pl/historica/article/view/20652).
  - S. Michałowski, „Lubelska PPS wobec rządów sanacyjnych (1926–1930)”, *Rocznik Lubelski* 27/28 (1985–1986), pp. 145–164, [PDF](https://bazhum.muzhp.pl/media/texts/rocznik-lubelski/1985-1986-tom-27-28/rocznik_lubelski-r1985_1986-t27_28-s145-164.pdf).
  - The act of 14 April 1937 on collective agreements of work (Dz.U. 1937 nr 31 poz. 242), [text](https://eli.gov.pl/api/acts/DU/1937/242/text.html).
- **Documented historical fact:**
  - „Robotnik” and its local editions usually ran at a loss, covered by collections for the press fund (Notkowski, p. 68). Its print run was 10–15 thousand, then 20–25 thousand at the end of the 1920s, 32 thousand in 1931/32 and 24 thousand in September 1932 (pp. 59–60).
  - PPS had 30–33 thousand paying members in the middle of 1931 and 19 thousand members in April 1933, 7 thousand of them not paying because they had no work (Notkowski, p. 60).
  - TUR had 42 branches and about 4 thousand members in October 1924, and 199 branches and more than 8 thousand in 1928; the collections of 1 May were its main source of money; its Youth Organisation was at work in 1929; its statute provided for libraries, reading rooms, sport, tourism and the spreading of publications; Ignacy Daszyński feared that the authorities would dissolve TUR because of the radicalism of its youth (Nartonowicz-Kot).
  - In Lublin in the last years of the 1920s the government's commissioner dismissed workers who sympathised with PPS, the papers of the party were confiscated, and its activists were searched, arrested, imprisoned and fined (Michałowski, about p. 157 and p. 163, notes 70 and 94).
  - The act of 1937 left out the Polish State Railways (art. 2(2)) and the workers of farms (art. 2(3)); in a part of the country the disputes of the farm labourers were settled under the act of 1 August 1919, which the act of 1937 names in art. 28.
  - The budget of the state paid for a party campaign once: the 8 million złoty of 1928 for the campaign of the BBWR (PL-CZECHOWICZ-1929). It is the model of the card of the money of the state, not a source on PPS.
- **Gameplay simplification (P):**
  - **The money of the party.** The card of the dues left the game. Every month brings a twelfth of the yearly income: 6.5 units of dues at 100 members and fewer with fewer members, 0.05 for each point of the average reach of the unions above 20 (at most 2), 0.5 from the cooperative and 1 from the posts given to our people. The yearly costs are 0.5 for „Robotnik” (nothing for the popular paper), 0.2 for each 200 people of the Milicja, 0.2 more for Akcja Socjalistyczna and 0.1 for each level of TUR. With less than half a unit „Robotnik” loses a point of its readers a month, never below 15, and 20 people leave the Milicja, never below 200.
  - **Prices.** Every matter of the card „Kampania” costs 1 unit, and „Nic nie robimy” lets it rest for two months. The cooperative costs 2. The pact with Lewiatan pays 1 unit every half year (2 before).
  - **The cooperative** may fall in January at an unemployment above 20%, with a chance of one in eight.
  - **„Robotnik”.** Its readers move by half a point a month towards a quarter of the members plus the poll of PPS, 15 more with TUR's own publishing house.
  - **The money of the state.** Once a year, after two months in a cabinet without the sanacja: the notices of the ministries (2 units, a risk of one in five), the fund at the disposal of the cabinet (4 units for 1 unit of the budget, one in three), posts for our people (1 unit a year while we govern, credibility −3) or nothing. Each earlier taking raises the risk by a sixth. An affair comes two to six months later, also after we left the cabinet: give the money back (credibility −4), blame the minister (−6, the discontent of every faction +3) or deny everything (nothing or −12 and worse relations with the partners, at even chances).
  - **TUR** has five levels, one a year at most: the courses; the training of union activists (organising gives half as much again, strikes have a better chance); the Youth Organisation (+3 members a year, a third fewer workers go over to the communists); reading rooms in the villages (campaigns there a quarter stronger, relations with both PSL +3 a year); its own publishing house. Under the sanacja too many sharp actions may close the last level, never the first; it can be rebuilt at half the price. The gains of the levels and their order are values of the game.
  - **The unions.** The same branch can be organised once in three months, and from a reach of 50 by half as much; a strike that is lost or called off takes 4 points of the reach. The card „Umowa zbiorowa” comes once a year for a branch with a reach of 40. In the game a collective agreement can cover the railways and the farms too, although the act of 1937 left them out. On the railways the relations with the party of the premier worsen; when the premier is ours or has no party, the treasury pays.
  - **The repressions.** From 1931 every October, when PPS is in opposition to the sanacja, „Robotnik” loses 5 points of its readers and the party 4% of its members and half a unit of money, half as much again after a sharp action within the year and half of it with relations of 50 or more. The sources describe such repressions in Lublin before 1931; a yearly measure of them after 1931 is a simplification.
- **Alternate history:** PPS taking the money of the state and the committee of inquiry against it. No source says that PPS did it, and the cards do not claim it.
- **Measurement (scripted games, not history).** 160 whole games, 20 of each of 8 lines: PPS has 10.9% in the poll at the end in the middle game (12.9% in 2.43), 11.8% on the lines with a plan, 8.1% with random choices and 5.6% when it does nothing; 40% of the games end below the start of 10.1% (27% before). The historical line has 13.1% in February 1928, 10.1% in October 1930 and 11.6% in July 1939, and 15 of its 20 games end as in history. Endings: the sanacja with PPS in opposition 49%, PPS in or behind the sanacja 30%, a cabinet of PPS 14%, the nationalists and the right 3%, the military 2%, rare endings 2%. Without the line that does nothing the party has 0–5 units of money in 76% of its Decembers (1.8 in the middle) and less than 1 unit in 28% of the months, runs 14.5 campaigns a game, and TUR reaches its last level in 40 of 140 games; the cooperative falls 63 times. The unions of the lines that fight are a little stronger than in 2.43 (the highest average reach of a game 46–53, before 39–47), and strong enough for an armed rising after 1934 in 1 of 40 games (none before).
- **Unresolved research questions:** the date of the founding of the Youth Organisation of TUR, the work of TUR in the villages, a publishing house of its own, and the yearly income and costs of PPS — TBD — historical research required.

## PL-CARDS-2.43 — support that can fall: weaker campaigns, the constant loss of voters, the tiredness with sharp means, the demands of the factions, the change of course and the price of passivity

- **Authority:** the plan of repairs approved on 31 December 2026 (release 2.43, „Poparcie, które może spadać”) and the user's approval of its texts and numbers on 1 January 2027, after one correction: the constant loss told in points of the poll a year, and a new sentence of the month page instead of „Urzędy, prasa rządowa i BBWR stale odciągają od nas wyborców”. No third threat of a faction in a chapter (the user's choice). The code was written by Claude Opus.
- **Source:** the facts below are in the entries named; no new source was read for this release.
- **Documented historical fact (pointers):**
  - The abuses of the election of 1928 included pressure on the employees of the state (PL-ELECTION-1928).
  - The censorship confiscated „Robotnik” and the other socialist papers; on 26 November 1929 Stanisław Dubois counted 132 confiscations of the socialist dailies in four months (PL-ROBOTNIK-CONFISCATIONS-1929-30).
  - On 26 January 1934 the camp adopted its theses of the constitution at once, after the opposition had left the hall; neither the votes nor the quorum were counted (PL-FACTS-2.41).
- **Gameplay simplification (P):**
  - **Campaigns.** A campaign wins a quarter less, and the less the more of a group already votes for PPS (nothing at 60% of the group). The second campaign within six months wins 60%, the third 35%, each further one 20%, whatever its matter. Every matter puts somebody off in full: „Praca i płace” and „Praca i zasiłek dla bezrobotnych” the petty bourgeoisie, the bourgeoisie and the landowners, „Ziemia dla chłopów” the bourgeoisie and the landowners and the right (+3), „W obronie Republiki” the Piłsudczycy (+2) and under the sanacja the sanacja itself (−2), „Równe prawa narodowości” the Polish peasants and petty bourgeoisie and the right (+3). Against a cabinet of another premier in which we sit ourselves: relations −3. For a year after a constitution adopted against the law „W obronie Republiki” is stronger.
  - **The constant loss.** Every month 0.3% of our voters leave in a democracy, 0.8% under the sanacja to 1930 and in or behind a cabinet of the right, 1.2% under the sanacja from 1931: about 0.3, 0.7 and 1 point of the poll a year for a party at 12%. The loss is the same in opposition, in the cabinet and behind it. It is half as large again after three months without a campaign, a new law or reform of ours or a won strike; the workers leave by 30% more slowly; strong unions and TUR keep at most half of it. That the pressure on the employees of the state and the confiscations work every month, also between elections, is a simplification of the game, and so is the size of the loss.
  - **Sharp means.** A political strike, a street fight and an armed resistance are two points; a threat, a march with the communists, a sharp slogan against the state, the Milicja sent against the rallies of the right and the line of the workers' councils one. Three points within a year cost nothing, five at an unemployment above 20%; each further point takes 0.35 points of support among the intelligentsia, the peasants, the petty bourgeoisie and the bourgeoisie, and 0.1 among the workers. Strikes against the pogroms and against giving up land, the defence of the students, and the part in a coup or a rising do not count.
  - **The demands of the factions.** A demand met calms the faction (its discontent falls to 30, by 5 before) and angers the opposite one (+8). Each faction threatens to leave at most twice in a chapter.
  - **The change of course.** The second change of our stance towards the cabinet within two years costs 3 points of credibility, each further one 6, on the card of our stance and at the demand of a faction. A cabinet that fell or dismissed us does not count; leaving in protest on another card counts as a change but costs nothing by itself.
  - **Passivity.** Each of the twelve bills that PPS does not take up costs the trust of the people it concerns (−2), the oversight of the army our credibility (−2).
- **Measurement (scripted games, not history).** 160 whole games, 20 of each of 8 lines: PPS has 12.9% in the poll at the end in the middle game (25.4% in 2.42), 13.9% on the lines with a plan, 9.4% with random choices and 6.0% when it does nothing; 27% of the games end below the start of 10.1% (none before). The historical line has 12.6% in March 1928, 9.8% in the autumn of 1930 and 13.2% in August 1939, and 16 of its 20 games end as in history. Endings: the sanacja with PPS in opposition 48%, PPS in or behind the sanacja 29%, a cabinet of PPS 18%, the nationalists and the right 2%, the military 1%, rare endings 2%.
- **Unresolved research questions:** how many voters PPS lost between elections through the pressure on the employees of the state and the confiscations is not known from a source, so the monthly loss is a game value — TBD — historical research required.

## PL-CARDS-2.42 — the spring of 1926, the election of 1930, the second vote on the constitution and the bills of the opposition under the sanacja

- **Authority:** the plan of repairs approved on 31 December 2026 (release 2.42, „Historia”) and the user's approval of its texts and numbers on 1 January 2027, with corrections: a fifth of the voters of PPS instead of a quarter, „Represje mogą ustać”, two options on the card „Sanacja szuka głosów”, and the second vote on the constitution as a page without a choice. The plot of the national democrats under a strong sanacja was dropped. The code was written by Claude Opus.
- **Source:** the dates below are in the entries named; no new source was read for this release.
- **Documented historical fact (pointers):**
  - PPS sat in the cabinet of Skrzyński from 20 November 1925 to 20 April 1926; the cabinet resigned on 5 May, Witos governed from 10 May, and the coup was fought on 12–15 May 1926.
  - In November 1930 the BBWR won 249 of 444 seats in the Sejm (PL-ELECTION-1930); leaders of the opposition had been arrested on the night of 9/10 September (PL-BREST-1930).
  - On 26 January 1934 the camp adopted its theses of the constitution at once, after the opposition had left the hall; neither the votes nor the quorum were counted (PL-FACTS-2.41). On 23 March 1935 the Sejm passed the constitution by 260 to 139. Art. 125 of the Constitution of 1921 required at least half of the deputies and two thirds of the votes.
- **Gameplay simplification (P):**
  - **The spring of 1926 (1A).** No coup of chapter I comes before May 1926. Against a cabinet of Chjeno-Piast it comes in May, or in the first month of that cabinet when it is formed later; the other warnings keep their three months. From March 1926, when the National Democrats, the Christian Democrats and PSL „Piast” have a majority of their own, the cabinet of Skrzyński falls for certain when PPS leaves it, and otherwise with a chance of 35% a month, or 10% after PPS has voted for the cuts of the budget. The broad coalition does not come back. Against a cabinet of Chjeno-Piast 5% more officers follow Piłsudski, so that he still wins about 55 coups in 100.
  - **The election of 1930.** After the dissolution and the arrests the abuses move up to 16 points to the BBWR (8 before). A strong sanacja takes 20% of the voters of a PPS in opposition (3% before), a weaker one less. A won strike or armed resistance after the arrests halves the abuses and brings back half of these voters.
  - **The bills of a PPS in opposition.** The club of the sanacja votes against them, as the parties of every other cabinet do, unless the relations are 65 or more; then it judges a bill by its own view. A compromise with the government in the debate wins its votes too.
  - **The Government of National Defence.** The sanacja takes PPS in with relations of 60; or of 40, when PPS has 20% in the polls or its unions a mean reach of 40; or of 20, when the sanacja has fewer than 80 deputies. The older roads (a low turnout in 1938, the democratic bloc) stay.
  - **The cabinet of Bartel in 1926.** A club of 45 deputies (50 before) with relations of 80 to Piłsudski is enough for an offer of a place in it.
- **Alternate-history outcome:** the whole second vote on the constitution. When the first vote of January 1934 failed, the sanacja seeks the votes of PPS in December 1934: with relations of 40 it offers the release of the political prisoners and an end of the confiscations of „Robotnik”, with worse ones the police search the premises of PPS and the authorities threaten its people with Bereza. The card comes only when the sanacja and PPS together have half of the Sejm. In March 1935 the constitution passes when PPS agreed, when the sanacja has half of the Sejm, or when the Marshal is its man and does not count those present (democracy −8 instead of −4); under another Marshal the vote is void and the Constitution of 1921 stays. PPS that abstains sits alone in the hall with the sanacja: the rest of the opposition leaves it and does not vote.
- **Measurement (scripted games, not history).** 160 whole games, 20 of each of 8 lines: the sanacja with PPS in opposition 46%, PPS in or behind the sanacja 26%, a cabinet of PPS 17%, the military 4%, the nationalists and the right 1%, rare endings 6%; 17 of 20 games of the historical line end as in history. In 1930 the BBWR has 249 seats in the middle game and PPS 47 (195 and 55 after a won strike or resistance). The constitution passes in 105 of the 120 games with a vote, 30 of them at the second vote (15 by the Marshal who does not count). Of the bills of a PPS in opposition under the sanacja in 1931–1934, 48 of 171 pass (68 of 173 before). In 400 games of chapter I the coup comes in May 1926 in 361 (in none before), and Piłsudski wins 55%; of the 61 games with PPS in the cabinet of Skrzyński it lasts to the end of the chapter in 9 (58 before). The release set of 88 games (`ppstools/whole/base242.json`) has no script error and no stuck game.
- **Unresolved research questions:** the share of the voters whom the administration won for the BBWR in 1930 by pressure and not by the count is not known from a source, so the 20% and the 16 points are game values — TBD — historical research required.

## PL-CARDS-2.41 — repairs after the critical review of the whole game: bugs, language, hidden effects, the dead cards and the players of the measurements

- **Authority:** the critical review of 31 December 2026 (`ppstools/audit/RAPORT_calosci_240.md`), the user's answers D1–D16 to it (the list of bugs, „wszystko ok”; the 18 dead cards may go; PPS does not back a government and condemn it at the same time, D8 A), and the approval of the plan of repairs on the same day („1 A”, „2 A”, „3 A”, „wdrazaj”). This release is the first of six (2.41–2.46). The code was written by Claude Opus from specifications and reviewed.
- **Source:** the historical sentences checked for this release are in PL-FACTS-2.41. The rules and numbers of this entry are game content.
- **Gameplay simplification (P):**
  - **Abuses at the elections after 1930.** While the sanacja governs in chapters III and IV, an election moves (65 − democracy) / 3.5 points, at most 16, from the other lists to the party of the sanacja; before, the abuses worked only in chapter II. They do not work under the electoral law of the sanacja, where seats do not follow votes, nor for a cabinet of the President's people after the split of the sanacja. From one point on the page of the result says so. The size is a game value, not a measurement of the abuses of 1930 or later.
  - **Votes on our bills.** When a draw turns the forecast of a vote over, the margin is 3–20 votes: first the MPs who were to abstain join the winners, and only if they do not suffice do MPs of the losing side stay away. Before, a count could fall below zero.
  - **Support and condemnation (D8 A).** A PPS that backs a cabinet of the sanacja from outside and sharply condemns it (the amendment of 1926, the reappointed cabinet, the press decree, the Tribunal of State, the officers in the Sejm, the cabinet of the colonels, the pacification, the summary courts, the constitution) ends its support; of the effects of the card and of going into opposition only the stronger counts for each relation and each faction. A mild protest keeps the support and costs 2 points of credibility. The amendment of 1926 has a third option for a supporter, abstention. PPS cannot call fascist a government that it backs or sits in.
  - **After the death of Piłsudski** he gives no speeches, and every change of the relation with him moves the relation with the sanacja.
  - **The balance of a chapter** describes the government of the moment in chapters III and IV, counts the months of PPS in power from the start of the chapter, names the present Marshal, and after a coup says which offices fell. A Marshal elected President leaves his office, and the Sejm elects another.
  - **Roads and costs.** After the vote on a bill the road „Poza Sejmem” no longer needs the action of the month. The protection against the pogroms under our government is paid by the state (1 unit of the budget), not by the party. „Najpierw ziemia dla osadników” shows the cost it takes and all its effects. The wave of strikes of spring 1936 waits while industry is already on strike. Outside the government PPS supports or demands a decision on the unemployment fund and the cartels, and does not make it. A revolution ends the support of PPS for the government.
  - **Cards tied to their years.** The dispute over the command of the army does not come under a government of the sanacja, from chapter III on, or after the death of Piłsudski. The bills on the oversight of the army and on the termination of pregnancy have texts for the state of the law at the time (PL-FACTS-2.41).
  - **Dead cards.** Sixteen scenes that nothing could show any more left the game, with their rules and tests, and so did what was left of the level of the party apparatus. Two of the eighteen stay, because a save of an older version can still show them: `polish_event_cabinet_1922` and `polish_constitution_vote`. A save that names a removed card loads, drops the card and returns to the month.
  - **Errors found by the players of the measurements.** The counts of the Senate, when several clubs share one list, no longer exceed the senators who vote (before, the card of the amendment of the right could stop working); a step of the plan on the crisis no longer stops when the game does not know the BBWR.
- **Measurement (scripted games, not history).** The players of the whole game answer every urgent card, play a varied month from the hand and ask for several ministries; there is a random player, a good player that looks ahead in copies of the game with another seed, and every line has seeds of its own (`tools/play/whole.cjs --set=release`, `tools/play/summary.cjs`). 88 whole games of the release set (`ppstools/whole/base241.json`), no script error and no stuck game: the sanacja with PPS in opposition 43%, PPS in or behind the sanacja 19%, a cabinet of PPS 19%, the military 6%, nationalists and the right 10%, rare endings 2%. A premier of PPS after May 1926: in 0 of 43 games after a victory of Piłsudski, 5 of 28 after a compromise and 14 of 16 after a victory of the government. The targets of the plan (50–55, about 12, 9, 10, 10 and 5%) are left to the releases 2.42–2.46. The corrected sentences and the language of the cards change nothing in the games: of the 88 games 75 are identical to the state before them, and 13 differ, all of them from chapter IV on: in nine the player had taken there the option of the bill on old age that is gone after the act of 1933 (the boards of the sickness funds), and four are games of the good player, which looks ahead over the options a card offers. One ending changed. The players play better than those of 2.40, so the figures are not comparable with the 350 games of 2.40.
- **Unresolved research questions:** those of PL-FACTS-2.41.

## PL-FACTS-2.41 — the historical sentences of the cards checked in the sources

- **Authority:** the review of 31 December 2026 marked about 50 sentences „do sprawdzenia w źródłach”. They were checked on the same day: 24 were wrong or too strong (23 are corrected, and the sentence on the unemployed stays, since the act of July 1924 exists in the game only as a bill of PPS), 13 are confirmed, 10 were already settled in this register, 3 are not confirmed. The full table, with the sentence of the game and the correction, is `ppstools/r241/facts241.md`.
- **Reliability:** the acts of 1920, 1921, 1924 and 1933 and the web pages were read through a tool that summarises a page; the acts of 1926–1936 and the articles in PDF in the text layer of the scan, distorted in places. Before a legal detail is used in a new text the cited article must be opened again. Wikipedia stands where no better source was found.
- **Documented historical fact:**
  - **The command of the army.** The decree of 6 August 1926 (Dz.U. 1926 poz. 445, https://api.sejm.gov.pl/eli/acts/DU/1926/445/text.pdf) created the General Inspector of the Armed Forces, who prepared the army for war and was meant to be the commander-in-chief; before the Sejm only the minister answered. The decree of 9 May 1936 (Dz.U. 1936 poz. 286, https://api.sejm.gov.pl/eli/acts/DU/1936/286/text.pdf) let him give the minister directives.
  - **The penal code of 11 July 1932** (Dz.U. 1932 poz. 571, https://eli.gov.pl/eli/DU/1932/571/ogl/pol/pdf), in force from 1 September 1932: under art. 233 a doctor was not punished when the health of the woman required the operation or the pregnancy was the result of a crime. The draft of the Codification Commission had also allowed a hard material situation (PL-CARDS-1.78).
  - **Property.** Art. 99 of the constitution of 1921 (Dz.U. 1921 poz. 267) allowed expropriation only by an act and with compensation; art. 81 of the constitution of 1935 (Dz.U. 1935 poz. 227) kept it in force.
  - **Insurance.** The act of 28 March 1933 (Dz.U. 1933 poz. 396), in force from 1 January 1934, gave workers old-age pensions but left farm workers out of them, and cut the sickness benefit from 60 to 50 per cent of the wage. The boards of the kasy chorych were chosen by the insured in two thirds (Dz.U. 1920 poz. 272, art. 68); from December 1930 commissioners ran those without elected boards (Dz.U. 1930 poz. 678).
  - **The benefit for the unemployed.** The act of 18 July 1924 (Dz.U. 1924 poz. 650) covered workers of industry, trade and transport in firms with more than five workers, for at most 13 weeks a year. In the game the act is a bill of PPS, so the card keeps its older sentence.
  - **Rents.** The act of 11 April 1924 (Dz.U. 1924 poz. 406) raised rents every quarter up to the level of June 1914 and allowed eviction after two unpaid instalments, but not for lack of work or extreme poverty; the decree of 1935 (Dz.U. 1935 poz. 504) lowered rents by 10–15 per cent and stopped evictions from the smallest flats. That the full level was reached about 1929–1930 is a calculation from the acts, not a sentence of a source.
  - **The cabinet of Świtalski** governed from 14 April to 7 December 1929; Świtalski was a major of the reserve. Officers held 6 of its 14 portfolios (one source only: https://pl.wikipedia.org/wiki/Kazimierz_%C5%9Awitalski). Bartel governed from 29 December 1929 to mid-March 1930 and Sławek from 29 March to 23 August 1930 (Samuś, https://czasopisma.uni.lodz.pl/historica/article/download/22689/22880/53095).
  - **The eight million of the campaign of 1928** went from the budget of the state to the fund at the disposal of the prime minister and on to the campaign of the BBWR, not out of that fund (https://dzieje.pl/node/105780; PL-CZECHOWICZ-1929).
  - **The deputies of the Hromada** were arrested in mid-January 1927 without the consent of the Sejm (PL-HROMADA-1927; press of 17 January 1927, https://jbc.bj.uj.edu.pl/Content/817693). No resolution of the Sejm to waive their immunity was found.
  - **1 May 1928 in Warsaw:** two dead and about 200 wounded (Sacewicz, https://apcz.umk.pl/DN/article/viewFile/17882/15572; https://jta.org/archive/350-jewish-workers-injured-several-killed-in-warsaw-street-demonstrations).
  - **The conference of the staffs of Poland and Czechoslovakia** in Warsaw, 26–29 April 1927, took place at the suggestion of the Polish side (Balcerak, https://www.rcin.org.pl//Content/44371/PDF/WA303_57542_A453-SzDZ-R-3_Balcerak.pdf).
  - **The constitution on 26 January 1934:** the votes and the quorum were not counted, and the number of deputies in the hall was never established (Szmyt, https://apcz.umk.pl/TSP-W/article/download/38219/32150/91900; Marcinkiewicz, https://bibliotekanauki.pl/articles/478007.pdf).
  - **The elections of 1935:** the parties of the left of the minorities joined the boycott; mandates went to Ukrainians (19), Jews (3), a Belarusian and a Russian (https://pl.wikipedia.org/wiki/Wybory_parlamentarne_w_Polsce_w_1935_roku).
  - **The Moscow trial of 19–24 August 1936:** sixteen accused, all sentenced to death. The leadership and the press of PPS sharply criticised the verdict (Żarnowski, Najnowsze Dzieje Polski 3, 1960, pp. 143–144, https://rcin.org.pl/ihpan//Content/44645/PDF/WA303_59789_A288-3-1960-NDP14-39_Zarnowski.pdf). This closes the TBD of PL-CARDS-2.11.
  - **The front with the communists:** the talks of 1935 spoke of a united front („jednolity front”), and PPS concluded a pact of non-aggression with the KPP (Żarnowski 1960). The People's Front is a separate, wider notion.
  - **The Front Morges** of February 1936 was an agreement of politicians, not a party (https://dzieje.pl/aktualnosci/front-morges).
  - **The benches for Jewish students:** Jewish students and Polish students of the left stood in protest, and more than 50 professors protested in writing (https://dzieje.pl/node/80420).
  - **The settlers:** the act of 17 December 1920 (Dz.U. 1921 poz. 17) named 22 eastern counties. This closes one TBD of the entry on the settlers of 1920.
  - **Numerus clausus 1923:** the bill was filed by the club of the Związek Ludowo-Narodowy and was not passed (Graboń, https://bazhum.muzhp.pl/media/texts/rozprawy-z-dziejow-oswiaty/2000-tom-39/rozprawy_z_dziejow_oswiaty-r2000-t39-s79-93.pdf). This closes the TBD on its author in PL-NUMERUS-CLAUSUS-1923.
  - **The OWP:** the figure of about 120 thousand members in 1932 comes from its leadership; Rudnicki holds it for the closest to the truth (https://bazhum.muzhp.pl/media/texts/przeglad-historyczny/1971-tom-62-numer-2/przeglad_historyczny-r1971-t62-n2-s251-272.pdf).
- **Gameplay simplification (P):** a sentence on a later act, decree or company stands only when the game has it: the rents lowered in December 1935 only if the sanacja governed then; the insurance of 1933 only after the card on it (from then on the bill on old age speaks of the farm workers, and the boards of the sickness funds are no road any more); the company Polskie Radio from August 1925, bought by the state from 1936 only if the sanacja governed in December 1935; Moraczewski leaves the candidates of the Piłsudczycy for the Committee in 1927 only under the rule of the sanacja. The Left of PPS wants to open the party to the former communists in 1938: game content, not a fact.
- **Unresolved research questions (TBD — historical research required):** how PPS voted on Locarno in March 1926; the attitude of the Piłsudczycy of PPS to a federation after 1922; whether former communists joined PPS after August 1938; a second source for the number of officers in the cabinet of Świtalski; the number of the dead in Kraków on 23 March 1936 (8 or 10); whether the Sejm ever voted on the immunity of the deputies of the Hromada; the date of the decree on the army of 1921 (7 January in our older notes, 6 February in the decree of 1926); the relief for the unemployed before August 1924; the state of the treasury in 1929; the consent of a husband to the work of his wife outside the former Kingdom.

## PL-CARDS-2.40 — one game, one script: the whole game from 1922 to 1939 played by one script, and the corrections after its first 350 games

- **Authority:** the user's choice of the phase on 30 December 2026 („gra powinna miec jeden gamplay i skrypt , nie 4 oddzielne”), the answers to its plan („j1A”, „j2 A”, „j3 A”, and on the profiles „polityka wewnwtrzne jedno a zagraniczna drugie (chociaz obie sa tez powiazane)”), and the answers of 31 December 2026 to the two reports of the whole games: „powinnismy unkac sformuowania "rzad narodowy"”, „w1 A”, „w2 A”, „w3 A”, „w5 A”, and „w4 B troche rzadziej, w6 A, zamykaj wydanie 2.40”. The tests of the release and the comparison tool were written by Claude Opus from a brief and reviewed.
- **Source:** none. Every rule, name and number of this entry is game content, and every result is a run of scripts, not history.
- **Gameplay simplification (P):**
  - **One script for the whole game (J1 A, J2 A, J3 A).** `tests/helpers/player.js` plays one game from July 1922 to the epilogue: the thirteen strategies of chapter I, then a home line (historical, passive, parliamentary, settlement, strike, front, peasant) with a foreign line (none, France, Prague, Moscow, peace). `tools/play/whole.cjs` writes the games to a file and `tools/play/compare.cjs` compares two such files at a release. The start from chapter II in the menu is built by the same player; the built file is byte for byte the one of 2.39.
  - **The name of the cabinet of the nationalist coup.** „Rząd narodowców” instead of „Rząd Narodowy”, which the user asked to avoid; the name stays a placeholder of the game (PL-CARDS-2.04). The cabinet of the military is „rząd wojskowy” inside a sentence. Polish sentences no longer carry the English names of these cabinets.
  - **The government of the military and PPS (W1 A, W2 A).** Under the government of the military the card „Rząd Obrony Narodowej” of March and April 1939 does not come, neither does the card of our stance towards the rule of the sanacja, and the Piłsudczycy of PPS do not demand that we back that government. Before, PPS could enter or back the government that had just overthrown its own premier.
  - **The stance after the death of Piłsudski (W3 A).** From chapter IV on the card is „Stosunek do rządów sanacji”; its options speak of the relation with the sanacja and change that relation, not the relation with the dead Marshal.
  - **The plot of the national democrats (W4 B, „troche rzadziej”).** The monthly chance is 0.0015 for each point of the agitation of the right above 10, at most 0.06 (before: 0.002 and 0.08; PL-CARDS-2.25).
  - **Left as they are:** the frequency of the coup of the military against a premier of PPS (W5 A) and the threshold of the readiness of the army for the ending „Październik 1939” (W6 A).
  - **Texts.** In the month in which the cabinet changed, the sentence of the month page on the economy speaks of the previous cabinet in the past tense; the premiers Bartel, Świtalski, Kościałkowski and Składkowski have their Polish genitive; the results of an election name a joint list in Polish and do not list the Stronnictwo Ludowe, one party, as a joint list; the opening of chapter II says in a whole sentence what Piłsudski holds under an agreement; the balance of a chapter under a cabinet imposed by a coup says that the nationalists or the military took power in a coup and rule without the control of the Sejm.
- **Measurement (scripted games, not history).** Seven home lines with five foreign lines and seeds 1–10, 350 whole games from 1922, before the corrections (`ppstools/whole/m1/`) and after (`ppstools/whole/m2/`): every game reaches September 1939 or an earlier ending without a script error. A cabinet of the nationalist coup appears in 91 of 350 games before and in 77 after (26% and 22%), and the game ends under it in 50 and in 36. The text scanner found English words in Polish pages in the first run and none in the second. In the second run no game ends with PPS inside or behind the government of the military (9 before). Never reached from 1922 by these lines: Soviet Poland, the coup of the supporters of the Soviet Union, „Październik 1939”, the war after the pact with Hitler, and a chapter ended by a revolution or by the purge; their rules stay covered by the tests of 2.06–2.39 only.
- **Release comparison.** The comparisons of the earlier releases (26 campaigns of chapter I, ten walks of chapters III–IV, eight reference walks of the endings of foreign policy) are replaced by one set of whole games: thirteen profiles with seeds 1922 and 7, 26 games (`ppstools/whole/base240.json`), whose chapter I equals the 26 campaigns of 2.39 in the cabinets, the outcome, democracy, the polls of PPS and the laws passed.
- **Unresolved research questions:** none new.

## PL-CARDS-2.39 — stage 10 of foreign policy: the measurements of the whole and the corrections after them

- **Authority:** the user's answers of 30 December 2026 to the plan of the stage („p1 A”, „ok p2 A”, „p3 A”, „p4 A”, „p5 A”, „p6A”) and to the report of the measurements: „imo mozemy poszerzyc ten range troche do 40-70%, niektore scenarusze powinny byc bardziej prawdopodobne od innych”, „d1 A”, „d2 A”, „d3 A”, „d4 B”, „d6 A”, and after an explanation „d5 A”. The code was written by Claude Opus from a specification and reviewed; the outline of foreign policy records the stage in chapter 26.
- **Source:** none. Every rule and number of this entry is game content, and every result is a run of scripts, not history.
- **Gameplay simplification (P):**
  - **The target.** A player who plays for one chosen ending without mistakes should reach it in 40–70% of games (first 50–70%, widened by the user after the report).
  - **The staff talks in Paris (D1 A).** France accepts the condition of the card „Rozmowy sztabów w Paryżu” with the chance (trust of the West − 40) / 80 instead of (trust − 40) / 40, between 10% and 90%.
  - **The Soviet garrisons and the army (D2 A).** When a cabinet with ministers of PPS outside the sanacja accepts the garrisons of the Red Army and the game has had no coup of the military yet, the military may answer with a coup in the same month, with the chance of the coup after the consent to the passage of the Red Army (2.36): 65 minus the hidden relation of the army (75 after the passage), between 5% and 50%; the card counts for two events of its month while that coup may come, so it waits a month when two other event cards are due. The option says so beforehand („…a wojsko ufa rządowi znacznie mniej i może odpowiedzieć przewrotem.”). If the cabinet defends itself the Soviet divisions enter; if the military win, the Military Government withdraws the consent („Rząd wojskowy cofa zgodę na sowieckie garnizony i sowieckie dywizje nie wchodzą do Polski.”) and a month later denounces the pact of mutual assistance.
  - **The strike against the pact with Hitler (D4 B).** Its chance is the chance of a political strike − 0.15 (before: + 0.05), + 0.10 after the declaration of the whole opposition, at most 55% (before: 75%).
  - **The pact with Hitler during a civil war (D6 A).** A game in which the pact is in force and the civil war still lasts at the end of August 1939 has an epilogue of its own, in which the cabinet calls in its German ally; before, it showed the epilogue of the civil war with a German attack on Poland. It earns no achievement of September 1939, like the ending of the pact.
  - **Three event cards a month (P3 A).** In chapter IV a card whose date is no historical fact and that can still come next month waits a month when, with it, the month would have more than three event cards: the criticism of the Sejm, the four cards of the army and the Soviet garrisons.
  - **Left as they are:** the concessions to Hitler by our own premier, which almost always cost the cabinet its power (D3 A); the alliance with Czechoslovakia, certain for a player who prepared it since 1925 (D5 A); the rule of 2.37 after a defeated coup of the supporters of the Soviet Union (P5 A).
- **Alternate-history outcome:** the new epilogue (German divisions called in by the allied cabinet against the workers' units in September 1939) and the coup of the military against the consent to the Soviet garrisons; both stand on paths that are alternate history as a whole (PL-CARDS-2.32, PL-CARDS-2.35).
- **Measurement (scripted campaigns, not history).** 40 games for each case, played month by month through the engine (`ppstools/c34/runi.cjs`, cases in `ppstools/c34/s10/` for 2.38 and `ppstools/c34/s10b/` for 2.39), about 1,500 games before the corrections and 760 after, without a script error. A cabinet of PPS and the Stronnictwo Ludowe from November 1935 that answers „Prawica na ulicach” with force and buys arms: our premier governs in September 1939 in 40 of 40 games; „Październik 1939” in 23 of 40 with the consent to the passage and 25 of 40 with the refusal (2.38: 31 and 35); „Październik 1938” in 27 of 40 without the steps of chapters I–III and 40 of 40 with them (unchanged); „Lato 1941” in 26 of 40 for PPS and the Stronnictwo Ludowe and for PPS with PSL „Wyzwolenie” in the Comintern (2.38: 34 and 34) and in 15 of 40 for the workers’ front (2.38: 17); the concessions by our own premier in 0 of 40 with the Stronnictwo Ludowe and 5 of 40 with a majority of his own (unchanged). The authoritarian right concludes the pact with Hitler in 25 of 40 games; against a PPS that strikes and promises its support to the officers the strike wins in 14 of 25 (2.38: 19 of 25) and the pact lasts to the end in 4 of 40 (2.38: 0); with a strong Milicja and strong unions 6 of 40 games end with the new epilogue of the civil war. Months with more than three event cards: none in the player's series after the correction; 5 of 1,840 months in one scripted line (a cabinet backed by the KPP that takes the first option of every card). The 26 scripted campaigns of chapter I and the 10 walks of chapters III and IV are identical to 2.37; the eight reference walks of the foreign endings (`ppstools/c34/ref6.sh`) are new.
- **Unresolved research questions:** none new. Not measured through the engine: PPS as the junior partner of another premier and the cabinets of the ludowcy or of a right that does not govern as an authoritarian one; for them the formula measurements of PL-CARDS-2.31 and PL-CARDS-2.33 stand.

## PL-CARDS-2.38 — the promotions of officers after the death of Piłsudski on the card „Sprawy wojskowe”

- **Authority:** the user's answer of 30 December 2026 to the two leftovers of stage 5 (PL-CARDS-2.34) and to the corrections proposed for them: on the two sentences that named the readiness on the options with the Milicja of the card „Uzbrojenie ludu” „cofnij pba, to jest obvious”; on the new text of the promotions „usun : ": w razie zamachu więcej wojska stanie po stronie rządu"”; on the sentence about the Piłsudczycy, shown only while they are in the party, and on the unchanged text while Piłsudski lives „ok”.
- **Source:** none new. The death of Piłsudski in May 1935 opens chapter IV (PL-CARDS-2.10); every rule and text of this entry is game content.
- **Gameplay simplification (P):**
  - **„Awansuj oficerów wiernych rządowi” from chapter IV on.** The option of 1.02 reads „Koszt: 1 jednostka budżetu. Wyższe stanowiska w wojsku obejmują oficerowie wierni legalnym władzom, a oficerowie związani z sanacją tracą wpływy.”, its result page „Awansują oficerowie wierni rządowi; kosztuje to 1 jednostkę budżetu. Oficerowie związani z sanacją tracą wpływy.”, and the reason of the greyed option „Wojsko nie sprzyja już sanacji.”. The relation with Piłsudski, which nothing reads after his death, is no longer lowered by 10. The effect in the army is unchanged: 3 points of its loyalty move to the legal authorities, which raises the share of the army on the government's side in a coup of the national democrats and in a military coup; by the user's decision the text does not say so.
  - **The Piłsudczycy of PPS.** In every chapter the sentence on their protest (+8) appears only while the faction is still in the party; the effect itself was already void for a faction that had left.
  - **The options with the Milicja of „Uzbrojenie ludu”.** „Powierz szkolenie robotników Milicji” (readiness +1) and „Uzbrój Milicję i powierz jej szkolenie” (readiness +3) keep the texts of 2.34 without a word on the readiness: the user finds the effect obvious. This closes the leftover recorded as departure 14 of chapter 23.9 of the outline.
- **Measurement (scripted campaigns, not history).** The 26 scripted campaigns of chapter I and the ten walks of chapters III–IV are identical to 2.37: no scripted campaign uses the option.
- **Unresolved research questions:** none new.

## PL-CARDS-2.37 — after the report of 2.35: PSL „Wyzwolenie” stays with a party of the Comintern, the army and a cabinet with the communists, and the achievement „Lato 1941”

- **Authority:** the user's notes of 30 December 2026 on the final report of 2.35: „Komintern w koalicji z ludowcami - z wyzwoleniem tak, ale ze zjednoczonym SL lub piastem karta moze przyjsc ale prwie n pewno rzad updniev jK SIE ZGODZINY”; on the cabinets with the communists that rarely live to the end of 1938: „no to musimy skalibrowac zeby zamiast 5 z 6 bylo to np 3 z 6 albo 4 z 6 czy cos, mozemy to jakos skalibrowc”; on the achievements after „Lato 1941”: „nie rozumiem”, and after the explanation his decisions „k1 A” (PSL „Piast” and the Stronnictwo Ludowe leave for certain, not by chance) and „o1 C” (no achievements of September after the garrisons, an achievement of its own instead). The code was written by Claude Opus from two specifications and reviewed; the outline of foreign policy records the release in chapter 24.12.
- **Source:** none. Every rule and number of this entry is game content. A PSL „Wyzwolenie” that is a separate party in 1938 is itself a state of the game: in history PSL „Piast”, PSL „Wyzwolenie” and the Peasant Party united into the Stronnictwo Ludowe on 15 March 1931 (PL-CARDS-2.09), and in the game they stay separate only when, from March 1931 to the end of chapter III, one of them always governed or backed the cabinet, or when „Wyzwolenie” joined PPS and part of its peasants left it again.
- **Gameplay simplification (P):**
  - **The ludowcy and the Comintern.** On the card of the Comintern (both variants) PSL „Wyzwolenie” as a separate party stays in the cabinet or goes on backing it, without any effect, and a party of the Comintern may form a cabinet with it. PSL „Piast” as a separate party leaves the cabinet or withdraws its support, and the united Stronnictwo Ludowe leaves as a whole, both for certain (K1 A); a cabinet left without a majority falls at once, as the option says beforehand. When only „Piast” leaves, the card names it („PSL „Piast” wychodzi z rządu”, „PSL „Piast” przestaje popierać rząd”, „Bez PSL „Piast” rząd nie ma większości w Sejmie i upadnie.”, „PSL „Piast” opuszcza rząd na znak protestu.”, „PSL „Piast” cofa rządowi poparcie na znak protestu.”), and the bar on a new cabinet says „PSL „Piast” nie wejdzie do rządu z partią, która należy do Kominternu.”; the sentences on the „ludowcy” of 2.35 stay for the united Stronnictwo Ludowe.
  - **The army and the communists.** On the hidden scale of the relation of the army with PPS (2.14) the KPP in the cabinet costs 10 points instead of 20, and the KPP backing the cabinet from outside 5 instead of 10, so that outside backing stays the milder choice (K8A of 2.22). The monthly chance of a military coup against the workers’ front falls from about 5.6% to about 3.6%. The same scale counts in the coup of the supporters of the Soviet Union, whose chance with the communists in the cabinet is therefore 10 points lower.
  - **After a defeated coup.** Once a coup of the supporters of the Soviet Union has been defeated, PPS forms no cabinet with the communists („Po nieudanym przewrocie PPS nie utworzy rządu z komunistami.”) and takes no support of theirs from outside; without this rule the popular-front line of the KPP, which accepts every offer of PPS from August 1935, let the player rebuild the same cabinet a month later. This rule was added without a separate decision of the user, as the closing of a loophole, and the report of the release asks him to confirm it.
  - **The achievements.** A game that ends with the epilogue „Lato 1941” no longer earns „Do września”, „Rząd z wyborów” and „Premier z PPS we wrześniu”, nor „Front na Wiśle” of 2.36, like the games that end with the concessions to Hitler or the alliance with him; it earns the new achievement „Lato 1941” („W Polsce stoją garnizony Armii Czerwonej, a wojna z Niemcami przychodzi dopiero w 1941 roku.”) in the group „Wrzesień 1939”, also when another cabinet governs at the end of August 1939. Soviet Poland and the coup of the supporters of the Soviet Union are unchanged, and a game that ends in a Soviet Poland does not earn it. The game has 27 achievements.
- **Alternate-history outcome:** as in PL-CARDS-2.35; the whole path is alternate history.
- **Measurement (scripted campaigns, not history).** The 26 scripted campaigns of chapter I are identical to 2.36. Of the 10 walks of chapters III and IV seven are identical to 2.36; in `c4_front` the military coup comes two months later (April instead of February 1938) because the monthly chance falls from 5.8% to 3.8%, in `c4_kpp_support` only the recorded chance falls (3.8% to 2.8%), and in `c3_soviet_refuse` the hidden relation of the army reads 5 instead of 0. The player's scenarios (`ppstools/c34/runh.cjs`, no script error): 24 walks of each cabinet that signs the pact and accepts every Soviet proposal — the workers' front loses power before November 1938 in 14 of 24 (9 military coups, 5 coups of the nationalists) instead of 17 of 24 (12 and 5) and reaches „Lato 1941” in 10 of 24 instead of 7, and the cabinet of PPS and the Stronnictwo Ludowe backed by the KPP loses power in 12 of 24 (7 and 5) instead of 14 of 24 (9 and 5); the „5 of 6” of the report of 2.35 came from six walks. A cabinet of PPS, PSL „Wyzwolenie” and NPR with a majority of its own (236 seats, the peasant parties not united, 8 walks for each line): joining the Comintern and accepting the regiments and the garrisons ends with „Lato 1941” in 7 of 8, with „Wyzwolenie” still in the cabinet (the eighth cabinet is overthrown by the military in July 1938); joining and then refusing the airfields brings the coup of the Comintern, reached by a walk for the first time, with a chance of 33% for the plotters, won in 2 of 7 (the game ends in April 1939) and defeated in 5, after which the party leaves the Comintern. With a communist at the Interior and the garrisons refused the plotters have 43% instead of 53% (won in 1 of 5, with the military coup switched off in the tool). Before the last rule of this entry the bot formed the workers' front with the communists again a month after a defeated coup; with it the bot forms a cabinet with the peasant parties instead.
- **Unresolved research questions:** none new; those of PL-CARDS-2.35 and PL-MOSCOW-1935-41 stand. The numbers remain a starting point for the measurements of stage 10.

## PL-CARDS-2.36 — the strong West: the staff talks in Paris, the passage of the Red Army and the epilogue „Październik 1939”

- **Authority:** the user's order of 30 December 2026 „przygotuj koncepty kart następnego etapu 9” (stage 9 of `docs/POLISH_FOREIGN_POLICY_OUTLINE.md`, its chapters 7.5 and 25) and his answers in two rounds. To the first version: on the description of the card of the staff talks „nie podoba mi sie ten opis, porpaw go, te zdania ponizej tez”, on its options „wybory tez mi sie nie podobaja”, on a sentence of the epilogue „"armie odchodzą w porządku za Narew, Wisłę i San," - popraw”, and „z1 A / z2 A / z3 A / z4 A / z5 nie rozumiem / z6 nie rozumiem”. To the second version, on the two conditions of the same card: „moze jedne warnek zmiast dwoch / z5 A / z6 B”. Then „Wdrażaj”. The decisions: Z1 A (the card of the staff talks only for a premier of PPS, the card of the passage also for ministers of PPS under another premier, in two options), Z2 A (France agrees with a chance that follows the trust of the West), Z3 A (the consent to the passage brings the agreement of the three powers with a chance, not for certain), Z4 A (the army may answer with a coup, once), Z5 A (at a trust of the West of 95 the Soviet Union does not attack even without the agreement), Z6 B (no sentences about the alliance and the readiness on the cards „Sprawy zagraniczne” and „Sprawy wojskowe”).
- **Source:** the facts behind the descriptions rest on the entry PL-WEST-1939 below. Every option, every effect and every number is game content.
- **Gameplay simplification (P):**
  - **Who decides.** „Rozmowy sztabów w Paryżu” comes in May 1939, after the page „Hitler zrywa umowę”, only to a premier of PPS (a cabinet still being formed gets it in June); everybody else reads one sentence on the line „Zagranica:”. „Przemarsz Armii Czerwonej” comes in August 1939, before „Ostatnie dni pokoju”, to a premier of PPS and, in two options, to ministers of PPS under another premier; a PPS outside the cabinet gets no card. Each card comes once and without the action of the month, and neither comes during a civil war, in Soviet Poland, or to a cabinet that gave way to Hitler or signed the pact with him. A cabinet without PPS follows the historical course: it accepts the promise as it stands and refuses the passage, and it ends at a trust of the West of 35 and a readiness of 36.
  - **„Rozmowy sztabów w Paryżu”.** Two options: accepting the promise without conditions (no effect), or the condition of a written agreement that names the number of divisions (one condition instead of two, by the user's remark). France agrees with a chance of (trust of the West − 40) / 40, kept between 10% and 90%: the trust rises by 10 and the epilogue gets its clause „w dniu zapisanym w umowie”; when France refuses, the trust falls by 5. The option says in words whether France is likely to agree.
  - **„Przemarsz Armii Czerwonej”.** A refusal lowers the agitation of the right by 2. A consent under conditions raises the agitation of the right by 8 and the discontent of the Centre of PPS by 6, lowers the discontent of the Left of PPS by 3 and the relation of the army with PPS by 20, and the Soviet government signs the agreement with France and Britain with a chance of 15% at a trust of the West below 45, 35% from 45, 60% from 65 and 85% from 85, 10 points more when Poland joined the eastern pact in 1934 and 20 less without the non-aggression pact, kept between 5% and 95%. Ministers of PPS under another premier leave the decision to the cabinet, which refuses, or persuade it for 2 resources by the rules of stage 4; a cabinet of the sanacja and a premier of the national democrats cannot be persuaded.
  - **The coup.** After the consent of a cabinet with ministers of PPS that is not the sanacja's, the military attempt a coup with a one-off chance of 75 minus the relation of the army with PPS before the consent, kept between 5% and 50%, in a game that has had no military coup yet. The confrontation is the existing one of 2.14 and begins in the same month, without the warning card. A coup that wins withdraws the consent and voids the agreement.
  - **The epilogue „Październik 1939”.** It replaces the usual epilogue when no civil war is under way, PPS sits in the cabinet, the trust of the West is at least 85, the readiness at least 70, and the Soviet Union does not attack: after the agreement of the three powers, or at a trust of the West of at least 95 without it. Its paragraphs follow the plan of war, the written agreement of Paris, the agreement of the three powers, the role of PPS in the cabinet and the workers' battalions of 1938. The achievement „Front na Wiśle”.
  - **The usual epilogue.** With the agreement of the three powers but an alliance or an army too weak, the Red Army enters by the roads named in the agreement and occupies the eastern provinces; with a strong alliance and a ready army but without the agreement and below a trust of 95, the French strike in full force, and the Red Army breaks the front on the Vistula from behind.
- **Alternate-history outcome:** the condition put to France and the French answer; the consent to the passage, the agreement of the three powers and everything that follows it; the coup of the military against the consent; the French offensive in full force, the front on the Vistula in October 1939 and the Soviet Union that waits or enters as an ally. In history the Polish government accepted the protocol of May 1939 as it stood, refused the passage, and no recorded Polish demand for a more precise wording was found in the works read.
- **Departures from the approved plan (told to the user):** the sentence on Paris for those without the card stands on the month page of June, as the news of a month just closed, and on the page of July when the card waited for June and was not answered; the page of the coup's result writes „Rząd wojskowy” with a small letter, as the rest of the game; in a party that has lost the Centre or the Left the options of both variants name only the factions that remain, with the endings „wzburzenie prawicy wzrośnie (+8), a niezadowolenie Centrum PPS wzrośnie (+6).”, „wzburzenie prawicy wzrośnie (+8), a niezadowolenie Lewicy PPS spadnie (−3).” and „a wzburzenie prawicy wzrośnie (+8).”; under a cabinet of the sanacja and a premier of the national democrats the greyed option of persuading drops the sentence on the chance, so that it does not promise what the reason below denies; the coup after the consent begins in the same month without the warning card, its page opens with the reason of the military, its fighting is always told as lasting days, because the war begins on 1 September, and the lower relation of the army also enlarges the part of the army that follows the plotters, while the chance of the coup itself is read before the consent; an option names the coup only when one can follow, that is against a cabinet with ministers of PPS outside the sanacja in a game without an earlier coup of the military; the sentence of the usual epilogue on the front on the Vistula broken by the Red Army comes under any cabinet with these values, but not during a civil war; the achievement stands in the group „Wrzesień 1939”; a save that meets the release after May or August 1939 gets both events as closed by the historical course; next to the alliance with the Soviet Union of 2.35, which the plan of this stage did not know; the rules were chosen when the release was moved and confirmed by the user on 30 December 2026: a pact of mutual assistance that stayed on paper changes neither the texts nor the chances of the two cards; the card of the passage does not come when Soviet forces stand in the country, the air regiments or the garrisons, or when the Soviet government has broken with our cabinet (a coup prepared, repelled or called off), such a cabinet does not refuse the passage by itself either, and the page of the last days then says nothing of talks that were broken off; the talks in Paris do not come once the garrisons are accepted, nor their sentence in the news; on the page of the last days the agreement of the three powers goes before the sentence on the pact of mutual assistance; the epilogues „Lato 1941” and of the coup of the supporters of the Soviet Union go before „Październik 1939”; the sentence of 2.35 on the pact that proved worthless is not said after the agreement of the three powers, by which the Red Army came as agreed, and it follows the sentence on the Soviet Union that waits in the epilogue of October 1939 and the sentence on the Red Army that breaks the front on the Vistula in the usual one; the test of 2.35 of the page of the last days now sets the answer to the card of the passage; the release was prepared on 2.34 and moved onto 2.35, the alliance with the Soviet Union, which reached the main branch first, hence the number 2.36 and chapter 25 of the outline, and every measurement was run again on the joined code.
- **Correction of an approved text of 2.34:** the paragraph of the epilogue for a readiness of 55 or more said „Armie cofają się w porządku nad Wisłę i San”; after the user's remark on the same phrase in the first version of this stage it reads „Armie wycofują się nad Wisłę i San, nie dając się rozbić”.
- **Measurement (scripted campaigns, not history).** The 26 scripted campaigns of chapter I are identical to 2.35 in every recorded field. The ten walks of chapters III–IV end without an error and are identical to 2.35 but for the corrected sentence of the epilogue in the three walks whose cabinet of PPS built up the army: no walk meets a new card, because the cabinets of PPS of the walks fall to the military coup of 1938 and the other cabinets have no ministers of PPS, and a cabinet without PPS ends at a trust of the West of 35 and a readiness of 36. The player's scenarios use the walk of a premier of PPS with the ludowcy from November 1935, who never signs the pact of mutual assistance. With the loan taken as arms ordered in France, talks with Lithuania and with Prague, the demands of Hitler told to the allies, guns in each of the three Novembers, the front commands, the workers' battalions, two uses of „Zacieśniamy sojusz z Francją” (November 1937 and 1938), the condition accepted by France, the consent and the Soviet signature, the game ends at a trust of the West of 89 and a readiness of 71 (85 and 75 with the mobilisation at once) with the epilogue „Październik 1939”; the budget of that walk no longer allows the prepared line or the main forces behind the rivers. Near misses with the same play: without the condition the trust ends at 79, after a French refusal at 74, with one use of the card at 80, and without the purchases the readiness ends at 45; none reaches the ending. After a refusal of the passage or without the Soviet signature the usual epilogue tells of the French strike in full force and of the Red Army that breaks the front on the Vistula. In 200 games of this path with free rolls 48% reach the ending: in 18.5% the cabinet falls earlier (a nationalist coup in 15.5%, a military one in 3%), in 12.5% France refuses the condition, in 13% the Soviet government does not sign, and in 8% the coup after the consent wins (the military attempt it after 18% of the consents and win 21 of 30). With four uses of the card, a refusal of the passage and the mobilisation at once the game ends at 95 and 70, exactly on both thresholds, with the ending in which the Soviet Union waits; in 100 games of that path 65% reach it (20% lose the cabinet earlier, 15% meet a French refusal), so with the approved numbers the road without the consent is surer for a player who plays it without a slip than the road with it; the user decided on 30 December 2026 to leave these numbers unchanged until the measurements of stage 10.
- **Unresolved research questions:** those of the entry PL-WEST-1939; the thresholds of the ending (trust of the West 85 and 95, readiness 70) and every chance of this entry are a starting point for the measurements of stage 10.

## PL-WEST-1939 — the staff talks in Paris of May 1939, the French offensive that did not come, and the passage of the Red Army in the Moscow talks of August 1939

- **Category / period:** foreign policy and the army, May–September 1939; the alliance with France and Britain; the talks of the three powers in Moscow.
- **Sources (accessed 30 December 2026, read in the text unless marked):** *Polish Documents on Foreign Policy, 24 October 1938 – 30 September 1939*, PISM 2009, documents 126, 128, 129, 133, 142 and 209 ([PDF](https://digit.pism.pl/Content/1552/Polish%20Documents%20on%20Foreign%20Policy%201938-1939.pdf)); W. Mazur, on the French obligations towards Poland and September 1939, *Kwartalnik Historyczny* 2017 nr 4 ([article](https://apcz.umk.pl/KH/article/view/KH.2017.124.4.03)); W. Mazur, on the French plans of 1939, *Dzieje Najnowsze* 2023 nr 4 ([PDF](https://www.dn-ihpan.edu.pl/images/DN2023-55-4/02_Mazur.pdf)); W. Mazur, on the credits and the deliveries of arms of 1939, *Annales Universitatis Paedagogicae Cracoviensis* 2013, pp. 152–162 ([PDF](https://rep.up.krakow.pl/xmlui/bitstream/handle/11716/13384/af139--15--mazur--bron-ostatniej-szansy.pdf)); M. J. Carley, *1939: l'alliance de la dernière chance*, 2001, chapter 6 ([text](https://books.openedition.org/pum/17731)); M. Kornat, on Poland and the Moscow talks, *Dzieje Najnowsze* 2020 nr 1 ([PDF](https://apcz.umk.pl/DN/article/download/DN.2020.1.04/25541/65860)) and *Dzieje Najnowsze* 2024 nr 4 ([text](https://rcin.org.pl/ihpan/Content/244848)); *Foreign Relations of the United States* 1939, vol. I, documents 189 and 293 ([189](https://history.state.gov/historicaldocuments/frus1939v01/d189), [293](https://history.state.gov/historicaldocuments/frus1939v01/d293)); Dz.U. 1934 nr 53 poz. 487; J. Żarnowski, on PPS and foreign policy in 1938–1939, *Przegląd Historyczny* 1961 nr 3.
- **Historical fact:**
  - **The staff talks in Paris (high, the protocol itself; Mazur).** The Polish minister of military affairs and the French commander-in-chief talked in Paris on 15–17 May 1939 and signed a protocol dated 19 May 1939. It promised air action at once, „actions offensives à objectifs limités” about the third day, and an offensive „avec les gros de ses forces” from the fifteenth day, worded in the conditional mood; its points 4 and 5 spoke of material and financial help (PISM, doc. 126, pp. 269–270). „Les gros” meant a limited part of the French forces (Mazur 2017, p. 705), and the directive of the French commander-in-chief of 31 May 1939 foresaw a slow, methodical advance without an attempt to break the German fortified position (Mazur 2017, pp. 704–705; Mazur 2023, pp. 27–28).
  - **The political agreement (high, PISM; FRUS).** The French side held the protocol not binding until a political agreement was signed. The French foreign minister put that agreement off from 19 May 1939, over the wording on Danzig and the coordination with London; it was signed on 4 September 1939 (PISM, docs 128, 129, 133, 142, 209; FRUS 1939, vol. I, doc. 189).
  - **What the Western staffs expected (high, Mazur).** The conclusions of the French and British staffs of 4 May 1939 held that Polish resistance mattered only as a part of a lasting eastern front, with at least a benevolent neutrality of the Soviet Union (Mazur 2017, p. 704).
  - **September 1939 (high, Mazur).** French operations in the Saar began on 7–9 September and were halted on 12–14 September; the allied council at Abbeville on 12 September met without the Poles (Mazur 2017, pp. 710–719).
  - **Credits and arms (high, Mazur 2013).** A British export credit of £8,163,300 was agreed on 2 August 1939 and a French one of 430 million francs on 18 August; a cash loan came only on 7 September. No British aircraft reached Poland; one French battalion of R-35 tanks, shipped on 10 July, did (pp. 152–162).
  - **The Moscow talks and the passage (high, Carley; Kornat; FRUS).** The military talks of France, Britain and the Soviet Union began in Moscow on 12 August 1939 and were adjourned on 21 August. On 14 August the Soviet side demanded an answer on the passage of its troops through the Wilno corridor and Galicia and made it a condition of any agreement (Carley, ch. 6; Kornat 2020, p. 93). France and Britain pressed Warsaw on 18–20 August; Poland refused on 18 August and formally on 20 August (Carley; FRUS 1939, vol. I, doc. 293). On 21 August Paris authorised its delegate to sign without the Polish consent, and on 23 August Warsaw accepted a formula that cooperation „is not excluded”; the German-Soviet pact was signed that night (Carley).
  - **Why Poland refused (high, Kornat).** The Polish leadership feared that the Red Army, once let in, would not leave, and saw the demand as a pretext; Kornat sets it beside what happened to the Baltic states (Kornat 2020, pp. 98–100; Kornat 2024, pp. 23–24).
  - **The non-aggression pact (high, Dziennik Ustaw).** The pact of 25 July 1932 was prolonged on 5 May 1934 until 31 December 1945 (Dz.U. 1934 nr 53 poz. 487).
  - **PPS (medium, Żarnowski).** At the end of May 1938 in Brussels Mieczysław Niedziałkowski spoke against the passage of Soviet troops and against an alliance with the Soviet Union (p. 510); in 1939 PPS approved the turn towards Britain and France (pp. 514, 516). The work says nothing on PPS and the passage in August 1939.
- **Gameplay simplification:** the card of May says „dwa tygodnie po wybuchu wojny” for the fifteenth day of the protocol and „francuski rząd odkłada podpisanie umowy, bez której ta obietnica go nie wiąże” for the postponed political agreement; the card of August says „Wileńszczyzna i Małopolska Wschodnia” for the Wilno corridor and Galicia, „ambasadorowie Francji i Anglii nalegają” for the pressure of 18–20 August, and gives the warning that the Soviet troops would not leave to the Sztab Główny; no card names a person. The well-known sentence about losing the soul rests on a later account of the French ambassador and is not used.
- **Alternate-history outcome:** none in this entry; the decisions of the cabinet are recorded in PL-CARDS-2.36.
- **Corrections of earlier notes:** chapter 7.5 of the outline gave the view that Polish resistance made sense only as a part of a lasting eastern front to the French commander-in-chief alone; by Mazur (2017, p. 704) these are the conclusions of the French and British staffs of 4 May 1939. The open question of chapter 14 on the date and the course of the refusal of August 1939 is answered above.
- **Unresolved research questions:** whether the Polish side ever asked for a more precise wording of the protocol of May 1939 — not confirmed in the works read, TBD — historical research required; the exact wording of the Soviet question of 14 August 1939 — TBD — historical research required; whether the formula of 23 August reached the Soviet side — TBD — historical research required; the stance of PPS on the passage in 1939 — TBD — historical research required; the stance of the ludowcy on Soviet help — TBD — historical research required; the depth of the French advance in the Saar — TBD — historical research required.

## PL-CARDS-2.35 — the alliance with the Soviet Union: the pact of mutual assistance, the Comintern, the airfields, the garrisons, the coup and the epilogue „Lato 1941”

- **Authority:** the user's order of 30 December 2026 „ok pokaż plan kart etapu 8” and his answers in three rounds. To the first version: „"którym pomagają sowieccy doradcy" popraw”, „"zostaje po wschodniej stronie linii, którą przeprowadzili przez Europę" - popraw”, on the paragraph of 1940 „popraw, czy to juz nebylby skutek przewrotu przewrotu w lipcu?” and „nie rozumiem za bardzo co sie dzieje tu, czy tu nie bylo przewrotu<? czy nie byl uadany?”, and the decisions „s1 tylko wtedy kiedy nie mamy z nimi wrogich stdunkow / s2 A / s3 w sensie przewrit powinine przyjsc jak juz cos od sowieto przyjelismy ale im potem odmowilismy / s4 A / s5 nie rozumiem / s6 A”. To the second version: „s5 C”, his own sentence „Wojny z Niemcami na razie nie ma.”, „"nie musi się już oglądać na Zachód." - popraw” and „"zagranicznej rozstrzygają już sowieccy doradcy" - zmien slowo doradcy”. To the third version: „ok wdrażaj”. The earlier decisions P6 (the state signs the alliance, the party joins the Comintern) and P7 (Germany attacks later than in September 1939) of 29 December 2026 stand in chapter 7.4 of the outline of foreign policy (`docs/POLISH_FOREIGN_POLICY_OUTLINE.md`); the release is described in its chapter 24. The code was written by Claude Opus from the approved specification and reviewed.
- **Source:** the facts behind the descriptions rest on the entry PL-MOSCOW-1935-41 below, on PL-PRAGUE-1933-38 (the Czechoslovak–Soviet treaty of May 1935) and on PL-FOREIGN-1936-39 (the demands of Hitler, the pact of 23 August 1939, the stance of PPS on the Soviet Union). Every card, every option, every effect and every number is game content.
- **Gameplay simplification (P):**
  - **Who takes this path.** Only a cabinet led by a premier of PPS, in chapter IV, while the pact of mutual assistance is in force and the cabinet has not given way to Hitler; never during a civil war, under a cabinet of the revolution or in Soviet Poland. The sanacja, the right and the ludowcy go no further than the pact of non-aggression. Every card comes once, without the action of the month; a card left without an answer is a refusal (the coup: the defence) and closes at the end of its window without a piece of news.
  - **The pact of mutual assistance** is the second step of the ladder of the relations with the Soviet Union (`S.foreign.moscow` 2). It is signed on the existing card of the communists „Pakt ze Związkiem Sowieckim” (2.22), whose option of signing says under our premier that further proposals will follow, or on a new option of „Sprawy zagraniczne” in chapter IV, „Zaproponuj Moskwie pakt o wzajemnej pomocy” (1 resource; the agitation of the right +3; the relations with the National Democrats −5, the Christian Democrats −3 and the sanacja −5; the relation of the army with PPS −5; the discontent of the Centre of PPS +4 and of the Left −3). The Soviet government always agrees. By the user's decision S1 the option is closed when our relations with the communists are hostile (below 20); it is also closed when PPS condemns the Soviet model, after the pact was signed or denounced, for a cabinet that gave way to Hitler, and from April 1939. The pact itself does not change the trust of the West, because France has such a pact too.
  - **The denunciation.** A cabinet that is not led by PPS and has no communists denounces the pact in the month it takes office (a piece of news; the Soviet air regiments leave, and the readiness they brought is lost); a cabinet of another premier that signed the pact itself on the card of the communists keeps it while they back it. After a denunciation there is no second pact. Never after the garrisons.
  - **The card of the Comintern, November 1938 – January 1939,** in two variants. „Miejsce w Kominternie”, after the KPP was dissolved: joining gives 4 resources, takes the party out of the Socialist International for good (its relation falls to zero and its card no longer comes), lowers the trust of the West by 5, raises the discontent of the Centre by 15 and lowers that of the Left by 6; refusing lowers the discontent of the Centre by 4 and raises that of the Left by 5. „Zjednoczenie z komunistami”, while the KPP exists (decision S2 A): the merger into the Polska Zjednoczona Partia Robotnicza brings over the MPs and the voters of the KPP by the rules of „Jedna partia” of 2.20, with the same 4 resources, the West −5 and the Centre +15; a refusal costs 8 points of the relation with the communists and counts as one of the two refusals after which they leave the cabinet. The ludowcy leave the cabinet for certain, or stop backing it, and a cabinet left without a majority falls at once, as the option says beforehand.
  - **After joining.** While the party belongs to the Comintern it cannot form a cabinet with the ludowcy („Ludowcy nie wejdą do rządu z partią, która należy do Kominternu.”), and the card „Rząd Obrony Narodowej” of our cabinet (2.13) does not come to it, nor to a cabinet that let Soviet air regiments into the country.
  - **„Lotniska dla Armii Czerwonej”, February – April 1939.** Accepting the regiments and the advisers: the readiness of the army +5, the relation of the army −10, the trust of the West −5, the agitation of the right +5. Buying the aircraft without the crews: 2 budget units, the readiness +3, and the Soviet government takes it for a refusal. Refusing: the relation of the army +5, the right −2, and the pact stays on paper. For a party of the Comintern both refusals bring the coup two months later, as the options say.
  - **„Garnizony Armii Czerwonej”, May – July 1939,** only after the regiments were accepted and in a later month. Accepting: the third step of the ladder, the trust of the West −10, the relation of the army −15, the right +8, the Centre +8; from then on the pact cannot be denounced, the military start no coup against our cabinet, the page „Ostatnie dni pokoju” does not come, and the game goes on to the end of August 1939 and the epilogue „Lato 1941”. Refusing: the relation of the army +5, the Centre −4, and the coup two months later.
  - **„Przewrót”, April – August 1939** (decision S3 in the user's wording: only after something was accepted from the Soviet Union and the next proposal refused). The chance of the plotters when the cabinet defends itself: 40%, +15 points when the party belongs to the Comintern, +15 when a communist holds the Interior, −1 for each point of the relation of the army with PPS above 40 and +1 for each point below, −10 with a strong union of the railwaymen or of industry, between 15% and 85%; the option names it in three degrees (up to 35%, from 60%, between). A defended coup ends the pact for good, sends the regiments away and takes the party out of the Comintern; the communists who sat in the cabinet or backed it lose all relations with PPS and leave at the settlement of the month. A lost coup and a yielding end the game in the settlement of that month.
  - **The epilogues.** „Lato 1941” after the garrisons, with the second paragraph in four variants (the party outside the Comintern or in it; our cabinet or another at the end of August 1939; decisions S4 A and S5 C); the epilogue of the coup, dated by its month, with the second paragraph by the membership of the Comintern; the usual September 1939 with the pact still in force gets one sentence more, and „Ostatnie dni pokoju” another opening sentence; the epilogue of the war of 1938 with France has a sentence of its own when Poland too is bound to the Soviet Union. Soviet Poland (a change of the epilogue of 2.23, decisions P7 and S6 A): under the Soviet Union the epilogue is dated „Lato 1941”, and the Soviet Poland that went its own way is attacked from both sides in September 1939.
  - **Older saves.** A save of 2.22–2.34 in which the pact was signed on the card of the communists gets the second step of the ladder at the first settlement of a month.
- **Alternate-history outcome:** the whole path. Poland concluded no pact of mutual assistance with the Soviet Union, PPS did not join the Comintern or merge with the KPP before the war, no Soviet troops stood in Poland before 17 September 1939, there was no such coup, and Germany attacked Poland on 1 September 1939. In the game the German attack on the Soviet Union comes in the summer of 1941 as in history, although the history before it is different; that is an assumption of the epilogue, not a forecast.
- **Departures from the approved plan (told to the user):** the release is 2.35, because stage 5 came out as 2.34; the option of the pact says „Taki pakt ze Związkiem Sowieckim zawarły w 1935 roku Francja i Czechosłowacja” instead of „mają od 1935 roku”, because Czechoslovakia no longer exists in March 1939; two variants of the second paragraph of „Lato 1941” were written for a game in which another cabinet governs at the end of August 1939; the ludowcy who only backed the cabinet „przestają popierać rząd”; the bar on a new cabinet with the ludowcy and on the card „Rząd Obrony Narodowej” for a party of the Comintern or a cabinet with Soviet regiments, without which the player could rebuild the same coalition in the same month and then take the National Democrats and the sanacja into it; the communists of the cabinet leave after a defended coup, which the option of the defence announces; a cabinet of another premier that signed on the card of the communists does not denounce its own pact; the catching-up of older saves; a pending coup that could not come by August 1939 lapses. No achievements were added: „Lato 1941” keeps the three achievements of September 1939, whose descriptions speak of September 1939, when our cabinet still governs (a party merged with the KPP does not earn „Do września”), and the coup ends the game without them.
- **Measurement (scripted campaigns, not history).** The 26 scripted campaigns of chapter I are identical to 2.34 in the cabinets, the outcome, democracy, the polls of PPS and the laws passed. Of the 10 walks of chapters III and IV, 9 are identical; in `c3_soviet_defend` only the epilogue changed as intended (the Soviet Poland that went its own way is attacked from both sides in September 1939). The bots of the tests refuse every Soviet proposal and defend the cabinet, so the new cards do not change the walks. The player's scenarios (`ppstools/c34/runh.cjs`, no script error in 144 walks): a cabinet of a premier of PPS with the ludowcy (210 seats) that proposes the pact in November 1935, 12 seeds for each of six lines of play — in 9 of 12 the cabinet reaches the Soviet cards, and in 3 it is overthrown earlier by the military or the nationalists, as without the pact, after which the pact is denounced. Refusing everything: the usual September 1939 in 9 of 9, with the sentence on the pact that proved worthless. Refusing the Comintern and accepting the regiments and the garrisons: „Lato 1941” in 9 of 9. Accepting the regiments and refusing the garrisons: the chance of the plotters is 28%, the coup was defeated in 8 of 9, and in the ninth the military overthrew the cabinet in the same month, so the coup lapsed. Buying the aircraft outside the Comintern: no coup, the usual September in 9 of 9. Joining the Comintern in this coalition: the ludowcy leave, the cabinet has no majority and falls, no other cabinet can be formed, the cabinet governs on as a caretaker to September 1939 and gets no further Soviet card (9 of 9). With the communists in the cabinet or behind it (6 seeds each) 5 of 6 walks lose the cabinet to the army or the right in 1937–1938, before the card of the Comintern, as in 2.34. With that risk switched off in the tool: in the cabinet with the communists the merger, the regiments and the garrisons lead to „Lato 1941” in 5 of 6; refusing the garrisons with a communist at the Interior gives the plotters 53% (1 of 5 coups won, the game ends in July 1939); the merger followed by a refusal of the regiments gives 38% (2 of 5 won, the game ends in April 1939), and after a defeated coup the party leaves the Comintern; in the cabinet with the ludowcy backed by the communists the merger makes the ludowcy leave and the cabinet fall (5 of 5), while refusing the Comintern, accepting the regiments and refusing the garrisons gives 33% and a defeated coup in 5 of 5. A cabinet of PPS with a majority of its own that joins the Comintern was not reached by any walk; its coup after a refusal is checked only by the tests (55% at a neutral relation of the army without strong unions).
- **Unresolved research questions:** those of PL-MOSCOW-1935-41; whether and how the leadership of PPS discussed a Soviet guarantee or the Comintern's popular-front offers in 1938–1939 beyond what PL-FOREIGN-1936-39 records — TBD — historical research required; all numbers of this entry are a starting point for the measurements of stage 10.

## PL-MOSCOW-1935-41 — the Soviet pacts of mutual assistance, the Comintern and the KPP, the Baltic states in 1939–1940 and the pact of Hitler and Stalin

- **Category / period:** foreign policy, 1935–1941; the Soviet Union and its neighbours; the Comintern.
- **Sources (accessed 30 December 2026):** the Polish Wikipedia, articles „Komunistyczna Partia Polski”, „Międzynarodówka Komunistyczna”, „Okupacja krajów bałtyckich” and „Pakt Ribbentrop-Mołotow”, read through a fetching agent (the parts read word for word are marked below); the English Wikipedia, articles on the Soviet–Estonian treaty of mutual assistance, on the occupation of the Baltic states, on the Twenty-one Conditions, on Maxim Litvinov and on the Communist Party of Poland, read the same way earlier that day. The entries of the Encyklopedia PWN on the KPP, on the Comintern and on the pact of 1939 could not be read (the pages returned an unreadable body). All of it is a weak, tertiary source; no monograph was read for this entry.
- **Historical fact:**
  - **The dissolution of the KPP (medium, Polish Wikipedia, lead and infobox read word for word).** The Comintern dissolved the Communist Party of Poland on 16 August 1938, during the Great Purge. That its leaders who were in the Soviet Union had been arrested earlier and that many were executed comes from a summary of the article, not from its text.
  - **The conditions of admission to the Comintern (medium for the date, weak for the content).** The Polish Wikipedia says that the „21 punktów” were laid down at the Second Congress in 1920 and that they made the member parties follow the Soviet patterns of organisation and discipline; the same article says elsewhere that Lenin sent the conditions to the parties in March 1919. That the decisions of the congresses and of the Executive Committee bound every member party and that reformists were to be removed from posts comes from the English Wikipedia only.
  - **The pacts of May 1935 (high for Czechoslovakia, PL-PRAGUE-1933-38; medium-high for France, PL-CARDS-2.22).** France and Czechoslovakia concluded pacts of mutual assistance with the Soviet Union in May 1935; Poland was bound to it only by the pact of non-aggression of 1932.
  - **The Baltic treaties of autumn 1939 (medium, Polish Wikipedia, read word for word).** The Soviet Union concluded treaties of mutual assistance with Estonia on 28 September 1939, with Latvia on 5 October and with Lithuania on 10 October, which gave it naval and air bases in those states; their declared aim was to strengthen the independence of the republics and the security of the Soviet Union. (The article on the pact of 1939 gives 29 September for Estonia.) The numbers of the troops, 25,000 in Estonia and 20,000 in Lithuania, and the clause that the treaty would not affect the sovereign rights, the economic system or the state organisation of the parties come from the English Wikipedia only.
  - **June – August 1940 (medium, Polish Wikipedia, read word for word).** In June 1940 the Soviet Union demanded by ultimatums that more troops be admitted and that governments friendly to it be formed; such governments were formed between 18 and 21 June, elections with a single, communist list were held on 14 and 17 July, and the three states were incorporated into the Soviet Union on 3, 5 and 6 August 1940.
  - **The pact of 23 August 1939 (medium, Polish Wikipedia, read word for word).** Germany and the Soviet Union signed a pact of non-aggression in Moscow on 23 August 1939; its secret protocol divided Poland, the Baltic states, Finland and Bessarabia into spheres of interest, with the line in Poland on the Narew, the Vistula and the San.
  - **The spring of 1939 (weak, English Wikipedia).** On 17 April 1939 the Soviet Union proposed a pact of three powers to Britain and France; on 3 May 1939 Molotov replaced Litvinov as commissar of foreign affairs. No card uses either fact.
- **Gameplay simplification:** the cards say only that France and Czechoslovakia concluded such pacts in 1935, that the Comintern dissolved the KPP in August 1938 and that its resolutions would bind a member party; the card of the garrisons borrows from the Baltic treaties the clause on sovereignty and the system of the state, and the epilogue „Lato 1941” borrows from June 1940 the demand of a new government. The defeat of France in 1940 and the German attack on the Soviet Union in the summer of 1941 are given without a day, as common knowledge; no source was read for them here.
- **Alternate-history outcome:** none in this entry; the Polish–Soviet pact of mutual assistance and all that follows are recorded in PL-CARDS-2.35.
- **Unresolved research questions:** a scholarly source for the text of the Baltic treaties of 1939 (the clause on sovereignty, the numbers of the troops) — TBD — historical research required; a scholarly source for the Twenty-one Conditions and for the fate of the leaders of the KPP — TBD — historical research required; whether the Soviet Union offered Poland military help directly in the spring of 1939 (the visit of Potemkin in Warsaw in May 1939 was not found in the sources read, so no card mentions it) — TBD — historical research required; the stance of PPS on a passage of the Red Army in 1939 is recorded in PL-FOREIGN-1936-39.

## PL-CARDS-2.34 — the army: four cards of 1936–1939, the readiness of the army and the epilogue by four levels

- **Authority:** the user's order of 30 December 2026 to present the concepts of the cards of stage 5 of the outline of foreign policy (`docs/POLISH_FOREIGN_POLICY_OUTLINE.md`, its chapters 5.2 and 23) and his answers in three rounds. To the first version: „karta 1 — nie rzumiem wlasciwie jaka jest roznica pomiedzy pierwszymi 3 wyborami, w sensie da gracza jaka to jest roznica? wszystkie wydaja sie miec taka sama skale skutki w grze, jesli maja innne to powinny miec inne koszta, przemysl tez ntytuly”, on the card of the command „z bt szczeglowe zdanie, popraw; wybory ok”, on the party card „mi sie wydaje ze zaufane zwiaxkow zawodowych do nas tez powinno tu spasc”, on the plan of war „w wyvorze nr 3 powinismy zanaaczyc ze jest to ajbardziej konwerwatywna strategia a 1 najmniej”, and the decisions „w1 A ale kto dowodzi oraz plan wojny powinna miec jak wzor z etapu 4 / w2 A / w3 A / w4 A / w5 A / w6 A”. To the second version: „kurcze czy nie mozemy tego proscic i dac 3 wyborow zamiast 4?”, „imo ta karta wdiaz nie jest zbut jasna”, „blagam bez zadnych "dal", "da", znowu uzywasz bardzo nieformalnych rzeczownikow”, and on the trust of the unions after the workers' battalions „czemu?”. To the third version: „Wdrażaj”.
- **Source:** the facts behind the descriptions rest on the entry PL-ARMY-1936-39 below. Every option, every effect and every number is game content: no Polish cabinet of 1936–1939 took any of these decisions, which in history belonged to the General Inspector of the Armed Forces and his staff.
- **Gameplay simplification (P):**
  - **Who decides.** The government variants of the four cards come to a premier of PPS or to a minister of military affairs of PPS in a cabinet that is not the sanacja's (PPS never holds that portfolio under the sanacja). Ministers of PPS under another premier without that portfolio get the cards „Kto dowodzi” and „Plan wojny” on the pattern of stage 4 (leave the decision to the cabinet, persuade it for 2 resources, threaten to leave the cabinet) and the card „Uzbrojenie ludu” in its party variant; a PPS outside the cabinet gets only the party variant of „Uzbrojenie ludu”, because the command and the plan of war are secret. Every card comes once, without the action of the month, with a window of two months, and not during a civil war nor after a won revolution. A cabinet without ministers of PPS follows the historical course, and the readiness of the army ends at 36 as in 2.31.
  - **„Dodatkowe pieniądze dla wojska”, November 1936, 1937 and 1938.** Three options: anti-aircraft guns and fighters for the defence of the towns (2 budget units; readiness +5; the discontent of the Left of PPS +3), tanks and lorries from the factories at home (3 budget units; readiness +4; production +0.10 for twelve months; the Left +5; the lorries later make the intermediate plan of war worth more), or no extra money (the Left −3). In 1938, after the Sudetes, no option changes the Left. Each order may be repeated in the next year. The user asked for three options instead of four and for prices that differ with the effects; the radios of the first version went into the price of the front commands. In a game in which PPS does not decide, one line „Wojsko:” on the month page of December 1936 tells of the six-year plan.
  - **„Kto dowodzi”, January 1938.** Front commands with their own staffs and radio stations (2 budget units; readiness +8; the relation of the army with PPS −5), staffs and guidelines for the commanders of the armies (1 budget unit; readiness +3), or leaving the command to the general inspector (the relation of the army +5). Under another premier only the second change can be won, without a cost to the budget.
  - **„Uzbrojenie ludu”, June 1938.** The government variant: workers' battalions at the great plants under officers (1 budget unit; readiness +3 and a sentence of the epilogue; by the user's remark no gain of the trust of the unions), arms for the Milicja, which trains the workers itself (1 budget unit; the Milicja +100 and armed, readiness +3, the Left −5, the agitation of the right +5, and the existing rule that an armed Milicja costs 10 points of the relation of the army), or no workers' units (the relation of the army +3, the Left +3). The party variant: a proposal to the army with a part in the collections for the Fundusz Obrony Narodowej (1 resource; the relation of the army +3, the Left +3, the trust of the unions −3 under every cabinet; a cabinet of the sanacja, of an authoritarian right, of the nationalist coup or of the military leaves it unanswered, any other agrees with a chance equal to the relation of PPS with the premier's party, and then the battalions are formed), training by the instructors of the Milicja without the consent of the army (2 resources; the Milicja +100, readiness +1, the relation of the army −3), or keeping the party out of the matter (the Left −3).
  - **„Plan wojny”, March 1939.** Not for a cabinet that accepted the demands of Hitler nor under the pact of 2.32. The defence of the whole border (no cost, no effect), a battle at the border with a prepared line of the Narew, the Vistula and the San (1 budget unit; readiness +5 when tanks and lorries were ordered earlier, +2 without them), or the main forces behind the rivers (1 budget unit; readiness +7, the trust of the West −6, two points of support lost, the agitation of the right +8, and a paragraph of its own in the epilogue; decision W5 A). Under another premier only the prepared line can be won, without a cost to the budget.
  - **The existing cards (decisions W3 A and W6 A).** On „Sprawy wojskowe” a raise of the spending adds 2 to the readiness and a cut takes 3, each counted once in a calendar year, and the state arms factories add 4; the industrial district built by a cabinet with ministers of PPS adds 4 (the district of the sanacja or of the right is already in the historical course); a Rząd Obrony Narodowej with PPS in it adds 3; the start of a civil war takes 5. From chapter III the options of „Sprawy wojskowe” name these effects instead of the pressure towards a coup, which the game no longer reads after 1930, and from chapter IV the card says how the officers regard the party.
  - **The relation of the army with PPS.** It rises by 3 for each calendar year of chapter IV in which the army got extra money from a cabinet with PPS, by at most 9, falls by 6 for a year with a cut, and moves with the cards „Kto dowodzi” and „Uzbrojenie ludu”. The readiness itself does not change the chance of a military coup.
  - **The epilogue (decision W4 A).** Four levels of the second paragraph instead of two: below 30 the army is too weak to stop the armoured divisions; from 30 the paragraph of 2.30; from 40 the stiff resistance of 2.30; from 55 the armies withdraw in order behind the Vistula and the San and the tanks reach Warsaw only in the third week. The plan of the main forces behind the rivers has a paragraph of its own, and the workers' battalions change the sentence on Warsaw.
- **Alternate-history outcome:** every decision of the cabinet on these cards and all their effects. In history the cabinet did not decide on the purchases within the plan, on the command or on the plan of war; front commands were created only on 10–11 September 1939; the proposal of PPS of June 1938 brought no workers' units before the war; and the main forces were not placed behind the rivers.
- **Departures from the approved plan (told to the user):** the cost lines of the options without a price read „Koszt: 0 jednostek budżetu.” or „Koszt: 0 jednostek środków.”, as on the other cards, instead of the bare „Koszt: 0.” of the plan; both descriptions of „Plan wojny” say „ponad połowa wojska” instead of „blisko połowa wojska”, because the sources of PL-ARMY-1936-39 give more than half of the divisions west of the Vistula; the limit of +6 on the readiness from raises on „Sprawy wojskowe” holds in chapters I–II only, and from chapter III each calendar year counts once, with a second raise or cut of the same year refused with a stated reason, because an option must not promise an effect that does not happen; the relation of the army counts the calendar years of chapter IV with extra money from either card (+3 each, at most +9) and the years with a cut (−6 each); from November 1938 a raise on „Sprawy wojskowe” no longer raises the discontent of the Left, as on the card of the extra money; the options of „Sprawy wojskowe”, of the state arms factories, of the industrial district and of the Rząd Obrony Narodowej got words for the readiness, and the page of „Sprawy wojskowe” in chapter IV says how the officers regard the party; the sentence on Warsaw has a variant of its own for the workers' battalions under our cabinet; the line „Wojsko:” of December 1936 stands on the existing line of the month page, before „Kraj:”; the cards charge the whole price, without the discount of the characteristic of reformism; a civil war takes 5 points of the readiness only when it really begins, not after a czyn crushed in its first days; under a premier without a party the proposal of the party reads „Rząd może się zgodzić, a szanse na to są równe”; the reason of an option that needs the Milicja is the existing „Tylko gdy PPS ma Milicję.”; a cabinet still being formed in the first month of a window gets its card in the second month; the option „Powierz szkolenie robotników Milicji” keeps its hidden +1 of the readiness without a word for it, as in the approved plan.
- **Measurement (scripted campaigns, not history).** The 26 scripted campaigns of chapter I are identical to 2.33 in every recorded field. The ten walks of chapters III–IV end without an error with the same cabinets and the same democracy at the end. In the three walks in opposition and in the walk of the people's republic one card more comes („Uzbrojenie ludu” in June 1938), and the proposal to the army raises the relation of the army with PPS by 3 (40 → 43, and 10 → 13); the readiness of a cabinet without PPS stays at 36 and the final polls do not change. In the three walks with a cabinet of PPS four cards more come before the military coup of 1938 (the extra money of 1936 and 1937, the command, the arming of the people); the walker takes the first open option, so the readiness ends at 59, 57 and 57 instead of 37, 35 and 35, the relation of the army rises by 4, the summed risk of a military coup falls from 3.9% to 0.4%, from 41.1% to 37.2% and from 36.2% to 31.8%, and the final poll of PPS is the same, 0.8 points higher and 0.1 higher. The walks with a civil war end 5 points of the readiness lower (25 → 20 in Soviet Poland, 36 → 31 in the people's republic). The player's scenarios (a premier of PPS with the Stronnictwo Ludowe who governs to September 1939, the rolls of the military coup pinned): in 2.33 the readiness ends at 41, the relation of the army at 53 and the summed risk of a coup at 8.4%; with the free options of all four cards the readiness ends at 48 (the industrial district and the Rząd Obrony Narodowej), the relation at 61 and the risk at 3.2%; with the staffs and the workers' battalions alone (2 budget units) the readiness is 54; with anti-aircraft guns every year, the staffs, the battalions and the prepared line (9 budget units) it is 71, the relation 62, the risk 0%, and the final poll 0.6 points lower; with tanks every year and the prepared line (10 budget units) it is 65 and the poll 1.6 points lower; with guns every year, the front commands, the battalions and the main forces behind the rivers it is 81, the trust of the West falls from 41 to 35, and the final poll is 3.5 points lower than with the free options (13.3 against 16.8); arming the Milicja lowers the relation of the army to 48 and raises the risk of a coup to 16.1%. The release was first prepared on 2.32 and then moved onto 2.33, the alliance with Czechoslovakia, which reached the main branch first; the walks, the campaigns and the scenarios were run again on the joined code and on 2.33 itself, and 2.33 gives the same results as 2.32 in all of them. The readiness gained on the cards of the army before September 1938 also counts in the war of autumn 1938 of 2.33, whose paragraph of the epilogue changes at a readiness of 35. Under the sanacja the proposal of the party changes only the relation (40 → 43), and training in the Milicja gives 100 people, 37 of the readiness and a relation of 37.
- **Unresolved research questions:** who made the proposal of June 1938, in what form and to whom — TBD — historical research required; the workers' military training organised by the leadership of PPS in 1939 — TBD — historical research required; whether anyone proposed front commands before the war — TBD — historical research required; the share of industry and of the population west of the Vistula in numbers — TBD — historical research required; what French generals advised on the Polish plan before the war — TBD — historical research required; all numbers of this entry are a starting point for the measurements of the later stages.

## PL-ARMY-1936-39 — the plan of expansion of the army, the command, the workers and the defence, and the plan „Zachód”

- **Category / period:** the army, 1936–1939; PPS and the defence of the state.
- **Sources (accessed 30 December 2026, read in the text unless marked):** Koreś, on the plan of modernisation and expansion of the army, *Przegląd Historyczno-Wojskowy* 2011 nr 2, pp. 97–126 ([PDF](https://bazhum.muzhp.pl/media/texts/przeglad-historyczno-wojskowy/2011-tom-12-63-numer-2-235/przeglad_historyczno_wojskowy-r2011-t12_63-n2_235-s97-126.pdf)); M. P. Deszczyński, on the spending on armaments, *Przegląd Historyczny* 1998 z. 1, pp. 109–124 ([PDF](https://bazhum.muzhp.pl/media/texts/przeglad-historyczny/1998-tom-89-numer-1/przeglad_historyczny-r1998-t89-n1-s109-124.pdf)); A. Wojtaszak, on the equipment of the army in 1939, in *Oblicza Wojny* t. 9 (2023) ([PDF](https://press.uni.lodz.pl/index.php/wul/catalog/download/815/3864/2035?inline=1)); J. Żarnowski, „Polityka kierownictwa PPS w przededniu II wojny światowej”, *Przegląd Historyczny* 1961 nr 3, pp. 495–520 ([PDF](https://bazhum.muzhp.pl/media/texts/przeglad-historyczny/1961-tom-52-numer-3/przeglad_historyczny-r1961-t52-n3-s495-520.pdf)); J. Żarnowski, on the congress of Radom, *Najnowsze Dzieje Polski* 1961 ([PDF](https://rcin.org.pl/ihpan//Content/44651/PDF/WA303_59843_A288-4-1961-NDP14-39_Zarnowski.pdf)); Kołodziejczyk, on the workers' battalions of the defence of Warsaw, *Niepodległość i Pamięć* 2009 nr 2 (30), pp. 115–126 ([PDF](https://bazhum.muzhp.pl/media/texts/niepodlegosc-i-pamiec/2009-tom-16-numer-2-30/niepodleglosc_i_pamiec-r2009-t16-n2_30-s115-126.pdf)); Margielewicz, on Obrona Narodowa in the Silesian voivodeship ([article](https://journals.us.edu.pl/index.php/WSN/article/view/20470/15968)); P. Stawecki, on the highest military authorities, *Przegląd Historyczno-Wojskowy* 2014 nr 2, pp. 51–76 ([PDF](https://bazhum.muzhp.pl/media/texts/przeglad-historyczno-wojskowy/2014-tom-15-66-numer-2-248/przeglad_historyczno_wojskowy-r2014-t15_66-n2_248-s51-76.pdf)) and *Kwartalnik Historyczny* 1991 nr 1 ([PDF](https://rcin.org.pl//Content/1752/PDF/WA303_3849_KH98-r1991-R98-nr1_Kwartalnik-Historyczny%2005%20Stawecki.pdf)); Wysocki, on the plan „Zachód”, *Saeculum Christianum* 2020 nr 1 ([PDF](https://bibliotekanauki.pl/articles/1195718.pdf)); Z. Gnat-Wieteska, on the plan of defence, *Niepodległość i Pamięć* 2009 nr 2 (30), pp. 91–101 ([PDF](https://bazhum.muzhp.pl/media/texts/niepodlegosc-i-pamiec/2009-tom-16-numer-2-30/niepodleglosc_i_pamiec-r2009-t16-n2_30-s91-101.pdf)); Kosiński, on the command in September 1939, *Biuletyn IPN* ([PDF](https://ipn.gov.pl/download/1/18283/1-18794.pdf)); Dziennik Ustaw 1926 nr 79 poz. 445 ([text](https://api.sejm.gov.pl/eli/acts/DU/1926/445/text.pdf)), 1936 nr 38 poz. 286 ([text](https://api.sejm.gov.pl/eli/acts/DU/1936/286/text.pdf)) and 1936 nr 28 poz. 225 ([text](https://eli.gov.pl/eli/DU/1936/225/ogl/pol/pdf)); the programme of Radom of PPS ([text](https://ppspl.eu/o-nas/historia/program-radomski/); the numbering of its points was not checked). The first names of several authors and the exact titles of the articles were not noted when the texts were read; the descriptions after the names are ours, and the titles are to be completed from the linked files.
- **Historical fact:**
  - **The plan of expansion (high, Koreś; Deszczyński).** The plan of modernisation and expansion of the army was laid out for six years from 1936; in 1938 it was spread over ten years, because the budget gave 480–490 million zlotys a year instead of the 600 million the plan required (Koreś, p. 118). In January 1937 the generals argued over tanks, which part of them thought too expensive (pp. 122–123); the telephone and the wire remained the basic means of communication (p. 112). By the outbreak of the war 2,011.2 million zlotys had been spent out of 4,759–5,122 million planned (Deszczyński). In 1939 Poland still exported arms, among them 296 anti-tank and 62 anti-aircraft guns (Wojtaszak).
  - **The command (high, Dziennik Ustaw; Stawecki; Kosiński).** The General Inspector of the Armed Forces was the general designated to be the commander-in-chief in war (the decree of 6 August 1926, Dz.U. 1926 nr 79 poz. 445; the decree of 9 May 1936, Dz.U. 1936 nr 38 poz. 286). The inspectors of the army had no operational tasks in peace (Stawecki 2014, p. 60). A study of January 1938 by two senior officers pointed to the lack of means of communication, of a network of command and of headquarters (Stawecki 1991, pp. 61, 75). The plan foresaw neither army groups nor corps (Kosiński, p. 23), and front commands were created only on 10–11 September 1939 (Kosiński, p. 27; Stawecki 2014, p. 67).
  - **PPS and the defence (high, Żarnowski; Kołodziejczyk).** The programme adopted at the congress of Radom in 1937 demanded a plan of defence based on the general arming of the people, and the congress criticised the budget of the army (Żarnowski 1961, *Najnowsze Dzieje Polski*, pp. 106–107, 122). In June 1938 PPS declared its part in the collections for the Fundusz Obrony Narodowej and proposed the military training of workers; the authorities met it with suspicion (Żarnowski 1961, *Przegląd Historyczny*, p. 511, after a report for the General Inspectorate of 8 June 1938). A circular of the central committee of 7 April 1938 ordered the strengthening of the Akcja Socjalistyczna (p. 508). The attempts of the leadership of PPS to reach the general inspector failed (p. 517; Kołodziejczyk, p. 119). In September 1939 the command of the defence of Warsaw long distrusted the workers' battalions (Kołodziejczyk, pp. 120–121).
  - **The Fundusz Obrony Narodowej and Obrona Narodowa (high, Dziennik Ustaw; Margielewicz).** The fund, fed by gifts and bequests, was created by the decree of 9 April 1936 (Dz.U. 1936 nr 28 poz. 225). The volunteer battalions of Obrona Narodowa were formed beside units of the army after a decision of 5 December 1936; there were 82 battalions in August 1939 (Margielewicz, pp. 223–232).
  - **The plan „Zachód” (high, Wysocki; Gnat-Wieteska; Stawecki).** The work on the plan of a war with Germany began on 4 March 1939, the commanders of the armies received their tasks on 23 March 1939, and the plan was never written down as a whole (Stawecki 2014, pp. 65–66; Wysocki, pp. 223–224). The chief of the general staff feared that Germany would seize Danzig, Pomerania, the Poznań region and Silesia and that a new conference of the powers would then follow (Wysocki, p. 225). The west of the country was the base of mobilisation and of supplies (Wysocki, p. 228): 21 divisions and 6 cavalry brigades were mobilised on the left bank of the Vistula (Gnat-Wieteska, pp. 91–93). A front on the Vistula and the San would have been shorter by 200–300 km, but an army without motor transport could not have withdrawn to it in time (Gnat-Wieteska, pp. 91–92); the later phases, the retreat to the line of the rivers included, were foreseen but not prepared (Wysocki, pp. 231–232).
- **Gameplay simplification:** the cards say „sześcioletni plan rozbudowy”, „generalny inspektor sił zbrojnych, który zostanie wtedy naczelnym wodzem”, „część wyższych oficerów ostrzega” for the study of January 1938, „ochotnicze bataliony z obywateli, którzy nie odbywają służby” for Obrona Narodowa, „Milicja” for the Akcja Socjalistyczna as elsewhere in the game, and „ponad połowa wojska” for the forces mobilised west of the Vistula; no card gives a sum of money or a number of guns.
- **Alternate-history outcome:** none in this entry; the decisions of the cabinet are recorded in PL-CARDS-2.34.
- **Corrections of earlier notes:** the figure of 33.5% of the plan carried out by 1939, taken in the outline from a newspaper article, is not confirmed by the scholarly works read here (Deszczyński gives the sums above, about 40%; Wojtaszak cites an estimate of about 50% of the minimal state of equipment); the lack of corps and of army groups in the plan, listed in the outline as an open question, is confirmed by Kosiński (p. 23).
- **Unresolved research questions:** see PL-CARDS-2.34.

## PL-CARDS-2.33 — the alliance with Czechoslovakia, the call of Prague in September 1938 and the war of autumn 1938

- **Authority:** the user's order of 30 December 2026 to draft the plan of stage 7 of the outline of foreign policy (`docs/POLISH_FOREIGN_POLICY_OUTLINE.md`, its chapter 22) and his answers to the first version: „jesli sam nie zaproponowalismy sojuszu, praga powinna nam go sama zaproponowac imo jak mamy z nimi dobnre relacje i wczesniej sie ukladalismy tez”, „c1 B ale tyko jesli nie ma w nim nikogo na prawo od chadecji”, C2 A, C3 A, C4 B, C5 A, C6 A, C7 A, „"i doradź Pradze ustępstwa" -naklon Prage do ustepst”, and the order to correct one sentence of the card „Polacy za Olzą” and five sentences of the epilogues („popraw”, „popraw, walcza na slasku w celu...”, „popraw, zbyt sztampowe”); the second version was approved with „ok wdrażaj”. The earlier decisions P2 (hidden scales) and P3 (the war of 1938 ends the game with an epilogue of its own) of 29 December 2026 stand. The code was written by Claude Opus from the approved texts.
- **Source:** the facts behind the descriptions rest on the entry PL-PRAGUE-1933-38 below and on PL-FOREIGN-1936-39. Every option, every effect and every number is game content. Poland and Czechoslovakia never concluded an alliance, and no plan of an alliance with threatened Czechoslovakia was made in Warsaw in 1938; the whole path is alternate history.
- **Gameplay simplification (P):**
  - **Who takes this path.** A premier of PPS, or a cabinet led by the ludowcy in which nobody sits to the right of the Christian Democrats, with ministers of PPS or without them. To the right of the Christian Democrats the game counts the national democrats, the camp of the sanacja (BBWR, later OZN), the camp of the President that left it („Zjednoczenie Pracy i Demokracji”), the former Revolutionary Faction and the small lists that vote with the right; only the premier's party and the parties with ministers are checked, not those that merely support the cabinet. Nobody else ever concludes the alliance. Everything happens in chapter IV and never during a civil war or under a government of the revolution.
  - **The steps.** The ladder of 2.27 stays: the agreements of 1925, the cooperation of the staffs, the alliance, each one talk on the card „Sprawy zagraniczne” with its chance. The three earlier steps (the proposal of 1925, the joint plan of 1927, the pact of friendship of 1933) each add 15 points to the consent of Prague, as before. Talks on the alliance are open until August 1938.
  - **„Polacy za Olzą”.** A month after the staffs begin to cooperate the premier of PPS gets, once, a proposal of an accord: Polish schools kept by the state, Polish in the offices and self-government of the communes with a Polish majority, and both states promise not to change the border by force. Signing raises the agitation of the right (+3), adds 20 points to the consent of Prague to the alliance and 15 to the talks on the border of October 1938; rejecting lowers the agitation of the right (−2). Poland does not renounce Zaolzie (the outline, its section 19.13: the PPS itself wanted it).
  - **A friendly cabinet acts by itself.** Half a year after taking office a cabinet of the ludowcy without the right renews the cooperation of the staffs and signs the accord (a line of news).
  - **Prague proposes the alliance, April 1938.** After the Anschluss the Czechoslovak cabinet itself proposes an alliance when the accord is signed and the staffs have cooperated for at least a year (for a friendly cabinet: when both steps are done). A premier of PPS accepts or refuses; ministers of PPS in a friendly cabinet leave the decision to it, persuade it or threaten to leave (the rules of 2.27), and the cabinet itself means to accept in a quarter of the games; without ministers of PPS the same cabinet decides alone, with a line of news. A refused proposal closes the talks on the alliance.
  - **The alliance is always public** (decision C4 B): the trust of the West +5, the readiness of the army +3, and in chapter IV the agitation of the right +4 and, for a premier of PPS, the relation with the sanacja −4, explained on the card by the pact of Prague with Moscow.
  - **„Praga wzywa sojusznika”, September 1938.** A premier of PPS mobilises or refuses (credibility −5, the Left of PPS +6, the trust of the West −5, the International −5, the army's relation with PPS +5, the ladder back to 1). Ministers of PPS under another premier learn what the cabinet intends (it keeps the alliance with a chance of 50%, between 25% and 75% by the trust of the West) and leave the decision, persuade or threaten. PPS without ministers under a friendly cabinet declares that it will back the mobilisation (credibility +3) or demands that Poland not go to war without France (the Left +4, the International −3), which moves the chance of the cabinet by 15 points, or by 25 when the cabinet has no majority without the votes of PPS. Any other cabinet that inherited the alliance refuses by itself. There is no third answer (decision C5 A).
  - **The war.** Mobilisation means war: Hitler does not back down. The game ends with the settlement of September 1938 and the epilogue „Październik 1938” (decision P3). France moves with a chance of 10% at a trust of the West of 35 or less, one point more for each point above, at most 40%; then the outcome stays open. Otherwise Poland and Czechoslovakia lose within weeks and Berlin dictates the armistice. The readiness of the army (from 35) changes one sentence. The last paragraph follows the part PPS played (premier, ministers, ministers who tried to stop the mobilisation, opposition that backed it, opposition that demanded to wait for France). The three achievements of September 1939 are not earned; the new achievement „Dotrzymane słowo” is, when PPS did not oppose the mobilisation.
  - **Cards left without an answer.** As on the other foreign cards, a cabinet whose card PPS did not answer takes the course of history: the proposal of April lapses in May and the cabinet refuses Prague in September, without the costs of our own refusal. Only the card of the clubs differs: the friendly cabinet then decides by its own chance, and when it mobilises the epilogue says only that PPS returns to underground work.
  - **A threat that cannot fail.** By the rule of 2.27 a cabinet that has no majority without the votes of PPS always gives way to the threat of our ministers to leave it; on these two cards this lets the ministers of PPS force the alliance and the mobilisation, or stop them, at the price of the relation with the premier's party.
  - **Other texts that follow the new state.** The card „Sprawy zagraniczne” says „Z Czechosłowacją podpisaliśmy umowę o Polakach za Olzą” after the accord and „Z Czechosłowacją łączy nas sojusz obronny” after the alliance. When a cabinet without our premier signs the declaration with Hitler of 1934 while an alliance with Prague exists (possible since 2.27, very rare), the news and every result of the card add „Praga uznaje sojusz z Polską za zerwany.”
  - **„Zaolzie” afterwards.** An ultimatum of a premier of PPS after the signed accord costs more trust of the West and of the International, and after his refusal of September more credibility (−2); the talks on the border have 15 points more after the accord and 20 less after the refusal (decision C6 A).
- **Alternate-history outcome:** all of it. The accord on the Poles beyond the Olza, the proposal of Prague, the alliance, the call of September 1938, the war and both epilogues are the game's assumptions. The premise that Hitler would not have backed down, the German strike into Moravia from the south, the terms of the armistice and the Soviet demand for a passage through Poland are narrative, not history.
- **Departures from the text shown to the user (to be confirmed by him):** the first sentence of the card „Polacy za Olzą” says „o prawa języka polskiego” instead of „o język polski w urzędach”, because the source read confirms grievances about schools and language, not about offices; the card of April 1938 for our ministers says „z którym Polska podpisała umowę” instead of „z którym nasz rząd podpisał umowę”, because an earlier cabinet may have signed it, and the card of our premier says „od roku” instead of „od ponad roku” when the staffs have cooperated for exactly twelve months; the options of persuasion and of the threat name what follows (the agitation of the right after the alliance, the war after a mobilisation, the loss of credibility and the discontent of the Left after a mobilisation stopped by PPS), which the plan had not spelled out; the epilogue has a sixth last sentence, for a PPS that left the card of the clubs without an answer („Rząd podaje się do dymisji, zanim rozejm zostanie podpisany, a PPS wraca do konspiracji.”); the achievement „Dotrzymane słowo” stands in the group „Wrzesień 1939” of the achievements page.
- **Measurement (scripted campaigns, not history).** The 26 scripted campaigns of chapter I and the ten walks of chapters III–IV are identical to 2.32: the bots reject the accord, reject the proposal and refuse in September, and in no walk does a cabinet of the ludowcy without the right last six months, so none ends in October 1938. Two further walks through the whole engine with pinned rolls: a premier of PPS since November 1935 who gives every yearly foreign matter to Prague gets the cooperation of the staffs in November 1935, the card „Polacy za Olzą” in December 1935, the alliance in November 1936 and the call in September 1938, mobilises, and the game ends in October 1938 with the epilogue and the achievement; with the alliance refused twice the proposal of Prague comes in April 1938, he accepts it, refuses in September, gets „Zaolzie” in October and the game ends as usual in September 1939. By the rules, 300 seeds a row, a premier of PPS with the ladder at step 1 who talks with Prague every June, signs the accord, accepts the proposal and mobilises: starting in June 1935 the alliance by August 1938 in 87% of games (the formula gives 85%), 70% when he rejects the accord (69%), 97% with the three old steps (95%), 73% starting in June 1936 (70%), 39% starting in June 1937 (40%). On that course the trust of the West in September 1938 is 35, so France moves in about one war in ten (measured 8–10%); by the trust of the West: 35 or less 10% (measured 10.7%), 45 20% (18.7%), 55 30% (27.3%), 65 or more 40% (39.7%). Ministers of PPS in a cabinet of the ludowcy without the right, which itself renews the cooperation of the staffs and signs the accord in every game: persuading for the alliance and for the mobilisation at relations 30 / 50 / 70 gives the alliance in 50% / 62% / 79% of games and the war in 30% / 44% / 63%; leaving both decisions to the cabinet 26% and 11%; persuading against the alliance 14% and 6%; a threat to leave a cabinet that has no majority without PPS forces both in every game, and the same threat in September stops the mobilisation in every game. The same cabinet without ministers of PPS concludes the alliance in 26% of games; the war comes in 15% of all games when PPS declares its support and the cabinet needs our votes (14% when it has its own majority), in 4% when PPS demands to wait for France (7% with its own majority) and in 10% when PPS does not answer. Under a cabinet of the ludowcy with the national democrats, with or without ministers of PPS, and under the sanacja nothing of this happens (0% in 300 games each), and a sanacja that inherits the alliance refuses in September.
- **Unresolved research questions:** the content of the grievances of the Poles of Zaolzie in 1935–1938 and of the agreement of 1925 on their rights — TBD — historical research required (lead: J. Gruchała on Zaolzie, not read); the stance of the Polish right on Zaolzie in 1935–1937 („prawica żąda ziemi, a nie szkół” is a game effect, not a fact) — TBD — historical research required; whether Soviet help to Czechoslovakia under the pact of 1935 depended on France acting first (not found in the sources read here, so the epilogue says only that the Soviet Union protests) — TBD — historical research required; the strength of both armies in autumn 1938 (the epilogues give no numbers) — TBD — historical research required.

## PL-PRAGUE-1933-38 — Czechoslovakia and Poland in 1933–1938: the generals who wanted Poland, the pact with Moscow and September 1938

- **Category / period:** foreign policy, 1933–1938; Poland and Czechoslovakia.
- **Sources (accessed 30 December 2026):** M. K. Kamiński, „Beneš na przeszkodzie porozumienia z Polską w latach trzydziestych dwudziestego wieku”, *Dzieje Najnowsze* 46 (2014), no. 2, pp. 15–23 ([PDF, rcin.org.pl](https://www.rcin.org.pl//Content/47215/PDF/WA303_63621_A507-DN-R-46-2_Kaminski.pdf)), read in the text; M. Kornat, „Józef Beck a Czechosłowacja w roku 1938. Czy wchodziła w grę alternatywna opcja polityki polskiej?”, *Dzieje Najnowsze* 57 (2025), no. 2, pp. 105–123, DOI 10.12775/DN.2025.2.05 ([apcz.umk.pl](https://apcz.umk.pl/DN/article/view/65853)), read in the text; the English Wikipedia, „Trans-Olza” and „Munich Agreement”, read through a fetching tool that summarised parts of both pages (weak).
- **Historical fact:**
  - **Beneš and Beck, 3 February 1933 (high, Kamiński, p. 18).** At their meeting in Geneva Beneš proposed that neither state do anything in its foreign policy that could harm the other, and that they conclude a pact of perpetual friendship.
  - **The memorandum of General Bláha, March 1934 (high, Kamiński, pp. 19–20).** The head of the Military Office of the President of Czechoslovakia wrote to President Masaryk that the state of relations with Poland endangered the security of Czechoslovakia, and that only with the help of Poland could the Little Entente hold in the first, critical phase of a conflict. (Kamiński gives his first name as Silvestr.)
  - **The generals on 25 September 1938 (medium, Kamiński, pp. 22–23).** At a meeting of senior Czechoslovak officers the chief of the General Staff, General Krejčí, said several times that he had always held that a defence against Germany was possible only together with a Polish military action. The account comes from the memoirs of Prokop Drtina, a secretary of Beneš; it was an internal meeting, not a declaration to Poland.
  - **No plan in Warsaw (high, Kornat, p. 108).** No plan of action that assumed an alliance with threatened Czechoslovakia was made in Warsaw, in a broad or a narrow version.
  - **Supporters on both sides (medium, Kornat, p. 118).** The thesis of the command of the Czechoslovak army, that only together could the two states lean on the Sudetes and fight a coalition war against Germany, had supporters in the General Staff of the Polish armed forces too.
  - **The pact with Moscow (high, Kornat, p. 113).** Czechoslovakia and the Soviet Union signed a pact of mutual assistance on 16 May 1935; a Polish diplomat told the Czechoslovak envoy in September 1938 that without it the two states would have come to terms.
  - **September 1938 (high, Kornat, pp. 107, 119).** A letter of President Beneš to President Mościcki of 22 September, which allowed for a cession of territory, reached Warsaw only on 26 September; on 23 September the Soviet Union had threatened to denounce the non-aggression pact. By a note of 27 September Prague proposed talks within thirty days, and Beck rejected the offer.
  - **What the Polish command thought (high, Kornat, p. 114).** The chief of the General Staff, General Stachiewicz, wrote in his memoirs that a Polish intervention on the side of Czechoslovakia would have brought isolation and defeat in a clash with Germany.
  - **If France had moved (medium, Kornat, p. 112, after M. Zgórniak).** Had France come out in defence of Czechoslovakia, a complete turn of Polish policy against Germany seems highly probable; the Polish government would in no case have agreed to a passage of the Red Army.
  - **The fear of the Red Army (high, Kornat, p. 120).** Any attempt to carry out the Czechoslovak–Soviet pact threatened Poland with a passage of the Red Army through its territory.
  - **Zaolzie (weak, Wikipedia).** Cieszyn Silesia was divided in 1920 at the Spa Conference, with the border on the Olza; Polish deputies in the parliament of Czechoslovakia raised the matters of schools and of language, and Czech schools were built in communes that were almost wholly Polish. The censuses gave 68,034 Poles in 1921 and 76,230 in 1930, and estimates run from 110,000 to 140,000.
  - **The mobilisation (weak, Wikipedia).** Czechoslovakia decreed a general mobilisation on 23 September 1938; Britain and France demanded that it cede the districts with a German majority.
- **Gameplay simplification:** the card „Polacy za Olzą” says that part of Cieszyn Silesia beyond the Olza has belonged to Czechoslovakia since 1920 and that Polish deputies in Prague have for years demanded Polish schools and the rights of the Polish language; the card „Sojusz z Czechosłowacją” says that Prague is bound to Moscow by a pact of mutual assistance; the card „Praga wzywa sojusznika” says that Czechoslovakia has mobilised and that France and Britain press it to give way. No card gives a number or a name.
- **Alternate-history outcome:** none in this entry; the alliance and the war are recorded in PL-CARDS-2.33.
- **Unresolved research questions:** the first name of General Bláha (Silvestr in Kamiński; František in Kornat, p. 117) — TBD — historical research required; the partial mobilisation of Czechoslovakia of May 1938 (known here only from a search result, so no card mentions it) — TBD — historical research required.

## PL-CARDS-2.32 — the alliance with Hitler of the authoritarian right, the laws against the Jews and the epilogue of the pact

- **Authority:** the user's decisions of 30 December 2026 on the plan of the cards of the alliance with Hitler (`docs/POLISH_FOREIGN_POLICY_OUTLINE.md`, its chapter 21), in two rounds. To the first version: „tu nie podoba mi sie ze te dwa wybory sie zwajemnie wykluczja, moze jeden z nich mozna przeniesc na osobna karte?” (the general strike and the declaration of the opposition), „moze poskracajmy te opisy wyborow lekko”, „"Wojskowi przeciwni paktowi wiedzą odtąd, na kogo mogą liczyć." - co ma znaczyc to zdanie?”, on the laws against the Jews „moim zdaniem jak rzadzi prawica z dominacja endekow (nawet tych bardziej umiarkowanych) ta ustwa wciaz powinna by mozliwa”, on the card of the officers „dobra kata, brawo”, on the epilogue „"Wojna jeszcze nie wybucha"”, and „h1a / h2 a / h3a / h4a”. To the second version: „ok”. Earlier decisions: P4 of 29 December 2026 (only the extreme right may ally with Hitler) and U1 A of 30 December 2026 (the alliance gets a plan of its own). The code was written by Claude Opus from the approved texts; the review, the measurements and the corrections are of the main session.
- **Source:** the German proposal of 24 October 1938, the Anti-Comintern Pact and the stance of the national democrats rest on the entry PL-ANTICOMINTERN-1936-38 below. Every option, every effect and every number is game content. No Polish cabinet joined the Anti-Comintern Pact or gave up Danzig; the whole path is alternate history.
- **Gameplay simplification (P):**
  - **Who allies with Hitler.** Only a cabinet of the right that governs in an authoritarian way (`rightAuthoritarian`: the cabinet imposed by the nationalist coup, or a cabinet of the right after the young took over the party, the summary courts, the isolation camp, the national amendment, a rigged election of the President or its own electoral law), with PPS outside it. A premier of PPS never has this path. Because the card „Zmiany w środowisku ND” comes to every cabinet of the right in 1937–1938, this means in practice nearly every cabinet of the right that governed then.
  - **When and how often.** The cabinet decides in January 1939, at the demands of Hitler, once. The chance starts from 50% and stays between 15% and 80%: +10 points when the young lead the party or the cabinet comes from the coup; it rises with a low trust of the West and falls with strong unions, with the readiness of the army and with unrest in the streets. A cabinet that does not ally refuses as the sanacja did.
  - **What the alliance is.** Poland joins the Anti-Comintern Pact, Danzig is joined to Germany, a German motorway and railway are built across Pomerania, and Hitler guarantees the border and signs or extends the agreement on non-aggression for twenty-five years. The trust of the West falls by 25, production is slightly higher for half a year, democracy falls by 2. There is no further territorial demand: in June 1939 Hitler does not demand Pomerania. The pact reuses the record of the concessions of 2.31 with a mark of its own, so it switches off the same things: the British guarantee and the Air Defence Loan, the page „Hitler zrywa umowę”, the card „Ostatnie dni pokoju” and the card „Rząd Obrony Narodowej”.
  - **„Pakt z Hitlerem”, February 1939.** A declaration of the whole opposition, also with the national democrats who left the party (1 resource; credibility +3, the Left of PPS +4, the relation with the governing party −5, and 10 points more for the later strike and for the coup of the officers); a declaration only with the ludowcy and the centre that are outside the cabinet (1 resource; credibility +2, their relations +5, the governing party −5); or a statement of the parliamentary club (the discontent of every faction +4, credibility −3). The narrow declaration improves the relations but does not help the strike, and the broad one helps the strike and the coup but not the relations, so that each option says exactly what it does; the clause on those in power is left out when the premier has no recorded relation.
  - **„Gdańsk w rękach Niemiec”, March 1939.** A general strike against the pact (2 resources; the chance of the card „Sfałszowany wybór prezydenta” plus 5 points, plus 10 more after the declaration of the whole opposition, at most 75%; if it holds, the cabinet resigns and the pact is denounced; if the police break it, the unions lose reach and trust and the card „Robotnicy chcą chwycić za broń” may come under the relaxed rule of 2.31) or a refusal (the Left and the unionists of PPS +4). After the declaration of the whole opposition the option says that the chances are better thanks to it. The strike is a political strike, so it breaks the agreement with the Lewiatan. The strike and the declaration are on two cards by the user's wish, so that one does not exclude the other.
  - **„Ustawy przeciw Żydom”.** Once in a game, under a premier of the national democrats, whether the cabinet is authoritarian or not: without the alliance in May 1938 or, when the national democrats did not lead the cabinet then, in April 1939, with a chance of 50%; with the alliance in April 1939 for certain, and when the laws are in force since 1938 a line of news says that the cabinet sharpens them on the German model (democracy −1). The laws lower democracy by 2. The class unions refuse to expel the Jewish workers (1 resource; the Bund +10, the Jewish deputies +3, the Left −3, credibility +3, the reach of the unions −3, the agitation of the right +3) or PPS protests and the unions carry out the law (the Left +5, the Bund −10, the Jewish deputies −5, the reach of the unions −2, part of the Jewish workers stop voting for PPS).
  - **„Wojskowi przeciw paktowi”, June 1939, and „Przewrót wojskowych” a month later.** A group of senior officers prepares to overthrow the cabinet and asks PPS for a strike of the railwaymen on the day of the coup. PPS promises it (2 resources) or refuses (the Left −3). The chance of the coup is 30% without PPS, 10 to 25 points more with the strike, by the strength of the railway union, and 10 more after the declaration of the whole opposition. A coup that wins installs the Military Government already in the game, which denounces the pact; the relation of the army with PPS rises by 15 after our help and falls by 10 after our refusal. A coup that fails after our promise costs the unions reach and trust (−5 each). Unlike the coup of the military against a cabinet of PPS, this one does not change democracy, does not ban the Milicja and costs the party no members. When PPS does not answer the card, the officers act alone; a plot whose cabinet has already fallen, or that meets a civil war, is dropped; a coup whose page was not opened is settled at the end of August and told in the news of the month.
  - **The end of the pact.** The strike, the coup, a won czyn or any other change of cabinet ends it, also when the next cabinet is again one of the right: the rule of 2.31 that the successors do not continue is kept. Danzig is not recovered; the news of the month says that the pact was denounced and that Hitler broke the agreement on non-aggression, and Britain and France promise help with the weaker guarantee of 2.31.
  - **The epilogue.** When the cabinet of the pact still governs at the end of August 1939 and there is no civil war, the game ends with the epilogue „Wrzesień 1939” of the pact: the war does not break out yet, German military transports cross Poland, the cabinet announces that Polish divisions will stand at the front beside the Germans, the police close the premises of PPS and of the unions, and the party goes underground. The front is not named (decision H4 A). The three achievements of September 1939 are not earned in this ending; a strike that brings the cabinet of the pact down earns „Ani kroku dalej”.
- **Alternate-history outcome:** all of it. Poland rejected the German proposals, and the national democrats, as PL-ANTICOMINTERN-1936-38 records, opposed any rapprochement with Germany; the game therefore lets only a right that has already broken with the constitutional order, and in which the old leaders have lost the party, take this step, and has part of those old leaders leave and sign a declaration with the opposition. The breach with France, the German entry into Danzig, the laws against the Jews on the German model, the plot of the officers and the epilogue are the game's assumptions. The laws against the Jews under a cabinet of the national democrats without the alliance are an alternate-history outcome as well: no such laws were passed in Poland.
- **Measurement (scripted campaigns, not history).** The 26 scripted campaigns of chapter I are identical to 2.31. Of the ten walks of chapters III–IV nine are identical; in the walk under a cabinet of the right the card „Ustawy przeciw Żydom” comes in May 1938 and democracy ends at 0 instead of 2, with the same cabinets and the same ending; with the roll of the alliance pinned the same walk goes through the pages of the pact to the Military Government and the usual epilogue. The chance of the alliance in January 1939, at the trust of the West 20, the readiness of the army 31 and unrest 15: 44% for a right made authoritarian by its electoral law, 54% once the young lead the party or after the nationalist coup, 70% with weak unions and no Milicja, between 22.5% and 80% at the extremes, and 0 for a right that governs through the Sejm and for the sanacja. Over 300 seeds per row with the young in the cabinet the pact is signed in 54% of games. A passive player then meets the epilogue of the pact in 67% of them, and the officers win alone in 33%. A player who signs the declaration of the whole opposition, calls the strike and promises the railway strike brings the cabinet down by the strike in 65%, the officers win in 56% of the rest, and the epilogue of the pact is left in 16% of the games with the pact, 8% of all. With weak unions the strike holds in 26% and the epilogue of the pact comes in 36%. The chances at the start of chapter IV: the strike 47%, and 57% after the declaration of the whole opposition; the coup 30% without PPS, 47% with the railway strike and 57% with both. The card of the laws without the alliance comes in 53% of games under a premier of the national democrats, in 1938 or, when they take the cabinet later, in 1939, and never under another premier.
- **Unresolved research questions:** whether Germany ever offered Poland territory in the east in return for joining the pact (a promise of Soviet Ukraine is repeated in popular accounts; not confirmed in a source read here, so no card mentions it) — TBD — historical research required; what legislation against the Jews the Stronnictwo Narodowe and the camp of the government actually proposed in 1936–1939, as a pattern for the card of the laws — TBD — historical research required; how the army command would have answered an alliance with Germany — TBD — historical research required; the days on which Hungary, Manchukuo and Spain joined the pact in 1939 — not needed in the game; all numbers of this entry are a starting point for the measurements of the later stages.

## PL-ANTICOMINTERN-1936-38 — the Anti-Comintern Pact, the German proposal of 24 October 1938 and the national democrats on Germany

- **Category / period:** foreign policy, 1936–1939; the Polish right and Germany.
- **Sources (accessed 30 December 2026):** W. Suleja, „The last year of peace”, Przystanek Historia, Institute of National Remembrance ([przystanekhistoria.pl](https://przystanekhistoria.pl/pa2/tematy/english-content/95725,The-last-year-of-peace.html)), read in the text; T. Koziełło, „Trzecia Rzesza Niemiecka w poglądach Narodowej Demokracji”, *Annales Universitatis Mariae Curie-Skłodowska. Sectio K, Politologia* 12 (2005), pp. 125–142 ([PDF](https://bazhum.muzhp.pl/media/texts/annales-universitatis-mariae-curie-skodowska-sectio-k-politologia/2005-tom-12/annales_universitatis_mariae_curie_sklodowska_sectio_k_politologia-r2005-t12-s125-142.pdf)), read in the text; the English Wikipedia article „Anti-Comintern Pact”, read in part, for the two dates.
- **Historical fact:**
  - **The pact (medium, Wikipedia).** Germany and Japan signed the Anti-Comintern Pact, directed against the Communist International, on 25 November 1936; Italy joined on 6 November 1937. Hungary, Manchukuo and Spain joined in 1939 (the days were not read in the text).
  - **The proposal of 24 October 1938 (high, Suleja).** The German foreign minister demanded that Danzig return to the Reich and proposed an extraterritorial motorway connecting the Reich with East Prussia and a multi-track railway line; Poland was to be included in the Anti-Comintern Pact, and the Polish-German agreement was to be prolonged for 25 years with a consultative clause, with mutual guarantees of the borders. The demands were handed to the Polish ambassador again on 21 March 1939, and all of them were refused.
  - **The national democrats and Germany (high, Koziełło).** The national democrats held that the greatest threat to the independence of Poland were the imperialist aims of its western neighbour (p. 126). Even positive judgments of national socialism did not incline them to a rapprochement with Germany; judging the Anti-Comintern Pact, Stanisław Kozicki wrote in „Myśl Narodowa” of 28 November 1937 that Germany, brandishing anti-communist slogans, wanted to pursue its imperialist policy and draw Poland into the orbit of its influence, and that the pact was aimed not only at Bolshevism but at Russia, which went against the line of the national policy (p. 139).
- **Gameplay simplification:** the card „Pakt z Hitlerem” calls the pact an agreement of Germany, Japan and Italy against the Communist International and the Soviet Union, and says that for the old leaders of the national democrats Germany had always been the main enemy of Poland.
- **Alternate-history outcome:** none in this entry; the alliance itself is recorded in PL-CARDS-2.32.
- **Unresolved research questions:** who on the Polish right did favour an understanding with Hitler (the outline, its chapter 13, names two publicists and part of the conservatives only after descriptions in a search engine) — TBD — historical research required.

## PL-CARDS-2.31 — concessions to Hitler: the three steps of 1939, the strike in defence of Danzig and the epilogue of September 1939

- **Authority:** the user's decisions of 30 December 2026 on the plan of the cards of stage 6 (`docs/POLISH_FOREIGN_POLICY_OUTLINE.md`, its chapter 20), in four rounds. First: „1. git ale co sie dzieje jak nie mamy premiera a jestesmy w rzadzie? bo domyslam sie ze po prostu mozemy wyhsc z rzadu jak to bedzie mialo miejsce”, „moe przsuncy te karte na czerwiec 1939?”, „usun "a Gdańska już nie odzyskamy"”, „moze to we wrzesniu 1939”, „" a przez pomorze zbudowana zostanie.."”, the three answers of the cards for a PPS outside the cabinet („Ogłoś strajk powszechny w obronie Gdańska / Protestuj na wiecach i w prasie / przyjmij do wiadomosci, pokoj za wszelka cene”) and „u1 A / u2 A / u3 B / u4 A”. Second: „te proporcje sa dzienw, czemu inne niz prawicowe rzadu nie przyjmuja rzadan”, „usun "mówi, że"”, „bardzo slay opis, popraw go”, „generalniue nauzywasz potocznych slow takich hak "pyta", "mowi", "idzie" etc”, „tez nadurzywamy "premier" w znaczeniu "rzad"”. Third: „na t wlyw powinna miec nasza sila, nasze stosunki z nimi, niepokoj na ulicach etc, to nie powinno byc takie plaskie 20% imo”, „a moze wlasnie nie odzuci? co sie dzieje potem?”, „wgl czy jam my przyjmujemy rxadania to nasz rzad tez sie moze rospasc? imo powinie sie moc rozpasc”, „reszta ok”. Fourth: „wszystko git ale moze "koalicjanci opuszczają rząd na pewno" - moze nie na pewno ale prawdopodobnie”, „reszta ok, wdrazaj”. U1 A: this release holds the concessions only, and the alliance with Hitler gets a plan of its own. U2 A: after a cabinet with ministers of PPS gives up Danzig the relation of the army with PPS falls and a coup comes by chance; after Pomerania the military prepare it for certain. U3 B: a cabinet of others that gave up Danzig rolls once more in June and refuses by itself in half of the games. U4 A: the czyn after a broken strike in defence of Danzig or Pomerania needs neither radicalism nor militarism. The code was written by Claude Opus from the approved texts.
- **Source:** the demands of Hitler and the Germans in Prague rest on the entry PL-FOREIGN-1936-39, the cession of Klaipėda on the entry PL-KLAIPEDA-1939 below. Every option, every effect and every number is game content. Poland accepted none of the demands; the whole path of concessions is alternate history.
- **Gameplay simplification (P):**
  - **Three steps.** Danzig with the motorway and railway across Pomerania (January 1939), all of Pomerania (June 1939) and a cabinet agreed with Berlin (September 1939, told in the epilogue). After the first step the concessions can be stopped, after the second they cannot. The ladder `S.foreign.berlin` counts the steps.
  - **Who concedes.** A premier of PPS, by the choice of the player. Besides him any cabinet whose premier is neither of PPS nor of the sanacja: the right governing through the Sejm, the centre, a cabinet without a party and a military government. The sanacja never concedes, because it refused in fact. The authoritarian right and the cabinet of the nationalist coup wait for the plan of the alliance with Hitler. With the communists in the cabinet or behind it the options of accepting are closed.
  - **The chance that a cabinet of others accepts** starts from 20% and stays between 3% and 50%: it falls with strong unions and a strong Milicja, with good relations of PPS with the party of the premier (for a military government the relation of the army with PPS), with unrest in the streets and with the trust of the West. The rule in words: a cabinet gives way the more readily, the less it fears the reaction at home and the less it can count on allies. The direction of the unrest (the street is against concessions) is the reading of the implementer, shown to the user before the approval.
  - **„Żądania Hitlera”, January 1939.** A premier of PPS gets a third answer, „Przyjmij żądania”: west −15, PPS loses 2 points of voters, the discontent of every faction +6, credibility −5, the agitation of the right +6, the relation of the army with PPS −25, production +0.1 for half a year, the relation with every coalition partner −5. Ministers of PPS in a cabinet that intends to accept choose between „Zażądaj odmowy pod groźbą wyjścia z rządu” (a cabinet without a majority without PPS gives way with a chance from even to nearly certain, by the relation with the party of the premier; if it does not, it signs, PPS leaves and the cabinet falls) or, when the cabinet has a majority without PPS, „Wyjdź z rządu”, and „Pozostań w rządzie” (PPS shares the blame: 1 point of voters, the discontent of every faction +6, credibility −5, the relation of the army −25).
  - **„Rząd oddaje Gdańsk”, February 1939, and „Rząd oddaje Pomorze”, July 1939,** for a PPS without ministers: a general strike (2 resources; the chance of the card „Sfałszowany wybór prezydenta” plus 15 points, and 25 points in July; if it holds, the cabinet resigns and its successors refuse; if the police break it, the unions lose reach and trust and the card „Robotnicy chcą chwycić za broń” may come), a protest (credibility +3, the relation with the party of the premier −5) or „Przyjmij do wiadomości: pokój za wszelką cenę” (the relation +5, the discontent of every faction +4, credibility −3). A PPS that backs the cabinet from outside can also withdraw its support.
  - **„Hitler żąda Pomorza”, June 1939.** A premier of PPS, also one who took office after another cabinet gave up Danzig: „Odmów” (the weaker guarantee, the discontent of every faction −3, the agitation of the right −3, the relation of the army +15) or „Oddaj Pomorze” (west −15, production −0.3 to the end of the game, 3 points of voters, the discontent of every faction +8, the agitation of the right +6, the relation of the army −25 and the card „Wojskowi szykują zamach” in July for certain). A cabinet of others that gave up Danzig refuses by itself in half of the games; every successor of a cabinet that conceded refuses.
  - **Our own cabinet may fall apart.** After Danzig each coalition partner leaves with a chance from one in five to four in five, by its relation with PPS; after Pomerania with a chance from 60% to 95% (the user: „nie na pewno, ale prawdopodobnie”). A cabinet that lost its majority falls and a new one is formed in the usual way.
  - **What the path switches off.** While the cabinet that conceded governs: no British guarantee and no Air Defence Loan, no page „Hitler zrywa umowę”, no card „Ostatnie dni pokoju” and no card „Rząd Obrony Narodowej”. Once the concessions stop, Britain and France promise help with west +10 instead of +20.
  - **The epilogue.** When the cabinet that gave up Pomerania still governs at the end of August 1939, the game ends with the epilogue „Wrzesień 1939” of the concessions: Germany demands a cabinet agreed with Berlin, the cabinet resigns, the new one lets the German army march through Poland, there is no war, and PPS goes underground. After concessions that were stopped the usual epilogue gets one sentence on Danzig or Pomerania.
  - **Achievement** „Ani kroku dalej”: a premier of PPS refuses Pomerania after Danzig was given up, or our general strike in defence of Danzig or Pomerania holds.
  - **Details settled in the code and in its review.** A cabinet that signs in spite of the threat of our ministers falls at once, also after the reform of the constructive vote, as the option says. A card of our ministers left without an answer counts as staying in the cabinet, and a premier of PPS who does not answer in January keeps the demands secret. In the code the Military Government carries the mark of the sanacja, so the rule names it separately; a general strike that holds makes it resign as well. When the ludowcy sit in the cabinet that gave the land up, the sentence of the strike names the opposition instead of them. During a civil war the usual epilogue of the war holds, with the sentence on Pomerania. In the epilogue of the concessions the three achievements of September 1939 are not earned. The general strike counts as a political strike under the agreement with Lewiatan. When our premier refuses in June, the guarantee is given with the choice and the page of the month shows only the loan.
- **Alternate-history outcome:** all of it. Germany demanded Danzig and an extraterritorial road in October 1938, January 1939 and March 1939 and Poland refused each time; no Polish cabinet agreed to any of it, no demand for all of Pomerania was made in this form, and no cabinet was imposed by Berlin. The second and third step are modelled on what happened to Czechoslovakia between September 1938 and March 1939. What the army, the parties and the unions do after a concession is the game's assumption.
- **Measurement (scripted campaigns, not history).** The 26 scripted campaigns of chapter I and the ten walks of chapters III–IV are identical to 2.30: in the walks only a military government could give way in January 1939 (a chance of 28–31%), and the roll missed. The chance of a cabinet of others, in the state of the start of chapter IV with neutral relations (50), unrest 15 and trust of the West 35: 14%, because the unions of that state give a political strike 42%; 35% against weak unions without the Milicja and 7.5% against strong unions with a strong Milicja; 23% and 5% with a relation of 20 and 80; 20% and 4% with unrest 0 and 40; 24% and 4% with the trust of the West at 10 and 60; 17% for a military government; the bounds of 3% and 50% are reached only when every term points one way. Over 300 seeds a cabinet of the ludowcy without PPS gave up Danzig in 15% of the games and, of those, Pomerania in 57% when PPS only protested or accepted, so that 9% of the games ended with the epilogue of the concessions. When PPS called the general strike on both cards, the strike over Danzig held in 54% of the tries, the one over Pomerania in 8 of 10, and under 1% of the games ended with that epilogue. Against weak unions without the Milicja the cabinet gave way in 37% of the games, the strikes held in 25% and 24%, and 12% of the games ended with that epilogue. The threat of our ministers made the cabinet refuse in 50% of the tries with a relation of 30 or 50, in 67% with 70 and in 86% with 90; otherwise it signed and fell. A premier of PPS governing with the ludowcy and the NPR who accepted the demands lost at least one partner in 89% of the tries with relations of 50, and the cabinet fell at once in 65% (76% with relations of 30, 48% with 70); of the cabinets that survived and gave up Pomerania 79–94% fell. The monthly chance of the plot of the military rose from 2% to 7% after Danzig. Played month by month through the engine from December 1938 to September 1939 (six scenarios of six seeds, and three long walks under the Military Government with the roll pinned) every game reached its epilogue without a dead end. The numbers describe the scripts and the rules, not history.
- **Unresolved research questions:** how the leaders of the national democrats, of the ludowcy and of the army would have answered a cabinet that accepted the demands — TBD — historical research required; the stance of the Rada Naczelna of PPS of 25–26 February 1939 on concessions is recorded in the outline (its chapter 13) after a secondary account and is not yet in this register — TBD — historical research required; all numbers of this entry are a starting point for the measurements of the later stages.

## PL-KLAIPEDA-1939 — the German ultimatum to Lithuania and the cession of Klaipėda, March 1939

- **Category / period:** foreign policy of the neighbours of Poland, March 1939.
- **Sources (accessed 30 December 2026), both read in the text:** the telegram of the ambassador of the United States in France to the Secretary of State of 22 March 1939, *Foreign Relations of the United States, Diplomatic Papers, 1939, General*, vol. I, document 84 ([history.state.gov](https://history.state.gov/historicaldocuments/frus1939v01/d84)); M. Bertz, „Der Einmarsch ins Memelgebiet 1939”, LeMO, Deutsches Historisches Museum, Berlin, 2010 ([dhm.de](https://www.dhm.de/lemo/kapitel/ns-regime/aussenpolitik/einmarsch-ins-memelgebiet-1939)). The English Wikipedia article „1939 German ultimatum to Lithuania” served only as a pointer.
- **Historical fact:**
  - **The ultimatum (high for the demand, the telegram).** In the conversation of the foreign ministers of Germany and Lithuania in Berlin on 20 March 1939 the German side demanded that Lithuania cede the territory of Memel (Klaipėda) outright, asked for an answer by 24 March and said that otherwise the German army would occupy the territory at once. The printed telegram marks one word of the sentence with the date as uncertain. Lithuania notified Berlin of its acceptance in the evening of 21 March.
  - **The cession (medium for the day, Bertz).** The treaty on the return of the territory to Germany was signed on 23 March 1939, and units of the Wehrmacht moved in the same day after the Lithuanian troops and offices had left. The pointer gives the treaty as dated 22 March and signed in the night to 23 March; the day of the signature is not needed in the game.
- **Gameplay simplification:** the card „Hitler żąda Pomorza” says only that in the spring Hitler took Prague and took Klaipėda from Lithuania.
- **Alternate-history outcome:** none in this entry.
- **Unresolved research questions:** the exact day of the signature (22 or 23 March 1939) — TBD — historical research required.

## PL-CARDS-2.30 — foreign policy in chapter IV: the cards of 1936–1939, four pages of news from the world and the epilogue

- **Authority:** the user's decisions of 30 December 2026 on the third version of the plan of the cards of stage 4 (`docs/POLISH_FOREIGN_POLICY_OUTLINE.md`, its chapter 19), after the first version was rejected whole and the second carried a false sentence on the Rhineland: „generalnie nie musimy sie az tak scisle trymac zrodel”, the corrections of single sentences of the cards 1, 2, 4 and 5, „ale bez premiera: Przekonaj rzad, żeby przyjął komisję / Przekonaj rzad, żeby postawil ultimatum”, „dodaj Przekonaj rzad, żeby zajal zaolcie”, „"Napisz w „Robotniku”, że Zaolzie trzeba było odzyskać w zgodzie z Pragą" - usun wybor”, „strona informacyjna dla wszystkich - tez powinna byc zawsze strona informacyjna przy zajeciu sudet oraz anschussu uatri oraz dojsciu hitlera do wladzy w niemczech, oraz nadrenii”, the notes on the epilogue („usun "3 września" - nie potrzbujemy az tak szcaegolowych dat”, „wczesniej juz opracowalismy okej opis do deafultowego epilogu”), „r1 A / k1 A / k2 A / p1A”, then „"Przekonaj rząd, żeby trzymał Pragę za słowo" - ni e rozumiem tego wybor”, „ok ale to sie tylko pojawia kiedy polska zajmuje zaolnie”, „3 A” and „ok”. R1 A: no card on the Rhineland. K1 A: under another premier the third answer to the demands of Hitler is to reveal them in „Robotnik”. K2 A: the epilogue depends on the cards. P1 A: the Air Defence Loan is a sentence, not a card. 3 A: the option of accepting the demands of Hitler waits for stage 6, which follows this stage. The code was written by Claude Opus from the approved texts.
- **Source:** the facts rest on the entry PL-FOREIGN-1936-39 below. Every option, every effect and every number is game content; by the user's word the cards need not follow the sources closely, so their descriptions use general words where the entry below has the detail.
- **Gameplay simplification:**
  - **Common rules.** Who decides follows 2.27–2.29: a premier of PPS gets the full card. Under another premier, the sanacja included, the options speak of the cabinet and not of the premier, and on the cards „Na Kowno!” and „Zaolzie” PPS can move it both ways: „Zostaw decyzję rządowi”, „Przekonaj rząd, żeby…” towards the milder course (2 resources of the party, the chance of the common rule of 2.27), „Przekonaj rząd, żeby…” towards the course it intends anyway (free and certain; PPS shares the credit and the blame) and „Zagroź wyjściem z rządu…”. None of the cards comes during a civil war, under the government of a won revolution or while a cabinet is being formed; in a civil war and after a won revolution nothing of the Polish course happens at all.
  - **Four pages of news from the world**, each with three sentences and one button, changing nothing, for every player in every situation: „Hitler kanclerzem Niemiec” (II 1933, in chapter III), „Niemcy wracają nad Ren” (III 1936), „Austria przyłączona do Niemiec” (III 1938) and „Hitler zajmuje Sudety” (X 1938). In a month with a card the page comes first. A page that another event of its month pushed out (the strikes of March 1936 that PPS leads at once take the month) comes in the next month and only then closes.
  - **„Pożyczka z Francji”, IX 1936, only a premier of PPS.** Either answer: west +5 and the relation of the army with PPS +3. „Weź gotówkę na fabryki w kraju”: one unit of public works to the end of the chapter and army +5 from IX 1938. „Zamów broń we Francji”: west +3 more, army +3 at once and +5 in I 1939, unless Poland gave Prague an ultimatum before. A cabinet without our premier takes the loan itself (west +5, army +4) with a line „Zagranica:”.
  - **Spain, X 1936.** „Pomoc dla Hiszpanii” is a card of the party whenever the premier is not ours: „Rozpisz zbiórkę w związkach zawodowych” (1 resource; the Left −3, the International +3, the Church −3 and, by the rule of 1.79, the Christian Democrats by half of it) or „Nie mieszaj partii do tej wojny” (the Centre −2, the Left +4, a share of the workers who vote PPS goes over to the KPP). „Broń dla Hiszpanii” is a card of a premier of PPS whose cabinet is not one with the communists (that one keeps the card „Ochotnicy do Hiszpanii” of 2.22): „Sprzedaj Republice po cichu stary sprzęt” (budget +1, army +2; with a chance of one in three the sale comes out in the spring of 1937: west −3, the agitation of the right +3), „Wypowiedz umowę i sprzedaj Republice samoloty” (1 budget unit; the Left −4, the International +8, the Church −5, the agitation of the right +3, west −5) or „Dotrzymaj umowy” (the Left +4, the International −5). A cabinet without our premier sells on the quiet to both sides (army +2), without news.
  - **„Na Kowno!”, III 1938, with ministers of PPS, unless the border was opened in 1927.** A premier of PPS: „Postaw Litwie ultimatum” (west −5, the agitation of the right −3, the Left +4; Lithuania gives way at once) or „Przyjmij komisję i zaproponuj rozmowy” (1 resource; west +3, the Left −2, the agitation of the right +3; in June Lithuania agrees in half of the cases, the agitation of the right −2, or breaks off the talks, +2). Under another premier: leaving the decision (the ultimatum; the Left +3), persuading the cabinet to accept the commission, persuading it to give the ultimatum (the relation with the premier's side +3, the Left +5) or the threat. A cabinet without PPS gives the ultimatum (west −5) with a line „Zagranica:”.
  - **„Zaolzie”, X 1938, every game.** A premier of PPS: „Postaw ultimatum i zajmij Zaolzie” (west −10, the support of PPS +0.5, the agitation of the right −4, the Left +4; after arms were ordered in France the further deliveries stop) or „Rozmawiaj z Pragą o nowej granicy” (1 resource; west +3, the agitation of the right +3; the answer comes in January 1939 with a chance of 40% plus 15 points for each step of the ladder of Prague and for the pact of friendship: the communes with a Polish majority, or nothing, and then Germany takes Zaolzie in March 1939). Under another premier: leaving the decision (the ultimatum; the Left +3), persuading the cabinet to occupy Zaolzie (the support of PPS +0.3, the relation with the premier's side +3, the Left +5, the International −3), persuading it to talk, or the threat. Outside the cabinet the card comes after the cabinet has taken Zaolzie: „Poprowadź związki w pochodach na cześć wojska” (the support of PPS +0.3, the relation with the governing camp +5, the Left +4, the International −3) or „Potęp udział w rozbiorze Czechosłowacji” (the Left −4, the International +5, the support of PPS −0.5, the relation with the governing camp −6, and credibility +3 in May 1939). The censor takes the resolution off the papers only under the sanacja or under a right that governs in an authoritarian way; under any other cabinet „Robotnik” prints it on the front page. The sentence on the election of the Sejm shows only when the election is in the next month. When an earlier premier of PPS ordered the arms in France and another cabinet gave the ultimatum, the stop of the deliveries is told on the page of the result.
  - **„Żądania Hitlera”, I 1939, only with ministers of PPS.** A premier of PPS: „Powiadom Francję i Anglię” (west +5, production −0.1 for six months) or „Zachowaj żądania w tajemnicy” (in May 1939 west −5 and the agitation of the right +3). Under another premier: „Dochowaj tajemnicy”, „Przekonaj rząd, żeby powiadomił Francję i Anglię” or „Ujawnij żądania w »Robotniku«” (west +5, the same fall of production, credibility +5, the relation with the premier's side −10, and the premier removes our ministers unless he cannot govern without PPS). A cabinet without PPS keeps the secret (west −5 in May 1939).
  - **The spring of 1939** has no card: the month page of April 1939 says that Germany occupied Prague (and Zaolzie with it, when our talks ended in nothing), that Britain and France promised Poland help (west +20) and that the cabinet announced the Air Defence Loan (army +5).
  - **„Hitler zrywa umowę”, V 1939**, a page for every player; under it come the sentences on the hidden demands, on the stance of PPS on the declaration of 1934 (criticised in the Sejm: credibility +3; signed by our premier: −3) and on the condemnation of the taking of Zaolzie (credibility +3). When the declaration of 1934 was never signed, the page is called „Hitler żąda Gdańska”.
  - **„Ostatnie dni pokoju”, VIII 1939.** A premier of PPS: „Ogłoś mobilizację od razu” (army +4, west −4) or „Zaczekaj, jak proszą sojusznicy” (nothing changes). Everyone else reads a page.
  - **The epilogue.** With an army of 40 or more the paragraph on the defence speaks of stiff resistance and of two weeks before the tanks reach Warsaw. A new paragraph on the allies and the east stands before the paragraph on Warsaw: by the trust of the West (below 30, from 30, from 60) France and Britain hesitate long, declare war without moving, or strike in the west too weakly; then the Red Army marches in from the east. The epilogue of Soviet Poland is unchanged.
  - **The card „Sprawy zagraniczne”.** After an ultimatum over Zaolzie the talks with Prague are refused („Po ultimatum w sprawie Zaolzia Praga nie chce z nami rozmawiać.”), and from March 1939 as well („Czechosłowacji już nie ma: w Pradze rządzą Niemcy.”); the sentence of the description on the neighbours follows what happened to Zaolzie. An alliance with Prague made earlier on this card does not yet change the page on the Sudetenland or block the ultimatum (stage 7 of the outline).
  - **A game saved before 2.30** gets the historical course of its month: west 35 and army 29 from IX 1936, army 31 from X 1936, west 30 from III 1938, west 20 and Zaolzie from X 1938, west 40 and army 36 from III 1939, west 35 from V 1939.
- **Alternate-history outcome:** those of the entry PL-FOREIGN-1936-39.
- **Measurement (scripted campaigns, not history).** The bots as premier order the arms in France, sell the old stock on the quiet, give both ultimata, keep the demands secret and wait with the mobilisation; as a partner they leave the decision to the cabinet; outside the cabinet they call the collection. The 26 scripted campaigns of chapter I are identical to 2.29 in every recorded field. Of the ten walks of chapters III–IV one (the republic of councils that ends in the purge of April 1935) is identical and nine have 1 to 9 more pages and cards (the walk of chapter III in opposition 47 → 55, the walk with our premier and the ludowcy 22 → 31); the cabinets, the seats, democracy at the end and the version of the epilogue are the same everywhere, there is no error and no month gained a fourth card. The walker of these ten takes the first option where it has no preference, so as premier it takes the cash for the factories. The final poll of PPS: under the sanacja 13.2 → 12.4, of which −0.5 is the condemnation of Zaolzie and −0.3 the pulpit (the relation with the Church stood at 27 in these walks, the collection for Spain brought it to 24, below the threshold of 25, so the priests call not to vote for PPS in the three months before the election of November 1938; the same walk with „Nie mieszaj partii do tej wojny” and the marches ends at 13.4); under the right 15.5 → 15.0 (the condemnation; credibility +3 in May 1939 brings the achievement `credible`); after the czyn for a people's republic 8.4 → 8.7 (the marches); in the three walks with our premier 14.8 → 15.2, 15.3 → 15.8 and 15.5 → 16.1 (the unit of public works from the cash of the loan, about +0.1 from December 1936 with the agitation of the right lower by 2 through 1937, and the marches after Zaolzie, +0.3, under the military government that overthrew our cabinet earlier in 1938); in those three the relation of the army with PPS is 3 points higher (50 → 53, 40 → 43) and the summed monthly chance of a military coup lower (9.6 → 3.9, 44.0 → 41.1, 40.1 → 36.2). The player's scenarios, month by month from September 1936 to August 1939 from west 30 and army 25: a cabinet without PPS ends at west 35 and army 36, the ordinary epilogue, and so do ministers of PPS who leave every decision to the cabinet; ministers who win both threats and reveal the demands end at west 66 and army 36 (France strikes in the west, too weakly); our premier with the factories, the quiet sale, both ultimata, the secret and the early mobilisation ends at west 31 and army 41 (stiff resistance), with the arms from France, both talks successful, the allies informed and the early mobilisation at west 65 and army 44, with the agreement on Spain kept and the mobilisation delayed at west 69 and army 38, with open help for Spain, both ultimata and the secret at west 26 and army 39 (the allies hesitate long), and with the arms ordered in France and then the ultimatum to Prague at west 38 and army 35. So stiff resistance needs our premier, the loan well spent and the early mobilisation; the strike of France needs talks instead of ultimata and no secret; the hesitation of the allies needs open help for Spain on top of both ultimata and the secret.
- **Unresolved research questions:** those of the entry PL-FOREIGN-1936-39; the thresholds of the epilogue (army 40, west 30 and 60) are a starting point for the later stages of the outline.

## PL-FOREIGN-1936-39 — the Rhineland, the loan of Rambouillet, Spain, the ultimatum to Lithuania, Zaolzie, the demands of Hitler and the last months of peace

- **Category / period:** foreign policy of the Republic, 1936–1939.
- **Sources (accessed 29–30 December 2026).** Read in the text on 30 December 2026: P. Stawecki, „Pożyczka francuska z 1936 r.”, *Kwartalnik Historyczny* 74 (1967) nr 1, pp. 49–68; W. Mazur, on the loan of Rambouillet, *Przegląd Historyczno-Wojskowy* 2013 nr 2, pp. 29–52; A. Davion in *Krakowskie Studia Międzynarodowe* 2022 nr 2, pp. 103–105; J. Kabaciński, on the sales of Polish arms to Spain, *Przegląd Historyczno-Wojskowy* 2013 nr 3, pp. 31–56; D. Zalega, doctoral dissertation, University of Silesia 2022, pp. 97–118 and 200; R. Vitas, „The Polish–Lithuanian Crisis of 1938”, *Lituanus* 30 (1984) nr 2 ([lituanus.org](https://www.lituanus.org/wp-content/uploads/2025/01/3-The-Polish-Lithuanian-Crisis-of-1938.pdf)); M. Kornat, *Poland and the Origins of the Second World War*, 2021, pp. 143–144, 243–246, 288–289 ([library.oapen.org](https://library.oapen.org/bitstream/20.500.12657/89766/1/9783631840511.pdf)); J. Żarnowski, „Polska Partia Socjalistyczna w przededniu II wojny światowej”, *Przegląd Historyczny* 1961 nr 3, pp. 508–517; P. Zielony on the mobilisation of August 1939 (przystanekhistoria.pl); L. Krzyżanowski on the Air Defence Loan, *Czasopismo Prawno-Historyczne* 2025 nr 1, pp. 168–171. Taken from the list of 29 December 2026 without a second reading (outline of foreign policy, its chapter 19.15): the Polish White Book, the French Yellow Book and the British Blue Book, FRUS 1936 and 1939, J. Pietrzak (2016), W. Turek in *Dzieje Najnowsze* 45 (2013) nr 1, W. A. Allen in *Materiały i Studia NBP* 328 (2020), D. Miszewski (2018) and scans of „Robotnik” of 10 March, 14 August and 8 September 1936.
- **Historical fact:**
  - **The Rhineland (high, Stawecki, Davion).** German troops entered the demilitarised Rhineland on 7 March 1936. The same day the Polish foreign minister summoned the French ambassador, assured him of fidelity to the alliance and proposed close contact; the telegram answering the question of Paris said that Poland would honour its signature in case of an attack on France in the conditions that make the *casus foederis*. France took the matter to the League of Nations, where Poland voted for the resolution condemning Germany; Britain and Belgium treated the move as symbolic. France did not ask whether it could count on Poland in an attack on Germany.
  - **The loan of Rambouillet (high, Mazur, Stawecki).** The Polish note of 21 August 1936 asked for 2.5 billion francs: 800 million in goods bought in France and 1.7 billion in cash for the creation and development of an arms industry, „the result of the geographical position of Poland in time of war”. The French side was reluctant to give cash. The agreement initialled at Rambouillet on 6 September 1936 gave 2 billion francs (2.6 billion after the devaluation), of which 1 billion as a credit in material; by September 1939 the cash part was carried out in full and the credit in material in 13–15%. The Polish attaché in Paris named in March 1938 the disappointed French hopes for an accord of Poland with Czechoslovakia and for the Eastern Pact as the main reason of the delays. At Rambouillet the French premier asked whether French arms might be used against Czechoslovakia; the Polish ambassador answered that the alliance of 1921 must suffice.
  - **Spain (high, Kabaciński, Zalega).** PPS and the KPP stood for the Republic, the nationalists and the Catholic and conservative circles for the rebels. Poland joined the agreement on non-intervention and yet sold arms to both sides through the state export syndicate under the control of the army: 190 million złotych in 1936–1938, mostly obsolete stock, under the papers of other states. In the first days the Republic asked for fifteen P.24 fighters and offered gold; Warsaw answered evasively. On 15 August 1936 the central commission of the class unions, answering the appeal of the Socialist and the Trade Union Internationals, called for collections for the families of the fallen; about 79 thousand złotych came in by the end of 1938. The collections were allowed among the members of the unions and prosecuted when public. In 1937 PPS and the unions warned against cooperation with the communists, who ran an illegal collection and recruitment of their own.
  - **The ultimatum to Lithuania (high, Vitas).** A Polish soldier of the Border Protection Corps was mortally wounded on 11 March 1938. Demonstrations in Warsaw, Wilno and other cities called for a march on Kaunas. In the night of 14 to 15 March Lithuania proposed a mixed commission through the French envoy. The ultimatum of 17 March demanded only diplomatic relations, within 48 hours; the deputy premier opposed it. Britain deplored the ultimatum and with France advised Lithuania to accept, which it did on 19 March. „Robotnik” judged the ultimatum negatively but mildly and welcomed the relations (Żarnowski).
  - **Zaolzie (high, Kornat, Żarnowski).** The letter of the President of Czechoslovakia of 22 September 1938 promised a rectification of the border; the map of the German demands of Godesberg included Bohumín. The ultimatum, approved on 30 September against the opposition of the deputy premier, was delivered before midnight; the French foreign minister called it unacceptable. Before it the Supreme Council and the press of PPS attacked the anti-Czech course of the cabinet and called for an amicable settlement; after it „Robotnik” expressed satisfaction, criticised the conduct and called for support of Czechoslovakia against Germany, and on 4 October the executive of the party resolved that all of Silesia should return to Poland.
  - **The demands of Hitler (high, Kornat).** On 24 October 1938 the German foreign minister put to the Polish ambassador the return of Danzig to the Reich and an extraterritorial motorway and railway across Pomerania, in return for a prolongation of the declaration of 1934; the demands were repeated in November 1938 and in January 1939. The Polish foreign minister concealed them from the allies, and London suspected a secret agreement. Kornat judges that the concealment helped Poland.
  - **The spring of 1939 (high).** German troops occupied Prague on 15 March 1939. Britain announced its guarantee on 31 March. The decree on the Air Defence Loan is of 28 March 1939; PPS and the class unions sent delegates to its committee (Żarnowski). Hitler denounced the declaration of 1934 on 28 April, and the foreign minister answered in the Sejm on 5 May; „Robotnik” wrote that this was the stance of PPS.
  - **August 1939 (high, Zielony, Żarnowski).** The pact of non-aggression of Germany and the Soviet Union of 23 August 1939 was public; its protocol was secret. General mobilisation was decided on 29 August, withdrawn the same day on the intervention of France and Britain and ordered again on 30 August; on the morning of 1 September it was carried out in about two thirds. PPS and the unions issued an appeal on 30 August; the attempts of the party to cooperate with the commander-in-chief failed.
- **Alternate-history outcome:** a premier of PPS who orders the arms of the loan in France, denounces the agreement on non-intervention or keeps it, accepts the Lithuanian commission, talks with Prague instead of giving an ultimatum, informs the allies of the demands of Hitler or mobilises a day earlier; a cabinet persuaded or forced to any of these by the ministers of PPS; ministers of PPS who reveal the demands in „Robotnik”; a party that marches in honour of the army after Zaolzie or condemns the taking outright; the exposure of the Spanish sales; the stop of the French deliveries as a direct answer to an ultimatum to Prague.
- **Unresolved research questions:** when the whole cabinet learned of the demands of Hitler — TBD — historical research required; the number of Poles in Zaolzie (120 thousand by one author, 76 thousand by the Czechoslovak census of 1930) — TBD; the day on which Poland joined the agreement on non-intervention (27 August 1936 only by Wikipedia) — TBD; a proposal of the KPP to PPS of joint action for Spain and any part of PPS in the passage of volunteers — not found; the stance of PPS on the loan of Rambouillet itself — not found; the sentence of the card „Na Kowno!” that there were no legations, trains or post rests on general knowledge (Vitas confirms the lack of diplomatic relations).

## PL-CARDS-2.29 — foreign policy in chapter III: five events of 1932–1934

- **Authority:** the user's decisions of 29 December 2026 on the plan of the cards of stage 3 (`docs/POLISH_FOREIGN_POLICY_OUTLINE.md`, its chapter 18): „1 ok / 2 / "Praga proponuje przyjaźń". - popraw to inny tytul / "został Hitler" - Adolf Hitler Zostal Kanclerzem Niemiec / 3 ok / 4 ok / 5 ok / n1 A / n2 A / n3 A / n4 A / niech opos wdraza”. N1 A: outside a cabinet led by PPS the pact with Moscow is a page of information with one button. N2 A: outside the cabinet PPS takes a stance on the declaration with Germany in the Sejm. N3 A: outside the cabinet the minorities treaty and the Eastern Pact are lines of news only. N4 A: the card of Prague has two options. The second card got the title „Pakt przyjaźni z Czechosłowacją” and opens with the sentence „Adolf Hitler został kanclerzem Niemiec.” The code was written by Claude Opus from the approved texts.
- **Source:** the facts rest on the entry PL-FOREIGN-1932-34 below. Every option, every effect and every number is game content.
- **Gameplay simplification (P):**
  - **Common rules.** Five events of chapter III, each once and without the month's action. Who decides follows 2.27–2.28: a premier of PPS gets the full card; ministers of PPS under another premier, the sanacja included, read what he intends and choose „Zostaw decyzję premierowi”, „Przekonaj premiera…” (2 resources of the party; the chance is the relation with his party, or with the sanacja, clipped to 10–90%, and 50% with a non-party premier) or „Zagroź wyjściem z rządu…” (the rules of 2.27 and, before a cabinet of the sanacja, of 2.28). None of the five comes during a civil war, under the government of a won revolution or while a cabinet is being formed. In a civil war and after a won revolution nothing of this entry happens at all; while a cabinet is being formed the historical course holds.
  - **State.** `S.foreign` has one new field, `prague_friendship`. A game that meets the module later gets the historical course of its month: Moscow step 1 and west 43 from VIII 1932, west 38 and Prague step 1 from II 1934, west 35 from IX 1934, west 30 from X 1934.
  - **„Pakt o nieagresji z Moskwą”, VIII 1932, only while Moscow stands at step 0 (the pact was not signed earlier on the card „Sprawy zagraniczne”).** With a premier of PPS: „Podpisz pakt” gives Moscow step 1, west −2, violence −2 and the KPP +3, without the cost and without the penalties with the National Democrats and Piłsudski that the same pact carries on the card „Sprawy zagraniczne”; „Zaczekaj na Rumunię” gives west +2 and counts as the first talk with Moscow, so the pact can still be signed on that card. In every other game (N1 A) the page informs that the pact has been signed and has one button, „Dalej”: Moscow step 1, west −2.
  - **„Pakt przyjaźni z Czechosłowacją”, II 1933, only with ministers of PPS and while there is no alliance with Prague (below step 3).** With a premier of PPS: „Podpisz pakt przyjaźni” gives west +2 and 15 points more to the chance of the defensive alliance with Prague on the card „Sprawy zagraniczne”, and costs the National Democrats −3 and Piłsudski −3 (when he lives, the game counts a relation with him and the cabinet is not his); „Odpowiedz wymijająco” changes nothing. Under another premier, who intends to evade, a persuasion or a threat that succeeds gives the pact (west +2 and the 15 points) without the two penalties. Outside the cabinet there is no card: the page of March 1933 carries the line that Prague proposed a pact of friendship and the cabinet evaded.
  - **„Umowa z Hitlerem”, II 1934, in every game.** With a premier of PPS: „Podpisz deklarację” gives west −5 and production 0.1 higher for twelve months, and costs the Socialist International −5 and the discontent of the Left of PPS +4; the ladder of Prague does not fall. „Odrzuć propozycję” gives west +5. Under another premier, who intends to sign: „Zostaw decyzję premierowi” lets the cabinet sign (west −5, the same production, Prague down to step 1) and raises the discontent of the Left by 3; a persuasion or a threat that succeeds makes the cabinet reject the proposal (west +5); after one that fails the cabinet signs, without the discontent of the Left. Outside the cabinet (N2 A) the cabinet signs and PPS answers in the Sejm: „Skrytykuj umowę w Sejmie” (the discontent of the Left −3, the International +3, the relation with the governing camp −3) or „Nie zabieraj głosu” (the discontent of the Left +3). When PPS cannot speak in the Sejm (a cabinet imposed by a coup, a dissolved Sejm before its election, no deputies of PPS) the page only informs. The effects on the Left hold only while the Left is in the party.
  - **„Liga Narodów i mniejszości”, IX 1934, only with ministers of PPS.** With a premier of PPS: „Zostaw traktat w mocy” changes nothing; „Odmów Lidze kontroli” gives west −3 and the agitation of the right −2, and costs the two clubs of the minorities −4 each and the trust of the national minorities in PPS −3. Under another premier, who intends to refuse the control: „Zostaw decyzję premierowi” gives west −3 and costs the two clubs −2 each; a persuasion or a threat that succeeds leaves the treaty in force; after one that fails the cabinet refuses (west −3) without the cost with the clubs. Outside the cabinet (N3 A) the page of October 1934 carries the news, with west −3.
  - **„Pakt wschodni”, X 1934, only with ministers of PPS.** With a premier of PPS: „Przystąp do paktu” gives west +5 and the KPP +3, and costs the National Democrats −5, Piłsudski −4 (on the conditions above) and the agitation of the right +2; „Odmów” gives west −5. Under another premier, who intends to refuse: „Zostaw decyzję premierowi” gives west −5; a persuasion or a threat that succeeds gives west +5 and the agitation of the right +2; after one that fails the cabinet refuses (west −5). Outside the cabinet (N3 A) the page of November 1934 carries the news, with west −5.
  - **Without PPS.** A cabinet without ministers of PPS follows the historical course: the pact with Moscow (unless signed earlier), an evasive answer to Prague, the declaration with Germany with its year of higher production and the fall of Prague to step 1, the refusal of the control of the League and the refusal of the Eastern Pact; in a game in which PPS never governed, west falls from 45 to 43, 38, 35 and 30.
  - **What the simplifications leave out.** The cards come in the month after the signature (the pact of 25 July 1932 in August, the declaration of 26 January 1934 in February, the Polish note of 27 September 1934 on the Eastern Pact in October). The card of Prague treats the words of Beneš of 3 February 1933, which he called thinking aloud, as a proposal that the cabinet may sign; a draft treaty came only in January 1934. The statement of Geneva was no formal denunciation of the treaty of 1919, and the card calls it a refusal of the control of the League. In the economy of the game the effects of the customs war end in July 1926, so the declaration ends nothing there: it gives a year of production 0.1 higher, the size of the trade agreement of the card „Sprawy zagraniczne” for twice its time. A premier of PPS who joins the Eastern Pact changes nothing in its fate: without Germany the pact does not come about, and only Paris remembers the answer.
- **Alternate-history outcome:** those of the entry PL-FOREIGN-1932-34.
- **Measurement (scripted campaigns, not history).** The bots take the course of the cabinet (as premier they sign with Moscow, evade Prague, reject the proposal of Hitler, leave the treaty in force and refuse the Eastern Pact; as a partner they leave the decision to the premier) and outside the cabinet they criticise the declaration in the Sejm. The 26 scripted campaigns of chapter I are identical to 2.28 in every recorded field. Of the ten walks of chapters III–IV the four after a czyn rewolucyjny are identical to 2.28, and six differ slightly: the walk of chapter III in opposition has two more pages (the pact with Moscow in August 1932, the declaration in February 1934), the cabinets, the seats and democracy at the end are the same everywhere, and the final poll of PPS moves by −0.2 to +0.3 points. The cause is the year of higher production: the generated start of chapter IV has unemployment of 23.5% instead of 23.9%, and in the three walks with a cabinet of PPS in chapter IV it falls below 20%, the threshold of the rule of 2.02 by which the right gathers its forces, some months earlier, so the agitation of the right is lower in 1937 (12 instead of 14 in January and 6 instead of 12 in July in the walk of the workers' front); a rerun of two of these walks with unemployment raised by 0.4 points at the start gave the values of 2.28 again. The first build gave production 0.2 higher; it was halved after the walks, which then showed unemployment of 23.1% and polls up to 0.6 points apart. In the scripted chapter III, ministers of PPS placed in the cabinet of the sanacja persuade its premier with a chance of 17–20% (the relation with the Bloc after years in opposition) and threaten him with a chance of 48–50%; a premier of PPS who signs the declaration has, a year later, unemployment 0.4 points lower and west 10 points lower than one who rejects it.
- **Unresolved research questions:** those of the entry PL-FOREIGN-1932-34; the numbers of this entry are a starting point for the measurements of the later stages.

## PL-FOREIGN-1932-34 — the pact with Moscow, the proposal of Prague, the declaration with Germany, the minorities treaty and the Eastern Pact

- **Category / period:** foreign policy of the Republic, 1932–1935.
- **Sources (accessed 29 December 2026), read in the text unless marked otherwise:**
  - **The pact of 1932.** The text in *Dziennik Ustaw* 1932 nr 115 poz. 951–953 ([api.sejm.gov.pl](https://api.sejm.gov.pl/eli/acts/DU/1932/951/text.pdf)) and the protocol of 1934 in *Dziennik Ustaw* 1934 nr 53 poz. 487 ([api.sejm.gov.pl](https://api.sejm.gov.pl/eli/acts/DU/1934/487/text.pdf)); M. Gmurczyk-Wrońska, „Negocjacje polsko–sowieckie o pakt o nieagresji w roku 1927 i w latach 1931–1932”, *Dzieje Najnowsze* 44 (2012) nr 3 ([rcin.org.pl](https://rcin.org.pl//Content/48193/PDF/WA303_65032_A507-DN-R-44-3_Gmurczyk.pdf)); H. Walczak, „Polska a sprawa rumuńsko-sowieckiego paktu o nieagresji w latach 1931–1932 (2)”, *Studia z Dziejów Rosji i Europy Środkowo-Wschodniej* 50 (2015) z. 1 ([bibliotekanauki.pl](https://bibliotekanauki.pl/articles/654030.pdf)); M. Kornat, „Opinie kierownictwa polskiej dyplomacji o politycznych celach państwa sowieckiego (1921–1932)” ([rcin.org.pl](https://rcin.org.pl//Content/242521/WA303_279279_II16453_Kornat.pdf)); Z. Białobłocki, „Stosunki dyplomatyczne Polski i ZSRR 1933–1934”, *Studia Podlaskie* 9 (1999) ([repozytorium.uwb.edu.pl](https://repozytorium.uwb.edu.pl/jspui/bitstream/11320/4010/1/Studia_Podlaskie_9_Bialoblocki.pdf)); „Naprzód” of 26–31 July 1932 in the Jagiellonian Digital Library ([jbc.bj.uj.edu.pl](https://jbc.bj.uj.edu.pl/Content/358271)).
  - **Prague, 1933–1934.** J. Tomaszewski, J. Valenta, „Polska wobec Czechosłowacji w 1933 roku”, *Przegląd Historyczny* 70 (1979) nr 4, pp. 695–721 ([bazhum.muzhp.pl](https://bazhum.muzhp.pl/media/texts/przeglad-historyczny/1979-tom-70-numer-4/przeglad_historyczny-r1979-t70-n4-s695-721.pdf)); W. Balcerak, „Legenda bez pokrycia”, *Studia z Dziejów ZSRR i Europy Środkowej* IX (1973), pp. 201–206 ([rcin.org.pl](https://rcin.org.pl//Content/46025/PDF/WA303_57769_A453-SzDZ-R-9_Balcerak.pdf)); M. K. Kamiński in *Dzieje Najnowsze* 46 (2014) nr 2 ([rcin.org.pl](https://www.rcin.org.pl//Content/47215/PDF/WA303_63621_A507-DN-R-46-2_Kaminski.pdf)) and 44 (2012) nr 3, pp. 53–57 ([rcin.org.pl](https://rcin.org.pl//Content/48196/PDF/WA303_65034_A507-DN-R-44-3_Kaminski.pdf)).
  - **The declaration of 1934.** The text in *Dziennik Ustaw* 1934 nr 16 poz. 124 ([eli.gov.pl](https://eli.gov.pl/eli/DU/1934/124/ogl)) and the record of the economic protocol of 7 March 1934, *Dziennik Ustaw* 1935 poz. 603 ([eli.gov.pl](https://eli.gov.pl/eli/DU/1935/603/ogl)); M. Przegiętka for the Institute of National Remembrance ([przystanekhistoria.pl](https://przystanekhistoria.pl/pa2/tematy/jozef-beck/78854,Z-Polska-malzenstwo-z-rozsadku-a-nie-z-milosci.html)); M. Kornat for PAP ([dzieje.pl](https://dzieje.pl/wiadomosci/90-lat-temu-podpisano-uklad-o-niestosowaniu-agresji-pomiedzy-polska-iii-rzesza)); W. Wojdyło, „Prasa Narodowej Demokracji wobec polityki Niemiec… 1918–1939”, pp. 259–261 (repository of the University of Białystok, item 11320/6148); J. Żarnowski, „Polska Partia Socjalistyczna w latach 1935–1936”, *Najnowsze Dzieje Polski 1914–1939* III (1960), pp. 115–116, 152–154 ([rcin.org.pl](https://rcin.org.pl/ihpan//Content/44645/PDF/WA303_59789_A288-3-1960-NDP14-39_Zarnowski.pdf)); M. Margielewicz in *Wieki Stare i Nowe*, pp. 273–275 ([journals.us.edu.pl](https://journals.us.edu.pl/index.php/WSN/article/view/20323/15833)); the German Historical Museum on the leaving of the League ([dhm.de](https://www.dhm.de/lemo/kapitel/ns-regime/aussenpolitik/austritt-aus-dem-voelkerbund)). **Seen only as an abstract and a search description:** L. Chmielewska, „Hitlerowska polityka zagraniczna w świetle publicystyki Kazimierza Czapińskiego (1933–1939)”, *Acta Universitatis Lodziensis. Folia Historica* 76 (2003), pp. 165–193 ([czasopisma.uni.lodz.pl](https://czasopisma.uni.lodz.pl/historica/article/view/20523)).
  - **The minorities treaty, 1934.** J. Żarnowski, „Le système de protection des minorités et la Pologne”, *Acta Poloniae Historica*, pp. 111–123 ([rcin.org.pl](https://rcin.org.pl//Content/31849/PDF/WA303_50509_1985-52_APH_05_o.pdf)); K. Kania, „Edward Raczyński – Stały Delegat RP przy Lidze Narodów (1932–1934)”, *Res Historica* 31 (2011), pp. 173–174 ([bazhum.muzhp.pl](https://bazhum.muzhp.pl/media/texts/res-historica/2011-tom-31/res_historica-r2011-t31-s165-175.pdf)); Hansard, House of Commons, 14 and 27 November 1934 ([api.parliament.uk](https://api.parliament.uk/historic-hansard/commons/1934/nov/14/treatment-of-minorities)); dispatches of the Jewish Telegraphic Agency of 16 and 25 September 1934 ([jta.org](https://www.jta.org/archive/an-infringement-on-treaties-deputies-club-president-says)); J. Żyndul's review of the dissertation of K. Czechowska ([wnh.umk.pl](https://www.wnh.umk.pl/panel/wp-content/uploads/Czechowska-recenzja-Zyndul.pdf)).
  - **The Eastern Pact.** S. Pilarski, „Why did Poland reject the draft of the Eastern Pact?”, Institute of National Remembrance, 4 March 2021 ([eng.ipn.gov.pl](https://eng.ipn.gov.pl/en/digital-resources/articles/7162,Why-did-Poland-reject-the-draft-of-the-Eastern-Pact.html)); D. Jeziorny, „British Diplomacy and the Eastern Pact on Mutual Assistance (1934)”, *Acta Poloniae Historica* 113 (2016) ([aph-ihpan.edu.pl](https://www.aph-ihpan.edu.pl/images/APH113/APH113_10_Jeziorny.pdf)); F. Dessberg in *Krakowskie Studia Międzynarodowe* 19 (2022) nr 2 ([ksm.ka.edu.pl](https://ksm.ka.edu.pl/tresc/2022-2/krakowskie-studia-miedzynarodowe-2022-nr2-dessberg.pdf)); „Naprzód” nr 224 of 4 October 1934 ([jbc.bj.uj.edu.pl](https://jbc.bj.uj.edu.pl/Content/674096)) and nr 158 of 17 July 1934 ([jbc.bj.uj.edu.pl](https://jbc.bj.uj.edu.pl/Content/674032)).
- **Historical fact:**
  - **The pact of non-aggression with the Soviet Union (high).** The formal negotiations ran from 23 November 1931; the text was initialled on 25 January 1932 and signed in Moscow on 25 July 1932 by Stanisław Patek and Nikolai Krestinsky. Both states renounced war against each other, undertook to give no help to a state that attacks the other, and agreed on a term of three years with automatic prolongation. The ratifications were exchanged in Warsaw on 23 December 1932, and the protocol of 5 May 1934 prolonged the pact until 31 December 1945. Piłsudski wanted the east secured in order to settle the relations with Germany (Kornat).
  - **France and Romania (high, Gmurczyk-Wrońska, Walczak).** The signature was received badly by the allies of Poland, Romania and France. The talks of Romania with the Soviet Union broke down over Bessarabia in January 1932. Bucharest held Poland to the declaration of the foreign minister of 9 July 1932 that Poland would not ratify before a Soviet–Romanian pact; Poland ratified on 26 November 1932 after declaring its disinterest, and Romania signed no pact then. France signed its own pact with the Soviet Union on 29 November 1932.
  - **The proposal of Prague (high, Tomaszewski–Valenta, Kamiński).** On 3 February 1933 in Geneva Edvard Beneš put to Józef Beck, as thinking aloud and not as a formal proposal, that neither state do anything in foreign policy to the harm of the other and that they sign a pact of perpetual friendship, which would let both keep no troops on the common border. Beck answered with reserve. A visit of Beck to Prague, planned for the end of March 1933 during the common opposition to the Four-Power Pact, was put off and on 1 June cancelled. In early January 1934 the Czechoslovak envoy handed Beck a draft treaty, to which Warsaw never answered. The historians disagree on whether Beck wanted an alliance (Balcerak, Kamiński) or only played for time (Tomaszewski–Valenta).
  - **The declaration with Germany (high).** Germany announced its leaving of the League of Nations on 14 October 1933. After the talk of the Polish envoy with Hitler of 15 November 1933, the declaration on the non-use of force was signed in Berlin on 26 January 1934 by Józef Lipski and Konstantin von Neurath, for ten years; it did not recognise the border. The ratifications were exchanged on 24 February 1934. The protocol of 7 March 1934 lifted the measures of the trade war. France received the declaration badly; Beneš told the Polish envoy on 27 January 1934 that it was a serious blow to the French system of security (Kamiński). The staffs of Poland and Czechoslovakia cooperated quietly until 1934 (Balcerak, as recorded in the outline of foreign policy, its chapter 13).
  - **The National Democrats on the declaration (high, Wojdyło).** The camp was divided: „Gazeta Warszawska” called the declaration a factor of peace and the senator Stanisław Kozicki supported it while calling Germany the main adversary, and „Kurier Poznański”, „Słowo Pomorskie” and „Dziennik Wileński” criticised it as a truce of ten years without a recognition of the borders.
  - **PPS on the declaration (medium).** By the abstract and the search description of Chmielewska's study, PPS received the declaration very unfavourably, and Kazimierz Czapiński judged it negatively in the Sejm on 6 February 1934 and in „Robotnik” as a weakening of the alliance with France; the study itself was not read. Read in the text: the socialists of Upper Silesia received the declaration with distrust (Margielewicz); the opponents of the sanacja judged it negatively (Przegiętka); and in 1935–1936 PPS opposed the policy of close relations with Hitler, with articles of Niedziałkowski and Czapiński in „Robotnik” and the resolution of the Supreme Council of 23–24 November 1935 (Żarnowski).
  - **The minorities treaty (high, Żarnowski, Kania).** On 13 September 1934, five days before the admission of the Soviet Union to the League of Nations, Beck declared at the Assembly that Poland would not cooperate with the international organs that control the application of the system of the protection of minorities until a general and uniform system was introduced. It was not a formal denunciation of the treaty of 1919: the rights of the minorities stayed in the constitution and the laws, and the international procedure was suspended in practice. The British foreign secretary answered on 14 September that no state can free itself from such obligations by a unilateral act (Hansard); the delegates of France and Italy joined him (Jewish Telegraphic Agency, medium). The president of the Jewish deputies' club said that the Jews of Poland had never sought the protection of the League, but called the step an infringement of the treaties and of no advantage to Poland (Jewish Telegraphic Agency, medium).
  - **The Eastern Pact (high, Jeziorny, Dessberg, Pilarski).** The project of Louis Barthou and Maxim Litvinov of the spring of 1934 was a treaty of mutual assistance of the Soviet Union, Germany, Poland, Czechoslovakia, Finland, Estonia, Latvia and Lithuania with a guarantee of France. Barthou was in Warsaw on 22–25 April 1934. Germany refused in a memorandum of 8 September 1934, and Poland in a note of 27 September 1934: it would join no arrangement without Germany and would take no obligations towards Lithuania and Czechoslovakia; the decisive and unspoken obstacle was the passage of the Red Army. Barthou died on 9 October 1934, and France signed its pact with the Soviet Union on 2 May 1935.
  - **The press of PPS on the Eastern Pact (high for the text).** The leader of „Naprzód”, the daily of PPS in Kraków, of 4 October 1934 called the pact an excellent complement to the entry of Russia into the League and blamed the cabinet for its critical stand; the leader of 17 July 1934 said that the rulers evidently rate the arrangement of 26 January above the alliance with France.
- **Alternate-history outcome:** a premier of PPS who waits with the pact of 1932 for Romania, signs the pact of friendship with Prague, rejects the proposal of Hitler, leaves the minorities treaty under the control of the League or joins the Eastern Pact; a cabinet persuaded or forced to any of these by the ministers of PPS; a proposal of Hitler made to a cabinet led by PPS.
- **Unresolved research questions:** the stance of PPS and of „Robotnik” on the pact of 1932 (the issues of „Naprzód” of 26–31 July 1932 carry only the news; M. Leczyk in *Dzieje Najnowsze* 1973 nr 2 could not be read) — TBD — historical research required; the exact words of Czapiński in the Sejm on 6 February 1934 and the full text of Chmielewska's study — TBD — historical research required; the stance of PPS on the declaration of 13 September 1934 on the minorities treaty, and those of the Ukrainian and German deputies — TBD — historical research required; a statement of Niedziałkowski on the Eastern Pact — TBD; the date on which the project of the Eastern Pact was presented to Poland (24 May 1934 by Pilarski, June by Dessberg and Jeziorny) — TBD; the day of the Polish ratification of the pact of 1932 (26 November by *Dziennik Ustaw* and Walczak, 27 November by another study) — TBD.

## PL-CARDS-2.28 — foreign policy in chapter II: the officers from Prague and the dispute with Lithuania

- **Authority:** the user's decisions of 29 December 2026 on the second version of the cards of stage 2 (`docs/POLISH_FOREIGN_POLICY_OUTLINE.md`, its chapter 16): „1"czyli dowództwa, które przygotowuje wojsko do wojny" - usun / 2 ok nie robmy / 3 ok / m1 A / m2 B / m3 A / z1 A / niech opus zajmie sie wdrazaniem”, after the notes on the first version („poprawny wording wyboroq, nie wiadomo o co w nich chodzi teraz, / (tez powiinnismy moc nie robic nic) / 2. tu nie jestem przekonany, czy potrzbujemy tej karty tbh … / 3. tu twz nie muismy odnosci sie do imion, tu tez wybory nie sa zbytj jasne imo”). M2 B: in a cabinet of the sanacja with ministers of PPS the premier is persuaded as any other, with a chance by the relation with Piłsudski. On the threat against a cabinet of the sanacja the user answered the same day: „zalezy od naszej sily, wiec tak moze ale moze troche zadziej niz np rzad z psl”. Z1 A: the killing of the Soviet envoy has neither a card nor a line of news. The code was written by Claude Opus from the approved texts.
- **Source:** the facts rest on the entry PL-FOREIGN-1927 below. Every option, every effect and every number is game content.
- **Gameplay simplification (P):**
  - **State.** `S.foreign` has two new fields, `prague_plan` and `lithuania_open`. A game that meets the module later gets the historical course of its month: Prague step 2 and army 25 from IV 1927.
  - **„Oficerowie z Pragi”, IV 1927, once, in chapter II, only with ministers of PPS and with the agreements of 1925 signed but the staffs not yet cooperating (Prague step 1).** With a premier of PPS: „Odmów współpracy” changes nothing; „Zgódź się na współpracę wywiadów” costs 1 budget unit (the purchase of Czechoslovak arms) and gives Prague step 2 and army +2; „Zgódź się także na wspólny plan obrony” costs 1 budget unit and gives Prague step 2, army +4, west +2 and 15 points more to the chance of the defensive alliance on the card „Sprawy zagraniczne”, and the relation with Piłsudski falls by 3 when he lives, the game counts a relation with him and the cabinet is not his. Under another premier, the sanacja included (M2 B): „Zostaw decyzję premierowi” is the cooperation of the intelligence services without a cost (Prague step 2, army +2); „Przekonaj premiera do wspólnego planu obrony” costs 2 resources of the party and brings the joint plan with the chance of the common rule of 2.27, otherwise the course of the premier; „Zagroź wyjściem z rządu, jeśli premier odrzuci wspólny plan obrony” brings the joint plan by the common rule of the threat under a party premier; a cabinet of the sanacja gives way for certain only when it needs the votes of PPS and otherwise with the chance of the card „Cena miejsca w rządzie” (`PolishSecurity.resistChance`: the reach of our unions and the Milicja, 10–50%), whether or not it has a majority without PPS. After a lost threat the premier takes his course, PPS stays in the cabinet and later threats before this cabinet are closed; the relation falls by 3 either way. In every other game the cabinet agrees to the cooperation of the intelligence services itself (Prague step 2, army +2) with a line „Zagranica:” on the month page of May 1927; when the agreements of 1925 were never signed, nothing happens.
  - **„Spór z Litwą”, XII 1927, once, in chapter II, only with a premier of PPS.** „Zaproponuj Litwie otwarcie granicy”: 1 resource of the party; with a chance of 25% Lithuania accepts, the border opens (`lithuania_open`, which nothing reads yet) and production is 0.1 higher for six months. „Nic nie proponuj”: nothing changes. In every other game, a cabinet with ministers of PPS under another premier included, the page of January 1928 carries the line that the League of Nations has declared that there is no war between Poland and Lithuania and that the border stays closed.
  - **What the simplifications leave out.** The conference of the staffs of April 1927 was held on the Polish initiative and agreed on more than the game shows (exchanges of officers, studies of communication, the sale and joint production of arms); the card reduces it to the cooperation of the intelligence services, which the sources date from October 1927, and to a joint plan of defence, which was never made. The card of Lithuania names neither Voldemaras nor Piłsudski and does not show the session of Geneva.
  - **Consequences of the common rules.** A refusal leaves Prague at step 1, so the premier of PPS may still seek the cooperation of the staffs later on the card „Sprawy zagraniczne”; the joint plan can be had only in April 1927. The threat costs the relation with Piłsudski, or with the Bloc when the game counts it.
- **Alternate-history outcome:** those of the entry PL-FOREIGN-1927.
- **Measurement (scripted campaigns, not history).** The bots take the course of the cabinet: as premier they agree to the cooperation of the intelligence services, as a partner they leave the decision to the premier, and they propose nothing to Lithuania. The 26 scripted campaigns of chapter I are identical to 2.27 in every recorded field, and the ten walks of chapters III–IV are identical to 2.27. In the scripted game that opens chapter II, a PPS of 43 deputies placed in the cabinet of the sanacja in April 1927 does not have the votes Piłsudski needs, and its threat succeeds with a chance of 44%.
- **Unresolved research questions:** those of the entry PL-FOREIGN-1927; the numbers of this entry are a starting point for the measurements of the later stages.

## PL-FOREIGN-1927 — the staffs of Poland and Czechoslovakia, the killing of the Soviet envoy and the dispute with Lithuania

- **Category / period:** foreign policy of the Republic, 1927–1928.
- **Sources (accessed 29 December 2026), all read in the text:**
  - W. Balcerak on the relations of Poland and Czechoslovakia in 1921–1927 ([rcin.org.pl](https://www.rcin.org.pl//Content/44371/PDF/WA303_57542_A453-SzDZ-R-3_Balcerak.pdf)), pp. 221–222.
  - H. Bułhak on the military relations of Poland and Czechoslovakia ([rcin.org.pl](https://rcin.org.pl/ihpan//Content/44445/PDF/WA303_57804_A453-SzDZ-R-11_Bulhak.pdf)), pp. 97–99.
  - M. Gmurczyk-Wrońska in *Dzieje Najnowsze* 2013, nr 1 ([rcin.org.pl](https://rcin.org.pl//Content/47221/PDF/WA303_63649_A507-DN-R-45-1_Gmurczyk.pdf)); S. Dębski in *Polski Przegląd Dyplomatyczny* 2017, nr 3 ([pism.pl](https://pism.pl/upload/images/artykuly/b44e86e1-4bee-49c4-a972-b0d976c629ea//1591352733358.pdf)).
  - M. Malužinas in *Studia z Dziejów Rosji i Europy Środkowo-Wschodniej* 54 (2), 2019 ([apcz.umk.pl](https://apcz.umk.pl/SDR/article/download/SDR.2019.2.06/24765/62465)).
- **Historical fact:**
  - **The conference of the staffs (high, Balcerak).** The first conference of the two general staffs was held in Warsaw on 26–29 April 1927, on the Polish initiative. The Czechoslovak officers wanted exchanges of officers, an exchange of information on Germany and, further on, joint strategic studies. The Poles cared more about the transit of war materials through Czechoslovakia and about the supply of its arms. The conference agreed on the exchanges of officers, on studies of the communication between Warsaw and Prague in a war with Germany, on the exchange of information on Germany, on the sale of arms and on the joint production of some types of them. In March 1927 Beneš ruled out acting against Poland, but spoke of neutrality rather than of an alliance.
  - **After the conference (high, Bułhak).** The agreement on the transit of war materials was signed on 29 September 1927. In October 1927 the intelligence services of the two staffs began to exchange information on Germany. The Polish staff was very cautious: its officers were to avoid talks on mobilisation and operational plans and to reveal as little as possible.
  - **The killing of the Soviet envoy (high, Gmurczyk-Wrońska, Dębski).** Pyotr Voykov was shot on 7 June 1927 at the main railway station in Warsaw by Boris Koverda, a Russian émigré and a schoolboy from Wilno. The court sentenced him on 15 June to life imprisonment, later commuted to fifteen years. The Soviet notes of 7 and 11 June charged Poland with neglect in the protection of diplomats and with tolerating Russian counter-revolutionary organisations, and demanded a Soviet representative in the investigation and the expulsion of those organisations. Poland refused the participation in the investigation. At the end of July the two sides reached a quiet settlement: on 14 August the ministry of the Interior published a warning to the émigrés, six of them were expelled, and on 31 August Moscow announced the end of the dispute and the return to the talks on a pact of non-aggression and on a trade treaty. Those talks had begun before the killing, which interrupted them only briefly; the pact was signed in 1932.
  - **Lithuania (high, Malužinas).** Lithuania kept no diplomatic relations with Poland and spoke of a state of war. In August 1927 the Lithuanian ministry of education limited the number of Polish teachers and schools, and the Polish authorities closed Lithuanian schools in Wilno. On 15 October 1927 the premier Augustinas Voldemaras lodged a complaint with the Council of the League of Nations. On 10 December 1927 in Geneva Piłsudski forced from Voldemaras the statement that there was no state of war; the Council adopted on the same day a resolution which confirmed it and called both states to negotiate. Voldemaras announced that he would not establish diplomatic relations.
  - **Königsberg, 1928 (high, Malužinas).** The negotiations began on 30 March 1928. Poland proposed to regulate the border traffic, the post and the telegraph, the railways and the transit, and on 8 May also a treaty of non-aggression with an agreement on arbitration. Lithuania rejected it on 12 May: without a settlement of the matter of Wilno it wanted no agreement. The Lithuanian constitution announced on 25 May 1928 named Wilno the capital.
- **Alternate-history outcome:** a cabinet with PPS that agrees with Prague on a joint plan of defence in 1927; a premier of PPS who offers Kaunas diplomatic relations and an opened border and, rarely, gets them.
- **Unresolved research questions:** the stance of PPS on the killing of Voykov and on the Soviet demands — TBD — historical research required; the stance of PPS on the dispute with Lithuania and on the negotiations of Königsberg — TBD — historical research required; what the Polish cabinet answered to the Czechoslovak wish for joint strategic studies in 1927 beyond the caution of the staff recorded by Bułhak — TBD.

## PL-CARDS-2.27 — foreign policy in chapter I: the premier decides, four events and the card „Sprawy zagraniczne”

- **Authority:** the user's decisions of 29 December 2026 on the outline of foreign policy (`docs/POLISH_FOREIGN_POLICY_OUTLINE.md`): P1–P9 (its chapter 11), the approval of the five cards of stage 1 in their third version (its chapter 15: „1. ok tylko kopis troche skroc / w rzedzie: ok / 2 git / 3 git / 4 skroz troche opis / usunmy :wybor Podpisz i zażądaj od Francji potwierdzenia konwencji wojskowej” and „Jest ok”), and the decision M1 A of the same day, which replaced the earlier answers S1 („Rozmowy sam, reszta z premierem”) and S2 („20 punktów”) before the release was committed: „tez nie wiem czy nie usunac MSZ wgl z gry i te wszystjie karty polityki miedzynarodowej przychodza jak mamy premiera, jak jestesmy w rzadzie bez premiera to karty sie pokazuja z jednym wyborem albo sproboj przekonac albo zaszantarzuj / zagroz zeby cos premier wybral”, then „m1 A” and „m3 A” (chapter 17 of the outline).
- **Source:** the facts of the events rest on the entry PL-FOREIGN-1923-25 below. Every option, every effect and every number is game content.
- **Gameplay simplification (P):**
  - **Hidden state.** `S.foreign` keeps two scales the player never sees, the trust of the West (`west`, 0–100, 50 at the start) and the readiness of the army (`army`, 0–100, 20 at the start), and three ladders of 0–3 steps for Prague, Moscow and Berlin. In this release nothing reads the scales yet; later stages of the outline will. A game saved before 2.27 gets the historical course of its month: west 55 from III 1923, army 23 and the corps from VIII 1924, Prague 1 from IV 1925, west 45 from X 1925.
  - **Who decides (M1 A).** The premier decides on foreign policy, and PPS does not take Foreign Affairs in the talks on a cabinet, as in 0.93–2.26; the page of the portfolios says so. With a premier of PPS the events come as full cards and the card „Sprawy zagraniczne” is his. With ministers under another premier the events of 1923 and 1925 say what he intends and give three options: „Zostaw decyzję premierowi” (the course of the cabinet), „Przekonaj premiera…” (2 resources of the party; the chance is our relation with his party clipped to 10–90%, and 50% with a non-party premier, the rule of „Przekonujemy rząd do zmian” of 1.74) and „Zagroź wyjściem z rządu…” (open only when the cabinet has no majority without PPS and PPS has not backed down before it; the premier then always gives way, and the relation with his party falls by 3, after the conditions of our support of 1.68 and 1.91). An earlier form of this release, never committed, let PPS take Foreign Affairs for 20 influence points and made an alliance depend on the consent of the premier (S1, S2).
  - **„Mocarstwa uznają granicę wschodnią”, III–V 1923, once.** Outside the cabinet a page of information with one button (west +5). With a premier of PPS: „Wykonaj ustawę o samorządzie” is the existing reform of the card „Kresy i mniejszości”, launched without its ministry and without the month's action, with all its effects and the objections of the partners, and west +8; it is closed with the National or the Christian Democrats in the cabinet. „Poprzestań na obietnicy”: west +5, the trust of the national minorities in PPS −3. Under another premier: leaving the decision to him is the promise without the loss of trust (west +5), and persuading him or the threat brings the act with all its effects (west +8). When our self-government already works, the page only informs (west +8).
  - **„Napad na Stołpce”, VIII 1924, once, only with ministers of PPS and a border not strengthened yet.** „Powołaj Korpus Ochrony Pogranicza” is the existing reform „Wzmocnij ochronę granicy wschodniej” of the same card (2 budget units, violence −3, the trust of the minorities −3), with army +3. „Zostaw granicę policji”: violence +3, the National Democrats −5, the threat of a coup +3; the corps is then not created unless PPS later strengthens the border on the card „Kresy i mniejszości”. In every other game the cabinet creates the corps itself in VIII 1924 (army +3) and the month page says so in one line „Zagranica:”. Once the corps stands, the option of the card „Kresy i mniejszości” is closed with the reason that the corps guards the border.
  - **„Minister z Pragi w Warszawie”, IV 1925, once, only with ministers of PPS.** With a premier of PPS: „Podpisz umowy”: Prague step 1, production +0.1 for six months. „Podpisz umowy i zaproponuj sojusz wojskowy”: 1 resource; the same, and with a chance of 10% the staffs begin to work together (Prague step 2, army +2); a refusal is remembered and adds 15 points to later chances. „Zażądaj najpierw ustępstw dla Polaków na Zaolziu”: no agreements, the support of PPS among Polish voters +0.3 points, the talks with Prague closed until IV 1927. Under another premier: leaving the decision to him signs the agreements with the same rise of production, and persuading him or the threat brings the offer of an alliance without its resource. In every other game the cabinet signs the agreements itself (Prague step 1, one line of news, no change of production).
  - **„Locarno”, X–XII 1925, once.** When the premier is not from PPS its club votes: „Poprzyj układy w Sejmie” (the discontent of the Left of PPS −3 and of the followers of Piłsudski in PPS +4, Piłsudski −4, the premier of another party +3) or „Odrzuć układy w Sejmie” (the Left +4, the followers of Piłsudski −4, Piłsudski +4, the premier −4, or −8 when PPS sits in his cabinet); the treaties come into force either way, west −10. When the premier is from PPS: „Podpisz układy” (the Left −3, the National Democrats −5, Piłsudski −4, west −10) or „Odmów podpisu” (the National Democrats +5, Piłsudski +5, the support of PPS among Polish voters +0.5 points, tighter credit for six months, west −20). An event that could not come in its window (the chapter ended earlier) takes the historical course silently at the settlement of the month.
  - **The card „Sprawy zagraniczne”** of our premier, while the premier is from PPS, with the label „Premier” in place of a ministry; a decision uses the action of the month and the card then rests for twelve months, also after „Nic nie robimy”. „Odnów rozmowy sztabów z Francją”: 1 budget unit, west +5, the National Democrats +2. „Negocjuj z Pragą”, 1 resource, one step a talk from IV 1925: the agreements are certain, the cooperation of the staffs has a chance of 50% (army +2) and the defensive alliance of 10% (west +5, army +3), each raised by 15 points after our earlier offer and by 15, 15 and 20 points from I 1933, III 1936 and III 1938. „Negocjuj z Moskwą pakt o nieagresji”, 1 resource, from I 1926, two talks in two different years: each costs the National Democrats −4 and the threat of a coup +2 in chapter I (Piłsudski −3 in chapters II–III while he lives) and gives the KPP +3; the pact gives violence −2. „Zawrzyj traktat handlowy”: 1 resource, production +0.1 for six months, +0.2 during the customs war with Germany.
  - **Departures from the approved card texts.** The option of Locarno „Odrzuć układy w Sejmie” says that the National Democrats hold the lack of a guarantee against the treaties too, instead of saying that PPS votes together with them: the sources speak of their sharp criticism, not of their vote. The options that launch a reform of the card „Kresy i mniejszości”, the persuading and the threat on the border included, add its line on the partners who object, as that card does.
- **Measurement (scripted campaigns, not history).** The bots take the historical course: they see the page of 1923, support Locarno in the Sejm and, as a partner in a cabinet, leave the decision to the premier. 25 of the 26 scripted campaigns of chapter I are identical to 2.26 in the cabinets, the outcome, democracy, the polls of PPS and the adopted characteristics; in mass_organizations with seed 7 PPS ends with 11% in the polls instead of 12%. The vote for Locarno leaves the game that opens chapters II–IV with Piłsudski at 76 instead of 80, the Left of PPS at 29 instead of 32 and the followers of Piłsudski in PPS at 4 instead of 0; the ten walks of chapters III–IV keep their cabinets, coups, cards and endings, with support for democracy and the polls of PPS differing by 0.1.
- **Unresolved research questions:** those of the entry PL-FOREIGN-1923-25; the numbers of this entry are a starting point for the measurements of the later stages.

## PL-FOREIGN-1923-25 — the recognition of the eastern border, the raid on Stołpce, the agreements with Czechoslovakia and Locarno

- **Category / period:** foreign policy of the Republic, 1923–1925.
- **Sources (accessed 29 December 2026):**
  - J. Pisuliński in *Dzieje Najnowsze* 2024, nr 3 ([dn-ihpan.edu.pl](https://dn-ihpan.edu.pl/images/DN2024-56-3/09_Pisulinski.pdf)), read in the text; the decision of the Conference of Ambassadors as published in Dz.U. 1923 poz. 333 (not read in the text).
  - On the border before 1924 and on Stołpce: the museum of the Straż Graniczna ([Policja Państwowa 1923–1924](https://muzeumsg.strazgraniczna.pl/muz/formacje-ochrony-granic/rys-historyczny/1918-1939/9391,Policja-Panstwowa-1923-1924.pdf)), the Straż Graniczna ([Tak narodził się Korpus Ochrony Pogranicza](https://strazgraniczna.pl/pl/100-lecie-powolania-korpusu-oc/na-sluzbie/13054,Tak-narodzil-sie-Korpus-Ochrony-Pogranicza.pdf)) and [dzieje.pl](https://dzieje.pl/node/159912), all three seen in search results, their texts still to be read; Wikipedia, [Soviet raid on Stołpce](https://en.wikipedia.org/wiki/Soviet_raid_on_Sto%C5%82pce), as a pointer only.
  - W. Balcerak on the relations of Poland and Czechoslovakia in 1921–1927 ([rcin.org.pl](https://www.rcin.org.pl//Content/44371/PDF/WA303_57542_A453-SzDZ-R-3_Balcerak.pdf)), read in the text; the government statement in Dz.U. 1926 poz. 257 ([api.sejm.gov.pl](https://api.sejm.gov.pl/eli/acts/DU/1926/257/text.pdf)), seen in search results.
  - On Locarno: Dz.U. 1926 nr 114 poz. 660 ([isap.sejm.gov.pl](https://isap.sejm.gov.pl/isap.nsf/DocDetails.xsp?id=WDU19261140660)); T. Wojciechowski in *Słupskie Studia Historyczne* 16, 2010 ([bazhum.muzhp.pl](https://bazhum.muzhp.pl/media/texts/supskie-studia-historyczne/2010-tom-16/slupskie_studia_historyczne-r2010-t16-s231-241.pdf)), seen in search results, the text still to be read; Wikipedia, [Locarno Treaties](https://en.wikipedia.org/wiki/Locarno_Treaties) and [Rząd Aleksandra Skrzyńskiego](https://pl.wikipedia.org/wiki/Rz%C4%85d_Aleksandra_Skrzy%C5%84skiego), as pointers only.
- **Historical fact:**
  - **The eastern border (high, Pisuliński).** The Conference of Ambassadors adopted its decision on the eastern border of Poland on 14 March 1923 and signed it the next day. The British expected autonomy for Eastern Galicia and held the act on the voivodeship self-government of 26 September 1922 (PL-LEGISLATIVE-INITIATIVE-1922-1926) to be insufficient. The minister of foreign affairs was Aleksander Skrzyński and the premier Władysław Sikorski. That the decision recognised the border of the Treaty of Riga and left Wilno on the Polish side, and that the Conference was made of the representatives of France, Great Britain, Italy and Japan, is given here after the general literature (medium).
  - **The border before the corps (medium, seen in search results).** From 1923 the eastern border was guarded by the State Police, which answered to the ministry of the Interior and could not cope with 1412 km of the border with the Soviet Union and 507 km of the border with Lithuania.
  - **Stołpce and the corps (medium).** The raid came in the night of 3 to 4 August 1924. The cabinet of Władysław Grabski decided on 21–22 August to create the Border Protection Corps, and its first units stood on the border on 27 October 1924 (see also PL-GOV-CARDS-0.99). The words of the card that more than a hundred armed men took part and that they destroyed the police station and the railway station rest on Wikipedia alone (low).
  - **Beneš in Warsaw (high, Balcerak).** Edvard Beneš was in Warsaw on 20–23 April 1925. On 23 April the two states signed a treaty of conciliation and arbitration, a commercial convention that assured the transit of military materials also in wartime, an agreement on legal and financial matters and tax agreements. No political commitments were made. Most of the Czechoslovak military wanted an alliance with Poland, while Beneš thought of neutrality rather than of an alliance.
  - **Locarno (medium).** The treaties were initialled on 16 October 1925 and signed in London on 1 December 1925. They guaranteed the border of Germany with France and Belgium, not its border with Poland; with Poland and Czechoslovakia Germany concluded only arbitration treaties, and France concluded treaties of guarantee with both. The treaty with France was weaker and less clear than the agreements of 1921. Poland ratified both treaties by the act of 3 March 1926 after a stormy debate in which the National Democrats spoke sharply against them; Piłsudski criticised them too.
  - **PPS in the cabinet (pointer).** PPS sat in the cabinet of Aleksander Skrzyński from 20 November 1925 to 20 April 1926; Skrzyński had negotiated Locarno himself as minister of foreign affairs.
- **Alternate-history outcome:** a cabinet with PPS that carries out the self-government of 1922 before the powers decide, leaves the border to the police, offers Prague an alliance or refuses to sign Locarno.
- **Unresolved research questions:** the stance of PPS on Locarno and its vote on the ratification in March 1926, when it sat in the cabinet of Skrzyński — TBD — historical research required; the content of the agreement on legal and financial matters of 23 April 1925 and what it gave the Poles of Zaolzie — TBD; the attitude of the National Democrats and of Piłsudski to the agreements with Czechoslovakia — TBD; the number of the raiders at Stołpce and the damage they did — TBD; the beginning of the talks with Moscow on a pact of non-aggression, which the game allows from 1926 — TBD; the texts marked above as seen in search results remain to be read.

## PL-CARDS-2.26 — one answer by force on the card „Prawica na ulicach”

- **Authority:** the user's note of 29 December 2026 that the answers by force and by the confiscation of the press should be one.
- **Source:** none new; the confiscations of the press rest on the entry PL-CARDS-1.94.
- **Gameplay simplification (P):** the card has three answers: concessions, force and waiting. „Rozpędź zgromadzenia i skonfiskuj endecką prasę” takes 35 off the strength of the right, as much as the concessions, and costs violence +5, democracy −3, the National and the Christian Democrats −10, the Church −6 and the discontent of the Centre of PPS +5. Before, force took off 30 and the confiscation 20, each with democracy −2. The option to wait speaks of the partners on the right only when the cabinet has them.
- **Measurement (scripted walks, not history).** 40 seeds, a cabinet of PPS and the Stronnictwo Ludowe from XI 1935: with either the concessions or the force the coup of the national democrats comes in 5 games and overthrows the cabinet in 3; support for democracy in VII 1939 is 28–33 with the concessions and 25–30 with the force.

## PL-CARDS-2.25 — the constituent assembly, the return of democracy and the chance of a coup of the national democrats

- **Authority:** the user's answers of 29 December 2026 to the questions of 2.24, „D1 A / D2 A / D3 A / d4 A / d5 A”, and the note that the coup of the national democrats, certain without an answer to „Prawica na ulicach” and impossible with one, should be corrected so that it is not so arbitrary.
- **Sources (accessed 29 December 2026), read in the text:**
  - Michał Śliwa, „Uwagi Mieczysława Niedziałkowskiego o tzw. kryzysie parlamentaryzmu”, *Dzieje Najnowsze* XI, 1979, nr 1 ([rcin.org.pl](https://www.rcin.org.pl//Content/50213/PDF/WA303_68355_A507-DN-R-11-1_Sliwa.pdf)): the declaration of the socialist deputies greeted the Constitution of March 1921 as a great step forward though the socialists did not agree with the whole of it; later Niedziałkowski wrote for the end of the Senate, for a Chamber of Labour (Izba Pracy) with a right to propose laws on labour, and for a President elected by a National Assembly of twice the size of the parliament, chosen under the electoral law of the Sejm.
  - Włodzimierz Suleja, „Spór o kształt ustrojowy II RP” ([przystanekhistoria.pl](https://przystanekhistoria.pl/pa2/tematy/niepodleglosc/78808,Spor-o-ksztalt-ustrojowy-II-RP.pdf)): in the debate on the constitution PPS and PSL „Wyzwolenie” did not manage to bring in a single chamber; PPS was ready to accept a second one only as a Chamber of Labour; the right carried the election of the President by the parliament instead of a general vote.
- **Historical fact (medium-high):** the wish of PPS for one chamber and for a Chamber of Labour, and the election of the President by the National Assembly under the Constitution of 1921.
- **Alternate-history outcome:** a constituent assembly after a victorious czyn rewolucyjny that brings back the Constitution of 1921 or adopts a Sejm with a Chamber of Labour in place of the Senate, and the election of a President by it.
- **Gameplay simplification (P):**
  - **„Konstytuanta” (D3A).** In a people's republic, the month after the election that follows the win, also when PPS is outside the cabinet. „Przywracamy konstytucję marcową”: PSL Piast, the NPR and the Christian Democrats +3, the discontent of the Left +3, democracy +3. „Proponujemy Izbę Pracy w miejsce Senatu”: the clubs vote as on any law that ends the Senate, a simple majority decides and the option says the count beforehand; with it the Senate ends as on the card of our amendment (PL-CARDS-2.02), the trust of the unions +5, the discontent of the Left and the trade unionists −3, the industrialists angry; without it the Constitution of 1921 returns and the discontent of the Left and the trade unionists falls by 1; in both cases the national and the Christian Democrats −3 and democracy +3.
  - **The President.** A month later comes the ordinary election of the President (PL-CARDS-2.03), by the Sejm alone after the end of the Senate; the wider assembly Niedziałkowski wrote of is left out. A premier who acts as President after a win of parliamentary democracy in chapter III gives way to an elected President in chapter IV. While there is no President the constituent assembly appoints the cabinet.
  - **Support for democracy (D2A).** From chapter III it grows by 0.5 a month up to 45 while PPS has ministers in a cabinet of a freely elected Sejm.
  - **The right and the Church (D4A).** The right gathers its forces faster (+1 a month) only when PPS chose the secular line, no longer when it chose none.
  - **The plot of the national democrats.** It is no longer certain at an agitation of 30: every month from I 1932 it has a chance of 0.002 for each point above 10, at most 0.08. The card „Prawica na ulicach” says from chapter III that a stronger right means a greater danger of a coup.
- **Measurement (scripted walks, not history).** 40 seeds for each case, a cabinet of PPS and the Stronnictwo Ludowe from XI 1935: the coup of the national democrats comes in 24 games without an answer to the card (11 overthrow the cabinet), in 5 with concessions (3), in 9 with the confiscation of the press (5) and in 5 with force (3); support for democracy goes from about 12 in I 1936 to 25–33 in VII 1939.
- **Unresolved research questions:** how PPS and the Stronnictwo Ludowe of the 1930s would have voted on a Chamber of Labour — TBD — historical research required.

## PL-CARDS-2.24 — the measurements of chapters III–IV and the texts after a revolution

- **Authority:** the user's answers of 28 December 2026 to the plan of stage 11, „m1 A / m2 A / m3 A / m4 B”: the frequency of the military coup measured and reported, about ten baseline walks compared at each version, the cards of each month counted, obvious bugs fixed at once and changes of the rules put to the user.
- **Sources:** none new.
- **Alternate-history outcome:** everything the corrected texts speak of happens only after a victorious czyn rewolucyjny.
- **Gameplay simplification (P):**
  - **The page of the election after a revolution.** It says that the Tymczasowy Rząd Ludowy called the election with a single list or the election of a constituent assembly, or that the President resigned and the new cabinet called the election; before, it said that the President had dissolved the Sejm.
  - **The election with a single list.** The page of the result says that the government stays and that the Sejm only approves its decisions; before, it spoke of an offer of a cabinet, a majority, a new Marshal and joint lists, and gave the name of the list in English.
  - **„Co z ludźmi sanacji?” in Soviet Poland** no longer speaks of a list of the sanacja in the election; the effects are unchanged.
  - **„Obóz Narodowo-Radykalny” in Soviet Poland** has no ban by a law, because the Sejm passes no laws there; the ban by a regulation and no ban remain.
  - **The date of an election after a dissolution** is shown without an end of the term, which such an election does not have.
  - **A card in the hand** has its title in the language of the game now, also after the language is changed.
  - **The top bar in Soviet Poland** says that the power is held by the Tymczasowy Rząd Ludowy; before, it announced a constituent assembly. The short line under the bar keeps the full name of that government instead of its last word.
- **Measurement (scripted walks of the game, not history).** Cabinets of PPS formed in XI 1935 after a fair election, 40 seeds for each case, the player answers the card „Prawica na ulicach”; the military coup of V 1937 – VI 1939 comes / overthrows the cabinet: PPS and the Stronnictwo Ludowe 11 / 6, with a strong Milicja and strong unions 17 / 2; the KPP backing from outside with its demands accepted 30 / 19, strong 35 / 14, and with them refused as without the KPP, because it withdraws; ministers of the KPP with their demands refused 30 / 19, strong 35 / 14, and with them accepted 36 / 26, strong 36 / 18. The coup of the national democrats comes in every game in which the player never answers that card, and in none in which the player does. Support for democracy under a cabinet of PPS goes from 7–10 in I 1936 to 1–10 in VII 1939. In the ten baseline walks 2 of 522 months bring more than three cards, both after a win for a people's republic.
- **Unresolved research questions:** none new.

## PL-EPILOGUE-1939 — the epilogue of September 1939, the page of the end and three achievements

- **Authority:** the user's answers of 28 December 2026 to the plan of stage 11: on the sample text „poprawmy ten opis … jest zbyt robotyczny … to nie musi być podsumowanie, tylko epilog, że dochodzi do wojny” and „na razie epilog możemy potraktować trochę po macoszemu, bo dalej będziemy wprowadzać wariant polityki zagranicznej do gry, więc koniec końców epilogów będzie więcej”; „e1 A / e2 A / e3 epilog powinien mówić o tym, że wojska niemieckie postępują szybko, chociaż my się bronimy, i co się dzieje z rządem / e4 A / e5 A / e6 ale bez jedna partia / e7 A” (quoted with Polish letters restored).
- **Sources (accessed 28 December 2026), seen in search results only:**
  - On 1 September 1939 at dawn German troops crossed the borders of the Republic along almost their whole length without a declaration of war, and the bombing of Wieluń came before the salvoes on the Westerplatte: [dzieje.pl](https://dzieje.pl/node/44041) and [dzieje.pl](https://dzieje.pl/aktualnosci/76-lat-temu-wybuchla-ii-wojna-swiatowa); the troops of the Third Reich attacked Poland from the north, the west and the south: [Zintegrowana Platforma Edukacyjna](https://zpe.gov.pl/a/przeczytaj/DxWegtwbs).
  - On 8 September 1939 the German 4th Panzer Division reached Warsaw and attacked Ochota and Wola from the march, and the attack was repelled: [Przegląd Historyczno-Wojskowy 2011, t. 12 (63), nr 2 (235), s. 145–154](https://bazhum.muzhp.pl/media/texts/przeglad-historyczno-wojskowy/2011-tom-12-63-numer-2-235/przeglad_historyczno_wojskowy-r2011-t12_63-n2_235-s145-154.pdf) and the [English Wikipedia on the defence of Ochota and Wola](https://en.wikipedia.org/wiki/Defense_of_Ochota_and_Wola_(1939)).
  - The government left Warsaw in the night of 6 to 7 September 1939 (Polish Radio announced „Rząd Polski opuścił Warszawę” a few minutes after midnight): [Zintegrowana Platforma Edukacyjna](https://zpe.gov.pl/pdf/P10VTPXao) and [PAP on Polish Radio in September 1939](https://www.pap.pl/aktualnosci/news%2C1273241%2Cstpiczynska-przybora-swietochowski-i-inni-polskie-radio-we-wrzesniu-1939); in mid-September the President, the government and the headquarters of the Commander-in-Chief were at Kuty on the Czeremosz, on the Romanian border: [dzieje.pl](https://dzieje.pl/aktualnosci/kryzys-prezydencki-1939-roku).
  - On 6 September 1939 representatives of PPS obtained the consent of the commander of the defence of Warsaw to form workers' units, first called the Robotnicze Bataliony Obrony Warszawy and later reorganised into a brigade: an article in *Acta Universitatis Lodziensis. Folia Historica* ([czasopisma.uni.lodz.pl](https://czasopisma.uni.lodz.pl/historica/article/download/17738/17293/42078)) and the diary of Zygmunt Zaremba in *Niepodległość i Pamięć* 2009, t. 16, nr 2 (30) ([bazhum.muzhp.pl](https://bazhum.muzhp.pl/media/texts/niepodlegosc-i-pamiec/2009-tom-16-numer-2-30/niepodleglosc_i_pamiec-r2009-t16-n2_30-s263-272.pdf)).
- **Historical fact (medium-high):** the German attack of 1 September 1939 at dawn, without a declaration of war, from the west, the north and the south; the German tanks at Warsaw on 8 September; the government leaving Warsaw in the first week of the war and its way to the south-east, to Kuty on the Romanian border.
- **Historical fact (medium):** the volunteer workers' battalions formed by PPS for the defence of Warsaw from 6 September.
- **Alternate-history outcome:** a cabinet of PPS that stays in Warsaw until the last moment and then moves east, with the workers of PPS and of the unions forming the battalions; the same way to the south-east for the cabinets of the right, the national democrats after their coup and the Military Government; Soviet Poland at the end of August 1939, with nobody knowing whether Germany will strike at it and whether the Soviet Union will stand at its side.
- **Gameplay simplification (P):**
  - **One page without numbers (E1A, E2A).** After the balance of chapter IV the page „Epilog”, headed „Wrzesień 1939”, says in four short paragraphs: the attack, the fast advance though the Polish army fights back (E3), what becomes of the cabinet that governs, and Warsaw defending itself. It is a story of the outbreak of the war, not a summary of the state of the country; when a civil war is still going on, the first sentence says so.
  - **The government (E3).** One sentence for each kind of cabinet: the sanacja, the Military Government, the national democrats after their coup, the right, a cabinet of PPS, a cabinet with our ministers, a cabinet we back from outside, and any other.
  - **Soviet Poland (E4A).** „Sierpień 1939”: the end of August, who governs Soviet Poland, and the uncertainty whether Germany will strike; no attack of 1 September.
  - **No foreign policy (E7A).** The epilogue speaks neither of Munich, nor of the British guarantee, nor of the pact of 23 August 1939; more epilogues are to come with the foreign policy.
  - **The page of the end (E5A).** „Koniec gry” with the balance of chapter IV, the achievements of this game and a new game; the pages of the end after the purge and after the victorious revolution offer the same.
  - **Three achievements (E6 without „Jedna partia”).** „Do września”: PPS lasted until September 1939 as a legal party (not after the merger into the PZPR); „Rząd z wyborów”: in September 1939 a cabinet governs that was neither imposed by a coup nor Soviet, after an election under neither the law of the sanacja nor that of the right; „Premier z PPS we wrześniu”.
- **Unresolved research questions:** the date on which President Mościcki left Warsaw (the epilogue does not name the President) — TBD — historical research required; the part of the trade unions in the workers' battalions of Warsaw (the epilogue names them only under a cabinet of PPS) — TBD — historical research required.

## PL-CARDS-2.22 — a cabinet with the communists elected in a fair election, and its seven cards

- **Authority:** the user's note of 28 December 2026 that the game has no scenario of governing with communists elected in a democratic election; the user's answers to the plan of 2.22, „d1 w sensie to zalezy od naszych relacji z nimi, generalnie B ale nawet jesli slabe relacje to od 35 nawet przy zlych relacjahc / d2 C / d3A / d4A / d6 A / d7 A / d8A”; „znieś w rozdziale IV” on the rule of 185 MPs of our own clubs after an election; and „Wszystkie siedem” on the seven cards of such a cabinet.
- **Sources (accessed 28 December 2026), all seen in search results only:**
  - The Franco-Soviet Treaty of Mutual Assistance was signed in Paris on 2 May 1935 and the Czechoslovak–Soviet treaty on 16 May 1935, the second modelled on the first: the [English Wikipedia on the Franco-Soviet Treaty of Mutual Assistance](https://en.wikipedia.org/wiki/Franco-Soviet_Treaty_of_Mutual_Assistance) and a German law journal of 1935 ([zaoerv.de](https://www.zaoerv.de/05_1935/5_1935_1_b_626_626_1.pdf)).
  - The Polish–Soviet pact of non-aggression of 25 VII 1932, as in PL-CARDS-2.05.
  - The KPP was outlawed, and communist activity carried criminal penalties in the Second Republic: [przystanekhistoria.pl on the KPP in the Poznań voivodeship](https://przystanekhistoria.pl/pa2/teksty/67056,Komunistyczna-Partia-Polski-w-wojewodztwie-poznanskim-w-latach-II-Rzeczypospolit.html); its legal activity lasted only from December 1918 to about June 1919: the article of Zaporowski in *Res Gestae* ([resgestae.uken.krakow.pl](https://resgestae.uken.krakow.pl/article/download/7305/6717/21656)), as summarised in the search results.
  - The International Brigades: the executive committee of the Comintern met on 18 September 1936, the brigades were made official by a decree of the Spanish government of 22 October 1936, the first volunteers came to Albacete in mid-October 1936, and the brigades were disbanded after a decision of September–October 1938: the [English Wikipedia on the International Brigades](https://en.wikipedia.org/wiki/International_Brigades).
  - The Polish volunteers, the Dąbrowszczacy, are estimated at about 4–5 thousand; according to an IPN text the Polish state stripped them of Polish citizenship: the [POLIN collection on the Dąbrowszczacy](https://kolekcje.polin.pl/en/dabrowszczacy-poles-defence-spanish-republic-1936-1939) and the [IPN note on the street name „Dąbrowszczaków”](https://ipn.gov.pl/pl/upamietnianie-i-identyfikacje/upamietnianie-walk-i-meczenstw/dekomunizacja/zmiany-nazw-ulic/nazwy-ulic/nazwy-do-zmiany/37004,ul-Dabrowszczakow.pdf).
  - The arrests of Polish communists in the Soviet Union, the leaders of the KPP summoned to Moscow, and the Polish operation of the NKVD from 11 VIII 1937, as in PL-CARDS-2.20.
- **Historical fact (medium-high):** the pacts of mutual assistance of France and Czechoslovakia with the Soviet Union of May 1935; the Polish–Soviet pact of non-aggression of 1932; the International Brigades from the autumn of 1936.
- **Historical fact (medium):** the KPP was illegal almost from its founding; the volunteers from Poland in Spain and the loss of their citizenship; the leaders of the KPP summoned to Moscow and arrested there.
- **Alternate-history outcome:** a cabinet of PPS with ministers of the KPP or backed by it from outside after a fair election in 1935–1939; the joint list „Front Ludowy (PPS i KPP)”; a communist minister of Labour, of Industry and Trade or of the Interior; an amnesty and a legal KPP; a Polish–Soviet pact of mutual assistance; the nationalisation of large industry and the banks, or a law on works councils; open help of the Polish state to the Spanish Republic; leaders of the KPP who stay in Poland, break with Moscow and bring part of their party into PPS; rallies of the right and a pastoral letter of the bishops against the communists in power.
- **Gameplay simplification (P):**
  - **The gates of the KPP (K1).** Until VII 1935 the KPP enters a cabinet of PPS with ministers at a relation of 70 (65 in the broad left) and backs it from outside at 65; from VIII 1935, after the line of the popular front of the Comintern (PL-CARDS-2.11), it backs or enters a cabinet of PPS whatever the relations.
  - **Ministers or support from outside (K2C).** In the variants of the left the summary of the formation has a switch „Poparcie komunistów z zewnątrz” (or, in the workers' front, „Komuniści bez ministrów, z poparciem rządu z zewnątrz”): the 64 MPs of the KPP vote for the cabinet without a portfolio. A minister of the KPP takes the first free portfolio of Industry and Trade, Labour, Agriculture, Education, Justice, the Treasury, the Interior and Foreign Affairs.
  - **The joint list (K3A).** While our front with the communists lasts and the election is fair, PPS and the KPP may stand on one list, „Front Ludowy (PPS i KPP)”, which the KPP always accepts.
  - **The ludowcy (K4A).** While the front lasts the ludowcy refuse a cabinet with ministers of the KPP and enter a cabinet of PPS without them at a relation of 65.
  - **The dissolution (K6A).** The card of the dissolution of the KPP of 1938 does not come while it sits in our cabinet or backs it.
  - **The departure (K7A).** The KPP leaves when our relations fall below 40, or 10 below their level when it came in if that is lower, and after two refused demands in a row; a cabinet without a majority without its votes then falls. **The army (K8A):** ministers of the KPP −20, its support from outside −10.
  - **The rule of 185 MPs** of our own clubs after an election does not apply in chapter IV.
  - **The seven cards** come while a cabinet of PPS governs in chapter IV with the KPP as a member or a backer, at most one a month and each once: „Teki dla komunistów” at once, only with ministers of the KPP (Labour: the KPP +3, the trade unionists +4; Industry and Trade: the KPP +5, the industrialists displeased; the Interior: the KPP +10, the national democrats −5, the Christian Democrats −3, the right stronger, the trust of the police −5, the army −10 while the KPP holds the Interior); „Bolszewicy w rządzie” a month after the communists come in (a ban on the rallies: democracy −3, the national democrats −5, the Centre +3; an answer in „Robotnik” for 1 resource: the workers' trust +2, the right a little stronger; no answer: the Centre −2, the right stronger, the peasants' trust −2); then, two months apart, „Procesy moskiewskie i nasi sojusznicy” (VIII 1937 – VII 1938), „Ochotnicy do Hiszpanii” (VIII 1936 – IX 1938) and the demands „Amnestia i legalizacja”, „Pakt ze Związkiem Sowieckim” and „Upaństwowienie przemysłu”, the first three months after the communists come in.
  - **The demands.** A full amnesty and a legal KPP: the KPP +10, the national democrats −5, the right stronger, the police −5, the army −5, the Centre +5, the Left −3, and 3% of the share of PPS among the workers goes to the KPP; an amnesty without those convicted of espionage and violence: the KPP +4, the national democrats −2, the Centre +2 and the same 3%; a refusal: the KPP −10, the Left +4, the Centre −2. The pact of mutual assistance: the KPP +8, the national democrats −5, the Christian Democrats −3, the right stronger, the army −5, the Centre +4, the Left −3; keeping the pact of non-aggression: the KPP −8, the Left +3, the Centre −2. The nationalisation for 2 units of the budget: the workers' trust +3, the KPP +8, the business pressure +12, the right stronger, the Centre +5, the Left −5; works councils: the workers' trust +2, the KPP +3, the business pressure +5, the Left −2; a refusal: the KPP −8, the business pressure −3, the Left +4. Open help to Spain for 1 unit of the budget: the KPP +8, the Church −5 (the Christian Democrats −3 with it), the national democrats −3, the right stronger, the Left −4; a blind eye: the KPP +4, the right a little stronger, the Left −2; a ban: the KPP −8, the Left +4. The refusal, the pact of non-aggression and the ban count as refusals; any other answer to a demand clears the count.
  - **The Moscow trials.** Keeping the leaders in the country: a third of the MPs of the KPP join the club of PPS as MPs of the Left and a third of its voters come over to PPS, the Left grows stronger (+3), the KPP −10, the Centre +4, the Left −3; not interfering: the KPP −5, a tenth of its voters come over to PPS, the Left +4.
- **Unresolved research questions:** the legal act that outlawed the KPP and its date — TBD — historical research required; the date of the outbreak of the war in Spain, to be recorded with a source (the card comes from VIII 1936) — TBD — historical research required; the act depriving the Dąbrowszczacy of citizenship and its date — TBD — historical research required; the stance of PPS on the volunteers for Spain — TBD — historical research required; whether the KPP demanded in 1935–1938 the nationalisation of industry and the banks, an amnesty and a Polish–Soviet pact of mutual assistance — TBD — historical research required.

## PL-CARDS-2.21 — the cards of Soviet Poland in the user's words, the purge from 1938 and two cards in the people's republic

- **Authority:** the user's notes of 28 December 2026 on the outlines of the cards of 2.20 (the sentences on the patience of Moscow „chujowe zdanie, wybijajace z immersji”, „generalnie naduzywamy eufemizmu "Moskwa" wobec zwiazku sowieckiego”, the descriptions and options of „Republika Rad”, „Doradcy z Moskwy”, „Wrogowie ludu”, „Jedna partia”, „Kolektywizacja wsi” and „Sąd nad dawnym Centrum” written by the user, the sentences and results of „Wielka czystka”, „usunmy te opcje grania na zwloke” and „kilak z ych kart … moze tez przhjsc jak mamy rewlucje bez komunistw - kolchozy, wrogowie ludu”) and the answers to the plan of 2.21: „D1 A”, on D2 „ok ale "chca" "chce" to slabe slowa, pomyslny nad synonimami”, „imo Wydajemy ludzi, których żąda Moskwa. - tez powinno prowadzic do konca gry”, „D4 A” and „D5 A”; D3 was not understood and is settled as described below.
- **Sources:** none new; the Polish operation of the NKVD of 11 VIII 1937 as in PL-CARDS-2.20.
- **Documented fact:** none new. The word „socjalfaszyści” in the description of „Sąd nad dawnym Centrum” is the user's; its use by the KPP against PPS — TBD — historical research required (the source is to be recorded).
- **Alternate-history outcome:** as in PL-CARDS-2.20; also the collectivisation of the land and the arrests of the leaders of the old parties in the people's republic.
- **Gameplay simplification (P):**
  - The seven demands have two options, giving way and refusing; the option „Prosimy o czas do namysłu” is gone (a card delayed in a game saved before 2.21 comes back once). The refusal says only its effect: „Stosunki z KPP się pogarszają (−10).”, and after the merger into the PZPR, when there is no KPP, „Niezadowolenie Lewicy PPS wzrasta (+5).”, because the former communists are in the Left (D3, settled so that the refusal does not end up with a cost of 0 and nothing else). The sentences on how many refusals Moscow will bear are gone; the limit works as before but is not shown. A refusal is received with „Nasza odmowa zostaje przyjęta chłodno.” and, beyond the limit, with „Nasza odmowa spotyka się z milczeniem.”
  - The descriptions and the option titles are the user's words, with Polish letters, typing errors and inflection corrected: „Pracujemy nad nową konstytucją na wzór sowiecki”, „Przyjmujemy gości z Moskwy”, „Przystajemy na aresztowania” / „Nie godzimy się na aresztowania”, „Łączymy się z KPP w Polską Zjednoczoną Partię Robotniczą”, and the card „Ziemia do kołchozów” is now „Kolektywizacja wsi” with „Ziemia zostaje uspołeczniona” / „Ziemia zostaje w rękach chłopów”. „Sąd nad dawnym Centrum” keeps „Moskwa żąda procesu…” (D5A). The subtitles no longer say „chce”: „Komuniści naciskają na uchwalenie konstytucji na wzór sowiecki.”, „Związek Sowiecki oferuje nam doradców wojskowych.”, „Żądanie aresztowań w dawnych partiach.”, „Komuniści nalegają na zjednoczenie z PPS.”, „Co z ziemią po rewolucji?”, „Komuniści żądają sądu nad naszymi dawnymi towarzyszami.”, „Spór o województwa wschodnie.”, „Wieś broni się przed kolektywizacją.” and „NKWD sięga po naszych ludzi.” The notice of the win says „Odtąd komuniści i Związek Sowiecki będą naciskać na dalsze zmiany.”
  - „Wielka czystka” comes from I 1938 (D1A) or a year after the win when that is later, and still in the month after a refusal beyond the limit; the sentence on the NKVD is shown from VIII 1937. Its description speaks of the Soviet authorities, and the strength of the party is „Nie jesteśmy w stanie stawić oporu.”, „Możemy próbować stawić opór.” or „Mamy silną pozycję w kraju, możemy próbować stawiać opór.”; after a refusal beyond the limit the party counts as unable to resist. Handing over the people always ends the game with „Nasi działacze znikają w więzieniach NKWD. PPS istnieje dalej, ale tylko z nazwy.” „Bronimy naszych ludzi” is never greyed: for a party that cannot resist it ends the game; for a strong party „Wielu z naszych przywódców zostaje aresztowanych i wywiezionych do Moskwy, jednak część udaje się ocalić. Robotnicy widzą, że PPS nie dała się złamać.” (the strongest faction but the Left loses half of its strength, the portfolios stay ours, credibility +5, the KPP −10, all now said in the option); for a very strong one „Moskwa się cofa. Polska radziecka idzie własną drogą, na razie.” (credibility +5 now said in the option, the KPP −20). The end page is „Koniec gry”, also when the purge comes in chapter III, and the balance then has the button „Koniec gry” instead of the next chapter or the epilogue.
  - „Oddajemy ziemię chłopom” in „Wielki strajk chłopski” says its cost in Soviet Poland (the KPP −10, or the Left +5 after the merger) instead of the sentence on Moscow.
  - The people's republic (D4A): „Kolektywizacja wsi” and then „Wrogowie ludu”, with the same options and effects, come in the month of the win, while the Tymczasowy Rząd Ludowy governs before the election of the constituent assembly, and later only while PPS leads the government. Without the communists in the revolution „Radykałowie w naszych szeregach żądają…” the arrests and the firm hand in the peasant strike, and a refusal raises the discontent of the Left (+5); with them the communists demand and a refusal worsens the relations with the KPP (−10). Nobody counts the refusals and there is no purge. The peasant strike comes after the collectivisation only while PPS leads the government, and giving the land back is no refusal.
- **Alternative course:** none new.
- **Unresolved research questions:** the use of the word „socjalfaszyzm” by the KPP — TBD — historical research required.

## PL-CARDS-2.20 — Soviet Poland and the purge

- **Authority:** the user's answers of 28 December 2026 to the plan of stage 10 („Polska radziecka i czystka”), „1A / 2 A / 3 A / 4 A / 5 A / 6 A, Jedna partia nazywa sie PZPR :) / 7A / 8A / 9A / 10 A”, and the answer „ok” to the report of the first part, which proposed that the KPP have no seats on the single list after a czyn without it.
- **Sources:**
  - [W] Komunistyczna Partia Polski, https://pl.wikipedia.org/wiki/Komunistyczna_Partia_Polski (read 28 XII 2026): founded on 16 XII 1918 as the KPRP at the congress that merged the SDKPiL and PPS–Lewica, named KPP from 1925; its strategic aim, in the lead of the article, was the liquidation of the Polish state and the incorporation of its lands into the USSR as a Soviet republic; dissolved by the Comintern on 16 VIII 1938; 17,302 members in 1936 by the infobox. The arrests and executions of its leaders in the USSR in 1937–1938 are described in the same article (read in a summary, not checked word for word).
  - [W] Operacja polska NKWD (1937–1938), https://pl.wikipedia.org/wiki/Operacja_polska_NKWD_(1937%E2%80%931938) (read 28 XII 2026): order no. 00485 of 11 VIII 1937, carried out in 1937–1938; 139,835 people sentenced, at least 111,091 murdered and 28,744 sent to camps.
- **Documented fact:** the aim of the KPP given above; the Polish operation of the NKVD from 11 VIII 1937; the dissolution of the KPP in 1938; the kolkhozes of the collectivisation in the USSR. The name Polska Zjednoczona Partia Robotnicza is that of the party formed in December 1948 by the merger of the PPR and PPS — TBD — historical research required (the source is to be recorded).
- **Alternate-history outcome:** Soviet Poland after a czyn won in 1934–1936; the Tymczasowy Rząd Ludowy governing without a President and without a law-making Sejm; the seven demands of Moscow; the PZPR formed by PPS and the KPP before the war; kolkhozes in Poland and a peasant strike against them in 1937; the eastern voivodeships joined to Soviet Ukraine and Belarus; a purge of the Polish socialists demanded by Moscow; Soviet Poland going its own way after Moscow backs off.
- **Gameplay simplification (P):**
  - A win with the communists in the lead, with the vision of a republic of councils (on the path with the communists) or of the Soviet model (on the path without them), or without a vision on the path with the communists, no longer ends the chapter: play goes on month by month in Soviet Poland, in chapter III to V 1935 and in chapter IV to VIII 1939, also after a czyn won in chapter IV. A win without a vision on the path without the communists gives the people's republic of 2.08. The page „Gra w Polsce radzieckiej jest w przygotowaniu” is gone; a game saved after such an end before 2.20 shows a page that says the revolution has won and the game ends there.
  - The Tymczasowy Rząd Ludowy governs without a President. With the communists in the lead a communist without a name is premier, and the KPP holds the Interior, Military Affairs and Industry and Trade, PPS the rest; with PPS in the lead Czapiński is premier and the KPP holds Industry and Trade, none after a czyn without it. The Parliament deck is closed: „W Polsce radzieckiej Sejm tylko zatwierdza decyzje rządu, więc talia „Parlament” jest zamknięta.”
  - The election, 90 days after the win if before IX 1939 (as in 2.08), has one list, „Lista Tymczasowego Rządu Ludowego”: of 444 seats 15% go to the ludowcy in the government, and of the rest 60% to the leading party of PPS and the KPP and 40% to the other (to the KPP only when it rose with us or sits in the government; all to PPS after the merger). The turnout is 40% plus 1.2 times the share of the parties of the list in the polls, between 35% and 95%, and the result says that it shows how many people still believe in us. There is no election of a Marshal.
  - The demands of Moscow are seven event cards in a fixed order: „Republika Rad”, „Doradcy z Moskwy” (only while there is a Milicja), „Wrogowie ludu”, „Jedna partia” (only while the KPP exists), „Ziemia do kołchozów”, „Sąd nad dawnym Centrum” and „Ukraina i Białoruś”. The first comes two months after the win, each next one three months after the previous answer, none after the purge. Each has three options at no cost: give way; ask for time, once per card, so that it comes back after three months; or refuse, with the relation with the KPP −10. Moscow bears one refusal, one more with strong unions, one more with a strong Milicja in our hands and one more with unemployment below 15%, at most three, and one fewer, but at least one, when the communists lead; the option to refuse says how many it will still bear. A refusal beyond that brings the purge in the next month, without the option to defend our people.
  - Giving way: „Republika Rad” costs democracy −10, a tenth of our voters and the goodwill of the International (−10), and the discontent of the Left falls (−3); after „Doradcy z Moskwy” the Milicja is no longer ours and does not count for our strength in the purge, the discontent of the Left falls (−3) and that of the unionists grows (+4); „Wrogowie ludu” costs democracy −10, a twentieth of our voters, the International −10 and the relations with all parties outside the government −20; after „Jedna partia” the KPP disappears, its voters pass to PPS, its MPs to our club and the Left, the Left grows (+4), the members fall (−5 points), the International breaks with us (−20), the portfolios of the KPP pass to PPS and the result names the PZPR, while the other texts of the game keep the name PPS; „Ziemia do kołchozów” costs a third of our rural voters and the relation with the ludowcy (−20), and the discontent of the faction of the Peasants grows (+15) when it is in the party; „Sąd nad dawnym Centrum” costs democracy −5, members (−5 points) and the International −10; „Ukraina i Białoruś” costs democracy −5 and a sixth of our voters, improves the relation with the minorities (+10) and raises the discontent of the Piłsudczycy (+15), without a change of the map.
  - „Wielki strajk chłopski” comes after the kolkhozes, in VIII 1937 or six months after the concession when that is later: giving the land back (the ludowcy +10, the trust of the peasants +3) counts as a refusal; the army breaks the strike (another tenth of our rural voters, the ludowcy −15, democracy −5, the discontent of the Peasants +8); waiting costs the ludowcy −5 and raises the prices of food in the towns for three months.
  - „Wielka czystka” comes once, in VIII 1937 or twelve months after the win when that is later and before IX 1939, or in the month after a refusal beyond the limit; before VIII 1937 its description does not mention the NKVD. The party is weak, strong (strong unions and a strong Milicja in our hands) or very strong (also more workers' voters than the KPP, or no KPP, and no kolkhozes, or the land given back). Handing over the people Moscow wants leaves a weak party alive in name (half of the members leave, the factions lose half their strength and the KPP takes our portfolios unless the parties merged) and costs a strong one part of its leaders (the strongest faction but the Left loses half its strength, credibility −5 and one portfolio passes to the KPP). Defending them ends the game for a weak party, with the page „Koniec partii” and the balance of the chapter; costs a strong one part of its leaders but keeps the portfolios (credibility +5, the KPP −10); and lets a very strong one go its own way (credibility +5, the KPP −20): Moscow backs off and puts no more demands, and PPS leads the government with Czapiński as premier.
  - Off in Soviet Poland: the cards of chapter IV, the cards of the right with the plot and the coup of the nationalists, the election of the President and of the Marshal, the money of Moscow, its press card and the training in the USSR, and the notices of the new names of the sanacja. On: the ministries, the Party deck, the unions, May Day, the yearly card of the International and the cards of our rule in chapter III. After VIII 1939 come the balance and the page of the epilogue as before; the balance says „Polska stała się państwem radzieckim: nie ma prezydenta, a Sejm z jednej listy tylko zatwierdza decyzje rządu”.
- **Alternative course:** none new.
- **Unresolved research questions:**
  - the stance of the KPP on the eastern voivodeships, which by the summary of the same article was to give them to the Ukrainian and Belarusian SSRs (1926–1933, in a footnote) — TBD — historical research required; the card „Ukraina i Białoruś” does not say it;
  - the date and source of the founding of the PZPR (1948) — TBD — historical research required.

## PL-CARDS-2.19 — the option with Mościcki on the election of the President in chapter IV without the dead Piłsudski

- **Authority:** the user's answer of 28 December 2026 („Popraw teraz”) to the report of 2.18, which pointed out that on the card of the election of the President in chapter IV the option with Ignacy Mościcki still named him the candidate of the followers of Piłsudski and promised a better relation with Piłsudski, who died in May 1935.
- **Sources:** none new; the death of Piłsudski on 12 May 1935 as in the outline of chapters III–IV.
- **Gameplay simplification (P):**
  - In chapter IV the option is „Popieramy Ignacego Mościckiego, kandydata sanacji”. It improves the relation with the sanacja (+3), pleases the Piłsudczycy when they are in the party (−4) and raises the discontent of the Left (+3) and the Centre of PPS (+1), as before; the relation with Piłsudski no longer changes. The option says only the effects on the factions that are in the party.
  - In chapter III, while Piłsudski lives, the option and its effects are unchanged.
- **Alternative course:** none new.
- **Unresolved research questions:** none new.

## PL-CARDS-2.18 — the right in chapter IV: the young take over the national democrats, the rigged election of the President and the death of Dmowski

- **Authority:** the user's answers of 28 December 2026 to the plan of 2.18, which carried out R1A of the plan of stage 8 („Prawica w rozdziale IV (radykałowie przejmują endecję, choroba Dmowskiego, sfałszowane wybory prezydenta w XII 1936)”), moved to stage 9:
  - 1: instead of a news item a card in the user's words, „Zmiany w srodowisku ND. Frakcja "starych" ze schorowanym Romanem Dmowskim na czele slabnie a stery w stronnictwie przejmuja brdziej radykalni "mlodzi". Wcodza oni do rzadu i zapowiadaja bardziej radykalna polityke polonizacyjna i antykomunistyczna”, with a single option, „ze przyjmujemy do wiadomosci”;
  - 2A: the fraud only under a right that governs in an authoritarian way and only when its candidate would lose a fair vote;
  - 3A: the card after the fraud with a protest, a general strike and nothing;
  - 4A: a strike broken up by the police may bring the card of the czyn;
  - 5A: the death of Dmowski on 2 January 1939, with an election at once when he is President.
- **Sources:** the outline of chapters III–IV, §13 („Prawica”): in the Stronnictwo Narodowe the „young” took over the leadership in 1935; Roman Dmowski never stood for President, had a stroke in 1937 and died on 2 January 1939. [W] https://pl.wikipedia.org/wiki/Roman_Dmowski ; https://pl.wikipedia.org/wiki/Stronnictwo_Narodowe_%281928–1947%29
- **Documented fact:** the takeover of the leadership of the Stronnictwo Narodowe by the young (1935), the stroke of Dmowski (1937) and his death (2 I 1939); Dmowski as one of the founders of the national democracy.
- **Alternate-history outcome:** the young entering a cabinet of the right in 1937–1938; Dmowski as President; a rigged election of the President, with the police keeping part of the MPs of the left and the minorities out of the hall of the National Assembly, and its rerun after a general strike.
- **Gameplay simplification (P):**
  - The card „Zmiany w środowisku ND” comes once, in 1937–1938, while the right governs, with the single option „Przyjmujemy do wiadomości” (Koszt: 0): democracy −2, and from then on the cabinet of the right counts as one that governs in an authoritarian way, which opens the softer conditions of „Wspólna obrona konstytucji” of 2.15 and the fraud. The policy of Polonisation and against the communists that the card announces has no separate mechanics; the cards of 2.03–2.12 under the right carry it.
  - In chapter IV, when a right that governs in an authoritarian way (the National Government after a coup, the summary courts, the camp of isolation, the national amendment, its own electoral law without our victorious strike, the young in the cabinet or an earlier fraud) holds an election of the President whose fair vote elects someone else, the Marshal of the Assembly announces its candidate: democracy −3 instead of the −1 of an ordinary victory of the right, and the fraud is a precedent of the right. Any other right, and a caretaker cabinet, loses such an election.
  - The card „Sfałszowany wybór prezydenta” comes in the month after, while the right still governs: a protest (Koszt: 0; credibility +2, the national democrats −5), a general strike (Koszt: 2; the chance of the strike against the electoral law of the right of 2.11; if it holds the Assembly votes again without the police and the fair winner becomes President, with credibility +5 when it is our candidate, and the unions trust us more, +3; if not, the reach of the unions −5 and their trust −5; the strike breaks the pact with the Lewiatan) or nothing (Koszt: 0; the discontent of the Left of PPS +5).
  - A strike broken up by the police brings the card „Robotnicy chcą chwycić za broń” in the next month under the conditions of 2.17; after a czyn that broke out in chapter IV no second czyn comes.
  - On 2 January 1939 Dmowski dies. When he is President the Marshal of the Sejm acts and the election comes at once, with Adolf Bniński as the candidate of the right; under the right otherwise the news of the month tells it. After the death of a President in chapter IV, also of Daszyński (2.11), the election comes as soon as no cabinet is being formed, also under a caretaker cabinet, instead of only within three months; an acting Marshal without a name is not named in the texts.
  - Walks of chapter IV from VI 1935 under a cabinet of the right with a majority of its own, without an election of the Sejm before 1940: with the summary courts and a President of the centre elected in XII 1929 the election of XII 1936 is rigged for Bniński, and the strike either brings Stanisław Wojciechowski back in I 1937 or breaks down; without the summary courts Wojciechowski is re-elected fairly; with Dmowski as President the young enter the cabinet in I 1937, Dmowski dies, the election of I 1939 is rigged and the strike brings Maciej Rataj into the office; after a czyn of 1936 ending in a truce the election under a caretaker cabinet in I 1939 is fair. Every walk ends in VIII 1939 without an error.
- **Alternative course:** a cabinet of the right that holds on to the office of the President by force, and a general strike of the left that makes it yield.
- **Unresolved research questions:** the candidate of the „young” for President after the death of Dmowski: TBD — historical research required (the game puts forward Bniński).

## PL-CARDS-2.17 — the rising of the left and the peasants: the czyn rewolucyjny in chapter IV after the strikes of 1936 and the peasant strike of 1937, with allies, the government after a win, the term of prison and a second czyn

- **Authority:** the user's answers of 28 December 2026 to the plan of stage 9 („Zryw lewicy i chłopów”, outline of chapters III–IV, §12 step 9):
  - 1A with the user's notes „bez „Rząd zmienia ordynację” ze strajkiem politycznym” and „„Wielki strajk chłopski” tylko jak go popieramy, i generalnie tylko jak okoliczności sa sprzyjajace”, and the note that the mechanic of the rising in chapter IV „nie powinna sie jakos duzo roznic od rozdzilu 3”, so the rising is the czyn rewolucyjny of PL-CARDS-2.06 and PL-CARDS-2.08, not a separate strike on the engine of the coups planned in the outline (D5, K3);
  - 1C: favourable circumstances are a government that answers with force; the first version also required allies beside us, the ludowcy or the communists, but on its report the user chose „Jak w rozdziale III”: PPS may rise alone, and the allies only better the chances;
  - 2A: after a win the portfolios go by who fought;
  - 3A with the user's notes „co najmniej pol roku do 3 la lub ogloszonej amnestii” and „klęska po wyrokach śmierci sądów rewolucyjnych do konca rozdzialu”;
  - 4A: one new czyn in chapter IV once the leaders are free.
- **Sources:** none new; the strikes of the spring of 1936 (Kraków, Lwów) and the peasant strike of August 1937 as in PL-CARDS-2.11 and PL-CARDS-2.12, the alliance with the ludowcy as in PL-CARDS-2.15.
- **Gameplay simplification (P):**
  - In chapter IV the card „Robotnicy chcą chwycić za broń” comes only after the strikes of the spring of 1936 when PPS leads them and extends them to other branches, and after the solidarity strike with the peasants of 1937 when the police break it up; not after the other strikes of the unions, after a strike ended by an agreement or after the strike against the electoral law of the right. In the spring of 1936 the police have already fired at the strikers in Kraków, as the card of the strikes says. In chapter III the card comes as before.
  - As in chapter III, PPS may rise alone; the ludowcy join with the alliance of 2.15 or a relation of 60 (with the Stronnictwo Ludowe 70), and the option with the communists needs the conditions of 2.06.
  - With the alliance with the ludowcy of 2.15 (not with the democratic bloc, which falls apart when we take up arms) the ludowcy join by themselves, the czyn is crushed in its first days in 25% of the draws instead of 28% and the chance of a good month of the war is 0.18 instead of 0.125. The alliance comes in April 1937, so it can count only for the czyn after the peasant strike.
  - After a win the ludowcy who fought with us take Agriculture (the larger club when the Stronnictwo Ludowe has two), and the communists, as the smaller partner, Industry and Trade; when they have the upper hand the chapter ends as before.
  - After a defeat the leaders stay in prison for half a year when the czyn was crushed in its first days, for two years after a war, and after the death sentences of the revolutionary courts to the end of the chapter (after a czyn of chapter III to the end of chapter IV, as before 2.17). An amnesty frees them sooner: a new cabinet that is neither of the sanacja nor of the right, the President when PPS backs him from outside in his dispute with the generals, and entering a cabinet of the sanacja on the offer of the President or the Rząd Obrony Narodowej. When they come out the ban on the Milicja ends, so it can be built again.
  - After a czyn of chapter III that ended in a defeat or a truce, one new czyn may come in chapter IV once the leaders are free; a czyn that broke out in chapter IV has no successor.
  - Measured as in PL-CARDS-2.08 (unemployment 25%, attachment to democracy 20, the choices that strengthen the front, 1,500 draws each): with the alliance the czyn wins in 16.1%, ends in a truce in 25.3%, is lost in the war in 35.5% and crushed in its first days in 23.2%; with the ludowcy at a relation of 75 without the alliance 12.7%, 21.1%, 39.1% and 27.1%; alone 9.3%, 18.5%, 36.5% and 35.7%.
- **Alternative course:** a general strike of the workers and the peasants that turns into an armed czyn against the sanacja in 1936 or 1937.
- **Unresolved research questions:** none new.

## PL-CARDS-2.16 — the Government of National Defence with the democratic bloc: a lower threshold of the invitation and the portfolios of the allies

- **Authority:** the user's decision of 27 December 2026 („Obniż próg”) on the report of 2.15, which measured that with the democratic bloc and the solidarity strike with the peasants the relation with the sanacja falls to 1–14 by March 1939, below the threshold of 20 of R1A, so the invitation into the Government of National Defence almost never came; and the user's notes on the first versions of 2.16: with a threshold of 5 four of five measured paths were invited („za duzo”), and with 10 three of seven („wciaz za duzo, make it 1-2 / 7”).
- **Sources:** none new; the Government of National Defence as in PL-CARDS-2.12 and the bloc as in PL-CARDS-2.15.
- **Gameplay simplification (P):**
  - With the democratic bloc the sanacja invites PPS into the Government of National Defence with a relation of 12 or more instead of 20, without the condition of the low turnout of 1938. Under the right the bloc keeps the general threshold of 20, and the alliance with the ludowcy alone keeps the conditions of 2.12.
  - The party of the centre that enters with us takes the first free portfolio of those the sanacja offers PPS (the Treasury, Industry and Trade, Justice and Education), never the Interior, Military or Foreign Affairs, which 2.15 could give it.
  - Measured from VI 1935 in opposition under the sanacja: two of seven paths with the bloc and the solidarity strike are invited (relations 14 and 16), both without the demonstration against OZN and without the front with the KPP of 1935; the paths with the demonstration end at 1–8 and those with the front at 9–11, without the invitation.
- **Alternative course:** a cabinet of the sanacja widened in 1939 by PPS, the ludowcy and the Stronnictwo Pracy, as in PL-CARDS-2.15.
- **Unresolved research questions:** none new.

## PL-CARDS-2.15 — the alliances of the opposition in chapter IV: the demonstration against OZN, the Stronnictwo Pracy and the Democratic Clubs, the alliance with the ludowcy, the democratic bloc and the joint defence of the constitution against an authoritarian right

- **Authority:** the user's decisions of 27 December 2026 on the plan of stage 8, part 2 (O1A, S1A, K1A, R1A, Z1A) and his answers to the five questions of 2.15:
  - card 1 „Opozycja wobec OZN” (O1A): the description begins with the user's correction „Ogłoszono deklarację Obozu Zjednoczenia Narodowego, która…” and calls the politicians of NPR and the Christian Democrats, in his words, „związani z centrowym opozycyjnym stronnictwem Frontu Morges”; the options in his words, „Zgadzamy się” and „Nie przystępujemy do manifestacji”.
  - S1A: NPR and the Christian Democrats unite in X 1937 into one party, the Stronnictwo Pracy, as the ludowcy into the Stronnictwo Ludowe in 2.09; the Democratic Clubs have no MPs and no relation and appear only on the month page and in the bloc.
  - card 2 „Z kim idziemy?” (K1A): the description in the user's words; the option of the bloc renamed by him „Tworzymy szeroki blok demokratyczny z ludowcami i Frontem Morges”; the options say plainly that an alliance ends our support for the cabinet from outside.
  - answer 1 („A ale tylko skrajnej prawicy”): the softer conditions (the ludowcy 30 instead of 40, NPR or the Christian Democrats 20 instead of 30) only under the extreme right; answer 2 („A ale karta sie pojawia tylko jak prawica rzadzi w sposob autorytarny”): a card of its own under the right, „Wspólna obrona konstytucji”, only when the right governs in an authoritarian way; answer 3 (A): PPS is too radical while its characteristic Radicalism works; answer 4 (A): then only the ludowcy propose the demonstration and „Zgadzamy się” brings only the ludowcy closer; answer 5 (A): joining the demonstration ends our support for a cabinet of the sanacja from outside, and the option says so.
  - Z1A: the peasant strike of 1937 with an alliance; R1A: the Government of National Defence with the democratic bloc.
  - Assumption of this release, to be confirmed by the user: the extreme right is the right that governs in an authoritarian way, that is a cabinet of the national democrats after their coup (2.04), or one that used the national amendment, the summary courts or the camp without a verdict of chapter III (2.03), or that passed its own electoral law of chapter IV without a victorious strike of ours (2.11).
- **Sources (accessed 27 December 2026):**
  - The Front Morges was agreed in February 1936 in the villa of Ignacy Jan Paderewski in Morges by Władysław Sikorski and Paderewski, with Józef Haller, Wojciech Korfanty and Karol Popiel taking part; the plan was Paderewski as President and Wincenty Witos as premier; PPS refused to join, and part of the ludowcy joined: [dzieje.pl on the Front Morges](https://dzieje.pl/aktualnosci/front-morges) and the [Polish Wikipedia on the Front Morges](https://pl.wikipedia.org/wiki/Front_Morges).
  - The Stronnictwo Pracy was founded on 10 October 1937 by NPR, the Christian Democrats and the hallerczycy, with Korfanty as chairman and a council under Haller, and had about 20,000 members in 1938: the [Polish Wikipedia on the Stronnictwo Pracy](https://pl.wikipedia.org/wiki/Stronnictwo_Pracy).
  - The first Democratic Club was founded in Warsaw on 16 October 1937 by left-wing and non-party people, many of them earlier close to the sanacja, against the turn of OZN to the right; on 15 April 1939 the Democratic Clubs formed the Stronnictwo Demokratyczne: the [English Wikipedia on the Democratic Clubs](https://en.wikipedia.org/wiki/Democratic_Clubs).
  - The peasant strike of 16–25 August 1937, without PPS, and the boycott of the election of 1938 called by the Supreme Council of PPS: as in PL-CARDS-2.12.
- **Historical fact (medium-high):** the founding of the Stronnictwo Pracy on 10 October 1937 and of the Stronnictwo Demokratyczne on 15 April 1939; the Front Morges of February 1936 and the refusal of PPS to join it.
- **Historical fact (medium):** the first Democratic Club in Warsaw on 16 October 1937 and the people who founded the clubs (one encyclopedia); the plan of Paderewski as President and Witos as premier; the membership of the Stronnictwo Pracy in 1938.
- **Gameplay simplification (P):**
  - **„Opozycja wobec OZN”** comes once, the month after the card „Obóz Zjednoczenia Narodowego” of 2.14 or two months after it, while the sanacja governs and PPS has no ministers. „Zgadzamy się” costs 1 resource: the ludowcy +5, NPR and the Christian Democrats +5, the sanacja −5, the discontent of the Centre −2, and the bloc on the next card is open without the condition of the relation with NPR or the Christian Democrats. „Nie przystępujemy do manifestacji” costs nothing: the sanacja +3, the discontent of the Left +3. With the characteristic Radicalism only the ludowcy propose the demonstration and NPR and the Christian Democrats take no part. When PPS backs the cabinet of the sanacja from outside, joining the demonstration ends this support.
  - **The Stronnictwo Pracy.** In X 1937 NPR and the Christian Democrats unite when neither of them sits in the cabinet or backs it: one relation (the average of the two weighted by their MPs), one club and one list on the State tab, in the Sejm and at an election, and a cabinet or a list takes it only as a whole; the codes of the two parties stay. The month page says „NPR, chadecja i hallerczycy łączą się w Stronnictwo Pracy.” and, while the sanacja governs, „W Warszawie powstaje pierwszy Klub Demokratyczny.”, adding that the club joins the democratic bloc when there is one. In IV 1939 the month page says „Kluby Demokratyczne tworzą Stronnictwo Demokratyczne.”
  - **„Z kim idziemy?”** comes once in IV–VI 1937 while the sanacja governs, also the cabinet of the military after its coup of 2.14, PPS has no ministers and the card of the demonstration is not due or did not come in the same month. The alliance with the ludowcy needs a relation of 40 with the ludowcy: the ludowcy +10, the government −3, the discontent of the Left and of the Centre −2 and of the Piłsudczycy +3 while they are in the party. The democratic bloc needs the same and a relation of 30 with NPR or the Christian Democrats or „Zgadzamy się” on the first card, and no Radicalism: the ludowcy +5, NPR and the Christian Democrats (later the Stronnictwo Pracy) +10, the government −5, the discontent of the Centre −4 and of the Left +3. Our own way: the government +2. A front with the KPP greys both alliances, a pact of non-aggression with the KPP only the bloc; a party that sits in the cabinet or backs it is not in the alliance. An alliance ends our support for the cabinet from outside.
  - **„Wspólna obrona konstytucji”** comes in the same months instead, with the same options and effects, when the right governs in an authoritarian way (the assumption above), with the conditions of 30 with the ludowcy and 20 with NPR or the Christian Democrats; the bloc takes the parties of the centre outside the cabinet; there is no option with the sanacja.
  - **The effects of an alliance.** In the peasant strike of 1937 an alliance counts as good relations with the ludowcy (the strike costs 1 resource and has the better chance); staying aside ends it, and the ludowcy fall by 10 instead of 5. A boycott of the election of 1938 under the law of the sanacja lowers the turnout by 2 more points with the ludowcy and by 4 with the bloc. Under any other law PPS and its allies stand on one joint list formed by itself, „PPS i Stronnictwo Ludowe” (or with the names of the two PSL) or „Blok demokratyczny” („Blok obrony konstytucji” under the right). With the bloc the sanacja takes PPS into the Government of National Defence in 1939 with a relation of 20 or more, without the condition of the low turnout of 1938; the largest club of the ludowcy takes Agriculture and the largest club of the centre the first portfolio of an expert other than Labour, and PPS cannot choose these portfolios. A front with the communists or a czyn rewolucyjny breaks the bloc, with a notice of the month; the alliance with the ludowcy alone ends only in the peasant strike.
- **Alternative course:** a joint demonstration of the ludowcy, PPS and the people of the Front Morges against OZN; a formal alliance of PPS with the ludowcy in 1937–1939; a democratic bloc of PPS, the ludowcy and the Stronnictwo Pracy with the Democratic Clubs, going to the election on one list and entering a government of national defence; a bloc in defence of the constitution against a cabinet of the right.
- **Unresolved research questions:** why PPS refused to join the Front Morges — TBD — historical research required; the stand of PPS on OZN in 1937 — TBD — historical research required; whether the opposition ever planned a joint protest against OZN — TBD — historical research required.

## PL-CARDS-2.14 — the dispute in the sanacja after the death of Piłsudski: the successors of the Marshal, the President's camp and PPS, the Camp of National Unity, the coup of the military and the Piłsudczycy

- **Authority:** the user's answers of 27 December 2026 to the plan of stage 8, part 1:
  - card 1 „Następcy Marszałka”: the description in the user's words, with the name corrected to Walery Sławek (the user's text named Felicjan Sławoj Składkowski, who became premier only in May 1936), and one option; the option name „Czekamy na rozwój wypadków” after the user rejected „Śledzimy spór w obozie władzy”.
  - card 2a „Obóz prezydencki szuka kontaktu z PPS”: the user's idea (at least cool relations with the sanacja, the military ahead and one more condition); W1A with the user's note: no front with the communists and more than low support.
  - card 2b „Prezydent proponuje współpracę”: the description and the three options in the user's words; W2A with his words „amnestię dla naszych więźniów politycznych oraz ograniczenie prześladowań”.
  - card 3 „Obóz Zjednoczenia Narodowego”: the military around Rydz-Śmigły found it, not the whole sanacja; one option; with PPS in the cabinet the card says that OZN competes with the President's camp, and the President's people either break with the military and go to the election on a list of their own with PPS, or come to terms with them and PPS leaves the cabinet („Prezydent i marszałek się porozumieli”), depending on our strength, our moderation and the balance of power; O1A, O2A; the club of the President's people is named „Zjednoczenie Pracy i Demokracji”, chosen by the user after he rejected „Sanacja demokratyczna”.
  - card 4 „Wojskowi szykują zamach”: one option, saying who leads the plot and why (to bring back the spirit of Piłsudski); Z1A, Z2A.
  - card 5 „Piłsudczycy po śmierci Marszałka”: P1A.
  - the user's answers on the report of 2.14: the coup threatens any cabinet with PPS ministers, without the conditions of a premier of PPS and of our minister of Military Affairs; its chance depends on a new hidden scale of the relation of the army with PPS (armaments raise it; the communists, the Milicja and the revolution, and the law on the control of the army lower it); „Szansa i siła”: no coup at 50 or more, below it a chance that grows as the relation worsens and more of the army with the plotters; B: the plotters start with 34% of the army; against our cabinet our organisations defend it at once.
- **Sources (accessed 27 December 2026), all seen in search results:**
  - The cabinet of Walery Sławek was dismissed in October 1935 at the instigation of President Mościcki: P. Łossowski, Dzieje Najnowsze (rcin.org.pl); the day is not confirmed in these results.
  - The circular of premier Felicjan Sławoj Składkowski of July 1936 (13 or 15 July in the sources) gave General Edward Rydz-Śmigły the place of the second person in the state after the President, outside the constitution: Łossowski, Niepodległość i Pamięć (1999, bazhum.muzhp.pl) and dzieje.pl.
  - President Mościcki named Rydz-Śmigły Marshal of Poland on 10 November 1936 (11 November in another source): the English Wikipedia on [Edward Śmigły-Rydz](https://en.wikipedia.org/wiki/Edward_%C5%9Amig%C5%82y-Rydz) and [his cult of personality](https://en.wikipedia.org/wiki/Edward_%C5%9Amig%C5%82y-Rydz%27_cult_of_personality).
  - Colonel Adam Koc announced the Camp of National Unity on Polish Radio on 21 February 1937, in a version softened from the draft; its declaration stressed the defence of the country and the army and the bond of the Polish nation with the Catholic Church: the [English Wikipedia on the Camp of National Unity](https://en.wikipedia.org/wiki/Camp_of_National_Unity) and texts of 1937 in the Jagiellonian Digital Library (jbc.bj.uj.edu.pl). Koc gave the youth organisation of OZN to people of the ONR-Falanga: the same Wikipedia article.
- **Historical fact (medium-high):** the dismissal of the cabinet of Sławek in October 1935; the circular of July 1936; the baton of November 1936; the founding of OZN on 21 February 1937 and the content of its declaration.
- **Historical fact (medium):** the people of the ONR-Falanga in the youth of OZN (one encyclopedia).
- **Gameplay simplification (P):**
  - A new measure, the edge of the military in the sanacja, from 0 to 100, starts at 50 with the card „Następcy Marszałka”; the circular of VII 1936 and the baton of XI 1936 add 10 each, while the sanacja governs, with a notice of the month.
  - **„Następcy Marszałka”** comes once in X–XII 1935 while the sanacja governs; one option, costing nothing.
  - **„Obóz prezydencki szuka kontaktu z PPS”** comes once in VII–XII 1936 while the sanacja governs, PPS has no ministers in its cabinet, the edge of the military is 60 or more, the relation with the sanacja is 20 or more, there is no front with the communists and PPS has 12% or more in the polls. Talks bring the offer the next month; staying out: the edge +5, the discontent of the Left −2.
  - **„Prezydent proponuje współpracę”**: entering the cabinet gives Labour and one portfolio of Treasury, Industry and Trade, Justice, Agriculture and Education, the edge −20, the sanacja +5, the Left +6, the Centre −2; support from outside frees our prisoners of 1930 if they are still held, the police leave our strikes alone while PPS backs the cabinet, the edge −10, the sanacja +3, the Left +2; staying out: the edge +5, the Left −3.
  - **„Obóz Zjednoczenia Narodowego”** comes once in II–IV 1937 while the sanacja governs and renames it OZN; the notice of the month of 2.10 comes only if the card could not come. With PPS in the cabinet of the President the President's people break with the military with a chance of 0.35, plus 0.01 for each point of the relation with the sanacja above 40, plus 0.004 for each point of the average reach of the industrial and railway unions above 50, plus 2 for each point of the poll of PPS above 12%, minus 0.01 for each point of the edge of the military above 50, from 0.1 to 0.8; a strike of ours or a front with the communists after PPS entered the cabinet makes it 0. A split takes a quarter of the MPs of the sanacja (0.005 more for each point of the edge below 70, from a fifth to a half) to the club „Zjednoczenie Pracy i Demokracji”, which governs with PPS, starts with the relation of the sanacja +15, votes for the bills of the cabinet and of PPS, and takes the same share of the votes of the sanacja at the next election on a joint list with PPS; the sanacja −10, and the election of 1938 is held with real votes. Otherwise PPS leaves the cabinet, the edge +10, the sanacja −5, the Left −3.
  - **The relation of the army with PPS** is a hidden scale from 0 to 100, counted from the decisions of the game: 40 at the start; +5 each for backing the great building works of the sanacja, the Central Industrial District of our cabinet and the Government of National Defence; −20 for the KPP in the cabinet, −15 for the front with the communists, −10 for a strong or armed Milicja, −15 for a revolution or a czyn rewolucyjny, −5 each for the widened strikes of 1936 and the solidarity strike with the peasants, −10 for the law on the control of the army.
  - **„Wojskowi szykują zamach”** comes three months after the split, or from May 1937 to June 1939 against any cabinet with PPS ministers with a chance each month of 0.002 for each point of the relation of the army below 50 (none at 50 or more, at most 0.08); the coup comes the month after, with the engine of the coup of 2.04. The rebels have 40% of the army after a split (0.004 more for each point of the edge above 50, from 30% to 50%) and, against a cabinet with PPS, 34% and 0.002 more for each point of the relation below 50 (from 30% to 44%); the law on the control of the army leaves 15% fewer of them; the government has 34%. PPS in the cabinet defends it at once with the railway workers and, when it has free people, the Milicja; outside it defends the President or stands aside and then chooses its organisations. A victory of the military: a military cabinet to the end of the chapter, the club of the President's people back in the club of the sanacja, democracy −12, violence +8, the members −5%, the Milicja broken and banned. A defeat: the edge 0, PPS in the cabinet takes the Interior (or Military Affairs when the Interior is already ours; against a cabinet with PPS first Military Affairs, then the Interior), democracy +5 (+3 against our cabinet), violence +5, our credibility +5 (+3 when we only declared support from outside), the President's people +5; standing aside: the President's people −5.
  - **„Piłsudczycy po śmierci Marszałka”** comes once in VI–VIII 1935 while the faction Piłsudczycy is still in PPS: under the sanacja it goes over to the sanacja with its MPs and part of its voters, or stays (the Left +3); when Piłsudski died out of power and our relation with him was 60 or more, his people come to PPS (a tenth of the propensity of the voters of his party, the faction +5, the Left +5) or we go our own way (the Left −3, the Piłsudczycy +5).
- **Alternative course:** the President's people looking for allies on the left; PPS in a cabinet of the President or backing it for an amnesty; the split of the sanacja into OZN and a club of the President's people („Zjednoczenie Pracy i Demokracji”, a name invented for the game) going to the election with PPS; the coup of the military in 1937–1939, also against a cabinet with PPS ministers disliked by the army; the followers of Piłsudski joining PPS.
- **Unresolved research questions:** whether the President's camp ever sounded out PPS in 1936–1937 — TBD — historical research required; the exact day of the dismissal of Sławek and of the circular — TBD — historical research required; the name and the leaders of the youth organisation of OZN — TBD — historical research required.

## PL-CARDS-2.13 — the common cards of chapter IV, 1936–1939, under our rule: the pogroms, the ghetto benches, the Central Industrial District, the peasant strike against our cabinet, the KPP in the cabinet and the Government of National Defence

- **Authority:** the user's answers of 27 December 2026 to the plan of 2.13:
  - the pogroms: the options in the user's words („To sprawa lokalnych władz i sądów”, „Wysyłamy policję oraz wojsko”); P1A: a low trust of the police weakens the police and the army; P2B: the cabinet acts as a whole, whoever holds the Interior.
  - the ghetto benches: „Środowiska narodowe”, not „Narodowcy”, and the options in the user's words („Zostawiamy decyzję rektorom”, „Powinniśmy zakazać gett ławkowych, uczelnie, gdzie dochodzi do wystąpień antyżydowskich, zostają zamknięte”).
  - the Central Industrial District: the description in the user's words („Powstaje idea założenia okręgu przemysłowego między Wisłą a Sanem, z dala od granic RP”) and the note that the options concern the scale or the financing and who gains, one fully public and the other a partnership with business, in the realities of the time; the user's note on the report of 2.13: no subtitle, the second sentence of the description in his words („Huty, fabryki broni i elektrownie mogłyby dać pracę tysiącom robotników oraz zapewnić Polsce większą kontrolę nad strategicznymi gałęziami przemysłu”), and no sentence comparing the works with a large programme of public works.
  - the peasant strike: C2B with the note that very good relations with the peasant parties together with the worker-peasant alliance also prevent it; C3A: no strike when the ludowcy sit in our cabinet.
  - the KPP: while it governs it is not dissolved.
  - the Government of National Defence: the description of 2.12 without „żąda rządu”; R2A with the note that the parties of the second option depend on whom we govern with and who is in opposition; R3A: the new partners take the portfolios of the experts and our ministers stay.
- **Sources (accessed 27 December 2026), all seen in search results:**
  - Germany occupied Bohemia and Moravia on 15 March 1939 and proclaimed the protectorate the next day: history.com and the [English Wikipedia on the Danzig crisis](https://en.wikipedia.org/wiki/Danzig_crisis). On 21 March 1939 Ribbentrop asked the Polish ambassador Lipski to agree to the return of the Free City of Danzig to the Reich: a Dutch press chronicle of 1939 (dbnl.org), with the background of the German demands in the same Wikipedia article.
  - The Central Industrial District, with the investment plan of 5 February 1937, was paid for mainly by the state, because Polish private capital was too weak and unwilling to take on investments of this scale: G. Ostasz (IPN) and dzieje.pl; the detailed shares of the state and of private capital are in W. Samecki (1998) and M. Drozdowski, Kwartalnik Historyczny (1987), found but not read.
  - The pogroms, the ghetto benches, the peasant strike of 1937, the dissolution of the KPP and the demand of a government of national defence in 1939: as in PL-CARDS-2.12.
- **Historical fact (medium-high):** the occupation of Bohemia and Moravia on 15 March 1939; the district paid for mainly by the state.
- **Historical fact (medium):** the German demand for Danzig of 21 March 1939 (one press chronicle and the background of an encyclopedia).
- **Gameplay simplification (P):**
  - „Our rule” is a cabinet that is not of the sanacja in which PPS sits or which PPS backs from outside, also as a caretaker until the next cabinet is formed; the district, the peasant strike and the Government of National Defence need ministers of PPS.
  - **„Pogromy w miasteczkach”** comes once from May 1936 to December 1937 under our rule, whoever holds the Interior. „To sprawa lokalnych władz i sądów” costs nothing: the Bund −5, the Jewish deputies −3, the discontent of the Left +4. „Wysyłamy policję oraz wojsko” costs 1 resource: with a trust of the police of 45 or more the attacks stop, the Bund +10 and the Jewish deputies +3; otherwise they go on for weeks, the Bund +5 and the Jewish deputies +1; the national democrats −5 and stronger, the Jewish workers vote for PPS more readily and part of the Catholic workers less.
  - **„Środowiska narodowe żądają getta ławkowego”** comes once in X–XII 1937 under our rule, whoever holds Education. Leaving it to the rectors: some universities set apart benches, the Bund −5, the Jewish deputies −3, the Left +3. The ban with closing the universities where anti-Jewish incidents occur: the Bund +8, the Jewish deputies +3, the Left −2, the national democrats −5 and stronger.
  - **„Centralny Okręg Przemysłowy”** comes once from June 1936 to December 1937 while PPS has ministers in a cabinet that is not of the sanacja. Public money costs 3 budget units: from the month of the card to the end of the chapter 2 units of works with an output of 0.3 each and orders of 0.3, the industrialists displeased (+6), the Left −3. Private capital costs 1 budget unit: 1 unit of works and the same orders, the industrialists pleased (−5), the Left +4. An option is not available when the budget would fall below −3. There is no option of not building. The district works on under the next cabinet; under the sanacja its own district counts instead, and after our district neither „Wielkie budowy” nor „Wielkie inwestycje” comes.
  - **„Wielki strajk chłopski”** against our cabinet comes once in VIII–IX 1937 while PPS has ministers and the ludowcy do not, unless the step „Oddłużenie wsi” of the crisis plan was taken or our best relation with the ludowcy is 80 or more together with the characteristic „Sojusz robotniczo-włościański”. Accepting the demands costs 2 budget units: the ludowcy +10 and the trust of the peasants +3. The police: the ludowcy −15, the trust of the peasants −3, the discontent of the faction Peasants +8. Waiting: the ludowcy −5, and for three months the target inflation is 0.5 points higher. The sentence of the month page of 2.12 is left only when PPS sits in a cabinet of the sanacja.
  - **„KPP rozwiązana”** does not come while the KPP sits in the cabinet.
  - **„Rząd Obrony Narodowej”** under our cabinet comes once in III–IV 1939 while PPS has ministers and at least one party with MPs is in opposition (the national democrats, the Christian democrats, NPR, the ludowcy or the sanacja; the Stronnictwo Ludowe counts as one party). All the parties: the whole opposition enters, each of its parties +5, the right calmer (−3), the Left +6, the Centre −2; not with the KPP in the cabinet while the national or the Christian democrats are in opposition. The second option names the opposition without the national democrats and the sanacja and comes only when it differs from the first: the new parties +5, the national democrats and the sanacja −3, the Left +2. No change: the opposition −3, the right +2, the Left −2. The new ministers take the portfolios of the experts except Military Affairs, in turn by the size of their clubs, and our ministers stay; without experts they sit without portfolio.
- **Alternative course:** all five cards under a cabinet with PPS; the district built by such a cabinet, also as a partnership with private capital; a peasant strike against a cabinet of the left with the demands of debt relief and grain prices instead of the historical political demands of 1937; the national democrats and the sanacja in a government of national defence with PPS.
- **Unresolved research questions:** the shares of the state and of private capital in the real district (Samecki, Drozdowski) — TBD — historical research required; the demands a peasant strike would have made against a cabinet of the left — TBD — historical research required; which parties would have entered a government of national defence formed by a cabinet with PPS, and whether Military Affairs would have stayed with a general — TBD — historical research required.

## PL-CARDS-2.12 — seven common cards of chapter IV, 1936–1939: pogroms in the small towns, the ghetto benches, the great building works or investments, the great peasant strike, the KPP dissolved, the election of 1938 and the Government of National Defence

- **Authority:** the user's answers of 27 December 2026 to the plan of 2.12:
  - V1A: 2.12 brings the cards under the sanacja and the right; their variants for a cabinet of PPS come in 2.13.
  - the pogroms: no protest in „Robotnik” and in the Sejm, a card not tied to one historical incident; P2A with the note „darujmy sobie te milicje, niech nie będzie tej opcji”; P3A: when our minister holds the Interior, the police guard the towns.
  - the ghetto benches: P1C, a card of its own; the note that under the right they should come earlier and that we can act if we have an academic organisation or TUR; G1A: TUR is enough; G2A: under the right from X 1935 or the first October of its rule.
  - the building works: „pożyczka zagraniczna” instead of the French loan; the options in the user's words („Budowa COP jest strategiczna dla naszego bezpieczeństwa i rozwoju: nasze związki nie wchodzą rządowi w drogę”, „Związki buntują robotników przeciw budowom”); B1B with the note that founding the COP must still be possible under our rule; B2A with the note: under the right not „Wielkie budowy” but another name, such as „Wielkie inwestycje”, and „rząd”, not „prawica”.
  - the peasant strike: no option of help and protest; C1A: the variant against our cabinet without the debt relief of the countryside in 2.13.
  - the KPP: no option of only vetted members; K1A: one card; K2A: the KPP disappears from the game, and the Left grows stronger when we take its people in.
  - the election of 1938: without the turnout of 1935 and without a campaign to keep the voters at home; W1A with the note „i poprawne stosunki z sanacją (niewrogie)”; W2A: the turnout depends on our unions and our support.
  - the Government of National Defence: the description and the options in the user's words („W środowiskach inteligenckich i robotniczych rośnie presja na poszerzenie rządu o stronnictwa opozycyjne oraz na amnestię polityczną”, „Dołączamy się do apelu i żądamy Rządu Obrony Narodowej”, „Nie będziemy współpracować z rządem”); R1A: the variant under our rule in 2.13; the user's note on the report of 2.12: good relations with the cabinet are enough even without a low turnout, and the scenario of unity is for the cabinets of the right too.
- **Sources (accessed 27 December 2026), all seen in search results:**
  - The pogrom in Przytyk on 9 March 1936, with two Jews and one Pole killed, and the protest strike of the Jewish workers called by the Bund in the middle of March 1936: the [English Wikipedia on the Przytyk pogrom](https://en.wikipedia.org/wiki/Przytyk_pogrom) and encyclopedia.com; an editorial of „Robotnik” against the antisemitic excesses was reported by the Jewish Telegraphic Agency (jta.org).
  - The ghetto benches: the minister allowed the rectors to bring them in on 24 September 1937, the Warsaw Polytechnic did so on 5 October 1937, more than fifty professors protested, and the Jewish students protested by standing through the lectures: the [English Wikipedia on the ghetto benches](https://en.wikipedia.org/wiki/Ghetto_bench) and an article in a journal of the University of Łódź (czasopisma.uni.lodz.pl).
  - The Central Industrial District, planned from June 1936 and decided on 5 February 1937 (PL-CARDS-2.10), was paid for by the state budget and a French loan for armaments: G. Ostasz (IPN), as in PL-CARDS-2.10.
  - The peasant strike of 16–25 August 1937 called by the People's Party, with 44 dead by the official figures; the leadership of PPS stood aside, and solidarity strikes were local: the [English Wikipedia on the peasant strike of 1937](https://en.wikipedia.org/wiki/1937_peasant_strike_in_Poland) and dzieje.pl.
  - The Comintern dissolved the KPP on 16 August 1938, after its leaders summoned to Moscow had been arrested and many of them shot: the [English Wikipedia on the Communist Party of Poland](https://en.wikipedia.org/wiki/Communist_Party_of_Poland) and the article „Antykomunizm socjalistów” on przystanekhistoria.pl.
  - The Supreme Council of PPS called for a boycott of the election of 6 November 1938 on 27 September 1938; the turnout was 67.1%, and OZN won 164 of the 208 seats: the [English Wikipedia on the election of 1938](https://en.wikipedia.org/wiki/1938_Polish_parliamentary_election).
  - In the spring of 1939 the opposition demanded a government of national defence and an amnesty, and Rydz-Śmigły refused to receive a delegation of PPS: a publication of „Kultura Paryska” (spacer.kulturaparyska.com).
- **Historical fact (medium-high):** the pogrom in Przytyk on 9 March 1936; the ghetto benches from October 1937; the peasant strike of August 1937; the dissolution of the KPP in August 1938; the turnout of 67.1% in 1938 under the boycott of PPS.
- **Historical fact (medium):** the protest strike of the Bund in March 1936; the stand of PPS aside from the peasant strike; the refusal of the demands of a government of national defence in 1939.
- **Gameplay simplification (P):**
  - **„Pogromy w miasteczkach”** comes once from May 1936 to December 1937 while PPS does not lead the cabinet, without the name of a town. „Popieramy strajk Bundu” costs 1 resource, only without the line of no cooperation with the Jewish organisations: the Bund +10, the Jewish deputies +3, the national democrats −5 and stronger, the Jewish workers vote for PPS more readily and part of the Catholic workers less. „To nie nasza sprawa” costs nothing: the Bund −5, the Jewish deputies −3, the discontent of the Left +4. When our minister holds the Interior, the police guard the towns whatever we choose: the national democrats −3, the Jewish deputies +2 and the Bund +3.
  - **„Getto ławkowe”** comes under the sanacja once in X–XII 1937 (the rectors with the consent of the minister) and under the right in the first October to December of its rule in chapter IV from X 1935 (by order of the cabinet). „Młodzież TUR staje w salach razem ze studentami żydowskimi” costs 1 resource and needs TUR: the Bund +8, the Jewish deputies +3, the Left −2, the national democrats −3 and stronger. „To nie nasza sprawa”: the Bund −5, the Jewish deputies −3, the Left +3. When our minister holds Education, the rectors are not allowed to, as a sentence of the month page.
  - **„Wielkie budowy”** under the sanacja and **„Wielkie inwestycje”** under the right come once from February to September 1937. Keeping our unions out of the way: the government +5, the industrialists pleased, the Left +4, and under the right, which gives the work only to Christian Poles, the Bund −3. Rousing the workers against the works costs 1 resource: the government −8, the industrialists displeased, the Left −4, the trade unionists +4, and the works give half as much work. Under the right the investments begin in the month of the card, as large as the district of the sanacja.
  - **„Wielki strajk chłopski”** comes once in VIII–IX 1937 while PPS has no ministers and does not lead the cabinet. A solidarity strike in the towns costs 2 resources, or 1 with relations of 60 or more with the ludowcy, which also add 0.1 to its chance (at most 0.7), the chance of a strike against a precedent: when it holds, the ludowcy +12, the unions trust us more (+3) and credibility +3; otherwise the ludowcy +6, the unions −5 in trust and −5 in reach; the government −5 either way. The strike breaks the pact with the Lewiatan and, like every strike of ours, may bring the card „Robotnicy chcą chwycić za broń” in the next month. Staying aside: the ludowcy −5, the faction of the Peasants +5, the government +2, the industrialists pleased. While PPS sits in the cabinet the strike is a sentence of the month page.
  - **„KPP rozwiązana”** comes once in VIII–X 1938, whoever governs; it replaces the planned card of the communists disappearing in Moscow. Taking them in: half of the voters of the KPP go to PPS and the rest to the small lists, its MPs join our club and the faction of the Left, the Left grows stronger, the members +4, the Centre +6 in discontent and the police trust us less (−5). Closing the door: a fifth of its voters go to PPS, its MPs stay without a club, the Centre −3 and the Left +6. Either way the agreement, the front or the pact with the KPP end, and the KPP takes no more voters, money from Moscow or part in a czyn rewolucyjny.
  - **„Wybory 1938”** comes once in the month the election of 1938 is set under the law of the sanacja and replaces the sentence of the month page of 2.11: boycott again or stand this time, or the reverse. Changing the choice of 1935 has the effects of the card of 1935; repeating it has smaller ones. The turnout of a boycott is about 66% with unions and support as at the start of chapter IV and falls by up to 9 points as the unions reach 90% of the workers on average and the support of PPS reaches 14%.
  - **„Rząd Obrony Narodowej”** comes once in III–IV 1939 while PPS has no ministers and does not lead the cabinet, under the sanacja, the right or another cabinet, also when PPS backs it from outside. The cabinet takes PPS in when our relations with its party are good (60 or more), and with relations of 20 or more under the right or another cabinet always and under the sanacja when the turnout of the boycotted election of 1938 was below 60%; PPS then gets Labour and one more portfolio of five. Otherwise joining the appeal brings a refusal and credibility +3. Refusing cooperation: the government −5, the Left −3.
- **Alternate-history outcome:** a nationwide solidarity strike of PPS with the peasants; the young people of TUR standing with the Jewish students; the investments of a cabinet of the right in 1937; the members and MPs of the dissolved KPP in PPS; PPS standing in 1938; PPS in a Government of National Defence in 1939.
- **Unresolved:**
  - the date of the protest strike of the Bund (17 or 18 March 1936) and whether PPS supported it: TBD — historical research required;
  - the stance of PPS on the ghetto benches: TBD — historical research required;
  - the stance of PPS and its unions on the Central Industrial District: TBD — historical research required;
  - whether former members of the KPP joined PPS after 1938: TBD — historical research required;
  - who refused the demand of a government of national defence in 1939 and in what form: TBD — historical research required.

## PL-CARDS-2.11 — five common cards of chapter IV, 1935–1936, and the electoral laws: the communists propose a united front, an election without a real choice, the government changes the electoral law, the strikes of the spring of 1936 with Lwów, the trial in Moscow and the funeral of Daszyński

- **Authority:** the user's answers of 27 December 2026 to the plan of 2.11:
  - the card „Komuniści proponują zjednoczony front” (the title in the user's note on the report) in the user's wording („na kongresie w Moskwie doszło do zmiany linii Międzynarodówki Komunistycznej…”, „szukać porozumienia”, „jednolity front ludowy”, „pakt o nieagresji, ale nie wchodzimy w bliższą współpracę”, a plain „Odmawiamy”); F1A: only while PPS has no ministers; F2A: while the front lasts the ludowcy refuse a joint list and a cabinet with PPS.
  - W1A: a Sejm of 208 MPs; W2A: as in history the ludowcy, the national democrats and the Christian democrats boycott the election and the minorities stand; W3A: the election of 1938 uses the same law and the same choice of PPS; W4A: the card only under the sanacja, with the user's note „powinniśmy mieć scenariusz prawicowego autorytaryzmu i fałszowania wyborów” and his choice „Ordynacja prawicy”.
  - the strikes: „żądają od rządu zachowania porządku”; S1A: the options lead to the page of a strike; the user's question whether the strikes should lead to a czyn rewolucyjny (they do, through the card after any strike of ours) and his choice „Lwów w karcie czynu”.
  - the trial: „którzy pod przymusem przyznali się”, „To nie nasza sprawa”; M1B: „Bronimy wyroku” only while the front lasts; M2A: the condemnation ends the agreement at once.
  - the funeral: the user's note that it should be a card with one choice, „pokój jego duszy”; D1A: as President or Marshal his death opens the election of a successor.
- **Sources (accessed 27 December 2026), all seen in search results:**
  - The Seventh Congress of the Communist International in Moscow, 25 July – 20 August 1935, adopted the line of the popular front: the English Wikipedia and marxists.org.
  - Talks of PPS and the KPP in the summer of 1935 ended in a pact of non-aggression, which the Supreme Council of PPS declared ended on 7–8 November 1936, after the Moscow trial: J. Żarnowski, as recorded in the outline of chapters III–IV, and the [Polish Wikipedia on the Front Ludowy](https://pl.wikipedia.org/wiki/Front_Ludowy).
  - The election of 8 September 1935 under the law of 8 July 1935: 208 MPs in 104 districts of two seats, a turnout of about 46% after the boycott of the opposition; the sources differ on the split of the seats; the election of 6 November 1938 had a turnout of about 67%: the [English Wikipedia on the election of 1935](https://en.wikipedia.org/wiki/1935_Polish_legislative_election), the [English Wikipedia on the election of 1938](https://en.wikipedia.org/wiki/1938_Polish_parliamentary_election) and zpe.gov.pl.
  - The strike at the Semperit works in Kraków in March 1936 and the police firing at the demonstration of 23 March 1936: the [Polish Wikipedia on the strike at Semperit](https://pl.wikipedia.org/wiki/Strajk_w_Sempericie), the English Wikipedia „1936 in Poland”, zaxid.net and the „Ilustrowana Republika” of 24 March 1936.
  - Lwów, 14–16 April 1936: the funeral of the unemployed Władysław Kozak, killed by the police, turned into street fighting with barricades; the police fired and the army came out: the [Polish Wikipedia on the riots in Lwów](https://pl.wikipedia.org/wiki/Zamieszki_we_Lwowie_%281936%29), zaxid.net and the „New Zealand Herald” of 21 April 1936 (Papers Past).
  - The trial of Zinoviev, Kamenev and fourteen others in Moscow, 19–24 August 1936, ended with sixteen sentences of death: the [English Wikipedia on the Moscow trials](https://en.wikipedia.org/wiki/Moscow_trials).
  - Ignacy Daszyński died on 31 October 1936 in Bystra and was buried in Kraków on 3 November 1936; thousands came, and work in Warsaw stopped for five minutes: dzieje.pl and the [Polish Wikipedia on Daszyński](https://pl.wikipedia.org/wiki/Ignacy_Daszy%C5%84ski).
- **Historical fact (medium-high):** the congress of the Comintern of 1935 and its popular front; the electoral law of 1935 with 208 MPs and the boycott of the opposition; the shooting in Kraków on 23 March 1936; the trial of August 1936 with sixteen sentences of death; the death of Daszyński on 31 October 1936 and his funeral in Kraków.
- **Historical fact (medium):** the pact of non-aggression of PPS and the KPP in 1935 and its end in November 1936; the fighting in Lwów in April 1936; the turnout of about 46% in 1935 and 67% in 1938.
- **Gameplay simplification (P):**
  - **„Komuniści proponują zjednoczony front”** comes once from August to October 1935 while PPS has no ministers. The united popular front costs 1 resource: the agreement with the KPP of the party agenda is made at once, the relations with the KPP rise by 10, those with the ludowcy fall by 10 and those with the sanacja and the national democrats by 5; the Left is pleased (−4), the Centre (+6) and the trade unionists and peasants of PPS (+8) are not. While the front lasts the ludowcy refuse a joint list and a cabinet with PPS. The pact of non-aggression only improves the relations with the KPP (+5); the refusal worsens them (−5).
  - **„Wybory bez prawdziwego wyboru”.** An election set while the sanacja governs is held under the law of 1935. The card comes once, in the month the election is set. The Sejm has 208 MPs whatever the votes: about 85% for the sanacja, 25 MPs of the minorities and 6 others; PPS has 5 MPs when it stands and none when it boycotts. The turnout is 46% in 1935 and 67% in 1938 with the boycott of PPS and 9 points more when it stands, without the effect of the turnout on the voters. A boycott takes PPS out of a cabinet or support of the sanacja; until the next election a PPS without MPs has no Parliament deck and takes no part in the election of the Marshal. There are no joint lists under this law. The choice holds for the election of 1938 (since 2.12 the card „Wybory 1938” may change it, and the turnout of a boycott depends on our unions and support: PL-CARDS-2.12). An election without this law after a Sejm of 208 fills 444 seats again, and the quorum of a smaller Sejm is in proportion.
  - **„Rząd zmienia ordynację”** (the user's choice „Ordynacja prawicy”; the title, no observers and „możemy też nic nie robić” in his note on the report): in chapter IV a cabinet of the right with a majority of its own passes its own law three months before an election, instead of the card „Prawica szykuje wybory”. The minorities lose half of their seats to the national democrats, and the officials in the commissions take about 5 points of the votes of the left instead of 2. A boycott leaves PPS without votes and MPs; a political strike (2 resources, the chance of a strike against a precedent) withdraws the law when it holds and breaks the pact with the Lewiatan; doing nothing costs nothing and keeps our lists and MPs, but the law and the fraud stay.
  - **„Strajki wiosny 1936”** comes once in March or April 1936 while PPS has no ministers: the strikes of industry and the railways for wages, conditions and works councils, or of industry for wages only, lead to the page of a strike with its goal chosen; restraining them costs the trust of the unions (−5) and workers' votes, and pleases the government (+3) and the industrialists (−3). While PPS sits in the cabinet the workers strike anyway and the government answers on its card of a strike. In April 1936 the month page tells of Lwów unless our minister holds the police, and a card „Robotnicy chcą chwycić za broń” in the two months after it begins with Lwów.
  - **„Proces w Moskwie”** comes once from August to October 1936: a condemnation in „Robotnik” ends the agreement or the pact with the KPP at once; „To nie nasza sprawa” keeps it at a cost in credibility; „Bronimy wyroku”, only while the front lasts, pleases the KPP and angers the Centre and the trade unionists. The relation with the International changes without numbers on the card.
  - **„Pogrzeb Daszyńskiego”** comes once from November 1936 to January 1937 with one choice and no cost. When Daszyński is President in the game, the Marshal of the Sejm acts and the election of the President comes at once; when he is the Marshal, the Sejm elects a new one.
  - **The election of chapters III and IV** has an introduction of its own, with the law it is held under, instead of the text of the election of 1928.
- **Alternate-history outcome:** a united popular front of PPS and the KPP; PPS standing under the law of 1935; an electoral law of the right with the minorities cut down; Daszyński dying as President or Marshal.
- **Unresolved:**
  - the number of the dead in Lwów in April 1936 (8 in the press of 17 April, dozens or 19 to 49 in later accounts): TBD — historical research required;
  - the split of the seats of 1935 between the sanacja and the minorities (181 of 206 or 153 and 55 in different sources): TBD — historical research required;
  - whether the pact of non-aggression of 1935 was a written agreement: TBD — historical research required;
  - the stance of PPS on the Moscow trial of August 1936: settled in 2.41 (PL-FACTS-2.41) — its leadership and press sharply criticised the verdict;
  - the role of PPS and its unions in the strikes of the spring of 1936: TBD — historical research required.

## PL-CARDS-2.10 — the skeleton of chapter IV, June 1935 – August 1939: the entry after the death of Piłsudski, the premiers appointed by the President, „Sanacja”, OZN and ZNR, the elections of 1935 and 1938, the Marshals of the Sejm, the recovery with the investments of the sanacja and the balance after August 1939

- **Authority:** the user's decisions of 27 December 2026 on stage 7 of chapters III–IV:
  - 1A: three versions, 2.10 the skeleton, 2.11 five common cards of 1935–1936 and 2.12 seven cards of 1936–1939, each with its own plan of cards first; the election of the President of 1936 or later uses the card of chapter III.
  - 2A: what in chapter III is not tied to the years of the crisis goes on in chapter IV; the limit of two armed clashes starts again.
  - 3, with the user's note „moga zostac tylko oslabnac”: the piłsudczycy stay in PPS and only grow weaker; their fate in the struggle for the succession belongs to stage 8.
  - 4A: the historical premiers as sentences of the month page, appointed by the President.
  - 5A with the user's note: while the sanacja governs, „Sanacja” from November 1935 and OZN from February 1937; in opposition the party of the sanacja is ZNR, as in chapter II.
  - 6A: under the constitution of chapter III the Sejm is elected on the historical dates; otherwise the term of five years counts; the new electoral law and the boycott come with a card of 2.11.
  - 7A: the recovery goes on for every government, faster until the middle of 1936; under the sanacja the investment plan and the Central Industrial District add orders and works; about 15% out of work in 1939.
- **Sources (accessed 27 December 2026), all seen in search results:**
  - Edward Rydz-Śmigły became General Inspector of the Armed Forces by a decree of President Mościcki in the night of 12 to 13 May 1935, after the death of Piłsudski (the sources give 12 or 13 May): the [English Wikipedia on the General Inspector of the Armed Forces](https://en.wikipedia.org/wiki/General_Inspector_of_the_Armed_Forces) and an article in [Niepodległość i Pamięć 1999](https://bazhum.muzhp.pl/media/texts/niepodlegosc-i-pamiec/1999-tom-6-numer-2-15/niepodleglosc_i_pamiec-r1999-t6-n2_15-s33-43.pdf).
  - The cabinet of Marian Zyndram-Kościałkowski from 13 October 1935 (sworn in on 14 October) to 15 May 1936, and the cabinet of Felicjan Sławoj Składkowski from 15 May 1936 (some sources give 13 or 16 May) to 30 September 1939: the [English Wikipedia on Zyndram-Kościałkowski](https://en.wikipedia.org/wiki/Marian_Zyndram-Ko%C5%9Bcia%C5%82kowski) and [on Składkowski](https://en.wikipedia.org/wiki/Felicjan_S%C5%82awoj_Sk%C5%82adkowski).
  - The electoral law of 8 July 1935 with 208 MPs ([Dz.U. 1935 nr 47 poz. 319](https://api.sejm.gov.pl/eli/acts/DU/1935/319/text.html)); the order of the President of 15 July 1935 set the vote for 8 September 1935 ([the English Wikipedia on the election of 1935](https://en.wikipedia.org/wiki/1935_Polish_legislative_election)).
  - The orders of the President of 13 September 1938 dissolved the Sejm and the Senate a year before the end of their term and set the vote for 6 November 1938 ([the English Wikipedia on the election of 1938](https://en.wikipedia.org/wiki/1938_Polish_parliamentary_election), [Monitor Polski 1938 poz. 431](https://eli.gov.pl/eli/MP/1938/431/ogl/pol/pdf)).
  - Stanisław Car, Marshal of the Sejm from 4 October 1935 until his death on 18 June 1938; Walery Sławek from 22 June to 28 November 1938; Wacław Makowski from 28 November 1938 (the English Wikipedia gives 24 November) to 2 September 1939: [the Library of the Sejm on the Marshals of the Second Republic](https://biblioteka.sejm.gov.pl/muzealia_zbiory/marszalkowie-sejmu-ii-rp/?lang=en) and [its page on Makowski](https://libr.sejm.gov.pl/ars10/marshal/ehtml/makow179.html).
  - BBWR was dissolved by Walery Sławek on 30 October 1935 ([the English Wikipedia on BBWR](https://en.wikipedia.org/wiki/Nonpartisan_Bloc_for_Cooperation_with_the_Government); an article of the Łódź University Press places it a dozen or so days after the resignation of the cabinet). The declaration of OZN was read on Polish Radio by Colonel Adam Koc on 21 February 1937 ([the English Wikipedia on OZN](https://en.wikipedia.org/wiki/Camp_of_National_Unity) and an article in Rocznik Lubelski).
  - The investment plan of Eugeniusz Kwiatkowski, presented in the Sejm on 10 June 1936 and carried out from 1 July 1936 to the end of June 1940 ([the English Wikipedia on the Four Year Plan](https://en.wikipedia.org/wiki/Four_Year_Plan_(Poland))), and the decision of 5 February 1937 to concentrate the investments in the Central Industrial District, taken in the Sejm or in its Budget Committee, as the sources differ ([dzieje.pl](https://dzieje.pl/aktualnosci/decyzja-o-budowie-centralnego-okregu-przemyslowego), [G. Ostasz, IPN](https://ipn.gov.pl/pl/historia-z-ipn/237042,Grzegorz-Ostasz-Centralny-Okreg-Przemyslowy-idea-i-realizacja.pdf)).
- **Historical fact (medium-high):** Rydz-Śmigły as General Inspector from May 1935; the premiers Kościałkowski (13 X 1935) and Składkowski (15 V 1936); the elections of 8 IX 1935 and 6 XI 1938 after the order of 15 VII 1935 and the dissolution of 13 IX 1938; the Marshals Car (4 X 1935) and Makowski (28 XI 1938).
- **Historical fact (medium):** BBWR dissolved on 30 October 1935; the declaration of OZN on 21 February 1937; the investment plan from 1 July 1936; the decision on the Central Industrial District on 5 February 1937.
- **Gameplay simplification (P):**
  - **The entry.** The balance of chapter III leads into chapter IV. May 1935 passes without a decision of the month, and the opening page comes in June 1935, or later when chapter III waited for the end of a civil war or of an election. It says who governs, that the chapter lasts until August 1939, and, while the sanacja governs, that Rydz-Śmigły commands the army. The game cannot be started from chapter IV.
  - **The death of Piłsudski.** An agreement of PPS with Piłsudski himself expires; agreements with the cabinet of the sanacja go on. A cabinet of Piłsudski outside the sanacja falls. The piłsudczycy in PPS lose half of their strength and half of their seats in the club to the Centre; a faction exhausted by its splits stays as it is.
  - **The premiers.** While the sanacja governs, the President entrusts the office of prime minister to Kościałkowski in October 1935 and to Składkowski in May 1936, with a sentence on the month page.
  - **The names (5A).** While the sanacja governs it is called „Sanacja” from November 1935 and OZN from February 1937; in opposition a party still called BBWR becomes ZNR. The code of the party stays bbwr. The Library has descriptions of „Sanacja” and OZN.
  - **The elections (6A).** With the constitution of chapter III in force, the vote of 8 September 1935 is set in July 1935 when the Sejm elected before it still sits, and the vote of 6 November 1938 in September 1938 while the sanacja governs. Both use the lists of every election, the Sejm of 444 MPs and the turnout of the game; the electoral law of 1935 and the boycott come in 2.11. Without the new constitution the term of five years counts.
  - **The Marshal of the Sejm.** The sanacja puts forward Car until the middle of 1938 and Makowski after it; PPS puts forward a candidate without a name, as Daszyński was ill and died in October 1936, or backs the candidate of the government. Without the club of the sanacja the candidate of PPS stands against Maciej Rataj of PSL „Piast”. The effects are those of chapter III.
  - **The economy (7A).** The revival of chapter III ends in June 1936, and a weaker growth goes on after it for every government. While the sanacja governs, the investment plan adds public orders from July 1936 and the Central Industrial District public works from February 1937. Game values, measured from June 1935 with PPS in opposition: unemployment 23.6% in July 1935, 20.1% in July 1936, 16.2% in July 1938 and 14.5% in July 1939; without the investments 18.8% in July 1939.
  - **What goes on (2A).** The outflow and return of voters, the turnout, May Day every April, the unionists and the union dispute, the steps of the crisis plan, the cards of the governments of the sanacja, of the right and our own, the nationalist coup and the trust of the police, the Moscow money, the revolution and the czyn rewolucyjny, the yearly card of the International, the election of the President and the pact with the Lewiatan. The cards of chapter III that spoke of Piłsudski as living speak of the sanacja in chapter IV.
  - **The end.** After August 1939 the balance of chapter IV is compared with the end of chapter III, and the epilogue of September 1939 is in preparation; after a victorious revolution the game in Soviet Poland is in preparation.
- **Alternate-history outcome:** in the game the elections of 1935 and 1938 are held with the ordinary lists, so the sanacja may lose its majority and PPS may win the office of the Marshal; historically PPS boycotted both elections.
- **Unresolved:**
  - the exact sequence of the dissolution of BBWR and the resignation of the cabinet of Sławek in October 1935: TBD — historical research required;
  - who would have been the natural candidate of PPS for the Marshal after 1935: TBD — historical research required.

## PL-CARDS-2.09 — the ludowcy, the pact with the Lewiatan and civil marriage in chapter III: the Stronnictwo Ludowe as one party, PSL „Wyzwolenie” joining PPS with the faction „Chłopi”, the card „Lewiatan proponuje pakt” and the card „Śluby cywilne i rozwody”

- **Authority:** the user's decisions of 26 December 2026:
  - L1A: the Stronnictwo Ludowe is one club, one list and one relation, while the game keeps the two parties in its code.
  - L2A: it forms when both peasant parties are in opposition, from March 1931.
  - L3A with the user's note: instead of the PPLP, PSL „Wyzwolenie” joins PPS, the Stronnictwo Ludowe does not form, PSL „Piast” goes on alone, and PPS gets a new faction of peasants.
  - L4: the Stronnictwo joins a czyn rewolucyjny from relations of 70.
  - F1A–F6A: the faction „Chłopi”. Its strength is its share of the MPs. It has likes and dislikes, a split of it recreates PSL „Wyzwolenie”, it pushes the scale of the base towards the party of workers and peasants, and in the czyn the countryside always goes with us.
  - P1A with the user's note: the pact also needs good relations with the industrialists and a soft line of PPS towards capital.
  - P2.
  - P3B: 2 resources every half year.
  - P4A: a political strike or a strike of many branches, a takeover of factories or the czyn rewolucyjny breaks the pact.
  - S1A: once, from October to December 1931, under any government.
  - S2.
  - S3B: the same effects under every line towards the Church.
  - S4A: not when PPS holds Justice.
  - The decision 11A of 20 December 2026 on a separate small version with these three events.
  - The user's decisions of 27 December 2026: an anti-capital initiative of ours after the pact breaks it, and the strength of the faction „Chłopi” is capped.
  - The user's notes of 27 December 2026 on the pact:
    - the card can come in the whole chapter, and once more at least a year after a refusal;
    - the union „Lewiatan” makes the offer instead of the industrialists in general;
    - P5A with the note: a tax on the rich counts only when PPS stands behind it, and only in the last 5 years;
    - P6A with the note: the mood of the industrialists is no condition, but the anti-capital initiatives of PPS in the Sejm or in a cabinet are.
- **Sources (accessed 26–27 December 2026):**
  - The Stronnictwo Ludowe of 15 March 1931, formed from PSL „Piast”, PSL „Wyzwolenie” and the Peasant Party: PL-CARDS-1.97 and the [Polish Wikipedia](https://pl.wikipedia.org/wiki/Stronnictwo_Ludowe). Since 1.97 the game counts the 18 MPs of the Peasant Party with PSL „Wyzwolenie”.
  - The project of the marriage law adopted by the Codification Commission on 28 May 1929: the catalogue record [Projekt prawa małżeńskiego uchwalony przez Komisję Kodyfikacyjną w dniu 28 maja 1929](https://bibliotekacyfrowa.pl/en/dlibra/publication/29355/edition/35389), seen only as a title.
  - Further details, all seen in search results (medium confidence):
    - the choice between a civil and a religious wedding;
    - divorce in the project;
    - the printing of its reasons in 1931;
    - the message of the Polish Episcopate against it, „W sprawie projektu ustawy o małżeństwie. Orędzie Episkopatu Polski” (Miesięcznik Kościelny 1931, pp. 206–208);
    - the fact that the Sejm never enacted it.

    The two articles are [an article in Kościół i Prawo, 2020](https://ojs.tnkul.pl/index.php/kip/article/download/13330/13086) and [„Attempts to codify personal matrimony law in the Second Polish Republic: a fiasco or perhaps a success?”](https://ejournals.eu/en/journal/kshpp/article/attempts-to-codify-personal-matrimony-law-in-the-second-polish-republic-a-fiasco-or-perhaps-a-success) (Krakowskie Studia z Historii Państwa i Prawa).
  - The Lewiatan, seen in search results (medium confidence):
    - founded on 15 December 1919 as the central union of Polish industry, mining, trade and finance;
    - directed by Andrzej Wierzbicki;
    - its name first a mockery of its socialist critics, later used by the industrialists themselves;
    - merged on 8 May 1932 with the Upper Silesian union of mining and steel industrialists into the Centralny Związek Przemysłu Polskiego.

    The sources are [Rzeczpospolita, „Lobbyści II RP”](https://www.rp.pl/plus-minus/art5076281-lobbysci-ii-rp), [U. Zagóra-Jonszta, „Optimum” 2021](https://repozytorium.uwb.edu.pl/jspui/bitstream/11320/10508/1/Optimum_1_2021_U_Zagora_Jonszta_Wielki_kryzys_gospodarczy.pdf) and [Wprost on Andrzej Wierzbicki](https://www.wprost.pl/10475).
- **Historical fact (medium-high):** the Stronnictwo Ludowe was formed on 15 March 1931.
- **Historical fact (medium):** the Lewiatan was the union of the great industrialists from 1919 and was merged into the Centralny Związek Przemysłu Polskiego on 8 May 1932.
- **Historical fact (medium):** the project of 28 May 1929 provided a civil or a religious wedding by choice and divorce. The bishops opposed it in 1931, and the Sejm never enacted it.
- **Gameplay simplification (P):**
  - **The Stronnictwo Ludowe (L1A, L2A, L4).** It forms by itself, with a notice on the month page, in the first month from March 1931 in which neither peasant party governs or backs the cabinet. In the game it has:
    - one club on the top bar, in the hemicycle and on the State tab;
    - one list at an election;
    - one relation with PPS, at first the average of the two relations weighted by seats;
    - a place in a cabinet only as a whole.

    The cabinet variant and the joint list „PPS i Stronnictwo Ludowe” become available (the relation gate is 50 for the cabinet and 75 for the list). The Chjeno-Piast can no longer form. The Stronnictwo joins a czyn rewolucyjny from relations of 70 instead of the 60 of PSL „Wyzwolenie”.
  - **The card „Ludowcy się jednoczą” (L3A).** It comes from March 1931 when all of these hold:
    - neither peasant party governs or backs the cabinet;
    - PPS has fewer than 50 MPs and is in opposition;
    - PPS went to the last election with PSL „Wyzwolenie” and has relations of at least 75 with it.

    It has two options, both with Koszt: 0:
    - „Nie przeszkadzamy ludowcom w zjednoczeniu”: the Stronnictwo forms, and the discontent of the Left falls by 2.
    - „Proponujemy „Wyzwoleniu” wejście do PPS”: its MPs join our club. PPS takes two thirds of its voters and PSL „Piast” the rest, 15% of our voters among the workers leave for the KPP, and „Piast” goes on alone.
  - **The faction „Chłopi” (F1A–F6A).**
    - Its strength is the share of the former MPs of „Wyzwolenie” in our club, at most 40 (the user's decision of 27 December 2026): the share is 33 of 56 at the start of chapter III, so the strength is 40. Its discontent starts at 10.
    - It has no seat in the CKW and no candidate for President.
    - Its discontent rises with the agreement with the KPP (+8), with a change of the line to the councils, sympathy for the USSR or a party of the workers (+3), with the pact (+5) and with the vision of a Poland of councils or on the Soviet model in the czyn (+8).
    - Its discontent falls with the land reform (−5, or −8 for expropriation without compensation), with a land campaign (−2) and with the vision of a people's republic (−3).
    - Every month the working pole „Partia robotników i chłopów” lowers its discontent by 1 and „Partia miast” raises it by 1. Relations with „Piast” of 60 or more lower it by 0.5, and below 30 raise it by 0.5. The faction also pushes the scale of the base by 0.5 towards the party of workers and peasants.
    - A split or an expulsion recreates PSL „Wyzwolenie” with its MPs and voters in proportion to the part that leaves, and the relations with it fall by 15. There is only one split of the peasants, and it is whole.
  - **The card „Lewiatan proponuje pakt” (P1A, P2, P3B, P4A, P5A, P6A).**
    - When it comes: in any month of chapter III, to PPS in opposition, and after a refusal once more, at least a year later. Reformism must work, and no strike of ours may have started for 12 months. The user's notes on P1, P5 and P6 are read as further conditions:
      - the main opponent of PPS is not capital and the large landowners;
      - the crisis plan of PPS is not „Gospodarka planowa”;
      - PPS brought no anti-capital initiative in the last 5 years. The initiatives that count are a tax on the rich that PPS stands behind (its bill, its financial plan or a cabinet with its ministers), our bills on the progressive tax, on the expropriation of the estates without compensation and on the public control of a plant, whatever the vote, and our works councils and socialisation of coal mining.

      Taxes and laws of other cabinets do not count, and neither does the mood of the industrialists.
    - Signing it brings 2 resources every half year. The relations with the national right and „Piast” rise by 5, the discontent of the Left and of the peasants of PPS rises by 5, and 0.5% of our voters among the workers leave for the KPP every month.
    - The pact breaks, with a notice, after any of these:
      - a political, solidarity or general strike of ours, or one of many branches;
      - the plan „Gospodarka planowa” or its step „Rady robotnicze w przejętych zakładach”;
      - the takeover of failing plants in the financial crisis;
      - a new anti-capital initiative of ours, as listed above (the user's decision of 27 December 2026);
      - a czyn rewolucyjny.

      While the pact lasts, the cards of such initiatives say that the Lewiatan will break it.
    - Refusing it lowers the discontent of the Left by 3, and 5% of the voters of the KPP among the workers come back.
  - **The card „Śluby cywilne i rozwody” (S1A, S2, S3B, S4A).** It comes once from October to December 1931, under any government, unless PPS holds Justice. The effects are the same under every line towards the Church:
    - „Popieramy całą reformę”: Church −5, Christian Democrats −5, the discontent of the Left −3.
    - „Popieramy tylko śluby cywilne, bez rozwodów”: Church −2, Christian Democrats −1, the discontent of the Centre −2.
    - „Nie zabieramy głosu”: the discontent of the Left +3.

    The months are a game choice: the sources date the printed reasons and the message of the bishops only to 1931.
  - **Measurement.** From January 1931 in opposition with press work every month, in two cases:
    - With the Stronnictwo Ludowe, PPS polls 8% in January 1931, 9% in January 1932 and 11% in January 1935, and keeps 23 MPs.
    - After „Wyzwolenie” joins, PPS has 56 MPs and polls 14% in January 1932 and 18% in January 1935, the KPP 7% and „Piast” 10–11%. The strength of the peasants falls from 40 to 33 in four years, without a split.

    With reformism forced, the card comes in March 1931, when 5 years have passed since the wealth tax of 1926 that PPS answered for. The pact signed then pays 8 times, 16 resources by May 1935, and PPS polls 10% instead of 11% and the KPP 8% instead of 6%.
- **Gameplay simplification (P), the name:** the card calls the union of the industrialists the Lewiatan in the whole chapter, also after its merger of May 1932.
- **Alternate-history outcome:** PSL „Wyzwolenie” joining PPS, the faction of the peasants in PPS and a pact of PPS with the Lewiatan; none of this happened.
- **Superseded:** the note of PL-CARDS-2.08 that PSL „Wyzwolenie” stays a party of its own in 1934–1935; from 2.09 it can be part of the Stronnictwo Ludowe or of PPS.
- **Unresolved:**
  - the stance of PPS on the marriage project of 1929–1931: TBD — historical research required (also PL-GOV-CARDS-1.00);
  - whether the name Lewiatan stayed in common use for the Centralny Związek Przemysłu Polskiego after May 1932: TBD — historical research required.

## PL-CARDS-2.08 — the czyn rewolucyjny in chapter III: „sanacja” instead of „obóz”, the card „Robotnicy chcą chwycić za broń” after any strike of ours, the czyn without the communists, alone or with the ludowcy, its own cards of the war, the volunteers from Europe and a win that leaves the chapter going on

- **Authority:** the user's decisions of 21–26 December 2026: R1A, R2A, R3 (the chances of the czyn without the communists: about one win in ten alone and one in eight with the ludowcy, a truce about one time in six and one in five, and with the help of Moscow up to about one win in four), W1B, W2A, W3A, M5, U4A, U5A, U6A, P2 (the volunteers by the relations with the International: below 60 a small group, 60–84 a large one, from 85 a very large one), P3A, P4A, P5A, P6A with the user's note not to use the word „obóz”, P7A, P8A, O1A, O2A, S A, the user's redesign of the start (N1B with the note that the czyn may start from any strike of ours, not only a broken one; N2B; N3A), D1A, D2A and D3A.
- **Sources (accessed 26 December 2026):**
  - the People's Guard of PPS-WRN, created by the WRN in 1939 and from 1940 under the ZWZ, later the AK, and the People's Guard of the PPR, created in January 1942 and replaced by the Armia Ludowa on 1 January 1944: [People's Guard WRN](https://en.wikipedia.org/wiki/People%27s_Guard_WRN) and [People's Guard (1942–1944)](https://en.wikipedia.org/wiki/People%27s_Guard_(1942%E2%80%931944)) (Wikipedia), and R. Sodel, „Gwardia Ludowa. Zbrojne ramię PPR” ([IPN](https://ipn.gov.pl/pl/historia-z-ipn/archiwum/181630,Ryszard-Sodel-Gwardia-Ludowa-Zbrojne-ramie-PPR.pdf)), which dates the decision to 6 January 1942 and the formation to 28 March 1942; seen in search results only;
  - the Provisional People's Government in Lublin of November 1918 as in PL-CARDS-2.06 and PL-PPS-CKW-BIOS-2026-10-08;
  - the arrests of Brest and the camp of Bereza Kartuska as in the earlier entries of chapter III.
- **Historical fact (medium):** the name „Gwardia Ludowa” was used by the armed organisation of PPS-WRN from 1939 and by the armed organisation of the PPR from 1942, as in the sources above; no armed organisation of PPS bore it in 1934–1935.
- **Gameplay simplification (P):**
  - **The words (O1A, O2A, P8A, S A).** In the whole game the camp of Piłsudski is called „sanacja”; the camp of Bereza and the names OWP and ONR stay. The fighters are the people of the Milicja, the soldiers of the Gwardia Ludowa or the members of the squads of the KPP; the Milicja is called Gwardia Ludowa during the czyn on both paths, and the card of the training in the USSR is „Szkolenie Milicji w ZSRR”.
  - **The card (N1B, N2B, N3A, D1A, D2A, R1A, R2A).** From January 1934, in the month after any strike of ours that still goes on or was broken up by the police (not after an agreement), once a strike, when PPS is not in the cabinet (whoever governs), the Milicja is strong, the union of the railway workers or of industry is strong and radicalism or militarism works. „Wzniecamy czyn rewolucyjny razem z komunistami” is greyed with its reason below relations of 70 with the KPP or after condemning the Soviet model, and otherwise works as in 2.06; „Wzniecamy czyn rewolucyjny” is the czyn without the communists, which the ludowcy of PSL „Wyzwolenie” join by themselves from relations of 60; „Strajk zostaje strajkiem” raises the discontent of the Left by 5 and lowers the relations with the KPP by 10 if the communists called for the fight, and the card comes again with the next strike. The subtitle of both options of the fight begins with „Teraz albo nigdy, niech żyje Polska Ludowa!”, a sentence of the game. The Centre leaves the party on every path.
  - **Against a cabinet with a majority (D3A).** A czyn against a cabinet that is neither of the sanacja nor of the right lowers democracy by 5 and the relations with the International by 10, and a win over it brings no card about the people of the sanacja.
  - **The chances (R3).** Without the communists the czyn is crushed in its first days one time in three alone and in 28% with the ludowcy; the front moves more slowly than with the KPP (a smaller monthly move from a balanced fight), so a truce comes more often.
  - **The cards of the war without the communists (P3A, P4A, W2A, W3A).** In the first month „Jaka Polska po zwycięstwie” with „Na wzór Związku Sowieckiego”, „Republika ludowa z konstytuantą” and „Przywracamy zasady demokracji parlamentarnej oraz instytucje państwa demokratycznego”; in the second „Komuniści chcą się włączyć do walki” (the squads of the KPP join, which gives the KPP a say in the Tymczasowy Rząd Ludowy) and the volunteers; in the third „Prosimy Moskwę o pomoc” (greyed after condemning the Soviet model; the condition of Moscow is the squads of the KPP) and „Fabryki”; in the fourth the terror and the amnesty; in the fifth hunger, with food from Moscow only when Moscow helps.
  - **The volunteers (M5, P2).** On both paths in the second month; the size of the group follows the hidden relations with the International; they strengthen the front a little, a clearly or much, the ludowcy dislike them (−3), and with the help of Moscow they weaken the communists and the help a little; a refusal lowers the relations with the International by 3.
  - **A win (U4A, U5A, U6A, P5A, P6A).** With the communists in the lead or with a Poland of councils or on the Soviet model the chapter ends at once as in 2.06. With a people's republic the Tymczasowy Rząd Ludowy under Kazimierz Czapiński governs without a President until the election of a constituent assembly within 90 days, which the game holds as an election to the Sejm; with parliamentary democracy the President resigns, a cabinet of PPS with its allies governs, its premier acts as President until the end of the chapter, the election to the Sejm comes within 90 days and democracy grows by 5. Until the election the Sejm cannot bring this government down; the chapter ends in May 1935 or after this election. After a win over the sanacja Piłsudski, if alive, retires to Sulejówek, and the card „Co z ludźmi sanacji?” offers a trial for Brest and Bereza (or for whichever of them happened, or for breaking the Constitution; the Left −3, the list of the sanacja loses half its voters) or an amnesty (the Centre −3, democracy +3).
  - **A defeat with the ludowcy (P7A).** As in 2.06, and the leaders of PSL „Wyzwolenie” go to prison and the party loses a third of its voters.
  - **Measurement.** From the start of chapter III moved to January 1934 with unemployment 25% and attachment to democracy 20, 1,500 draws for each case, with the choices that strengthen the front (without taking in the squads of the KPP or asking Moscow unless said otherwise; the volunteers taken in): with the communists and without Moscow the czyn wins in 14.0%, ends in a truce in 11.3%, is lost in the war in 42.2% and crushed in its first days in 32.5%; with the communists and the money of Moscow 35.5%, 14.5%, 32.9% and 17.1%; alone 10.1%, 17.9%, 38.4% and 33.6%; with the ludowcy 11.3%, 21.0%, 39.8% and 27.9%; alone and asking Moscow in the third month 20.7%, 20.5%, 24.3% and 34.5%; with the ludowcy and asking Moscow 26.5%, 20.8%, 25.4% and 27.3%. A walk through the game with random choices from a win with a people's republic, with parliamentary democracy, with the Soviet model and without an answer to the card of the vision to the end of chapter III gave no error of the engine; after a win that leaves the chapter going on the election came in June 1934 and the chapter ended in May 1935.
- **Alternate-history outcome:** a czyn rewolucyjny of PPS in 1934–1935, alone, with the ludowcy or with the KPP, the Gwardia Ludowa of PPS, the Tymczasowy Rząd Ludowy and its government under Kazimierz Czapiński, the volunteers from Europe, the trial or the amnesty of the people of the sanacja and the retirement of Piłsudski to Sulejówek; none of this happened. The name Gwardia Ludowa is taken from the organisations of PPS-WRN and of the PPR of the years of the occupation.
- **Gameplay simplification (P), the ludowcy:** PSL „Wyzwolenie” merged into the Stronnictwo Ludowe on 15 March 1931 (the outline of chapters III and IV, §13); until the event „Ludowcy się jednoczą” comes in a later version (11A), the game keeps it as a party of its own in 1934–1935.
- **Unresolved:** how the ludowcy and the socialists of other countries would have answered an armed rising of PPS: TBD — historical research required.

## PL-CARDS-2.07 — the Socialist International in chapter III: the hidden relations of PPS with the International, the congress of Vienna in 1931, the debate on the united front in 1934 and the yearly card „Międzynarodówka” with the contacts with the socialists of other countries

- **Authority:** the user's decisions of 21–26 December 2026: the request for a card of the Socialist International in chapter III, built like the card of 1928 on calling the rule of the camp fascism, and for relations with the International that PPS builds; M1B (the relations are hidden), M2 (two answers at the congress, with the user's addition „albo nic nie nazywamy”, which the game reads as a third answer), M3 with the user's notes (the middle option different each year, with the socialist movements of several countries and what each gives PPS; the Austrian refugees only while PPS sits in the cabinet; three contacts reworded), M4A and M0A (the uprising without the communists and the volunteers from Europe in 2.08); the user's notes of 26 December 2026: one contact a card, never two, the new wording of the Scandinavian, Belgian and Czechoslovak contacts in the user's words, and a card on which the International debates the united front with the communists and PPS votes for, against or abstains, after which the dealings with the communists no longer change the relations.
- **Sources (accessed 21–26 December 2026):**
  - the IV congress of the Labour and Socialist International, Vienna, 25 VII – 1 VIII 1931: [Labour and Socialist International](https://en.wikipedia.org/wiki/Labour_and_Socialist_International) (Wikipedia) and the record of the reports to the congress on [HathiTrust](https://catalog.hathitrust.org/Record/006098861);
  - the International against a common front with the communists until it softened in November 1934, when its bodies left it to the parties of each country: the same Wikipedia page, a [chapter on Taylor & Francis](https://www.taylorfrancis.com/books/9781135780876/chapters/10.4324%2F9780203988107-12) (seen only in a search summary; low confidence) and a report in [The Communist International of 20 June 1935](https://www.marxists.org/history/international/comintern/ci/vol-12/v12-n12-jun-20-1935-CI-riaz-orig.pdf) (a communist source, seen only in a search summary; low confidence);
  - the pact of unity of action of the French socialists (SFIO) and communists of 27 July 1934 ([Assemblée nationale, Vers le Front populaire](https://www.assemblee-nationale.fr/dyn/histoire/il-y-a-90-ans-le-front-populaire-et-les-lois-sociales-de-la-republique/vers-le-front-populaire); [Larousse, Front populaire](https://www.larousse.fr/encyclopedie/divers/Front_populaire/120463));
  - the Danish settlement of the social democrats with the farmers' party of January 1933 ([Kanslergadeforliget, lex.dk](https://lex.dk/Kanslergadeforliget)) and the Swedish „kohandel” of the social democrats with the Farmers' League of May 1933 ([Sveriges Radio](https://sverigesradio.se/artikel/ulrika-knutson-om-kohandel-nu-och-da));
  - the Labour Plan of the Belgian Labour Party, adopted at its congress in Brussels on 24–25 December 1933 ([AMSAB](https://opac.amsab.be/Record/300010326/Description); [Plan De Man, Wikipedia](https://en.wikipedia.org/wiki/Plan_De_Man));
  - the Republican Defence League (Schutzbund) of the Austrian socialists and the exile of about 2,000 Austrian socialists in Czechoslovakia after the fighting of February 1934 ([DÖW, Political Emigration 1934](https://ausstellung.en.doew.at/m25sm91.html); W. Schellenbacher, [DÖW Jahrbuch 2016](https://www.doew.at/cms/download/5clne/jb2016_schellenbacher.pdf));
  - Witos, Bagiński and Kiernik leaving for Czechoslovakia after the final verdict of the Brest trial in September 1933, Lieberman and Pragier for France ([IPN, Zakończenie procesu brzeskiego](https://ipn.gov.pl/pl/historia-z-ipn/234206,Zakonczenie-procesu-brzeskiego.pdf));
  - the congress of 1928 and the answer of PPS: PL-LSI-1928.
- **Historical fact (medium):** the dates of the congress of Vienna, the French pact of unity of action of 27 July 1934, the Danish and Swedish crisis agreements of 1933, the Belgian Labour Plan of December 1933, the Austrian exile in Czechoslovakia after February 1934 and the departure of the Brest prisoners for Czechoslovakia in September 1933, as in the sources above.
- **Gameplay simplification (P):**
  - **The hidden relations (M1B).** A value from 0 to 100, not shown: 50 at the start of chapter III, 55 after calling the rule of Piłsudski fascism in 1928 and 40 after defending his cabinet there.
  - **The congress of Vienna (M2).** An event in the first month from July to September 1931 while the camp governs: „Nazywamy rządy obozu dyktaturą” (+5, the Centre −1), „Nazywamy je faszyzmem” (+10, the Left −3, the relation with Piłsudski −5) or „Nie nazywamy ich wcale” (−3). The intro mentions Brest when the arrests of 1930 took place in the game.
  - **The card „Międzynarodówka” (M3).** In the Party deck once a year from February 1931: „Płacimy składki i wysyłamy delegatów” (1 resource, +8), one contact drawn from those not yet made and possible now (1 resource, +3 and its own effect), or „Nie zajmujemy się tym teraz” (no cost and no decision of the month, the Centre −2). The contacts:
    - „Uczymy się od socjalistów austriackich organizowania oddziałów robotniczych”, until January 1934, with a Milicja: the Milicja fights a tenth better in every clash;
    - „Przyjmujemy socjalistów uciekających z Austrii”, from February 1934 and only while PPS sits in the cabinet: the Milicja +50, the agitation of the right +2;
    - „Uczymy się od skandynawskich socjaldemokratów porozumienia z partiami chłopskimi”, from 1933: PSL „Wyzwolenie” +5;
    - „Belgijscy socjaliści doradzają w formułowaniu planu przeciw kryzysowi”, from January 1934: credibility +3, the Centre −2;
    - „Brytyjscy związkowcy dzielą się doświadczeniem”: the reach of the union of industry +3;
    - „Uzgadniamy z socjalistami czechosłowackimi wzajemną pomoc w wypadku prześladowań politycznych”, until September 1933 while the Brest verdict is still ahead: the emigration after the verdict costs no credibility;
    - „Pomagamy niemieckim socjalistom na wygnaniu”, from March 1933: a quarter fewer people leave a Milicja broken by the nationalist coup or the party after a lost revolution.
  - **The debate on the united front.** An event in the first month from November 1934 to January 1935: „Jesteśmy za” (the KPP +5, the Left −3, the Centre +3), „Sprzeciwiamy się” (the Centre −3, the Left +3, the KPP −5) or „Wstrzymujemy się od głosu”. The vote does not change the relations with the International; the majority leaves the united front to each party, as in November 1934.
  - **Other changes (M4A).** Before November 1934 the press card about the money from Moscow −5 and the revolution with the communists −20; from November 1934 the dealings with the communists no longer change the relations, also when the debate card was not shown; the condemnation of the Soviet model +5 once; the volunteers from Europe come in 2.08.
  - **Measurement.** From the start of chapter III to May 1935, through the functions of the game: a player who pays the dues every year and calls the camp fascism in Vienna reaches 89 in January 1934 and 100 in May 1935; one who makes a contact every year and calls the camp a dictatorship 69 and 75; one who never deals with the International 60 and 60; a player of the KPP with two leaks of the money from Moscow and the revolution of February 1934 42 and 22.
- **Alternate-history outcome:** the Austrian socialists who fled in February 1934 joining the Milicja in Poland; the help of PPS to the German socialists in exile, its lesson from the British trade unionists and the shelter promised in advance for its leaders by the Czechoslovak socialists are game devices.
- **Unresolved:** the exact wording of the decision of the International of November 1934 and how it was voted, and how the delegates of PPS voted: TBD — historical research required; whether the congress of Vienna spoke of Poland or of the Brest prisoners and what the delegates of PPS said there: TBD — historical research required; whether PPS helped the German socialists in exile after 1933: TBD — historical research required.

## PL-CARDS-2.06 — the revolution with the communists in chapter III: the police breaking up our strikes under the camp and the right, the yearly wage demands from 1934, the card „Komuniści chcą zamienić strajk w rewolucję”, the civil war of the Tymczasowy Rząd Ludowy and its outcome

- **Authority:** stage 6 „Moskwa, skandal i rewolucja” of the outline of chapters III and IV (`docs/POLISH_CHAPTER3_4_OUTLINE.md` §8, „Wdrożone w 2.06”) and the user's decisions of 20 December 2026: 1A, 2A, 3A, 4A, 5B, 6B (with the user's note that many are sentenced to death), 7A, 8B, 10, 13B, the user's design of the civil war (at least three months; three states of the front; only „Kontynuujemy walkę” and „Proponujemy pertraktacje pokojowe”; the result after three to nine months), W1 (more event cards during the war, of which E1, E3, E4, E5, E6 and E9 were kept and E2, E7, E8 and E10 removed; some cards of the Party deck still come), W2A, W4A, W5A, F1A, F2A, R A, M B, the user's note that during the revolution the Milicja is called Armia Ludowa, and N4A (for 2.07). Two rules were added in the implementation so that decision 1A can happen at all, and are reported to the user: in chapter III the police of a cabinet of the camp or of the right break up our strikes (before 2.06 only the cabinet of Chjeno-Piast did so), and from January 1934 the workers present new wage demands once a year (before 2.06 no wage dispute could open after chapter I while the grievance of the workers stayed high).
- **Sources (accessed 20 December 2026):**
  - the Provisional People's Government in Lublin of November 1918, headed by Ignacy Daszyński, as in PL-PPS-CKW-BIOS-2026-10-08 (the account of the governments of November 1918 on the Zintegrowana Platforma Edukacyjna): the name of the revolutionary government of the game echoes it;
  - the outline of chapters III and IV, §8: „Zapalnikiem jest strajk, najwcześniej w 1934 roku” (a design rule, not a source).
- **Historical fact (medium):** in November 1918 a Provisional People's Government with Ignacy Daszyński at its head was formed in Lublin (PL-PPS-CKW-BIOS-2026-10-08).
- **Gameplay simplification (P):**
  - **The police and the strikes (1A).** In chapter III the police of a cabinet of the camp or of the right break up our strikes after a refused round of talks, as the police of Chjeno-Piast did in chapter I; with PPS in the cabinet they do not. From January 1934 the workers present new wage demands once a year while wages are low or their grievance is high, so the card of the dispute comes again.
  - **The card (7A, 13B, 2A, 5B).** From January 1934, once in the chapter, in the month after the police broke up our strike, when PPS is not in the cabinet of the camp or of the right, our relations with the KPP are at least 70, the Milicja is strong, the union of the railway workers (reach 70, readiness 40) or of industry (reach 60, readiness 40) is strong, radicalism works and PPS does not condemn the Soviet model. „Idziemy z komunistami”: the Centre of PPS leaves the party at once (the split of 1.90). „Strajk zostaje strajkiem”: the KPP −10, the discontent of the Left +5; the card does not come again.
  - **The first days (W2A, 8B).** The revolution is crushed in its first days in one case in three, in one in six with the help of Moscow, which comes whenever PPS has taken money from Moscow (2.05), and a little less often with a Milicja trained in the USSR and both unions strong.
  - **The civil war (F1A, F2A, M B, R A).** The Tymczasowy Rząd Ludowy of PPS and the KPP fights the government; the Milicja is called Armia Ludowa. Every month a card „Wojna domowa” shows the front — „Toczy się wyrównana walka”, „Zyskujemy przewagę” or „Nasz front się załamał”, without places — and offers only „Kontynuujemy walkę” and „Proponujemy pertraktacje pokojowe”, both without a cost. The front moves with a monthly chance that grows with the help of Moscow, a trained Milicja, both unions strong, unemployment above 20% and attachment to democracy below 40 (part of the army goes over to us, 3A) and the choices of the events. From the third month two months of advantage in a row win and two months of collapse lose; in the ninth month the advantage wins, a balanced fight ends in a truce and a collapse loses. The government accepts talks always while we have the upper hand, in half the cases in a balanced fight and never with our front collapsed; a refusal weakens the spirit of our fighters.
  - **The war and the rest of the game (W1, W4A).** During the war the decks of the Government and of the Parliament are closed, the Party deck keeps only „Składki partyjne”, „Jedność i kierownictwo”, „Związki zawodowe: organizowanie” and „Szkolenie naszych bojowców w ZSRR”, the other events wait, PPS can enter no cabinet, and the top bar shows the Tymczasowy Rząd Ludowy and the state of the front. The death of Piłsudski in May 1935 is news, and the chapter ends only with the outcome.
  - **The events of the war (W1).** One or two a month, each once: „Jaka Polska po rewolucji” (a republic of councils or a people's republic with a constituent assembly), „Fabryki” (the workers' councils take over the factories, or the owners stay under the control of the workers), „Terror rewolucyjny” (the revolutionary courts sentence to death, imprisonment to the end of the war, or a ban on lynch law, which changes the sentences after a defeat), „Moskwa” (weapons and advisers, but people of the KPP command the Armia Ludowa), „Rząd obiecuje amnestię” (our own amnesty for the soldiers, a threat to deserters or silence) and „Głód w miastach” (requisitions, ration cards for 1 resource, or food from Moscow, not after refusing the conditions of Moscow).
  - **The outcomes (6B, 7A, 10, W5A).** A victory ends chapter III at once with the page „Rewolucja zwycięża” and the report; the communists have the upper hand in the Tymczasowy Rząd Ludowy when Moscow helped and the choices of the war did not shift it, otherwise PPS leads it. A truce: an amnesty, the dissolution of the Sejm and an early election, and the Armia Ludowa becomes the Milicja again with half its people. A defeat: PPS stays legal but broken; the Armia Ludowa is dissolved and banned, a third of the members leave (a half after the death sentences of the revolutionary courts, a quarter after the ban on lynch law), the unions lose 20 of reach and of readiness, democracy −10, the right +10, the Left loses half its strength, „Robotnik” reaches fewer readers, and the leaders stay in prison to the end of the chapter, so that PPS can enter no cabinet; many are sentenced to death.
  - **Measurement.** From the start of chapter III moved to January 1934 with unemployment 25% and attachment to democracy 20, 1,500 draws for each case: without Moscow and with the choices that strengthen the front the revolution wins in 13.7%, ends in a truce in 9.1%, is lost in the war in 41.5% and crushed in its first days in 35.6%; with Moscow 34.1%, 13.2%, 34.9% and 17.7%; a player who proposes talks whenever the fight is balanced from the fourth month gets a truce in 31% without Moscow and 43% with it. A player who works with the KPP from 1931, expands the Milicja and reorganises it as Akcja Socjalistyczna, takes the money of Moscow, sends fighters to the USSR and organises industry meets every condition from January 1934 (10 draws under a weak and under a strong camp, with the same results); the police broke up the strike of January 1934 in 6 of 10 draws, and those six wars ended in 2 victories (August and December 1934) and 4 defeats.
- **Alternate-history outcome:** a revolution of PPS and the KPP in 1934–1935, the civil war, the Tymczasowy Rząd Ludowy of PPS and the KPP, the Armia Ludowa, the help of Moscow, the revolutionary courts and the outcomes; no revolution took place in Poland in 1934–1935.
- **Unresolved:** how the police of the camp answered the strikes of 1934–1935: TBD — historical research required; whether the KPP proposed any joint action to PPS in 1934 and how PPS answered: TBD — historical research required.

## PL-CARDS-2.05 — the money from Moscow in chapter III: the committees of the unemployed once more, three secret offers of money from the KPP, the press writing about money from unclear sources, and the training of our fighters in the USSR

- **Authority:** stage 6 „Moskwa, skandal i rewolucja” of the outline of chapters III and IV (`docs/POLISH_CHAPTER3_4_OUTLINE.md` §5, „Wdrożone w 2.05”) and the user's decisions of 20 December 2026: 0A (assumed, not objected: the money and the press in 2.05, the revolution in 2.06), 1A, 2A, 3B, 4 (no trap of the KPP), 5, 6a A, the user's own design of the press card (in the cabinet the police always cover the traces; accusing the reactionary press of lies always costs a little credibility, without a chance; outside the cabinet only this answer; no thread of the cooperative and the dues), 14A and 15A; the introduction of the first offer is the user's own sentence, and the option names only the level of the risk, without a reason.
- **Sources (accessed 20 December 2026):**
  - Zarządzenie Ministra Pracy i Opieki Społecznej z dnia 28 listopada 1931 r. w sprawie zużytkowania produktów uzyskanych od Skarbu Państwa na cele bezpośredniej pomocy bezrobotnym, *Monitor Polski* 1931 nr 280, poz. 373 ([ELI](https://eli.gov.pl/eli/MP/1931/373/ogl/pol/pdf), read in the text layer of the PDF) [P]: the products go to the local organs of the Naczelny komitet do spraw bezrobocia, which use them on the instructions of the voivodeship committees for unemployment („wojewódzkich komitetów do spraw bezrobocia”); the act was issued under the ordinance of the Minister of the Treasury of 16 XI 1931 (Dz.U. 1931 nr 104, poz. 806; [Sejm API](https://api.sejm.gov.pl/eli/acts/DU/1931/806), title read);
  - B. Wachowska, „Działalność piotrkowskiej organizacji KPP wśród bezrobotnych”, *Acta Universitatis Lodziensis. Folia Historica* 24 (1986) ([repository](https://dspace.uni.lodz.pl/handle/11089/14520)) [J]: only the French summary could be read; it says that the KPP of Piotrków organised the unemployed of the years of the great crisis in the struggle for their demands, with street demonstrations and hunger marches;
  - the committees of the unemployed of 1925–1926 as in PL-CARDS-1.69 (Wachowska 1981);
  - the Polish–Soviet pact of non-aggression of 25 VII 1932 and its extension of 5 V 1934 (Dz.U. 1934 poz. 487, [ELI](https://eli.gov.pl/eli/DU/1934/487/ogl); [dzieje.pl](https://dzieje.pl/aktualnosci/rocznica-podpisania-w-moskwie-polsko-sowieckiego-paktu-o-nieagresji)), seen in search results only, for decision 8 of 2.06; not used in a card of 2.05.
- **Historical fact (medium):**
  - in the winter of 1931/32 the state organised the direct help for the unemployed through the Naczelny komitet do spraw bezrobocia with its voivodeship and local committees (M.P. 1931 nr 280, poz. 373);
  - in the great crisis the KPP organised the unemployed, with street demonstrations and hunger marches (Wachowska 1986, summary).
- **Gameplay simplification (P):**
  - **„Komitety bezrobotnych” once more (1A).** The card of chapter I comes once in chapter III, in the first month from XII 1931 to III 1932, with the same introduction, answers and effects; it is recorded apart from the card of chapter I.
  - **The offers from Moscow (2A, 3B, 14A).** From I 1932, while the contact with the KPP is open, our relations with the KPP are at least 40 and PPS does not condemn the Soviet model, the card „Pieniądze z Moskwy” comes: 2 resources for joint rallies against unemployment, 3 for „Robotnik” no longer criticising the Soviet Union (credibility −2), 5 for joint squads of the Milicja and the fighters of the KPP (the Milicja +100); each accepted offer improves our relations with the KPP (+5) and makes the Centre protest (+4, +5, +6); the next offer comes at least half a year later. „Odmawiamy”: the Centre −2, the KPP −3, and the same offer comes back after a year.
  - **The risk that the press finds out (5, 6a A).** One point for each earlier payment from Moscow, for a Milicja expanded in the last half year, for a cabinet of the right or a camp with more than half of the Sejm, and for fighters trained in the USSR: 0 points small, 1–2 medium, 3 or more large. Each payment is drawn once: the press finds out in 1 case in 10 at a small risk, 1 in 3 at a medium and 2 in 3 at a large one, and the card „Prasa pisze o pieniądzach z niejasnych źródeł” comes two to four months later.
  - **The press card (the user's design).** With PPS in the cabinet „Zacieramy ślady przy pomocy policji” always works and costs nothing; „Zarzucamy kłamstwa reakcyjnej prasie” always costs credibility −3; outside the cabinet only the second answer is shown.
  - **„Szkolenie naszych bojowców w ZSRR” (15A).** A card of the Party deck after PPS took money from Moscow, while it has a Milicja: „Wysyłamy ludzi na szkolenie” uses the decision of the month, costs nothing (Moscow pays), makes the Centre protest (+4), builds militarism and counts as one more payment for the risk of the press; the trained Milicja fights half as well again in every clash (its force ×1.5). „Nie wysyłamy” changes nothing and the card comes back after a year; once sent, it does not come again.
- **Alternate-history outcome:** PPS taking secret money from Moscow, joint squads of the Milicja and the KPP, and fighters of PPS trained in the Soviet Union; PPS took no money from Moscow.
- **Unresolved:** who sat in the voivodeship committees for unemployment of 1931/32, and whether the class unions sat in them beside the voivodes and the industrialists, as the card of chapter I says of the committee of Łódź of 1925/26: TBD — historical research required; how PPS and the class unions answered the committees of the unemployed of the KPP in 1931/32: TBD — historical research required; whether the Comintern or the KPP ever offered money to PPS: TBD — historical research required (the game treats it as alternate history).

## PL-CARDS-2.04 — the nationalist coup in chapter III: the crisis stirring the right under other cabinets, the growing violence of the right, the plot and the coup of the national democrats, and the trust of the police

- **Authority:** stage 5 „Rządy prawicy i zamach narodowców” of the outline of chapters III and IV (`docs/POLISH_CHAPTER3_4_OUTLINE.md` §6, „Wdrożone w 2.04”) and the user's decisions of 20 December 2026: 1A, 3A, 4A, 5A (with the user's note that a President of the right does not step down), 6A, 8A (no new lines in the State tab; the trust of the police can also grow from our answers to what the police do and from our approach to a union of policemen), 10A, 11B, 12A and 13A (with the user's note that PPS can help the policemen found a union through its own unions also outside the cabinet, more weakly), and the user's note that without PPS in the cabinet there is no warning before the coup.
- **Sources (accessed 20 December 2026):**
  - P. Majer, „Próba powołania Związku Zawodowego Funkcjonariuszy Milicji Obywatelskiej w 1981 roku i współczesne spory związane z tą inicjatywą”, *Echa Przeszłości* XXII/1 (2021), pp. 247–248, n. 1, [DOI 10.31648/ep.6718](https://doi.org/10.31648/ep.6718) [J]; it cites S. Kopka, *Niebieski związek* (2005) and P. Majer in *Przegląd Policyjny* 2009 no. 1 (93), pp. 32–51, which were not consulted;
  - the coup of May 1926 and its comparison of the forces as in PL-COUP-1.03 and PL-M08-COUP-PROFILE-2026-09-24; the Camp of Great Poland and the National Radical Camp as in PL-CARDS-1.99 and PL-CARDS-2.02; Adolf Bniński and Roman Dmowski as candidates of the right as in PL-CARDS-2.03.
- **Historical fact (medium):**
  - **The union of the militiamen of 1918–1919:** on 12 XII 1918 the officers of the city militia of Warsaw held a founding meeting, adopted the statute of the Trade Union of Militiamen (Związek Zawodowy Milicjantów), elected its board and decided to publish the weekly „Milicjant”. The Ministry of the Interior neutralised the union while merging the militias into the communal police and on 10 I 1919 demanded its immediate dissolution; from 2 III 1919 the weekly appeared as „Policjant”. The police authorities called the union a union plague, and no union of policemen was founded again until 1981.
  - **No coup** of the national democrats took place in 1931–1935.
- **Gameplay simplification (P):**
  - **The right in the crisis (10A).** In chapter III the crisis raises the mobilisation of the right by 2 a month while unemployment is above 20% under every cabinet but one of the right and the camp with more than half of the Sejm; under such cabinets the mobilisation falls by 1 a month, as under PPS. The lines of PPS (secular, minorities, faith) count only while PPS governs.
  - **The growing violence (12A).** Under the same cabinets: the news of the month at 10, at most every half year; the card „Prawicowa przemoc rośnie” at 15 (the Milicja guards the Jewish quarters for 1 resource, the Jewish deputies +3 and the right +2; the police pursue the attackers, only with PPS in the cabinet, the right −3, the police +2, the national democrats −2; or a condemnation, the Jewish deputies +1); the card „Bojówki napadają na nasze wiece” at 22 (the Milicja guards them for 1 resource, violence +2; the police guard them, only with PPS in the cabinet, which works with at least a medium trust, the police +3, or else some members leave; or the rallies are called off and some members leave). Each card at most twice in the chapter and half a year apart, one card a month.
  - **The plot (1A, 11B).** From 30, not before I 1932, the squads of the national democrats and some officers prepare a coup for the month after next, at most once in the chapter. Only a PPS in the cabinet hears of it, a month before, and only when the police trust it at least moderately: the card „Spisek narodowców” with „Aresztujemy przywódców spisku”, which foils the coup only with a high trust (the right −10; the coup may come again when the right reaches 30 once more) and otherwise warns the plotters, and „Nie ryzykujemy aresztowań”. Either arrest costs our relations with the national democrats 4. The plot is dropped when the right or a strong camp takes the cabinet before it strikes.
  - **The coup (3A, 4A, 10b).** The engine of May 1926 with a hidden turnout: the plotters move 0.30 of the army (×0.85 after our own ban of the Camp of Great Poland, ×0.9 after our own ban of the National Radical Camp, ×0.85 under the civilian control of the army), the government 0.34, more with an army more loyal to the legal authorities. Without our organisations the plotters win about one in three, with a strong strike of the railway workers or a strong Milicja about one in ten. With PPS in the cabinet all its organisations stand by the government without a choice; otherwise PPS defends the government or stands aside, and when it defends it calls the railway workers, the Milicja, both or neither.
  - **The victory of the nationalists (5A).** Democracy −15, violence +10, the Milicja broken (three tenths of it remain) and banned, PPS in opposition and the national democrats with the Christian democrats in a cabinet that governs until the end of the chapter and that the Sejm cannot dismiss; the rule of the right of 2.03 applies. A President of the right stays and entrusts the power to the national democrats; any other President steps down and the National Assembly elects the candidate of the right (Bniński, or Dmowski when the national democrats hold a third of the Assembly) without a decision of PPS. If PPS defended the government, the national democrats −5.
  - **The defeat of the nationalists (6A).** Their organisations are dissolved and the right −30, violence +5 (+10 after a long fight), democracy −2 (−4), and the Milicja that fought loses a tenth (a fifth). If PPS defended the government, credibility +3 (+5 when our organisations tipped the balance) and the parties of the cabinet +3; if PPS stood aside, the camp and Piłsudski −5 under the camp, otherwise the parties of the cabinet −3.
  - **The trust of the police (8A, 13A).** The lawful compliance of the police (0–100 from 50, hidden): low below 45, medium from 45, high from 60. From chapter III: the option „Szkol i awansuj policjantów” on the card „Policja” (1 budget unit, +5, at most three times in the chapter half a year apart), the cut of the establishment −5, a strike that goes on against the police −3, and the police options on the cards of the violence. The card of the Party deck „Związek zawodowy policjantów” (chapter III, until a union is founded): with our Interior „Pozwalamy policjantom założyć związek” (+10, the right +3), otherwise „Pomagamy policjantom założyć związek” through our unions (1 resource, +4, the right +1), or „Nie ruszamy tej sprawy” (the Centre of PPS −2 dissent; the card rests a year). Chapters I and II are unchanged.
- **Alternate-history outcome:** a coup of the national democrats and part of the officers in 1932–1935, a cabinet of the national democrats imposed by force, and a trade union of policemen founded with the help of PPS.
- **Unresolved:** the stance of PPS towards a trade union of policemen: TBD — historical research required; whether the national democrats had the means and the will to prepare a coup in 1931–1935: TBD — historical research required (the game lets them when the right is highly agitated); the name of the cabinet of the coup is a placeholder of the game: „rząd narodowców” since 2.40 (before: „Rząd Narodowy”, dropped on the user's note of 31 December 2026, PL-CARDS-2.40).

## PL-CARDS-2.03 — the rule of the right in chapter III: Dmowski in the shadow, rising antisemitism, the national amendment, the summary courts and the camp without a verdict under the right, the right preparing the election, our precedents in the hands of the right, the election of the President outside the rule of the camp, a Senate that may return our laws, and Witos abroad

- **Authority:** stage 5 „Rządy prawicy i zamach narodowców” of the outline of chapters III and IV (`docs/POLISH_CHAPTER3_4_OUTLINE.md` §6, „Wdrożone w 2.03”) and the user's decisions of 20 December 2026: 0A (two versions: the rule of the right in 2.03, the coup of the nationalists in 2.04), 1A, 2A, 3 (no walkout; the clubs vote by coalition), 4A, 5 (no protest option on the card of the election), 6A, 7 (the election of the President with the mechanics of 1929 and candidates that follow the situation), 8A (the Senate as an episode of chapter III; by the user's later notes it returns a law only when the Sejm passed it with less than 11/20 and the right holds a majority of the Senate, at most twice in a chapter) and 9 (Witos comes back when the rule changes); the card of 2A is called „Wzrost antysemityzmu” and names who stands behind it (the user's note of 20 December 2026).
- **Sources (accessed 20 December 2026):**
  - the Constitution of 17 III 1921, chapter II, arts. 35 and 36: [Biblioteka Sejmowa](https://biblioteka.sejm.gov.pl/tek01/txt/kpol/1921a-r2.html) [P]; chapter V, arts. 109 and 110: [Biblioteka Sejmowa](https://biblioteka.sejm.gov.pl/tek01/txt/kpol/1921a-r5.html) [P];
  - the elections of 1922 and 1930 to the Sejm and the Senate: [Wikipedia, 1922](https://pl.wikipedia.org/wiki/Wybory_parlamentarne_w_Polsce_w_1922_roku) [W], [Wikipedia, 1930](https://pl.wikipedia.org/wiki/Wybory_parlamentarne_w_Polsce_w_1930_roku) [W];
  - Wincenty Witos: [Wikipedia](https://pl.wikipedia.org/wiki/Wincenty_Witos) [W];
  - Adolf Bniński as the candidate of the right in 1926 as in PL-PRESIDENT-ELECTIONS-1926; the National Radical Camp, founded on 14 IV 1934, as in PL-CARDS-2.02; the summary courts as in PL-CARDS-2.02.
- **Historical fact (medium-high):**
  - **Art. 35:** a law passed by the Sejm goes to the Senate, which may within 30 days announce objections and within the next 30 days return it with changes or reject it; the Sejm accepts the changes by a simple majority, or rejects them by a majority of 11/20 of those voting, and the law is then promulgated in the text of the Sejm. **Art. 36:** the senators are elected by voters who are 30 years old, candidates must be 40, each voivodeship is one district, and the term of the Senate begins and ends with that of the Sejm.
  - **Arts. 109 and 110:** every citizen has the right to keep his nationality and to cultivate his language and national customs; citizens belonging to national, religious or language minorities have the same right as other citizens to found, supervise and run, at their own cost, charitable, religious and social institutions, schools and other educational institutions, and to use their own language and practise their religion freely in them. Chapter V has no article on a state language.
  - **The Senate of 1922 and 1930:** in 1922 the list of the national democrats and the Christian democrats (ChZJN) won 163 of 444 seats in the Sejm and 48 of 111 in the Senate; in 1930 the BBWR won 249 and 77, the Centrolew 79 and 13, the national democrats 63 and 12, the Christian democrats 14 and 2, and the lists of the minorities 33 and 7. The largest list had a larger share of the Senate than of the Sejm in both elections.
  - **Witos** was sentenced to a year and a half in the Brest trial, went into exile in Czechoslovakia in 1933 and came back to Poland on 31 III 1939.
- **Gameplay simplification (P):**
  - **The Senate (8A).** From chapter III the Senate is counted from the seats of the Sejm raised to the power 1.3 and shared out over 111 seats by the largest remainders, which gives the largest list a bonus close to the results of 1922 and 1930 (the national democrats 50 for 1922, the BBWR 74 for the lists of 1930). Chapters I and II keep the Senate proportional to the Sejm. At most twice in a chapter the Senate returns a law of our initiative which the Sejm passed with less than 11/20 of those voting, when the right (the camp, the national democrats and the Christian democrats) whose clubs did not vote for the law holds more than half of the Senate: with changes to the weaker version when the full version passed, otherwise rejected. With 11/20 the Senate does not try, as the Sejm would overrule it. The next month the Sejm rejects the changes with a chance that grows with the share of the votes for the law against 11/20 of those voting, or PPS accepts them (the largest club of the Senate comes closer, +3) or drops the law. A Senate abolished by our amendment is not elected again.
  - **Witos (9).** After the verdict of the Brest trial becomes final in X 1933 under the camp, when the arrests of 1930 hit PPS, the prisoners were not freed and no amnesty was won, Witos is abroad and cannot be premier; he comes back when a cabinet that is not of the camp governs.
  - **Dmowski in the shadow (1A):** one sentence on the opening page and in the news of the month; he holds no office.
  - **„Wzrost antysemityzmu” (2A):** the card says that the young activists of the Camp of Great Poland, the organisation of the national democrats, and the nationalist students stand behind the boycott of the Jewish shops and the demand to limit the number of Jews at the universities (the young activists of the Camp founded the National Radical Camp, PL-CARDS-2.02; the nationalist students at Wilno, PL-CARDS-2.00); once from I 1932 to III 1934; with the mobilisation of the right at 25 or more the cabinet lets the young into the ministries (democracy −2), otherwise it cuts itself off from them and the National Radical Camp follows in IV 1934. PPS defends the Jewish shops with the Bund (2 resources), protests, or stays silent.
  - **„Poprawka narodowa” (3):** from I 1933 the cabinet of the right proposes to strike out arts. 109 and 110. The clubs of the cabinet vote for it; PPS, the communists, the clubs of the minorities, the club of the camp and the splinter of PPS against; the others by their programme; a protest (2 resources) turns the clubs with which our relations are at least 50 against it. It needs two thirds in the Sejm and in the Senate; passed, it lowers democracy by 3 and is a precedent of the right.
  - **The summary courts and the camp without a verdict under the right (4A):** the right's cabinet arrests communists and Ukrainian activists; PPS defends all of them, defends the law but not the KPP, or stays silent; each is a precedent of the right. The ban of the Camp of Great Poland does not come under the right.
  - **„Prawica szykuje wybory” (5):** without our observers the count takes 2 points of the votes of PPS, the KPP and PSL Wyzwolenie to the national democrats; observers (2 resources) save a share of them that grows with the reach of the unions.
  - **Our precedents in the hands of the right (6A):** each precedent of our rule comes back once, three months after the right took power and three months after the previous one: a ban by regulation dissolves our Milicja (or TUR without a Milicja), the summary courts try the leaders of strikes (the unions lose 5 of their reach), and the camp locks up our activists (the readiness of the unions −8). PPS protests (credibility −3), calls a strike (2 resources, with a chance from the readiness and the reach of the unions; if it holds the cabinet gives way), or submits.
  - **The election of the President outside the rule of the camp (7):** the mechanics of 1929 in chapter II. Our candidate is the man of the strongest faction; the centre puts forward Maciej Rataj, or the President in office when he comes from the centre; the camp puts forward Mościcki only while its club holds a tenth of the National Assembly; the right puts forward Bniński, or Dmowski when the national democrats hold a third of the Assembly. The clubs of the cabinet give their second votes to the candidate of the party of the premier.
- **Alternate-history outcome:** a cabinet of the national democrats in 1931–1935 to which Dmowski gives advice, a constitutional amendment against the minorities, summary courts and a camp without a verdict under a cabinet of the right, a Senate returning a socialist law, and a President elected outside the camp in 1933.
- **Unresolved:** the stance of the camp of Piłsudski in opposition towards an amendment against the minorities (the game makes it vote against): TBD — historical research required; the stance of PPS towards the summary courts and the camp without a verdict under a cabinet of the right: TBD — historical research required; whether the age limit of 30 for the voters of the Senate weakened the left in it beyond the bonus of the largest list: TBD — historical research required; the date of the departure of Witos in 1933 (the game uses X 1933): TBD — historical research required.

## PL-CARDS-2.02 — our rule in chapter III: the partner that rejects a step of the plan, the dissolution by our premier, Niedziałkowski as our premier and the death of Skrzyński, the right in the crisis, the summary courts, the bans of the Camp of Great Poland and of the National Radical Camp, a minister shot, the insurance under our rule and our amendment of the constitution

- **Authority:** stage 4 „Nasze rządy” of the outline of chapters III and IV (`docs/POLISH_CHAPTER3_4_OUTLINE.md` §4) and the user's decisions of 20 December 2026: 1A (who rejects which step, with the peasants and the Christian Democrats giving way at the peak of the crisis), 2B (the card „Koalicjant mówi nie” with four answers, and gifts that name what each partner gets), 3B (leaving the cabinet with our premier dissolves the Sejm while the amendment of 1926 is in force), 4A, 5A (with the sentence on what the summary courts were, also on the card of the camp), 6 (the summary courts and the camp of isolation as one option, for the assassins and the organisations linked to them), 7 (the state institution of social insurance unlocked under our rule), 8 (our amendment of the constitution: „Sejm odzyskuje pełnię władzy” and a Chamber of Labour in place of the Senate, with a Senate that blocks our laws only in stage 5), 9A (no new rule for the election of 1933, measured), 10A, 11A (with our lines towards the Church and the minorities) and 12B; the premier: Skrzyński only until IX 1931, the premier from PPS when PPS has the largest club of the cabinet, Niedziałkowski as the candidate of PPS and the candidate of the Left in a cabinet with the communists.
- **Sources (accessed 20 December 2026):**
  - Aleksander Skrzyński: [Wikipedia](https://en.wikipedia.org/wiki/Aleksander_Skrzy%C5%84ski) [W]; [auto-swiat.pl](https://www.auto-swiat.pl/wiadomosci/aktualnosci/niejasne-okolicznosci-smierci-bylego-premiera-tak-zginal-aleksander-skrzynski/5btr45l) [J];
  - Mieczysław Niedziałkowski: [Wikipedia](https://pl.wikipedia.org/wiki/Mieczys%C5%82aw_Niedzia%C5%82kowski) [W]; Tomasz Arciszewski: [Wikipedia](https://pl.wikipedia.org/wiki/Tomasz_Arciszewski) [W];
  - the summary courts: the decree of the President of 19 III 1928 on summary procedure, [Dz.U. 1928 nr 33 poz. 315](https://api.sejm.gov.pl/eli/acts/DU/1928/315/text.pdf) [P], and the regulation of the Council of Ministers of 2 IX 1931, [Dz.U. 1931 nr 79 poz. 622](https://eli.gov.pl/eli/DU/1931/622/ogl) [P];
  - the National Radical Camp: [Wikipedia](https://pl.wikipedia.org/wiki/Ob%C3%B3z_Narodowo-Radykalny) [W]; the Camp of Great Poland as in PL-CARDS-1.99;
  - the Chamber of Labour and art. 125 of the Constitution of 1921 as in PL-CONSTITUTION-DEBATE-1924-1926; the amendment of 2 VIII 1926 as in the same entry.
- **Historical fact (medium-high):**
  - **Skrzyński** died on 25 IX 1931 in a car accident at Łąkociny.
  - **Niedziałkowski** was a deputy from 1919 to 1935, the editor-in-chief of „Robotnik” from 1927 and the chairman of the parliamentary club of PPS from 1929; he was not among the deputies arrested in 1930. Arciszewski chaired the Central Executive Committee of PPS from 1931. None of the pages names the wing of the party of either.
  - **The summary courts:** the cabinet could bring them in for a list of grave crimes; the trial came without an investigation, the indictment had to be ready within 21 days of the arrest, three judges decided, there was no appeal, and a unanimous verdict of guilt meant, as a rule, the death penalty, carried out within 24 hours. The regulation of 2 IX 1931 brought them in before the ordinary courts in the whole country.
  - **The National Radical Camp** was founded on 14 IV 1934 by young activists of the Camp of Great Poland and dissolved by the authorities of the camp in VII 1934.
- **Gameplay simplification (P):**
  - **„Koalicjant mówi nie”.** While PPS sits in a cabinet that is not of the camp, the strongest partner by seats rejects a step of our crisis plan: PSL Piast and the Christian Democrats the takeover of property, the credit that raises prices and the workers' councils, the NPR the councils and the banks, PSL Wyzwolenie the cuts; at 25% unemployment or more the first two no longer reject the credit. The answers: a gift for the partner's voters (the step plus 1 unit of the budget; cheaper credit for the peasant farms, money for the Catholic schools and charity with the Left of PPS displeased, or money and posts for the unions of the NPR), a threat to leave (it wins when the partners have no majority without us, otherwise with a chance of 35%, 60% at the peak), leaving the cabinet, or giving up the step (for a year the voters leave PPS one and a half times as fast). All positions are game values, not claims about the parties.
  - **The dissolution.** When our premier leads the cabinet and the amendment of 1926 is in force, leaving the cabinet dissolves the Sejm with an election within 90 days; otherwise the cabinet falls or governs on without us.
  - **The premier.** Skrzyński can head a cabinet in a later chapter only until VIII 1931; a cabinet he heads in IX 1931 falls with his death. In chapter III a cabinet in which PPS has the largest club gets a premier from PPS even with one partner; Niedziałkowski stands for PPS when Daszyński is ill, and in a cabinet with the communists the candidate of the Left of PPS stands instead. Niedziałkowski counts as a man of the Centre of PPS.
  - **The right in the crisis.** While PPS governs in chapter III and unemployment is above 20%, the mobilisation of the right grows each month by 2, by 1 more under the secular line or a broad policy towards the minorities, and by 1 less under the line „Wiara i sprawiedliwość społeczna idą razem”.
  - **Our versions of the events** (only while PPS sits in a cabinet that is not of the camp): the summary courts in IX 1931 (we bring them in or keep the ordinary courts and talk with the Ukrainians), the Camp of Great Poland in III 1933 and the National Radical Camp in VII 1934 (a law that passes only with the majority of our cabinet and sets no precedent, a regulation of our minister of the interior that is a precedent, or no ban), and a minister of our cabinet shot in VI 1934 (by Ukrainian nationalists under the line of polonisation, by a Polish nationalist after the law on autonomy or under the line of a federation, half as likely after a ban, with a chance of 60%; summary courts with a camp of isolation as two precedents, or the ordinary court). Each precedent lowers democracy by 1 and is kept for stage 5.
  - **The insurance.** Under our rule in chapter III the option „one state institution of social insurance” needs no pair of characteristics.
  - **Our amendment of the constitution** is a card of the Parliament deck while PPS holds the premiership: „Sejm odzyskuje pełnię władzy” repeals the dissolution on the motion of the cabinet and the decrees of 1926, and „Izba Pracy w miejsce Senatu” ends the Senate, with the Chamber of Labour elected at the next election, raises the trust of the unions and angers the industrialists. Each change comes to a vote once in the chapter, with the decision of the month, and needs two thirds of the votes in the Sejm and in the Senate; the camp and, for the end of the Senate, the clubs that made it in 1920 vote against.
- **Alternate-history outcome:** a cabinet of PPS in 1931–1935 with Niedziałkowski at its head, a partner that blocks its crisis plan, a dissolution by a socialist premier, summary courts or a camp of isolation under a socialist government, a ban of the National Radical Camp by a law of the Sejm, a minister of a socialist cabinet shot in 1934, the amendment of 1926 repealed and a Chamber of Labour in place of the Senate.
- **Unresolved:** the wing of PPS to which Niedziałkowski belonged (the game puts him in the Centre): TBD — historical research required; whether PPS in government would have used the summary courts or a ban by regulation: TBD — historical research required; the reaction of the right and of the minorities to a ban of the Camp of Great Poland by a socialist cabinet: TBD — historical research required; whether in the 1930s the Chamber of Labour of the programme of PPS was still meant to replace the Senate: TBD — historical research required; Witos, who left the country after the Brest verdict became final in 1933, still stands as a candidate for premier in the game.

## PL-CARDS-2.01 — the arrests of 1930 under a cabinet of the right, Piłsudski in the shadow after an election of 1928 that decided nothing, and Piłsudski himself at the head of the cabinet of the camp

- **Authority:** the user's decisions 1A, 2A and 3A of 14 December 2026, after the review of the user's notes on chapter II (the path L: „Represje wobec opozycji w 1930, zależnie od tego, kto rządzi”; the path C: chaotic cabinets for a year or two, a second coup, and, rarely, no coup with long non-party rule at the side of the President and the extremes growing).
- **Sources:** none new. The arrests of IX 1930 stay as in PL-BREST-1930; the cabinets of 1929–1930, with Piłsudski at the head of the cabinet from VIII to XII 1930, as in PL-SWITALSKI-FALL-1929; the dissolution of 30 VIII 1930 as in PL-OFFICERS-1929; Piłsudski prime minister from 2 X 1926 as in PL-POST-COUP-1926-COURSE.
- **Historical fact:** Piłsudski headed the cabinet from 2 X 1926 and again from VIII to XII 1930, after Sławek and before the election of 1930 (the entries named above); on the night of 9/10 IX 1930 the police arrested leaders of the opposition, among them deputies of PPS (PL-BREST-1930).
- **Gameplay simplification (P):**
  - **The arrests on the path L (1A).** From IX to XII 1930, once, while a cabinet with the National Democrats and without PPS governs, PPS is in opposition and the tension of the path L is at least 1 (a bill of the right forced through, a fight in the streets or a minister before the Tribunal). Half the losses of the arrests of the camp (resources, members, the Milicja, the reach of the press for three months), democracy −2. The answers are those of the path S: protest, a general strike or armed resistance, with relations and factions as game values.
  - **Piłsudski himself (3A).** When the Sejm overthrows a cabinet of the camp while the camp is strong (strength at least 65), Piłsudski takes over the cabinet and the next vote of no confidence may come only after eight months instead of four; when the camp is weak the milder Bartel follows. At the dissolution of the Sejm a cabinet of the camp passes to Piłsudski. Under him the light arrests of a weak camp cost three quarters of the full losses instead of half; the heavy arrests of a strong camp are unchanged.
  - **Piłsudski in the shadow (2A).** When the election of 1928 decides nothing on the path C (the ZNR has not the largest club and the right has no majority without PPS), the game goes on with the content of the path L, but the coup pressure starts again from half, every fall of a cabinet raises it by 5, and the ultimatum and a second coup in the Sejm may come until the autumn of 1930 (the preparations until IX, the coup until XII). Every fall wins the National Democrats, the communists and the parties of the minorities 3% of their share in every group of voters. A crisis of the cabinets that lasts two months ends with a non-party cabinet of the President headed by Aleksander Skrzyński. A defeated second coup leaves the cabinet of the Sejm in office; giving way to the ultimatum leads to the path S.
- **Alternate-history outcome:** arrests of the opposition by a cabinet of the right in 1930, a second coup of Piłsudski after the election of 1928, a non-party cabinet of Skrzyński after 1928 and Piłsudski at the head of the cabinet after a vote of no confidence are possible outcomes of the game, not documented events.
- **Unresolved:** none new.

## PL-CARDS-2.00 — the path with the minorities in chapter III: the condition of the path, the trust of the Bund, the squads at the universities with the joint self-defence, and the joint list with the Bund and the worker and peasant parties of the minorities

- **Authority:** the user's proposal of 18 December 2026 (a path of strong minority support towards power) and the user's decisions of the same day: no new card and no new option with the Bund, the one-off „Wspólne akcje z Bundem w miastach” staying the only one; no agreement of the clubs in the Sejm (the minority clubs already vote with PPS under good relations); N2A (the condition of the path, with a relation of 70 with the club of the other minorities for the list); N4A (the name of the list); D2 (PPS, the Bund and the worker and peasant parties of the other minorities, never all the minorities and never the whole Jewish club); D3A (the list written now, working from chapter IV); D4A (the path closes by itself); N5A without the questioning in the Sejm (the squads once, in XI 1931); P1B (the line of broad cooperation counts once as a joint action with the Bund); and the self-defence needing only good relations with the Bund or the Jewish deputies.
- **Sources (accessed 18 December 2026):**
  - A. Wierzcholska, [„Relations between the Bund and the Polish Socialist Party from a micro-historical perspective: Tarnów in the interwar period”](https://www.marxists.org/subject/jewish/bund-tarnow.pdf), *East European Jewish Affairs* 43 (2013), no. 3, pp. 297–313 [S];
  - the [General Jewish Labour Bund in Poland](https://en.wikipedia.org/wiki/General_Jewish_Labour_Bund_in_Poland) and the [Polish election of 1930](https://en.wikipedia.org/wiki/1930_Polish_parliamentary_election), Wikipedia [W];
  - N. Aleksiun, [„Studenci z pałkami”](https://www.rcin.org.pl/ihpan//Content/133862/PDF/WA303_165810_II14367-2_Aleksiun.pdf) [S], and A. Srebrakowski, [„Sprawa Wacławskiego”](https://historiasztuki.uni.wroc.pl/content/download/53557/278062/file/A.%20Srebrakowski,%20Sprawa%20Wac%C5%82awskiego.pdf) [S], for the riots at the university of Wilno.
- **Historical fact (medium-high):**
  - **The Bund in the Sejm:** it never won a seat in the free elections; in 1930 it had about 67–71 thousand votes (0.6%; the two Wikipedia pages give different numbers), while the seven Jewish seats went to three other Jewish lists. It boycotted the elections of 1935 and 1938, as PPS did (Wierzcholska). It belonged to the Labour and Socialist International from September 1930, and its unions joined the class unions of the Central Commission in 1921 (Wikipedia).
  - **The cooperation with PPS:** the May Day parades were its cornerstone, the first joint one in Tarnów in 1924 and in Warsaw in 1928; in the municipal elections of 1934 the Bund and PPS formed electoral alliances in 32 towns, and in Tarnów they sat in one Socialist Club of the town council from 1934 to 1939; in 1937 some local organisations of PPS held their May Day without the Bund, fearing to frighten off voters (Wierzcholska). In the municipal elections of 1938–1939 the two parties called their voters to vote for each other where only one had a list, without joint lists (Wikipedia). PPS was hostile to the Bund's demand of national-cultural autonomy.
  - **The minorities in the Sejm of 1930:** the Ukrainian and Belarusian Electoral Bloc 21 seats and the German Electoral Bloc 5 (Wikipedia).
  - **The squads at the universities:** in the autumn of 1931, a few weeks after the start of the academic year, squads of nationalist students with clubs entered the lecture halls of the university of Wilno and demanded the removal of the Jewish students; at the peak of the riots, on 10 XI 1931, the university recorded one dead student, Stanisław Wacławski, and 37 injured, and the Camp of Great Poland made his name its symbol (Aleksiun, Srebrakowski).
- **Gameplay simplification (P):**
  - **The path with the minorities** has no card: it is open while multinationality works, PPS keeps a line of cooperation with the Jewish organisations, does not polonise the Slavic minorities and does not govern with the national democrats, has made at least two decisions for the minorities in the whole game (each decision that built multinationality, the lines announced for the minorities and the joint actions with the Bund and the Hromada, each once) and the Bund trusts it at 60 or more. The trust of the Bund starts at 50 and grows by 5 with each joint strike in industry that ends as agreed, with the joint actions in the towns, once with the line of broad cooperation and with the self-defence or the rally of 1931.
  - **„Bojówki na uniwersytetach”** comes once, in XI 1931 or up to two months later, under any cabinet. The joint self-defence with the Bund (1 resource) needs a line of cooperation, the Milicja and a trust of the Bund of 55 or a relation of 60 with the Jewish deputies; it brings the Jewish workers closer and raises the relation with the Jewish deputies by 3, but the Milicja loses a twentieth of its strength, the right is stirred and the Centre of PPS is discontented. The rally (1 resource) brings the Jewish workers closer; silence calms the Centre and costs the trust of the Bund.
  - **The joint list** is an option of the card „Wspólna lista?” from chapter III, while the path is open and the relation with the club of the other minorities is at least 70. The Bund and the worker and peasant parties of the minorities have no club in the game: the list moves to PPS a fifth of the voters of the minorities among the Jewish workers and among the workers and peasants of the other minorities, its deputies sit in the club of PPS, and PPS loses 4% of its Polish voters to the right. Chapter III has no Sejm election, so the list waits for the first election with party lists of chapter IV.
- **Alternate-history outcome:** a joint self-defence of the Milicja of PPS and the Bund at the universities in 1931; a joint list of PPS, the Bund and the worker and peasant parties of the minorities for the Sejm.
- **Unresolved:** a joint self-defence of the Bund and the Milicja of PPS: TBD — historical research required; which worker and peasant parties of the Ukrainian, Belarusian and German minorities were active in the 1930s and could stand on such a list: TBD — historical research required; the alliances of 1934 town by town (Łódź was not confirmed): TBD — historical research required.

## PL-CARDS-1.99 — the rule of the camp of Piłsudski in chapter III: the prime ministers, the name day of the Marshal, the summary courts, the ban of the Camp of Great Poland, the camp without a verdict, the Brest trial, the insurance in one office, the election of the President of 1933, the new constitution, the card „Warunki poparcia”, the financial crisis and the reform of the schools

- **Authority:** stage 3 of the outline of chapters III and IV (`docs/POLISH_CHAPTER3_4_OUTLINE.md` §5, §6 and §12) and the user's decisions of 18 December 2026: scope B (the outline §6 and the events of the camp's version), 2A (the historical prime ministers, each change one sentence of the month page), 3A (Maciej Rataj as the joint candidate with the peasants), 4A (a constitution that falls comes back in III 1935, and if it falls again the Constitution of 1921 stays), 5A (the card „Warunki poparcia” for a weak camp, with public works or an amnesty and without the ban of the Camp of Great Poland), the name day with a delegation or none under good relations and a bouquet or nothing under bad ones, the reform of the schools only as an option of the card „Polityka oświatowa”, the minister shot and the camp without a verdict as a page with one reaction while PPS has no ministers, the insurance with the options „Dobrze”, „Za mało” and „Przeciw centralnym ubezpieczeniom”, the summary courts and the ban of the Camp of Great Poland with options, the Brest trial only after the arrests of 1930 hit PPS, the election of the President with our candidate, Rataj, Mościcki or no part in the vote, the constitution with a walkout or a vote against, and F1B (the event „Kryzys finansowy” at most twice, in chapter III only), with the user's words „Ratować ludzi, nie przedsiębiorstwa” and „Pozwólmy im upaść”.
- **Sources (accessed 16–18 December 2026):**
  - the prime ministers: Walery Sławek, [Wikipedia](https://pl.wikipedia.org/wiki/Walery_Sławek) [W]; Janusz Jędrzejewicz, [Wikipedia](https://en.wikipedia.org/wiki/Janusz_J%C4%99drzejewicz) [W]; Leon Kozłowski, [Wikipedia](https://en.wikipedia.org/wiki/Leon_Koz%C5%82owski) [W]; the dates of Prystor after the same lists;
  - the name day of the Marshal: [przystanekhistoria.pl](https://przystanekhistoria.pl/pa2/tematy/sanacja/64218,Najwazniejszy-dzien-dla-pilsudczykow-Rzecz-o-imieninach-Pierwszego-Marszalka-Pol.pdf) [E]; R. Załęczny, P. Jaźwiński, [*Kwartalnik Kresowy* 2022, nr 2](https://bazhum.muzhp.pl/media/texts/kwartalnik-kresowy/2022-r-8-nr-214/kwartalnik-kresowy-2022-r8-nr214-zaleczny-jazwinski.pdf) [S]; [oko.press](https://oko.press/urobienie-duszy-obywatela-oto-cel-obchodow-czyli-jak-swietowano-w-ii-rp-oseka) [J];
  - Tadeusz Hołówko: [przystanekhistoria.pl](https://przystanekhistoria.pl/pa2/teksty/85454,Zabojstwo-Tadeusza-Holowki.html) [E]; [dzieje.pl](https://dzieje.pl/postacie/tadeusz-holowko-1889-1931) [E]; [Wikipedia](https://en.wikipedia.org/wiki/Tadeusz_Ho%C5%82%C3%B3wko) [W]; the summary courts, the Camp of Great Poland, Pieracki and Bereza, the Brest trial, the insurance law and ZUS, the election of the President of 1933 and the constitution after the sources of the outline, §13 (the decrees on [eli.gov.pl](https://eli.gov.pl/eli/DU/1931/622/ogl) and [eli.gov.pl](https://eli.gov.pl/eli/DU/1934/473/ogl) [P], [zus.pl](https://www.zus.pl/o-zus/o-nas/historia-zus/tworzenie-polskiego-systemu-ubezpieczen-spolecznych) [E], [IPN](https://ipn.gov.pl/pl/historia-z-ipn/215418,Konstytucja-kwietniowa-czyli-ustroj-prezydencki.pdf) [E] and the Polish Wikipedia [W]); art. 125 of the Constitution of 1921 after `PL-CONSTITUTION-DEBATE-1924-1926`;
  - the financial crisis of 1931: *Wiadomości Banku Polskiego* 1931, [nr 16](https://bankikredyt.nbp.pl/historia/WBP-31/16-31.pdf) and [nr 20](https://bankikredyt.nbp.pl/historia/WBP-31/20-31.pdf) [P]; the [European banking crisis of 1931](https://en.wikipedia.org/wiki/European_banking_crisis_of_1931) and the [Creditanstalt](https://en.wikipedia.org/wiki/Creditanstalt) [W]; Z. Klimiuk, [„The Great Economic Crisis in Poland (1929–1935)”](https://ceeol.com/search/article-detail?id=1205963) [S]; W. Musiał on the crisis in agriculture, [agro.icm.edu.pl](https://agro.icm.edu.pl/agro/element/bwmeta1.element.dl-catalog-37c3dd2a-731e-4477-913f-b57ef84c72af/c/20_3_2009.pdf) [S]; [*Szkice Podlaskie* 1999](https://bazhum.muzhp.pl/media/texts/szkice-podlaskie/1999-tom-7/szkice_podlaskie-r1999-t7-s83-98.pdf) [S]; [Forbes](https://www.forbes.pl/gospodarka/odzyskanie-niepodleglosci-to-tez-wielki-kryzys-w-polsce-polska-gospodarka-w-latach-30/rlv0fs5) [J];
  - the reform of the schools: the act of 11 III 1932 on the system of schools, [Dz.U. 1932 poz. 389](https://eli.gov.pl/eli/DU/1932/389/ogl) [P]; [dzieje.pl](https://dzieje.pl/aktualnosci/prof-z-osinski-reforma-edukacji-z-1932-r-miala-dostosowac-szkolnictwo-do-potrzeb) [E].
- **Historical fact (medium-high):**
  - **The prime ministers of the camp:** Sławek from 4 XII 1930, Prystor from 27 V 1931, Jędrzejewicz from 10 V 1933, Kozłowski from 15 V 1934 and Sławek again from 28 III 1935 (the sources differ by a day at some ends of office).
  - **The name day:** from 1926 the name day of Piłsudski on 19 March was a state holiday in all but name, with academies in the schools and the army and campaigns of greeting cards; in 1931 more than a million cards and letters were sent to him.
  - **The repression:** Hołówko, a deputy of BBWR and an advocate of an understanding with the Ukrainians, was shot by Ukrainian nationalists on 29 VIII 1931; the regulation on the summary courts followed on 2 IX 1931. The Camp of Great Poland, founded on 4 XII 1926 and about 120 thousand strong in V 1932, was dissolved in the whole country on 28 III 1933. Pieracki, the minister of the interior, was shot on 15 VI 1934, and the decree on the places of isolation followed on 17 VI 1934; communists, Ukrainian and Polish nationalists and in time people of the peasant movement and of PPS were held in Bereza Kartuska. The verdicts of the Brest trial of 13 I 1932 became final in X 1933; some of the condemned served their sentences, others left the country.
  - **The insurance:** the act of 28 III 1933 joined the insurances, lowered the sick pay from 60% to 50% of the wage, left the farm workers out and added pensions for the workers; „Robotnik” was against it; ZUS came with the decree of 24 X 1934.
  - **The election of the President of 8 V 1933:** Mościcki was the only candidate and won 332 votes; the national democrats, the Christian democrats, the NPR and the Peasant Party did not take part.
  - **The constitution:** on 26 I 1934 the opposition left the hall and the camp adopted its theses as a draft at once; on 23 III 1935 the Sejm passed the constitution, 260 to 139, and it came into force on 24 IV 1935. Art. 125 of the Constitution of 1921 required the presence of at least half of the deputies and two thirds of the votes.
  - **The financial crisis of 1931:** after the Creditanstalt could not publish its accounts on 11 V 1931 and the German banks closed on 13–14 VII 1931, the deposits were withdrawn from the Polish banks too, partly into dollars; the banks cut their credit, several banks stopped their payments, and Poland brought in no currency controls. The core of the crisis in Poland was the fall of farm prices from the autumn of 1929, the defence of the gold złoty with deflation and cuts, and the closing of plants.
  - **The schools:** the act of 11 III 1932 built the system on a seven-year elementary school in three levels, of which only the third taught all seven classes; the small four-class schools, most of them in the villages, kept the children of the villages from further learning, which the peasant movement and the left criticised.
- **Gameplay simplification (P):**
  - **The prime ministers.** Each change is one sentence of the month page („Piłsudski powierza urząd premiera…”) and the name on the top bar; the policy of the cabinet stays the same, and our ministers stay in it. Not while an agreement with PPS keeps Piłsudski himself as prime minister.
  - **The events** come once, in their month or up to two months later, only while the camp governs in chapter III: the name day in III 1932, the summary courts in IX 1931, the ban of the Camp of Great Poland and the insurance in III 1933, the election of the President at the end of the seven years of Mościcki (V 1933), the Brest trial in X 1933, the constitution in I 1934 (again in III 1935) and the camp without a verdict in VI 1934, the last only after the pacification of 1930. With PPS in the cabinet of the camp the summary courts, the camp without a verdict and the constitution offer to agree or to leave the cabinet. The summary courts, the ban, the camp without a verdict and a walkout over the constitution are precedents of the camp that lower democracy a little, without a speech of Piłsudski.
  - **The Brest trial** comes only when the arrests of 1930 hit a PPS in opposition and the prisoners were not freed, and no amnesty was won. Prison: for a year the reach of our press is 5 lower, the workers trust the unions more and our credibility rises; emigration: our credibility falls.
  - **The election of the President.** Our candidate is that of the strongest faction (the outline §3.6). With a strong camp only BBWR, PPS and the clubs drawn to our candidate vote, so Mościcki always wins; with a weak camp the opposition clubs with good relations with PPS vote for our candidate or Rataj. Only two candidates stand.
  - **The constitution.** Only the vote of the Sejm counts: the camp needs two thirds of the votes cast with at least half of the deputies present; if PPS stays and votes against, the clubs with which our relations are at least 55 stay with us. A walkout leaves the camp alone, so it passes the constitution when it has half of the Sejm. A constitution that passes lowers democracy by 4 and comes into force in IV 1935.
  - **„Warunki poparcia”** is a card of the Parliament deck for a weak camp that has no majority without PPS, while PPS sits in its cabinet or backs it: public works for two years (8 units) or an amnesty for the prisoners of 1930, each once.
  - **„Kryzys finansowy”** comes in VII 1931 and at most once more, a year later or more, when the output falls and the budget is below zero or PPS has no ministers (under the camp in VII 1932). Its options depend on whether PPS sits in the cabinet, backs it or is in opposition; the rescue or the takeover of the plants keeps the output a little higher for a year, the plants let go lower it for half a year. All numbers are game values.
  - **The reform of the schools** is an option of the card „Polityka oświatowa” from 1932, once, while PPS holds Education in chapter III; it costs the month's action and 2 budget units.
- **Alternate-history outcome:** a PPS delegation for the name day of the Marshal; Maciej Rataj as the joint candidate of PPS and the peasants in 1933 and any President from outside the camp; a constitution that falls, comes back in 1935 or leaves the Constitution of 1921 in force; PPS in the cabinet of the camp agreeing to the summary courts or to the camp in Bereza; public works or an amnesty won for our support; a state that takes over the failing plants; village schools with all seven classes.
- **Unresolved:** the behaviour of PPS at the election of the President of 1933: TBD — historical research required; the reaction of PPS to the dissolution of the Camp of Great Poland: TBD — historical research required; whether the summary courts were brought in because of the killing of Hołówko (the card says only when): TBD — historical research required; any gesture of PPS on the name day of the Marshal: TBD — historical research required.

## PL-CARDS-1.98 — chapter III without a start from the menu, the plan on the crisis, the cards „Tracimy członków” and „Związki słabną”, the trade unionists with their party „Polska Partia Pracy”, and the Left growing in the crisis

- **Authority:** stage 2 of the outline of chapters III and IV (`docs/POLISH_CHAPTER3_4_OUTLINE.md` §3.5, §4 and §12) and the user's decisions of 17 December 2026: the texts of the cards „Tracimy członków” and „Związki słabną” in the user's words, 1B (the worker-peasant agreement at half strength without a peasant party in the cabinet), 2 (no start of the game from chapter III, only from 1922 or 1926), 3 („Polska Partia Pracy”), and no option to put the plan off.
- **Sources (accessed 16–17 December 2026, as checked for the outline, §13):** A. Friszke, [“KPP 1926–1937 – stan organizacji”](https://przegladhistoryczny.uw.edu.pl/wp-content/uploads/sites/213/2025/09/PH_2025_2_Friszke.pdf), *Przegląd Historyczny* 116 (2025) [S], for the membership of PPS in 1933; the Związek Stowarzyszeń Zawodowych, [Wikipedia](https://pl.wikipedia.org/wiki/Związek_Stowarzyszeń_Zawodowych) [W], for the membership of the class unions; Zygmunt Żuławski, Jan Kwapiński, Adam Kuryłowicz, Jan Stańczyk and Antoni Szczerkowski on the Polish Wikipedia [W] (the addresses in the outline, §13), for the leaders of the unions; J. Żarnowski, [RCIN](https://rcin.org.pl/Content/44645/PDF/WA303_59789_A288-3-1960-NDP14-39_Zarnowski.pdf) [S], for the opposition of Żuławski, Kwapiński and Kuryłowicz to the thesis on a „dictatorship” at the congress of 1934.
- **Historical fact (medium; read through the outline, not again in full):** PPS had about 19 thousand members at the beginning of 1933, of whom 12 thousand paid their dues; the class unions had 272 thousand members in 1928 and 206 thousand in 1933. Zygmunt Żuławski was the secretary general of the central of the class unions until 1939, Jan Kwapiński its chairman from 1922 and the leader of the union of the farm workers, Adam Kuryłowicz the president of the union of the railwaymen until 1937, Jan Stańczyk the secretary general of the union of the miners from 1925, and Antoni Szczerkowski a co-founder of the union of the textile workers. At the congress of 1934 Żuławski, Kwapiński and Kuryłowicz, with Pużak, voted against the thesis on the transitional „character of a dictatorship” of a workers' and peasants' government. The unionists of PPS formed no formal faction (the outline §3.5).
- **Gameplay simplification (P):**
  - **No start from chapter III.** The menu offers chapters I and II only; the state of January 1931 is still written by the build, for the tests and measurements only.
  - **The plan on the crisis.** One card of the Party deck from April 1931, chosen once, without putting it off. In opposition the campaign of the plan works ×1.25. In a cabinet with PPS three steps of the plan come as new options on the cards of our ministries, four months apart; each pays from the budget at once and works in a deficit too. The numbers of the plans and steps (the outline §4) are game values set by measurement.
  - **The members.** In chapter III the target of the membership falls by 3 for each point of unemployment above 12% (by 45 at most); the card „Tracimy członków” comes after a fall of 10, at most twice and until the end of 1933.
  - **The unions.** Above 15% of unemployment each branch loses 2% of its reach a month (3% above 25%), and under the camp the pro-government unions take another 1% in industry and on the railways, less the stronger the trade unionists are; the card „Związki słabną” comes after a fall of 10 in a branch, at most twice and until the end of 1933. Under the camp the game loses about a quarter of the reach of the unions by May 1935, close to the fall of the class unions from 1928 to 1933.
  - **The trade unionists.** A fourth faction of chapter III, formed when the unions reach 60 in two of the three branches, with 12 of strength taken mostly from the Centre; its leaders on the Central Executive Committee are those named above. Calm, it makes the organising of the unions stronger and a strike surer; discontented, it weakens a strike. It dislikes an agreement with the KPP, the workers' councils, the solidarity with the Soviet state and the cuts of a cabinet with PPS.
  - **The Left in the crisis.** Above 20% of unemployment the Left of PPS grows every month, twice as fast under the worker-peasant agreement.
- **Alternate-history outcome:** a split of the trade unionists and their party „Polska Partia Pracy”, a name invented for the game (decision 3 of 17 December 2026), which takes half of the reach of PPS in one branch; the plans of PPS on the crisis carried out by its own ministers.
- **Unresolved:** how the membership of PPS changed from 1930 to 1933: TBD — historical research required; the share of the class unions in each branch that followed the leaders of PPS: TBD — historical research required.

## PL-CARDS-1.97 — the skeleton of chapter III, January 1931 – May 1935: the entry from the balance of chapter II, the Marshal of 1930, the opening page, the start from the menu with the Sejm of 1930, the crisis by the policy of the government, the voters who leave the governing parties, the turnout, May Day every year, Daszyński out of the leadership and the death of Piłsudski

- **Authority:** the outline of chapters III and IV (`docs/POLISH_CHAPTER3_4_OUTLINE.md`, decisions of 16–17 December 2026) and the user's decisions of 17 December 2026 on its first stage: Daszyński without a card, the turnout acting on the government, 5B (the State tab shows only the last turnout), 6A (the start from the menu with the historical Sejm of 1930), the three rules of the crisis, the voters and the turnout as written in the handoff note („reszta brzmi dobrze”), with the user's corrections: above 20% the government always loses, a governing extreme collects nobody, the KPP gains less under the right or the camp and more under PPS.
- **Sources (accessed 16–17 December 2026):** the election of 16 XI 1930 after [Wikipedia](https://pl.wikipedia.org/wiki/Wybory_parlamentarne_w_Polsce_w_1930_roku) [W] and [Wikipedia](https://en.wikipedia.org/wiki/1930_Polish_parliamentary_election) [W] (as in `PL-ELECTION-1930`); Kazimierz Świtalski, [Wikipedia](https://pl.wikipedia.org/wiki/Kazimierz_Świtalski) [W]; the Peasant Party, [Wikipedia](https://pl.wikipedia.org/wiki/Stronnictwo_Chłopskie) [W]; Ignacy Daszyński, [Wikipedia](https://pl.wikipedia.org/wiki/Ignacy_Daszyński) [W]; the death of Piłsudski as in the outline, chapter 13 ([Wikipedia](https://pl.wikipedia.org/wiki/Walery_Sławek) [W]).
- **Historical fact (medium-high):** the Sejm of 16 XI 1930 had 444 seats: BBWR 249, the list of the Centrolew 79 (PPS 23, the Peasant Party 18, PSL Piast 15, PSL Wyzwolenie 15, NPR 8), the National List 63, the Christian Democrats on a list of their own 14, the national minorities 33 (the Ukrainian and Belarusian bloc 21, the German bloc 5, three Jewish lists 7), the list of the KPP 4, and two others; the turnout was 74.83% (EN; the Polish page gives 75%). Kazimierz Świtalski of BBWR was elected Marshal of the new Sejm. The Peasant Party, founded in 1926, joined the Centrolew on 14 IX 1929 and merged with PSL Piast and PSL Wyzwolenie into the People's Party on 15 III 1931. Daszyński was in a sanatorium from January 1931 and no longer led the party. Józef Piłsudski died on 12 V 1935.
- **Gameplay simplification (P):**
  - **The Sejm of 1930 in a game from the menu.** The clubs as in 1930, with the 18 MPs of the Peasant Party, which the game does not have, in the club of PSL Wyzwolenie (33), and the minorities in the two clubs of the game (other minorities 26, the Jewish club 7); the votes and the polls stay as played in chapter II by a PPS in opposition. The cabinet of the game stays that of Piłsudski, although Sławek formed his own in December 1930.
  - **The Marshal.** In a game continued from the balance of chapter II the new Sejm elects its Marshal in December 1930: Świtalski for BBWR against our Daszyński, or PPS backs Świtalski; without a majority of a club of the camp the old candidates of chapter II stay. Rataj is not offered in chapter III with a club of the camp (his candidacy in 1930 is TBD).
  - **The months of 1930.** After the balance of chapter II November and December 1930 pass without a decision of PPS; the chapter starts in January 1931.
  - **Daszyński.** Without a card: from January 1931 he leaves the Central Executive Committee (another member of the Centre takes his seat) and is no candidate for premier, President or Marshal.
  - **Rule 1, the crisis.** The same pressure on the economy for every government: a deep fall to October 1932, a slower one to July 1933, then a slow and from July 1934 a faster recovery. The camp and the right cut the orders of the state (the camp to 1933, the right to 1934), and the camp starts public works in April 1933. From 1931 the public works of the projects count twice and the orders of the state one and a half times. Under the camp unemployment peaks at about 29% and ends at about 25% in May 1935, under the right at about 31% and 28%.
  - **Rule 2, the voters.** Only from chapter III. A share of the voters of the governing parties leaves each year: above 20% unemployment always (12% when it rises, 8% when it stands, 4% when it falls); up to 20% when it rises (4% below 12%, 8% from 12%); up to 20% when it falls the voters come back (5–10%, faster with a faster fall). Prices that rise very fast count as rising unemployment. Of the voters who leave, a quarter go to the extreme (the KPP among the workers and the unemployed, and in the villages of the minorities, the National Democrats among the other Poles), a quarter to the democratic left in opposition (PPS among the workers, the unemployed and the intelligentsia, PSL Wyzwolenie among the peasants), the rest to the other opposition parties; where there is no left to choose, half go to the extreme; when PPS governs, 60% go to the extreme. A governing extreme collects nobody. In a crisis the workers leave the other parties too (1.8% a year at 12–20%, 3.6% above 20%, the unemployed twice as fast), half to a PPS in opposition and half to the KPP, all to the KPP 1.5 times as fast when PPS governs, half as fast from PPS when its unions are strong; below 20% and falling the KPP gives back 12–25% of its voters a year.
  - **Rule 3, the turnout.** Shown with every election result and on the State tab. Below 55% the governing parties lose once 1% of their voters for each point below (at most 15%), above 75% they win 1% for each point above (at most 10%).
  - **May Day** comes every April of chapter III; with unemployment of 15% or more a clash is ten points more likely.
  - **The bills.** A bill not passed may come once in every chapter, so in chapter III once more even when it came in chapters I and II; the bills of a date come about every six months, as in chapter II.
  - **The end.** In May 1935 the chapter ends with the death of Piłsudski, told in one of three ways (as the master of the state while the camp governs, in seclusion, or in opposition), with the balance since the end of chapter II; chapter IV is in preparation.
- **Alternate-history outcome:** a government other than that of the camp in 1931–1935, its policy in the crisis and the movement of the voters that follows it are outcomes of the game, not documented events.
- **Unresolved:** the date of the election of Świtalski as Marshal (the Polish page gives 9 XII 1930 in its infobox and 16 XI 1930 in another passage): TBD — historical research required; the candidacy of Rataj in 1930: TBD — historical research required.

## PL-CARDS-1.95 — discontent instead of dissent, the vote on the progressive tax, the army card without the Milicja, the match monopoly as a card of its own, no lone „0”, no tick with the KPP, the settlement of the coup in whole sentences, the ultimatum, the coup in the Sejm without street fighting, the sabres card and the present Marshal, no third split and the Polish names of the joint lists

- **Authority:** the user's notes of 14 December 2026 on the twenty-third set of screenshots and the decisions 1A, 2A, 4A and 8A with the user's sentence „W wyniku lepszej organizacji siły rządowe dyktowały warunki ugody”.
- **Sources:** none new. The match monopoly rests on the sources of PL-CARDS-1.80: the act of 15 VII 1925 (Dz.U. 1925 poz. 561) leasing the match monopoly to the Kreuger concern with a loan of $6 mln, and Z. Landau, „Działalność koncernu Kreugera w Polsce”, *Przegląd Historyczny* 49/1 (1958), pp. 91–120.
- **Historical fact:** the government leased the match monopoly to a Swedish concern in exchange for a loan of 6 million dollars, under the act of 15 VII 1925, as recorded in PL-CARDS-1.80.
- **Gameplay simplification (P):**
  - **The words.** The cards, the sidebar and the Library speak of the discontent of a faction („niezadowolenie X wzrasta (+N)”) instead of its dissent; the numbers are the same (1A).
  - **The progressive tax.** Its vote page offers the bill unchanged and the one-off levy only; the tax for cheaper sugar, salt and matches and the withdrawal are gone (2A).
  - **The army card.** „Zbroimy własną Milicję” left the page outside the Sejm, which is now empty.
  - **The match monopoly.** An urgent card of the Parliament deck comes once, from June to September 1925, while a cabinet without a premier of PPS governs. Voting for the lease: the budget +2, prices up for three months, the trust of the workers and the peasants −1, the discontent of the Left of PPS +5, the relation with the party of the premier +3. Voting against: when the cabinet has no majority without PPS the lease falls (the budget −1, the relation −5, the discontent of the Left −3), otherwise it passes without us (the budget +2, prices up, the discontent of the Left −3, the relation −2). Unanswered, the Sejm passes the lease. The levy card keeps two answers (4A).
  - **The settlement of the coup.** The side with more force in the comparison chooses the settlement (the attacked cabinet goes when the camp is stronger, otherwise it stays), and the pages say which side dictated the terms; the balance at the start of chapter II tells the settlement in whole sentences (8A).
  - **The coup in the Sejm.** Its balance says that there was no fighting in the streets (the user's note).
  - **The sabres card.** It asks the Marshal only while the present Marshal of the Sejm comes from PPS; otherwise the club of PPS decides.
  - **The splits.** After its second split a faction's discontent no longer grows and its open case lapses, so the card of the split does not return.
- **Alternate-history outcome:** a vote of PPS against the lease that makes it fall is a possible outcome of the game, not a documented event.
- **Unresolved:** how the club of PPS voted on the act of 15 VII 1925 on the match monopoly: TBD — historical research required.

## PL-CARDS-1.94 — the right stirred by PPS in the cabinet and by measures against property, the confiscation of the National Democratic press, the relations that drift back towards 1922, the warning of the Bloc of National Minorities, the discontent of the unions, the taxes on wealth and the stronger cheaper credit

- **Authority:** the user's notes of 13 December 2026 on the twenty-second set of screenshots and the decisions 4B, 5A with the user's „ale nie za ostro też”, 6A with the user's „ale powinno być też ostrzeżenie”, 9 (the user's own design: „jak nie wystarczająco dobrze realizujemy program klasowy (albo rząd generalnie) to jest karta niezadowolenia związków i możemy się ustosunkować”) and 11A; the user's „rób 1.94, kredyt też wzmocnij” of 14 December 2026.
- **Sources:** none new. The Bloc of National Minorities stays as in the entries on the elections of 1922 and the minority clubs; the confiscations of „Robotnik” stay as already recorded.
- **Historical fact:** none new.
- **Gameplay simplification (P):**
  - **The right.** PPS entering a cabinet stirs the right once (+15); the taxes on wealth that PPS answers for (+10 or +5), the land without compensation (+15) and a plant taken under public control (+10) stir it too. While PPS sits in the cabinet the threat falls by 1 a month, otherwise by 3. The urgent card „Prawica na ulicach” comes already at a growing threat and names the causes of the protests (4B).
  - **The confiscation of the National Democratic press.** A new option of the card: the threat falls by 20, democracy −2, the National Democrats −8 and the Christian Democrats −4, and the discontent of the Centre of PPS grows by 5, because PPS itself fought the confiscations of „Robotnik”. It is a game mechanic, not a documented event (4B).
  - **The relations with the parties.** Every two months a relation more than 10 points from its value of 1922 moves 1 point back; the Church and Piłsudski do not drift. In the month before an election the relations with the parties outside our list fall by 5 and with our partners on it rise by 3 (5A, gently).
  - **The clubs of the minorities.** The Polish school and the land only for Polish settlers worsen the relations with the minority clubs. When their seat-weighted average falls below neutral (40) while they back a cabinet with PPS, the urgent card „Blok Mniejszości Narodowych ostrzega” comes; talks (1 resource) improve the relations by 12; if a month later they are still below neutral, the clubs withdraw their support and move with the right to dismiss the cabinet, which falls if it has no majority without them (6A with a warning).
  - **The unions.** While PPS sits in the cabinet a hidden discontent of the class unions grows by 1 a month and faster when real wages fall, unemployment rises, the benefit is cut, indirect taxes are raised or a strike is ordered ended; it falls with the workers' laws and programmes of PPS, strikes met and arbitration. From 50 the urgent card „Związki są niezadowolone” offers talks with the union leadership, wage rises in the state enterprises or no reaction, which costs the trust of the unions and, the second time, part of the workers' vote (9).
  - **The taxes on wealth.** The progressive tax raises the displeasure of the industrialists by 15 and the extraordinary wealth tax by 20, so two or three such taxes stop investment; they also stir the right and worsen the relations with the National and the Christian Democrats (11A).
  - **The cheaper credit.** The card „Kapitał na inwestycje” adds 12 instead of 5 to the credit target for its year (the user's request of 14 December 2026).
- **Alternate-history outcome:** none new; a cabinet that falls after the withdrawal of the minority clubs is a possible outcome of the game, not a documented event.
- **Unresolved:** none new.

## PL-CARDS-1.93 — the broad cabinet of Skrzyński only when the right needs PPS, only the cabinets that can be formed, a general of Piłsudski after the settlement of a coup, Piłsudski in the army ends the card, the inspectorate without a relation, the function that may be refused, the cheaper credit for a year, no joint campaign on land and no strike against our own cabinet

- **Authority:** the user's notes of 13 December 2026 on the twenty-second set of screenshots and the decisions 1A (after the user's „skoro alternatywna większość jest ugadana”), 2B with the user's extension („jak już ktoś z piłsudczyków ma tam stanowisko tj w wojsku to ta karta też powinna zniknąć”), 3B, 7 (the user's own design: „raz decydujemy i to działa przez kolejny rok”), 8 („Usuńmy te opcje”), 10 and 12B (points 4, 5, 6, 9 and 11 follow in 1.94).
- **Sources:** none new. The broad cabinet of Aleksander Skrzyński with PPS stays as in `PL-1923-1926-CABINET-PPS`; the dispute over the command of the army and the resignation of Piłsudski of 2 VII 1923 stay as in `PL-MILITARY-CASE-1923-1926`.
- **Historical fact:** none new.
- **Gameplay simplification (P):**
  - **The broad cabinet of Skrzyński.** In its window (XI 1925 – V 1926) the National Democrats, the Christian Democrats and PSL „Piast” offer PPS a broad coalition only when they have no majority of their own in the Sejm or the country is in a crisis (two cabinets fallen within half a year, a currency or credit crisis, which includes the dated credit crisis of 1925); the card says which reason applies. Otherwise the President appoints their own cabinet and PPS has only the answer of opposition. The game makes no claim about the motives of the historical parties in November 1925 (1A).
  - **The formation page.** It lists only the cabinets that can be formed now; a variant that cannot be formed is not shown, and „Pozostajemy w opozycji” is always there (1A).
  - **Piłsudski under civilian control.** The inspectorate needs no relation with Piłsudski, who always accepts it. The military function under the minister and the Sejm may be refused: the chance of his consent equals our relation with him, and a refusal uses the decision of the month and changes nothing. That Piłsudski did not want to be subordinate to a minister answerable to the Sejm follows the dispute recorded in `PL-MILITARY-CASE-1923-1926`; the roll itself is a mechanic of the game (3B).
  - **The card „Piłsudski i wojsko”.** It is gone for good once the camp of Piłsudski holds a post in the army: his general at Military Affairs after a settlement, the function or the inspectorate; it is not dealt while Piłsudski is under house arrest or awaiting his trial (2B, 3B).
  - **The cheaper credit.** The card „Kapitał na inwestycje” is decided once and the programme gives cheaper credit for twelve months from its first effect; the card is hidden while it runs and comes back afterwards (7).
  - **The campaigns.** The tick „razem z partiami chłopskimi” under „Ziemia dla chłopów” is gone; the campaign on land is run by PPS alone (8).
  - **The general strike against high prices.** The page outside the Sejm of the bill of the progressive tax does not offer the one-day general strike while PPS sits in the cabinet (10).
- **Alternate-history outcome:** when a coup ends in a settlement by a change of the cabinet, a compromise cabinet with a premier accepted by both sides is formed, one of the generals of Piłsudski takes the Ministry of Military Affairs under the oversight of the Sejm, Piłsudski himself holds no office and the President keeps his office. Historically the coup of May 1926 ended with the resignation of the President and the cabinet, and Piłsudski became minister of military affairs himself (2B).
- **Unresolved:** none new.

## PL-CARDS-1.92 — the press and the Milicja in plain sentences, protection without a limit, the coalition card of Chjeno-Piast every time, the bill cards with the debate at once, the dispute after a refused threat, greyed options in place and no „Nie teraz”

- **Authority:** the user's notes of 13 December 2026 on the twenty-first set of screenshots and the decisions 4A (with the user's „usuńmy tę zasadę, że mogą ochraniać max. 3”), 6A, 7B, 8A, 9A, 10A, 11A and 13A; the notes 1, 2, 3, 5 and 12 were accepted with the user's own wording („Ta decyzja nie spodoba się Centrum PPS”, „Centrum PPS jest podejrzliwe wobec militaryzacji partii”, the army bill sentence).
- **Sources:** none new. The sentence of the army bill on the card („Najwyższy dowódca będzie podlegał ministrowi spraw wojskowych, który odpowiada przed Sejmem”) is the user's wording of the bill already recorded in `PL-MILITARY-CASE-1923-1926`.
- **Historical fact:** none new.
- **Gameplay simplification (P):**
  - **The press and the Milicja.** The options „Przekształć »Robotnika« w gazetę popularną”, „Reportaże o warunkach pracy i życia”, „Rozbuduj Milicję” and „Akcja Socjalistyczna” say in whole sentences what they bring (1–4). The Milicja and Akcja Socjalistyczna protect any number of strikes and rallies at once; each takes up to 4 units of force in turn and the last one the rest (before: one matter, three as AS). Akcja Socjalistyczna is described as a force that may join the fighting of a coup on the side the party chooses.
  - **The roads outside the Sejm.** Their outlook names what may succeed: the government raising wages, the owners withdrawing the rent rises, the minister keeping the clause in the code (5).
  - **The coalition over the cabinet.** The formation card with the one answer „O cześć wam, panowie sarmaci…!” comes whenever PSL „Piast”, the Christian Democrats and the National Democrats bring the cabinet down: when PPS voted against while in the cabinet or tolerating it, when its votes could change nothing, when it voted with them, and when the cabinet resigned because the coalition left it; the card says how PPS voted (6A).
  - **The bill cards.** The line „Wnosimy projekt do Sejmu” of all twelve bill cards says in whole sentences what the law changes, what it costs and what follows (7B). The debate follows the filing at once on the next page of the card and the Sejm votes in the same month; the urgent card „Debata nad naszym projektem” stays only for a bill left undebated (8A). A passed bill ends the card on its result; the page „Poza Sejmem” follows only a rejected or withdrawn bill (9A).
  - **The dispute after a refused threat.** The card of the dispute says at once „Rząd odrzuca nasze warunki” and offers „Rozpoczynamy strajk” and „Nie podejmujemy walki”, without the description of the unions and without „Odłóż na rękę”; the strike starts in the same month and belongs to the decision of the threat, and the threat once refused is gone from the card (10A).
  - **Unavailable options.** On every card they stand greyed in their places with their reason; the folding under „Pokaż niedostępne opcje (N)” of 1.69 is gone (11A).
  - **The card „Budżet w kryzysie”.** It says in plain sentences why the state lacks money and what the cabinet wants (12).
  - **„Nie teraz”.** The option left the 24 cards that had it; an unanswered urgent card still takes its course when its time runs out (13A).
- **Alternate-history outcome:** none new.
- **Unresolved:** none new.

## PL-CARDS-1.91 — the press without its distribution and investigation, the contact with the Communist Party of Poland, the bill of the progressive tax without the memorandum and the support card only when the cabinet acts against us

- **Authority:** the user's notes of 13 December 2026 on the twentieth set of screenshots and the decisions 1C, 2, 3A, 4A, 5A (the card only when the cabinet acts against us, with the user's „możemy też coś wymyślić”), 5a and 5b, and a and b („a i b ok”).
- **Sources:** none new.
- **Historical fact:** none new.
- **Gameplay simplification (P):**
  - **The press.** The distribution of the press left the card „Organizacje PPS” (1C) and the press investigation left the card „Prasa” (3A). The reach of the press changes only with the format of „Robotnik” and with confiscations, and the popular paper sells from reach 40 instead of 50; an unrevealed confiscation always costs −2 credibility at its end.
  - **The KPP.** The card „Kontakt z KPP” is called „Kontakt z Komunistyczną Partią Polski” (2).
  - **The bill of the progressive tax.** Its page outside the Sejm keeps only the one-day general strike; the memorandum of the unions to the premier left it (4A).
  - **The support card of a toleration.** It comes only when the cabinet acts against us: a package of indirect taxes, fiscal customs, cuts in the administration or a cut of the benefit for the unemployed; a broken promise of our agreement; the police against a strike of our unions or the militarised railways against a strike of the railwaymen (5a); or our bill rejected with the votes of the parties of the cabinet against it (5b). Each cause works for two months and only against the present cabinet. The open dispute over the supreme military authorities brings the card for two months every half year (a). Without a cause PPS cannot end its toleration (b). The card offers to assure the premier of our support (+2 with the parties of the cabinet), one condition per option, set under a threat when the cabinet needs our votes and otherwise asked for 2 resources with a chance equal to our relation with the party of the premier, or to end the support. The repression of strikes and the militarisation of the railways are mechanics of the game (`polish_unions.authoritiesAfterRefusal`); the card makes no claim about a particular historical cabinet.
- **Alternate-history outcome:** none new.
- **Unresolved:** none new.

## PL-CARDS-1.90 — greyed options with their description, the toleration without a term, the Milicja on the organisations card, the arbitration, the lines and the campaigns, the clubs of the Sejm, the pastoral letter, the parties of the splitters, the armed resistance and the left in defence of the Republic

- **Authority:** the user's notes of 13 December 2026 on the nineteenth set of screenshots and the decisions 1A, 2A, 3A („a bit more often”), 4A, 5A, 6A (without „bez wykupu” and without „Robotnik i chłop razem”), 7B, 8A, 9 (the user's own design), 10 (the user's own design), 11B; note 12 needed no change.
- **Sources:** one source already in the register: the split of PPS – dawna Frakcja Rewolucyjna in X 1928 (`PL-PPS-SPLIT-1928`). The composition of the commission of 14 XI 1928 and of the Centrolew of 14 IX 1929 stays as in `PL-CENTROLEW-1928-29`.
- **Historical fact:** none new.
- **Gameplay simplification (P):**
  - **Greyed options.** An option that cannot be chosen keeps its description, and the reason stands under it on a line of its own.
  - **The toleration.** No review after three months. At the end of the six months one card offers to keep the support, to try to win the cabinet over for 2 resources (with a threat when it needs our votes) or to end it; kept, the toleration has no term, and the card „Poparcie dla rządu” stays in the Parliament deck with the same options.
  - **The Milicja.** Its options are on the card „Organizacje PPS”, which weighs twice in the draw of the party deck.
  - **The arbitration and the lines.** The presidential arbitration is open under every line, and announcing it adopts „Silniejsza prezydentura”. The lines „Bez koalicji z partiami burżuazyjnymi” and „Razem ze związkami zawodowymi” replace „Niezależna polityka klasowa” and „Obrona zdobyczy robotniczych”, and each line says what PPS declares and what it gives.
  - **The campaigns.** At most five campaigns: „Praca i płace” joins the eight-hour day and the high prices (the employed workers, the intelligentsia and the unemployed), with a tick „wspólnie z KPP” under radicalism; „Ziemia dla chłopów” has a tick „razem z partiami chłopskimi” under the worker-peasant alliance. „Ziemia bez wykupu” and „Robotnik i chłop razem” left the card.
  - **The clubs of the Sejm.** The State tab lists the clubs with their seats.
  - **The pastoral letter.** At most once in two years, the letter after our campaign included.
  - **The splits.** A faction splits at most twice. The first split founds a party (40% of the faction), the second joins it (70% of what is left); after it the faction is very weak and its discontent no longer counts. The relation with the party of the splitters starts at 25 and moves every month (+1.5 without the cause of the split, −1 with it); three years after the first split, at 60 or more, the card „Zjednoczenie” offers the return of its deputies and half of the lost strength.
  - **The armed resistance.** Always open; its chance grows with the members, the training and the stage of the Milicja, with each partner of the agreement and with a hesitating army, from 2% to 40%.
  - **The agreement in defence of the Republic.** NPR joins the agreement of the left without a condition, unlike the commission of 14 XI 1928. The agreement of the left and its list are called „Lewica w obronie Republiki”, a label of the game; only the broad agreement is the Centrolew. BBWR is drawn in dark steel grey.
- **Alternate-history outcome:** the parties of the splitters founded at any date of the game, the second splitters joining them, and their return to PPS are outcomes of the game. „PPS – dawna Frakcja Rewolucyjna” is the name of the split of X 1928 (`PL-PPS-SPLIT-1928`); „PPS-Lewica” and „Socjaldemokratyczna Partia Pracy” are the names of the planned design of the project (the Library lists them among the later parties).
- **Unresolved:** the historical basis, the dates and the composition of a party „PPS-Lewica” and of a party „Socjaldemokratyczna Partia Pracy” — TBD — historical research required.

## PL-CARDS-1.89 — the contact with the KPP in the Sejm, the talks in the Parliament deck, the bills without resources, the coalition over the cabinet, one expansion of the Milicja, TUR at once, the secular state as our line and the army bill

- **Authority:** the user's eighteen notes of 13 December 2026 on the screenshots of the game and the decisions 3B, 4A, 5B, 8A, 10A, 12A, 13B, 14A, 17A („cautiously”) and 18A; the notes 1, 2, 6, 7, 9, 15 and 16 were accepted without a choice.
- **Sources:** one source already in the register. The bill of gen. Szeptycki of 27 VI 1923, brought by the cabinet of Witos, made the minister of military affairs the commander of the army in peacetime and the General Inspector only his deputy: Z. Cutter (2007), pp. 97–98, read in the text (`PL-MILITARY-CASE-1923-1926`). The demand of the left for the separation of the Church from the state stays as in `PL-CONSTITUTION-DEBATE-1924-1926`.
- **Historical fact:** none new.
- **Gameplay simplification (P):**
  - **The opening.** The first page says only „PPS jest w opozycji.” and „Od 1921 roku obowiązuje w Polsce konstytucja marcowa…”.
  - **The KPP.** The card „Kontakt z KPP” opens with the user's sentence on the communists in the unions and the work together in strikes and in the Sejm. While the contact is open the deputies of the KPP vote for the bills of PPS, not for those of the cabinet. Both cards of the KPP, declined or kept for strikes and the Sejm only, come back after two years, not six months, and they no longer say that the month's decision stays free.
  - **The talks with other parties.** The card „Rozmowy z innymi partiami” is a card of the Parliament deck. After a talk it rests four months, and a resting card does not open the deck. In the 26 scripted campaigns of chapter I the deck was closed in 602 of 1264 months in 1.88 and in none in 1.89.
  - **The parliamentarism warning.** The sentence „To sprzeczne z naszą linią parlamentaryzmu…” and the extra Centre +3 come only after PPS chose parliamentarism itself on the card „Jakiej władzy chcemy” or holds the characteristic „Parlamentaryzm”; the line of the opening alone gives no warning.
  - **The bills.** Filing a bill, offering it to the partners and a compromise in the debate cost no resources; the month's decision is still used.
  - **The coalition over the cabinet.** The motion of PSL Piast, the Christian Democrats and the endecja speaks of a coalition over the cabinet, without the land. When our votes cannot change the vote on a dismissal, there is no card of the motion; the Sejm votes on it at the next settlement. The card of the formation then says that the coalition has formed and that our votes would have changed nothing, and its one answer is „O cześć wam, panowie sarmaci…!” (cost 0). After any fall, when PPS can only stay in opposition, the formation is one page with one answer, followed by the result.
  - **The summary of our offer.** The page comes only when something is set on it (the minority deputies or our demands on the currency) or when the offer cannot be submitted; otherwise the offer goes at once, and the result names our partners and the votes of the Sejm.
  - **The Milicja.** One option „Rozbuduj Milicję” replaces the recruitment and the training: for 2 resources it adds 150 members (the recruitment of 1.88) and one level of training, up to 800 members and level 5; the first training still worries the Centre (+3); the next expansion after two months, one month with the guard in the districts.
  - **TUR.** „Załóż Towarzystwo Uniwersytetu Robotniczego” is paid once (2 resources) and opens every course of the card „Kursy TUR” at once; there are no levels, no „Rozbuduj” and no 5% bonus to the work of the organisers.
  - **The line towards the Church.** „Nie zmieniamy linii” is gone. „Państwo świeckie na naszych sztandarach” is marked as our present line, costs nothing, changes nothing and closes the card. The options of the agreement and the truce are one or two sentences, and their result page lists what breaks them.
  - **The army.** On the full civilian oversight of the army (a bill of PPS) the endecja, the Christian Democrats and PSL Piast vote for it, after the bill of Szeptycki, while the friends of Piłsudski vote against. In the scripted campaign that files it in IX 1923 the bill now passes in X 1923, the loyalty of the army to the legal authorities rises from 0.37 to 0.42 and to Piłsudski falls from 0.51 to 0.47, and the coup still comes in V 1926 with the same outcome.
  - **Other texts.** The option „Potęp kult” of the cult of Niewiadomski; the card of a wage dispute in two sentences, with the government and the communists in one sentence and the gains of a won strike on the option of the strike.
- **Alternate-history outcome:** a bill of PPS on the civilian oversight of the army passed with the votes of the right in 1923–1925 departs from history, where the dispute over the command ended without a law, with the decree of the President of 6 VIII 1926 (`PL-MILITARY-CASE-1923-1926`).
- **Unresolved:** how PPS itself voted on the bills of Szeptycki and Sikorski — TBD — historical research required.

## PL-CARDS-1.88 — the arrests of the opposition while PPS sits in the cabinet of the camp or backs it

- **Authority:** the user's note of 13 December 2026: when PPS is in the cabinet at the time of the arrests of the opposition, it can either pass over them in silence or protest and leave the cabinet; decisions 1B (also a PPS that backs the cabinet from outside, which protests by withdrawing its support) and 2A (a PPS that leaves goes to the election in opposition, and the camp arrests none of its people).
- **Sources:** no new source. The arrests of 9/10 IX 1930 and Wincenty Witos among the prisoners as in `PL-BREST-1930`.
- **Historical fact:** none new.
- **Gameplay simplification (P):** the arrests come after every dissolution of the Sejm, whatever the stance of PPS; the strength of the camp still decides only how heavy they are. While PPS sits in the cabinet or backs it, the police take the leaders of the rest of the opposition, and PPS loses no press, money, members or Milicja. The event „Aresztowania” (category 4, before the list of the election; no decision of the month) offers „Przemilcz aresztowania”: PPS keeps its place and its relations with Piłsudski, the discontent of the Piłsudczycy −2, of the Left +6 and of the Centre +3, the relations with PSL Wyzwolenie and PSL Piast −5 each; or „Zaprotestuj i wyjdź z rządu” („Zaprotestuj i wycofaj poparcie”): PPS goes into opposition with the effects of that stance (Piłsudski −6, the Piłsudczycy +8, the Centre −1, the Left −2), the relations with PSL Wyzwolenie +5 and PSL Piast +3, and the camp arrests none of its people.
- **Alternate-history outcome:** in IX 1930 PPS was in opposition and its leaders were among the prisoners; a PPS in the cabinet or behind it at the time of the arrests is an alternative course.
- **Unresolved:** none new.

## PL-CARDS-1.87 — the harvest dispute once in a chapter, the angry government, the agreement in defence of the Republic as an event, the organisations card, the democratic left and the certain arrests

- **Authority:** the user's notes of 13 December 2026 on the screenshots of the game: the harvest dispute comes every year and demands again the works councils won a year earlier, while it should be one event in a chapter, linked to the worker-peasant alliance; a strike for the resignation of the cabinet should make the government furious; the card of the agreement in defence of the Republic never came in the user's campaign; the card „Organizacje PPS” with all three options unavailable should not be shown; the lists of the centre and the left and of the Centrolew should say how they differ, a list of the democratic left (PSL Wyzwolenie and NPR) is wanted, and the programme of the congress should be linked to the departure of PSL Piast; the arrests of the opposition never came; decisions 1A, 3B, 4A, 5B (with the user's change: the list of the democratic left worsens the relations with PSL Piast and the Christian Democrats when the agreement still has the centre, and is not offered when it has only the left) and 6A.
- **Sources:** no new source. The commission of 14 XI 1928 and the Centrolew of 14 IX 1929 stay as in `PL-CENTROLEW-1928-29`; the arrests of 9/10 IX 1930 as in `PL-BREST-1930`.
- **Historical fact:** none new.
- **Gameplay simplification (P):**
  - **The harvest dispute.** It comes at most once in a chapter: at the first harvest (July–August) at which the union of the agricultural labourers has a reach of 40 or more. A branch that won works councils in an earlier strike is no longer offered „Płace, warunki pracy i rady zakładowe”. With the worker-peasant alliance the card has the option „Ugoda z pomocą ludowców”: for the decision of the month and no resources, the wages of the labourers rise for two months by half of what a won strike brings, without a strike, the trust of the union +2 and the relations with PSL Wyzwolenie +3.
  - **The angry government.** A strike with the goal „Dymisja rządu” lowers the relations with the party of the premier by 5; when the camp of Piłsudski governs through BBWR, with BBWR and Piłsudski.
  - **The agreement in defence of the Republic.** No longer a card of the party deck but an event on the screen from XI 1928, while PPS is in opposition or backs the cabinet from outside, and only when one of the two PSL has a relation of 55, so that it is never a card with one option. It does not use the decision of the month. A PPS that backs the cabinet withdraws its support and goes into opposition with the agreement. Declined, the event comes back only after PPS changes its stance towards the cabinet.
  - **„Organizacje PPS”.** The card leaves the hand while none of its three investments can be made at all: the press at its highest reach, TUR at its full level or building its next one, the cooperative working. A lack of resources does not hide it.
  - **The lists.** The list of the democratic left, PPS, PSL Wyzwolenie and NPR, is offered at every election, with the gates of 75 of the other joint lists. After the dissolution with the agreement the lists of chapter I give way to the lists of the agreement: the list of the Centrolew names its parties and says which left the agreement after the congress, and while PSL Piast or the Christian Democrats are still in it, a list of its left alone is offered, which worsens the relations with them by 5 each. With an agreement of the left alone there is no such list.
- **Alternate-history outcome:** the arrests always come against a PPS in opposition after the dissolution, as in 1930; a camp with a strength below 55, unless roused by the call to remove the dictatorship or a fight in the streets, arrests only several leaders and dozens of party workers, with half the losses of the press, the money, the members and the Milicja. A PPS that backs the cabinet and leaves it for the agreement in XI 1928 departs from the course of 1928, when PPS was already in opposition.
- **Unresolved:** none new.

## PL-CARDS-1.86 — the strike page with ticked options and without the general strike, the criticism of parliament under the rule of the camp, one housing cooperative, the debate with the result at once and the discontent of the groups

- **Authority:** the user's notes of 13 December 2026 on the screenshots of the game: the general strike leaves the strike page, the solidarity strike should cost, and so in every part of the strike; the communists may join us when our relations with them are „not the worst, at least weak”; the options of the card on Piłsudski's criticism of parliament should change once Piłsudski is in power; the two housing cooperatives become one option that costs more; „Uznaj to za sprawę państwa” is removed; a debate card with a single choice should give the result at once; „niezadowolenie przemysłowców wzrasta” instead of „przemysłowcy są bardziej niezadowoleni”; „Parlament trzeba zreformować” and „Nie reaguj” become one option; decisions 1A, 2A, 5A and 6B.
- **Sources:** no new source. The general strike of PPS in the coup of May 1926 (`PL-MAY-COUP-1926-COURSE`) stays in the game; only the general strike as a step of a wage dispute is gone. The quotations of Piłsudski on the card are unchanged (`PL-PILSUDSKI-QUOTES-2026-10-05`).
- **Historical fact:** none new.
- **Gameplay simplification (P):**
  - **The strike page.** A wage dispute no longer offers a general strike. The communists, the Milicja and the solidarity strike are three options ticked and unticked with a click (□/■), each with its cost line: the communists 0, the Milicja half a unit, the solidarity strike the strike pay of one more branch each month. The communists can join from the relations „chłodne” (15) upward, so not while they are „wrogie” or „lodowate”. Assumption: the user's word „słabe” is no level of the game's scale, and „chłodne” is the nearest level above the two worst. A save of an earlier version with a general strike under way keeps its pressure.
  - **The criticism of parliament.** In both chapters „Parlament trzeba zreformować” and „Nie reaguj” are one option, „Nie wchodź w spór: parlament trzeba usprawnić”, with the effects of the former reform (the Centre −2, the relations with Piłsudski unchanged). When the camp of Piłsudski governs (chapter II, path S) the card asks whether PPS stands by the Sejm or by the government: „Broń praw Sejmu wobec rządu” with the effects of the former defence, and „Stań po stronie rządu w sporze z Sejmem” with the effects of the former support and the Left of PPS +3.
  - **Piłsudski among the landowners.** Two options, condemn the alliance or say nothing.
  - **The housing cooperative.** One option, „Zakładamy spółdzielnię mieszkaniową”: cost 3, 2 with unionism, one less again after the law passes; the trust of the workers +3 and of the intelligentsia +3.
  - **The debate on our bill.** When the bill has a majority on its own, the debate card shows the result of the vote at once; the forecasts say „Gdyby Sejm głosował dziś, ustawa …”.
  - **The discontent of the groups.** Every effect line says „niezadowolenie X wzrasta” or „spada”, with „trochę” or „mocno”.
- **Alternate-history outcome:** none new.
- **Unresolved:** none new.

## PL-CARDS-1.85 — the opening of chapter II, one scheme for every election of the President, the month page without achievements, „Robotnik”, the reportage, the amendment with two options and not taking up a dispute

- **Authority:** the user's notes of 13 December 2026 on the screenshots of a game started from chapter II: the first page of chapter II should give the situation before, the coup, its results and the situation now, not the sentence „W trzech dniach walk … władzę przejął Józef Piłsudski”; at every election of the President PPS puts forward its own candidate or backs another from the start, „only the likely ones”, and chooses in the last vote only when its candidate has dropped out; decisions 3B (no achievements on the month page), 4A (the paper is named „Robotnik”), 5A (the press campaign and the reportage are one option), 7A (the harvest dispute needs no worker-peasant alliance) and 8A (not taking up a dispute improves the relations with the government and, in industry and on the railways, satisfies the industrialists); the sentence on the decrees and the budget of the cabinet removed from the card of the amendment, with two options; a shorter cost line of a strike.
- **Sources:** no new source. The opening of chapter II summarises `PL-MAY-COUP-1926-COURSE` (the general strike of PPS, the railway workers stopping the transports of the government's troops, three days of fighting with several hundred killed, the resignation of the President and the cabinet, the cabinet of Kazimierz Bartel with Piłsudski as Minister of Military Affairs) and `PL-PRESIDENT-ELECTIONS-1926`. That the union of the agricultural labourers was led by PPS, with PSL „Wyzwolenie” competing for the same workers, follows `PL-UNIONS-FARM-LABOUR-1918-1922`; so the harvest dispute needs no alliance with a peasant party.
- **Historical fact:** none new.
- **Gameplay simplification (P):**
  - **Elections of the President.** At each election the likely candidates are the ones acceptable to PPS with a real chance, not the candidates of the right and not the symbolic candidacy of Jan Baudouin de Courtenay: Narutowicz and Wojciechowski in the first election of 1922, Wojciechowski in the second, Piłsudski on 31 V 1926 and Mościcki on 1 VI 1926; the candidate of the centre on the legal path. Backing a candidate from the start improves the relations with his party once (+2, as a vote in the last vote).
  - **The first election of 1926.** Our own candidate Zygmunt Marek can now stand in either election of 1926, with the last vote after him.
  - **Blank ballots in 1926.** If PPS casts blank ballots in the last vote, the candidate of Piłsudski wins with a chance of 0.80, between the chance with the votes of PPS (0.90) and with PPS voting for the right (0.65).
  - **Not taking up a dispute.** The relations with the party of the premier +3, and in industry and on the railways the pressure of business −3; at the harvest the relations only, because the game has no measure of the landowners.
  - **The press.** The press campaign and the reportage are one option, „Reportaże o warunkach pracy i życia”: the votes at once, half from the main opponent, and the credibility of the press +2; the trust +3 of the former reportage is gone.
  - **The month page.** It no longer names the achievements; they are earned as before and shown in the Library and the balance of the chapter.
  - **The amendment.** The card describes only the dissolution of the chambers and has two options, for the amendment and against it; the historical vote of PPS, for the dissolution only, is no longer an option.
- **Alternate-history outcome:** none new.
- **Unresolved:** none new.

## PL-CARDS-1.84 — the truce changes no relation, and the line „Wiara i sprawiedliwość społeczna idą razem” seeks the support of the Church

- **Authority:** the user's note of 12 December 2026 after 1.83, that the truce „Walczymy z klerykalizmem, nie z religią” should not raise the relations with the Church and the Christian Democrats so much, at most leaving them neutral, and that a third option of supporting the Church should be the one that raises them; the name „Wiara i sprawiedliwość społeczna idą razem” with the description that we seek the support of the Church and so must soften some of our demands; decisions 1A and 2A with the dissent of the Left of PPS +10.
- **Sources:** no new source. The papal encyclical „Rerum novarum” (1891) rejected socialism, so a socialist party seeking the support of the Church is an alternate-history line; the game states no Polish event for it.
- **Historical fact:** none new.
- **Gameplay simplification (P):** the truce changes no relation (the Left of PPS +4, breaking it −10, the Christian Democrats −5); the line „Wiara i sprawiedliwość społeczna idą razem”: the Church +15, the Christian Democrats +8, the Left of PPS +10, the trust of the peasants +2 and of the intelligentsia −2, breaking it −20 (the Christian Democrats −10); both silence the pulpit before elections and the pastoral letters while they last and are broken by the same steps as the truce of 1.83. Measured on two scripted campaigns of chapter I with the line chosen in January 1923 without taking the bots' own decision of the month (election_campaign and constitutional_defense, seed 1922): the truce leaves the Church at 32 and the Christian Democrats at 39 as without the card, the Left of PPS 4 higher; the new line ends the chapter with the Church at 47 and the Christian Democrats at 47, the Left of PPS 10 higher (37 and 32); nothing breaks either.
- **Alternate-history outcome:** the line „Wiara i sprawiedliwość społeczna idą razem” is a game idea, not a documented decision of PPS.
- **Unresolved:** none new.

## PL-CARDS-1.83 — the talks with the bishops removed, a compromise in the debate at most 80% sure, and the card „Linia wobec Kościoła”

- **Authority:** the user's decisions of 12 December 2026 on the three open questions of 1.79 and 1.78: 1B (the talks with the bishops leave the card „Rozmowy z innymi partiami”, with a wish for a one-time card that could improve the relations with the Church), 2A (the price of good relations with the Church stays: the Left of PPS +3 every three months at 60 or more) and 3B (a compromise in the debate on our bill at most 80% sure); the user rejected a card on the holidays restored in 1925 and three cards on single local events („nie musi być historyczne”) and chose the card „Linia wobec Kościoła” of the same day.
- **Sources:** no new source for the game. Checked and not used: the decree of the President of 15 XI 1924 on holidays (Dz.U. 1924 nr 101 poz. 928, under the act of 31 VII 1924 on the repair of the Treasury: Sundays and ten holidays from 1 I 1925) and the act of 18 III 1925 (Dz.U. 1925 nr 34 poz. 234), which added 2 February and the second days of Easter, Pentecost and Christmas; W. Grabski, „Dwa lata pracy u podstaw państwowości naszej (1924–1925)”, ch. XII, who writes that the left and the right joined to restore the holidays the government wanted to take away. The research notes are kept outside the repository (`ppstools/r183_church_card_research.md`).
- **Historical fact:** none new in the game; the words of the truce follow the line of PPS recorded in `PL-CARDS-1.79` (against the clericalisation of the state and the school, not against religion).
- **Gameplay simplification (P):** a compromise chosen on the card „Debata nad naszym projektem” passes with a chance of at most 80%, because the clubs it wins may still break away; a bill with a majority of its own and a compromise agreed with our partners in a cabinet when the bill is filed keep the chance of the forecast. The values of the card „Linia wobec Kościoła” are game values: the truce +15 (the Christian Democrats +8 by half), the Left of PPS +8; the secular banner −10 (the Christian Democrats −5), the Left −5, workers and the intelligentsia +2; a broken truce −15 (the Christian Democrats −8).
- **Alternate-history outcome:** the card itself — a decision of the Central Executive Committee on the line of PPS towards the Church, once in chapter I from January 1923 — is a game idea, not a documented decision of PPS; so is the truce, under which the pulpit does not call to vote against PPS before elections and the bishops issue no pastoral letter against it until PPS files the bill of the secular school or of the termination of pregnancy, campaigns against the power of the clergy over the school, backs the separation of the Church and the state in the constitutional debate or passes a secular law of its ministries (the secular school, civil marriage, the equal rights of women). Voting against the concordat does not break it (assumption: a vote on a treaty of the state, not an attack on the faith). Measured on two scripted campaigns of chapter I with the truce chosen in January 1923 (election_campaign and constitutional_defense, seed 1922): the relation with the Church ends the chapter at 47 instead of 32, the Christian Democrats at 47 instead of 39, the dissent of the Left of PPS 8 higher (35 and 30); the bots break nothing, and as the relation stays above 25 the pulpit and the letters would not have come anyway, so in chapter I the truce works as a gain in the relations, and its protection matters after anti-clerical steps or before the elections of chapter II.
- **Unresolved:** how the PPS club voted on the act of 18 III 1925 and whether the bishops spoke on the holidays of 1925 — `TBD — historical research required` (not used in the game).

## PL-RULES-1.82 — a motion to dismiss the cabinet left without an answer is voted before the cabinet's bills of the month

- **Authority:** the user's decision A of 12 December 2026 („A w osobnym 1.82”), after the user noted that a passive opening is an unlikely way to play and asked to check why the support of PPS seemed to bring the cabinet of experts of 1923 down sooner („Tak, sprawdź”).
- **Sources:** `PL-1922-1926-PM-CANDIDATES` (the cabinet of Sikorski resigned on 26 May 1923, after the Lanckorona Pact); `PL-1924-FISCAL-CURRENCY` (the act of 11 I 1924 on the repair of the Treasury and the currency reform). No new source.
- **Historical fact:** none new; the change concerns the order of the monthly settlement.
- **Gameplay simplification (P):** a motion to dismiss the cabinet that PPS does not answer in the month after it was opened is voted at the start of the next monthly settlement, PPS abstaining, before the cabinet's review of the month and its new bills; before 1.82 it was voted after them, so a cabinet that was going to fall could still pass a law in its last settlement. An answered motion is voted at once, as before, and a motion against a cabinet that PPS joins or supports is voted at once with PPS against, as before. Measured on the 26 scripted campaigns of chapter I: in the six where PPS is in opposition to the cabinet of experts formed after the election of 1922 (N_A, passive_opening and permanent_opposition, both seeds) that cabinet no longer passes the currency reform in June 1923; the next cabinet passes it, and the złoty comes in April 1924 instead of November 1923, as when PPS answers the card; peak unemployment rises from 7.2–7.3% to 9.2–9.3% (April–June 1926), at least 7.5% for 9–11 months, so every one of the 26 campaigns now reaches the crisis of the follow-ups of 1.81; in N_A and permanent_opposition PPS polls 1 point more at the end of the chapter and democracy is 0.4–0.6 point lower, in passive_opening it is 0.3 higher; the cabinets, the outcome and the laws passed are the same; the other 20 campaigns are identical to 1.81.
- **Alternate-history outcome:** none.
- **Unresolved:** none new.

## PL-CARDS-1.81 — the follow-ups after years: cards that come in a crisis or under the camp long after a road of a bill card or a law it passed

- **Authority:** the list of follow-ups 8–16 agreed during the work on 1.78 and the user's decisions of 12 December 2026: D1 A with a crisis at an unemployment of 7.5% (the user asked whether 10% would be better; at 10% the cards would never come, because the game's unemployment stays at 7.2–8.9% in the 26 scripted campaigns), D2 A (the ban on evictions in winter may come before 1931; the murder of Hołówko waits until the game reaches 1931), D3 A (an armed Milicja of 400 counts in a coup), D4 A (the defence of the sickness funds is a protest without a vote), D5 A (our plan of works returns as an offer of Labour).
- **Sources:** research notes of 12 December 2026 kept outside the repository (`ppstools/r181/research181.txt`), from which the cards use: K. Chylak, „Systemy ubezpieczeń na wypadek bezrobocia w Polsce międzywojennej”, *Metamorfozy Społeczne* 8 (IH PAN), pp. 221–239 (https://rcin.org.pl/Content/66019/PDF/WA303_85362_9357-Metamorfozy-8_Chylak.pdf), and the unified text of the act on unemployment insurance (Dz.U. 1932 nr 58 poz. 555) — the state paid the Unemployment Fund 66.5 mln zł in 1930 and 87.2 mln zł in 1931 against 16.0 and 14.3 mln zł due by law, and the act of 17 III 1932 required 26 weeks of work instead of 20 and counted the benefit from at most 6 zł a day; T. Karbowniczek, K. Świecich, *Świętokrzyskie Studia Archiwalno-Historyczne* 2016, pp. 291–320, „Łodzianin” 1929 no. 24 and P. Samuś, „Pierwszy gabinet Walerego Sławka”, *Acta Universitatis Lodziensis. Folia Historica* 54 (1995) — commissioners replaced the elected boards of sickness funds in 1927–1929 (Poznań 1927, Warsaw by 1928, Łódź and Kalisz 1929), and the motion of PPS of 8 III 1930 against the Minister of Labour Prystor, which cited „purges” of the funds, passed on 14 III, and the cabinet of Bartel fell on 15 III 1930; K. Słowiński, „Ustrój samorządu miejskiego w Radomiu w latach 1915–1939”, *Roczniki Nauk Społecznych* 6(42), 2014, no. 3, pp. 234–239 — on 1 X 1930 the Minister of the Interior dissolved the council and the board of Radom, officially for its finances; the report of the WSM for 1932 (http://bcpw.bg.pw.edu.pl/Content/8179/PDF/wsms32.pdf) and E. Mazur, *Przegląd Historyczny* 81 (1990), pp. 151–166 — rent loans for the unemployed tenants, very few evictions, the communist criticism of 1933 and workers as 30% of the tenants of Żoliborz; the act of 7 XI 1931 (Dz.U. 1931 nr 105 poz. 808) — no eviction for unpaid rent from flats of one or two rooms from 1 XI to 31 III, extended in 1932 and 1933; the act on assemblies of 11 III 1932 (Dz.U. 1932 poz. 450), art. 12 — no armed persons at assemblies; T. Grajzul, M. Swędrowski, *Meritum* 1 (2009), pp. 269–278, and R. Wysocki, *Res Historica* 52 (2021), pp. 379–402 — the pacification of 16 IX–30 XI 1930 in about 450 villages; M. Skotnicka-Palka, *UR Journal of Humanities and Social Sciences* 1(22), 2022, pp. 92–94, and M. Baranowska, P. Fiktus, *Czasopismo Prawno-Historyczne* 74 (2022), fn. 6 — „Piekło kobiet” appeared as a book in 1930 and attacked the Codification Commission; J. Gołota, „Jędrzej Moraczewski w latach 1919–1926”, *Dzieje Najnowsze* 25 (1993), no. 2, pp. 46–49 — on 20 XI 1925 Moraczewski became Minister of Public Works and Ziemięcki Minister of Labour in the cabinet of Skrzyński.
- **Historical fact:** the facts listed under Sources, as the card texts state them.
- **Gameplay simplification (P):**
  - **The crisis:** an unemployment of the game of 7.5% or more (D1); in the 26 scripted campaigns of chapter I it reaches 7.2–8.9% in IV–VII 1926 and 7.5% in 20 of them for 10–17 months; the six that stay at 7.2–7.3% (N_A, passive_opening and permanent_opposition, both seeds) are those where PPS is in opposition to the cabinet of experts formed after the election of 1922, which then falls two months later, so the currency law passes in VI 1923 and the złoty comes in XI 1923 instead of II 1924; in chapter II it falls from 8.5% (1926) to 6.3% (XII 1929) and rises to 7.9% (IX 1930).
  - **The machinery:** as in 1.80; two cards (evictions in winter, our plan of works) have no weakest answer and lapse without effects.
  - **The benefit fund:** two years after the unemployment law, while it is in force, in a crisis, and again after two more years; covering the deficit −2 to the budget pool and −3 with the government's party; tightening the rules (unanswered) −3 trust of the unemployed and 0.5 point of PPS to the KPP in every workers' cell; higher contributions +3 to the industrialists and −1 trust of the workers. Union-run funds paying the benefit are a gameplay simplification of 1.78.
  - **The sickness funds:** a year into the rule of the camp, where our people sat on the boards (the road of the old-age insurance card); defending the boards +2 trust of the workers and −5 with the camp, the commissioners stay; advisers to the commissioners (unanswered) +3 with the camp and the Left of PPS +4. The motion against the minister is not a vote (D4 A).
  - **The town council:** two years after the town works (the compromise of loans to the towns or the road of our councillors), in a crisis under the camp; a protest (1 resource) +2 trust of the workers and −3 with the camp; taking note (unanswered) the Left of PPS +3. The debts of the works as the official reason are a gameplay simplification.
  - **The cooperative:** two years after it was founded, in a crisis; rent loans (1 resource) +2 trust of the workers; evictions (unanswered) −2 and 0.3 point to the KPP; the estate with bathrooms adds the sentence on officials and the communists.
  - **Evictions in winter:** in October or November of a crisis, two years after the tenants' union; the short bill goes to a vote of the Sejm as a bill of a fiscal reach of 1, and the card says beforehand what the count of the clubs predicts; passed +3 trust of the workers and −1 of the petty bourgeoisie, rejected +1; the arbitration office (1 resource) +1.
  - **The weapons:** half a year into the rule of the camp, while the Milicja is armed and not banned; handing them over +3 with the camp, one level of training less and the Milicja no longer armed; hiding them (unanswered) a chance of one in three that the police find them and the cabinet bans the Milicja (−5 with the camp).
  - **The armed Milicja in a coup (D3 A):** an armed Milicja of 400 members or more counts in the fighting like Akcja Socjalistyczna of 500; in the 26 scripted campaigns of chapter I a Milicja armed in VI 1925 with 400 members at the middle level of training changes the outcome of the coup in one (stabilization_protections, seed 7: a constitutional compromise becomes a legal victory with the decisive part of PPS).
  - **„Piekło kobiet”:** from I 1930, when we filed the bill or took a road outside the Sejm on the termination of pregnancy; standing beside Boy-Żeleński −5 with the Church, +3 trust of the intelligentsia, the Centre of PPS +3; keeping aside (unanswered) the Centre −2.
  - **Our plan of works:** in a crisis, when we took up the public works, a new premier (in office at most six months) outside the camp without a majority without us, Labour not ours and PPS not in the cabinet; entering with Labour +3 trust of the unemployed and −5 with the party of the dismissed minister; support from outside +5 with the government's party and +1 trust of the unemployed; with both the cabinet and its clubs pass the smaller version of our works when the law is not in force, otherwise one more unit of the budget.
  - **The pacification:** with the agreement with the legal Ukrainian parties (the road of the autonomy card), the cards of both paths say that our partners wait for our word; a condemnation (or our minister forbidding collective punishment) +3 more with the minorities, silence (or our minister letting the army act) −5 more and the end of the agreement.
- **Alternate-history outcome:** a ban on evictions in winter before 1931; a minister of labour of PPS in a cabinet formed in a crisis on the basis of our plan of works; the Milicja armed by PPS and the demand to hand over its weapons.
- **Unresolved:** a government commissioner over the Unemployment Fund — not found (its board was appointed by the minister); the date of the dissolution of the Warsaw sickness fund board — `TBD — historical research required`; debts of towns from public-works loans in the crisis — `TBD — historical research required`; a dispute in a Łódź cooperative in 1938 — not found and dropped; tenants' unions in the winter protection of 1931 — `TBD — historical research required`; the fate of the PPS squads after 1928 — `TBD — historical research required`; a demand of the right to end the policy of agreement with the Ukrainians after the murder of Hołówko (29 VIII 1931) — not found; an official position of PPS on art. 233 of the penal code of 1932 — `TBD — historical research required`.

## PL-CARDS-1.80 — the follow-ups of the matters: cards that come some months after a road of a bill card or a law it passed

- **Authority:** the list of follow-ups agreed during the work on 1.78 and the user's decisions and notes of 12 December 2026: D1 A (Piłsudski elected inspector by the Sejm works as the agreement with him), D2 A (the ministry of labour after a factory disaster only when the cabinet has no majority without PPS), D3 A with the user's condition (the card of the benefit returns only when our unions are clearly stronger), D4 A; „Bierność” only an acknowledgement; „Katastrofa w fabryce” at most two options; an advantage for restraining the unions (capital and the government more satisfied); the elections of shop stewards every two years with other decisions; the two proposed choices after a passed law (the land commissions, the shorter working week) dropped.
- **Sources:** research notes of 12 December 2026 kept outside the repository (`ppstools/r180/research180.txt`), from which the cards use: the act of 11 VIII 1923 on the property tax (Dz.U. 1923 poz. 746) and P. Grata, „Polityka podatkowa rządu Władysława Grabskiego w latach 1923–1925”, *Polityka i Społeczeństwo* 5/2008, pp. 47–55 (in 1924 the levy brought about 60% of the plan, in 1925 58 of 300 mln zł); Z. Landau, „Działalność koncernu Kreugera w Polsce”, *Przegląd Historyczny* 49/1 (1958), pp. 91–120, and the act of 15 VII 1925 (Dz.U. 1925 poz. 561) on the match monopoly leased to the Kreuger concern with a loan of $6 mln; the act of 18 VII 1924 on unemployment insurance (Dz.U. 1924 poz. 650), which covers neither agriculture nor workplaces of up to five workers, and K. Chylak, „Systemy ubezpieczeń na wypadek bezrobocia w Polsce międzywojennej”, *Metamorfozy społeczne* 8 (the NPR motion to include the farm labourers, druk 1843, 1925; the amendment of 1925 did not include them); Monitor Polski 1933 poz. 240 (the cement cartel agreement of 21 XII 1926 and „Centrocement”); the Dziennik Zarządu m. Łodzi nr 30 of 27 VII 1920 (a municipal brickworks in Łódź); the act of 26 IX 1922 (Dz.U. 1922 poz. 829, art. 24 and 26: a Ruthenian university); the fire in the Reden mine in Dąbrowa Górnicza on 20 IX 1923 (38–39 dead, Wikipedia lists of mining disasters); W. Szubert, „Rady zakładowe w świetle aktu prawnego z dnia 1 sierpnia 1944 r.”, *Czasopismo Prawno-Historyczne* XLIII (1991) (no general law on workers' delegates; the German works councils act of 1920 in Upper Silesia); K. Sacewicz, „Razem czy osobno?”, *Dzieje Najnowsze* XLVII (2015) nr 1 (the KPP on the „partie socjalugodowe”, 1924); P. Maroński, *Niepodległość i Pamięć* 2024 nr 2 (the general strike of PPS of November 1923); the decree of 6 VIII 1926 (Dz.U. 1926 poz. 445) and Z. Cutter, *Zeszyt Naukowy Muzeum Wojska* 20 (2007) (the bills of 1923–1926 on the supreme military authorities).
- **Historical fact:** the facts listed under Sources, as the card texts state them: the levy brought much less than planned, and the government replaced it with monopolies, the match monopoly leased to a Swedish concern for a loan; the benefit of 1924 left out the farm labourers, and a motion in the Sejm to include them failed in 1925; the cement producers formed a cartel in December 1926; the act of 1922 promised a Ruthenian university.
- **Gameplay simplification (P):**
  - **The machinery:** a follow-up card comes once (the elections of shop stewards every 24 months), lies two months and costs no decision of the month; unanswered, it takes its weakest answer (the levy: we let it go; the cartel: we pay; the inspector: we abstain; the rally: it is called off; the factory disaster: we take note; the second try: we restrain the unions; the stewards: the seats are shared). A card left open at the end of chapter I lapses without effects; what came in chapter I does not come again in chapter II, except the KPP card (once a chapter) and the stewards.
  - **The farm labourers:** twelve months after the benefit without the farm labourers (the compromise with PSL Piast); supporting the motion costs 5 of the relation with Piast, and the card „Ochrona bezrobotnych” comes back with the full bill once the farm labourers' union reaches 10 points more than at the compromise.
  - **The levy:** twelve months after the levy; collecting it +1 to the budget pool, the industrialists +5, the government's party −3; the match monopoly +2 to the pool, prices +1 for three months, the workers and peasants −1 trust, the Left of PPS +5, the industrialists −3.
  - **The cartel:** six months after the works with orders for industry; paying −1 to the pool; our own brickworks 1 resource.
  - **The inspector:** three months after the law under which the Sejm elects him, not during a coup or under a cabinet of the camp; Piłsudski elected (with our votes, or with a chance of 0.35 when we abstain) is an agreement with him on the inspectorate that the Sejm carries out, so its reviews always extend it and the preparations of a coup stop; in the measured campaigns chapter I then ends in December 1926 without a coup. The general of the right: Piłsudski −15, the army +10 of coup pressure; in the same campaigns the coup comes a month earlier.
  - **The Lwów rally:** the month after our demand of a Ukrainian university, also when the bill fails; the Milicja costs half a resource; without it a brawl with a chance of one half.
  - **The pastoral letter:** our campaign against the power of the clergy over the school brings the letter of 1.79 the next month, whatever our relation with the Church.
  - **The KPP card:** at the third matter not taken up in one chapter; the communists take 0.5 point of PPS in every workers' cell (about 0.14 point of the whole electorate) and the Left of PPS +5; only an acknowledgement.
  - **The factory disaster:** eight months after our interpellations on labour inspection, while the inspection law is not in force and Labour is not ours; taking the ministry makes PPS a member of the cabinet with Labour alone and costs the party of the dismissed minister 5 of the relation.
  - **The second try:** our bill on unemployment, labour inspection or old-age insurance rejected at least six months ago, our unions in industry or on the railways 5 points stronger since, and PPS outside the cabinet; the threat (1 resource) makes a cabinet without a majority without us give way and the Sejm pass the smaller version of the law; a cabinet with a majority gives way with the chance of our organisations (0.22–0.49 in the measured campaigns), otherwise a one-day general strike; restraining the unions: the industrialists −5, the government's party +5, the unions' trust −3, the Left +4.
  - **The stewards:** six months after the unions get stewards (the road of the inspection card) or their own funds (the compromise of the benefit), then every 24 months; keeping the communists off the union lists (our unions −2 reach, the KPP −10, the Left of PPS +4) or sharing the seats in proportion with the communists and NPR (the unions' trust +2, NPR and the KPP +3, the Centre of PPS +3); a campaign of our own on the matters of the factory was dropped at the user's request.
- **Alternate-history outcome:** the Sejm electing the general inspector, and Piłsudski holding the post by its vote; the farm labourers' card returning with the full benefit; our own municipal brickworks against a cartel; a PPS minister of labour after a disaster.
- **Unresolved:** a demand of the farm labourers' union itself to be covered by the benefit — `TBD — historical research required`; state orders for rails, cement or steel to private works in 1924–1927 — `TBD — historical research required`; rallies of PPS in Lwów for a Ukrainian university and nationalist attacks on them in 1922–1926 — `TBD — historical research required`; interpellations of PPS on mine safety after the Reden fire — `TBD — historical research required`; the results of the elections of workers' delegates and works councils in 1922–1926 between the class unions, the communists and NPR — `TBD — historical research required`; a threat of a general strike in defence of a labour law in 1925–1926 — `TBD — historical research required`; the charge of the KPP that PPS was silent in the Sejm — not found, a game simplification.

## PL-CARDS-1.79 — the relation of PPS with the Catholic Church: a scale of 0–100, the pulpit and the pastoral letter, the benefits of good relations and the church land of the concordat

- **Authority:** the user's request of 12 December 2026 to add the relations with the Church, find the events that affect them and give benefits at 60 or more, and the decisions A, B, C2 (instead of C), D and F of the same day (E was not chosen); the talks with the bishops were proposed during the work so that 60 can be reached before the concordat (to be confirmed by the user).
- **Sources:** research notes of 12 December 2026 kept outside the repository (`ppstools/r178/research2_organisations_land.txt`, `research2_army_school_autonomy_abortion.txt`), after A. Krasowski, „Konkordat polski z 1925 roku”, *Czasopismo Prawno-Historyczne* 2007 (https://pressto.amu.edu.pl/index.php/cph/article/download/41738/35062/94157), and the stenographic records of the Legislative Sejm on the Constitution of 1921 (Czapiński, from the sitting of 17 XI 1920); `PL-EVENTS-1.05` (the concordat of 1925).
- **Historical fact:** art. XXIV of the concordat let the state take church land above set norms — a parish benefice keeps 15–30 ha by the soil, a bishop's estate, chapter, seminary or religious house up to 180 ha; Catholic church land was estimated at 382,756 ha, and in November 1922 the government proposed to take about 150,000 ha; the resistance of the bishops blocked the execution, and no hectare of church land was parcelled out by 1939; in the roll-call of 24–26 III 1925, 180 deputies voted against rejecting the concordat and 110 for it — for: ZLN, the Christian Democrats, the Christian-National club, NPR and most of PSL Piast; against: PPS, PSL Wyzwolenie and most of the minorities; part of the episcopate (Teodorowicz, Sapieha) opposed the concordat because it settled the land reform of church estates; in the Legislative Sejm Czapiński said for PPS that the party opposed the clericalisation of the state and the school, not religion or the Church as such.
- **Gameplay simplification (P):**
  - **The scale:** the relation with the Church is one of the relations (`S.actors.relations.church`), 0–100, 30 at the start; every change of it moves the relation with the Christian Democrats by half, rounded away from zero. Where a card already changed the relation with the Christian Democrats, its direct change is lowered so that the total stays as before.
  - **The values:** the concordat in the Sejm: against −10, abstain +5, for in exchange for the church land +6; in a cabinet: accept +10, reject −12, accept on condition of the church land +6; the funeral of Niewiadomski: condemnation +2, a mass in defence of democracy +3, breaking up the services −10; the right on the streets: concessions +4, force −6; the ministry cards: the secular school −8, civil marriage −8, the rights of women −4; the constitutional motion of separation −6 for the support and −15 when enacted; the bill cards of the secular school and of the termination of pregnancy −4 to −10 for filing or for their roads and +5 for not taking the matter up; the talks with the bishops +4 (+2 from 70), once in three months, with the month's decision; the dissent of the Left of PPS +2.
  - **Below 25:** in the three months before a Sejm election the pulpit moves 0.1 point of the whole electorate a month away from PPS among the Polish peasants and petty bourgeoisie.
  - **Below 20:** the urgent card „List pasterski” at most once a year, for two months: an answer in the press (1 resource; workers and intelligentsia +2 trust; the Left of PPS −2; Church −3), assurances to the bishops (Church +5; the Left of PPS +5) or no answer; the letter takes 1 point of PPS among the Polish peasants and petty bourgeoisie, or half of it after an answer.
  - **From 60:** the pulpit is silent before an election (A, +0.1 point a month); the Christian Democrats add 15 to their view of six social bills and the unions' strikes draw 1.1 times more participants (B); campaigns reach the Polish peasants and petty bourgeoisie 1.15 times more strongly (C2); the dissent of the Left of PPS rises by 3 every three months (F).
- **Alternate-history outcome:** PPS supports the concordat, or a cabinet with PPS accepts it, in exchange for a quick parcellation of the church land above the norms of art. XXIV (D); the first tranche of the land reform after the deal parcels one more unit of land, and PSL Piast stops voting against our land reform on principle.
- **Unresolved:** pastoral letters and the agitation from the pulpits against PPS in 1922–1926 — which letters, when and with what effect — `TBD — historical research required`; a statement of PPS on church estates and its speakers in the debate on the concordat — `TBD — historical research required` (lead: J. Wisłocki, „Konkordat polski z 1925 roku”, pp. 87 ff., cited by Krasowski); the Church as a scale and the values of its effects are game values.

## PL-CARDS-1.78 — the bills of the legislative initiative as matters of PPS: the Sejm, the roads outside it, or not taking the matter up

- **Authority:** the user's request of 12 December 2026 to change the formula of the legislative initiative („usuń okrojone ustawy, spraw żeby te inicjatywy były bardziej fabularne, jeśli nie przechodzi to idźmy bardziej w ulicę, związki, organizacje”), the user's notes on three rounds of mockups of the twelve cards and the decisions of the same day: the secular school B, the termination of pregnancy A, the legal Ukrainian parties as partner A, the page „Poza Sejmem” after every vote (1A), a free hand of the governing clubs at a relation of 65 (2A), all alternate-history options in (3A), the new flow and all twelve cards in one release (4A); the user's wording „niezadowolenie przemysłowców rośnie” and „przemysłowcy są zadowoleni”; the Sejm electing the general inspector, with Piłsudski putting a brave face on it, is the user's own idea.
- **Sources:** research notes of 12 December 2026 kept outside the repository (`ppstools/r178/research*.txt`), from which the cards use: the provisional decree of 7 I 1921 and the bills of Szeptycki (27 VI 1923) and Sikorski (14 III 1924) after Z. Cutter, *Zeszyt Naukowy Muzeum Wojska* 20 (2007); art. 120 of the March Constitution (religion compulsory in schools maintained wholly or partly by the state or self-government, its supervision by the Church authorities; not compulsory in private schools) after the Wikisource text and M. Różański, *Przegląd Prawa Wyznaniowego* 13 (2021), p. 259; the act of 26 IX 1922 on the voivodeship self-government of Lwów, Tarnopol and Stanisławów (arts. 10, 24 and 26: a sejmik of two chambers, one of the Ruthenian curia; a Ruthenian university; self-government within two years) from Dz.U. 1922 poz. 829, and the Secret Ukrainian University in Lwów of 1921–1925 (Wikipedia pl); the Codification Commission set up by the act of 3 VI 1919 and its draft penal code, whose art. 231 allowed a doctor to terminate a pregnancy also for the woman's grave material situation, as quoted by the Tarnów curia in 1931 (*Currenda* 1931, pp. 133–135); the land-reform act of 28 XII 1925 (the ceiling of 180 ha, larger with a distillery or a sugar plantation, a yearly quota) and the radicalisation of PSL Wyzwolenie in 1925 towards expropriation without compensation (the research notes, after the Polish literature on the act of 1925 cited there); the unemployment act of 18 VII 1924, which left out farm labourers and small workshops; the act of 19 V 1920 on the Kasy Chorych (two thirds of the council elected by the insured); the decree of 24 XI 1927 on the insurance of white-collar employees; the tenant act of 11 IV 1924 (free contracts barred for flats of up to four rooms; the rent arbitration offices may put off an eviction) from Dz.U. 1924 poz. 406; the 1925 act on the expansion of towns, under which private builders got credit on a par with cooperatives; the Łódź inspection report for 1923 and one labour inspector per several hundred workplaces; the share of indirect taxes and the monopolies of salt and matches (1924–1925); the one-off property levy of 1923–1924; the Ghent system of union benefits subsidised by the state; the progressive housing tax of Vienna of 1923, whose whole yield went to municipal housing and which weighed most on large flats (Austria-Forum, „Wohnbausteuer”; kontrast.at).
- **Historical fact:** the facts listed under Sources, as the card texts state them.
- **Gameplay simplification (P):**
  - **The flow:** a matter card offers the bill (1 resource and the month's decision), up to three roads outside the Sejm (each with its cost and the month's decision) and „Nie podejmujemy tej sprawy” (no cost, no decision, with gains: the government party or the Church-minded clubs are better disposed, the industrialists are pleased, the faction concerned is calmer). The vote comes the next month on an urgent card of the debate; a compromise costs 1 resource; after every vote, and after a withdrawal, the page „Poza Sejmem” offers the roads of the card again. The limited versions of the bills are gone; their variants live on as compromises.
  - **The compromises:** each names the clubs that vote for it or against it and how much closer it is to others; these are game values, not counts of the historical votes. The compromise with PSL Piast on the land reform — parcellation in yearly instalments with the exemptions of farms with a distillery or a sugar factory — follows the act of 1925 only in outline. The deal of the army card, in which the Sejm elects the general inspector for seven years and the friends of Piłsudski vote for it, is an alternate-history choice. „Tak chciał rząd w 1924 roku” stands for the bill of Sikorski; that it kept the inspector under the minister is the reading of Cutter's account, not a statement of the bill.
  - **The secular school:** an ordinary act cannot make religion optional in public schools, because art. 120 of the Constitution makes it compulsory (a change needs two thirds); the game lets a bill do it. The compromise „o szkole decyduje rada gminy” is an alternate-history choice.
  - **The termination of pregnancy:** the card opens from January 1930 in chapter II; when the clause on the woman's material situation first appeared in the drafts of the Commission is not known (see Unresolved). The code of 1932 was a decree of the President, not an act of the Sejm; the game lets PPS file its own bill.
  - **Autonomy:** the card says the act of 1922 promised a Ruthenian university within two years; the act says the government would proceed to found it within that time. Autonomy on the model of Silesia, with its own sejm and treasury, and the Ukrainian university in Lwów as a first step are choices of the game.
  - **The roads outside the Sejm:** rallies, strikes, cooperatives, tenants' unions, a rent strike, the Kasy Chorych, our own secular schools and day-rooms, the clinic of conscious motherhood, the defence of the clause of the draft code, an agreement with the legal Ukrainian parties and the arming of the Milicja are actions the player may take; their effects, chances and costs are game values. Rent strikes led by PPS in 1922–1930 are not documented.
  - **The housing tax:** the share of the cost of the town houses that the tax pays (the budget pays 1 unit instead of 2) is a game value.
  - **The characteristics:** parliamentarism adds 6 to every club's view of our bills; reformism halves the dissent of the Left over a compromise; radicalism adds trust and mobilises the right on the street; a trained Milicja or militarism keeps the police from our rallies; unionism makes our institutions 1 resource cheaper; etatism and the party of the towns add trust to the town roads; federalism improves the agreement with the minorities. All values are game values.
  - **The governing clubs:** while our relation with the party of the premier (or the camp, or the largest club of a cabinet of experts) is 65 or more, the clubs of a cabinet without PPS vote on our bills by their own view instead of against them.
- **Alternate-history outcome:** the compromises and deals of the twelve cards and their laws, among them the Sejm-elected general inspector, the secular school decided by the commune councils, the Ukrainian university in Lwów, the land without compensation together with PSL Wyzwolenie and the tax on large flats for town houses.
- **Unresolved:** when the clause on the woman's material situation first appeared in the drafts of the Codification Commission (it is in the draft of autumn 1931) — `TBD — historical research required`; how the PPS deputies in the Komisja Wojskowa voted on the bills of 1923–1926 — `TBD — historical research required`; who voted for the act of 26 IX 1922 — `TBD — historical research required`.

## PL-CARDS-1.77 — the thirteenth set of the player's notes: the campaigns on land, the threat of the premier on the card „Budżet w kryzysie” and the agreement „W obronie Republiki”

- **Authority:** the user's notes of 11 December 2026 and decisions 1A, 2A and 3A; the merging of the two joint campaigns is the user's own note.
- **Sources:** `PL-CENTROLEW-1928-29` (the commission of 14 XI 1928 of PPS, PSL Wyzwolenie and the Peasant Party, without NPR; the Centrolew of 14 IX 1929 with NPR and the Christian Democrats); the entry of the campaigns on a matter (`PolishParty.ISSUES`), whose land item leaves the position of PPS on compensation in 1919–1925 TBD.
- **Gameplay simplification (P):**
  - **The joint campaign on land:** one campaign „Ziemia dla chłopów, razem z partiami chłopskimi” with both PSL instead of one with each; it reaches the peasants 1.3 times more strongly than our own campaign and improves the relations with both PSL by 2 (before 1.77 by 3 with one of them). The two old campaigns stay defined for the records of older games but are not offered.
  - **„Ziemia bez wykupu”:** a campaign demanding the expropriation of the large estates without compensation, open to every PPS: the peasants weigh 1.0 (0.6 in „Ziemia dla chłopów”), the workers 0.2, the bourgeoisie and landowners −0.8; the Centre of PPS +3 dissent and the right mobilises (+5), as with the joint rallies with the KPP; the line of class independence strengthens it; it shares the weariness and the record of the campaigns on land and builds the worker-peasant alliance and radicalism.
  - **The threat of the premier:** a PPS that sits in a cabinet led by another party and votes against its package or abstains hears that its ministers will be dismissed; it gives way (votes for; the Left +4, credibility −2), leaves (the Left −3, credibility +2, the party of the premier −3; since 1.75 the cabinet falls at once without a majority without us and governs on with one) or leans on its unions and the Milicja (the premier gives way when the cabinet has no majority without us, otherwise with the chance of the card „Piłsudski żąda posłuszeństwa”, 0.1–0.5; won: the Left −2, credibility +2, the party of the premier −3; lost: our ministers are dismissed, the Left −2, the Centre +2, the party of the premier −5). All values are game values.
  - **The agreement „W obronie Republiki”:** the agreement of the left is PPS and PSL Wyzwolenie; the broad one adds PSL Piast, NPR and the Christian Democrats; only the two PSL need a relation of 55. With one partner the agreement of the left no longer opens the armed resistance after Brest, which needs two.
- **Unresolved:** whether PPS demanded the expropriation of the large estates without compensation in 1919–1925 — `TBD — historical research required`; the campaign is a choice of the game, not a claim about the programme of PPS.

## PL-CARDS-1.76 — the twelfth set of the player's notes: the amendment of 1926, the reappointed cabinet, our organisations and the camp, the card of unity, the card of the rule of Piłsudski with the portfolios, and the Sejm on the top bar

- **Authority:** the user's notes of 10 December 2026 on items 1–4 and 6 and decision 5A; the sentence of item 2 is the user's own; the text of item 3 was proposed and not objected to.
- **Sources:** `PL-AUGUST-AMENDMENT-1926` and `PL-CONSTITUTION-1921-ARTICLES` (art. 26: the dissolution with the consent of three fifths of the Senate, the election within 90 days) for the text of the amendment; `PL-POST-COUP-1926-COURSE` for the reappointed cabinet.
- **Historical fact:** the three changes of the amendment of 2 VIII 1926 — the dissolution of the Sejm and the Senate by the President on a motion of the cabinet, decrees with the force of law while the Sejm is dissolved or under a statutory authorisation, and the budget of the cabinet coming into force when the chambers do not pass it in time; the vote of PPS for the dissolution power and against the decrees (`PL-AUGUST-AMENDMENT-1926`).
- **Gameplay simplification (P):**
  - **The amendment:** the option „Głosuj tylko za prawem do rozwiązania Sejmu” votes against the decrees and the budget of the cabinet; how PPS voted on the article on the budget was not checked.
  - **The reappointed cabinet:** the card calls the reappointment of the same ministers „an open breach” of the Constitution — the assessment of the card, after the user's sentence; the legal dispute of 1926 is not settled by it.
  - **Our organisations and the camp:** the description is general — the camp founds its own workers' organisations; no particular organisation of 1926–1928 is named.
  - **Unity:** the card speaks of one faction at a time.
  - **The rule of Piłsudski:** three options — join the cabinet, back it from outside, opposition; joining a cabinet of the camp, also at the start of chapter II, means choosing two of six portfolios (Labour, Treasury, Industry and Trade, Justice, Agriculture, Education), while the camp keeps Military Affairs, the Interior and Foreign Affairs. Historically PPS did not join the cabinets of the camp: Moraczewski became a minister in X 1926, and PPS said he went in as a private person (`PL-POST-COUP-1926-COURSE`). The effects of the options are game values.
  - **The Sejm on the top bar:** the hemicycle shows the clubs of the Sejm as they sit now, not the electoral lists; the results of an election show each party of a joint list under it.
- **Alternate-history outcome:** PPS with two portfolios in a cabinet of the camp of Piłsudski.
- **Unresolved:** the vote of PPS on the budget article of the amendment — `TBD — historical research required`.

## PL-CARDS-1.75 — the eleventh set of the player's notes: the withdrawal of our support, the army, the letter of the KPP, the coup and the elections of the President

- **Authority:** the user's notes 1, 2 and 6 and decisions 3A, 4 (with „zwolenników” instead of „wojaków”) and 5A of 10 December 2026; the rule of item 1 and the text of the outcome of the coup are the user's own words, the latter with its grammar corrected.
- **Sources:** `PL-PRESIDENT-ELECTIONS-1926` (new); `PL-MAY-COUP-1926-COURSE` for the fighting of 12–14 V 1926 (days, not two days) and the toll; `PL-KPP-LETTERS-1.61`.
- **Historical fact:** the two separate elections of the President of 31 V and 1 VI 1926 (`PL-PRESIDENT-ELECTIONS-1926`).
- **Gameplay simplification (P):**
  - **The withdrawal:** after PPS itself leaves the cabinet or ends its support there is no motion to dismiss the cabinet; a cabinet without a majority without PPS falls at once, a cabinet with one governs on. After the reform of the constructive vote a cabinet without a majority governs on, and on the path of Sanacja the President keeps the cabinet of the camp. The same rule holds for breaking the coalition, leaving over the cuts of the budget and the austerity of 1926; the motion after the withdrawal of another partner and the motion of the opposition are unchanged.
  - **The army:** the card „Niepokój w wojsku” no longer says who would count in the fighting of a coup.
  - **The letter of the KPP:** only the letter of April 1923 makes a card; the letter of April 1926 stays recorded but plays no part.
  - **The coup:** the outcome is told in three sentences — the demonstration of the followers of Piłsudski, several days of fighting in and around Warsaw and hundreds of victims (weeks and over a thousand in the long fighting of the game); the outcome; one sentence on our organisations; the balance at the start of chapter II says only what changed, without the names of the premier and the President and without the characteristics.
- **Alternate-history outcome:** none new.
- **Unresolved:** none new.

## PL-CARDS-1.74 — the tenth set of the player's notes: the characteristics on the month page, the card „Jedność i kierownictwo”, the review of a toleration and the answers of the parties

- **Authority:** the user's decisions 2A (given as „1A”, the only decision of item 2) and 3B of 10 December 2026, and the user's notes 1 and 4 of the same day, implemented as proposed; the sentences „Możemy zadowolić frakcję ustępstwem, zanim niezadowolenie zamieni się w otwarty bunt” and „Kierownictwo odrzuca żądanie: niezadowolenie frakcji rośnie (+5), ale pozostałe frakcje stają za kierownictwem (−3 każda)” on „Nie reaguj”, and the simple choice of the review after the original's card „Dealing with Toleration” (`source/scenes/government_affairs/dealing_with_toleration.scene.dry`), are the user's own requests.
- **Sources:** no new source.
- **Historical fact:** none new.
- **Gameplay simplification (P):**
  - **The month page:** the sentence that a characteristic starts or stops working is no longer shown; the characteristics stay on the Party tab.
  - **„Jedność i kierownictwo”:** „Idź w zaparte” left the card; „Nie reaguj” has its effects (each discontented faction +5, each calm one −3) and still does not use the decision of the month. A concession is offered only to a faction with a demand; a faction without one can be persuaded for 1 resource (−8, the decision of the month).
  - **The review of a toleration:** the card says what the cabinet relies on in the budget (its revenue programme of the game), and offers to keep the support, to try to win the cabinet over to financed benefits for the unemployed for 2 resources with a chance equal to our relation with the premier (from 10% to 90%), a threat only when the cabinet needs our votes, and to end the support.
  - **The answers of the parties:** display sentences of the game; the reasons are those of the evaluation, unchanged.
- **Alternate-history outcome:** none new.
- **Unresolved:** none new.

## PL-CARDS-1.73 — the ninth set of the player's notes: the card of a wage dispute, the strike, the government that gives way, our demands on the repair of the currency and the times that weigh on the cabinet

- **Authority:** the user's decisions 1A (with the user's „ponieważ ceny rosną szybciej niż zarobki”) and 4B of 10 December 2026, and the user's notes 2, 3 and 5 of the same day, implemented as proposed; the sentence that the activists of PPS lead the class unions, so the party decides, is the user's own request („prym wiodą nasze partyjne związki i możemy podjąć decyzję”).
- **Sources:** no new source. The repair of the currency by Grabski in 1924, which stopped the inflation of the Polish mark: PL-1924-FISCAL-CURRENCY and the matter of high prices in PPS-CAMPAIGN-MATTERS-1922-1926 (Wikipedia pl „Reforma walutowa Władysława Grabskiego”).
- **Historical fact:** none new.
- **Gameplay simplification (P):**
  - **The card of a wage dispute:** real wages are explained as what a worker can buy with the pay; in the economy of the game they fall only when prices rise faster than the indexed wage, so the sentence „ponieważ ceny rosną szybciej niż zarobki” follows the model. The card names the activists of PPS as the leaders of the unions of the dispute, the influence of the communists among the workers and how readily the government gives way to a threat (from the chance of the game), and what we can do; the effects are unchanged.
  - **The strike, the threat and the offer:** display sentences of the game; the communists and the Milicja stay choices of the strike page.
  - **Our demands on the repair of the currency:** they open only when Grabski has no working support without PPS (the same test by which he already refused the demand of benefits); otherwise PPS only decides whether it supports him, and he repairs the currency by his own plan. A cabinet of an old save keeps the terms it was formed with.
  - **The times that weigh on the cabinet:** display sentences of the rule of 1.43, unchanged in effect.
- **Alternate-history outcome:** none new.
- **Unresolved:** how strong the leadership of PPS activists was in each union of the game (industry, railways, agricultural labourers) in 1922–1926: **TBD — historical research required.**

## PL-CARDS-1.72 — the campaign „W obronie Republiki” counts for the broken word of the Left

- **Authority:** the user's decision of 10 December 2026 („niech »W obronie Republiki« się liczy”), answering the follow-up offered with 1.70.
- **Sources:** no new source.
- **Historical fact:** none new.
- **Gameplay simplification (P):** a public promise of PPS (publicPromise) is now a press campaign in defence of democracy or the issue campaign „W obronie Republiki” in the last 12 months; after either, restraint after the assassination of the President and silence on the commemoration of the assassin anger the Left (+3) as before, and the note on these options names the campaign we held last. A rule of the game.
- **Alternate-history outcome:** none new.
- **Unresolved:** none new.

## PL-CARDS-1.71 — the eighth set of the player's notes: the card „Piłsudski i wojsko”, the results of the cards of the line in one sentence, the contact and the cooperation with the KPP, the fall of a cabinet in plain words, the summary in opposition and the card of a wage dispute

- **Authority:** the user's decisions 1A (one card from July 1923, with the user's request to say that it is only the position of the party and not a law), 3A, 4A, 5A, 9A and 10B of 10 December 2026, and the user's notes 2, 6, 7 and 8 of the same day, implemented as proposed.
- **Sources (accessed 10 December 2026):**
  - The dispute over the command of the army: Z. Cutter, „Kontrowersje (spór) w zakresie organizacji naczelnych władz wojskowych w latach 1923–1926”, *Zeszyt Naukowy Muzeum Wojska* 20 (2007), pp. 98–100, read in the text (already in PL-MILITARY-CASE-1923-1926).
  - The KPP and PPS, 1922–1926, read in the text by a research session on 10 December 2026 (the files were not kept in the repository):
    - K. Sacewicz, „Razem czy osobno? Władze PPS i KPRP–KPP wobec obchodów święta 1 maja w latach 1919–1928”, *Dzieje Najnowsze* 47 (2015) no. 1, pp. 3–33 ([PDF](https://apcz.umk.pl/DN/article/viewFile/17882/15572));
    - T. Karbowniczek, M. Nowak, „Jednolity front w myśli i działalności politycznej KPRP w latach 1922–1923”, *Almanach Historyczny* 19 (2017), pp. 135–146 ([article](https://almanachhistoryczny.ujk.edu.pl/almanach/view/2432));
    - L. Hass, „Kształtowanie się lewicowego nurtu w PPS (listopad 1923 – maj 1926)”, *Kwartalnik Historyczny* 68 (1961) no. 1 ([PDF](https://rcin.org.pl/ihpan//Content/28278/PDF/WA303_31639_A52-KH-R-68-1_Hass.pdf));
    - B. Wachowska, „Dążenia do jedności w polskim ruchu robotniczym (do 1939 r.)”, *Acta Universitatis Lodziensis. Folia Historica* 7 (1981), pp. 61–83, doi 10.18778/0208-6050.7.05;
    - *Uchwały IV Konferencji KPP (grudzień 1925)*, Warszawa 1926 ([PDF](https://kpbc.umk.pl//Content/183737/PDF/Sponsorzy_056_02_HD_008.pdf)), a primary source.
  - Hass and Wachowska wrote in the People's Republic and are sympathetic to the communists; Sacewicz, a historian of the IPN, is sharply hostile to them.
- **Historical fact (high confidence, read in the text):**
  - Piłsudski resigned the chairmanship of the Ścisła Rada Wojenna on 2 July 1923 after the bill of 27 June 1923 made the General Inspector only a deputy of the minister of military affairs; he wanted a General Inspector with wide powers and an independent position, a permanent factor whatever the cabinet, while his opponents wanted the law to give the government the primacy of power in peace and war (Cutter, pp. 98–100).
  - The KPRP/KPP proposed to the CKW of PPS and to the class unions joint May Day marches (open letters of 20 April 1922 and April 1923; Sacewicz, Karbowniczek and Nowak) and, after the fall of Grabski's cabinet in November 1925, joint mass action against high prices, rent rises and attacks on social insurance (Hass, p. 85); in April 1926 it wrote again to the workers of PPS and to the class unions (Sacewicz, pp. 22–23).
  - The leadership of PPS refused every time: the circulars of the CKW of 13 April 1922 and 11 April 1923, the Rada Naczelna of 5–6 April 1924, the XX Congress (31 XII 1925 – 3 I 1926) and the Rada Naczelna of 14–15 March 1926, which declared joint meetings or demonstrations with the communists „unconditionally inadmissible” (Sacewicz, pp. 15–23); the KCZZ refused the letter of November 1925 on 18 November (Hass, p. 85).
  - Locally there were joint actions against the leadership: joint leadership of textile strikes in Łódź in 1922 and 1923 (Wachowska, p. 76), a joint board of the Warsaw sick fund in 1923 and a joint electoral committee of the class unions in Zagłębie Dąbrowskie agreed on 14 August 1923 „against the instructions of the PPS leadership” (Karbowniczek and Nowak, pp. 142–144); joint May Day actions of 1922 in several towns rest on one footnote (medium confidence).
- **Gameplay simplification (P):**
  - **„Piłsudski i wojsko”:** the card comes in chapter I only from July 1923; until then the opening line holds. The three options name the positions in the dispute in plain words; their values in the state of the game and all their effects are unchanged. The sentence that the card is only the position of the party and not a law is the user's request: a line changes no law in force.
  - **The results of the cards of the line:** „PPS ogłasza, że…” and „PPS potwierdza, że…” are display sentences of the game, one for every value of the eight cards.
  - **„Współpraca z KPP”:** the card comes six months after the contact is opened and then every six months while it lasts; the joint meeting „przeciw drożyźnie i bezrobociu” follows the subjects of the documented proposals of the KPP, and the opposition of the Centre and the wish of the Left for it are the factions of the game, not a finding of these sources (Hass documents a left current in PPS from 1923, some of whose union leaders voted with the communists in the KCZZ on 10 February 1926). All numbers are game design. The card of the contact comes at most twice in a chapter: a rule of the game.
  - **The fall of a cabinet, the summary in opposition and the card of a wage dispute:** display rules of the game.
- **Alternate-history outcome:** a joint meeting of PPS and the KPP decided by the leadership of PPS is alternate history; historically the leadership refused it every time, and joint actions happened only locally against its instructions.
- **Unresolved:** whether PPS members were expelled specifically for cooperating with the communists in 1922–1926, and the course of the joint list in the Łódź sick fund of 1924: **TBD — historical research required.**

## PL-CARDS-1.70 — the seventh set of the player's notes: the summary of our offer in lines, the result of the formation in one sentence, the rule of the election of the President, the cards after the assassination and the broken word of the Left only after a campaign

- **Authority:** the user's decisions 1 (the summary in lines, without „Nasza oferta” and without the programme), 2B, 3A, 4A, 5, 6A, 7A and 8A of 10 December 2026, with the user's own sentence „Sejm wyraża poparcie rządowi Juliana Nowaka, nowa rada ministrów zostaje powołana” and the user's answer that the sentence „Nic więcej się nie zmienia” is not needed.
- **Sources:** no new source. The appointment of a cabinet and the vote after the exposé as a custom, not a constitutional duty: PL-MARCH-CONSTITUTION-CABINETS. The rounds of the election of 9 December 1922: PRESIDENT-1922-ROUNDS. The Marshal of the Sejm in place of the President after the assassination: the card After the Assassination, unchanged.
- **Historical fact:** none new.
- **Gameplay simplification (P):**
  - **The summary of our offer:** one fact per line (the kind of cabinet, the role of PPS, the prime minister by name and, when they apply, the portfolios of PPS, the support of the minorities, the price of going against the Naczelnik and the terms of the stabilisation); the programme is no longer repeated there, and an offer that passes has no verdict; a display rule.
  - **The result of the formation:** „Sejm wyraża poparcie rządowi …, nowa rada ministrów zostaje powołana” is the user's sentence. Under the March Constitution the President appointed the cabinet and the Sejm could demand its resignation; a vote after the exposé was a custom (PL-MARCH-CONSTITUTION-CABINETS). The game keeps its rule that every appointment needs more MPs for than against (8.6) and says it in these words. When our offer did not pass, or PPS stayed in opposition, one short sentence says so first; the note on a minority cabinet stays.
  - **The rule of the election of the President:** „Głosuje się w turach: po każdej odpada kandydat z najmniejszą liczbą głosów, aż ktoś zdobędzie ponad połowę głosów” describes the rule of the game; PRESIDENT-1922-ROUNDS records that the game counts fewer rounds than the National Assembly did and that Baudouin de Courtenay withdraws after the first round.
  - **After the assassination:** the closing sentence of the card and the result of restraint are new plain sentences of the game; the page of the assassination in the presidential sequence no longer names the Marshal, as the card After the Assassination does.
  - **The broken word of the Left:** on the card After the Assassination (restraint) and on the commemoration of the assassin („Nie angażuj naszych organizacji”) the card itself checks whether a campaign on the defence of democracy was held in the last 12 months and only then says that the Left will see silence as a broken word (+3); the rule and the effect are unchanged.
- **Alternate-history outcome:** none new.
- **Unresolved:** none new.

## PL-CARDS-1.69 — the sixth set of the player's notes: the Workers' University Society at once, the refusal of the contact with the KPP, the committees of the unemployed, Piłsudski's speech of 1922 in September, the strength of the union organisation, the variants of a cabinet in lines and the folded unavailable options

- **Authority:** the user's decisions 1A (without the sentence on reading rooms, libraries and courses, with the courses explained in a few words), 2A (the user's own introduction and reason), 4A, 5A (with the word „siła” instead of „poziom”), 6 (the user's own last sentence of the introduction of the formation), 7A, 8A and 9A of 9 December 2026; the user's „tak” of 9 December 2026 to the strength of the organisation on the Party tab; and decision 3O of 10 December 2026, chosen after the proposals 3A–3P, for a card on what the communists did or demanded and how PPS answers.
- **Sources (accessed 9 December 2026, read in the text):** B. Wachowska, „Łódzka organizacja KPP w masowych walkach ekonomicznych w latach 1924—1926”, *Acta Universitatis Lodziensis. Folia Historica* 3 (1981), doi 10.18778/0208-6050.3.05 ([PDF](https://czasopisma.uni.lodz.pl/historica/article/download/17712/17271/42031), pages 1–7 of the PDF). Read for the proposals not chosen and not used in the game: P. Fiktus, „Związek Proletariatu Miast i Wsi (1922–1924) w pracach legislacyjnych Sejmu I kadencji. Casus posła Stefana Królikowskiego” (2024, [PDF](https://www.nacr.cz/wp-content/uploads/2024/08/PH_32_1_2024_Fiktus.pdf)), on the amendments of the communist deputies to the plenary powers of 4 I 1924 and to the unemployment act of 2 VII 1924; G. Zackiewicz, „Wpływy komunistyczne w związkach zawodowych w II Rzeczpospolitej. Stan badań, postulaty badawcze”, *Res Gestae* 10 (2020), doi 10.24917/24504475.10.6 ([PDF](https://resgestae.uken.krakow.pl/article/download/7300/6711/21643)), on the communist group at the III congress of the ZSZ in VI 1925 and the chemical union expelled in the summer of 1926.
- **Historical fact (high confidence, read in Wachowska):**
  - registered unemployment in the voivodeship of Łódź rose from 42 250 on 1 IX 1925 to 82 440 on 1 XII 1925; the reports of the KPP gave 50 000 people seeking work in Łódź in XII 1925 and 80 000 in III 1926;
  - since the trade unions had not organised the unemployed, the KPP took the initiative of committees of the unemployed; a committee of the seasonal unemployed worked in Łódź from the end of 1925, and in I–II 1926 committees were founded in Kalisz, Brzeziny, Zgierz and in Łódź beside the leather and building unions;
  - the „partial demands” of the KPP: an immediate stop to dismissals, benefits for all the unemployed and half-unemployed for the whole time of unemployment, double benefits, food aid, payments under the control of the committees of the unemployed, exemption from rent and a stop to evictions, and health insurance of the unemployed at the cost of the state;
  - on 30 XII 1925 a demonstration of about 700 unemployed at the office of the voivode in Łódź was dispersed by mounted police and 12 people were arrested;
  - the voivode of Łódź set up a Komitet Pomocy Bezrobotnym with the bishop, the president of the district court, the prosecutor, the chief of police, the director of the association of big industry and the representatives of the Polish and the class unions; the KPP set out to discredit it and to push the workers to found committees of their own;
  - in Kalisz the police shot several unemployed demonstrators; the authorities dissolved committees of the unemployed.
- **Gameplay simplification (P):**
  - **„Komitety bezrobotnych”:** an event, once in chapter I, in the first winter month (XII–III) from XII 1925, or from XII 1924 when the unemployment of the game reaches 8%; it does not use the decision of the month. The introduction joins the demands of the committees and the call against the official relief committee, which the article records for Łódź, and the game speaks of the whole country. The four answers — joining the committees, staying in the relief committee and bringing the demands to the Sejm (1 resource), distancing PPS from the committees, and doing nothing — and their effects are game values; the card does not say how PPS or the class unions answered in 1925–1926.
  - **The Workers' University Society (TUR):** founded, and raised to each next level, at once, instead of after two months; the courses still take two months. Its description says that it is the educational organisation of PPS and explains each course in a few words; a game rule.
  - **The contact with the KPP:** the introduction and the reason („Nasze stosunki z KPP są zbyt chłodne”) are the user's own words; „Nie podejmuj kontaktu” costs nothing, does not use the decision of the month and lets the card come back in six months.
  - **Piłsudski's speech of 1922:** in a game from July 1922 the criticism of parliament comes in IX 1922 and may be answered until XI 1922. The game's speech of 1922 is no dated historical speech (its quotation is given without a date, PL-PILSUDSKI-QUOTES-2026-10-05); a game from January 1922 keeps the month of the dispute.
  - **The strength of the organisation:** the cards of the unions and the Party tab name the reach of a branch as the strength of its organisation, in five words (very weak below 20, weak below 40, medium below 60, strong below 80, very strong), and the result says how it changed; a display rule.
  - **The variants of a cabinet:** each variant is described in lines (status, line, prime minister, who backs it with the votes, who is against, the Sejm, who refuses, the first budget, the minorities, the programme), and the general rule of chapter I on the entry of PPS into a cabinet is no longer shown, while the rule itself is unchanged; the last sentence of the introduction of the formation is the user's own.
  - **The unavailable options:** on every page they are folded under one row „Pokaż niedostępne opcje (N)”; a display rule.
- **Alternate-history outcome:** PPS and its unions joining the communist committees of the unemployed, when the player chooses it.
- **Unresolved:** how PPS and the class unions answered the committees of the unemployed in 1925–1926 — TBD — historical research required. The day of the events in Kalisz (the article gives none) — TBD — historical research required. Whether *Robotnik* of March 1926 printed the demands of the unemployed (seen only in a search result) — TBD — historical research required.

## PL-CARDS-1.68 — the fifth set of the player's notes: no threat against a cabinet with a majority without PPS, the card of the army and „Stoimy z Marszałkiem”, no warning of a coup, the crisis cabinet, the grudge of a union for a year at most, the Hromada, „Kogo reprezentujemy”, the support of a cabinet, half a step of dues, „Nie rób nic” on the bills of the right and the name Akcja Socjalistyczna

- **Authority:** the user's decisions 1A, 2 (with the user's own sentences on the main trigger of the dispute and on weak governments), 2A, 3 (the card „Groźba zamachu” leaves the game), 5A, 6A, 7 (the user's own three answers on the Hromada, without the sentence on the question of the Marshal of the Sejm), 8A, 9A, 10 (half a step of dues; the loss of members stays), 11A and 12B of 5 December 2026.
- **Sources:** no new source. Piłsudski without a military function from 2 VII 1923 and the words spoken in Sulejówek: PL-MILITARY-CASE-1923-1926 (the words at medium confidence, their date in conflict). The Hromada and the stance of PPS in I 1927: PL-HROMADA-1927. Aleksander Skrzyński: PL-1922-1926-PM-CANDIDATES. The Milicja and Akcja Socjalistyczna: PL-MILITIA-0.89 and `PPS-MILITIA-DESIGN-TBD`.
- **Historical fact:** none new. PL-HROMADA-1927 records that on 26 I 1927 PPS demanded the evidence and held that a deputy may be arrested only when caught in a common crime, so it defended legality and immunity rather than the Hromada itself.
- **Gameplay simplification (P):**
  - **No threat without need:** when the parties of the cabinet and its supporters have a majority without PPS, the threat to withdraw support or to leave the cabinet is greyed, with the reason on the card; a request without a threat stays. This is a game rule, not a measured reaction.
  - **The card of the army:** the sentences „Głównym zapalnikiem sporu jest odsunięcie Piłsudskiego od przewodzenia wojsku” and „Słabe, niestabilne rządy zwiększają pewność siebie zwolenników Piłsudskiego” are the user's own. The first sums up the military case of the game (PL-MILITARY-CASE-1923-1926); the second sums up the game rule that cabinet crises and a weak Sejm raise the pressure towards a coup. The words of Sulejówek are quoted without the name of the general, as their attribution and date are uncertain in the sources. „Stoimy z Marszałkiem” is a game option: relations with Piłsudski +6, the dissent of the Piłsudczycy −5, of the Centre +3 and of the Left +5, the pressure towards a coup unchanged; the numbers are game values. The option „Zaoferuj Piłsudskiemu wysokie stanowisko w wojsku” keeps its effects.
  - **No warning of a coup:** the card „Groźba zamachu” no longer comes; the coup itself is unchanged.
  - **The crisis cabinet:** after a failed coup on the path L the game calls the cabinet above parties led by Skrzyński „rząd kryzysowy” and names neither the President nor the fallen premier. The label is the game's; the path itself is an alternate-history outcome recorded since 1.54.
  - **The grudge of a union:** the card names the month of the cause, and a cause expires after 12 months. Both are game values.
  - **The Hromada:** the three answers are the user's own words. „Bronimy posłów Hromady przed nielegalnym odebraniem immunitetu” is the user's wording of the historical stance recorded in PL-HROMADA-1927; the game does not say how the immunity of the deputies was treated in law. The effects are unchanged.
  - **„Kogo reprezentujemy”:** a new name of the card of the electoral base („Na kogo stawiamy” until 1.67); the options and effects are unchanged.
  - **The support of a cabinet:** a cabinet appointed without a vote shows the seats of the parties that back it; the card of support names the month when PPS began to back the cabinet or last decided on it.
  - **Dues:** each level of dues above or below 2 changes the collection by half a step (the weight of dues 1.5 / 2 / 2.5 / 3 at dues 1–4); a game value.
  - **„Nie rób nic” on the bills of the right:** on the numerus clausus, the schools of the Kresy and the settlement of the Kresy (path L of chapter II) PPS may do nothing; the bill passes with the same effects as any passed bill, and nothing else changes. The joint front with the clubs of the minorities or with PSL „Wyzwolenie” stays only for old saves.
  - **Akcja Socjalistyczna:** after the reorganisation the organisation is called Akcja Socjalistyczna on every screen and on its card; a display rule.
- **Alternate-history outcome:** none new.
- **Unresolved:** none new.

## PL-CARDS-1.67 — the fourth set of the player's notes: the plain introduction of the cabinet formation, the options of the Marshal by party, the last vote of the presidential elections, the clashes of the Milicja, the card of unity and longer rests of the party cards

- **Authority:** the user's decisions 1A, 2 and 2b A, 3 (the last vote in every election of the President, the first page unchanged and the finalists without their votes), 4, 5 (without the two sentences the user struck out), 6A, 7 (without the sentence on a brawl), 8, 9A, 10a A (with „Idź w zaparte” and „Nie reaguj” for all three factions) and 11A of 5 December 2026.
- **Sources:** no new source. The rounds of the presidential election of 9 XII 1922 and the vote of the left for Narutowicz in the fifth round: PRESIDENT-1922-ROUNDS. The services in honour of Niewiadomski: PL-NIEWIADOMSKI-CULT-1923. The Milicja: PL-MILITIA-0.89.
- **Historical fact:** none new. In the fifth round of 9 XII 1922 Narutowicz won with the votes of the left, PSL Piast and the minorities (PRESIDENT-1922-ROUNDS), so a vote of PPS for him in the last vote follows the historical course.
- **Gameplay simplification (P):**
  - **The last vote:** in every election of the President by the National Assembly (9 and 20 XII 1922, and on the path L of chapter II) PPS chooses in the last vote between the two finalists or casts blank ballots; the earlier rounds follow its list as before. A vote for a candidate improves the relations with his party by 2; a vote for the candidate of the right also raises the dissent of the Centre and the Left of PPS by 6 each; blank ballots change nothing. The page names the finalists without their votes. The numbers are a gameplay simplification, not a measured reaction.
  - **The Marshal of the Sejm:** the options name the party of the candidate („Popieramy kandydata PSL „Wyzwolenie””, „… PSL „Piast””, „Zgłaszamy własnego kandydata”) and put his name in the description. The agreement with PSL „Piast” on Rataj counts, as before, as a kept agreement needed for a joint list of the left and the peasants; the texts no longer speak of seats in the Sejm committees or of the standing orders, which had no effect in the game.
  - **The clashes of the Milicja (B4, B5):** the texts say what happens in the game — street violence rises, the prosecutor opens an investigation, and a repressive cabinet may ban the Milicja — and say no more about the Centre's reason or about the press, at the user's request. The effects are unchanged.
  - **The card of unity:** a concession costs no resources and waits four months, like the card; „Przekonaj …, by poczekało” left the card (a case postponed in an old save still waits until its date); „Idź w zaparte” refuses the demand (the faction +5, the other factions −3 each); „Nie reaguj” changes nothing and does not use the decision of the month.
  - **The rests of the party cards:** a used party card rests 4 months instead of 3, and „Praca partyjna” 2 months instead of none; the cards of the party line keep 6.
- **Alternate-history outcome:** a vote of PPS for Zamoyski or blank ballots in the last vote of 9 XII 1922 may give the office to the candidate of the right; the threat to the President and his assassination follow, as before, only the election of Narutowicz.
- **Unresolved:** none new.

## PL-CARDS-1.66 — the third set of the player's notes: the opening page, the criticism of parliament as an event, plainer card texts, no economic programme and the label of Nowak

- **Authority:** the user's decisions 1A (without the sentence on prices), „bezpartyjny konserwatysta” for Nowak, 2 (the criticism of parliament comes on the screen like every event, with „Nie reaguj”), 3 (the user's own introduction of the talks), 4A, 5 (the user's own sentences on the branches of the unions, with the reach) and 6A (the economic programme leaves the game) of 5 December 2026.
- **Sources (accessed 5 December 2026), read for the opening page and for the label of Nowak:** *Protokoły posiedzeń Rady Ministrów Rzeczypospolitej Polskiej 1918–1923*, t. X, ed. M. Kornat and P.M. Żukowski (IH PAN 2023), the introduction to the cabinet of Nowak by M. Kornat, pp. 213–226 ([PDF](https://rcin.org.pl//Content/239866/WA303_276211_II15098-10_Kornat-Zukowski.pdf), read in the text); the same series, t. XI, ed. M. Wołos (IH PAN 2023), index of persons, p. 921 (read in the text); P.A. Tusiński, „Ministrowie prezydenccy” w rządach II Rzeczypospolitej Polskiej, *Wschodni Rocznik Humanistyczny* 18 (2021), pp. 153–192, at pp. 168–169 and 175 ([PDF](http://wrh.edu.pl/wp-content/uploads/2021/12/155_WRH_18_2_wrh_2021_no2_v3_Tusinski.pdf), read in the text; the header prints no. 3, the DOI no. 2); Wikipedia (pl), [„Julian Nowak”](https://pl.wikipedia.org/wiki/Julian_Nowak) and [„Rząd Juliana Nowaka”](https://pl.wikipedia.org/wiki/Rząd_Juliana_Nowaka). Otherwise no new source: the cabinet of Nowak as a compromise of the Naczelnik and the Sejm (PL-1922-CABINET-CRISIS); art. 58 of the March Constitution (PL-MARCH-CONSTITUTION-CABINETS); the election of 5 XI 1922 and the presidential election by the National Assembly of 9 XII 1922 (PRESIDENT-1922-ROUNDS).
- **Historical fact (high, read in the texts):** Kornat calls the cabinet of Nowak a cabinet of experts („gabinet fachowców”, p. 213) and a non-parliamentary cabinet (p. 220), as Tusiński does (pp. 169, 175; on p. 168 he gives both names for such a cabinet). Kornat writes that Nowak joined the conservative Stronnictwo Prawicy Narodowej, without a date, but that as prime minister he did not show this tie and led the cabinet as a rather apolitical head (p. 217); he also had ties with PSL „Piast”, which put him forward (pp. 215, 217), and after his cabinet he sat in the Senate from the list of „Piast” (p. 226). The Italian envoy F. Tommasini, quoted on p. 217, called him not directly bound to any political party. Wołos calls him associated with the Stronnictwo Prawicy Narodowej (p. 921); Wikipedia calls him a member; Tusiński calls him a conservative and names no party (p. 175). No source read calls him non-party („bezpartyjny”).
- **Gameplay simplification (P):**
  - **„Bezpartyjny konserwatysta”:** at the user's decision of 5 December 2026 the opening page calls Nowak a non-party Kraków conservative, and the top bar, the State tab and the creator of cabinets call him „bezpartyjny konserwatysta”. This is a gameplay simplification: it follows Tommasini's description of him as not directly bound to any party and Kornat's description of a rather apolitical premier, while Kornat, Wołos and Wikipedia link him with the Stronnictwo Prawicy Narodowej, Kornat as a member. The other prime ministers without a party of the game keep the word „bezpartyjny”, which was not checked for each of them.
  - **The opening page:** it says that the March Constitution, adopted in 1921, gives the Sejm great power and will work in full after the election of November 1922, when the new parliament elects a President in place of the Naczelnik. Until then the Small Constitution of 1919 still applies, as PL-MARCH-CONSTITUTION-CABINETS records; the page leaves out the Senate, the summer dispute over the cabinet and the prices at the user's request. The page calls the cabinet of Nowak a cabinet of experts, as Kornat does.
  - **The criticism of parliament (B2):** an event on the screen again, with three answers and „Nie reaguj”, instead of a card of the Parliament deck with a deadline. The answer no longer uses the decision of the month. „Nie reaguj” records silence at once and changes nothing else. The quotation and the topic are unchanged.
  - **The cards of the unions:** the sentences on the three branches are the user's own. „Strajków chłopskich” stays at the user's request, although the strike of the game in the countryside is the harvest strike of the farm labourers.
  - **The economic programme:** the card and its effects left the game: the campaign bonus of 10% among the groups served and the reactions of voters to matching and contrary measures. The card „Na kogo stawiamy” keeps its own campaign bonus.
- **Alternate-history outcome:** none new.
- **Unresolved:** how PPS spoke and voted on the cabinet of Nowak (open since 1.63); the date on which Nowak joined the Stronnictwo Prawicy Narodowej — TBD — historical research required. Whether the word „bezpartyjny” fits each of the other prime ministers without a party of the game (Ponikowski, Śliwiński, Sikorski, Grabski, Skrzyński) — TBD — historical research required.

## PL-CARDS-1.65 — the second set of the player's notes: the trade union's grudge, the talks by groups, the contact with the KPP and the founding of BBWR

- **Authority:** the user's decisions 1B, 2B, 3A, 4A, 5A, 6A, 7 (with 7a, 7b and 7c A) and 9A of 5 December 2026 and the note on the missing hemicycle after the election of 1928 (8).
- **Sources:** no new source beyond the entries named here. The Hromada: A. Szyc (PL-HROMADA-1927), now read in the text. The reappointment of the same cabinet in IX 1926: PL-POST-COUP-1926-COURSE, and art. 58 of the March Constitution (PL-MARCH-CONSTITUTION-CABINETS). BBWR and Walery Sławek: PL-ELECTION-1928.
- **Historical fact:** none new beyond the entries named above.
- **Gameplay simplification (P):**
  - **The trade union's grudge:** the card „Związek zawodowy ma żal do PPS” names the branch and the cause of the grudge in a plain sentence. The causes are an order to end a strike without the demands won, a settlement the union did not accept, and strikers left without benefits. The two answers and their effects are game values:
    - a meeting with the activists answers every open cause of the branch;
    - „Nie ustępuj” closes the dispute at the cost of the union's trust and leaves the dissent.
  - **The talks:** the card „Rozmowy z innymi partiami” groups the partners as the user named them: the parliamentary left (PSL Wyzwolenie and NPR), PSL „Piast”, the right (the Christian Democrats and the National Democrats), the clubs of the national minorities, the communists, and the party of the camp of Piłsudski once it exists. One talk improves the relation with every party of the group that has seats, and the talk with BBWR or the ZNR improves only the relation with Piłsudski. These groups are a gameplay grouping, not historical blocs.
  - **The contact with the KPP:** it is a one-off card of its own, „Kontakt z KPP”, with the same effect as the earlier option.
  - **The list of BBWR:** PPS may start from it only when the relation with Piłsudski is very friendly (75); the threshold is a game value.
  - **The founding page:** the founding of BBWR or of the ZNR is announced on a page with no choice. The page names Walery Sławek for BBWR; the game founds the camp two months before its election date (XII 1927 on the path S), not on 19 I 1928.
  - **Interface changes that claim nothing historical:** the label „Przemoc uliczna” in place of „Publiczna przemoc”; the title „Zgłoś własnego kandydata” on the card of the presidential election; the hemicycle and the results of the election of 1928, which stay on the page when the cabinet of the camp stays.
- **Alternate-history outcome:** PPS on the list of BBWR; the ZNR as the party of the camp on the path C.
- **Unresolved:** none new.

## PL-KPP-LETTERS-1.61 — the open letters of the communists to PPS (1923 and 1926) and the state of the country under longer names

- **Authority:** the user’s decisions 0A, 2A, 3C, 4A, 5–8, 9A, 10A and 11A of 5 December 2026 and the answers „Groźba buntu prawicy” and „List otwarty KPP” (a rare card of cooperation with the communists, once or twice in a chapter, which PPS may accept or refuse).
- **Sources (accessed 5 December 2026):** *Przeciw socjalistom*, an edition of documents of the Institute of National Remembrance (IPN, 2022); only the table of contents was read ([PDF](https://ipn.gov.pl/download/1/678592/PRZECIWSOCJALISTOMspisbezpaserow.pdf)), not the documents. The entries used: no. 42, „1923 kwiecień [12], Warszawa – List otwarty Komitetu Centralnego Komunistycznej Partii Robotniczej Polski do Centralnego Komitetu Wykonawczego Polskiej Partii Socjalistycznej”; no. 43, „1923 maj”, an appeal of the Central Committee of the KPRP announcing that PPS had rejected the proposal of a joint organisation of the workers’ holiday on 1 May 1923; no. 77, „1926 kwiecień”, an open letter of the Central Committee of the KPP „Do robotników PPS, do Komitetów Centralnych: Partii Niezależnych Socjalistów, Bundu, Poalej Syjon, Niemieckiej Socjal-Demokratycznej Partii Pracy, do Komisji Centralnej Związków Zawodowych”.
- **Historical fact (medium-high, titles in a scholarly edition):** in April 1923 the Central Committee of the communist party (then KPRP) sent the Central Executive Committee of PPS an open letter, and in May 1923 it announced that PPS had rejected a joint May Day of 1923; in April 1926 the Central Committee of the KPP, as no. 77 names it, wrote an open letter to the workers of PPS, to the central committees of four other workers’ parties and to the Central Commission of the Trade Unions.
- **Gameplay simplification (P):** the game calls the party „KPP” in both years; the card „List otwarty KPP” comes in chapter I only, in April 1923 and in April 1926, once each; the three answers (joint action, action without communist slogans, refusal), their effects on the relation with the KPP, the factions of PPS, radicalism, the mobilisation of the right and the acceptance of cooperation inside PPS are game values. The bots answer as PPS did in 1923, by refusing. In chapter II the existing event of May Day (PL-MAYDAY-1928) plays this role. The interface changes of 1.61 (longer names of the state of the country, „Groźba buntu prawicy” as a word for the existing mobilisation of the right, the relation with Piłsudski among the relations of the Party tab, the panels of the police, the goals and the party line removed, four kinds of party work, the cooperation with the communists on the card of talks with other parties) claim nothing historical.
- **Game use 1.75 (decision 3A of 10 December 2026, „raz na rozdział wystarczy”):** only the letter of April 1923 makes a card; the letter of April 1926 stays recorded here but no longer comes.
- **Alternate-history outcome:** PPS accepting a joint action with the communists in 1923 or 1926, in full or without communist slogans.
- **Unresolved:** the content of the letter of April 1926 — the game assumes that it called for joint workers’ action — and the exact wording of the letter of 1923 beyond the joint May Day named in no. 43 — TBD — historical research required; whether PPS answered the letter of 1926 at all — TBD — historical research required.

## PL-AUDIT-CHAPTER2-1.60 — the audit of chapter II: democracy on the path S, the trial of the coup and the good years of the budget

- **Authority:** the user’s decisions 1A, 2A, 3A, 4B and 5A and D1A–D5A of 5 December 2026 (the audit of chapter II on five routes; a ceiling of democracy in chapter II; the greyed options of the card „W obronie Republiki”; a new event of the path L, the trial of the coup; the good years of the budget until the end of 1929).
- **Sources (accessed 5 December 2026):** the Constitution of 17 III 1921, art. 47 (Dz.U. 1921 nr 44 poz. 267, [text](https://api.sejm.gov.pl/eli/acts/DU/1921/267/text.html), read in the text); M. Łapa, [„Polityka gospodarcza państwa polskiego w latach 1926–1929”](https://rcin.org.pl//Content/46790/PDF/WA303_63092_A507-DN-R-34-3_Lapa.pdf), *Dzieje Najnowsze* 34 (2002), no. 3, pp. 149–155 (read in full); the budget act of 25 III 1929 for 1 IV 1929 – 31 III 1930 (Dz.U. 1929, [text](https://api.sejm.gov.pl/eli/acts/DU/1929/183/text.html), art. 3, read in the text).
- **Historical fact (high, read in the text):** art. 47 gives the President the right to pardon and to soften a penalty and to remit the effects of a sentence in individual cases, but not for ministers sentenced after an indictment by the Sejm. The budget act of 1929/30 set the revenue above the expenditure, with a budget surplus of 167,179,683 zł (art. 3; the transcription prints the total revenue as 3.954… instead of 2.954… mld zł, which does not change the surplus).
- **Historical fact (medium-high, one scholarly article):** Łapa calls 1926–1929 the so-called period of good business conditions (p. 149); the plan of stabilisation and the foreign stabilisation loan came at the end of 1927 (pp. 152–153); the programme of modernisation grew on rising budget revenue (p. 153); in 1928–1929 the state built up budget reserves, close to 0.5 mld zł at the end of 1929 (p. 154), and the revenue fell sharply from 1929/30 (p. 153); the first signs of recession appeared at the turn of 1927 and 1928 (p. 154).
- **Gameplay simplification (P):** in chapter II the budget pool gains 1 at the settlements of I and VII 1927, 1928 and 1929, besides the recovery of VII 1926; the sizes and dates are game values, not the real surpluses. Democracy in chapter II grows only up to 55 on the path S and 75 on the paths L and C, and on the path S it erodes with the strength of the Sanacja; all values are game values. The trial of the officers of the coup before a court martial in about the middle of 1927, while Piłsudski is under house arrest, and the reactions to the three answers are game design.
- **Alternate-history outcome:** a government victory in the coup of May 1926, Piłsudski under house arrest in Sulejówek and a trial of the officers who led his units, with the President able to pardon them.
- **Unresolved:** what court would have tried the officers of the coup in this case, and under which provisions — TBD — historical research required; the real surpluses and deficits of 1926–1929 in the units of the game — TBD — historical research required.

## PL-PAIRS-1.59 — the pairs of the new poles of the scales, the second coup and the army oversight

- **Authority:** the user’s decisions 1A (the nine pairs of the new poles and three more: radicalism with nationalism, radicalism with multinationality, parliamentarism with the worker-peasant alliance), 2 (Piłsudski wins about three in five second coups), 3A and 4A of 4 December 2026.
- **Sources (accessed 4 December 2026, read through search summaries and the registers, not in full unless stated):** the act of 19 V 1920 on the compulsory sickness insurance (Dz.U. 1920 nr 44 poz. 272, https://eli.gov.pl/eli/DU/1920/272/ogl) and ZUS, „Tworzenie polskiego systemu ubezpieczeń społecznych” (https://www.zus.pl/o-zus/o-nas/historia-zus/tworzenie-polskiego-systemu-ubezpieczen-spolecznych); the act of 4 III 1920 on the registration and securing of German property (Dz.U. 1920 poz. 467, https://eli.gov.pl/eli/DU/1920/467/ogl/pol/pdf) and K. Kierski on the liquidation of German property (repository of the Adam Mickiewicz University, https://repozytorium.amu.edu.pl/bitstreams/835d6460-f756-49bb-bf7b-3d465b1dc550/download); the regulation of 20 VI 1925 with the statute of the Państwowy Bank Rolny (https://eli.gov.pl/eli/DU/1925/487/ogl/pol/pdf); the regulation of the Council of Ministers of 22 IV 1927 on the Państwowe Wytwórnie Uzbrojenia (Dz.U. 1927 poz. 382, https://eli.gov.pl/eli/DU/1927/382/ogl); the coal trunk line (https://en.wikipedia.org/wiki/Polish_Coal_Trunk-Line, https://dzieje.pl/node/117267); K. Sacewicz on the May Days of PPS and the communists (IPN, https://ipn.gov.pl/pl/aktualnosci/39881,Karol-Sacewicz-Od-walki-na-slowa-do-walk-ulicznych-Krwawe-obchody-czyli-jak-PPS-.pdf) and the Jewish Telegraphic Agency on the separate May Day marches (https://www.jta.org/archive/jewish-workers-in-poland-to-celebrate-separately-polish-socialists-rule). Already in the register: the act on the port of Gdynia of 23 IX 1922 (PL-GOV-CARDS-0.94), the Lanckorona pact and its „Polish majority” (PL-MINORITY-AUTONOMY-1922-1926), the Hromada (PL-HROMADA-1927), the Związek Strzelecki (PL-ZNR-1926), the ban of I 1924 on members of PPS in legionary organisations (PL-PPS-CURRENTS-1922-1926) and the consolidation of social insurance in 1933 and ZUS (PL-LEGISLATIVE-INITIATIVE-1922-1926).
- **Historical fact (medium-high):** the act of 1920 created a sick fund (kasa chorych) in every district, run by a broad self-government of the insured; the act of 1933 united the insurances and limited that self-government. The Treaty of Versailles (arts. 92 and 297) let Poland liquidate the property of German citizens; Poland did so by the acts of 1920, and the Vienna convention of 30 VIII 1924 freed much German land from liquidation. The statute of 1925 let the Państwowy Bank Rolny buy land for parcellation and settlement. The state arms factory in Warsaw worked from 1919, and in 1927 the military factories became the Państwowe Wytwórnie Uzbrojenia. The coal trunk line from Silesia to Gdynia was built in 1926–1933. The Central Executive Committee of PPS ruled out common marches with the communists, and the Bund usually marched on May Day apart from PPS.
- **Gameplay simplification (P):** which pair opens which option, the prices, the once-only limits and all effects: the port of Gdynia with the railway to the coast as one public work; one state institution of social insurance as the other form of the insurance of workers (the unions lose their say in the funds); a parcellation on the credit of the bank that costs the budget less; a parcellation that starts with the German estates, on the card of the ministry of agriculture when it is ours and otherwise as a third variant of the bill on land reform; state arms factories that bring the army a little closer to the legal authorities; a TUR course for the white-collar workers; the union men on the boards of the sick funds; the passive pairs „Polska większość” and „Ludowcy za ustawami” in the votes on our bills; in the coup in the Sejm of chapter II the workers of Warsaw beside the defenders of the Sejm (×1.3 for the government); the bill on the oversight of the army in chapter II on the paths L and C; the pacification also in the campaign of an early election.
- **Alternate-history outcome:** joint training of the Milicja of PPS with the Związek Strzelecki; joint meetings and May Day marches of PPS and the Bund; a joint front of PPS with the Hromada and the communists for the self-determination of nations; a land reform of PPS that starts with the German estates; one institution of social insurance before 1933.
- **Unresolved:** the part of PPS and the unions in the boards of the sick funds in 1920–1926; the area of German estates actually parcelled before 1926; the terms of the parcellation credit of the bank; joint actions of PPS and the Bund in 1922–1930 — TBD — historical research required.

## PL-CHAPTER2-TUNING-1.58 — the tuning of chapter II with the cards of chapter I

- **Authority:** the user’s decisions 1A, 2A, 3, 4A and 7 of 4 December 2026 (chapter II reuses the cards and the mechanics of chapter I; each bill once in a chapter; one or two new bills for the story; „Piłsudski premierem” as a card of the whole cabinet).
- **Sources (accessed 4 December 2026):** for the termination of pregnancy, the penal code of 11 VII 1932 (Dz.U. 1932 nr 60 poz. 571, already in PL-LEGISLATIVE-INITIATIVE-1922-1926); an article in *Czasopismo Prawno-Historyczne* (https://pressto.amu.edu.pl/index.php/cph/article/download/34684/30060/73740) and an article in *Studia Iuridica Toruniensia* (https://apcz.umk.pl/SIT/article/download/35760/30063) on the debate before the code, read through search summaries, not in full; for the competing offer, PL-STAGE8-NORMAL-SCENARIO-2026-10-04 (Chjeno-Piast of 1923).
- **Historical fact (medium, secondary):** Tadeusz Boy-Żeleński published his feuilletons against the punishment of the termination of pregnancy as the collection *Piekło kobiet* in 1930, before the penal code of 1932, and attacked the work of the Codification Commission on it; the code of 1932 allowed a termination by a doctor for the woman’s health or after a crime (art. 233). Piłsudski was prime minister only after the coup of May 1926 (X 1926–VI 1928 and VIII–XII 1930).
- **Gameplay simplification (P):** the card of the termination of pregnancy comes in a later chapter from January 1930 (the year of *Piekło kobiet*); the bills of a date come about every six months and the bills of the economy from 1929, the year of the crisis; on the path L after the election of 1928 Piast and the right may present the competing offer of 1923 again every six months with a chance of one in five, only against a cabinet without the ministers of PPS and Piast; PSL Piast and NPR give their second votes in the election of the President in 1929 to Daszyński only at relations of 70 with both; all are game values.
- **Alternate-history outcome:** a bill of PPS on the termination of pregnancy in the Sejm in 1930; a minority cabinet of Skrzyński after 1928 brought down by Piast and the right; a premiership of Piłsudski agreed with PPS before May 1926 or on the path C.
- **Unresolved:** whether the club of PPS moved a bill on the termination of pregnancy before 1932, and how its deputies voted on the work of the Codification Commission — TBD — historical research required.

## PL-PROFILES-SCALES-1.57 — the characteristics as five scales with two ends

- **Authority:** the user’s decisions 1A–8A of 4 December 2026, the user’s note that the party of the towns should draw the intelligentsia, and the name „Wielonarodowość” (technical reference 1.57, section 23.130).
- **Sources:** no new source; the poles name stances and methods already recorded in the game (the line on the Slavic minorities, the cooperation with the Bund, the character of the party, the ministry cards, the unions).
- **Historical fact:** nothing new is claimed; the game does not say that PPS as a whole held any pole at a given date.
- **Gameplay simplification (P):** the five scales, the names of the poles „Partia miast”, „Etatyzm” and „Wielonarodowość”, what builds each pole and what it gives (campaigns, the monthly drift of the intelligentsia, relations, the growth of the unions, the gain of the reforms), the threshold, the decay and the merge of strike action into unionism.
- **Unresolved:** how the currents of PPS divided on the national question and on reform through the state or through the unions in 1922–1930 — TBD — historical research required.

## PL-PROFILES-1.07 — the characteristics of the party and the congress of PPS

- **Authority:** the user’s decisions of 7–8 November 2026 (technical reference 1.07, sections 10.5 and 23.80).
- **Sources:** no new source; the eight profiles name currents and methods already recorded in the game (unions, strikes, the Milicja and AS, the alliance with the peasant movement, the minorities, the Sejm, reform, class politics).
- **Historical fact:** PPS had congresses as its highest body; nothing more is claimed.
- **Gameplay simplification (P):** the profiles, their seeds and effects, the congress as an urgent card at most once a year, two profiles in the first chapter.
- **Unresolved:** the dates, places and resolutions of the congresses of PPS 1922–1926 — TBD, historical research required.

## PL-EVENTS-1.05 — Piłsudski leaves (VII 1923) and the concordat (1925)

- **Authority:** the user’s decisions of 7 November 2026 after the audit of the event cards (technical reference 1.05, sections 10.7, 17.13 and 23.78).
- **Sources (accessed 7 November 2026):** the resignation of 2 VII 1923 as in PL-MILITARY-CASE-1923-1926; J. Piłsudski, “Przemówienie wygłoszone na bankiecie w Hotelu Bristol (3 lipca 1923 roku)” (CEEOL, https://ceeol.com/search/article-detail?id=706226; *Pisma zbiorowe*, vol. 6); Wikipedia en, “Sulejówek” (https://en.wikipedia.org/wiki/Sulej%C3%B3wek); Wikipedia en, “Concordat of 1925” (https://en.wikipedia.org/wiki/Concordat_of_1925); dzieje.pl, “Ratyfikacja konkordatu” (https://dzieje.pl/node/3016).
- **Historical fact:** Piłsudski resigned his last military function on 2 VII 1923, took his leave of politics at a banquet in the hotel Bristol on 3 VII 1923, attacking the right and its press, and lived in Sulejówek until 1926 (high for the dates; medium for the content of the speech, from secondary summaries). The concordat with the Holy See was signed on 10 II 1925 (Gasparri; Stanisław Grabski and Władysław Skrzyński) and ratified by the Sejm at the end of March 1925 (sources give 26 or 27 III; one gives 181 votes for and 110 against); Catholic instruction became compulsory in public schools and the clergy swore an oath of loyalty to the state; socialists, communists and deputies of the non-Catholic minorities criticised it (medium: encyclopaedic sources).
- **Gameplay simplification (P):** the two answers to the departure and their effects; the concordat as a stance in the Sejm or a decision of a cabinet with PPS, the Catholic partners (ZLN, PSChD, PSL „Piast”), the effects and the ratification without an answer.
- **Alternate-history outcome:** a cabinet with PPS may reject the concordat.
- **Gameplay simplification 1.64 (5 December 2026, the user's decision 4A):** the respectful farewell became a delegation of PPS to Sulejówek for 1 resource (the Piłsudczycy content, the Centre displeased, Piłsudski closer by 5). No such delegation of PPS is recorded in the sources above; it is a choice of the game, not a historical event.
- **Unresolved:** how PPS voted on the ratification in 1925 and its stance on the departure of Piłsudski — TBD, historical research required. Researched in the same audit but not used: the explosion in the Warsaw Citadel (13 X 1923), Kraków (6 XI 1923), the bomb in Lwów (5 IX 1924), Locarno (16 X 1925).

## PL-EVENTS-1.04 — the audit of the event cards

- **Authority:** the user’s decisions 2A–5A of 7 November 2026 after the audit of the event cards (technical reference 1.04, sections 17.5, 17.13 and 23.77).
- **Sources:** no new source; the texts of the events keep their recorded facts (Narutowicz, Niewiadomski, the congresses of ZLN and PSL „Piast” in 1924).
- **Historical fact:** none new.
- **Gameplay simplification (P):** the party answers to the crises (a campaign for 1 resource without the month’s action; the help of the unions for 1 resource and +5 trust), the credit crisis for every player, the reform chosen or postponed in the event.
- **Unresolved:** none new.

## PL-RIGHT-PROTESTS-1.13 — the resistance of the right to the reforms of PPS

- **Authority:** the user’s note of 8 November 2026 (reforms for the minorities that bring the right into the streets) and decisions 1A, 2B, 3A, 4A and 8A (technical reference 1.13, section 23.86).
- **Sources:** no new source.
- **Historical fact:** none new; the National Democrats’ opposition to minority rights and the Christian Democrats’ to secular reforms are the game’s existing club views (PL-LEGISLATIVE-INITIATIVE-1922-1926, the clubs’ views on the Church).
- **Gameplay simplification (P):** the mobilisation of the right (its values, the monthly fall of 5, the thresholds 25 and 50), the card “The Right on the Streets” and its texts (crowds in the great cities), the half-year pause after concessions, the fall of the cabinet after three months on the streets and all effects are game mechanics and narration, not documented episodes; the removal of the budget cost of the languages in the offices and of the self-government is a design decision of the user.
- **Unresolved:** the actual street protests of the right against minority or secular reforms in 1922–1926 and their effect on cabinets — TBD, historical research required.

## PL-ARMY-MOOD-1.10 — the mood of the army before a coup

- **Authority:** the user’s decision 4A of 8 November 2026 and the note that the army’s mood must be an event on the screen (technical reference 1.10, section 23.83).
- **Sources:** no new source.
- **Historical fact:** none new; the coup of May 1926 is recorded under PL-COUP-1.03 and the earlier coup entries.
- **Gameplay simplification (P):** the four words of the mood from the pressure towards a coup (25, 40, 55), the event of a rise and its texts (talk of a march on Warsaw in the officers’ messes, units practising their march, the causes of the last month) are narration of the game, not documented episodes; the opening sentence of the page after a coup (“units loyal to Piłsudski marched on Warsaw”) describes the game’s attempt in general words.
- **Unresolved:** the mood of the officer corps month by month in 1924–1926 and the press reports of coup preparations before May 1926 — TBD, historical research required.

## PL-COUP-1.03 — the coup in one comparison

- **Authority:** the user’s decisions of 7 November 2026 after the audit of the coup (technical reference 1.03, sections 16.1, 16.2, 16.6 and 23.76).
- **Sources:** no new source; the model follows the March on Berlin of the German original.
- **Historical fact:** none new; the pattern of May 1926 already recorded (the railway strike, the mediation of the Marshal of the Sejm) stays the frame of the scene.
- **Gameplay simplification (P):** the army as one body with its loyalties, the hidden turnout of 80–120%, the factors of the Milicja and of the strike, the threshold of 1.2, the democracy of 45 for a settlement, the military case of +1.7 a month.
- **Unresolved:** none new.

## PL-GOV-CARDS-1.02 — the cards of Military Affairs

- **Authority:** the user’s decisions of 7 November 2026 (technical reference 1.02, sections 16.7, 17.12.4 and 23.75).
- **Sources:** no new source; the card Military Affairs follows the Military Policy card of the German original.
- **Historical claim used:** the card names the anniversary of the march of the First Cadre Company of the Legions (Kadrówka, August 1914) as an occasion celebrated by the state; a citation is TBD — historical research required. The dispute over the supreme military authorities is already recorded (technical reference 16.7).
- **Gameplay simplification (P):** all options and numbers of the cards Military Affairs and Piłsudski and the Army; the independent inspectorate, the subordination and the promotions are game choices of an alternate history.
- **Unresolved:** the PPS position on the cult of the Legions and on the competences of the minister of military affairs in 1922–1926 — TBD, historical research required.

## PL-BUDGET-POOL-1.01 — the budget as one pool

- **Authority:** the user’s decisions 1A–5A of 7 November 2026 (technical reference 1.01, sections 11.2, 11.3, 12.4 and 23.74).
- **Sources:** no new source; the model follows the German original game (one budget number changed once by decisions and events).
- **Historical fact:** none new. The dated events follow the scenario pressures already recorded in the game (the marka inflation of 1923, the złoty, the credit crisis and the customs war of 1925, the recovery of 1926 — technical reference 17.16.2 and PL-GOV-CARDS-0.94).
- **Gameplay simplification (P):** the pool of 4 units, the prices 1/2/3 of the options, the values of taxes, loans, emission and cuts, the size of each dated event and the output thresholds; a unit of the pool is not an amount of złoty or marka.
- **Unresolved:** the real budget deficits of Poland in 1922–1926 in the units of the game — TBD, historical research required.

## PL-GOV-CARDS-1.00 — the cards of Justice

- **Authority:** the user’s decisions of 7 November 2026 (technical reference 1.00, sections 12.4 and 23.73).
- **Sources:** no new source; the options are game content of an alternate history.
- **Historical fact:** none new.
- **Gameplay simplification (P):** all options and numbers of the cards Courts and Prisoners and Law and the Family.
- **Unresolved:** the civil and family law of each former partition in 1922–1926, and the PPS programme on civil marriage — TBD, historical research required.

## PL-GOV-CARDS-0.99 — the cards of the Interior

- **Authority:** the user’s decisions of 7 November 2026 (technical reference 0.99, sections 12.4 and 23.72).
- **Sources (accessed 7 November 2026):** the act of 31 July 1924 on the state language and the language of administration (https://eli.gov.pl/eli/DU/1924/724/ogl); the act of 31 July 1924 on the language of the courts (https://eli.gov.pl/api/acts/DU/1924/757/text.html); the school act of 31 July 1924 (https://api.sejm.gov.pl/eli/acts/DU/1924/766/text.html); the press decree of 7 February 1919 (https://eli.gov.pl/eli/DU/1919/186/ogl) and confiscation documents of 1927 (https://jbc.bj.uj.edu.pl/Content/381689); Wikipedia, "Border Protection Corps" (https://en.wikipedia.org/wiki/Border_Protection_Corps) and "Soviet raid on Stołpce"; Straż Graniczna, "Tak narodził się Korpus Ochrony Pogranicza".
- **Historical fact:** the language acts of 31 July 1924 made Polish the only official language and admitted Ruthenian, Belarusian and Lithuanian in the eastern voivodeships only as auxiliary languages; the press decree of 7 February 1919, prepared under Thugutt as minister of the interior, declared the press free, while confiscations under its art. 27 continued through the 1920s; after the raid on Stołpce (3/4 August 1924) the Border Protection Corps was formed in September 1924 under the Minister of Military Affairs.
- **Gameplay simplification (P):** all options and numbers of the three cards are game content of an alternate history; the protection of the eastern border is placed with the Interior although the historical corps answered to Military Affairs.
- **Unresolved:** the legal basis of assemblies and associations in each former partition in 1922–1926 — TBD, historical research required.

## PL-COALITION-0.98 — the coalition crisis

- **Authority:** the user’s decisions of 7 November 2026 (technical reference 0.98, chapter 9 and 23.71).
- **Sources:** game design modelled on the German original of this repository (`source/scenes/government_affairs/coalition_affairs.scene.dry`, `source/scenes/events/vote_of_no_confidence.scene.dry`); no new historical source.
- **Historical fact:** none new. The existing rule stays that the fall of a cabinet leads to a new cabinet appointed by the head of state, not to an election.
- **Gameplay simplification (P):** the plan of the cabinet instead of promises, the stances of the 18 options, +20 and +40 tension, the crisis at 60 and its options, the talks and the factions’ reactions.
- **Unresolved:** the coalition crises of 1922–1926 (e.g. the departures of partners from cabinets) as event cards — TBD, historical research required.

## PL-GOV-CARDS-0.97 — the cards of Agriculture and Education

- **Authority:** the user’s decisions of 7 November 2026 (technical reference 0.97, sections 12.4 and 23.70).
- **Sources (accessed 24 October and 7 November 2026):** the act of 28 December 1925 on the execution of the land reform (https://eli.gov.pl/api/acts/DU/1926/1/text.html); Agro ICM on the land reform acts of 1920 and 1925 (https://agro.icm.edu.pl/agro/element/bwmeta1.element.dl-catalog-031297c3-ee29-42e6-8797-5f975ef645bb/c/8_4_2009_pl.pdf); Wikipedia, "Polskie Radio" (https://en.wikipedia.org/wiki/Polskie_Radio); dzieje.pl on Polskie Radio (https://dzieje.pl/node/112888); Wikipedia, "March Constitution (Poland)" (https://en.wikipedia.org/wiki/March_Constitution_(Poland)); P. Brzuszczak on free education in the March Constitution (https://repozytorium.uwb.edu.pl/jspui/bitstream/11320/17863/1/MHI_23_1_P_Brzuszczak_Zasada_bezplatnej_nauki_w_publicznych_szkolach_wyzszych_w_konstytucji_marcowej.pdf).
- **Historical fact:** the land reform act of 1920 provided for compulsory parcellation at half price, which the constitutional protection of property later blocked; the act of 28 December 1925 introduced parcellation at market price and a yearly quota of 200,000 ha. Article 118 of the March Constitution of 1921 made primary (powszechna) schooling compulsory. Polskie Radio received its concession on 18 August 1925 and broadcast a regular programme from 18 April 1926.
- **Gameplay simplification (P):** the options and numbers of the cards; the priority for Polish settlers, the national democrats’ reactions to the language rule and the public radio strengthening democracy as game content of an alternate history.
- **Unresolved:** the reach of rural schooling and adult illiteracy by region in 1922–1926 — TBD, historical research required.

## PL-GOV-CARDS-0.94 — the cards of Labour and of Industry and Trade

- **Authority:** the user's decisions of 24 October 2026 (technical reference 0.94, sections 11.9, 12.4 and 23.67).
- **Sources (accessed 24 October 2026):** dzieje.pl, "Wojna celna" (https://dzieje.pl/aktualnosci/wojna-celna); the act of 23 September 1922 on the building of the port in Gdynia (Dz.U. 1922 poz. 824, https://eli.gov.pl/eli/DU/1922/824/ogl); Zintegrowana Platforma Edukacyjna, "Budowa Gdyni i inne osiągnięcia gospodarcze II RP" (https://zpe.gov.pl/a/budowa-gdyni-i-inne-osiagniecia-gospodarcze-ii-rp/D1Be8hWi4); Biuletyn Instytutu Zachodniego on the German works councils of 1920 (https://ksiegaria.iz.poznan.pl/plik,pobierz,3741,0151a7301f6142b0cd13c1d6c83771df/431.pdf); Ł. Baszak on the act of 18 December 1919 on working time (cited in the search of 24 October 2026).
- **Historical fact:** the duty-free German quota for Upper Silesian coal under the Geneva convention of 15 May 1922 ended in June 1925; Germany closed its market to Polish coal and Poland answered with bans on imports; the customs war sped up the building of the port of Gdynia and the search for markets such as Scandinavia; it formally ended in 1930 and in practice in 1934. The Sejm passed the act on the port of Gdynia on 23 September 1922 (the Minister of Industry and Trade responsible). Germany gave its workers works councils in 1920.
- **Gameplay simplification (P):** the three answers to the customs war and their numbers; the costs of the Labour options; the easing of the pressure of business by 1 a month down to 10; the works councils law, the state credit for the cooperatives and the socialisation of coal mining as proposals in debate.
- **Unresolved:** a Polish law on works councils in 1919–1926 (none found); the PPS programme on the socialisation of mining — TBD, historical research required. The Gdynia port is kept for a later chapter.

## PL-GOV-CARDS-0.93 — government cards: the budget and one-step reforms

- **Authority:** the user's decisions of 24 October 2026 (technical reference 0.93, sections 11.2, 11.9, 12.2 and 23.66).
- **Sources:** none used for the rules of this version. Research for the new ministry cards of the next versions (language acts of 31 July 1924, the Border Protection Corps of 1924, the press decree of 7 February 1919, the act of 5 August 1922 on pre-election assemblies, Article 83 of the March Constitution, the Codification Commission of 1919, the electoral decree of 28 November 1918, the amnesties of the Second Republic) will be recorded with those cards.
- **Gameplay simplification (P):** one monthly cost per programme, the launch of a reform in one decision, one Treasury card with five instruments, no Foreign Affairs for PPS.
- **Game scope (Z):** the game is alternate history and will later run to 1939; ministry cards may draw on the whole Second Republic, on proposals and on ideas that were only debated.

## PL-COOP-0.92 — the workers' consumer cooperative

- **Authority:** the user's decisions of 24 October 2026 (technical reference 0.92, sections 13.2 and 23.65).
- **Sources:** none consulted for this change.
- **Gameplay simplification (P):** one workers' consumer cooperative of PPS that sells to strikers on credit and so pays half of the strike pay; its cost (1 resource); the cooperative variants of the government cards using the existing cooperative movement.
- **Unresolved:** the ties of PPS with the workers' and consumer cooperative movement in 1922–1926 and whether cooperatives supported strikers — TBD, historical research required.

## PL-TUR-0.91 — TUR

- **Authority:** the user's decisions of 24 October 2026 (technical reference 0.91, sections 13.2 and 23.64).
- **Sources:** no new source; the card's sentence about reading rooms, libraries and courses rests on TUR's own *Cele, zadania i rozwój 1923–1929* (https://dlibra.umcs.lublin.pl/Content/43094/B89816.pdf), already recorded under PL-CONTENT-1922-1926-2026-09.
- **Historical fact:** TUR was founded in January 1923 and ran reading rooms, libraries, self-education and specialist courses (the source above).
- **Gameplay simplification (P):** +5% to the organisers per level of TUR, the trust in PPS +4 up to 70 from a civic course, the groups each course reaches, the course for trade unionists (+3 trust, −4 dissent), the cost and the rhythm of the courses.
- **Unresolved:** how widely TUR reached workers, peasants and the intelligentsia in 1923–1926 and how far its courses trained trade unionists — TBD, historical research required.

## PL-PRESS-0.90 — the party press

- **Authority:** the user's decisions of 24 October 2026 (technical reference 0.90, sections 13.2 and 23.63).
- **Sources:** none consulted for this change.
- **Gameplay simplification (P):** the reach ceilings 60 and 100, the sales of the popular paper (0.1 R from reach 50), the press support of the campaigns (25% × reach × credibility), the confiscation chance one in four under a government of the right and its two months, the moves of the credibility.
- **Unresolved:** the confiscations of the PPS press in 1922–1926 (by which authorities, how often, under which cabinets) and the circulation and sales of its papers — TBD, historical research required.

## PL-MILITIA-0.89 — the simplified Milicja PPS

- **Authority:** the user's decisions of 24 October 2026 (technical reference 0.89, sections 13.3 and 23.62); the user decided that no further historical research is needed for the Milicja.
- **Sources:** none consulted for this change; the historical basis of Milicja PPS and AS stays as recorded in `PPS-MILITIA-DESIGN-TBD`.
- **Gameplay simplification (P):** the five training levels, the force formula, the AS factor 1.2, the fixed discipline 0.80 / 0.95, the recruitment of 150 members up to 800, the costs and waits, the AS conditions (500 members, level 3).

## PL-1923-1926-CABINET-PPS — the non-party candidate of the left, the period of Skrzyński and the minority concessions

- **Authority:** the user's decisions of 24 October 2026 (technical reference 0.88, sections 8.3, 8.7, 8.8 and 23.61).
- **Sources (accessed 24 October 2026):** Wikipedia (pl), "Artur Śliwiński" (https://pl.wikipedia.org/wiki/Artur_Śliwiński); Wikipedia (pl), "Kazimierz Bartel" (https://pl.wikipedia.org/wiki/Kazimierz_Bartel); Wikipedia (en), "Aleksander Skrzyński" (https://en.wikipedia.org/wiki/Aleksander_Skrzyński); Wikipedia (pl), "Drugi rząd Władysława Grabskiego" (https://pl.wikipedia.org/wiki/Drugi_rząd_Władysława_Grabskiego); Jewish Virtual Library / Encyclopaedia Judaica, "Ugoda" (https://www.jewishvirtuallibrary.org/ugoda); *Naprzód*, XI 1925 (https://jbc.bj.uj.edu.pl/Content/814047); and the sources of `PL-1922-1926-PM-CANDIDATES` (Faryś on the vote of 7 July 1922).
- **Historical fact:** Artur Śliwiński joined PPS in 1902, was one of Piłsudski's close collaborators and was prime minister from 28 June to 7 July 1922; the left and the centre-left voted for his cabinet, which the right brought down; in 1923–1926 he held no office of state (from 1925 he directed the municipal theatres of Warsaw). Kazimierz Bartel was minister of railways from 1919, sat in the Sejm from 1922 on the list of PSL "Wyzwolenie", left it in 1925 over its radicalisation, co-founded the Klub Pracy in April 1925 and became prime minister after the May coup. Aleksander Skrzyński was foreign minister 16 December 1922 – 26 May 1923 and 27 July 1924 – 5 May 1926 and prime minister 20 November 1925 – 5 May 1926. Thugutt was deputy prime minister in Grabski's cabinet from 17 November 1924 to May 1925. In July 1925 Grabski's government and the Jewish parliamentary club concluded the "ugoda": concessions on the communities, languages and schools for the club's loyalty; the nationalist right criticised it.
- **Gameplay simplification (P):** Śliwiński as the non-party candidate of the left in I 1923 – V 1926, also after the fall of his cabinet (the user preferred him to Bartel, whom the sources describe as a centrist of the Piłsudski camp); the rule that a non-party prime minister leads a party cabinet only with the backing of all its parties; the candidates' function labels; the two second portfolios (NPR — Industry and Trade, PSL Wyzwolenie — Education); the first-budget test; the concessions of the minority clubs, their order, their prices (−2/−2/−2, −4/−3/−4, −8/−5/−10) and the six-month promises.
- **Gameplay simplification (1.46, the user's decisions R1A, R2 and R3A of 28 November 2026):** in chapter I PPS enters a cabinet only in the broad cabinet of Skrzyński (historically PM from 20 XI 1925 to 5 V 1926; PPS in it until 20 IV 1926) or, as an alternate-history outcome, in a centre-left cabinet with PSL "Wyzwolenie", PSL "Piast" and NPR in a crisis of 1923–1925 when the relations with all three are friendly; the threshold, the years and the rule are game values. The card of the cuts of spring 1926 frames the end of the PPS participation as a dispute over cuts of the budget; the reason PPS left the cabinet on 20 IV 1926 is not taken from a source read here — TBD, historical research required; the answers (staying, fighting for 2 resources with the card back in a quarter, leaving) and their effects are game values.
- **Unresolved:** a search summary claimed that in December 1923 President Wojciechowski first entrusted Thugutt with the mission to form a cabinet; it was not found in a source and is not used; whether Śliwiński was ever proposed as prime minister after 1922; the role of Sikorski in Skrzyński's first failed mission of November 1925 — TBD, historical research required.

## PL-STRIKE-GOALS-0.87 — the goals of a strike on the card of a dispute

- **Authority:** the user's decisions of 24 October 2026 (technical reference 0.87, sections 14.3 and 23.60); the user noted that this card need not rely closely on historical sources.
- **Sources:** none consulted for this change.
- **Gameplay simplification (P):** the three goals of a strike (wages and working conditions; wages, working conditions and works councils; the resignation of the cabinet), their thresholds 40, 60 and 80, the effects of works councils (grievance −8, trust +10, business pressure +3), the threat of a strike as one round of talks at half pressure, the trust cost −3 of not fighting and the support +1 of a won strike.
- **Unresolved:** the legal and practical status of works councils (rady zakładowe) in Poland in 1922–1926 and whether PPS unions demanded them in strikes; the use of the threat of a general strike by PPS in 1922–1926 — TBD, historical research required.

## PL-UNIONS-FARM-LABOUR-1918-1922 — the agricultural labourers' union and the harvest strike

- **Authority:** the user's decisions of 24 October 2026 (technical reference 0.86, sections 14.1 and 23.59).
- **Sources (accessed 24 October 2026):** H. Malinowski, *Przegląd Historyczny* 1962, t. 53, nr 3, pp. 474–501 (https://bazhum.muzhp.pl/media/texts/przeglad-historyczny/1962-tom-53-numer-3/przeglad_historyczny-r1962-t53-n3-s474-501.pdf); *Nowy Świat* 1953, nr 34 (https://www.wbc.poznan.pl//Content/490674/Nowy_%C5%9Awiat_1953_0034.pdf), a recollection in the press of 1953.
- **Historical fact (medium, one scholarly article read through a search summary):** PPS initiated the Związek Zawodowy Robotników Rolnych, which competed for influence among the agricultural labourers with PPS, PSL "Wyzwolenie" and the communists; at the end of 1918 and in the spring of 1919 agricultural strikes covered more than forty counties of the former Kingdom, for collective agreements, higher wages and payments in kind (Malinowski).
- **Low confidence:** a strike on the estates of Wielkopolska at the end of July 1922, at the harvest, demanding a pay rise of 100% (one recollection of 1953).
- **Game use:** the agricultural branch of the unions with its own role (votes in the countryside, the harvest strike in July and August from reach 40, weight 70).
- **Gameplay simplification (P):** the starting reach 10 of the agricultural branch against 20 in the towns (the user's note that PPS was strongest in the towns); the weight 30% of the union in the rural reach; the harvest months, the threshold 40 and the weight 70; the strike pay of 0.5 R a month from the party; the union collection bonus of 1% a point.
- **Unresolved:** the PPS unions of 1922–1926 by branch (industry, railways, agricultural labour) and their strength; the harvest strikes of 1922–1926; the leaders of the agricultural union — TBD, historical research required.

## PL-CONSTITUTION-DEBATE-1924-1926 — the motions of the constitutional debate

- **Authority:** the user's decisions of 21 October 2026 (technical reference 0.82, sections 7.1, 7.6 and 23.55).
- **Sources (accessed 21 October 2026):** the Constitution of 17 III 1921, art. 125 (https://biblioteka.sejm.gov.pl/tek01/txt/kpol/1921a-r6.html); A. Czubiński, "Problemy ustrojowe po przewrocie majowym" (1999), pp. 168–173 (https://wbc.poznan.pl//Content/158973/PDF/10.%20Problemy%20ustrojowe%20po%20przewrocie%20majowym.pdf); W. Suleja, "Spór o kształt ustrojowy II RP", Przystanek Historia (IPN), 17 II 2021 (https://przystanekhistoria.pl/pa2/tematy/niepodleglosc/78808,Spor-o-ksztalt-ustrojowy-II-RP.html); M. Łysko, "Przepisy wyznaniowe w Konstytucji marcowej" (https://repozytorium.uwb.edu.pl/jspui/bitstream/11320/14094/1/M_Lysko_Przepisy_wyznaniowe_w_Konstytucji_marcowej.pdf), citing K. Krasowski, *Związki wyznaniowe*; the August Novelization, Dz.U. 1926 nr 78 poz. 442.
- **Historical fact (high confidence, read in the texts):** art. 125 — a motion signed by at least a quarter of the statutory number of deputies, announced at least 15 days before, adopted in each chamber in the presence of at least half of its members by a majority of 2/3 of the votes; the text does not name the denominator. In 1919–1921 the left (PPS and PSL "Wyzwolenie") failed to obtain one chamber; PPS accepted a second chamber only as a Chamber of Labour (Izba Pracy) representing the workers (Suleja). The PPS draft constitution of May 1919 by M. Niedziałkowski stood on the separation of the religious bodies from the state, and a motion of the socialist deputies on the separation did not obtain a majority in the Legislative Sejm (Łysko, after Krasowski). In the 1920s the legal left demanded a popular referendum in certain matters and an "apolitical" Chamber of Labour or a Supreme Economic Chamber, and PPS demanded the President's right to dissolve the chambers before the end of their term (Czubiński, p. 169). The joint motion of ChD, ZLN, PSL "Piast" and NPR of 26 IV 1926 gave the President the right to dissolve the chambers; PPS and NPR also voted for the change of art. 26 in 1926; the August Novelization of 2 VIII 1926 brought the dissolution on the government's motion, decrees with the force of law, the vote of no confidence only at the next sitting, sanctions under art. 22 and budget deadlines (Czubiński, pp. 170–173).
- **Game use:** the seven motions of the event (the ZLN resolution of 1924 stays in its text, see `PL-CONSTITUTION-DEBATE-1924`); the separation, the referendum, the Chamber of Labour and one chamber as motions PPS can support in 1924–1926; the clubs that made the Senate in 1920 (ZLN, the Christian Democrats, PSL "Piast") vote against its end.
- **Gameplay simplification (P):** the omitted 111 signatures and 15 days; two thirds of the votes for and against (the denominator); both chambers on the same day; the monthly chances of the Constitutional Committee; the programme values of the motions and all effects; the constructive vote of no confidence and the presidential arbitration are alternative reforms of the game, not motions of the debate.
- **Gameplay simplification (1.44, the user's decisions D1A, D2A of 28 November 2026 and N1B, N2A, N3B of the sketch):** the page of the debate comes in June 1925 (its text keeps the ZLN congress of 26 X 1924 and the PSL "Piast" congress of XII 1924) and PPS announces its postulates there without an order; no motion is voted on its own. In June 1926 the government prepares an amendment of the constitution and decides on each postulate by the views of the parties of the cabinet (the programme values and red lines of the game) and by their relations with PPS; the amendment passes without a vote. Historically the joint motion of 26 IV 1926 and the August Novelization of 2 VIII 1926, the latter after the coup, are documented above; a pre-coup amendment of June 1926 with the postulates of PPS is an alternate-history device of the game. If the coup comes first, the postulates wait for chapter II.
- **Unresolved:** whether PPS tabled its own constitutional motions in 1924–1925; whether in 1924–1926 the Chamber of Labour was to replace the Senate or sit beside it; the exact date of the PPS demand for the President's dissolution right and of the referendum demand; the clubs' votes on each motion — TBD, historical research required.

## PL-LEGISLATIVE-INITIATIVE-1922-1926 — the laws of the card Legislative Initiative

- **Authority:** the user's decisions of 20 October 2026 (technical reference 0.81, sections 17.15 and 23.54); the research was asked for two laws "spoza gry".
- **Sources (accessed 20 October 2026):** the act of 26 IX 1922 on the voivodeship self-government (Dz.U. 1922 nr 90 poz. 829, https://api.sejm.gov.pl/eli/acts/DU/1922/829/text.html); the act of 11 IV 1924 on the protection of tenants (Dz.U. 1924 nr 39 poz. 406, https://api.sejm.gov.pl/eli/acts/DU/1924/406/text.html); the act of 27 III 1926 amending it (Dz.U. 1926 poz. 185, https://api.sejm.gov.pl/eli/acts/DU/1926/185/text.html); the penal code of 11 VII 1932 (a decree of the President, Dz.U. 1932 nr 60 poz. 571, https://api.sejm.gov.pl/eli/acts/DU/1932/571/text.pdf); *Naprzód*, organ of PPS, Kraków, 9 X 1925, nr 232, "W obronie lokatorów" (https://jbc.bj.uj.edu.pl/Content/814011); *Gazeta Tarnowska*, "pismo socjalistyczne", 2 V 1924, nr 8, the May Day resolution (https://jbc.bj.uj.edu.pl/Content/835440); a study of the consolidation act of 1933 (https://jbc.bj.uj.edu.pl/Content/926837) and ZUS, "Tworzenie polskiego systemu ubezpieczeń społecznych" (https://www.zus.pl/o-zus/o-nas/historia-zus/tworzenie-polskiego-systemu-ubezpieczen-spolecznych); the recommendations of the Polish Society of Gynaecologists and Obstetricians on the law before and after 1932.
- **Historical fact (high confidence, read in the texts):** the act of 1922 gives the voivodeships of Lwów, Stanisławów and Tarnopol diets with a Polish and a Ruthenian chamber (art. 10, 12), competences in religious matters, schools without universities, charity, health, roads and agriculture (art. 9), schools in the language of the chamber (art. 23), a Ruthenian university (art. 24) and a start within two years (art. 26); the act of 1924 raises the rents by 4% a quarter in 1924 and 6% in 1925 up to the full rent of June 1914 (art. 6 ust. 3); the motion of the PPS deputies Pużak, Marek, Lieberman and others (ZPPS), printed in *Naprzód* on 9 X 1925, asks to stop the further rises and to change the rules on eviction, above all of those without means of living and work (art. 23 ust. 1, 3); the act of 27 III 1926 suspends the rises from 1 IV to 31 XII 1926, lets a court postpone an eviction by up to six months and spread the arrears of low-income working tenants; the May Day resolution of 1924, adopted "by order of the CKW of PPS", demands insurance against accidents, for old age, of widows and orphans and the protection of the unemployed, and protests against the tenant law; art. 231–234 of the penal code of 1932: the woman up to three years of arrest, a helper with consent up to five years, no crime when a doctor acted for the woman's health or after a crime (art. 233).
- **Historical fact (medium-high, secondary):** the old-age insurance of workers came only with the act of 28 III 1933; the central and eastern voivodeships had none before, part of Upper Silesia kept the German law; before 1932 a termination of pregnancy was punishable without exceptions under the codes of the partitions.
- **Game use:** the twelve laws of `PolishProjects` (the full tenant law = the PPS motion of 1925, its limited variant = the act of 1926; the limited termination = the code of 1932; the autonomy variants = the PPS bills of 1921/1925 and the act of 1922, see `PL-MINORITY-AUTONOMY-1922-1926`; the land variants, see PPS-CAMPAIGN-MATTERS); an old-age insurance and a termination law passed in 1922–1926 are alternate-history outcomes.
- **Gameplay simplification (P):** all numbers of the effects, the votes of the clubs, the clubs' views on the Church, the friends of Piłsudski voting against full civilian oversight, the Lanckorona rule for the autonomy, the half of the other minorities against a law on the Church, the chance of a vote (5–95%) and the nine months before a law comes back; since 1.09 (decision 6c of 8 November 2026) the parties of a cabinet without PPS voting against a bill of PPS in opposition unless it is very close to their programme, and PSL Piast voting against a land reform of PPS until both sit in one cabinet — rules of the user's design, not recorded votes.
- **Gameplay simplification (1.45, the user's decisions U1A, U2A, U3B and U4 of 28 November 2026):** each bill has its own card that comes at a moment and lies three months, once a chapter. Moments with a source: the protection of the unemployed and the old-age insurance after the May Day resolution of PPS of 1924 (the insurance in May 1924; for the unemployed the game adds a threshold of unemployment above 5%); the tenants after the motion printed in *Naprzód* on 9 X 1925 (October 1925); the autonomy after the two-year term of art. 26 of the act of 26 IX 1922 (September 1924); the secular school after the ratification of the concordat in March 1925 (`PL-EVENTS-1.05`); the land reform while the Sejm worked on the act of 28 XII 1925 (October 1925; `PL-GOV-CARDS-0.97`). The moments of the progressive tax (a crisis of the currency or the budget), labour inspection (displeased industrialists), public works (unemployment of 8%), workers' housing (October 1925) and the oversight of the army (an open dispute about the army) are choices of the game. The termination of pregnancy does not come in chapter I. A bill proposed by PPS to its partners in a cabinet and filed by the cabinet, with a partner refusing on a red line or a view below 60, is a rule of the game, not a recorded procedure.
- **Unresolved:** the position of PPS on the termination of pregnancy in 1922–1926; a bill of PPS on old-age insurance in 1922–1926; the role of PPS in the act of 2 VII 1924 on the work of young people and women (not used); how the clubs of a cabinet actually voted on the bills of PPS in opposition in 1923–1926; the clubs' views on the Church — TBD, historical research required.

## PPS-CAMPAIGN-MATTERS-1922-1926 — the five matters of the Campaign card

- **Authority:** on 8 October 2026 the user approved a Campaign card with five campaigns on a matter (technical reference 0.77, sections 5.3 and 23.50). The matters, the groups each one reaches, their weights, multipliers and thresholds are a **gameplay simplification (P)**, not a historical measurement.
- **Eight-hour day — historical fact (high confidence, accessed 8 October 2026):** the decree of the Naczelnik Państwa of 23 November 1918 on the eight-hour working day (Dziennik Praw Państwa Polskiego 1918 nr 17 poz. 42; https://eli.gov.pl/eli/DU/1918/42/ogl) and the statute of 18 December 1919 on working time in industry and commerce (Dz.U. 1920 nr 2 poz. 7, in force 6 February 1920; https://eli.gov.pl/eli/DU/1920/7/ogl). The decree came from the government of Jędrzej Moraczewski with PPS ministers (Wikipedia pl, "Polska Partia Socjalistyczna" and "Rząd Jędrzeja Moraczewskiego"). **Unresolved:** a separate eight-hour decree dated 17 November 1918 (the Lublin government) and organised attempts of employers or cabinets to lengthen hours in 1924–1926 (1924 regulations allowing extra hours were seen only in search results) — TBD, historical research required.
- **High prices — historical fact (high confidence):** the hyperinflation of the Polish mark in 1923 and the currency reform of Władysław Grabski (Wikipedia en, "Polish marka"; Wikipedia pl, "Reforma walutowa Władysława Grabskiego"); the general strike proclaimed by PPS and the Central Commission of Trade Unions on 5 November 1923 and the clashes in Kraków on 6 November 1923 (Wikipedia en, "1923 Kraków riot"; Wikipedia pl, "Strajki w II Rzeczypospolitej"). **Unresolved:** the campaign's slogan that wages must keep up with prices (wage indexation as a demand of 1923) is not confirmed by the sources read — TBD, historical research required.
- **Land — historical fact (high confidence):** the statutes of 15 July 1920 on the execution of the land reform (Dz.U. 1920 nr 70 poz. 462) and of 28 December 1925 on the execution of the land reform (Dz.U. 1926 nr 1 poz. 1; https://eli.gov.pl/eli/DU/1926/1/ogl); the programme of the Moraczewski government of November 1918 announced the expropriation of large estates (Wikipedia pl, "Reformy rolne w Polsce", "Rząd Jędrzeja Moraczewskiego"). **Unresolved:** the position of PPS on parcellation and compensation in 1919–1925 and whether PPS campaigned on land in the countryside — TBD, historical research required.
- **The Republic — historical fact (high confidence):** the assassination of President Gabriel Narutowicz on 16 December 1922 (Encyklopedia PWN, "Narutowicz Gabriel"; Wikipedia pl, "Zabójstwo Gabriela Narutowicza"); during the presidential crisis PPS called for the defence of the president and the constitution (Wikipedia pl, "Polska Partia Socjalistyczna").
- **The unemployed — historical fact (high confidence):** the statute of 18 July 1924 on provision in case of unemployment (Dz.U. 1924 nr 67 poz. 650, in force 31 August 1924; https://eli.gov.pl/eli/DU/1924/650/ogl); unemployment rose in 1925 (Wikipedia pl, "Przewrót majowy"); in the cabinet of Aleksander Skrzyński (XI 1925 – V 1926) PPS held Labour and Public Works and demanded money to employ the unemployed (Wikipedia pl, "Rząd Aleksandra Skrzyńskiego"). **Unresolved:** the role of PPS in passing the statute of 1924 — TBD, historical research required.
- **Confidence:** high for the dates and statutes (official registers); medium for PPS involvement, which rests on encyclopaedic secondary pages; leads for further research: J. Buszko (ed.), *Rok 1923 w Krakowie* (1978); the stenographic records of the Sejm of 1919–1920 and July 1925; W. H. Landau, *Ośmiogodzinny dzień pracy* (1927).
- **Game use:** `PolishParty.ISSUES` (`source/rules/polish_party.js`), the scene `source/scenes/party_affairs/polish_party_campaign.scene.dry`.

## PRESIDENT-1922-ROUNDS — the rounds of the presidential election of 9 December 1922

- **Authority:** on 8 October 2026 the user noted that Narutowicz never became president in the game; decision 7A (technical reference 0.76, sections 7.3 and 23.49).
- **Source (accessed 8 October 2026):** Wikipedia (en), "1922 Polish presidential elections" (https://en.wikipedia.org/wiki/1922_Polish_presidential_elections): round 1 — Zamoyski 222, Wojciechowski 105, Baudouin de Courtenay 103, Narutowicz 62, Daszyński 49; round 2 — Zamoyski 228, Wojciechowski 153, Narutowicz 151, Baudouin de Courtenay 10, Daszyński 1; round 3 — Zamoyski 228, Narutowicz 158, Wojciechowski 150, Baudouin de Courtenay 5; round 4 — Zamoyski 224, Narutowicz 171, Wojciechowski 145 (Wojciechowski eliminated); round 5 — Narutowicz 289, Zamoyski 227.
- **Historical fact:** the minority deputies left Baudouin de Courtenay after the first round, and Narutowicz won the fifth round with the left, PSL Piast and the minorities.
- **Gameplay simplification (P):** Baudouin de Courtenay withdraws as a symbolic candidate after the first round instead of the weakest candidate, and his voters move to their next preference; the game counts fewer rounds than the National Assembly did.
- **Confidence:** medium — one secondary source for the counts; the order of eliminations after rounds 1–3 is read from the table, not stated in it. **Unresolved:** the official record of the National Assembly — TBD, historical research required.
- **Game use:** `PolishInstitutions` (`rawOfficeProfile` `president_first`, field `symbolic`; the elimination loop).

## PL-PPS-CKW-BIOS-2026-10-08 — short biographies of the eleven Committee candidates

- **Authority:** on 8 October 2026 the user asked that each candidate on the page "Nowy skład CKW" show a photo, a short description of who the person is and what they enable in the game, with the faction in bold; the user chose "facts with sources" (one or two sentences, uncertain points left out) (technical reference 0.75, sections 10.4 and 23.48; chapter 44 of the implementation plan).
- **Scope:** each bio says who the person was by January 1922, the start of the game; no later events. The faction label (Centrum, Lewica, Piłsudczycy) is the game's assignment of 10.4.3, a gameplay simplification, not a claim about the person.
- **Sources (accessed 8 October 2026):**
  - Biblioteka Sejmowa, database "Parlamentarzyści" (ARS10): Arciszewski (https://bs.sejm.gov.pl/F?func=find-b&local_base=ARS10&find_code=SYS&request=000000021), Czapiński (request=000000242), Jaworowski (request=000002116), Zaremba (request=000001934); search entries for Moraczewski, Ziemięcki and Malinowski (https://bs.sejm.gov.pl/F/?func=find-b&local_base=ARS10&find_code=WRD&request=<surname>).
  - J. Cisek, E. Kozłowska, Ł. Wieczorek, *Słownik Legionistów Polskich 1914–1918*, on the portal of the Józef Piłsudski Museum in Sulejówek: Arciszewski (https://zolnierze-niepodleglosci.pl/%C5%BCo%C5%82nierz/181356/), Jaworowski (https://zolnierze-niepodleglosci.pl/%C5%BCo%C5%82nierz/195667/).
  - IPN: M. Żuczkowski, "Kazimierz Pużak" (https://ipn.gov.pl/pl/historia-z-ipn/96546,Maciej-Zuczkowski-Kazimierz-Puzak.html); I. Siwińska, "Kazimierz Pużak" (https://ipn.gov.pl/pl/historia-z-ipn/216887,Irena-Siwinska-Kazimierz-Puzak.html); T. Panfil, "Lubelski premier", Przystanek Historia (https://przystanekhistoria.pl/pa2/tematy/niepodleglosc/57645,Lubelski-premier.html); M. Zakrzewski, "Ignacy Daszyński – polityk niezależny", Przystanek Historia (https://przystanekhistoria.pl/pa2/tematy/ruch-socjalistyczny/87217,Ignacy-Daszynski-polityk-niezalezny.html).
  - dzieje.pl (Muzeum Historii Polski / PAP): Daszyński (https://dzieje.pl/node/9280; https://dzieje.pl/aktualnosci/100-lat-temu-w-lublinie-utworzony-zostal-rzad-ignacego-daszynskiego), Pużak (https://dzieje.pl/node/114611), Niedziałkowski (https://dzieje.pl/node/164331), Moraczewski (https://dzieje.pl/node/102328), Arciszewski (https://dzieje.pl/postacie/tomasz-arciszewski-1877-1955), Zaremba (https://dzieje.pl/postacie/zygmunt-zaremba).
  - W. Bieńkowski, "Moraczewski Jędrzej Edward", *Polski Słownik Biograficzny* XXI (1976), online in iPSB (https://www.ipsb.nina.gov.pl/a/biografia/jedrzej-edward-moraczewski-1870-1944-inzynier-premier-rp); J. Gołota, "Jędrzej Moraczewski w latach 1919–1926", *Dzieje Najnowsze* 25 (1993) (https://rcin.org.pl/Content/51662/PDF/WA303_70506_A507-DN-R-25-2_Golota.pdf).
  - Zintegrowana Platforma Edukacyjna, Daszyński's account of the governments of November 1918 (https://zpe.gov.pl/a/DjPhNubNB): Ziemięcki minister of labour, Malinowski minister without portfolio; Muzeum Pamięci Sybiru, "Marian Malinowski" (https://swiatsybiru.pl/en/marian-malinowski-2/).
  - Perl: Encyklopedia PWN, "Perl Feliks" (https://encyklopedia.pwn.pl/haslo/Perl-Feliks;3955980; read only as a search snippet, the site shows "Serwis Nieaktywny"); the Sejm exhibition "The Battle of Warsaw 1920 – Part III" (https://artsandculture.google.com/story/rQXBjrRb5KT2Iw); the Jagiellonian Digital Library record of *Robotnik*, 17 July 1919 (https://jbc.bj.uj.edu.pl/dlibra/doccontent?id=452071); M. Grabski, *Dzieje Najnowsze* 2024/3 (https://dn-ihpan.edu.pl/images/DN2024-56-3/06_Grabski.pdf; snippet).
  - Czapiński: Encyklopedia PWN, "Czapiński Kazimierz" (https://encyklopedia.pwn.pl/haslo/Czapinski-Kazimierz;3889046; snippet); Polskie Tradycje Intelektualne (https://polskietradycje.pl/enAuthors/view/214). Zaremba: R. Lefeuvre, biographical introduction (1947) to Z. Zaremba, *The Warsaw Commune* (https://www.marxists.org/history/etol/writers/zaremba/warsaw-commune/biographical.htm). Niedziałkowski: Visuotinė lietuvių enciklopedija (https://www.vle.lt/straipsnis/mieczyslaw-niedzialkowski/).
  - Wikipedia was used only as a cross-check; no claim in the bios rests on it alone.
- **Historical fact (the content of the bios):**
  - Daszyński: deputy to the Austrian Reichsrat 1897–1918; head of the Provisional People's Government in Lublin in November 1918; deputy to the Sejm Ustawodawczy and member of the CKW from 1919; deputy prime minister July 1920 – January 1921.
  - Pużak: a prisoner of tsarist Russia 1911–1917, in Schlüsselburg from 1915; deputy to the Sejm Ustawodawczy and member of the Rada Naczelna from 1919; deputy chairman of the CKW Military Department in summer 1920.
  - Perl: co-founder and leading ideologue of PPS (Paris congress, 1892); editor-in-chief of *Robotnik* (documented 1919–1921); deputy to the Sejm Ustawodawczy from 1919.
  - Niedziałkowski: a PPS theorist; head of the Sejm department of the Interior Ministry in 1918; deputy to the Sejm Ustawodawczy and secretary of its Constitutional Committee from 1919; member of the Rada Naczelna and the CKW from 1919.
  - Arciszewski: in PPS from 1896, one of the leaders of its Combat Organisation; minister of labour in the Lublin government (November 1918) and minister of posts and telegraphs under Moraczewski until 16 January 1919; deputy to the Sejm Ustawodawczy from 1919.
  - Zaremba: socialist activity from 1912; in 1917 head of the socialist organisation of Poles in southern Russia; PPS representative on the executive of the Warsaw Council of Workers' Delegates 1918–1919; member of the CKW and the Rada Naczelna by January 1922. He was not a deputy before November 1922.
  - Czapiński: born in Minsk (1882); in the Galician PPSD from 1910; deputy to the Sejm Ustawodawczy and secretary of the Union of Polish Socialist Deputies from 1919; member of the CKW from 1921.
  - Jaworowski: a PPS militant; commander of the intelligence unit of the Legions 1914–1915; chairman of the PPS Warsaw District Workers' Committee from 1918; a Warsaw city councillor; member of the CKW from 1921. He was not a deputy before November 1922.
  - Moraczewski: prime minister of the first central government, November 1918 – January 1919; vice-marshal of the Sejm Ustawodawczy and member of the CKW from 1919; a vice-chairman of the railway workers' union from September 1920.
  - Ziemięcki: minister of industry in the Lublin government (November 1918), then minister of labour and social welfare under Moraczewski until January 1919; deputy to the Sejm Ustawodawczy from 1919.
  - Malinowski: a PPS militant of the Radom district who twice escaped tsarist exile (1906, 1914); minister of public works in the Lublin government and minister without portfolio under Moraczewski; deputy to the Sejm Ustawodawczy from 1919. He is Jan Marian Malinowski (1876–1948) (Sejm Library; Sybir Memorial Museum).
- **Left out (disputed, or after January 1922):** who was CKW secretary general in 1920–1921 (Pużak or Niedziałkowski); Ziemięcki's chairmanship of the CKW (attested by IPN only for April 1922; a start in 1921 rests on Wikipedia); the start of Perl's editorship of *Robotnik* (1915 or 1918) and his place in the Riga delegation; the authorship of the electoral decree of 28 November 1918; the exact days of the November 1918 governments; Arciszewski's CKW status in 1922 (probably a deputy member); Zaremba's post in the workers' cooperatives; Malinowski's pseudonym "Wojtek"; all later events.
- **Confidence:** high for the offices and dates in the bios (two or more of the preferred sources each); medium for Perl as co-founder and leading ideologue (consistent sources, but PWN and the scholarly review were read only as snippets) and for Niedziałkowski as "a PPS theorist" (VLE and the iPSB heading).
- **Game use:** the description of each candidate on "Nowy skład CKW" (`source/scenes/party_affairs/polish_party_advisers.scene.dry` and its Polish translation). The portraits are the existing images of the Committee cards (`credits_images.txt`).
- **Classification / boundary:** the bios are documented facts; the sentences "In the game: …" describe the gameplay of 10.4.3, not history. Whether each person sat in the CKW in a given month of the game stays as in `PL-PPS-CKW-NAME-2026-10-04`: the three seats of the game are a simplification.

## PL-1922-1926-PM-CANDIDATES — who could lead a cabinet, and the clubs' stance to the non-party prime ministers

- **Authority:** on 7 October 2026 the user asked for research so that the prime-ministerial candidates are narrowed to the cabinet variant and the period ("Sikorski does not fit the first choice"); decisions 3A, 4A and 5A (technical reference 0.71, sections 8.3, 8.7 and 23.44).
- **Sources (accessed 7 October 2026):**
  - J. Faryś, "Józef Piłsudski w systemie polskiej demokracji 1922 r.", 2021, pp. 72–76, citing the Sejm stenographic reports (https://czasopisma.ipn.gov.pl/index.php/pis/article/download/1035/811/845): the vote on Śliwiński of 7 July 1922, 201 against and 195 for with 3 abstentions; the left, the centre-left and the minorities against the right bloc, with the 16 conservatives of KPK deciding; Korfanty designated by the Main Commission on 14 July (219:206) and dropped; Nowak agreed by Piłsudski with the KPK and Piast leaders, proposed on Rataj's motion against the protesting right, investiture on 3 August 1922.
  - dzieje.pl, "100 lat temu urząd premiera objął Artur Śliwiński" (https://dzieje.pl/wiadomosci/100-lat-temu-urzad-premiera-objal-artur-sliwinski): Śliwiński as Piłsudski's own candidate, appointed 28 June 1922, brought down 205:195.
  - Wikipedia (pl), "Drugi rząd Antoniego Ponikowskiego", "Rząd Artura Śliwińskiego", "Rząd Juliana Nowaka", "Pierwszy rząd Władysława Sikorskiego", "Drugi rząd Władysława Grabskiego", "Rząd Aleksandra Skrzyńskiego" (https://pl.wikipedia.org/wiki/Drugi_rząd_Antoniego_Ponikowskiego and the pages of the same names): Ponikowski backed by 247 deputies and resigning on 6 June 1922; Nowak appointed 31 July and resigning 14 December 1922; Sikorski's cabinet resigning on 26 May 1923 after the Lanckorona Pact; the members of the Grabski and Skrzyński cabinets.
  - J. Goclon, Przegląd Nauk Historycznych 2013 (https://www.czasopisma.uni.lodz.pl/pnh/article/download/25472/25352/63792): Darowski's mission given up on 16 December 1922; Sikorski entrusted by Rataj; for Sikorski the socialists, the peasant deputies, NPR and the Slavic minorities, against him the National Democrats, the communists and the Jewish deputies.
  - W. Grabski, *Dwa lata pracy u podstaw państwowości naszej* (1927; https://wolnelektury.pl/media/book/txt/dwa-lata-pracy-u-podstaw-panstwowosci-naszej.txt) and dzieje.pl, "95 lat temu powołano drugi rząd Władysława Grabskiego" (https://dzieje.pl/aktualnosci/95-lat-temu-powolano-drugi-rzad-wladyslawa-grabskiego): on 21 December 1923 the Sejm took note of his statement 194:76; the centre and the right for, the left absent, the minorities and the communists against.
  - J. Chojnowski, Przegląd Historyczny 1976, t. 67, nr 4, pp. 593–616 (https://bazhum.muzhp.pl/media/texts/przeglad-historyczny/1976-tom-67-numer-4/przeglad_historyczny-r1976-t67-n4-s593-616.pdf), and histmag.org on Grabski's second cabinet (https://histmag.org/Rzad-ostatniej-szansy-rzad-sukcesu-drugi-rzad-Wladyslawa-Grabskiego-8838): the minorities and Grabski.
  - dzieje.pl, "Aleksander Skrzyński (1882–1931)" (https://dzieje.pl/postacie/aleksander-skrzynski-1882-1931): the coalition of ZLN, ChD, NPR, PSL Piast and PPS; PPS leaving on 20 April 1926.
  - For the PPS currents: the sources of the October 2026 research on the factions (Gołota; Kowalski, https://repozytorium.uni.wroc.pl/Content/107842/PDF/06_Kowalski_W_Stanowisko_Polskiej_Partii_Socjalistycznej_wobec_zamachu_majowego_w_1926_roku.pdf): Moraczewski as an open Piłsudskiite of the PPS right; Czapiński's place in the left uncertain.
- **Historical fact:** the order of the cabinets and their dates; Śliwiński brought down by the right bloc with KPK; Sikorski entrusted only after the assassination of President Narutowicz; the stances to Śliwiński, Sikorski and Grabski listed above. No evidence was found that Daszyński, Moraczewski, Thugutt, Witos or Rataj was proposed as prime minister in 1922.
- **Gameplay simplification (P):** the periods of the candidates as month windows (Śliwiński from January 1922 in an alternate early fall of Ponikowski); the values 80/50/20 and the rule that an opponent refuses and votes against; the neutral stance of the right to Nowak; Thugutt as a possible leader of the centre-left and the broad centre; the faction candidates of PPS, the 30% threshold and the effects ±5 and +5/−5/+3; Nowak standing beside Śliwiński in June–July 1922 as a player's alternative, described as a compromise of the Sejm (decision 2B of 8 October 2026; historically he was agreed by Piłsudski only after Śliwiński fell and Korfanty's designation failed); Skrzyński leading a non-party cabinet when the head of state forms one without PPS.
- **Confidence:** high for the dates and the Śliwiński and Grabski votes; medium for the stances to Sikorski (one secondary work, no numbers); low for the clubs' votes on Nowak. **Unresolved:** the club-by-club roll call on Śliwiński (sittings 324–326); the right's vote on Nowak (an unverified count of 193:139); Czapiński's faction; the votes of the Ukrainian, Belarusian and German clubs — TBD, historical research required.
- **Game use:** `PolishGovernment` (`CANDIDATES`, `EXPERT_STANCES`, `expertPeriodStatus`, `leaderStatus`, `candidateOptions`, `premierPart`, `npcEntries`).

## PL-1922-ELECTION-MINORITY-VOTES — the Sejm of 1922 and the cabinet resting on minority votes

- **Authority:** on 7 October 2026 the user asked why forming a cabinet after the 1922 election was so easy and for historical research; decisions 1A and 3A (technical reference 0.67, sections 8.8 and 23.40). The user's Notion workspace held no notes on the game.
- **Sources (accessed 7 October 2026):**
  - Seats of the election of 5 November 1922 (444): ChZJN 163, PSL Piast 70, Bloc of National Minorities 66, PSL Wyzwolenie 49, PPS 41, NPR 18, other Jewish and Ukrainian lists about 16–17, Polish Centre 6, the communist list 2, others 4 — Wikipedia (pl), "Wybory parlamentarne w Polsce w 1922 roku" (https://pl.wikipedia.org/wiki/Wybory_parlamentarne_w_Polsce_w_1922_roku); vote shares of the right about 29%, the centre 24%, the left 25%, the minority bloc 22%: IPN, "Czasy sejmokracji" (https://przystanekhistoria.pl/pa2/tematy/gabriel-narutowicz/98308,Czasy-sejmokracji.pdf).
  - Narutowicz was elected president on 9 December 1922 with 289 votes against 227, with the left, PSL Piast and the national minorities; part of the right-wing press called him "the Jewish president" — Wikipedia (en), "Gabriel Narutowicz" (https://en.wikipedia.org/wiki/Gabriel_Narutowicz); M. Przeperski, "Ku śmierci prezydenta" (https://teologiapolityczna.pl/michal-przeperski-ku-smierci-prezydenta-klimat-polityczny-jesienia-1922-r/pdf).
  - The Lanckorona Pact of 17 May 1923 between PSL Piast and the parties of ChZJN (stricter polonisation, a larger role of the Church) dismissed Sikorski's cabinet and formed Witos's Chjeno-Piast cabinet on 28 May 1923 — Wikipedia (en), "Lanckorona Pact" (https://en.wikipedia.org/wiki/Lanckorona_Pact) and "Chjeno-Piast" (https://en.wikipedia.org/wiki/Chjeno-Piast).
- **Historical fact:** arithmetically the left, PSL Piast and the minorities had a majority (the presidential vote of December 1922), but PPS formed no cabinet between 1922 and 1925 and PSL Piast turned to the right in 1923 (with `PL-1922-1926-CABINETS`).
- **Gameplay simplification (P):** the threshold of 185 MPs of a cabinet's own clubs after the election, and the rule that PSL Piast, NPR, PSChD and ZLN vote against a cabinet without Piast that passes only with the minorities, are game rules inferred from this background; they do not reconstruct a recorded vote. The 185 is calibrated on the test campaigns (175–181 MPs for the Centre-left, 185–186 with a joint list and a campaign).
- **Confidence:** high for the seat counts and the dates (several concordant secondary sources; the official statistics were not checked); the reaction of the clubs is a design inference. **Unresolved:** the exact club composition after the election and each club's votes on the cabinets of 1922–1923 — TBD, historical research required.
- **Game use:** `PolishGovernment.forecast`, `configurationStatus` (`MINORITY_VOTE_OPPONENTS`, `POST_ELECTION_OWN_SEATS`).

## PL-PILSUDSKI-QUOTES-2026-10-05 — authentic quotations on card B2

- **Authority:** on 5 October 2026 the user asked for an authentic quotation of Piłsudski on the card of his criticism of the
  Sejm, without its date, another one at each speech and sharper with time (technical reference 0.56, sections 10.7 and 23.29).
- **Sources (accessed 5 October 2026; read in scans of same-day reprints):**
  - 13 XI 1925, written statement handed to President Wojciechowski: *Ilustrowana Republika* nr 108, 15 XI 1925, p. 2
    (https://bc.wbp.lodz.pl/dlibra/publication/23910/edition/22744). A variant wording is in *Pisma zbiorowe* t. 8 (reprint
    1990), p. 247, as quoted by W. Suleja (IPN, https://przystanekhistoria.pl/pa2/teksty/100884,Zamach-majowy.html).
  - 10 V 1926, press interview (*Kurier Poranny* of 11 V 1926 was confiscated): reprinted "ściśle w dosłownem brzmieniu" in
    *Ilustrowana Republika* nr 130, 11 V 1926, p. 2 (https://bc.wbp.lodz.pl/Content/22987/). The game uses the modern
    citation form; the print has the misprints "staje" and "ponowaniem".
  - 29 V 1926, speech to the party leaders, a summary of the PAT agency, not a stenographic record: *Ilustrowana Republika*
    nr 148, 30 V 1926, pp. 1–2 (https://bc.wbp.lodz.pl//Content/23004/IlustrowanaRepublika1926Nr148.pdf).
  - 30 VI 1928, statement to journalists after his resignation as prime minister: *Ilustrowana Republika* nr 180, 1 VII 1928,
    pp. 1–2 (https://bc.wbp.lodz.pl/dlibra/publication/24988/edition/23776).
  - 7 IV 1929, article "Dno oka, czyli wrażenia człowieka chorego z sesji budżetowej w Sejmie": *Ilustrowana Republika* nr 94,
    7 IV 1929, pp. 1–3 (https://bc.wbp.lodz.pl//Content/24374/IlustrowanaRepublika1929kwIINr094.pdf).
  - 26 VIII 1930, interview with B. Miedziński (*Gazeta Polska*, 27 VIII 1930): *Ilustrowana Republika* nr 234, 27 VIII 1930,
    pp. 1–2 (https://bc.wbp.lodz.pl//Content/25204/IlustrowanaRepublika1930Nr234.pdf).
  - 24 X 1930, interview "Dlaczego Marszałek Piłsudski kandyduje?" (*Gazeta Polska*, 25 X 1930): *Ilustrowana Republika*
    nr 293, 25 X 1930, pp. 1–2 (https://bc.wbp.lodz.pl//Content/25290/IlustrowanaRepublika1930Nr293.pdf).
- **Evidence and confidence:** every quotation of `PolishPolitics.QUOTES` was read in these scans (high for the printed text).
  Not checked: the original Warsaw papers and the pages of *Pisma zbiorowe*. The spelling is modernised ("partii", "od razu");
  "…" marks a cut; the English versions are the project's translations.
- **Game use:** the n-th recorded speech shows the n-th quotation, ordered from the milder (1925–1926) to the harsher
  (1928–1930); the card shows no date.
- **Classification / boundary:** the words are documented facts. The occasions of the game — the dispute of 1922, the
  military case and the cabinet crises — are a gameplay simplification, and most quotations were said later than the game
  date at which they appear. Not used, because unverified or wrong: "Rzeczpospolita to wielki burdel…" (no source),
  "Bić kurwy i złodziei" (web only), "sejmokracja" as Piłsudski's word (not found in his verified texts; his attested words
  are "sejmowładztwo" and "posłowładztwo"), "publiczne szmaty" (a misreading of the 1928 text).

## PL-CONSTITUTION-DEBATE-1924 — the event that opens the constitutional card

- **Authority:** decision of the user of 5 October 2026: the card "Constitutional Reform" appears only after an event of a
  constitutional debate, in December 1924 (technical reference 0.56, sections 7.6 and 23.29).
- **Sources (accessed 5 October 2026):** I. Iwanowicz, "Zjazdy (kongresy) Związku Ludowo-Narodowego w II Rzeczypospolitej",
  *Piotrkowskie Zeszyty Historyczne* 4 (2002), pp. 224–225
  (https://bazhum.muzhp.pl/media/texts/piotrkowskie-zeszyty-historyczne/2002-tom-4/piotrkowskie_zeszyty_historyczne-r2002-t4-s215-228.pdf);
  *Dziennik Śląska Cieszyńskiego* nr 288, 16 XII 1924 (partisan press,
  https://repozytorium.ossolineum.pl//Content/7512/LNNBU-VPV-352--1924-288.pdf); A. Szmyt, "Tryb zmiany konstytucji polskich
  z 1921 i 1935 r.", *Toruńskie Studia Polsko-Włoskie* 17 (2021), pp. 26–36
  (https://apcz.umk.pl/TSP-W/article/download/38219/32150/91900); A. Czubiński, "Problemy ustrojowe po przewrocie majowym"
  (1999, https://www.wbc.poznan.pl/Content/158973/PDF/10.%20Problemy%20ustrojowe%20po%20przewrocie%20majowym.pdf).
- **Evidence and confidence:**
  - The IV congress of ZLN (26 X 1924) adopted a resolution on "naprawa konstytucji": two equal chambers, a President who may
    dissolve the Sejm, voting ages 25/30, a narrower immunity, a constitutional tribunal and fewer deputies (Iwanowicz; high).
  - The congress of PSL "Piast" in December 1924 declared a change of the constitution necessary; the exact day is not
    verified (one partisan press source; medium).
  - No constitutional bill and no committee work in the Sejm were found for 1925; the first motions date from February–April
    1926, the joint motion on art. 26 from 26 IV 1926 (Czubiński; medium), the August Novelization from 2 VIII 1926 (Szmyt; high).
- **Game use:** one background event in December 1924; from then on PPS can table its own three projects with card 7.4. Since 0.82 the event is the page of the debate on which PPS marks the motions it supports (see `PL-CONSTITUTION-DEBATE-1924-1926`).
- **Classification / boundary:** the congress resolutions are documented; that they open the card of PPS's own projects is a
  gameplay simplification. Whether PPS tabled its own drafts before 1926: TBD — historical research required.

## PL-MARCH-CONSTITUTION-CABINETS — appointment and dismissal of a minority cabinet

- **Authority:** decision of the user of 5 October 2026 to keep the tolerated minority cabinet of 8.6 and to explain it on the
  result screen (technical reference 0.56, sections 8.6 and 23.29).
- **Sources (accessed 5 October 2026):** the Constitution of 17 March 1921, Dz.U. 1921 nr 44 poz. 267
  (https://api.sejm.gov.pl/eli/acts/DU/1921/267/text.html): art. 32 (an ordinary majority with a third of the deputies
  present), art. 45 (the President appoints the prime minister and, on his motion, the ministers), art. 58 (the Council of
  Ministers resigns on the demand of the Sejm, voted by an ordinary majority); *Protokoły posiedzeń Rady Ministrów 1918–1923*,
  t. XI, ed. M. Wołos (IH PAN 2023), pp. 163–166 (https://rcin.org.pl/Content/239867/WA303_276212_II15098-11_Wolos.pdf);
  J. Goclon, *Przegląd Nauk Historycznych* 12/1 (2013) and *Scripta Historica* 22 (2016); K. Wrotkowski, *Argumenta
  Historica* 3 (2016).
- **Evidence and confidence:** the articles are primary (high). The government's own legal opinion of January 1923 and the
  letter of Senate Marshal Trąmpczyński call the vote after an exposé a custom, not a constitutional duty (Wołos; high).
  Practice: Grabski's extra-parliamentary cabinet won a vote of 194 to 76 while most of the left abstained (popular source,
  date unclear; medium).
- **Game use:** the result of a minority cabinet says that it has fewer than 223 MPs but more for than against it, and that it
  governs until the Sejm demands its resignation.
- **Classification / boundary:** documented constitutional rule. Before 14 XII 1922 the government was appointed under the
  Small Constitution by the Naczelnik Państwa; how far the same reading applies then, and how the standing orders of 1923
  counted abstentions: TBD — historical research required.

## PL-ELECTION-1919-VOTES — the votes of 1919 next to the first election

- **Authority:** decision of the user of 5 October 2026: show the 1919 votes where they are reliable (technical reference
  0.56, section 23.29).
- **Sources (accessed 5 October 2026):** GUS, ed. L. Krzywicki, *Statystyka wyborów do Sejmu Ustawodawczego*, Warszawa 1921,
  Tablica III, pp. XXVI–XXIX (https://polona.pl/item-view/62ed8f59-bfdb-421b-b63a-64c34fb1aba5); GUS, *Rocznik Statystyki
  Rzeczypospolitej Polskiej* 1920/22 cz. 2 (1923), Dział XIX, pp. 341–347
  (https://mbc.cyfrowemazowsze.pl/dlibra/publication/17112/edition/14603); A. Sumara, "Kampania wyborcza do Sejmu
  Ustawodawczego w 1919 roku", *Humanities and Cultural Studies* 2021, DOI 10.5604/01.3001.0015.5570.
- **Evidence and confidence:**
  - Sums of the GUS partition tables: PPS 515,062 (326,707 in the former Russian partition, 174,414 of the Galician PPSD and
    13,941 in the former Prussian partition); PSL "Wyzwolenie" 839,914; PSL "Piast" with its allied lists 432,983
    (90,431 + 342,552); NZR and NSR, the parties that formed NPR in 1920, 206,571 (67,285 + 139,286). High for the figures.
  - The KPRP boycotted the election (Sumara; high).
  - GUS gave no national vote share: the election was held on different dates (26 I 1919 and later) and in a much smaller
    area than in 1922; some deputies were co-opted, not elected (high).
- **Game use:** the number of votes of 1919 for these four lists, with a note that only a part of the country voted and
  without a computed change; "the communists boycotted the election" for KPP; "no comparable list" for the others.
- **Classification / boundary:** the figures are documented; the predecessors chosen for the lists of the game are our mapping
  (medium). Equivalents for ZLN and ChZJN, PZL, the Jewish and German lists: TBD — historical research required.

## PL-PPS-CKW-NAME-2026-10-04 — the advisers shown as the Central Executive Committee of PPS

- **Authority:** on 4 October 2026 the user asked that the advisers be called
  "Centralny Komitet Wykonawczy" in Polish and "Central Executive Committee"
  in English (technical reference 0.52, sections 10.4 and 23.25; chapter 21
  of the implementation plan).
- **Sources (accessed 4 October 2026):** M. Żuczkowski,
  ["Kazimierz Pużak"](https://ipn.gov.pl/pl/historia-z-ipn/96546,Maciej-Zuczkowski-Kazimierz-Puzak.html),
  Instytut Pamięci Narodowej, "Historia z IPN"; PAP,
  ["75 lat temu zmarł Ignacy Daszyński"](https://dzieje.pl/node/9280),
  dzieje.pl; the tertiary entries
  ["Feliks Perl"](https://pl.wikipedia.org/wiki/Feliks_Perl) (Polish
  Wikipedia) and ["Kazimierz Pużak"](https://en.wikipedia.org/wiki/Kazimierz_Pu%C5%BCak)
  (English Wikipedia).
- **Evidence and confidence:**
  - PPS had a Centralny Komitet Wykonawczy (CKW) in this period: in summer
    1920 Pużak became deputy chairman of its Military Department (IPN), and
    Daszyński sat in it in 1919–1924 and 1926–1928 (PAP). High for the name;
    medium for the dates (one source each).
  - Perl chaired the CKW in 1924–1926 and sat in the supreme authorities of
    PPS from 1919 (Polish Wikipedia; medium).
  - Pużak's post is disputed: IPN names him secretary general in the Rada
    Naczelna until 1939, English Wikipedia Secretary General of the Central
    Executive Committee from 1921 (unresolved).
- **Game use:** the player-facing name of the adviser group, of its card and
  of its actions; one person is a member of the Committee ("członek CKW").
  The code and the saves keep the identifier "advisor".
- **Classification / boundary:** the name is a documented fact. The three
  active seats, the pool of fourteen people and their effects are a gameplay
  simplification, not the historical membership of the committee. The
  membership of each person in the CKW in a given month of the game, Perl in
  January 1922 included, and Pużak's exact post are TBD — historical research
  required. The game does not model the Rada Naczelna.

## PL-I18N-POLISH-VERSION-2026-10-04 — Polish language version of the game

- **Authority:** on 4 October 2026 the user asked for a Polish version of the
  game with a language switch and approved decisions 1A–7A (technical
  reference 0.50, sections 20.1 and 23.23; chapter 19 of the implementation
  plan).
- **Historical content:** none added. The Polish texts translate the existing
  English texts and rules; every name, date and event they mention was
  already in the game and is recorded in the entries below (for example
  `PL-NIEWIADOMSKI-CULT-1923`, `PL-MAY-COUP-1926-COURSE` and
  `PL-MILITARY-CASE-1923-1926`). Polish forms of institutions and offices
  (Naczelnik Państwa, Zgromadzenie Narodowe, marszałek Sejmu, Milicja PPS,
  Akcja Socjalistyczna) follow the terminology already used in the Polish
  documentation.
- **Classification:** gameplay presentation, not historical evidence.

## PL-STAGE8-NORMAL-SCENARIO-2026-10-04 — stage 8 of the implementation plan implemented (the last stage)

- **Authority:** the user approved the detailed stage 8 plan and its six
  decisions: 1A — the calibration target is the M02 pattern on shared seeds
  (N-A and N-H attempt a coup in at least two thirds of the seeds, with a
  median in March–August 1926; N-B and N-C with a carried-out military
  agreement have no attempt before the 1928 election in at least two thirds),
  plus the feasibility checks of 21.2, without forcing May; 2A — the opening
  electorate is tuned so that a passive PPS gets the M02 baseline Sejm within
  ±5 seats per club; 3A — the screens show only Polish data; 4A — functional
  English texts for the G1 and G4 screens, without working notes and without
  new historical narrative; 5A — `pilsudski_aligned` means the cabinets of
  Śliwiński and Piłsudski, and a minority cabinet is one whose parties lack
  their own majority, an expert cabinet included; 6B — research of the TBD
  items in part 8f, each finding entering this register and the game only
  after the user's consent. On 4 October 2026 the user accepted all nine
  proposals of the 8f research report and asked to tune the coup pressure to
  spring 1926; approved A1–A4 (the resignation of Grabski from November 1925
  when he governs in a credit or currency crisis, rule 8.9 for the NPR, the
  review of an agreement carried out by the cabinet, fixes of the strategy
  automata); approved the closing fixes 1–5 and the description of the
  limitations 6–12; decided that stage 8 is the last stage of the plan; and
  decided not to implement the presidential dissolution of 7.6, so a lawful
  early election stays unreachable.
- **Contract:** technical reference 0.49, sections 5.2, 7.6, 8.6, 8.9, 9.6,
  10.5, 15.3, 16.1, 16.8, 16.8.1, 16.8.5, 17.7, 17.10, 17.12.4, 17.16.3,
  17.16.6, 17.16.11, 19.2, 21.2 and 23.22;
  `docs/POLISH_IMPLEMENTATION_PLAN.md`, chapter 18;
  `docs/POLISH_CARD_CATALOGUE.md`, entry 9.17, with the code rows of 4.6,
  6.6, 6.7, 7.1, 7.6, 8.5, 8.6, 9.2, 9.6, 9.7 and 9.15 updated.
- **Classification:** implementation (K) of approved rules. The per-party
  factors of the opening calibration
  (`analysis/stage8-campaigns/calibration.json`), the coup pressure of 0 at
  the start, the ten Piast MPs who leave a cabinet with the right in December
  1923 (a working value from M02), the window of the Chjeno-Piast offer (May–
  December 1923), the earliest month of the Grabski resignation (November
  1925) and the plans of the thirteen strategy automata are gameplay test
  values (P), not measured historical quantities.
- **Historical boundary:** the dates and texts taken from part 8f follow the
  entries of the section "Stage 8 historical research (part 8f)" below: the
  military case from July 1923 and the public pressure of the officers from
  November 1925 (`PL-MILITARY-CASE-1923-1926`), the topic of the 1922 speech
  (`PL-1922-CABINET-CRISIS`), the funeral at Powązki on 6 February 1923
  (`PL-NIEWIADOMSKI-CULT-1923`), the goal of the communists in strikes
  (`PL-KPRP-GOALS-1923`), the autonomy positions of the parties
  (`PL-MINORITY-AUTONOMY-1922-1926`) and the coup texts without TBD notes
  (`PL-MAY-COUP-1926-COURSE`). The sequence of cabinets in the automated
  campaigns (Ponikowski, Śliwiński, Nowak, Witos, Grabski, Skrzyński) is an
  outcome of the rules, not a forced chronology. An attempted coup in March
  1926 is a gameplay outcome of the opportunity window (P, 17.16.6), not a
  claim about the historical coup of May 1926. The army groupings stay
  synthetic. The procedure for replacing an MP, the senior Marshal, the
  positions of the Left before 1926 and the loyalty of the officer corps
  remain **TBD — historical research required**. No historical fact, person,
  organisation or citation is introduced beyond the 8f entries.
- **Evidence:** `tests/polish-campaign.test.js` (2 tests),
  `tests/polish-scenario.test.js` (18) and thirteen adapted test files;
  `npm test` 438 of 438; `analysis/stage8-campaigns/REPORT.md` (13
  strategies on 12 shared seeds; 156 of 156 campaigns reach a report; the 1A
  targets met); `analysis/stage8-research/REPORT.md`;
  `analysis/implementation-plan/check.cjs`,
  `analysis/card-catalogue/check.cjs` and the other analysis checks; a
  browser smoke test of the built game.
- **Status:** implemented; the last stage of the implementation plan. Schema
  8 is unchanged, so saves of stage 7 still load. No dependency or scenario
  metadata changed. The limitations of the finished chapter, including the
  unreachable lawful early election, are listed in chapter 18 of the plan.

## PL-STAGE7-DEMOCRACY-COUP-2026-09-27 — stage 7 of the implementation plan implemented

- **Authority:** the user approved the detailed stage 7 plan and its three
  decisions: three dated scenario inputs of the test profile
  `normal_chapter1_v1` (the dispute of the Chief of State with Ponikowski in
  June 1922, the military case from January 1925 and one ceremony from
  January 1923), while the return of Chjeno-Piast follows from play and the
  rest of the 17.16.3 axis stays in stage 8; in the historical branch of the
  presidency the election of Narutowicz always ends in his assassination,
  with no protection model, and the response follows only a confirmed death;
  restrictions come from existing actions (strike repression, press
  confiscation and the authorities' answer to executed unlawful violence of
  PPS organisations), each with a legal profile, a repressive cabinet bans the
  Milicja, and the Justice review lifts only an unlawful restriction. The
  plan's working assumptions (P) were approved with it, and the user started
  each of the parts 7a–7e.
- **Contract:** technical reference 0.48, sections 2.4, 4.2, 4.5, 8.7,
  10.7, 13.4, 15.1–15.3, 16.1–16.7, 16.8.8, 17.5–17.7, 17.10–17.13 (with
  17.12.2–17.12.4 and 17.12.6), 17.16.3, 19.1, 19.2, 20.2 and 23.21;
  `docs/POLISH_IMPLEMENTATION_PLAN.md`, chapter 17;
  `docs/POLISH_CARD_CATALOGUE.md`, entries 6.8, 7.5, 8.12, 8.14, 8.15, 9.1,
  9.2, 9.4–9.6, 9.14 and 9.15, with the code rows of 4.2, 5.3, 7.1, 7.9, 8.11
  and 8.13 updated.
- **Classification:** implementation (K) of approved rules. The synthetic army
  groupings `synthetic_test_v2` and their loyalties, the steps of the force
  assessment (±30, ±20, ±10 and ±5 pp for 1 R, then three months), the coup
  gates (a political crisis at pressure 55, preparations called off below 40
  with a three-month pause, an attempt at 65 with capacity 30), the engine
  `coup_f_v1` with the numbers of the M08 profile, the pressure impulses (+8
  for the public military episode, +20 for the return of Chjeno-Piast), the
  grievance indices and weights, the violence of a serious episode (+10), the
  democracy effects, the effects of the responses to the assassination and
  the ceremony, the relief of an agreement with Piłsudski with its six-month
  review, and the dates of the scenario inputs are gameplay test values (P),
  not measured historical quantities.
- **Historical boundary:** the cabinet axis Ponikowski — Śliwiński — Nowak
  follows `PL-1922-1926-CABINETS`; the course of the June 1922 dispute is
  **TBD — historical research required**, and the game models it only as the
  resignation of the sitting cabinet. The election of Narutowicz, his
  assassination and the succession follow `PRESIDENCY-1922-SEQUENCE`; making
  the assassination certain in that branch is a gameplay simplification, and
  no other president is assassinated. The ceremony of the Niewiadomski cult
  keeps the limits of `PL-CONTENT-1922-1926-2026-09`: its place is **TBD —
  historical research required**, and the Mass for democracy remains an
  alternate gameplay response. PPS and the railway workers in a coup keep the
  limits of `PPS-MAY-1926-ROLE`. The army groupings, their routes and
  loyalties, the date of the military case and the course of the May 1926
  mediation are **TBD — historical research required**; the groupings have no
  historical identity, and a coup in another month or with another result is
  an alternate-history outcome, not a claim. No new historical fact, person,
  organisation or citation is introduced.
- **Evidence:** `tests/rules-politics.test.js` (13 tests),
  `tests/polish-democracy.test.js` (5), `tests/rules-coup.test.js` (26) and
  `tests/polish-coup.test.js` (13), the adapted foundation, institutions,
  presidential-sequence, projects and party-system tests,
  `analysis/implementation-plan/check.cjs` and
  `analysis/card-catalogue/check.cjs`; `npm test` 417 of 417; the game engine
  reproduces the distributions of `analysis/m08-coup-profile/` with a
  difference of 0 in 64 settings; a browser smoke test of a new game in
  schema 8 with the Status rows of democracy and the forces of the state, a
  force assessment from the Party agenda and a settled month.
- **Status:** implemented. No dependency or scenario metadata changed.

## PL-STAGE6-UNIONS-2026-09-27 — stage 6 of the implementation plan implemented

- **Authority:** the user approved the detailed stage 6 plan and its three
  decisions: grievance of technical 15.1 stays in stage 7, the strike case
  opens through the wage route of 17.16.5, a refused demand or an own strike,
  and its grievance effects are recorded once for stage 7; plants enter the
  record through problems of existing systems (a credit crisis, an active
  business reaction, a strike ended by exhaustion), synthetic and without
  names, and public control needs a law; the authorities answer from a cabinet
  profile, a PPS minister replaces it only within its competence, one clash is
  drawn per phase, the Milicja protection costs 0.5 R and loses 2% of its
  people in a clash, and violence and exposure wait for stage 7. During part
  6a the user chose the M18 order of the party ledger (membership moves
  before dues income). The plan's working assumptions (P) were approved with
  it.
- **Contract:** technical reference 0.47, sections 2.4, 4.2, 4.5, 5.5,
  9.6–9.8, 10.4.3, 11.4, 11.7, 12.4, 13.1, 14.1–14.5, 16.5, 17.4, 17.5,
  17.5.1, 17.11, 17.12, 17.12.5, 17.16.5, 20.2 and 23.20;
  `docs/POLISH_IMPLEMENTATION_PLAN.md`, chapter 16;
  `docs/POLISH_CARD_CATALOGUE.md`, entries 5.10, 7.10 and 9.7–9.9, with the
  code rows of 5.5, 6.6, 7.1, 8.1, 8.6 and 9.11 updated.
- **Classification:** implementation (K) of approved rules. The lines of a
  strike call (50), the sector importance (60/90/40), the thresholds
  (40/60/80), the wage scope (0.6/0.2/0.2), the disruption weights, the E6
  threshold of 10 points, the communist contribution and presence, the state
  profile `strike_state_profiles_v1`, the clash risk, the plant profile
  `synthetic_plants_v1` (lost capacity 20, 10% of a branch's workers), the
  term of a collective agreement (12 months) and of a derogation (6 months),
  Grabski's test relation (50), the financing test of his protections and the
  six-month toleration with a review after three are gameplay test values
  (P), not measured historical quantities.
- **Historical boundary:** the plants have no names and no historical
  identity. The Kraków window (October–November 1923) and the context of the
  1923 strikes keep their sources and uncertainty in
  `PL-CONTENT-1922-1926-2026-09`; Grabski's candidacy window comes from
  `PL-1922-1926-CABINETS`. The state profile is not a historical label of any
  government, and the communists' goals in the strikes are **TBD — historical
  research required**. No new historical fact, person, organisation or
  citation is introduced.
- **Evidence:** `tests/rules-strike.test.js` (27 tests) and
  `tests/polish-strike.test.js` (6 tests), the adapted foundation, economy,
  opening, election, projects and party-system tests,
  `analysis/implementation-plan/check.cjs` and
  `analysis/card-catalogue/check.cjs`; `npm test` 360 of 360; a browser
  smoke test of a new game with the Trade Unions card, a collective agreement
  through the Labour card, the Industry card with a recorded plant, and a
  rescue prepared and launched from the agenda.
- **Status:** implemented. No dependency or scenario metadata changed.

## PL-STAGE5-PARTY-2026-09-27 — stage 5 of the implementation plan implemented

- **Authority:** the user approved the detailed stage 5 plan and its three
  decisions: 54 disjoint electorate cells now, with preferences calibrated so
  that the national result of the opening is exactly the previous one and the
  class rows as mirrors; three union branches (industry, rail, farm labour)
  already in stage 5, with the values of technical 3.2 and the fund of 14.1,
  while readiness, disputes, strikes and the Grabski protections stay in
  stage 6; the demand of the card E3 takes back the recorded reversible cause
  of dissent with the largest share, and without such a cause there is no
  card. The plan's working assumptions (P) were approved with it.
- **Contract:** technical reference 0.46, sections 2.4, 4.2, 4.4, 4.5,
  5.1–5.6, 7.6, 8.6, 9.5, 9.8, 10.1–10.3, 10.4.2–10.4.4, 10.5–10.10,
  13.1–13.5, 14.1, 17.4, 20.2 and 23.19; `docs/POLISH_IMPLEMENTATION_PLAN.md`,
  chapter 15; `docs/POLISH_CARD_CATALOGUE.md`, entries 4.1–4.8, 5.1–5.9,
  6.2–6.7 and 9.10.
- **Classification:** implementation (K) of approved rules. The cell profile
  `cells_synthetic_v1` (identities 70/10/20, half of each urban class in the
  large cities, turnout 0.70, trust 50, base reach 20), the calibration of the
  cell preferences, the party ledger, dues, apparatus, press, TUR courses,
  cooperatives, the Milicja and AS costs, the union branches, the campaign
  factors, the stance reactions of `faction_stance_profile_v1`, the faction
  cases, the departure recipients (Lewica to the KPP, the others to Other),
  the technical splinter clubs, the adviser effects and the empty profile of
  faction reactions to a break of support are gameplay test values (P), not
  measured historical quantities.
- **Historical boundary:** the advisers, their faction assignments and dates
  are the approved game profiles of `PL-ADVISORS-REVIEW-2026-09-10`, not new
  historical claims; Próchnik, Drobner and Dubois stay the cast of the
  continuation (M17). The founding date of TUR (January 1923) is the H value
  of technical 13.2 with its source in `PL-CONTENT-1922-1926-2026-09`. The
  splinter clubs have technical IDs and no historical names. The cell shares
  of identities and cities are not a demographic reconstruction; the
  historical cross-tabulations are **TBD — historical research required**.
  No new historical fact, person, organisation or citation is introduced.
- **Evidence:** `tests/rules-party.test.js`, `tests/polish-party.test.js`,
  `tests/rules-electorate.test.js`, `tests/rules-strategy.test.js`,
  `tests/rules-factions.test.js`, the adapted foundation, economy, cabinet,
  government-card, institutions, presidential, election, opening, turn and
  party-system tests, `analysis/implementation-plan/check.cjs` and
  `analysis/card-catalogue/check.cjs`; `npm test` 327 of 327; a browser smoke
  test of a new game, the Status panel, the Party deck, a press campaign and
  the monthly ledger, an adviser action, a stance card closed for free, the
  party agenda and a stance change.
- **Status:** implemented. No dependency or scenario metadata changed.

## PL-STAGE4-ECONOMY-2026-09-27 — stage 4 of the implementation plan implemented

- **Authority:** the user approved the detailed stage 4 plan and its five
  decisions: the dated scenario pressures of technical 17.16.2 and the
  economic part of the cabinet review of 17.16.4 now, the political axis of
  17.16.3 in stage 8; the flow of 5.6 and the outflow of 17.4 on the existing
  class rows, with the unemployed row reading the workers' index, the
  minorities row reading the class indices weighted by class size and the
  weight `Q.unemployed` fixed at 3; stage-3 programme points become concrete
  projects, due dates and rules, with `ppsResponsible` refined by portfolio;
  options that need later-stage systems are visible but blocked with their
  reason, their effects wait in `pending_effects`, and nine dependent tests
  move to stages 5–7; the Budget card is available while a concrete cabinet
  package awaits its vote, with no annual budget.
- **Contract:** technical reference 0.45, sections 2.4, 4.2, 4.5, 5.4, 5.6,
  7.2, 7.6, 8.5, 8.6, 9.1, 9.7, 11.1, 11.3, 11.9, 12.2, 17.4, 17.10, 17.11,
  17.15, 17.16.2, 17.16.4, 20.2 and 23.18;
  `docs/POLISH_IMPLEMENTATION_PLAN.md`, chapter 14.
- **Classification:** implementation (K) of approved rules. The economic
  profile `economy_simple_v1`, the budget points B, the scenario pressures,
  the instrument positions and schedules, the project costs and durations,
  the simplified Senate review, the cabinet review profiles (expert, Grabski,
  Skrzyński, right, left and broad cabinets), the emission limit, the orders
  profile `synthetic_orders_v1` and all thresholds are gameplay test values
  (P), not measured historical series or historical positions of these
  cabinets and parties.
- **Historical boundary:** the dated pressures reproduce the approved M02
  scenario profile of technical 17.16.2; the currency reform, its date and the
  change to the złoty follow from play, not from a fixed historical date. The
  prime ministers named in the review profiles come from the candidate windows
  of `PL-1922-1926-CABINETS` (technical 8.7); their profiles are P. The two
  heritage objects are the approved objects of technical 12.8. Which labour
  laws are in force at the start of the game is **TBD — historical research
  required**; until then the game starts with none of the laws it models. No
  new historical fact, person, organisation or citation is introduced.
- **Evidence:** `tests/rules-economy.test.js`, `tests/rules-projects.test.js`,
  `tests/polish-economy.test.js`, `tests/polish-government-cards.test.js`, the
  adapted foundation, negotiation, cabinet, election, opening and party-system
  tests, `analysis/implementation-plan/check.cjs` and
  `analysis/card-catalogue/check.cjs`; `npm test` 251 of 251; a browser smoke
  test of Status, the constitutional card and the agenda, a left cabinet after
  the 1922 election, the welfare and public-works cards, the Senate review of a
  constitutional motion, a fiscal crisis with the stabilisation event, the
  currency reform, emission, the złoty and the Library chart.
- **Status:** implemented. No dependency or scenario metadata changed.

## PL-STAGE3-GOVERNMENT-2026-09-26 — stage 3 of the implementation plan implemented

- **Authority:** the user approved the detailed stage 3 plan and its seven
  decisions: three parts 3a–3c; relations in `S.actors` with mirrors and two
  minority representations; prime-ministerial candidates with the profile P
  and the historical windows of technical 8.7; fixed minimum programmes and
  automatic portfolios; promises that need stage-4 programmes wait without a
  due date, with one test-only programme; card 9.1 moves to stage 7; marked P
  simplifications for the vote forecast, the formation order, the list window,
  the crisis indicators and the dismissal motion.
- **Contract:** technical reference 0.44, sections 2.4, 5.5, 6.5, 7.1, 7.5,
  8.3, 8.5–8.8, 9.2–9.4, 9.8, 10.4.3, 17.4, 20.1.1, 20.2 and 23.17;
  `docs/POLISH_IMPLEMENTATION_PLAN.md`, chapter 13.
- **Classification:** implementation (K) of approved rules. The party
  profiles, minimum programmes, list profiles (`list_profiles_v1`), portfolio
  preferences, the vote forecast, the offer scores and all thresholds are
  gameplay test values (P), not historical positions of these parties or
  historical agreements.
- **Historical boundary:** only the candidate windows (Ponikowski, Nowak,
  Sikorski, Witos, Grabski, Skrzyński) come from `PL-1922-1926-CABINETS`
  (technical 8.7, H); they give a ranking bonus and never appoint anyone by
  date. Thugutt, Daszyński and every non-historical cabinet are alternatives
  (P). Worker protection is the P example of technical 9.1. The minority
  split of 1/3 and 2/3 is the approved gameplay split of technical 5.5. No new
  historical fact, person, organisation or citation is introduced; the
  historical basis of the January 1922 PPS toleration remains **TBD —
  historical research required**.
- **Evidence:** `tests/rules-negotiation.test.js`, `tests/polish-cabinet.test.js`,
  the adapted election, presidency, opening, party-system and institutions
  tests, `analysis/implementation-plan/check.cjs` and
  `analysis/card-catalogue/check.cjs`; `npm test` 185 of 185; a browser smoke
  test of the formation, the support card, the list agreement and a mid-formation
  save and load.
- **Status:** implemented. No dependency or scenario metadata changed.

## PL-STAGE2-INSTITUTIONS-2026-09-26 — stage 2 of the implementation plan implemented

- **Authority:** the user approved the detailed stage 2 plan and its five
  decisions: card 7.7 and the test "Kompromis listowy a Lewica" move to stage 3
  and the test "C4" to stage 4; the Marshal and the President are counted from
  the clubs' votes with the test profile `office_profiles_1922_v1`; gaps in the
  reference are filled with marked P simplifications; the chapter ends with a
  minimal report after the next lawful election; a second rules file,
  `source/rules/polish_institutions.js`.
- **Contract:** technical reference 0.43, sections 2.4, 6.1, 6.3–6.5, 7.1–7.5,
  19.1–19.2, 20.1, 20.2 and 23.16; `docs/POLISH_IMPLEMENTATION_PLAN.md`,
  chapter 12.
- **Classification:** implementation (K) of approved rules. The office profile,
  the absence of a right-wing Marshal candidate, the Marshal option conditions,
  the mandate replacement rule (`next_on_list_v1`) and the senior-member chair
  are gameplay test values (P), not historical claims.
- **Historical boundary:** the December 1922 candidates, the dates of the oath,
  the transfer and the assassination, and Rataj's acting presidency come from
  the sources of `PRESIDENCY-1922-SEQUENCE`; the 1922 rivalry of Rataj and
  Śmiarowski follows technical 7.5 (`PL-CONTENT-1922-1926-2026-09`). The fixed
  historical ballots remain only as a labelled historical note in the Library.
  19 February 1928 is the game's default legal calendar (technical 7.4), not
  the historical election date. The procedure for replacing an MP elected
  President and the chair of an unresolved Marshal vote remain **TBD —
  historical research required**.
- **Evidence:** `tests/rules-institutions.test.js`,
  `tests/polish-institutions.test.js`, the adapted election, presidency and
  opening tests, `analysis/implementation-plan/check.cjs`; `npm test` 144 of
  144; the old and new seat code give identical results on 20,000 random inputs.
- **Status:** implemented. No dependency or scenario metadata changed.

## PL-STAGE1-TURN-2026-09-26 — stage 1 of the implementation plan implemented

- **Authority:** the user approved the detailed stage 1 plan and its four
  decisions: a shared bridge for inherited cards, card draws through an engine
  hook, a free monthly discard card, and adviser redirects at no month cost.
- **Contract:** technical reference 0.42, sections 4.2–4.6 and 23.15;
  `docs/POLISH_IMPLEMENTATION_PLAN.md`, chapter 11.
- **Classification:** implementation (K) of approved rules; gameplay changes
  follow technical 4.2–4.6. Three additions within the decisions are recorded
  in 23.15.
- **Historical boundary:** no historical claim.
- **Evidence:** `tests/rules-turn.test.js`, `tests/polish-turn.test.js`,
  `analysis/implementation-plan/check.cjs`; `npm test` 122 of 122.
- **Status:** implemented. No dependency or scenario metadata changed.

## PL-STAGE0-FOUNDATION-2026-09-26 — stage 0 of the implementation plan implemented

- **Authority:** the user approved the detailed stage 0 plan and its four
  decisions: one state object `Q.S`, a save check in `out/html/game.js` with a
  safety net in `main` and `post_event`, stricter engine-error checks in the
  existing tests, and the inherited "Return card to hand" error left to stage 1.
- **Contract:** technical reference 0.41, sections 2.4, 19.3, 20.1 and 23.14;
  `docs/POLISH_IMPLEMENTATION_PLAN.md`, chapters 9 and 10 and appendix E.
- **Classification:** implementation (K). No gameplay rule changed; eight
  order-independent walks of the game match the previous build step by step.
- **Historical boundary:** no historical claim.
- **Evidence:** `tests/rules-foundation.test.js`, `tests/polish-foundation.test.js`,
  `analysis/implementation-plan/check.cjs`; `npm test` 97 of 97.
- **Status:** implemented. No dependency or scenario metadata changed.

## PL-IMPLEMENTATION-PLAN-2026-09-26 — implementation plan and technical decisions

- **Authority:** the user asked for a comprehensive implementation plan for
  chapter 1 and decided three questions: the rules live in a separate
  JavaScript module (option A), player-facing text is English only for now,
  and a save without a matching schema version requires a new game. The user
  asked for the plan to be written down and expanded.
- **Contract:** `docs/POLISH_IMPLEMENTATION_PLAN.md`; technical reference 0.40,
  sections 19.3, 20.1 and 20.3.
- **Classification:** project and architecture decisions (Z). No gameplay rule
  changed. The approved changes to `package.json` and `out/html/index.html`
  happen only in stage 0.
- **Historical boundary:** no historical claim. Research for the five items
  marked `TBD — historical research required` stays deferred.
- **Evidence:** `analysis/implementation-plan/check.cjs`, `results.json` and
  `REPORT.md`.
- **Status:** approved. No Dendry source, generated output, dependency or
  scenario metadata changed.

## PL-CARD-CATALOGUE-QUEUE-2026-09-26 — approved queue categories; research deferred

- **Authority:** the user accepted, unchanged, the seven event-queue categories
  that the card catalogue had inferred from technical 4.5, and asked for them
  to be written down. The user also decided that no further historical
  research is needed for now.
- **Contract:** technical reference 0.39, section 4.5, with one new 21.1 test
  row ("Kolejność kategorii wydarzeń").
- **Classification:** gameplay-rule clarification (Z). The categories only
  order events that fall due in the same month.
- **Historical boundary:** no new historical claim. Five items remain marked
  `TBD — historical research required`:
  - the PPS factions' positions on five stance cards;
  - the parties' positions on Slavic autonomy;
  - historical military posts and their scope;
  - KPP goals in strikes;
  - the May 1926 troop groupings, routes and loyalties.
  Research is deferred by the user; the game keeps the marked synthetic test
  values.
- **Evidence:** `analysis/card-catalogue/check.cjs`, `results.json` and
  `REPORT.md`.
- **Status:** approved. No Dendry source, generated output, dependency or
  scenario metadata changed.

## PL-CARD-CATALOGUE-BATCH6-2026-09-26 — approved answers for the events

- **Authority:** the user reviewed the four open questions of catalogue batch 6
  (events and sequences) and one issue found during the review: which answer
  to Piłsudski's criticism of parliament contradicts a lasting PPS line. The
  user accepted all five proposals and asked for them to be written down.
- **Contract:** technical reference 0.38, sections 10.2, 10.7, 14.5, 17.3 and
  17.15, with five new 21.1 test rows. The catalogue now has no open
  questions.
- **Classification:** gameplay-rule clarifications (Z) and test values (P):
  - the IDs `party.faction_split` (E3) and
    `society.strike_settlement_rejection` (E6), with their instance keys;
  - a mandatory answer to the parliament-criticism event;
  - the 17.3 row for `cabinet.austerity_1926` aligned with 17.13 and 17.16.4;
  - the only contradiction: supporting the criticism under the
    `parliamentarism` line (Centre +3).
- **Historical boundary:** no new historical claim. The contradiction rule
  follows the guide's documented examples of compatible stances and its
  description of the Centre (chapter 5). Content attributed to Piłsudski still
  requires a source; synthetic scenes stay P.
- **Evidence:** `analysis/card-catalogue/check.cjs`, `results.json` and
  `REPORT.md`.
- **Status:** batch 6 reviewed; all six batches are reviewed. No Dendry
  source, generated output, dependency or scenario metadata changed.

## PL-CARD-CATALOGUE-BATCH5-2026-09-26 — approved answers for the government cards

- **Authority:** the user reviewed the eight open questions of catalogue batch 5
  (government cards) and one issue found during the review: paid options with
  no effect. The user accepted all nine proposals and asked for them to be
  written down.
- **Contract:** technical reference 0.37, sections 10.6, 11.9, 12.7, 12.8,
  17.2, 17.11 and 17.12, with nine new 21.1 test rows. Catalogue batch 5 now
  has no open questions.
- **Classification:** gameplay-rule clarifications and test values (P):
  - no paid "keep", "postpone" or "leave it to the owners" options in six
    government cards;
  - the collective agreement and the hardship exemption at 0 B;
  - the costs of "expand" and "focus" benefits;
  - `government.collection` in the finance card;
  - "burden broad groups" and "money issue" from the 11.9 instruments;
  - three investment-fund variants;
  - the enterprise rescue as a credit variant;
  - investigation cost and the confirmed case as a polemic addressee;
  - no faction reaction to the secular school.
- **Historical boundary:** no new historical claim. The secular school keeps
  no faction reaction because the documentation names no PPS faction opposed
  to it; historical faction positions remain `TBD — historical research
  required`. Card 6 in 17.10 was aligned with the already approved 0.36 rule.
- **Evidence:** `analysis/card-catalogue/check.cjs`, `results.json` and
  `REPORT.md`.
- **Status:** batch 5 reviewed. No Dendry source, generated output, dependency
  or scenario metadata changed.

## PL-CARD-CATALOGUE-BATCH4-2026-09-26 — approved answers for the parliamentary cards

- **Authority:** the user reviewed the six open questions of catalogue batch 4
  (parliamentary cards) and one issue found during the review. The user
  accepted all seven proposals and asked for the documentation.
- **Contract:** technical reference 0.36, sections 6.5, 8.7, 9.8, 12.4, 16.3
  and 17.10, with seven new 21.1 test rows. Catalogue batch 4 now has no open
  questions.
- **Classification:** gameplay-rule clarifications and test values (P):
  - "keep support" only as a crisis response;
  - no paid no-effect options in the army-oversight card;
  - budget-card options mapped to the 11.9 instruments;
  - no cooldown for cards 3–5;
  - the limited oversight reform (`army=0`, +0.025, 1 B for 2 months);
  - the Left's reaction to a list without labour points;
  - the formation impasse as a state.
- **Historical boundary:** no new historical claim. The Left's reaction
  follows the guide's documented faction description (chapter 5).
- **Evidence:** `analysis/card-catalogue/check.cjs`, `results.json` and
  `REPORT.md`.
- **Status:** batch 4 reviewed. No Dendry source, generated output, dependency
  or scenario metadata changed.

## PL-CARD-CATALOGUE-BATCH3-2026-09-26 — approved answers for relations, programme, unity and advisers

- **Authority:** the user reviewed the eight open questions of catalogue batch 3
  and accepted all eight proposals. For the security assessment the user
  first considered removing it, then accepted the proposal. The user asked
  for the documentation.
- **Contract:** technical reference 0.35, sections 9.5, 10.2, 10.4.2, 10.5,
  16.8.1 and 17.2, with seven new 21.1 test rows. The party deck now lists 16
  families, because the adviser change is a separate card. Catalogue batch 3
  now has no open questions.
- **Classification:** gameplay-rule clarifications (P):
  - no paid no-effect options in the programme and unity cards;
  - postponing a faction case;
  - two compromise variants;
  - the unity card access;
  - the separate adviser card;
  - KPP contact placement and agenda identifiers;
  - the security assessment as an agenda action.
- **Historical boundary:** no new historical claim.
- **Evidence:** `analysis/card-catalogue/check.cjs`, `results.json` and
  `REPORT.md`.
- **Status:** batch 3 reviewed. No Dendry source, generated output, dependency
  or scenario metadata changed.

## PL-CARD-CATALOGUE-BATCH2-2026-09-26 — approved answers for party resources and organisations

- **Authority:** the user reviewed the ten open questions of catalogue batch 2
  (party resources and organisations), accepted all eight proposals and
  asked for the documentation.
- **Contract:** technical reference 0.34, sections 4.4, 10.5, 12.4, 13.1,
  13.3, 13.5, 14.1 and 17.2, with four new 21.1 test rows. Catalogue batch 2
  now has no open questions.
- **Classification:** gameplay-rule clarifications (P):
  - no paid no-effect options in the Organisations and Dues cards;
  - the Centre reacts to the first militarisation;
  - the Media card scope and its missing card cooldown;
  - the `union.align` identifier;
  - organisational work in the cells of any class;
  - no separate cap on cooperatives.
- **Historical boundary:** no new historical claim. The Centre's reaction to
  militarisation follows the direction of the existing Polish Milicja card in
  `source/scenes/party_affairs/reichsbanner.scene.dry` (K). Historical faction
  positions remain `TBD — historical research required`.
- **Evidence:** `analysis/card-catalogue/check.cjs`, `results.json` and
  `REPORT.md`.
- **Status:** batch 2 reviewed. No Dendry source, generated output, dependency
  or scenario metadata changed.

## PL-CARD-CATALOGUE-BATCH1-2026-09-26 — approved answers for the stance cards

- **Authority:** the user reviewed the nine open questions of catalogue batch 1
  (stance cards), accepted every proposal, chose variant A for the Bund and
  asked for the documentation.
- **Contract:** technical reference 0.33, sections 5.5, 7.6, 8.6, 10.5–10.8,
  10.10 and 16.7, with eight new 21.1 test rows. The catalogue batch 1 now has
  no open questions, and one note moved to the organisational-work card (5.7).
- **Classification:** gameplay-rule clarifications and synthetic test values
  (P):
  - the ZLN as the game's national-right addressee;
  - capital-and-land addressees from the 8.6 test ideals;
  - test ideals on the autonomy axis: ZLN −2, other minorities +1;
  - Bund trust starting at 50;
  - the Bund is not a party;
  - one dead faction reaction removed.
- **Historical boundary:** no new historical claim. Assigning the ZLN to the
  national-right pool is a game mapping. Historical party positions on
  minority autonomy and faction positions remain `TBD — historical research
  required`.
- **Evidence:** `analysis/card-catalogue/check.cjs`, `results.json` and
  `REPORT.md`.
- **Status:** batch 1 reviewed. No Dendry source, generated output, dependency
  or scenario metadata changed.

## PL-CARD-CATALOGUE-2026-09-26 — approved card catalogue and stance-card rules

- **Authority:** the user asked for a template and the first card batch, then
  approved the proposed package and asked for the catalogue to be done for
  all remaining cards.
- **Contract:** `docs/POLISH_CARD_CATALOGUE.md`, reference 0.32. It has one
  table per card: header, options and open questions. It contains only card
  and option names, not full player-facing texts. It has 69 entries in six
  batches and 45 open questions, and it is a draft awaiting the user's review.
- **Rule changes approved with it (technical 10.5, 10.10, 21.1):**
  - in the eight stance cards the current line cannot be chosen again, and
    closing the card is free;
  - test faction profile `faction_stance_profile_v1`: the Piłsudczycy reject
    `pils_influence=oppose_military_interference` and the Centre rejects
    `pils_influence=support`. The profile is built only from the guide's
    faction descriptions (chapter 5) and the reactions already written in
    technical 10.7.
- **Classification:** documentation structure plus two small gameplay-rule
  proposals approved by the user. Numbers remain P.
- **Historical boundary:** no new historical claim. Historical faction
  positions remain `TBD — historical research required`. The catalogue
  repeats only historical notes that are already in the reference with their
  source IDs.
- **Evidence:** `analysis/card-catalogue/check.cjs`, `results.json` and
  `REPORT.md` check coverage, structure, costs against 17.2, sources and
  tests.
- **Status:** approved structure; catalogue content awaits batch-by-batch
  review. No Dendry source, generated output, dependency or scenario
  metadata changed.

## PL-M19-DOCUMENT-STRUCTURE-2026-09-26 — approved documentation structure

- **Authority:** the user asked for a solution to audit M19 and approved two
  decisions: keep the history in the same files, in a clearly separated
  archive at the end; and make the card catalogue for coding the next step,
  family by family. The user then asked for the documentation.
- **Contract:** technical reference 0.31: current rules in chapters 1–22 and
  the decision archive in chapter 23. The descriptive guide has a history
  appendix. PLAN, MECHANICS_MAP, STATE_VARIABLES and TRANSITION_MATRIX start
  with "Current state"; the audit closes M19.
- **Classification:** documentation structure only. No rule, value or
  historical claim changed. Two stale sentences in current rules were
  corrected to match already approved decisions (10.9, 17.16). One archived
  link in `MECHANICS_MAP.md` now points at the current heading of technical
  17.10.
- **Historical boundary:** no new historical claim, date or citation.
- **Evidence:** `analysis/m19-document-structure/check.cjs`, `results.json`
  and `REPORT.md`:
  - structure checks;
  - an anchor check of every link into the technical reference;
  - a one-time check that every moved paragraph is preserved.
- **Status:** M19 closed in documentation. This register keeps its dated-entry
  form as the source log. No Dendry source, generated output, dependency or
  scenario metadata changed.

## PL-M18-MEMBERSHIP-APPARATUS-2026-09-26 — approved membership and apparatus rules

- **Authority:** the user asked for a solution to audit M18 and approved two
  decisions: the member index is a real, growing scale of the party, and the
  apparatus income is 0.15 R per level. The user then asked for the
  documentation.
- **Contract:** technical 0.30, 13.1, with cross-references in 17, 21.1 and
  22.24; descriptive guide chapter 4; audit M18; project registers.
- **Classification:** gameplay simplification: the target formula, the 5%
  monthly approach, the 50–150 bounds, the dues factor and the apparatus
  income. These are P values, not historical findings.
- **Historical boundary:** documenting this model adds no new historical
  claim, date or citation. The index is a relative scale; historical PPS
  membership figures remain **TBD — historical research required**.
- **Evidence:** `analysis/m18-membership-apparatus/check.cjs`,
  `results.json` and `REPORT.md`:
  - unit checks;
  - a 52-month opening comparison;
  - the 144 archived M02 runs on the robustness engine, patched in memory
    only.
- **Status:** M18 closed in documentation. No Dendry source, generated output,
  dependency or scenario metadata changed.

## PL-M17-LATE-ADVISORS-2026-09-26 — approved late-advisor and KPP path rules

- **Authority:** the user asked for a solution to audit M17 and approved two
  decisions: Próchnik and Drobner as continuation advisors, and an ordinary
  path to the KPP (contact from relation 10, then conversations). The user
  then asked for the documentation.
- **Contract:** technical 0.29, 9.5 and 10.4.3, with cross-references in 8.1,
  21.1 and 22.23; descriptive guide chapters 3 and 5; audit M17; project
  registers.
- **Classification:** gameplay simplification: the contact threshold 10 and
  the extension of ordinary conversations to the KPP. These are P values. The
  advisors' dates and profiles stay accepted game profiles, as recorded on
  10 September 2026, not new historical claims.
- **Historical boundary:** documenting this model adds no new historical
  claim, date or citation.
- **Evidence:** `analysis/m17-late-advisors/check.cjs`, `results.json` and
  `REPORT.md`: unit checks of the old and new paths, and a check that M02 does
  not use these advisors or communist cooperation.
- **Status:** M17 closed in documentation. No Dendry source, generated output,
  dependency or scenario metadata changed.

## PL-M06-OFFICE-ELECTIONS-2026-09-26 — approved office-election rules

- **Authority:** the user asked for a solution to the remaining M06
  exceptions and approved two decisions: more votes wins the final, and a
  safety net. The user then asked for the documentation. The 50/50 tie lot
  from 0.18 is unchanged.
- **Contract:** technical 0.28, 7.3 and 7.5, with cross-references in 4.5, 7.1,
  21.1 and 22.22; descriptive guide chapter 9; audit M06; project registers.
- **Classification:** gameplay simplification: the final-round rule, the
  guaranteed attendance and candidacies, and the safety net. They are not
  claims about the 1922 procedure.
- **Historical boundary:** art. 39 of the 1921 constitution (absolute majority
  of the National Assembly) is already recorded in 7.1. The detailed rules of
  the Assembly and Sejm votes, including abstentions and deputising, remain
  **TBD — historical research required**.
- **Evidence:** `analysis/m06-office-elections/check.cjs`, `results.json` and
  `REPORT.md`: unit checks, a grid of 175 finals, and a check that M02 scripts
  the 1922 offices.
- **Status:** M06 closed in documentation. No Dendry source, generated output,
  dependency or scenario metadata changed.

## PL-M16-SPLIT-RECALCULATION-2026-09-26 — approved split recalculation

- **Authority:** the user asked for a solution to audit M16 and approved the
  proposal with three decisions:
  - voters leave in the same proportion as members;
  - dissent of the remaining part falls by 20;
  - MPs stay assigned to factions until a real transfer.

  The user then asked for the documentation.
- **Contract:** technical 0.27, 10.2, with cross-references in 2.4, 10.9,
  16.8.7, 21.1 and 22.21; descriptive guide chapter 5; audit M16; project
  registers.
- **Classification:** gameplay simplification: the 40% split share, the −20
  dissent drop, the proportional voter loss and the frozen MP assignment.
  These are P values, not historical findings.
- **Historical boundary:** documenting this model adds no new historical
  claim, date or citation. Historical PPS splits and their electorates remain
  **TBD — historical research required**.
- **Evidence:** `analysis/m16-split-recalculation/check.cjs`, `results.json`
  and `REPORT.md`: unit checks on the opening party profile, and a check that
  the archived M02 run asserts dissent below 60.
- **Status:** M16 closed in documentation. No Dendry source, generated output,
  dependency or scenario metadata changed.

## PL-M15-AS-BENEFIT-2026-09-26 — approved AS benefit

- **Authority:** the user asked for a solution to audit M15 and approved the
  proposal with two decisions: option (a), better call execution plus up to
  three concurrent actions before a coup, and a +0.15 compliance bonus. The
  user then asked for the documentation.
- **Contract:** technical 0.26, 13.3 and 13.4, with cross-references in
  16.8.2, 16.8.3, 17.6, 21.1 and 22.20; descriptive guide chapters 6 and 14;
  audit M15; project registers.
- **Classification:** gameplay simplification: the +0.15 bonus, the
  three-action limit and the engine's fill order. These are P values, not
  historical findings.
- **Historical boundary:** documenting this model adds no new historical
  claim, date or citation. The historical role and strength of the Akcja
  Socjalistyczna remain **TBD — historical research required**. Early AS
  stays an approved alternative-history option, as before.
- **Evidence:** `analysis/m15-as-benefit/check.cjs`, `results.json` and
  `REPORT.md`:
  - unit checks;
  - the exact M08 enumeration at democracy 60;
  - a check that the archived M02 engine has no militia force.
- **Status:** M15 closed in documentation. No Dendry source, generated output,
  dependency or scenario metadata changed.

## PL-M13-COMMUNIST-DISCIPLINE-2026-09-25 — approved communist cooperation rules

- **Authority:** the user asked for a solution to audit M13 and approved the
  proposal with two decisions:
  - KPP discipline depends on the relation and goal fit;
  - PPS agrees the cooperation line through the existing unity-card
    compromise.

  The user then asked for the documentation.
- **Contract:** technical 0.25, 9.5 and 9.6, with cross-references in 10.5,
  17, 21.1 and 22.19; descriptive guide chapter 3; audit M13; project
  registers.
- **Classification:** gameplay simplification: the discipline formula, the
  goal-fit levels, the +15/−15 acceptance changes and the threshold 60. These
  are P values, not historical findings.
- **Historical boundary:** documenting this model adds no new historical
  claim, date or citation. The KPP's actual goals in particular strikes, such
  as those of 1923, remain **TBD — historical research required**. The German
  KPD faction rules are deliberately not adopted.
- **Evidence:** `analysis/m13-communist-discipline/check.cjs`, `results.json`
  and `REPORT.md`: unit checks, and a check that the archived M02 engine
  contains no communist cooperation.
- **Status:** M13 closed in documentation. No Dendry source, generated output,
  dependency or scenario metadata changed.

## PL-M12-STRIKE-SETTLEMENT-2026-09-25 — approved strike settlement rules

- **Authority:** the user asked for a solution to audit M12 and approved the
  proposal with two decisions:
  - the cost of continuing uses both the fund shortfall and fatigue;
  - fragility uses cabinet support and disputes.

  The user then asked for the documentation.
- **Contract:** technical 0.24, 14.4, 14.5 and 17.4, with cross-references in
  17.16, 21.1 and 22.18; descriptive guide chapter 6; audit M12; project
  registers.
- **Classification:** gameplay simplification: the consent weights, the cost
  of continuing, and the fragility formula with its base 50, the 222-seat
  majority line and the 0.5 tension weight. These are P values, not
  historical findings.
- **Historical boundary:** documenting this model adds no new historical
  claim, date or citation. The support of the scripted opening cabinets in the
  diagnostics uses the synthetic toleration assumption of M09.
- **Evidence:** `analysis/m12-strike-settlement/check.cjs`, `results.json`
  and `REPORT.md`:
  - unit checks of both formulas;
  - the 144 archived M02 runs on the robustness engine, patched in memory
    only, alone and on top of M10 and M11.
- **Status:** M12 closed in documentation. No Dendry source, generated output,
  dependency or scenario metadata changed.

## PL-M11-THREAT-PERSUASION-2026-09-25 — approved threat and persuasion rules

- **Authority:** the user asked for a solution to audit M11 and approved the
  proposal with two decisions: a choice after a refused threat (carry it out,
  or back down at a price), and a −3 relation cost for a forced concession.
  The user then asked for the documentation.
- **Contract:** technical 0.23, 9.8, with cross-references in 2.4, 8.3, 17.4,
  17.16, 21.1 and 22.17; descriptive guide chapter 9; audit M11; project
  registers.
- **Classification:** gameplay simplification: the −5 credibility for a
  withdrawn threat, the per-cabinet discount of later threats and the −3
  relation for a forced concession. These are P values, not historical
  findings.
- **Historical boundary:** documenting this model adds no new historical
  claim, date or citation. The German original's "urge against austerity"
  option (−3 relation with the partners whatever the outcome) is cited only as
  a design comparison, from `source/scenes/government_affairs/dealing_with_toleration.scene.dry`.
- **Evidence:** `analysis/m11-threat-persuasion/check.cjs`, `results.json` and
  `REPORT.md`:
  - unit checks of the 8.3 score for both options;
  - the archived M02 welfare-review cases;
  - the 144 archived M02 runs on the robustness engine, patched in memory
    only, alone and together with M10.
- **Status:** M11 closed in documentation. No Dendry source, generated output,
  dependency or scenario metadata changed.

## PL-M10-AUTHORITY-DEMOCRACY-2026-09-25 — approved authority and democracy rules

- **Authority:** the user asked for a solution to audit M10 and answered the
  proposal with three decisions:
  - democracy acts on army readiness and, a little, on coup pressure;
  - democracy may grow on its own, but only slowly;
  - the army effect is gentle.

  The user then approved the concrete numbers, including 1–3 month later M02
  attempts, and asked for the documentation.
- **Contract:** technical 0.22, 15.2, 15.3 and 16.1, with cross-references in
  2.3–2.4, 10.7, 16.2, 16.4, 16.8, 17, 20.2, 21.1 and 22.16; descriptive guide
  chapters 4 and 14; audit M10; project registers.
- **Classification:** gameplay simplification:
  - the 12-month institutional log and the +1/−2 speech entries;
  - the democracy reference point 53 and the two event terms;
  - the pressure term `0.01 × (60 − democracy)`;
  - the democracy-dependent loyalty shift (2.5 pp per 10 points, cap ±10 pp).

  These are P values, not historical statistics or findings.
- **Historical boundary:** documenting this model adds no new historical
  claim, date or citation. Whether and how democratic sentiment affected coup
  pressure and the conduct of officers and units in May 1926 remains
  **TBD — historical research required**.
- **Evidence:** `analysis/m10-authority-democracy/check.cjs`, `results.json`
  and `REPORT.md`:
  - unit checks of the log and the democracy equations;
  - a replay of the 144 archived M02 runs on the M02 robustness engine, with
    the new rules patched in memory only;
  - the exact M08 enumeration with democracy-shifted synthetic loyalties.
- **Status:** M10 closed in documentation. No Dendry source, generated output,
  dependency or scenario metadata changed.

## PL-M09-LIVING-CONDITIONS-2026-09-25 — approved economy–voter flow

- **Authority:** the user asked for a solution to audit M09, compared it with
  the German original and asked how inflation and growth are handled. On
  25 September 2026 the user decided: gentle strength, improvement at half
  strength, no extra inflation term for the middle classes, and peasants who
  react but less than other classes. The user then requested the
  documentation.
- **Contract:** technical 0.21, 5.6, with cross-references in 2.3–2.4, 5.4,
  11.6, 15.1, 17.4, 20.2, 21.1 and 22.15; descriptive guide chapters 7 and 11;
  audit M09; project registers.
- **Classification:** gameplay simplification:
  - the living-conditions index, the class sensitivities 1/0.5/0.25/0.2/0 and
    −2 points per percentage point of unemployment;
  - the monthly rates and caps, responsibility weights 1/0.5/0 and the
    share-based split;
  - the peasants' 1/5 share, which interprets the user's decision.

  These are P values, not historical statistics or findings about Polish
  voting behaviour.
- **Historical boundary:** documenting this model adds no new historical
  claim, date or citation. The worked 1923 example uses synthetic M02
  scenario traces, not historical wage or vote data. How strongly interwar
  voters of each class punished governing parties for economic conditions
  remains **TBD — historical research required**.
- **Evidence:** `analysis/m09-living-conditions/check.cjs`, `results.json`
  and `REPORT.md`: replay of the archived M02 monthly traces (seed 01, three
  parliaments × four strategies) with this flow only, plus invariant checks.
  Expert-cabinet supporters in the traces are a synthetic assumption. This is
  not an election forecast.
- **Status:** M09 closed in documentation. No Dendry source, generated output,
  dependency or scenario metadata changed.

## PL-M08-COUP-PROFILE-2026-09-24 — approved coup resolution

- **Authority:** user reviewed the M08 proposal in several explanation rounds
  and approved the simplified eight-rule model on 24 September 2026. The user
  asked for a simpler model with fewer rounds when one side is clearly stronger,
  PPS influence only when it significantly affects the fighting, no named
  guarantor, about 40–50% Piłsudski wins with a passive PPS, and no-winner
  endings rarer than victories. The user then requested the documentation.
- **Contract:** technical 0.20, 16.8, with cross-references in 16.1–16.7,
  17.15, 19.1, 21.1 and 22.14; descriptive guide chapter 14; audit M08;
  project registers.
- **Classification:** gameplay simplification and alternate-history design:
  - the round rules, three settlement offers and their actor profiles;
  - the significant-participation gate and the counterfactual concession test;
  - the `synthetic_test_v2` loyalties and the working F10+F11 effects.
  
  These are P values, not historical statistics or findings.
- **Historical boundary:** existing `PPS-MAY-1926-ROLE` supports PPS support
  for the coup and the relevance of railway workers, without deterministic
  control by party leaders. Documenting this model adds no new historical
  claim, date or citation. The following remain
  **TBD — historical research required**:
  - actual military units, strengths, loyalties and transport routes;
  - mediation attempts during the crisis;
  - candidates for a cabinet change.
  
  The offered compromises are counterfactual gameplay options, not claims that
  they were proposed in May 1926.
- **Evidence:** `analysis/m08-coup-profile/check.cjs`, `results.json` and
  `REPORT.md`: exact enumeration of 81 synthetic allegiance outcomes plus
  invariant checks. This is not a campaign simulation.
- **Status:** M08 closed in documentation. No Dendry source, generated output,
  dependency or scenario metadata changed.

## PL-M07-EXECUTION-SCOPE-2026-09-22 — approved bounded profiles

- **Authority:** user accepted the eight-part M07 proposal and requested its
  documentation: executable orders/police/redress/nominations/representation,
  limited autonomy, broad safeguards through the existing democratic reform,
  council state/federation/full political autonomy deferred to continuation.
- **Contract:** technical 0.19, 10.4.4 / 10.8 / 11.5 / 12.3–4 / 16.3 /
  17.12.1–7; both Polish guides, audit and project registers synchronized.
- **Classification:** approved gameplay scope; numerical costs/effects are
  prototype P values, not historical statistics. The +4 raw Lewica strength
  and +3 Centrum dissent specify the accepted qualitative council-line effect
  using existing faction mechanics, not a sourced historical measurement.
- **History still required:** actual military positions, candidates and legal
  appointing powers; findings in particular legal cases; autonomy territories,
  recipient authorities and population exposure. Mark missing content
  **TBD — historical research required**; synthetic profiles must be labelled.
- **No historical claim:** the proposed limited delegation law, workplace
  decision rights or a later federation/council state are not asserted to
  have occurred. No new historical citation was invented or required to adopt
  these openly alternative gameplay proposals.
- **Status:** M07 mechanics/scope closed in documentation. Game source, the
  accepted M02 diagnostic and scenario metadata remain unchanged; prototype
  balance and historical operational forces (M08) remain separate work.

## PL-M06-FINALIST-TIE — approved gameplay rule

- **Authority:** user requested random selection between the two candidates
  when their final vote is tied, in the discussion of president/speaker elections.
- **Decision:** each finalist has probability 1/2; one saved draw, unchanged vote
  totals, no extra card/month. Technical 0.18, 4.6 / 7.3 / 7.5.
- **Classification:** approved gameplay simplification, not a claim about
  historical election law. Quorum and valid candidacies remain prerequisites.
- **Scope:** resolves final ties only; other M06 deadlocks remain open.

## PL-M05-LEGISLATIVE-TIMING-2026-09-22 — approved D clarification

- **Authority:** user accepted M05's recommendation: exactly two cards,
  automatic dated procedure after D2, explicit entry into force/first payment,
  PPS authorship, financing/executor and no bypass of the one-initiative limit.
- **Decision:** technical reference 0.17, 5.4 / 7.2 / 12.2–3 / 17.15; both Polish
  guides and the audit/registers synchronized. M05 closed in documentation.
- **Classification:** the unemployment bill is a gameplay proposal. Scheduling
  at +30/+60 uses the existing legal framework already cited in 7.2; choosing
  those processing dates, same-day promulgation/entry, bounded amendment
  variants and expiry at dissolution are explicit P simplifications, not a
  reconstructed historical legislative episode. No new historical claim.
- **Balance proposal:** PPS authorship share 0.40 uses the existing scale;
  reward only once after full delivery, without stacking voting or ministry
  bonuses. Funding and payment still depend on the shared budget/authority.
- **Verification scope:** documentation coherence and numerical/calendar
  examples. Full automatic Senate processing and save/resume require future
  implementation tests; this does not claim they exist in Dendry.

## PL-M02-FINAL-TUNING-2026-09-22 — final bounded scenario correction

- **Authority:** user explicitly approved removing the May gate on +20,
  tying it to an actual Chjeno-Piast return after a stabilization or broad
  cabinet during an unresolved army dispute, and removing the additional
  relationship minima for welfare compromise.
- **Contract:** technical 0.16, 15.3 / 17.16.11; common offer score ≥60,
  feasible funding and hard conditions; +2/month, threshold 65 and other
  numbers unchanged. Scenario metadata 5, no new meter or card.
- **Evidence:** [final report](analysis/m02-robustness/REPORT.md), same existing
  suite run once after the correction. [Prior report](analysis/m02-robustness/REPORT_0_15.md)
  and `baseline-0.15.json` preserve the earlier findings and comparison data.
- **Classification:** approved gameplay simplification and prototype values,
  not new historical evidence. January 1925 main-test and June 1923 sensitivity
  onsets remain provisional; dates and duration of concrete military disputes:
  **TBD — historical research required**. No claim of one historically proven
  continuous conflict from either date.
- **Status:** M02 documentation ready for implementation. Full gameplay balance,
  hand draws, elections and historical operational forces are not validated by
  this diagnostic. Earlier source entries remain records of prior revisions.

## PL-M02-ROBUSTNESS-2026-09-22 — paired diagnostic campaigns

- **Authority:** user requested four strategies with shared draws and three
  parliaments, reporting crisis dates, refusals, execution and player influence.
- **Evidence:** `analysis/m02-robustness/REPORT.md`, `engine.cjs`,
  `negotiations.cjs`, `run.cjs`, `SUMMARY.md`, `TRACES.md`, `results.json`,
  `monthly.csv`; technical reference 17.16.10. 144 main, 216 decision-control
  and 36 army-onset runs. Prior archives preserved; 59 consent scores reproduced.
- **Classification:** game-design diagnostics, not new historical statistics.
  The 444-seat distributions, ten Piast defectors, profiles of financing demands,
  minority terms, candidate programme positions and reconstruction willingness
  are P inputs. Neutral fiscal position for Sikorski and -1 for Witos are explicit
  test profiles; they are not sourced historical preferences or newly approved
  universal actor rules. Existing legal-opening/army inputs remain controlled.
- **Result:** strategy effects survive paired comparison, but conditional May
  pressure timing does not survive the calculated cabinet chain. Baseline H
  reaches February 1927. No pressure number, rule or historical fact was altered
  to restore May. Unresolved choices are recorded in M02.
- **Limits:** planned ordinary-card access rather than full hand draws; candidate
  subset; no prediction of election results; synthetic force outcomes. No Dendry
  changes, no new source claim and no closure of M02/M06/M08/M09.

## PL-M02-PRESSURE-2026-09-22 — M02 step 3

- **Authority:** user requested event coverage first, then pressure calibration,
  allowing May 1926, earlier agreement, later attempt or prevention, with no
  threshold forced by the date. Documentation and isolated diagnostics only.
- **Historical evidence:** Włodzimierz Suleja, “Zamach majowy”, IPN, 12 May 2023,
  [article](https://przystanekhistoria.pl/pa2/teksty/100884,Zamach-majowy.html),
  accessed 21 September 2026. Describes the November 1925 warning and officer
  demonstration, and the earlier dispute over army leadership. Exact events
  and dates are summarized once in the pressure report.
- **Gameplay classification:** combining related public interventions into one
  conditional +8 impulse is P, not a measured historical quantity or evidence
  that a signed agreement was broken. No new foreign-policy mechanic. January
  1925 as army-case opening is inherited test input, not historical dating.
- **Diagnostic evidence:** `analysis/m02-pressure-calibration/check.cjs`,
  `REPORT.md`, `RESULTS.md`, `results.json`; 272 archived readings reproduced,
  20 variants, three step-2 projections, one-shot and gate checks. Keep +2/M
  and threshold 65. Technical reference 0.15 / scenario version 4.
- **Limits:** frozen cabinet/economy traces and synthetic forces; actual actor
  consent and the lifecycle of earlier disputes need integrated campaigns.
  A long-open 1923 dispute can produce an earlier attempt. Do not suppress it
  to obtain May. M02 remains partially open; no Dendry changes.

## PL-M02-POLITICAL-CHAIN-2026-09-21 — step 2

- **Authority:** user requested the complete causal political chain, including
  partner positions, PPS choices, government survival and succession after both
  Grabski proposals fail. Documentation/diagnostics; no Dendry changes.
- **Evidence:** technical 17.16.8; `analysis/m02-political-chain/check.cjs`,
  `REPORT.md`, `TRACES.md`, `results.json`. All 59 step-1 scores are reproduced;
  16 political variants use explicitly controlled macroeconomic/legal inputs.
- **Classification:** P game-design profiles, not new historical evidence.
  Earmarked-funding demands, candidate mandates, two 45-seat minority groups,
  the ten-MP land-guarantee condition, ranking scores and voting totals are
  synthetic scenario data. Do not attribute these exact motives or votes to
  historical parties. Earlier sourced cabinet chronology remains unchanged.
- **Result and limits:** two rejected programmes can lead through a real
  resignation and evaluated appointment; PPS departure can instead preserve
  Skrzynski. Economic feedback, full reputations, other unlocked candidates,
  elections and historical coup calibration remain outside these trace tests.
  New documentary contract is reference 0.14 / scenario metadata version 3.

## PL-M02-NEGOTIATIONS-2026-09-21 — step 1 calculations

- **Authority:** user requested step 1 of the M02 completion plan: calculate
  actual acceptance of four agreements under existing negotiation rules.
- **Evidence:** `analysis/m02-negotiations/REPORT.md`, `check.cjs`, `results.json`
  and `SCORES.md`; technical reference 8.3/8.6/8.8/9.7/9.8 and archived 0.13 inputs.
- **Classification:** game-design diagnostics. Grabski fiscal ideal +1 and
  candidate relations 50, Skrzynski's explicit mandate, NPR's conditional
  Economic portfolio fallback and prepared alternative offers are P test data,
  not sourced historical positions or proof of those historical coalitions.
- **Limits:** no new historical research or gameplay changes. Timing of offers,
  financial-law support, full reputations and MP declarations need integration.
  The earlier 230-vote return of Witos cannot silently restore ten defectors.

## D–G design decision — 11 September 2026

**Source:** the user's approval of one D bill with two cards and the remaining
simplified E–G proposals, with the explicit correction that E3 concerns part
of a faction, normally without an advisor departure.

**Classification:** approved gameplay simplification, not new historical
research. The unemployment-protection bill and its full/reduced benefit
profiles are a game-design initiative, not an assertion of a particular
historical bill or vote. Concrete costs/thresholds remain proposed balance.
Cabinet stabilization remains an alternate constitutional reform; it is not
presented as an already existing constitutional procedure. Existing evidence
for institutions and events below is unchanged.

The faction split scenario does not identify an invented historical splinter
party or presume that a named advisor actually left in this episode. Any
historically framed exception requires evidence; absent it, the scenario
must remain explicitly alternate history or `TBD — historical research required`.
Canonical design: technical 10.2 and 17.15; descriptive 5 and 11.

## Purpose

This register records source/claim relationships so that evidence, design
interpretation, licensing and implementation can be reviewed independently.
Unfilled templates remain research tasks, not evidence for the game.

Do not assume that an image, recording, or other media asset is covered by the
repository's MIT code licence. Record the asset's own licence, attribution,
source location, and permitted use in its entry. Preserve
`credits_images.txt` and `credits_music.txt` when implementation begins.

## Contents

1. [People](#people)
2. [Political parties and factions](#political-parties-and-factions)
3. [Elections and parliamentary composition](#elections-and-parliamentary-composition)
4. [Governments and coalitions](#governments-and-coalitions)
5. [Institutions and constitutional powers](#institutions-and-constitutional-powers)
6. [Economic statistics](#economic-statistics)
7. [Labor unions and social organizations](#labor-unions-and-social-organizations)
8. [Political violence and paramilitary organizations](#political-violence-and-paramilitary-organizations)
9. [Domestic events](#domestic-events)
10. [Foreign relations and international events](#foreign-relations-and-international-events)
11. [Regional and demographic data](#regional-and-demographic-data)
12. [Images](#images)
13. [Music and audio](#music-and-audio)

## Entry rules

- Leave unknown fields as `TBD — user historical research required.`
- Separate source evidence from design interpretation.
- Copy only the shortest exact evidence needed and always record its page or
  archive location.
- Record conflicts instead of silently selecting one account.
- Use the four classification fields to distinguish documented historical
  fact, gameplay simplification, alternate-history departure, and unresolved
  work.
- Do not mark implementation complete until the related decision in `PLAN.md`
  is approved and the cited source supports the implemented claim.

## People

### Source entry PEOPLE-TBD

- **Source ID:** TBD
- **Claim or game element supported:** TBD
- **Category:** people
- **Relevant date or period:** TBD
- **Full citation:** TBD
- **Author:** TBD
- **Publication:** TBD
- **Page number:** TBD
- **URL or archive location:** TBD
- **Date accessed:** TBD
- **Primary or secondary source:** TBD
- **Exact evidence or notes:** TBD
- **Confidence:** TBD
- **Conflicting sources:** TBD
- **Intended gameplay use:** TBD
- **Historical fact:** TBD
- **Gameplay simplification:** TBD
- **Alternate-history departure:** TBD
- **Licensing or attribution requirements:** TBD
- **Implementation status:** TBD
- **Related mechanic, variable and source file:** TBD

## Political parties and factions

### Source entry PPS-DESIGN-TBD

- **Source ID:** PPS-DESIGN-TBD
- **Claim or game element supported:** PPS player identity, approved Polish
  opening-party support matrix, and implemented Centrum/Lewica/Piłsudczycy faction
  model.
- **Category:** political parties and factions
- **Relevant date or period:** January 1922 onward
- **Full citation:** TBD — user historical research required.
- **Author:** TBD
- **Publication:** TBD
- **Page number:** TBD
- **URL or archive location:** TBD
- **Date accessed:** TBD
- **Primary or secondary source:** TBD
- **Exact evidence or notes:** No historical source is recorded yet. The
  implemented gameplay matrix covers KPP, PPS, NPR, PSL Wyzwolenie, PSL Piast,
  PSChD, ZLN, Blok Mniejszości Narodowych and Inne across all seven population
  groups. The eight user-supplied named-party values are proportionally scaled
  so Inne receives 8% per row and 12% among Chłopi. The implemented faction
  opening is Centrum 50/0 dissent, Lewica 15/20, and Piłsudczycy 35/5, with
  60-dissent consequence designs.
- **Confidence:** Historical confidence TBD; implementation confidence applies
  only to the user-approved gameplay values.
- **Conflicting sources:** TBD
- **Intended gameplay use:** Opening polling/elections, campaigning,
  relationships, first-cycle coalitions, and the active faction/split slice.
- **Historical fact:** **TBD — historical research required.**
- **Gameplay simplification:** Active elections use semantic Polish IDs. A
  narrow compatibility map carries inherited `spd`, `kpd`, `dvp`, and `dnvp`
  support deltas into PPS, KPP, PSChD and ZLN. A separate bridge transfers
  inherited German card faction deltas into the three active PPS currents;
  this is not a historical equivalence. The active adviser roster is now
  Polish, while most dated content remains temporary baseline material.
- **Alternate-history departure:** TBD
- **Licensing or attribution requirements:** None identified for design text;
  future source requirements TBD.
- **Implementation status:** Nine-party opening matrix, direct campaigning,
  initial relationships, first-election coalition shell, three-faction model,
  fourteen-person PPS adviser pool, and immediate 60-dissent consequences
  implemented. Later parties and historically conditioned successor formation
  remain planned.
- **Related mechanic, variable and source file:** `parties`, semantic
  `<class>_<party>` families, `legacy_party_map`, relationship and coalition
  fields, `factions`, `source/scenes/root.scene.dry`, status, Library,
  campaigning, relationships, elections, and future faction/adviser/split
  scenes.

### Source entry PPS-ADVISERS-USER-DESIGN

- **Source ID:** PPS-ADVISERS-USER-DESIGN
- **Claim or game element supported:** Approved playable PPS adviser pool,
  faction assignments, entry/departure schedule, named split departures and
  action directions.
- **Category:** party leadership and factions
- **Relevant date or period:** January 1922 onward
- **Full citation:** User-supplied gameplay design in the project conversation;
  no external historical source supplied.
- **Author:** Project owner
- **Publication:** Project design decision
- **Page number:** Not applicable
- **URL or archive location:** Not applicable
- **Date accessed:** 31 August 2026
- **Exact claim or evidence extracted:** Fourteen advisers are assigned to
  Centrum, Lewica or Piłsudczycy; Daszyński, Pużak and Perl are the opening
  active team; Próchnik and Drobner enter in 1928 and Dubois in 1930; Perl
  leaves in April 1927 and Daszyński in 1931; named faction-split departures
  follow the approved matrix and apply only after a person's entry date.
- **Confidence:** High as an approved gameplay specification; historical
  confidence **TBD — historical research required**.
- **Conflicting sources:** Not investigated.
- **Intended gameplay use:** Active adviser roster, leadership changes,
  cooldown actions, date gating and faction-split consequences.
- **Historical fact:** **TBD — historical research required.** The roster,
  dates, roles and split behavior must not be cited as established history from
  this entry alone.
- **Gameplay simplification:** Three active slots; a shared six-month cooldown;
  first appointment gives +5 faction strength; dismissal gives +5 faction
  dissent; reappointment gives no repeated strength bonus. The year-only 1931
  Daszyński departure is provisionally applied in January.
- **Alternate-history departure:** Adviser availability after faction splits
  follows the approved gameplay matrix; successor parties are not yet formed.
- **Licensing or attribution requirements:** None for the supplied design text;
  future portrait assets require separate licensing review.
- **Implementation status:** Implemented. Actions needing Centrolew, Sanacja,
  PPS-dFR, municipal government, a Polish economic programme or formal PPS–KPP
  joint action remain explicitly planned.
- **Related mechanic, variable and source file:** Fourteen semantic adviser
  flags, `*_appointed_once`, `*_left_adviser_pool`, `n_advisors`,
  `advisor_action_timer`, `source/scenes/advisors/`, leadership management,
  `post_event`, and the three PPS split scenes.

### Source entry PARTY-TBD

- **Source ID:** TBD
- **Claim or game element supported:** TBD
- **Category:** political parties and factions
- **Relevant date or period:** TBD
- **Full citation:** TBD
- **Author:** TBD
- **Publication:** TBD
- **Page number:** TBD
- **URL or archive location:** TBD
- **Date accessed:** TBD
- **Primary or secondary source:** TBD
- **Exact evidence or notes:** TBD
- **Confidence:** TBD
- **Conflicting sources:** TBD
- **Intended gameplay use:** TBD
- **Historical fact:** TBD
- **Gameplay simplification:** TBD
- **Alternate-history departure:** TBD
- **Licensing or attribution requirements:** TBD
- **Implementation status:** TBD
- **Related mechanic, variable and source file:** TBD

## Elections and parliamentary composition

### Source entry SU-1922-AUGUST-COMPOSITION

- **Source ID:** SU-1922-AUGUST-COMPOSITION
- **Claim or game element supported:** Dated outgoing Legislative Sejm
  composition for comparison with the game's opening parliamentary projection.
- **Category:** elections and parliamentary composition
- **Relevant date or period:** August 1922, before the November election;
  not a verified January 1922 opening roster.
- **Full citation:** Contentplus.pl, "Struktura polityczna Sejmu Ustawodawczego
  w latach 1919–1922", in ZPE, "Na drodze ku stabilizacji. Sejm Ustawodawczy
  1919–1922 i uchwalenie małej konstytucji", section "Schemat", undated;
  based on Piotr A. Tusiński, *Sejm Ustawodawczy Rzeczypospolitej Polskiej
  1919–1922*, Warszawa 2019. The underlying book was not inspected.
- **Author:** Contentplus.pl, using Tusiński's data.
- **Publication:** Zintegrowana Platforma Edukacyjna (ZPE).
- **Page number:** HTML timeline entry "Sierpień 1922".
- **URL or archive location:** https://zpe.gov.pl/a/schemat/D7Hnd95fX
- **Date accessed:** 2026-09-02
- **Primary or secondary source:** Secondary educational compilation.
- **Exact evidence or notes:** August total: 432. Selected club counts:

  | Source grouping | Deputies |
  | --- | ---: |
  | Communist parliamentary faction | 2 |
  | Socialist parliamentary group (PPS) | 34 |
  | National workers' group, labelled NZR by ZPE | 21 |
  | PSL Wyzwolenie | 24 |
  | PSL Piast | 96 |
  | Narodowo-Chrześcijański Klub Robotniczy | 26 |
  | ZLN | 81 |
  | Jewish deputies | 10 |
  | German deputies | 7 |

- **Confidence:** Medium-high for this dated secondary-source snapshot;
  exact January membership and party-to-club mappings need further research.
- **Conflicting sources:** ZPE's national-workers label is NZR, whereas the
  [July 1922 table on Polish Wikipedia](https://pl.wikipedia.org/wiki/Sejm_Ustawodawczy_(1919%E2%80%931922))
  labels the 21-member group NPR. That table contains incorrect percentages,
  including 10.4% beside 34 socialist deputies; calculate shares independently.
  ZPE separately reports 431 deputies in November, with changed club sizes.
  Do not combine those dates or treat either as the January roster.
- **Intended gameplay use:** Evidence behind the approved opening approximation;
  see `OPENING-1922-DESIGN`. The historical counts in this entry remain unchanged.
- **Historical fact:** Dated club counts reported above; shares calculated as
  deputies / 432, so PPS is 7.87% and PSL Piast 22.22%.
- **Gameplay simplification:** Mapping the national-workers group to `npr`,
  NChKR to `pschd`, and 17 separate minority deputies to `minorities_bloc`
  requires explicit distinctions between parties, clubs and electoral alliances.
  Under those provisional groupings, the unrepresented remainder is 131
  deputies (30.32%); this is our arithmetic aggregation, not a historical party.
- **Alternate-history departure:** None established by this research.
- **Unresolved research question:** Exact January 1922 roster and vacancies;
  individual club memberships; treatment of substantial parties outside our roster.
- **Licensing or attribution requirements:** Timeline credits Contentplus.pl
  and CC BY-SA 3.0. No image or timeline asset copied into the game.
- **Implementation status:** A separate 444-MP approximation is now approved and
  implemented. That approval does not make these August counts a January roster.
- **Related mechanic, variable and source file:** Opening `<party>_r` values in
  `source/scenes/root.scene.dry`; derived from `opening_sejm_seats`, not polling.

### Source entry OPENING-1922-DESIGN

- **Source ID / category:** OPENING-1922-DESIGN; user-approved gameplay design,
  not an independent historical source.
- **Evidence and date:** User approval in this task, 2026-09-02. Normalize the
  supplied August percentages (0.5/7.9/4.9/5.6/22.2/6.0/18.8/3.9/30.3;
  total 100.1%) and allocate 444 whole MPs by largest remainder.
- **Implemented values:** KPP 2, PPS 35, NPR 22, PSL Wyzwolenie 25, PSL Piast 99,
  PSChD 27, ZLN 83, minority deputies 17, Inne 134. Polls remain independent.
- **Historical fact:** `SU-1922-AUGUST-COMPOSITION` records a different chamber
  size and date. Neither 444 MPs in January nor this exact allocation is asserted
  as a historical reconstruction. Existing KPP naming remains an approved
  temporary convention; see `KPRP-KPP-NAME-1925`.
- **Gameplay simplification:** Use these August-derived proportions from January;
  aggregate minority deputies without claiming a single January BMN club;
  ten stable portfolio categories, including combined Public Works /
  Communications; PPS external toleration with no cabinet seats.
- **Superseded in stage 3 (26 September 2026):** the game now has nine
  portfolios, and public works belong to Labour (technical 8.5, 20.1.1); see
  `PL-STAGE3-GOVERNMENT-2026-09-26`.
- **Unresolved historical research:** Precise January PPS parliamentary stance
  and voting practice remain **TBD — historical research required**. Approving
  toleration as an initial game state does not establish a historical agreement.
- **Superseded in 1.63 (5 December 2026):** a new game opens in July 1922 with
  the cabinet of Julian Nowak and PPS outside it, without toleration or any
  agreement (see `PL-1922-CABINET-CRISIS`). The August-derived Sejm of 444 MPs
  is kept from July; the toleration of Ponikowski remains only in games saved
  before 1.63.
- **Alternate history / chronology:** The initial opening-only limit has been
  superseded by `SEJM-1922-ELECTION-DESIGN`: November elections are implemented.
  December presidential transition and researched successor cabinets remain
  planned. Retaining May 1928 as the next election or an opening cabinet beyond
  its historical term is a development limitation, not history.
- **Implementation:** `source/scenes/root.scene.dry`,
  `source/scenes/polish_opening_state.scene.dry`, status/Library and authority
  guards; acceptance and portfolio list in `PLAN.md` section 2.
- **Rights:** No media copied. Existing image/music credits remain unchanged;
  code's MIT licence does not automatically cover media or cited editions.

### Source entry SU-CHADECJA-CLUB

- **Source ID:** SU-CHADECJA-CLUB
- **Claim or game element supported:** Historical identity of the parliamentary
  group used for a cautious comparison with the code's `pschd` entry.
- **Category:** elections and parliamentary composition
- **Relevant date or period:** Legislative Sejm constitutional debates, 1919–1921.
- **Full citation:** Paweł Magiera, "Kwestia kwalifikacji narodowych i wyznaniowych
  Prezydenta RP w polskiej debacie ustrojowej i pracach konstytucyjnych Sejmu
  Ustawodawczego z lat 1919–1921", in *Polska niepodległa 1918–2018. Księga
  rocznicowa z okazji 100 rocznicy odzyskania niepodległości*, Warszawa:
  Think & Make, 2018, p. 261, ISBN 978-83-950934-0-1.
- **Author:** Paweł Magiera.
- **Publication:** Think & Make anniversary collection.
- **Page number:** Printed p. 261, PDF page 261 (zero-based index 260).
- **URL or archive location:** https://think-make.pl/wp-content/uploads/2020/10/Polska-niepodleg%C5%82a-1918-%E2%80%93-2018-Ksi%C4%99ga-rocznicowa-z-okazji.pdf
- **Date accessed:** 2026-09-02
- **Primary or secondary source:** Secondary scholarly chapter.
- **Exact evidence or notes:** Identifies NChKR as the parliamentary
  representation of Christian democracy and identifies the party created in
  May 1920 as Chrześcijańsko-Narodowe Stronnictwo Pracy.
- **Confidence:** High for the identification stated by the source.
- **Conflicting sources:** None identified for this narrow claim.
- **Intended gameplay use:** Explain the historical club behind a PSChD comparison.
- **Historical fact:** NChKR represented Christian democracy in the cited debates.
- **Gameplay simplification:** Using the persistent `pschd` ID for this club
  does not establish that the club and later party name are interchangeable.
- **Alternate-history departure:** None.
- **Unresolved research question:** Exact date-dependent party names and roster.
- **Licensing or attribution requirements:** Publication reserves copyright;
  only a short factual paraphrase and citation are recorded.
- **Implementation status:** Research only.
- **Related mechanic, variable and source file:** `pschd_r` in
  `source/scenes/root.scene.dry`.

### Source entry BMN-1922-ELECTORAL-ALLIANCE

- **Source ID:** BMN-1922-ELECTORAL-ALLIANCE
- **Claim or game element supported:** Distinguish the 1922 minority electoral
  alliance from separate minority parliamentary clubs in the outgoing Sejm.
- **Category:** elections and parliamentary composition
- **Relevant date or period:** August 1922 election preparations.
- **Full citation:** "Blok mniejszości narodowych", *Tydzień Polski*, no. 35,
  Warszawa, 26 August 1922, p. 7.
- **Author:** Unsigned news item.
- **Publication:** Tydzień Polski.
- **Page number:** Printed p. 7, PDF page 7 (zero-based index 6).
- **URL or archive location:** https://rcin.org.pl/Content/190916/PDF/WA248_211888_P-II-175_tydz-polski-1922-35_o.pdf
- **Date accessed:** 2026-09-02
- **Primary or secondary source:** Primary contemporary newspaper report.
- **Exact evidence or notes:** Reports an agreement of minority representatives
  in Warsaw on 17 August and reproduces a declaration creating a joint
  electoral committee. Existing Jewish and German deputies attended.
- **Confidence:** High that this report distinguishes an electoral committee
  from the sitting parliamentary representation.
- **Conflicting sources:** Some retrospective accounts date the alliance to
  earlier August. This entry establishes the reported agreement, not a definitive
  first foundation date.
- **Intended gameplay use:** Avoid describing 17 minority deputies as a single
  historical BMN parliamentary club, or backdating the electoral alliance to January.
- **Historical fact:** Contemporary evidence of an August electoral agreement.
- **Gameplay simplification:** Combining separate minority clubs into one
  `minorities_bloc_r` would be an explicit game abstraction.
- **Alternate-history departure:** A January electoral alliance would require
  separate historical evidence or an approved alternate-history premise.
- **Unresolved research question:** Precise foundation chronology and the
  affiliation of each sitting minority deputy to the electoral alliance.
- **Licensing or attribution requirements:** No facsimile or asset copied;
  citation does not establish reuse rights for the archive's images.
- **Implementation status:** Research only.
- **Related mechanic, variable and source file:** `minorities_bloc_r` and
  `party_names` in `source/scenes/root.scene.dry`.

### Source entry KPRP-KPP-NAME-1925

- **Source ID:** KPRP-KPP-NAME-1925
- **Claim or game element supported:** Date-dependent communist party name.
- **Category:** elections and parliamentary composition
- **Relevant date or period:** 1922 and the 1925 renaming.
- **Full citation:** Instytut Pamięci Narodowej, "ul. Leszczyńskiego Juliana",
  archived historical biographical notice, undated.
- **Author:** Institutional; individual author not identified.
- **Publication:** IPN archive.
- **Page number:** HTML paragraph about the third KPRP congress.
- **URL or archive location:** https://archiwum.ipn.gov.pl/pl/upamietnianie/dekomunizacja/zmiany-nazw-ulic/nazwy-ulic/nazwy-do-zmiany/37008%2Cul-Leszczynskiego-Juliana.html
- **Date accessed:** 2026-09-02
- **Primary or secondary source:** Secondary institutional account.
- **Exact evidence or notes:** Dates the change from Komunistyczna Partia
  Robotnicza Polski (KPRP) to Komunistyczna Partia Polski (KPP) to 1925.
- **Confidence:** High for this narrow naming chronology.
- **Conflicting sources:** None identified for the renaming year.
- **Intended gameplay use:** Separate a stable internal ID from a historical label.
- **Historical fact:** The 1922 party name was KPRP; KPP followed in 1925.
- **Gameplay simplification:** The code currently uses `kpp` and displays KPP
  throughout the opening model.
- **Alternate-history departure:** None inferred from an internal variable name.
- **Unresolved research question:** Date-dependent display implementation remains
  a future decision; this source is not evidence for parliamentary seat counts.
- **Licensing or attribution requirements:** Factual paraphrase only; no media reuse.
- **Implementation status:** Research only.
- **Related mechanic, variable and source file:** `party_names.kpp` in
  `source/scenes/root.scene.dry`.

### Source entry SEJM-1922-ELECTION-DESIGN

- **Category / evidence:** User-approved November election gameplay design,
  approved 2 September 2026; implementation checked 3 September 2026. Not an
  independent historical source or a recreation of the legal allocation system.
- **Historical anchors:**
  - [Decree of 18 August 1922, Dz.U. 1922 nr 66 poz. 593](https://eli.gov.pl/api/acts/DU/1922/593/text/O/D19220593.pdf),
    first page: Sejm voting on **5 November 1922**, Senate on 12 November.
  - [Sejm electoral law of 28 July 1922, Dz.U. 1922 nr 66 poz. 590](https://eli.gov.pl/api/acts/DU/1922/590/text.html),
    art. 9: **444 MPs**, comprising 372 district-list and 72 national-list seats.
  - Accessed 3 September 2026; primary legal sources, high confidence for these
    specific dates/counts. The implemented heuristic does **not** reproduce
    those two historical allocation tiers.
- **Approved calibrated design:** The user confirms the national multiplier
  curve is already calibrated: <2% ×0.25; 2–<5 ×0.55; 5–<10 ×0.85;
  10–<15 ×1.025; 15–<25 ×1.10; 25%+ ×1.25. Calibration is resolved for this
  slice; no new independent empirical calibration is claimed here.
- **Approved simplifications:** Normalize weighted lists and allocate 444 whole
  MPs by largest remainder. Other consists of anonymous 2% lists plus a smaller
  remainder preserving its total. Geographic concentration is deliberately out
  of scope, not an outstanding implementation obligation. First-election ChZJN
  combines only ZLN + PSChD, then divides its seats by their election-time
  support; this is the approved internal attribution, not a historical club
  reconstruction. The parties remain separate after the election.
- **Timing / authority simplifications:** Election and minimal government choice
  finish within November without extra monthly actions. A strict majority is
  223 of 444 for these gameplay options, not a claim that every historical vote
  required 223. No named successor cabinet or general Senate is invented.
  Portfolios stay unallocated and approved German executive/confidence and
  toleration routes remain guarded; generic welfare stays labelled legacy. The
  separately approved December presidency is recorded below.
- **Alternate history:** Results follow the player's changed support, not fixed
  historical national results. Parliamentary snapshots and votes remain distinct.
- **Implemented:** `source/scenes/sejm_election.scene.dry`,
  `source/scenes/sejm_election_result.scene.dry`,
  `source/scenes/polish_opening_state.scene.dry`, six Polish government choices
  in `source/scenes/events/election_1928.scene.dry`, status/Library, and
  `tests/sejm-election.test.js`.
- **Still unresolved:** Successor cabinets, later presidential elections and
  subsequent Polish parliamentary chronology: **TBD — historical research required**.
  Temporary May 1928 scheduling and later legacy rules remain visibly labelled.
- **Superseded in stage 2 (26 September 2026):** the next election follows the
  legal calendar of technical 7.4 (19 February 1928, a game calendar), and its
  certified result ends the chapter; see `PL-STAGE2-INSTITUTIONS-2026-09-26`.
- **Superseded in stage 3 (26 September 2026):** successor cabinets are formed
  by negotiation (P) instead of six fixed options; the historical chronology
  enters only through the candidate windows of `PL-1922-1926-CABINETS`; see
  `PL-STAGE3-GOVERNMENT-2026-09-26`.
- **Rights:** No media imported; image/music credits preserved. The repository's
  MIT code licence does not automatically cover media assets or cited editions.

### Source entry PRESIDENCY-1922-SEQUENCE

- **Category / evidence:** December 1922 presidency, National Assembly,
  constitutional authority, assassination and user-approved gameplay compression.
- **Constitutional primary source:** [Constitution of 17 March 1921, Chapter III](https://biblioteka.sejm.gov.pl/tek01/txt/kpol/1921a-r3.html),
  arts. 39–46 and 54: election for seven years by an absolute majority of the
  Sejm and Senate assembled as the National Assembly; countersignature for
  governmental acts; appointment of the prime minister and ministers on the
  prime minister's proposal; presidential oath. [Chapter II](https://biblioteka.sejm.gov.pl/tek01/txt/kpol/1921a-r2.html),
  arts. 26 and 35–36, establishes the Senate relationship, promulgation of laws
  and the qualified Senate consent required for presidential dissolution of the
  Sejm. Official Sejm Library transcription; accessed 3 September 2026.
- **Senate evidence:** Senate of the Republic, [resolution/history of the first Senate](https://www.senat.gov.pl/download/gfx/senat/pl/senatuchwaly/3472/plik/658uch.pdf):
  the first Senate comprised 111 members. Official institutional source;
  accessed 3 September 2026.
- **Ballots and candidates:** Zintegrowana Platforma Edukacyjna,
  [1922 election tables](https://zpe.gov.pl/a/schemat/DKdwB9T3l), records the five
  first-election candidates and the ballot progression, including the final
  Narutowicz 289 / Zamoyski 227 result and 29 blank ballots, and the 20 December
  Wojciechowski 298 / Morawski 221 result. Secondary educational compilation;
  accessed 3 September 2026.
- **Office chronology:** The [official President of Poland account of Narutowicz](https://www.prezydent.pl/aktualnosci/wydarzenia/prezydent-upamietnil-gabriela-narutowicza,62492)
  records his presidency and assassination on 16 December. The
  [official Wojciechowski commemoration](https://www.prezydent.pl/aktualnosci/wydarzenia/100-lecia-wyboru-stanislawa-wojciechowskiego-na-prezydenta-%2C62582)
  records his election on 20 December. Official institutional secondary
  accounts; accessed 3 September 2026. The game records Narutowicz's oath on
  11 December and the Piłsudski transfer on 14 December from the cited Sejm and
  official transition accounts reviewed for this slice.
- **Party support in the final ballots:** The first final ballot is summarized
  as PSL Wyzwolenie, PPS, most of PSL Piast, the minority bloc and part of NPR
  for Narutowicz; ZLN/PSChD and other right parliamentarians for Zamoyski. The
  second records PSL Piast, PSL Wyzwolenie, PPS, NPR and the minority bloc for
  Wojciechowski; the right for Morawski. This is a broad club-level display, not
  a claim that every member voted with a party whip. Supporting secondary
  discussion: Marek Białokur, [“Dlaczego Gabriel Narutowicz został prezydentem...”](https://eks.uwr.edu.pl/wp-content/uploads/sites/198/2024/01/01_01_M_Bialokur_Dlaczego_Gabriel_Narutowicz_zostal_prezydentem.pdf),
  and the 1922 succession discussion in [Eunomia 2(95)/2018](https://www.ojs.akademiarac.edu.pl/index.php/eunomia/article/download/37/35/),
  accessed 3 September 2026.
- **PPS response:** Krzysztof Kawalec, IPN,
  [“Śmierć prezydenta”](https://ipn.gov.pl/pl/historia-z-ipn/138478%2CKrzysztof-Kawalec-Smierc-prezydenta.html),
  describes Daszyński stopping contemplated violent reprisals. This supports the
  unavailable armed-reprisal route; it does not turn lawful prosecution into
  armed retaliation. Secondary institutional account; accessed 3 September 2026.
- **Historical fact:** The constitutional rules, candidates, fixed ballot
  totals, office transfers, assassination and Wojciechowski succession above.
  Historically, Marshal of the Sejm Maciej Rataj briefly exercised presidential
  duties after Narutowicz's death; the game does not deny that fact.
- **Approved gameplay simplifications:** Derive a temporary 111-seat Senate in
  the same party proportions as the game's current 444-seat Sejm; show only the
  final ballots; keep both winners fixed; omit Rataj's acting interlude from
  playable state; preserve the selected government and all portfolios; record
  PPS nominations/response without numerical effects.
- **Alternate-history handling:** If Daszyński has already left PPS through the
  implemented Centrum crisis, PPS has no first-election candidate. This changes
  the nomination record but not the approved fixed winner. Other alternative
  presidents and their consequences are planned, not implemented.
- **Implementation status:** Implemented bounded slice. Later presidential
  elections, actual Senate composition and powers as a general mechanic,
  successor cabinets and variable results remain **TBD — historical research
  and design required**.
- **Superseded in stage 2 (26 September 2026):** the fixed winners and ballots
  are no longer the game result. The game counts both December elections from
  the recorded Assembly with the approved test profile, keeps the historical
  ballots as a labelled Library note, records the elected Marshal as acting
  President after the assassination, and follows the assassination branch only
  when Narutowicz is elected. See `PL-STAGE2-INSTITUTIONS-2026-09-26`.
- **Related mechanic, variable and source file:** `polish_presidency`,
  `polish_presidential_pending`, `head_of_state_*`;
  `source/scenes/polish_presidential_sequence.scene.dry`, routing and UI helpers,
  and `tests/polish-presidential-sequence.test.js`.
- **Rights:** Facts are paraphrased and linked; no source media was imported.
  Image/music credits are preserved, and the code's MIT licence does not extend
  automatically to cited publications or media assets.

### Source entry ELECTION-TBD

- **Source ID:** TBD
- **Claim or game element supported:** TBD
- **Category:** elections and parliamentary composition
- **Relevant date or period:** TBD
- **Full citation:** TBD
- **Author:** TBD
- **Publication:** TBD
- **Page number:** TBD
- **URL or archive location:** TBD
- **Date accessed:** TBD
- **Primary or secondary source:** TBD
- **Exact evidence or notes:** TBD
- **Confidence:** TBD
- **Conflicting sources:** TBD
- **Intended gameplay use:** TBD
- **Historical fact:** TBD
- **Gameplay simplification:** TBD
- **Alternate-history departure:** TBD
- **Licensing or attribution requirements:** TBD
- **Implementation status:** TBD
- **Related mechanic, variable and source file:** TBD

## Governments and coalitions

### Source entry PONIKOWSKI-FIRST-CABINET

- **Source ID / category:** PONIKOWSKI-FIRST-CABINET; opening government and
  ministry terminology.
- **Citation:** Marek Kornat and Patryk Tomaszewski (eds.), *Protokoły posiedzeń
  Rady Ministrów Rzeczypospolitej Polskiej 1918–1923*, vol. VIII, *Pierwszy
  gabinet Antoniego Ponikowskiego, 19 września 1921 – 5 marca 1922*, Warszawa:
  Instytut Historii PAN, 2022, ISBN 978-83-66911-28-4.
- **Source / access:** [RCIN edition](https://rcin.org.pl/ihpan/Content/239864/WA303_276186_II15098-8_Kornat-Tomaszewski.pdf),
  accessed 2026-09-02; published primary cabinet records with scholarly editing.
- **Evidence:** Volume chronology places Ponikowski's first cabinet in January
  1922. Printed p. 657 (PDF page 656) lists departments including separate
  railways, public works, posts, education, health and labour.
- **Confidence / limits:** High for cabinet identity/period and that department
  list; it is not evidence for exactly ten ministries or a PPS toleration pact.
- **Administrative character:** Piotr A. Tusiński's study of parliamentarians
  in interwar cabinets, *Przegląd Sejmowy* 6(131)/2015,
  [p. 115](https://orka.sejm.gov.pl/przeglad.nsf/0/D519E888835B02D1C1257F460042BC5B/%24File/ps131.pdf)
  describes extensive administrative experience among Ponikowski's ministers
  and department heads, while also identifying parliamentary members. This
  supports “predominantly expert/administrative,” not “all personally non-party.”
  Secondary scholarly evidence, accessed 2026-09-02; no inference about PPS
  toleration follows from that classification.
- **Support in the Sejm (added 24 October 2026, Z — 0.83):** Wikipedia (pl), "Pierwszy rząd Antoniego Ponikowskiego" (https://pl.wikipedia.org/wiki/Pierwszy_rząd_Antoniego_Ponikowskiego, accessed 2026-10-24): appointed by the Naczelnik on 19 IX 1921 after the resignation of Witos, the mission given on 16 IX to Ponikowski, rector of the Warsaw Polytechnic, who meant a "rząd bezpartyjny i fachowy"; without a majority in the Sejm, it rested on the centre and above all on the toleration of the left parties, who feared a National Democratic government, and on the backing of Piłsudski; it resigned on 5 III 1922 over the act of union of the Wilno region. Secondary, medium confidence; used in the opening page of the game.
- **Gameplay use:** Opening PM and cautious Polish portfolio terminology.
  The ten-category display is the approved aggregation in `OPENING-1922-DESIGN`;
  no personal minister roster is implemented. Later cabinets remain planned.
- **Related files:** `source/scenes/root.scene.dry`,
  `source/scenes/library.scene.dry`, `source/scenes/status.scene.dry`.
- **Rights:** Citation/paraphrase only; no page facsimile or media imported.

### Source entry POLISH-COALITION-DESIGN-TBD

- **Source ID:** POLISH-COALITION-DESIGN-TBD
- **Claim or game element supported:** First-cycle Polish coalition and
  toleration shell.
- **Category:** governments and coalitions
- **Relevant date or period:** Opening electoral cycle; exact historical date TBD
- **Full citation:** TBD — user historical research required.
- **Author:** TBD
- **Publication:** TBD
- **Page number:** TBD
- **URL or archive location:** TBD
- **Date accessed:** TBD
- **Primary or secondary source:** TBD
- **Exact evidence or notes:** User-approved gameplay combinations are Koalicja
  Lewicy (PPS + PSL Wyzwolenie + Minorities Bloc), centre-left (PPS + both PSL
  parties + NPR), Chjeno-Piast (ZLN + PSChD + PSL Piast), and a PPS–PSL
  Wyzwolenie minority government externally tolerated by the Minorities Bloc.
- **Confidence:** Historical confidence TBD; implementation confidence applies
  only to the approved gameplay rules.
- **Conflicting sources:** TBD
- **Intended gameplay use:** First election and government-state setup.
- **Historical fact:** **TBD — historical research required.** The implemented
  formulas and placeholder leadership must not be cited as historical fact.
- **Gameplay simplification:** Exact 444-seat allocation now replaces the old
  percentage proxy; the approved government threshold is 223 MPs. Named
  ministers and portfolio allocation are deliberately left TBD. External
  minority toleration does not imply cabinet membership.
- **Alternate-history departure:** Depends on election results and player choice.
- **Licensing or attribution requirements:** None identified for design text.
- **Implementation status:** Minimal choices implemented in the November 1922
  election and reused during temporary legacy continuation.
  Centrolew, Sanacja, broad coalition/fronts, democratic classification and
  crisis rules remain planned.
- **Related mechanic, variable and source file:** Polish `_r` fields,
  relationship values, coalition totals and flags in
  `source/scenes/events/election_1928.scene.dry`.

### Source entry GOVERNMENT-TBD

- **Source ID:** TBD
- **Claim or game element supported:** TBD
- **Category:** governments and coalitions
- **Relevant date or period:** TBD
- **Full citation:** TBD
- **Author:** TBD
- **Publication:** TBD
- **Page number:** TBD
- **URL or archive location:** TBD
- **Date accessed:** TBD
- **Primary or secondary source:** TBD
- **Exact evidence or notes:** TBD
- **Confidence:** TBD
- **Conflicting sources:** TBD
- **Intended gameplay use:** TBD
- **Historical fact:** TBD
- **Gameplay simplification:** TBD
- **Alternate-history departure:** TBD
- **Licensing or attribution requirements:** TBD
- **Implementation status:** TBD
- **Related mechanic, variable and source file:** TBD

## Institutions and constitutional powers

### Source entry OPENING-CONSTITUTION-1922

- **Source ID / category:** OPENING-CONSTITUTION-1922; institutional opening
  and transitional constitutional arrangements.
- **Primary sources:**
  - [Sejm resolution of 20 February 1919](https://libr.sejm.gov.pl/tek01/txt/kpol/1919.html),
    Dz.Pr.P.P. 1919 nr 19 poz. 226: Piłsudski entrusted with Naczelnik Państwa.
  - [Transitional Act of 18 May 1921](https://eli.gov.pl/api/acts/DU/1921/268/text/O/D19210268.pdf),
    Dz.U. 1921 nr 44 poz. 268, arts. 1–4: continuing Sejm Ustawodawczy and
    Naczelnik powers until the new institutions take office.
  - March Constitution, Dz.U. 1921 nr 44 poz. 267:
    [art. 11](https://biblioteka.sejm.gov.pl/tek01/txt/kpol/1921a-r2.html)
    gives the Sejm a five-year term from its opening;
    [art. 39](https://biblioteka.sejm.gov.pl/tek01/txt/kpol/1921a-r3.html)
    provides a seven-year president elected by the Sejm and Senate together.
- **Access / confidence:** 2026-09-02; high for these specific provisions.
- **Implemented interpretation:** Describe January as March Constitution with
  transitional arrangements, not the full later institutional machinery.
  Piłsudski's state office is distinct from the PPS Piłsudczycy faction.
- **Planned, not implemented:** Subsequent Polish election/term scheduling,
  presidential election and Senate simulation. The first November election is
  implemented under `SEJM-1922-ELECTION-DESIGN`. Retained four-year scheduling is not
  justified by these sources. No Sejm-only presidential election is asserted
  as historical; any future simplified procedure needs its own approval.
- **Research boundary / rights:** Exact political practice and PPS cabinet
  support need separate evidence; legal texts alone do not settle them. No
  media imported or new licence claim made.
- **Related files:** `source/scenes/root.scene.dry`,
  `source/scenes/library.scene.dry`, `source/scenes/status.scene.dry`.

### Source entry INSTITUTION-TBD

- **Source ID:** TBD
- **Claim or game element supported:** TBD
- **Category:** institutions and constitutional powers
- **Relevant date or period:** TBD
- **Full citation:** TBD
- **Author:** TBD
- **Publication:** TBD
- **Page number:** TBD
- **URL or archive location:** TBD
- **Date accessed:** TBD
- **Primary or secondary source:** TBD
- **Exact evidence or notes:** TBD
- **Confidence:** TBD
- **Conflicting sources:** TBD
- **Intended gameplay use:** TBD
- **Historical fact:** TBD
- **Gameplay simplification:** TBD
- **Alternate-history departure:** TBD
- **Licensing or attribution requirements:** TBD
- **Implementation status:** TBD
- **Related mechanic, variable and source file:** TBD

## Economic statistics

### Source entry ECONOMY-TBD

- **Source ID:** TBD
- **Claim or game element supported:** TBD
- **Category:** economic statistics
- **Relevant date or period:** TBD
- **Full citation:** TBD
- **Author:** TBD
- **Publication:** TBD
- **Page number:** TBD
- **URL or archive location:** TBD
- **Date accessed:** TBD
- **Primary or secondary source:** TBD
- **Exact evidence or notes:** TBD
- **Confidence:** TBD
- **Conflicting sources:** TBD
- **Intended gameplay use:** TBD
- **Historical fact:** TBD
- **Gameplay simplification:** TBD
- **Alternate-history departure:** TBD
- **Licensing or attribution requirements:** TBD
- **Implementation status:** TBD
- **Related mechanic, variable and source file:** TBD

## Labor unions and social organizations

### Source entry PPS-ORGANIZATIONS-DESIGN-TBD

- **Source ID:** PPS-ORGANIZATIONS-DESIGN-TBD
- **Claim or game element supported:** Planned ZSZ affiliate, PPS social world,
  and press/propaganda structure.
- **Category:** labor unions and social organizations
- **Relevant date or period:** 1922–1939
- **Full citation:** TBD — user historical research required.
- **Author:** TBD
- **Publication:** TBD
- **Page number:** TBD
- **URL or archive location:** TBD
- **Date accessed:** TBD
- **Primary or secondary source:** TBD
- **Exact evidence or notes:** User-approved design names ZSZ; TUR, OM TUR,
  Czerwone Harcerstwo TUR, RTPD, worker sport, cooperatives and housing; and a
  press network centered on *Robotnik*, with regional papers, later censorship,
  and no independent radio branch. No repository source validates the
  historical descriptions, chronology, scale, or relationships yet.
- **Confidence:** TBD
- **Conflicting sources:** TBD
- **Intended gameplay use:** Future affiliated-union, organization, welfare,
  youth, recruitment, propaganda, and censorship mechanics.
- **Historical fact:** **TBD — historical research required.**
- **Gameplay simplification:** Planned aggregate systems; exact variables and
  thresholds are not approved.
- **Alternate-history departure:** TBD
- **Licensing or attribution requirements:** TBD
- **Implementation status:** Approved design only; not implemented. The
  inherited Labor/ADGB measure is separated from active PPS factions. The game
  now has Polish advisers, but still preserves German-baseline organization and
  media cards beneath some adviser entry points.
- **Related mechanic, variable and source file:** Affiliated Labor compatibility measure,
  `unions_independent`, party-organization/media timers and scenes, welfare,
  youth, culture, cooperatives, strikes, and future dedicated state.

### Source entry ORGANIZATION-TBD

- **Source ID:** TBD
- **Claim or game element supported:** TBD
- **Category:** labor unions and social organizations
- **Relevant date or period:** TBD
- **Full citation:** TBD
- **Author:** TBD
- **Publication:** TBD
- **Page number:** TBD
- **URL or archive location:** TBD
- **Date accessed:** TBD
- **Primary or secondary source:** TBD
- **Exact evidence or notes:** TBD
- **Confidence:** TBD
- **Conflicting sources:** TBD
- **Intended gameplay use:** TBD
- **Historical fact:** TBD
- **Gameplay simplification:** TBD
- **Alternate-history departure:** TBD
- **Licensing or attribution requirements:** TBD
- **Implementation status:** TBD
- **Related mechanic, variable and source file:** TBD

## Political violence and paramilitary organizations

### Source entry PPS-MILITIA-DESIGN-TBD

- **Source ID:** PPS-MILITIA-DESIGN-TBD
- **Claim or game element supported:** Implemented Milicja PPS to Akcja
  Socjalistyczna two-stage gameplay organization.
- **Category:** political violence and paramilitary organizations
- **Relevant date or period:** 1922–1939
- **Full citation:** TBD — user historical research required.
- **Author:** TBD
- **Publication:** TBD
- **Page number:** TBD
- **URL or archive location:** TBD
- **Date accessed:** TBD
- **Primary or secondary source:** TBD
- **Exact evidence or notes:** The approved design treats Milicja PPS and AS as
  two stages of one PPS self-defence organization, mechanically separate from
  any later Polish equivalent of the Iron Front. The user-approved opening is
  200 active organized members at 0.10 militancy; reorganization preserves
  strength and adds a provisional 0.10 militancy. Historical formation, dates,
  membership, activity, and state response are not yet sourced.
- **Confidence:** TBD
- **Conflicting sources:** TBD
- **Intended gameplay use:** Rally/strike defence, organization strength,
  militancy, street confrontation, repression, and faction effects.
- **Historical fact:** **TBD — historical research required.**
- **Gameplay simplification:** Implemented stage/strength/militancy model;
  approved opponents are nationalist militias, communist militias and state
  police. Union cooperation does not merge manpower.
- **Alternate-history departure:** TBD
- **Licensing or attribution requirements:** TBD
- **Implementation status:** Playable slice implemented. Semantic PPS militia
  state drives organization, rally, street-conflict and crisis calculations;
  the Iron Front remains separate and is disabled in the Polish path.
- **Related mechanic, variable and source file:** `pps_militia_stage`,
  `pps_militia_strength`, `pps_militia_militancy`, union/legal state,
  `source/scenes/party_affairs/reichsbanner.scene.dry`, rally,
  street-fighting and crisis scenes.

### Source entry VIOLENCE-TBD

- **Source ID:** TBD
- **Claim or game element supported:** TBD
- **Category:** political violence and paramilitary organizations
- **Relevant date or period:** TBD
- **Full citation:** TBD
- **Author:** TBD
- **Publication:** TBD
- **Page number:** TBD
- **URL or archive location:** TBD
- **Date accessed:** TBD
- **Primary or secondary source:** TBD
- **Exact evidence or notes:** TBD
- **Confidence:** TBD
- **Conflicting sources:** TBD
- **Intended gameplay use:** TBD
- **Historical fact:** TBD
- **Gameplay simplification:** TBD
- **Alternate-history departure:** TBD
- **Licensing or attribution requirements:** TBD
- **Implementation status:** TBD
- **Related mechanic, variable and source file:** TBD

## Domestic events

### Source entry DOMESTIC-TBD

- **Source ID:** TBD
- **Claim or game element supported:** TBD
- **Category:** domestic events
- **Relevant date or period:** TBD
- **Full citation:** TBD
- **Author:** TBD
- **Publication:** TBD
- **Page number:** TBD
- **URL or archive location:** TBD
- **Date accessed:** TBD
- **Primary or secondary source:** TBD
- **Exact evidence or notes:** TBD
- **Confidence:** TBD
- **Conflicting sources:** TBD
- **Intended gameplay use:** TBD
- **Historical fact:** TBD
- **Gameplay simplification:** TBD
- **Alternate-history departure:** TBD
- **Licensing or attribution requirements:** TBD
- **Implementation status:** TBD
- **Related mechanic, variable and source file:** TBD

## Foreign relations and international events

### Source entry FOREIGN-TBD

- **Source ID:** TBD
- **Claim or game element supported:** TBD
- **Category:** foreign relations and international events
- **Relevant date or period:** TBD
- **Full citation:** TBD
- **Author:** TBD
- **Publication:** TBD
- **Page number:** TBD
- **URL or archive location:** TBD
- **Date accessed:** TBD
- **Primary or secondary source:** TBD
- **Exact evidence or notes:** TBD
- **Confidence:** TBD
- **Conflicting sources:** TBD
- **Intended gameplay use:** TBD
- **Historical fact:** TBD
- **Gameplay simplification:** TBD
- **Alternate-history departure:** TBD
- **Licensing or attribution requirements:** TBD
- **Implementation status:** TBD
- **Related mechanic, variable and source file:** TBD

## Regional and demographic data

### Source entry REGIONAL-POPULATION-DESIGN-TBD

- **Source ID:** REGIONAL-POPULATION-DESIGN-TBD
- **Claim or game element supported:** Approved January 1922 population model,
  its linear 1939 endpoint, and the provisional composition of Mniejszości
  Narodowe.
- **Category:** regional and demographic data
- **Relevant date or period:** January 1922–December 1939
- **Full citation:** TBD
- **Author:** TBD
- **Publication:** TBD
- **Page number:** TBD
- **URL or archive location:** TBD
- **Date accessed:** TBD
- **Primary or secondary source:** TBD
- **Exact evidence or notes:** No historical evidence is recorded yet. The
  current figures are user-approved gameplay inputs: five main classes are
  normalized to 100%; Chłopi/Robotnicy move linearly 53/27 to 50/30;
  Bezrobotni start at 3%; Mniejszości Narodowe are a 30% overlapping group.
  Their provisional approximate composition is 60% Chłopi, 17% Robotnicy, 19%
  Drobnomieszczaństwo, 3% Inteligencja, and 2% Burżuazja i Ziemiaństwo.
- **Confidence:** TBD
- **Conflicting sources:** TBD
- **Intended gameplay use:** Opening demographic weights, long-term structural
  trend, election support weighting, and player-facing demographic reference.
- **Historical fact:** **TBD — historical research required.** Do not cite
  these design figures as established historical facts.
- **Gameplay simplification:** Implemented for the approved playable slice.
  Polacy are the implied complement and are not a separate weighted group.
  Minority composition is descriptive only. Burżuazja i Ziemiaństwo and
  Mniejszości Narodowe now have dedicated approved opening party rows. The
  minority dimension remains an overlapping 30% weight; only inherited
  Catholic-targeting PPS deltas are bridged into it.
- **Alternate-history departure:** TBD
- **Licensing or attribution requirements:** TBD
- **Implementation status:** Implemented as a gameplay model with dedicated
  opening profiles; historical validation and a possible intersection model
  remain pending.
- **Related mechanic, variable and source file:** `classes`, `workers`,
  `old_middle`, `new_middle`, `rural`, `bourgeois_landowners`, `unemployed`,
  `national_minorities`, and dynamic class-party fields in
  `source/scenes/root.scene.dry`, `source/scenes/post_event.scene.dry`, and
  `source/scenes/election_algorithm.scene.dry`.

## Images

### Source entry IMAGE-TBD

- **Source ID:** TBD
- **Claim or game element supported:** TBD
- **Category:** images
- **Relevant date or period:** TBD
- **Full citation:** TBD
- **Author:** TBD
- **Publication:** TBD
- **Page number:** TBD
- **URL or archive location:** TBD
- **Date accessed:** TBD
- **Primary or secondary source:** TBD
- **Exact evidence or notes:** TBD
- **Confidence:** TBD
- **Conflicting sources:** TBD
- **Intended gameplay use:** TBD
- **Historical fact:** TBD
- **Gameplay simplification:** TBD
- **Alternate-history departure:** TBD
- **Licensing or attribution requirements:** TBD
- **Implementation status:** TBD
- **Related mechanic, variable and source file:** TBD

## Music and audio

### Source entry AUDIO-TBD

- **Source ID:** TBD
- **Claim or game element supported:** TBD
- **Category:** music and audio
- **Relevant date or period:** TBD
- **Full citation:** TBD
- **Author:** TBD
- **Publication:** TBD
- **Page number:** TBD
- **URL or archive location:** TBD
- **Date accessed:** TBD
- **Primary or secondary source:** TBD
- **Exact evidence or notes:** TBD
- **Confidence:** TBD
- **Conflicting sources:** TBD
- **Intended gameplay use:** TBD
- **Historical fact:** TBD
- **Gameplay simplification:** TBD
- **Alternate-history departure:** TBD
- **Licensing or attribution requirements:** TBD
- **Implementation status:** TBD
- **Related mechanic, variable and source file:** TBD

## First-chapter masterplan sources — 8 September 2026

### Source entry PPS-CHAPTER1-DESIGN-2026-09

- **Category / source:** User-approved game design; this conversation,
  8 September 2026, including the explicit militia clarification.
- **Claim supported:** January 1922 first chapter; coup or next legal election
  boundary; domestic scope; plausible alternate outcomes; dynamic 1922
  presidency; monthly action/card/adviser framework; temporary negotiating
  strength; three government positions; ten portfolios; Polish economic
  indicators; costly communist cooperation; separate coup pressure/capacity.
- **Explicit alternate-history decision:** Militarize Milicja PPS, then permit
  a sufficiently strong and prepared organization to become AS early. The
  user confirmed this means the party militia, not state police. A 1934 date
  gate was rejected; the immediate existing reorganization remains code only.
- **Confidence / boundary:** High for the user's design choices, not evidence
  of historical facts. Minority differentiation was accepted provisionally.
  Further synthesis and open matters are identified in the guide, especially
  the no-coup date and assassination alternatives. The early-election endpoint
  was subsequently approved; see `PL-TECHNICAL-DRAFT-2026-09`.
- **Implementation status:** Documentation only, in
  `docs/POLISH_DESCRIPTIVE_GUIDE.md` and the project-plan updates. No gameplay
  changed. Earlier source entries remain evidence of their historical slices.
- **Rights:** No external text or media copied beyond ordinary citations.

### Source entry PPS-CHAPTER1-NOTION-NOTES

- **Category / sources:** User's working design and historical notes,
  [Polish-version notes](https://app.notion.com/p/notes-for-the-polish-version-3d282c5228d580f09615f7c82ac854a2)
  and [2 RP Biblioteka](https://app.notion.com/p/2-RP-Biblioteka-3be82c5228d580869335ed6ecedbeae5).
- **Relevant material:** Society, economy, political overview, PPS
  organizations, political/PPS history through 1922 and in 1922–1926.
  Accessed 8 September 2026 through the browser.
- **Use / confidence:** Research leads, proposed conflicts, historical
  orientation and the user's desired game. Not independent confirmation of
  statistics, dates, organization membership or cabinet positions.
- **Research boundary:** Verify event chronologies and definitions before
  implementation. Distinguish a cabinet's resignation from the end of its
  caretaker service; verify minority electoral alliances and party legality.
  Exact historical AS chronology remains research work; an early AS is
  separately permitted design, not a historical claim.
- **Status / related file:** Critical synthesis in the Polish descriptive
  guide. Unverified assertions remain `TBD — historical research required`.

### Source entry PL-1924-FISCAL-CURRENCY

- **Category / period:** Public finance and monetary reform, 1923–1925.
- **Primary source:** [Ustawa z dnia 11 stycznia 1924 r. o naprawie Skarbu
  Państwa i reformie walutowej](https://eli.gov.pl/api/acts/DU/1924/28/text.html),
  Dz.U. 1924 nr 4 poz. 28, especially art. 1; official ELI transcription.
- **Institutional historical source:** Narodowy Bank Polski,
  [Zarys historii polskiej bankowości centralnej](https://nbp.pl/wp-content/uploads/2022/11/zarys-historii-polskiej-bankowosci-centralnej-1.pdf),
  Bank Polski SA discussion.
- **Access / confidence:** 8 September 2026; high for the cited legal provisions
  and distinction between bank issue, Treasury issue and credit constraints.
- **Historical evidence:** The reform joins revenue, economy in expenditure,
  institutional/monetary change and defined executive authorization. Bank and
  Treasury financing cannot be treated as unrestricted identical powers.
- **Proposed game use:** Multi-stage stabilization, separate fiscal flows and
  funding, real wages, credit and implementation constraints. None of the
  sources establishes the game's numerical multipliers or starting statistics.
- **Status / boundary:** Research support for guide section 11; no economic
  implementation. Wider economic calibration remains required. Paraphrase
  and links only; no images imported or additional licence claim made.

### Source entry PL-1925-LAND-REFORM

- **Primary source:** [Ustawa z dnia 28 grudnia 1925 r. o wykonaniu reformy
  rolnej](https://eli.gov.pl/api/acts/DU/1926/1/text.html), Dz.U. 1926 nr 1 poz. 1,
  official ELI transcription; accessed 8 September 2026.
- **Claim / confidence:** High for the date and enacted legal scheme of land
  reform. Detailed practice, regional distribution and historical results need
  further evidence beyond the text of the act.
- **Proposed use:** Separate reform authorization from land transfer, credit,
  administrative execution and resulting social benefit. The game may offer
  alternatives but must label their divergence from the act.
- **Status / related file:** Research support for sections 11–12 of
  `docs/POLISH_DESCRIPTIVE_GUIDE.md`; no gameplay or balancing values supplied.

### Source entry PPS-MAY-1926-ROLE

- **Scholarly source:** Wawrzyniec Kowalski, “Stanowisko Polskiej Partii
  Socjalistycznej wobec zamachu majowego w 1926 roku”, *Studia nad
  Autorytaryzmem i Totalitaryzmem* 40, nr 2 (2018),
  DOI 10.19195/2300-7249.40.2.5,
  [publisher PDF](https://wuwr.pl/sfzh/article/download/1342/1313/1313).
- **Corroborating source:** PAP / dzieje.pl,
  [93. rocznica zamachu majowego](https://dzieje.pl/aktualnosci/zamach-majowy).
- **Access / category:** 8 September 2026; historical research and institutional
  reporting, secondary sources.
- **Supported historical point:** PPS support for the coup and the relevance
  of railway workers; contemporary expectations of Piłsudski differed from
  later anti-sanacja politics. This does not establish uniform views in every
  local organization or deterministic control by party leaders.
- **Proposed use:** Separate party stance, organizational participation and
  transport effects; permit historically motivated disagreement within PPS.
- **Boundary / status:** Coup-intent and capacity meters, outcome rules and
  counterfactual guarantees are game design, not findings of these sources.
  Used in guide sections 5 and 14; no conflict implementation. Exact operational
  actors, numbers and timing require further research.

### Source entry PL-1922-1926-CABINETS

- **Source:** Piotr A. Tusiński, study of MPs/senators in Second Republic
  cabinets, *Przegląd Sejmowy* 6(131)/2015, especially the cabinet chronology
  on printed page 111,
  [Sejm-hosted issue](https://orka.sejm.gov.pl/przeglad.nsf/0/D519E888835B02D1C1257F460042BC5B/%24File/ps131.pdf).
- **Access / kind:** 8 September 2026; secondary scholarly reference.
- **Supported use:** Chronology distinguishes appointment, resignation and
  caretaker periods. Include Sikorski between the December crisis and the
  1923 Witos cabinet; do not collapse PPS's April 1926 departure into the
  later Skrzyński resignation.
- **Boundary / status:** Guide sections 9 and 12. Coalition mechanics and
  conditional survival of historical cabinets are design. Detailed party
  commitments and all alternate candidates still need research.

Constitutional evidence for the guide remains under `OPENING-CONSTITUTION-1922`
and `PRESIDENCY-1922-SEQUENCE`. The Sejm Library text of Chapters II and III was
rechecked on 8 September 2026 for the term, dissolution, parliamentary functions,
presidential election and speaker succession. Dynamic outcomes replace the
earlier fixed-result design prospectively; they do not change the historical
facts recorded in those entries.

## Technical-reference sources — 9 September 2026

### Source entry PL-TECHNICAL-DRAFT-2026-09

- **Category / source:** User design instructions and clarification replies in
  this conversation; recorded 9 September 2026.
- **Approved decisions:** Include concrete draft costs, thresholds and formulas
  where useful, explicitly as proposals for testing. The first legal
  parliamentary election after the 1922 election ends the first chapter,
  including an early election before the May Coup.
- **Boundary:** Approval to specify draft numbers is not approval of each
  balancing constant, a historical claim, or an instruction to implement the
  whole proposed state model. The 19 February 1928 calendar and four-round
  conflict handoff are separate proposals, not additional approved decisions.
- **Use / status:** `docs/POLISH_TECHNICAL_REFERENCE.md`, version 0.1,
  `balance_v0_1`; synchronized design notices in the descriptive guide, plan,
  mechanics map, state inventory and transition matrix. Documentation only.
- **Historical fact / licensing:** No historical claim or external media.

### Source entry PL-1922-LEGAL-PROCEDURES

- **Category / period:** Constitutional institutions and legal election
  scheduling under the 1921 Constitution and the 1922 Sejm electoral law.
- **Primary sources:** Sejm Library constitutional text:
  [Chapter II](https://biblioteka.sejm.gov.pl/tek01/txt/kpol/1921a-r2.html),
  [Chapter III](https://biblioteka.sejm.gov.pl/tek01/txt/kpol/1921a-r3.html),
  [Chapter VI](https://biblioteka.sejm.gov.pl/tek01/txt/kpol/1921a-r6.html);
  official ELI [Sejm electoral law of 28 July 1922, Dz.U. 1922 no. 66 item 590](https://eli.gov.pl/api/acts/DU/1922/590/text.html).
- **Institutional chronology:** Senate Chancellery,
  [Kadencje Sejmu i Senatu w latach 1922–1939](https://www.senat.gov.pl/gfx/senat/userfiles/_public/k8/statystyki/senat_1922-1939/01_kadencje_1922-1939.pdf).
- **Access / confidence:** Rechecked during the 8–9 September 2026 documentation
  work; high for the cited provisions and the recorded term dates. Detailed
  parliamentary voting regulations and historical implementation require
  additional research.
- **Historical evidence:** Constitution art. 11 gives five years from the
  opening; art. 26 distinguishes Sejm self-dissolution from presidential
  dissolution with Senate consent and sets the 90-day election limit after
  dissolution. Art. 32 and 58 distinguish ordinary voting and a request for
  ministerial resignation. Art. 35 specifies Senate handling of bills;
  art. 39–45 cover the presidency and executive functions; art. 125 specifies
  constitutional amendment procedure. Electoral-law art. 9 distinguishes
  372 district and 72 national-list mandates; art. 13–14 concern the election
  order and a Sunday vote no earlier than 78 days after announcement. The
  institutional chronology records opening on 28 November 1922 and the
  five-year term ending on 28 November 1927.
- **Gameplay simplification:** A typed ballot record, deterministic club
  allocation and a Senate proxy derived from Sejm seats. Qualified-vote
  denominators and the prototype presidential elimination algorithm are
  explicitly proposed conventions pending the relevant historical rules.
  The existing banded 444-seat allocation is not a reconstruction of the
  statutory district/national-list procedure.
- **Alternate-history calculation:** Under unchanged rules, choosing
  announcement on 29 November 1927 yields day 78 on 15 February 1928 and the
  following Sunday on 19 February. This is a proposed permissible schedule
  in a no-coup campaign, not the historical election date or the only possible
  legal schedule. Constructive no confidence requires an alternate reform;
  it is not attributed to the original March Constitution.
- **Related files / status:** Sections 6–7 and 19 of
  `docs/POLISH_TECHNICAL_REFERENCE.md`; source support only, no gameplay changes.
- **Rights:** Links and paraphrase; no images or media imported.

### Source entry PL-DESIGN-SIMPLIFICATION-2026-09

- **Category / source:** User's latest instructions in this conversation,
  recorded 9 September 2026; renewed read of
  [notes for the polish version](https://app.notion.com/p/notes-for-the-polish-version-3d282c5228d580f09615f7c82ac854a2)
  through the browser on the same date.
- **Approved design:** Only Jewish and other-minority categories alongside
  the Polish majority; Normal difficulty only; one decision whether to
  nominate a PPS presidential candidate, followed by the final ballot result.
- **Critical use of notes:** Add proposed program declarations, scope of
  cooperation with Jewish/other-minority actors, secularism, popular versus
  party-focused press, and a bounded response to confiscation. These reuse
  current design structures; they do not assert researched starting values,
  actual confiscation dates or the historical uniformity of minorities.
- **Not adopted from older notes:** Automatic assassination of every left
  president; mechanically predetermined coups; contradictory candidate
  outcome shortcuts; unresearched major investments from later decades.
  Existing chapter boundaries and later explicit user decisions take priority.
- **Economy comparison:** Repository evidence in
  `source/scenes/post_event.scene.dry`, the fiscal/economic policy cards and
  `docs/GERMAN_ORIGINAL_TECHNICAL_REFERENCE.md` shows a four-indicator German
  core plus auxiliary policy counters. The Polish draft has seven principal
  economic readings and additional fiscal/project/sector machinery. The
  conclusion that it is more complex is a design assessment, not a historical
  statistic. A simpler supporting model is recommended but not yet selected.
- **Status / related files:** Documentation-only revision of both Polish
  guides and companion design notices; no gameplay or dependency changes.
- **Historical boundary / rights:** Notes are design input, not independent
  historical proof. Concrete events and profiles remain
  `TBD — historical research required`. Paraphrase and links only; no media.

### Source entry PL-CONTENT-1922-1926-2026-09

- **Category / access:** User-approved content expansion; historical support
  checked during the 9 September 2026 documentation work. This entry separates
  source evidence from the proposed choices in technical-reference version 0.3.
- **Design authorization:** The user explicitly requested named coalitions and
  electoral alliances, historical cabinets and alternative premiers, three
  speakers, constitutional variants, concessions to Piłsudski, fiscal and land
  policies, Grabski toleration, minority/education choices, TUR and four concrete
  crises. Wawel/Royal Castle restoration belongs to Education by user decision.
  Earlier Polish decisions in `PLAN.md`, `MECHANICS_MAP.md`, `STATE_VARIABLES.md`
  and `TRANSITION_MATRIX.md` were reconciled with later chapter constraints;
  superseded fixed outcomes and later-decade content were not reinstated.

| Historical support | Evidence used | Limit on interpretation |
|---|---|---|
| Speaker election | Jan Kocznur, [Eugeniusz Śmiarowski, Palestra 1967, pp. 122–127](https://bazhum.muzhp.pl/media/texts/palestra/1967-tom-11-numer-3111/palestra-r1967-t11-n3111-s122-127.pdf) | Supports the Śmiarowski–Rataj contest. No exact historical tally is imposed; Daszyński's victory is an alternative |
| Cabinet progression and PPS in Skrzyński's government | Existing `PL-1922-1926-CABINETS`, including [Przegląd Sejmowy 6(131)/2015](https://orka.sejm.gov.pl/przeglad.nsf/0/D519E888835B02D1C1257F460042BC5B/%24File/ps131.pdf) | Moraczewski and Ziemięcki belong to the historical cabinet context. Combining public works/communications into one game portfolio is a simplification |
| Wealth taxation | [Act of 11 August 1923, Dz.U. 1923 item 746](https://eli.gov.pl/api/acts/DU/1923/746/text.html) | Confirms the instrument; the game's six-month duration and B yields are proposed balance, not statutory numbers |
| Consolidation of land | [Act of 31 July 1923, Dz.U. 1923 item 718](https://eli.gov.pl/api/acts/DU/1923/718/text.html) | Supports a distinct scalenie/komasacja procedure. It is not interchangeable with parcelation or automatically consensual in every dispute |
| School law | [Act of 31 July 1924, official record](https://isap.sejm.gov.pl/isap.nsf/DocDetails.xsp?id=wdu19240790766) | Used for the dated school-policy context; detailed territorial and language rules need further research. The guide's alternatives are not a transcription of the act |
| Kraków and the 1923 settlement | [Ilustrowany Kuryer Codzienny, 9 November 1923, no. 280](https://jbc.bj.uj.edu.pl/Content/550939/NDIGORP026264.pdf); contemporary indexed report of the agreement | Supports the presence of economic demands and issues of extraordinary proceedings and railway workers. Full scene attribution, local sequence and casualties still require corroboration; newspaper reporting is not a final judicial finding |
| Niewiadomski cult and services | [Contemporary report, 31 May 1923, no. 122, p. 4](https://jbc.bj.uj.edu.pl/Content/1000040/NDIGCZAS102892_1923_122.pdf), covering the Brejski–Wysiński dispute | Contains both an accusation of public glorification and the priest's denial of its alleged political character. Supports a disputed political issue, not the claim that every service glorified the murder or that PPS actually disrupted this event |
| Żyrardów controversy by 1924 | [Republika, 26 April 1924, no. 114, p. 9](https://bc.wbp.lodz.pl/Content/26841/Republika1924_IpolroczeNr114.pdf), article on the affair and parliamentary argument | Supports an early-chapter scandal and disputed responsibility. Does not establish a final conviction, a precise universally agreed transaction date or the outcome of later proceedings |
| TUR's educational function | TUR's own [Cele, zadania i rozwój 1923–1929](https://dlibra.umcs.lublin.pl/Content/43094/B89816.pdf), especially pp. 2–3 | Reports founding in January 1923, reading rooms, libraries, self-education and specialist courses. Later cumulative reach is not imported as the 1923 starting strength |
| Wawel restoration | Wawel museum, [Cegiełki wawelskie](https://wawel.krakow.pl/cegielki-wawelskie) | Documents interwar fundraising and restoration, including the chapter's period. It does not establish the game's price, rewards or exclusive ministerial competence |
| Warsaw Royal Castle restoration | Royal Castle museum, [Zamek Królewski w latach 1914–1939](https://www.zamek-krolewski.pl/strona/historia/608-zamek-krolewski-w-latach-1914-1939) | Supports interwar restoration; avoid conflating it with post-1945 reconstruction or assuming all later presidential adaptations already existed in 1922 |

- **Existing evidence retained:** `PL-1924-FISCAL-CURRENCY`,
  `PL-1925-LAND-REFORM`, `PL-1922-LEGAL-PROCEDURES`,
  `PRESIDENCY-1922-SEQUENCE` and `PPS-MAY-1926-ROLE` support the surrounding
  chronology and institutions. The three packages offered to Piłsudski are
  proposed alternatives, not a claim that those exact offers occurred.
- **Gameplay simplification / alternate history:** Coalition labels define
  negotiated participants; early Centrolew, alternative premiers, constructive
  no confidence, expanded presidential arbitration and an early independent
  inspectorate are explicitly proposed variants. Relations, costs, success
  thresholds, militancy effects and sector reactions are P, not historical
  statistics. The user approved including these subjects; the numerical and
  legal implementation details still require review and calibration.
- **Unresolved:** Detailed cabinet preference profiles, particular services
  and street incidents, scope of administrative powers, historical fiscal
  quantities and evidence for alternative prosecutions remain
  `TBD — historical research required`. Original press is used critically,
  without adopting its partisan allegations as fact.
- **Files / status:** Both Polish guides and companion design registers;
  documentation only. No source, generated output, media or dependencies changed.
- **Rights:** Links and limited paraphrase; no media imported.

## Register index

Add one row whenever an entry above is assigned a stable Source ID.

| Source ID | Category | Short claim/game element | Status | Related PLAN.md decision |
| --- | --- | --- | --- | --- |
| SEJM-1922-ELECTION-DESIGN | Elections / user-approved design | November date, 444 MPs, calibrated heuristic, ChZJN and small lists | Implemented bounded slice; future chronology unresolved | November 1922 election slice |
| PRESIDENCY-1922-SEQUENCE | Constitution / presidential elections | March-Constitution office and fixed December 1922 succession | Implemented bounded slice; later presidency/Senate/cabinets unresolved | December 1922 presidential succession |
| PPS-CHAPTER1-DESIGN-2026-09 | User-approved design | First-chapter direction and early AS after militia preparation | Documented; implementation pending | Current design direction, 8 September 2026 |
| PPS-CHAPTER1-NOTION-NOTES | User working notes | Design preferences and historical research leads | Critical synthesis; verification required | First-chapter masterplan |
| PL-1924-FISCAL-CURRENCY | Economy / legislation | Fiscal and monetary reform, distinct financing constraints | Researched design input | First-chapter economy |
| PL-1925-LAND-REFORM | Agrarian policy / legislation | 28 December 1925 land-reform act | Researched design input | First-chapter economy and chronology |
| PPS-MAY-1926-ROLE | PPS / political conflict | Party support and railway organization in the May Coup | Researched design input | Coup and organization model |
| PL-1922-1926-CABINETS | Cabinet chronology | Cabinet sequence and distinct resignation/caretaker periods | Researched design input | Government and event model |
| PL-TECHNICAL-DRAFT-2026-09 | User-approved design | Draft numerical specification and early legal election endpoint | Documented; implementation pending | Technical-reference decisions, 9 September 2026 |
| PL-1922-LEGAL-PROCEDURES | Constitution / electoral law | Typed ballots, legal calendar and distinction from proposed rules | Researched design input | Parliamentary procedures and chapter boundary |
| PL-DESIGN-SIMPLIFICATION-2026-09 | User design / critical notes review | Two minority categories, Normal only, final presidential result; program/press proposals and economy comparison | Documentation only; economy choice pending | Latest simplifications |
| PL-CONTENT-1922-1926-2026-09 | Approved content / historical support | Named political configurations, policy variants, TUR, concrete crises and Education heritage decisions | Documentation only; numerical proposals and historical gaps distinguished | Concrete political catalog, 9 September 2026 |
| PL-M08-COUP-PROFILE-2026-09-24 | User-approved design | Coup profile coup_f_v1: rounds, three offers, significant-participation F9, prolonged-conflict ending, counterfactual concessions, synthetic forces v2 | Documented; historical forces and mediation TBD; implementation pending | M08 resolved in documentation, 24 September 2026 |
| PL-M09-LIVING-CONDITIONS-2026-09-25 | User-approved design | Monthly living-conditions support flow: class index from real wages and unemployment, government responsibility 1/0.5/0, half-strength reward, share-based recipients | Documented; historical voter sensitivity TBD; implementation pending | M09 resolved in documentation, 25 September 2026 |
| PL-M10-AUTHORITY-DEMOCRACY-2026-09-25 | User-approved design | Sejm authority from one 12-month institutional log; slow democracy drift; democracy-dependent army readiness and a small coup-pressure term | Documented; historical link TBD; implementation pending | M10 resolved in documentation, 25 September 2026 |
| PL-M11-THREAT-PERSUASION-2026-09-25 | User-approved design | Real bargaining threat (carry out or back down at −5 credibility), −3 relation for a forced concession, persuasion keeps relations | Documented; implementation pending | M11 resolved in documentation, 25 September 2026 |
| PL-M12-STRIKE-SETTLEMENT-2026-09-25 | User-approved design | Union consent reads the cost of continuing (fund shortfall or fatigue); strike-negotiation fragility reads cabinet support and disputes instead of Sejm authority | Documented; implementation pending | M12 resolved in documentation, 25 September 2026 |
| PL-M13-COMMUNIST-DISCIPLINE-2026-09-25 | User-approved design | KPP discipline in a joint strike from relation and goal fit; PPS internal acceptance acts only on PPS, raised by the unity-card compromise | Documented; historical KPP goals TBD; implementation pending | M13 resolved in documentation, 25 September 2026 |
| PL-M15-AS-BENEFIT-2026-09-26 | User-approved design | Militia one action at a time; AS +0.15 compliance and up to three concurrent actions before a coup; one coup task | Documented; historical AS role TBD; implementation pending | M15 resolved in documentation, 26 September 2026 |
| PL-M16-SPLIT-RECALCULATION-2026-09-26 | User-approved design | One E3 split recalculation (40% of the faction base, as the 25% purge), proportional voter loss, remaining dissent −20, frozen faction MP assignment | Documented; historical splits TBD; implementation pending | M16 resolved in documentation, 26 September 2026 |
| PL-M06-OFFICE-ELECTIONS-2026-09-26 | User-approved design | Office-election final decided by more votes, guaranteed attendance and two candidacies, safety net with a retry next month | Documented; detailed 1922 procedure TBD; implementation pending | M06 resolved in documentation, 26 September 2026 |
| PL-M17-LATE-ADVISORS-2026-09-26 | User-approved design | Próchnik and Drobner as continuation advisors; KPP contact from relation 10, then ordinary conversations | Documented; implementation pending | M17 resolved in documentation, 26 September 2026 |
| PL-M18-MEMBERSHIP-APPARATUS-2026-09-26 | User-approved design | Member index 0–150 growing toward a target from worker support and union reach; apparatus income 0.15 R per level | Documented; historical membership TBD; implementation pending | M18 resolved in documentation, 26 September 2026 |
| PL-M19-DOCUMENT-STRUCTURE-2026-09-26 | User-approved design | One current specification (technical chapters 1–22) separated from the decision archive; current-state summaries in registers; card catalogue as the next step | Documented; card catalogue pending | M19 resolved in documentation, 26 September 2026 |
| PL-CARD-CATALOGUE-2026-09-26 | User-approved design | Card catalogue for coding (one table per card, 69 entries, 45 open questions); current line of stance cards not selectable; test faction profile v1 | Documented; review pending | Card catalogue drafted, 26 September 2026 |
| PL-CARD-CATALOGUE-BATCH1-2026-09-26 | User-approved design | Answers to the nine stance-card questions: polemic addressees, Piłsudski line limits concessions, arbitration needs the strong-presidency line, autonomy-axis test ideals, Bund not a party | Documented | Catalogue batch 1 reviewed, 26 September 2026 |
| PL-CARD-CATALOGUE-BATCH2-2026-09-26 | User-approved design | Answers to the ten party-resources questions: no paid no-effect options, Centre reacts to militarisation, Media card scope, `union.align`, organisational work in any class, no cap on cooperatives | Documented | Catalogue batch 2 reviewed, 26 September 2026 |
| PL-CARD-CATALOGUE-BATCH3-2026-09-26 | User-approved design | Answers to the eight relations, programme, unity and adviser questions: postponement, two compromise variants, unity access, separate adviser card, KPP contact and agenda, security assessment in the agenda | Documented | Catalogue batch 3 reviewed, 26 September 2026 |
| PL-CARD-CATALOGUE-BATCH4-2026-09-26 | User-approved design | Answers to the parliamentary-card questions: keep support only in a crisis, no paid army-card options, budget options via 11.9, no cooldown for cards 3–5, limited oversight reform, the Left and the early Centrolew, formation impasse | Documented | Catalogue batch 4 reviewed, 26 September 2026 |
| PL-CARD-CATALOGUE-BATCH5-2026-09-26 | User-approved design | Answers to the government-card questions: no paid no-effect options, agreement and exemption at 0 B, expand and focus benefits, tax collection and broad-group, money-issue options in the finance card, investment-fund variants, enterprise rescue, investigation cost and addressee, secular school without faction reaction | Documented | Catalogue batch 5 reviewed, 26 September 2026 |
| PL-CARD-CATALOGUE-BATCH6-2026-09-26 | User-approved design | Answers to the event questions: E3 and E6 IDs, a mandatory answer to the parliament criticism, the 1926 austerity row, the only contradiction with a lasting line | Documented | Catalogue batch 6 reviewed; all batches reviewed, 26 September 2026 |
| PL-CARD-CATALOGUE-QUEUE-2026-09-26 | User-approved design | Seven event-queue categories approved in 4.5; historical research for five TBD items deferred | Documented | Approved, 26 September 2026 |
| PL-IMPLEMENTATION-PLAN-2026-09-26 | User-approved design | Implementation plan for chapter 1: rules module, English-only text for now, new game for incompatible saves | Documented | Approved, 26 September 2026 |
| PL-STAGE0-FOUNDATION-2026-09-26 | Implementation | Stage 0: rules module, `Q.S` state, save check, stricter engine tests; gameplay unchanged | Implemented | Implemented, 26 September 2026 |
| PL-STAGE1-TURN-2026-09-26 | Implementation | Stage 1: monthly clock, adviser transactions, card closing and discard, recorded draws, event queue | Implemented | Implemented, 26 September 2026 |
| PL-STAGE2-INSTITUTIONS-2026-09-26 | Implementation | Stage 2: election records, Senate, ballots, Marshal and President counted from club votes, legal calendar, chapter end and report | Implemented | Implemented, 26 September 2026 |
| PL-STAGE3-GOVERNMENT-2026-09-26 | Implementation | Stage 3: relations in `S.actors`, agreements with tension and ultimatums, one-offer cabinet formation, nine portfolios, the Parliament deck with support and list-agreement cards | Implemented | Implemented, 26 September 2026 |
| PL-STAGE4-ECONOMY-2026-09-27 | Implementation | Stage 4: monthly economy `economy_simple_v1` in `S.economy`, dated scenario pressures, living-conditions flow and outflow, projects and laws with a simplified Senate, cabinet packages and review, bill D, three constitutional reforms, thirteen government cards, agenda, Budget card and three economic events; German economy switched off | Implemented | Implemented, 27 September 2026 |
| PL-STAGE5-PARTY-2026-09-27 | Implementation | Stage 5: 54 electorate cells with the opening result unchanged, the party ledger, organisations, Milicja and AS, three union branches, eight stance cards and the economic programme, the Media card, the KPP agenda and the Bund, faction cases and the card E3 with the M16 split, the unity card with the purge, the adviser card and the adviser actions of 10.4.3; inherited party cards and faction crises switched off, leak 10 closed | Implemented | Implemented, 27 September 2026 |
| PL-STAGE6-UNIONS-2026-09-27 | Implementation | Stage 6: unions and strikes in `S.strikes` (the steps of a dispute, a strike month, one recorded round of talks, the union's consent, settlements and their execution, E6), the 1923 wage case and Kraków, the authorities by cabinet profile, the communists and the Milicja in a strike, the Sejm response, synthetic plants in `S.enterprises`, collective agreements, derogations, the rescue, public control and representation, Grabski's protections and the six-month toleration; the German strike events switched off | Implemented | Implemented, 27 September 2026 |
| PL-STAGE7-DEMOCRACY-COUP-2026-09-27 | Implementation | Stage 7: democracy, violence, cases and restrictions with a legal profile, grievance and coup pressure in `S.politics`; synthetic army groupings, the force assessment, police, army control and the agreement with Piłsudski in `S.security`; the coup engine `coup_f_v1` in `S.coup` with the M08 profile; the 1922 cabinet crisis, Piłsudski's criticism, the assassination of Narutowicz with the response and the Niewiadomski ceremony; the fuller chapter report; 26 German scenes guarded | Implemented | Implemented, 27 September 2026 |
| PL-MILITARY-CASE-1923-1926 | Army command dispute / legislation | The military case opens with Piłsudski’s resignation of 2 VII 1923; officers’ demonstration 15 XI 1925 | Researched and approved; implemented as dated inputs; since 1.64 the words of Orlicz-Dreszer on the card of the unrest in the army (wording TBD) | Stage 8, part 8f, 4 October 2026; 1.64, 5 December 2026 |
| PL-ARMY-POSTS-1922-1926 | Army / constitution | Ministers of Military Affairs, Chiefs of the General Staff and their competences | Researched and approved; documentation only | Stage 8, part 8f, 4 October 2026 |
| PL-1922-CABINET-CRISIS | Cabinet chronology / constitution | The dispute of June 1922 over who appoints the cabinet; Śliwiński, Korfanty and Nowak | Researched and approved; speech topic implemented; since 1.63 the game opens in July 1922 after the crisis, with the cabinet of Nowak | Stage 8, part 8f, 4 October 2026; 1.63, 5 December 2026 |
| PL-NIEWIADOMSKI-CULT-1923 | Political violence / Church | The funeral at Powązki on 6 II 1923 and the services of February 1923 | Researched and approved; implemented in event B5 | Stage 8, part 8f, 4 October 2026 |
| PL-MAY-COUP-1926-COURSE | Coup / transport / mediation | Forces, the railway blockade, Rataj’s mediation and the cabinet of Bartel | Researched and approved; synthetic forces kept | Stage 8, part 8f, 4 October 2026 |
| PL-POST-COUP-1926-PPS | Chapter II / start | PPS and the camp of Piłsudski right after the coup: the cabinet of Bartel, the presidential election of 31 V – 1 VI 1926, the provisional budget, the move into opposition | Researched (one scholarly article); used for the start of chapter II | 1.48, 29 November 2026 |
| PL-POST-COUP-1926-COURSE | Chapter II / path S | The cabinets after the coup, the reappointment of IX 1926, Piłsudski prime minister, Moraczewski in the cabinet, PPS into opposition (XI–XII 1926) | Researched (scholarly articles, the press of the time); used for the first stage of the path S | 1.50, 29 November 2026 |
| PL-PRESIDENT-ELECTIONS-1926 | Chapter II / path S / President | The two elections of the President of 31 V and 1 VI 1926: Piłsudski elected and declining, then Mościcki against Bniński and Marek | Medium; encyclopedia with one scholarly source; implemented in 1.75 | 1.75, 10 December 2026 |
| PL-AUGUST-AMENDMENT-1926 | Chapter II / path S | The amendment of the constitution of 2 VIII 1926 and the votes of PPS | Researched (Dziennik Ustaw, scholarly chapter) | 1.50, 29 November 2026 |
| PL-PRESS-DECREES-1926-27 | Chapter II / path S | The press decrees of 4 XI 1926 and 10 V 1927 and their repeal | Researched (Dziennik Ustaw) | 1.50, 29 November 2026 |
| PL-NIESWIEZ-1926 | Chapter II / path S | Piłsudski with the conservative landowners in Nieśwież, X 1926 | Researched (scholarly article; the day TBD) | 1.50, 29 November 2026 |
| PL-HROMADA-1927 | Chapter II / path S | The arrests of the Hromada, I 1927, and the stance of PPS | Researched (scholarly article, the press of the time) | 1.50, 29 November 2026 |
| PL-SANACJA-NEWS-1926-27 | Chapter II / path S | OWP (XII 1926), the works at Mościce (V 1927), the stabilisation loan (X 1927) | Researched (scholarly sources) | 1.50, 29 November 2026 |
| PL-ELECTION-1928 | Chapter II / path S | BBWR (19 I 1928), the Sejm election of 4 III 1928 and its abuses, Daszyński elected Marshal on 27 III 1928 | Researched (PAP, IPN, scholarly article; figures differ between sources) | 1.51, 29 November 2026 |
| PL-PPS-SPLIT-1928 | Chapter II / path S | The split of PPS – dawna Frakcja Rewolucyjna, X 1928 | Researched (scholarly article) | 1.52, 3 December 2026 |
| PL-MAYDAY-1928 | Chapter II / all paths | The clashes of PPS and the communists on 1 V 1928 in Warsaw | Researched (IPN) | 1.52, 3 December 2026 |
| PL-LSI-1928 | Chapter II / path S | The congress of the Labour and Socialist International, VIII 1928, and the PPS view of the regime | Researched (JTA, scholarly article) | 1.52, 3 December 2026 |
| PL-CZECHOWICZ-1929 | Chapter II / path S | The overspent budget, the Tribunal of State and the testimony of Piłsudski, 1929 | Researched (PAP, scholarly article) | 1.52, 3 December 2026 |
| PL-COLONELS-1929 | Chapter II / path S | The cabinet of Świtalski, IV–XII 1929 | Researched (scholarly article, PAP) | 1.52, 3 December 2026 |
| PL-CENTROLEW-1928-29 | Chapter II / path S | The commission for the defence of the Republic (XI 1928) and the Centrolew (IX 1929) | Researched (scholarly articles) | 1.52, 3 December 2026 |
| PL-OFFICERS-1929 | Chapter II / path S | The officers in the Sejm (31 X 1929) and the session without sittings (V–VI 1930) | Researched (IPN, PAP); the session dates to be confirmed | 1.53, 3 December 2026 |
| PL-SWITALSKI-FALL-1929 | Chapter II / path S | The vote of no confidence of 6 XII 1929 and the cabinets that followed | Researched (PAP, scholarly article) | 1.53, 3 December 2026 |
| PL-KRAKOW-CONGRESS-1930 | Chapter II / path S | The Congress of the Defence of the Law and the Freedom of the People, Kraków, 29 VI 1930 | Researched (scholarly article, PAP) | 1.53, 3 December 2026 |
| PL-BREST-1930 | Chapter II / path S | The arrests of 9/10 IX 1930 and the answer of PPS | Researched (PAP, secondary chapter) | 1.53, 3 December 2026 |
| PL-ELECTION-1930 | Chapter II / path S | The Sejm election of 16 XI 1930, BBWR and the list of the Centrolew | Researched (secondary chapter, scholarly article; figures differ between sources) | 1.53, 3 December 2026 |
| PL-ROBOTNIK-CONFISCATIONS-1929-30 | Chapter II / path S | The confiscations of „Robotnik” and the socialist press, 1929–1930 | Researched (scholarly articles); trials TBD | 1.53, 3 December 2026 |
| PL-PACIFICATION-1930 | Chapter II / path S | The pacification of Eastern Galicia, IX–XI 1930, and the PPS press | Researched (scholarly article); PPS motions TBD | 1.53, 3 December 2026 |
| PL-DEPRESSION-1929-30 | Chapter II / all paths | The first signs of the Great Depression in Poland, 1929–1930 | Researched (scholarly articles, Museum of Polish History) | 1.53, 3 December 2026 |
| PL-CONSTITUTION-1921-ARTICLES | Chapter II / all paths | The March Constitution: the change of the constitution (art. 125), the dissolution of the Sejm (art. 26), the term of the President (art. 39) | Researched (Dziennik Ustaw) | 1.54, 3 December 2026 |
| PL-PATH-L-1926-28 | Chapter II / path L | The path of the legal government after a failed coup, 1926–1928: what is fact, simplification and alternate history | Game design on documented background; alternate history | 1.54, 3 December 2026 |
| PL-ZNR-1926 | Chapter II / path C | The Związek Naprawy Rzeczypospolitej, a group of the followers of Piłsudski formed after the coup of 1926 | Researched (records of two scholarly articles); the election of 1928 TBD | 1.56, 3 December 2026 |
| PL-PATH-C-1926-28 | Chapter II / path C | Piłsudski in the shadow: the ultimatum, the second coup, the list of the ZNR at the election of 1928 | Alternate history; background documented | 1.56, 3 December 2026 |
| PL-KPRP-GOALS-1923 | Communists / strikes | Political goal of the KPRP in 1923: overthrow of the cabinet by a general strike | Researched and approved; implemented as the KPP goal | Stage 8, part 8f, 4 October 2026 |
| PL-PPS-CURRENTS-1922-1926 | PPS factions | Support for the stance rules of the Piłsudczycy (strong) and the Centrum (partial) | Researched and approved; documentation only | Stage 8, part 8f, 4 October 2026 |
| PL-CKW-THIRD-LEFT-1.64 | PPS leadership / gameplay | Adam Próchnik as the third candidate of the Left for the Committee in chapter I | Gameplay simplification; historical membership TBD | 1.64, 5 December 2026 |
| PL-CARDS-1.65 | Cards / gameplay | The trade union's grudge, the talks by groups, the contact with the KPP as a card of its own, the list of BBWR at a very friendly relation, the founding page of BBWR or the ZNR | Gameplay simplification; no new historical claim | 1.65, 5 December 2026 |
| PL-CARDS-1.66 | Cards / gameplay | The opening page of July 1922, the criticism of parliament as an event with „Nie reaguj”, the texts of the talks and of the unions, the economic programme retired | Gameplay simplification; Nowak as „bezpartyjny konserwatysta” at the user's decision, against his recorded ties to the SPN (Kornat, Wołos) | 1.66, 5 December 2026 |
| PL-CARDS-1.67 | Cards / gameplay | The plain introduction of the cabinet formation, the Marshal options by party, the last vote of every presidential election, the texts of the clashes of the Milicja and of the services, the card of unity, longer rests of the party cards | Gameplay simplification; a vote for Zamoyski or blank ballots in XII 1922 is an alternate-history outcome | 1.67, 5 December 2026 |
| PL-CARDS-1.68 | Cards / gameplay | No threat against a cabinet with a majority without PPS, the texts of the card of the army and „Stoimy z Marszałkiem”, no warning of a coup, the crisis cabinet, the grudge of a union for a year, the answers on the Hromada, „Kogo reprezentujemy”, the support of a cabinet, half a step of dues, „Nie rób nic” on the bills of the right, the name Akcja Socjalistyczna | Gameplay simplification | 1.68, 5 December 2026 |
| PL-CARDS-1.69 | Cards / gameplay | The Workers' University Society at once, „Nie podejmuj kontaktu” with the KPP, the event „Komitety bezrobotnych”, Piłsudski's speech of 1922 in September, the strength of the union organisation in words, the variants of a cabinet in lines, the folded unavailable options | Gameplay simplification; the committees of the unemployed researched (Wachowska 1981); the answer of PPS TBD | 1.69, 9–10 December 2026 |
| PL-CARDS-1.70 | Cards / gameplay | The summary of our offer in lines, the result of the formation in the user's sentence, the rule of the election of the President in plain words, the closing sentence and the result of restraint after the assassination, the broken word of the Left said only after a campaign | Gameplay simplification; no new source | 1.70, 10 December 2026 |
| PL-CARDS-1.71 | Cards / gameplay | The card „Piłsudski i wojsko” from July 1923 as the position of the party, the results of the cards of the line in one sentence, the contact with the KPP at most twice in a chapter and the card „Współpraca z KPP”, the fall of a cabinet in plain words, the summary in opposition, the card of a wage dispute | Cutter for the army; Sacewicz, Karbowniczek and Nowak, Hass, Wachowska and the IV Conference of the KPP for the KPP; gameplay simplification and alternate history | 1.71, 10 December 2026 |
| PL-CARDS-1.72 | Cards / gameplay | The campaign „W obronie Republiki” counts as a campaign in defence of democracy for the broken word of the Left | Gameplay simplification; no new source | 1.72, 10 December 2026 |
| PL-CARDS-1.73 | Cards / gameplay | The card of a wage dispute with the situation, its cause, the leaders of the unions, the sides and our choices; the strike and the threat in whole sentences; our demands on the repair of the currency only when Grabski needs PPS; the times that weigh on the cabinet in plain sentences | Gameplay simplification; no new source; the strength of PPS in each union TBD | 1.73, 10 December 2026 |
| PL-CARDS-1.74 | Cards / gameplay | No characteristics on the month page; „Nie reaguj” with the effects of „Idź w zaparte” and „Przekonaj” for a faction without a demand; the review of a toleration as one simple card with a persuasion for 2 resources; the answers of the parties in plain sentences | Gameplay simplification; no new source | 1.74, 10 December 2026 |
| PL-CARDS-1.75 | Cards / gameplay | No motion after our own withdrawal; no sentence on the fighting on the army card; one letter of the KPP; the outcome and the balance of the coup in the user's words; two elections of the President | Gameplay simplification; new source PL-PRESIDENT-ELECTIONS-1926 | 1.75, 10 December 2026 |
| PL-CARDS-1.76 | Cards / gameplay / interface | The amendment of 1926 explained; the reappointed cabinet as an open breach; one faction on the card of unity; three options and two portfolios in a cabinet of the camp; the clubs on the hemicycle and the parties of a joint list in the results | Gameplay simplification; alternate history for the portfolios | 1.76, 10 December 2026 |
| PL-CARDS-1.77 | Cards / gameplay | One joint campaign on land with both PSL; the campaign „Ziemia bez wykupu”; the threat of the premier after a vote of PPS against the package of its own cabinet; NPR and the Christian Democrats no longer decide the agreement „W obronie Republiki” | Gameplay simplification; the position of PPS on compensation TBD | 1.77, 11 December 2026 |
| PL-CARDS-1.78 | Cards / gameplay | The twelve bills of the initiative as matters: the bill, the roads outside the Sejm or not taking the matter up; the debate the next month with compromises instead of limited versions; the page „Poza Sejmem” after every vote; a free hand of the governing clubs at a relation of 65; the characteristics on the bills and the roads | Gameplay simplification and alternate-history choices; the date of the clause on the material situation in the draft penal code TBD | 1.78, 12 December 2026 |
| PL-CARDS-1.79 | Cards / gameplay / relations | The relation with the Catholic Church, 0–100 from 30, followed by the Christian Democrats by half; the pulpit below 25 and the pastoral letter below 20; from 60 the silent pulpit, kinder Christian Democrats and unions, stronger campaigns among the Polish peasants and petty bourgeoisie, the church land of the concordat and the grumbling of the Left; the talks with the bishops | Concordat facts after Krasowski (2007); gameplay simplification and alternate-history choices; pastoral letters and the PPS stance on church estates TBD | 1.79, 12 December 2026 |
| PL-CARDS-1.80 | Cards / gameplay / follow-ups | Nine urgent cards that follow a road of a bill card or a law it passed: the farm labourers outside the benefit, the levy, the cement cartel, the Sejm electing the general inspector, the Lwów rally, the KPP on our silence, the factory disaster, the second try of a rejected labour law and the elections of shop stewards; the pastoral letter after our campaign against the clergy | The levy, the match monopoly, the act of 1924, the cement cartel and the act of 1922 after Grata (2008), Landau (1958), Chylak and Dz.U.; gameplay simplification and alternate-history choices; six questions TBD | 1.80, 12 December 2026 |
| PL-CARDS-1.81 | Cards / gameplay / follow-ups | Eight urgent cards that follow a road of a bill card or a law after years, in a crisis (unemployment of 7.5% or more) or under the camp: the benefit fund, the sickness funds, the town council, the cooperative, evictions in winter, the weapons of the Milicja, „Piekło kobiet” and our plan of works with Labour; the Ukrainian partners on the cards of the pacification; an armed Milicja of 400 in a coup | The Unemployment Fund, the commissioners in the sickness funds, Radom 1930, the WSM, the winter protection of 1931, the assemblies act of 1932, the pacification of 1930, „Piekło kobiet” and the Skrzyński cabinet after Chylak, Karbowniczek & Świecich, Samuś (1995), Słowiński (2014), Mazur (1990), Gołota (1993) and Dz.U.; gameplay simplification and alternate-history choices; several questions TBD | 1.81, 12 December 2026 |
| PL-RULES-1.82 | Rules / government / settlement | A motion to dismiss the cabinet left without an answer is voted at the start of the next settlement, before the cabinet's bills, so a falling cabinet cannot pass a law in its last month; the cabinet of experts of 1923 no longer passes the currency reform when PPS in opposition ignores the card | `PL-1922-1926-PM-CANDIDATES`, `PL-1924-FISCAL-CURRENCY`; gameplay simplification | 1.82, 12 December 2026 |
| PL-CARDS-1.83 | Cards / gameplay / Church / bills | The talks with the bishops removed; a compromise in the debate on our bill at most 80% sure; the one-time card „Linia wobec Kościoła” with a truce that silences the pulpit and the pastoral letters until PPS breaks it, or the secular banner | No new source; the card is a game idea; the holidays of 1925 checked and not used | 1.83, 12 December 2026 |
| PL-CARDS-1.84 | Cards / gameplay / Church | The truce of the card „Linia wobec Kościoła” changes no relation; the new line „Wiara i sprawiedliwość społeczna idą razem” seeks the support of the Church at the price of the Left of PPS and the intelligentsia | No new source; an alternate-history line | 1.84, 12 December 2026 |
| PL-CARDS-1.85 | Cards / gameplay / chapter II / President / press / unions | The opening of chapter II; one scheme for every election of the President (own candidate or a likely one backed from the start, the last vote only after ours drops out); no achievements on the month page; „Robotnik”; one reportage option; the amendment with two options; gains of not taking up a dispute; a shorter cost line of a strike | No new source; gameplay simplifications | 1.85, 13 December 2026 |
| PL-CARDS-1.86 | Cards / gameplay / unions / chapter II / bills | The strike page with ticked options and without the general strike, the communists from „chłodne” relations; the criticism of parliament with one option of staying out and its own options under the rule of the camp; the landowners with two options; one housing cooperative; the debate with the result at once; „niezadowolenie X wzrasta/spada” | No new source; gameplay simplifications | 1.86, 13 December 2026 |
| PL-CARDS-1.87 | Cards / gameplay / unions / chapter II / lists / arrests | The harvest dispute once in a chapter, no works councils demanded twice, a settlement with PSL Wyzwolenie under the worker-peasant alliance; the government angered by a political strike; the agreement in defence of the Republic as an event, also for a PPS backing the cabinet; the organisations card hidden when nothing can be done; the democratic left list and the lists of the agreement named by their parties; the arrests certain after the dissolution, lighter when the camp is weak | No new source; gameplay simplifications and an alternate-history outcome | 1.87, 13 December 2026 |
| PL-CARDS-1.88 | Cards / gameplay / chapter II / arrests | The arrests of the opposition also while PPS sits in the cabinet of the camp or backs it: PPS loses nothing and passes over them in silence or protests and leaves the cabinet (withdraws its support), after which the camp arrests none of its people | No new source; a gameplay simplification and an alternate-history outcome | 1.88, 13 December 2026 |
| PL-CARDS-1.89 | Cards / gameplay / chapters I and II | The contact with the KPP also in the Sejm and both cards of the KPP after two years, the talks in the Parliament deck, the bills without resources, no card of a motion our votes cannot change and the answer „O cześć wam, panowie sarmaci…!”, the summary of the offer only when needed, one expansion of the Milicja, TUR founded at once, the secular state as the present line towards the Church, the right for the civilian oversight of the army | No new source; the bill of Szeptycki of 27 VI 1923 after Cutter (2007), pp. 97–98, already in PL-MILITARY-CASE-1923-1926; gameplay simplifications and an alternate-history outcome | 1.89, 13 December 2026 |
| PL-CARDS-1.90 | Cards / gameplay / chapters I and II | Greyed options with their description and reason, the toleration with one card at the end of its term and then without a term, the Milicja on the card „Organizacje PPS”, the arbitration adopting a stronger presidency, two renamed lines, five campaigns with two ticks, the clubs of the Sejm in the State tab, the pastoral letter once in two years, at most two splits of a faction with the parties of the splitters and the reunion, the armed resistance always open, „Lewica w obronie Republiki” with NPR and BBWR in steel grey | No new source; the split of X 1928 after `PL-PPS-SPLIT-1928`; gameplay simplifications and alternate-history outcomes; the names „PPS-Lewica” and „Socjaldemokratyczna Partia Pracy” TBD | 1.90, 13 December 2026 |
| PL-CARDS-1.91 | Cards / gameplay / press / parliament | The press without its distribution and investigation and the popular paper selling from reach 40, the card „Kontakt z Komunistyczną Partią Polski”, the bill of the progressive tax without the memorandum, and the support card of a toleration only when the cabinet acts against us — a package, a broken promise, the police or the militarised railways against our strike, our bill voted down by its parties — or every half year in the dispute over the army | No new source; gameplay simplifications | 1.91, 13 December 2026 |
| PL-CARDS-1.97 | Chapter III / gameplay / economy / electorate / Sejm | The skeleton of chapter III, January 1931 – May 1935: the entry from the balance of chapter II with the months of 1930 and the Marshal Świtalski, the opening page, the start from the menu with the clubs of the Sejm of 1930 and its turnout, the crisis by the policy of the government, the voters who leave the governing parties and come back, the turnout of an election, May Day every year, Daszyński out of the leadership, and the end at the death of Piłsudski in three versions with the balance | Wikipedia [W] on the election of 1930, Świtalski, the Peasant Party and Daszyński; gameplay simplifications; the date of the election of Świtalski and the candidacy of Rataj TBD | 1.97, 17 December 2026 |
| PL-CARDS-1.98 | Chapter III / gameplay / party / unions | Chapter III without a start from the menu, the card „Odpowiedź na kryzys” with four plans and their three steps on the cards of our ministries, the cards „Tracimy członków” and „Związki słabną”, the trade unionists as a fourth faction with their leaders and their party „Polska Partia Pracy”, and the Left growing in the crisis | Friszke (2025) [S] and Wikipedia [W] on the class unions and their leaders, as checked for the outline; gameplay simplifications; the change of the membership of PPS in 1930–1933 TBD | 1.98, 17 December 2026 |
| PL-CARDS-1.99 | Chapter III / gameplay / events / Sejm | The rule of the camp of Piłsudski: the prime ministers of 1930–1935, the name day of the Marshal, the summary courts, the ban of the Camp of Great Poland, the camp in Bereza Kartuska, the Brest trial, the insurance in one office, the election of the President of 1933, the new constitution, the card „Warunki poparcia”, the financial crisis of 1931 and the reform of the schools | Wikipedia [W], przystanekhistoria.pl and dzieje.pl [E], Kwartalnik Kresowy 2022, Klimiuk and Musiał [S], Wiadomości Banku Polskiego 1931 and Dz.U. [P]; gameplay simplifications; the behaviour of PPS at the election of 1933 and its reaction to the ban TBD | 1.99, 18 December 2026 |
| PL-CARDS-2.00 | Chapter III / gameplay / events / elections | The path with the minorities: its condition, the trust of the Bund, the squads at the universities of 1931 with the joint self-defence, and the joint list with the Bund and the worker and peasant parties of the minorities | Wierzcholska (2013), Aleksiun and Srebrakowski [S], Wikipedia [W]; gameplay simplifications; a joint self-defence and the minority parties of such a list TBD | 2.00, 18 December 2026 |
| PL-CARDS-2.02 | Cards / chapter III / our rule | The partner that rejects a step of the crisis plan with four answers, the dissolution by our premier, Niedziałkowski as our premier and the death of Skrzyński in IX 1931, the right growing in the crisis, our versions of the summary courts, of the bans of the Camp of Great Poland and of the National Radical Camp and of a minister shot, the state insurance unlocked, and our amendment of the constitution (the Sejm regains its full power, a Chamber of Labour in place of the Senate) | Wikipedia on Skrzyński, Niedziałkowski, Arciszewski and the National Radical Camp; Dz.U. 1928 nr 33 poz. 315 and Dz.U. 1931 nr 79 poz. 622; gameplay simplifications; alternative course | 2.02, 20 December 2026 |
| PL-CARDS-2.09 | Cards / chapter III / ludowcy / pact / marriage | The Stronnictwo Ludowe as one club, list and relation from III 1931, PSL „Wyzwolenie” joining PPS with the faction „Chłopi”, the card „Lewiatan proponuje pakt” in the whole chapter III without anti-capital initiatives of PPS for 5 years and the card „Śluby cywilne i rozwody” of X–XII 1931 | PL-CARDS-1.97, Wikipedia, the record of the project of 28 V 1929, two articles and three pages on the Lewiatan seen in search results; gameplay simplifications; alternative course; the stance of PPS on the marriage project and the name Lewiatan after 1932 TBD | 2.09, 27 December 2026 |
| PL-CARDS-2.10 | Chapter IV / gameplay / economy / Sejm | The skeleton of chapter IV, June 1935 – August 1939: the entry after the death of Piłsudski with the piłsudczycy weaker, the premiers Kościałkowski and Składkowski appointed by the President, „Sanacja”, OZN and ZNR, the elections of 8 IX 1935 and 6 XI 1938 under the constitution of chapter III, the Marshals Car and Makowski against a candidate of PPS, the recovery with the investment plan and the Central Industrial District, and the balance after August 1939 | Wikipedia, the Library of the Sejm, Dz.U. 1935 nr 47 poz. 319, Monitor Polski 1938, dzieje.pl, IPN, articles seen in search results; gameplay simplifications; alternative course of the elections; the order of the dissolution of BBWR and the candidate of PPS for the Marshal TBD | 2.10, 27 December 2026 |
| PL-CARDS-2.11 | Cards / chapter IV / KPP / elections / strikes | The card „Komuniści proponują zjednoczony front” with the united popular front, the pact of non-aggression or a refusal, the ludowcy refusing PPS while the front lasts, the electoral law of the sanacja of 1935 with 208 MPs and a boycott or a start, the electoral law of the right with a boycott, a political strike or nothing, the strikes of the spring of 1936 with Lwów, the trial in Moscow and the funeral of Daszyński | Wikipedia, marxists.org, Żarnowski, zpe.gov.pl, zaxid.net, Ilustrowana Republika, Papers Past and dzieje.pl (seen in search results); gameplay simplifications; alternative course; the dead of Lwów, the seats of 1935, the form of the pact of 1935, the stance of PPS on the trial and its role in the strikes of 1936 TBD | 2.11, 27 December 2026 |
| PL-CARDS-2.12 | Cards / chapter IV / Bund / KPP / ludowcy / elections | The cards „Pogromy w miasteczkach” with the strike of the Bund, „Getto ławkowe” with TUR, „Wielkie budowy” and „Wielkie inwestycje”, „Wielki strajk chłopski” with a solidarity strike, „KPP rozwiązana” with the end of the KPP, „Wybory 1938” with a turnout depending on our unions and support, and „Rząd Obrony Narodowej” with an invitation | Wikipedia, encyclopedia.com, jta.org, czasopisma.uni.lodz.pl, Ostasz (IPN), dzieje.pl, przystanekhistoria.pl and Kultura Paryska (seen in search results); gameplay simplifications; alternative course; the date of the strike of the Bund and the support of PPS, the stance of PPS on the benches and the COP, former communists in PPS and who refused the government of national defence TBD | 2.12, 27 December 2026 |
| PL-CARDS-2.13 | Cards / chapter IV / our rule / Bund / ludowcy / economy | The variants under our rule: „Pogromy w miasteczkach” with the police and the army, „Środowiska narodowe żądają getta ławkowego”, „Centralny Okręg Przemysłowy” public or with private capital, „Wielki strajk chłopski” against our cabinet, the KPP not dissolved while it governs, and „Rząd Obrony Narodowej” under our cabinet | history.com, the English Wikipedia on the Danzig crisis, a Dutch press chronicle of 1939 (dbnl.org), Ostasz (IPN) and dzieje.pl (seen in search results); gameplay simplifications; alternative course; the shares of private capital in the district, the demands of a peasant strike against a cabinet of the left and the composition of a government of national defence under PPS TBD | 2.13, 27 December 2026 |
| PL-CARDS-2.14 | Cards / chapter IV / sanacja / President / army / Piłsudczycy | The dispute in the sanacja after Piłsudski: „Następcy Marszałka”, „Obóz prezydencki szuka kontaktu z PPS”, „Prezydent proponuje współpracę”, „Obóz Zjednoczenia Narodowego” with the split into OZN and the club „Zjednoczenie Pracy i Demokracji” or the agreement of the President with the Marshal, „Wojskowi szykują zamach” with the coup of the military, and „Piłsudczycy po śmierci Marszałka” | Łossowski (Dzieje Najnowsze, Niepodległość i Pamięć), dzieje.pl, the English Wikipedia on Rydz-Śmigły and on the Camp of National Unity, texts of 1937 in the Jagiellonian Digital Library (seen in search results); gameplay simplifications; alternative course; contacts of the President with PPS, the exact days and the youth of OZN TBD | 2.14, 27 December 2026 |
| PL-CARDS-2.15 | Cards / chapter IV / opposition / ludowcy / centre / sanacja / right | The alliances of the opposition: „Opozycja wobec OZN” with the demonstration, the Stronnictwo Pracy of X 1937 and the Democratic Clubs on the month page, „Z kim idziemy?” with the alliance with the ludowcy or the democratic bloc, „Wspólna obrona konstytucji” under an authoritarian right, and the effects in the peasant strike, the boycott of 1938, the joint lists and the Government of National Defence | dzieje.pl and the Polish Wikipedia on the Front Morges, the Polish Wikipedia on the Stronnictwo Pracy, the English Wikipedia on the Democratic Clubs; gameplay simplifications; alternative course; the refusal of PPS to join the Front Morges, its stand on OZN and a joint protest against OZN TBD | 2.15, 27 December 2026 |
| PL-CARDS-2.16 | Cards / chapter IV / sanacja / democratic bloc | The Government of National Defence with the democratic bloc: the sanacja invites PPS with a relation of 12 or more instead of 20, and the party of the centre takes one of the portfolios offered to PPS, never the Interior, Military or Foreign Affairs | no new source; gameplay simplification measured on the report of 2.15 | 2.16, 27 December 2026 |
| PL-CARDS-2.17 | Cards / chapter IV / czyn rewolucyjny / ludowcy / communists | The rising of the left and the peasants as the czyn rewolucyjny of chapter III: in chapter IV only after the wide strikes of the spring of 1936 and a solidarity strike with the peasants broken up by the police, also alone as in chapter III, better chances with the alliance with the ludowcy, the portfolios of the partners after a win, the term of prison after a defeat with an amnesty, and one new czyn in chapter IV | no new source; gameplay simplification measured as in PL-CARDS-2.08 | 2.17, 28 December 2026 |
| PL-CARDS-2.18 | Cards / chapter IV / right / President | The right in chapter IV: the card „Zmiany w środowisku ND” in the user's words with one option, the rigged election of the President under a right that governs in an authoritarian way, the card with a protest, a general strike or nothing, the czyn after a broken strike, and the death of Dmowski on 2 I 1939 with an election at once when he is President | outline of chapters III–IV, §13 (Polish Wikipedia: Roman Dmowski; Stronnictwo Narodowe); gameplay simplification and alternate-history outcome | 2.18, 28 December 2026 |
| PL-CARDS-2.19 | Cards / chapter IV / President | The option with Mościcki on the election of the President in chapter IV names him the candidate of the sanacja and improves the relation with the sanacja instead of the relation with the dead Piłsudski | none new; gameplay simplification | 2.19, 28 December 2026 |
| PL-CARDS-2.20 | Cards / chapters III–IV / Soviet Poland / purge | Soviet Poland after a won czyn: the Tymczasowy Rząd Ludowy, the election with one list, the seven demands of Moscow with the limit of refusals, the PZPR, the peasant strike against the kolkhozes and the purge of 1937 with its four outcomes | [W] Komunistyczna Partia Polski; [W] Operacja polska NKWD (1937–1938); alternate history and gameplay simplification; the eastern lands in the programme of the KPP and the source for the PZPR TBD | 2.20, 28 December 2026 |
| PL-CARDS-2.21 | Cards / chapters III–IV / Soviet Poland / people's republic / purge | The cards of Soviet Poland in the user's words: two options without playing for time, no sentences on the patience of Moscow, the purge from I 1938 with handing over our people ending the game, and „Kolektywizacja wsi” and „Wrogowie ludu” in the people's republic | None new; the use of „socjalfaszyzm” by the KPP TBD | 2.21, 28 December 2026 |
| PL-CARDS-2.22 | Cards / chapter IV / KPP / cabinet / Spain / USSR | A cabinet of PPS with ministers of the KPP or its support from outside after a fair election, the joint list of the Popular Front, the departure of the KPP, and seven cards: the portfolios, the alarm of the right, the amnesty, the pact with the Soviet Union, the nationalisation, the volunteers for Spain and the Moscow trials | Wikipedia (the Franco-Soviet pact, the International Brigades), zaoerv.de, przystanekhistoria.pl, Res Gestae, POLIN, IPN (seen in search results); gameplay simplifications; alternative course; the outlawing of the KPP, the outbreak of the war in Spain, the citizenship of the Dąbrowszczacy, the stance of PPS on Spain and the demands of the KPP TBD | 2.22, 28 December 2026 |
| PL-EPILOGUE-1939 | Epilogue / September 1939 / end of the game / achievements | The epilogue of September 1939 after the balance of chapter IV: the German attack, the fast advance, what becomes of the government and Warsaw defending itself, Soviet Poland at the end of August; the page of the end and three achievements | dzieje.pl, Zintegrowana Platforma Edukacyjna, PAP, Przegląd Historyczno-Wojskowy, Wikipedia, Folia Historica, Niepodległość i Pamięć (seen in search results); gameplay simplifications; alternative course; the date the President left Warsaw and the part of the unions in the workers' battalions TBD | 2.23, 28 December 2026 |
| PL-CARDS-2.24 | Measurements of chapters III–IV / texts after a revolution | The texts of the elections, of the card on the people of the sanacja, of the ban of the National Radical Camp and of the top bar after a victorious revolution, and the measurements of the military coup, of the cards of a month and of support for democracy | No new source; the user's answers of 28 December 2026; gameplay simplifications; measurements of scripted walks | 2.24, 29 December 2026 |
| PL-CARDS-2.25 | Constituent assembly / President after a revolution / democracy / coup of the national democrats | The constituent assembly of the people's republic, the Constitution of 1921 or a Chamber of Labour in place of the Senate, and the election of a President; support for democracy returning under a freely elected cabinet with PPS; the chance of the plot of the national democrats | Śliwa (Dzieje Najnowsze 1979), Suleja (przystanekhistoria.pl), read in the text; the user's answers of 29 December 2026; gameplay simplifications; alternative course; the vote of the ludowcy on a Chamber of Labour TBD | 2.25, 29 December 2026 |
| PL-CARDS-2.26 | Cards / right / press | One answer by force on the card „Prawica na ulicach”: the police disperse the gatherings and confiscate the National Democratic press | The user's note of 29 December 2026; PL-CARDS-1.94; gameplay simplification | 2.26, 29 December 2026 |
| PL-FOREIGN-1923-25 | Foreign policy / 1923–1925 | The decision of the Conference of Ambassadors on the eastern border of 14–15 March 1923, the raid on Stołpce of 3–4 August 1924 and the Border Protection Corps, the agreements with Czechoslovakia of 23 April 1925 and the treaties of Locarno with their ratification of 3 March 1926 | Pisuliński (Dzieje Najnowsze 2024) and Balcerak, read in the text; Straż Graniczna, dzieje.pl, Dziennik Ustaw and Wojciechowski, seen in search results; Wikipedia as a pointer; the stance of PPS on Locarno TBD | 2.27, 29 December 2026 |
| PL-CARDS-2.27 | Cards / chapter I / foreign policy | The hidden state of foreign policy, the premier who decides and the partner who persuades him or threatens to leave the cabinet, the events „Mocarstwa uznają granicę wschodnią”, „Napad na Stołpce”, „Minister z Pragi w Warszawie” and „Locarno”, and the card „Sprawy zagraniczne” of our premier | The user's decisions of 29 December 2026; PL-FOREIGN-1923-25; gameplay simplifications; alternative course; measurements of scripted campaigns | 2.27, 29 December 2026 |
| PL-FOREIGN-1927 | Foreign policy / 1927–1928 | The conference of the staffs of Poland and Czechoslovakia of 26–29 April 1927 and the exchange of intelligence from October 1927, the killing of the Soviet envoy of 7 June 1927 and its settlement, the dispute with Lithuania before the League of Nations in 1927 and the negotiations of Königsberg in 1928 | Balcerak, Bułhak, Gmurczyk-Wrońska, Dębski and Malužinas, all read in the text; the stance of PPS — TBD | 2.28, 29 December 2026 |
| PL-CARDS-2.28 | Cards / chapter II / foreign policy | The events „Oficerowie z Pragi” (IV 1927) and „Spór z Litwą” (XII 1927), the joint plan of defence that makes an alliance with Prague easier, and no card on the killing of the Soviet envoy | The user's decisions of 29 December 2026; PL-FOREIGN-1927; gameplay simplifications; alternative course; measurements of scripted campaigns | 2.28, 29 December 2026 |
| PL-FOREIGN-1932-34 | Foreign policy / 1932–1935 | The pact of non-aggression with the Soviet Union of 25 July 1932 and its reception in Paris and Bucharest, the proposal of Beneš of 3 February 1933, the declaration with Germany of 26 January 1934, the statement of Geneva of 13 September 1934 on the minorities treaty and the Eastern Pact of 1934 | *Dziennik Ustaw*, Gmurczyk-Wrońska, Walczak, Kornat, Tomaszewski and Valenta, Balcerak, Kamiński, Wojdyło, Żarnowski, Kania, Jeziorny, Dessberg, Pilarski and „Naprzód”, read in the text; Chmielewska seen only as an abstract; the stance of PPS on the pact of 1932 and on the minorities treaty — TBD | 2.29, 29 December 2026 |
| PL-CARDS-2.29 | Cards / chapter III / foreign policy | The events „Pakt o nieagresji z Moskwą” (VIII 1932), „Pakt przyjaźni z Czechosłowacją” (II 1933), „Umowa z Hitlerem” (II 1934), „Liga Narodów i mniejszości” (IX 1934) and „Pakt wschodni” (X 1934), and the historical course of a cabinet without PPS | The user's decisions of 29 December 2026; PL-FOREIGN-1932-34; gameplay simplifications; alternative course; measurements of scripted campaigns | 2.29, 29 December 2026 |
| PL-FOREIGN-1936-39 | Foreign policy / 1936–1939 | The remilitarisation of the Rhineland of 7 March 1936, the loan of Rambouillet of 6 September 1936, the sales of Polish arms to both sides of the Spanish war and the collections of the class unions, the ultimatum to Lithuania of 17 March 1938, the ultimatum over Zaolzie of 30 September 1938, the demands of Hitler from 24 October 1938 and their concealment, the occupation of Prague, the British guarantee and the Air Defence Loan of March 1939, the denunciation of the declaration of 1934 and the mobilisation of August 1939 | Stawecki, Mazur, Davion, Kabaciński, Zalega, Vitas, Kornat, Żarnowski, Zielony and Krzyżanowski, read in the text; the White, Yellow and Blue Books, FRUS, Pietrzak, Turek, Allen, Miszewski and „Robotnik” taken from the list of 29 December 2026; when the whole cabinet learned of the demands, the number of Poles in Zaolzie and the day of joining the non-intervention agreement — TBD | 2.30, 30 December 2026 |
| PL-CARDS-2.30 | Cards / chapter IV / foreign policy | The events „Pożyczka z Francji” (IX 1936), „Pomoc dla Hiszpanii” and „Broń dla Hiszpanii” (X 1936), „Na Kowno!” (III 1938), „Zaolzie” (X 1938), „Żądania Hitlera” (I 1939), „Hitler zrywa umowę” (V 1939) and „Ostatnie dni pokoju” (VIII 1939), four pages of news from the world (II 1933, III 1936, III 1938, X 1938), the spring of 1939 without a card, the epilogue that follows both hidden scales and the historical course of a cabinet without PPS | The user's decisions of 30 December 2026; PL-FOREIGN-1936-39; gameplay simplifications; alternative course; measurements of scripted campaigns and of the player's scenarios | 2.30, 30 December 2026 |
| PL-KLAIPEDA-1939 | Foreign policy / March 1939 | The German demand of 20 March 1939 that Lithuania cede the territory of Memel (Klaipėda), the Lithuanian acceptance of 21 March and the treaty and entry of the Wehrmacht of 23 March 1939 | Foreign Relations of the United States 1939, vol. I, document 84; M. Bertz, LeMO, Deutsches Historisches Museum (2010); the day of the signature TBD | 2.31, 30 December 2026 |
| PL-CARDS-2.31 | Cards / chapter IV / foreign policy | The concessions to Hitler in three steps: the third answer „Przyjmij żądania” on the card „Żądania Hitlera” (I 1939), the cards „Rząd oddaje Gdańsk” (II 1939), „Hitler żąda Pomorza” (VI 1939) and „Rząd oddaje Pomorze” (VII 1939), the chance that a cabinet of others gives way, the partners who leave our cabinet, the plot of the military, the general strike in defence of the land, the epilogue of the concessions and the achievement „Ani kroku dalej” | The user's decisions of 30 December 2026; PL-FOREIGN-1936-39; PL-KLAIPEDA-1939; gameplay simplifications; alternate history throughout; measurements of scripted campaigns and of the player's scenarios | 2.31, 30 December 2026 |
| PL-ANTICOMINTERN-1936-38 | Foreign policy / 1936–1939 / the right and Germany | The Anti-Comintern Pact of 25 November 1936, joined by Italy on 6 November 1937, the German proposal of 24 October 1938 that tied Danzig and the road across Pomerania to Poland's joining the pact, and the national democrats' view of Germany as the greatest threat and of the pact as an attempt to draw Poland into the German orbit | W. Suleja, Przystanek Historia (IPN); T. Koziełło, Annales UMCS, Sectio K, 12 (2005), pp. 126 and 139; the English Wikipedia for the two dates; who on the right favoured an understanding with Hitler TBD | 2.32, 30 December 2026 |
| PL-CARDS-2.32 | Cards / chapter IV / foreign policy | The alliance of the authoritarian right with Hitler: the decision of January 1939 with a chance by the state of the game, the cards „Pakt z Hitlerem” (II 1939), „Gdańsk w rękach Niemiec” (III 1939) and „Wojskowi przeciw paktowi” (VI 1939), the page „Przewrót wojskowych” (VII 1939), the card „Ustawy przeciw Żydom” under a premier of the national democrats and the epilogue of the pact | The user's decisions of 30 December 2026; PL-ANTICOMINTERN-1936-38; PL-FOREIGN-1936-39; gameplay simplifications; alternate history throughout; measurements of scripted campaigns and of the player's scenarios | 2.32, 30 December 2026 |
| PL-PRAGUE-1933-38 | Foreign policy / 1933–1938 / Poland and Czechoslovakia | The Czechoslovak generals who wanted an agreement with Poland and the politicians who held it back, the Czechoslovak–Soviet treaty of mutual assistance of 16 May 1935, the Polish minority beyond the Olza and its grievances about schools and language, the offer of Beneš of September 1938 and the Polish ultimatum, and the mobilisation of Czechoslovakia in September 1938 | M. K. Kamiński, Dzieje Najnowsze 46 no. 2 (2014), pp. 15–23; M. Kornat, Dzieje Najnowsze 57 no. 2 (2025), pp. 105–123; the English Wikipedia for the censuses and the dates; the agreement of 1925 on minorities, the grievances of 1935–38 in detail and the first name of General Bláha TBD | 2.33, 30 December 2026 |
| PL-CARDS-2.33 | Cards / chapter IV / foreign policy | The alliance with Czechoslovakia and the war of autumn 1938: the card „Polacy za Olzą” after the staffs began to cooperate, the proposal of Prague of April 1938 („Sojusz z Czechosłowacją”), the card „Praga wzywa sojusznika” of September 1938 in three variants, a cabinet of the ludowcy without the right that takes the same path by itself, the two epilogues „Październik 1938” and the achievement „Dotrzymane słowo” | The user's decisions of 30 December 2026; PL-PRAGUE-1933-38; PL-FOREIGN-1936-39; gameplay simplifications; alternate history throughout; measurements of scripted campaigns and of the player's scenarios | 2.33, 30 December 2026 |
| PL-ARMY-1936-39 | The army / 1936–1939 / PPS and the defence of the state | The six-year plan of expansion of the army of 1936 and its shortage of money, the General Inspector of the Armed Forces as the designated commander-in-chief and the lack of front commands until 10–11 September 1939, the programme of Radom and the proposal of PPS of June 1938 on the military training of workers, the Fundusz Obrony Narodowej and Obrona Narodowa, and the plan „Zachód” of March 1939 | Koreś, Deszczyński, Wojtaszak, Stawecki, Wysocki, Gnat-Wieteska, Kosiński, Żarnowski, Kołodziejczyk, Margielewicz and Dziennik Ustaw, read in the text; who made the proposal of June 1938 and whether front commands were proposed before the war TBD | 2.34, 30 December 2026 |
| PL-CARDS-2.34 | Cards / chapter IV / the army | The four cards of the army: „Dodatkowe pieniądze dla wojska” (XI 1936–1938), „Kto dowodzi” (I 1938), „Uzbrojenie ludu” (VI 1938, a government and a party variant) and „Plan wojny” (III 1939); the readiness of the army from „Sprawy wojskowe”, the industrial district and the Rząd Obrony Narodowej; the relation of the army with PPS; the epilogue by four levels | The user's decisions of 30 December 2026; PL-ARMY-1936-39; gameplay simplifications; every decision of the cabinet is alternate history; measurements of scripted campaigns and of the player's scenarios | 2.34, 30 December 2026 |
| PL-MOSCOW-1935-41 | Foreign policy / 1935–1941 / the Soviet Union, the Comintern and its neighbours | The Soviet pacts of mutual assistance with France and Czechoslovakia of May 1935, the dissolution of the KPP by the Comintern on 16 August 1938, the conditions of admission to the Comintern, the Soviet treaties with Estonia, Latvia and Lithuania of autumn 1939 and their end in June – August 1940, and the pact of Hitler and Stalin of 23 August 1939 | The Polish and the English Wikipedia, read through a fetching agent; a weak, tertiary source; the clause on sovereignty and the numbers of troops of the Baltic treaties, the content of the conditions of the Comintern and a direct Soviet offer of help to Poland in 1939 TBD | 2.35, 30 December 2026 |
| PL-CARDS-2.35 | Cards / chapter IV / foreign policy | The alliance with the Soviet Union: the pact of mutual assistance on the card of the communists and on „Sprawy zagraniczne”, its denunciation by a later cabinet, the card of the Comintern in two variants („Miejsce w Kominternie”, „Zjednoczenie z komunistami”), the cards „Lotniska dla Armii Czerwonej”, „Garnizony Armii Czerwonej” and „Przewrót”, the epilogues „Lato 1941” and of the coup, and the new epilogues of Soviet Poland | The user's decisions of 30 December 2026; PL-MOSCOW-1935-41; gameplay simplifications; the whole path is alternate history; measurements of scripted campaigns and of the player's scenarios | 2.35, 30 December 2026 |
| PL-WEST-1939 | Foreign policy / the army / May–September 1939 | The staff talks in Paris of 15–17 May 1939 and the protocol of 19 May 1939 with its offensive „avec les gros” from the fifteenth day, the political agreement put off until 4 September 1939, the conclusions of the French and British staffs of 4 May 1939, the operations in the Saar of September 1939 and the credits of August 1939, the military talks of France, Britain and the Soviet Union in Moscow from 12 August 1939, the Soviet demand of 14 August for the passage through the Wilno corridor and Galicia, the pressure on Warsaw of 18–20 August and the Polish refusal, the prolongation of the non-aggression pact until 1945 and the stance of PPS | Polish Documents on Foreign Policy 1938–1939 (PISM), Mazur, Carley, Kornat, FRUS, Dziennik Ustaw and Żarnowski, read in the text; a Polish demand for a more precise wording of the protocol, the wording of the Soviet question of 14 August, the fate of the formula of 23 August and the stance of PPS and of the ludowcy on the passage — TBD | 2.36, 30 December 2026 |
| PL-CARDS-2.36 | Cards / chapter IV / foreign policy | The cards „Rozmowy sztabów w Paryżu” (V 1939, our premier) and „Przemarsz Armii Czerwonej” (VIII 1939, our premier and our ministers under another premier), the agreement of the three powers, the coup of the military after the consent, the new sentences of „Ostatnie dni pokoju”, the epilogue „Październik 1939”, the two new versions of the usual epilogue and the achievement „Front na Wiśle” | The user's decisions of 30 December 2026; PL-WEST-1939; gameplay simplifications; the condition put to France, the consent to the passage and everything after them are alternate history; measurements of scripted campaigns and of the player's scenarios | 2.36, 30 December 2026 |
| PL-CARDS-2.37 | Cards / chapter IV / foreign policy | After the report of 2.35: PSL „Wyzwolenie” as a separate party stays in the cabinet of a party that joins the Comintern while PSL „Piast” and the united Stronnictwo Ludowe leave, the KPP in the cabinet costs the relation of the army 10 points instead of 20 and its outside backing 5 instead of 10, the epilogue „Lato 1941” earns its own achievement instead of the three of September 1939, and after a defeated coup of the supporters of the Soviet Union PPS forms no cabinet with the communists | The user's notes and decisions of 30 December 2026 (K1 A, O1 C); gameplay simplifications without a new source; measurements of scripted campaigns and of the player's scenarios | 2.37, 30 December 2026 |
| PL-CARDS-2.38 | Cards / ministry / the army | The option „Awansuj oficerów wiernych rządowi” of the card „Sprawy wojskowe” after the death of Piłsudski: it speaks of the officers tied to the sanacja, no longer lowers the relation with Piłsudski, and names the Piłsudczycy of PPS only while they are in the party; the options with the Milicja of „Uzbrojenie ludu” keep their texts of 2.34 | The user's decisions of 30 December 2026; gameplay simplification without a new source | 2.38, 30 December 2026 |
| PL-CARDS-2.39 | Cards / chapter IV / foreign policy | Stage 10, the measurements of the whole foreign policy and the corrections after them: France accepts the condition of the staff talks in Paris less readily, the military may answer the consent to the Soviet garrisons with a coup, the strike against the pact with Hitler wins less often, the pact with Hitler during a civil war has an epilogue of its own, and in chapter IV a movable event card waits a month when the month would have more than three | The user's decisions of 30 December 2026; gameplay simplification and alternate-history outcome without a new source | 2.39, 30 December 2026 |
| PL-CARDS-2.40 | Cards / whole game | One game, one script: the whole game of 1922–1939 played by one script with a home line and a foreign line, and the corrections after its first 350 games: the cabinet of the nationalist coup is „rząd narodowców”, no card „Rząd Obrony Narodowej” and no stance card under the government of the military, the stance card after the death of Piłsudski is „Stosunek do rządów sanacji” and moves the relation with the sanacja, the plot of the national democrats comes a little more rarely, and several Polish sentences are corrected | The user's decisions of 30–31 December 2026; gameplay simplification without a new source | 2.40, 31 December 2026 |
| PL-CARDS-2.41 | Cards / whole game | Repairs after the critical review of 2.40: the abuses at the elections after 1930, votes that no longer fall below zero, PPS that no longer backs a government and condemns it at once, the reactions after the death of Piłsudski, the balances of the chapters, costs and hidden effects written on the options, sixteen dead cards removed, and the players of the measurements | The user's decisions of 31 December 2026; gameplay simplification | 2.41, 31 December 2026 |
| PL-FACTS-2.41 | Cards / historical sentences | About 50 sentences of the cards checked in the sources: the command of the army 1926 and 1936, the penal code of 1932, the acts on insurance, unemployment and rents, the cabinet of Świtalski, the eight million of 1928, the deputies of the Hromada, 1 May 1928, the staff conference of 1927, the vote of 26 January 1934, the Moscow trial of 1936 and others | Acts in the Dziennik Ustaw, scholarly articles, the press; Wikipedia where no better source was found | 2.41, 31 December 2026 |
| PL-CARDS-2.42 | Cards / 1926–1939 | The spring of 1926 (the right breaks the cabinet of Skrzyński, no coup before May), the election of 1930 (larger abuses, a fifth of the voters of PPS), the card „Sanacja szuka głosów” and the page of the second vote on the constitution, the sanacja against the bills of the opposition, the new reasons for the Government of National Defence | The user's decisions of 31 December 2026 and 1 January 2027; gameplay simplification and alternate history; the facts by the entries named | 2.42, 1 January 2027 |
| PL-CARDS-2.43 | Cards / whole game | Weaker campaigns that always put somebody off, the constant loss of voters with its reasons on the month page, the tiredness with sharp means, the demands of the factions, the change of course towards the cabinet, the price of not taking a matter up | The user's decisions of 31 December 2026 and 1 January 2027; gameplay simplification; the facts by the entries named | 2.43, 1 January 2027 |
| PL-CARDS-2.44 | Cards / whole game | The yearly income and costs of the party, campaigns with a price, the money of the state and the committee of inquiry, five levels of TUR, collective agreements, the yearly repressions of the sanacja, the readers of „Robotnik” | The user's decisions of 31 December 2026 and 1 January 2027; Notkowski 1988, Nartonowicz-Kot 2001, Michałowski 1985–1986, the act of 14 April 1937; gameplay simplification | 2.44, 1 January 2027 |
| PL-CARDS-2.45 | Economy / whole game | The taxes once a year and their four kinds, the strike of capital and the settlement, the output above 105, the countryside, the growth of etatism, parliamentarism and unionism, the joint lists from 60, the follow-ups of the laws as events | The user's decisions of 31 December 2026 and 1 January 2027; the acts of 15 June 1923 and 15 July 1925, Landau 1987; gameplay simplification, the state match monopoly as alternate history | 2.45, 1 January 2027 |
| PL-CARDS-2.46 | Cards / 1926–1939 | The sanacja without a majority looks for a partner, gives way or closes the Sejm (January 1931), the memorandum for the President (1937), the partner that fears a prime minister of PPS, our premier in the Government of National Defence, stronger plotters and easier rare endings | Dziennik Polski (Lwów), 17 November 1937, after „Ekspress Poranny”; the rest alternate history and gameplay simplifications | 2.46, 1 January 2027 |
| PL-CARDS-2.47 | Cards / 1922–1939 | Corrections after the plan of repairs: who is affected by the financial crisis, the candidate of the endecja for the Marshal, the vote on a committee of inquiry, our ministers in the cabinet of the sanacja, the talks paid by the state, the lines and their relations | No new source; gameplay simplifications and alternate history | 2.47, 1 January 2027 |
| PL-LIBRARY-2.48 | Library, start page, banner / 1922–1939 | The ten chapters of the Library, the constitution of 1935 (art. 2, 3 and 81), the values of the game that are not historical data, the collage of the banner | Researched (Dziennik Ustaw 1935 poz. 227) with entries already in the register; sources of the pictures TBD | 2.48, 1 January 2027 |
| PL-CARDS-2.08 | Cards / chapter III / czyn rewolucyjny | „Sanacja” instead of „obóz”, the card „Robotnicy chcą chwycić za broń” after any strike of ours under any government but ours, the czyn without the communists alone or with the ludowcy, its cards of the war, the volunteers from Europe, a win with a people's republic or parliamentary democracy that leaves the chapter going on, the card „Co z ludźmi sanacji?” and the defeat of the ludowcy | Wikipedia, IPN (seen in search results); gameplay simplifications; alternative course; the answer of the ludowcy to a rising TBD | 2.08, 26 December 2026 |
| PL-CARDS-2.07 | Cards / chapter III / International | The hidden relations of PPS with the Labour and Socialist International, the congress of Vienna of VII 1931 with three answers, the debate on the united front of XI 1934 with three votes, the yearly card „Międzynarodówka” with the dues and one of seven contacts with the socialists of Austria, Scandinavia, Belgium, Britain, Czechoslovakia and Germany | Wikipedia, HathiTrust, lex.dk, Sveriges Radio, AMSAB, DÖW, IPN, Assemblée nationale, Larousse; gameplay simplifications; alternative course; what PPS said in Vienna and the wording of the decision of 1934 TBD | 2.07, 26 December 2026 |
| PL-CARDS-2.06 | Cards / chapter III / KPP / revolution | The police breaking up our strikes under the camp and the right in chapter III, the yearly wage demands from 1934, the card „Komuniści chcą zamienić strajk w rewolucję”, the civil war with the monthly card „Wojna domowa”, six events of the war, the Armia Ludowa and the three outcomes | PL-PPS-CKW-BIOS-2026-10-08 (the Lublin government of 1918); gameplay simplifications; alternative course; the answer of the police to the strikes of 1934–1935 TBD | 2.06, 20 December 2026 |
| PL-CARDS-2.05 | Cards / chapter III / KPP / Moscow | The committees of the unemployed once more in the winter of 1931/32, the card „Pieniądze z Moskwy” with three offers, the risk that the press finds out, the card „Prasa pisze o pieniądzach z niejasnych źródeł” and the card „Szkolenie naszych bojowców w ZSRR” | M.P. 1931 nr 280, poz. 373 [P]; Wachowska (1986), summary [J]; gameplay simplifications; alternative course; the composition of the voivodeship committees for unemployment TBD | 2.05, 20 December 2026 |
| PL-CARDS-2.04 | Cards / chapter III / nationalist coup / police | The crisis stirring the right under every cabinet but its own and a strong camp, the cards „Prawicowa przemoc rośnie” and „Bojówki napadają na nasze wiece”, the plot of the national democrats with the arrest of its leaders, the coup on the engine of 1926 with its outcomes and the President, the trust of the police with the training, the cuts, the strikes and the card „Związek zawodowy policjantów” | Majer (2021) on the union of the militiamen of 1918–1919 [J]; the coup engine of PL-COUP-1.03; gameplay simplifications; alternative course; the stance of PPS on a union of policemen TBD | 2.04, 20 December 2026 |
| PL-CARDS-2.03 | Cards / chapter III / rule of the right / Senate / President | Dmowski in the shadow, rising antisemitism, the national amendment against arts. 109–110, the summary courts and the camp without a verdict under the right, the right preparing the election, our precedents in the hands of the right, the election of the President outside the rule of the camp, a Senate with a bonus for the largest list that may return our laws passed without 11/20 when the right holds it, and Witos abroad after the Brest verdict | The Constitution of 1921, arts. 35, 36, 109 and 110 (Biblioteka Sejmowa) [P]; Wikipedia on the elections of 1922 and 1930 and on Witos [W]; gameplay simplifications; alternative course; the stance of the camp on such an amendment TBD | 2.03, 20 December 2026 |
| PL-CARDS-2.01 | Cards / chapter II / paths L, S and C / coup | The arrests of the autumn of 1930 under a cabinet of the right on the path L, Piłsudski himself at the head of the cabinet of the camp after an overthrown cabinet while the camp is strong and at the dissolution of 1930, and Piłsudski in the shadow after an election of 1928 that decided nothing, with the ultimatum and a second coup until the autumn of 1930, non-party cabinets after long crises and the extremes gaining | No new source (PL-BREST-1930, PL-SWITALSKI-FALL-1929, PL-OFFICERS-1929, PL-POST-COUP-1926-COURSE); gameplay simplifications; alternative course | 2.01, 19 December 2026 |
| PL-CARDS-1.95 | Cards / gameplay / party / Sejm / coup / elections | Discontent instead of dissent on the cards, the sidebar and the Library, the vote on the progressive tax with the bill unchanged or the levy, the army card without the Milicja outside the Sejm, the match monopoly of 1925 as a card of its own with the levy card of two answers, no lone „0” on the pages, no tick with the KPP on the campaign card, the settlement of the coup in whole sentences with the side that dictated its terms, the ultimatum in a sentence of its own, the coup in the Sejm without street fighting, the sabres card asking the present Marshal, no third split and the Polish names of the joint lists in the results | No new source (the match monopoly after PL-CARDS-1.80); gameplay simplifications; the vote of PPS on the monopoly TBD | 1.95, 14 December 2026 |
| PL-CARDS-1.94 | Cards / gameplay / government / parties / unions / economy | The right stirred by PPS entering the cabinet and by measures against property, the card „Prawica na ulicach” at a growing threat with the confiscation of the National Democratic press, the relations drifting back towards 1922 and moved by the campaign, the warning and the withdrawal of the Bloc of National Minorities, the hidden discontent of the unions and its card, the taxes on wealth angering the industrialists and the right, and the cheaper credit +12 | No new source; gameplay simplifications | 1.94, 14 December 2026 |
| PL-CARDS-1.93 | Cards / gameplay / government / army / economy | The broad cabinet of Skrzyński only when Chjeno-Piast has no majority of its own or in a crisis, only the cabinets that can be formed on the formation page, a general of Piłsudski at Military Affairs after a settlement of a coup, the card „Piłsudski i wojsko” gone once his camp holds an army post or while he is under arrest, the inspectorate without a relation and the function that he may refuse, the cheaper credit for a year, no joint campaign on land and no general strike against our own cabinet | No new source; gameplay simplifications and one alternate-history outcome | 1.93, 14 December 2026 |
| PL-CARDS-1.92 | Cards / gameplay / press / parliament / unions | The press and the Milicja in plain sentences, protection of any number of matters, the coalition card of Chjeno-Piast whenever it brings the cabinet down, the twelve bill cards in plain sentences with the debate and the vote at once and no „Poza Sejmem” after a passed bill, the strike decided at once after a refused threat, greyed options in place, the budget card in plain sentences and no „Nie teraz” | No new source; gameplay simplifications | 1.92, 13 December 2026 |
| PL-MINORITY-AUTONOMY-1922-1926 | Minorities / party programmes | Party positions on territorial autonomy; PPS autonomy bills of 1921 and 1925 | Researched and approved; implemented in `actor_profiles_v2` | Stage 8, part 8f, 4 October 2026 |
| PL-LEGISLATIVE-INITIATIVE-1922-1926 | Laws / PPS initiatives | The acts, the PPS motion on tenants of 1925, the May Day demands of 1924 and the penal code of 1932 behind the twelve laws of the card Legislative Initiative | Researched; implemented with the gaps marked TBD | 0.81, 20 October 2026 |
| PL-CONSTITUTION-DEBATE-1924-1926 | Constitution / debate | Art. 125, the left's demands (one chamber, Chamber of Labour, referendum, separation of the Church), the motions of 1926 and the August Novelization behind the seven motions of the debate | Researched; implemented with the gaps marked TBD | 0.82, 21 October 2026 |
| PL-UNIONS-FARM-LABOUR-1918-1922 | Unions / agricultural labour | The PPS initiative of the agricultural labourers' union, the rural strikes of 1918–1919 and the harvest strike of July 1922 behind the role of the agricultural branch | Researched in part; implemented with the gaps marked TBD | 0.86, 24 October 2026 |
| PL-STRIKE-GOALS-0.87 | Unions / strikes | The goals of a strike, the threat and the works councils on the card of a dispute | Gameplay simplification; works councils and threats TBD | 0.87, 24 October 2026 |
| PL-1923-1926-CABINET-PPS | Cabinet / candidates / minorities | The non-party candidate of the left (Śliwiński), the period of Skrzyński and the minority concessions on the background of the ugoda of 1925 | Researched in part; the candidate and the concessions are gameplay simplifications | 0.88, 24 October 2026 |
| PL-MILITIA-0.89 | Milicja / AS | The simplified Milicja PPS: members and five training levels, the balance of costs and gains | Gameplay simplification; no further research by the user's decision | 0.89, 24 October 2026 |
| PL-PRESS-0.90 | Press | The party press: reach ceilings, sales, support of the campaigns, confiscations under a government of the right, credibility | Gameplay simplification; confiscations and circulation TBD | 0.90, 24 October 2026 |
| PL-TUR-0.91 | TUR | TUR: +5% to the organisers per level, civic courses raise the trust in PPS, a course for trade unionists, no reform course | Gameplay simplification; founding and functions from TUR's own publication; reach by group TBD | 0.91, 24 October 2026 |
| PL-COOP-0.92 | Cooperative | One workers' consumer cooperative that pays half of the strike pay; no relief; government cooperative variants without a PPS cooperative | Gameplay simplification; PPS ties to the cooperative movement TBD | 0.92, 24 October 2026 |
| PL-PROFILES-1.07 | Party | The characteristics of the party; the congress of PPS | Game model; congress dates TBD | 1.07, 8 November 2026 |
| PL-EVENTS-1.05 | Events | Piłsudski leaves (VII 1923); the concordat (1925) | Dates sourced; PPS stances TBD | 1.05, 7 November 2026 |
| PL-EVENTS-1.04 | Events | The texts and answers of the event cards | Game model; no new historical claim | 1.04, 7 November 2026 |
| PL-COUP-1.03 | Coup | The coup in one comparison; the army as one body | Game model; no new historical claim | 1.03, 7 November 2026 |
| PL-GOV-CARDS-1.02 | Government cards | Military Affairs: Military Affairs, Piłsudski and the Army | Game content; no new historical claim | 1.02, 7 November 2026 |
| PL-BUDGET-POOL-1.01 | Economy | The budget as one pool of units, as in the German original | Game model; no new historical claim | 1.01, 7 November 2026 |
| PL-GOV-CARDS-1.00 | Government cards | Justice: Courts and Prisoners, Law and the Family | Game content; no new historical claim | 1.00, 7 November 2026 |
| PL-GOV-CARDS-0.99 | Government cards | The Interior: Police, Kresy and minorities, Civil liberties | Language acts 1924, press decree 1919 and KOP 1924 documented; options are game content | 0.99, 7 November 2026 |
| PL-COALITION-0.98 | Coalition | The plan of the cabinet, partners against reforms, the coalition crisis and the card Coalition Disputes | Game design; no new historical claim | 0.98, 7 November 2026 |
| PL-GOV-CARDS-0.93 | Government cards | One budget number, one monthly cost per programme, one-step reforms, one Treasury card, no Foreign Affairs for PPS | Gameplay simplification; research for new cards to follow | 0.93, 24 October 2026 |
| PL-GOV-CARDS-0.97 | Government cards | Agriculture and Education with a gain and a cost per option; Culture and Science | Land reform acts, compulsory schooling and Polskie Radio documented; settlers, school reactions and radio effect are game content | 0.97, 7 November 2026 |
| PL-GOV-CARDS-0.94 | Government cards | Labour and Industry and Trade with a gain and a cost per option; Economic Democracy; the customs war with Germany | Customs war and Gdynia act documented; works councils law and socialisation TBD | 0.94, 24 October 2026 |
| PL-STAGE8-NORMAL-SCENARIO-2026-10-04 | Implementation | Stage 8, the last stage: the Normal scenario with the dated inputs of 17.16 and of the 8f research, the opening calibrated to the M02 Sejm, rule 8.9 for the NPR, the military compromise carried out by the cabinet, Polish-only screens, thirteen strategy automata playing full campaigns, and the closing fixes | Implemented | Implemented, 4 October 2026 |
| TBD | TBD | TBD | TBD | TBD |

### Source entry PL-PARTY-CARDS-REVIEW-2026-09-10

- **Category / access:** User-approved game-design review, 10 September 2026.
  Re-read the rendered Notion design page on that date:
  [notes for the polish version](https://app.notion.com/p/notes-for-the-polish-version-3d282c5228d580f09615f7c82ac854a2?source=copy_link).
- **Authorization:** The user's numbered review approves strategic party
  cards and requests their integration into documentation. Direction effects
  must depend on political circumstances; the current cabinet is removed as
  a principal-opponent option; Piłsudski influence and response to attacks on
  parliament are separate. Maximum selections: three economic priorities and
  two different organizational investments. Forms of power: parliamentarism,
  stronger presidency and workers' councils.
- **Minorities from the notes:** Four Slavic-autonomy positions — a federal
  model with Ukrainian/Belarusian constituent units, regional autonomy,
  cultural/educational/organizational freedoms without autonomy, polonisation.
  Jewish cooperation has broad, labour-only and no-cooperation variants.
  These are design alternatives, not claims that PPS historically adopted
  each position. The prior two-category population simplification remains.
- **Other approved subjects:** Contextual strike strategy, especially Kraków;
  evolutionary Milicja recruitment/militarization before AS; media and dues;
  faction expulsion with loss of influence/support and reduced dissent;
  full/limited/no cooperation with communists in a strike; an event on PPS's
  attitude to the USSR. The final Milicja sentence is interpreted as retaining
  recruitment and militarization while dropping independent command upgrades.
- **Superseded proposals:** A separate religion card, the former militia
  command gate, the old one-option economic/organization menus and three
  independent communist-trial cards. Their earlier source/design entries
  document history of the draft rather than current implementation approval.
- **Domestic and chapter boundary:** The USSR card concerns Polish party
  politics; no diplomacy, Moscow funding or additional International system.
  Early democratic organization survives in the chapter report for possible
  later opposition to Sanacja; that continuation is not simulated here.
- **Historical boundary:** Notion is user-authored design input, not independent
  proof of an event, quote, faction position or political response. Historical
  content for named Piłsudski statements, specific Soviet debates, faction
  expulsions and territorial implementation remains
  `TBD — historical research required`. Federal/council-state implementation
  needs a later bounded design; declarations do not create it immediately.
- **Proposal boundary:** All numeric modifiers, selection transaction schemas,
  500-member AS threshold, dues/member index, expulsion percentages and
  detailed USSR answers are P. No claim of validated campaign balance.
- **Related files / status:** `docs/POLISH_DESCRIPTIVE_GUIDE.md`,
  `docs/POLISH_TECHNICAL_REFERENCE.md` 0.4, `PLAN.md`, `MECHANICS_MAP.md`,
  `STATE_VARIABLES.md`, `TRANSITION_MATRIX.md`. Documentation only; no source,
  generated game, asset, dependency, commit or deployment changes. No media
  copied from Notion; its content is paraphrased as design provenance.

## PL-PARLIAMENT-CARDS-REVIEW-2026-09-10

- **Type:** user-approved design, comparison with repository source; not new historical evidence.
- **Decision:** user reviewed the parliamentary proposal, merged formation and participation (including Grabski), removed negotiation priority, restricted available coalitions and budget access, moved Piłsudski concessions to government, merged support/withdrawal/no-confidence handling, restricted the early-election card to real cabinet falls, and simplified the final two events. The subsequent instruction “ok, zaimplementuj w dokumentacji” approves recording that revision.
- **Approved scope:** 12 families in descriptive section 3 and technical 17.10; unavailable choices greyed out with reasons; explicit negotiated minority support; real crisis needed for broad/stabilization offers; exactly two Żyrardów choices and three parliamentary strike responses. Earlier party-card choices remain intact.
- **Repository evidence (K):** `source/scenes/government_affairs/dealing_with_toleration.scene.dry` offers ending toleration, urging a policy change, improving relations, a conditional coalition and staying the course. `source/scenes/government_affairs/coalition_affairs.scene.dry` handles coalition conflict and government withdrawal. These support the simpler political menu requested by the user, not direct copying of every branch or number.
- **Boundary:** those German scenes schedule elections at `time + 3` on the relevant withdrawal branches. The Polish design does not import that automatic result; actual dismissal and the legal dissolution procedure remain distinct. Legal evidence stays in `PL-1922-LEGAL-PROCEDURES`. A cabinet-fall gate is a game availability decision, not a claim that every historical legal dissolution required a prior fall.
- **Historical content retained:** cabinet chronology and actor availability use `PL-1922-1926-CABINETS`; Kraków and Żyrardów retain the sources and uncertainty in `PL-CONTENT-1922-1926-2026-09`. The simplified Żyrardów card does not assert guilt from publication or invent a later court outcome. No new historical event or citation is introduced by the revision.
- **Proposed, not approved balance (P):** field names, crisis thresholds/readiness bonus, action costs/cooldowns and conditional numerical effects. Exact political willingness remains calibration, not a historical statistic.
- **Outputs:** `docs/POLISH_DESCRIPTIVE_GUIDE.md`, `docs/POLISH_TECHNICAL_REFERENCE.md` 0.5 and companion planning/state/transition registers. Documentation only; no Dendry or runtime changes.

## PL-GOVERNMENT-CARDS-REVIEW-2026-09-10

- **Type:** user-approved gameplay design; not a new claim about historical institutions.
- **Decision:** user accepted the 16 basic government families and two crisis responses, with the correction: “mozemy usunac ministerstwo Roboty Publiczne / Komunikacja, i dodac te karte ministerstwu pracy”. The current design has nine ministries. Earlier approvals of ten are superseded for future gameplay, not rewritten as historical or implemented facts.
- **Approved content:** labour protection/welfare, finance/stabilization, public/private/cooperative investment, industrial intervention, public works under Labour, land and agricultural modernization, school access/secularity and minority languages, police/justice/army, Piłsudski concessions, heritage, state strike response and actual business noncooperation. Exact variants: technical 17.11, descriptive section 3.
- **Simplification:** employment works, transport infrastructure and housing from the works card are assigned to Labour. This does not claim that the historical Ministry of Labour held every corresponding power, or that named historical Labour and Public Works ministers held one shared post. Historical cabinet evidence remains in `PL-1922-1926-CABINETS`.
- **Existing design/evidence:** constitutional authority, land, currency, schools, strikes, and heritage retain the sources and research boundaries in `PL-1922-LEGAL-PROCEDURES`, `PL-1924-FISCAL-CURRENCY` and `PL-CONTENT-1922-1926-2026-09`. No new historical date, institution, statistic, court result or primary citation is asserted by adding card variants.
- **Baseline inspiration:** government capabilities and simple policy choices were compared with `docs/GERMAN_ORIGINAL_DESCRIPTIVE_GUIDE.md` and repository scenes such as `source/scenes/government_affairs/police.scene.dry` and `source/scenes/government_affairs/judiciary.scene.dry`. The Polish proposal does not import their historical institutional assumptions, automatic evidence or effects.
- **Still proposed:** costs, durations, coefficients, detailed institutional profiles and migration behavior. Police/justice/appointment profiles need historical research before implementation; an absent profile is not zero-cost authority. Approval does not settle the previously deferred economy-complexity choice.
- **Outputs:** descriptive guide, technical reference 0.6, PLAN, MECHANICS_MAP, STATE_VARIABLES and TRANSITION_MATRIX. Source/runtime and their ten-key inventory remain unchanged; future migration must preserve offices, agreements and project accounting explicitly.

## PL-ADVISORS-REVIEW-2026-09-10

- **Type:** user design instruction and repository-code audit; no new historical claims.
- **User instruction:** analyze German advisors; make appointment affect faction strength and dissent; turn the supplied A1–A13 actions into direct, non-repetitive mechanics; one or two actions per person; review and implement in documentation. KKP is interpreted as KPRP/KPP.
- **Observed German surfaces:** menus of 24 retained German advisor files in `source/scenes/advisors/`: aufhauser, baade, braun, breitscheid, hilferding, hirschfeld, juchacz, leber, leipart, levi, mierendorff, muller, pfulf, radbruch, rosenfeld, schumacher, sender, severing, seydewitz, siemsen, stampfer, wels, wissell, woytinsky. Menu presence is distinguished from reachability; some files contain later Polish edits (notably Schumacher's self-defence redirect).
- **Direct code evidence:** Wels Party Discipline changes dissent immediately; Müller changes coalition dissent/relations and defends toleration; Hilferding changes multiple faction strengths and dissent (five-month exception); Stampfer uses media redirects and faction editorials; Leipart/Seydewitz target classes; Wissell/Radbruch/Hilferding/Woytinsky gate policy shortcuts by office/program state; Levi/Rosenfeld trade KPD relations and cooperation preparation against faction dissent. Full repository-relative paths and representative effects are in technical 10.4.1.
- **Appointment evidence boundary:** current `source/scenes/party_affairs/shuffle_leadership.scene.dry` is Polish and records first-appointment +5 raw strength and voluntary-dismissal +5 dissent. Its appointed_once guards prevent repeats. The German-original appointment assessment comes from the existing audit `docs/GERMAN_ORIGINAL_TECHNICAL_REFERENCE.md`, “Advisors form a second route-access system”: effects were not uniform for every German appointee. The new −5 dissent on first appointment is a Polish proposal, not falsely attributed to that source.
- **Synthesis:** retain 22 actions across A1–A13; Jaworowski external Piłsudski support, Moraczewski works, Ziemięcki toleration and municipalities, Malinowski faction organization. Fold repetitive general cooperation/support into existing cabinet/relation actions. Próchnik specializes in Republican Left, while Drobner owns KPP negotiation and concrete joint action. This follows the user's permission for one or two actions rather than treating every listed alternative as compulsory duplication.
- **Scope:** no new fourth PPS faction, no separate pro_democracy balance, no extra municipal population. Sanacja and SL refer only to suitable later scenario actors. Current dates and chapter endpoint remain unchanged; January 1928 entrants may only act if play has not ended, Dubois remains outside this chapter. Roster faction labels, historical availability and institutional details retain their existing research status.
- **Proposals:** all exact coefficients, temporary modifiers, the synthetic municipal split, policy-stage access rules and appointment reduction are test parameters. Joint demonstrations/protective actions use real participation and completion, not a historical assertion that a specific meeting or alliance occurred. Worker-representation policy needs a sourced legal profile before implementation.
- **Outputs:** Polish descriptive guide section 5, technical reference 0.7 section 10.4 and linked state/plan/mechanics/transition registers. Source, German documentation and generated output are unchanged.

## PL-EVENTS-B-REVIEW-2026-09-10 — user review of political/social scenes

- **Source/type:** user's numbered B1–B21 corrections in this task, applied to the earlier conversational proposal; design authorization, not historical evidence.
- **Scope:** simplified B1/B2/B4/B5; B8+B10 and B11+B12 merged; B9 retained; B13 moved to ordinary party actions; B14/B16 gated; B7/B18 use cabinet formation, B19 government support; standalone B3/B6/B15/B17/B20/B21 withdrawn. Technical 0.8 section 17.13 is the full mapping.
- **New proposed choice:** limited economic strike without a cabinet-resignation demand, completing the requested three choices of B8+B10.
- **Democracy Mass:** user's alternate gameplay response to the Niewiadomski cult, requiring an actual consenting host and organization. This entry supplies no evidence that PPS historically organized such a service. Names, place and historical portrayal remain TBD — historical research required.
- **Numerical proposals:** B2 dissent −2, B5 event cost/outcome, B14 organizational/contact gates and B13 timing are balance proposals, not historical statistics.
- **Preservation:** withdrawn cards do not delete earlier historical sources or imply that confiscations, Żyrardów, land/language disputes or business resistance did not occur. Existing source-code audits remain unchanged. Actual coup mechanics and chapter endpoints remain in scope; only the extra B21 preparatory menu is removed.
- **Files:** both Polish guides and PLAN, MECHANICS_MAP, STATE_VARIABLES, TRANSITION_MATRIX; no source or generated-output edits.

## PL-C-SCENES-REVIEW-2026-09-11 — simplify negotiation and procedure scenes

- Source: user's C1–C9 review in this task; design authorization, not historical evidence.
- C1 merges all cabinet choices on one screen. C3 retains alliance selection only. C2/C4/C8/C9 are removed as scenes; C5/C6/C7 retained.
- Technical 0.9 section 17.14 maps every decision. One-off offer evaluation, fixed electoral-alliance profiles and automatic procedural handling are gameplay simplifications. They do not establish historical conduct of PPS or replace legal voting rules.
- Removing early-election and vacancy screens preserves already lawful election dates, the next-election endpoint and correct acting presidency. It adds no replacement dissolution lottery or extra policy menu.
- Both Polish guides and four project registers updated; source, runtime and earlier historical evidence unchanged.

## PL-ECONOMY-SIMPLIFICATION-2026-09-14 — approved simpler economic design

- Source/type: the user's explicit acceptance of the M01 recommendations in this conversation; design authorization, not a historical source.
- Approved: seven economic readings; one abstract state budget; one decision for small reforms and preparation/implementation for large ones; one capital-pressure/reaction process. Remove the detailed public treasury ledger and manual staff allocation. Preserve ministries, legal authority, coalition consent, financing choices and separate party resources.
- Integration: reference 0.11 updates project costs, D benefits, independent state execution, coalition delivery, advisor actions, TUR, save/report and verification cases. New coefficients, fiscal thresholds, borrowing periods and stabilization variants are P, not measured historical facts or final balance.
- Existing sources for taxes, currency, land, education and organizations remain valid evidence in their own scope. This entry adds no historical claims, institutions or statistics.
- Documentation only. No gameplay, generated output, assets, dependency or license changes.

## PL-NORMAL-SCENARIO-2026-09-20 — approved scenario and selective Notion synthesis

- **Authorization:** user accepted the reviewed Normal scenario and asked to implement it in documentation. Approved scope: pressure calendar, short autonomous cabinet rules, conditional crises, continuation without a coup and three comparative runs (politically passive PPS, external support, formal cabinet membership). This approves the design and draft test parameters, not production calibration or gameplay implementation.
- **Current contract:** technical reference 0.12, section 17.16, `normal_chapter1_v1`; descriptive guide sections 12, 15 and 17. The same Normal difficulty and existing scene manifest remain. Source and generated runtime are unchanged.
- **Reading performed for the proposal:** the public Notion library and all eight requested chapters were read through the browser in this task. These are the user's research notes, not independent verification of every historical assertion. The design notes were also read in full; their older suggestions do not override subsequent accepted scene removals or simplifications.

| User material | Use in the approved scenario |
|---|---|
| [Library index](https://app.notion.com/p/2-RP-Biblioteka-3be82c5228d580869335ed6ecedbeae5) | Source collection and distinction between chapter material and later developments |
| [Społeczeństwo](https://app.notion.com/p/Spo-ecze-stwo-3c882c5228d5801392ffe8a87e8c100f?pvs=25) | Workers, rural constraints and intersecting identities; do not import 1931 proportions as exact 1922 initial values |
| [Gospodarka](https://app.notion.com/p/Gospodarka-3c882c5228d580e5b3c0e4654004b2fe?pvs=25) | Inflation/stabilization, distinct credit crisis, rural pressures and recovery; not a separate international trade simulation |
| [Polityka — ogólny zarys](https://app.notion.com/p/Polityka-og-lny-zarys-3c882c5228d580169e01f6b7a9ad94dc?pvs=25) | Conflicting social demands, autonomous peasant/Christian-democratic partners and minority representation |
| [Organizacje PPS](https://app.notion.com/p/Organizacje-PPS-3c882c5228d580a5a5edd28650177249?pvs=25) | Unions, press, TUR, self-defence and cooperatives as preparation; later membership totals are not starting strength |
| [Historia polityczna II RP 1919–1922](https://app.notion.com/p/Historia-polityczna-II-RP-1919-1922-3c882c5228d5807e9673eeb48519eead?pvs=25) | Fragmented parliament and 1922 cabinet/Naczelnik conflict; no replay of pre-1922 wars |
| [Historia PPS 1919–1922](https://app.notion.com/p/Historia-PPS-1919-1922-3c882c5228d580cb9f7affe716bad1bd?pvs=25) | Parliamentary-socialist inheritance, internal disagreements and communist competition; factions remain a game simplification |
| [Historia polityczna II RP 1922–1926](https://app.notion.com/p/Historia-polityczna-II-RP-1922-1926-3c882c5228d58059929bdaab81b03792?pvs=25) | Cabinet offers, political violence, land compromise and unresolved army conflict |
| [Historia PPS 1922–1926](https://app.notion.com/p/Historia-PPS-1922-1926-3c882c5228d58070b527d290aaae993a?pvs=25) | Controlled mobilization, tolerance of stabilization, labour-rights conflict and costs of cabinet participation |
| [Notes for the Polish version](https://app.notion.com/p/notes-for-the-polish-version-3d282c5228d580f09615f7c82ac854a2) | PPS weaker than SPD, influence outside ministries, party organization, concrete military concessions and mixable strategies |

- **Historical corroboration used in the proposal:** existing `PL-1924-FISCAL-CURRENCY`, `PL-1922-1926-CABINETS`, `PL-CONTENT-1922-1926-2026-09` and `PPS-MAY-1926-ROLE` remain the principal evidence entries. NBP's [Bankoteka special issue on Grabski](https://nbp.pl/wp-content/uploads/2022/11/bankoteka-specjalne-2.pdf) distinguishes stabilization from the 1925 crisis; the research turn obtained indexed excerpts, while direct PDF retrieval was blocked. Do not describe that attempt as a new full PDF reading. No numerical shock in the game is sourced from these publications.
- **Chronology correction:** the PPS chapter in Notion conflates its April departure with Skrzyński's resignation. The scenario distinguishes these events. The cabinet's 5 May 1926 resignation is corroborated by the [Krakowski Rocznik Archiwalny, vol. XVIII](https://kra.ank.gov.pl/wp-content/uploads/2021/06/Krakowski-Rocznik-Archiwalny-18_2012.pdf), indexed passage, and contemporary [7 May 1926 newspaper reporting](https://jbc.bj.uj.edu.pl/Content/1001034/NDIGCZAS102892_1926_104.pdf). This revision did not edit the user's Notion notes.
- **Gameplay simplifications / alternate history:** economic pressure plateaus and magnitudes; one cabinet initiative per month outside PPS portfolios; wage-loss duration and +8/+10 addressed grievance impulses; draft minimum coup opportunity date of 1 March 1926; conditional survival of historical cabinets, early stabilization and continuation without a coup. The date floor represents the approved spring-1926 scenario boundary, not a claim about a historical order to start the coup. Concrete threat, ceremony, repression and military-unit attribution still require their existing sourced profiles: **TBD — historical research required** where absent.
- **Selection and exclusions:** no automatic assassination of every left-wing president; no compulsory replacement of a viable cabinet; no arbitrary rule prohibiting the same premier's return; no coup success bonus to production; no revival of withdrawn Żyrardów/religion/event menus; no new minority categories, sports/child-organization systems or 1930s economic projects. Historical names/organizations are not made available solely to fill a no-coup calendar.
- **Verification boundary:** documentation review connects N-A/N-B/N-C to existing costs, authority, agreements and chapter endpoints. Full campaigns were not simulated. M02 remains partially open for calibration; office impasse, operational force profiles and other existing audit findings retain their own status.

## PL-M02-REVISION-2026-09-21 — approved corrections after four controlled runs

- **Type:** user-approved game design, diagnostic evidence and German mechanical inspiration; not a new historical source.
- **Authorization:** the user asked to implement the reviewed proposals pragmatically. Scope: documentation of crisis coalition entry, concrete cabinet disputes, protest access, settlement consequences, pressure accounting and transport before coup resolution.
- **Canonical target:** technical reference 0.13, scenario metadata version 2; both Polish guides and the planning/state/transition registers. Dendry gameplay remains unchanged.
- **German evidence:** `source/scenes/events/unemployment_insurance_1.scene.dry` offers welfare cuts, coalition exit or a relationship-gated compromise; `source/scenes/government_affairs/dealing_with_toleration.scene.dry` uses existing support/pressure/withdrawal choices. These are game mechanisms. Their immediate German succession and election effects are not Polish constitutional rules and are not copied.
- **New gameplay parameters P:** first six-month broad-cabinet review during an active credit crisis; proposed full-benefit cost 2→1 B; full-benefit compromise using existing financing and draft relationship gates ZLN 25 / PSChD 45; one tax-funded Grabski credit revision; wage recovery up to 3; first actual settlement benefit -4 grievance to recipients; military resolution no earlier than phase 2. Political preferences and this timing are simplifications, not claims about historical decisions on those exact terms.
- **Evidence:** `analysis/m02-four-runs/REPORT.md` and `analysis/m02-revision-13/REPORT.md`. The old four-run report corrects an overinterpretation of the rail test: its remote reserve drew Piłsudski, so a separate explicitly fixed-loyalty comparison is needed to isolate enemy transport.
- **Limits:** controlled mandates, actor consents, party cohesion and synthetic forces remain explicit inputs. The historical-intention fixture reaches the cabinet dispute and replacement but a December 1926 coup; historical calibration remains open. No new historical facts or external citations have been inferred from simulation output.

## Stage 8 historical research (part 8f) — 4 October 2026

- **Authorization:** decision 6B of stage 8 (research the TBD points now; each result enters this register and the game only after approval). The user approved all nine proposals of [analysis/stage8-research/REPORT.md](analysis/stage8-research/REPORT.md) on 4 October 2026.
- **Method:** four research passes over scholarly works, legal acts and period press, all accessed 4 October 2026. Their working notes are in `analysis/stage8-research/notes/`; they are model output and a list of leads, not sources. The claims marked *verified* below were checked directly in the cited source. Measured game effects: `analysis/stage8-research/whatif.cjs` and `results.json`.
- **Boundary:** the dated inputs below start scenario processes; what follows them depends on the game (alternate history). No quotation beyond short phrases is reproduced.

### Source entry PL-MILITARY-CASE-1923-1926

- **Category / period:** the dispute over the supreme military authorities, 1921–1926.
- **Primary sources:** [Konstytucja z 17 III 1921](https://api.sejm.gov.pl/eli/acts/DU/1921/267/text.html), Dz.U. 1921 nr 44 poz. 267, art. 44–46 and 50; [Dekret Prezydenta z 6 VIII 1926](https://eli.gov.pl/eli/DU/1926/445/ogl), Dz.U. 1926 nr 79 poz. 445 (the General Inspector of the Armed Forces).
- **Scholarly and institutional sources:** Z. Cutter, [“Kontrowersje (spór) w zakresie organizacji naczelnych władz wojskowych w latach 1923–1926”](https://bg.uwb.edu.pl/pcr/ZNMW/files/ZNMW_2007_20_014.pdf), *Zeszyt Naukowy Muzeum Wojska* 20 (2007); P. Stawecki, [protocol of the first meeting of the Komitet Obrony Państwa](https://rcin.org.pl/Content/23461), *Kwartalnik Historyczny* 1988 nr 3; W. Suleja, [“Zamach majowy”](https://przystanekhistoria.pl/pa2/teksty/100884,Zamach-majowy.html), Przystanek Historia (IPN), 2023; Muzeum Historii Polski / PAP, [“Józef Piłsudski”](https://dzieje.pl/postacie/jozef-pilsudski), dzieje.pl.
- **Evidence and confidence:**
  - Szeptycki’s bill on the supreme military authorities went to the Council of Ministers on 18 VI 1923 and to the Sejm on 27 VI 1923 (medium: one scholarly source each).
  - On 2 VII 1923 Piłsudski resigned the chairmanship of the Ścisła Rada Wojenna, his last military function, and stayed out of active service until 15 V 1926 (high; four sources; *verified* in dzieje.pl). He had resigned as Chief of the General Staff at the end of May 1923, effective in June.
  - Later phases: Sosnkowski’s compromise attempt (XII 1923 – II 1924); Sikorski’s bill in the Sejm from 14 III 1924, withdrawn from committee around 10 II 1926; the officers’ demonstration in Sulejówek on 15 XI 1925, after the resignation of Grabski’s cabinet on 13 XI; Żeligowski’s bill of 4 V 1926; the decree of 6 VIII 1926 (high for the dates of the acts, medium for the committee dates).
  - Historians disagree whether the officers’ meetings of 1925–1926 amounted to a conspiracy.
- **Game use (approved):** the military case of `normal_chapter1_v1` opens in VII 1923 (anchor 2 VII 1923); the one public episode of military pressure (+8) comes in the first cabinet crisis from XI 1925 while the case is open. The subject “the organisation of the supreme military authorities” matches the sources.
- **Status / boundary:** implemented in stage 8. The +2/M pressure of an open case, the threshold 65 and the opportunity window from III 1926 are game design (17.16.11), not findings of these sources.
- **Additional sources 1.64 (found 5 December 2026 by web search, the pages not read in full):** Histmag, [“Węzeł polityczny 1926”](https://histmag.org/Wezel-polityczny-1926-II-RP-w-kryzysie-Nieskonczenie-Niepodlegla-16671), which cites J. Piłsudski, *Pisma zbiorowe* („Sulejówek, 15 listopada 1925”); *Polska Zbrojna*, [article 34286](https://polska-zbrojna.pl/Mobile/ArticleShow/34286). Both place at the gathering of several hundred officers in Sulejówek on 15 XI 1925 the words of Gen. Gustaw Orlicz-Dreszer offering Piłsudski “pewne, w zwycięstwach zaprawione szable” (*medium*: two secondary sources, the wording not checked in *Pisma zbiorowe*).
- **Conflicting sources:** some accounts found in the same search tie the same words to an address of the officers in May 1926, before the coup. **TBD — historical research required:** the wording and date in *Pisma zbiorowe*.
- **Game use 1.64 (the user's decisions 7a and 7b of 5 December 2026):** in chapter I the card “Niepokój w wojsku” comes no earlier than XI 1925; its text recalls the words of Orlicz-Dreszer instead of a “march on Warsaw”, which the officers did not say in these words. The date of the card and the mood of the army that brings it remain game design.
- **Game use (1.89, the user's decision 17A of 13 December 2026):** after the bill of Szeptycki, brought by the cabinet of Witos, the endecja, the Christian Democrats and PSL Piast vote for the full civilian oversight of the army filed by PPS, and the friends of Piłsudski against; how PPS voted on the bills of 1923 and 1924 is TBD — historical research required (`PL-CARDS-1.89`).

### Source entry PL-ARMY-POSTS-1922-1926

- **Category / period:** holders and competences of the main army posts, 1922–1926.
- **Sources:** the March Constitution and Cutter (above); T. Kmiecik, [“Problemy organizacji najwyższych władz wojskowych w okresie międzywojennym”](https://bazhum.muzhp.pl/media/texts/supskie-studia-historyczne/2003-tom-10/slupskie_studia_historyczne-r2003-t10-s283-292.pdf), *Słupskie Studia Historyczne* 10 (2003); J. Ryba, [“Gen. Stanisław Haller”](https://przystanekhistoria.pl/pa2/teksty/101700,Gen-Stanislaw-Haller-1872-1940.html), Przystanek Historia (IPN), 2024; further sources in `analysis/stage8-research/notes/military-case.md`.
- **Evidence:** Ministers of Military Affairs: Sosnkowski (to V 1923), Osiński as acting head (28 V – 13 VI 1923, medium), Szeptycki (13 VI – 5 XII 1923), Sosnkowski (19 XII 1923 – II 1924), Sikorski (17 II 1924 – 14 XI 1925), Żeligowski (27 XI 1925 – 10 V 1926), Malczewski (10–15 V 1926), Piłsudski (from 15 V 1926). Chiefs of the General Staff: Sikorski (to 16 XII 1922), Piłsudski (XII 1922 – VI 1923), S. Haller (VI 1923 – V 1926; Kessler acting from XII 1925). Under art. 46 the President was the supreme head of the armed forces but could not command in war; the commander-in-chief was appointed only for a war. In 1922–1926 every Minister of Military Affairs was a general.
- **Game use (approved):** documentation only. Cabinets in the game differ from history, so historical names are not shown; the nomination profile stays synthetic (P). A party, PPS included, may hold Military Affairs in the game: a gameplay simplification.
- **Status / boundary:** the vacancy of the Ścisła Rada Wojenna chairmanship after 2 VII 1923 and several exact days of appointment remain TBD — historical research required.

### Source entry PL-1922-CABINET-CRISIS

- **Category / period:** the cabinet crisis of June–July 1922.
- **Sources:** J. Faryś, [“Józef Piłsudski w systemie polskiej demokracji 1922 r.”](https://czasopisma.ipn.gov.pl/index.php/pis/article/download/1035/811/845), *Pamięć i Sprawiedliwość* 2(38)/2021; K.M. Szudarek, [“Józef Piłsudski kontra Sejm Ustawodawczy”](https://dlibra.umcs.lublin.pl/Content/48220/download), *Res Historica* 56 (2023); M. Zarychta, [“Manifestacje, strajki, zamieszki…”](https://czasopisma.ipn.gov.pl/index.php/pis/article/download/2250/2137), *Pamięć i Sprawiedliwość* 40(2)/2022; “Naprzód” (PPS, Kraków) 1922, [no. 157 of 16 VII](https://jbc.bj.uj.edu.pl/Content/376752/PDF/NDIGCZAS014415_1922_157.pdf) and [no. 170 of 31 VII](https://jbc.bj.uj.edu.pl/Content/376765/PDF/NDIGCZAS014415_1922_170.pdf).
- **Evidence:** on 2 VI 1922 the Naczelnik asked the Council of Ministers whether the state was in danger; the cabinet of Ponikowski resigned and he accepted the resignation on 6 VI (*verified*, Faryś). Faryś interprets the aim as removing the ministers Skirmunt and Michalski; dzieje.pl names a dispute over army credits. The dispute then turned to who appoints the cabinet: on 16 VI the Sejm interpreted the Small Constitution (initiative “as a rule” with the Naczelnik, otherwise designation by a Sejm organ). Śliwiński was appointed on 28 VI and refused confidence on 7 VII by 201:195 with 3 abstentions (*verified*). On 14 VII the Main Commission designated Korfanty by 219:206 (*verified*); Piłsudski did not sign the decrees and warned he would resign. PPS held a demonstrative strike in Warsaw on 18 VII (attendance 8,000–50,000 by source). On 26 VII the Sejm rejected a no-confidence motion against the Naczelnik; on 29 VII Korfanty’s designation was withdrawn and Nowak accepted; his cabinet was appointed on 31 VII.
- **Game use (approved):** the dispute stays in VI 1922; the topic of Piłsudski’s B2 speech is “the right to appoint the cabinet”. The July sequence is not modelled: in the game Śliwiński governs until the election (simplification). The Korfanty episode with the PPS strike is a candidate for later content.
- **Additional source (accessed 5 December 2026):** W. Suleja, [“Czasy sejmokracji”](https://ipn.gov.pl/pl/historia-z-ipn/archiwum/177756,Wlodzimierz-Suleja-Czasy-sejmokracji.html), IPN, 24 I 2023: the majority of the Sejm brought Śliwiński down at the vote on his exposé, Piłsudski did not allow a cabinet of Korfanty, the right failed to carry a vote of no confidence in the Naczelnik, and the crisis ended with the compromise cabinet of the Kraków conservative Julian Nowak, under whom the elections of November 1922 took place (*verified*, consistent with Faryś).
- **Game use 1.63 (5 December 2026, the user's decisions 1A, 2A, 3B, 4A and 5A):** a new game opens in July 1922 with the cabinet of Nowak in office (historically appointed on 31 VII 1922: a simplification of a few days) and PPS outside it, bound by no agreement. The opening page tells the documented sequence above: the fall of Śliwiński, the refusal of Korfanty, the PPS strike of 18 VII in Warsaw and the compromise cabinet of Nowak; the Library timeline lists 6 VI, 7 VII, 14 VII, 18 VII and 31 VII 1922. The events of I–VI 1922 (the toleration of Ponikowski, his fall and the formation of B1) count as past; Piłsudski's speech of the dispute is given in the opening month, and card B2 answers it in VII–IX 1922 (*gameplay simplification*: the dated speech of the game, not a dated historical speech). The record of the dispute names the dispute of the Naczelnik with the Sejm over the appointment of the cabinet, closed by the cabinet of Nowak. In the record of the game PSL Piast is the one club supporting the cabinet (*gameplay simplification*; the parliamentary basis of the cabinet is not modelled). The unions, the money of PPS, the economy, democracy and violence start from the values a passive PPS reached by July 1922 in the game that opened in January (*game values*); the relations and the Sejm stay as in January. How PPS spoke and voted on the cabinet of Nowak: **TBD — historical research required**. The January opening with Ponikowski remains only in games saved before 1.63.
- **Status / boundary:** several vote counts differ between sources; Faryś and the stenographic record are preferred.

### Source entry PL-NIEWIADOMSKI-CULT-1923

- **Category / period:** the public cult of the assassin of President Narutowicz, February 1923.
- **Sources:** A. Piber, [entry “Eligiusz Józef Niewiadomski”](https://www.ipsb.nina.gov.pl/a/biografia/eligiusz-jozef-niewiadomski-1869-1923-malarz-historyk-krytyk), *Polski Słownik Biograficzny* t. 23 (iPSB); “Naprzód” 1923, [no. 39 of 11 II](https://jbc.bj.uj.edu.pl/Content/396101/PDF/NDIGCZAS014415_1923_039.pdf); “Gazeta Bydgoska” 1923, [no. 122 of 31 V](https://jbc.bj.uj.edu.pl/Content/1000040/NDIGCZAS102892_1923_122.pdf); P. Gołdyn, [“Łomżyński spór o nabożeństwo…”](https://bg.uwb.edu.pl/pcr/SL/files/SL_2015_25_009.pdf), *Studia Łomżyńskie* 25 (2015); [stenographic report of the 16th sitting of the Sejm, 16 II 1923](https://dlibra.umcs.lublin.pl/Content/9716/download/).
- **Evidence:** Niewiadomski was executed on 31 I 1923; on 6 II he was buried at Powązki after a requiem mass, with about 10,000 people (*verified*, PSB). Services in his honour followed in February in Warsaw, Kraków (10 II at the Franciscans, followed that evening by a PPS march of several thousand with broken windows and a clash), Łomża (15 II), Zakopane (20 II), Lwów, Poznań and Toruń (date TBD). Around 10 II the bishops condemned the misuse of services for demonstrations (*verified*, PSB). On 16 II the Sejm accepted the urgency of a PSL “Wyzwolenie” motion against glorifying the crime; PSB speaks of a special resolution, the stenographic record of a referral to committee (TBD).
- **Game use (approved):** the event B5 comes from II 1923; its named commemoration is the funeral at Powązki on 6 II 1923, stated in the event text. The answers of PPS and the mass for democracy remain alternatives of the game.
- **Game use (0.59, approved 6 X 2026):** a fourth answer of B5 lets the Milicja of PPS break up the services. The nearest recorded event is the PPS march with broken windows and a clash in Kraków on the evening of 10 II 1923, after the service at the Franciscans (“Naprzód” no. 39). Whether PPS or its Milicja broke up a service itself: TBD — historical research required.

### Source entry PL-MAY-COUP-1926-COURSE

- **Category / period:** forces, transport and mediation in the May Coup, 12–15 V 1926.
- **Sources:** W. Suleja, [“Przewrót majowy – co się wydarzyło w Warszawie”](https://przystanekhistoria.pl/pa2/tematy/jozef-pilsudski/32716,Przewrot-majowy-co-sie-wydarzylo-w-Warszawie-w-dniach-1215-maja-1926-r.html), Przystanek Historia (IPN), 2019, and [“Majowy przypadek”](https://ipn.gov.pl/pl/historia-z-ipn/241963,Wlodzimierz-Suleja-Majowy-przypadek.html), *Biuletyn IPN* 5/2026; J. Halbersztadt, [*Przegląd Historyczny* 74/4 (1983), pp. 677–724](https://bazhum.muzhp.pl/media/texts/przeglad-historyczny/1983-tom-74-numer-4/przeglad_historyczny-r1983-t74-n4-s677-724.pdf); PAP, [“100 lat temu zamach majowy podzielił Polskę…”](https://dzieje.pl/node/168431), dzieje.pl, 12 V 2026; W. Kowalski (see `PPS-MAY-1926-ROLE`); further sources in `analysis/stage8-research/notes/may-coup-1926.md`.
- **Evidence (numbers conflict between sources; medium or low confidence):** in Warsaw about 3,400–3,500 soldiers on Piłsudski’s side against about 1,700 on the government’s on 12 V; about 8,500 and some 800 members of the Związek Strzelecki against about 2,000–2,200 on 14 V. Government reinforcements from Wielkopolska and Pomerania were held near Ożarów, those from Kraków stopped on the way; Piłsudski’s reinforcements from Wilno and the Lublin region arrived by rail on 14 V. On 13 V the railway workers’ union called for stopping transports of troops coming to the government’s aid, and the PPS Central Executive Committee called a general strike from 14 V. Mediation: the President and Piłsudski met on the Poniatowski Bridge on 12 V without agreement; that evening the Marshal of the Sejm, Rataj, mediated and the President refused talks; generals mediated on 13 V without result; on 14 V in Wilanów the cabinet and the President resigned; on 15 V Rataj, acting as President, entrusted the cabinet to Kazimierz Bartel, with Piłsudski as Minister of Military Affairs. The Żeligowski commission counted 379 dead, 164 of them civilians, and about 920 wounded; other estimates differ. Historians disagree on the loyalty of the officer corps.
- **Game use (approved):** the synthetic force profile `synthetic_test_v2` stays (its four groups follow this pattern, not its units or numbers). The marshal of the Sejm as mediator has a historical basis; the settlement “change of cabinet” corresponds to the cabinet of Bartel. The development note on the candidate was removed from the player text. The link between democracy and officer loyalty stays a gameplay simplification.
- **Game use 1.49 (29 November 2026, decision P5B):** the page "Bilans przewrotu" at the entry of chapter II tells the coup in words, with no numbers: the talk on the Poniatowski Bridge without agreement, the resignation of the President and the cabinet and the Marshal of the Sejm acting as President after a victory of Piłsudski, and the toll "several hundred killed, many of them civilians, and nearly a thousand wounded" — from the Żeligowski commission's count above (379 dead, 164 civilians, about 920 wounded; Suleja and others estimate about 350 dead). The cabinet of Bartel after a victory of Piłsudski on another date, the toll of weeks of fighting ("over a thousand victims") and the house arrest of Piłsudski in Sulejówek after a victory of the government are gameplay simplifications or alternate-history outcomes, not facts.

### Source entry PL-POST-COUP-1926-PPS

- **Category / period:** PPS and the camp of Piłsudski right after the May Coup, May–December 1926.
- **Source (accessed 29 November 2026):** W. Kowalski, “Stanowisko Polskiej Partii Socjalistycznej wobec zamachu majowego w 1926 roku”, *Studia nad Autorytaryzmem i Totalitaryzmem* 40, nr 2 (2018), pp. 101–122, [publisher PDF](https://czasopisma.uwr.edu.pl/sfzh/article/download/1342/1313/1313) (see also `PPS-MAY-1926-ROLE`).
- **Historical fact (medium-high, one scholarly secondary source):** the left wanted Piłsudski himself to head the cabinet, and he recommended Kazimierz Bartel, rector of the Lwów Polytechnic (p. 108). On 31 V 1926 PPS, like other groups, put Piłsudski forward in the National Assembly; he received 292 votes against 193 for Adolf Bniński and declined, proposing Ignacy Mościcki (p. 109). PPS then put forward Zygmunt Marek; in the second vote its parliamentarians voted for Mościcki (pp. 109–110). The left supported the provisional budget law voted on 22 VI 1926 and opposed the Senate's anti-Piłsudski amendments to it (p. 110). On 20 XII 1926 the Supreme Council of PPS confirmed the earlier decision of the CKW to move into opposition, 41 for and 3 abstaining (p. 116).
- **Game use (1.48, the user's decisions H1A, H2B, P1A–P5A of 28–29 November 2026):** a game started from chapter II stands at the end of May 1926, before the presidential election: the Marshal of the Sejm Maciej Rataj acts as President (`PL-MAY-COUP-1926-COURSE`), and the cabinet of Bartel is backed by PPS from outside, as the left backed the camp of Piłsudski in May–June 1926.
- **Gameplay simplification (P):** the state comes from the scripted course of chapter I (the strategy N-H, PPS leaving Skrzyński at the cuts of April 1926), not from records of 1922–1926; the coup of May 1926 is played with its outcome fixed and with the railway workers called; the cabinet of Bartel has the non-party experts of the game in every portfolio, and the backing of PPS is modelled as the external support of the game. The election of the President (31 V – 1 VI 1926) is not yet part of the state.

### Source entry PL-PRESIDENT-ELECTIONS-1926

- **Category / period:** the two elections of the President by the National Assembly after the May Coup, 31 V and 1 VI 1926.
- **Sources (accessed 10 December 2026):** Polish Wikipedia, [„Wybory prezydenckie w Polsce w 1926 roku (pierwsze)”](https://pl.wikipedia.org/wiki/Wybory_prezydenckie_w_Polsce_w_1926_roku_(pierwsze)) and [„Wybory prezydenckie w Polsce w 1926 roku (drugie)”](https://pl.wikipedia.org/wiki/Wybory_prezydenckie_w_Polsce_w_1926_roku_(drugie)), which cite *Monitor Polski* 1926 nr 121 and A. Ajnenkiel, *Historia Sejmu Polskiego* (not checked); W. Kowalski (2018), see `PL-POST-COUP-1926-PPS` (the article itself could not be read this time).
- **Historical fact (medium, an encyclopedia agreeing with one scholarly article):** there were two separate elections. On 31 V 1926 the National Assembly, chaired by the Marshal of the Sejm Maciej Rataj, elected Józef Piłsudski with 292 votes against 193 for Adolf Bniński, a non-party candidate backed by the National Democrats; Piłsudski did not accept the office. On 1 VI 1926, the next day, a new election was held with three candidates: Ignacy Mościcki, Adolf Bniński and Zygmunt Marek of PPS; in the first round Mościcki had 215 votes, Bniński 211 and Marek 56, in the second round Mościcki 281 and Bniński 200. Kowalski (pp. 109–110) adds that PPS put forward Marek and then voted for Mościcki.
- **Game use (1.75, the user's note of 10 December 2026):** on the path S of chapter II the election is played as two elections, each with its own decision of PPS and its own result: the first ends with Piłsudski declining, and the new election follows „the next day” with Mościcki against Bniński. No numbers of votes are shown.
- **Gameplay simplification (P):** the candidate of PPS of its own, Zygmunt Marek, stands in the first election of the game, while historically he stood in the second; the second election is decided in one vote of PPS between Mościcki and Bniński, with the chances of the game.
- **Game use 1.85 (13 December 2026, the user's note):** each election begins with our own candidate, Marek, or backing the likely candidate from the start (Piłsudski, then Mościcki); after Marek PPS chooses in the last vote between the two finalists or casts blank ballots. Putting Marek forward in the second election and then voting for Mościcki is now the historical course (Kowalski). The chances are game values (`PL-CARDS-1.85`).
- **Unresolved:** the second-round count of valid votes differs within the encyclopedia article (476 or 482) — not used by the game.

### Source entry PL-POST-COUP-1926-COURSE

- **Category / period:** the camp of Piłsudski and PPS from the coup to the end of 1926.
- **Sources (accessed 29 November 2026):** IPN, brochure on Kazimierz Bartel, [PDF](https://ipn.gov.pl/download/1/26738/KazimierzBartelspistresci.pdf); dzieje.pl, [node 92731](https://dzieje.pl/node/92731); JTA, 29 IX 1926, [Polish Cabinet Reinstated by President Moscicki](https://www.jta.org/archive/polish-cabinet-reinstated-by-president-moscicki); K. Piskała, *Przegląd Historyczny* 117 (2026) nr 2, [PDF](https://przegladhistoryczny.uw.edu.pl/wp-content/uploads/sites/213/2026/06/PH_2026_2_Piskala.pdf); „Ilustrowana Republika” nr 352, 21 XII 1926, [PDF](https://bc.wbp.lodz.pl//Content/23206/IlustrowanaRepublika1926Nr352.pdf); A. Gołota, *Dzieje Najnowsze* 1995, [PDF](https://rcin.org.pl//Content/47620/PDF/WA303_63692_A507-DN-R-27-3_Golota.pdf).
- **Historical fact (medium-high):** the cabinets of Bartel ran 15 V – 4 VI, 8 VI – 24 IX and 27–30 IX 1926; on 24 IX 1926 the Sejm passed the motion of the Christian Democrats against the ministers Młodzianowski and Sujkowski, the cabinet resigned, and on 27 IX President Mościcki appointed the same cabinet again; Piłsudski became prime minister on 2 X 1926. Jędrzej Moraczewski of PPS became Minister of Public Works on 2 X 1926; PPS said he went in as a private person, the CKW suspended him after the press decree of 4 XI 1926, and he was expelled in 1927 (the exact date only in Wikipedia). The CKW took PPS into opposition on 10 XI 1926; the council of 19–20 XII 1926 endorsed it as an opposition seeking to rebuild the cabinet, not to overthrow it (Ziemięcki for a matter-of-fact stance, Zaremba for a sharper opposition). How PPS voted on 24 IX 1926: TBD — historical research required.
- **Game use (1.50):** on the path S the event „Ten sam rząd jeszcze raz” (the reappointment, a precedent; Piłsudski then heads the cabinet), the event „Nasz człowiek w rządzie” (a Piłsudczyk of the CKW invited into the cabinet: consent, suspension or expulsion) and the card „Stosunek do rządów Piłsudskiego” (credit of trust, conditions or opposition) follow this course. Their timing counts from the start of chapter II; the reactions are game values; a vote against the cabinet with a President of the right does not lead to the reappointment (gameplay simplification).
- **Game use 1.65 (5 December 2026, the user's decision 3A):** the first page of the event „Ten sam rząd jeszcze raz” now explains the case in three plain sentences:
  - the cabinet of the camp of Piłsudski has no majority in the Sejm;
  - the Sejm voted no confidence in two ministers, the cabinet resigned, and the President appointed it again with the same ministers;
  - the March Constitution requires the cabinet to resign on the demand of the Sejm (art. 58, PL-MARCH-CONSTITUTION-CABINETS), and appointing the same people „obchodzi ten przepis”. The game does not call it a breach of the letter of the constitution.

### Source entry PL-AUGUST-AMENDMENT-1926

- **Category / period:** the amendment of the March Constitution, 2 VIII 1926.
- **Sources (accessed 29 November 2026):** Dz.U. 1926 nr 78 poz. 442, [text](https://api.sejm.gov.pl/eli/acts/DU/1926/442/text.html); the chapter „Problemy ustrojowe po przewrocie majowym”, WBC Poznań, [PDF](https://wbc.poznan.pl//Content/158973/PDF/10.%20Problemy%20ustrojowe%20po%20przewrocie%20majowym.pdf); Piskała (above).
- **Historical fact (high):** the President may dissolve the Sejm and the Senate on a reasoned motion of the cabinet, once for the same cause, with elections within 90 days; decrees with the force of law while the chambers are dissolved or under a statutory authorisation, which the Sejm can repeal; the budget of the cabinet comes into force when the chambers do not pass it in time; a vote of no confidence is not put at the sitting where it is moved. PPS voted for the dissolution power, against the decrees and more powers of the Senate, and against the final law; Jaworowski, Moraczewski, Malinowski and Pączek did not vote.
- **Game use (1.50):** the event „Nowela konstytucji” on the path S: vote for the whole, only for the dissolution of the Sejm (the historical vote of PPS) or against; the amendment passes in every case. Since 1.85 (the user's note of 13 December 2026) the card describes only the dissolution of the chambers and has two options, for and against; the historical vote of PPS is no longer an option (`PL-CARDS-1.85`). The postulates of PPS from the debate of 1925 still waiting are decided by the camp: those strengthening the executive are taken, the others only when Piłsudski needs the votes of PPS, never the separation of the Church and the single chamber (gameplay simplification).

### Source entry PL-PRESS-DECREES-1926-27

- **Category / period:** the press decrees of the camp of Piłsudski, 1926–1927.
- **Sources (accessed 29 November 2026):** Dz.U. 1926 poz. 640 and its repeal by the statute of 15 XII 1926, [text](https://api.sejm.gov.pl/eli/acts/DU/1926/755/text.html); Dz.U. 1927 nr 45 poz. 398; the publication of the resolution of the Sejm of 19 IX 1927 by the order of 28 II 1930, [ELI](https://eli.gov.pl/eli/DU/1930/92/ogl).
- **Historical fact (high):** the decree of 4 XI 1926 punished spreading false news and insulting the authorities; a statute of 15 XII 1926 repealed it. The decree „o prawie prasowem” of 10 V 1927 was repealed by a resolution of the Sejm of 19 IX 1927, which the government did not publish until 1930. The detailed content of the decree of 1927 was not checked.
- **Game use (1.50):** the event „Rozporządzenie o prasie” comes at most twice on the path S when the camp is strong (fight it, abstain, support it — the user's table); supporting it is a precedent and leaves a law that may later be used against „Robotnik”; a strong camp withholds the repeal of the second decree, a precedent too (after the case of 1927–1930). The timing and the threshold of strength are game values.

### Source entry PL-NIESWIEZ-1926

- **Category / period:** the camp of Piłsudski and the conservative landowners, X 1926.
- **Source (accessed 29 November 2026):** J. Jabłoński, *Przegląd Historyczny* 57 (1966) nr 4, [PDF](https://bazhum.muzhp.pl/media/texts/przeglad-historyczny/1966-tom-57-numer-4/przeglad_historyczny-r1966-t57-n4-s610-633.pdf).
- **Historical fact (medium):** at the end of October 1926 Piłsudski met the conservative landowners at the castle of the Radziwiłłs in Nieśwież; it alarmed the socialists and the peasant parties. The exact day: TBD — historical research required. The courting of the Church by the camp was not verified, and the game does not mention it.
- **Game use (1.50):** the event „Piłsudski u ziemian” on the path S: condemn the alliance, say nothing, or call it a matter of the state. Since 1.86 (the user's note of 13 December 2026) the card has two options, condemn and say nothing (`PL-CARDS-1.86`).

### Source entry PL-HROMADA-1927

- **Category / period:** the arrests of the Belarusian Peasant and Workers' Hromada, I–III 1927.
- **Sources (accessed 29 November 2026):** A. Szyc, *Studia Białorutenistyczne* 2013, [PDF](https://journals.umcs.pl/sb/article/download/1068/851); „Kurjer Zachodni”, 27 I 1927, [JBC](https://jbc.bj.uj.edu.pl/Content/817702).
- **Historical fact (medium-high):** arrests began in the night of 14/15 I 1927, about 800 people, five deputies among them; the Hromada was dissolved on 21 III 1927; Marshal Rataj asked the Minister of Justice whether the deputies had been caught in the act; on 26 I 1927 PPS demanded the evidence and held that a deputy may be arrested only when caught in a common crime — it defended legality and immunity, not the Hromada itself.
- **Game use (1.50):** the event „Hromada” on the path S: defend the immunity and the law (the historical stance), defend the Hromada, or say nothing.
- **Read in the text 1.65 (5 December 2026, Szyc, pp. 49–55):**
  - the Communist Party of Poland and the Communist Party of Western Belarus (KPZB) favoured the founding of the club of the Hromada in the Sejm (pp. 49–50);
  - Bronisław Taraszkiewicz, the head of the club, chose to work with the communists and became a member of the KPZB (pp. 49–50);
  - the Hromada „nawiązała ścisłe stosunki współpracy z komunistami”, and the Polish authorities treated its aims as the aims of the communists (p. 55).
- **Game use 1.65 (the user's decision 4A):** the event „Hromada” opens with one sentence: the Hromada is a mass movement of Belarusian peasants and workers which works closely with the communists.
- **Conflict in the source:** the article dates the dissolution of the Hromada twice:
  - in its periodisation, to 21 III 1927 (pp. 51–52), the date this entry keeps;
  - on p. 55, to February 1927.
  The game does not name the date.

### Source entry PL-SANACJA-NEWS-1926-27

- **Category / period:** news of the country, XII 1926 – X 1927.
- **Sources (accessed 29 November 2026):** OWP — M. Koziełło, *Annales UMCS* 2004, and „Ilustrowana Republika” (above); Mościce — Lichwała, [PDF](https://yadda.icm.edu.pl/baztech/element/bwmeta1.element.baztech-article-BPP2-0020-0006/c/Lichwala_pol.pdf); the loan — R. Allen, NBP Working Paper 328, [PDF](https://static.nbp.pl/publikacje/materialy-i-studia/328_en.pdf).
- **Historical fact (high):** the Camp of Great Poland was founded in Poznań on 4 XII 1926 to unite the right; the work on the nitrogen works at Mościce began on 5 V 1927; the stabilisation loan was signed on 13 X 1927, with an American financial adviser (Charles S. Dewey).
- **Game use (1.50):** three lines „Kraj” on the month page on the path S, in XII 1926, V 1927 and X 1927; no effect on the game.

### Source entry PL-ELECTION-1928

- **Category / period:** BBWR and the Sejm election of 1928.
- **Sources (accessed 29 November 2026):** dzieje.pl (PAP), the declaration of BBWR, [node 145521](https://dzieje.pl/node/145521); M. Szukała (PAP), [node 2918](https://dzieje.pl/node/2918); T. Panfil, IPN Przystanek Historia, [Obrońca demokracji](https://przystanekhistoria.pl/pa2/tematy/sanacja/57651,Obronca-demokracji.html); K. Piskała, *Przegląd Historyczny* 117 (2026) nr 2, [PDF](https://przegladhistoryczny.uw.edu.pl/wp-content/uploads/sites/213/2026/06/PH_2026_2_Piskala.pdf); dzieje.pl (PAP) on the Czechowicz affair, [node 105780](https://dzieje.pl/node/105780) (the 8 million złoty for the campaign of BBWR); Wikipedia, [1928 Polish parliamentary election](https://en.wikipedia.org/wiki/1928_Polish_parliamentary_election) (a pointer only).
- **Historical fact (medium-high; the figures differ between sources):** the declaration of BBWR came out on 19 I 1928, with Walery Sławek at its head and on list no. 1. The Sejm was elected on 4 III 1928 (the Senate on 11 III): BBWR won about 21% and 122 seats on its own list, about 130 with its allies; PPS about 13% and 64 seats, the second force; the abuses included pressure on state employees, invalidated lists and 8 million złoty of state money for the campaign of BBWR. On 27 III 1928 Ignacy Daszyński was elected Marshal of the Sejm against Kazimierz Bartel by 206 votes to 141. A walk-out of Piłsudski from the hall is not confirmed.
- **Game use (1.51):** on the path S BBWR is a party of its own, founded two months before the vote; it takes a share of the voters of the other parties scaled by the strength of the camp, and the abuses move up to four points to it at the count (gameplay simplification calibrated to about 23% and 118 seats in the historical course). The election date stays the game calendar (19 II 1928, not the historical 4 III). The Marshal of the new Sejm: Daszyński, Bartel or Rataj, voted by the clubs (a game profile, not the historical votes of the clubs). The joint list with the camp, the start of PPS on the list of BBWR (giving up the left policy), the push for an early election and the contest of a lost election by the camp are alternative courses.
- **Game use 1.65 (5 December 2026, the user's decisions 5A and 6A):**
  - the founding of BBWR is announced on a page of its own with no choice, which names Walery Sławek at its head; on the path C the page announces the ZNR, the party of the camp of the game. The game founds the camp in XII 1927 on the path S, two months before its election date, not on 19 I 1928 (gameplay simplification);
  - PPS may start from the list of BBWR only when the relation with Piłsudski is at least 75 (very friendly), a game value.

### Source entry PL-PPS-SPLIT-1928

- **Category / period:** the split of PPS, October 1928.
- **Sources (accessed 29 November 2026):** M. Nartonowicz-Kot, *Folia Historica* 60 (1997), [PDF](https://czasopisma.uni.lodz.pl/historica/article/download/22312/22456/52358); K. Piskała, *Przegląd Historyczny* 117 (2026) nr 2, [PDF](https://przegladhistoryczny.uw.edu.pl/wp-content/uploads/sites/213/2026/06/PH_2026_2_Piskala.pdf).
- **Historical fact (medium-high):** on 17 X 1928 the CKW ordered the Warsaw district committee of Rajmund Jaworowski to submit within 24 hours; he refused, and on 18 X the committee proclaimed PPS – dawna Frakcja Rewolucyjna. Nine deputies left the club of PPS; the split is seen as inspired by the circle of Piłsudski. Moraczewski was not among the nine. On 30 X 1928 the union centre of the faction split from the unions close to PPS.
- **Game use (1.52):** on the path S the split comes from the mechanics: a step against the camp angers the Piłsudczycy with the demand that PPS back the cabinet of the camp, and at a dissent of 60 the usual split (E3) follows. The deputies who leave form the club PPS – dawna Frakcja Rewolucyjna behind the cabinet; their voters go to BBWR. The number of deputies and the moment follow the game.

### Source entry PL-MAYDAY-1928

- **Category / period:** May Day in Warsaw, 1928.
- **Source (accessed 29 November 2026):** K. Sacewicz, IPN, [Od walki na słowa do walk ulicznych](https://ipn.gov.pl/pl/aktualnosci/39881,Karol-Sacewicz-Od-walki-na-slowa-do-walk-ulicznych-Krwawe-obchody-czyli-jak-PPS-.html).
- **Historical fact (medium-high; who fired first is disputed):** on 1 V 1928 the squads of PPS and the communists fought with guns in ul. Senatorska and ul. Bielańska: two dead and about 200 wounded. After 1926 PPS ruled out joint May Day marches.
- **Game use (1.52):** the event „1 Maja”, once in chapter II (and once in chapter III), in April after the election of the chapter: a joint march, a march of our own, or one guarded by the Milicja; a guarded march may end in a clash with dead and wounded (a game chance).

### Source entry PL-LSI-1928

- **Category / period:** the Labour and Socialist International and the regime of Piłsudski, 1927–1929.
- **Sources (accessed 29 November 2026):** JTA, 28 VIII 1928, [Jewish Daily Bulletin](https://www.jta.org/archive/j-d-b-news-letter-192); K. Piskała (above).
- **Historical fact (medium):** the congress met in Brussels on 5–11 VIII 1928; no resolution calling Poland fascist was found. At the Executive of the International in II 1927 Niedziałkowski rejected the word fascism, and „Robotnik” still denied it in VI 1929.
- **Game use (1.52):** the event „Kongres Międzynarodówki”: a dictatorship but not fascism (the historical answer), fascism, or a defence of the cabinet. The request of the International about the Bund is not in the event: the game has its own card of cooperation with the Bund.

### Source entry PL-CZECHOWICZ-1929

- **Category / period:** the overspent budget and the Tribunal of State, 1929.
- **Sources (accessed 29 November 2026):** dzieje.pl (PAP), [node 105780](https://dzieje.pl/node/105780); T. Sumara, *Humanities and Cultural Studies* 4 (2023) nr 2, [PDF](https://journals.anstar.edu.pl/index.php/hcs/article/download/518/590/2531).
- **Historical fact (medium-high):** the budget of 1927/28 was overspent by about 566 million złoty, 8 million of them put into the fund of the prime minister for the campaign of BBWR; PPS, the Peasant Party and PSL Wyzwolenie moved the indictment on 12 II 1929, and the Sejm voted it on 20 III 1929, 240 to 126. At the hearing of 26–29 VI 1929 Piłsudski testified as a witness and attacked the Sejm; the proceedings were suspended.
- **Game use (1.52):** the event „Przekroczenia budżetu”: the Tribunal of State (the clubs vote: all but BBWR, the former Revolutionary Faction, NPR and the others; if it passes Piłsudski speaks against the Sejm), a committee of the Sejm (stronger with parliamentarism), or silence. The minister is not named, and which body found the overspending is left unsaid.

### Source entry PL-COLONELS-1929

- **Category / period:** the cabinet of the colonels, 1929.
- **Sources (accessed 29 November 2026):** T. Sumara (above); dzieje.pl (PAP), [node 2989](https://dzieje.pl/node/2989).
- **Historical fact (medium-high):** the cabinet of Kazimierz Świtalski governed from 14 IV to 7 XII 1929, with officers in many portfolios; the Sejm brought it down by a vote of no confidence on 6 XII 1929.
- **Game use (1.52):** the event „Rząd pułkowników”, when the camp is strong (from IV 1929): condemn, take note, or join — the last only with militarism and a relation of at least 70 with Piłsudski (the author's notes; an alternative course).

### Source entry PL-CENTROLEW-1928-29

- **Category / period:** the agreement of the centre-left opposition, 1928–1929.
- **Sources (accessed 29 November 2026):** K. Piskała and T. Sumara (above).
- **Historical fact (medium-high):** on 14 XI 1928 PPS, PSL Wyzwolenie and the Peasant Party formed a commission for the defence of the Republic; on 14 IX 1929 PPS, the Peasant Party, PSL Wyzwolenie, the Christian Democrats, NPR and PSL Piast formed the Centrolew, with the defence of parliamentary democracy as its programme.
- **Game use (1.52):** the card „W obronie Republiki”, from XI 1928 and only while PPS is in opposition: an agreement of the left (PSL Wyzwolenie, NPR) or a broad one (also PSL Piast and the Christian Democrats); each partner needs a relation of 55 (game values). The Peasant Party is not a party of the game. The congress and the joint list come in 1.53.
- **Game use (1.77):** the agreement of the left is PPS and PSL Wyzwolenie, as the commission of 14 XI 1928; the broad one adds PSL Piast, NPR and the Christian Democrats, as the Centrolew of 14 IX 1929; only the two PSL need a relation of 55 (game value).
- **Game use (1.87):** the first step is an event on the screen from XI 1928, no longer a card, while PPS is in opposition or backs the cabinet from outside and one of the two PSL is ready; a PPS that backs the cabinet withdraws its support with it (`PL-CARDS-1.87`).

### Source entry PL-OFFICERS-1929

- **Category / period:** the pressure of the camp of Piłsudski on the Sejm, 1929–1930.
- **Sources (accessed 29 November and 3 December 2026):** T. Panfil, IPN, [„Obrońca demokracji”](https://przystanekhistoria.pl/pa2/tematy/sanacja/57651,Obronca-demokracji.html); dzieje.pl (PAP), [node 2918](https://dzieje.pl/node/2918).
- **Historical fact (high):** on 31 X 1929 armed officers gathered in the Sejm for the opening of the budget session; the Marshal Ignacy Daszyński refused to open the sitting under their pressure and put it off to 5 XII.
- **Historical fact (medium):** in 1930 the session was opened on 23 V and adjourned the same day, and closed on 30 VI without a sitting; the Sejm and the Senate were dissolved on 30 VIII 1930. These dates come from the research of the chapter II outline (29 November 2026); their exact source is TBD — historical research required.
- **Game use (1.53):** the event „Szable w Sejmie” opens the third stage in X 1929 (the officers), or in 1930 when the conflict ripens (the closed session): defend the Sejm, seek a settlement or go to the streets; a PPS in the cabinet calms the dispute, stands with Piłsudski or leaves the cabinet. Each variant is a precedent of going round the Sejm (game design).

### Source entry PL-SWITALSKI-FALL-1929

- **Category / period:** the votes of no confidence against the cabinets of the camp, 1929–1930.
- **Sources (accessed 3 December 2026):** dzieje.pl (PAP), [node 2918](https://dzieje.pl/node/2918); T. Sumara, *Humanities and Cultural Studies* 4 (2023) nr 2, [PDF](https://journals.anstar.edu.pl/index.php/hcs/article/download/518/590/2531); the chapter „Rozbicie opozycji i «zwycięstwo» wyborcze BBWR w 1930 roku”, WBC Poznań, author not identified, [PDF](https://www.wbc.poznan.pl/Content/158974/PDF/11.%20Rozbicie%20opozycji%20i%20_zwyci%C4%99stwo_%20wyborcze%20BBWR%20w%201930%20roku.pdf).
- **Historical fact (high):** the session opened on 5 XII 1929, and on 6 XII the Sejm passed the vote of no confidence moved by the opposition; the cabinet of Świtalski ended on 7 XII. The Poznań chapter gives the count as 243 to 119 (medium: a secondary source of the PRL era with some date errors). The fifth cabinet of Bartel (XII 1929 – III 1930) fell after a PPS motion against the minister Prystor; Sławek followed (III – VIII 1930), then Piłsudski (VIII – XII 1930).
- **Unresolved:** which club formally tabled the motion of 6 XII 1929 — TBD — historical research required.
- **Game use (1.53):** the card „Wotum nieufności” of the Parliament deck, for a PPS in opposition, at most twice and four months apart: the clubs vote (all but BBWR, the former Revolutionary Faction, the others, and NPR unless it is a partner of the Centrolew); Piłsudski appoints Bartel when the camp is weaker, otherwise Sławek, then himself. Each fallen cabinet adds to the conflict that can hasten the dissolution (game design).

### Source entry PL-KRAKOW-CONGRESS-1930

- **Category / period:** the congress of the Centrolew, 1930.
- **Sources (accessed 3 December 2026):** P. Samuś, *Acta Universitatis Lodziensis. Folia Historica* (1995), [PDF](https://czasopisma.uni.lodz.pl/historica/article/download/22689/22880/53095); dzieje.pl (PAP), [node 2989](https://dzieje.pl/node/2989).
- **Historical fact (high):** the Congress of the Defence of the Law and the Freedom of the People met in Kraków on 29 VI 1930 with tens of thousands of participants; its resolution vowed to fight until the dictatorship of Piłsudski was removed, backed a government with the confidence of the Sejm and society, demanded the resignation of Mościcki, and warned that a coup would meet the most ruthless resistance. Sławek called the resolution nonsense spreading anarchy; the prosecutors prepared a case but dropped the trial, and the resolution was confiscated.
- **Game use (1.53):** the event „Kongres w Krakowie”, from VI 1930 (or before the lists of an earlier election) for a PPS in the agreement: the defence of democracy (the alliance holds), a social programme (PSL Piast and the Christian Democrats leave; an alternative course), or the fight to remove the dictatorship (the historical resolution; it mobilises the workers and makes arrests more likely). Then the list of the Centrolew on the list card.

### Source entry PL-BREST-1930

- **Category / period:** the arrests of the opposition, 1930.
- **Sources (accessed 29 November and 3 December 2026):** dzieje.pl (PAP), [node 159857](https://dzieje.pl/node/159857); the Poznań chapter (above).
- **Historical fact (high):** on the night of 9/10 IX 1930 the police arrested leaders of the opposition, among them Barlicki, Dubois, Lieberman, Pragier, Ciołkosz and Mastek of PPS, Witos and Kiernik; they were held in the fortress of Brest.
- **Historical fact (medium; the Poznań chapter):** by 23 X „Robotnik” counted 65 former deputies (15 of PPS) and about 700 other activists arrested; at the rallies of 14 IX two people were killed and 74 wounded; a protest strike in Warsaw on 16 IX drew about 7,000 workers and the Central Executive Committee disowned it; on 18 IX the Supreme Council of PPS called the arrests fascisation but kept the party on the legal path.
- **Game use (1.53):** after the dissolution and the congress, only against a PPS in opposition and only when the camp is strong, the arrests may come (more likely after the call to remove the dictatorship or a fight in the streets). The answers: protest (the historical one), a general strike (rarely won; a win frees the prisoners and halves the abuses), or armed resistance with a strong Milicja and partners — an alternative course, rare, and a defeat breaks the Milicja but leaves PPS legal (decision K6).
- **Game use (1.87):** the arrests always come against a PPS in opposition after the dissolution; a camp below a strength of 55, unless roused by the call to remove the dictatorship or a fight in the streets, arrests fewer people, with half the losses — an alternate-history outcome (`PL-CARDS-1.87`).
- **Game use (1.88):** the arrests come also while PPS sits in the cabinet of the camp or backs it; then they hit only the rest of the opposition, and PPS passes over them in silence or protests and leaves the cabinet — an alternate-history outcome (`PL-CARDS-1.88`).
- **Game use (2.01):** on the path L lighter arrests come in the autumn of 1930 under a cabinet of the right, while PPS is in opposition after earlier tension; under Piłsudski himself the light arrests of the path S cost three quarters of the full losses — alternate-history outcomes (`PL-CARDS-2.01`).

### Source entry PL-ELECTION-1930

- **Category / period:** the Sejm election of 16 XI 1930.
- **Sources (accessed 29 November and 3 December 2026):** the Poznań chapter (above); J. Jachymek, *Annales UMCS, sectio K* 2–3 (1995–1996), [PDF](https://bazhum.muzhp.pl/media/texts/annales-universitatis-mariae-curie-skodowska-sectio-k-politologia/19951996-tom-23/annales_universitatis_mariae_curie_sklodowska_sectio_k_politologia-r1995_1996-t2_3-s47-61.pdf); [Wikipedia](https://en.wikipedia.org/wiki/1930_Polish_parliamentary_election) [W].
- **Historical fact (medium-high):** BBWR won 46.7% of the valid votes and 249 seats; the list no. 7 of the Union for the Defence of the Law and the Freedom of the People (PPS, PSL Wyzwolenie, the Peasant Party, PSL Piast and NPR; the Christian Democrats stood apart; the agreement signed on 9 IX 1930) won 1,965,864 votes, about 17.3%, and 79 seats; PPS fell from 52 to 24 seats (Wikipedia: 23). Lists were annulled and voters pressed.
- **Game use (1.97):** a game started from chapter III gives the Sejm of 1930 its historical clubs (the Peasant Party with PSL Wyzwolenie) and the turnout of 74.83% (`PL-CARDS-1.97`). Since 1.98 the game cannot be started from chapter III; the Sejm of 1930 serves only the tests and measurements (`PL-CARDS-1.98`).
- **Game use (1.53):** at the dissolution BBWR wins another share of the voters of the other parties, scaled by the strength of the camp and smaller for the parties of a joint list of the Centrolew; the abuses at the count reach up to eight points (more after precedents and arrests, half as much after a won strike). In the historical course of the game BBWR wins about 42–43% and with a weak camp much less (game calibration). A PPS beside the camp may go to the election with BBWR as a partner or on its list.

### Source entry PL-ROBOTNIK-CONFISCATIONS-1929-30

- **Category / period:** the confiscations of the socialist press, 1929–1930.
- **Sources (accessed 3 December 2026):** R. Habielski, *Studia Medioznawcze* 4 (2013), [PDF](https://archiwum.studiamedioznawcze.eu/Numery/2013_4_55/habielski.pdf); the stenogram of the assembly of 26 XI 1929, *Rocznik Historii Czasopiśmiennictwa Polskiego* 5 (1966) nr 2, [PDF](https://bazhum.muzhp.pl/media/texts/rocznik-historii-czasopismiennictwa-polskiego/1966-tom-5-numer-2/rocznik_historii_czasopismiennictwa_polskiego-r1966-t5-n2-s229-251.pdf); P. Samuś (above); [Wikipedia](https://pl.wikipedia.org/wiki/Robotnik_(czasopismo)) [W].
- **Historical fact (high):** the press decree of 10 V 1927 was applied until 28 II 1930, when the repeal of 1927 was finally published; then the older press laws were used. At the assembly of 26 XI 1929 Stanisław Dubois counted 132 confiscations of the socialist dailies in four months, and 261 with the weeklies and the union papers; Thugutt spoke of the white spaces seen daily in the press. Part of an article of 15 VII 1930 in „Robotnik” was confiscated. About 500 confiscations of „Robotnik” in 1928–1935 [W].
- **Unresolved:** trials of the editors of „Robotnik” in 1929–1930 — TBD — historical research required.
- **Game use (1.53):** the event „Skonfiskowane numery”, from XII 1929 for a PPS in opposition: print with blank spaces, write more cautiously, or print the confiscated articles again (the trial of the editor is game design).

### Source entry PL-PACIFICATION-1930

- **Category / period:** the pacification of Eastern Galicia, IX–XI 1930.
- **Sources (accessed 3 December 2026):** R. Wysocki, *Res Historica* 52 (2021), [PDF](https://journals.umcs.pl/rh/article/download/12915/9489).
- **Historical fact (medium-high):** after the sabotage of the Ukrainian nationalists the army and the police carried out the pacification from 16 IX to 30 XI 1930; „Robotnik” criticised the methods used against civilians and also blamed the Ukrainian press for its silence about the UVO; the Ukrainian „Diło” wrote that only the socialist papers gave a calm analysis. The Sejm was dissolved, so no interpellation could be filed during the action; the later motions came from the Ukrainian Club.
- **Unresolved:** a PPS resolution or a call for a committee — TBD — historical research required.
- **Game use (1.53):** the event „Pacyfikacja”, X 1930: condemn the methods (the historical line of „Robotnik”), promise a committee in the next Sejm, or keep silent.

### Source entry PL-DEPRESSION-1929-30

- **Category / period:** the first signs of the Great Depression in Poland.
- **Sources (accessed 29 November and 3 December 2026):** Z. Klimiuk, *Historia i Polityka* (2022), [PDF](https://apcz.umk.pl/HiP/article/download/40566/33507/99627); P. Samuś (above); Muzeum Historii Polski, [dzieje.pl node 23030](https://dzieje.pl/node/23030); U. Zagóra-Jonszta, *Optimum* 2021 nr 1, [PDF](https://repozytorium.uwb.edu.pl/jspui/bitstream/11320/10508/1/Optimum_1_2021_U_Zagora_Jonszta_Wielki_kryzys_gospodarczy.pdf).
- **Historical fact (high):** production in Poland began to fall in June 1929 and prices from August 1929; the crisis lasted until 1935. On 22 III 1930 there were 297,440 registered unemployed; in IV 1930 the minister of agriculture called the farm crisis the key problem. Industrial production fell to 82 in 1930 (1929 = 100). How the Polish press reported the crash of New York — TBD — historical research required.
- **Game use (1.53):** news in XI 1929 and III 1930, and from I 1930 a scenario shock that lowers growth and hurts farming: the economy turns to a decline, not yet a crisis (decision G9A).

### Source entry PL-CONSTITUTION-1921-ARTICLES

- **Category / period:** the Constitution of 17 III 1921 (the March Constitution), articles used in chapter II.
- **Source (accessed 3 December 2026):** Dz.U. 1921 nr 44 poz. 267, [text](https://api.sejm.gov.pl/eli/acts/DU/1921/267/text.html).
- **Historical fact (high):** art. 125 — a change of the constitution may be passed only with at least half of the statutory number of deputies or senators present, by a majority of two thirds of the votes; the second Sejm elected under the constitution may revise it by its own resolution passed by three fifths. Art. 26 — the Sejm may dissolve itself by a resolution of two thirds of the votes with half of the deputies present, or the President may dissolve it with the consent of three fifths of the Senate; the election follows within 90 days. Art. 39 — the National Assembly elects the President for seven years.
- **Game use (1.54):** on the path L the amendment of the cabinet passes only with two thirds of the votes of the clubs of the Sejm (art. 125); the vote of the Senate and the quorum are not modelled (gameplay simplification). Art. 39 is the background of the presidential election of XII 1929 on the path L (1.55).
- **Historical fact (high, checked 3 December 2026):** art. 39 also convenes the National Assembly in the last quarter of the seven years of the President, and the constitution does not forbid a second term. Stanisław Wojciechowski was elected on 20 XII 1922, so his term would have ended in December 1929.
- **Game use (1.55):** on the path L the National Assembly votes in December 1929, seven years after the start of the term of the President in office, by the clubs of the Sejm and the Senate; the President in office may stand again. The candidates (the right, the centre, Daszyński) and the votes of the clubs are game design.

### Source entry PL-PATH-L-1926-28

- **Category / period:** chapter II on the path L — the legal government wins the coup of May 1926 (alternate history), to the election of 1928.
- **Sources:** PL-1922-1926-PM-CANDIDATES (Aleksander Skrzyński, prime minister XI 1925 – V 1926), PL-AUGUST-AMENDMENT-1926 (the content of the amendment), PL-CONSTITUTION-1921-ARTICLES (two thirds), PL-HROMADA-1927, PL-ELECTION-1928 (the calendar and the Marshal of 1928), PL-MAYDAY-1928.
- **Documented background:** Skrzyński was a non-party prime minister appointed by the President in the crisis of 1925; the August amendment of 1926 gave the President the power to dissolve the chambers on a motion of the cabinet, decrees and the budget of the cabinet; Maciej Rataj was the Marshal of the Sejm of 1922–1928.
- **Alternate-history outcome:** Piłsudski under house arrest in Sulejówek (1.49); a crisis cabinet above parties under Skrzyński until the election, backed by the clubs that did not stand with Piłsudski (the user's rule of 3 XII 2026); the legal cabinet bringing an amendment modelled on the August amendment; the cabinet settling the coup with a PPS that backed Piłsudski (the confiscation of „Robotnik”, the demand to disband the Milicja); the election of 1928 without BBWR; a cabinet of the centre (PPS, PSL Piast, the Christian Democrats, NPR).
- **Gameplay simplification:** the game does not record the side of the other parties in the coup (historically PSL Wyzwolenie backed Piłsudski too); in chapter II Skrzyński is the only non-party premier and the experts of 1922–1926 no longer stand; against Rataj backed by PPS stands an unnamed candidate of the National Democrats; all reactions are game values.
- **Unresolved research question:** who the right would have put forward for Marshal in 1928 without BBWR — TBD — historical research required.

### Source entry PL-AMNESTY-1928

- **Category / period:** the amnesty for the tenth anniversary of independence, VI 1928.
- **Source (accessed 3 December 2026):** Ustawa z dnia 22 czerwca 1928 r. o amnestji z powodu dziesięciolecia odzyskania niepodległości przez Państwo Polskie, [text](https://api.sejm.gov.pl/eli/acts/DU/1928/641/text.html).
- **Historical fact (high):** the act was passed on 22 VI 1928 for the tenth anniversary of independence (art. 1). It covered or reduced punishments for offences committed only from political, national, religious or social motives, but excluded espionage, offences spreading the communist system and the offences of soldiers (arts. 5, 6, 9); for communist propaganda it used the date 3 V 1926. The act does not name the coup of May 1926.
- **Alternate-history outcome:** on the path L the left demands that the amnesty cover the political prisoners together with the soldiers and the leaders of the coup, Piłsudski included; the Sejm votes by clubs, and an amnesty that passes frees Piłsudski from Sulejówek.
- **Gameplay simplification:** one vote of yes or no (the user's decision 3A of 3 XII 2026); the votes of the clubs and all reactions are game values.

### Source entry PL-NUMERUS-CLAUSUS-1923

- **Category / period:** numerus clausus at the universities, 1923–1927.
- **Source (accessed 3 December 2026):** Z. Wordliczek, „Młodzież wyznania mojżeszowego na Uniwersytecie Jagiellońskim w latach 1918–1939”, *Krzysztofory*, [PDF](https://journals.akademicka.pl/krzysztofory/article/download/7065/6660/9691).
- **Historical fact (high):** art. 86 of the act of 13 VII 1920 on the academic schools let the councils of the faculties limit the number of students with the consent of the ministry; in 1923 the minister let them do it without asking each time. A bill of 1923 that would have set the admission of students of the national minorities by their share of the population was not passed by the Sejm, nor was a bill of Izaak Grünbaum of 1927; the limits stayed with the faculties. In VII 1927 a ministry letter repeated that the limits must not be national or religious quotas.
- **Settled in 2.41 (PL-FACTS-2.41):** the bill of 1923 was brought by the club of the Związek Ludowo-Narodowy and was not passed. The Lanckorona pact of 1923 named numerus clausus among its aims (PL-MINORITY-AUTONOMY-1922-1926).
- **Game use (1.55):** the event „Numerus clausus na uczelniach” on the path L (~X 1928): the Polish majority brings such a bill again [alternate history]; PPS fights it in the Sejm, in the streets or together with the clubs of the minorities, or, in a cabinet with PSL Piast or the Christian Democrats, blocks or softens it.

### Source entry PL-SETTLERS-1920

- **Category / period:** the land for soldiers, XII 1920.
- **Source (accessed 3 December 2026):** Ustawa z dnia 17 grudnia 1920 r. o nadaniu ziemi żołnierzom Wojska Polskiego, [text](https://api.sejm.gov.pl/eli/acts/DU/1921/18/text.html).
- **Historical fact (high):** soldiers who defended the borders could receive land from the reserve created by another act of the same day on taking land into the property of the State in certain districts (art. 1); invalids, distinguished soldiers and front volunteers received it free (art. 2), the others for payment (art. 3); a holding was at most 45 ha (art. 5) and could not be divided or sold for 25 years (art. 10). The text of this act does not name the eastern lands.
- **Settled in 2.41 (PL-FACTS-2.41):** the act of 17 December 1920 named 22 eastern counties. **Unresolved:** how many settlers came to the Kresy by 1928 — TBD — historical research required. The settlement in the east was an aim of the Lanckorona pact (PL-MINORITY-AUTONOMY-1922-1926).
- **Game use (1.55):** the event „Osadnicy na wschodzie” on the path L (~III 1930): the Polish majority brings a bill that would give the parcelled land in the Kresy to Polish settlers and not to the local peasants [alternate history]; the alliance answer is with PSL Wyzwolenie and builds the worker-peasant alliance.

### Source entry PL-PATH-L-1928-30

- **Category / period:** chapter II on the path L after the election of 1928, to the end of 1930 (alternate history).
- **Sources:** PL-AMNESTY-1928, PL-NUMERUS-CLAUSUS-1923, PL-MINORITY-AUTONOMY-1922-1926 (the Lanckorona pact, the school act of 31 VII 1924), PL-SETTLERS-1920, PL-CONSTITUTION-1921-ARTICLES (arts. 26 and 39), PL-DEPRESSION-1929-30, PL-PACIFICATION-1930, PL-PATH-L-1926-28.
- **Documented background:** the amnesty act of 22 VI 1928; the bills and aims of the right of the 1920s (numerus clausus, the school act of 1924, the settlement of soldiers); the seven years of the President ending in December 1929; the first signs of the crisis from 1929; the pacification of Eastern Galicia in IX–XI 1930.
- **Alternate-history outcome:** the amnesty covering the coup and Piłsudski; Piłsudski free in 1928 and speaking against the Sejm, without a second coup in chapter II (decision 4A); the Polish majority bringing the three bills again in 1928–1930; an affair of the contracts of a ministry in 1929; the National Assembly of December 1929 voting by clubs; a cabinet without PPS cutting the benefit for the unemployed in 1930; the pacification ordered by the cabinet of the path L (none under a left or centre-left cabinet without our Minister of the Interior); an early election in the autumn of 1930 only after a long crisis of the cabinets.
- **Gameplay simplification:** the dates of the events (about every eight months), the votes of the clubs, the chances and all reactions are game values; the dissolution needs a motion of the cabinet after the amendment or the consent of the Senate (art. 26), and the vote of the Senate is not counted.
- **Unresolved research question:** how the parties of the Polish majority would have acted after 1928 without the camp of Piłsudski — TBD — historical research required.

### Source entry PL-ZNR-1926

- **Category / period:** the Związek Naprawy Rzeczypospolitej („Naprawa”), a group of the followers of Piłsudski, 1926–1928.
- **Sources (found 3 December 2026):** „Koncepcje społeczno-polityczne i gospodarcze Związku Naprawy Rzeczypospolitej (1926–1928)”, repository of the University of Łódź, [record](https://dspace.uni.lodz.pl/handle/11089/13284); „„Naprawiacze” w Obozie Zjednoczenia Narodowego”, repository of the University of Łódź, [record](https://dspace.uni.lodz.pl/handle/11089/13491). Only the records and search summaries were read, not the full texts.
- **Historical fact (medium):** the group was formed in 1926 after the May coup (the sources give 28 V 1926 or the turn of May and June); its founders were the Związek Strzelecki, the Centralny Związek Osadników and the Związek Powstańców Śląskich, with the secret Związek Patriotyczny behind them. It demanded the election of Piłsudski as President, a stronger executive and a reform of the constitution, and in 1927 said it was not a party like the parties of the day.
- **Unresolved:** the exact date of its founding, its part in the election of 1928 and its relation to BBWR — TBD — historical research required.
- **Alternate-history outcome:** on the path C, without a coup or after a compromise, the followers of Piłsudski found the ZNR when the lists open for the election of 1928 and put up his list under that name, as he does not govern and there is no BBWR.
- **Gameplay simplification:** the ZNR is the same party of the game as BBWR under another name; it wins three quarters of the share of voters BBWR would win and has no abuses at the count (the user's answer to 5 of 3 XII 2026).

### Source entry PL-PATH-C-1926-28

- **Category / period:** chapter II on the path C, „Piłsudski w cieniu”, from the compromise or the end of 1926 to the ultimatum, a second coup or the election of 1928 (alternate history).
- **Sources:** PL-ZNR-1926, PL-AUGUST-AMENDMENT-1926, PL-POST-COUP-1926-PPS (Mościcki as the candidate named by Piłsudski in 1926), PL-AMNESTY-1928, PL-CONSTITUTION-1921-ARTICLES (arts. 39 and 125).
- **Documented background:** the coup of May 1926 and the August amendment of 1926; the amnesty act of 22 VI 1928; the seven years of the President elected in December 1922 ending in December 1929.
- **Alternate-history outcome:** Piłsudski outside the power in 1926–1928; his ultimatum to the cabinet; a second coup, in the Sejm, by January 1928; the list of the ZNR at the election of 1928 and a cabinet of Piłsudski as the leader of the largest club; on the path L after that election, an amnesty for the political prisoners only, and Mościcki as his candidate in December 1929.
- **Gameplay simplification:** the dates (the preparations at the latest in X 1927 and the coup at the latest in I 1928), the pressure, the chances of the mediation, the votes and all reactions are game values (decisions 1A–9A of 3 XII 2026).
- **Unresolved research question:** how the cabinets and the army would have acted with Piłsudski outside the power after 1926 — TBD — historical research required.

### Source entry PL-KPRP-GOALS-1923

- **Category / period:** the aims of the Communist Workers’ Party of Poland in the strikes of 1923.
- **Sources:** A. Pilch, [“Wydarzenia krakowskie roku 1923 z perspektywy 60-lecia”](https://journals.akademicka.pl/krzysztofory/article/download/6928/6529/9515), *Krzysztofory* 10 (1983), pp. 84–88; A. Friszke, [“KPP 1926–1937 – stan organizacji”](https://przegladhistoryczny.uw.edu.pl/wp-content/uploads/sites/213/2025/09/PH_2025_2_Friszke.pdf), *Przegląd Historyczny* 116 (2025); further sources in `analysis/stage8-research/notes/pps-currents-autonomy-kprp.md`.
- **Evidence:** the II Congress of the KPRP (IX–X 1923) and “Nowy Przegląd” called for overthrowing the Chjeno-Piast cabinet and forming a workers’ and peasants’ government as a step to the dictatorship of the proletariat, by a general strike or mass demonstrations rather than parliament (*verified*, Pilch p. 85). In Kraków in November 1923 the KPRP called for continuing the strike until victory but did not lead the movement; PPS had the decisive influence (*verified*, Pilch p. 87). PPS and the trade-union leadership rejected the KPRP’s united-front offers of 1922 and 1923. Pilch is a work of the 1980s with a Marxist framework.
- **Game use (approved):** the KPP partner goal in strikes is structural (political), profile `kpp_goal_1922_1926`. The game keeps the name KPP for the whole chapter, although the party was called KPRP until 1925 (simplification).

### Source entry PL-PPS-CURRENTS-1922-1926

- **Category / period:** informal currents inside PPS, 1922–1926.
- **Sources:** J. Gołota, [“Jędrzej Moraczewski w latach 1919–1926”](https://rcin.org.pl/Content/51662/PDF/WA303_70506_A507-DN-R-25-2_Golota.pdf), *Dzieje Najnowsze* 25 (1993); W. Kowalski, [“Stanowisko PPS wobec zamachu majowego”](https://czasopisma.uwr.edu.pl/sfzh/article/download/1342/1313/), 2018; Pilch (above); further sources in the notes.
- **Evidence:** the Piłsudski-oriented members did not form one compact faction. Moraczewski tied the participation of PPS in Skrzyński’s cabinet to Piłsudski’s return to the army (7 I 1926), and the April 1926 manifesto asked for Piłsudski at the head of the army (high). Perl said at the 1923/24 congress that Piłsudski was not “our man”, and in I 1924 the Central Executive Committee barred members from other organisations, legionary ones included, without its consent; Daszyński, however, published a laudatory brochure on Piłsudski in 1925 (medium). The left before 1926 is poorly documented; in 1923 Czapiński combined attacks on Chjeno-Piast with praise of Piłsudski (*verified*, Pilch p. 85). The PPS-Lewica split came after the coup, in VI 1926.
- **Game use (approved):** no change. In `faction_stance_profile_v1` the rule of the Piłsudczycy has strong support, the rule of the Centrum partial support, and the positions of the Lewica before 1926 remain TBD — historical research required; the assignment of Czapiński to the Lewica is uncertain.

### Source entry PL-CKW-THIRD-LEFT-1.64

- **Category / period:** the candidates of the Left of PPS for the three seats of the Committee in the game, from 1923.
- **Authority:** the user's note of 5 December 2026 to decision 6A, „dajmy trzech” (three candidates of the Left).
- **Sources:** the approved roster of `PL-ADVISORS-REVIEW-2026-09-10` and of the continuation cast (M17), where Adam Próchnik belongs to the Left; English Wikipedia, [“Adam Próchnik”](https://en.wikipedia.org/wiki/Adam_Pr%C3%B3chnik), and a 1961 article on the XXIV congress of PPS (rcin.org.pl) that count him among the left of the party (found by web search on 5 December 2026, not read in full).
- **Historical fact:** none new. Próchnik (1892–1942) was a socialist activist and historian of PPS; the sources found place him on the left of the party in the 1930s (*medium*).
- **Gameplay simplification:** in chapter I the Left names in turn Zaremba, Czapiński and Próchnik, so it can hold all three seats; the Committee of the game is not the historical membership of the CKW.
- **Unresolved research question:** whether Próchnik sat in the leadership of PPS before 1926, and who else of the Left could stand for the Committee in 1923–1926 — TBD — historical research required.

### Source entry PL-MINORITY-AUTONOMY-1922-1926

- **Category / period:** the positions of the parties on the autonomy of the Slavic minorities, 1921–1926.
- **Sources:** M. Szumiło, [“Ukraińskie koncepcje autonomii terytorialnej w ramach Drugiej Rzeczypospolitej”](https://bazhum.muzhp.pl/media/texts/rocznik-lubelski/2011-tom-37/rocznik_lubelski-r2011-t37-s106-121.pdf), *Rocznik Lubelski* 37 (2011); J. Szeliga, [“Sprawa ukraińska w międzywojennej polskiej myśli politycznej”](https://apcz.umk.pl/HiP/article/download/HiP.2005.018/15991/44205), *Historia i Polityka* 3 (2005); E. Podgajna, [*Wschód Europy* 7 (2021)](https://journals.umcs.pl/we/article/download/12883/pdf); A. Czubiński, [“Stanowisko NPR wobec narodu…”](https://www.wbc.poznan.pl/Content/158979/PDF/16.%20Stanowisko%20NPR%20wobec%20narodu,%20klasy%20spo%C5%82ecznej%20i%20pa%C5%84stwa%20narodowego.pdf) (1999); Muzeum Historii Polski, [the Lanckorona pact](https://muzhp.pl/kalendarium/podpisanie-paktu-lanckoronskiego); [Ustawa z 26 IX 1922](https://api.sejm.gov.pl/eli/acts/DU/1922/829/text.html), Dz.U. 1922 nr 90 poz. 829; [the school law of 31 VII 1924](https://api.sejm.gov.pl/eli/acts/DU/1924/766/text.html), Dz.U. 1924 poz. 766.
- **Evidence:** only PPS introduced autonomy bills: Niedziałkowski’s bill of X 1921 on broad autonomy of Eastern Galicia with its own regional Sejm, and a bill of 1924 introduced in I 1925 (*verified*, Szumiło p. 114; high). PSL “Wyzwolenie” declared territorial autonomy but never moved a bill (*verified*, ibid.). Piast and the Christian Democrats signed with ZLN the Lanckorona pact (17 V 1923): a “Polish majority”, a cabinet of Poles only, numerus clausus, settlement in the east (medium). NPR accepted cultural autonomy but called Poland a national, not a nationality state (medium-high). ZLN accepted only cultural autonomy and aimed at assimilation (high). In V 1923 the Ukrainian Parliamentary Representation adopted territorial autonomy of all Ukrainian lands and rejected voivodeship autonomy as insufficient (*verified*, Szumiło pp. 111–112); most of its members left that programme within a year. The 1922 law on the three south-eastern voivodeships never took effect; the language and school laws of 31 VII 1924 passed with the votes of the Polish parties.
- **Game use (approved):** the topic `autonomy` of `actor_profiles_v2`: PPS +1, Wyzwolenie +1, Piast −1, PSChD −1, NPR 0, ZLN −2, the other minorities +1; the Jewish representation and the KPP stay 0 (no data on the autonomy of the Slavic lands). The opening line of PPS on the Slavic minorities is `regional_autonomy`.
- **Status / boundary:** the scale −2..+2 and the vote rules are game design; the positions of the German deputies and the full programme of the minorities’ bloc remain TBD — historical research required.
